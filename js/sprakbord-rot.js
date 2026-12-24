// Rotsystemet i Språklabbet (#4697, skiss C1): språkens släktträd ritat som rötter i ett kopparstick. Bara geometri och SVG, inga texter:
// namnen kommer ur data/ord.json. Fast slumpfrö, så bilden blir likadan varje gång. Panelen och orden finns i js/sprakbord.js.
// Djup, längd och tjocklek är komposition och betyder ingenting. Ett nytt språk behöver en plats i både dator() och mobil().
export const S = (t, a = {}, ...b) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) if (a[k] !== undefined) n.setAttribute(k, a[k]); n.append(...b); return n; };
/** Från den här bredden på panelen ritas datorns stående träd, annars mobilens. */
export const BRED = 1040;

/* ---------- Kompositionen: en för bred skärm, en för smal. Koordinater i px. ---------- */
export function dator(vy) {
  const s = Math.min(1, (vy - 48) / 1200), ox = (vy - 1200 * s) / 2, X = x => ox + x * s, P = a => a.map(([x, y]) => [X(x), y]);
  return { hojd: 632, mark: [72], ord: s < .92 ? 33 : 40, familjer: [{ id: 'indo-european', x: X(602), y: 60 }, { id: 'uralic', x: X(1064), y: 60, sida: 'end' }],
    grenar: {
      germanic: { p: P([[478, -10], [476, 62], [428, 122], [310, 142], [214, 160], [170, 208]]), w: [44, 11], namn: [X(146), 212, 'end'], sys: 0 },
      romance: { p: P([[504, -10], [506, 80], [514, 148], [506, 208]]), w: [40, 12], namn: [X(480), 222, 'end'], sys: 0 },
      slavic: { p: P([[530, -10], [536, 72], [586, 130], [656, 160], [692, 214]]), w: [34, 9], namn: [X(714), 212, 'start'], sys: 0 },
      'indo-aryan': { p: P([[552, -10], [562, 58], [642, 104], [790, 122], [882, 158], [926, 222]]), w: [36, 9], namn: [X(948), 222, 'start'], sys: 0 },
      finnic: { p: P([[1080, -10], [1082, 74], [1070, 140], [1088, 214]]), w: [42, 10], namn: [X(1070), 292, 'end'], sys: 1 },
    },
    sprak: {
      en: { p: P([[142, 280], [116, 370], [104, 470]]) }, sv: { p: P([[172, 262], [188, 310], [234, 338], [280, 316]]), upp: 1 },
      fr: { p: P([[478, 290], [446, 400], [440, 526]]) }, es: { p: P([[548, 272], [600, 350], [604, 440]]) },
      ru: { p: P([[686, 266], [698, 312], [738, 338], [782, 316]]), upp: 1 }, hi: { p: P([[940, 300], [914, 390], [922, 474]]) },
      fi: { p: P([[1112, 290], [1090, 370], [1106, 452]]) },
    },
    granser: [[X(0) - 10, X(1010), 632], [X(1022), X(1200) + 10, 632]] };
}
export function mobil(vy) {
  const ox = Math.max(0, (vy - 460) / 2), R = 83, m2 = 654, y = [132, 216, 299, 382, 465, 548, m2 + 74], P = a => a.map(([x, b]) => [ox + x, b]);
  const gren = (x0, x1, yy, w, over = 34) => ({ p: P([[x0, -10], [x0, 60], [x1, (60 + yy) / 2], [x1 + 1, yy - 74], [x1 + 14, yy - 40], [82, yy - 12]]), w: [w, 8], namn: [ox + 66, yy - over, 'start'], sys: 0 });
  const germ = { p: P([[51, -10], [50, 50], [56, 88], [84, 118]]), w: [24, 9], namn: [ox + 91, 101, 'start'], sys: 0 };
  return { hojd: m2 + 128, mark: [62, m2], ord: 31, sida: 1, familjer: [{ id: 'indo-european', x: ox + 76, y: 50 }, { id: 'uralic', x: ox + 76, y: m2 - 12 }],
    grenar: { germanic: germ, romance: gren(41, 40, y[2], 22), slavic: gren(32, 28, y[4], 18),
      'indo-aryan': { ...gren(22, 18, y[5], 20), p: P([[22, -10], [22, 60], [17, 280], [15, 470], [28, 516], [52, y[5] - 10]]), namn: [ox + 40, y[5] + 43, 'start'] },
      finnic: { p: P([[36, m2 - 46], [38, m2 + 4], [50, m2 + 34], [82, y[6] - 12]]), w: [28, 8], namn: [ox + 76, m2 + 38, 'start'], sys: 1 } },
    sprak: { en: { p: P([[128, 138], [178, y[0]]]) }, sv: { p: P([[88, 160], [104, 206], [146, y[1]]]) },
      fr: { p: P([[136, y[2] + 5], [203, y[2]]]) }, es: { p: P([[88, 330], [120, 374], [201, y[3]]]) },
      ru: { p: P([[118, y[4] + 4], [160, y[4]]]) }, hi: { p: P([[84, y[5]]]) }, fi: { p: P([[122, y[6] + 5], [168, y[6]]]) } },
    granser: [[ox - 8, ox + 400, m2 - 34], [ox - 8, ox + 400, m2 + 126]] };
}

/* ---------- Rotsystemet. Fast slumpfrö, så bilden blir likadan varje gång. ---------- */
const slump = fro => () => { fro |= 0; fro = fro + 0x6D2B79F5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const n1 = v => v.toFixed(1);
const linje = p => 'M' + p.map(q => `${n1(q[0])} ${n1(q[1])}`).join('L');
/** Mjuk kurva genom punkterna, jämnt samplad, med en svag krökning som dör ut i ändarna. */
function kurva(p, r, sving) {
  const ra = [];
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], d = p[i + 2] ?? c;
    for (let k = 0; k < 40; k++) { const t = k / 40, t2 = t * t, t3 = t2 * t; ra.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  ra.push(p.at(-1));
  const L = [0]; for (let i = 1; i < ra.length; i++) L.push(L[i - 1] + Math.hypot(ra[i][0] - ra[i - 1][0], ra[i][1] - ra[i - 1][1]));
  const n = Math.max(6, Math.round(L.at(-1) / 3)), ut = [], f1 = r() * 6, f2 = r() * 6; let j = 0;
  for (let i = 0; i <= n; i++) { const m = L.at(-1) * i / n; while (j < L.length - 2 && L[j + 1] < m) j++; const u = (m - L[j]) / (L[j + 1] - L[j] || 1); ut.push([ra[j][0] + (ra[j + 1][0] - ra[j][0]) * u, ra[j][1] + (ra[j + 1][1] - ra[j][1]) * u]); }
  const N = normaler(ut);
  return ut.map((q, i) => { const s = i * 3, e = Math.min(1, i / 9, (n - i) / 9), a = sving * e * (Math.sin(s / 19 + f1) + .6 * Math.sin(s / 8.5 + f2)); return [q[0] + N[i][0] * a, q[1] + N[i][1] * a]; });
}
const normaler = c => c.map((_, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });

/** En avsmalnande rot: kontur, kopparstickets skuggstreck och ådring längs med. */
function rot(p, w0, w1, r, sving = 1.7, { kapa = 1, form = 1.25 } = {}) {
  let c = kurva(p, r, sving); const n0 = c.length - 1; c = c.slice(0, Math.round(c.length * kapa) + 2); const N = normaler(c), n = c.length - 1, fas = r() * 9;
  const w = c.map((_, i) => (w1 + (w0 - w1) * (1 - i / n0) ** form) * (1 + Math.min(1, i / 9, kapa < 1 ? (n - i) / 9 : 1) * (.09 * Math.sin(i / 5.5 + fas) + .06 * Math.sin(i / 2.3 + fas * 2))) / 2);
  const kant = s => c.map((q, i) => [q[0] + N[i][0] * w[i] * s, q[1] + N[i][1] * w[i] * s]);
  let fin = '', lang = '';
  for (let i = 3; i < n; i++) { if (w[i] < 1.7) continue;
    const sida = N[i][0] * .8 + N[i][1] * .6 > 0 ? 1 : -1, d = w[i] * (.75 + .55 * r()), a = w[i] * .96, T = [N[i][1], -N[i][0]], b = w[i] * .4;
    const q = (o, f) => `${n1(c[i][0] + N[i][0] * sida * o + T[0] * f)} ${n1(c[i][1] + N[i][1] * sida * o + T[1] * f)}`;
    fin += `M${q(a, 0)}Q${q(a - d * .5, b)} ${q(a - d, b * .9)}`;
    if (w[i] > 7 && r() < .4) fin += `M${q(-a, 0)}L${q(-a + w[i] * .3, b * .5)}`; }
  for (const o of [-.62, -.3, 0, .32]) { let pa = [];
    for (let i = 2; i < n; i++) { if (w[i] < 4.5 || r() < .045) { if (pa.length > 5) lang += linje(pa); pa = []; if (w[i] < 4.5) continue; } const u = o + .1 * Math.sin(i / 7 + fas + o * 9); pa.push([c[i][0] + N[i][0] * w[i] * u, c[i][1] + N[i][1] * w[i] * u]); }
    if (pa.length > 5) lang += linje(pa); }
  return { c, w, N, d: linje([...kant(1), ...kant(-1).reverse()]) + 'Z', fin, lang };
}
/** Fina sidorötter och hårrötter. En rot som skulle nå text, stjärnor eller den andra familjen växer inte alls. */
function harrot(x, y, v, langd, tjock, r, fri, djup, ut) {
  const p = [[x, y]]; let a = v, boj = (r() - .5) * .16;
  for (let s = 0; s < langd; s += 4) { boj += (r() - .5) * .13; boj *= .9; a += boj + Math.sin(Math.PI / 2 - a) * .025; x += Math.cos(a) * 4; y += Math.sin(a) * 4; if (!fri(x, y)) return false; p.push([x, y]); }
  const n = p.length, k = Math.ceil(n / 4);
  for (let i = 0; i < 4 && i * k < n - 1; i++) ut.push([tjock * (1 - i * .23), p.slice(i * k, (i + 1) * k + 1)]);
  if (djup) for (let i = 2; i < n - 2; i++) if (r() < .27) harrot(p[i][0], p[i][1], Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) + (r() < .5 ? -1 : 1) * (.45 + r() * .7), langd * (.25 + r() * .35) * (1 - i / n * .5), tjock * .55, r, fri, djup - 1, ut);
  return true;
}
function sidor(R, r, fri, ut, fran, tathet, langd) {
  for (let i = Math.round(R.c.length * fran); i < R.c.length - 3; i++) { if (r() > tathet) continue;
    const s = r() < .5 ? -1 : 1, t = Math.atan2(-R.N[i][0], R.N[i][1]), w = R.w[i];
    for (let f = 0; f < 3; f++) if (harrot(R.c[i][0] + R.N[i][0] * w * s * .8, R.c[i][1] + R.N[i][1] * w * s * .8, t + s * (.5 + r() * .7), langd * (.3 + r() * .8), Math.min(3.2, .8 + w * .3), r, fri, 2, ut)) break; }
}

/** Ritar rotsystemet i bredden `vy`. `trad` är data/ord.json:s tree och `namn` ger dess namn på sidans språk.
 *  Svaret: { K (kompositionen med stjärnornas lägen, kransar och ljus), svg, ram (rötternas banor per gren och språk), bandlag }. */
export function ritaRotter(vy, trad, namn) {
  const K = vy >= BRED ? dator(vy) : mobil(vy), grenar = trad.flatMap(f => f.branches), FOLJD = grenar.flatMap(g => g.languages.map(l => l.lang));
  const grenAv = Object.fromEntries(grenar.flatMap(g => g.languages.map(l => [l.lang, g.id]))), text = Object.fromEntries([...trad, ...grenar].map(x => [x.id, namn(x.name)]));
  const r = slump(4697), svg = S('svg', { 'aria-hidden': 'true' }), ram = {};
  const m = K.mark[0];
  // Textytor som rötter och ordens linjer ska gå fria från
  K.rutor = {};
  for (const l of FOLJD) { const [x, y] = K.sprak[l].p.at(-1), b = K.ord * 1.6; K.sprak[l].s = [x, y];
    K.rutor[l] = K.sida ? [x + 19, y - 27, x + 165, y + 26] : K.sprak[l].upp ? [x - b, y - 82, x + b, y - 14] : [x - b, y + 14, x + b, y + 82]; }
  const namnrutor = Object.entries(K.grenar).map(([g, { namn: [x, y, a] }]) => { const b = text[g].length * (K.sida ? 7.8 : 8.6); return a === 'end' ? [x - b - 4, y - 19, x + 5, y + 8] : [x - 5, y - 19, x + b + 4, y + 8]; });
  K.namnrutor = namnrutor;
  const allaRutor = [...Object.values(K.rutor), ...namnrutor], iRuta = (x, y, m = 3) => allaRutor.some(q => x > q[0] - m && x < q[2] + m && y > q[1] - m && y < q[3] + m);

  // Marken: glesnande streck som på en gravyr, och under dem stjärnor i jorden
  const mork = S('g');
  for (const [i, my] of K.mark.entries()) {
    if (i) mork.append(S('rect', { x: 0, y: my - 44, width: vy, height: 44, fill: 'url(#prova-ord-ovan2)' }), S('rect', { x: 0, y: my, width: vy, height: K.hojd - my, fill: 'url(#prova-ord-djup)' }));
    let yta = [], gras = '', skikt = ['', '', ''];
    const Y = x => my + 2.2 * Math.sin(x / 47) + 1.3 * Math.sin(x / 13 + 2);
    for (let x = -4; x <= vy + 4; x += 6) { yta.push([x, Y(x) + (r() - .5) * 1.1]);
      const kl = Math.sin(x / 61) + Math.sin(x / 23);
      if (r() < .3 + kl * .2) for (let k = 0; k < 3; k++) { const g = 3 + r() * 9, b = (r() - .5) * 8; gras += `M${n1(x + k * 1.6)} ${n1(Y(x))}q${n1(b * .2)} ${n1(-g * .6)} ${n1(b)} ${n1(-g)}`; } }
    for (let j = 0; j < 9; j++) for (let x = r() * 30; x < vy; x += 14 + r() * (14 + j * 16)) { const l = 5 + r() * (20 - j); skikt[Math.floor(j / 3)] += `M${n1(x)} ${n1(Y(x) + 5 + j * 4.2)}q${n1(l / 2)} ${n1(r() * 2)} ${n1(l)} 0`; }
    mork.append(S('path', { class: 'mark', d: linje(yta), 'stroke-width': 1.6 }), S('path', { class: 'mark', d: gras, 'stroke-width': .8, opacity: .75 }), ...skikt.map((d, k) => S('path', { class: 'mark', d, 'stroke-width': .8, opacity: .5 - k * .15 })));
  }
  for (let i = 0; i < vy * K.hojd / 3600; i++) { const x = r() * vy, y = m + 60 + (K.hojd - m - 66) * r() ** .8, z = r(); if (iRuta(x, y) || (!K.sida && y > K.hojd - 48)) continue; mork.append(S('circle', { class: 'damm', cx: n1(x), cy: n1(y), r: n1(.5 + z * z * .9), opacity: n1(.2 + z * .4) })); }

  const nytt = () => ({ k: S('g'), f: S('g'), g: S('g'), har: S('g') }), lager = [nytt(), nytt()], krans = S('g'), sken = S('g');
  const har = [[], []];
  const lagg = (R, nyckel, sys) => { const e = [S('path', { class: 'k', d: R.d }), S('path', { class: 'f', d: R.d }), S('path', { class: 'g fin', d: R.fin }), S('path', { class: 'g lang', d: R.lang })];
    lager[sys].k.append(e[0]); lager[sys].f.append(e[1]); lager[sys].g.append(e[2], e[3]); ram[nyckel] = e; return R; };
  const fria = K.granser.map(([a, b, c], i) => (x, y) => x > a && x < b && y < c && y > K.mark[K.sida ? i : 0] + 9 && !iRuta(x, y) && FOLJD.every(l => Math.hypot(x - K.sprak[l].s[0], y - K.sprak[l].s[1]) > 22));
  for (const [g, G] of Object.entries(K.grenar)) {
    const R = lagg(rot(G.p, G.w[0], G.w[1], r, K.sida ? 1 : 2, { kapa: .87 }), g, G.sys), i = R.c.length - 3;
    G.c = R.c; sidor(R, r, fria[G.sys], har[G.sys], .32, K.sida ? .1 : .17, K.sida ? 34 : 74);
    for (const l of FOLJD.filter(l => grenAv[l] === g)) {
      const Q = K.sprak[l];
      const T = lagg(rot([R.c[i], G.p.at(-1), ...Q.p], R.w[i] * 2, 2.4, r, K.sida ? 1.1 : 2, { form: 1.7 }), l, G.sys);
      Q.c = [...R.c.slice(0, i), ...T.c]; sidor(T, r, fria[G.sys], har[G.sys], .2, K.sida ? .13 : .2, K.sida ? 30 : 62);
      // Kransen av hårrötter som slår ut runt stjärnan när ordet kommer fram
      const kr = S('g', { class: 'krans' }), [x, y] = Q.s, in0 = T.c.at(-5), v0 = Math.atan2(y - in0[1], x - in0[0]);
      for (let k = 0; k < 13; k++) { const v = v0 + Math.PI + (k < 7 ? -1 : 1) * (.35 + (k % 7) * .21), s = 5 + r() * 5, L = 13 + r() * 12, p = [[x + Math.cos(v) * s, y + Math.sin(v) * s]]; let a = v, o = p[0]; for (let q = 0; q < L; q += 3) { a += (r() - .5) * .5; o = [o[0] + Math.cos(a) * 3, o[1] + Math.sin(a) * 3]; if (iRuta(o[0], o[1], -2)) break; p.push(o); } if (p.length > 2) kr.append(S('path', { d: linje(p), pathLength: 1 })); }
      krans.append(kr); Q.krans = kr; Q.sken = S('path', { class: 'sken', d: linje(Q.c), pathLength: 1 }); sken.append(Q.sken);
    }
  }
  har.forEach((h1, sys) => { const grupper = {}; for (const [w, p] of h1) (grupper[Math.max(.4, w).toFixed(1)] ??= []).push(linje(p));
    for (const w in grupper) lager[sys].har.append(S('path', { class: 'har', d: grupper[w].join(''), 'stroke-width': w })); });
  const ton = (id, stopp) => S('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, ...stopp.map(([o, c, a = 1]) => S('stop', { offset: o, style: `stop-color:${c};stop-opacity:${a}` })));
  const mask = (id, a, b) => [S('linearGradient', { id: id + 't', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: a, y2: b }, S('stop', { offset: 0, 'stop-color': '#000' }), S('stop', { offset: 1, 'stop-color': '#fff' })), S('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vy, height: K.hojd }, S('rect', { width: vy, height: K.hojd, fill: `url(#${id}t)` }))];
  const djup = [[0, 'color-mix(in srgb, var(--ocean) 88%, var(--night))'], [.45, 'color-mix(in srgb, var(--ocean) 48%, var(--night))'], [1, 'var(--night)']];
  svg.append(S('defs', {}, ton('prova-ord-djup', djup), ton('prova-ord-ovan2', [[0, 'var(--night-2)', 0], [1, 'var(--night-2)']]), ...mask('prova-ord-topp0', 0, m - 6), ...mask('prova-ord-topp1', K.sida ? K.mark[1] - 46 : 0, K.mark.at(-1) - 6)),
    S('rect', { width: vy, height: m, fill: 'var(--night-2)' }), S('rect', { y: m, width: vy, height: (K.sida ? K.mark[1] : K.hojd) - m, fill: 'url(#prova-ord-djup)' }), mork);
  const bandlag = S('g');
  svg.append(...lager.map((g, i) => S('g', { mask: `url(#prova-ord-topp${i})` }, g.har, g.k, g.f, g.g)), krans, sken,
    ...K.familjer.map(f => S('text', { class: 'namn familj', x: f.x, y: f.y, 'text-anchor': f.sida }, text[f.id])),
    ...Object.entries(K.grenar).map(([g, { namn: [x, y, a] }]) => S('text', { class: 'namn gren', x, y, 'text-anchor': a }, text[g])), bandlag);
  return { K, svg, ram, bandlag, FOLJD, grenAv };
}

/** Tecknen i rotspetsarna: form och inte bara färg skiljer sorterna åt. */
export const TECKEN = {
  knopp: () => [S('circle', { class: 'halo', r: 15 }), S('path', { class: 'knopp', d: 'M0 -12C3 -7 8 -4 7.5 3C7 8 3.5 10 0 10C-3.5 10 -7 8 -7.5 3C-8 -4 -3 -7 0 -12Z' }), S('path', { class: 'knopp blad', d: 'M0 -12C-4 -5 -4 3 0 10M0 -12C4 -5 4 3 0 10' })],
  samma: () => [S('circle', { class: 'halo', r: 17 }), S('path', { class: 'stjarna', d: 'M0 -14L2.7 -4.6L7 -7L4.6 -2.7L14 0L4.6 2.7L7 7L2.7 4.6L0 14L-2.7 4.6L-7 7L-4.6 2.7L-14 0L-4.6 -2.7L-7 -7L-2.7 -4.6Z' })],
  lan: () => [S('path', { class: 'stjarna lan', d: 'M0 -13L3.2 -3.2L13 0L3.2 3.2L0 13L-3.2 3.2L-13 0L-3.2 -3.2Z' })],
  annat: () => [S('circle', { class: 'prick', r: 4.2 }), S('circle', { class: 'prickring', r: 8.5 })],
  tom: () => [S('circle', { class: 'tom', r: 3.4 })],
};

/* ---------- Ordens linjer ---------- */
const korsar = ([x1, y1], [x2, y2], [a, b, c, d]) => { for (let i = 1; i < 60; i++) { const t = i / 60, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; if (x > a && x < c && y > b && y < d) return true; } return false; };
const skymd = (R, p, q, egna) => [...Object.values(R.K.rutor), ...R.K.namnrutor].some(r => korsar(p, q, r))
  || R.FOLJD.some(l => !egna.includes(l) && korsar(p, q, [R.K.sprak[l].s[0] - 13, R.K.sprak[l].s[1] - 13, R.K.sprak[l].s[0] + 13, R.K.sprak[l].s[1] + 13]));
/** Kortaste vägen mellan de framtagna orden i en grupp. En linje som skulle gå genom en text dras inte. */
function kanter(R, sprak) {
  const { K, FOLJD } = R;
  const par = sprak.flatMap((a, i) => sprak.slice(i + 1).map(b => { const p = K.sprak[a].s, q = K.sprak[b].s; return { a, b, p, q, l: Math.hypot(p[0] - q[0], p[1] - q[1]) }; }))
    .filter(k => ![...Object.values(K.rutor), ...K.namnrutor].some(r => korsar(k.p, k.q, r)) && FOLJD.every(l => l === k.a || l === k.b || !korsar(k.p, k.q, [K.sprak[l].s[0] - 13, K.sprak[l].s[1] - 13, K.sprak[l].s[0] + 13, K.sprak[l].s[1] + 13]))).sort((x, y) => x.l - y.l);
  const hop = Object.fromEntries(sprak.map(l => [l, l]));
  return par.filter(k => { if (hop[k.a] === hop[k.b]) return false; const f = hop[k.b]; for (const l in hop) if (hop[l] === f) hop[l] = hop[k.a]; return true; });
}
/** Knutpunkten för en grupp med tre eller fler ord, så att inget av orden ser ut som de andras ursprung. null om ingen plats går fri. */
function knutpunkt(R, sprak) {
  const P = sprak.map(l => R.K.sprak[l].s), xs = P.map(p => p[0]), ys = P.map(p => p[1]); let bast = null, minst = Infinity;
  for (let x = Math.min(...xs) - 60; x <= Math.max(...xs) + 60; x += 6) for (let y = Math.min(...ys) - 60; y <= Math.max(...ys) + 60; y += 6) {
    const L = P.map(p => Math.hypot(p[0] - x, p[1] - y)), summa = L.reduce((a, b) => a + b, 0);
    if (summa >= minst || Math.min(...L) < 40 || sprak.some((l, i) => skymd(R, P[i], [x, y], [l]))) continue;
    minst = summa; bast = [x, y];
  }
  return bast;
}
const kort = (p, q, a, b = a) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return [[p[0] + u[0] * a, p[1] + u[1] * a], [q[0] - u[0] * b, q[1] - u[1] * b]]; };

/** Linjerna mellan de framtagna orden `ute` i gruppen `alla`: [{ id, p, q }], och `mitt`, punkten som ett lån pekar på. */
export function gruppLinjer(R, alla, ute) {
  const k = alla.length > 2 && knutpunkt(R, alla);
  if (k) return { knut: ute.length > 1, mitt: k, linjer: ute.length < 2 ? [] : ute.map(l => { const [p, q] = kort(R.K.sprak[l].s, k, 18, 6); return { id: l, p, q }; }) };
  const ks = kanter(R, ute);
  return { knut: false, mitt: ks[0] && [(ks[0].p[0] + ks[0].q[0]) / 2, (ks[0].p[1] + ks[0].q[1]) / 2], linjer: ks.map(e => { const [p, q] = kort(e.p, e.q, 18); return { id: e.a + e.b, p, q }; }) };
}
export { kort };
