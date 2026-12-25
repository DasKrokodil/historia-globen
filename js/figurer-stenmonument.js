// Gravar och stenmonument i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellen i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Reliefer, gestalter och skrift är bara antydda, så att inget på en verklig sten återges fel.
import { Bygge, PUTS, KVADER, BERG } from './figurer-murverk.js';
import { klippa, lerkropp, skal, sten, stenmur, trappa } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI;
/** Mjuk övergång mellan två stenfärger. */
const ton = ([a, c], t) => { const q = Math.max(0, Math.min(1, t)); return [16, 8, 0].reduce((s, k) => s | Math.round((a >> k & 255) * (1 - q) + (c >> k & 255) * q) << k, 0); };
/** Slumptal 0–1 som alltid blir desamma. */
const slump = k => (Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1);

/** Stort ohugget eller grovt hugget block med många små gropar (korallkalk) eller stora ojämnheter (granit). */
function block(b, w, h, d, x, y, z, farg, { kant = 0.22, grop = 0.03, stor = 0.05, tat = 16, smal = 0, fro = 1, nu = 72, nv = 40, topp = 0.06, vrid = 0, luta = 0, yta = BERG } = {}) {
  const e = (v, q) => Math.sign(v) * Math.abs(v) ** q;
  b.i(x, y, z, [0, vrid, luta], () => skal(b, (u, v) => {
    const a = u * PI * 2, s = e(Math.sin(a), kant), c = e(Math.cos(a), kant), k = v > 0.9 ? (v - 0.9) / 0.1 : 0, t = k ? 1 - topp * (1 - Math.sin(k * PI / 2)) : v / 0.9 * (1 - topp), X = s * w / 2, Z = c * d / 2, Y = t * h;
    const o = 1 - smal * t + stor * 2 * (brus3(X * 5 + fro * 3, Y * 4, Z * 5 + fro) - 0.5), g = grop * -Math.max(0, brus3(X * tat * 3 + fro, Y * tat * 3, Z * tat * 3 + 7) - 0.5) * 2, i = k ? Math.max(0, 1 - k ** 2.4) : 1;
    return [X * o * i + s * g * i, Y + (k ? 0.03 * h * (brus3(X * 7, fro, Z * 7) - 0.5) : 0), Z * o * i + c * g * i];
  }, nu, nv, p => ton(farg, brus3(p[0] * 9 + fro, p[1] * 9, p[2] * 9) * 2 - 0.5), yta));
}

export const stenmonument = {
  // Kungagraven Insaru i Leluh: låg avhuggen pyramid av korallblock, drygt 2 m hög och 16 m bred, med en gravkammare i mitten som bara nås ovanifrån. Runt gravarna
  // murar av pelarformad basalt, lagda omväxlande på längden och tvären. Höjden är överdriven och bara två av murarna visas
  'coral-tomb'(fig) {
    const b = new Bygge(), K = [0xb7ab94, 0xc3b8a2, 0xa69a84, 0xbcb09b], BA = [0x5f5b56, 0x6b6660, 0x54504b], H = 0.17, W = 0.84, D = 0.7, r = t => 1 - 0.36 * t, x0 = 0.06, z0 = 0.09;
    const p = (q, w, d) => { const a = ((q % 4) + 4) % 4, s = Math.floor(a), t = a - s - 0.5; return [[t * w, d / 2, 0], [w / 2, -t * d, PI / 2], [-t * w, -d / 2, 0], [-w / 2, t * d, PI / 2]][s]; };
    b.i(x0, 0, z0, 0, () => {
      const ring = (w, d) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], [A, B, C, E] = [[W, D, 0], [W * 0.66, D * 0.66, H * 0.97], [0.21, 0.12, H * 0.97], [0.2, 0.11, 0.02]].map(([w, d, y]) => ring(w * 0.98, d * 0.98).map(([x, z]) => [x, y, z]));
      for (const [P, Q] of [[A, B], [B, C], [C, E]]) for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; b.fyr(P[k], P[n], Q[n], Q[k], Q === E ? 0x6e6555 : 0x9c917c, BERG); } b.fyr(...E, 0x4a443a, BERG);
      let q = 0; for (let j = 0; j < 5; j++) { const t = (j + 0.2) / 5, w = W * r(t), d = D * r(t); for (const [s, l] of [[0, w], [1, d], [2, w], [3, d]]) { const n = Math.round(l / 0.052); for (let k = 0; k < n; k++, q++) { const [x, z, v] = p(s + (k + 0.5) / n, w, d), g = 0.05 * (0.85 + 0.4 * slump(q)); sten(b, g * 1.15, g * 0.95, g, x, H * t - 0.006, z, K[q % 4], { fro: q, vrid: v + slump(q + 9), kant: 0.7, ojamn: 0.26, nu: 9, nv: 5 }); } } }
      for (let k = 0; k < 130; k++, q++) { const x = (slump(k) - 0.5) * W * 0.62, z = (slump(k + 500) - 0.5) * D * 0.62; if (Math.abs(x) < 0.125 && Math.abs(z) < 0.08) continue; sten(b, 0.045, 0.024, 0.04, x, H * 0.97 - 0.008, z, K[k % 4], { fro: q, vrid: k, kant: 0.75, ojamn: 0.28, nu: 8, nv: 4 }); } for (let k = 0; k < 14; k++) { const [x, z, v] = p(k / 14 * 4, 0.24, 0.15); sten(b, 0.06, 0.035, 0.035, x, H * 0.96, z, K[k % 4], { fro: k, vrid: v, kant: 0.55, nu: 9, nv: 4 }); } // kanten kring gravkammaren
    });
    /** Mur av sexkantiga basaltpelare, varannan rad på tvären. */
    const mur = (l, rader) => { for (let j = 0; j < rader; j++) { const y = 0.018 + j * 0.031; if (j % 2) { const n = Math.round(l / 0.036); for (let k = 0; k < n; k++) b.i((k + 0.5) / n * l - l / 2, y, 0, [PI / 2, 0, 0], () => b.svarv([[0, -0.056 - 0.012 * slump(k + j)], [0.0185, -0.056 - 0.012 * slump(k + j)], [0.0185, 0.056 + 0.014 * slump(k * 3 + j)], [0, 0.056 + 0.014 * slump(k * 3 + j)]], 0, 0, 0, BA[(k + j) % 3], BERG, { n: 6 })); } else for (const z of [-0.034, 0.002, 0.037]) { const n = Math.round(l / 0.24); for (let k = 0; k < n; k++) { const h = l / n / 2 - 0.004; b.i((k + 0.5) / n * l - l / 2, y, z, [0, 0, PI / 2], () => b.svarv([[0, -h], [0.0185, -h], [0.0185, h], [0, h]], 0, 0, 0, BA[(k + j + (z > 0 ? 1 : 0)) % 3], BERG, { n: 6 })); } } } };
    b.i(0, 0, -0.44, 0, () => mur(1.16, 9)); b.i(-0.53, 0, 0.03, PI / 2, () => mur(0.84, 7));
    b.klar(fig);
  },

  // Nuri: sandstenspyramider med synliga skift, den största (kung Taharqas) 51,75 m i sida och 40–50 m hög. Topparna är nötta och rasad sten ligger vid fötterna
  'nubian-pyramids'(fig) {
    const b = new Bygge(), F = [0xb48f66, 0xa88259, 0xbf9a70, 0x9e7950]; let q = 0;
    const pyr = (x, z, w, h, n, kap, vrid = 0) => b.i(x, 0, z, vrid, () => { for (let k = 0; k < n; k++) { const t = k / n; if (t > kap) break; const s = w * (1 - t) * (1 - 0.02 * slump(k + x * 9)), y = t * h; b.lada(s, h / n + 0.001, s, 0, y, 0, F[Math.floor(brus3(k * 0.9 + x * 5, 2) * 5) % 4], KVADER, 0.002); if (k % 2 === 0) for (let j = 0; j < 5; j++, q++) { const v = Math.floor(slump(q) * 4) * PI / 2, l = (slump(q + 77) - 0.5) * s * 0.85; b.i(0, y, 0, v, () => sten(b, 0.05, h / n * 1.05, 0.03, l, 0, s / 2 - 0.006, F[q % 4], { fro: q, kant: 0.3, nu: 8, nv: 4 })); } }
      for (let j = 0; j < 5; j++) sten(b, w * 0.1, h * 0.035, w * 0.1, (slump(j + x) - 0.5) * w * (1 - kap) * 0.7, h * kap * 0.985, (slump(j + z + 5) - 0.5) * w * (1 - kap) * 0.7, F[j % 4], { fro: j, kant: 0.45, nu: 8, nv: 4 }); // den nötta toppen
      for (let j = 0; j < Math.round(w * 70); j++, q++) { const v = Math.floor(slump(q) * 4) * PI / 2, a = (slump(q + 31) - 0.5) * w * 1.02, u = slump(q + 63) ** 2, g = 0.018 + 0.022 * slump(q + 9); b.i(0, 0, 0, v, () => sten(b, g * 1.3, g * 0.8, g, a, 0, w / 2 + 0.008 + u * 0.07, F[q % 4], { fro: q, vrid: q, kant: 0.45, nu: 8, nv: 4 })); } });
    pyr(0.24, -0.08, 0.72, 0.72 * 45 / 51.75, 30, 0.93); pyr(-0.33, 0.02, 0.35, 0.36, 17, 0.9); pyr(-0.47, -0.36, 0.3, 0.29, 14, 0.8); pyr(-0.13, 0.38, 0.27, 0.27, 13, 0.86); pyr(-0.5, 0.36, 0.22, 0.17, 9, 0.66);
    b.klar(fig);
  },

  // Aksum: kung Ezanas stele, 21 m, huggen som ett hus med falsk dörr och rader av fönster och med rundad topp. Vid sidan står mindre stelar utan utsmyckning
  'stele'(fig) {
    const b = new Bygge(), G = 0x9c958a, LJ = 0xaca59a, MO = 0x7d766c, H = 1.18, w = y => 0.165 - 0.05 * y / H, d = y => 0.105 - 0.03 * y / H, y0 = 0.06;
    b.lada(0.66, 0.03, 0.5, 0, 0, 0, MO, KVADER, 0.004); b.lada(0.46, 0.032, 0.34, 0, 0.028, 0, G, KVADER, 0.004);
    const pl = [], ht = H - 0.075, k0 = [[-w(0) / 2, 0], [w(0) / 2, 0], [w(ht) / 2 * 0.8, ht]]; for (let k = 0; k <= 14; k++) { const a = PI * k / 14; pl.push([Math.cos(a) * w(ht) * 0.43, ht + 0.012 + Math.sin(a) * 0.06]); } b.i(0, y0, 0, 0, () => b.skiva([...k0, ...pl, [-w(ht) / 2 * 0.8, ht]], 0.066, -0.033, G, PUTS));
    const n = 10, hv = ht / n; // tio band, ungefär som på fotot
    for (let k = 0; k < n; k++) { const y = y0 + k * hv, W = w(k * hv), D = d(k * hv), i = 0.93;
      b.lada(W * i, hv * 0.99, D * i, 0, y, 0, G, PUTS, 0.001); b.lada(W, hv * 0.17, D, 0, y + hv * 0.82, 0, LJ, PUTS, 0.002); b.runt(4, s => { const a = s % 2 ? D : W, u = (s % 2 ? W : D) / 2; b.par(e => b.lada(a * 0.16, hv * 0.84, 0.006, e * a * 0.415, y, u - 0.004, LJ, PUTS, 0.001));
        b.i(0, y + hv * 0.75, u * i + 0.001, 0, () => b.rad(s % 2 ? 3 : 4, a * 0.6, x => b.i(x, 0, 0, [PI / 2, 0, 0], () => b.svarv([[0.0058, -0.002], [0.0058, 0.005], [0.003, 0.0065], [0, 0.0065]], 0, 0, 0, LJ, PUTS, { n: 10, plan: false })))); // runda bjälkändar
        b.i(0, y, u * i + 0.0005, 0, () => { if (k) for (const x of s % 2 ? [0] : [-1, 1]) { const f = a * (s % 2 ? 0.3 : 0.2), hf = hv * 0.42; b.lada(f + 0.008, hf + 0.008, 0.004, x * a * 0.16, hv * 0.13, 0, LJ, PUTS, 0.001); for (const e of [-1, 1]) for (const r of [0, 1]) b.lada(f * 0.36, hf * 0.4, 0.001, x * a * 0.16 + e * f * 0.23, hv * 0.13 + 0.005 + r * hf * 0.5, 0.0022, MO, PUTS, 0); } else if (!(s % 2)) b.fonster(0, 0, a * 0.36, hv * 0.62, { form: 'rak', farg: LJ, karm: 0.008, ut: 0.006, ruta: MO }); }); }); }
    b.i(0, y0 - 0.0, 0, 0, () => { b.lada(w(ht) * 0.92, 0.012, d(ht) * 0.92, 0, ht - 0.002, 0, G, PUTS, 0.002); });
    block(b, 0.1, 0.42, 0.07, -0.42, 0, -0.1, [G, MO], { smal: 0.35, topp: 0.12, grop: 0.006, fro: 3, nu: 28, nv: 16, vrid: 0.3 }); block(b, 0.075, 0.27, 0.06, 0.43, 0, -0.16, [LJ, G], { smal: 0.3, topp: 0.15, grop: 0.006, fro: 8, nu: 28, nv: 14 }); block(b, 0.07, 0.19, 0.06, -0.38, 0, 0.18, [LJ, G], { smal: 0.3, topp: 0.2, grop: 0.006, fro: 5, nu: 28, nv: 12, luta: 0.12 });
    b.klar(fig);
  },

  // Gwanggaetostelen: ett enda ohugget block granit, 6,4 m högt och nästan 4 m runt om, med skrift i lodräta rader på alla fyra sidor. Skriften är bara antydd som små gropar
  'gwanggaeto-stele'(fig) {
    const b = new Bygge(), H = 1.14, W = 0.29, D = 0.25, G = [0x84807a, 0x716d67]; block(b, 0.64, 0.055, 0.56, 0, 0, 0, [0x8b867d, 0x7b766e], { kant: 0.3, stor: 0.04, topp: 0.3, nu: 48, nv: 10, fro: 6 }); // grundstenen
    const e = (v, q) => Math.sign(v) * Math.abs(v) ** q, r = (s, c, t) => 1 + 0.1 * (brus3(s * 1.6 + 2, t * 3.2, c * 1.6) - 0.5) + 0.05 * (brus3(s * 4, t * 9, c * 4 + 3) - 0.5) - 0.06 * t + 0.05 * Math.sin(t * 2.6);
    b.i(0, 0.045, 0, 0, () => skal(b, (u, v) => { const a = u * PI * 2, s = e(Math.sin(a), 0.3), c = e(Math.cos(a), 0.3), k = v > 0.955 ? (v - 0.955) / 0.045 : 0, t = Math.min(1, v / 0.955), i = k ? 1 - k ** 1.6 : 1, q = r(s, c, t), rad = ((a / (PI / 2) + 0.5) % 1 - 0.5) * 11, jj = t * 40, tecken = t > 0.05 && t < 0.93 && Math.abs(rad) < 4.8 ? Math.max(0, 1 - 2.4 * Math.abs(((rad % 1) + 1.5) % 1 - 0.5)) * Math.max(0, 1 - 2.4 * Math.abs(jj % 1 - 0.5)) * (0.4 + 0.6 * brus3(rad * 5, jj * 3, s + c)) : 0, m = q - 0.055 * tecken; return [s * m * i * W / 2, (t * 0.985 + 0.015 * Math.sin(k * PI / 2)) * H * (1 + 0.03 * s * t), c * m * i * D / 2]; }, 176, 130, p => ton(G, brus3(p[0] * 8, p[1] * 5, p[2] * 8) * 2 - 0.5), BERG));
    b.klar(fig);
  },

  // Izapa: en stele av sten med låg relief inom en ram, tillsammans med ett altare format som en padda. Vad relieferna visar återges inte, bara att ytan är huggen
  'izapa-stele'(fig) {
    const b = new Bygge(), G = [0x8f8778, 0x7d7567], W = 0.52, H = 0.82, D = 0.15;
    b.i(0, 0, -0.14, 0, () => skal(b, (u, v) => { const a = u * PI * 2, e = (q, k) => Math.sign(q) * Math.abs(q) ** k, s = e(Math.sin(a), 0.22), c = e(Math.cos(a), 0.22), k = v > 0.94 ? (v - 0.94) / 0.06 : 0, t = Math.min(1, v / 0.94), i = k ? 1 - k ** 1.5 : 1, bredd = (1 - 0.1 * t) * (t > 0.72 ? Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.29) ** 2 * 0.72)) : 1), o = 1 + 0.06 * (brus3(s * 2 + 3, t * 4, c * 2) - 0.5); let z = c * D / 2 * o;
      if (c > 0.9 && !k) { const inne = Math.abs(s) < 0.84 && t > 0.2 && t < 0.88, x = s * 3.1, y = t * 7; if (inne) z += -0.024 + 0.021 * Math.min(1, Math.max(0, (brus3(x * 1.3 + 2, y * 1.2, 4) - 0.42) * 9)); else if (t > 0.13 && t <= 0.2) z += 0.006 * Math.sin(s * 22); }
      return [s * W / 2 * bredd * o * i, t * H + (k ? 0.012 * Math.sin(k * PI / 2) : 0), z * i]; }, 168, 90, p => ton(G, brus3(p[0] * 7, p[1] * 7, p[2] * 7) * 2 - 0.5), BERG));
    b.i(0.02, 0, 0.27, 0.15, () => { // altaret: kropp, huvud och hopdragna ben, utan ansikte
      lerkropp(b, 0.36, 0.17, 0.34, 0, 0, -0.01, G[0], { smal: 0.2, kant: 0.75, rund: 0.5, ojamn: 0.06, nu: 40, nv: 14, yta: BERG }); lerkropp(b, 0.22, 0.11, 0.17, 0, 0.012, 0.165, G[0], { smal: 0.2, kant: 0.8, rund: 0.55, ojamn: 0.05, nu: 30, nv: 12, yta: BERG }); b.par(s => { lerkropp(b, 0.1, 0.095, 0.2, s * 0.17, 0, -0.07, G[1], { smal: 0.2, kant: 0.85, rund: 0.6, vrid: -s * 0.25, nu: 24, nv: 10, yta: BERG }); lerkropp(b, 0.075, 0.055, 0.12, s * 0.155, 0, 0.13, G[1], { smal: 0.2, kant: 0.85, rund: 0.6, vrid: s * 0.5, nu: 20, nv: 9, yta: BERG }); }); });
    for (let k = 0; k < 16; k++) sten(b, 0.06, 0.035, 0.05, (slump(k) - 0.5) * 0.66, 0, -0.14 + (k % 2 ? 0.095 : -0.1) + 0.03 * slump(k + 3), G[k % 2], { fro: k, vrid: k, kant: 0.6, nu: 9, nv: 5 });
    b.klar(fig, 0.3);
  },

  // Haʻamonga ʻa Maui: tre block korallkalksten, 5,2 m högt, 5,8 m långt och 1,4 m brett. Överliggaren ligger nedsänkt i urtag i de två stående blocken
  'trilithon'(fig) {
    const b = new Bygge(), S = 0.2, K = [0x9b958a, 0x827c71], w = 1.45 * S, H = 5.2 * S, D = 1.4 * S;
    b.par(s => { const x = s * (5.8 * S - w) / 2; block(b, w, H, D, x, 0, 0, K, { grop: 0.045, stor: 0.07, tat: 15, fro: s + 4, nu: 130, nv: 90, topp: 0.05, kant: 0.24, yta: PUTS }); });
    block(b, 5.8 * S - w * 0.7, H * 0.16, D * 0.56, 0, H * 0.835, 0, [0x928c81, 0x7a7469], { grop: 0.02, stor: 0.04, tat: 15, fro: 21, nu: 130, nv: 26, topp: 0.12, kant: 0.14, yta: PUTS });
    b.klar(fig, 0.4);
  },

  // Lattestenar: pelare av kalksten som smalnar av uppåt, med en halvklotformad toppsten av korall och den platta sidan uppåt. Åtta i två parallella rader. Huset de bar är utelämnat
  'latte-stones'(fig) {
    const b = new Bygge(), P = [0x9a9082, 0x8a8073], T = [0x8d867b, 0x79736a];
    for (let i = 0; i < 4; i++) b.par(s => { const f = i * 2 + (s > 0 ? 1 : 0), x = (i - 1.5) * 0.31, z = s * 0.2, h = 0.31 * (0.95 + 0.1 * slump(f)); block(b, 0.145, h, 0.12, x, 0, z, P, { smal: 0.22, stor: 0.12, grop: 0.012, tat: 9, topp: 0.03, kant: 0.45, fro: f, nu: 36, nv: 22, vrid: f });
      b.i(x, h - 0.012, z, f, () => skal(b, (u, v) => { const a = u * PI * 2, q = v < 0.72 ? v / 0.72 : 1, r = (v < 0.72 ? 0.035 + 0.078 * Math.sin(q * PI / 2) ** 0.8 : 0.113 * (1 - ((v - 0.72) / 0.28) ** 1.4)) , y = v < 0.72 ? 0.115 * (1 - Math.cos(q * PI / 2)) ** 0.85 : 0.115 + 0.012 * Math.sin((v - 0.72) / 0.28 * PI / 2), s2 = Math.sin(a), c2 = Math.cos(a), o = 1 + 0.12 * (brus3(s2 * 2 + f, y * 14, c2 * 2 + f) - 0.5) - 0.07 * Math.max(0, brus3(s2 * 9, y * 80, c2 * 9 + f) - 0.52) * 2; return [s2 * r * o, y, c2 * r * o]; }, 48, 22, q => ton(T, brus3(q[0] * 22 + f, q[1] * 22, q[2] * 22) * 2 - 0.5), BERG)); });
    b.klar(fig);
  },

  // Göbekli Tepe: en rund anläggning med T-formade kalkstenspelare insatta i en tjock mur av obearbetad sten, bänk längs insidan och två högre pelare i mitten.
  // Djurrelieferna är utelämnade
  't-pillars'(fig) {
    const b = new Bygge(), M = [0xa8936f, 0xb8a37e, 0x978362, 0xad9a78], K = [0xc7b791, 0xb5a47f], R = 0.5, H = 0.17;
    const ell = (r, n = 48, a0 = 0.32, a1 = 2 * PI - 0.32) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [Math.sin(a) * r * 1.06, Math.cos(a) * r * 0.93]; });
    b.svarv([[R * 0.98, 0], [R * 0.98, 0.012], [0, 0.012]], 0, 0, 0, 0xb09c78, BERG, { n: 40, plan: false, skala: [1.08, 0.94] }); // golvet
    stenmur(b, ell(R + 0.045), 0.06, 0.06, 4, t => H * (0.92 + 0.16 * Math.sin(t * 9)), M, { fro: 2, ojamn: 0.2, nu: 8, nv: 4 }); stenmur(b, ell(R), 0.055, 0.055, 4, t => H * (0.9 + 0.12 * Math.sin(t * 7 + 1)), M, { fro: 5, ojamn: 0.2, nu: 8, nv: 4 }); stenmur(b, ell(R - 0.065, 40), 0.075, 0.05, 1, () => 0.05, K, { fro: 8, kant: 0.3, nu: 8, nv: 4 }); // muren och bänken
    /** T-pelare med smalsidan framåt. */
    const pelare = (x, z, h, w, d, v, f, luta = 0) => b.i(x, 0, z, [0, v, luta], () => { block(b, d, h * 0.76, w * 0.62, 0, 0, 0, K, { kant: 0.14, grop: 0.004, stor: 0.03, topp: 0.02, fro: f, nu: 32, nv: 14 }); block(b, d * 1.06, h * 0.27, w, 0, h * 0.73, 0, K, { kant: 0.16, grop: 0.004, stor: 0.04, topp: 0.16, fro: f + 7, nu: 36, nv: 12, luta: 0 }); });
    for (let k = 0; k < 11; k++) { const a = 0.55 + (2 * PI - 1.1) * k / 10; pelare(Math.sin(a) * (R - 0.02) * 1.08, Math.cos(a) * (R - 0.02) * 0.94, 0.235 + 0.03 * slump(k), 0.13, 0.042, a, k, (slump(k + 4) - 0.5) * 0.08); }
    b.par(s => { b.lada(0.12, 0.022, 0.23, s * 0.125, 0.008, 0, 0xa79471, PUTS, 0.004); pelare(s * 0.125, 0, 0.42, 0.2, 0.062, 0, 20 + s); }); // de två högre pelarna i mitten
    for (let k = 0; k < 30; k++) { const a = slump(k) * 2 * PI, r = R + 0.1 + 0.045 * slump(k + 8), g = 0.03 + 0.02 * slump(k + 2); sten(b, g * 1.3, g * 0.7, g, Math.sin(a) * r * 1.05, 0, Math.cos(a) * r * 0.94, M[k % 4], { fro: k, vrid: k, kant: 0.5, nu: 8, nv: 4 }); }
    b.klar(fig);
  },
};
