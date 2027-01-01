// 3D-figurer (#5654): omgång 2 av utökningen, krig och gudagestalter. Regler som i js/figurer-verk.js: +y upp, +z fram, marken i y = 0, bredden
// ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Krigarna är typer utan ansiktsdrag och med samma stenton på
// huvud och händer, som i js/figurer-krigare.js. Gudarna visas som de avbildas i de verk som källorna beskriver. Det viktigaste valet sägs i
// händelsens figureNote. Källa och val per figur: docs/beslut/2026-12-31-figurer-utokning-omgang-2.md.
import { THREE } from './globe.js';
import { kedja, brus } from './jordens-skulptur.js';
import { hex, plagg, platta, hallning, manniska, skulpt } from './figurer-skulpt.js';
import { gestalt, flytta } from './figurer-gestalt.js';
import { Bygge, PUTS, TRA, PLAT, MORK } from './figurer-murverk.js';
import { skal, sten } from './figurer-byggdelar.js';

const PI = Math.PI, TV = PI * 2;
// Hjälpen nedan används också av omgång 3 (js/figurer-utokning-3.js).
export const par = fn => [-1, 1].flatMap(fn), ton = (h, k) => hex(h).map(v => Math.min(1, v * k));
const EK = 0x7d5f42, MORK_EK = 0x4d3a2a, LJUS_EK = 0x9a7d58, JARN = 0x85898a, JARN_MORK = 0x5a5e60, LADER = 0x4b3828, LINNE = 0xc9c0a8, BRONS = 0x8f7440, REP = 0x8c7c60;
export const klot = (x, y, z, r, del, w = 1, k = 0.01) => kedja([[x, y, z, r, w], [x, y + 0.002, z, r, w]], { k, del });
export const lem = (punkter, r, del, r2 = r, k = 0.012) => kedja(punkter.map((p, i) => [...p, r + (r2 - r) * i / (punkter.length - 1)]), { k, del });
/** Punkten vid x i en rad tvärsnitt [x, ...], mjukt mellan snitten. */
function vid(snitt, x) {
  let i = 0; while (i < snitt.length - 2 && x > snitt[i + 1][0]) i++;
  const t = Math.max(0, Math.min(1, (x - snitt[i][0]) / (snitt[i + 1][0] - snitt[i][0]))), h = k => snitt[Math.max(0, Math.min(snitt.length - 1, k))];
  return snitt[i].map((_, k) => { const [a, b, c, d] = [h(i - 1), h(i), h(i + 1), h(i + 2)].map(q => q[k]); return k ? 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) : x; });
}
/** Ett skrov i vattnet ur tvärsnitt [x, halva bredden, relingens höjd], aktern först och fören åt +x. bukt: hur mycket smalare det är vid vattnet. */
export function skrov(b, snitt, farg, dack, { bukt = 0.3, sank = 0.025, n = 44, band = [] } = {}) {
  const x0 = snitt[0][0], x1 = snitt.at(-1)[0], P = s => (u, v) => { const x = s > 0 ? x0 + (x1 - x0) * u : x1 - (x1 - x0) * u, [, w, h] = vid(snitt, x); return [x, h * v, s * Math.max(0.002, w) * (1 - bukt * (1 - v) ** 2)]; };
  for (const s of [-1, 1]) {
    skal(b, P(s), n, 6, farg, PUTS, false); for (const v of [0.2, 0.36, 0.52, 0.68, 0.84]) for (let k = 0; k < n; k++) b.stang(P(s)(k / n, v), P(s)((k + 1) / n, v), 0.0016, MORK_EK, PUTS, 3); // bordens skarvar
    for (const [v, r, f] of band) for (let k = 0; k < n; k++) b.stang(P(s)(k / n, v), P(s)((k + 1) / n, v), r, f, PUTS, 4);
  }
  for (let k = 0; k < n; k++) { const [A, B] = [k, k + 1].map(q => vid(snitt, x0 + (x1 - x0) * q / n)), y = q => q[2] - sank; b.fyr([A[0], y(A), A[1]], [B[0], y(B), B[1]], [B[0], y(B), -B[1]], [A[0], y(A), -A[1]], dack, TRA); }
  const [, w, h] = snitt[0], ner = 1 - bukt; b.fyr([x0, 0, -w * ner], [x0, 0, w * ner], [x0, h, w], [x0, h, -w], EK, TRA);
}
/** En rad åror på båda sidor: antal, från x0 till x1, fästa i (y, z) och med bladet i vattnet ut mot z2. */
function aror(b, antal, x0, x1, y, z, z2, r, farg) {
  b.fritt(() => { for (let k = 0; k < antal; k++) for (const s of [-1, 1]) {
    const x = x0 + (x1 - x0) * k / (antal - 1), zz = typeof z === 'function' ? z(x) : z, ut = [x - 0.03, 0.024, s * (zz + z2)];
    b.stang([x, y, s * zz], ut, r, farg, PUTS, 4); b.i(...ut, [s * 0.7, 0, 0], () => b.lada(r * 5, r * 1.2, 0.045, 0, -r, 0, farg, PUTS, 0));
  } });
}
/** Ett plagg eller en kropp av en annan storlek på en annan plats, så att samma människa kan stå på en vagn eller en elefant. */
const klad = ([x, y, z], s, snitt, val) => plagg(snitt.map(q => [q[0] * s + y, q[1] * s, q[2] * s, (q[3] ?? 0) * s + x, (q[4] ?? 0) * s + z]), val);

/** En yta med relief: hel form ur P(u, v), slät nog att blänka lite. farg(u, v, p) → [r, g, b]. */
export function relief(fig, P, nu, nv, farg, material) {
  const pos = [], col = [], index = [], c = new THREE.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const p = P(i / nu, j / nv); pos.push(...p); c.setRGB(...farg(i / nu, j / nv, p), THREE.SRGBColorSpace); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu; index.push(a, b, b + nu, a, b + nu, a + nu); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(index); g.computeVertexNormals();
  fig.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...material })));
}
/** Avståndet från (x, y) till en linje genom punkterna, för ristade och upphöjda streck. */
export function streck(x, y, l) {
  let m = 9;
  for (let i = 0; i < l.length - 1; i++) { const [ax, ay] = l[i], dx = l[i + 1][0] - ax, dy = l[i + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); }
  return m;
}
export const oval = (x, y, a, b, n = 20, fran = 0, varv = TV) => Array.from({ length: n + 1 }, (_, k) => { const v = fran + varv * k / n; return [x + Math.sin(v) * a, y + Math.cos(v) * b]; });

/** En häst framför en vagn, mitten i sidled i x och nosen åt +z. steg: vilket framben som är lyft. */
const hast = (x, lyft) => {
  const ben = (d, z0, z1, z2, y0, upp) => kedja([[x + d * 0.8, y0, z0, 0.064, 0.78], [x + d, 0.36, z1, 0.038], [x + d, 0.21 + upp, z1 + 0.012, 0.023], [x + d, 0.07 + upp, z2, 0.02], [x + d, 0.022 + upp, z2 + 0.012, 0.028]], { k: 0.03, del: 'hast' });
  return [
    kedja([[x, 0.6, -0.36, 0.118, 0.9], [x, 0.6, -0.2, 0.13, 0.9], [x, 0.58, 0, 0.13, 0.92], [x, 0.59, 0.18, 0.13, 0.86], [x, 0.62, 0.29, 0.1, 0.8]], { k: 0.03, del: 'hast' }),
    kedja([[x, 0.67, 0.27, 0.096, 0.68], [x, 0.84, 0.38, 0.07, 0.68], [x, 0.97, 0.43, 0.053, 0.72]], { k: 0.045, del: 'hast' }),
    kedja([[x, 0.98, 0.44, 0.05, 0.78], [x, 0.89, 0.54, 0.037, 0.8], [x, 0.82, 0.6, 0.03, 0.95]], { k: 0.02, del: 'hast' }),
    kedja([[x, 0.78, 0.24, 0.02, 0.6], [x, 0.93, 0.32, 0.028, 0.6], [x, 1.03, 0.4, 0.02, 0.6]], { k: 0.012, del: 'man' }),
    ...par(d => kedja([[x + d * 0.024, 1.015, 0.415, 0.016], [x + d * 0.03, 1.075, 0.42, 0.007]], { k: 0.008, del: 'hast' })),
    ben(-0.066, 0.24, 0.27 + (lyft ? 0.1 : 0), 0.27 + (lyft ? 0.05 : 0), 0.55, lyft ? 0.09 : 0), ben(0.066, 0.24, 0.27 + (lyft ? 0 : 0.1), 0.27 + (lyft ? 0 : 0.05), 0.55, lyft ? 0 : 0.09), ben(-0.068, -0.33, -0.36, -0.42, 0.56, 0), ben(0.068, -0.33, -0.28, -0.32, 0.56, 0),
    kedja([[x, 0.68, -0.44, 0.024], [x, 0.58, -0.51, 0.032], [x, 0.34, -0.52, 0.03], [x, 0.24, -0.5, 0.014]], { k: 0.015, del: 'man' }),
  ];
};

/** Lejonhuvudet hos Apedemak, sett framifrån: man, nos och runda öron. Mitten i (0, y, z). */
const lejonhuvud = (y, z, s) => {
  const p = (a, b, c, r, w = 1) => [a * s, y + b * s, z + c * s, r * s, w], led = (l, k, del) => kedja(l, { k: k * s, del });
  return [led([p(0, 0.02, 0, 0.082), p(0, -0.01, 0.03, 0.076)], 0.03, 'huvud'), led([p(0, -0.018, 0.07, 0.05, 1.2), p(0, -0.03, 0.12, 0.04, 1.25)], 0.03, 'huvud'), led([p(-0.009, -0.004, 0.154, 0.0095), p(0.009, -0.004, 0.154, 0.0095)], 0.008, 'mork'), led([p(0, -0.068, 0.1, 0.022, 1.3), p(0, -0.074, 0.118, 0.014, 1.3)], 0.012, 'huvud'),
    ...par(d => [led([p(d * 0.024, 0.03, 0.088, 0.013), p(d * 0.05, 0.036, 0.07, 0.014)], 0.012, 'huvud'), klot(d * 0.036 * s, y + 0.018 * s, z + 0.084 * s, 0.009 * s, 'mork', 1, 0.003), led([p(d * 0.066, 0.086, 0.022, 0.026), p(d * 0.071, 0.102, 0.02, 0.019)], 0.012, 'huvud')]),
    led([p(0, 0.03, -0.05, 0.088), p(0, -0.06, -0.05, 0.08), p(0, -0.15, -0.04, 0.06)], 0.02, 'man'), ...Array.from({ length: 17 }, (_, i) => { const v = i / 16 * 5.2 - 2.6; return led([p(Math.sin(v) * 0.075, Math.cos(v) * 0.075, 0.0, 0.028), p(Math.sin(v) * 0.118, Math.cos(v) * 0.108 - 0.02, -0.03, 0.022), p(Math.sin(v) * 0.12, Math.cos(v) * 0.1 - 0.05, -0.07, 0.014)], 0.01, 'man'); })];
};

export const utokning2 = {
  // Slaget vid Mylae: romerskt krigsskepp med roddare och änterbryggan corvus uppfälld i fören. Bryggans mått 1,2 × 10,9 m är källans
  'corvus-ship'(fig) {
    const b = new Bygge(), S = [[-0.55, 0.03, 0.27], [-0.48, 0.06, 0.2], [-0.32, 0.088, 0.155], [0, 0.096, 0.145], [0.3, 0.09, 0.15], [0.46, 0.05, 0.17], [0.55, 0.004, 0.19]];
    skrov(b, S, p => (p[1] < 0.045 ? MORK_EK : EK), LJUS_EK, { sank: 0.012, band: [[0.99, 0.006, LJUS_EK], [0.62, 0.005, 0x7d4133]] });
    b.par(s => { b.lada(0.7, 0.045, 0.03, -0.04, 0.088, s * 0.103, 0x7d4133, TRA, 0.004); b.lada(0.72, 0.008, 0.044, -0.04, 0.133, s * 0.1, LJUS_EK, TRA, 0.002); }); // årlådan längs sidan
    for (const [y, x] of [[0.075, 0], [0.1, 0.012], [0.122, 0.024]]) aror(b, 22, -0.36 + x, 0.27 + x, y, 0.112, 0.13 + y * 0.45, 0.0034, LJUS_EK);
    for (const y of [0.012, 0.03, 0.048]) b.i(0.52, y, 0, [0, 0, 0], () => { b.lada(0.12, 0.009, 0.034 - Math.abs(y - 0.03) * 0.5, 0.05, 0, 0, BRONS, PLAT, 0.003); }); b.lada(0.1, 0.05, 0.012, 0.55, 0.008, 0, BRONS, PLAT, 0.003); // ramm av brons med tre fenor
    // Aktern svänger upp och in över styrmannens plats
    for (const d of [-0.012, 0, 0.012]) { const p = [[-0.53, 0.24], [-0.58, 0.33], [-0.575, 0.42], [-0.53, 0.475], [-0.47, 0.475]].map(([x, y], i) => [x + Math.abs(d) * i, y - Math.abs(d) * 2 * i * 0.4, d * (1 + i * 0.9)]); for (let i = 0; i < 4; i++) b.stang(p[i], p[i + 1], 0.013 - i * 0.002, EK, PUTS, 6); }
    b.stang([0.54, 0.17, 0], [0.585, 0.26, 0], 0.012, EK, PUTS, 6); b.stang([0.585, 0.26, 0], [0.56, 0.3, 0], 0.01, EK, PUTS, 6);
    b.lada(0.13, 0.055, 0.08, -0.42, 0.17, 0, 0x7d4133, TRA, 0.004); b.par(s => b.stang([-0.44, 0.2, s * 0.075], [-0.535, 0.03, s * 0.142], 0.006, LJUS_EK)); b.par(s => b.i(-0.535, 0.03, s * 0.142, [s * 0.35, 0, -0.45], () => b.lada(0.03, 0.07, 0.006, 0, -0.018, 0, LJUS_EK, TRA, 0.002))); // styrårorna
    // Corvus: stolpe med block, brygga med låg bröstning på båda sidor och en tung järnpigg under yttersta änden
    const F = [0.3, 0.145, 0], L = 0.436, W = 0.048, v = 0.86;
    b.stam(0.013, 0.01, 0.4, F[0], F[1], 0, EK, TRA, 12); b.svarv([[0.018, 0], [0.018, 0.022], [0, 0.022]], F[0], F[1] + 0.385, 0, JARN_MORK, PUTS, { n: 14 }); b.svarv([[0.03, 0], [0.03, 0.014], [0, 0.014]], F[0], F[1] - 0.004, 0, MORK_EK, PUTS, { n: 18 });
    b.fritt(() => b.i(F[0] + 0.012, F[1] + 0.022, 0, [0, 0, v], () => {
      for (let k = 0; k < 16; k++) b.lada(L / 16 - 0.002, 0.007, W, (k + 0.5) * L / 16, 0, 0, k % 3 ? LJUS_EK : EK, TRA, 0.001);
      b.par(s => { b.lada(L, 0.006, 0.004, L / 2, 0.026, s * (W / 2 - 0.002), EK, PUTS, 0.001); for (let k = 0; k <= 9; k++) b.lada(0.004, 0.026, 0.004, 0.004 + k * (L - 0.008) / 9, 0, s * (W / 2 - 0.002), EK, PUTS, 0); });
      b.i(L - 0.022, 0.002, 0, [PI, 0, 0], () => b.svarv([[0.0105, 0], [0.009, 0.045], [0, 0.085]], 0, 0, 0, JARN, PLAT, { n: 8, plan: false })); b.lada(0.026, 0.01, W * 0.8, L - 0.022, -0.003, 0, JARN_MORK, PLAT, 0.002);
      b.svarv([[0.007, 0], [0.007, 0.012], [0, 0.012]], L - 0.01, 0.007, 0, JARN_MORK, PUTS, { n: 10 });
    }));
    const spets = [F[0] + 0.012 + Math.cos(v) * (L - 0.01), F[1] + 0.03 + Math.sin(v) * (L - 0.01), 0]; b.fritt(() => { b.stang([F[0], F[1] + 0.395, 0], spets, 0.0028, REP, PUTS, 5); b.stang([F[0], F[1] + 0.395, 0.006], [F[0] - 0.12, 0.14, 0.02], 0.0028, REP, PUTS, 5); });
    b.klar(fig, -0.45);
  },
  // Sjöslaget vid Hansan: sköldpaddsskepp med tak av överlappande plankor och järnpiggar, drakhuvud i fören, kanonportar och åror
  *'spiked-roof-ship'(fig) {
    const b = new Bygge(), S = [[-0.47, 0.13, 0.2], [-0.36, 0.155, 0.185], [0, 0.17, 0.175], [0.3, 0.155, 0.18], [0.42, 0.125, 0.195]], T = 0x6b5138, H = 0.21, yt = 0.27;
    skrov(b, S, p => (p[1] < 0.05 ? MORK_EK : EK), LJUS_EK, { bukt: 0.24, n: 30, band: [[0.98, 0.008, MORK_EK], [0.5, 0.005, MORK_EK]] });
    { const [, w, h] = S.at(-1); b.fyr([0.42, 0, w * 0.76], [0.42, 0, -w * 0.76], [0.42, h, -w], [0.42, h, w], EK, TRA); }
    // Rodd- och kanonvåningen: raka väggar mellan skrovet och taket, med portar
    b.lada(0.86, 0.1, 0.35, -0.03, 0.175, 0, 0x735539, TRA, 0.004); b.lada(0.88, 0.014, 0.385, -0.03, 0.172, 0, MORK_EK, TRA, 0.003); b.lada(0.88, 0.012, 0.37, -0.03, yt - 0.008, 0, MORK_EK, TRA, 0.003);
    b.par(s => { for (let k = 0; k < 7; k++) { const x = -0.39 + k * 0.12; b.lada(0.05, 0.045, 0.004, x, 0.205, s * 0.176, MORK, PUTS, 0); b.i(x, 0.225, s * 0.17, [s * PI / 2, 0, 0], () => b.svarv([[0.012, 0], [0.01, 0.045], [0.013, 0.05], [0.007, 0.05], [0.007, 0.03]], 0, 0, 0, JARN_MORK, PLAT, { n: 10, plan: false })); b.lada(0.008, 0.09, 0.008, x + 0.06, 0.18, s * 0.177, MORK_EK, PUTS, 0.001); } });
    aror(b, 8, -0.37, 0.27, 0.172, 0.18, 0.17, 0.0055, LJUS_EK);
    // Taket: varje planka ligger över den nedanför
    const halv = x => 0.192 * (1 - 0.07 * Math.abs((x + 0.03) / 0.45) ** 2.6), P = (x, a, ut) => { const w = halv(x) + ut; return [x, yt + (H * (0.9 + 0.1 * Math.cos((x + 0.03) * 3)) + ut) * Math.sin(a), Math.cos(a) * w]; }, N = 14, M = 14, xs = k => -0.48 + 0.9 * k / M;
    for (let r = 0; r < N; r++) for (let k = 0; k < M; k++) {
      const upp = r < N / 2, a = r / N * PI, c = (r + 1) / N * PI, [ua, uc] = upp ? [0.009, 0] : [0, 0.009], f = [T, 0x634b34, 0x735a3f][(r * 5 + Math.floor(k / 3) * 2) % 3];
      b.fyr(P(xs(k), a, ua), P(xs(k + 1), a, ua), P(xs(k + 1), c, uc), P(xs(k), c, uc), f, TRA);
      if (upp && r) b.fyr(P(xs(k), a, 0), P(xs(k + 1), a, 0), P(xs(k + 1), a, ua), P(xs(k), a, ua), MORK_EK, PUTS); if (!upp && r < N - 1) b.fyr(P(xs(k), c, uc), P(xs(k + 1), c, uc), P(xs(k + 1), c, 0), P(xs(k), c, 0), MORK_EK, PUTS);
    }
    for (const [k, s] of [[0, -1], [M, 1]]) for (let r = 0; r < N; r++) { const A = P(xs(k), r / N * PI, 0), B = P(xs(k), (r + 1) / N * PI, 0), C = [xs(k), yt, 0]; if (s > 0) b.tri(C, B, A, 0x6d5236, TRA); else b.tri(C, A, B, 0x6d5236, TRA); }
    b.fritt(() => { for (let r = 1; r < 12; r++) for (let k = 0; k < 15; k++) { const a = r / 12 * PI, x = -0.45 + (k + (r % 2) * 0.5) * 0.06; if (x > 0.41 || r === 6) continue; const [, y, z] = P(x, a, 0.003); b.i(x, y, z, [PI / 2 - a, 0, 0], () => b.svarv([[0.0052, 0], [0, 0.036]], 0, 0, 0, JARN, PLAT, { n: 5, plan: false })); } });
    b.lada(0.9, 0.012, 0.028, -0.03, yt + H - 0.002, 0, MORK_EK, TRA, 0.003); // gången längs nocken
    b.klar(fig, -0.5);
    const g = new THREE.Group(); g.position.set(0.41, 0.33, 0); g.scale.setScalar(1.55); g.rotation.y = PI / 2; fig.add(g);
    yield* skulpt(g, { steg: 0.0052, fri: true, former: [
      lem([[0, -0.09, -0.02], [0, 0, 0.03], [0, 0.075, 0.05]], 0.045, 'drake', 0.038, 0.02), kedja([[0, 0.1, 0.05, 0.045, 1.1], [0, 0.105, 0.1, 0.038, 1.1], [0, 0.098, 0.15, 0.03, 1.2], [0, 0.104, 0.178, 0.026, 1.2]], { k: 0.02, del: 'drake' }), kedja([[0, 0.055, 0.075, 0.026, 1.3], [0, 0.038, 0.155, 0.017, 1.4]], { k: 0.01, del: 'kake' }),
      ...par(d => [klot(d * 0.034, 0.128, 0.098, 0.0105, 'oga', 1, 0.004), lem([[d * 0.02, 0.15, 0.1], [d * 0.05, 0.15, 0.075]], 0.011, 'drake', 0.008, 0.01), lem([[d * 0.03, 0.14, 0.04], [d * 0.048, 0.175, 0], [d * 0.044, 0.205, -0.05]], 0.012, 'horn', 0.004, 0.006), lem([[d * 0.045, 0.085, 0.05], [d * 0.078, 0.075, 0.01]], 0.018, 'man', 0.006, 0.01), lem([[d * 0.04, 0.05, 0.045], [d * 0.07, 0.03, 0.005]], 0.016, 'man', 0.006, 0.01), klot(d * 0.016, 0.127, 0.182, 0.01, 'drake', 1, 0.008), lem([[d * 0.024, 0.08, 0.165], [d * 0.024, 0.058, 0.168]], 0.007, 'tand', 0.003, 0.002)]),
    ], farger: { drake: 0x5f6b4c, kake: 0x7d4133, oga: 0xd8cdb0, horn: 0xb9a981, man: 0x8a4a3c, tand: 0xd8cdb0 } });
  },
  // Slaget vid Kadesh: lätt egyptisk stridsvagn av trä och läder, två hjul med sex ekrar, två hästar, körsvennen och bågskytten
  *'egyptian-chariot'(fig) {
    const g = new THREE.Group(); g.scale.setScalar(0.72); g.rotation.y = PI / 2; g.position.x = 0.16; fig.add(g); // nosarna åt +x
    const s = 0.66, y0 = 0.31, K = [0.105, y0, -0.8], B = [-0.095, y0, -0.79], A = [[-0.142, 1.125, 0], [0.146, 1.118, 0]];
    const man = (o, bage, hand) => { const h = hallning({ hoft: [[-0.066, 0.74, 0], [0.07, 0.735, 0]], kna: [[-0.075, 0.41, 0.03], [0.085, 0.42, 0.04]], vrist: [[-0.08, 0.065, -0.015], [0.09, 0.065, 0]], ta: [[-0.095, 0.024, 0.115], [0.115, 0.024, 0.125]], axel: A, bage, hand });
      return [...flytta(manniska(h, { delar: { fot: 'sko' } }), o, s), klad(o, s, [[0.44, 0.165, 0.15, 0, 0.018], [0.66, 0.16, 0.135, 0, 0.008], [0.78, 0.148, 0.115], [0.85, 0.118, 0.095]], { veck: { n: 8, djup: 0.006 }, del: 'linne' }), klad(o, s, [[0.82, 0.117, 0.096], [0.86, 0.117, 0.096]], { del: 'balte', k: 0.003 }), klad(o, s, [[1.285, 0.077, 0.086, 0, -0.012], [1.36, 0.077, 0.084, 0, -0.01], [1.405, 0.045, 0.05, 0, -0.01]], { del: 'har' }), klad(o, s, [[1.19, 0.073, 0.042, 0, -0.045], [1.3, 0.077, 0.052, 0, -0.04]], { del: 'har' })]; };
    const pa = (o, p) => p.map((v, i) => v * s + o[i]), dragH = [-0.1, 1.13, 0.1], bagH = [0.13, 1.14, 0.47], tomH = [[-0.1, 0.92, 0.37], [0.09, 0.93, 0.37]], hjul = 0.25, zA = -0.86, ok = [0, 0.93, 0.2];
    yield* skulpt(g, { steg: 0.0142, former: [...hast(-0.17, false), ...hast(0.17, true), ...man(B, [[-0.27, 1.1, -0.08], [0.15, 1.11, 0.24]], [dragH, bagH]), ...man(K, [[-0.19, 0.93, 0.1], [0.19, 0.93, 0.1]], tomH),
      ...[-0.17, 0.17].map(x => plagg([[-0.28, 0.122, 0.138], [-0.1, 0.136, 0.15], [0.12, 0.137, 0.15]], { rot: [PI / 2, 0, 0], pos: [x, 0.592, -0.02], k: 0.004, del: 'tacke' }))],
      farger: { hast: 0x6d4a35, man: 0x2f2722, linne: LINNE, balte: 0x7d4133, sko: LADER, har: 0x2f2a26, tacke: q => (q.z < -0.25 || q.z > 0.05 || q.y < 0.5 ? hex(0x7d4133) : hex(0xa79468)) },
      foremal(b) {
        for (const d of [-1, 1]) { // hjulen: sex ekrar
          b.lagg(new THREE.TorusGeometry(hjul - 0.012, 0.013, 7, 40), 0x6a4d31, { pos: [d * 0.27, hjul, zA], rot: [0, PI / 2, 0] }).stav([d * 0.235, hjul, zA], [d * 0.31, hjul, zA], 0.03, LADER);
          for (let i = 0; i < 6; i++) { const v = i / 6 * TV + 0.2; b.stav([d * 0.27, hjul, zA], [d * 0.27, hjul + Math.cos(v) * (hjul - 0.015), zA + Math.sin(v) * (hjul - 0.015)], 0.0105, 0x8a6b45); }
        }
        b.stav([-0.29, hjul, zA], [0.29, hjul, zA], 0.014, 0x5a4532); b.lagg(new THREE.BoxGeometry(0.42, 0.022, 0.3), 0x8a6b45, { pos: [0, y0 - 0.012, -0.77] });
        // Korgen: låg och öppen baktill, med böjd list och läder i fronten
        const front = v => [Math.sin(v) * 0.215, 0, -0.76 + Math.cos(v) * 0.155]; for (let i = 0; i < 18; i++) { const [a, c] = [i, i + 1].map(k => front((k / 18 - 0.5) * PI * 1.06)), hy = k => y0 + 0.3 - 0.07 * Math.abs(k / 9 - 1) ** 2; b.stav([a[0], hy(i), a[2]], [c[0], hy(i + 1), c[2]], 0.012, 0x6a4d31); if (i % 3 === 0 || i === 17) b.stav([a[0], y0, a[2]], [a[0], hy(i), a[2]], 0.008, 0x6a4d31);
          if (i > 3 && i < 14) { const m = [(a[0] + c[0]) / 2, (a[2] + c[2]) / 2], l = Math.hypot(c[0] - a[0], c[2] - a[2]); b.lagg(new THREE.BoxGeometry(l * 1.05, 0.28, 0.006), i % 2 ? 0x8a4f38 : 0x844a35, { pos: [m[0], y0 + 0.135, m[1]], rot: [0, -Math.atan2(c[2] - a[2], c[0] - a[0]), 0] }); } }
        b.stav([0, y0 - 0.02, -0.8], [0, y0 + 0.05, -0.5], 0.015, 0x6a4d31).stav([0, y0 + 0.05, -0.5], ok, 0.014, 0x6a4d31, 0.011).stav([-0.21, 0.93, 0.2], [0.21, 0.93, 0.2], 0.013, 0x6a4d31); // tistelstången och oket
        for (const x of [-0.17, 0.17]) { for (const d of [-1, 1]) b.stav([x, 0.94, 0.2], [x + d * 0.105, 0.68, 0.26], 0.009, LADER).stav([x + d * 0.026, 0.85, 0.575], [x * 0.5 + d * 0.02, 0.98, 0.18], 0.004, LADER).stav([x * 0.5 + d * 0.02, 0.98, 0.18], pa(K, tomH[d < 0 ? 0 : 1]), 0.004, LADER); b.stav([x - 0.034, 0.865, 0.56], [x + 0.034, 0.865, 0.56], 0.007, LADER); }
        // Bågen är spänd och pilen ligger på strängen
        const H = pa(B, bagH), D = pa(B, dragH), l = 0.27; let f = null; for (let i = 0; i <= 14; i++) { const t = i / 7 - 1, p = [H[0], H[1] + t * l, H[2] + 0.012 - 0.11 * t * t + (Math.abs(t) > 0.85 ? 0.012 : 0)]; if (f) b.stav(f, p, 0.0085, 0x5a4532); f = p; }
        for (const d of [-1, 1]) b.stav([H[0], H[1] + d * l, H[2] - 0.086], D, 0.003, 0xd8cdb0); b.stav(D, [H[0], H[1] + 0.012, H[2] + 0.07], 0.0045, 0x8a6b45).lagg(new THREE.ConeGeometry(0.011, 0.04, 6), BRONS, { pos: [H[0], H[1] + 0.012, H[2] + 0.088], rot: [PI / 2, 0, 0] });
        b.stav([-0.235, y0 + 0.03, -0.62], [-0.225, y0 + 0.4, -0.76], 0.032, 0x8a4f38, 0.038); for (let i = 0; i < 5; i++) b.stav([-0.225 + (i - 2) * 0.011, y0 + 0.36, -0.75 + (i % 2) * 0.014], [-0.222 + (i - 2) * 0.013, y0 + 0.47, -0.79 + (i % 2) * 0.014], 0.005, i % 2 ? 0xd8cdb0 : 0x7d4133); // kogret på vagnens sida
      } });
  },
  // Slaget vid Hydaspes: krigselefant med förare på nacken och ett torn med tre man, och stål på betarna
  *'howdah-elephant'(fig) {
    const g = new THREE.Group(); g.scale.setScalar(0.8); g.rotation.y = PI / 2; fig.add(g);
    const ben = (d, z, fram) => kedja([[d * 0.1, 0.52, z, 0.105, 0.85], [d * 0.115, 0.3, z + fram, 0.072], [d * 0.115, 0.12, z + fram * 0.6, 0.062], [d * 0.115, 0.074, z + fram * 0.6 + 0.008, 0.068]], { k: 0.04, del: 'hud' });
    const s = 0.52, bal = ([x, y, z], v, del = 'rock') => { const c = Math.cos(v), t = Math.sin(v), p = (a, h, f, r, w = 1) => [x + (a * c + f * t) * s, y + h * s, z + (f * c - a * t) * s, r * s, w]; return { p, delar: [kedja([p(0, 0.72, 0, 0.115, 1.15), p(0, 0.95, 0, 0.1, 1.2), p(0, 1.09, 0, 0.066, 1.7)], { k: 0.02, del }), kedja([p(0, 1.14, 0, 0.044), p(0, 1.24, 0, 0.04)], { k: 0.01, del: 'huvud' }), kedja([p(0, 1.27, 0.01, 0.056, 0.95), p(0, 1.32, -0.002, 0.068, 0.92)], { k: 0.01, del: 'huvud' }), kedja([p(0, 1.35, -0.006, 0.078, 1.12), p(0, 1.37, -0.008, 0.07, 1.1)], { k: 0.006, del: 'duk' })] }; };
    const arm = (m, d, a, h) => { const A = m.p(d * 0.14, 1.11, 0, 0.044); return [kedja([A, m.p(...a, 0.036)], { k: 0.012, del: 'rock' }), kedja([m.p(...a, 0.034), m.p(...h, 0.028)], { k: 0.012, del: 'rock' }), klot(...m.p(...h).slice(0, 3), 0.032 * s, 'huvud', 1, 0.004)]; };
    const T = [0, 0.985, -0.1], H = 0.17, m1 = bal([0.075, 0.68, 0.02], 0.5), m2 = bal([-0.085, 0.68, -0.09], -0.7), m3 = bal([0.07, 0.68, -0.2], 1.5), f = bal([0, 0.6, 0.33], 0);
    const kast = m2.p(-0.25, 1.4, -0.08), skytt = [m1.p(0.13, 1.12, 0.42), m1.p(-0.1, 1.12, 0.1)], skytt3 = [m3.p(0.13, 1.12, 0.42), m3.p(-0.1, 1.12, 0.1)];
    yield* skulpt(g, { steg: 0.0142, former: [
      kedja([[0, 0.66, -0.42, 0.15, 0.95], [0, 0.71, -0.24, 0.2, 0.94], [0, 0.7, 0, 0.21, 0.94], [0, 0.74, 0.2, 0.18, 0.9]], { k: 0.05, del: 'hud' }), kedja([[0, 0.82, 0.3, 0.125, 0.9], [0, 0.9, 0.42, 0.115, 0.98], [0, 0.8, 0.5, 0.095, 0.9]], { k: 0.05, del: 'hud' }), ...par(d => klot(d * 0.045, 0.975, 0.425, 0.062, 'hud', 1, 0.04)),
      kedja([[0, 0.78, 0.54, 0.066], [0, 0.6, 0.61, 0.052], [0, 0.4, 0.62, 0.042], [0, 0.24, 0.64, 0.032], [0, 0.17, 0.71, 0.026], [0, 0.21, 0.76, 0.022]], { k: 0.03, del: 'hud' }), kedja([[0, 0.71, 0.5, 0.05], [0, 0.65, 0.545, 0.026]], { k: 0.03, del: 'hud' }),
      ...par(d => [ben(d, 0.2, d * 0.05), ben(d, -0.36, d * -0.05), plagg([[0.56, 0.012, 0.03, d * 0.225, 0.3], [0.64, 0.016, 0.075, d * 0.225, 0.285], [0.76, 0.018, 0.112, d * 0.21, 0.275], [0.88, 0.018, 0.108, d * 0.18, 0.285], [0.96, 0.016, 0.06, d * 0.145, 0.31]], { k: 0.03, del: 'ora' }), klot(d * 0.092, 0.85, 0.5, 0.011, 'oga', 1, 0.004)]),
      plagg([[-0.33, 0.216, 0.226], [-0.1, 0.236, 0.243], [0.12, 0.232, 0.24]], { rot: [PI / 2, 0, 0], pos: [0, 0.7, 0], k: 0.004, del: 'tacke' }),
      kedja([[0, 0.72, -0.56, 0.018], [0, 0.55, -0.6, 0.014], [0, 0.38, -0.6, 0.011]], { k: 0.02, del: 'hud' }), kedja([[0, 0.38, -0.6, 0.017], [0, 0.31, -0.6, 0.008]], { k: 0.004, del: 'oga' }),
      ...f.delar, ...par(d => [kedja([[d * 0.05, 0.98, 0.33, 0.045], [d * 0.13, 0.96, 0.42, 0.034], [d * 0.15, 0.84, 0.39, 0.026]], { k: 0.02, del: 'rock' }), kedja([[d * 0.152, 0.82, 0.395, 0.022], [d * 0.152, 0.79, 0.43, 0.018]], { k: 0.006, del: 'huvud' })]), ...arm(f, -1, [-0.2, 0.92, 0.08], [-0.1, 0.96, 0.3]), ...arm(f, 1, [0.2, 0.92, 0.08], [0.12, 0.88, 0.28]),
      ...m1.delar, ...arm(m1, 1, [0.14, 1.12, 0.22], [0.13, 1.12, 0.4]), ...arm(m1, -1, [-0.26, 1.11, -0.06], [-0.1, 1.12, 0.1]), ...m2.delar, ...arm(m2, -1, [-0.27, 1.2, -0.08], [-0.25, 1.4, -0.08]), ...arm(m2, 1, [0.2, 0.98, 0.1], [0.12, 1.0, 0.24]), ...m3.delar, ...arm(m3, 1, [0.14, 1.12, 0.22], [0.13, 1.12, 0.4]), ...arm(m3, -1, [-0.26, 1.11, -0.06], [-0.1, 1.12, 0.1]),
    ], farger: { hud: q => ton(0x77716a, 0.9 + 0.2 * brus(q.x * 14, q.y * 40, q.z * 14)), ora: 0x837a70, oga: 0x2b2723, tacke: q => (q.z < -0.28 || q.z > 0.07 || q.y < 0.56 ? hex(0xa08548) : hex(0x7d4133)), rock: LINNE, duk: 0x9b8a62 },
      foremal(b) {
        for (const d of [-1, 1]) b.stav([d * 0.062, 0.72, 0.53], [d * 0.085, 0.61, 0.64], 0.022, 0xd8cdb0, 0.018).stav([d * 0.085, 0.61, 0.64], [d * 0.078, 0.63, 0.74], 0.0195, JARN, 0.015).stav([d * 0.078, 0.63, 0.74], [d * 0.06, 0.69, 0.81], 0.015, JARN, 0.003); // betarna är stålklädda
        const [x, y, z] = T, hb = 0.17, hz = 0.2; b.lagg(new THREE.BoxGeometry(2 * hb + 0.02, 0.025, 2 * hz + 0.02), 0x5a4532, { pos: [x, y - 0.045, z] }); // tornet: låda av brädor med tinnar
        for (const [px, pz, l, v] of [[0, hz, hb, 0], [0, -hz, hb, 0], [hb, 0, hz, PI / 2], [-hb, 0, hz, PI / 2]]) { const n = 6; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 - 1, hh = H + (i % 2 ? 0.035 : 0); b.lagg(new THREE.BoxGeometry(2 * l / n - 0.003, hh, 0.014), i % 3 ? 0x8a6b45 : 0x7d5f42, { pos: [x + px + Math.cos(v) * t * l, y - 0.035 + hh / 2, z + pz + Math.sin(v) * t * l], rot: [0, v, 0] }); } for (const q of [0.02, 0.105]) b.lagg(new THREE.BoxGeometry(2 * l + 0.02, 0.016, 0.022), 0x5a4532, { pos: [x + px, y - 0.03 + q, z + pz], rot: [0, v, 0] }); }
        for (const q of [-0.13, 0.13]) for (const d of [-1, 1]) b.stav([d * 0.175, y - 0.04, z + q], [d * 0.238, 0.72, z + q], 0.008, LADER).stav([d * 0.238, 0.72, z + q], [d * 0.12, 0.47, z + q], 0.008, LADER); // remmarna runt buken
        b.stav([kast[0] + 0.05, kast[1] - 0.07, kast[2] - 0.3], [kast[0] - 0.03, kast[1] + 0.05, kast[2] + 0.22], 0.0055, 0x6a4d31).lagg(new THREE.ConeGeometry(0.012, 0.05, 6), JARN, { pos: [kast[0] - 0.034, kast[1] + 0.056, kast[2] + 0.24], rot: [PI / 2 - 0.2, 0, 0] }); // kastspjutet
        for (const [[h, d], v] of [[skytt, 0.5], [skytt3, 1.5]]) { let e = null; const r = [Math.sin(v), Math.cos(v)], l = 0.17, p = (t, bak) => [h[0] - r[0] * bak, h[1] + t * l, h[2] - r[1] * bak]; for (let i = 0; i <= 10; i++) { const t = i / 5 - 1, q = p(t, 0.055 * t * t - 0.01); if (e) b.stav(e, q, 0.006, 0x5a4532); e = q; } for (const t of [-1, 1]) b.stav(p(t, 0.045), d.slice(0, 3), 0.0022, 0xd8cdb0); b.stav(d.slice(0, 3), p(0, -0.05), 0.0035, 0x8a6b45); }
        b.stav([0.04, 1.06, 0.48], [0.075, 1.2, 0.5], 0.005, 0x5a4532); // förarens krok
      } });
  },
  // Lejontemplet i Musawwarat es-Sufra: Apedemak med människokropp och lejonhuvud, pansar, båge och pilar, i sandsten som reliefen på muren
  *'lion-headed-archer'(fig) {
    const S = 0xb39468, kr = gestalt({ hoft: [0, 0.77, 0], brost: [0, 1.125, 0], grov: 1.08, ben: [[[-0.08, 0.42, 0.13], [-0.085, 0.065, 0.13], [-0.09, 0.024, 0.27]], [[0.08, 0.41, -0.06], [0.085, 0.065, -0.15], [0.09, 0.024, -0.02]]], arm: [[[-0.23, 0.92, 0.02], [-0.27, 0.86, 0.23]], [[0.22, 0.9, -0.01], [0.235, 0.69, 0.05]]], delar: { fot: 'fot' } });
    yield* skulpt(fig, { former: [...kr, kedja([[0, 1.13, 0, 0.056], [0, 1.23, 0.005, 0.056]], { k: 0.03, del: 'man' }), ...lejonhuvud(1.31, 0.01, 1.05),
      plagg([[0.8, 0.128, 0.102], [0.92, 0.138, 0.11], [1.04, 0.156, 0.116, 0, 0.004], [1.12, 0.142, 0.094], [1.165, 0.08, 0.066]], { ring: { hojd: 0.041, djup: 0.009 }, k: 0.004, del: 'pansar' }), plagg([[0.53, 0.168, 0.17, 0, 0.012], [0.68, 0.146, 0.13, 0, 0.006], [0.82, 0.12, 0.096]], { veck: { n: 14, djup: 0.008 }, del: 'skort' }), plagg([[0.775, 0.135, 0.108], [0.822, 0.135, 0.108]], { del: 'balte' }),
      ...par(d => kedja([[d * 0.185, 0.99, d < 0 ? 0.01 : 0, 0.046], [d * 0.19, 0.975, d < 0 ? 0.012 : 0, 0.046]], { k: 0.002, del: 'balte' })), plagg([[1.135, 0.115, 0.088], [1.17, 0.088, 0.072]], { del: 'balte' }), klot(-0.27, 0.86, 0.235, 0.034, 'kropp'), klot(0.236, 0.68, 0.055, 0.034, 'kropp')],
      farger: { kropp: S, huvud: S, man: 0x97794f, pansar: q => ton(0xa5875c, ((q.y - 0.8) / 0.041 % 1 + 1) % 1 > 0.84 ? 0.62 : 1), skort: 0xc0a275, balte: 0x8a6d47, fot: 0x9c7f55, mork: 0x4f3f2c },
      foremal(b) {
        let f = null; for (let i = 0; i <= 24; i++) { const t = i / 12 - 1, p = [-0.27, 0.86 + t * 0.44, 0.262 - 0.16 * t * t + (Math.abs(t) > 0.9 ? 0.02 : 0)]; if (f) b.stav(f, p, 0.0125, 0x8a6d47); f = p; } b.stav([-0.27, 0.42, 0.122], [-0.27, 1.3, 0.122], 0.0035, 0xcdb78d);
        for (let i = 0; i < 4; i++) { const x = 0.226 + (i % 2) * 0.014, z = 0.05 + Math.floor(i / 2) * 0.014; b.stav([x, 0.4 + i * 0.012, z + 0.06], [x, 0.98 + i * 0.012, z - 0.045], 0.0052, 0x9c7f55).lagg(new THREE.ConeGeometry(0.012, 0.045, 5), 0x7d6644, { pos: [x, 0.385 + i * 0.012, z + 0.063], rot: [PI - 0.18, 0, 0] }); for (const v of [0, PI / 2]) b.lagg(new THREE.BoxGeometry(0.024, 0.07, 0.002), 0xcdb78d, { pos: [x, 0.94 + i * 0.012, z - 0.038], rot: [-0.18, v, 0] }); }
      } });
  },
  // Altun Ha: huvudet i jade, 14,9 cm högt och 45,9 cm runt om. Dragen är linjer i relief: ögon som nästan skelar, näbblik nos och huggtänder i mungiporna
  'jade-head'(fig) {
    const H = 0.92, R = 45.9 / TV / 14.9 * H, L = [], G = [], upp = (l, b, h) => L.push([l, b, h]), ned = (l, b, h) => G.push([l, b, h]), sp = l => [l, l.map(([x, y]) => [-x, y])]; // x: längd runt om i radianer (0 fram), y: höjd 0–1
    for (const l of sp([[0, 0.79], [0.3, 0.785], [0.7, 0.76], [1.15, 0.72], [1.6, 0.7]])) { upp(l, 0.028, 0.03); } for (const l of sp([[0, 0.89], [0.4, 0.885], [0.95, 0.85], [1.5, 0.81]])) upp(l, 0.018, 0.016); // pannbandet
    for (const l of sp(oval(0.42, 0.64, 0.27, 0.085, 24))) upp(l, 0.018, 0.026); for (const l of sp(oval(0.31, 0.63, 0.07, 0.034, 14))) ned(l, 0.012, 0.014); // ögonen med höjda ringar, pupillerna inåt
    upp([[0, 0.76], [0, 0.66], [0, 0.55]], 0.07, 0.03); upp([[0, 0.6], [0, 0.48], [0, 0.42]], 0.05, 0.05); for (const l of sp([[0.08, 0.44], [0.17, 0.46], [0.17, 0.5]])) upp(l, 0.018, 0.02); // näsan och nosen, dragen nedåt som en näbb
    for (const l of sp([[0.02, 0.36], [0.22, 0.37], [0.42, 0.34], [0.5, 0.27]])) upp(l, 0.022, 0.024); for (const l of sp([[0.36, 0.33], [0.4, 0.25], [0.5, 0.2], [0.6, 0.23], [0.58, 0.28]])) upp(l, 0.017, 0.024); upp([[-0.24, 0.3], [0, 0.29], [0.24, 0.3]], 0.012, 0.01); for (const x of [-0.12, 0, 0.12]) ned([[x, 0.33], [x, 0.24]], 0.009, 0.014); // överläppen och huggtänderna som viker bakåt
    for (const l of sp([[0.62, 0.54], [1.05, 0.53], [1.1, 0.36], [0.68, 0.33], [0.62, 0.54]])) upp(l, 0.015, 0.018); for (const l of sp([[0.76, 0.48], [0.93, 0.47], [0.95, 0.4], [0.78, 0.4]])) ned(l, 0.011, 0.014); // kinderna
    for (const l of sp(oval(1.5, 0.48, 0.17, 0.11, 24))) upp(l, 0.02, 0.026); for (const l of sp(oval(1.5, 0.48, 0.07, 0.045, 16))) upp(l, 0.013, 0.016); // öronen med runda smycken
    for (const l of sp([[0, 0.175], [0.5, 0.17], [1.1, 0.185]])) ned(l, 0.012, 0.014); for (const x of [0.15, 0.4, 0.65, 0.9]) for (const l of sp([[x, 0.15], [x * 0.9, 0.08]])) ned(l, 0.009, 0.01);
    for (const l of sp(oval(0, 0.84, 0.1, 0.04, 20))) upp(l, 0.012, 0.012); for (const l of sp([[2.0, 0.75], [2.3, 0.55], [2.1, 0.35]])) ned(l, 0.014, 0.012);
    const hojd = (x, y) => { let d = 0; for (const [l, b, h] of L) { const q = streck(x * 0.5, y, l.map(([a, c]) => [a * 0.5, c])) / b; if (q < 1.6) d = Math.max(d, h * Math.exp(-(q ** 4) * 0.9)); } for (const [l, b, h] of G) { const q = streck(x * 0.5, y, l.map(([a, c]) => [a * 0.5, c])) / b; if (q < 2) d -= h * Math.exp(-q * q); } return d; };
    const ra = y => Math.max(0.0001, (1 - Math.abs(2 * y - 1) ** 2.35) ** (1 / 2.25)), cache = new Map();
    const P = (u, v) => { const y = v <= 0.06 ? 0.035 * v / 0.06 : v >= 0.97 ? 0.965 + (v - 0.97) / 0.03 * 0.035 : 0.035 + (v - 0.06) / 0.91 * 0.93, x = ((u + 0.5) % 1) * TV - PI, k = v <= 0.06 ? v / 0.06 : 1, d = v > 0.06 && y < 0.97 ? hojd(x, y) : 0; cache.set(`${u},${v}`, d); const r = R * ra(y) * k; return [Math.sin(x) * (r + d * 0.9 * Math.min(1, ra(y) * 1.4)), v <= 0.06 ? 0 : (y - 0.035) / 0.965 * H, Math.cos(x) * (r * 0.97 + d * 0.9 * Math.min(1, ra(y) * 1.4))]; };
    relief(fig, P, 190, 130, (u, v, [x, y, z]) => { const d = cache.get(`${u},${v}`) ?? 0, n = brus(x * 7 + 3, y * 7, z * 7), m = brus(x * 26, y * 26 + 5, z * 26), t = 0.82 + 0.3 * n + 0.14 * m + Math.max(-0.35, Math.min(0.14, d * 9)); const f = Math.max(0, Math.min(1, (m * 0.7 + n * 0.5 - 0.68) * 3.2)) * 0.4, a = hex(0x4c7259), c = hex(0x86a084); return a.map((q, k) => Math.min(1, (q + (c[k] - q) * f) * t)); }, { roughness: 0.34 });
  },
  // Chavín de Huántar: Lanzón, en kilformad stod av granit med en gestalt i relief: huggtänder, blick uppåt, ormar i håret, höger hand lyft och vänster ner
  *'lanzon-stele'(fig) {
    const o = (p, r, k = 0.008, del = 'relief', r2 = r) => lem(p, r, del, r2, k), F = y => (y > 1.12 ? 0.075 + (1.3 - y) * 0.2 : y > 0.5 ? 0.115 : 0.05 + y * 0.13), D = (x, y) => { const w = F(y) * 1.0; return Math.sqrt(Math.max(0, 1 - Math.min(1, (x / (w * 1.32)) ** 2))) * w * 1.72; }, p = (x, y, ut = 0) => [x, y, D(x, y) + ut];
    const l = (pts, r, ut = 0.002, k = 0.006, del = 'relief', r2 = r) => { const q = []; for (let i = 0; i < pts.length - 1; i++) for (const t of [0, 0.5]) q.push([0, 1].map(j => pts[i][j] + (pts[i + 1][j] - pts[i][j]) * t)); q.push(pts.at(-1)); return o(q.map(([x, y]) => p(x, y, ut)), r, k, del, r2); };
    const orm = (x, y, d) => [l([[d * 0.035, 1.09], [d * x * 0.6, (1.09 + y) / 2 + 0.02], [d * x, y]], 0.0115, 0.002), klot(...p(d * x, y + 0.008, 0.004), 0.017, 'relief', 1.1, 0.006)];
    yield* skulpt(fig, { steg: 0.0092, former: [
      plagg([[0, 0.03, 0.055, 0, 0], [0.1, 0.078, 0.112, 0, 0], [0.3, 0.115, 0.165, 0, 0], [0.55, 0.142, 0.2, 0, 0], [0.8, 0.15, 0.205, 0, 0], [1.0, 0.15, 0.2, 0, 0], [1.13, 0.142, 0.186, 0, 0]], { k: 0.02, del: 'sten' }), plagg([[1.1, 0.12, 0.13, 0, -0.03], [1.2, 0.095, 0.1, 0, -0.045], [1.3, 0.07, 0.075, 0, -0.055]], { k: 0.03, del: 'sten' }), // kilen, med hak upptill
      // Ansiktet: runda ögon med blicken uppåt, bred näsa och mun med tänder
      ...par(d => [o(oval(d * 0.062, 1.0, 0.032, 0.03, 12).map(([x, y]) => p(x, y, 0.003)), 0.0085), klot(...p(d * 0.062, 1.013, 0.006), 0.013, 'relief', 1, 0.004), l([[d * 0.02, 1.045], [d * 0.065, 1.055], [d * 0.115, 1.03]], 0.0105, 0.004), klot(...p(d * 0.03, 0.932, 0.012), 0.019, 'relief', 1.1, 0.012), l([[d * 0.118, 0.95], [d * 0.13, 0.9], [d * 0.122, 0.86]], 0.014, 0.003), klot(...p(d * 0.124, 0.838, 0.004), 0.018, 'relief', 1, 0.006)]),
      l([[0, 1.03], [0, 0.97], [0, 0.94]], 0.018, 0.008, 0.015), l([[-0.12, 0.925], [-0.095, 0.892], [-0.05, 0.9], [0, 0.9], [0.05, 0.9], [0.095, 0.892], [0.12, 0.925]], 0.0125, 0.004), l([[-0.12, 0.925], [-0.105, 0.852], [-0.05, 0.835], [0, 0.833], [0.05, 0.835], [0.105, 0.852], [0.12, 0.925]], 0.0125, 0.004),
      ...[-0.034, -0.0115, 0.0115, 0.034].map(x => l([[x, 0.89], [x, 0.848]], 0.0072, 0.004, 0.003, 'tand')), ...par(d => [l([[d * 0.066, 0.898], [d * 0.063, 0.838], [d * 0.06, 0.815]], 0.0105, 0.012, 0.004, 'tand', 0.004)]),
      ...par(d => [...orm(0.05, 1.135, d), ...orm(0.095, 1.115, d), ...orm(0.128, 1.075, d)]), // håret slutar i ormhuvuden
      // Armarna: gestaltens högra hand (till vänster i bild) lyft, den vänstra ner, båda med långa klor
      l([[-0.128, 0.79], [-0.132, 0.7], [-0.085, 0.668], [-0.075, 0.72]], 0.019, 0.004, 0.01), klot(...p(-0.073, 0.735, 0.008), 0.026, 'relief', 1.1, 0.01), ...[-1, 0, 1].map(i => l([[-0.073 + i * 0.017, 0.75], [-0.073 + i * 0.02, 0.785]], 0.0072, 0.01, 0.004, 'relief', 0.004)),
      l([[0.128, 0.79], [0.136, 0.69], [0.122, 0.58], [0.115, 0.53]], 0.019, 0.004, 0.01), klot(...p(0.112, 0.51, 0.007), 0.026, 'relief', 1.1, 0.01), ...[-1, 0, 1].map(i => l([[0.112 + i * 0.013, 0.495], [0.108 + i * 0.015, 0.455]], 0.0072, 0.008, 0.004, 'relief', 0.004)),
      l([[-0.1, 0.775], [0, 0.755], [0.1, 0.775]], 0.011, 0.003), l([[-0.12, 0.56], [0, 0.55], [0.09, 0.555]], 0.014, 0.003), ...[-0.06, 0, 0.06].flatMap(x => [klot(...p(x, 0.505, 0.003), 0.02, 'relief', 1.2, 0.006), l([[x - 0.02, 0.482], [x, 0.474], [x + 0.02, 0.482]], 0.007, 0.004)]), l([[-0.115, 0.45], [0, 0.44], [0.095, 0.448]], 0.011, 0.002), // klädnadens kant med djurhuvuden
      ...par(d => [l([[d * 0.045, 0.43], [d * 0.05, 0.3], [d * 0.045, 0.2]], 0.022, 0, 0.012), l([[d * 0.04, 0.19], [d * 0.055, 0.165]], 0.022, 0.006, 0.012), ...[0, 1, 2].map(i => l([[d * (0.024 + i * 0.018), 0.162], [d * (0.022 + i * 0.018), 0.128]], 0.0078, 0.006, 0.004, 'relief', 0.004))]),
    ], farger: { sten: q => ton(0x969185, 0.88 + 0.18 * brus(q.x * 95, q.y * 95, q.z * 95)), relief: q => ton(0xaaa496, 0.9 + 0.16 * brus(q.x * 95, q.y * 95, q.z * 95)), tand: 0xb8b2a3 } });
  },
  // Jupitertemplet i Baalbek: den förgyllda gudabilden som källan beskriver, skägglös, i en körsvens hållning, med piska i höger hand och blixt och sädesax i vänster
  *'charioteer-god'(fig) {
    yield* skulpt(fig, { former: [...gestalt({ hoft: [0, 0.77, 0], brost: [0, 1.125, 0], huvud: [0, 1.3, 0.012], har: 'kort', ben: [], arm: [[[-0.27, 1.05, 0.06], [-0.25, 1.24, 0.17]], [[0.22, 0.93, 0.05], [0.2, 0.96, 0.27]]], delar: { hand: 'kropp' } }),
      plagg([[0.05, 0.142, 0.118, 0, 0.012], [0.3, 0.134, 0.108, 0, 0.008], [0.6, 0.14, 0.11], [0.8, 0.12, 0.094]], { veck: { n: 13, djup: 0.009, fran: 0.86 }, del: 'drakt' }), plagg([[0.79, 0.128, 0.1], [0.96, 0.142, 0.108, 0, 0.004], [1.1, 0.15, 0.092], [1.17, 0.076, 0.062]], { veck: { n: 9, djup: 0.006, fas: 1 }, k: 0.02, del: 'drakt' }), plagg([[0.8, 0.143, 0.116], [0.838, 0.143, 0.116]], { del: 'band' }), plagg([[0.045, 0.162, 0.138, 0, 0.012], [0.08, 0.16, 0.136, 0, 0.012]], { del: 'band' }),
      ...par(d => kedja([[d * 0.055, 0.03, 0.03, 0.034], [d * 0.06, 0.024, 0.15, 0.024]], { k: 0.012, del: 'kropp' }))],
      farger: { kropp: 0xb7944a, huvud: 0xb7944a, har: 0x94743a, drakt: q => ton(0xb08d45, 0.9 + 0.18 * brus(q.x * 20, q.y * 8, q.z * 20)), band: 0x8c6d36 },
      foremal(b) {
        const G = 0xa98a4c, h = [-0.25, 1.25, 0.18]; b.stav([h[0] + 0.012, h[1] - 0.09, h[2] + 0.03], [h[0] - 0.03, h[1] + 0.2, h[2] - 0.06], 0.0105, 0x8c6d36, 0.008); let f = [h[0] - 0.03, h[1] + 0.2, h[2] - 0.06]; for (const q of [[-0.36, 1.49, 0.05], [-0.43, 1.43, -0.02], [-0.47, 1.32, -0.05], [-0.46, 1.2, -0.05], [-0.42, 1.12, -0.03]]) { const m = f.map((v, i) => (v + q[i]) / 2 + (i === 1 ? 0.012 : 0)); b.stav(f, m, 0.0055, 0x8c6d36).stav(m, q, 0.0055, 0x8c6d36); f = q; } // piskan
        const c = [0.2, 0.965, 0.3]; for (const e of [-1, 1]) { b.lagg(new THREE.ConeGeometry(0.026, 0.13, 8), G, { pos: [c[0], c[1] + e * 0.1, c[2]], rot: [e > 0 ? 0 : PI, 0, 0] }); for (const d of [-1, 1]) b.stav([c[0], c[1] + e * 0.03, c[2]], [c[0] + d * 0.045, c[1] + e * 0.075, c[2]], 0.008, G).stav([c[0] + d * 0.045, c[1] + e * 0.075, c[2]], [c[0] + d * 0.03, c[1] + e * 0.15, c[2]], 0.008, G, 0.002); } b.stav([c[0], c[1] - 0.05, c[2]], [c[0], c[1] + 0.05, c[2]], 0.02, G); // blixten
        for (let i = 0; i < 4; i++) { const v = (i - 1.5) * 0.17, a = [c[0] + 0.016, c[1] - 0.02, c[2] - 0.02], t = [a[0] + 0.05 + Math.sin(v) * 0.3, a[1] + 0.27 - Math.abs(v) * 0.09, a[2] - 0.04]; b.stav(a, t, 0.0048, 0x9a8145); for (let k = 0; k < 5; k++) for (const d of [-1, 1]) b.lagg(new THREE.SphereGeometry(0.0105, 6, 4), 0xbe9f57, { pos: [t[0] + (k * 0.018) * Math.sin(v) + d * 0.0085, t[1] + k * 0.017, t[2]], skala: [0.75, 1.35, 0.75] }); } // axen
      } });
  },
  // Durga Puja: hantverkarnas lerbild av Durga med tio armar, på lejonet, med treudden mot demonen Mahishasura, under en gemensam båge
  *'durga-clay-image'(fig) {
    const D = [0.02, 0.17, 0], s = 0.62, pt = q => q.map((v, i) => v * s + D[i]), LERA = 0xc2a071, vap = [], arm = [];
    // Tio armar i solfjäder: fem på varje sida. Höger fram håller treudden, de övriga ett vapen var
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { if (d < 0 && i === 4) continue; const v = 1.18 - i * 0.44, a = [d * 0.13, 1.09 - i * 0.022, -0.02 - i * 0.004], b = [a[0] + d * Math.cos(v) * 0.2, a[1] + Math.sin(v) * 0.18 - 0.03, -0.03 + (i > 3 ? 0.05 : 0)], h = [b[0] + d * Math.cos(v + 0.3) * 0.2, b[1] + Math.sin(v + 0.3) * 0.2, 0.03 + (i > 3 ? 0.06 : 0)]; arm.push(lem([a, b, h], 0.031, 'hud', 0.02, 0.012), klot(...h, 0.026, 'hud'), klot(...h.map((q, k) => q + (b[k] - q) * 0.22), 0.026, i % 2 ? 'rott' : 'vitt', 1, 0.002)); vap.push([pt(h), d, i, v]); }
    const treH = [-0.2, 0.98, 0.26], hj = 'guld';
    const gud = [...gestalt({ hoft: [0, 0.77, 0], brost: [0, 1.1, 0], huvud: [0, 1.29, 0.02], byst: 1, har: 'lang', ben: [[[-0.13, 0.52, 0.1], [-0.16, 0.2, 0.05], [-0.18, 0.16, 0.17]], [[0.12, 0.42, 0.08], [0.17, 0.06, 0.09], [0.2, 0.03, 0.2]]], arm: [[[-0.22, 0.94, 0.08], treH], null], delar: { ben: 'sari', bal: 'blus', arm: 'hud', hand: 'hud', fot: 'hud', huvud: 'hud' } }), ...arm,
      ...[-2, -1, 0, 1, 2].map(i => kedja([[i * 0.026, 1.35, 0.03, 0.016], [i * 0.037, 1.415 + (i ? 0 : 0.03) - Math.abs(i) * 0.012, 0.015, 0.007]], { k: 0.008, del: hj })), kedja([[-0.066, 1.345, 0.03, 0.013], [0, 1.352, 0.07, 0.014], [0.066, 1.345, 0.03, 0.013]], { k: 0.006, del: hj }), kedja([[-0.07, 1.14, 0.045, 0.01], [0, 1.08, 0.085, 0.014], [0.07, 1.14, 0.045, 0.01]], { k: 0.004, del: hj }), ...par(d => klot(d * 0.068, 1.262, 0.01, 0.014, hj, 1, 0.004))];
    const kjol = [klad(D, s, [[0.3, 0.2, 0.15, 0.01, 0.05], [0.5, 0.182, 0.14, 0, 0.035], [0.7, 0.132, 0.11, 0, 0.012], [0.84, 0.1, 0.082]], { veck: { n: 12, djup: 0.009 }, del: 'sari' }), klad(D, s, [[0.8, 0.108, 0.09], [0.835, 0.106, 0.088]], { del: hj, k: 0.003 })];
    // Lejonet går åt vänster i bild med huvudet mot betraktaren; demonen har fallit vid gudinnans vänstra fot
    const lejon = [kedja([[0.1, 0.23, -0.02, 0.062], [-0.04, 0.24, -0.01, 0.058], [-0.17, 0.26, 0, 0.068]], { k: 0.03, del: 'lejon' }), kedja([[-0.2, 0.31, 0.02, 0.07], [-0.23, 0.33, 0.04, 0.062]], { k: 0.03, del: 'man' }), kedja([[-0.25, 0.345, 0.085, 0.043], [-0.262, 0.332, 0.118, 0.028, 1.2]], { k: 0.015, del: 'lejon' }), kedja([[-0.262, 0.308, 0.11, 0.015, 1.3], [-0.264, 0.302, 0.118, 0.012, 1.3]], { k: 0.004, del: 'rott' }), ...par(d => klot(-0.248 + d * 0.036, 0.39, 0.06, 0.014, 'man', 1, 0.006)),
      ...[[-0.2, 0.045, 0.05], [-0.15, -0.035, -0.03], [0.09, 0.035, 0.02], [0.13, -0.05, -0.02]].map(([x, z, f]) => kedja([[x, 0.22, z * 0.7, 0.034], [x - 0.01 - f * 0.3, 0.11, z, 0.024], [x - 0.02 - f, 0.03, z, 0.02], [x - 0.05 - f, 0.02, z + 0.004, 0.02]], { k: 0.016, del: 'lejon' })), kedja([[0.15, 0.26, -0.03, 0.014], [0.24, 0.31, -0.07, 0.011], [0.27, 0.4, -0.08, 0.01]], { k: 0.01, del: 'lejon' }), klot(0.27, 0.41, -0.08, 0.019, 'man')];
    const dem = gestalt({ s: 0.5, hoft: [0.235, 0.075, 0.13], brost: [0.12, 0.2, 0.17], huvud: [0.08, 0.285, 0.18], fram: [-0.2, 0.5, 0.85], blick: [-0.2, 0.55, 0.8], har: 'lang', grov: 1.15, ben: [[[0.33, 0.12, 0.24], [0.36, 0.035, 0.32]], [[0.36, 0.09, 0.1], [0.47, 0.04, 0.12]]], arm: [[[0.05, 0.13, 0.25], [0.04, 0.045, 0.31]], [[0.22, 0.24, 0.23], [0.24, 0.33, 0.27]]], delar: { bal: 'demon', arm: 'demon', hand: 'demon', ben: 'rott', fot: 'demon', huvud: 'demon' } });
    const T = pt(treH), mal = [0.13, 0.205, 0.215], dr = mal.map((v, i) => v - T[i]), dl = Math.hypot(...dr), e = dr.map(v => v / dl);
    yield* skulpt(fig, { steg: 0.0086, former: [...flytta(gud, D, s), ...kjol, ...lejon, ...dem], farger: { hud: LERA, sari: q => (Math.sin(q.y * 190) > 0.86 ? hex(0xb7944a) : hex(0x92392f)), blus: 0x92392f, rott: 0x8a3a30, vitt: 0xd8cdb0, guld: 0xb7944a, har: 0x2b2723, lejon: 0xc4a468, man: 0x86592f, demon: 0xb08f64 },
      foremal(b) {
        const G = 0xa98a4c, bak = T.map((v, i) => v - e[i] * 0.36), sp = mal.map((v, i) => v - e[i] * 0.05); b.stav(bak, sp, 0.0055, G); const sid = [e[1], -e[0], 0], q = (a, c) => sp.map((v, i) => v + e[i] * a + sid[i] * c); b.stav(q(0, 0), q(0.055, 0), 0.0055, JARN, 0.002); for (const d of [-1, 1]) b.stav(q(0, 0), q(0.006, d * 0.027), 0.0045, JARN).stav(q(0.006, d * 0.027), q(0.055, d * 0.021), 0.0045, JARN, 0.0015); // treudden
        for (const [[x, y, z], d, i, v] of vap) { const r = (l, o = 0) => [x + d * Math.cos(v + o) * l, y + Math.sin(v + o) * l, z]; // ett vapen i varje hand
          if (i === 0) b.lagg(new THREE.TorusGeometry(0.03, 0.005, 6, 22), G, { pos: r(0.045) });
          else if (i === 1) b.stav(r(-0.035), r(0.025), 0.0055, G).blad([[-0.007, 0], [0.007, 0], [0.012, 0.09], [0, 0.125], [-0.009, 0.09]], 0.005, 0xaeb1af, { pos: r(0.025), rot: [0, 0, d * (v - PI / 2)] }, 0.002);
          else if (i === 2 && d > 0) { let f = null; for (let k = 0; k <= 10; k++) { const t = k / 5 - 1, p = [x + 0.03 - 0.045 * t * t, y + t * 0.1, z]; if (f) b.stav(f, p, 0.005, G); f = p; } b.stav([x - 0.015, y - 0.1, z], [x - 0.015, y + 0.1, z], 0.0015, 0xd8cdb0); }
          else if (i === 2) b.stav(r(-0.06), r(0.1), 0.004, 0x8a6b45).lagg(new THREE.ConeGeometry(0.009, 0.03, 6), JARN, { pos: r(0.112), rot: [0, 0, d * (v - PI / 2)] });
          else if (i === 3) b.stav([x, y - 0.045, z], [x, y + 0.06, z], 0.0055, 0x8a6b45).blad([[0, 0.012], [0.036, 0.028], [0.04, -0.028], [0, -0.012]], 0.007, 0xaeb1af, { pos: [x, y + 0.045, z], rot: [0, d > 0 ? 0 : PI, 0] }, 0.002);
          else b.stav([x, y - 0.03, z], [x, y + 0.045, z], 0.006, G).lagg(new THREE.SphereGeometry(0.021, 12, 8), G, { pos: [x, y + 0.062, z] }); }
        const prick = (p, r, f, sk = [1, 1, 1]) => b.lagg(new THREE.SphereGeometry(r, 10, 7), f, { pos: p, skala: sk }), an = (x, y, z) => pt([x, y, z]); // ansiktet: hantverkarna målar ögonen
        for (const d of [-1, 1]) { prick(an(d * 0.03, 1.296, 0.088), 0.0088, 0xd8cdb0, [1.5, 0.75, 0.5]); prick(an(d * 0.029, 1.296, 0.094), 0.0046, 0x2b2723); b.stav(an(d * 0.012, 1.316, 0.093), an(d * 0.05, 1.32, 0.08), 0.0017, 0x2b2723); prick([-0.25 + d * 0.021, 0.362, 0.126], 0.0062, 0x2b2723); }
        prick(an(0, 1.252, 0.1), 0.0066, 0x92392f, [1.7, 0.6, 0.6]); prick(an(0, 1.328, 0.092), 0.0044, 0x92392f, [0.7, 1.5, 0.6]); prick([-0.263, 0.342, 0.148], 0.0085, 0x2b2723, [1.4, 0.8, 0.7]);
        const sv = [0.24, 0.335, 0.275]; b.blad([[-0.006, 0], [0.006, 0], [0.012, 0.08], [0, 0.11], [-0.008, 0.08]], 0.005, 0xaeb1af, { pos: sv, rot: [0, 0, -0.6] }, 0.002);
        // Bakstycket: en gemensam båge med kant och rosetter (ek-chala)
        const kant = Array.from({ length: 41 }, (_, k) => { const t = k / 40 * PI; return [Math.cos(t) * 0.56, 0.52 + Math.sin(t) * 0.68]; }), inre = kant.map(([x, y]) => [x * 0.87, 0.52 + (y - 0.52) * 0.88]);
        b.blad([[-0.56, 0], ...kant.slice().reverse(), [0.56, 0]], 0.014, 0x8a3a30, { pos: [0, 0, -0.17] });
        b.blad([[-0.487, 0], ...inre.slice().reverse(), [0.487, 0]], 0.012, 0xb9a47c, { pos: [0, 0, -0.164] });
        for (const l of [kant, inre]) { const L = [[l[0][0], 0], ...l, [l.at(-1)[0], 0]]; for (let k = 0; k < L.length - 1; k++) b.stav([...L[k], -0.16], [...L[k + 1], -0.16], 0.0075, G); }
        for (let k = 1; k < 20; k++) { const t = k / 20 * PI; b.lagg(new THREE.SphereGeometry(0.014, 8, 5), k % 2 ? 0xd8cdb0 : G, { pos: [Math.cos(t) * 0.525, 0.52 + Math.sin(t) * 0.64, -0.16], skala: [1, 1, 0.5] }); }
      } });
  },
};

/** Nya krigartyper: de får samma märkning som de andra krigarna, "Krigartyper, inte verkliga personer". */
export const krigare2 = {
  // Guldsporreslaget: flamländsk milisman till fots med goedendag, ringbrynja, stålhjälm och järnhandskar, i skråets färg
  'flemish-militiaman'(fig) {
    const h = hallning({ kna: [[-0.1, 0.41, 0.03], [0.12, 0.42, 0.06]], vrist: [[-0.115, 0.065, -0.01], [0.15, 0.065, 0.01]], ta: [[-0.15, 0.024, 0.125], [0.21, 0.024, 0.13]], bage: [[-0.23, 0.93, 0.03], [0.225, 0.91, 0.04]], hand: [[-0.2, 0.93, 0.23], [0.265, 0.78, 0.17]] });
    const brynja = q => ton(0x777c7e, 0.86 + 0.16 * Math.sin(q.y * 230) * Math.sin((q.x + q.z) * 230)), ROCK = 0x8a4a3c;
    return skulpt(fig, { former: [
      ...manniska(h, { delar: { bal: 'brynja', overarm: 'brynja', underarm: 'brynja', hand: 'handske', lar: 'byxa', vad: 'byxa', fot: 'sko', huvud: 'kropp' }, tjock: { overarm: 0.016, underarm: 0.013, lar: 0.012, vad: 0.006, fot: 0.005 } }), ...[0, 1].map(i => klot(h.hand[i][0], h.hand[i][1], h.hand[i][2], 0.035, 'handske')),
      plagg([[0.47, 0.182, 0.148, 0.01, 0.018], [0.66, 0.145, 0.118, 0.004, 0.01], [0.85, 0.115, 0.09]], { veck: { n: 8, djup: 0.004 }, del: 'brynja' }), plagg([[0.54, 0.205, 0.17, 0.008, 0.016], [0.7, 0.168, 0.139, 0.004, 0.009], [0.85, 0.129, 0.103]], { veck: { n: 9, djup: 0.013, fas: 1 }, del: 'rock' }), plagg([[0.84, 0.129, 0.103], [0.98, 0.148, 0.111, 0, 0.004], [1.09, 0.142, 0.096], [1.15, 0.088, 0.07]], { veck: { n: 7, djup: 0.005 }, k: 0.014, del: 'rock' }), plagg([[0.825, 0.135, 0.109], [0.862, 0.135, 0.109]], { del: 'lader' }),
      plagg([[1.12, 0.115, 0.09, 0, -0.004], [1.19, 0.07, 0.062], [1.25, 0.069, 0.075, 0, -0.018], [1.34, 0.074, 0.082, 0, -0.012]], { k: 0.012, del: 'brynja' }), // brynjans huva runt halsen
      plagg([[1.318, 0.128, 0.138, 0, 0.004], [1.33, 0.12, 0.13, 0, 0.003], [1.345, 0.085, 0.094, 0, -0.002]], { del: 'hjalm' }), plagg([[1.34, 0.083, 0.092, 0, -0.002], [1.385, 0.077, 0.085, 0, -0.002], [1.425, 0.05, 0.056, 0, -0.002], [1.442, 0.016, 0.018, 0, -0.002]], { del: 'hjalm' }),
      kedja([[0, 1.245, 0.052, 0.034, 1.1], [0, 1.305, 0.052, 0.036, 1.15]], { k: 0.008, del: 'kropp' }), kedja([[0.15, 0.83, 0.03, 0.013], [0.17, 0.6, 0.0, 0.012]], { k: 0.004, del: 'lader' }), kedja([[0.146, 0.9, 0.035, 0.011], [0.149, 0.845, 0.032, 0.011]], { k: 0.004, del: 'skaft' }),
    ], farger: { brynja, rock: ROCK, byxa: 0x574a3d, sko: LADER, lader: LADER, handske: JARN, hjalm: JARN, skaft: 0x6a4d31 },
      foremal(b) {
        const a = [-0.232, 0.005, 0.27], c = [-0.19, 1.06, 0.225]; b.stav(a, c, 0.0165, 0x6a4d31, 0.029); // goedendag: tung stav, tjockare upptill, med järnpigg
        const v = c.map((q, i) => q - a[i]), l = Math.hypot(...v), p = t => c.map((q, i) => q + v[i] / l * t); b.stav(p(-0.05), p(0.006), 0.0315, JARN_MORK, 0.0315).stav(p(0.006), p(0.05), 0.02, JARN, 0.014).stav(p(0.05), p(0.2), 0.013, JARN, 0.0015);
        const s = { pos: [0.315, 0.74, 0.21], rot: [-0.08, 0.35, 0] }, k = [[-0.15, 0.2], [0, 0.215], [0.15, 0.2], [0.15, 0.03], [0.11, -0.12], [0, -0.25], [-0.11, -0.12], [-0.15, 0.03]]; b.blad(k, 0.018, 0x9a7d58, s).blad(k.map(([x, y]) => [x * 0.9, y * 0.92]), 0.026, ROCK, s); // skölden
      } });
  },
};
