// Moskéer, kyrkor och mausoleer i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellen i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Skrift och heliga motiv återges inte, bara ytornas färg och indelning.
import { Bygge, PUTS, KVADER, TEGEL, PLAT, PANNOR, TRA, BERG, KAKEL, MARMOR } from './figurer-murverk.js';
import { kolonn, lerkropp, skal, sten, stenmur, trappa, valvbage } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const GULD = 0xb0914f, PI = Math.PI;

/** Lökkupol med färg och relief i fält: falt(u, v) ger färgen, relief(u, v) hur mycket ytan står ut. */
function lok(b, x, y, z, r, falt, relief = () => 0, nu = 56) {
  const pr = [[0.72, 0], [0.86, 0.1], [1, 0.32], [1.02, 0.45], [0.94, 0.66], [0.74, 0.9], [0.48, 1.12], [0.26, 1.32], [0.1, 1.52], [0.03, 1.68]], nv = 18;
  const vid = v => { const q = v * (pr.length - 1), k = Math.min(pr.length - 2, Math.floor(q)), t = q - k; return [0, 1].map(j => pr[k][j] + (pr[k + 1][j] - pr[k][j]) * t); };
  b.i(x, y, z, 0, () => skal(b, (u, v) => { const [q, h] = vid(v), a = u * PI * 2, m = r * q * (1 + relief(u, v)); return [Math.sin(a) * m, h * r, Math.cos(a) * m]; }, nu, nv, p => falt((Math.atan2(p[0], p[2]) / (2 * PI) + 1) % 1, p[1] / r / 1.68), PLAT));
  b.fritt(() => { b.svarv([[r * 0.09, 0], [r * 0.12, r * 0.06], [r * 0.03, r * 0.14], [r * 0.03, r * 0.5], [0, r * 0.52]], x, y + r * 1.64, z, GULD, PLAT, { n: 8, plan: false }); b.lada(r * 0.26, r * 0.04, r * 0.04, x, y + r * 1.98, z, GULD, PLAT, 0); });
}
/** Korta bjälkar som sticker ut ur en lervägg i planet z = 0. */
const toron = (b, x, y, l = 0.02, r = 0.0032) => b.fritt(() => b.stang([x, y, -0.012], [x, y, l], r, 0x6d543a, TRA, 5));

export const byggnaderHeligt = {
  // Moskén i Córdoba 785–787: en öppnad bit av bönehallen. Rader av återanvända kolonner bär två våningar bågar: en hästskobåge underst och en rundbåge överst,
  // under ett plant tak av trä. Utbyggnaderna, minareten och katedralen kom senare
  'arch-hall'(fig) {
    const b = new Bygge(), V = 0xd8c8a8, R = 0xa65a44, PUT = 0xcdbd9f, TR = 0x7a5b3e, KOL = [0x9d8f86, 0x8c7f80, 0xb3a28c, 0x7f7d78], bay = 0.25, hk = 0.27, rad = [0.3, 0.03, -0.24];
    b.lada(1.14, 0.014, 0.92, 0, 0, -0.03, 0xb5a78c, KVADER, 0.004);
    rad.forEach((z, q) => {
      for (let k = 0; k < 5; k++) { const x = (k - 2) * bay; b.i(0, 0, 0, 0, () => kolonn(b, x, 0.012, z, hk, 0.0165, KOL[(k + q * 2) % 4], 'korintisk', 14, MARMOR)); b.lada(0.052, 0.022, 0.056, x, 0.282, z, V, PUTS, 0.004); b.lada(0.04, 0.2, 0.046, x, 0.302, z, PUT, PUTS, 0.002); b.lada(0.056, 0.012, 0.06, x, 0.488, z, V, PUTS, 0.004); }
      for (let k = 0; k < 4; k++) {
        const x = (k - 1.5) * bay; valvbage(b, x, 0.352, 0.088, 0.125, z, 0.04, 17, i => (i % 2 ? R : V), { over: 0.42 });
        valvbage(b, x, 0.505, 0.094, 0.1245, z, 0.056, 17, i => (i % 2 ? R : V));
        b.i(x, 0.5, z, 0, () => { const p = [[-0.125, 0.005]]; for (let i = 0; i <= 14; i++) { const a = PI - PI * i / 14; p.push([Math.cos(a) * 0.1235, 0.005 + Math.sin(a) * 0.1235]); } p.push([0.125, 0.005], [0.125, 0.165], [-0.125, 0.165]); b.skiva(p, 0.05, -0.025, PUT, PUTS); });
      }
      b.lada(1.06, 0.012, 0.064, 0, 0.665, z, V, PUTS, 0.003);
    });
    b.lada(1.14, 0.69, 0.045, 0, 0, -0.465, 0xb9a27c, KVADER, 0.003); b.lada(0.045, 0.69, 0.32, -0.55, 0, -0.3, 0xb9a27c, KVADER, 0.003); // muren bakom och en bit av sidan
    for (let k = 0; k < 15; k++) b.lada(0.022, 0.026, 0.5, -0.49 + k * 0.07, 0.677, -0.22, TR, TRA, 0.002); b.lada(1.1, 0.012, 0.42, 0, 0.703, -0.26, TR, TRA, 0.002); // bjälktaket, avbrutet framtill
    b.klar(fig);
  },

  // Buranatornet: 25 m står kvar av ursprungliga 45 m. Åttkantig fot med nischer och ett rör av tegel som smalnar av, med mönstermurade band
  'brick-minaret'(fig) {
    const b = new Bygge(), S = 0.042, T = 0xa9785a, LJ = 0xb98a69, MO = 0x966648, h0 = 0.045, h1 = 6.2 * S, H = 25 * S;
    b.lada(0.66, h0, 0.66, 0, 0, 0, 0xb0a28e, KVADER, 0.005); b.svarv([[0.257, 0], [0.252, h1], [0.262, h1 + 0.004], [0.262, h1 + 0.016], [0, h1 + 0.016]], 0, h0, 0, T, TEGEL, { n: 8 });
    b.runt(8, () => b.i(0, h0, 0.2355, 0, () => { b.lada(0.142, 0.21, 0.007, 0, 0.022, 0, LJ, TEGEL, 0.002); b.i(0, 0.032, 0.0036, 0, () => { b.fonster(0, 0, 0.086, 0.17, { form: 'spets', farg: T, karm: 0.012, ut: 0.007, ruta: MO, yta: TEGEL }); for (let j = 0; j < 7; j++) for (let k = 0; k < 4; k++) b.lada(0.012, 0.009, 0.004, (k - 1.5) * 0.019 + (j % 2 ? 0.005 : -0.005), 0.012 + j * 0.017, 0.001, LJ, PUTS, 0.001); }); }));
    const r = y => 0.215 - 0.073 * (y - h0 - h1) / (H - h1), y0 = h0 + h1 + 0.016, y1 = h0 + H; b.svarv([[r(y0), 0], [r(y1), y1 - y0], [r(y1) - 0.03, y1 - y0 + 0.004], [r(y1) - 0.03, y1 - y0 - 0.05], [0, y1 - y0 - 0.05]], 0, y0, 0, T, TEGEL, { n: 48, plan: false });
    for (let q = 0; q < 6; q++) { // mönstermurade band
      const a = y0 + 0.045 + q * 0.118, h = 0.062; for (const e of [-0.004, h]) b.svarv([[r(a + e), 0], [r(a + e) + 0.0045, 0.0015], [r(a + e) + 0.0045, 0.0045], [r(a + e), 0.006]], 0, a + e, 0, LJ, PUTS, { n: 48, plan: false });
      for (let j = 0; j < 4; j++) { const y = a + 0.006 + j * 0.0145; b.runt(30, () => b.lada(j % 2 ? 0.024 : 0.015, 0.0085, 0.006, 0, y, r(y) + 0.001, j % 2 ? LJ : MO, PUTS, 0), j % 2 ? PI / 30 : 0); }
    }
    b.klar(fig);
  },

  // Stora moskén i Kilwa, den norra hallen: sexton fack på nio pelare, plant tak, murar av korallsten och en bönenisch som syns utvändigt. Den främre delen av taket
  // är borttagen så att pelarna syns. Den stora södra utbyggnaden med kupoler kom på 1200- och 1300-talen
  'coral-prayer-hall'(fig) {
    const b = new Bygge(), K = 0xb0a48e, LJ = 0xc2b69f, MO = 0x978b76, W = 1.12, D = 0.84, H = 0.3, t = 0.055;
    b.lada(W - 0.04, 0.012, D - 0.04, 0, 0, 0, 0xc0b59f, PUTS, 0.002);
    /** Vägg i planet z = 0 med portar i xs. */
    const vagg = (l, xs, h = H) => { const hal = xs.map(x => { const p = []; for (let i = 0; i <= 12; i++) { const a = PI * i / 12; p.push([x + Math.cos(a) * 0.042, 0.155 + Math.sin(a) * 0.06]); } p.push([x - 0.042, 0.002], [x + 0.042, 0.002]); return p; }); b.skiva([[-l / 2, 0], [l / 2, 0], [l / 2, h], [-l / 2, h]], t, -t / 2, K, KVADER, hal); xs.forEach(x => b.lada(0.11, 0.014, t + 0.012, x, 0.224, 0, LJ, PUTS, 0.003)); };
    b.i(0, 0, D / 2, 0, () => vagg(W, [-0.4, -0.135, 0.135, 0.4])); b.par(s => b.i(s * (W / 2 - t / 2), 0, 0, s * PI / 2, () => vagg(D - t, [-0.2, 0.2]))); b.i(0, 0, -D / 2, PI, () => { vagg(W, []); b.svarv([[0.075, 0], [0.075, 0.2], [0.055, 0.235], [0, 0.25]], 0, 0, t / 2, K, KVADER, { n: 14, plan: false, fran: -PI / 2, varv: PI }); });
    for (let k = 0; k < 46; k++) { const s = k / 46 * 2 * (W + D), [x, z, v] = s < W ? [s - W / 2, D / 2, 0] : s < W + D ? [W / 2 - t / 2, D / 2 - (s - W), PI / 2] : s < 2 * W + D ? [W / 2 - (s - W - D), -D / 2, 0] : [-W / 2 + t / 2, -D / 2 + (s - 2 * W - D), PI / 2]; sten(b, 0.088, 0.02 + 0.012 * brus3(k * 2.1, 3), t * 1.04, x, H - 0.008, z, k % 3 ? K : MO, { vrid: v, fro: k, kant: 0.35, nu: 9, nv: 4 }); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = (i - 1) * 0.265, z = (j - 1) * 0.195; b.svarv([[0.026, 0], [0.026, 0.225], [0.034, 0.23], [0.034, 0.246]], x, 0.01, z, LJ, PUTS, { n: 8 }); }
    for (let j = 0; j < 3; j++) b.lada(W - 0.08, 0.022, 0.034, 0, 0.255, (j - 1) * 0.195, 0x7d6246, TRA, 0.003); // tvärbjälkar av trä
    b.fritt(() => { for (let k = 0; k < 19; k++) b.lada(0.016, 0.014, k % 3 ? 0.42 : 0.52, -0.5 + k * 0.0555, 0.276, k % 3 ? -0.19 : -0.14, 0x7d6246, TRA, 0.002); }); b.lada(W - 0.09, 0.03, 0.37, 0, 0.289, -0.205, LJ, PUTS, 0.008);
    b.klar(fig);
  },

  // Djinguereber i Timbuktu: lera, halm och trä. Den stora minareten är en avsmalnande fyrkant med rader av bjälkar som sticker ut och en rundad topp, bland låga längor
  // med platta tak och inre gårdar
  'mud-minaret'(fig) {
    const b = new Bygge(), L = 0xb99a71, LJ = 0xc6a97f, MO = 0xa58761, g = { nu: 32, nv: 9 }, langa = (w, h, d, x, z, f = L, o = {}) => lerkropp(b, w, h, d, x, 0, z, f, { smal: 0.04, kant: 0.16, rund: 0.1, ojamn: 0.02, fro: w * 9 + x, ...g, ...o });
    langa(1.2, 0.2, 0.3, 0, -0.32); langa(0.26, 0.2, 0.86, -0.47, 0, LJ); langa(0.24, 0.19, 0.5, 0.49, -0.14, LJ); langa(0.5, 0.215, 0.24, 0.1, -0.12, L); langa(1.2, 0.12, 0.05, 0, 0.42, MO); langa(0.05, 0.12, 0.34, 0.585, 0.26, MO); // längor och gårdsmur
    const tx = 0.1, tz = -0.12, hy = 0.19, H = 0.62, W = 0.33, sid = y => (W / 2) * (1 - 0.52 * (y / H) * 0.93); lerkropp(b, W, H, W, tx, hy, tz, LJ, { smal: 0.52, kant: 0.2, ojamn: 0.03, rund: 0.05, nu: 44, nv: 16, fro: 4 });
    b.i(tx, hy, tz, 0, () => b.runt(4, k => { for (let r = 0; r < 7; r++) { const y = 0.1 + r * 0.072, s = sid(y), n = r < 3 ? 5 : r < 5 ? 4 : 3; b.i(0, 0, s, 0, () => b.rad(n, s * 1.35, x => toron(b, x, y, 0.028, 0.0045))); } if (!k) b.i(0, 0.03, sid(0.05) + 0.004, -0.12, () => b.fonster(0, 0, 0.045, 0.1, { farg: LJ, karm: 0.008 })); }));
    b.i(tx, hy + H - 0.02, tz, 0, () => { b.runt(4, () => lerkropp(b, 0.04, 0.075, 0.04, 0.056, 0, 0.056, L, { smal: 0.5, kant: 0.9, rund: 0.4, nu: 12, nv: 7 })); lerkropp(b, 0.1, 0.17, 0.1, 0, 0, 0, LJ, { smal: 0.35, kant: 0.8, rund: 0.4, nu: 20, nv: 9 }); });
    lerkropp(b, 0.14, 0.24, 0.14, -0.47, 0.18, 0.3, L, { smal: 0.45, kant: 0.5, rund: 0.25, nu: 24, nv: 10 }); b.i(-0.47, 0.18, 0.3, 0, () => b.runt(4, () => { for (const y of [0.07, 0.13]) b.i(0, 0, 0.066 - y * 0.2, 0, () => b.rad(2, 0.05, x => toron(b, x, y))); })); // den mindre minareten
    b.i(0, 0, 0.0, 0, () => { b.i(0.1, 0.0, 0.004, 0, () => b.par(s => b.fonster(s * 0.12, 0, 0.055, 0.125, { form: 'rak', farg: 0x7a6044, karm: 0.007, ruta: 0x5a4632, yta: TRA }))); b.i(-0.336, 0, 0.12, PI / 2, () => b.rad(4, 0.4, x => b.fonster(x, 0, 0.055, 0.12, { farg: LJ, karm: 0.007 }))); });
    for (let k = 0; k < 11; k++) lerkropp(b, 0.045, 0.05, 0.04, -0.5 + k * 0.1, 0.19, -0.18 + (k === 2 ? 0.02 : 0), L, { smal: 0.5, kant: 0.8, rund: 0.5, nu: 10, nv: 6, fro: k });
    trappa(b, 0.07, 0.19, 0.24, 9, 0.29, 0, 0.21, LJ, PUTS); // yttertrappan upp till taket
    b.klar(fig);
  },

  // Stora moskén i Djenné, som den står sedan 1907: plattform på 3 m, bönehall 26 × 50 m och gård 20 × 46 m bakom. Östra väggen har tre torn, det mittersta 16 m,
  // arton strävpelare med tinnar och buntar av palmkvistar
  'mud-mosque'(fig) {
    const b = new Bygge(), S = 0.0195, L = 0xb3906a, LJ = 0xc09d76, MO = 0x9f7e5a, py = 3 * S, W = 50 * S, HV = 10.5 * S, zf = 0.3, D = 26 * S;
    lerkropp(b, 1.22, py, 1.12, 0, 0, 0, MO, { smal: 0.02, kant: 0.12, rund: 0.15, ojamn: 0.01, nu: 60, nv: 6 });
    const bygg = (w, h, d, x, z, f = L, o = {}) => lerkropp(b, w, h, d, x, py - 0.004, z, f, { smal: 0.03, kant: 0.12, rund: 0.05, ojamn: 0.012, nu: 40, nv: 8, fro: x + z * 3, ...o });
    bygg(W, HV * 0.9, D, 0, zf - D / 2); bygg(0.09, HV * 0.62, 20 * S, -W / 2 + 0.06, zf - D - 10 * S + 0.02); bygg(0.09, HV * 0.62, 20 * S, W / 2 - 0.06, zf - D - 10 * S + 0.02); bygg(W * 0.97, HV * 0.62, 0.09, 0, zf - D - 20 * S + 0.03); // hallen och galleriet kring gården
    const tinne = (x, y, z, r, h) => lerkropp(b, r * 2, h, r * 2, x, y, z, LJ, { smal: 0.55, kant: 0.9, rund: 0.35, ojamn: 0.02, nu: 10, nv: 7, fro: x * 7 });
    const torn = [[0, 0.165, 13.2 * S], [-0.325, 0.13, 11.6 * S], [0.325, 0.13, 11.6 * S]];
    for (let k = 0; k < 18; k++) { const x = (k - 8.5) / 17 * (W - 0.03); if (torn.some(([a, w]) => Math.abs(x - a) < w / 2 + 0.008)) continue; lerkropp(b, 0.03, HV * 0.95, 0.045, x, py, zf + 0.004, LJ, { smal: 0.12, kant: 0.6, rund: 0.06, nu: 12, nv: 7, fro: k }); tinne(x, py + HV * 0.88, zf + 0.002, 0.0165, 0.07); for (const y of [0.3, 0.52, 0.74]) b.i(x, py + HV * y, zf + 0.018, 0, () => toron(b, 0, 0, 0.02)); }
    for (const [x, w, h] of torn) { // tornen framför bönenischerna
      lerkropp(b, w, h, 0.13, x, py, zf + 0.012, LJ, { smal: 0.22, kant: 0.18, rund: 0.05, nu: 32, nv: 12, fro: x + 2 }); b.i(x, py, zf + 0.012, 0, () => { for (let r = 0; r < 7; r++) { const y = h * (0.2 + r * 0.115); b.i(0, 0, 0.065 * (1 - 0.21 * y / h), 0, () => b.rad(r % 2 ? 4 : 5, w * 0.62 * (1 - 0.2 * y / h), q => (x || y > h * 0.5 || Math.abs(q) > 0.03) && toron(b, q, y, 0.024))); } b.par(s => tinne(s * w * 0.31, h * 0.93, 0.01, 0.02, 0.05));
        lerkropp(b, w * 0.42, 0.115, 0.07, 0, h * 0.93, 0, LJ, { smal: 0.72, kant: 0.8, rund: 0.25, nu: 16, nv: 9 }); b.fritt(() => { b.par(s => b.stang([0, h * 0.93 + 0.055, 0], [s * 0.034, h * 0.93 + 0.055, 0.004], 0.003, 0x6d543a, TRA, 5)); }); b.svarv([[0, 0], [0.007, 0.004], [0.008, 0.012], [0, 0.024]], 0, h * 0.93 + 0.111, 0, 0xddd3bf, PUTS, { n: 10, plan: false }); }); // spiran med strutsägget
      b.i(x, py, zf + 0.077, -0.06, () => b.skiva([[-0.016, h * 0.12], [0.016, h * 0.12], [0.014, h * 0.55], [0, h * 0.6], [-0.014, h * 0.55]], 0.002, -0.003, MO, PUTS));
    }
    for (const s of [-1, 1]) b.i(s * W / 2, 0, zf - D / 2, s * PI / 2, () => { b.rad(7, D * 0.88, x => { lerkropp(b, 0.03, HV * 0.92, 0.04, x, py, 0, LJ, { smal: 0.12, kant: 0.6, rund: 0.06, nu: 12, nv: 7 }); tinne(x, py + HV * 0.85, 0, 0.0155, 0.06); for (const y of [0.4, 0.68]) b.i(x, py + HV * y, 0.016, 0, () => toron(b, 0, 0, 0.018)); }); });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) b.svarv([[0.007, 0], [0.007, 0.006], [0, 0.009]], (i - 4) * 0.1, py + HV * 0.895, zf - D * 0.2 - j * 0.075, MO, PUTS, { n: 8, plan: false }); // lufthålen i taket med lock
    for (let k = 0; k < 26; k++) { const x = -0.59 + k * 0.047; if (Math.abs(x) > 0.09) tinne(x, py * 0.9, 0.54, 0.014, 0.038); } trappa(b, 0.12, py, 0.09, 6, 0, 0, 0.64, L, PUTS); b.par(s => tinne(s * 0.085, py * 0.5, 0.565, 0.026, 0.085));
    b.klar(fig);
  },

  // Domkyrkan i Florens: kupolen spänner över 44 m och börjar 52 m upp, hela höjden är 114,5 m. Dubbla skal av tegel med åtta vita ribbor. Långhuset (153 m) är avkortat
  'octagon-dome'(fig) {
    const b = new Bygge(), S = 0.0104, V = 0xd9d1c1, G = 0x6d7a6c, TAK = 0xa9654a, RI = 0xddd5c6, x0 = 0.17, A = PI / 8;
    /** Marmorfält: vit yta med smala gröna ramar i planet z = 0. */
    const falt = (w, h, x, y) => { const t = 0.0042; for (const e of [y, y + h - t]) b.lada(w, t, 0.002, x, e, 0, G, PUTS, 0); b.par(s => b.lada(t, h, 0.002, x + s * (w - t) / 2, y, 0, G, PUTS, 0)); };
    const attkant = (r, h, x, y, z, n = 3) => { b.i(x, y, z, 0, () => { b.svarv([[r, 0], [r, h], [0, h]], 0, 0, 0, V, MARMOR, { n: 8 }); b.svarv([[r + 0.004, 0], [r + 0.011, 0.006], [r + 0.011, 0.013], [r, 0.014]], 0, h - 0.013, 0, V, PUTS, { n: 8 }); b.runt(8, () => b.i(0, 0, r * Math.cos(A) + 0.0012, 0, () => { const l = r * Math.sin(A) * 2; for (let k = 0; k < n; k++) falt(l * 0.88 / n - 0.004, h * 0.4, (k - (n - 1) / 2) * l * 0.9 / n, h * 0.06); for (let k = 0; k < n; k++) falt(l * 0.88 / n - 0.004, h * 0.36, (k - (n - 1) / 2) * l * 0.9 / n, h * 0.51); })); }); };
    const kors = [[0.27, 0, PI / 2], [0, 0.27, 0], [0, -0.27, PI]];
    attkant(0.275, 52 * S * 0.8, x0, 0, 0, 3); // vierungen
    for (const [dx, dz, v] of kors) b.i(x0 + dx * 0.98, 0, dz * 0.98, v, () => { // tre absider med halvkupoler
      attkant(0.2, 0.275, 0, 0, 0, 2); b.svarv([[0.2, 0], [0.13, 0.035], [0.13, 0.075]], 0, 0.27, 0, TAK, PANNOR, { n: 8 }); b.svarv([[0.138, 0], [0.13, 0.04], [0.105, 0.078], [0.062, 0.107], [0, 0.12]], 0, 0.34, 0, TAK, PANNOR, { n: 8 });
      for (const w of [-1, 0, 1]) b.i(0, 0, 0, w * PI / 4, () => b.i(0, 0.045, 0.186, 0, () => b.fonster(0, 0, 0.026, 0.135, { form: 'spets', farg: V, karm: 0.009, ut: 0.007 })));
    });
    for (const s of [-1, 1]) b.i(x0, 0, 0, s * PI / 4, () => b.svarv([[0.075, 0], [0.075, 0.33], [0.083, 0.335], [0.083, 0.345], [0.05, 0.385], [0, 0.395]], 0, 0, 0.275, V, MARMOR, { n: 20, plan: false })); // de små utbyggnaderna mellan absiderna
    const yt = 0.42, ht = 52 * S - yt + 0.03; b.i(x0, yt, 0, 0, () => { b.svarv([[0.283, 0], [0.283, ht], [0.297, ht + 0.006], [0.297, ht + 0.02], [0.27, ht + 0.02]], 0, 0, 0, V, MARMOR, { n: 8 }); b.runt(8, () => b.i(0, 0, 0.283 * Math.cos(A) + 0.0012, 0, () => { falt(0.196, ht * 0.86, 0, ht * 0.07); b.svarv([[0.04, 0], [0.04, 0.007], [0.028, 0.007], [0.028, 0.001]], 0, 0, 0, V, PUTS, { n: 4 }); b.i(0, ht * 0.5, 0, [PI / 2, 0, 0], () => { b.svarv([[0.044, -0.002], [0.044, 0.008], [0.031, 0.009], [0.031, 0.002]], 0, 0, 0, V, PUTS, { n: 28, plan: false }); b.svarv([[0.031, 0.002], [0, 0.002]], 0, 0, 0, 0x2f2b27, PUTS, { n: 20, plan: false }); }); })); });
    const yk = yt + ht + 0.02, RK = 0.274, HK = 0.352, pr = []; for (let k = 0; k <= 12; k++) { const t = k / 12, a = t * 1.07; pr.push([RK * ((Math.cos(a) * 1.72 - 0.72) * 1), HK * Math.sin(a) / Math.sin(1.07)]); } pr[12][0] = Math.max(pr[12][0], 0.028);
    b.svarv(pr, x0, yk, 0, TAK, PANNOR, { n: 8 }); // den spetsiga åttakantiga kupolen
    b.i(x0, yk, 0, 0, () => b.runt(8, () => { for (let k = 0; k < 12; k++) b.stang([0, pr[k][1], pr[k][0]], [0, pr[k + 1][1], pr[k + 1][0]], 0.0092 - k * 0.0003, RI, PUTS, 6); }, A));
    b.i(x0, yk + HK, 0, 0, () => { b.svarv([[0.052, -0.012], [0.052, 0.008], [0.026, 0.009], [0.026, 0.075], [0.034, 0.08], [0.034, 0.086], [0.022, 0.09], [0.004, 0.135], [0, 0.136]], 0, 0, 0, RI, MARMOR, { n: 8 }); b.runt(8, () => { b.i(0, 0.012, 0.0242, 0, () => b.fonster(0, 0, 0.0115, 0.055, { karm: 0, farg: RI })); }); b.runt(8, () => b.skiva([[0.024, 0.006], [0.048, 0.006], [0.046, 0.034], [0.03, 0.062], [0.024, 0.064]], 0.006, -0.003, RI, PUTS), A); b.svarv([[0, 0], [0.009, 0.004], [0.012, 0.012], [0.009, 0.02], [0, 0.024]], 0, 0.133, 0, GULD, PLAT, { n: 14, plan: false }); }); // lanterninen
    const xl = x0 - 0.245 - 0.27, L = 0.56; // långhuset med sidoskepp
    b.gavelhus(L, 0.4, 0.215, 0.05, xl, 0, 0, V, MARMOR, TAK, PANNOR, 0.008); b.lada(L, 0.27, 0.42, xl, 0, 0, V, MARMOR, 0.002); b.par(s => { b.fyr(...(s > 0 ? [[xl - L / 2, 0.268, 0.216], [xl + L / 2, 0.268, 0.216], [xl + L / 2, 0.312, 0.105], [xl - L / 2, 0.312, 0.105]] : [[xl + L / 2, 0.268, -0.216], [xl - L / 2, 0.268, -0.216], [xl - L / 2, 0.312, -0.105], [xl + L / 2, 0.312, -0.105]]), TAK, PANNOR); b.lada(L, 0.012, 0.014, xl, 0.262, s * 0.212, V, PUTS, 0.003); });
    b.par(s => b.i(xl, 0, s * 0.2105, s > 0 ? 0 : PI, () => { b.rad(4, L * 0.76, x => { b.fonster(x, 0.06, 0.028, 0.15, { form: 'spets', farg: V, karm: 0.009, ut: 0.006 }); }); b.rad(5, L * 0.96, x => b.lada(0.022, 0.262, 0.012, x, 0, 0, V, MARMOR, 0.002)); b.rad(8, L * 0.84, x => falt(0.05, 0.036, x, 0.215)); })); b.par(s => b.i(xl, 0.345, s * 0.109, s > 0 ? 0 : PI, () => b.rad(4, L * 0.76, x => b.i(x, 0.018, 0, [PI / 2, 0, 0], () => b.svarv([[0.02, 0], [0.02, 0.005], [0.013, 0.006], [0.013, 0.002], [0, 0.002]], 0, 0, 0, V, PUTS, { n: 18, plan: false })))));
    b.i(xl - L / 2 - 0.001, 0, 0, -PI / 2, () => { b.lada(0.42, 0.275, 0.012, 0, 0, 0, V, MARMOR, 0.002); b.lada(0.215, 0.4, 0.014, 0, 0, 0, V, MARMOR, 0.002); b.i(0, 0, 0.0075, 0, () => { b.fonster(0, 0, 0.055, 0.15, { form: 'spets', farg: V, karm: 0.012 }); b.par(s => b.fonster(s * 0.15, 0, 0.038, 0.11, { form: 'spets', farg: V, karm: 0.01 })); }); });
    b.klar(fig);
  },

  // Vasilijkatedralen: nio kyrkor på en gemensam grund. Den mittersta har tältspira, de fyra i väderstrecken är åttakantiga och de fyra i hörnen är mindre. Rött tegel
  // och vit sten. Kupolernas färger är från 1848
  'onion-dome-cathedral'(fig) {
    const b = new Bygge(), T = 0xa2543f, V = 0xd8cfbe, GR = 0x5f7a5c, BL = 0x5b7f9c, GU = 0xb39a55, RO = 0x9c4e40, VI = 0xd4cdbd;
    /** Kyrktorn med åtta sidor, blindbågar, krans av små gavlar och tambur. */
    const torn = (x, z, r, h, rk, falt, relief) => b.i(x, 0.15, z, 0, () => {
      b.svarv([[r, 0], [r, h * 0.62], [r * 1.09, h * 0.63], [r * 1.09, h * 0.655], [r * 0.98, h * 0.66]], 0, 0, 0, T, TEGEL, { n: 8 }); b.runt(8, () => b.i(0, 0, r * 0.924, 0, () => { b.fonster(0, h * 0.12, r * 0.34, h * 0.36, { farg: V, karm: r * 0.07, ruta: 0x4a3a33 }); b.par(s => b.lada(r * 0.07, h * 0.62, r * 0.05, s * r * 0.35, 0, 0, V, PUTS, 0.001)); }));
      for (const [k, q] of [[0, 1], [1, 0.8]]) b.runt(8, () => b.i(0, h * (0.655 + k * 0.075), r * q * 0.86, 0, () => { const w = r * 0.4 * q, p = [[-w, 0], [w, 0]]; for (let i = 0; i <= 8; i++) { const a = PI * i / 8; p.push([Math.cos(a) * w, Math.sin(a) * w * 0.9 + (i === 4 ? w * 0.25 : 0)]); } b.skiva(p, r * 0.14, -r * 0.07, V, PUTS); b.skiva(p.map(([a, c]) => [a * 0.74, c * 0.74]), 0.003, r * 0.07, k ? GR : T, PUTS); }), k * A8);
      b.svarv([[r * 0.8, h * 0.66], [rk * 0.74, h * 0.82], [rk * 0.74, h * 0.985], [rk * 0.86, h * 0.99], [rk * 0.86, h]], 0, 0, 0, T, TEGEL, { n: 24, plan: false }); b.runt(8, () => b.i(0, h * 0.84, rk * 0.745, 0, () => b.fonster(0, 0, rk * 0.17, h * 0.115, { farg: V, karm: rk * 0.05 })));
      lok(b, 0, h, 0, rk, falt, relief);
    });
    const A8 = PI / 8, rand = (n, vr, a, c) => (u, v) => (((u * n + v * vr) % 1 + 1) % 1 < 0.5 ? a : c), veck = (n, vr, d) => (u, v) => d * Math.abs(Math.sin((u * n + v * vr) * PI)) * (v < 0.7 ? 1 : 0.4), rut = (n, a, c) => (u, v) => ((Math.floor(u * n + v * 5) + Math.floor(u * n - v * 5 + 9)) % 2 ? a : c), spets = (n, d) => (u, v) => d * Math.abs(Math.sin((u * n + v * 5) * PI) * Math.sin((u * n - v * 5) * PI)) * (v < 0.75 ? 1 : 0.3);
    b.lada(0.86, 0.15, 0.8, 0, 0, 0, T, TEGEL, 0.004); b.lada(0.88, 0.012, 0.82, 0, 0.146, 0, V, PUTS, 0.004); b.lada(0.88, 0.018, 0.82, 0, 0, 0, V, KVADER, 0.004); b.runt(4, k => b.i(0, 0.02, (k % 2 ? 0.43 : 0.4), 0, () => b.rad(9, k % 2 ? 0.7 : 0.77, x => b.fonster(x, 0.004, 0.056, 0.108, { farg: V, karm: 0.009, ruta: 0x5a3f36 })))); // galleriet kring kyrkorna
    b.fritt(() => b.runt(4, k => b.i(0, 0.155, k % 2 ? 0.36 : 0.33, 0, () => { for (const s of [1, -1]) b.i(0, 0, 0, s > 0 ? 0 : PI, () => b.fyr([-0.37, 0, 0.062], [0.37, 0, 0.062], [0.37, 0.036, 0], [-0.37, 0.036, 0], GR, PLAT)); })));
    b.i(0, 0.15, 0, 0, () => { // den mittersta kyrkan
      b.svarv([[0.165, 0], [0.165, 0.33], [0.18, 0.335], [0.18, 0.35], [0.14, 0.36], [0.14, 0.45], [0.15, 0.455], [0.15, 0.465]], 0, 0, 0, T, TEGEL, { n: 8 }); b.runt(8, () => { b.i(0, 0.18, 0.1535, 0, () => b.fonster(0, 0, 0.045, 0.13, { farg: V, karm: 0.01 })); b.i(0, 0.35, 0.128, 0, () => b.skiva([[-0.055, 0], [0.055, 0], [0.05, 0.028], [0.028, 0.052], [0, 0.066], [-0.028, 0.052], [-0.05, 0.028]], 0.012, 0, V, PUTS)); b.i(0, 0.385, 0.13, 0, () => b.fonster(0, 0, 0.03, 0.055, { farg: V, karm: 0.007 })); });
      b.svarv([[0.143, 0.462], [0.045, 0.79], [0.054, 0.795], [0.054, 0.805], [0.036, 0.81], [0.036, 0.85], [0.042, 0.853]], 0, 0, 0, T, TEGEL, { n: 8 }); b.runt(8, () => b.stang([0, 0.462, 0.143], [0, 0.79, 0.046], 0.0045, V, PUTS, 5), A8); for (const [y, r] of [[0.53, 0.124], [0.6, 0.103], [0.67, 0.082]]) b.runt(8, () => b.i(0, y, r * 0.924, -0, () => b.svarv([[0.012, -0.004], [0.012, 0.01], [0, 0.016]], 0, 0, 0, GR, PLAT, { n: 10, plan: false })));
      lok(b, 0, 0.85, 0, 0.055, () => GU, undefined, 28);
    });
    torn(0, 0.285, 0.098, 0.4, 0.088, rand(10, 0, BL, VI), veck(10, 0, 0.05)); torn(0.3, 0, 0.098, 0.41, 0.092, rut(12, GR, 0xa88f54), spets(12, 0.09)); torn(0, -0.285, 0.098, 0.42, 0.092, rand(12, 1.6, RO, VI), veck(12, 1.6, 0.05)); torn(-0.3, 0, 0.098, 0.41, 0.094, rand(9, 1.8, GR, 0xb7a565), veck(9, 1.8, 0.07));
    torn(0.215, 0.2, 0.066, 0.28, 0.066, rand(9, 1.7, GR, 0xb7a565), veck(9, 1.7, 0.07)); torn(-0.215, 0.2, 0.066, 0.28, 0.066, rut(9, RO, GR), spets(9, 0.09)); torn(0.215, -0.2, 0.066, 0.3, 0.066, rand(8, 0, BL, GR), veck(8, 0, 0.06)); torn(-0.215, -0.2, 0.066, 0.3, 0.066, rand(10, 0, RO, VI), veck(10, 0, 0.05));
    b.klar(fig);
  },

  // Gur-e-Amir: åttakantig byggnad av tegel med blått, ljusblått och vitt kakel, en hög tambur och en räfflad kupol, 15 m bred och 12,5 m hög. Portalen till hela
  // anläggningen och minareten är utelämnade
  'ribbed-turquoise-dome'(fig) {
    const b = new Bygge(), S = 0.036, T = 0xbb9a72, BL = 0x44739a, LJ = 0x86aebb, V = 0xd6d0c0, TU = 0x4f979c, TU2 = 0x3a7787, H = 11.5 * S, R = 0.46, A = PI / 8, ap = R * Math.cos(A), l = R * Math.sin(A) * 2;
    b.svarv([[R + 0.02, 0], [R + 0.02, 0.022], [R, 0.024], [R, H], [R + 0.012, H + 0.006], [R + 0.012, H + 0.022], [R - 0.02, H + 0.022], [R - 0.02, H + 0.01], [0, H + 0.01]], 0, 0, 0, T, TEGEL, { n: 8 });
    /** Kakelband med ljusa och mörka rutor, utan skrift. */
    const band = (w, h, x, y, n) => { b.lada(w, h, 0.006, x, y, 0, BL, KAKEL, 0.001); for (let k = 0; k < n; k++) b.i(x + (k - (n - 1) / 2) * w / n, y + h / 2, 0.0035, [0, 0, PI / 4], () => b.lada(h * 0.36, h * 0.36, 0.002, 0, -h * 0.18, 0, k % 2 ? V : LJ, KAKEL, 0)); };
    b.runt(8, k => b.i(0, 0.024, ap + 0.001, 0, () => { band(l * 0.96, 0.034, 0, H - 0.066, 11); b.lada(l * 0.97, 0.05, 0.007, 0, 0, 0, 0xb9b3a2, MARMOR, 0.002); if (!k) return; for (const x of [-1, 1]) b.lada(0.012, H - 0.14, 0.005, x * l * 0.45, 0.06, 0, BL, KAKEL, 0.001); b.fonster(0, 0.075, l * 0.5, H - 0.17, { form: 'spets', farg: BL, karm: 0.016, ut: 0.007, ruta: 0x9a7f60, yta: KAKEL }); b.i(0, 0.11, 0.002, 0, () => { for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) b.i((q - 1.5) * 0.036 + (r % 2 ? 0.009 : -0.009), r * 0.034, 0, [0, 0, PI / 4], () => b.lada(0.011, 0.011, 0.003, 0, 0, 0, (r + q) % 2 ? LJ : BL, KAKEL, 0)); }); }));
    b.i(0, 0, ap + 0.05, 0, () => { // portalen
      const w = 0.33, h = H + 0.085, p = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * 2 - 1; p.push([-t * 0.098, 0.27 + 0.105 * (1 - Math.abs(t) ** 1.7)]); } b.skiva([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], 0.13, -0.08, T, TEGEL, [[[-0.098, 0.002], [-0.098, 0.27], ...p.slice(1, -1).reverse(), [0.098, 0.27], [0.098, 0.002]].reverse()]); b.lada(0.2, 0.4, 0.01, 0, 0, -0.075, 0xc9bb9d, PUTS, 0); b.i(0, 0, -0.069, 0, () => { b.fonster(0, 0, 0.075, 0.17, { form: 'spets', farg: BL, karm: 0.014, yta: KAKEL }); band(0.19, 0.028, 0, 0.215, 6); });
      b.i(0, 0, 0.051, 0, () => { b.par(s => { b.lada(0.034, h - 0.07, 0.006, s * 0.142, 0.02, 0, BL, KAKEL, 0.001); for (let k = 0; k < 9; k++) b.i(s * 0.142, 0.05 + k * 0.043, 0.004, [0, 0, PI / 4], () => b.lada(0.013, 0.013, 0.002, 0, 0, 0, k % 2 ? V : LJ, KAKEL, 0)); }); band(w * 0.97, 0.045, 0, h - 0.052, 9); }); b.lada(w + 0.012, 0.014, 0.145, 0, h, -0.015, T, PUTS, 0.003); });
    const yd = H + 0.01, rd = 0.276, hd = 0.265; b.svarv([[rd + 0.012, 0], [rd + 0.012, 0.02], [rd, 0.022], [rd, hd], [rd + 0.02, hd + 0.014], [rd + 0.03, hd + 0.02], [rd + 0.03, hd + 0.03], [0, hd + 0.03]], 0, yd, 0, [T, T, T, LJ, BL, BL, BL, BL, BL], TEGEL, { n: 64, plan: false });
    for (const [y, h, f] of [[0.03, 0.014, BL], [0.215, 0.018, BL]]) b.svarv([[rd + 0.003, 0], [rd + 0.003, h]], 0, yd + y, 0, f, KAKEL, { n: 64, plan: false }); b.runt(28, k => { b.lada(0.014, 0.125, 0.005, 0, yd + 0.065, rd, k % 2 ? BL : V, KAKEL, 0.001); b.lada(0.034, 0.012, 0.005, 0, yd + (k % 4 < 2 ? 0.09 : 0.13), rd, LJ, KAKEL, 0.001); }); // stora mönster i tegel och kakel, bara antydda
    const rk = 7.5 * S * 1.04, hk = 12.5 * S * 0.92; b.i(0, yd + hd + 0.03, 0, 0, () => skal(b, (u, v) => { const a = u * PI * 2, t = v, q = (t < 0.22 ? 0.94 + 0.09 * Math.sin(t / 0.22 * PI / 2) : 1.03 * Math.cos(((t - 0.22) / 0.78) ** 1.35 * PI / 2) ** 0.72), r = rk * q * (1 + 0.05 * Math.abs(Math.sin(u * 40 * PI)) * (1 - t ** 5)); return [Math.sin(a) * r, hk * t, Math.cos(a) * r]; }, 240, 20, p => { const u = (Math.atan2(p[0], p[2]) / (2 * PI) + 1) % 1; return Math.abs(Math.sin(u * 40 * PI)) > 0.5 ? TU : TU2; }, KAKEL)); b.spira(0, yd + hd + 0.03 + hk - 0.006, 0, 0.085, GULD);
    b.klar(fig);
  },

  // Koutoubia: minareten är 77 m hög med toppen, 12,8 m i sida och 57,7 m till krönet, med olika bågmönster på sidorna, ett band av vitt och grönt kakel, tinnar, en
  // mindre övre del (6,9 m) och tre kulor. Av moskén (90 × 57–66 m) visas bara en del
  'square-minaret'(fig) {
    const b = new Bygge(), S = 0.0168, T = 0xb98d68, LJ = 0xc79d78, MO = 0x9c7352, W = 12.81 * S, H = 57.68 * S, w2 = 6.88 * S, h2 = 69.5 * S, mx = -0.08, mz = 0.06;
    b.lada(W, H, W, mx, 0, mz, T, KVADER, 0.003); const tinnar = (w, y, n, s) => b.runt(4, () => b.rad(n, w - s, x => { b.lada(s * 0.72, s * 0.5, s * 0.45, x, y, w / 2 - s * 0.24, T, PUTS, 0.001); b.lada(s * 0.4, s * 0.45, s * 0.45, x, y + s * 0.48, w / 2 - s * 0.24, T, PUTS, 0.001); }));
    b.i(mx, 0, mz, 0, () => {
      b.runt(4, k => b.i(0, 0, W / 2 + 0.0005, 0, () => {
        b.lada(W + 0.006, 0.052, 0.005, 0, H - 0.058, 0, 0xcfcbb8, KAKEL, 0.001); for (let q = 0; q < 12; q++) for (const j of [0, 1]) b.i((q - 5.5) * W / 12, H - 0.047 + j * 0.022, 0.0035, [0, 0, PI / 4], () => b.lada(0.009, 0.009, 0.002, 0, 0, 0, 0x5d8a78, KAKEL, 0)); for (const y of [H - 0.064, H - 0.007]) b.lada(W + 0.01, 0.006, 0.009, 0, y, 0, LJ, PUTS, 0.001);
        const blind = (y, n, w, h) => { b.lada(W * 0.8, h + 0.034, 0.004, 0, y - 0.01, 0, MO, PUTS, 0.001); b.rad(n, W * 0.76 - w, x => b.i(0, 0, 0.002, 0, () => b.fonster(x, y, w * 0.72, h, { form: k % 2 ? 'spets' : 'rund', farg: LJ, karm: w * 0.14, ut: 0.006, ruta: 0x7c5a42 }))); };
        blind(H * 0.82, 3, 0.052, 0.068); blind(H * 0.62, k % 2 ? 2 : 1, k % 2 ? 0.07 : 0.1, 0.12); blind(H * 0.4, k % 2 ? 1 : 2, k % 2 ? 0.1 : 0.07, 0.11); b.fonster(0, H * 0.25, 0.022, 0.05, { farg: LJ }); b.fonster(0, H * 0.12, 0.018, 0.04, { farg: LJ, karm: 0.004 });
      })); tinnar(W, H, 7, 0.026);
      b.lada(w2, h2 - H - 0.05, w2, 0, H, 0, T, KVADER, 0.002); b.runt(4, () => b.i(0, H + 0.025, w2 / 2 + 0.0005, 0, () => { b.par(s => b.fonster(s * 0.023, 0, 0.024, 0.06, { farg: LJ, karm: 0.005 })); b.lada(w2, 0.024, 0.003, 0, 0.082, 0, MO, PUTS, 0.001); b.lada(w2 + 0.004, 0.005, 0.006, 0, 0.112, 0, LJ, PUTS, 0.001); })); tinnar(w2, h2 - 0.052, 5, 0.019);
      b.kupol(w2 * 0.4, 0, h2 - 0.05, 0, LJ, PUTS, { h: 1.1, n: 40 }); b.fritt(() => { b.stam(0.0025, 0.002, 77 * S - h2 + 0.004, 0, h2 - 0.006, 0, GULD, PLAT, 6); for (const [y, r] of [[0.026, 0.017], [0.06, 0.012], [0.086, 0.008]]) b.svarv(Array.from({ length: 9 }, (_, k) => [Math.sin(k / 8 * PI) * r, -Math.cos(k / 8 * PI) * r]), 0, h2 + y, 0, GULD, PLAT, { n: 14, plan: false }); });
    });
    const hm = 0.135; b.lada(0.98, hm, 0.055, 0.02, 0, 0.17, LJ, PUTS, 0.004); b.lada(0.055, hm, 0.56, 0.485, 0, -0.1, LJ, PUTS, 0.004); b.lada(0.055, hm, 0.56, -0.445, 0, -0.1, LJ, PUTS, 0.004); b.lada(0.98, hm, 0.055, 0.02, 0, -0.38, LJ, PUTS, 0.004); // moskéns mur
    b.lada(0.92, hm * 0.8, 0.52, 0.02, 0, -0.1, MO, PUTS); for (let k = 0; k < 9; k++) { const x = -0.38 + k * 0.1; b.i(x, hm * 0.78, -0.105, PI / 2, () => b.sadeltak(0.49, 0.036, 0.098, 0, 0, 0, 0x9a7a5c, PANNOR, 0.004)); } // parallella tak över skeppen
    b.i(0, 0, 0.1985, 0, () => { for (const x of [0.13, 0.27, 0.41]) { b.lada(0.095, hm + 0.012, 0.01, x, 0, 0, T, PUTS, 0.002); b.i(0, 0, 0.0055, 0, () => b.fonster(x, 0, 0.05, 0.1, { form: 'spets', farg: LJ, karm: 0.008 })); } b.i(-0.33, 0, 0, 0, () => b.fonster(0, 0, 0.05, 0.095, { form: 'spets', farg: T, karm: 0.009 })); });
    b.klar(fig);
  },

  // Urnes stavkyrka: långhus och kor med ett upphöjt mittrum omgivet av lägre gångar, tjärat trä och branta spåntak. Takryttaren är från strax efter 1700, svalen i väster
  // från början av 1900-talet och tillbygget i öster från omkring 1600. Den snidade nordportalen är för liten för att återges
  'stave-church'(fig) {
    const b = new Bygge(), T = 0x5b4634, LJ = 0x7a5c40, TAK = 0x55483c, KA = 0x46392e;
    /** Stående plank med lister i planet z = 0. */
    const plank = (l, h, x, y, f = KA) => { const n = Math.max(2, Math.round(l / 0.03)); b.rad(n, l - 0.008, q => b.lada(0.006, h, 0.005, x + q, y, 0, f, TRA, 0.001)); };
    /** Ett rum med omgång: låg yttervägg, pulpettak runt om, högre mittrum och brant sadeltak längs x. */
    const rum = (x, l, d, h1, l2, d2, h2, th) => {
      b.lada(l, h1, d, x, 0.03, 0, T, TRA, 0.002); for (let k = 0; k < 4; k++) { const a = k % 2 ? d : l, u = (k % 2 ? l : d) / 2; b.i(x, 0.03, 0, k * PI / 2, () => b.i(0, 0, u + 0.001, 0, () => { plank(a, h1, 0, 0); b.lada(a + 0.01, 0.014, 0.012, 0, 0, 0, KA, TRA, 0.002); })); }
      const y1 = 0.03 + h1, u = 0.022, yt = y1 + (d - d2) / 2 * 1.02, P = (sx, sz, inne) => (inne ? [x + sx * l2 / 2, yt, sz * d2 / 2] : [x + sx * (l / 2 + u), y1 - u, sz * (d / 2 + u)]);
      for (const [a, c] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) { b.fyr(P(...a), P(...c), P(...c, 1), P(...a, 1), TAK, PANNOR); const n = p => [p[0], p[1] - 0.01, p[2]]; b.fyr(n(P(...a)), n(P(...c)), P(...c), P(...a), KA, TRA); } // taket över gångarna
      b.gavelhus(l2, y1 + h2 - 0.03, d2, th, x, 0.03, 0, T, TRA, TAK, PANNOR, 0.022); b.par(s => b.i(x, yt, s * (d2 / 2 + 0.001), s > 0 ? 0 : PI, () => plank(l2, y1 + h2 - yt, 0, 0)));
      const yg = y1 + h2; b.par(s => b.i(x + s * (l2 / 2 + 0.001), yg, 0, s * PI / 2, () => { const n = Math.round(d2 / 0.03); b.rad(n, d2 - 0.03, q => b.lada(0.006, Math.max(0.01, th * (1 - Math.abs(q) / (d2 / 2)) + h2 * 0.5), 0.005, q, -h2 * 0.5, 0, KA, TRA, 0.001)); })); b.lada(l2 + 0.05, 0.012, 0.012, x, yg + th + 0.002, 0, KA, TRA, 0.003);
      return yg + th;
    };
    for (const [x, l, d] of [[-0.13, 0.62, 0.52], [0.31, 0.28, 0.35]]) { for (let k = 0; k < 20; k++) { const t = k / 20 * 4, s = Math.floor(t), q = (t % 1 - 0.5) * 0.96, [px, pz] = [[q * l, d / 2], [l / 2, q * d], [q * l, -d / 2], [-l / 2, q * d]][s]; sten(b, 0.085, 0.04, 0.05, x + px, 0, pz, k % 2 ? 0x8d877c : 0x7d776d, { fro: k, vrid: s % 2 ? PI / 2 : 0, kant: 0.5, nu: 9, nv: 4 }); } } // grundstenarna
    const topp = rum(-0.13, 0.62, 0.52, 0.2, 0.42, 0.3, 0.33, 0.215); rum(0.31, 0.3, 0.35, 0.17, 0.26, 0.2, 0.2, 0.145);
    b.lada(0.13, 0.15, 0.22, 0.52, 0.02, 0, T, TRA); b.i(0.585, 0, 0, PI / 2, () => plank(0.22, 0.15, 0, 0.02)); b.i(0.525, 0.165, 0, 0, () => b.sadeltak(0.15, 0.1, 0.25, 0, 0, 0, TAK, PANNOR, 0.008)); b.i(0.586, 0.17, 0, PI / 2, () => b.tri([-0.11, 0, 0], [0.11, 0, 0], [0, 0.088, 0], T, TRA)); // tillbygget i öster
    b.lada(0.085, 0.13, 0.085, -0.16, topp - 0.045, 0, LJ, TRA); b.i(-0.16, 0, 0, 0, () => { b.runt(4, () => b.i(0, topp - 0.03, 0.043, 0, () => { plank(0.085, 0.115, 0, 0, KA); })); b.svarv([[0.075, 0], [0.05, 0.035], [0.03, 0.12], [0.003, 0.27], [0, 0.27]], 0, topp + 0.08, 0, TAK, PANNOR, { n: 4 }); }); b.fritt(() => b.stam(0.003, 0.002, 0.07, -0.16, topp + 0.34, 0, KA, PLAT, 6)); // takryttaren
    b.i(-0.44, 0, 0, -PI / 2, () => { b.i(0, 0.03, 0.001, 0, () => b.fonster(0, 0, 0.06, 0.14, { farg: LJ, karm: 0.012, ruta: 0x33281f, yta: TRA })); b.par(s => { for (const z of [0.02, 0.11]) b.stam(0.008, 0.008, 0.155, s * 0.085, 0.02, z, LJ, TRA, 8); b.lada(0.008, 0.06, 0.09, s * 0.085, 0.025, 0.065, T, TRA, 0.001); }); b.lada(0.2, 0.018, 0.13, 0, 0.012, 0.065, 0x8d877c, KVADER, 0.004); b.i(0, 0.172, 0.06, PI / 2, () => b.sadeltak(0.155, 0.085, 0.225, 0, 0, 0, TAK, PANNOR, 0.008)); b.i(0, 0.174, 0.125, 0, () => b.tri([-0.09, 0, 0], [0.09, 0, 0], [0, 0.07, 0], T, TRA)); }); // svalen i väster
    b.par(s => b.i(-0.13, 0, s * 0.1515, s > 0 ? 0 : PI, () => b.rad(3, 0.26, x => b.fonster(x, 0.47, 0.022, 0.03, { farg: LJ, karm: 0.004, yta: TRA }))));
    b.klar(fig);
  },
};
