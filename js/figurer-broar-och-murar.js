// Broar, akvedukter och murar i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellen i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Långa byggen är avkortade, så att bågar och stenar syns på ett litet märke.
import { Bygge, PUTS, KVADER, TEGEL, PLAT, TRA, BERG, GLAS } from './figurer-murverk.js';
import { sten, valvbage } from './figurer-byggdelar.js';
import { blanda, brus3, mark, mjuk } from './figurer-terrang.js';

const PI = Math.PI, GRAS = 0x767b54, TORR = 0x928765;
/** Flod under en bro: en vattenyta som tonar ut i kartan. */
const flod = (fig, farg = 0x5a7a80, r = 0.665) => mark(fig, { r, rader: 36, varv: 110, kant: 0.7, hojd: (x, z) => 0.004 + 0.003 * brus3(x * 30, z * 12, 1), ton: (c, x, z) => { blanda(c, farg, [0x86a0a0, 0.6 * mjuk(0.5, 0.72, brus3(x * 22, z * 9, 4))], [0x54706f, 0.4 * mjuk(0.55, 0.7, brus3(x * 7 + 4, z * 7, 9))]); return 0.92; } })();
/** Punkterna i ett valv från höger till vänster: rund (h = w) eller spetsig båge med halva bredden w, anfang i y och höjden h. */
const valv = (x, w, y, h, spets = false, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n * 2 - 1; return [x - t * w, y + h * (spets ? (1 - Math.abs(t) ** 1.75) : Math.sqrt(1 - t * t))]; });

/** En mur längs vägen [x, z]... som följer marken. topp(k) ger höjden över marken; krenel ger tinnar på båda sidor. */
function murband(b, vag, markh, w, h, farg, { yta = KVADER, krenel = 0, kr = farg, bas = 0.12 } = {}) {
  const n = vag.length, sida = vag.map((p, k) => { const [a, c] = [vag[Math.max(0, k - 1)], vag[Math.min(n - 1, k + 1)]], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; });
  const P = (k, s, y, v = w) => { const [x, z] = vag[k]; return [x + sida[k][0] * s * v / 2, y, z + sida[k][1] * s * v / 2]; }, Y = vag.map(([x, z]) => markh(x, z));
  for (let k = 0; k < n - 1; k++) {
    const [y0, y1] = [Y[k], Y[k + 1]], ner = s => [P(k, s, Math.max(0, y0 - bas), w * 1.1), P(k + 1, s, Math.max(0, y1 - bas), w * 1.1)], upp = s => [P(k, s, y0 + h), P(k + 1, s, y1 + h)];
    const [a, c] = ner(1), [d, e] = upp(1), [f, g] = ner(-1), [i, j] = upp(-1); b.fyr(a, c, e, d, farg, yta); b.fyr(g, f, i, j, farg, yta); b.fyr(d, e, j, i, kr, PUTS);
    if (krenel) for (const s of [-1, 1]) { const v = Math.atan2(-(vag[k + 1][1] - vag[k][1]), vag[k + 1][0] - vag[k][0]), m = P(k, s, y0 + h, w * 0.9), q = P(k + 1, s, y1 + h, w * 0.9), l = Math.hypot(q[0] - m[0], q[2] - m[2]), lut = Math.atan2(y1 - y0, l); b.i((m[0] + q[0]) / 2, (y0 + y1) / 2 + h, (m[2] + q[2]) / 2, v, () => b.i(0, 0, 0, [0, 0, lut], () => { b.lada(l * 1.06, krenel * 0.5, w * 0.12, 0, -0.002, 0, kr, KVADER, 0.001); b.lada(l * 0.58, krenel * 0.55, w * 0.12, 0, krenel * 0.46, 0, kr, PUTS, 0.001); })); }
  }
  for (const [k, r] of [[0, 1], [n - 1, -1]]) { const p = [P(k, r, Math.max(0, Y[k] - bas)), P(k, -r, Math.max(0, Y[k] - bas)), P(k, -r, Y[k] + h), P(k, r, Y[k] + h)]; b.fyr(p[1], p[0], p[3], p[2], farg, yta); }
}
/** Jämnt fördelade punkter på en kurva f(t) → [x, z]. */
const kurva = (f, n) => Array.from({ length: n + 1 }, (_, k) => f(k / n));

export const broarOchMurar = {
  // Akvedukten från Zaghouan: bågar upp till 20 m höga över slätten, av sandsten, och överst en täckt kanal som är 90 cm bred och 130 cm hög
  'arched-aqueduct'(fig) {
    const b = new Bygge(), G = 0xb59664, LJ = 0xc4a673, MO = 0x9f8257, n = 5, bay = 0.205, w = 0.067, L = n * bay + 0.09, D = 0.12, ya = 0.24, H = 0.36;
    const xs = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * bay), p = [[-L / 2, 0]]; for (const x of xs) p.push([x - w, 0], ...valv(x, w, ya, w).reverse(), [x + w, 0]); p.push([L / 2, 0], [L / 2, H], [-L / 2, H]); b.skiva(p, D, -D / 2, G, KVADER);
    for (const x of xs) valvbage(b, x, ya, w - 0.0005, w + 0.024, 0, D + 0.007, 15, k => (k % 2 ? LJ : G)); for (let k = 0; k <= n; k++) { const x = (k - n / 2) * bay, d = k % n ? bay - 2 * w : bay / 2 - w + 0.045, xm = k % n ? x : x + (k ? -1 : 1) * ((bay / 2 - w - 0.045) / 2); b.lada(d + 0.014, 0.05, D + 0.022, xm, 0, 0, MO, KVADER, 0.003); b.lada(d + 0.01, 0.014, D + 0.014, xm, ya - 0.012, 0, LJ, PUTS, 0.003); }
    b.lada(L + 0.008, 0.015, D + 0.02, 0, H - 0.002, 0, LJ, PUTS, 0.004); // listen under kanalen
    const k = [[-0.048, 0], [0.048, 0], [0.048, 0.072], ...valv(0, 0.048, 0.072, 0.024), [-0.048, 0.072]], hal = [[-0.017, 0.012], [-0.017, 0.05], ...valv(0, 0.017, 0.05, 0.014, false, 8).reverse(), [0.017, 0.05], [0.017, 0.012]].reverse();
    b.i(0, H + 0.013, 0, PI / 2, () => { b.skiva(k, L - 0.03, -(L - 0.03) / 2, MO, KVADER, [hal]); b.lada(0.034, 0.06, 0.004, 0, 0.012, -0.2, 0x3a3028, PUTS, 0); });
    for (let q = 0; q < 4; q++) b.lada(0.026, 0.006, 0.026, (q - 1.5) * 0.26, H + 0.107, 0, LJ, PUTS, 0.002); // luckorna för luft
    for (let q = 0; q < 24; q++) sten(b, 0.03, 0.016, 0.026, (brus3(q * 3.1, 2) - 0.5) * 1.9, 0, (q % 2 ? 1 : -1) * (0.09 + 0.05 * brus3(q * 1.9, 7)), q % 3 ? MO : G, { fro: q, vrid: q, nu: 8, nv: 4 });
    b.klar(fig);
  },

  // Si-o-se-pol i Isfahan: 297,8 m lång och 14,75 m bred med två rader om 33 bågar. Elva av dem visas, över Zayanderud
  'many-arch-bridge'(fig) {
    flod(fig); const b = new Bygge(), T = 0xb08c66, LJ = 0xc2a17a, GR = 0x9b8d7a, n = 11, bay = 0.112, L = n * bay + 0.05, D = 0.184, w = 0.037, h1 = 0.1, xs = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * bay);
    const p = [[-L / 2, 0]]; for (const x of xs) p.push([x - w, 0], ...valv(x, w, 0.038, 0.045, true).reverse(), [x + w, 0]); p.push([L / 2, 0], [L / 2, h1], [-L / 2, h1]); b.skiva(p, D, -D / 2, T, TEGEL);
    for (let k = 0; k <= n; k++) { const x = (k - n / 2) * bay; b.par(s => { b.svarv([[0.019, 0], [0.019, 0.034], [0.012, 0.046], [0, 0.05]], x, 0, s * D / 2, GR, KVADER, { n: 12, plan: false }); }); b.lada(0.045, 0.022, D + 0.012, x, 0, 0, GR, KVADER, 0.003); }
    b.lada(L, 0.007, D + 0.008, 0, h1 - 0.003, 0, LJ, PUTS, 0.002); const h2 = 0.088, w2 = 0.034;
    b.par(s => b.i(0, h1, s * (D / 2 - 0.018), 0, () => { const hal = xs.map(x => [[x - w2, 0.003], [x + w2, 0.003], ...valv(x, w2, 0.036, 0.034, true)]); b.skiva([[-L / 2, 0], [L / 2, 0], [L / 2, h2], [-L / 2, h2]], 0.034, -0.017, T, TEGEL, hal); b.lada(L + 0.006, 0.007, 0.042, 0, h2 - 0.001, 0, LJ, PUTS, 0.002); for (let k = 0; k <= n; k++) b.lada(0.012, h2, 0.04, (k - n / 2) * bay, 0, 0, LJ, PUTS, 0.002); }));
    b.par(s => b.par(q => { b.svarv([[0.027, 0], [0.026, 0.205], [0.029, 0.208], [0.029, 0.214], [0, 0.216]], s * (L / 2 + 0.004), 0, q * (D / 2 - 0.012), T, TEGEL, { n: 16, plan: false }); }));
    b.klar(fig, 0.35);
  },

  // Trajanus bro över Donau: 1 135 m lång, 15 m bred och 19 m hög, valv av trä med 38 m spännvidd på tjugo murade pelare. Tre valv visas
  'timber-arch-bridge'(fig) {
    flod(fig, 0x5f7876); const b = new Bygge(), S = 0.0078, T = 0x7d6143, LJ = 0x8f7150, TE = 0xa57e62, ST = 0xaea18b, sp = 38 * S, pw = 0.095, bay = sp + pw, D = 15 * S, H = 19 * S * 1.25, n = 3;
    for (let k = 0; k <= n; k++) { const x = (k - n / 2) * bay; b.i(x, 0, 0, 0, () => { b.prisma([[-pw / 2, D * 0.62], [0, D * 1.05], [pw / 2, D * 0.62], [pw / 2, -D * 0.62], [0, -D * 1.05], [-pw / 2, -D * 0.62]], 0.07, 0, ST, KVADER); b.lada(pw * 0.9, H - 0.085, D * 1.12, 0, 0.068, 0, TE, TEGEL, 0.003); b.lada(pw * 0.98, 0.012, D * 1.2, 0, H - 0.024, 0, ST, PUTS, 0.003); for (const y of [0.09, 0.115]) b.lada(pw * 0.915, 0.005, D * 1.13, 0, y, 0, ST, PUTS, 0.001); }); }
    const f = H - 0.072, bag = (x, t, u) => [x + t * (sp / 2 + 0.004), 0.05 + u + f * 0.93 * (1 - t * t)];
    for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * bay; for (const z of [-0.42, 0, 0.42]) { for (const u of [0, 0.016]) for (let q = 0; q < 12; q++) { const [a, c] = [bag(x, q / 6 - 1, u), bag(x, (q + 1) / 6 - 1, u)]; b.stang([a[0], a[1], z * D], [c[0], c[1], z * D], 0.0048, u ? LJ : T, TRA, 5); } for (let q = 1; q < 12; q++) { const a = bag(x, q / 6 - 1, 0); b.stang([a[0], a[1] - 0.003, z * D], [a[0], H - 0.012, z * D], 0.0034, T, TRA, 4); } } for (let q = 2; q < 11; q += 2) { const a = bag(x, q / 6 - 1, 0.008); b.stang([a[0], a[1], -D * 0.45], [a[0], a[1], D * 0.45], 0.0035, T, TRA, 4); } }
    const L = n * bay + pw; b.lada(L, 0.012, D * 1.06, 0, H - 0.012, 0, LJ, TRA, 0.001); for (let k = 0; k < 58; k++) b.lada(0.019, 0.003, D * 1.08, (k + 0.5) / 58 * L - L / 2, H, 0, k % 3 ? LJ : T, TRA, 0.0005);
    b.par(s => { b.stang([-L / 2, H + 0.03, s * D * 0.51], [L / 2, H + 0.03, s * D * 0.51], 0.0032, T, TRA, 5); b.stang([-L / 2, H + 0.015, s * D * 0.51], [L / 2, H + 0.015, s * D * 0.51], 0.0022, T, TRA, 4); for (let k = 0; k <= 26; k++) b.stang([(k / 26 - 0.5) * L * 0.995, H, s * D * 0.51], [(k / 26 - 0.5) * L * 0.995, H + 0.033, s * D * 0.51], 0.0028, T, TRA, 4); });
    b.klar(fig, 0.35);
  },

  // Anjibron: 64 m lång, 9 m bred, ett flackt segmentvalv med 37,37 m spännvidd och 27,27 m radie, och två mindre öppna valv på varje sida
  'segmental-arch-bridge'(fig) {
    flod(fig, 0x647d70); const b = new Bygge(), S = 0.0198, G = 0xa49d8e, LJ = 0xb7b0a0, MO = 0x8d8678, R = 27.27 * S, D = 9 * S, hs = 37.37 * S / 2, cy = -(Math.sqrt(R * R - hs * hs)) + 0.02, tj = 0.03, L = 64 * S, a0 = Math.asin(hs / R);
    const dack = x => 0.205 - 0.115 * Math.abs(x / (L / 2)) ** 1.7, bag = (r, t) => [Math.sin(t) * r, cy + Math.cos(t) * r], p = [[-L / 2, 0], [-hs, 0]]; for (let k = 0; k <= 30; k++) p.push(bag(R, -a0 + 2 * a0 * k / 30)); p.push([hs, 0], [L / 2, 0]); for (let k = 0; k <= 30; k++) { const x = L / 2 - L * k / 30; p.push([x, dack(x)]); }
    const extrados = x => cy + Math.sqrt((R + tj) ** 2 - x * x), hal = []; for (const s of [-1, 1]) for (const [x, w] of [[0.335, 0.04], [0.243, 0.028]]) { const nere = q => Math.max(0.02, extrados(q)) + 0.002, y = Math.min(dack(x) - w - 0.018, nere(x - w) + 0.012), q = []; for (let k = 0; k <= 6; k++) { const v = x - w + 2 * w * k / 6; q.push([v, Math.min(nere(v), y)]); } q.push(...valv(x, w, y, w, false, 10)); hal.push(s > 0 ? q : q.map(([u, v]) => [-u, v]).reverse()); }
    b.skiva(p, D, -D / 2, G, KVADER, hal);
    b.par(s => { for (let k = 0; k < 28; k++) { const t0 = -a0 + 2 * a0 * k / 28, t1 = -a0 + 2 * a0 * (k + 0.94) / 28, z = s * (D / 2 + 0.003), q = [bag(R, t0), bag(R, t1), bag(R + tj, t1), bag(R + tj, t0)].map(([x, y]) => [x, y, z]); if (s > 0) b.fyr(q[0], q[1], q[2], q[3], k % 2 ? LJ : G, PUTS); else b.fyr(q[1], q[0], q[3], q[2], k % 2 ? LJ : G, PUTS); }
      for (let k = 0; k < 20; k++) { const x = (k - 9.5) / 20 * L, l = L / 20, v = Math.atan((dack(x + 0.01) - dack(x - 0.01)) / 0.02); b.i(x, dack(x), s * (D / 2 - 0.006), [0, 0, v], () => { b.lada(l * 1.02, 0.009, 0.018, 0, -0.004, 0.002 * s, LJ, PUTS, 0.002); b.lada(l * 0.82, 0.03, 0.006, 0, 0.004, 0, G, PUTS, 0.001); b.lada(l * 0.6, 0.016, 0.009, 0, 0.01, 0, LJ, PUTS, 0.002); }); } // räckets skivor
      for (let k = 0; k <= 20; k++) { const x = (k / 20 - 0.5) * L * 0.994; b.lada(0.0095, 0.042, 0.0105, x, dack(x), s * (D / 2 - 0.006), MO, PUTS, 0.002); b.svarv([[0.003, 0], [0.0065, 0.004], [0.0065, 0.008], [0, 0.013]], x, dack(x) + 0.041, s * (D / 2 - 0.006), LJ, PUTS, { n: 8, plan: false }); } });
    b.klar(fig, 0.35);
  },

  // Hadrianus mur: en stenmur över kullarna, minst 3,7 m hög och 2,3–2,9 m bred, med ett torn var tredjedels romersk mil. Krönet är inte känt och visas slätt
  'long-wall'(fig) {
    const h = (x, z) => { const as = -0.02 + 0.09 * Math.sin(x * 4.2 + 0.6), d = z - as; return Math.max(0, 0.15 + 0.055 * Math.sin(x * 5.3 + 2) + 0.04 * Math.sin(x * 2.1)) * (d < 0 ? mjuk(-0.42, -0.02, d) ** 1.8 : mjuk(0.62, 0, d)) * mjuk(0.68, 0.45, Math.hypot(x, z)) + 0.02 * brus3(x * 7, z * 7, 3); };
    mark(fig, { r: 0.66, rader: 60, varv: 140, kant: 0.76, hojd: h, ton: (c, x, z, y) => { const l = Math.hypot(h(x + 0.012, z) - y, h(x, z + 0.012) - y) / 0.012; blanda(c, GRAS, [TORR, 0.8 * mjuk(0.45, 0.68, brus3(x * 9, z * 9, 3))], [0x7a7467, mjuk(0.55, 0.9, l + 0.5 * (brus3(x * 20, y * 20, z * 20) - 0.5))]); } })();
    const b = new Bygge(), G = 0x9a9281, LJ = 0xaaa28f, vag = kurva(t => { const x = -0.57 + t * 1.14; return [x, -0.02 + 0.09 * Math.sin(x * 4.2 + 0.6)]; }, 44); murband(b, vag, h, 0.05, 0.075, G, { kr: LJ });
    for (let k = 1; k < 44; k++) for (const s of [-1, 1]) { const [x, z] = vag[k]; sten(b, 0.028, 0.014, 0.012, x, h(x, z) + 0.066 + 0.002 * s, z + s * 0.021, k % 2 ? LJ : G, { fro: k + s, kant: 0.35, nu: 8, nv: 4 }); }
    const [tx, tz] = vag[27], ty = h(tx, tz); b.i(tx, ty - 0.03, tz + 0.02, -0.25, () => { b.lada(0.13, 0.2, 0.13, 0, 0, 0, G, KVADER, 0.002); b.lada(0.14, 0.01, 0.14, 0, 0.196, 0, LJ, PUTS, 0.003); b.lada(0.13, 0.014, 0.13, 0, 0.205, 0, G, KVADER, 0.002); b.runt(4, k => b.i(0, 0.138, 0.0655, 0, () => b.rad(2, 0.055, x => b.fonster(x, 0, 0.018, 0.034, { farg: LJ, karm: 0.004 })))); b.i(0, 0.032, 0.0655, 0, () => b.fonster(0, 0, 0.028, 0.055, { form: 'rak', farg: LJ, karm: 0.005 })); });
    b.klar(fig, 0.2);
  },

  // Kinesiska muren vid Peking, som under Mingdynastin: 5–8 m hög, 6 m bred vid foten och 5 m upptill, tegel på sten, tinnar och fyrkantiga vakttorn på en brant ås.
  // Den mur som bands ihop på 200-talet f.Kr. var av stampad jord och är inte bevarad i den här formen
  'great-wall-towers'(fig) {
    const az = x => 0.1 * Math.sin(x * 5 + 0.4) + 0.03 * Math.sin(x * 11), kron = x => 0.2 + 0.1 * Math.sin(x * 4.6 - 0.9) + 0.05 * Math.sin(x * 9.5 + 1) - 0.1 * mjuk(0.35, 0.66, Math.abs(x)), h = (x, z) => { const d = Math.abs(z - az(x)); return kron(x) * Math.max(0, 1 - d / 0.5) ** 1.35 * mjuk(0.68, 0.42, Math.hypot(x, z)) * (1 - 0.35 * mjuk(0.03, 0.15, d) * Math.abs(2 * brus3(x * 8, z * 8, 5) - 1)) + 0.02 * brus3(x * 9, z * 9, 2); };
    mark(fig, { r: 0.66, rader: 66, varv: 150, kant: 0.76, hojd: h, ton: (c, x, z, y) => { const l = Math.hypot(h(x + 0.012, z) - y, h(x, z + 0.012) - y) / 0.012, br = brus3(x * 16, y * 16, z * 16); blanda(c, 0x676c4a, [0x586043, mjuk(0.45, 0.6, brus3(x * 26, z * 26, 3))], [0x837a64, 0.85 * mjuk(0.75, 1.15, l + br - 0.5)]); } })();
    const b = new Bygge(), T = 0x9d9280, LJ = 0xb0a591, vag = kurva(t => { const x = -0.56 + t * 1.12; return [x, az(x)]; }, 46); murband(b, vag, h, 0.062, 0.062, T, { kr: LJ, krenel: 0.026, yta: TEGEL });
    for (const [k, s] of [[8, 1], [26, 1.12], [41, 0.92]]) { const [x, z] = vag[k], [x1, z1] = vag[k + 1]; b.i(x, h(x, z) - 0.05, z, Math.atan2(-(z1 - z), x1 - x), () => { const w = 0.118 * s, H = 0.205 * s; b.lada(w * 1.05, H * 0.45, w * 1.05, 0, 0, 0, 0xa79f8f, KVADER, 0.002); b.lada(w, H, w, 0, 0, 0, T, TEGEL, 0.002); b.lada(w * 1.08, 0.008, w * 1.08, 0, H - 0.004, 0, LJ, PUTS, 0.002); b.runt(4, () => { b.i(0, H * 0.63, w / 2 + 0.0008, 0, () => b.rad(3, w * 0.6, q => b.fonster(q, 0, w * 0.15, H * 0.19, { farg: LJ, karm: 0.003, ut: 0.003 }))); b.rad(5, w * 0.92, q => b.lada(w * 0.12, 0.026, w * 0.09, q, H + 0.003, w * 0.47, LJ, PUTS, 0.001)); b.lada(w, 0.012, w * 0.07, 0, H + 0.003, w * 0.475, LJ, PUTS, 0.001); }); }); }
    b.klar(fig, 0.2);
  },

  // Berlinmuren, den fjärde generationen från omkring 1975: betongelement 3,6 m höga och 1,2 m breda med ett rör överst, krattad sand bakom och ett 12 m högt vakttorn.
  // År 1961 var muren först taggtråd och murade block
  'wall-watchtower'(fig) {
    mark(fig, { r: 0.665, rader: 40, varv: 130, kant: 0.74, hojd: (x, z) => 0.003 + (z < 0.16 && z > -0.36 ? 0.002 * Math.sin(z * 260) : 0.002 * brus3(x * 20, z * 20, 1)), ton: (c, x, z) => { const s = mjuk(0.2, 0.17, z) * mjuk(-0.42, -0.36, z); blanda(c, 0x7c7a62, [0x8b8870, 0.8 * mjuk(0.45, 0.65, brus3(x * 12, z * 12, 2))], [0xb9a884, s], [0x9d9078, s * 0.55 * mjuk(0.2, 0.9, Math.sin(z * 260))], [0x8f8b82, mjuk(-0.045, -0.035, z) * mjuk(0.055, 0.045, z)]); } })();
    const b = new Bygge(), S = 0.077, B = 0xb2afa6, LJ = 0xc0bdb3, MO = 0x98958c, w = 1.2 * S, h = 3.6 * S, n = 13, zm = 0.27;
    for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * w, f = [B, LJ, 0xaaa79d][k * 5 % 3]; b.i(x, 0, zm, 0, () => { b.i(0, 0, 0, -PI / 2, () => b.skiva([[-0.07, 0], [0.012, 0], [0.012, 0.012], [0.0075, h], [-0.0075, h], [-0.012, 0.03], [-0.07, 0.012]].map(([a, c]) => [-a, c]).reverse(), w - 0.0028, -(w - 0.0028) / 2, f, PUTS)); }); }
    b.i(0, h, zm, [0, 0, PI / 2], () => { for (let k = 0; k < 4; k++) b.svarv([[0.0165, -0.146], [0.0165, 0.146]], 0, (k - 1.5) * n * w / 4, 0, k % 2 ? LJ : B, PUTS, { n: 14, plan: false }); });
    const tx = 0.14, tz = -0.17, W = 0.2, H = 12 * S * 0.93; b.i(tx, 0, tz, 0, () => { // vakttornet
      b.lada(W, H * 0.74, W, 0, 0, 0, B, PUTS, 0.004); for (const y of [0.2, 0.42]) b.lada(W + 0.002, 0.004, W + 0.002, 0, H * y, 0, MO, PUTS, 0); b.lada(W * 1.14, H * 0.055, W * 1.14, 0, H * 0.72, 0, LJ, PUTS, 0.004); b.lada(W * 1.04, H * 0.17, W * 1.04, 0, H * 0.77, 0, 0x3c4244, GLAS, 0.002); b.runt(4, () => { b.par(s => b.lada(0.014, H * 0.17, 0.014, s * W * 0.515, H * 0.77, W * 0.515, B, PUTS, 0.002)); b.rad(3, W * 0.52, x => b.lada(0.007, H * 0.17, 0.006, x, H * 0.77, W * 0.52, B, PUTS, 0.001)); }); b.lada(W * 1.18, H * 0.045, W * 1.18, 0, H * 0.935, 0, LJ, PUTS, 0.004);
      b.runt(4, k => { b.i(0, H * 0.5, W / 2 + 0.0006, 0, () => b.lada(0.05, 0.022, 0.003, 0, 0, 0, 0x3c4244, GLAS, 0.001)); if (k === 1) b.i(0, 0, W / 2 + 0.0006, 0, () => b.fonster(0, 0, 0.065, 0.15, { form: 'rak', farg: MO, karm: 0.006, ruta: 0x6b6d69 })); }); b.fritt(() => { b.runt(4, () => { b.stang([-W * 0.56, H + 0.022, W * 0.56], [W * 0.56, H + 0.022, W * 0.56], 0.0022, MO, PLAT, 4); b.stang([W * 0.56, H * 0.97, W * 0.56], [W * 0.56, H + 0.022, W * 0.56], 0.0026, MO, PLAT, 4); }); b.stang([0, H * 0.97, 0], [0, H + 0.03, 0], 0.005, MO, PLAT, 6); b.i(0, H + 0.03, 0.01, 0, () => b.svarv([[0, 0], [0.014, 0.003], [0.014, 0.025], [0, 0.03]], 0, 0, 0, 0x55595a, PLAT, { n: 12, plan: false })); }); }); // strålkastaren på taket
    b.fritt(() => { for (let k = 0; k <= 9; k++) { const x = (k / 9 - 0.5) * 0.86; b.stang([x, 0, -0.37], [x, 0.17, -0.37], 0.0036, MO, PLAT, 5); } for (let k = 0; k < 9; k++) b.stang([-0.43, 0.018 + k * 0.018, -0.37], [0.43, 0.018 + k * 0.018, -0.37], 0.0012, 0x7f7d76, PLAT, 3); }); // signalstängslet
    b.klar(fig, 0.5);
  },
};
