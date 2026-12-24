// Animationen strid (#4739): ett slag som en schematisk skiss på kartan. Trupperna är block av små tecken, rörelserna är pilar och båda sidor ritas på
// samma sätt. Allt som skiljer slagen åt står i track: tidsåldern (era), sidorna, terrängen, trupperna och rörelserna. Lägena är schematiska, aldrig
// uppmätta, och därför visas en egen ruta i stället för en karta. En trupp som slås tillbaka eller slås ut glesnar och bleknar. Inga människor, ingen eld
// och inga explosioner ritas, och inga siffror står i bilden. Slutbilden visar alla rörelser och var trupperna till sist fanns.
import { THREE } from '../globe.js';
import { t as text } from '../model.js';
import { ui } from '../i18n.js';
import { kl, mjuk, stegVid, truppVid, skottVid } from './bana.js';
import { skiss } from './skiss.js';

const [TRUPP, ART, FRAN, TILL, X, Y] = [0, 1, 2, 3, 4, 5], GA = 0, SKJUT = 1, VIK = 2; // kolumnerna i track och vad en rad gör
const SIDOR = ['--parchment', '--map-sea-label'], LAGE = 0.42, BLEK = 0.4; // sidornas färger väger lika; skissens bredd i klotradier och hur mycket en slagen trupp bleknar
/** Tecknen, en per sort: konvexa ytor med nosen uppåt, cirka två enheter stora. */
const TECKEN = {
  foot: [[[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]],
  bow: [[[-1, -0.7], [0, 0.5], [0, 1.1], [-1, -0.1]], [[1, -0.7], [0, 0.5], [0, 1.1], [1, -0.1]]],
  horse: [[[0, -1.3], [0.85, 0], [0, 1.3], [-0.85, 0]]],
  gun: [[[-0.8, -0.8], [0.8, -0.8], [0.8, 0], [-0.8, 0]], [[-0.22, 0], [0.22, 0], [0.22, 1.4], [-0.22, 1.4]]],
  cannon: [[[-1.3, -0.5], [1.3, -0.5], [1.3, 0.2], [-1.3, 0.2]], [[-0.4, 0.2], [0.4, 0.2], [0.4, 2.2], [-0.4, 2.2]]],
  ship: [[[-1.1, -3.2], [1.1, -3.2], [1.1, 1.8], [0, 3.4], [-1.1, 1.8]]],
  plane: [[[-0.3, -1.2], [0.3, -1.2], [0.3, 1.2], [-0.3, 1.2]], [[-1.5, 0], [1.5, 0], [1.5, 0.5], [-1.5, 0.5]], [[-0.7, -1.2], [0.7, -1.2], [0.7, -0.8], [-0.7, -0.8]]],
};
/** Tidsålderns skott: var hur många millisekunder de kommer, hur länge de är i luften, hur långa de är och om de har spets. */
const SKOTT = {
  medieval: { var: 850, flykt: 750, langd: 3.4, bredd: 0.16, spets: true },
  gunpowder: { var: 1300, flykt: 420, langd: 1.6, bredd: 0.22 },
  industrial: { var: 420, flykt: 300, langd: 1.1, bredd: 0.2 },
  modern: { var: 420, flykt: 300, langd: 1.1, bredd: 0.2 },
};

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri, friKarta }) {
  const { era, frame: [vanster, botten, hoger, topp], sides, units, rows, clock } = post.track, terrain = post.track.terrain.filter(t => !(t.wide && smal())), skott = SKOTT[era];
  // På mobil står den ena sidans namn i en remsa ovanför skissen och den andras under, så att långa namn får plats
  const remsa = smal() ? 7 : 0, upp = topp + remsa, ner = botten - remsa, namnet = i => remsa ? [vanster + 4, i ? ner + 5 : upp - 5] : [...sides[i].at];
  const plats = data.byId[post.event].location.coordinates;
  const s = skiss({ globe, grupp, farg, etikett, smal, fri, plats, kanter: { vanster: -vanster, hoger, upp, ner: -ner }, bredd: LAGE, exakt: true });

  // ---------- Formerna: allt är konvexa ytor i skissens enheter, så att samma former ritas på globen och i Platt karta ----------
  const vrid = (form, x, y, grader, m = 1) => { const a = grader * Math.PI / 180, [c, d] = [Math.cos(a) * m, Math.sin(a) * m]; return form.map(([p, q]) => [x + p * c + q * d, y - p * d + q * c]); };
  const streck = ([x0, y0], [x1, y1], b) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * b, ny = (x1 - x0) / l * b; return [[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]]; };
  const hallet = ([x0, y0], [x1, y1]) => Math.atan2(x1 - x0, y1 - y0) * 180 / Math.PI; // grader från norr, medsols
  const mellan = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  /** Den andra sidans tecken är ihåliga, så att sidorna inte skiljs åt bara av färgen. Ringen delas i konvexa bitar. */
  const ihalig = form => { const m = [0, 1].map(k => form.reduce((sum, p) => sum + p[k], 0) / form.length), inre = form.map(p => mellan(m, p, 0.5)); return form.map((p, i) => { const j = (i + 1) % form.length; return [p, form[j], inre[j], inre[i]]; }); };
  const sidans = (sida, form) => sida ? ihalig(form) : [form];
  const linje = (p, b) => p.slice(1).map((q, i) => streck(p[i], q, b));

  const MARK = {
    river: t => linje(t.points, 0.55),
    line: t => linje(t.points, 0.3),
    fence: t => [...linje(t.points, 0.25), ...t.points.slice(1).flatMap((q, i) => { const p = t.points[i], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2)); return Array.from({ length: n + 1 }, (_, k) => vrid([[-0.2, -1.1], [0.2, -1.1], [0.2, 1.1], [-0.2, 1.1]], ...mellan(p, q, k / n), hallet(p, q) + 90)); })],
    // Sluttningen: korta streck nedför, åt höger om linjen
    slope: t => t.points.slice(1).flatMap((q, i) => { const p = t.points[i], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3)); return Array.from({ length: n }, (_, k) => vrid([[-0.16, 0], [0.16, 0], [0.16, 2.6], [-0.16, 2.6]], ...mellan(p, q, k / n), hallet(p, q) + 90)); }),
    area: t => [t.points],
    place: t => [vrid([[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]], ...t.points[0], 45)],
  };
  const av = val => terrain.filter(val).flatMap(t => MARK[t.kind](t)), ytor = av(t => t.kind === 'area'), sluttning = av(t => t.kind === 'slope'), orter = av(t => t.kind === 'place'), mark = av(t => !['area', 'slope', 'place'].includes(t.kind));

  /** Truppens tecken vid tiden ms. los: 0 i ordnad trupp, 1 när den är slagen, och då glesare. */
  const trupp = (u, i, ms) => {
    const { x, y, riktning, los } = truppVid(rows, i, u, ms), [n, rader] = u.size, gles = (u.gap ?? 2.3) * (1 + 0.4 * los);
    const former = [];
    for (let k = 0; k < n; k++) for (let r = 0; r < rader; r++) {
      const p = (k - (n - 1) / 2) * gles + los * Math.sin(k * 5 + r * 3) * 0.8, q = ((rader - 1) / 2 - r) * gles + los * Math.cos(k * 3 + r * 7) * 0.8;
      for (const f of TECKEN[u.kind]) former.push(...sidans(u.side, vrid(vrid(f, p, q, 0), x, y, riktning)));
    }
    return { former, los };
  };
  /** Rörelsepilen för en rad i track. Den som viker får en streckad pil. */
  const pil = (r, ms) => {
    const del = mjuk(r[FRAN], r[TILL], ms);
    if (del <= 0) return [];
    const a = truppVid(rows, r[TRUPP], units[r[TRUPP]], r[FRAN]), fran = [a.x, a.y], till = [r[X], r[Y]], langd = Math.hypot(till[0] - fran[0], till[1] - fran[1]);
    if (langd < 1) return [];
    const nu = mellan(fran, till, del), n = r[ART] === VIK ? Math.max(2, Math.round(langd / 3)) : 1, former = [];
    for (let k = 0; k < n && k / n < del; k++) former.push(streck(mellan(fran, till, k / n), mellan(fran, till, Math.min(del, (k + (n > 1 ? 0.55 : 1)) / n)), 0.28));
    former.push(vrid([[-1.2, -0.6], [1.2, -0.6], [0, 1.7]], ...nu, hallet(fran, till)));
    return former;
  };
  const skotten = (sida, ms) => rows.filter(r => r[ART] === SKJUT && units[r[TRUPP]].side === sida).flatMap(r => {
    const u = units[r[TRUPP]], { x, y, riktning } = truppVid(rows, r[TRUPP], u, ms), bredd = u.size[0] * (u.gap ?? 2.3), n = Math.min(9, u.size[0] + 2);
    return skottVid(r[FRAN], r[TILL], ms, n, skott.var, skott.flykt).flatMap(({ i, u: andel }) => {
      const sid = ((i + 0.5) / n - 0.5) * bredd, a = riktning * Math.PI / 180, fran = [x + Math.cos(a) * sid, y - Math.sin(a) * sid], till = [r[X] + Math.cos(a) * sid, r[Y] - Math.sin(a) * sid];
      const h = hallet(fran, till), p = mellan(fran, till, andel), form = [vrid([[-skott.bredd, -skott.langd], [skott.bredd, -skott.langd], [skott.bredd, 0], [-skott.bredd, 0]], ...p, h)];
      if (skott.spets) form.push(vrid([[-0.5, -0.4], [0.5, -0.4], [0, 0.9]], ...p, h));
      return form;
    });
  });
  /** 0-1: ett förband med show syns bara mellan de två tiderna (flygplan som lyfter och landar). */
  const syns = (u, ms) => u.show ? mjuk(u.show[0], u.show[0] + 300, ms) * (1 - mjuk(u.show[1] - 300, u.show[1], ms)) : 1;
  const flyttar = rows.filter(r => r[ART] === GA || r[ART] === VIK), slut = post.duration;

  // ---------- På globen ----------
  /** En yta vars former byts för varje bildruta. */
  const lager = (namn, ordning, full = 1) => {
    const geo = new THREE.BufferGeometry();
    let plats = 0;
    const m = s.yta(geo, namn, ordning, full);
    m.frustumCulled = false;
    m.rita = former => {
      const n = former.reduce((sum, f) => sum + f.length - 2, 0) * 9;
      if (n > plats) { plats = n * 2; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(plats), 3)); }
      if (plats) {
        const a = geo.attributes.position.array;
        let o = 0;
        for (const f of former) for (let i = 1; i < f.length - 1; i++) for (const [x, y] of [f[0], f[i], f[i + 1]]) { a[o++] = x; a[o++] = y; a[o++] = 0; }
        geo.attributes.position.needsUpdate = true;
      }
      geo.setDrawRange(0, n / 3);
    };
    return m;
  };
  lager('--ocean', 10).rita(ytor);
  lager('--control-line', 11, 0.55).rita(sluttning);
  lager('--control-line', 11).rita(mark);
  lager('--brass', 11).rita(orter);
  const pilar = lager('--lamp', 12, 0.9), trupper = units.map(u => lager(SIDOR[u.side], 13)), flykt = SIDOR.map(f => lager(f, 14, 0.95));
  // Teckenförklaringen: en ruta i sidans färg framför namnet
  const prov = [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]];
  const skyltar = sides.map((sida, i) => { lager(SIDOR[i], 15).rita(sidans(i, vrid(prov, ...namnet(i), 0))); return s.skylt(...namnet(i), text(sida.name), '', 9, -1); });
  // I mobil står det i rutans text i stället, där skylten annars täcker trupperna
  if (!smal()) skyltar.push(s.skylt(vanster, ner, ui('animation.schematic'), '', 6, -10));
  for (const t of terrain) if (t.name) skyltar.push(s.skylt(...t.at ?? t.points[0], text(t.name), '', t.side === 'west' ? -9 : 9, t.dy ?? 0));

  return {
    egenKlocka: true,
    rita(ms) {
      const inne = mjuk(1000, 2000, ms);
      s.tona(inne);
      for (const l of skyltar) l.visa(inne > 0.5);
      units.forEach((u, i) => { const { former, los } = trupp(u, i, ms); trupper[i].rita(former); trupper[i].material.opacity = inne * (1 - BLEK * los) * syns(u, ms); });
      pilar.rita(flyttar.flatMap(r => pil(r, ms)));
      flykt.forEach((f, i) => f.rita(skotten(i, ms)));
      return text(stegVid(clock, ms).text);
    },
    kamera: s.kamera,
    /** Platt karta: samma skiss, i den del av kartan som inget täcker, med en linje från platsen. */
    platt(ctx, W, H, u) {
      const f = friKarta({ wide: hoger - vanster, high: upp - ner });
      if (!f) return;
      const stil = namn => farg(namn).getStyle(), sx = f.px * W, sy = f.py * H; // sx, sy: en skärmpixel i kartbilden
      const skala = Math.min(330 / (hoger - vanster), (f.width / f.px - 16) / (hoger - vanster), (f.height / f.py - 16) / (upp - ner)); // skärmpixlar per enhet
      if (skala <= 0) return;
      const bredd = (hoger - vanster) * skala * sx, hojd = (upp - ner) * skala * sy, py = (90 - plats[1]) / 180 * H;
      const mitt = [(f.left + f.width / 2) * W, (f.top + f.height / 2) * H], x0 = mitt[0] - bredd / 2, y0 = mitt[1] - hojd / 2;
      // Kartan går runt: platsen på det varv som ligger närmast skissen, och skissen en gång till om den går över kartbildens kant
      let px = (plats[0] + 180) / 360 * W;
      px += Math.round((mitt[0] - px) / W) * W;
      for (const varv of [-1, 0, 1]) {
        if (Math.max(x0 + bredd, px) + varv * W < 0 || Math.min(x0, px) + varv * W > W) continue;
        ctx.save(); ctx.translate(varv * W, 0);
        ritaPlatt(ctx, u, stil, { x0, y0, bredd, hojd, px, py }, ([x, y]) => [x0 + (x - vanster) * skala * sx, y0 + (upp - y) * skala * sy]);
        ctx.restore();
      }
    },
  };

  function ritaPlatt(ctx, u, stil, { x0, y0, bredd, hojd, px, py }, xy) {
    const fyll = (former, namn, alfa = 1) => { ctx.globalAlpha = alfa; ctx.fillStyle = stil(namn); for (const f of former) { ctx.beginPath(); f.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...xy(p))); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; };
    ctx.strokeStyle = stil('--brass'); ctx.lineWidth = 1.5 * u;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(kl(px, x0, x0 + bredd), kl(py, y0, y0 + hojd)); ctx.stroke();
    ctx.fillStyle = stil('--night'); ctx.fillRect(x0, y0, bredd, hojd); ctx.strokeRect(x0, y0, bredd, hojd);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, bredd, hojd); ctx.clip();
    fyll(ytor, '--ocean'); fyll(sluttning, '--control-line', 0.55); fyll(mark, '--control-line'); fyll(orter, '--brass'); fyll(flyttar.flatMap(r => pil(r, slut)), '--lamp', 0.9);
    units.forEach((e, i) => { const { former, los } = trupp(e, i, slut); fyll(former, SIDOR[e.side], (1 - BLEK * los) * syns(e, slut)); });
    ctx.font = `600 ${12 * u}px sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    // Står namnen på samma rad och det vänstra är för långt flyttas det högra åt höger
    let forra = null;
    for (const { sida, i } of sides.map((sida, i) => ({ sida, i })).sort((p, q) => namnet(p.i)[0] - namnet(q.i)[0])) {
      const n = namnet(i), enhet = xy([1, 0])[0] - xy([0, 0])[0];
      if (forra && Math.abs(forra.y - n[1]) < 5) n[0] = Math.max(n[0], forra.slut);
      const [x, y] = xy(n), namn = text(sida.name);
      fyll(sidans(i, vrid(prov, ...n, 0)), SIDOR[i]);
      ctx.fillStyle = stil('--parchment'); ctx.fillText(namn, x + 8 * u, y);
      forra = { y: n[1], slut: n[0] + (ctx.measureText(namn).width + 20 * u) / enhet };
    }
    ctx.restore();
  }
}
