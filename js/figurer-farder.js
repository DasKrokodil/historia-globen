// 3D-figurerna till ruttanimationerna (#4904): det som färdas, en form per resa. Delas av provläget 3D-figurer (js/figurer.js) och scenerna i
// js/animationer/. Reglerna som i js/figurer-delar.js, och dessutom: fören (nosen) pekar åt +x, så att en scen kan vända figuren åt färdhållet.
// Formerna ska se ut som avbildningar, inte leksaker: rundade skrov med bord, tunna master med rigg, segel med våder och dämpade färger.
// Vad varje drag bygger på, och vad som är osäkert, står i docs/beslut/2026-12-25-figurer-farder.md. Illustrationer, inte skalenliga.
import { THREE } from './globe.js';

const EK = 0x6b5236, MORK_EK = 0x4a3826, LJUS_EK = 0x8b7150, DACK = 0x9c8763, SPIRA = 0x7a6245, DUK = 0xd9cdb1, ROTT = 0x8f4236, LINA = 0x2b2219;
const V = (x, y, z) => new THREE.Vector3(x, y, z), UPP = V(0, 1, 0);
const blanda = (a, b, t) => a + (b - a) * t;

/** En del med mjukt ljus och utan svarta kanter. */
function del(fig, geo, farg, mer = {}) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: farg, emissive: 0x15110a, side: THREE.DoubleSide, ...mer }));
  fig.add(mesh);
  return mesh;
}
/** En spira mellan två punkter, smalare mot spetsen: mast, rå, bogspröt, bom. */
function spira(fig, a, b, r, farg = SPIRA, spets = 0.55) {
  const fran = V(...a), d = V(...b).sub(fran), m = del(fig, new THREE.CylinderGeometry(r * spets, r, d.length(), 8), farg);
  m.position.copy(fran).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UPP, d.normalize());
  return m;
}
/** Riggens linor: par av punkter. */
function linor(fig, par, farg = LINA) {
  const geo = new THREE.BufferGeometry().setFromPoints(par.flat().map(p => V(...p)));
  fig.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: farg, transparent: true, opacity: 0.55 })));
}
/** Vanten: linorna från relingen upp till masten på båda sidor, med vevlingar. */
function vant(fig, x, topp, bas, b, { antal = 4, steg = 0.03, bak = 0.02 } = {}) {
  const par = [];
  for (const s of [-1, 1]) {
    const fot = i => [x - bak - i * steg, bas, s * b], pa = (i, t) => fot(i).map((v, k) => blanda(v, [x, topp, 0][k], t));
    for (let i = 0; i < antal; i++) par.push([fot(i), [x, topp, 0]]);
    for (let t = 0.12; t < 0.85; t += 0.12) par.push([pa(0, t), pa(antal - 1, t)]);
  }
  linor(fig, par);
}

/** Mellanliggande värden i en rad tvärsnitt, mjukt böjda (Catmull-Rom). */
function mjuka(snitt, antal) {
  return Array.from({ length: antal + 1 }, (_, n) => {
    const f = n / antal * (snitt.length - 1), i = Math.min(snitt.length - 2, Math.floor(f)), t = f - i;
    const [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map(k => snitt[Math.max(0, Math.min(snitt.length - 1, k))]);
    return p1.map((_, k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3));
  });
}
/** Ett rutnät av punkter med en färg per ruta: rundat ljus men skarpa bord och våder. farg(i, j) ger rutans färg. */
function nat(fig, rader, farg) {
  const n = rader[0].length, index = [];
  for (let i = 0; i < rader.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const hel = new THREE.BufferGeometry();
  hel.setAttribute('position', new THREE.Float32BufferAttribute(rader.flat(2), 3));
  hel.setIndex(index);
  hel.computeVertexNormals();
  const geo = hel.toNonIndexed(), farger = [], c = new THREE.Color();
  for (let i = 0; i < rader.length - 1; i++) for (let j = 0; j < n - 1; j++) { const [hex, ljus = 1] = farg(i, j); c.setHex(hex).multiplyScalar(ljus); for (let k = 0; k < 6; k++) farger.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(farger, 3));
  return del(fig, geo, 0xffffff, { vertexColors: true });
}
const VATTEN = 0.05; // skroven skärs här, så att skeppen ligger i vattnet och inte svävar med botten synlig
const BORD = [0, 0.05, -0.04, 0.03, -0.06, 0.02, 0.05, -0.03, 0.04, -0.05, 0.01, 0.04, -0.02, 0.03]; // borden skiftar lite i ton
/**
 * Ett skrov ur tvärsnitt [x, halva bredden, relingens höjd, kölens höjd] från aktern till fören. Runt midskepps, skarpare mot ändarna, med däck
 * innanför relingen. rak: raka sidor och en vägg förut, för kastell. farg(andel, x) ger bordets färg vid den andelen av höjden. Returnerar funktionen som ger relingens höjd och bredd vid ett x.
 */
function skrov(fig, snitt, farg, { z = 0, dack = 0.035, reling = LJUS_EK, dackfarg = DACK, rak = false } = {}) {
  const S = mjuka(snitt, 36).map(([x, b, t, k]) => [x, Math.max(0.002, b), t, k]), bmax = Math.max(...S.map(s => s[1])), ROW = 14;
  const vid = ([x, b, t, k], s, sida) => {
    if (rak) return [x, k + (t - k) * s, z + sida * b * (0.97 + 0.03 * s)];
    const fyllig = Math.min(1, b / bmax), rund = (1 - (1 - s) ** 2.6) ** 0.55 * (1 - 0.07 * Math.max(0, s - 0.6) / 0.4);
    return [x, Math.max(VATTEN, k + (t - k) * s), z + sida * b * blanda(s ** 0.75, rund, fyllig ** 1.5)];
  };
  for (const sida of [-1, 1]) nat(fig, S.map(s => Array.from({ length: ROW + 1 }, (_, j) => vid(s, j / ROW, sida))), (i, j) => [farg((j + 0.5) / ROW, S[i][0]), 1 + BORD[j]]);
  for (const ande of rak ? [S[0], S.at(-1)] : [S[0]]) { // akterspegeln, och kastellets vägg
    nat(fig, [-1, 1].map(sida => Array.from({ length: ROW + 1 }, (_, j) => vid(ande, j / ROW, sida))), (_, j) => [farg((j + 0.5) / ROW, ande[0]), 0.88 + BORD[j]]);
  }
  if (dack !== null) nat(fig, S.map(s => [-0.94, 0, 0.94].map(d => [s[0], s[2] - dack, z + d * s[1] * 0.93])), i => [dackfarg, i % 2 ? 1 : 0.96]);
  if (reling) for (const sida of [-1, 1]) del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(S.map(s => V(...vid(s, 1, sida)))), 40, 0.007, 5), reling);
  return x => { const i = Math.max(0, S.findIndex(s => s[0] >= x)); return { y: S[i][2], b: S[i][1] }; };
}

/** Ett råsegel som buktar framåt, sytt av våder. Rån är vriden, så att seglet syns också från sidan. kors: Kristusordens kors, målat på duken. */
function rasegel(fig, x, y, b, h, { kors = false, smalare = 0.84, vrid = 0.8, duk = DUK } = {}) {
  const segel = new THREE.Group();
  segel.position.set(x + 0.015, y, 0);
  segel.rotation.y = vrid;
  fig.add(segel);
  // u från -1 till 1 längs rån, v från 0 (underliket) till 1 (rån). Underliket är svängt uppåt på mitten
  const p = (u, v, ut = 0) => [u * b / 2 * blanda(1, smalare, v), (v - 0.5) * h + 0.09 * h * (1 - v) * (1 - u * u), b * 0.2 * (1 - 0.75 * u * u) * Math.sin(Math.PI * (0.12 + 0.88 * (1 - v)) ** 0.8) + ut];
  const nx = 16, ny = 10;
  nat(segel, Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: ny + 1 }, (_, j) => p(i / nx * 2 - 1, j / ny))), (i, j) => [duk, (i % 3 === 0 ? 0.9 : 1) * (0.94 + 0.06 * j / ny)]);
  if (kors) for (const ut of [-0.007, 0.007]) for (const [u, v0, v1] of [[0.13, 0.12, 0.86], [0.46, 0.42, 0.6]]) {
    nat(segel, Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => p((i / 4 - 1) * u, blanda(v0, v1, j / 8), ut))), () => [ROTT]);
  }
  for (const s of [-1, 1]) spira(segel, [0, h / 2 + 0.008, 0], [s * (b * smalare / 2 + 0.03), h / 2 + 0.008, 0], 0.008);
  linor(segel, [[p(-1, 0), [-0.02, -h * 0.75, 0]], [p(1, 0), [0.02, -h * 0.75, 0]], [[-b * smalare / 2, h / 2, 0], [0, h / 2 + b * 0.22, 0]], [[b * smalare / 2, h / 2, 0], [0, h / 2 + b * 0.22, 0]]]);
}
/** Ett latinsegel: rån från a (lågt, föröver) till b (högt, akteröver), och seglets hörn c nertill akterut. kors: mitten av ett kors målat på duken. */
function latinsegel(fig, a, b, c, { z = 0.02, duk = DUK, kors = null } = {}) {
  const n = 12, p = (u, v) => [0, 1].map(k => blanda(blanda(a[k], b[k], u), c[k], v)).concat(z + 0.09 * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.12)) * Math.sin(Math.PI * u) ** 0.7);
  nat(fig, Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => p(i / n, j / n))), i => [duk, i % 3 === 0 ? 0.9 : 0.98]);
  const d = [b[0] - a[0], b[1] - a[1]];
  spira(fig, [a[0] - d[0] * 0.06, a[1] - d[1] * 0.06, z], [b[0] + d[0] * 0.08, b[1] + d[1] * 0.08, z], 0.009);
  if (!kors) return;
  const ac = [a[0] - c[0], a[1] - c[1]], det = ac[0] * d[1] - ac[1] * d[0];
  const paDuken = (x, y, ut) => { const q = [x - c[0], y - c[1]], w = (q[0] * d[1] - q[1] * d[0]) / det, wu = (ac[0] * q[1] - ac[1] * q[0]) / det, m = p(wu / w, 1 - w); return [x, y, m[2] + ut]; };
  for (const ut of [-0.006, 0.006]) for (const [bx, by] of [[0.016, 0.075], [0.052, 0.016]]) {
    nat(fig, Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => paDuken(kors[0] + (i / 4 - 1) * bx, kors[1] + (j / 4 - 1) * by, ut))), () => [ROTT]);
  }
}
/** En låda, för plankor och små delar. */
function lada(fig, [l, h, b], farg, [x, y, z]) { const m = del(fig, new THREE.BoxGeometry(l, h, b), farg); m.position.set(x, y, z); return m; }
/** Rodret, hängt på akterspegeln med järnbeslag. */
function roder(fig, x, topp) {
  lada(fig, [0.05, topp - VATTEN, 0.016], MORK_EK, [x - 0.027, (topp + VATTEN) / 2, 0]);
  for (const t of [0.3, 0.7]) lada(fig, [0.056, 0.01, 0.02], LINA, [x - 0.025, blanda(VATTEN, topp, t), 0]);
}
/** En vimpel som fladdrar akteröver. */
function vimpel(fig, x, y, l = 0.16, h = 0.028) {
  const n = 10;
  nat(fig, Array.from({ length: n + 1 }, (_, i) => { const t = i / n, b = h * (1 - 0.75 * t); return [-1, 1].map(s => [x - l * t, y - 0.03 * t * t + s * b / 2, 0.022 * Math.sin(t * 7) * t]); }), () => [ROTT]);
}
/** Mastkorgen, vidare upptill. */
function korg(fig, x, y, r = 0.036) {
  const m = del(fig, new THREE.CylinderGeometry(r, r * 0.68, 0.04, 14, 1, true), EK);
  m.position.set(x, y, 0);
  const golv = del(fig, new THREE.CircleGeometry(r * 0.7, 14), MORK_EK);
  golv.rotation.x = -Math.PI / 2; golv.position.set(x, y - 0.018, 0);
}
/** Ett räcke med stolpar mellan två punkter på båda sidor. */
function racke(fig, [x0, y0, b0], [x1, y1, b1], h = 0.05, antal = 6) {
  for (const s of [-1, 1]) {
    spira(fig, [x0, y0 + h, s * b0], [x1, y1 + h, s * b1], 0.005, LJUS_EK, 1);
    for (let i = 0; i <= antal; i++) { const t = i / antal, p = [blanda(x0, x1, t), blanda(y0, y1, t), s * blanda(b0, b1, t)]; spira(fig, p, [p[0], p[1] + h, p[2]], 0.0035, LJUS_EK, 1); }
  }
}
/** Träskrovets bord: mörk botten, ek, och två mörkare barkhult. */
const ekskrov = (bas = EK) => s => (s < 0.36 ? MORK_EK : (s > 0.55 && s < 0.63) || (s > 0.78 && s < 0.85) ? MORK_EK : bas);

/** Sänker ett färdigt skepp, så att vattenlinjen ligger i y = 0. */
const iVattnet = bygg => fig => { bygg(fig); for (const c of fig.children) c.position.y -= VATTEN; };

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const FARDER = {
  // Columbus: en karavell med råsegel som Niña efter ombyggnaden på Kanarieöarna. Lågt skrov utan högt förkastell, två råsegel, latinsegel akterut
  'square-caravel'(fig) {
    skrov(fig, [[-0.55, 0.105, 0.33, 0.07], [-0.4, 0.155, 0.27, 0.02], [-0.12, 0.183, 0.205, 0], [0.15, 0.176, 0.19, 0], [0.38, 0.118, 0.225, 0.01], [0.52, 0.045, 0.275, 0.05], [0.585, 0.004, 0.31, 0.1]], ekskrov());
    skrov(fig, [[-0.57, 0.11, 0.375, 0.31], [-0.42, 0.15, 0.335, 0.26], [-0.27, 0.166, 0.3, 0.225]], () => LJUS_EK, { dack: 0.03, rak: true }); // akterdäcket
    racke(fig, [-0.56, 0.37, 0.105], [-0.3, 0.305, 0.156], 0.035);
    roder(fig, -0.55, 0.3);
    spira(fig, [0.33, 0.16, 0], [0.35, 0.78, 0], 0.011); spira(fig, [0, 0.14, 0], [0, 0.99, 0], 0.014); spira(fig, [-0.38, 0.27, 0], [-0.39, 0.76, 0], 0.009);
    vant(fig, 0, 0.84, 0.2, 0.176, {}); vant(fig, 0.34, 0.68, 0.22, 0.128, { antal: 3 });
    linor(fig, [[[0, 0.96, 0], [0.34, 0.5, 0]], [[0.35, 0.76, 0], [0.76, 0.43, 0]], [[0, 0.96, 0], [-0.36, 0.33, 0]]]);
    rasegel(fig, 0.35, 0.5, 0.31, 0.29);
    rasegel(fig, 0, 0.6, 0.45, 0.47);
    latinsegel(fig, [-0.2, 0.4], [-0.53, 0.86], [-0.62, 0.45]);
    spira(fig, [0.46, 0.25, 0], [0.78, 0.44, 0], 0.01);
    vimpel(fig, 0, 0.98);
  },
  // Vasco da Gama: São Gabriel, en karack med tydliga kastell i för och akter, tre master, bogspröt och Kristusordens kors på alla segel
  'castled-carrack'(fig) {
    skrov(fig, [[-0.5, 0.1, 0.36, 0.08], [-0.36, 0.155, 0.29, 0.02], [-0.1, 0.18, 0.225, 0], [0.15, 0.175, 0.22, 0], [0.35, 0.125, 0.27, 0.02], [0.48, 0.05, 0.33, 0.1], [0.54, 0.004, 0.36, 0.18]], ekskrov());
    skrov(fig, [[-0.54, 0.115, 0.46, 0.34], [-0.36, 0.145, 0.415, 0.28], [-0.14, 0.165, 0.37, 0.23]], s => (s > 0.8 ? MORK_EK : LJUS_EK), { dack: 0.035, rak: true }); // akterkastellet
    skrov(fig, [[-0.56, 0.1, 0.54, 0.45], [-0.44, 0.115, 0.51, 0.42], [-0.32, 0.12, 0.485, 0.4]], () => EK, { dack: 0.03, rak: true });
    skrov(fig, [[0.27, 0.13, 0.4, 0.27], [0.4, 0.115, 0.42, 0.3], [0.52, 0.07, 0.445, 0.34], [0.62, 0.006, 0.47, 0.4]], s => (s > 0.8 ? MORK_EK : LJUS_EK), { dack: 0.035, rak: true }); // förkastellet skjuter ut över stäven
    roder(fig, -0.5, 0.335);
    racke(fig, [-0.55, 0.535, 0.095], [-0.33, 0.48, 0.115], 0.035);
    spira(fig, [0.36, 0.3, 0], [0.37, 0.98, 0], 0.013); spira(fig, [0, 0.16, 0], [0, 1.2, 0], 0.018); spira(fig, [-0.38, 0.45, 0], [-0.39, 0.96, 0], 0.01);
    vant(fig, 0, 0.88, 0.23, 0.175, { antal: 5 }); vant(fig, 0.36, 0.78, 0.4, 0.115, { antal: 3 });
    linor(fig, [[[0, 1.17, 0], [0.37, 0.8, 0]], [[0.37, 0.96, 0], [0.84, 0.72, 0]], [[0, 1.17, 0], [-0.39, 0.6, 0]], [[-0.39, 0.94, 0], [0, 0.4, 0]]]);
    rasegel(fig, 0.37, 0.63, 0.33, 0.27, { kors: true }); rasegel(fig, 0.37, 0.88, 0.2, 0.14, { kors: true, smalare: 0.7 });
    rasegel(fig, 0, 0.6, 0.5, 0.42, { kors: true }); rasegel(fig, 0, 0.99, 0.28, 0.19, { kors: true, smalare: 0.7 });
    korg(fig, 0, 0.865); korg(fig, 0.37, 0.795, 0.03);
    latinsegel(fig, [-0.2, 0.56], [-0.55, 1.0], [-0.66, 0.6], { kors: [-0.5, 0.71] });
    spira(fig, [0.46, 0.38, 0], [0.86, 0.73, 0], 0.013);
    vimpel(fig, 0, 0.92, 0.18, 0.045); // kaptenens röda flagga vid mastkorgen
  },
  // Magellan och Elcano: Victoria efter Ortelius karta över Stilla havet, med ett stort råsegel, litet toppsegel, latinsegel och röda vimplar
  'ortelius-carrack'(fig) {
    skrov(fig, [[-0.52, 0.085, 0.42, 0.09], [-0.38, 0.135, 0.34, 0.02], [-0.1, 0.16, 0.24, 0], [0.14, 0.155, 0.225, 0], [0.34, 0.11, 0.27, 0.02], [0.46, 0.045, 0.33, 0.1], [0.52, 0.004, 0.36, 0.18]], ekskrov());
    skrov(fig, [[-0.58, 0.09, 0.54, 0.41], [-0.4, 0.125, 0.47, 0.34], [-0.16, 0.15, 0.39, 0.25]], s => (s > 0.8 ? MORK_EK : LJUS_EK), { dack: 0.035, rak: true }); // den höga aktern
    skrov(fig, [[0.24, 0.13, 0.36, 0.25], [0.38, 0.11, 0.39, 0.28], [0.5, 0.055, 0.425, 0.34], [0.58, 0.005, 0.455, 0.4]], () => LJUS_EK, { dack: 0.03, rak: true });
    roder(fig, -0.52, 0.39);
    racke(fig, [-0.575, 0.535, 0.088], [-0.24, 0.41, 0.142], 0.06, 8);
    spira(fig, [0.06, 0.17, 0], [0.06, 1.2, 0], 0.018); spira(fig, [-0.34, 0.42, 0], [-0.35, 1.02, 0], 0.011);
    vant(fig, 0.06, 0.94, 0.24, 0.155, { antal: 5 }); vant(fig, -0.34, 0.84, 0.47, 0.115, { antal: 3 });
    linor(fig, [[[0.06, 1.17, 0], [0.8, 0.52, 0]], [[0.06, 0.95, 0], [0.5, 0.4, 0]], [[-0.35, 1, 0], [0.04, 0.4, 0]]]);
    rasegel(fig, 0.07, 0.63, 0.58, 0.54, { smalare: 0.8 });
    rasegel(fig, 0.07, 1.07, 0.25, 0.18, { smalare: 0.7 });
    korg(fig, 0.06, 0.95);
    latinsegel(fig, [-0.16, 0.5], [-0.48, 0.96], [-0.6, 0.66]);
    spira(fig, [0.44, 0.37, 0], [0.82, 0.53, 0], 0.014, LJUS_EK, 0.7); // spröten i fören
    vimpel(fig, 0.06, 1.19, 0.14); vimpel(fig, -0.35, 1.01, 0.3); vimpel(fig, -0.35, 0.92, 0.24);
  },
  // Hōkūleʻa efter fotot från hemkomsten 1976: två skrov med höga ljusa stävar, däck emellan, två master och bruna segel som kräftklor
  'hokulea-canoe'(fig) {
    const segelduk = 0x96683f, ljust = 0xd8ccb0, brunt = 0x74492a;
    for (const z of [-0.155, 0.155]) {
      skrov(fig, [[-0.7, 0.004, 0.335, 0.27], [-0.63, 0.014, 0.25, 0.15], [-0.5, 0.036, 0.185, 0.05], [-0.2, 0.05, 0.155, 0], [0.2, 0.05, 0.155, 0], [0.5, 0.036, 0.185, 0.05], [0.64, 0.014, 0.25, 0.15], [0.72, 0.004, 0.345, 0.28]], (s, x) => (s > 0.8 || Math.abs(x) > 0.54 ? ljust : brunt), { z, dack: 0.02, reling: ljust });
    }
    for (let i = 0; i < 8; i++) spira(fig, [-0.4 + i * 0.112, 0.172, -0.215], [-0.4 + i * 0.112, 0.172, 0.215], 0.009, LJUS_EK, 1); // åtta tvärbommar
    const plank = i => [-0.41 + i * 0.041, 0.186]; // däcket av plank på tvären
    nat(fig, Array.from({ length: 21 }, (_, i) => [-0.135, 0, 0.135].map(z => [...plank(i), z])), i => [DACK, i % 2 ? 1 : 0.9]);
    racke(fig, [-0.42, 0.186, 0.14], [0.4, 0.186, 0.14], 0.05, 9);
    const tak = new THREE.CylinderGeometry(0.085, 0.085, 0.24, 16, 1, false, 0, Math.PI); // det täckta skyddet på däck
    const skydd = del(fig, tak, 0x7a4a33); skydd.rotation.z = Math.PI / 2; skydd.position.set(0.04, 0.19, 0); skydd.scale.set(0.8, 1, 1.2);
    /** Kräftklon: en kort mast, och seglet på en spira i framkanten och en böjd bom i bakkanten, med djupt urringad överkant. */
    const klo = (x, h, b) => {
      const y0 = 0.22, bak = u => [0, 1].map(k => { const q = [[0, 0], [0.62, 0.16], [1.02, 0.97]]; return (1 - u) ** 2 * q[0][k] + 2 * u * (1 - u) * q[1][k] + u * u * q[2][k]; });
      const p = (u, w) => { const [bx, by] = bak(u), fram = [0.02 * Math.sin(Math.PI * u), u], djup = 0.3 * u ** 3 * Math.sin(Math.PI * w); return [x - blanda(fram[0], bx, w) * b, y0 + (blanda(fram[1], by, w) - djup) * h, 0.02 + 0.075 * Math.sin(Math.PI * w) * Math.sin(Math.PI * Math.min(1, u * 0.85))]; };
      nat(fig, Array.from({ length: 15 }, (_, i) => Array.from({ length: 11 }, (_, j) => p(i / 14, j / 10))), (i, j) => [segelduk, j % 3 === 0 ? 0.88 : 1]);
      const mast = y0 + h * 0.66;
      spira(fig, [x + 0.022, 0.18, 0], [x + 0.022, mast, 0], 0.011); // masten
      for (const w of [0, 1]) del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V(...p(i / 8 * 1.03, w)))), 20, 0.007, 6), LJUS_EK); // spiran och bommen
      linor(fig, [...[-1, 1].flatMap(s => [[[x + 0.022, mast, 0], [x - 0.12, 0.18, s * 0.16]], [[x + 0.022, mast, 0], [x + 0.12, 0.18, s * 0.16]]]), [[x + 0.022, mast, 0], p(0.72, 0)], [[x + 0.022, mast, 0], p(0.8, 1)]]);
    };
    klo(0.28, 0.92, 0.42);
    klo(-0.17, 0.72, 0.34);
    linor(fig, [[[0.302, 0.827, 0], [0.7, 0.3, 0]], [[-0.148, 0.695, 0], [0.3, 0.24, 0]]]);
    spira(fig, [-0.36, 0.27, 0], [-0.66, 0.1, 0], 0.008, LJUS_EK, 1.2); // styråran, med bladet nere i vattnet
    const blad = lada(fig, [0.17, 0.05, 0.012], LJUS_EK, [-0.715, 0.069, 0]);
    blad.rotation.z = Math.atan2(0.17, 0.3);
  },
};
for (const namn of ['square-caravel', 'castled-carrack', 'ortelius-carrack', 'hokulea-canoe']) FARDER[namn] = iVattnet(FARDER[namn]);
