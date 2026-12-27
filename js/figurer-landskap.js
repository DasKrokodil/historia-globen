// Landskap, berg, vägar och tunnlar i provläget 3D-figurer (#4906). Marken är en yta som tonar ut i kartan (js/figurer-terrang.js), och murar, vägar och
// broar är byggda med js/figurer-murverk.js. Källor och val per figur: docs/beslut/2026-12-25-figurer-byggnader-4906.md. Förenklade och inte skalenliga.
import { THREE } from './globe.js';
import { Bygge, oppning, PUTS, KVADER, PLAT, TRA, GLAS, BERG } from './figurer-murverk.js';
import { blanda, brus3, kl, mark, mix, mjuk, moln, vulkan } from './figurer-terrang.js';

const GRAS = 0x727850, SKOG = 0x59634a, TORR = 0x8f8562, SNO = 0xdfe0dc, VATTEN = 0x5d7f86, JORD = 0x6b5540, TV = Math.PI * 2;
/** Hur brant marken är i (x, z), där höjden är y. 0 = platt. */
const lutning = (h, x, z, y, e = 0.012) => Math.hypot(h(x + e, z) - y, h(x, z + e) - y) / e;
/** Lövklunga: en ojämn rundad kropp. */
const krona = (b, x, y, z, r, h, farg, fro = 0, n = 14) => { const R = 7, P = (i, k) => { const v = i / R * Math.PI, u = (k % n) / n * TV, s = 1 + 0.42 * (brus3(Math.cos(u) * 2.4 + fro, Math.sin(u) * 2.4 + 9, i * 0.8 + fro) - 0.5); return [x + Math.sin(v) * Math.sin(u) * r * s, y - Math.cos(v) * h * (0.9 + 0.1 * s), z + Math.sin(v) * Math.cos(u) * r * s]; };
  for (let i = 0; i < R; i++) for (let k = 0; k < n; k++) { const f = new THREE.Color(farg).multiplyScalar(0.82 + 0.3 * brus3(i * 1.7 + fro, k * 1.3, 2)).getHex(); if (i) b.tri(P(i, k), P(i, k + 1), P(i + 1, k), f, PUTS); if (i < R - 1) b.tri(P(i, k + 1), P(i + 1, k + 1), P(i + 1, k), f, PUTS); } };
/** Räls med slipers längs z. */
const spar = (b, x, z0, z1, vidd = 0.055) => { const n = Math.round((z1 - z0) / 0.027); for (let k = 0; k < n; k++) b.lada(vidd * 1.75, 0.008, 0.012, x, 0.004, z0 + (k + 0.5) * (z1 - z0) / n, 0x5d4c3c, TRA, 0.001); b.par(s => b.lada(0.005, 0.01, z1 - z0, x + s * vidd / 2, 0.012, (z0 + z1) / 2, 0x8b8b88, PLAT, 0.001)); };
/** En spetsig bergstopp med tre eller fyra sidor: riktningar är sidornas väderstreck i grader (0 = framåt, 90 = höger) och hur flacka de är. */
const topp = (x, z, { x: x0 = 0, z: z0 = 0, r, h, sidor, fro = 0, brant = 1.15, grov = 0.16 }) => {
  if (Math.hypot(x - x0, z - z0) > r * 1.9) return 0;
  const dx = x - x0 + 0.05 * (brus3(x * 6 + fro, z * 6, 3) - 0.5), dz = z - z0 + 0.05 * (brus3(x * 6, z * 6 + fro, 8) - 0.5); let t = 0;
  for (const [v, flack = 1] of sidor) t = Math.max(t, (dx * Math.sin(v * Math.PI / 180) + dz * Math.cos(v * Math.PI / 180)) / flack);
  t /= r; if (t >= 1) return 0;
  const as = 1 - Math.abs(2 * brus3(x * 13 + fro, z * 13, 5) - 1);
  return h * (1 - t) ** brant * (1 - grov * (1 - as) * mjuk(0, 0.25, t)) + 0.016 * (brus3(x * 34, z * 34, 2) - 0.5) * mjuk(0, 0.2, t) * (1 - t);
};
const bergsnat = { r: 0.62, rader: 72, varv: 160 };

export const landskap = {
  // Machu Picchu: staden på en sadel mellan två toppar, gröna terrasser med stödmurar av sten och taklösa hus av kallmurad sten, som på händelsens foto
  'mountain-terraces'(fig) {
    const steg = 0.032, vidd = (x, z) => Math.hypot(x * 1.12, (z - 0.13) * 0.92) + 0.05 * (brus3(x * 5, z * 5, 4) - 0.5);
    const sadel = (x, z) => { const t = 0.36 * (1 - mjuk(0.16, 0.64, vidd(x, z))), k = t / steg, f = Math.floor(k); return mix(t, (f + mjuk(0.72, 1, k - f)) * steg, 1 - mjuk(0.5, 0.58, vidd(x, z))); };
    const h = (x, z) => Math.max(sadel(x, z), topp(x, z, { x: 0.07, z: -0.24, r: 0.3, h: 0.86, sidor: [[15], [100, 0.8], [190, 0.9], [285, 0.75]], brant: 1.02, fro: 3, grov: 0.2 }), topp(x, z, { x: -0.17, z: -0.13, r: 0.18, h: 0.5, sidor: [[20], [130], [250]], brant: 0.95, fro: 9 }));
    mark(fig, { ...bergsnat, rader: 92, varv: 190, kant: 0.8, hojd: h, ton: (c, x, z, y) => {
      const s = sadel(x, z), l = lutning(h, x, z, y, 0.006);
      if (y > s + 0.002) blanda(c, 0x5f6a4c, [0x77705f, mjuk(1.5, 3.2, l + 1.6 * (brus3(x * 14, z * 14, 2) - 0.5))], [0x8d8674, 0.7 * mjuk(0.62, 0.7, brus3(x * 22, y * 9, z * 22))]);
      else blanda(c, 0x7f8752, [0x9b8f79, mjuk(0.9, 1.6, l)], [TORR, 0.5 * mjuk(0.5, 0.7, brus3(x * 12, z * 12, 1))], [SKOG, mjuk(0.5, 0.58, vidd(x, z))]);
    } })();
    const b = new Bygge(), MUR = 0xa39782, hus = (x, z, w, d, vrid, hh = 0.034) => b.i(x, Math.min(h(x - w / 2, z), h(x + w / 2, z), h(x, z + d / 2)) - 0.004, z, vrid, () => {
      const t = 0.008; b.par(s => { b.lada(t, hh, d, s * (w - t) / 2, 0, 0, MUR, KVADER, 0.001); b.i(0, 0, s * (d - t) / 2, 0, () => b.skiva([[-w / 2, 0], [w / 2, 0], [w / 2, hh], [0, hh + w * 0.55], [-w / 2, hh]], t, -t / 2, MUR, KVADER)); });
      b.i(0, 0, d / 2 + 0.0004, 0, () => b.fonster(0, 0, w * 0.26, hh * 0.72, { form: 'rak', karm: 0.001, farg: MUR })); b.i(-w / 2 - 0.0004, 0, 0, -Math.PI / 2, () => b.rad(3, d * 0.66, q => b.fonster(q, hh * 0.35, 0.009, 0.013, { form: 'rak', karm: 0.001, farg: MUR })));
    });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = 0.055 + k * 0.052 - r * 0.006, z = 0.28 - r * 0.082; if (h(x, z) - sadel(x, z) < 0.001 && vidd(x, z) < 0.3) hus(x, z, 0.043, 0.064, 0.06 * (k - 1)); }
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const x = -0.09 - k * 0.055, z = 0.29 - r * 0.085; if (h(x, z) - sadel(x, z) < 0.001 && vidd(x, z) < 0.29) hus(x, z, 0.044, 0.064, 0.1); }
    b.klar(fig);
  },

  // Inkavägen: stenlagd väg med sidomurar och trappsteg längs en bergssida, och en hängbro av rep över en ravin
  'inca-road'(fig) {
    const vag = x => 0.1 + 0.1 * Math.sin(x * 4 + 0.6), hv = x => 0.23 + 0.09 * mjuk(0.18, 0.46, x) - 0.05 * mjuk(-0.2, -0.46, x), B = 0.052, G = 0.17;
    const ravin = x => 1 - (1 - mjuk(G * 0.72, G, Math.abs(x + 0.02 * Math.sin(x * 30))));
    const h = (x, z) => { const dz = z - vag(x), bas = hv(x) + (dz < 0 ? 0.3 * (1 - Math.exp(-3.6 * Math.max(0, -dz - B * 1.25))) * (0.75 + 0.6 * brus3(x * 5, z * 5, 2)) : -0.85 * Math.max(0, dz - B * 1.25) * (0.8 + 0.5 * brus3(x * 5, z * 5, 6))), kant = 1 - mjuk(0.5, 0.62, Math.hypot(x, z)); return Math.max(0, mix(0.015, bas + 0.03 * (brus3(x * 14, z * 14, 3) - 0.5) * mjuk(B, B * 2, Math.abs(dz)), ravin(x) * (0.25 + 0.75 * kant)) * mjuk(0.62, 0.53, Math.hypot(x, z))); };
    mark(fig, { ...bergsnat, kant: 0.86, hojd: h, ton: (c, x, z, y) => { const l = lutning(h, x, z, y), r = 1 - ravin(x); blanda(c, 0x8b8455, [0x7b6f5b, mjuk(0.9, 1.9, l + brus3(x * 18, z * 18, 4) - 0.5)], [0x9b8f78, 0.7 * mjuk(0.6, 0.75, brus3(x * 20, y * 16, z * 20))], [0x6b8587, r * mjuk(0.06, 0.02, y)]); } })();
    const b = new Bygge(), N = 34; for (const s of [-1, 1]) for (let k = 0; k < N; k++) {
      const x0 = s * mix(G - 0.012, 0.47, k / N), x1 = s * mix(G - 0.012, 0.47, (k + 1) / N), [a, c] = s > 0 ? [x0, x1] : [x1, x0], y = Math.max(hv(a), hv(c)) + 0.006, z = vag((a + c) / 2), v = Math.atan2(vag(c) - vag(a), c - a);
      b.i((a + c) / 2, 0, z, -v, () => { b.lada((c - a) * 1.12, 0.045, B * 2, 0, y - 0.045, 0, k % 2 ? 0xb3a78f : 0xa89c86, KVADER, 0.002); b.par(q => b.lada((c - a) * 1.12, 0.062, 0.017, 0, y - 0.04, q * (B + 0.006), 0x92866f, KVADER, 0.003)); });
    }
    // Bron: två bärande rep, ett golv av kvistar och räcken
    const y = x => hv(G) - 0.052 * (1 - (x / G) ** 2) + 0.004, z0 = vag(0), M = 26, R = 0x8f7850;
    b.fritt(() => { for (let k = 0; k < M; k++) { const a = mix(-G, G, k / M), c = mix(-G, G, (k + 1) / M), m = (a + c) / 2; b.i(m, y(m), z0, 0, () => b.lada((c - a) * 0.86, 0.006, 0.062, 0, 0, 0, k % 2 ? 0x8a7350 : 0x7d6847, TRA, 0.001)); b.par(s => { b.stang([a, y(a) + 0.046, z0 + s * 0.04], [c, y(c) + 0.046, z0 + s * 0.04], 0.0042, R, TRA, 5); b.stang([a, y(a), z0 + s * 0.03], [c, y(c), z0 + s * 0.03], 0.0036, R, TRA, 5); b.stang([a, y(a), z0 + s * 0.03], [c, y(c) + 0.046, z0 + s * 0.04], 0.0016, R, TRA, 4); }); } });
    b.par(s => b.par(q => b.lada(0.035, 0.1, 0.026, s * (G + 0.008), hv(G) - 0.03, z0 + q * 0.047, 0x9d917b, KVADER, 0.003)));
    b.klar(fig);
  },

  // Chinampas: smala odlingsbäddar i en grund sjö, med flätade kanter, pilträd i hörnen och kanaler för kanoter emellan
  'floating-gardens'(fig) {
    mark(fig, { r: 0.665, rader: 40, varv: 120, kant: 0.7, hojd: (x, z) => 0.004 + 0.002 * brus3(x * 30, z * 12, 1), ton: (c, x, z) => { blanda(c, 0x547178, [0x7f9a9b, 0.75 * mjuk(0.5, 0.72, brus3(x * 9, z * 22, 4))], [0x5f7355, 0.5 * mjuk(0.55, 0.7, brus3(x * 7 + 4, z * 7, 9))]); return 0.95; } })();
    const b = new Bygge(), H = 0.03, bord = [];
    for (let k = 0; k < 5; k++) { const x = -0.38 + k * 0.19; if (k % 2) bord.push([x, -0.21, 0.125, 0.4], [x, 0.24, 0.125, 0.4]); else bord.push([x, 0, 0.125, k === 0 || k === 4 ? 0.6 : 0.88]); }
    bord.forEach(([x, z, w, d], i) => {
      b.lada(w, H, d, x, 0, z, JORD, BERG, 0.006);
      for (const s of [-1, 1]) { b.rad(Math.round(d / 0.022), d - 0.008, q => b.lada(0.0055, H + 0.012, 0.0055, x + s * w / 2, 0, z + q, 0x7d6a4c, TRA, 0.001)); for (const y of [0.012, 0.024]) b.lada(0.004, 0.005, d, x + s * (w / 2 + 0.001), y, z, 0x94805d, TRA, 0.001); b.rad(6, w - 0.008, q => b.lada(0.0055, H + 0.012, 0.0055, x + q, 0, z + s * d / 2, 0x7d6a4c, TRA, 0.001)); }
      const typ = i % 3; for (let r = 0; r < 4; r++) for (let q = 0; q < Math.round(d / 0.036); q++) { const px = x + (r - 1.5) * 0.028, pz = z - d / 2 + 0.03 + q * 0.036, s = 0.8 + 0.4 * brus3(px * 40, pz * 40, i); if (pz > z + d / 2 - 0.02) continue;
        if (typ === 0) b.fritt(() => { for (let v = 0; v < 3; v++) { const a = v * 2.1 + q; b.tri([px - 0.004 * Math.cos(a), H, pz + 0.004 * Math.sin(a)], [px + 0.004 * Math.cos(a), H, pz - 0.004 * Math.sin(a)], [px + 0.016 * Math.sin(a), H + 0.062 * s, pz + 0.016 * Math.cos(a)], 0x7e8b4a, PUTS); b.tri([px + 0.004 * Math.cos(a), H, pz - 0.004 * Math.sin(a)], [px - 0.004 * Math.cos(a), H, pz + 0.004 * Math.sin(a)], [px + 0.016 * Math.sin(a), H + 0.062 * s, pz + 0.016 * Math.cos(a)], 0x6d7a42, PUTS); } });
        else b.svarv([[0.011 * s, 0], [0.012 * s, 0.006], [0.006, 0.016 * s], [0, 0.019 * s]], px, H - 0.002, pz, typ === 1 ? 0x66774a : 0x8c8a4e, PUTS, { n: 6 }); }
      for (const [sx, sz] of [[-1, -1], [1, 1], [i % 2 ? 1 : -1, i % 2 ? -1 : 1]]) { const px = x + sx * (w / 2 - 0.012), pz = z + sz * (d / 2 - 0.014), hh = 0.2 + 0.08 * brus3(px * 9, pz * 9, 3); b.stam(0.006, 0.004, 0.06, px, H - 0.004, pz, 0x6d5a45, TRA, 6); krona(b, px, H + 0.03 + hh / 2, pz, 0.026, hh / 2, 0x65734b, i * 3 + sx, 9); } // smala pilar (ahuejote)
    });
    b.i(-0.0955 * 3, 0.006, 0.38, 0.05, () => b.fritt(() => { const P = (u, s, y) => [s * 0.017 * Math.sqrt(Math.max(0, 1 - u * u)), y + 0.006 * u ** 4, u * 0.075]; for (let k = 0; k < 12; k++) { const u = -1 + k / 6, v = -1 + (k + 1) / 6; for (const s of [-1, 1]) { const Q = [P(u, s, 0.014), P(v, s, 0.014), P(v, s * 0.5, 0), P(u, s * 0.5, 0)]; b.fyr(...Q, 0x7a5f43, TRA); b.fyr(Q[3], Q[2], Q[1], Q[0], 0x7a5f43, TRA); } b.fyr(P(u, -0.5, 0.002), P(v, -0.5, 0.002), P(v, 0.5, 0.002), P(u, 0.5, 0.002), 0x5b4632, TRA); } })); // kanot
    b.klar(fig);
  },

  // Dujiangyan: en vall med en spetsig nos som en fiskmun delar floden i en inre och en yttre fåra. Nosen är byggd av bambukorgar med sten, bockar av
  // stockar stänger vattnet, och till höger går den inre fåran genom ett smalt hugg i berget
  'split-river-islet'(fig) {
    const halv = z => 0.105 * Math.sqrt(kl((0.3 - z) / 0.42)) * (1 - 0.35 * mjuk(-0.1, -0.6, z)), M = z => 0.02 + 0.13 * mjuk(0.2, -0.6, z);
    const holme = (x, z) => z > 0.3 ? 0 : mjuk(1.12, 0.72, Math.abs(x - M(z)) / Math.max(0.001, halv(z)));
    const strand = (x, z) => Math.max(mjuk(0.36, 0.45, -x - 0.05 * Math.sin(z * 7)), mjuk(0.33, 0.4, x - 0.03 * Math.sin(z * 8 + 1)));
    const h = (x, z) => { const berg = topp(x, z, { x: 0.4, z: -0.2, r: 0.27, h: 0.42, sidor: [[0], [90], [180], [270, 0.62]], brant: 0.75, fro: 4 }) * mjuk(0.27, 0.33, x + 0.04 * (brus3(z * 9, 3, 1) - 0.5)); return 0.002 + Math.max(0.05 * holme(x, z), 0.036 * strand(x, z), berg) * (1 + 0.3 * (brus3(x * 20, z * 20, 2) - 0.5)); };
    mark(fig, { ...bergsnat, r: 0.66, hojd: h, kant: 0.76, ton: (c, x, z, y) => {
      const vat = y < 0.0115, d = Math.abs(Math.abs(x - M(z)) - halv(z)), skum = Math.max(mjuk(0.07, 0, Math.hypot(x - M(0.3), (z - 0.315) * 0.8)), 0.8 * mjuk(0.03, 0.004, d) * mjuk(0.35, 0.2, z)) ;
      if (vat) { blanda(c, x > M(z) ? 0x55777a : 0x6f8c8a, [0xa9bab4, 0.55 * mjuk(0.5, 0.75, brus3(x * 34, z * 7, 4))], [0xd6dbd3, skum]); return 0.95; }
      const l = lutning(h, x, z, y); blanda(c, 0x6f7a50, [0x9a8e78, mjuk(0.5, 1.1, l)], [SKOG, mjuk(0.08, 0.16, y)], [0x877a68, mjuk(0.1, 0.16, y) * mjuk(1.8, 3.2, l)], [0xa2967e, mjuk(0.05, 0.2, z) * holme(x, z)]);
    } })();
    const b = new Bygge(), KORG = 0xa08f68, korg = (x, y, z, l, v, r = 0.0125) => b.i(x, y, z, v, () => { b.i(0, 0, 0, [0, 0, Math.PI / 2], () => b.svarv([[r * 0.7, -l / 2], [r, -l / 2 + 0.008], [r, l / 2 - 0.008], [r * 0.7, l / 2], [0, l / 2]], 0, 0, 0, KORG, KVADER, { n: 8 })); for (let k = 0; k < 6; k++) b.i(-l / 2 + 0.012 + k * (l - 0.024) / 5, 0, 0, [0, 0, Math.PI / 2], () => b.svarv([[r * 1.08, 0], [r * 1.08, 0.003]], 0, 0, 0, 0x7c6b48, TRA, { n: 8 })); });
    for (let k = 0; k < 16; k++) { const z = 0.285 - (k >> 1) * 0.05, s = k % 2 ? 1 : -1, w = halv(z), v = s * Math.atan2(w - halv(z + 0.05), 0.05); for (let r = 0; r < 3; r++) korg(M(z) + s * (w * 0.94 - r * 0.012), 0.014 + r * 0.02, z - 0.012, 0.052, Math.PI / 2 + v * 0.6); }
    for (let r = 0; r < 4; r++) korg(M(0.3), 0.012 + r * 0.013, 0.298 - r * 0.012, 0.045 + r * 0.008, 0);
    // Bockar (macha) tvärs över den inre fåran, och ett par små byggnader på höjden
    for (let k = 0; k < 4; k++) b.i(0.145 + k * 0.056, 0.002, 0.1 + k * 0.012, k, () => b.fritt(() => { for (let q = 0; q < 3; q++) { const v = q / 3 * TV; b.stang([Math.sin(v) * 0.036, 0, Math.cos(v) * 0.036], [-Math.sin(v) * 0.008, 0.094, -Math.cos(v) * 0.008], 0.0045, 0x74603f, TRA, 5); const w = v + TV / 3; b.stang([Math.sin(v) * 0.023, 0.034, Math.cos(v) * 0.023], [Math.sin(w) * 0.023, 0.034, Math.cos(w) * 0.023], 0.0032, 0x74603f, TRA, 5); } }));
    for (let k = 0; k < 13; k++) { const z = 0.05 - k * 0.045, x = M(z) + (brus3(k * 3, 1, 1) - 0.5) * halv(z) * 1.2; krona(b, x, h(x, z) + 0.022, z, 0.028, 0.028, SKOG, k, 9); }
    for (let k = 0; k < 26; k++) { const x = 0.32 + 0.24 * brus3(k * 7, 2, 5), z = -0.4 + 0.42 * brus3(3, k * 5, 7); if (h(x, z) > 0.1) krona(b, x, h(x, z) + 0.008, z, 0.03, 0.026, k % 3 ? SKOG : 0x68734f, k, 9); }
    b.klar(fig);
  },

  // Via Appia: välvd väg av hopfogade stenblock med kantsten, diken och gångstigar, en gravruin och pinjer, som på händelsens foto
  'roman-road'(fig) {
    const W = 0.125, h = (x, z) => 0.012 + 0.02 * mjuk(0.3, 0.55, Math.abs(x)) * brus3(x * 6, z * 6, 1) - 0.01 * (1 - mjuk(0, 0.03, Math.abs(Math.abs(x) - W - 0.035)));
    mark(fig, { ...bergsnat, r: 0.66, rader: 70, kant: 0.7, hojd: h, ton: (c, x, z) => { const a = Math.abs(x); blanda(c, GRAS, [TORR, 0.8 * mjuk(0.45, 0.7, brus3(x * 14, z * 14, 3))], [0xa08e6c, 0.85 * mjuk(0.19, 0.205, a) * mjuk(0.275, 0.25, a)], [0x5d5a40, mjuk(0.035, 0.01, Math.abs(a - W - 0.035))]); } })();
    const b = new Bygge(), y = x => 0.026 + 0.014 * (1 - (x / W) ** 2), nx = 6, nz = 28, L = 0.98, P = (i, j) => { const kant = i <= 0 || i >= nx; return [-W + 2 * W * (i + (kant ? 0 : 0.42 * (brus3(i * 5.3, j * 4.1, 1) - 0.5) + (j % 2 ? 0.25 : -0.25))) / nx, -L / 2 + L * (j + 0.7 * (brus3(i * 3.7, j * 6.1, 8) - 0.5)) / nz]; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const Q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)], mx = Q.reduce((s, q) => s + q[0], 0) / 4, mz = Q.reduce((s, q) => s + q[1], 0) / 4, g = 0.7 + 0.45 * brus3(i * 7.7, j * 5.3, 4), f = new THREE.Color(0x8d887e).multiplyScalar(g).getHex(), lyft = 0.003 * brus3(i * 9, j * 9, 2);
      const inn = (q, t) => [mix(q[0], mx, t), mix(q[1], mz, t)], N = Q.map(q => inn(q, 0.05)), T = Q.map(q => inn(q, 0.17));
      b.fyr(...T.map(q => [q[0], y(q[0]) + lyft, q[1]]), f, BERG); for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; b.fyr([N[k][0], y(N[k][0]) - 0.007, N[k][1]], [N[m][0], y(N[m][0]) - 0.007, N[m][1]], [T[m][0], y(T[m][0]) + lyft, T[m][1]], [T[k][0], y(T[k][0]) + lyft, T[k][1]], f, BERG); }
    }
    b.lada(2 * W, 0.022, L, 0, 0, 0, 0x4d4a44, BERG); b.par(s => { for (let k = 0; k < 19; k++) b.lada(0.02, 0.036 + 0.004 * brus3(k * 5, s, 1), L / 19 - 0.003, s * (W + 0.009), 0, -L / 2 + (k + 0.5) * L / 19, 0x9a9282, KVADER, 0.004); });
    // Gravruin och en låg grav med tak
    b.i(-0.33, 0.01, 0.12, 0.05, () => { b.lada(0.13, 0.035, 0.13, 0, 0, 0, 0x9d907a, KVADER); b.lada(0.1, 0.11, 0.1, 0, 0.035, 0, 0x9b7863, KVADER); b.lada(0.075, 0.09, 0.08, -0.006, 0.145, 0, 0x94735e, KVADER); b.lada(0.045, 0.07, 0.05, -0.012, 0.235, -0.006, 0x8d6d59, KVADER, 0.008); b.i(0.0505, 0.035, 0, Math.PI / 2, () => b.fonster(0, 0.02, 0.03, 0.05, { form: 'rund', karm: 0.004, farg: 0x9d907a })); });
    b.i(0.36, 0.01, -0.28, -0.05, () => { b.lada(0.13, 0.09, 0.16, 0, 0, 0, 0xa3967f, KVADER); b.i(0, 0.09, 0, 0, () => { b.i(0, 0, 0.08, 0, () => b.tri([-0.065, 0, 0], [0.065, 0, 0], [0, 0.045, 0], 0xa3967f, KVADER)); b.i(0, 0, 0, Math.PI / 2, () => b.sadeltak(0.18, 0.048, 0.15, 0, 0, 0, 0x8d8371, KVADER, 0.008)); }); b.i(0, 0, 0.0805, 0, () => b.fonster(0, 0, 0.034, 0.06, { form: 'rak', karm: 0.007, farg: 0xb0a48d })); });
    // Pinjer: rak stam och bred, platt krona
    for (const [x, z, hh, r] of [[0.33, 0.2, 0.44, 0.13], [-0.36, -0.2, 0.5, 0.15], [0.3, -0.02, 0.37, 0.1], [-0.27, -0.42, 0.4, 0.11]]) { b.stang([x, 0, z], [x + 0.012, hh * 0.72, z], 0.0125, 0x86664f, TRA, 8); for (let k = 0; k < 5; k++) { const v = k / 5 * TV; b.fritt(() => b.stang([x + 0.012, hh * 0.68, z], [x + Math.sin(v) * r * 0.6, hh * 0.86, z + Math.cos(v) * r * 0.6], 0.005, 0x7d604b, TRA, 5)); krona(b, x + Math.sin(v) * r * 0.52, hh * 0.9 + 0.012 * (k % 2), z + Math.cos(v) * r * 0.52, r * 0.62, r * 0.27, 0x59653f, k + x * 9, 12); } krona(b, x, hh * 0.95, z, r * 0.7, r * 0.3, 0x65714a, x * 7, 12); }
    b.klar(fig);
  },

  // Mount Everest bakom Nuptses vägg, som på händelsens foto: mörk, vindblåst toppyramid och snöiga åsar framför
  'snow-summit'(fig) {
    const E = { x: 0.03, z: -0.1, r: 0.56, h: 0.96, sidor: [[-28, 0.95], [70, 0.9], [185, 0.85], [262, 0.95]], brant: 1.22, fro: 5 };
    const h = (x, z) => Math.max(topp(x, z, E), topp(x, z, { x: -0.2, z: 0.17, r: 0.36, h: 0.56, sidor: [[15], [140, 0.9], [262]], brant: 1.12, fro: 14 }), topp(x, z, { x: 0.1, z: 0.19, r: 0.34, h: 0.46, sidor: [[-10], [110, 1.3], [230, 1.3]], brant: 1.1, fro: 22 }), topp(x, z, { x: 0.32, z: 0.06, r: 0.3, h: 0.5, sidor: [[10], [100], [235, 1.1]], brant: 1.15, fro: 31 }));
    mark(fig, { ...bergsnat, hojd: h, kant: 0.8, ton: (c, x, z, y) => { const l = lutning(h, x, z, y), e = topp(x, z, E) >= y - 0.001 && y > 0.42, br = brus3(x * 17, y * 26, z * 17); const sno = e ? mjuk(0.58, 0.72, br + 0.24 * (1.6 - l)) * 0.85 : mjuk(0.27, 0.42, brus3(x * 30, y * 16, z * 30) + 0.2 * (2 - l)) * mjuk(0.03, 0.14, y); blanda(c, e ? 0x5c5852 : 0x7a7166, [0x8d7d64, e ? mjuk(0.012, 0.004, Math.abs(y - 0.79 - 0.05 * x)) + mjuk(0.012, 0.004, Math.abs(y - 0.84)) : 0], [SNO, sno]); } })();
  },

  // K2: en ensam, jämnt brant pyramid av mörk sten och is, med en axel på åsen mot sydost (Abruzzikammen, till höger framåt)
  'k2-summit'(fig) {
    const h = (x, z) => Math.max(topp(x, z, { r: 0.47, h: 1.08, sidor: [[-8], [82], [175], [268]], brant: 1.16, fro: 41, grov: 0.2 }), topp(x, z, { x: 0.12, z: 0.11, r: 0.36, h: 0.6, sidor: [[0], [90], [180], [270]], brant: 1.05, fro: 8 }), topp(x, z, { x: -0.3, z: -0.05, r: 0.25, h: 0.36, sidor: [[20], [140], [260]], brant: 1.1, fro: 17 }));
    mark(fig, { ...bergsnat, hojd: h, kant: 0.8, ton: (c, x, z, y) => { const l = lutning(h, x, z, y), br = brus3(x * 19, y * 15, z * 19), v = brus3(x * 26 + 5, y * 4, z * 26); blanda(c, 0x625a51, [0x7d6e5e, mjuk(0.45, 0.65, brus3(x * 8, y * 30, z * 8))], [SNO, mjuk(0.5, 0.64, 0.5 * br + 0.5 * v + 0.13 * (2.3 - l) + 0.05 * y)], [0xc9cfce, mjuk(0.09, 0.03, y) * 0.8]); } })();
  },

  // Etna 122 f.Kr.: bred vulkan med flacka sidor och ett explosivt utbrott från toppen. Molnets form är vald
  'volcano-eruption'(fig) {
    const h = (x, z) => vulkan(x, z, { r: 0.68, h: 0.52, krater: 0.055, djup: 0.035, brant: 1.35, fro: 61, ravin: 0.12 });
    const kon = [[0.3, 0.2, 0.05], [-0.25, 0.25, 0.045], [0.1, 0.36, 0.04], [-0.38, 0.05, 0.045], [0.38, -0.05, 0.04]], H = (x, z) => Math.max(h(x, z), ...kon.map(([a, c, r]) => { const d = Math.hypot(x - a, z - c); return d < r ? h(a, c) + 0.03 * Math.min(1 - d / r, 0.72) : 0; })); // sidokottar
    mark(fig, { ...bergsnat, r: 0.68, hojd: H, kant: 0.72, ton: (c, x, z, y) => { const d = Math.hypot(x, z), v = Math.atan2(x, z), b = brus3(x * 9, z * 9, 1) - 0.5; blanda(c, 0x6b7450, [TORR, mjuk(0.03, 0.1, y + b * 0.12)], [0x6d6055, mjuk(0.12, 0.24, y + b * 0.16)], [0x4b4540, mjuk(0.26, 0.38, y + b * 0.12)], [0x4a4440, 0.7 * mjuk(0.6, 0.7, brus3(Math.sin(v) * 5, Math.cos(v) * 5, d * 2.2))], [0xa85a34, 0.85 * mjuk(0.05, 0.03, d)]); } })();
    moln(fig, { profil: [[0.038, 0.38], [0.06, 0.52], [0.085, 0.68], [0.13, 0.8], [0.24, 0.89], [0.33, 0.99], [0.34, 1.08], [0.23, 1.17], [0.09, 1.21], [0.001, 1.22]], ljus: 0x968e84, mork: 0x45403b, vind: 0.12 })(1, 0, 0.38);
  },

  // Hoei-utbrottet 1707: Fuji med snö på toppen och askpelaren ur en krater på den östsydöstra sidan, som på den samtida bilden
  'fuji-flank-eruption'(fig) {
    const X = 0.17, Z = 0.075, h = (x, z) => { const y = vulkan(x, z, { r: 0.66, h: 0.72, krater: 0.045, djup: 0.03, brant: 1.75, fro: 71, ravin: 0.07 }), d = Math.hypot(x - X, z - Z); return d < 0.085 ? y - 0.07 * (1 - (d / 0.085) ** 2) : y + 0.016 * mjuk(0.12, 0.09, d); };
    mark(fig, { ...bergsnat, r: 0.66, hojd: h, kant: 0.72, ton: (c, x, z, y) => { const d = Math.hypot(x, z), v = Math.atan2(x, z), rand = brus3(Math.sin(v) * 7, Math.cos(v) * 7, d * 1.5) - 0.5, k = Math.hypot(x - X, z - Z); blanda(c, 0x66704f, [TORR, mjuk(0.06, 0.13, y)], [0x6b5f57, mjuk(0.13, 0.22, y + 0.08 * rand)], [SNO, 0.92 * mjuk(0.3, 0.36, y + 0.24 * rand)], [0x4a4540, 0.9 * mjuk(0.17, 0.09, Math.hypot((x - X - 0.05) * 0.7, z - Z))], [0xa85a34, 0.9 * mjuk(0.05, 0.025, k)]); } })();
    const y0 = h(X, Z); moln(fig, { x: X, z: Z, profil: [[0.032, y0], [0.05, y0 + 0.18], [0.075, y0 + 0.4], [0.11, y0 + 0.6], [0.2, y0 + 0.66], [0.27, y0 + 0.75], [0.27, y0 + 0.84], [0.17, y0 + 0.91], [0.06, y0 + 0.94], [0.001, y0 + 0.95]], ljus: 0x8b837a, mork: 0x3e3935, vind: 0.16 })(1, 0, y0);
  },

  // Tarawera 1886: tre lavakupoler på rad, sprickan som öppnades tvärs över dem och tre pelare ur kratrarna, som i källan. Sjön ligger framför
  'rift-eruption'(fig) {
    const tak = (x, z) => { const t = Math.max(...[[-0.28, 0.02, 0.2, 0.2], [0, -0.03, 0.25, 0.25], [0.28, 0.01, 0.2, 0.21]].map(([a, c, r, hh]) => { const d = Math.hypot(x - a, (z - c) * 1.1) * (1 + 0.22 * (brus3(x * 8, z * 8, 3) - 0.5)); return hh * mjuk(r * 1.45, r * 0.3, d) ** 0.85; })); return t * (0.92 + 0.16 * brus3(x * 16, z * 16, 6)); };
    const spr = (x, z) => Math.abs(z + 0.01 - 0.03 * Math.sin(x * 9)) + 0.12 * mjuk(0.36, 0.46, Math.abs(x)), h = (x, z) => Math.max(0, tak(x, z) - 0.09 * mjuk(0.045, 0.012, spr(x, z)) + 0.004);
    mark(fig, { ...bergsnat, rader: 74, varv: 170, r: 0.66, hojd: h, kant: 0.76, ton: (c, x, z, y) => { const l = lutning(h, x, z, y), sjo = mjuk(0.29, 0.31, z + 0.05 * Math.sin(x * 7) + 0.03 * brus3(x * 9, z * 9, 2)) * mjuk(0.012, 0.006, y); blanda(c, 0x5f694b, [0x80745f, mjuk(0.05, 0.14, y)], [0x6c6058, mjuk(1, 2, l)], [0x57504a, mjuk(0.14, 0.22, y)], [0xb05f36, 0.95 * mjuk(0.032, 0.01, spr(x, z)) * mjuk(0.05, 0.12, y)], [VATTEN, sjo], [0x93a7a6, 0.5 * sjo * mjuk(0.5, 0.7, brus3(x * 10, z * 34, 3))]); } })();
    for (const [x, t, r, v] of [[-0.26, 0.78, 0.12, -0.015], [0, 1.02, 0.17, 0.03], [0.26, 0.86, 0.13, 0.05]]) { const y0 = h(x, 0); moln(fig, { x, z: -0.01, varv: 54, rader: 44, profil: [[0.024, y0], [0.04, y0 + (t - y0) * 0.35], [0.058, y0 + (t - y0) * 0.62], [r * 0.85, t - 0.2], [r, t - 0.11], [r * 0.7, t - 0.03], [0.001, t]], ljus: 0x8d857b, mork: 0x453f3a, vind: v })(1, 0, y0); }
  },

  // Gotthardtunneln: portal av huggen sten i en brant bergssida, åtta meter bred och med dubbelspår
  'tunnel-portal'(fig) {
    const Z = 0.02, h = (x, z) => { const inne = mjuk(Z + 0.05, Z - 0.02, z + 0.3 * Math.max(0, 0.02 - Math.abs(x)) + (Math.abs(x) > 0.25 ? -0.75 * (Math.abs(x) - 0.25) : 0)), y = 0.34 + 0.75 * (Z - z) + 0.09 * (brus3(x * 6, z * 6, 3) - 0.5); return Math.max(0, inne * y * mjuk(0.63, 0.4, Math.hypot(x, z))) * (0.94 + 0.14 * brus3(x * 18, z * 18, 7)) + 0.003; };
    mark(fig, { ...bergsnat, kant: 0.86, hojd: (x, z) => Math.abs(x) < 0.16 && z > -0.2 && z < Z + 0.05 ? (z > Z - 0.08 ? 0.003 : Math.max(0.35, h(x, z))) : h(x, z), ton: (c, x, z, y) => { const l = lutning(h, x, z, y), a = Math.abs(x); blanda(c, 0x66714d, [0x847b6c, mjuk(1.1, 2.1, l + 1.2 * (brus3(x * 15, y * 11, z * 15) - 0.5))], [0xa1988a, 0.6 * mjuk(0.62, 0.74, brus3(x * 24, y * 20, z * 24))], [0x8b8272, mjuk(0.03, 0.01, y) * mjuk(0.17, 0.14, a) * mjuk(0, 0.02, z)]); } })();
    const b = new Bygge(), MUR = 0xb0a692, LJ = 0xc6bda9, w = 0.21, hh = 0.2, f = oppning(w, hh, 'rund');
    b.i(0, 0, Z, 0, () => {
      b.skiva([[-0.215, 0], [0.215, 0], [0.215, 0.34], [-0.215, 0.34]], 0.07, -0.045, MUR, KVADER, [f.map(([x, y]) => [x, y]).reverse()]); b.lada(0.46, 0.018, 0.095, 0, 0.34, -0.008, LJ, KVADER); b.lada(0.4, 0.03, 0.06, 0, 0.358, -0.012, MUR, KVADER);
      b.par(s => { b.lada(0.05, 0.36, 0.1, s * 0.205, 0, -0.005, 0xa59b87, KVADER, 0.005); b.i(s * 0.25, 0, 0.03, 0, () => { b.lada(0.05, 0.22, 0.07, 0, 0, 0, 0x9d937f, KVADER, 0.005); b.lada(0.05, 0.13, 0.08, 0, 0, 0.07, 0x9d937f, KVADER, 0.005); }); });
      const n = 17, R = w / 2; for (let k = 0; k < n; k++) { const v = Math.PI * (k + 0.5) / n; b.i(Math.cos(v) * (R + 0.017), hh - R + Math.sin(v) * (R + 0.017), 0.028, [0, 0, v - Math.PI / 2], () => b.lada(0.0205, 0.036 + (k === 8 ? 0.014 : 0), 0.014, 0, -0.018, 0, k % 2 ? LJ : 0xb9af9b, KVADER, 0.002)); }
      for (let k = 0; k < f.length - 1; k++) b.fyr([f[k][0], f[k][1], -0.056], [f[k][0], f[k][1], 0.02], [f[k + 1][0], f[k + 1][1], 0.02], [f[k + 1][0], f[k + 1][1], -0.056], 0x3b352e, KVADER); b.fyr([-R, 0, -0.056], [R, 0, -0.056], [R, hh, -0.056], [-R, hh, -0.056], 0x15120f, GLAS);
      b.lada(0.13, 0.03, 0.006, 0, 0.29, 0.026, LJ, PUTS);
    });
    b.par(s => spar(b, s * 0.05, Z - 0.05, 0.53, 0.042)); b.klar(fig);
  },

  // Tunnelbanan i Budapest 1896: låg, kort vagn med plåtklädd kaross på en station strax under gatan, med nitade gröna järnpelare, som på händelsens foto.
  // Vagnen på fotot är yngre; karossens form är vald
  'underground-car'(fig) {
    const b = new Bygge(), GUL = 0xbf8b3a, TRAF = 0x7c5838, GRON = 0x46584a, RAM = 0x3c3a36, V = { form: 'rak', karm: 0.004, farg: 0x8d6636, ruta: 0x59676c, ut: 0.003, yta: TRA };
    b.lada(1.2, 0.02, 0.26, 0, 0, 0.0, 0x6e675d, BERG, 0.004); b.i(0, 0.014, 0, Math.PI / 2, () => spar(b, 0, -0.58, 0.58, 0.13));
    b.lada(1.2, 0.075, 0.17, 0, 0, -0.235, 0xa9a08f, KVADER); b.lada(1.2, 0.008, 0.02, 0, 0.075, -0.16, 0xc9c0ad);
    // Vagnen: låg mittkorg och upphöjda ändar över boggierna
    b.par(s => { b.lada(0.2, 0.03, 0.15, s * 0.31, 0.055, 0, RAM, PLAT); b.par(q => { for (const x of [0.25, 0.37]) b.i(s * x, 0.054, q * 0.066, [Math.PI / 2, 0, 0], () => b.svarv([[0.026, -0.006], [0.026, 0.006], [0.012, 0.009], [0, 0.009]], 0, 0, 0, 0x4a4844, PLAT, { n: 18 })); }); });
    b.lada(0.44, 0.27, 0.19, 0, 0.052, 0, GUL, PLAT, 0.005); b.par(s => b.lada(0.215, 0.232, 0.19, s * 0.327, 0.09, 0, GUL, PLAT, 0.008)); b.lada(0.88, 0.018, 0.205, 0, 0.322, 0, 0x8d8a80, PLAT, 0.008); b.lada(0.8, 0.012, 0.13, 0, 0.338, 0, 0x7f7c73, PLAT, 0.005); b.lada(0.876, 0.01, 0.195, 0, 0.18, 0, TRAF, TRA);
    b.par(s => b.i(0, 0, s * 0.0955, s > 0 ? 0 : Math.PI, () => { b.par(q => { b.i(q * 0.165, 0.058, 0, 0, () => { b.fonster(0, 0, 0.07, 0.25, { ...V, ruta: TRAF, farg: 0xd0a659 }); b.i(0, 0, 0.002, 0, () => b.fonster(0, 0.13, 0.044, 0.1, V)); }); b.rad(2, 0.09, x => b.fonster(x, 0.2, 0.07, 0.1, V), q * 0.33); }); b.rad(3, 0.15, x => b.fonster(x, 0.2, 0.06, 0.1, V)); }));
    b.par(s => b.i(s * 0.4355, 0, 0, s * Math.PI / 2, () => { b.rad(3, 0.112, x => b.fonster(x, 0.2, 0.046, 0.095, V)); b.lada(0.022, 0.022, 0.012, 0, 0.145, 0.004, 0xd6cba6, GLAS, 0.004); b.lada(0.08, 0.018, 0.018, 0, 0.075, 0.006, RAM, PLAT, 0.003); }));
    // Pelarna, balken och taket under gatan
    b.fritt(() => { b.rad(4, 1.02, x => { const z = 0.165; b.lada(0.034, 0.4, 0.006, x, 0.015, z + 0.014, GRON, PLAT, 0.001); b.lada(0.034, 0.4, 0.006, x, 0.015, z - 0.014, GRON, PLAT, 0.001); b.lada(0.008, 0.4, 0.026, x, 0.015, z, GRON, PLAT, 0.001); b.lada(0.06, 0.02, 0.06, x, 0, z, 0x55675a, PLAT, 0.003); b.svarv([[0.02, 0], [0.034, 0.018], [0.036, 0.03]], x, 0.385, z, 0x55675a, PLAT, { n: 12 }); b.par(q => { for (let k = 0; k < 13; k++) b.lada(0.004, 0.004, 0.003, x + q * 0.012, 0.045 + k * 0.026, z + 0.018, 0x6d8071, PLAT, 0.001); }); }); b.lada(1.18, 0.05, 0.03, 0, 0.415, 0.165, GRON, PLAT); b.lada(1.18, 0.008, 0.055, 0, 0.411, 0.165, 0x55675a, PLAT, 0.001); b.lada(1.18, 0.008, 0.055, 0, 0.46, 0.165, 0x55675a, PLAT, 0.001); b.rad(9, 1.08, x => b.lada(0.02, 0.03, 0.5, x, 0.435, -0.07, 0x4c5e50, PLAT, 0.001)); });
    b.lada(1.2, 0.44, 0.03, 0, 0, -0.325, 0xb8ae9a, KVADER); b.lada(1.2, 0.02, 0.034, 0, 0.3, -0.322, 0x7e5b4c, PUTS); b.klar(fig);
  },
};
