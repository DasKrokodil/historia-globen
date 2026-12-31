// 3D-figurer (#5654): omgång 1 av utökningen, åtta händelser som saknade figur. Regler som i js/figurer-verk.js: +y upp, +z fram, marken i y = 0,
// bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Det källan inte beskriver är valt, och det viktigaste
// valet sägs i händelsens figureNote. Källa och val per figur: docs/beslut/2026-12-31-figurer-utokning-omgang-1.md.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PLAT, GLAS, MORK } from './figurer-murverk.js';
import { skal, sten } from './figurer-byggdelar.js';
import { blanda, brus3, mark, mix, mjuk, rutnat } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2, topp = (x, m, b) => Math.exp(-(((x - m) / b) ** 2));
/** Fyra sidor runt en kvadratisk byggnad: fn får sidans nummer, med sidan vänd mot +z. */
const sidor = (b, fn) => b.runt(4, fn);

/** Ett ormhuvud av sten: krage av rundade fjädrar, kantigt huvud, bred nos med öppet gap och två huggtänder. */
function ormhuvud(b, s) {
  const S = 0xa39379, M = 0x84755f, L = 0xb9ab90, slat = { ojamn: 0.03, yta: PUTS };
  for (let k = 0; k < 9; k++) { const v = (k / 8 - 0.5) * 4.8; b.i(0, s * 0.42, 0, [0, 0, -v], () => sten(b, s * 0.32, s * 0.42, s * 0.1, 0, s * 0.34, s * 0.03, k % 2 ? M : S, { ...slat, kant: 0.75, nu: 6, nv: 2 })); }
  sten(b, s * 0.74, s * 0.62, s * 0.5, 0, s * 0.12, s * 0.24, S, { ...slat, kant: 0.3, nu: 8, nv: 4 });
  b.i(0, s * 0.34, s * 0.62, [-0.12, 0, 0], () => { b.lada(s * 0.62, s * 0.2, s * 0.46, 0, 0, 0, S, PUTS, s * 0.05); b.lada(s * 0.5, s * 0.09, s * 0.16, 0, s * 0.17, s * 0.13, L, PUTS, s * 0.03); }); // nosen, lite uppåtböjd
  b.lada(s * 0.52, s * 0.14, s * 0.36, 0, s * 0.21, s * 0.6, 0x4f443a, PUTS, 0); b.lada(s * 0.56, s * 0.1, s * 0.4, 0, s * 0.11, s * 0.6, M, PUTS, s * 0.03);
  b.par(e => { b.lada(s * 0.07, s * 0.15, s * 0.05, e * s * 0.2, s * 0.2, s * 0.8, L, PUTS, s * 0.01); b.lada(s * 0.2, s * 0.13, s * 0.2, e * s * 0.25, s * 0.62, s * 0.34, M, PUTS, s * 0.04); });
}
/** Det andra huvudet: fyrkantigt, med två ringar i pannan. Vilken varelse det är tvistar forskarna om. */
function ringhuvud(b, s) {
  const S = 0x9a8a72, M = 0x7d6e5a;
  b.lada(s * 0.86, s * 0.66, s * 0.3, 0, s * 0.18, s * 0.13, S, PUTS, s * 0.05); b.lada(s * 0.66, s * 0.13, s * 0.12, 0, s * 0.84, s * 0.1, M, PUTS, s * 0.03);
  b.par(e => { b.i(e * s * 0.21, s * 0.63, s * 0.28, [PI / 2, 0, 0], () => { b.svarv([[s * 0.17, 0], [s * 0.17, s * 0.08], [s * 0.09, s * 0.08], [s * 0.09, 0]], 0, 0, 0, M, PUTS, { n: 9, plan: false }); }); });
  b.lada(s * 0.7, s * 0.1, s * 0.08, 0, s * 0.27, s * 0.26, M, PUTS, s * 0.02);
}

/** En lavafontän: en smal stråle som breddas till en skur av glöd och slagg, mörkare och glesare uppåt och utåt. */
function fontan(fig, x, y, z, r, h, fro) {
  const rader = 40, varv = 34, n = rutnat(fig, rader, varv + 1), c = new THREE.Color();
  for (let j = 0; j < rader; j++) for (let i = 0; i <= varv; i++) {
    const t = j / (rader - 1), v = (i % varv) / varv * TV, s = Math.sin(v), k = Math.cos(v), b = brus3(s * 2.6 + fro, t * 8 - fro, k * 2.6), g = brus3(s * 7 + fro, t * 22, k * 7), flik = 0.7 + 0.6 * brus3(s * 2.4 + fro, 3, k * 2.4), q = j * (varv + 1) + i;
    const R = r * (0.22 + 1.5 * Math.sin(Math.min(1, t * 1.1) * PI * 0.72) * t ** 0.5) * (0.5 + b + 0.35 * (g - 0.5));
    n.pos.set([x + s * R, y + h * mix(t, Math.min(1, t * flik), t), z + k * R], q * 3);
    blanda(c, 0xd09a5e, [0xa9603c, mjuk(0.02, 0.4, t + 0.6 * (b - 0.5))], [0x5a3a30, mjuk(0.35, 0.95, t + 0.7 * (g - 0.5))]);
    n.col.set([c.r, c.g, c.b, (1 - mjuk(0.5, 1, t + 0.25 * (b - 0.5))) * (0.55 + 0.45 * mjuk(0.35, 0.6, g + 0.35 * (1 - t)))], q * 4);
  }
  n.klar();
}

/** Solceller: mörkblå platta i planet z = 0 med ljusa skarvar, b × h med foten i y. */
const solcell = (b, w, h, y, m, n) => { b.lada(w, h, 0.004, 0, y, 0, 0x2d3448, GLAS, 0.001); for (let k = 1; k < m; k++) b.lada(0.0016, h, 0.0012, -w / 2 + k * w / m, y, 0.0026, 0x767c86, PUTS, 0); for (let k = 1; k < n; k++) b.lada(w, 0.0016, 0.0012, 0, y + k * h / n, 0.0026, 0x767c86, PUTS, 0); };

export const utokning1 = {
  // Chogha Zanbil: 105,2 m i sida och omkring 53 m hög, fem avsatser och ett tempel överst, lertegel klätt med bränt tegel. Portar på alla fyra
  // sidor; trappor till andra avsatsen på tre, och till den femte på sydvästsidan, som är framsidan. Avsatsernas mått, templet och trappornas form är valda
  'elamite-ziggurat'(fig) {
    const b = new Bygge(), m = 1.1 / 105.2, W = 105.2 * m, H = 53 * m, T = 0xb08a5e, LJ = 0xc4a276, MO = 0x94714b, B = [1, 0.86, 0.68, 0.5, 0.33].map(q => q * W), Y = [0, 0.07, 0.19, 0.30, 0.40, 0.475].map(q => q / 0.554 * H);
    B.forEach((w, k) => {
      const h = Y[k + 1] - Y[k]; b.lada(w, h, w, 0, Y[k], 0, T, TEGEL, 0.003); b.lada(w + 0.008, 0.01, w + 0.008, 0, Y[k + 1] - 0.01, 0, LJ, TEGEL, 0.002);
      for (let r = 1; r * 0.034 < h - 0.014; r++) sidor(b, () => b.lada(w - 0.004, 0.0042, 0.003, 0, Y[k] + r * 0.034, w / 2, LJ, PUTS, 0)); // raderna med inskrifter
      if (k) sidor(b, () => { const n = Math.round(w / 0.085); b.rad(n, w * (1 - 1 / n), x => { if (Math.abs(x) > 0.075) b.lada(0.03, h - 0.012, 0.007, x, Y[k], w / 2 + 0.0025, T, TEGEL, 0.002); }); });
    });
    b.lada(0.2, H - Y[5], 0.17, 0, Y[5], -0.01, LJ, TEGEL, 0.003); b.lada(0.21, 0.008, 0.18, 0, H - 0.008, -0.01, T, TEGEL, 0.002); b.i(0, Y[5], 0.075, 0, () => b.fonster(0, 0, 0.045, 0.052, { form: 'rak', farg: MO, karm: 0.006 })); // templet
    sidor(b, s => {
      const till = s === 0 ? 5 : 2, w = s === 0 ? 0.1 : 0.085;
      for (let k = 0; k < till; k++) { // trappan ligger i en ränna mellan två murar
        const z1 = (k ? B[k] : B[0]) / 2, h = Y[k + 1] - Y[k], n = Math.max(5, Math.round(h / 0.0095)), d = Math.min(0.62 * h, 0.075), ut = k ? d : 0.055;
        for (let q = 0; q < n; q++) b.lada(w - 0.02, h * (q + 1) / n, ut / n + 0.001, 0, Y[k], z1 + ut - ut * (q + 0.5) / n, q % 2 ? LJ : MO, PUTS, 0.0006);
        b.par(e => { for (let q = 0; q < 6; q++) b.lada(0.011, h * (q + 1) / 6 + 0.006, ut / 6 + 0.001, e * (w / 2 - 0.004), Y[k], z1 + ut - ut * (q + 0.5) / 6, T, TEGEL, 0.001); });
      }
      b.par(e => b.lada(0.045, Y[1] + 0.055, 0.075, e * (w / 2 + 0.026), 0, B[0] / 2 + 0.03, T, TEGEL, 0.003)); // porten kring trappans fot
      b.lada(w + 0.11, 0.02, 0.05, 0, Y[1] + 0.05, B[0] / 2 + 0.03, LJ, TEGEL, 0.003);
    });
    b.klar(fig, -PI / 4);
  },

  // Chankillo: tretton torn med jämna, smala mellanrum längs en låg ås. Raden är 300 m lång. Tornens form och höjd är valda
  'ridge-towers'(fig) {
    const L = 1.08, n = 13, d = L / n, SAND = 0xa8936b, rygg = x => 0.115 + 0.028 * Math.sin(x * 4.2 + 0.7) + 0.02 * (brus3(x * 5, 2) - 0.5), mitt = x => 0.02 * Math.sin(x * 5);
    const h = (x, z) => { const t = Math.abs(z - mitt(x)) / 0.3 * (1 + 0.3 * (brus3(x * 6, z * 6, 4) - 0.5)); return rygg(x) * mjuk(1, 0.05, t) * mjuk(0.74, 0.55, Math.abs(x)) * (1 - 0.1 * (1 - Math.abs(2 * brus3(x * 9, z * 3, 6) - 1)) * mjuk(0.1, 0.5, t)); };
    mark(fig, { r: 0.74, rader: 70, varv: 150, kant: 0.7, hojd: h, ton: (c, x, z, y) => { blanda(c, SAND, [0x8c7755, 1.2 * (brus3(x * 9, z * 9, 2) - 0.4)], [0xc0ab82, 0.7 * mjuk(0.06, 0.13, y)], [0x776447, 0.6 * mjuk(0.6, 0.75, brus3(x * 30, z * 30, 5))]); } })();
    const b = new Bygge(); for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * d, z = mitt(x), hh = 0.074 + 0.012 * brus3(k * 2.3, 4), y = Math.min(h(x - d * 0.3, z), h(x + d * 0.3, z), h(x, z + 0.04), h(x, z - 0.04)) - 0.012, s = Math.SQRT1_2 * 0.058;
      b.svarv([[s, 0], [s * 0.9, hh * 0.99], [s * 0.86, hh + 0.004], [0, hh + 0.004]], x, y, z, k % 2 ? 0xb8a27a : 0xb09a72, KVADER, { n: 4, skala: [1, 1.5] });
      for (let q = 0; q < 5; q++) { const f = k * 11 + q; sten(b, 0.016, 0.011, 0.014, x + 0.05 * (brus3(f, 1) - 0.5), h(x, z + 0.06) - 0.003, z + 0.055 + 0.03 * brus3(f, 7), 0x9d8863, { fro: f, nu: 7, nv: 4 }); } } // nedrasad sten vid foten
    b.klar(fig, 0.9);
  },

  // Laki 1783: en rät spricka, 25 km lång, med en rad av kratrar, lavafontäner och basaltlava som väller ut. Fler än 130 öppningar är förenklade till elva
  'crater-row'(fig) {
    const K = Array.from({ length: 11 }, (_, k) => ({ x: (k - 5) * 0.108 + 0.02 * (brus3(k * 3.1, 2) - 0.5), z: -0.06 + 0.012 * (brus3(k * 1.7, 8) - 0.5), h: 0.05 + 0.055 * brus3(k * 2.3, 5) + (k % 3 === 1 ? 0.03 : 0), r: 0.065 + 0.025 * brus3(k * 4.1, 6) }));
    const h = (x, z) => { let y = 0.022 * brus3(x * 4, z * 4, 1) + 0.03 * mjuk(0.3, 0.05, Math.abs(z + 0.06)); for (const k of K) { const d = Math.hypot(x - k.x, z - k.z) * (1 + 0.25 * (brus3(x * 12, z * 12, 3) - 0.5)); y = Math.max(y, 0.03 + (d < k.r * 0.3 ? k.h * (0.45 + 0.45 * (d / (k.r * 0.3)) ** 2) : k.h * Math.max(0, 1 - (d - k.r * 0.3) / k.r) ** 1.15) - 0.03 * mjuk(0.5 * k.r, 1.4 * k.r, d)); } return y; };
    const flode = (x, z) => Math.max(...[[-0.3, 1.9], [0.02, -1.4], [0.33, 1.2]].map(([m, v]) => { const u = z + 0.05; return u < 0 ? 0 : topp(x, m + 0.09 * Math.sin(u * 7 * v) + 0.05 * (brus3(u * 9, m) - 0.5), 0.035 + 0.24 * u) * (0.8 + 0.5 * brus3(x * 14, z * 14, 9)); }));
    mark(fig, { r: 0.68, rader: 84, varv: 200, kant: 0.72, hojd: (x, z) => h(x, z) + 0.008 * mjuk(0.3, 0.6, flode(x, z)), ton: (c, x, z, y) => {
      const f = flode(x, z), spr = Math.min(...K.map(k => Math.hypot(x - k.x, z - k.z) / k.r)), b = brus3(x * 26, z * 26, 4);
      blanda(c, 0x6c7050, [0x5d5a4d, 1.4 * (brus3(x * 7, z * 7, 2) - 0.35)], [0x47403a, mjuk(1.6, 0.8, spr)], [0x3d3733, mjuk(0.3, 0.6, f)], [0x9a5638, 0.95 * mjuk(0.62, 0.95, f) * mjuk(0.5, 0.66, b + 0.22 * mjuk(0.3, -0.05, z))], [0xa9603c, mjuk(0.36, 0.2, spr)]);
    } })();
    for (const [k, r, t] of [[1, 0.03, 0.27], [2, 0.022, 0.17], [4, 0.034, 0.37], [5, 0.022, 0.2], [7, 0.032, 0.3], [9, 0.024, 0.19]]) fontan(fig, K[k].x, h(K[k].x, K[k].z), K[k].z, r, t, k * 3.7);
  },

  // Philae: månghörnig kropp av kolfiber på en bottenplatta, solceller utanpå, tre utfällda ben med isskruvar i fötterna, och en antenn. Måtten,
  // sidornas antal och benens leder är valda. Visas stående som vid första nedslaget; den studsade och blev liggande på sidan
  'comet-lander'(fig) {
    const b = new Bygge(), GR = 0x8d8f92, MO = 0x4c4d50, GU = 0x8f7440, r = 0.25, y0 = 0.33, h = 0.27, hor = k => (k + 0.5) / 6 * TV, sida = r; // sexkant: sidan är lika lång som radien
    b.fritt(() => {
      b.svarv([[0, 0], [r * 1.12, 0], [r * 1.12, 0.018], [0, 0.018]], 0, y0 - 0.018, 0, GR, PUTS, { n: 6 }); b.svarv([[r * 0.985, 0], [r * 0.985, h], [0, h]], 0, y0, 0, 0x3a3b3e, PUTS, { n: 6 });
      for (let k = 0; k < 6; k++) b.i(0, 0, 0, k / 6 * TV, () => { b.i(0, 0, r * Math.cos(PI / 6), 0, () => { if (k) solcell(b, sida * 0.93, h * 0.95, y0 + h * 0.025, 6, 6); else { b.lada(sida * 0.93, h * 0.42, 0.004, 0, y0 + h * 0.55, 0, 0x2d3448, GLAS, 0.001); for (let q = 1; q < 6; q++) b.lada(0.0016, h * 0.42, 0.0012, -sida * 0.465 + q * sida * 0.155, y0 + h * 0.55, 0.0026, 0x767c86, PUTS, 0); b.lada(sida * 0.93, h * 0.48, 0.006, 0, y0 + h * 0.03, 0, GU, PLAT, 0.002); b.rad(3, sida * 0.56, (x, q) => b.lada(0.045, 0.05 + 0.02 * (q % 2), 0.035, x, y0 + 0.008, 0.016, q % 2 ? MO : GR, PUTS, 0.004)); } }); });
      b.i(0, y0 + h, 0, 0, () => { b.svarv([[r * 0.93, 0], [r * 0.93, 0.006], [0, 0.006]], 0, 0, 0, 0x2d3448, GLAS, { n: 6 }); for (let k = -3; k <= 3; k++) { const x = k * 0.056, l = 2 * Math.min(r * 0.86, (r * 0.93 - Math.abs(x)) * 1.7); b.lada(0.0018, 0.0012, l * 0.93, x, 0.006, 0, 0x767c86, PUTS, 0); } for (let k = -3; k <= 3; k++) { const z = k * 0.056, l = 2 * (r * 0.93 - Math.abs(z) * 0.577); b.lada(l * 0.97, 0.0012, 0.0018, 0, 0.006, z, 0x767c86, PUTS, 0); } });
      b.stam(0.016, 0.012, 0.03, 0.02, y0 + h + 0.006, -0.02, GR, PLAT, 14); // styrraketen ovanpå
      b.stang([0.13, y0 + h, -0.1], [0.13, y0 + h + 0.085, -0.1], 0.0036, GR, PUTS, 7); b.stam(0.012, 0.012, 0.005, 0.13, y0 + h + 0.084, -0.1, GR, PUTS, 12); // antennen
      b.svarv([[0.05, 0], [0.05, 0.05], [0.036, 0.07], [0.036, 0.09]], 0, y0 - 0.108, 0, MO, PLAT, { n: 18 }); // leden mellan kropp och ben
      for (let k = 0; k < 3; k++) b.i(0, 0, 0, k / 3 * TV + PI / 3, () => { const kn = [0, 0.235, 0.27], fot = [0, 0.03, 0.55]; b.par(e => { b.stang([e * 0.02, y0 - 0.075, 0.04], [e * 0.008, kn[1], kn[2]], 0.0085, GR, PUTS, 9); }); b.stang([0, y0 - 0.1, 0.045], [0, 0.18, 0.345], 0.007, MO, PUTS, 8); b.stang(kn, fot, 0.0095, GR, PUTS, 10); sten(b, 0.028, 0.028, 0.028, 0, kn[1] - 0.014, kn[2], MO, { ojamn: 0, nu: 10, nv: 6, yta: PUTS });
        b.lada(0.13, 0.012, 0.014, 0, 0.03, 0.55, GR, PUTS, 0.003); b.par(e => { b.svarv([[0, 0], [0.019, 0.004], [0.024, 0.02], [0.012, 0.03]], e * 0.056, 0.008, 0.55, MO, PUTS, { n: 16 }); b.svarv([[0.001, 0], [0.006, 0.014], [0.006, 0.02]], e * 0.056, 0, 0.55, GR, PLAT, { n: 10, plan: false }); }); });
    });
    b.klar(fig, 0.35);
  },

  // Vikinglandaren: sexsidig bas med sidor på 1,09 och 0,56 m, tre ben på de korta sidorna, fötter i en triangel med 2,21 m sida, två kraftkällor
  // under vindskydd, två cylindriska kameror, provarm, väderbom och styrbar parabol på en bom. Höjderna, armens läge och färgerna är valda
  'mars-lander'(fig) {
    const b = new Bygge(), m = 0.44, a = 1.09 * m, k = 0.56 * m, la = (a + 2 * k) / (2 * Math.sqrt(3)), sk = (2 * a + k) / (2 * Math.sqrt(3)), F = 2.21 * m / Math.sqrt(3), y0 = 0.17, h = 0.13, y1 = y0 + h, GR = 0x9d9d97, LJ = 0xc3c1b6, MO = 0x4e4e4c, V = 0xb9b5a6;
    const plan = []; for (let i = 0; i < 3; i++) { const v = i / 3 * TV; for (const s of [-1, 1]) plan.push([Math.sin(v) * la + Math.cos(v) * s * a / 2, Math.cos(v) * la - Math.sin(v) * s * a / 2]); } // framsidan är en lång sida
    b.fritt(() => {
      b.prisma(plan, h, y0, GR, PUTS); b.prisma(plan.map(p => p.map(q => q * 1.02)), 0.008, y1, LJ, PUTS); b.prisma(plan.map(p => p.map(q => q * 1.015)), 0.008, y0 - 0.002, MO, PUTS);
      for (let i = 0; i < 3; i++) b.i(0, 0, 0, i / 3 * TV, () => { b.lada(a * 0.86, h * 0.66, 0.003, 0, y0 + h * 0.17, la, V, PUTS, 0.001); b.rad(8, a * 0.78, x => b.par(e => b.lada(0.004, 0.004, 0.003, x, y0 + h * (0.5 + e * 0.27), la + 0.002, MO, PUTS, 0))); // de långa sidorna, med en landningsmotor under var och en
        const zm = la - 0.035; b.svarv([[0.05, 0], [0.056, 0.02], [0.05, 0.036], [0, 0.04]], 0, y0 - 0.075, zm, MO, PLAT, { n: 20, plan: false }); b.svarv([[0, 0.001], [0.05, 0]], 0, y0 - 0.075, zm, MORK, PUTS, { n: 20, plan: false }); for (let q = 0; q < 6; q++) { const v = q / 6 * TV; b.stam(0.011, 0.007, 0.018, Math.sin(v) * 0.031, y0 - 0.088, zm + Math.cos(v) * 0.031, GR, PLAT, 8); } b.stam(0.02, 0.02, 0.04, 0, y0 - 0.038, zm, GR, PLAT, 12); });
      for (let i = 0; i < 3; i++) b.i(0, 0, 0, (i / 3 + 1 / 6) * TV, () => { // benen: ett grovt mittben och två stag, ut från en kort sida
        b.lada(k * 0.8, h * 0.6, 0.02, 0, y0 + h * 0.2, sk, LJ, PUTS, 0.004); b.stang([0, y1 - 0.02, sk + 0.005], [0, 0.045, F], 0.0125, LJ, PUTS, 12); b.par(e => b.stang([e * k * 0.42, y0 + 0.012, sk], [0, 0.062, F - 0.012], 0.0068, GR, PUTS, 9));
        b.svarv([[0, 0], [0.046, 0.002], [0.066, 0.02], [0.062, 0.024], [0.03, 0.022], [0.018, 0.045], [0, 0.05]], 0, 0, F, GR, PUTS, { n: 26, plan: false }); });
      b.par(e => { const x = e * 0.215, z = -0.03; b.svarv([[0.29 * m, 0], [0.29 * m, 0.07], [0.25 * m, 0.13], [0.12 * m, 0.155], [0, 0.158]], x, y1, z, V, PUTS, { n: 26, skala: [0.82, 1] }); b.rad(5, 0.17, q => b.lada(0.003, 0.05, 0.004, x + q * 0.6, y1 + 0.008, z + Math.sqrt(Math.max(0, 1 - (q * 0.6 / (0.29 * m * 0.82)) ** 2)) * 0.29 * m, MO, PUTS, 0)); }); // vindskydden över kraftkällorna
      b.par(e => { const x = e * 0.135, z = la - 0.045; b.stam(0.019, 0.017, 0.13, x, y1, z, LJ, PUTS, 16); b.stam(0.026, 0.026, 0.05, x, y1 + 0.13, z, GR, PUTS, 18); b.stam(0.028, 0.028, 0.006, x, y1 + 0.18, z, LJ, PUTS, 18); b.i(x, y1 + 0.157, z, 0, () => b.lada(0.008, 0.03, 0.006, 0, -0.014, 0.024, MORK, PUTS, 0)); }); // kamerorna
      b.lada(0.055, 0.045, 0.06, 0, y1, la - 0.045, GR, PUTS, 0.004); b.stang([0, y1 + 0.03, la - 0.02], [0.02, y1 - 0.005, la + 0.25], 0.0095, LJ, PLAT, 10); b.i(0.021, y1 - 0.008, la + 0.262, [0.5, 0.05, 0], () => { b.lada(0.03, 0.022, 0.05, 0, -0.011, 0.01, MO, PUTS, 0.003); b.lada(0.026, 0.004, 0.03, 0, -0.012, 0.045, GR, PLAT, 0.001); }); // provarmen med skopan
      const bz = -la + 0.06; b.stam(0.02, 0.018, 0.05, 0.06, y1, bz, GR, PUTS, 14); b.stang([0.06, y1 + 0.04, bz], [0.075, y1 + 0.3, bz - 0.01], 0.01, LJ, PUTS, 10); b.i(0.075, y1 + 0.33, bz + 0.005, [0.95, 0.5, 0], () => { const R = 0.13, p = []; for (let q = 0; q <= 8; q++) p.push([R * q / 8, 0.036 * (q / 8) ** 2]); b.svarv(p, 0, 0, 0, V, PUTS, { n: 36, plan: false }); b.svarv([...p].reverse().map(([r, y]) => [r, y - 0.004]), 0, 0, 0, GR, PUTS, { n: 36, plan: false }); b.stang([0, 0, 0], [0, 0.075, 0], 0.003, MO, PUTS, 6); b.stam(0.012, 0.012, 0.012, 0, 0.07, 0, MO, PUTS, 12); for (let q = 0; q < 3; q++) { const v = q / 3 * TV; b.stang([Math.sin(v) * 0.08, 0.014, Math.cos(v) * 0.08], [0, 0.075, 0], 0.0018, MO, PUTS, 5); } }); // parabolen
      const [vx, vz] = [Math.sin(-TV / 6) * sk, Math.cos(TV / 6) * sk]; b.stang([vx, y1, vz], [vx - 0.1, y1 + 0.17, vz + 0.06], 0.0065, LJ, PUTS, 8); b.stang([vx - 0.1, y1 + 0.17, vz + 0.06], [vx - 0.13, y1 + 0.17, vz + 0.075], 0.005, GR, PUTS, 8); b.par(e => b.stam(0.007, 0.007, 0.022, vx - 0.115 + e * 0.014, y1 + 0.168, vz + 0.068, MO, PUTS, 8)); // väderbommen från ett av benen
      b.stang([-0.05, y1, bz], [-0.05, y1 + 0.13, bz], 0.004, GR, PUTS, 7); b.stam(0.012, 0.012, 0.016, -0.05, y1 + 0.13, bz, LJ, PUTS, 12); // den fasta antennen
    });
    b.klar(fig, 0.35);
  },

  // Dammen i Marib: packad jord med triangulärt tvärsnitt mellan två klippor, sten i ändarna, och utskov och slussar i norra änden. 580 m lång och 4 m hög:
  // höjden är starkt överdriven. Klipporna, stenarbetets form, kanalen och odlingarna är valda
  'earthen-dam'(fig) {
    const b = new Bygge(), JO = 0x9c7f58, ST = 0xb3a58a, MO = 0x85704f, x0 = -0.3, x1 = 0.36, H = 0.17, Z = 0.15;
    const vatten = 0x5f7f82, berg = (x, z) => Math.max(...[[-0.54, 0.21, 0.27, 4], [0.53, 0.23, 0.26, 9]].map(([m, q, h, f]) => { const d = Math.hypot((x - m) * 1.05, z * 0.72) * (1 + 0.5 * (brus3(x * 5 + f, z * 5, 2) - 0.5)); return h * mjuk(q, q * 0.35, d) ** 0.8 * (0.86 + 0.28 * brus3(x * 13, z * 13, f)); }));
    const sjo = (x, z) => 0.1 * mjuk(0.0, -0.03, z) * mjuk(0.62, 0.48, Math.hypot(x, z)), h = (x, z) => Math.max(0.003, sjo(x, z), berg(x, z)); // klipporna, vattnet bakom dammen och marken framför
    mark(fig, { r: 0.68, rader: 76, varv: 180, kant: 0.74, hojd: h, ton: (c, x, z, y) => { const v = mjuk(-0.02, -0.04, z) * mjuk(0.012, 0.002, berg(x, z) - sjo(x, z)); blanda(c, 0xa48c66, [0x8b7450, 1.2 * (brus3(x * 9, z * 9, 2) - 0.4)], [0x7f6a51, mjuk(0.02, 0.08, berg(x, z))], [0x67543f, 0.8 * mjuk(0.5, 0.66, brus3(x * 17, y * 26, z * 17)) * mjuk(0.03, 0.1, berg(x, z))], [vatten, v], [0x7d989a, 0.5 * v * mjuk(0.5, 0.7, brus3(x * 9, z * 30, 3))]); } })();
    skal(b, (u, v) => { const x = mix(-0.24, 0.52, u), d = Math.abs(v * 2 - 1), z = (1 - v * 2) * Z, o = 0.012 * (brus3(x * 14, z * 14, 3) - 0.5); return [x, Math.max(0, (H + 0.006 * Math.sin(x * 9)) * Math.min(1, 1.03 * (1 - d)) + o * (1 - d)), z + o]; }, 80, 26, p => (brus3(p[0] * 9, p[1] * 20, p[2] * 9) > 0.52 ? JO : 0x92754f), PUTS, false);
    b.lada(0.07, H + 0.035, 0.2, x1 + 0.01, 0, -0.01, ST, KVADER, 0.004); b.lada(0.08, 0.012, 0.21, x1 + 0.01, H + 0.032, -0.01, 0xc2b497, KVADER, 0.003); // stenfästet mot klippan i söder
    // Utskovet i norr: tre pelare med två slussöppningar, och kanalen som leder vattnet ut till fälten
    for (const k of [0, 1, 2]) { const x = x0 - 0.075 + k * 0.075; b.lada(0.026, H + 0.045, 0.24, x, 0, 0.01, ST, KVADER, 0.004); b.lada(0.032, 0.01, 0.25, x, H + 0.043, 0.01, 0xc2b497, KVADER, 0.003); }
    for (const k of [0, 1]) { const x = x0 - 0.0375 + k * 0.075; b.lada(0.05, 0.07, 0.03, x, 0, -0.04, ST, KVADER, 0.002); b.fyr([x - 0.025, 0.083, -0.1], [x - 0.025, 0.083, -0.03], [x + 0.025, 0.083, -0.03], [x + 0.025, 0.083, -0.1], vatten, GLAS); b.fyr([x - 0.025, 0.083, -0.03], [x - 0.025, 0.012, 0.12], [x + 0.025, 0.012, 0.12], [x + 0.025, 0.083, -0.03], 0x86a0a0, GLAS); }
    const kan = [[-0.3375, 0.12], [-0.335, 0.24], [-0.27, 0.33], [-0.1, 0.375], [0.12, 0.39], [0.34, 0.375]]; for (let k = 1; k < kan.length; k++) { const [a, c] = [kan[k - 1], kan[k]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), v = Math.atan2(c[0] - a[0], c[1] - a[1]), w = k < 3 ? 0.075 : 0.045; b.i((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, v, () => { b.lada(w, 0.012, l + 0.03, 0, 0, 0, vatten, GLAS, 0); b.par(e => b.lada(0.014, 0.024, l + 0.03, e * w / 2, 0, 0, ST, KVADER, 0.003)); }); }
    for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { const x = -0.17 + k * 0.12 + r * 0.02, z = r ? 0.485 : 0.27, w = 0.104, d = r ? 0.12 : 0.115; b.lada(w, 0.007, d, x, 0, z, k % 2 ? 0x7d6a48 : 0x86724e, PUTS, 0.002); b.rad(5, w * 0.78, (q, i) => { for (let j = 0; j < 5; j++) { const f = r * 50 + k * 9 + i * 3 + j; sten(b, 0.018, 0.012 + 0.008 * brus3(f, 2), 0.02, x + q, 0.005, z + (j - 2) * d * 0.19, (k + r) % 3 ? 0x6b7a4a : 0x87854e, { fro: f, kant: 0.8, ojamn: 0.4, nu: 6, nv: 3, yta: PUTS }); } }); }
    b.klar(fig, -0.5);
  },

  // Bronstrumman från Đông Sơn: sol i mitten, ringar med krigsskepp och fjäderprydda krigare, och grodor ovanpå. Kroppens form och de parvisa
  // handtagen är efter händelsens foto (trumman har inga grodor). Grodornas antal och antalet strålar är valda, och figurerna är bara antydda
  'frog-drum'(fig) {
    const b = new Bygge(), BR = 0x6d6a4e, LJ = 0x8f8860, MO = 0x4b4a39, PA = 0x64735f, R = 0.47, H = 0.66;
    b.svarv([[0.445, 0], [0.45, 0.02], [0.4, 0.1], [0.345, 0.19], [0.32, 0.27], [0.315, 0.36], [0.345, 0.43], [0.43, 0.5], [0.485, 0.565], [0.492, 0.61], [R, H - 0.012]], 0, 0, 0, [PA, PA, BR, BR, BR, BR, BR, BR, BR, BR], PUTS, { n: 72 });
    b.svarv([[R - 0.004, H - 0.016], [R + 0.004, H - 0.006], [R, H], [0, H]], 0, 0, 0, BR, PUTS, { n: 72 });
    const upp = (A, B, C, f) => ((B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]) > 0 ? b.tri(A, B, C, f) : b.tri(A, C, B, f)); // alltid med framsidan uppåt
    const ring = (r, w, f, t = 0.0035) => b.svarv([[r + w, 0], [r + w, t], [r, t], [r, 0]], 0, H, 0, f, PUTS, { n: 72 }); for (const [r, w] of [[0.135, 0.004], [0.147, 0.003], [0.225, 0.004], [0.236, 0.003], [0.33, 0.004], [0.341, 0.003], [0.432, 0.004], [0.445, 0.003]]) ring(r, w, LJ);
    b.svarv([[0.032, 0], [0.026, 0.008], [0, 0.01]], 0, H, 0, LJ, PUTS, { n: 24, plan: false }); for (let k = 0; k < 12; k++) b.i(0, H, 0, k / 12 * TV, () => { for (const e of [-1, 1]) upp([e * 0.014, 0.001, 0.022], [0, 0.007, 0.022], [0, 0.002, 0.126], LJ); }); // solen
    const y = H + 0.0008, plat = (pt, f = LJ) => { const s = THREE.ShapeUtils.triangulateShape(pt.map(p => new THREE.Vector2(...p)), []); for (const t of s) { upp(...t.map(i => [pt[i][0], 0.0022, pt[i][1]]), f); } };
    for (let k = 0; k < 18; k++) b.i(0, y, 0, k / 18 * TV, () => b.i(0, 0, 0.158, 0, () => { plat([[-0.007, 0], [0.007, 0], [0.006, 0.034], [-0.006, 0.034]]); plat([[-0.012, 0.03], [0.004, 0.03], [0.011, 0.062], [-0.004, 0.05], [-0.016, 0.06]]); plat([[0.013, 0.004], [0.0155, 0.004], [0.0155, 0.058], [0.013, 0.058]]); })); // krigare med fjäderskrud och spjut
    for (let k = 0; k < 8; k++) b.i(0, y, 0, (k + 0.5) / 8 * TV, () => b.i(0, 0, 0.25, 0, () => { plat([[-0.075, 0.034], [-0.058, 0.01], [0.058, 0.01], [0.075, 0.036], [0.05, 0.024], [-0.05, 0.024]]); for (let q = -2; q <= 2; q++) plat([[q * 0.02 - 0.0035, 0.026], [q * 0.02 + 0.0035, 0.026], [q * 0.02 + 0.007, 0.062], [q * 0.02 - 0.005, 0.054]]); })); // krigsskeppen
    for (let k = 0; k < 72; k++) b.i(0, y, 0, k / 72 * TV, () => plat([[-0.006, 0.352], [0.006, 0.352], [0, 0.368]])); for (let k = 0; k < 72; k++) b.i(0, y, 0, (k + 0.5) / 72 * TV, () => plat([[-0.006, 0.384], [0.006, 0.384], [0, 0.368]], MO));
    for (const [r, h] of [[0.4905, 0.585], [0.4925, 0.6], [0.4925, 0.612], [0.318, 0.3], [0.317, 0.32], [0.34, 0.205]]) b.svarv([[r - 0.006, -0.002], [r + 0.003, 0.003], [r - 0.006, 0.008]], 0, h, 0, LJ, PUTS, { n: 72 });
    for (const s of [0.5, 1.5]) b.i(0, 0, 0, s * PI, () => b.par(e => { const pk = []; for (let q = 0; q <= 12; q++) { const v = q / 12 * PI; pk.push(new THREE.Vector3(e * 0.026, 0.4 + 0.075 * Math.cos(v), 0.335 + 0.09 * Math.sin(v) + 0.045 * (Math.cos(v) + 1) / 2)); } b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pk), 24, 0.011, 10), BR); })); // två handtag på var sida
    for (let k = 0; k < 4; k++) b.i(0, 0, 0, (k + 0.5) / 4 * TV, () => b.i(0, H, 0.405, PI / 2, () => { // grodorna sitter i en ring, alla åt samma håll
      skal(b, (u, v) => { const a = u * TV, t = v * PI, w = Math.sin(t) ** 0.8, z = -Math.cos(t) * 0.066; return [Math.sin(a) * w * (0.034 - 0.1 * Math.max(0, z)), 0.036 + 0.3 * z + Math.cos(a) * w * (0.026 - 0.12 * Math.max(0, z)), z]; }, 16, 12, 0x7f7a55, PUTS);
      b.par(e => { sten(b, 0.017, 0.017, 0.017, e * 0.02, 0.066, 0.04, LJ, { ojamn: 0, nu: 8, nv: 5, yta: PUTS }); const kn = [e * 0.06, 0.04, -0.012]; b.stang([e * 0.024, 0.024, -0.045], kn, 0.0105, 0x7f7a55, PUTS, 7); b.stang(kn, [e * 0.048, 0.003, -0.052], 0.0075, 0x7f7a55, PUTS, 7); b.stang([e * 0.048, 0.004, -0.052], [e * 0.058, 0.004, -0.02], 0.006, 0x7f7a55, PUTS, 6); b.stang([e * 0.022, 0.04, 0.03], [e * 0.045, 0.004, 0.045], 0.0075, 0x7f7a55, PUTS, 7); }); }));
    b.klar(fig, 0.4);
  },

  // Den befjädrade ormens tempel: sex avsatser i talud-tablero, med ormhuvuden och fyrkantiga huvuden om vartannat, ormkroppar i relief och snäckor mot blå
  // botten. Trappan med huvuden på sidomurarna är efter händelsens foto. Höjden mot bredden och antalet huvuden är valda. Adosadan kom senare och är inte med
  *'serpent-head-pyramid'(fig) { // byggs en avsats i taget, så att kartan inte hackar
    const b = new Bygge(), n = 6, S = 0x9c8b73, LJ = 0xb5a58b, MO = 0x7a6b57, BL = 0x5f7480, W = 1.1, dh = 0.074, inn = 0.078, tb = 0.17, st = n * dh;
    for (let k = 0; k < n; k++) {
      yield; const w = W - 2 * k * inn, y = k * dh, w1 = w - 0.034, r = q => q * Math.SQRT1_2; b.svarv([[r(w), 0], [r(w1), dh * 0.36], [0, dh * 0.36]], 0, y, 0, MO, KVADER, { n: 4 }); b.lada(w1 - 0.006, dh * 0.64, w1 - 0.006, 0, y + dh * 0.36, 0, BL, PUTS, 0.001); // den sluttande foten och det lodräta fältet
      sidor(b, s => { const z = w1 / 2; b.lada(w1 + 0.012, 0.009, 0.014, 0, y + dh * 0.36, z, LJ, KVADER, 0.002); b.lada(w1 + 0.012, 0.01, 0.014, 0, y + dh - 0.01, z, LJ, KVADER, 0.002); b.par(e => b.lada(0.012, dh * 0.64, 0.012, e * (w1 / 2 - 0.002), y + dh * 0.36, z, LJ, KVADER, 0.002));
        const fri = s ? 0 : tb / 2 + 0.03, half = w1 / 2 - 0.03, m = Math.max(1, Math.round((half - fri) / 0.112)); b.par(e => { for (let i = 0; i < m; i++) { const x = e * mix(fri, half, (i + 0.5) / m); b.i(x, y + dh * 0.5, z - 0.003, 0, () => (i % 2 ? ringhuvud(b, 0.043) : ormhuvud(b, 0.043)));
          if (i) { const xa = e * mix(fri, half, (i - 0.5) / m); let f = null; for (let q = 0; q <= 5; q++) { const p = [mix(xa, x, q / 5), y + dh * 0.44 + 0.004 * Math.sin(q * 2.2), z]; if (f) b.stang(f, p, 0.0035, S, PUTS, 5); f = p; } sten(b, 0.012, 0.008, 0.006, (xa + x) / 2, y + dh * 0.72, z, 0xc9bda6, { fro: i + k * 5, nu: 7, nv: 4, yta: PUTS }); } } }); }); // ormkroppen under huvudena, och en snäcka
      b.lada(w1 + 0.006, 0.003, w1 + 0.006, 0, y + dh - 0.002, 0, S, KVADER, 0.001);
    }
    yield; const lut = inn / dh, z0 = W / 2 + 0.066, steg = 42; for (let k = 0; k < steg; k++) { const y = st * k / steg; b.lada(tb, st / steg, 0.13, 0, y, z0 - y * lut - 0.065, k % 2 ? LJ : S, PUTS, 0.0008); }
    b.par(e => { for (let k = 0; k < 24; k++) { const y = st * k / 24; b.lada(0.024, st / 24 + 0.012, 0.14, e * (tb / 2 + 0.012), y, z0 - y * lut - 0.062, S, KVADER, 0.001); } for (let k = 0; k < n; k++) b.i(e * (tb / 2 + 0.012), (k + 0.42) * dh, z0 - (k + 0.42) * dh * lut + 0.004, 0, () => ormhuvud(b, 0.043)); });
    yield; b.klar(fig, 0.5);
  },
};
