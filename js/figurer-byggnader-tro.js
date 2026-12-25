// Kyrkor, moskéer och gravmonument i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellen i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Materialen och skuggorna kommer ur js/figurer-murverk.js. Förenklade, inga rekonstruktioner.
import { Bygge, oppning, PUTS, KVADER, TEGEL, PLAT, KAKEL, MARMOR as MARMORYTA } from './figurer-murverk.js';

const BLY = 0x868b8f, GULD = 0xb0914f, MARMOR = 0xe4ddd0;
/** Smal minaret eller hörntorn: skaft med balkonger och en topp. nivaer är höjderna där balkongerna sitter. */
function minaret(b, x, z, y, h, r, nivaer, farg, yta, topp) {
  b.i(x, y, z, 0, () => {
    const p = [[r * 1.25, 0], [r * 1.25, h * 0.03], [r, h * 0.05]];
    for (const v of nivaer) p.push([r * (1 - 0.18 * v), h * v - r * 0.7], [r * 1.4, h * v - r * 0.05], [r * 1.4, h * v + r * 0.3], [r * (0.96 - 0.18 * v), h * v + r * 0.3]);
    p.push([r * 0.78, h], [0, h]);
    b.svarv(p, 0, 0, 0, farg, yta, { n: 20, plan: false });
    topp(b, h, r);
  });
}
/** Liten öppen paviljong på pelare med kupol. */
function chattri(b, x, y, z, r, h, farg, kupol) {
  b.i(x, y, z, 0, () => {
    b.svarv([[r * 1.1, 0], [r * 1.1, h * 0.12], [0, h * 0.12]], 0, 0, 0, farg, PUTS, { n: 8 });
    b.fritt(() => { b.runt(8, () => b.stam(r * 0.1, r * 0.1, h * 0.5, 0, h * 0.1, r * 0.86, farg, PUTS, 6), Math.PI / 8); b.svarv([[r * 1.25, 0], [r * 1.25, h * 0.08], [r, h * 0.14], [0, h * 0.14]], 0, h * 0.58, 0, farg, PUTS, { n: 8 }); });
    b.stam(r * 0.6, r * 0.6, h * 0.5, 0, h * 0.1, 0, 0x5d574e, PUTS, 8);
    b.kupol(r * 0.95, 0, h * 0.7, 0, kupol, PUTS, { h: 1.15, lok: 0.1, n: 20 });
    b.spira(0, h * 0.7 + r * 1.05, 0, h * 0.35, GULD);
  });
}

export const byggnaderTro = {
  // Hagia Sofia som den byggdes på 530-talet, utan minareterna, som är osmanska: 82 x 73 m och 55 m hög, en flack kupol på en krans av 40 fönster,
  // halvkupoler i öster och väster och stora fönsterbågar i norr och söder. Framsidan är söder. Strävtornens form är avläst ur händelsens foto
  'domed-church'(fig) {
    const b = new Bygge(), ROD = 0xbb8d74, LJUST = 0xc6a78c, F = { farg: 0xcfb79e, karm: 0.004, ut: 0.004 };
    b.lada(1.0, 0.2, 0.9, 0, 0, 0, ROD, TEGEL); b.lada(1.02, 0.012, 0.92, 0, 0.2, 0, LJUST, PUTS);
    b.lada(0.9, 0.075, 0.76, 0, 0.21, 0, ROD, TEGEL); b.svangtak(0.93, 0.79, 0.045, 0.3, 0, 0.29, 0, BLY, PLAT, { svang: 0, lyft: 0, topp: 0.55 });
    b.lada(0.1, 0.15, 0.62, -0.53, 0, 0, LJUST, TEGEL); b.svangtak(0.13, 0.64, 0.03, 0, -0.53, 0.15, 0, BLY, PLAT, { svang: 0, lyft: 0 }); // förhallen i väster
    for (const [v, l] of [[0, 1], [-Math.PI / 2, 0.9], [Math.PI / 2, 0.9]]) b.i(0, 0, 0, v, () => {
      const djup = v ? 0.501 : 0.451;
      b.i(0, 0, djup, 0, () => { b.rad(11, l * 0.86, x => b.fonster(x, 0.115, 0.036, 0.062, F)); if (!v) b.rad(9, l * 0.84, x => b.fonster(x, 0.02, 0.034, 0.06, F)); });
      b.i(0, 0, v ? 0.451 : 0.381, 0, () => b.rad(9, l * 0.7, x => b.fonster(x, 0.226, 0.03, 0.045, F)));
    });
    // Kärnan: fyra strävtorn, bågarna mellan dem och halvkupolerna
    b.par(sz => b.par(sx => {
      b.lada(0.085, 0.42, 0.2, sx * 0.255, 0, sz * 0.3, ROD, TEGEL); b.svangtak(0.1, 0.215, 0.035, 0, sx * 0.255, 0.42, sz * 0.3, BLY, PLAT, { svang: 0, lyft: 0 });
      b.kupol(0.1, sx * 0.32, 0.3, sz * 0.15, BLY, PLAT, { h: 0.85 });
    }));
    b.lada(0.44, 0.27, 0.42, 0, 0.21, 0, ROD, TEGEL);
    b.par(s => b.i(0, 0, s * 0.21, s > 0 ? 0 : Math.PI, () => {
      const bage = oppning(0.4, 0.29, 'rund');
      b.i(0, 0.2, 0, 0, () => b.skiva(oppning(0.4, 0.29, 'rund', 0.02), 0.03, 0, LJUST, TEGEL, [bage.slice().reverse()]));
      b.i(0, 0, 0.004, 0, () => { b.rad(7, 0.3, x => b.fonster(x, 0.3, 0.03, 0.055, F)); b.rad(5, 0.2, x => b.fonster(x, 0.375, 0.03, 0.05, F)); b.fonster(0, 0.436, 0.05, 0.03, F); });
    }));
    b.par(s => { b.svarv([[0.2, 0], [0.2, 0.09]], s * 0.21, 0.24, 0, ROD, TEGEL, { fran: s > 0 ? 0 : Math.PI, varv: Math.PI }); b.kupol(0.205, s * 0.21, 0.33, 0, BLY, PLAT, { h: 0.78, fran: s > 0 ? 0 : Math.PI, varv: Math.PI });
      b.i(s * 0.21, 0, 0, 0, () => b.rad(5, 2.2, v => b.i(0, 0, 0, s * Math.PI / 2 + v, () => b.i(0, 0, 0.2, 0, () => b.fonster(0, 0.27, 0.026, 0.042, F))))); });
    b.svarv([[0.225, 0], [0.225, 0.02], [0.2, 0.02], [0.2, 0.075], [0.212, 0.08]], 0, 0.478, 0, LJUST, PUTS, { n: 40, plan: false });
    b.runt(40, () => { b.lada(0.012, 0.055, 0.022, 0, 0.498, 0.205, LJUST, PUTS, 0.002); b.i(0, 0, 0.2005, 0, () => b.fonster(0.0162, 0.503, 0.016, 0.04, { karm: 0 })); }); // de 40 fönstren
    b.kupol(0.212, 0, 0.556, 0, BLY, PLAT, { h: 0.62, n: 40 });
    b.spira(0, 0.685, 0, 0.055, GULD);
    b.klar(fig);
  },

  // Taj Mahal: sockeln är 95,5 m i sida, gravbyggnaden 57,3 m med avskurna hörn, portalerna 33 m, trumman 12 m, kupolen 23 m och spiran 9,6 m
  'white-dome'(fig) {
    const b = new Bygge(), L = 0.345, F = 0.225, VAGG = 0.3, bas = 0.072, M = { farg: 0xf0eadf, ruta: 0x77706a, karm: 0.007 };
    const plan = [[-F, L], [F, L], [L, F], [L, -F], [F, -L], [-F, -L], [-L, -F], [-L, F]];
    b.lada(1.15, bas, 1.15, 0, 0, 0, MARMOR, MARMORYTA); b.lada(1.165, 0.008, 1.165, 0, bas - 0.004, 0, 0xeee8dc, PUTS);
    b.runt(4, () => b.i(0, 0, 0.576, 0, () => b.rad(13, 1.02, x => b.fonster(x, 0.012, 0.05, 0.044, { form: 'lok', karm: 0, ruta: 0xa39c90 }))));
    b.prisma(plan, VAGG, bas, 0xe9e2d5, MARMORYTA); b.prisma(plan.map(p => p.map(v => v * 1.012)), 0.01, bas + VAGG - 0.006, 0xf0eadf);
    b.runt(4, () => {
      b.lada(0.225, 0.395, 0.05, 0, bas, L - 0.012, 0xece5d8, MARMORYTA); // portalens höga ram
      b.par(s => { b.stam(0.009, 0.009, 0.42, s * 0.117, bas, L + 0.014, 0xf0eadf, PUTS, 8); b.spira(s * 0.117, bas + 0.42, L + 0.014, 0.05, MARMOR, 0.008); });
      b.i(0, bas, L + 0.0135, 0, () => { b.fonster(0, 0.004, 0.142, 0.3, { ...M, form: 'spets', karm: 0.012, ruta: 0x8c857c }); b.i(0, 0, 0.002, 0, () => { b.fonster(0, 0.004, 0.06, 0.1, { ...M, form: 'spets', ruta: 0x4b443d }); b.fonster(0, 0.13, 0.05, 0.08, { ...M, form: 'spets', ruta: 0x5b544c }); }); });
      b.par(s => b.i(s * 0.17, bas, L, 0, () => { for (const y of [0.014, 0.155]) b.fonster(0, y, 0.062, 0.118, { ...M, form: 'spets' }); }));
    });
    b.runt(4, () => b.i(0, bas, (L + F) / Math.SQRT2, 0, () => { for (const y of [0.014, 0.155]) b.fonster(0, y, 0.066, 0.118, { ...M, form: 'spets' }); }), Math.PI / 4);
    const y = bas + VAGG;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      chattri(b, sx * 0.205, y, sz * 0.205, 0.05, 0.125, MARMOR, 0xe9e2d5);
      minaret(b, sx * 0.535, sz * 0.535, bas, 0.44, 0.027, [0.34, 0.66, 0.97], 0xe6dfd1, MARMORYTA, (q, h, r) => chattri(q, 0, h, 0, r * 0.95, 0.055, MARMOR, 0xe9e2d5));
    }
    b.svarv([[0.142, 0], [0.142, 0.125], [0.152, 0.132], [0.152, 0.145]], 0, y, 0, 0xe6dfd1, MARMORYTA, { n: 40, plan: false });
    b.kupol(0.146, 0, y + 0.145, 0, 0xece5d9, MARMORYTA, { h: 1.85, lok: 0.2, n: 44 });
    b.spira(0, y + 0.145 + 0.262, 0, 0.115, GULD, 0.011);
    b.klar(fig);
  },

  // Kölnerdomen som den stod färdig 1880: tornen 157 m, takåsen 61 m, takryttaren 109 m, längd 145 m och 86 m över tvärskeppet
  'gothic-twin-spires'(fig) {
    const b = new Bygge(), S = 0.0079, STEN = 0x85766a, LJ = 0x9c8e7d, TAK = 0x8b8f8c, G = { form: 'spets', farg: LJ, karm: 0.005 };
    const fial = (x, y, z, h, r = 0.011) => { b.lada(r * 1.5, h * 0.5, r * 1.5, x, y, z, STEN, KVADER, 0.001); b.svarv([[r, 0], [r * 0.75, h * 0.06], [0, h * 0.55]], x, y + h * 0.5, z, LJ, PUTS, { n: 4 }); };
    const nock = 61.1 * S, mur = 45 * S, z1 = 0.4, z0 = -0.5;
    // Långhuset och koret: högt mittskepp, låga sidoskepp, strävbågar och fialer
    b.lada(0.36, 18 * S * 1.15, 0.86, 0, 0, -0.03, STEN, KVADER); b.svarv([[0.18, 0], [0.18, 0.163], [0, 0.18]], 0, 0, -0.46, STEN, KVADER, { n: 14, fran: Math.PI / 2, varv: Math.PI, plan: true });
    b.lada(0.13, mur, 0.86, 0, 0, -0.03, STEN, KVADER); b.svarv([[0.065, 0], [0.065, mur], [0, nock]], 0, 0, -0.46, STEN, KVADER, { n: 10, fran: Math.PI / 2, varv: Math.PI, plan: true });
    b.i(0, 0, -0.03, Math.PI / 2, () => b.sadeltak(0.86, nock - mur, 0.15, 0, mur, 0, TAK, PLAT));
    b.lada(0.66, 0.16, 0.2, 0, 0, -0.16, STEN, KVADER); b.gavelhus(0.66, mur, nock - mur, 0.001, 0, 0, -0.16, STEN, KVADER, TAK, PLAT, 0.002);
    b.i(0, 0, -0.16, 0, () => { b.lada(0.66, mur, 0.13, 0, 0, 0, STEN, KVADER); b.sadeltak(0.665, nock - mur, 0.15, 0, mur, 0, TAK, PLAT);
      b.par(s => b.i(s * 0.331, 0, 0, s * Math.PI / 2, () => { b.tri([-0.065, mur, 0], [0.065, mur, 0], [0, 70 * S, 0], STEN, KVADER); b.fonster(0, 0.17, 0.07, 0.2, { ...G, post: 3 }); b.fonster(0, 0.01, 0.04, 0.09, G); b.par(q => { b.lada(0.018, mur + 0.02, 0.02, q * 0.07, 0, 0, STEN, KVADER, 0.002); fial(q * 0.07, mur, 0.004, 0.11); }); })); });
    for (const z of [0.27, 0.19, 0.11, 0.03, -0.05, -0.27, -0.35, -0.43]) b.par(s => {
      b.i(s * 0.066, 0, z, s * Math.PI / 2, () => b.fonster(0.04, 0.2, 0.046, 0.14, { ...G, post: 1 }));
      b.i(s * 0.181, 0, z, s * Math.PI / 2, () => b.fonster(0.04, 0.035, 0.044, 0.1, { ...G, post: 1 }));
      b.lada(0.03, 0.2, 0.012, s * 0.19, 0, z, STEN, KVADER, 0.002); fial(s * 0.185, 0.2, z, 0.12); fial(s * 0.125, 0.2, z, 0.13, 0.009);
      b.fritt(() => { b.stang([s * 0.185, 0.21, z], [s * 0.066, 0.31, z], 0.0045, LJ, PUTS, 4); b.stang([s * 0.185, 0.17, z], [s * 0.066, 0.25, z], 0.0045, LJ, PUTS, 4); });
      fial(s * 0.068, mur - 0.01, z, 0.07, 0.007);
    });
    b.svarv([[0.02, 0], [0.02, 0.12], [0.026, 0.125], [0, 0.4]], 0, nock - 0.02, -0.16, TAK, PLAT, { n: 8 }); // takryttaren
    // Västfasaden: två torn med genombrutna spiror
    b.lada(0.12, 0.5, 0.16, 0, 0, z1, STEN, KVADER); b.i(0, 0.5, z1 + 0.081, 0, () => b.tri([-0.062, 0, 0], [0.062, 0, 0], [0, 0.13, 0], STEN, KVADER));
    b.i(0, 0, z1 + 0.081, 0, () => { b.fonster(0, 0.0, 0.06, 0.13, { ...G, karm: 0.012, ut: 0.014 }); b.skiva([[-0.055, 0.125], [0.055, 0.125], [0, 0.24]], 0.01, 0, LJ, PUTS); b.fonster(0, 0.24, 0.075, 0.22, { ...G, post: 3 }); });
    b.par(s => b.i(s * 0.15, 0, z1, 0, () => {
      b.lada(0.185, 0.36, 0.185, 0, 0, 0, STEN, KVADER); b.lada(0.165, 0.24, 0.165, 0, 0.36, 0, STEN, KVADER);
      b.svarv([[0.075, 0], [0.072, 0.21], [0.078, 0.215], [0.078, 0.225]], 0, 0.6, 0, STEN, KVADER, { n: 8 });
      for (const [y, d, h] of [[0.0, 0.186, 0.36], [0.36, 0.166, 0.24]]) { b.runt(4, () => { b.i(0, y, d / 2, 0, () => { for (const x of [-0.042, 0.042]) { b.fonster(x, h * 0.1, 0.044, h * 0.34, { ...G, post: 1 }); b.fonster(x, h * 0.52, 0.044, h * 0.38, { ...G, post: 1 }); } }); b.par(q => { b.lada(0.022, h + 0.02, 0.028, q * (d / 2 - 0.008), y, d / 2, STEN, KVADER, 0.002); fial(q * (d / 2 - 0.004), y + h, d / 2, 0.13); }); fial(0, y + h - 0.01, d / 2, 0.1, 0.009); }); b.lada(d + 0.012, 0.01, d + 0.012, 0, y + h - 0.005, 0, LJ); }
      b.runt(8, () => { b.i(0, 0.6, 0.068, 0, () => b.fonster(0, 0.02, 0.034, 0.16, { ...G, post: 1, karm: 0.004 })); }); b.runt(4, () => fial(0, 0.6, 0.095, 0.24, 0.015), Math.PI / 4);
      const y = 0.825, h = 157.4 * S - y - 0.03;
      b.svarv([[0.055, 0], [0.003, h]], 0, y, 0, 0x4c443b, PUTS, { n: 8 }); // mörkret innanför spirans stenverk
      b.runt(8, () => { b.stang([0, y, 0.077], [0, y + h, 0.004], 0.0055, LJ, PUTS, 4); for (let k = 1; k < 13; k++) { const r = 0.077 * (1 - k / 13.5); b.lada(0.006, 0.012, 0.012, 0, y + h * k / 13.5, r + 0.004, LJ, PUTS, 0.001); } }, Math.PI / 8);
      for (let k = 1; k < 12; k++) { const r = 0.074 * (1 - k / 12.2); b.svarv([[r, 0], [r + 0.001, 0.008]], 0, y + h * k / 12.2, 0, LJ, PUTS, { n: 8 }); }
      b.runt(8, () => fial(0, y - 0.01, 0.078, 0.06, 0.007), Math.PI / 8);
      b.spira(0, y + h - 0.004, 0, 0.034, LJ, 0.012);
    }));
    b.klar(fig);
  },

  // Sagrada Família med mittornen på plats (Jesustornet 172,5 m, Maria 138 m, evangelisterna 135 m) och Födelsefasadens fyra torn (98-107 m) framåt
  'spired-basilica'(fig) {
    const b = new Bygge(), S = 0.0073, STEN = 0xb09c80, NY = 0xc7bba6, G = { form: 'spets', farg: NY, karm: 0.004 };
    /** Ett högt torn som smalnar av som en kottspets, med rader av springor. */
    const torn = (x, z, h, r, farg, topp, rader = 11) => b.i(x, 0, z, 0, () => {
      const R = t => r * (1 - t ** 2.6 * 0.86), p = []; for (let k = 0; k <= 14; k++) p.push([R(k / 14), h * k / 14]);
      b.svarv(p, 0, 0, 0, farg, KVADER, { n: 20, plan: false });
      for (let k = 0; k < rader; k++) { const t = 0.4 + 0.52 * k / rader; b.runt(8, () => b.i(0, h * t, R(t) + 0.0005, 0, () => b.fonster(0, 0, r * 0.2 * (1 - t * 0.45), h * 0.028, { form: 'rak', karm: 0, ruta: 0x4a4036 })), k * 0.2); }
      topp(h, r);
    });
    const hogtopp = (h, r) => { b.svarv([[r * 0.2, 0], [r * 0.16, h * 0.05], [r * 0.34, h * 0.062], [r * 0.12, h * 0.085], [0, h * 0.1]], 0, h - 0.004, 0, 0xb39a5e, PUTS, { n: 8 }); };
    // Långhuset ligger längs x med absiden till vänster, tvärskeppet mellan Födelsefasaden (framåt) och Passionsfasaden (bakåt)
    b.lada(0.5, 0.2, 0.33, 0.08, 0, 0, NY, KVADER); b.svangtak(0.51, 0.34, 0.05, 0.4, 0.08, 0.2, 0, 0x9d917d, PLAT, { svang: 0, lyft: 0 });
    b.lada(0.5, 0.33, 0.13, 0.08, 0, 0, NY, KVADER); b.sadeltak(0.5, 0.05, 0.145, 0.08, 0.33, 0, 0x9d917d, PLAT);
    b.svarv([[0.17, 0], [0.17, 0.2], [0.13, 0.23], [0.13, 0.33], [0, 0.4]], -0.17, 0, 0, NY, KVADER, { n: 14, plan: true });
    b.i(-0.17, 0, 0, 0, () => b.runt(9, () => { b.i(0, 0, 0.169, 0, () => b.fonster(0, 0.04, 0.034, 0.12, G)); b.svarv([[0.01, 0], [0.01, 0.23], [0, 0.29]], 0.06, 0, 0.166, NY, KVADER, { n: 6 }); }, 0.2));
    b.lada(0.3, 0.33, 0.36, 0, 0, 0, NY, KVADER); b.i(0, 0, 0, Math.PI / 2, () => b.sadeltak(0.36, 0.05, 0.31, 0, 0.33, 0, 0x9d917d, PLAT));
    b.i(0, 0, 0.1655, 0, () => b.rad(4, 0.13, x => b.fonster(x, 0.04, 0.026, 0.12, G), 0.24)); b.i(0, 0, 0.0655, 0, () => b.rad(4, 0.13, x => b.fonster(x, 0.24, 0.026, 0.07, G), 0.24)); b.rad(5, 0.17, x => { b.lada(0.008, 0.25, 0.014, x, 0, 0.17, NY, KVADER, 0.001); b.svarv([[0.008, 0], [0, 0.03]], x, 0.25, 0.17, STEN, PUTS, { n: 4 }); }, 0.24);
    b.par(s => b.par(q => torn(s * 0.088, q * 0.088, 125 * S, 0.044, NY, (h, r) => { b.svarv([[r * 0.2, 0], [r * 0.24, 0.03], [0, 0.075]], 0, h - 0.004, 0, 0xd8d2c4, PUTS, { n: 6 }); }))); // evangelisterna
    torn(-0.2, 0, 130 * S, 0.055, NY, (h, r) => hogtopp(h, r * 0.9));
    torn(0, 0, 157 * S, 0.066, NY, (h, r) => { b.svarv([[r * 0.22, 0], [r * 0.3, 0.02], [r * 0.12, 0.045]], 0, h - 0.004, 0, 0xd8d2c4, PUTS, { n: 8 }); b.lada(0.014, 0.075, 0.014, 0, h + 0.035, 0, 0xe2ddd0); b.lada(0.05, 0.014, 0.014, 0, h + 0.075, 0, 0xe2ddd0); b.lada(0.014, 0.014, 0.05, 0, h + 0.075, 0, 0xe2ddd0); }, 13);
    for (const [x, m, m2] of [[-0.165, 98, 107], [-0.057, 107, 112], [0.057, 107, 112], [0.165, 98, 107]]) { torn(x, 0.215, m * S * 0.92, 0.044, STEN, hogtopp, 12); torn(x, -0.215, m2 * S * 0.92, 0.044, NY, hogtopp, 12); }
    b.lada(0.41, 0.25, 0.09, 0, 0, 0.215, STEN, KVADER); b.lada(0.41, 0.25, 0.09, 0, 0, -0.215, NY, KVADER);
    for (const [x, w, h] of [[-0.12, 0.1, 0.3], [0, 0.12, 0.42], [0.12, 0.1, 0.3]]) b.i(x, 0, 0.25, 0, () => {
      b.skiva([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.5], [w * 0.2, h * 0.82], [0, h], [-w * 0.2, h * 0.82], [-w / 2, h * 0.5]], 0.035, 0, 0xa08c70, KVADER, [oppning(w * 0.62, h * 0.52, 'spets').slice().reverse()]);
      b.i(0, 0, 0.012, 0, () => b.fonster(0, 0, w * 0.6, h * 0.5, { form: 'spets', karm: 0, ruta: 0x5a4d40 }));
      for (let k = 0; k < 5; k++) b.par(s => b.svarv([[0.006, 0], [0.007, 0.012], [0, 0.03]], s * w * (0.44 - k * 0.09), h * (0.52 + k * 0.095), 0.04, STEN, PUTS, { n: 6 }));
    });
    b.klar(fig);
  },

  // Mir-i Arab-madrasan: 73 x 55 m, tvåvåningsfasad med hög portal och loggior, runda hörntorn och två blå kupoler på höga trummor
  'twin-dome-madrasa'(fig) {
    const b = new Bygge(), LER = 0xc3a67a, LJ = 0xcdb48a, TURKOS = 0x4f8a8b, BLA = 0x4b6480, V = 0.23;
    const nisch = (x, y, w, h) => b.i(x, y, 0, 0, () => { b.lada(w + 0.022, h + 0.02, 0.004, 0, 0, 0.002, LJ, TEGEL, 0); b.i(0, 0.006, 0.0045, 0, () => { b.fonster(0, 0, w, h * 0.92, { form: 'spets', karm: 0.004, farg: BLA, yta: KAKEL, ruta: 0x6d5c46 }); b.i(0, 0, 0.002, 0, () => b.fonster(0, 0, w * 0.45, h * 0.42, { form: 'rak', karm: 0, ruta: 0x3b3128 })); }); });
    b.lada(1.1, V, 0.2, 0, 0, 0.31, LER, TEGEL); b.par(s => b.lada(0.2, V * 0.92, 0.82, s * 0.45, 0, 0, LER, TEGEL)); b.lada(1.1, V * 0.92, 0.2, 0, 0, -0.31, LER, TEGEL);
    b.lada(1.11, 0.01, 0.21, 0, V - 0.004, 0.31, LJ, PUTS);
    b.i(0, 0, 0.41, 0, () => b.par(s => { for (const x of [0.2, 0.29, 0.38, 0.47]) for (const y of [0.012, 0.122]) nisch(s * x, y, 0.062, 0.094); }));
    b.i(-0.55, 0, 0, -Math.PI / 2, () => b.rad(7, 0.66, x => nisch(x, 0.03, 0.055, 0.09)));
    // Portalen
    b.lada(0.27, 0.37, 0.08, 0, 0, 0.4, LER, TEGEL); b.i(0, 0, 0.4405, 0, () => {
      b.lada(0.25, 0.35, 0.003, 0, 0.01, 0.0015, BLA, KAKEL, 0); b.lada(0.2, 0.32, 0.004, 0, 0.0, 0.0035, LJ, TEGEL, 0);
      b.i(0, 0, 0.006, 0, () => { b.fonster(0, 0, 0.152, 0.28, { form: 'spets', karm: 0.011, farg: TURKOS, yta: KAKEL, ruta: 0x7b684e }); b.i(0, 0, 0.002, 0, () => { b.fonster(0, 0, 0.05, 0.1, { form: 'spets', farg: BLA, yta: KAKEL }); b.fonster(0, 0.13, 0.05, 0.075, { form: 'spets', farg: BLA, yta: KAKEL, ruta: 0x4c4033 }); }); });
    });
    b.par(s => { b.stam(0.017, 0.014, 0.4, s * 0.138, 0, 0.436, LJ, TEGEL); b.svarv([[0.046, 0], [0.038, 0.24], [0.044, 0.25], [0.044, 0.262], [0, 0.275]], s * 0.55, 0, 0.41, LER, TEGEL, { n: 18, plan: false }); });
    // Kupolerna
    b.par(s => b.i(s * 0.37, 0, 0.27, 0, () => {
      b.svarv([[0.118, 0], [0.118, 0.03], [0.101, 0.045], [0.101, 0.15], [0.107, 0.155], [0.107, 0.165]], 0, V - 0.01, 0, [LER, LER, BLA, LJ], TEGEL, { n: 32, plan: false });
      b.svarv([[0.1025, 0], [0.1025, 0.05]], 0, V + 0.075, 0, BLA, KAKEL, { n: 32, plan: false });
      b.runt(16, () => b.i(0, 0, 0.101, 0, () => b.fonster(0, V + 0.038, 0.014, 0.032, { form: 'spets', karm: 0.002, farg: LJ })));
      b.kupol(0.107, 0, V + 0.155, 0, TURKOS, KAKEL, { h: 1.35, lok: 0.09, n: 36 }); b.spira(0, V + 0.295, 0, 0.045, GULD, 0.006);
    }));
    b.klar(fig);
  },

  // Gröna moskén i Bursa som den byggdes: kubisk i två våningar med marmorfasad, hög portal med stalaktitvalv, omvänd T-plan och kupoler med
  // blått och grönt kakel, den mellersta högst. Minareterna kom senare och kupolernas bly är också senare
  'domed-mosque'(fig) {
    const b = new Bygge(), GRON = 0x568178, MUR = 0xb8a78a, M = { farg: 0xeee7da, ruta: 0x4a433c, karm: 0.007 };
    const kupol = (x, z, y, r, h) => { b.svarv([[r * 1.12, 0], [r * 1.08, h]], x, y, z, MUR, KVADER, { n: 8 }); b.i(x, y, z, 0, () => b.runt(8, () => b.i(0, 0, r * 1.02, 0, () => b.fonster(0, h * 0.25, 0.024, h * 0.55, { ...M, karm: 0.003 })))); b.kupol(r, x, y + h, z, GRON, KAKEL, { h: 0.86 }); b.spira(x, y + h + r * 0.85, z, 0.06, GULD, 0.007); };
    b.lada(0.88, 0.36, 0.34, 0, 0, 0.17, MUR, KVADER); b.lada(0.88, 0.27, 0.3, 0, 0, -0.1, MUR, KVADER); b.lada(0.36, 0.33, 0.3, 0, 0, -0.36, MUR, KVADER);
    b.lada(0.9, 0.36, 0.025, 0, 0, 0.35, MARMOR, MARMORYTA); b.lada(0.92, 0.016, 0.38, 0, 0.36, 0.175, 0xeae3d6); b.lada(0.89, 0.012, 0.3, 0, 0.27, -0.1, 0xcabfa9);
    b.i(0, 0, 0.3635, 0, () => {
      b.par(s => { for (const x of [0.2, 0.36]) { b.fonster(s * x, 0.045, 0.062, 0.1, { ...M, form: 'rak', karm: 0.013, post: 2, tvar: 2 }); b.fonster(s * x, 0.215, 0.075, 0.1, { ...M, form: 'spets', karm: 0.011, ruta: 0x5d554c }); b.fonster(s * x, 0.156, 0.07, 0.028, { ...M, form: 'spets', karm: 0.003, ruta: 0x8d8577 }); } b.fonster(s * 0.28, 0.03, 0.032, 0.1, { ...M, ruta: 0x9b9282 }); });
      b.lada(0.23, 0.39, 0.03, 0, 0, 0.015, 0xece5d8, MARMORYTA); b.lada(0.24, 0.018, 0.04, 0, 0.385, 0.018, 0xf0eadf);
      b.i(0, 0, 0.0305, 0, () => { b.fonster(0, 0, 0.13, 0.31, { ...M, form: 'spets', karm: 0.014, ut: 0.008, ruta: 0x8f8678 }); for (let k = 0; k < 6; k++) { const w = 0.108 - k * 0.019; b.rad(6 - k, w - 0.014, x => b.lada(0.014, 0.02, 0.012 - k * 0.0012, x, 0.185 + k * 0.018, 0.005, 0xb5ab9a, PUTS, 0.003)); } b.i(0, 0, 0.002, 0, () => b.fonster(0, 0, 0.066, 0.125, { ...M, form: 'rund' })); });
    });
    b.i(-0.44, 0, 0, -Math.PI / 2, () => { for (const z of [0.05, 0.17, 0.27]) { b.fonster(z, 0.045, 0.05, 0.09, { ...M, form: 'rak', karm: 0.009, post: 1 }); b.fonster(z, 0.22, 0.05, 0.08, { ...M, form: 'spets', karm: 0.007 }); } b.fonster(-0.12, 0.06, 0.05, 0.09, { ...M, form: 'rak' }); });
    kupol(0, 0.13, 0.36, 0.165, 0.09); kupol(0, -0.33, 0.33, 0.14, 0.06); b.par(s => kupol(s * 0.31, -0.07, 0.275, 0.105, 0.05));
    b.svarv([[0.03, 0], [0.028, 0.045], [0.032, 0.048], [0, 0.075]], 0, 0.585, 0.13, MUR, KVADER, { n: 8 }); // lanterninen på mittkupolen
    b.klar(fig);
  },

  // Stora moskén i Touba som den invigdes 1963: 100 x 80 m, fem minareter (Lamp Fall 87 m, de andra lägre) och tre stora kupoler
  'touba-mosque'(fig) {
    const b = new Bygge(), S = 0.0097, VIT = 0xd8cbb8, BLA = 0x6f93a0, GRON = 0x5f8673, M = { form: 'spets', farg: 0xe6dccb, karm: 0.005, ruta: 0x4d463f };
    b.lada(0.97, 0.13, 0.76, 0, 0, 0, VIT, PUTS); b.lada(0.985, 0.012, 0.775, 0, 0.128, 0, 0xe6dccb); b.lada(0.7, 0.1, 0.5, 0, 0.135, -0.02, VIT, PUTS); b.lada(0.715, 0.01, 0.515, 0, 0.23, -0.02, 0xe6dccb);
    b.par(s => b.i(0, 0, s * 0.3805, s > 0 ? 0 : Math.PI, () => b.rad(15, 0.86, x => b.fonster(x, 0.004, 0.042, 0.092, M)))); b.i(-0.4855, 0, 0, -Math.PI / 2, () => b.rad(11, 0.64, x => b.fonster(x, 0.004, 0.042, 0.092, M)));
    b.i(0, 0, 0.2305, 0, () => b.rad(13, 0.62, x => b.fonster(x, 0.155, 0.026, 0.055, M))); b.i(-0.3505, 0, -0.02, -Math.PI / 2, () => b.rad(9, 0.42, x => b.fonster(x, 0.155, 0.026, 0.055, M)));
    b.runt(4, k => b.rad(k % 2 ? 15 : 19, k % 2 ? 0.76 : 0.97, x => b.lada(0.014, 0.018, 0.006, x, 0.14, k % 2 ? 0.487 : 0.382, 0xe6dccb, PUTS, 0.002)));
    const kupol = (x, z, y, r, h, farg) => { b.svarv([[r * 1.04, 0], [r * 1.04, h], [r * 1.1, h + 0.006], [r, h + 0.012]], x, y, z, VIT, PUTS, { n: 28, plan: false }); b.i(x, y, z, 0, () => b.runt(12, () => b.i(0, 0, r * 1.04, 0, () => b.fonster(0, h * 0.2, r * 0.22, h * 0.65, { ...M, karm: 0.003 })))); b.kupol(r, x, y + h + 0.008, z, farg, KAKEL, { h: 1.12, lok: 0.05 }); b.spira(x, y + h + r * 1.1, z, r * 0.45, GULD, 0.006); };
    kupol(0, 0.1, 0.235, 0.115, 0.075, BLA); b.par(s => kupol(s * 0.24, 0.1, 0.235, 0.078, 0.05, GRON));
    for (const [x, z] of [[-0.41, 0.29], [0.41, 0.29], [-0.41, -0.29], [0.41, -0.29], [0, 0.29]]) kupol(x, z, 0.135, 0.036, 0.02, GRON);
    const topp = (q, h, r) => { q.svarv([[r * 0.62, 0], [r * 0.62, r * 1.8], [r * 0.95, r * 2], [r * 0.8, r * 2.2]], 0, h, 0, VIT, PUTS, { n: 12, plan: false }); q.kupol(r * 0.8, 0, h + r * 2.2, 0, GRON, KAKEL, { h: 1.3, lok: 0.06, n: 20 }); q.spira(0, h + r * 3.1, 0, r * 1.6, GULD); };
    b.par(s => b.par(q => { b.lada(0.075, 0.2, 0.075, s * 0.45, 0, q * 0.345, VIT, PUTS); minaret(b, s * 0.45, q * 0.345, 0.2, 66 * S - 0.29, 0.027, [0.34, 0.68, 0.97], VIT, PUTS, topp); }));
    b.lada(0.12, 0.36, 0.12, 0, 0, -0.27, VIT, PUTS); b.lada(0.13, 0.012, 0.13, 0, 0.36, -0.27, 0xe6dccb); minaret(b, 0, -0.27, 0.37, 87 * S - 0.5, 0.042, [0.36, 0.7, 0.97], VIT, PUTS, topp);
    b.klar(fig);
  },

  // Omar Ali Saifuddien-moskén: gräddvit, 69 x 26 m, guldkupolens topp på 52 m och huvudminareten 51 m, med fyra mindre torn. Lagunen är utelämnad
  'golden-dome-mosque'(fig) {
    const b = new Bygge(), S = 0.0148, VIT = 0xdcd3c1, LJ = 0xe9e1d1, G = 0xb8964e, M = { farg: LJ, ruta: 0x4d463f, karm: 0.006, form: 'lok' };
    b.lada(1.06, 0.03, 0.44, 0, 0, 0, 0xbfb6a6, KVADER); b.lada(0.94, 0.17, 0.32, 0, 0.03, 0, VIT, PUTS); b.lada(0.965, 0.012, 0.345, 0, 0.198, 0, LJ); b.lada(0.44, 0.13, 0.32, 0, 0.2, 0, VIT, PUTS); b.lada(0.46, 0.012, 0.34, 0, 0.326, 0, LJ);
    b.lada(0.24, 0.24, 0.1, 0, 0.03, 0.18, VIT, PUTS); b.lada(0.255, 0.012, 0.115, 0, 0.268, 0.18, LJ);
    b.i(0, 0, 0.2305, 0, () => { b.fonster(0, 0.035, 0.11, 0.2, { ...M, karm: 0.01 }); b.par(s => b.fonster(s * 0.085, 0.035, 0.034, 0.13, M)); });
    b.i(0, 0, 0.1605, 0, () => { b.par(s => b.rad(6, 0.3, x => b.fonster(x, 0.045, 0.044, 0.125, M), s * 0.305)); b.rad(7, 0.36, x => b.fonster(x, 0.235, 0.032, 0.07, M)); });
    b.i(-0.4705, 0, 0, -Math.PI / 2, () => b.rad(5, 0.24, x => b.fonster(x, 0.045, 0.042, 0.125, M)));
    b.runt(4, k => b.rad(k % 2 ? 11 : 31, k % 2 ? 0.32 : 0.94, x => b.svarv([[0.006, 0], [0.007, 0.012], [0, 0.026]], x, 0.208, k % 2 ? 0.475 : 0.166, LJ, PUTS, { n: 4 })));
    const lok = (x, z, y, r) => { b.kupol(r, x, y, z, G, KAKEL, { h: 1.35, lok: 0.12, n: 24 }); b.spira(x, y + r * 1.3, z, r * 1.1, GULD, r * 0.14); };
    const torn = (x, z, h, r) => { b.svarv([[r * 1.15, 0], [r, 0.02], [r, h * 0.93], [r * 1.35, h * 0.95], [r * 1.35, h * 0.97], [0, h * 0.97]], x, 0.03, z, VIT, PUTS, { n: 8 }); b.fritt(() => b.i(x, 0.03 + h * 0.97, z, 0, () => b.runt(6, () => b.stam(r * 0.12, r * 0.12, r * 1.6, 0, 0, r * 0.75, LJ, PUTS, 6)))); b.stam(r * 0.45, r * 0.45, r * 1.6, x, 0.03 + h * 0.97, z, 0x6d655a, PUTS, 8); lok(x, z, 0.03 + h * 0.97 + r * 1.5, r * 0.95); };
    b.par(s => b.par(q => torn(s * 0.225, q * 0.165, 0.36, 0.026)));
    b.svarv([[0.155, 0], [0.155, 0.075], [0.165, 0.08], [0.165, 0.092], [0.13, 0.095]], 0, 0.335, 0, VIT, PUTS, { n: 32, plan: false }); b.runt(16, () => b.i(0, 0, 0.155, 0, () => b.fonster(0, 0.348, 0.03, 0.05, { ...M, karm: 0.003 })));
    b.kupol(0.14, 0, 0.428, 0, G, KAKEL, { h: 1.7, lok: 0.15, n: 44 }); b.spira(0, 0.428 + 0.232, 0, 52 * S - 0.66, GULD, 0.012);
    // Huvudminareten vid den bortre kortsidan
    b.i(0.4, 0.03, -0.12, 0, () => { const h = 51 * S - 0.17; b.svarv([[0.05, 0], [0.047, 0.18], [0.043, h * 0.72], [0.062, h * 0.75], [0.062, h * 0.78], [0.038, h * 0.785], [0.036, h * 0.95], [0.048, h * 0.97], [0.048, h * 0.99], [0, h]], 0, 0, 0, VIT, PUTS, { n: 8 }); b.runt(8, () => { for (let k = 0; k < 6; k++) b.i(0, 0, 0.0415 - k * 0.0006, 0, () => b.fonster(0, 0.2 + k * 0.045, 0.01, 0.028, { ...M, karm: 0 })); }); lok(0, 0, h * 0.99, 0.036); });
    b.klar(fig);
  },

  // Kalta Minor i Chiva: 29 m hög och 14,2 m bred vid foten, avbruten upptill, klädd med vitt, grönt och turkost kakel i band. Bredvid en bit av
  // Muhammad Amin Khans madrasa, där minareten står
  'stub-minaret'(fig) {
    const b = new Bygge(), S = 0.0305, T = 0x5a9292, G = 0x55806c, V = 0xcfc9b8, BLA = 0x4f7387, LER = 0xb99c72, h = 29 * S, R = t => 7.1 * S * (1 - 0.28 * t);
    const band = [[0.03, LER, TEGEL], [0.13, T, KAKEL], [0.155, V, PUTS], [0.22, BLA, KAKEL], [0.245, V, PUTS], [0.42, T, KAKEL], [0.45, G, KAKEL], [0.475, V, PUTS], [0.6, G, KAKEL], [0.625, V, PUTS], [0.655, BLA, KAKEL], [0.8, T, KAKEL], [0.825, V, PUTS], [0.9, BLA, KAKEL], [0.92, V, PUTS], [0.985, T, KAKEL]];
    b.i(-0.1, 0, 0.1, 0, () => {
      let t0 = 0; for (const [t1, farg, yta] of band) { b.svarv([[R(t0), t0 * h], [R(t1), t1 * h]], 0, 0, 0, farg, yta, { n: 56, plan: false }); t0 = t1; }
      b.runt(28, k => b.lada(0.034, 0.012 + 0.012 * ((k * 7) % 5) / 5, 0.03, 0, h * 0.985, R(1) - 0.014, LER, TEGEL, 0.003)); // den oavslutade kanten
      b.svarv([[R(1) - 0.004, 0], [0, 0.002]], 0, h * 0.975, 0, 0x8a7350, TEGEL, { n: 28 });
    });
    b.lada(0.8, 0.27, 0.12, 0.16, 0, -0.24, LER, TEGEL); b.lada(0.81, 0.012, 0.13, 0.16, 0.268, -0.24, 0xc9b088);
    b.i(0.16, 0, -0.179, 0, () => { for (const y of [0.014, 0.145]) b.rad(7, 0.68, x => { b.fonster(x, y, 0.07, 0.1, { form: 'spets', farg: T, yta: KAKEL, karm: 0.006, ruta: 0x7a6548 }); b.i(0, 0, 0.002, 0, () => b.fonster(x, y, 0.03, 0.05, { form: 'rak', karm: 0 })); }); });
    b.svarv([[0.045, 0], [0.036, 0.3], [0.042, 0.31], [0.042, 0.325]], 0.56, 0, -0.19, LER, TEGEL, { n: 16, plan: false }); b.kupol(0.036, 0.56, 0.325, -0.19, T, KAKEL, { h: 1.1, n: 20 });
    b.klar(fig);
  },
};
