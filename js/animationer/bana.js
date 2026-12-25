// Räkningen bakom animationerna (#4739), utan three.js och utan sidan, så att den går att prova i node (tests/animationer.test.mjs).

export const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Mjuk övergång från 0 till 1 när v går från a till b. */
export const mjuk = (a, b, v) => { const t = kl((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Kamerans rad vid h, i lägen vars första kolumn är h: en mjuk kurva genom lägena som startar och stannar stilla (kubisk Hermite). */
export function kameraKurva(k, h) {
  const lutning = (i, j) => { const a = k[i - 1], b = k[i + 1]; return a && b ? (b[j] - a[j]) / (b[0] - a[0]) : 0; };
  const i = Math.min(k.length - 2, Math.max(0, k.findLastIndex(r => r[0] <= h))), a = k[i], b = k[i + 1], L = b[0] - a[0], u = kl((h - a[0]) / L), v = 1 - u;
  return a.map((x, j) => x * v * v * (1 + 2 * u) + b[j] * u * u * (3 - 2 * u) + L * u * v * (lutning(i, j) * v - lutning(i + 1, j) * u));
}

/** Raden på plats i (kan vara ett decimaltal) i en tabell: rät linje mellan två rader. vinklar: kolumner som räknas i grader runt (359 → 1). */
export function radVid(rader, i, vinklar = []) {
  const n = kl(Math.floor(i), 0, rader.length - 2), u = kl(i - n);
  return rader[n].map((v, k) => {
    let d = rader[n + 1][k] - v;
    if (vinklar.includes(k) && Math.abs(d) > 180) d -= 360 * Math.sign(d);
    return v + d * u;
  });
}

const RAD = Math.PI / 180;
/** Vinkeln (radianer) mellan två punkter [lon, lat]. */
export function vinkel([lo1, la1], [lo2, la2]) {
  const s = Math.sin((la2 - la1) * RAD / 2) ** 2 + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * Math.sin((lo2 - lo1) * RAD / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Numret på den rad som ligger närmast platsen [lon, lat]. lonlat: kolumnerna för longitud och latitud. */
export function narmast(rader, plats, [lon, lat]) {
  let bast = 0, minst = Infinity;
  rader.forEach((r, i) => { const v = vinkel(plats, [r[lon], r[lat]]); if (v < minst) { minst = v; bast = i; } });
  return bast;
}

/** Steget som gäller vid ms: det sista vars at har passerats. */
export const stegVid = (steps, ms) => steps.findLast(s => s.at <= ms) ?? steps[0];

/** Minuter från midnatt som klockslag, 721 → "12:01". */
export const klockslag = min => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`;

/** Enhetsvektorn vid riktningen p som pekar bort från s längs himlen: så syns en komets svans (p och s är enhetsvektorer med clone, dot och addScaledVector). */
export const bortFran = (p, s) => p.clone().multiplyScalar(p.dot(s)).addScaledVector(s, -1).normalize();

// ---------- Vågor från en punkt (vag.js): avstånd i radianer längs jordytan, riktning i grader från norr medsols ----------
/** Riktningen från a mot b, båda [lon, lat]. */
export function riktning([lo1, la1], [lo2, la2]) {
  const d = (lo2 - lo1) * RAD, y = Math.sin(d) * Math.cos(la2 * RAD);
  return (Math.atan2(y, Math.cos(la1 * RAD) * Math.sin(la2 * RAD) - Math.sin(la1 * RAD) * Math.cos(la2 * RAD) * Math.cos(d)) / RAD + 360) % 360;
}
/** Platsen [lon, lat] på avståndet d (radianer) från a i riktningen az (grader). */
export function flytta([lon, lat], az, d) {
  const s = Math.sin(lat * RAD) * Math.cos(d) + Math.cos(lat * RAD) * Math.sin(d) * Math.cos(az * RAD);
  const dl = Math.atan2(Math.sin(az * RAD) * Math.sin(d) * Math.cos(lat * RAD), Math.cos(d) - Math.sin(lat * RAD) * s);
  return [((lon + dl / RAD + 540) % 360) - 180, Math.asin(kl(s, -1, 1)) / RAD];
}
/** Vågens fart (radianer per timme) i varje hel riktning 0–359, vägd ur platserna { az, fart, vikt }: de som ligger åt samma håll väger mest, inom ungefär bredd grader. */
export const fartRunt = (platser, bredd = 3) => Array.from({ length: 360 }, (_, az) => {
  let summa = 0, vikt = 0;
  for (const p of platser) { const d = Math.abs((p.az - az + 540) % 360 - 180), v = (p.vikt ?? 1) / (1 + (d / bredd) ** 2); summa += p.fart * v; vikt += v; }
  return summa / vikt;
});
/** Hur långt (radianer) en havsvåg når i riktningen az innan den möter land som är bredare än stopp. Öar passeras. arLand([lon, lat]) */
export function rackvidd(fran, az, arLand, stopp = 0.06, steg = 0.005) {
  let land = 0;
  for (let d = steg; d < Math.PI; d += steg) {
    land = arLand(flytta(fran, az, d)) ? land + steg : 0;
    if (land > stopp) return d - land;
  }
  return Math.PI;
}

// ---------- Rutter (js/animationer/rutt.js). En rad i track: figur, timme, latitud, longitud och ibland signal ----------
const [TIMME, LAT, LON] = [1, 2, 3];
const lonlat = r => [r[LON], r[LAT]];
/** Källans timme vid ms: rät linje mellan de steg som har hour, stilla före det första och efter det sista. falt: month i spridning.js. */
export function timmeVid(steps, ms, falt = 'hour') {
  const fasta = steps.filter(s => s[falt] !== undefined), i = fasta.findLastIndex(s => s.at <= ms);
  if (i < 0) return fasta[0][falt];
  const a = fasta[i], b = fasta[i + 1];
  return b ? a[falt] + (b[falt] - a[falt]) * (ms - a.at) / (b.at - a.at) : a[falt];
}
/** Den första tiden (ms) då källans timme är nådd. */
export function tidForTimme(steps, timme, falt = 'hour') {
  const fasta = steps.filter(s => s[falt] !== undefined), i = fasta.findIndex(s => s[falt] >= timme);
  if (i <= 0) return i ? Infinity : fasta[0].at;
  const a = fasta[i - 1], b = fasta[i];
  return a.at + (b.at - a.at) * (timme - a[falt]) / (b[falt] - a[falt]);
}
/** Punkten andelen u av vägen längs storcirkeln mellan två platser [lon, lat]. */
export function storcirkel(a, b, u) {
  const v = vinkel(a, b);
  if (v < 1e-9) return a;
  const [p, q] = [a, b].map(([lo, la]) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)]);
  const s = Math.sin((1 - u) * v) / Math.sin(v), t = Math.sin(u * v) / Math.sin(v), [x, y, z] = p.map((c, k) => c * s + q[k] * t);
  return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
}
/** Ruttens längd i radianer. */
export const ruttLangd = rader => rader.slice(1).reduce((sum, r, i) => sum + vinkel(lonlat(rader[i]), lonlat(r)), 0);
/** Läget på rutten vid en timme, eller (timme null) efter sträckan langd i radianer. ostut: färden går åt öster. rad: raden, även dess signal, mellan två rader. */
export function ruttVid(rader, timme, langd = 0) {
  let fore = 0, u = 0, i = 0, bit = 0;
  for (; i < rader.length - 1; i++) {
    bit = vinkel(lonlat(rader[i]), lonlat(rader[i + 1]));
    u = timme === null ? (bit ? (langd - fore) / bit : 1) : (timme - rader[i][TIMME]) / (rader[i + 1][TIMME] - rader[i][TIMME]);
    if (u < 1 || i === rader.length - 2) break;
    fore += bit;
  }
  u = kl(u);
  const [lon, lat] = storcirkel(lonlat(rader[i]), lonlat(rader[i + 1]), u);
  const fram = rader.slice(0, i + 2).findLast((r, k) => k && r[LON] !== rader[k - 1][LON]), bak = rader[rader.indexOf(fram) - 1];
  return { lat, lon, langd: fore + bit * u, ostut: !fram || (fram[LON] - bak[LON] + 540) % 360 - 180 > 0, rad: radVid(rader, i + u, [LON]) };
}
/** Kamerans läge { lat, lon, zoom } vid en timme ur raderna [timme, lat, lon, zoom]: mjukt mellan två rader, närmaste vägen över datumlinjen. */
export function kameraVid(rader, timme) {
  const i = Math.max(0, rader.findLastIndex(r => r[0] <= timme)), a = rader[i], b = rader[i + 1] ?? a, del = b === a ? 0 : mjuk(a[0], b[0], timme);
  const [, lat, lon, zoom] = a.map((v, j) => v + (j === 2 ? (b[2] - v + 540) % 360 - 180 : b[j] - v) * del);
  return { lat, lon, zoom };
}
/** Delar en linje där den passerar datumlinjen, så att Platt karta inte får ett streck tvärs över. */
export function bitarUtanDatumlinje(punkter) {
  const bitar = [[]];
  punkter.forEach((p, i) => { if (i && Math.abs(p.lon - punkter[i - 1].lon) > 180) bitar.push([]); bitar.at(-1).push(p); });
  return bitar;
}

/** Askmoln och strömmar (askmoln.js): räckvidden i km åt hållet az (grader). km är den längsta, åt hållet riktning; bak är räckvidden åt motsatt håll.
 *  Med bak 0 blir det en smal tunga, annars en jämn, sned rundel. */
export function raknaUt(km, riktning, bak, az) {
  const mot = (1 + Math.cos((az - riktning) * RAD)) / 2;
  return bak + (km - bak) * (bak > 0 ? mot : mot ** 8);
}

// ---------- Nedfall (js/animationer/nedfall.js) ----------
/** Tiden då en plats nås: mitt i spannet. Hela tal är dygn, och då räknas mitt på dagen; decimaltal är klockslag och räknas som de står. Rad 0 är där det började. */
export const dagMitt = (fran, till, rad) => (fran + till) / 2 + (rad && Number.isInteger(fran) && Number.isInteger(till) ? 0.5 : 0);
/** När en slöja når platsen [lon, lat] och hur tät den är där (0–1), ur platserna { at, dag }: de närmaste väger mest. Tätheten avtar från nara till borta kilometer från närmaste plats. */
export function dagVid(platser, at, nara = 250, borta = 600) {
  let summa = 0, vikt = 0, minst = Infinity;
  for (const p of platser) { const d = vinkel(p.at, at) * 6371, v = 1 / (d + 20) ** 3; summa += p.dag * v; vikt += v; minst = Math.min(minst, d); }
  return { dag: summa / vikt, tat: 1 - mjuk(nara, borta, minst) };
}

/** Dagen då en slöja som drar från källan mot platserna i mal ({ at, dag }) senast har nått [lon, lat]: den växer sammanhängande längs vägen, och senare vid sidan av den. Utanför stråken ett stort tal. */
export function strakVid(kalla, mal, [lon, lat]) {
  const bredd = Math.cos(kalla.at[1] * RAD), km = 6371 * RAD, plan = ([lo, la]) => [(lo - kalla.at[0]) * bredd * km, (la - kalla.at[1]) * km], [px, py] = plan([lon, lat]);
  return Math.min(...mal.map(m => {
    const [x, y] = plan(m.at), u = kl((px * x + py * y) / (x * x + y * y)), bort = Math.hypot(px - x * u, py - y * u);
    return kalla.dag + (m.dag - kalla.dag) * u + Math.max(0, bort - 30 - 70 * u) / 12;
  }));
}
/** Var slöjans kant ska dras (1) och inte (0): små hål i mitten, där det bara saknas en mätplats i närheten, får ingen linje, för de ser annars ut som märkta platser. tat är rutornas täthet, W rutor per rad. */
export function kantVid(tat, W, grans) {
  const H = tat.length / W, ute = new Uint8Array(tat.length), ko = [], ta = (x, y) => { const i = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && !ute[i] && tat[i] < grans) { ute[i] = 1; ko.push(i); } };
  for (let x = 0; x < W; x++) { ta(x, 0); ta(x, H - 1); }
  for (let y = 0; y < H; y++) { ta(0, y); ta(W - 1, y); }
  while (ko.length) { const i = ko.pop(), x = i % W, y = (i - x) / W; ta(x + 1, y); ta(x - 1, y); ta(x, y + 1); ta(x, y - 1); }
  const kant = new Uint8Array(tat.length).fill(1), RUNT = 4;
  tat.forEach((q, i) => { if (q >= grans || ute[i]) return; const x = i % W, y = (i - x) / W; for (let b = Math.max(0, y - RUNT); b <= Math.min(H - 1, y + RUNT); b++) for (let a = Math.max(0, x - RUNT); a <= Math.min(W - 1, x + RUNT); a++) kant[b * W + a] = 0; });
  return kant;
}

// ---------- Skuggan av en pinne på en rund jord (skugga.js), i ett snitt med jordens mitt i origo och solen rakt uppåt ----------
/** Pinnen står vinkeln v (radianer) åt vänster från platsen där solen står rakt över. Ger dess fot, topp och punkten på marken där skuggan slutar. */
export function pinnen(v, radie, langd) {
  const topp = [-(radie + langd) * Math.sin(v), (radie + langd) * Math.cos(v)];
  return { fot: [-radie * Math.sin(v), radie * Math.cos(v)], topp, skugga: [topp[0], Math.sqrt(Math.max(0, radie ** 2 - topp[0] ** 2))] };
}

// ---------- En kort flykt sedd från sidan (js/animationer/raket.js): lodrätt upp, i en båge och ner på samma nivå ----------
/** Bågen med källans höjd, avstånd och väglängd (meter). at(u) ger punkten { x, y } andelen u av vägen; langd är bågens längd. */
export function bage({ hojd, avstand, vag }) {
  const y1 = hojd * 4 / 3; // en kubisk Bézierkurva med båda styrpunkterna på den höjden når exakt hojd
  const punkter = b => Array.from({ length: 401 }, (_, i) => { const t = i / 400, s = 1 - t; return { x: 3 * s * t * t * b + t ** 3 * avstand, y: 3 * s * t * y1 }; });
  const mat = p => { const sum = [0]; for (let i = 1; i < p.length; i++) sum.push(sum[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); return sum; };
  // Den andra styrpunkten flyttas i sidled tills bågen är så lång som källan säger
  let a = avstand * 0.5, b = avstand * 1.6;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (mat(punkter(m)).at(-1) < vag) a = m; else b = m; }
  const p = punkter((a + b) / 2), sum = mat(p), langd = sum.at(-1);
  return {
    langd, topp: p.reduce((h, q) => (q.y > h.y ? q : h)),
    at(u) {
      const mal = kl(u) * langd, i = Math.min(p.length - 2, Math.max(0, sum.findLastIndex(v => v <= mal))), v = kl((mal - sum[i]) / (sum[i + 1] - sum[i]));
      return { x: p[i].x + (p[i + 1].x - p[i].x) * v, y: p[i].y + (p[i + 1].y - p[i].y) * v };
    },
  };
}

// ---------- En låg bana runt jorden, sedd på kartan (js/animationer/manfard.js) ----------
const DYGN = 1436.07; // minuter för ett varv av jorden mot stjärnorna
/** Platsen [lon, lat] rakt under farkosten t minuter efter start [lon, lat]. lutning: banans, i grader; varv: minuter per varv; norrut: farkosten är på väg norrut vid starten. vinkeln: hur långt den har gått i banan, om farten inte är jämn. */
export function underBanan([lon, lat], lutning, varv, t, norrut = true, vinkeln = 2 * Math.PI * t / varv) {
  const i = lutning * RAD, bagen = Math.asin(kl(Math.sin(lat * RAD) / Math.sin(i), -1, 1)), u0 = norrut ? bagen : Math.PI - bagen;
  const langd = u => Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)), u = u0 + vinkeln;
  const lo = lon + (langd(u) - langd(u0)) / RAD - 360 * t / DYGN;
  return [((lo + 540) % 360 + 360) % 360 - 180, Math.asin(Math.sin(i) * Math.sin(u)) / RAD];
}

// ---------- Meteorskurar (js/animationer/stjarnfall.js) ----------
/** Minuten då andelen u av en skurs meteorer har fallit, när tätheten ökar jämnt från första till tätaste minuten och minskar jämnt till sista. */
export function skurtid([forsta, topp, sista], u) {
  const hela = sista - forsta, fore = (topp - forsta) / hela;
  return u < fore ? forsta + Math.sqrt(u * hela * (topp - forsta)) : sista - Math.sqrt((1 - u) * hela * (sista - topp));
}

// ---------- Ett slag som skiss (js/animationer/strid.js). En rad i track: trupp, vad den gör (0 går, 1 skjuter, 2 viker, 3 slås ut), från, till (ms), x, y, riktning ----------
/** Truppens läge vid ms: { x, y, riktning (grader från norr), los (0 ordnad, 1 slagen) }. start: { at: [x, y], facing } */
export function truppVid(rader, nr, start, ms) {
  let [x, y] = start.at, riktning = start.facing, los = 0;
  for (const [trupp, gor, fran, till, x1, y1, r1] of rader) {
    if (trupp !== nr || ms < fran) continue;
    const u = mjuk(fran, till, ms);
    if (gor === 0 || gor === 2) { x += (x1 - x) * u; y += (y1 - y) * u; }
    if (gor !== 1) riktning += ((r1 - riktning + 540) % 360 - 180) * (gor === 2 ? mjuk(fran, fran + 500, ms) : u);
    if (gor >= 2) los = Math.max(los, u);
  }
  return { x, y, riktning, los };
}
/** Skotten i luften vid ms: { i, u } för skott nummer i av antal, andelen u av vägen. En salva börjar var varje ms och alla hinner fram före till. */
export function skottVid(fran, till, ms, antal, varje, flykt) {
  const ut = [];
  for (let start = fran; start + flykt * 1.4 <= till && start <= ms; start += varje)
    for (let i = 0; i < antal; i++) { const u = (ms - start - ((i * 7) % antal) / antal * flykt * 0.4) / flykt; if (u > 0 && u < 1) ut.push({ i, u }); }
  return ut;
}

/** Hur många grader jorden vrider sig åt öster på t minuter, mot stjärnorna. */
export const jordvridning = t => 360 * t / DYGN;
/** En satellits plats [lon, lat, km över ytan] t minuter efter starten över [lon, lat], sedd utan jordens vridning (js/animationer/satellit.js). Banan är en
 *  ellips med lägsta och högsta höjden i km; den lägsta punkten läggs vid starten, och satelliten går fortast där (Keplers andra lag). */
export function satellitVid({ lon, lat, lagst, hogst, lutning, varv, norrut = true }, t) {
  const a = 6378 + (lagst + hogst) / 2, e = (hogst - lagst) / 2 / a, m = 2 * Math.PI * t / varv;
  let ex = m;
  for (let k = 0; k < 8; k++) ex -= (ex - e * Math.sin(ex) - m) / (1 - e * Math.cos(ex));
  const vid = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(ex / 2), Math.sqrt(1 - e) * Math.cos(ex / 2)); // vinkeln från den lägsta punkten
  const [lo, la] = underBanan([lon, lat], lutning, Infinity, 0, norrut, vid);
  return [lo, la, a * (1 - e * Math.cos(ex)) - 6378];
}

// ---------- Skuggan under en solförmörkelse (manskugga.js). En rad i track: minut, latitud, longitud, solens höjd och riktning, bandets bredd ----------
const enhet = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const prick = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a, b, k = 1) => a.map((v, i) => v - k * b[i]), norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
/** Minuterna då kärnskuggan når och lämnar platsen [lon, lat], på en sekund när, räknat ur bantabellen. Null om platsen ligger utanför bandet. */
export function skuggtid(rader, plats) {
  const q = enhet(plats);
  let fran = null;
  for (let i = 0; i < rader.length - 1; i++) for (let sek = 0; sek < 60; sek++) {
    const r = radVid(rader, i + sek / 60, [4]), p = enhet([r[2], r[1]]), h = r[3] * RAD, a = r[4] * RAD;
    const ost = norm(kryss([0, 0, 1], p)), norr = kryss(p, ost), sol = [0, 1, 2].map(k => norr[k] * Math.cos(h) * Math.cos(a) + ost[k] * Math.cos(h) * Math.sin(a) + p[k] * Math.sin(h));
    const fart = norm(minus(enhet([rader[i + 1][2], rader[i + 1][1]]), enhet([rader[i][2], rader[i][1]])));
    const c = prick(norm(kryss(p, fart)), norm(minus(sol, p, prick(sol, p)))), radie = r[5] / 2 / 6371 / Math.sqrt(1 - c * c + c * c / Math.sin(h) ** 2);
    const v = minus(q, p), inne = Math.hypot(...minus(v, sol, prick(v, sol))) < radie;
    if (inne && fran === null) fran = r[0];
    if (!inne && fran !== null) return [fran, r[0]];
  }
  return null;
}

// ---------- En serie händelser i årsordning (js/animationer/serie.js) ----------
/** Året (decimaltal) vid ms ur klockans hållpunkter [ms, år]: rät linje mellan dem, stilla före den första och efter den sista. */
export function arVid(klocka, ms) {
  const i = klocka.findLastIndex(k => k[0] <= ms);
  if (i < 0) return klocka[0][1];
  const a = klocka[i], b = klocka[i + 1];
  return b ? a[1] + (b[1] - a[1]) * (ms - a[0]) / (b[0] - a[0]) : a[1];
}
/** Hur starkt ett område i scenen omraden lyser ett visst år (0–1): in under spannet fran–till, och ut under sist–borta om arten försvinner därifrån (#4965). */
export const omradeStyrka = ({ fran, till, sist, borta }, ar) => mjuk(fran, Math.max(till, fran + 100), ar) * (sist === undefined || sist === null ? 1 : 1 - mjuk(sist, Math.max(borta, sist + 100), ar));
/** Var en vandrande figur är ett visst år, ur punkterna [år, latitud, longitud]: jämnt längs storcirkeln mellan två platser, stilla före den första och efter den sista. */
export function vandringVid(punkter, ar) {
  const i = Math.max(0, punkter.findLastIndex(p => p[0] <= ar)), a = punkter[i], b = punkter[i + 1];
  if (!b || ar <= a[0]) return { lat: a[1], lon: a[2] };
  const [lon, lat] = storcirkel([a[2], a[1]], [b[2], b[1]], (ar - a[0]) / (b[0] - a[0]));
  return { lat, lon };
}
/** Den första tiden (ms) då klockan når året, Infinity om den aldrig gör det. */
export function tidForAr(klocka, ar) {
  const i = klocka.findIndex(k => k[1] >= ar);
  if (i <= 0) return i ? Infinity : klocka[0][0];
  const a = klocka[i - 1], b = klocka[i];
  return a[0] + (b[0] - a[0]) * (ar - a[1]) / (b[1] - a[1]);
}
/**
 * Scenen signal: var de tre korta tecknen (S i morse) är på vägen, 0 till 1, eller null när de inte är ute. En ny signal går när den förra är framme,
 * och alla hinner fram före slutet av play. framme: millisekunden då det första tecknet är framme.
 */
export function signalVid([start, slut], ms = start, { resa = 2200, lucka = 200 } = {}) {
  const varv = resa + 3 * lucka, antal = Math.max(1, Math.floor((slut - start) / varv)), nr = Math.floor((ms - start) / varv);
  const lagen = [0, 1, 2].map(i => { const u = (ms - start - nr * varv - i * lucka) / resa; return nr < 0 || nr >= antal || u < 0 || u > 1 ? null : u; });
  return { lagen, framme: start + resa };
}

/**
 * Figurens vridning (radianer, 0 = åt öster i bilden, moturs) för varje ögonblick, räknad en gång ur kursen. Figuren vänds högst en dryg tredjedel in i
 * eller ut ur bilden, så att siluetten alltid går att läsa, byter sida först när kursen tydligt har gjort det och håller i sig (hall, ms), och vänder lugnt (vandning, ms åt var sida) i stället för att hoppa.
 * kurs(ms) ger [mot öster, mot norr].
 */
export function vridningar(kurs, slut, { steg = 40, mjukt = 450, mest = 0.6, hall = 1500, vandning = 650 } = {}) {
  const n = Math.ceil(slut / steg) + 1, lut = [], sida = [], vast = [];
  for (let i = 0; i < n; i++) {
    const [ost, norr] = kurs(Math.min(slut, i * steg)), langd = Math.hypot(ost, norr);
    lut.push(langd > 1e-9 ? Math.atan2(norr, Math.abs(ost)) / (Math.PI / 2) * mest : lut[i - 1] ?? 0);
    sida.push(langd > 1e-9 && Math.abs(ost) / langd > 0.3 ? Number(ost < 0) : null); // null: nästan rakt norr- eller söderut, eller still
  }
  let nu = sida.find(s => s !== null) ?? 0;
  for (let i = 0; i < n; i++) { // byter sida bara om den nya håller i sig: en kort krök får inte figuren att snurra
    if (sida[i] !== null && sida[i] !== nu && !sida.slice(i, i + Math.max(1, Math.round(hall / steg))).includes(nu)) nu = sida[i];
    vast.push(nu);
  }
  const jamna = (v, ms) => { const b = Math.round(ms / steg); return v.map((_, i) => { let s = 0; for (let k = -b; k <= b; k++) s += v[Math.max(0, Math.min(n - 1, i + k))]; return s / (2 * b + 1); }); };
  const l = jamna(lut, mjukt), s = jamna(vast, vandning), jamn = l.map((x, i) => x * (1 - s[i]) + (Math.PI - x) * s[i]); // från väst till öst svänger den alltid med samma sida mot betraktaren
  return ms => { const x = Math.min(n - 1, ms / steg), i = Math.min(n - 2, Math.floor(x)); return jamn[i] + (jamn[i + 1] - jamn[i]) * (x - i); };
}

/**
 * Ett fartyg som girar åt babord och skrapar styrbords bog mot ett isberg i origo (#4904), s sekunder från att skrovet möter isen. Enheten är
 * fartygets längd. Giren är två streck (22,5 grader) och klar före träffen; sedan glider skrovet längs isen och fartyget saktar in.
 */
export function girVid(s) {
  const GIR = Math.PI / 8, HALV = 0.052, FORLIG = 0.4, FART = 0.42;
  const vag = u => (u < 0 ? u * FART : FART * 1.2 * (1 - Math.exp(-u / 1.2))), gir = l => GIR * mjuk(-0.95, -0.3, l);
  const l = vag(s), c = Math.cos(GIR), si = Math.sin(GIR);
  // Fartygets mitt när bogen rör isen, och därifrån längs kursen
  let x = -FORLIG * c - HALV * si, z = FORLIG * si - HALV * c;
  if (l >= 0) return { x: x + l * c, z: z - l * si, gir: GIR };
  const n = Math.ceil(-l / 0.01), d = l / n;
  for (let i = 0; i < n; i++) { const h = gir(d * (i + 0.5)); x += d * Math.cos(h); z -= d * Math.sin(h); }
  return { x, z, gir: gir(l) };
}

/**
 * Kollisionen vid tiden ms, när skrovet möter isen vid traff: k är hur nära kameran är (0–1), x, z och gir fartygets läge i den nära bilden och syns
 * hur mycket av isberget som syns. Fartyget är på sin rätta plats innan berget syns, så att det aldrig seglar genom isen.
 */
export const naraVid = (ms, traff) => mjuk(traff - 3300, traff - 900, ms) * (1 - mjuk(traff + 2000, traff + 4300, ms));
export function krockVid(ms, traff, k = naraVid(ms, traff)) {
  const UTE = 0.55, { x, z, gir } = girVid((ms - traff) / 1000), p = mjuk(0, UTE, k);
  return { k, x: x * p, z: z * p, gir: gir * p, p, syns: mjuk(UTE, 0.85, k) };
}
