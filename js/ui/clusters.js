// Klustring (#26): händelser som hamnar nära varandra på skärmen slås ihop till en
// bricka med antalet, så att globen går att läsa även med hundratals händelser.
// Vald händelse och händelser i en fun fact slås aldrig ihop.
import { isLocal } from '../model.js';

const RADIUS = 30; // px på skärmen

/**
 * items: [{ e, p, keep }] där p = skärmposition och keep = får inte klustras.
 * radius: hur nära (skärmpixlar) två händelser ska ligga för att slås ihop; regionvyns högar (#1642) använder en mindre radie.
 * Returnerar { singles: [item], clusters: [{ x, y, members: [item] }] }.
 */
export function cluster(items, radius = RADIUS) {
  const singles = [], groups = [];
  const cell = radius, grid = new Map(), atPoint = new Map();
  const keyOf = (x, y) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
  // Händelser på samma skärmpunkt hamnar alltid i samma klunga (#3551). Annars kan den girigt först hittade klungan skilja sig mellan två händelser på
  // samma plats (en klunga som skapats emellan ligger närmare i rutnätet), och Paris-händelserna får två klungknappar ovanpå varandra.
  const pointKey = p => `${Math.round(p.x * 16)},${Math.round(p.y * 16)}`;
  for (const it of items) {
    if (it.keep) { singles.push(it); continue; }
    const twin = atPoint.get(pointKey(it.p));
    if (twin) { twin.members.push(it); continue; }
    const cx = Math.floor(it.p.x / cell), cy = Math.floor(it.p.y / cell);
    let target = null;
    for (let dx = -1; dx <= 1 && !target; dx++) {
      for (let dy = -1; dy <= 1 && !target; dy++) {
        for (const gr of grid.get(`${cx + dx},${cy + dy}`) ?? []) {
          if (Math.hypot(gr.x - it.p.x, gr.y - it.p.y) < radius) { target = gr; break; }
        }
      }
    }
    if (target) { target.members.push(it); atPoint.set(pointKey(it.p), target); continue; }
    const gr = { x: it.p.x, y: it.p.y, members: [it] };
    groups.push(gr);
    atPoint.set(pointKey(it.p), gr);
    const k = keyOf(it.p.x, it.p.y);
    grid.set(k, [...(grid.get(k) ?? []), gr]);
  }
  const clusters = [];
  for (const gr of groups) (gr.members.length > 1 ? clusters : singles).push(gr.members.length > 1 ? gr : gr.members[0]);
  return { singles, clusters };
}

/**
 * Skjuter isär klusterbrickor som annars skulle ligga över varandra (#5279). Klustringen håller fröna minst RADIUS px isär, men brickan är 28 px hög och 34 px bred
 * med två siffror (41 med tre), och en bricka som flyttas under en 3D-figur (labels.js) kan hamna på en annan. Två rutor som skär varandra flyttas ett halvt överlapp
 * var, längs den axel där de skär minst. Några varv räcker; brickorna flyttas högst några pixlar. Ändrar x och y på klustren och ger dem tillbaka.
 */
export function separateClusters(clusters, gap = 2, rounds = 12) {
  const wOf = c => Math.max(28, 20 + 7 * String(c.members.length).length), H = 28;
  for (let r = 0; r < rounds; r++) {
    let moved = false;
    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const a = clusters[i], b = clusters[j];
        const ox = (wOf(a) + wOf(b)) / 2 + gap - Math.abs(b.x - a.x), oy = H + gap - Math.abs(b.y - a.y);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (ox <= oy) { const d = (b.x >= a.x ? 1 : -1) * ox / 2; a.x -= d; b.x += d; }
        else { const d = (b.y >= a.y ? 1 : -1) * oy / 2; a.y -= d; b.y += d; }
      }
    }
    if (!moved) break;
  }
  return clusters;
}

/**
 * Närmaste mittpunkt (#3502). Klusterknappens osynliga träffyta är 46 × 46 px (css, ::before), så ytorna hos två kluster som ligger tätt (mitt
 * mot mitt minst RADIUS px isär) kan skära varandra, och webbläsaren ger då trycket till den knapp som ligger överst i dokumentet. Ett tryck ska
 * i stället tillhöra klustret vars mitt ligger närmast. centers: [{ x, y }]; ger index, eller -1 utan kluster. Lika avstånd ger det första.
 */
export function nearestCenter(centers, x, y) {
  let best = -1, bestD = Infinity;
  centers.forEach((c, i) => { const d = Math.hypot(c.x - x, c.y - y); if (d < bestD) { best = i; bestD = d; } });
  return best;
}

/**
 * Vilken klusterknapp ett tryck (click-händelsen ev, som fick knappen own) hör till (#3502): den vars mitt ligger närmast tryckpunkten, annars own.
 * pool: klusterknapparna (dolda hoppas över). Klick utan pekposition (tangentbord, Enter eller Mellanslag, och klick från kod har
 * detail 0) går alltid till own, så att tangentbordet och skärmläsare inte påverkas. Own byts bara mot ett kluster som är tydligt närmare (0,5 px).
 */
export function clusterForTap(ev, own, pool) {
  if (!ev.detail) return own;
  const els = pool.filter(el => el && !el.hidden && el.getClientRects().length);
  const centers = els.map(el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const i = nearestCenter(centers, ev.clientX, ev.clientY);
  if (i < 0 || els[i] === own) return own;
  const o = els.indexOf(own);
  if (o < 0) return own;
  const dist = c => Math.hypot(c.x - ev.clientX, c.y - ev.clientY);
  return dist(centers[i]) < dist(centers[o]) - 0.5 ? els[i] : own;
}

/**
 * Kan klungan delas av att man zoomar in (#3551)? gain är hur mycket skärmavstånden som mest kan växa av zoomen: största zoom delat med
 * nuvarande (globen mot 3,2, Platt karta mot sin gräns), eller { x, y } när öst–väst växer annorlunda än nord–syd (Platt kartas öst–västskala
 * tonas vid inzoomning, #2573). Med gain <= 1 är zoomen redan störst. Annars läggs klungans medlemmar ut om kring sin tyngdpunkt med gain och
 * klustras om med samma regel som på skärmen (cluster): blir det kvar en enda klunga med alla medlemmar går den aldrig att dela, och ett tryck
 * ska då öppna en lista i stället för att zooma. Händelser på samma koordinat har avstånd 0 och delas aldrig, hur långt man än zoomar, så de
 * ger false direkt även när zoomen inte är störst. members: [{ e, p }] som ur cluster().
 */
export function canSplit(members, gain, radius = RADIUS) {
  const gx = typeof gain === 'number' ? gain : gain.x, gy = typeof gain === 'number' ? gain : gain.y;
  if (members.length < 2 || !(gx > 1 || gy > 1)) return false;
  const cx = members.reduce((s, m) => s + m.p.x, 0) / members.length, cy = members.reduce((s, m) => s + m.p.y, 0) / members.length;
  const spread = members.map(m => ({ e: m.e, p: { x: cx + (m.p.x - cx) * gx, y: cy + (m.p.y - cy) * gy }, keep: false }));
  const { singles, clusters } = cluster(spread, radius);
  return singles.length > 0 || clusters.length !== 1;
}

/**
 * Raderna i listan över en klunga som inte kan delas (#3551): id, rubrik, årtal och kategorifärg, äldst först (lika år behåller klungans
 * ordning, den viktigaste först). CAT, t och formatYear skickas in (som i clusterContents), så att modulen kan provas utan sidan.
 */
export function clusterRows(members, CAT, t, formatYear) {
  return members.map((m, i) => ({ m, i }))
    .sort((a, b) => (a.m.e.start - b.m.e.start) || (a.i - b.i))
    .map(({ m }) => ({ id: m.e.id, title: t(m.e.title), year: formatYear(m.e.start), color: CAT[m.e.category]?.color ?? '#d6b06a' }));
}

/**
 * Vad klungan innehåller (#243): antal per kategori, flest först. Returnerar texten ("3 krigshändelser,
 * 2 riken och civilisationer, 1 religiös händelse") och en conic-gradient för ringen, med ett färgsegment per
 * kategori i proportion till antalet och en smal mörk springa mellan segmenten.
 */
export function clusterContents(members, CAT, t) {
  const counts = new Map();
  for (const m of members) counts.set(m.e.category, (counts.get(m.e.category) ?? 0) + 1);
  const rows = [...counts].sort((a, b) => b[1] - a[1]);
  const text = rows.map(([c, n]) => {
    const [one, many] = t(CAT[c]?.count) || ['händelse', 'händelser'];
    return `${n} ${n === 1 ? one : many}`;
  }).join(', ');
  const gap = rows.length > 1 ? 4 : 0; // grader
  let at = 0;
  const stops = rows.map(([c, n]) => {
    const deg = n / members.length * 360, col = CAT[c]?.color ?? '#d6b06a';
    const s = `${col} ${at.toFixed(1)}deg ${(at + deg - gap).toFixed(1)}deg${gap ? `, var(--night) ${(at + deg - gap).toFixed(1)}deg ${(at + deg).toFixed(1)}deg` : ''}`;
    at += deg;
    return s;
  });
  return { text, ring: `conic-gradient(${stops.join(', ')})` };
}

/** Hur många pågående krig som får lägga sin etikett över rikesnamn när det inte finns plats annars (#1022). */
export const WAR_LABELS = 3;

/**
 * Etiketterna vid klotets kant (#1318). Förut tonades en etikett ut jämnt när markören vände sig bort (nästan ända ned till
 * noll), och då läste ingen texten: mätt på skärmbilder låg 12 procent av etiketterna under 4,5:1, ner till 1,1:1. Nu är en etikett antingen
 * läsbar eller dold. Från LABEL_FADE_FROM (cosinus för vinkeln mot kamerans riktning) och uppåt har den full styrka, ner till
 * LABEL_MIN_FACING tonar den bara till LABEL_MIN_OPACITY, och under det ritas ingen etikett (markören syns kvar).
 * Vid 85 procents styrka är kontrasten mellan etikettens text och bakgrund minst 4,5:1 även över det ljusaste underlaget
 * (inlandsisen i istidens kust, #f1f4f6); tests/farger.test.mjs räknar efter.
 */
export const LABEL_FADE_FROM = 0.45, LABEL_MIN_FACING = 0.3, LABEL_MIN_OPACITY = 0.85;
/** Etikettens styrka (0–1) för en markör som vetter facing (0–1) mot kameran; 0 betyder att etiketten inte ritas. */
export function labelOpacity(facing) {
  if (facing < LABEL_MIN_FACING) return 0;
  if (facing >= LABEL_FADE_FROM) return 1;
  return LABEL_MIN_OPACITY + (1 - LABEL_MIN_OPACITY) * (facing - LABEL_MIN_FACING) / (LABEL_FADE_FROM - LABEL_MIN_FACING);
}

/** Ruta runt en markör eller klunga på skärmen. */
export const dotBox = (x, y, r) => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
const overlaps = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/**
 * Etiketter utan överlapp (#142), samma regel på globen och i Platt vy (#313): högst 14 av de viktigaste
 * markörerna (singles i ordning, viktigast först) får etikett ovanför markören, eller under den om det är upptaget ovanför. En etikett får inte hamna
 * utanför ytan eller ovanpå andra etiketter, markörer (markers: [{ id, box }]) eller klungor (badges: [box]).
 * Markören under muspekaren (hoverId) får alltid sin etikett. pxOf(e) är markörens storlek på skärmen.
 * lift(e) är höjden på en 3D-figur i markörens ställe (provläget, #4695): etiketten ställs ovanför den, inte över den.
 * Returnerar [{ e, p, text, x, y }] där (x, y) är etikettens nedre mittpunkt.
 */
export function placeLabels(singles, { W, H, hoverId, markers, badges, blocked = [], soft = [], priority = () => false, text, shortText, pxOf, lift = () => 0 }) {
  // blocked: rutor där etiketter inte får hamna, till exempel knappar över globen i smal skärm (#289)
  // soft: rutor som etiketter viker för (rikesnamn och medaljer, #358), men som de pågående krigen får lägga sin etikett över om
  // ingen annan plats finns (priority(singel), högst WAR_LABELS). Annars täckte rikesnamnen all plats över Europa 1914–1918 och
  // 1939–1945, och det som pågick fick ingen etikett (#1022). De pågående krigen placeras först, de räknas i taket på 14.
  const placed = [...blocked], out = [];
  // Vid klotets kant ritas ingen etikett (#1318, labelOpacity), och den tar då heller ingen av de 14 platserna; markören under
  // musen får ändå sin etikett en bit längre ut
  const inView = singles.filter(it => (it.p.facing ?? 1) >= (it.e.id === hoverId ? 0.2 : LABEL_MIN_FACING));
  const urgent = new Set(inView.filter(priority).slice(0, WAR_LABELS));
  // Lokala händelser (#4315) efter de 14 prövas också, men får bara etikett där det finns ledig plats (#4436)
  const ranked = [...urgent, ...inView.filter(s => !urgent.has(s))];
  for (const it of [...ranked.slice(0, 14), ...ranked.slice(14).filter(s => isLocal(s.e))]) {
    const { e, p } = it;
    // Ryms den långa etiketten inte (smal yta) prövas den korta, utan årsparentesen, i stället för att etiketten döljs (#5234)
    const labels = [text(e)];
    const kort = shortText?.(e);
    if (kort && kort !== labels[0]) labels.push(kort);
    if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) continue; // markören syns inte, då visas ingen etikett
    const h = 22;
    const fitLabel = w => {
      // Skjut etiketten inåt så att hela rutan syns
      const cx = Math.min(Math.max(p.x, w / 2 + 4), Math.max(w / 2 + 4, W - w / 2 - 4));
      const off = Math.max(14, (pxOf(e) ?? 0) / 2 + 3); // ovanför markören, som växer med zoomen (#242)
      const free = (box, strict = true, mark = true) => box.y0 >= 4 && box.y1 <= H - 4 && (e.id === hoverId || !(placed.some(b => overlaps(box, b)) ||
        badges.some(b => overlaps(box, b)) || (mark && markers.some(m => m.id !== e.id && overlaps(box, m.box))) ||
        (strict && soft.some(b => overlaps(box, b)))));
      // Ovanför markören, eller under den om platsen ovanför är upptagen (#358, till exempel av ett rikes namn)
      const up = Math.max(off, lift(e) + 3);
      const above = { x0: cx - w / 2, x1: cx + w / 2, y0: p.y - up - h, y1: p.y - up };
      const below = { x0: cx - w / 2, x1: cx + w / 2, y0: p.y + off, y1: p.y + off + h };
      let box = [above, below].find(b => free(b));
      if (!box && urgent.has(it)) {
        // Ett pågående krig får lägga etiketten över rikesnamn, och sist bredvid markören eller en rad längre bort (#1022)
        const side = dx => ({ x0: p.x + dx - (dx < 0 ? w : 0), x1: p.x + dx + (dx < 0 ? 0 : w), y0: p.y - h / 2, y1: p.y + h / 2 });
        const inside = b => b.x0 >= 4 && b.x1 <= W - 4;
        // Är klungorna tätt runt markören (en klunga ovanför, en under och en bredvid) ryms ingen av platserna ovan. Då söks platsen
        // vidare åt sidan, steg för steg bort från markören, på markörens egen rad (#1538: Första världskriget 1916 i mobil, när
        // Verdun och Versaillesfreden bildar en klunga alldeles intill). Klungor, knappar, markörer och andra etiketter är fortfarande
        // fasta hinder; bara rikesnamnen (soft) får etiketten ligga över.
        const farSides = [];
        for (let dx = off + 12; dx <= W; dx += 12) farSides.push(side(-dx), side(dx));
        box = [above, below, side(-off), side(off), { ...above, y0: above.y0 - h - 2, y1: above.y1 - h - 2 }, { ...below, y0: below.y0 + h + 2, y1: below.y1 + h + 2 }, ...farSides]
          .find(b => inside(b) && free(b, false));
        // Sist av allt: ovanför eller under markören, över grannmarkörer (inte över klungor, knappar eller andra etiketter),
        // så att det som pågår och är viktigast alltid får en etikett (#1022, mobilbredd 1916)
        if (!box) box = [above, below].find(b => inside(b) && free(b, false, false));
      }
      return box;
    };
    // En etikett som är bredare än skärmen (minus 8 px) prövas inte alls om det finns en kortare; är den kortaste också för bred kortas den med ellips (maxW, #5279)
    let label = labels[0], box = null, maxW;
    const maxBredd = W - 8;
    labels.forEach((kandidat, i) => {
      if (box) return;
      const w = kandidat.length * 6.6 + 30, sista = i === labels.length - 1;
      if (w > maxBredd && !sista) return;
      label = kandidat;
      maxW = w > maxBredd ? maxBredd : undefined;
      box = fitLabel(Math.min(w, maxBredd));
    });
    if (!box) continue;
    placed.push(box);
    out.push({ e, p, text: label, x: (box.x0 + box.x1) / 2, y: box.y1 + 2, maxW });
  }
  return out;
}
