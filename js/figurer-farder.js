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
 * innanför relingen. rak: raka sidor och en vägg förut, för kastell. farg(andel, x) ger bordets färg vid den andelen av höjden. stav: hur långt stäven lutar ut
 * framåt upptill. band: { h, farg }, en jämn rand närmast vattnet; farg gäller då bordet ovanför den. Returnerar funktionen som ger punkten på bordet
 * vid ett x, en andel av höjden och en sida (-1 eller 1).
 */
function skrov(fig, snitt, farg, { z = 0, dack = 0.035, reling = LJUS_EK, dackfarg = DACK, rak = false, stav = 0, band = null } = {}) {
  const S = mjuka(snitt, 36).map(([x, b, t, k]) => [x, Math.max(0.002, b), t, k]), bmax = Math.max(...S.map(s => s[1])), ROW = 14, framst = S.at(-1)[0];
  const ut = (x, y, t) => x + stav * (Math.max(0, x - 0.3) / (framst - 0.3)) ** 2 * Math.max(0, (y - VATTEN) / (t - VATTEN)) ** 1.3;
  const ton = (j, x) => (band ? (j ? farg((j - 0.5) / (ROW - 1), x) : band.farg) : farg((j + 0.5) / ROW, x));
  const vid = ([x, b, t, k], s, sida) => {
    if (rak) return [x, k + (t - k) * s, z + sida * b * (0.97 + 0.03 * s)];
    if (band) { // raderna följer höjden över vattnet: den första är randen, resten delar jämnt upp till relingen
      const j = s * ROW, y = j < 1 ? VATTEN + band.h * j : blanda(VATTEN + band.h, t, (j - 1) / (ROW - 1));
      s = Math.max(0, (y - k) / (t - k));
    }
    const fyllig = Math.min(1, b / bmax), rund = (1 - (1 - s) ** 2.6) ** 0.55 * (1 - 0.07 * Math.max(0, s - 0.6) / 0.4);
    const y = Math.max(VATTEN, k + (t - k) * s);
    return [ut(x, y, t), y, z + sida * b * blanda(s ** 0.75, rund, fyllig ** 1.5)];
  };
  for (const sida of [-1, 1]) nat(fig, S.map(s => Array.from({ length: ROW + 1 }, (_, j) => vid(s, j / ROW, sida))), (i, j) => [ton(j, S[i][0]), 1 + BORD[j]]);
  for (const ande of rak ? [S[0], S.at(-1)] : [S[0]]) { // akterspegeln, och kastellets vägg
    nat(fig, [-1, 1].map(sida => Array.from({ length: ROW + 1 }, (_, j) => vid(ande, j / ROW, sida))), (_, j) => [ton(j, ande[0]), 0.88 + BORD[j]]);
  }
  if (dack !== null) nat(fig, S.map(s => [-0.94, 0, 0.94].map(d => [ut(s[0], s[2] - dack, s[2]), s[2] - dack, z + d * s[1] * 0.93])), i => [dackfarg, i % 2 ? 1 : 0.96]);
  if (reling) for (const sida of [-1, 1]) del(fig, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(S.map(s => V(...vid(s, 1, sida)))), 40, 0.007, 5), reling);
  return (x, s, sida) => {
    const i = Math.max(1, S.findIndex(q => q[0] >= x)), f = (x - S[i - 1][0]) / (S[i][0] - S[i - 1][0]);
    return vid(S[i - 1].map((v, k) => blanda(v, S[i][k], f)), band ? (1 + s * (ROW - 1)) / ROW : s, sida);
  };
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

const VITT = 0xd8d2c2, SVART = 0x26241f, STAL = 0x8d9294, MASSING = 0xa58a50, GLAS = 0x2d3942;
/** En rundad kropp ur tvärsnitt [x, halva bredden, överkant, underkant]: flygplanskroppar. kantig: 2 är en ellips, högre är mer fyrkantigt. */
function kropp(fig, snitt, farg, kantig = 3.2) {
  const S = mjuka(snitt, 26), n = 20, av = v => Math.sign(v) * Math.abs(v) ** (2 / kantig);
  return nat(fig, S.map(([x, b, t, k]) => Array.from({ length: n + 1 }, (_, j) => { const v = j / n * Math.PI * 2; return [x, (t + k) / 2 + (t - k) / 2 * av(Math.sin(v)), b * av(Math.cos(v))]; })), () => [farg]);
}
/** Ett böjt rör med skiftande tjocklek: punkter [x, y, z, radie]. Ben, halsar, svansar och armar. bred: tjocklek i sidled mot radien. */
function tub(fig, punkter, farg, bred = 1) {
  const S = mjuka(punkter, Math.max(8, punkter.length * 4)), n = 10;
  return nat(fig, S.map(([x, y, z, r], i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const sida = Math.abs(t.z) > 0.9 ? V(1, 0, 0) : V(0, 0, 1).addScaledVector(t, -t.z).normalize(), upp = sida.clone().cross(t);
    return Array.from({ length: n + 1 }, (_, j) => { const v = j / n * Math.PI * 2; return [0, 1, 2].map(k => [x, y, z][k] + r * (Math.cos(v) * sida.getComponent(k) * bred + Math.sin(v) * upp.getComponent(k))); });
  }), () => [farg]);
}
/** En svarvad form runt en lodrät axel, eller längs x (liggande): profil [radie, höjd]. */
function svarv(fig, profil, farg, [x, y, z], liggande = false) {
  const m = del(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), 24), farg);
  m.position.set(x, y, z);
  if (liggande) m.rotation.z = -Math.PI / 2;
  return m;
}
/** Ett däckshus: väggar, en rad fönster och ett tak som skjuter ut lite. y är golvet. */
function dackshus(fig, [l, h, b], [x, y], farg = VITT, tak = 0xb3a88f) {
  lada(fig, [l, h, b], farg, [x, y + h / 2, 0]);
  lada(fig, [l + 0.018, 0.007, b + 0.018], tak, [x, y + h, 0]);
  const n = Math.max(2, Math.round(l / 0.035));
  for (let i = 0; i < n; i++) lada(fig, [0.014, h * 0.34, b + 0.004], GLAS, [x - l / 2 + (i + 0.5) * l / n, y + h * 0.56, 0]);
}
/** En livbåt i sina dävertar. */
function livbat(fig, x, y, z) {
  const m = del(fig, new THREE.SphereGeometry(1, 12, 8), VITT);
  m.position.set(x, y, z); m.scale.set(0.045, 0.013, 0.015);
  linor(fig, [-0.03, 0.03].map(d => [[x + d, y - 0.03, z * 0.92], [x + d, y + 0.028, z]]));
}
/** En mast med rår och beslagna (hoprullade) segel, stänger och vant, som på bilden av kabelfartygen under arbetet. */
function rigg(fig, x, bas, topp, b, rar) {
  const h = topp - bas;
  spira(fig, [x, bas, 0], [x - 0.012, topp, 0], 0.012, SPIRA, 0.35);
  vant(fig, x, bas + h * 0.5, bas, b, { antal: 5, steg: 0.018 });
  vant(fig, x, bas + h * 0.76, bas + h * 0.47, b * 0.3, { antal: 3, steg: 0.01 });
  for (const [andel, l] of rar) {
    const y = bas + h * andel, v = 0.85, u = [Math.sin(v), 0, Math.cos(v)]; // rårna är vridna, så att de syns från sidan
    for (const s of [-1, 1]) {
      spira(fig, [x + 0.012, y, 0], [x + 0.012 + s * u[0] * l / 2, y, s * u[2] * l / 2], 0.0065);
      tub(fig, [0, 0.3, 0.6, 0.92].map((t, i) => [x + 0.012 + s * u[0] * l / 2 * t, y + 0.012, s * u[2] * l / 2 * t, [0.012, 0.011, 0.009, 0.004][i]]), DUK);
    }
    linor(fig, [-1, 1].map(s => [[x, y + l * 0.2, 0], [x + s * u[0] * l / 2, y, s * u[2] * l / 2]]));
  }
}
/** Hjulet i fartygets ände, som kabeln löper över, mellan två utskjutande balkar. */
function kabelhjul(fig, x, y, r = 0.026) {
  const ut = Math.sign(x), m = del(fig, new THREE.TorusGeometry(r, 0.006, 8, 22), STAL);
  m.position.set(x, y, 0);
  for (const z of [-0.014, 0.014]) spira(fig, [x - ut * 0.1, y - 0.025, z * 1.6], [x + ut * 0.012, y, z], 0.007, MORK_EK, 0.8);
}
/** Ett kabelfartyg av järn och stål från omkring 1900: fyra master, en hög skorsten och en överbyggnad midskepps. */
function kabelangare(fig, { skorsten, master, ljust, stav = 0 }) {
  const skrovfarg = s => (s > 0.86 ? 0x9a9382 : 0x4a4f55);
  const pa = skrov(fig, [[-0.62, 0.022, 0.2, 0.13], [-0.55, 0.055, 0.185, 0.05], [-0.35, 0.082, 0.165, 0], [0.1, 0.086, 0.155, 0], [0.36, 0.068, 0.17, 0], [0.54, 0.024, 0.2, 0.02], [0.62, 0.003, 0.225, 0.1]], skrovfarg, { dack: 0.012, reling: 0x9a9382, stav, band: ljust ? { h: 0.022, farg: VITT } : { h: 0.012, farg: 0x8a5a48 } });
  for (const sida of [-1, 1]) for (let i = 0; i < 16; i++) { const [x, y, z] = pa(-0.44 + i * 0.056, 0.65, sida); lada(fig, [0.008, 0.008, 0.004], 0x0f1113, [x, y, z]); } // ventiler
  dackshus(fig, [0.34, 0.035, 0.12], [skorsten + 0.05, 0.148]);
  dackshus(fig, [0.16, 0.032, 0.095], [skorsten + 0.13, 0.185]);
  dackshus(fig, [0.07, 0.028, 0.11], [skorsten + 0.17, 0.219]);
  dackshus(fig, [0.12, 0.03, 0.08], [-0.48, 0.172]);
  svarv(fig, [[0.027, 0], [0.026, 0.22], [0.0275, 0.22], [0.0275, 0.262], [0.02, 0.262]], 0xa1814f, [skorsten, 0.18, 0]).rotation.z = 0.05;
  svarv(fig, [[0.0278, 0.222], [0.0278, 0.264]], SVART, [skorsten, 0.18, 0]).rotation.z = 0.05;
  for (const s of [-1, 1]) for (const x of [-0.07, 0.03]) livbat(fig, skorsten + x, 0.215, s * 0.068);
  for (const [x, topp] of master) {
    spira(fig, [x, 0.15, 0], [x - 0.02, topp, 0], 0.008, SPIRA, 0.45);
    linor(fig, [-1, 1].flatMap(s => [-0.04, 0.01].map(d => [[x + d, 0.17, s * 0.075], [x - 0.017, topp * 0.9, 0]])));
  }
  linor(fig, [...master.slice(0, -1).map(([x, t], i) => [[x - 0.02, t, 0], [master[i + 1][0] - 0.02, master[i + 1][1], 0]]), [[0.62 + stav, 0.22, 0], [master[0][0] - 0.02, master[0][1], 0]], [[-0.62, 0.2, 0], [master[3][0] - 0.02, master[3][1], 0]]]);
  for (const x of [master[0][0], master[2][0]]) spira(fig, [x, 0.21, 0], [x + 0.12, 0.33, 0.03], 0.005); // bommar
  kabelhjul(fig, 0.668 + stav, 0.232);
}
/** En vinge ur snitt [z, framkant, bakkant, tjocklek], med välvd ovansida och rundade spetsar. y är undersidan. */
function vinge(fig, snitt, y, farg) {
  const S = mjuka(snitt, 32), n = 9;
  nat(fig, S.map(([z, f, b, t]) => Array.from({ length: 2 * n + 1 }, (_, j) => { const uppe = j <= n, u = uppe ? j / n : 2 - j / n; return [blanda(f, b, u), y + (uppe ? t * 2.6 * Math.sqrt(u) * (1 - u) : -t * 0.15 * Math.sin(Math.PI * u)), z]; })), i => [farg, i % 4 ? 1 : 0.95]);
}
/** En lodrät stjärtfena med mjuk eller kantig kontur. */
function fena(fig, punkter, farg, kantig = false) {
  const form = new THREE.Shape((kantig ? punkter.map(([x, y]) => V(x, y, 0)) : new THREE.CatmullRomCurve3(punkter.map(([x, y]) => V(x, y, 0)), true, 'catmullrom', 0.4).getPoints(40)).map(p => new THREE.Vector2(p.x, p.y)));
  const geo = new THREE.ExtrudeGeometry(form, { depth: 0.008, bevelEnabled: false });
  geo.translate(0, 0, -0.004);
  del(fig, geo, farg);
}
/** En luftkyld stjärnmotor med nio cylindrar och en tvåbladig propeller. */
function stjarnmotor(fig, [x, y, z], r, blad) {
  svarv(fig, [[r * 0.42, 0], [r * 0.42, 0.03], [r * 0.2, 0.05], [0.004, 0.06]], 0x6b6f71, [x - 0.005, y, z], true);
  for (let i = 0; i < 9; i++) { const v = i / 9 * Math.PI * 2, c = Math.cos(v), s = Math.sin(v); spira(fig, [x + 0.012, y + c * r * 0.35, z + s * r * 0.35], [x + 0.012, y + c * r * 1.15, z + s * r * 1.15], 0.009, 0x34373a, 0.85); }
  for (const s of [-1, 1]) {
    const m = del(fig, new THREE.SphereGeometry(1, 12, 8), 0x77797a), v = 0.6;
    m.scale.set(0.004, blad / 2, 0.011); m.position.set(x + 0.06, y + s * Math.cos(v) * blad / 2, z + s * Math.sin(v) * blad / 2); m.rotation.x = v;
  }
}
/** Ett flygplanshjul: gummidäck och en tygklädd skiva. */
function dack(fig, [x, y, z], r) {
  const m = del(fig, new THREE.TorusGeometry(r * 0.8, r * 0.2, 8, 24), 0x2a2927); m.position.set(x, y, z);
  const c = del(fig, new THREE.CylinderGeometry(r * 0.75, r * 0.75, 0.01, 20), 0x7c7f80); c.rotation.x = Math.PI / 2; c.position.set(x, y, z);
}
/** Ett ekerhjul till ett lok: ring, nav och ekrar. */
function ekerhjul(fig, [x, y, z], r, farg, ekrar = 12) {
  const m = del(fig, new THREE.TorusGeometry(r * 0.93, r * 0.09, 6, 28), 0x3a3833); m.position.set(x, y, z);
  const n = del(fig, new THREE.CylinderGeometry(r * 0.2, r * 0.2, r * 0.22, 12), farg); n.rotation.x = Math.PI / 2; n.position.set(x, y, z);
  for (let i = 0; i < ekrar; i++) { const v = i / ekrar * Math.PI * 2; spira(fig, [x, y, z], [x + Math.cos(v) * r * 0.9, y + Math.sin(v) * r * 0.9, z], r * 0.05, farg, 0.8); }
}
/**
 * Ett amerikanskt ånglok med fyra löphjul, fyra drivhjul, tender och kofångare, mått i fot (tillsammans omkring 50). tratt: vedeldat med trattformad
 * skorsten, annars koleldat med rak. driv: drivhjulens radie.
 */
function amerikalok(ut, { tratt, driv, panna, hytt, hjulfarg }) {
  const fig = new THREE.Group();
  fig.scale.setScalar(0.028);
  ut.add(fig);
  const liggande = (x0, x1, r, farg) => svarv(fig, [[0.01, 0], [r, 0], [r, x1 - x0], [0.01, x1 - x0]], farg, [x0, 6.7, 0], true);
  liggande(-0.5, 13, 2.1, panna); liggande(13, 17, 2.15, SVART); // pannan och rökskåpet
  for (const x of [0.2, 4.4, 8.6, 12.8]) liggande(x, x + 0.22, 2.17, MASSING);
  lada(fig, [6, 4, 4.2], SVART, [-3, 4.6, 0]); // eldstaden
  lada(fig, [25, 0.7, 3], SVART, [6, 3.6, 0]); // ramen
  for (const s of [-1, 1]) lada(fig, [16, 0.18, 1.5], EK, [9, 5.1, s * 2.9]); // gångborden
  if (tratt) svarv(fig, [[0.85, 0], [0.8, 1.5], [1.05, 2.1], [2.35, 4.9], [2.4, 5.2], [1.9, 5.8], [1.1, 6]], SVART, [15, 8.6, 0]);
  else svarv(fig, [[1, 0], [0.8, 0.8], [0.8, 5], [1.05, 5.1], [1.1, 5.7], [0.8, 5.8]], SVART, [15, 8.6, 0]);
  for (const [x, h] of [[2.6, 3], [9.2, 2.4]]) svarv(fig, [[1.15, 0], [1.1, 0.3], [0.85, 0.5], [0.85, h * 0.6], [1, h * 0.68], [0.75, h * 0.86], [0.2, h]], MASSING, [x, 8.55, 0]); // ångdomen och sanddomen
  svarv(fig, [[0.55, 0], [0.5, 0.4], [0.25, 0.8], [0.05, 0.95]], MASSING, [6, 9.2, 0]); spira(fig, [6, 8.6, 0], [6, 9.3, 0], 0.12, SVART, 1); // klockan
  lada(fig, [2, 0.2, 1.7], SVART, [17.3, 9.5, 0]); for (const s of [-1, 1]) spira(fig, [16.6, 8.5, s * 0.6], [17.7, 9.5, s * 0.6], 0.13, SVART, 1); // lyktans konsol
  lada(fig, [1.6, 1.7, 1.5], hytt, [17.4, 10.4, 0]); svarv(fig, [[0.55, 0], [0.62, 0.12], [0.02, 0.05]], 0xd8d2c2, [18.2, 10.4, 0], true); // lyktan
  // Hytten: väggar med två fönster, välvt tak
  lada(fig, [6, 2.4, 8.2], hytt, [-3.4, 6.3, 0]); lada(fig, [6, 0.5, 8.2], hytt, [-3.4, 10.7, 0]);
  for (const x of [-6.2, -3.4, -0.6]) for (const s of [-1, 1]) lada(fig, [0.45, 3.4, 0.4], hytt, [x, 9, s * 3.9]);
  lada(fig, [5.4, 3.2, 7.4], GLAS, [-3.4, 9, 0]);
  nat(fig, Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [-7.4, 0.4].map(x => [x, 11.7 - 0.8 * u * u, u * 4.7]); }), () => [0x3b3631]);
  for (const s of [-1, 1]) {
    for (const x of [-0.2, 7.2]) ekerhjul(fig, [x, driv, s * 2.5], driv, hjulfarg, 14);
    for (const x of [12.4, 17.4]) ekerhjul(fig, [x, 1.25, s * 2.4], 1.25, hjulfarg, 8);
    svarv(fig, [[0.02, 0], [0.85, 0], [0.85, 2.6], [0.02, 2.6]], SVART, [13.6, 3, s * 3.3], true); // cylindern
    spira(fig, [-0.2, 1.7, s * 3], [7.2, 1.7, s * 3], 0.16, STAL, 1); spira(fig, [7.2, 1.7, s * 3.2], [13.6, 3, s * 3.3], 0.14, STAL, 1); // koppelstång och vevstake
    for (const x of [-21.5, -18.6, -14.2, -11.3]) ekerhjul(fig, [x, 1.35, s * 2.4], 1.35, hjulfarg, 8);
    spira(fig, [-0.4, 8.1, s * 2.3], [16, 8.1, s * 2.3], 0.07, MASSING, 1); // ledstången
  }
  for (let i = -5; i <= 5; i++) spira(fig, [19.2, 3.5, i * 0.28], [24 - Math.abs(i) * 0.42, 0.55, i * 0.72], 0.13, hytt, 1); // kofångarens ribbor
  for (const s of [-1, 1]) spira(fig, [24, 0.55, 0], [21.9, 0.55, s * 3.6], 0.16, hytt, 1);
  lada(fig, [1.2, 0.8, 7], hytt, [19, 3.6, 0]);
  lada(fig, [16, 0.6, 7.6], SVART, [-16.4, 3.2, 0]); lada(fig, [15, 3.6, 7.2], hytt, [-16.4, 5.3, 0]); // tendern
  for (const y of [3.8, 7]) lada(fig, [15.1, 0.14, 7.3], MASSING, [-16.4, y, 0]);
  if (tratt) for (let i = 0; i < 26; i++) tub(fig, [[-20.5 + (i * 7 % 5) * 0.3, 7.3 + Math.floor(i / 9) * 0.6, -2.7 + i % 9 * 0.66, 0.34], [-12.6 + (i * 3 % 4) * 0.4, 7.35 + Math.floor(i / 9) * 0.6, -2.7 + i % 9 * 0.66 + (i % 3 - 1) * 0.1, 0.3]], [LJUS_EK, EK, 0x7f6546][i % 3]);
  else { const h = del(fig, new THREE.SphereGeometry(1, 14, 8), 0x1d1c1a, { flatShading: true }); h.scale.set(6.6, 1.5, 3.1); h.position.set(-16.6, 7.1, 0); }
}
/** En häst i skritt, mått i meter med hovarna i y = 0 och bringan åt +x. */
function hast(fig, x0, farg, man) {
  const g = new THREE.Group(); g.position.x = x0; fig.add(g);
  kropp(g, [[-0.82, 0.05, 1.32, 1.14], [-0.72, 0.21, 1.46, 0.98], [-0.45, 0.28, 1.5, 0.84], [0, 0.275, 1.42, 0.78], [0.38, 0.25, 1.48, 0.8], [0.62, 0.17, 1.46, 0.92], [0.72, 0.05, 1.32, 1.1]], farg, 2.2);
  tub(g, [[0.48, 1.22, 0, 0.27], [0.68, 1.48, 0, 0.19], [0.86, 1.74, 0, 0.135], [0.96, 1.86, 0, 0.12]], farg, 0.62);
  tub(g, [[0.9, 1.9, 0, 0.09], [1.02, 1.86, 0, 0.125], [1.18, 1.7, 0, 0.092], [1.33, 1.53, 0, 0.066], [1.38, 1.47, 0, 0.04]], farg, 0.72);
  for (const s of [-1, 1]) tub(g, [[0.93, 1.95, s * 0.06, 0.03], [0.93, 2.03, s * 0.07, 0.022], [0.95, 2.1, s * 0.07, 0.004]], farg);
  tub(g, [[0.44, 1.52, 0, 0.03], [0.64, 1.72, 0, 0.055], [0.82, 1.92, 0, 0.05], [0.98, 1.99, 0, 0.02]], man, 0.6);
  tub(g, [[-0.8, 1.32, 0, 0.04], [-0.92, 1.18, 0, 0.065], [-0.96, 0.85, 0, 0.07], [-0.94, 0.55, 0, 0.012]], man);
  for (const [z, fram] of [[0.13, 0.2], [-0.13, -0.12]]) tub(g, [[0.44, 1.0, z, 0.13], [0.44 + fram * 0.6, 0.62, z, 0.065], [0.44 + fram, 0.4, z, 0.045], [0.44 + fram * 1.05, 0.12, z, 0.04], [0.46 + fram * 1.15, 0.01, z, 0.055]], farg);
  for (const [z, fram] of [[0.14, -0.2], [-0.14, 0.12]]) tub(g, [[-0.52, 1.08, z, 0.19], [-0.5 + fram * 0.4, 0.72, z, 0.095], [-0.64 + fram, 0.48, z, 0.055], [-0.58 + fram, 0.12, z, 0.042], [-0.54 + fram, 0.01, z, 0.056]], farg);
}

export { del, spira, linor, nat, mjuka, lada as balk, svarv, tub, kropp, vinge, ekerhjul, skrov, rasegel, vant, rigg, roder, racke, vimpel, korg, livbat, ekskrov }; // byggdelar som js/figurer-fordon.js och js/figurer-farkoster.js också använder (#4906)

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
  // Atlantkabeln 1858: Agamemnon, ett linjeskepp med ånga. Två ljusa band med kanonportar, tre master med beslagna segel, en skorsten och kabelhjul i aktern
  'agamemnon-cable-ship'(fig) {
    const pa = skrov(fig, [[-0.55, 0.085, 0.31, 0.055], [-0.46, 0.115, 0.285, 0.015], [-0.2, 0.128, 0.255, 0], [0.15, 0.128, 0.25, 0], [0.38, 0.1, 0.265, 0.01], [0.5, 0.045, 0.285, 0.06], [0.56, 0.004, 0.3, 0.13]],
      s => ((s > 5 / 13 && s < 7 / 13) || (s > 9 / 13 && s < 11 / 13) ? 0xcfc6b0 : 0x2f2a25), { reling: 0x2f2a25, band: { h: 0.01, farg: 0x5d4636 } });
    for (const s of [6 / 13, 10 / 13]) for (const sida of [-1, 1]) for (let i = 0; i < 15; i++) { const [x, y, z] = pa(-0.44 + i * 0.06, s, sida); lada(fig, [0.02, 0.016, 0.006], SVART, [x, y, z]); }
    rigg(fig, -0.33, 0.25, 0.78, 0.115, [[0.36, 0.3], [0.62, 0.24], [0.82, 0.16]]);
    rigg(fig, 0, 0.24, 0.98, 0.125, [[0.36, 0.42], [0.62, 0.32], [0.82, 0.21]]);
    rigg(fig, 0.33, 0.25, 0.9, 0.11, [[0.36, 0.38], [0.62, 0.29], [0.82, 0.19]]);
    spira(fig, [0.5, 0.27, 0], [0.84, 0.44, 0], 0.012);
    linor(fig, [[[0.84, 0.44, 0], [0.32, 0.88, 0]], [[0.7, 0.37, 0], [0.32, 0.6, 0]], [[0.33, 0.6, 0], [0, 0.96, 0]], [[0, 0.62, 0], [-0.33, 0.76, 0]], [[0.33, 0.28, 0], [0, 0.62, 0]]]);
    svarv(fig, [[0.026, 0], [0.026, 0.13], [0.03, 0.13], [0.03, 0.142], [0.02, 0.142]], SVART, [-0.12, 0.23, 0]);
    spira(fig, [-0.35, 0.36, 0], [-0.66, 0.42, 0], 0.007); // mesanbommen
    roder(fig, -0.55, 0.28);
    kabelhjul(fig, -0.625, 0.31);
  },
  // Atlantkabeln 1858: Niagara, en lång mörk ångfregatt med två skorstenar för om stormasten och kabelhjulet i aktern
  'niagara-cable-frigate'(fig) {
    const pa = skrov(fig, [[-0.6, 0.05, 0.24, 0.055], [-0.5, 0.08, 0.215, 0.01], [-0.2, 0.096, 0.19, 0], [0.15, 0.096, 0.185, 0], [0.4, 0.072, 0.205, 0.01], [0.55, 0.026, 0.235, 0.07], [0.63, 0.003, 0.26, 0.15]],
      s => (s > 6 / 13 && s < 7 / 13 ? 0xb39f7c : 0x4a4239), { reling: 0x9a8a6c, band: { h: 0.014, farg: 0x8a6a4e } });
    for (const sida of [-1, 1]) for (let i = 0; i < 11; i++) { const [x, y, z] = pa(-0.42 + i * 0.08, 9 / 13, sida); lada(fig, [0.016, 0.014, 0.006], 0x14120f, [x, y, z]); }
    rigg(fig, -0.36, 0.18, 0.72, 0.085, [[0.36, 0.28], [0.62, 0.22], [0.82, 0.15]]);
    rigg(fig, -0.03, 0.17, 0.92, 0.095, [[0.36, 0.4], [0.62, 0.3], [0.82, 0.2]]);
    rigg(fig, 0.36, 0.18, 0.84, 0.08, [[0.36, 0.36], [0.62, 0.27], [0.82, 0.18]]);
    spira(fig, [0.56, 0.23, 0], [0.92, 0.35, 0], 0.011);
    linor(fig, [[[0.92, 0.35, 0], [0.35, 0.82, 0]], [[0.76, 0.3, 0], [0.35, 0.52, 0]], [[0.36, 0.52, 0], [-0.03, 0.9, 0]], [[-0.03, 0.55, 0], [-0.36, 0.7, 0]]]);
    for (const x of [0.1, 0.2]) svarv(fig, [[0.024, 0], [0.024, 0.12], [0.028, 0.12], [0.028, 0.132], [0.018, 0.132]], SVART, [x, 0.16, 0]);
    spira(fig, [-0.38, 0.29, 0], [-0.68, 0.34, 0], 0.007);
    roder(fig, -0.6, 0.22);
    kabelhjul(fig, -0.665, 0.24);
  },
  // Stillahavskabeln 1902: Colonia efter fotot från 1909
  'colonia-cable-steamer'(fig) { kabelangare(fig, { skorsten: -0.1, master: [[0.4, 0.68], [0.14, 0.64], [-0.24, 0.56], [-0.46, 0.5]], ljust: false, stav: 0.1 }); },
  // Stillahavskabeln 1902: Anglia efter fotot, med ljust band vid vattenlinjen och skorstenen längre akterut
  'anglia-cable-steamer'(fig) { kabelangare(fig, { skorsten: -0.15, master: [[0.44, 0.56], [0.2, 0.58], [-0.26, 0.54], [-0.48, 0.48]], ljust: true }); },
  // Lindbergh 1927: Spirit of St. Louis, ett silverfärgat enmotorigt högvingat plan utan framruta
  'silver-monoplane'(fig) {
    const silver = 0xc3cacd;
    kropp(fig, [[-0.5, 0.006, 0.225, 0.195], [-0.34, 0.026, 0.25, 0.17], [-0.1, 0.05, 0.285, 0.135], [0.1, 0.058, 0.3, 0.118], [0.24, 0.057, 0.292, 0.12]], silver);
    svarv(fig, [[0.076, 0], [0.074, 0.05], [0.062, 0.1], [0.04, 0.13]], 0x7f8587, [0.235, 0.206, 0], true); // nosens blankpolerade plåt
    stjarnmotor(fig, [0.35, 0.206, 0], 0.075, 0.15);
    vinge(fig, [[-0.81, 0.13, 0.0, 0.008], [-0.78, 0.18, -0.03, 0.02], [0, 0.18, -0.03, 0.026], [0.78, 0.18, -0.03, 0.02], [0.81, 0.13, 0.0, 0.008]], 0.297, silver);
    for (const s of [-1, 1]) {
      for (const x of [0.14, 0.0]) spira(fig, [x + 0.01, 0.135, s * 0.05], [x, 0.305, s * 0.4], 0.006, 0x7f8587, 1);
      lada(fig, [0.055, 0.045, 0.004], GLAS, [-0.03, 0.245, s * 0.056]);
      spira(fig, [0.15, 0.13, s * 0.05], [0.17, 0.052, s * 0.15], 0.006, 0x7f8587, 1);
      spira(fig, [0.06, 0.13, s * 0.05], [0.17, 0.052, s * 0.15], 0.005, 0x7f8587, 1);
      spira(fig, [0.17, 0.052, s * 0.15], [0.12, 0.3, s * 0.2], 0.005, 0x7f8587, 1);
      dack(fig, [0.17, 0.05, s * 0.158], 0.044);
    }
    vinge(fig, [[-0.21, -0.45, -0.5, 0.004], [-0.17, -0.41, -0.53, 0.01], [0, -0.38, -0.53, 0.012], [0.17, -0.41, -0.53, 0.01], [0.21, -0.45, -0.5, 0.004]], 0.222, silver);
    fena(fig, [[-0.37, 0.235], [-0.43, 0.33], [-0.48, 0.355], [-0.54, 0.34], [-0.57, 0.27], [-0.56, 0.2], [-0.5, 0.195]], silver);
    spira(fig, [-0.47, 0.2, 0], [-0.52, 0.14, 0], 0.005, SVART, 1); // sporren
  },
  // Southern Cross 1928: Fokker med tre motorer, en i nosen och en under varje vinghalva, och en tjock hög vinge
  'southern-cross-trimotor'(fig) {
    const bla = 0x4d6c94, silver = 0xb7b9b6;
    kropp(fig, [[-0.55, 0.008, 0.262, 0.215], [-0.36, 0.034, 0.285, 0.165], [-0.08, 0.062, 0.315, 0.115], [0.16, 0.066, 0.325, 0.1], [0.3, 0.056, 0.29, 0.108], [0.38, 0.034, 0.245, 0.135]], bla, 4);
    stjarnmotor(fig, [0.4, 0.19, 0], 0.062, 0.12);
    vinge(fig, [[-0.81, 0.16, -0.02, 0], [-0.8, 0.165, -0.025, 0.022], [-0.3, 0.215, -0.065, 0.048], [0, 0.225, -0.075, 0.056], [0.3, 0.215, -0.065, 0.048], [0.8, 0.165, -0.025, 0.022], [0.81, 0.16, -0.02, 0]], 0.32, silver);
    for (const s of [-1, 1]) {
      const z = s * 0.24;
      kropp({ add: m => { m.position.z = z; fig.add(m); } }, [[0.03, 0.004, 0.19, 0.175], [0.13, 0.028, 0.212, 0.152], [0.22, 0.032, 0.216, 0.15]], 0x6e7376, 2);
      stjarnmotor(fig, [0.24, 0.183, z], 0.058, 0.115);
      for (const x of [0.07, 0.19]) spira(fig, [x, 0.2, z], [x - 0.01, 0.335, z], 0.006, 0x6e7376, 1);
      spira(fig, [0.15, 0.16, z], [0.15, 0.055, z], 0.009, 0x6e7376, 1);
      spira(fig, [0.16, 0.11, s * 0.06], [0.15, 0.055, z], 0.006, 0x6e7376, 1); spira(fig, [0.04, 0.11, s * 0.06], [0.15, 0.055, z], 0.006, 0x6e7376, 1);
      dack(fig, [0.15, 0.055, z + s * 0.014], 0.055);
      for (let i = 0; i < 4; i++) lada(fig, [0.03, 0.034, 0.005], GLAS, [-0.05 + i * 0.045, 0.262, s * 0.0645]);
      lada(fig, [0.05, 0.035, 0.005], GLAS, [0.25, 0.262, s * 0.058]);
    }
    vinge(fig, [[-0.23, -0.46, -0.54, 0.005], [-0.18, -0.42, -0.57, 0.012], [0, -0.39, -0.57, 0.016], [0.18, -0.42, -0.57, 0.012], [0.23, -0.46, -0.54, 0.005]], 0.262, silver);
    fena(fig, [[-0.4, 0.27], [-0.5, 0.345], [-0.61, 0.352], [-0.625, 0.225], [-0.54, 0.22]], bla, true);
    spira(fig, [-0.5, 0.22, 0], [-0.55, 0.15, 0], 0.006, SVART, 1);
  },
  // Suezkanalen 1869: L'Aigle, kejsarinnans yacht, ett långt träskepp med hjulhus mitt på sidorna, tre master utan segel och en smal skorsten
  'aigle-paddle-yacht'(fig) {
    const pa = skrov(fig, [[-0.62, 0.035, 0.245, 0.17], [-0.53, 0.06, 0.215, 0.06], [-0.3, 0.075, 0.18, 0], [0.1, 0.076, 0.17, 0], [0.38, 0.055, 0.19, 0], [0.54, 0.02, 0.225, 0.06], [0.62, 0.003, 0.25, 0.14]], s => (s > 0.86 ? 0xc9bb98 : s > 0.6 && s < 0.66 ? MASSING : 0x7d5a35), { dack: 0.015, reling: 0xc9bb98, stav: 0.09 });
    for (const sida of [-1, 1]) {
      for (let i = 0; i < 20; i++) { const x = -0.5 + i * 0.05; if (Math.abs(x - 0.06) > 0.1) { const [px, y, z] = pa(x, 0.75, sida); lada(fig, [0.013, 0.012, 0.004], 0x1f2326, [px, y, z]); } }
      const z = sida * 0.105, hus = del(fig, new THREE.CylinderGeometry(0.088, 0.088, 0.05, 28, 1, false, 0, Math.PI), 0xcfc3a6); // hjulhuset: en halv trumma över hjulet
      hus.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZYX'); hus.position.set(0.06, 0.13, z);
      lada(fig, [0.21, 0.012, 0.062], EK, [0.06, 0.13, z]);
      const hal = del(fig, new THREE.CylinderGeometry(0.02, 0.02, 0.004, 20), SVART); hal.rotation.x = Math.PI / 2; hal.position.set(0.06, 0.165, sida * 0.131); // hålet mitt på hjulhusets släta sida
      for (let i = 0; i < 7; i++) { const v = Math.PI * (1.12 + i * 0.127); lada(fig, [0.006, 0.022, 0.04], MORK_EK, [0.06 + Math.cos(v) * 0.078, 0.13 + Math.sin(v) * 0.078, z]); } // skovlarna
    }
    dackshus(fig, [0.22, 0.04, 0.075], [-0.3, 0.165]); dackshus(fig, [0.07, 0.035, 0.12], [0.02, 0.2]); dackshus(fig, [0.09, 0.03, 0.06], [0.3, 0.165]);
    svarv(fig, [[0.021, 0], [0.02, 0.2], [0.023, 0.2], [0.023, 0.21], [0.015, 0.21]], 0x9c7a44, [0.17, 0.155, 0]).rotation.z = 0.06;
    for (const [x, topp, bas] of [[0.38, 0.72, 0.17], [-0.08, 0.76, 0.16], [-0.46, 0.6, 0.19]]) {
      spira(fig, [x, bas, 0], [x - 0.05, topp, 0], 0.01, SPIRA, 0.4);
      vant(fig, x, bas + (topp - bas) * 0.7, bas + 0.02, 0.066, { antal: 4, steg: 0.016 });
      spira(fig, [x - 0.02, bas + 0.2, 0], [x - 0.17, bas + 0.29, 0], 0.006); spira(fig, [x - 0.008, bas + 0.07, 0], [x - 0.2, bas + 0.085, 0], 0.006); // gaffel och bom
    }
    spira(fig, [0.55, 0.235, 0], [0.84, 0.31, 0], 0.009);
    linor(fig, [[[0.84, 0.31, 0], [0.33, 0.72, 0]], [[0.7, 0.27, 0], [0.34, 0.52, 0]], [[0.33, 0.72, 0], [-0.13, 0.76, 0]], [[-0.13, 0.76, 0], [-0.51, 0.6, 0]]]);
  },
  // Panamakanalen 1914: Ancon, ett mörkt ångfartyg med vita överbyggnader midskepps, en skorsten och lastmaster i för och akter
  'ancon-steamer'(fig) {
    const pa = skrov(fig, [[-0.64, 0.02, 0.2, 0.12], [-0.57, 0.056, 0.185, 0.04], [-0.38, 0.076, 0.168, 0], [0.2, 0.078, 0.162, 0], [0.46, 0.058, 0.178, 0], [0.59, 0.022, 0.2, 0], [0.64, 0.003, 0.212, 0]], s => (s > 0.92 ? 0x55524b : 0x26282b), { dack: 0.01, reling: 0x55524b, band: { h: 0.008, farg: 0x5f3d33 } });
    for (const sida of [-1, 1]) for (let i = 0; i < 22; i++) { const [x, y, z] = pa(-0.5 + i * 0.048, 0.7, sida); lada(fig, [0.007, 0.007, 0.004], 0x77766e, [x, y, z]); }
    dackshus(fig, [0.66, 0.036, 0.136], [-0.02, 0.152]); dackshus(fig, [0.37, 0.034, 0.124], [0.005, 0.19]); dackshus(fig, [0.29, 0.032, 0.105], [0.03, 0.226]); dackshus(fig, [0.07, 0.03, 0.125], [0.15, 0.26]);
    dackshus(fig, [0.1, 0.03, 0.09], [-0.53, 0.175]);
    svarv(fig, [[0.034, 0], [0.033, 0.19], [0.036, 0.19], [0.036, 0.2], [0.026, 0.2]], 0x1f1f1e, [0, 0.25, 0]).rotation.z = 0.04;
    svarv(fig, [[0.0348, 0.08], [0.0345, 0.145]], VITT, [0, 0.25, 0]).rotation.z = 0.04;
    for (const s of [-1, 1]) for (const x of [-0.1, -0.02, 0.06]) livbat(fig, x, 0.274, s * 0.062);
    for (const [x, topp] of [[0.4, 0.62], [-0.39, 0.62]]) {
      spira(fig, [x, 0.16, 0], [x - 0.012, topp, 0], 0.01, SPIRA, 0.4);
      for (const [dx, z] of [[0.15, 0.045], [0.13, -0.045], [-0.14, 0.045], [-0.12, -0.045]]) { spira(fig, [x + Math.sign(dx) * 0.012, 0.19, z / 2], [x + dx, 0.38, z], 0.0055); linor(fig, [[[x - 0.006, topp * 0.88, 0], [x + dx, 0.38, z]]]); }
      linor(fig, [-1, 1].flatMap(s => [-0.05, 0, 0.05].map(d => [[x + d, 0.17, s * 0.07], [x - 0.01, topp * 0.92, 0]])));
    }
    linor(fig, [[[0.63, 0.21, 0], [0.388, 0.62, 0]], [[0.388, 0.62, 0], [-0.402, 0.62, 0]], [[-0.63, 0.2, 0], [-0.402, 0.62, 0]]]);
  },
  // Transkontinentala järnvägen 1869: Central Pacifics Jupiter, vedeldad med trattformad skorsten, i blått, rött och guld
  'jupiter-locomotive'(fig) { amerikalok(fig, { tratt: true, driv: 2.65, panna: 0x33485f, hytt: 0x7a2f2e, hjulfarg: 0x7a2f2e }); },
  // Transkontinentala järnvägen 1869: Union Pacifics nummer 119, koleldad med rak skorsten
  'up119-locomotive'(fig) { amerikalok(fig, { tratt: false, driv: 2.25, panna: 0x43484b, hytt: 0x5e4128, hjulfarg: 0x6d382c }); },
  // Liverpool–Manchester 1830: Northumbrian, i meter. Drivhjulen fram, små hjul bak, cylindrar i låg vinkel, eldstad och rökskåp i var sin ände av pannan, och en tender
  'northumbrian-locomotive'(ut) {
    const fig = new THREE.Group(), GRON = 0x55684f, RAM = 0x6d3f30, Z = 0.72;
    fig.scale.setScalar(0.19); ut.add(fig);
    const ligg = (x0, x1, y, r, farg, z = 0) => svarv(fig, [[0.001, 0], [r, 0], [r, x1 - x0], [0.001, x1 - x0]], farg, [x0, y, z], true);
    ligg(-0.85, 1.15, 1.4, 0.46, GRON); for (const x of [-0.8, -0.2, 0.4, 1.0]) ligg(x, x + 0.06, 1.4, 0.472, MASSING);
    ligg(1.15, 1.75, 1.4, 0.5, SVART); lada(fig, [0.6, 0.45, 0.86], SVART, [1.45, 1.05, 0]); ligg(1.75, 1.79, 1.4, 0.4, 0x3a3833); // rökskåpet med lucka
    lada(fig, [0.7, 1.05, 0.98], 0x6b4a38, [-1.2, 1.24, 0]); lada(fig, [0.74, 0.07, 1.02], MASSING, [-1.2, 1.78, 0]); // eldstaden
    svarv(fig, [[0.21, 0], [0.19, 0.15], [0.175, 0.3], [0.165, 2.2], [0.21, 2.25], [0.22, 2.4], [0.16, 2.42]], SVART, [1.45, 1.85, 0]);
    svarv(fig, [[0.2, 0], [0.19, 0.22], [0.13, 0.34], [0.05, 0.42], [0.05, 0.56], [0.01, 0.58]], MASSING, [-0.35, 1.82, 0]);
    for (const s of [-1, 1]) {
      lada(fig, [3.35, 0.16, 0.07], RAM, [0.12, 0.86, s * 0.53]); // ramen av plåt
      ekerhjul(fig, [0.85, 0.66, s * Z], 0.66, RAM, 14); ekerhjul(fig, [-1.2, 0.4, s * Z], 0.4, RAM, 10);
      const a = [-1.45, 1.12, s * 0.9], b = [-0.75, 0.97, s * 0.9], nav = [0.85, 0.66], kol = [-0.1, 0.85, s * 0.9]; // cylindern lutar svagt framåt och nedåt
      spira(fig, a, b, 0.15, SVART, 1); spira(fig, b, [-0.71, 0.96, s * 0.9], 0.165, MASSING, 1); spira(fig, [-1.49, 1.13, s * 0.9], a, 0.165, MASSING, 1);
      spira(fig, b, kol, 0.03, STAL, 1); spira(fig, kol, [nav[0] - 0.12, nav[1] + 0.17, s * 0.9], 0.042, STAL, 1);
      spira(fig, [nav[0], nav[1], s * 0.6], [nav[0], nav[1], s * 0.93], 0.075, STAL, 1);
      lada(fig, [0.1, 0.3, 0.42], RAM, [-1.35, 0.98, s * 0.7]);
      for (const x of [-2.55, -3.75]) ekerhjul(fig, [x, 0.42, s * Z], 0.42, RAM, 10);
      lada(fig, [2.3, 0.13, 0.08], RAM, [-3.15, 0.72, s * 0.56]);
      lada(fig, [2.2, 0.72, 0.06], GRON, [-3.15, 1.2, s * 0.62]); lada(fig, [2.24, 0.05, 0.1], MASSING, [-3.15, 1.57, s * 0.62]);
    }
    for (const [x, r] of [[0.85, 0.66], [-1.2, 0.4], [-2.55, 0.42], [-3.75, 0.42]]) spira(fig, [x, r, -Z], [x, r, Z], 0.05, SVART, 1);
    lada(fig, [2.25, 0.1, 1.3], RAM, [-3.15, 0.83, 0]); for (const x of [-4.24, -2.06]) lada(fig, [0.06, 0.72, 1.24], GRON, [x, 1.2, 0]);
    lada(fig, [0.6, 0.08, 0.9], SVART, [-1.85, 0.8, 0]); // fotplåten
    const kol = del(fig, new THREE.SphereGeometry(1, 14, 8), 0x1d1c1a, { flatShading: true }); kol.scale.set(1.0, 0.24, 0.56); kol.position.set(-3.15, 1.5, 0);
  },
  // Zhang Qian: en ryttare i lång rock med en packhäst efter sig. En symbol för resan till häst, inte ett porträtt
  'envoy-rider'(ut) {
    const fig = new THREE.Group(), rock = 0x7d4334, skor = 0x2c241c; // mått i meter
    fig.scale.setScalar(0.25);
    ut.add(fig);
    hast(fig, 1.15, 0x6e4a30, 0x2b1f16);
    hast(fig, -1.75, 0x9a8263, 0x4d3d2c);
    kropp(fig, [[0.78, 0.2, 1.54, 1.3], [1.0, 0.3, 1.53, 1.1], [1.4, 0.3, 1.5, 1.1], [1.62, 0.2, 1.53, 1.3]], 0x4a5560, 3); // sadeltäcket
    tub(fig, [[1.14, 1.45, 0, 0.23], [1.15, 1.62, 0, 0.19], [1.17, 1.82, 0, 0.17], [1.18, 2.02, 0, 0.18], [1.18, 2.12, 0, 0.13], [1.18, 2.2, 0, 0.055]], rock, 1.25); // rocken
    tub(fig, [[1.14, 1.6, 0, 0.18], [0.97, 1.53, 0, 0.1], [0.8, 1.51, 0, 0.05], [0.74, 1.5, 0, 0.01]], rock, 2.6); // skörtet bakåt
    svarv(fig, [[0.195, 0], [0.2, 0.05]], 0x3a2d22, [1.16, 1.7, 0]).scale.z = 1.25; // bältet
    for (const s of [-1, 1]) {
      tub(fig, [[1.3, 1.42, s * 0.29, 0.1], [1.42, 1.15, s * 0.33, 0.085], [1.37, 0.88, s * 0.33, 0.075]], 0x4c4235); // byxbenet
      tub(fig, [[1.02, 1.54, s * 0.13, 0.15], [1.26, 1.45, s * 0.27, 0.165], [1.39, 1.25, s * 0.34, 0.165], [1.38, 1.04, s * 0.36, 0.19]], rock); // rockens skört över låret
      tub(fig, [[1.38, 0.95, s * 0.33, 0.065], [1.38, 0.74, s * 0.33, 0.05], [1.44, 0.68, s * 0.33, 0.05], [1.56, 0.68, s * 0.33, 0.03]], skor);
      tub(fig, [[1.18, 2.06, s * 0.17, 0.085], [1.2, 1.82, s * 0.27, 0.085], [1.42, 1.68, s * 0.2, 0.09], [1.52, 1.68, s * 0.12, 0.1]], rock);
      tub(fig, [[1.5, 1.68, s * 0.12, 0.035], [1.58, 1.69, s * 0.08, 0.03]], 0xa98260);
    }
    const huvud = del(fig, new THREE.SphereGeometry(0.105, 16, 12), 0xa98260); huvud.scale.set(1, 1.2, 0.9); huvud.position.set(1.2, 2.3, 0);
    tub(fig, [[1.17, 2.3, 0, 0.118], [1.17, 2.38, 0, 0.114], [1.165, 2.42, 0, 0.09], [1.16, 2.45, 0, 0.01]], skor); // huvudbonaden
    for (const s of [-1, 1]) { // packningen: tygbalar med rep om
      tub(fig, [[-2.2, 1.12, s * 0.4, 0.05], [-2.1, 1.12, s * 0.42, 0.2], [-1.75, 1.1, s * 0.43, 0.23], [-1.42, 1.12, s * 0.42, 0.2], [-1.32, 1.12, s * 0.4, 0.05]], 0x8a7551);
      for (const x of [-1.98, -1.55]) { const rep = del(fig, new THREE.TorusGeometry(0.232, 0.012, 6, 20), skor); rep.rotation.y = Math.PI / 2; rep.position.set(x, 1.11, s * 0.425); }
    }
    tub(fig, [[-1.95, 1.6, -0.36, 0.13], [-1.95, 1.62, 0, 0.15], [-1.95, 1.6, 0.36, 0.13]], 0xb5a37c); tub(fig, [[-1.6, 1.58, -0.33, 0.12], [-1.6, 1.6, 0, 0.13], [-1.6, 1.58, 0.33, 0.12]], 0x6b5a4a);
    linor(fig, [[[-0.42, 1.56, 0], [0.1, 1.38, 0.05]], [[0.1, 1.38, 0.05], [0.75, 1.52, 0.1]], [[2.46, 1.56, 0.06], [1.58, 1.69, 0.08]], [[2.46, 1.56, -0.06], [1.58, 1.69, -0.08]]]);
  },
};
for (const namn of ['square-caravel', 'castled-carrack', 'ortelius-carrack', 'hokulea-canoe', 'agamemnon-cable-ship', 'niagara-cable-frigate', 'colonia-cable-steamer', 'anglia-cable-steamer', 'aigle-paddle-yacht', 'ancon-steamer']) FARDER[namn] = iVattnet(FARDER[namn]);

// Vasa (#4906): tre master, akterkastell i tre våningar, två kanondäck med öppna portar och lejonet i fören. Skrovets färg och antalet portar är inte belagda i källan
export const vasa = iVattnet(fig => {
  const bord = s => (s < 0.3 ? MORK_EK : Math.abs(s - 0.6) < 0.04 || s > 0.9 ? MORK_EK : EK);
  const pa = skrov(fig, [[-0.56, 0.075, 0.4, 0.09], [-0.42, 0.12, 0.34, 0.02], [-0.14, 0.145, 0.265, 0], [0.14, 0.142, 0.25, 0], [0.34, 0.108, 0.275, 0.02], [0.46, 0.05, 0.305, 0.08], [0.53, 0.004, 0.32, 0.16]], bord);
  for (const [x0, h, b] of [[-0.18, 0.4, 0.13], [-0.32, 0.49, 0.112], [-0.44, 0.58, 0.09]]) skrov(fig, [[-0.6 - (h - 0.4) * 0.35, b * 0.72, h + 0.075, h - 0.07], [(x0 - 0.6) / 2, b * 0.95, h + 0.02, h - 0.12], [x0, b * 1.06, h - 0.02, h - 0.16]], s => (s > 0.8 ? MORK_EK : LJUS_EK), { dack: 0.03, rak: true }); // de tre våningarna akterut
  skrov(fig, [[0.27, 0.118, 0.35, 0.24], [0.38, 0.092, 0.36, 0.26], [0.47, 0.045, 0.375, 0.29]], s => (s > 0.8 ? MORK_EK : LJUS_EK), { dack: 0.03, rak: true });
  for (const sida of [-1, 1]) for (const [s, n, x0, x1] of [[0.44, 11, -0.42, 0.36], [0.74, 11, -0.4, 0.38]]) for (let i = 0; i < n; i++) { // två rader portar, luckorna uppfällda och ett kanonrör i varje
    const x = blanda(x0, x1, i / (n - 1)), [px, py, pz] = pa(x, s, sida);
    lada(fig, [0.03, 0.027, 0.008], 0x1c1713, [px, py, pz + sida * 0.002]);
    lada(fig, [0.032, 0.005, 0.026], MORK_EK, [px, py + 0.019, pz + sida * 0.015]);
    spira(fig, [px, py - 0.003, pz], [px, py - 0.001, pz + sida * 0.032], 0.0065, 0x3a3a36, 0.85);
  }
  for (let r = 0; r < 3; r++) for (const z of [-0.036, 0, 0.036]) lada(fig, [0.008, 0.045, 0.024], r === 1 ? 0x1c1713 : 0x2b2720, [-0.606 - r * 0.03, 0.4 + r * 0.088, z]); // fönstren i akterspegeln
  roder(fig, -0.56, 0.3);
  spira(fig, [0.44, 0.27, 0], [0.68, 0.33, 0], 0.026, EK, 0.6); // galjonen och lejonet, sträckt framåt
  tub(fig, [[0.62, 0.335, 0, 0.018], [0.675, 0.352, 0, 0.026], [0.71, 0.385, 0, 0.024], [0.735, 0.4, 0, 0.012]], LJUS_EK); for (const s of [-1, 1]) spira(fig, [0.69, 0.355, s * 0.014], [0.745, 0.35, s * 0.012], 0.008, LJUS_EK, 0.8);
  spira(fig, [0.32, 0.27, 0], [0.325, 1.12, 0], 0.014); spira(fig, [-0.02, 0.18, 0], [-0.025, 1.28, 0], 0.018); spira(fig, [-0.36, 0.42, 0], [-0.37, 1.02, 0], 0.011); spira(fig, [0.42, 0.33, 0], [0.86, 0.6, 0], 0.013);
  vant(fig, 0.32, 0.76, 0.3, 0.11, { antal: 5 }); vant(fig, -0.02, 0.84, 0.25, 0.145, { antal: 6 }); vant(fig, -0.36, 0.78, 0.47, 0.108, { antal: 4 });
  linor(fig, [[[0.32, 1.1, 0], [0.86, 0.6, 0]], [[0.32, 0.8, 0], [0.62, 0.45, 0]], [[-0.02, 1.26, 0], [0.32, 0.8, 0]], [[-0.37, 1, 0], [-0.02, 0.6, 0]], [[-0.37, 1, 0], [-0.62, 0.68, 0]]]);
  rasegel(fig, 0.32, 0.6, 0.38, 0.27); rasegel(fig, 0.32, 0.89, 0.26, 0.2, { smalare: 0.68 }); rasegel(fig, -0.02, 0.63, 0.46, 0.34); rasegel(fig, -0.02, 0.99, 0.32, 0.25, { smalare: 0.68 });
  latinsegel(fig, [-0.2, 0.56], [-0.5, 0.98], [-0.62, 0.7]);
  korg(fig, -0.02, 0.83); korg(fig, 0.32, 0.755, 0.03);
});
