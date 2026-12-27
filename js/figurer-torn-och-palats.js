// Torn, fyrar, palats och andra kända hus i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellen i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Förenklade och inte skalenliga; det som källorna är osäkra på är utelämnat eller hållet enkelt.
import { Bygge, PUTS, KVADER, TEGEL, PANNOR, PLAT, TRA, GLAS } from './figurer-murverk.js';
import { gavelfalt, klippa, kolonn, lerkropp, skal, trappa } from './figurer-byggdelar.js';
import { blanda, brus3, mark, mjuk } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2, MORK = 0x37322d;
const hav = (fig, farg = 0x54747e) => mark(fig, { r: 0.665, rader: 36, varv: 110, kant: 0.7, hojd: (x, z) => 0.003 + 0.003 * brus3(x * 26, z * 14, 1), ton: (c, x, z) => { blanda(c, farg, [0x86a0a0, 0.55 * mjuk(0.5, 0.72, brus3(x * 20, z * 10, 4))]); return 0.92; } })();
/** Fyrkantigt varv runt ett hus: fn(k) ritas i planet för varje sida. bx och bz är halva bredden och halva djupet. */
const sidor = (b, bx, bz, fn) => { for (let k = 0; k < 4; k++) { const v = k * PI / 2; b.i(k === 1 ? bx : k === 3 ? -bx : 0, 0, k === 0 ? bz : k === 2 ? -bz : 0, v, () => fn(k, k % 2 ? bz * 2 : bx * 2)); } };
/** Tinnar längs en kant i planet z = 0. */
const tinnar = (b, l, n, w, h, t, farg, rund = false) => b.rad(n, l - w, x => rund ? b.i(x, 0, 0, 0, () => b.skiva([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.55], [w * 0.3, h * 0.88], [0, h], [-w * 0.3, h * 0.88], [-w / 2, h * 0.55]], t, -t / 2, farg, PUTS)) : b.lada(w, h, t, x, 0, 0, farg, PUTS, 0.001));

export const tornOchPalats = {
  // Colosseum: ellips 189 x 156 m, yttermuren 48 m med tre våningar bågar och halvkolonner och en fjärde sluten våning med små fönster.
  // Arenan är 87 x 55 m och täckt med sand. Visad hel, som när den invigdes; statyerna i bågarna och soltaket är utelämnade
  'amphitheatre'(fig) {
    const b = new Bygge(), S = 0.00665, A = 94.5 * S, B = 78 * S, T = 0xcab694, LJ = 0xd8c7a7, SK = 0xb09b78, n = 56, H = 48 * S, vh = [0, 0.222, 0.468, 0.708, 1].map(q => q * H);
    const E = (u, a, c, y) => [Math.sin(u * TV) * a, y, Math.cos(u * TV) * c];
    b.svarv([[A, 0], [A, H], [A * 0.965, H], [A * 0.965, H * 0.86]], 0, 0, 0, T, KVADER, { n: 112, plan: false, skala: [1, B / A] });
    for (const y of vh.slice(1)) b.svarv([[A, 0], [A + 0.008, 0.004], [A + 0.008, 0.009], [A, 0.011]], 0, y - 0.009, 0, LJ, PUTS, { n: 112, plan: false, skala: [1, B / A] });
    let varv = 0; const per = [...Array(721)].map((_, k) => k ? (varv += Math.hypot(A * (Math.sin(k / 720 * TV) - Math.sin((k - 1) / 720 * TV)), B * (Math.cos(k / 720 * TV) - Math.cos((k - 1) / 720 * TV)))) : 0), vid = s => per.findIndex(q => q >= s * varv - 1e-9) / 720, bw = varv / n;
    const plats = (s, fn) => { const u = vid(s), x = Math.sin(u * TV) * A, z = Math.cos(u * TV) * B; b.i(x, 0, z, Math.atan2(x / A ** 2, z / B ** 2), fn); };
    for (let k = 0; k < n; k++) { plats((k + 0.5) / n, () => { for (let r = 0; r < 3; r++) b.fonster(0, vh[r] + 0.003, bw * 0.56, (vh[r + 1] - vh[r]) * 0.76, { farg: LJ, karm: 0.003, ut: 0.003 }); if (k % 2) b.lada(0.012, 0.014, 0.003, 0, vh[3] + 0.044, 0, MORK, PUTS, 0); }); plats(k / n, () => { for (let r = 0; r < 4; r++) b.lada(0.0085, vh[r + 1] - vh[r] - 0.008, r < 3 ? 0.011 : 0.006, 0, vh[r], 0.001, LJ, PUTS, 0.0025); }); }
    const steg = 9, rad = [[0.965, 0.86], [0.8, 0.84]]; for (let k = 0; k <= steg; k++) { const t = k / steg; rad.push([0.8 - 0.31 * t, 0.68 - 0.56 * t]); } // läktaren
    const ax = 43.5 * S, bz = 27.5 * S, at = (u, r, y) => { const t = Math.max(0, (r - 0.49) / 0.51); return E(u, ax + (A - ax) * t, bz + (B - bz) * t, y * H); };
    for (let k = 0; k < rad.length - 1; k++) for (let q = 0; q < 88; q++) { const [r0, y0] = rad[k], [r1, y1] = rad[k + 1], u = q / 88, w = (q + 1) / 88, f = k === 0 ? SK : LJ, g = q % 11 === 0 ? SK : T; b.fyr(at(u, r0, y0), at(w, r0, y0), at(w, r1, y0), at(u, r1, y0), k ? g : f, PUTS); b.fyr(at(u, r1, y0), at(w, r1, y0), at(w, r1, y1), at(u, r1, y1), SK, PUTS); }
    for (let q = 0; q < 88; q++) { const u = q / 88, w = (q + 1) / 88, y = 0.1; b.fyr(at(u, 0.49, 0.12), at(w, 0.49, 0.12), at(w, 0.49, 0.03), at(u, 0.49, 0.03), T, PUTS); b.tri(at(u, 0.49, 0.03), at(w, 0.49, 0.03), [0, 0.03 * H, 0], 0xc9ae7e, PUTS); if (q % 2 === 0) { const p = at(u, 0.8, 0.84); b.stam(0.004, 0.0035, 0.032, p[0], p[1], p[2], LJ, PUTS, 6); } }
    b.klar(fig, 0.5);
  },

  // Cheomseongdae: 9,17 m högt, en fyrkantig bas 5,7 m bred, en flaskformad kropp av stenvarv, ett fyrkantigt fönster vid varv 13–15 och ett fyrkantigt krön av korslagda stenar
  'bottle-tower'(fig) {
    const b = new Bygge(), S = 0.109, G = 0xa69d8b, LJ = 0xb4ab98, MO = 0x8e8574, n = 27, h = 7.9 * S / n, y0 = 0.052, rr = t => (2.5 - 0.62 * t - 0.75 * Math.sin(mjuk(0.05, 0.95, t) * PI / 2) ** 1.2 + 0.36 * mjuk(0.82, 1, t)) * S;
    for (let k = 0; k < 4; k++) for (let q = 0; q < 3; q++) if (k < 3) b.lada(5.7 * S / 3 - 0.003, 0.052, 5.7 * S / 4 * 1.32, (q - 1) * 5.7 * S / 3, 0, (k - 1) * 5.7 * S / 3, (k + q) % 2 ? G : LJ, KVADER, 0.004); // tolv stenar i basen (nio synliga fält)
    for (let r = 0; r < n; r++) { const a = rr(r / n), c = rr((r + 1) / n), m = 14, fas = (r % 2) * 0.5 + brus3(r * 1.7, 3) * 0.4; for (let k = 0; k < m; k++) { const u = (k + fas) / m * TV, f = [G, LJ, MO, G, 0xaba28e][Math.floor(brus3(r * 2.3, k * 1.9) * 19) % 5]; b.svarv([[a - 0.001, 0], [a, 0.0014], [c * 0.5 + a * 0.5, h - 0.0016], [c - 0.001, h - 0.0002]], 0, y0 + r * h, 0, f, PUTS, { n: 3, fran: u, varv: TV / m - 0.012 / a * 0.35, plan: false }); } }
    b.svarv([...Array.from({ length: n + 1 }, (_, k) => [rr(k / n) - 0.0035, k * h]), [0, n * h]], 0, y0, 0, 0x756d5f, PUTS, { n: 40, plan: false }); // fogarna mellan stenarna
    b.i(0, y0 + 12 * h, rr(0.47) + 0.004, [-0.09, 0, 0], () => b.fonster(0, 0, 0.1, h * 3.2, { form: 'rak', farg: LJ, karm: 0.012, ut: 0.014 }));
    const yt = y0 + n * h; for (let r = 0; r < 2; r++) for (const s of [-1, 1]) for (const v of [0, PI / 2]) b.i(0, yt + r * 0.032 - (r ? 0 : 0.004), 0, v, () => b.lada(0.315, 0.033, 0.05, 0, v ? 0.001 : 0, s * 0.128, v ? G : LJ, KVADER, 0.004));
    b.klar(fig);
  },

  // Klocktornet i Westminster: 96 m högt och 12 m brett, gulbrun sten i lodräta fält, fyra urtavlor 6,9 m i diameter, klockvåning och en spira av järnplåt.
  // Bredvid står en bit av palatset, enligt foto; dess mått är valda
  'clock-tower-london'(fig) {
    const b = new Bygge(), S = 0.0133, T = 0xb99f73, LJ = 0xcbb387, MO = 0x957d58, TAK = 0x6d7070, GU = 0xb8934a, W = 12.2 * S, H = 46 * S, w2 = W / 2, x0 = -0.24;
    b.i(x0, 0, 0, 0, () => {
    b.lada(W * 1.1, 0.03, W * 1.1, 0, 0, 0, T, KVADER, 0.004); b.lada(W, H, W, 0, 0, 0, T, PUTS, 0.002);
    sidor(b, w2, w2, () => { b.rad(7, W * 0.72, (x, k) => { b.lada(k % 2 ? 0.0045 : 0.0065, H - 0.045, 0.0055, x, 0.03, 0, LJ, PUTS, 0.001); }); for (let r = 0; r < 6; r++) { b.lada(W, 0.0065, 0.009, 0, 0.115 + r * 0.094, 0, LJ, PUTS, 0.001); b.rad(6, W * 0.6, x => b.lada(0.0055, 0.05, 0.0014, x, 0.137 + r * 0.094, 0, MO, PUTS, 0)); } });
    b.par(s => b.par(q => b.svarv([[0.0145, 0], [0.0145, H + 0.17], [0.0165, H + 0.172], [0.0165, H + 0.18], [0, H + 0.225]], s * w2 * 0.98, 0, q * w2 * 0.98, LJ, PUTS, { n: 8 }))); // hörnen med småtorn
    const yk = H, hk = 0.152, w3 = w2 * 1.07; b.svarv([[W * 0.72, -0.02], [w3 * 1.4142, 0], [w3 * 1.4142, hk], [w3 * 1.47, hk + 0.004], [w3 * 1.47, hk + 0.012], [0, hk + 0.012]], 0, yk, 0, T, PUTS, { n: 4 });
    sidor(b, w3, w3, () => { const r = 3.45 * S * 1.12, y = yk + hk * 0.5; b.lada(W * 0.83, W * 0.83, 0.003, 0, y - W * 0.415, 0.0005, LJ, PUTS, 0); b.i(0, y, 0.002, [PI / 2, 0, 0], () => { b.svarv([[r * 1.24, 0], [r * 1.24, 0.004], [r * 1.04, 0.006], [r * 1.0, 0.003]], 0, 0, 0, GU, PLAT, { n: 36, plan: false }); b.svarv([[r * 1.01, 0.003], [0, 0.0032]], 0, 0, 0, 0xe4e0d2, PUTS, { n: 36, plan: false }); b.svarv([[r * 0.7, 0.0036], [r * 0.66, 0.0038]], 0, 0, 0, 0x4a5560, PUTS, { n: 36, plan: false }); });
      for (let k = 0; k < 12; k++) b.i(0, y, 0.0058, [0, 0, k * PI / 6], () => b.lada(0.0024, r * 0.2, 0.0008, 0, r * 0.74, 0, 0x3f4b57, PUTS, 0)); b.i(0, y, 0.0066, [0, 0, -0.95], () => b.lada(0.0042, r * 0.56, 0.001, 0, -r * 0.1, 0, 0x2f3b46, PUTS, 0)); b.i(0, y, 0.0072, [0, 0, 0.62], () => b.lada(0.003, r * 0.94, 0.001, 0, -r * 0.14, 0, 0x2f3b46, PUTS, 0)); });
    const yb = yk + hk + 0.012, wb = w2 * 0.94; b.lada(wb * 2, 0.056, wb * 2, 0, yb, 0, T, PUTS, 0.002); sidor(b, wb, wb, () => { b.rad(7, wb * 1.72, x => b.fonster(x, 0 + yb + 0.006, 0.0125, 0.042, { form: 'spets', farg: LJ, karm: 0.0025, ut: 0.003 })); });
    b.svarv([[wb * 1.5, 0], [wb * 1.5, 0.007], [wb * 0.8, 0.105], [wb * 0.8, 0.112]], 0, yb + 0.054, 0, TAK, PLAT, { n: 4 }); sidor(b, 0, 0, () => { for (const [r, m] of [[0, 4], [1, 3]]) b.rad(m, wb * (1.3 - r * 0.5), x => b.i(x, yb + 0.076 + r * 0.034, wb * 1.06 - (0.016 + r * 0.034) * 0.49 - 0.003, 0, () => { b.lada(0.011, 0.014, 0.012, 0, 0, 0, TAK, PLAT, 0.001); b.svarv([[0.009, 0], [0, 0.012]], 0, 0.013, 0, GU, PLAT, { n: 4 }); })); });
    const yl = yb + 0.164, wl = wb * 0.55; b.lada(wl * 1.72, 0.05, wl * 1.72, 0, yl, 0, 0x4d4435, PUTS, 0.001); sidor(b, wl * 0.9, wl * 0.9, () => { b.rad(6, wl * 1.72, x => b.lada(0.0042, 0.05, 0.0045, x, yl, 0, GU, PLAT, 0.0008)); b.lada(wl * 1.88, 0.005, 0.007, 0, yl + 0.046, 0, GU, PLAT, 0.001); }); // lyktan
    b.svarv([[wl * 1.4, 0], [wl * 0.86, 0.055], [wl * 0.4, 0.13], [0.004, 0.2], [0, 0.2]], 0, yl + 0.05, 0, TAK, PLAT, { n: 4 }); b.spira(0, yl + 0.244, 0, 0.06, GU);
    });
    const px = x0 + w2, l = 0.6, d = 0.17, hp = 0.27, pz = -0.02, n = 7; b.lada(l, hp, d, px + l / 2, 0, pz, T, PUTS, 0.002); b.fritt(() => b.sadeltak(l + 0.004, 0.075, d - 0.02, px + l / 2, hp - 0.004, pz, TAK, PANNOR, 0.004)); // en bit av palatset
    const sida = () => { b.rad(n, l * (1 - 1 / n), x => { for (const y of [0.018, 0.1, 0.182]) b.fonster(x, y, 0.036, 0.066, { form: 'spets', farg: LJ, karm: 0.004, ut: 0.003, post: 2, tvar: 1 }); }); b.rad(n + 1, l, x => { b.lada(0.014, hp + 0.012, 0.018, x, 0, 0.004, LJ, PUTS, 0.002); b.svarv([[0.009, 0], [0.009, 0.026], [0.012, 0.028], [0.0015, 0.066], [0, 0.066]], x, hp + 0.01, 0.004, LJ, PUTS, { n: 4 }); }); for (const y of [0.092, 0.174, 0.258]) b.lada(l, 0.005, 0.008, 0, y, 0, LJ, PUTS, 0.001); b.rad(28, l * 0.98, x => b.lada(0.011, 0.012, 0.007, x, hp, 0, T, PUTS, 0.001)); };
    b.i(px + l / 2, 0, pz + d / 2, 0, sida); b.i(px + l / 2, 0, pz - d / 2, PI, sida);
    b.klar(fig);
  },

  // Apadana i Persepolis: 72 pelare, omkring 24 m höga, sex gånger sex i salen och resten i tre pelargångar, dubbla djurhuvuden överst och trappor med reliefer.
  // Taket av trä är utelämnat, så att pelarna syns; murarnas och hörntornens höjd är osäker och de är låga här. Relieferna är bara antydda som ett band
  'columns'(fig) {
    const b = new Bygge(), G = 0xb09f80, LJ = 0xc2b292, MO = 0x968566, T = 0.075, W = 1.06, hk = 0.44, a = 0.088; b.lada(W, T, W, 0, 0, 0, G, KVADER, 0.003); b.lada(W + 0.01, 0.01, W + 0.01, 0, T - 0.008, 0, LJ, PUTS, 0.002);
    sidor(b, W / 2, W / 2, k => { if (k > 1) return; b.par(s => { for (let q = 0; q < 9; q++) b.lada(0.03, T * (q + 1) / 9, 0.085, s * (0.4 - q * 0.0285), 0, 0.042, LJ, PUTS, 0.001); }); b.lada(0.32, T, 0.085, 0, 0, 0.042, G, KVADER, 0.002); b.rad(26, 0.29, x => b.lada(0.006, 0.026, 0.003, x, 0.022, 0.085, MO, PUTS, 0.001)); b.lada(0.31, 0.004, 0.004, 0, 0.054, 0.085, LJ, PUTS, 0); }); // trapporna mot norr och öster
    const kol = (x, z) => { const r = 0.0115, h = hk * 0.8; b.svarv([[r * 1.9, 0], [r * 1.75, 0.012], [r * 1.25, 0.028], [r * 1.4, 0.032], [r * 1.05, 0.036], [r * 0.86, h - 0.05], [r * 1.15, h - 0.046], [r * 0.85, h - 0.036], [r * 1.3, h - 0.014], [r * 0.8, h - 0.012], [r * 0.95, h], [0, h]], x, T, z, LJ, PUTS, { n: 12, plan: false }); b.lada(0.03, 0.04, 0.012, x, T + h, z, LJ, PUTS, 0.003); b.par(s => { b.lada(0.016, 0.026, 0.013, x + s * 0.017, T + h + 0.016, z, LJ, PUTS, 0.004); b.lada(0.016, 0.012, 0.01, x + s * 0.026, T + h + 0.026, z, G, PUTS, 0.004); }); };
    for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) kol((i - 2.5) * a, (k - 2.5) * a); const m = 0.295; // murarna av soltegel, bara de nedersta delarna
    sidor(b, m, m, k => { b.par(s => b.lada(m - 0.03, 0.09, 0.034, s * (m / 2 + 0.03), T, 0, 0xa68b66, TEGEL, 0.006)); b.par(s => { b.lada(0.02, 0.17, 0.045, s * 0.042, T, 0, LJ, KVADER, 0.002); }); b.lada(0.115, 0.022, 0.05, 0, T + 0.165, 0, LJ, PUTS, 0.004); if (k !== 2) for (const z of [0.075, 0.155]) b.rad(6, a * 5, x => kol(x, z)); });
    b.par(s => b.par(q => { b.lada(0.13, 0.13, 0.13, s * 0.375, T, q * 0.375, 0xa68b66, TEGEL, 0.01); })); b.klar(fig, 0.45);
  },

  // Fasilides slott i Gondar, i brun basalt: fyrkantigt med ett runt torn med kupol i varje hörn, ett högre fyrkantigt torn, tinnar, rundade dörrar och träbalkong
  'gondar-castle'(fig) {
    const b = new Bygge(), B = 0x8f7a60, LJ = 0xa18b6e, RO = 0x8e5646, MO = 0x73614c, W = 0.6, D = 0.56, H = 0.4; b.lada(W + 0.02, 0.02, D + 0.02, 0, 0, 0, MO, KVADER, 0.004); b.lada(W, H, D, 0, 0, 0, B, KVADER, 0.004); b.lada(W - 0.05, 0.008, D - 0.05, 0, H - 0.004, 0, MO, PUTS, 0.002);
    sidor(b, W / 2, D / 2, (k, l) => { b.i(0, H - 0.002, -0.012, 0, () => tinnar(b, l * 0.76, 9, 0.026, 0.045, 0.02, B, true)); const f = { farg: RO, karm: 0.009, ut: 0.007, ruta: 0x4a3226 }; if (k !== 2) { b.fonster(-0.12, 0, 0.055, 0.12, f); b.fonster(0.08, 0, 0.05, 0.11, f); } b.rad(3, 0.29, x => b.fonster(x, 0.195, 0.05, 0.13, f)); if (k < 2) { b.lada(0.42, 0.008, 0.05, 0, 0.186, 0.025, 0x5d4632, TRA, 0.001); b.stang([-0.21, 0.228, 0.048], [0.21, 0.228, 0.048], 0.003, 0x5d4632, TRA, 5); b.rad(16, 0.418, x => b.stang([x, 0.19, 0.048], [x, 0.228, 0.048], 0.0017, 0x5d4632, TRA, 4)); b.rad(7, 0.4, x => b.stang([x, 0.15, 0], [x, 0.188, 0.044], 0.0028, 0x5d4632, TRA, 4)); } });
    b.par(s => b.par(q => { const h = q > 0 ? 0.5 : 0.47; b.svarv([[0.093, 0], [0.088, 0.02], [0.078, h], [0.083, h + 0.004], [0.083, h + 0.013], [0.074, h + 0.015]], s * W / 2, 0, q * D / 2, B, KVADER, { n: 26, plan: false }); b.kupol(0.074, s * W / 2, h + 0.014, q * D / 2, LJ, PUTS, { h: 0.8, n: 26 }); b.i(s * W / 2, 0, q * D / 2, Math.atan2(s, q), () => { for (const y of [0.13, 0.27, 0.4]) b.fonster(0, y, 0.022, 0.05, { farg: RO, karm: 0.005, ut: 0.008 }); }, 1); }));
    b.i(0.13, H, -0.12, 0, () => { b.lada(0.23, 0.24, 0.22, 0, 0, 0, B, KVADER, 0.003); sidor(b, 0.115, 0.11, (k, l) => { b.i(0, 0.238, -0.01, 0, () => tinnar(b, l, 5, 0.026, 0.05, 0.018, B, true)); b.fonster(0, 0.09, 0.042, 0.095, { farg: RO, karm: 0.008, ruta: 0x4a3226 }); b.lada(0.09, 0.006, 0.035, 0, 0.083, 0.018, 0x5d4632, TRA, 0.001); b.stang([-0.045, 0.115, 0.034], [0.045, 0.115, 0.034], 0.0022, 0x5d4632, TRA, 4); b.rad(5, 0.088, x => b.stang([x, 0.086, 0.034], [x, 0.115, 0.034], 0.0016, 0x5d4632, TRA, 4)); }); });
    b.klar(fig);
  },

  // Fyren på Faros: minst 100 m hög, tre avsmalnande delar av ljus sten (fyrkantig, åttakantig, rund), tritoner i hörnen och en staty överst enligt mynten.
  // Statyernas utseende är okänt: hörnen har bara enkla krön och toppfiguren är utelämnad
  'lighthouse'(fig) {
    hav(fig); const b = new Bygge(), S = 0.0112, V = 0xd3c7ac, LJ = 0xdfd5bd, SK = 0xb8ab8e; klippa(b, a => 0.4 * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5)), 0.045, 0xa1947a, { brant: 0.6, nu: 60, nv: 8, ojamn: 0.05 });
    b.lada(0.55, 0.075, 0.55, 0, 0.02, 0, V, KVADER, 0.003); b.lada(0.565, 0.01, 0.565, 0, 0.092, 0, LJ, PUTS, 0.003); sidor(b, 0.275, 0.275, () => { b.i(0, 0.1, -0.008, 0, () => tinnar(b, 0.55, 17, 0.018, 0.016, 0.012, LJ)); }); b.i(0, 0.02, 0.275, 0, () => b.fonster(0, 0, 0.05, 0.062, { form: 'rak', farg: LJ, karm: 0.008 }));
    const y1 = 0.1, h1 = 57 * S, w0 = 15 * S, w1 = 12.4 * S, q = Math.SQRT2, lut = Math.atan((w0 - w1) / h1); b.svarv([[w0 * q, 0], [w1 * q, h1], [w1 * q * 1.09, h1 + 0.012], [w1 * q * 1.09, h1 + 0.024], [0, h1 + 0.024]], 0, y1, 0, V, KVADER, { n: 4 });
    sidor(b, w0, w0, k => b.i(0, y1, 0, [-lut, 0, 0], () => { for (let r = 0; r < 9; r++) b.rad(4, w0 * (1.25 - r * 0.02), x => b.fonster(x, 0.062 + r * 0.062, 0.013, 0.027, { form: 'rak', farg: SK, karm: 0.0025, ut: 0.003 })); if (!k) b.fonster(0, 0, 0.04, 0.05, { farg: LJ, karm: 0.007 }); }));
    const y2 = y1 + h1 + 0.022; sidor(b, w1 * 1.05, w1 * 1.05, () => b.i(0, y2, -0.006, 0, () => tinnar(b, w1 * 2.1, 9, 0.016, 0.015, 0.01, LJ))); b.par(s => b.par(z => b.svarv([[0.015, 0], [0.015, 0.014], [0.009, 0.018], [0.012, 0.034], [0, 0.046]], s * w1 * 0.98, y2, z * w1 * 0.98, SK, PUTS, { n: 10, plan: false })));
    const r2 = 8.2 * S * 1.06, h2 = 27 * S; b.svarv([[r2, 0], [r2 * 0.86, h2], [r2 * 0.98, h2 + 0.008], [r2 * 0.98, h2 + 0.016], [0, h2 + 0.016]], 0, y2, 0, V, KVADER, { n: 8 }); b.runt(8, () => { for (let r = 0; r < 3; r++) b.i(0, y2 + 0.045 + r * 0.085, r2 * Math.cos(PI / 8) * (1 - 0.14 * (0.055 + r * 0.085) / h2) + 0.001, 0, () => b.fonster(0, 0, 0.015, 0.036, { farg: SK, karm: 0.003, ut: 0.003 })); });
    const y3 = y2 + h2 + 0.014, r3 = 4.35 * S; b.svarv([[r3 * 1.15, 0], [r3 * 1.15, 0.006], [r3, 0.008], [r3 * 0.96, 0.05]], 0, y3, 0, V, KVADER, { n: 22, plan: false }); b.runt(8, () => b.stam(0.006, 0.0052, 0.05, 0, y3 + 0.048, r3 * 0.82, LJ, PUTS, 8)); b.stam(0.018, 0.022, 0.018, 0, y3 + 0.05, 0, 0x7b5f42, PLAT, 12); b.svarv([[0.017, 0], [0.021, 0.01], [0.012, 0.024], [0, 0.04]], 0, y3 + 0.066, 0, 0xe0a35a, PUTS, { n: 10, plan: false }); // elden
    b.fritt(() => b.svarv([[r3 * 1.08, 0], [r3 * 1.08, 0.009], [r3 * 0.8, 0.024], [r3 * 0.3, 0.044], [0.008, 0.05], [0.008, 0.066], [0, 0.068]], 0, y3 + 0.097, 0, V, PUTS, { n: 22, plan: false })); b.klar(fig);
  },

  // Operahuset i Sydney: 183 x 120 m, högst 67 m; skal som är delar av en och samma kula, klädda i gräddvita plattor, på ett brett podium vid vattnet
  'opera-shells'(fig) {
    hav(fig, 0x4a6c7c); const b = new Bygge(), P = 0xa88f78, PL = 0xb79e86, V = 0xe3ddcf, SK = 0xcfc7b6, GL = 0x4c4a47;
    b.prisma([[-0.6, 0.27], [-0.3, 0.33], [0.42, 0.29], [0.6, 0.17], [0.6, -0.16], [0.42, -0.27], [-0.3, -0.33], [-0.6, -0.27]], 0.022, 0, PL, PUTS); b.prisma([[-0.48, 0.25], [0.32, 0.25], [0.5, 0.14], [0.5, -0.13], [0.32, -0.245], [-0.48, -0.25]], 0.045, 0.015, P, PUTS);
    b.i(-0.48, 0.02, 0, -PI / 2, () => trappa(b, 0.44, 0.04, 0.1, 9, 0, 0, 0.1, PL, PUTS)); b.lada(0.5, 0.012, 0.003, 0.02, 0.032, 0.2505, MORK, GLAS, 0); // den breda trappan och ett fönsterband
    /** Ett skal: två halvor som möts i en nock. l är längden, h höjden och w halva bredden; öppningen vetter mot +x. */
    const skalpar = (x, z, l, h, w, v = 0, y = 0.058) => b.i(x, y, z, v, () => {
      const a0 = 0.22, a1 = 1.28, nock = u => { const a = a0 + (a1 - a0) * u; return [-l * 0.72 + l * 1.12 * (Math.cos(a0) - Math.cos(a)) / (Math.cos(a0) - Math.cos(a1)), h * Math.sin(a) / Math.sin(a1), 0]; };
      for (const s of [-1, 1]) {
        const F = [0.02 * l, 0, s * w], Q = (u, t, inat = 0) => { const n = nock(u), m = Math.sin(t * PI) * 0.17 * Math.hypot(n[0] - F[0], n[1], w); return [F[0] + (n[0] - F[0]) * t - m * 0.35, n[1] * t + m * 0.3 - inat * 0.5 * t, F[2] * (1 - t) + s * (m * 0.62 - inat * (1 - t))]; };
        const yta4 = (A, B, C, E, f, ut) => (ut === s > 0 ? b.fyr(A, B, C, E, f, PUTS) : b.fyr(E, C, B, A, f, PUTS)), N = 12, M = 12;
        for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const g = q => [Q(i / N, k / M, q), Q((i + 1) / N, k / M, q), Q((i + 1) / N, (k + 1) / M, q), Q(i / N, (k + 1) / M, q)]; yta4(...g(0), i % 2 ? V : 0xddd6c8, true); yta4(...g(0.006), SK, false); }
        for (let k = 0; k < M; k++) { yta4(Q(1, k / M), Q(1, k / M, 0.006), Q(1, (k + 1) / M, 0.006), Q(1, (k + 1) / M), V, true); const A = Q(0.9, k / M, 0.006), B = Q(0.9, (k + 1) / M, 0.006), c = [A[0], A[1], 0], d = [B[0], B[1], 0], f = k % 3 ? GL : 0x5c5a55; if (s > 0) b.fyr(c, A, B, d, f, GLAS); else b.fyr(d, B, A, c, f, GLAS); }
      }
    });
    for (const [z, v, q] of [[-0.118, 0.06, 1], [0.128, -0.06, 0.86]]) b.i(0, 0, z, v, () => { skalpar(-0.25, 0, 0.22 * q, 0.19 * q, 0.088 * q, PI); skalpar(-0.06, 0, 0.29 * q, 0.35 * q, 0.112 * q); skalpar(0.12, 0, 0.27 * q, 0.255 * q, 0.1 * q); skalpar(0.285, 0, 0.22 * q, 0.17 * q, 0.08 * q); });
    skalpar(-0.4, 0.2, 0.1, 0.08, 0.036); skalpar(-0.435, 0.2, 0.08, 0.055, 0.03, PI); b.klar(fig, 0.2);
  },

  // Herkules torn i A Coruña: den romerska kärnan är 34 m hög och fyrkantig. Överdelen på 21 m och listerna på väggarna är från 1700-talet, som tornet ser ut i dag
  'roman-lighthouse'(fig) {
    const b = new Bygge(), S = 0.0205, G = 0xb0a07c, LJ = 0xc2b390, MO = 0x978864, W = 11.6 * S, H = 34 * S; klippa(b, a => 0.4 * (1 + 0.06 * Math.sin(a * 2 + 1)), 0.05, 0x7b8056, { brant: 0.25, nu: 60, nv: 9, ojamn: 0.03, yta: PUTS }); b.svarv([[0.27, 0], [0.265, 0.045], [0.272, 0.047], [0.272, 0.056], [0, 0.056]], 0, 0.03, 0, G, KVADER, { n: 8 }); b.runt(8, () => b.lada(0.2, 0.022, 0.012, 0, 0.084, 0.243, LJ, KVADER, 0.002));
    const y = 0.084; b.lada(W, H, W, 0, y, 0, G, KVADER, 0.003); b.lada(W * 1.08, 0.012, W * 1.08, 0, y + H - 0.006, 0, LJ, PUTS, 0.004); b.lada(W * 1.12, 0.01, W * 1.12, 0, y + H + 0.004, 0, LJ, PUTS, 0.004);
    sidor(b, W / 2, W / 2, k => { for (let r = 0; r < 6; r++) b.rad(2, W * 0.46, (x, q) => b.fonster(x, y + 0.075 + r * 0.105 + q * 0.02, 0.022, 0.034, { form: 'rak', farg: LJ, karm: 0.0045, ruta: (r + q + k) % 3 ? MO : MORK })); b.i(0, y + 0.02, 0, [0, 0, 0], () => { for (let r = 0; r < 3; r++) b.i(0, 0.08 + r * 0.2, 0.001, [0, 0, 0.18], () => b.lada(W * 0.98, 0.0055, 0.0035, 0, 0, 0, LJ, PUTS, 0.001)); }); if (!k) b.fonster(0, y, 0.045, 0.075, { farg: LJ, karm: 0.007 }); });
    const yt = y + H + 0.013, a = W * 0.36; b.svarv([[W * 0.62, 0], [a * 1.32, 0.05], [a * 1.3, 0.052]], 0, yt, 0, G, KVADER, { n: 8 }); b.svarv([[a * 1.3, 0], [a * 1.3, 0.15], [a * 1.42, 0.155], [a * 1.42, 0.166], [a * 0.95, 0.18]], 0, yt + 0.05, 0, G, KVADER, { n: 8 }); b.runt(8, k => b.i(0, yt + 0.085, a * 1.3 * Math.cos(PI / 8), 0, () => { if (k % 2 === 0) { b.fonster(0, 0, 0.026, 0.055, { form: 'rak', farg: LJ, karm: 0.005 }); b.tri([-0.026, 0.066, 0.006], [0.026, 0.066, 0.006], [0, 0.08, 0.006], LJ, PUTS); } }));
    b.svarv([[a * 0.85, 0], [a * 0.8, 0.06], [a * 0.95, 0.063], [a * 0.95, 0.07], [0, 0.07]], 0, yt + 0.225, 0, G, KVADER, { n: 8 }); b.svarv([[a * 0.42, 0], [a * 0.42, 0.042]], 0, yt + 0.293, 0, 0x5b6468, GLAS, { n: 12 }); b.runt(6, () => b.lada(0.004, 0.042, 0.004, 0, yt + 0.293, a * 0.43, 0xc9c4b5, PLAT, 0)); b.kupol(a * 0.5, 0, yt + 0.334, 0, 0x8d9088, PLAT, { h: 0.75, n: 20 }); b.spira(0, yt + 0.358, 0, 0.03, 0x8d9088); b.klar(fig);
  },

  // Versailles: Ludvig XIII:s lilla slott i tegel och ljus sten med skiffertak kring marmorgården, inneslutet av Le Vaus nya byggnad från 1668–1671 i ljus sten med platt tak.
  // Bara mittpartiet visas; flyglarna mot norr och söder är utelämnade
  'royal-chateau'(fig) {
    const b = new Bygge(), V = 0xd5c5a0, LJ = 0xe0d3b3, TE = 0xa8694f, SKI = 0x59636c, GU = 0xb8954f, FO = { farg: LJ, karm: 0.004, ut: 0.004, ruta: 0x565d61, post: 1, tvar: 2 }; b.lada(1.02, 0.008, 0.86, 0, 0, 0, 0xb9ac92, KVADER, 0.002);
    const nytt = (x, z, w, d, h, sid) => b.i(x, 0.006, z, 0, () => { b.lada(w, h, d, 0, 0, 0, V, PUTS, 0.002); for (const [y, t] of [[0.088, 0.006], [h - 0.05, 0.007], [h - 0.004, 0.009]]) b.lada(w + t * 1.6, t, d + t * 1.6, 0, y, 0, LJ, PUTS, 0.002); sidor(b, w / 2, d / 2, (k, l) => { if (!sid.includes(k)) return; const n = Math.round(l / 0.062), bw = l / n; b.rad(n, l - bw, q => { b.fonster(q, 0.008, 0.026, 0.068, FO); b.fonster(q, 0.106, 0.026, 0.084, FO); b.fonster(q, h - 0.037, 0.022, 0.026, { ...FO, form: 'rak', tvar: 0 }); }); b.rad(n + 1, l - 0.012, q => { b.lada(0.0075, h - 0.147, 0.006, q, 0.095, 0.001, LJ, PUTS, 0.002); b.svarv([[0.004, 0], [0.0025, 0.004], [0.0055, 0.01], [0.002, 0.016], [0, 0.021]], q, h + 0.02, -0.004, LJ, PUTS, { n: 6, plan: false }); }); b.lada(l, 0.003, 0.006, 0, h + 0.017, -0.004, LJ, PUTS, 0); b.rad(n * 4, l - 0.012, q => b.lada(0.004, 0.013, 0.004, q, h + 0.005, -0.004, LJ, PUTS, 0)); }); });
    nytt(0, -0.325, 1.0, 0.2, 0.25, [1, 2, 3]); b.par(s => nytt(s * 0.395, 0.0, 0.21, 0.47, 0.25, s > 0 ? [0, 1] : [0, 3]));
    const FT = { farg: LJ, karm: 0.005, ut: 0.004, ruta: 0x5a6266, form: 'rak', post: 1, tvar: 2 }; // det gamla slottet kring gården
    const gammalt = (x, z, l, d, v, bakat = false) => b.i(x, 0.006, z, v, () => { const h = 0.175; b.lada(l, h, d, 0, 0, 0, TE, TEGEL, 0.001); const n = Math.round(l / 0.066); b.i(0, 0, d / 2, 0, () => { b.rad(n, l * (1 - 1 / n), q => { b.fonster(q, 0.012, 0.026, 0.06, FT); b.fonster(q, 0.098, 0.026, 0.058, FT); }); b.lada(l, 0.006, 0.006, 0, 0.084, 0, LJ, PUTS, 0.001); b.lada(l + 0.008, 0.008, 0.014, 0, h - 0.006, 0, LJ, PUTS, 0.002); }); b.svarv([[0, 0], [0, 0.001]], 0, 0, 0, TE); const T = [[-d / 2 - 0.004, 0], [d / 2 + 0.004, 0], [d / 2 - 0.022, 0.075], [d * 0.12, 0.1], [-d * 0.12, 0.1], [-d / 2 + 0.022, 0.075]]; b.i(0, h, 0, -PI / 2, () => b.skiva(T.map(([a, c]) => [-a, c]).reverse(), l, -l / 2, SKI, PANNOR)); if (!bakat) b.rad(Math.max(2, n - 1), l * 0.72, q => b.i(q, h + 0.004, d / 2 - 0.008, 0, () => { b.lada(0.03, 0.036, 0.03, 0, 0, -0.012, LJ, PUTS, 0.001); b.fonster(0, 0.004, 0.018, 0.028, { farg: LJ, karm: 0.003, ut: 0.007 }); b.svarv([[0.02, 0], [0.016, 0.007], [0, 0.01]], 0, 0.036, -0.008, SKI, PLAT, { n: 10, plan: false }); })); b.lada(l, 0.004, 0.008, 0, h + 0.099, 0, GU, PLAT, 0.001); });
    gammalt(0, -0.16, 0.44, 0.13, 0); b.par(s => gammalt(s * 0.215, 0.045, 0.37, 0.11, -s * PI / 2)); b.i(0, 0.006, -0.094, 0, () => { b.lada(0.15, 0.005, 0.034, 0, 0.088, 0.017, LJ, PUTS, 0.001); b.rad(4, 0.13, x => kolonn(b, x, 0, 0.026, 0.088, 0.0055, 0xb98e7c, 'dorisk', 10)); b.i(0, 0.17, 0.006, 0, () => { b.lada(0.075, 0.05, 0.01, 0, 0, 0, LJ, PUTS, 0.002); b.i(0, 0.028, 0.006, [PI / 2, 0, 0], () => b.svarv([[0.017, 0], [0.017, 0.003], [0, 0.003]], 0, 0, 0, GU, PLAT, { n: 20, plan: false })); gavelfalt(b, 0.09, 0.024, 0, 0.05, 0.006, LJ, V, 0.005); }); });
    for (let k = 0; k < 6; k++) b.lada(0.02, 0.05, 0.028, (k - 2.5) * 0.075, 0.262, -0.19, TE, TEGEL, 0.002); for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) if ((i + k) % 2) b.lada(0.05, 0.0015, 0.05, (i - 2.5) * 0.05, 0.0075, k * 0.05 - 0.06, 0x8d8578, PUTS, 0); // marmorgårdens rutor
    b.klar(fig, 0.35);
  },

  // Persiska väderkvarnar i en rad, som i Nashtifan: stående vingar av trä kring en lodrät axel mellan höga lermurar, ovanpå ett hus av lera där kvarnstenen låg
  'windmill'(fig) {
    const b = new Bygge(), L = 0xb08e66, LJ = 0xbf9e76, TR = 0x74573d, TL = 0xa08058, n = 4, bay = 0.265, h0 = 0.2, h1 = 0.37, D = 0.36; lerkropp(b, n * bay + 0.17, h0 + 0.02, D + 0.17, 0, 0, 0, L, { smal: 0.05, kant: 0.25, ojamn: 0.02, rund: 0.06, nu: 60, nv: 12 });
    for (let k = 0; k <= n; k++) { const x = (k - n / 2) * bay; lerkropp(b, 0.066, h1 + 0.03 + 0.012 * brus3(k * 3, 1), D, x, h0, 0, k % 2 ? LJ : L, { smal: 0.22, kant: 0.45, ojamn: 0.035, rund: 0.08, fro: k + 2, nu: 26, nv: 12 }); }
    for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * bay, v = 0.3 + k * 0.37, hv = h1 * 0.86, R = 0.098; b.i(x + 0.055, h0 + 0.012, -D / 2 + 0.05, 0, () => b.lada(0.09, h1 * 0.9, 0.022, 0, 0, 0, LJ, PUTS, 0.006)); // muren som täcker halva öppningen mot vinden
      b.stang([x, h0, 0], [x, h0 + h1 + 0.045, 0], 0.0085, TR, TRA, 8); b.i(x, h0 + 0.02, 0, v, () => b.runt(8, () => { for (const y of [0.02, 0.5, 0.97]) b.stang([0, hv * y, 0], [0, hv * y, R], 0.0026, TR, TRA, 4); for (let q = 0; q < 4; q++) b.lada(0.0035, hv * 0.94, 0.0135, 0, hv * 0.02, R * 0.5 + q * 0.0135, q % 2 ? TL : 0xb09068, TRA, 0.0005); })); }
    b.fritt(() => { for (const z of [-0.035, 0.035]) b.stang([-n * bay / 2 - 0.05, h0 + h1 + 0.03, z], [n * bay / 2 + 0.05, h0 + h1 + 0.034, z], 0.0085, TR, TRA, 7); }); b.rad(n, bay * (n - 1), (x, k) => { if (k !== 2) b.i(x, 0, (D + 0.17) / 2 + 0.004, [-0.05, 0, 0], () => b.fonster(0, 0, 0.055, 0.105, { farg: LJ, karm: 0.012, ut: 0.014 })); });
    b.klar(fig, 0.4);
  },
};
