// Palats, hus, broar och torn i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellerna i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Materialen och skuggorna kommer ur js/figurer-murverk.js. Förenklade, inga rekonstruktioner.
import { Bygge, oppning, PUTS, KVADER, TEGEL, PLAT, PANNOR, TRA, GLAS, BERG, MARMOR } from './figurer-murverk.js';

const BLY = 0x868b8f, GULD = 0xb0914f, KOPPAR = 0x6f9080, TV = Math.PI * 2;
/** Krenelering längs en mur: b bredd, i läget (x, y, z). */
const tinnar = (b, bredd, x, y, z, farg, t = 0.02, st = 0.022) => { const n = Math.max(2, Math.round(bredd / (st * 1.9))); b.rad(n, bredd - st, q => b.lada(st, st * 1.1, t, q, y, z, farg, KVADER, 0.002), x); };
/** Rund skiva i väggens plan, som en urtavla: r radie, t tjocklek, i planet z. */
const skiva = (b, x, y, z, r, t, farg, yta = PUTS, n = 40) => b.i(x, y, z, [Math.PI / 2, 0, 0], () => b.svarv([[r, 0], [r, t], [0, t]], 0, 0, 0, farg, yta, { n, plan: false }));
/** Kvist med eget brant tak på ett takfall som lutar framåt. */
const kvist = (b, x, y, z, w, h, vagg, tak, yta = TEGEL) => { b.lada(w, h, 0.05, x, y, z, vagg, yta, 0.001); b.i(x, y + h, z, 0, () => { b.tri([-w / 2, 0, 0.025], [w / 2, 0, 0.025], [0, w * 0.75, 0.025], vagg, yta); b.i(0, 0, 0, Math.PI / 2, () => b.sadeltak(0.06, w * 0.78, w * 1.25, 0, 0, 0, tak, PLAT, 0.004)); }); b.i(0, 0, z + 0.0255, 0, () => b.fonster(x, y + h * 0.14, w * 0.5, h * 0.75, { form: 'rak', karm: 0.003, post: 1 })); };

export const byggnaderHus = {
  // Topkapıpalatsets Hälsningsport: två åttkantiga spetsiga torn vid en krenelerad mur, och bakom den Rättvisans torn. Kökens skorstenar kom på 1500-talet
  'ottoman-palace'(fig) {
    const b = new Bygge(), MUR = 0xb3a288, LJ = 0xc7b89e, F = { farg: LJ, karm: 0.004 };
    b.lada(1.12, 0.2, 0.07, 0, 0, 0.12, MUR, KVADER); tinnar(b, 1.12, 0, 0.2, 0.145, LJ); b.lada(1.12, 0.012, 0.03, 0, 0.196, 0.09, LJ);
    b.lada(0.3, 0.27, 0.14, 0, 0, 0.13, MUR, KVADER); b.lada(0.31, 0.01, 0.15, 0, 0.262, 0.13, LJ); tinnar(b, 0.3, 0, 0.27, 0.19, LJ);
    b.i(0, 0, 0.2005, 0, () => { b.fonster(0, 0, 0.1, 0.165, { ...F, karm: 0.012, ut: 0.008 }); b.lada(0.13, 0.03, 0.005, 0, 0.19, 0.002, 0x4e5a52, PUTS, 0.001); b.lada(0.115, 0.004, 0.004, 0, 0.203, 0.005, GULD, PUTS, 0); b.par(s => { b.fonster(s * 0.095, 0.012, 0.03, 0.1, { ...F, ruta: 0x8d7f69 }); b.fonster(s * 0.095, 0.15, 0.022, 0.04, F); }); });
    b.par(s => b.i(s * 0.2, 0, 0.15, 0, () => {
      b.svarv([[0.072, 0], [0.07, 0.02], [0.066, 0.38], [0.078, 0.4], [0.078, 0.42]], 0, 0, 0, MUR, KVADER, { n: 8 }); b.runt(8, () => { b.lada(0.018, 0.022, 0.012, 0, 0.42, 0.066, LJ, KVADER, 0.002); b.i(0, 0, 0.0635, 0, () => { b.fonster(0, 0.31, 0.02, 0.045, F); b.fonster(0, 0.17, 0.013, 0.04, { ...F, karm: 0.002 }); }); });
      b.svarv([[0.069, 0], [0.064, 0.03], [0, 0.215]], 0, 0.42, 0, BLY, PLAT, { n: 8 }); b.spira(0, 0.628, 0, 0.055, GULD, 0.007);
    }));
    b.i(-0.18, 0, -0.27, 0, () => { b.lada(0.15, 0.5, 0.15, 0, 0, 0, LJ, KVADER); b.lada(0.17, 0.015, 0.17, 0, 0.5, 0, 0xd0c3ab); b.svangtak(0.165, 0.165, 0.2, 0, 0, 0.512, 0, BLY, PLAT, { svang: 0.12, lyft: 0 }); b.spira(0, 0.7, 0, 0.05, GULD, 0.006); b.runt(4, () => b.i(0, 0, 0.0755, 0, () => b.rad(3, 0.09, x => b.fonster(x, 0.38, 0.024, 0.09, F)))); });
    b.lada(0.5, 0.15, 0.22, 0.26, 0, -0.25, MUR, KVADER); b.rad(3, 0.32, x => { b.svarv([[0.078, 0], [0.074, 0.03]], x, 0.15, -0.25, LJ, KVADER, { n: 8 }); b.kupol(0.07, x, 0.18, -0.25, BLY, PLAT, { h: 0.75 }); b.spira(x, 0.232, -0.25, 0.03, GULD, 0.004); }, 0.26); // rådssalens kupoler
    b.klar(fig);
  },

  // Château Frontenac som hotellet stod 1893, före mittornet från 1924: hästskoform med vingar i trubbig vinkel, branta tak av koppar, runda och
  // månghörniga torn, tegel på en sockel av grå sten. Vingarnas mått är valda
  'chateau-hotel'(fig) {
    const b = new Bygge(), TEG = 0xad7a5b, STEN = 0x99968e, LJ = 0xc4bba8, F = { form: 'rak', farg: LJ, karm: 0.004, post: 1, ut: 0.004 };
    const vinge = (l, x, z, v, n, th = 0.17) => b.i(x, 0, z, v, () => {
      b.lada(l, 0.1, 0.2, 0, 0, 0, STEN, KVADER); b.lada(l, 0.2, 0.19, 0, 0.1, 0, TEG, TEGEL); b.lada(l + 0.01, 0.01, 0.206, 0, 0.098, 0, LJ); b.lada(l + 0.008, 0.012, 0.204, 0, 0.294, 0, LJ);
      b.svangtak(l + 0.012, 0.208, th, l * 0.94, 0, 0.306, 0, KOPPAR, PLAT, { svang: 0.05, lyft: 0 });
      b.par(s => b.i(0, 0, 0, s > 0 ? 0 : Math.PI, () => { b.i(0, 0, 0.1005, 0, () => { b.rad(n, l * 0.86, q => b.fonster(q, 0.025, 0.026, 0.055, { ...F, form: 'rund', post: 0 })); }); b.i(0, 0, 0.0955, 0, () => { for (const y of [0.12, 0.183, 0.243]) b.rad(n, l * 0.86, q => b.fonster(q, y, 0.024, 0.042, F)); }); b.rad(Math.max(2, Math.round(n / 2)), l * 0.76, q => kvist(b, q, 0.306, 0.072, 0.042, 0.055, TEG, KOPPAR)); }));
      b.rad(2, l * 0.6, q => { b.lada(0.045, 0.13, 0.03, q, 0.4, -0.02, TEG, TEGEL); b.lada(0.052, 0.012, 0.037, q, 0.525, -0.02, LJ); });
    });
    const torn = (x, z, r, h, k, n) => b.i(x, 0, z, 0, () => {
      b.svarv([[r * 1.03, 0], [r * 1.03, 0.1], [r, 0.103], [r, h], [r * 1.1, h + 0.012], [r * 1.1, h + 0.022]], 0, 0, 0, [STEN, LJ, TEG, LJ, LJ], n > 8 ? TEGEL : TEGEL, { n });
      b.svarv([[r * 1.12, 0], [r * 0.9, k * 0.16], [0, k]], 0, h + 0.02, 0, KOPPAR, PLAT, { n }); b.spira(0, h + k + 0.012, 0, 0.07, GULD, 0.006);
      b.runt(8, () => b.i(0, 0, n > 8 ? r + 0.0005 : r * Math.cos(Math.PI / n) + 0.0005, 0, () => { for (let y = 0.12; y < h - 0.04; y += 0.062) b.fonster(0, y, 0.022, 0.042, F); })); b.runt(4, () => kvist(b, 0, h + 0.02, r * 0.86, 0.034, 0.045, TEG, KOPPAR), Math.PI / 4);
    });
    vinge(0.56, 0.02, 0.2, 0, 11, 0.19); vinge(0.44, -0.4, -0.08, 1.2, 8); vinge(0.4, 0.43, -0.06, -1.2, 8); vinge(0.3, 0.12, -0.3, 0.1, 6);
    torn(-0.33, 0.21, 0.105, 0.4, 0.26, 28); torn(0.34, 0.2, 0.075, 0.38, 0.22, 8); torn(-0.5, -0.3, 0.06, 0.34, 0.18, 8);
    b.i(0.02, 0, 0.3, 0, () => { b.lada(0.13, 0.36, 0.05, 0, 0, 0, TEG, TEGEL); b.lada(0.14, 0.1, 0.055, 0, 0, 0, STEN, KVADER); b.i(0, 0.36, 0, 0, () => { b.tri([-0.065, 0, 0.025], [0.065, 0, 0.025], [0, 0.13, 0.025], TEG, TEGEL); b.i(0, 0, -0.03, Math.PI / 2, () => b.sadeltak(0.12, 0.135, 0.14, 0, 0, 0, KOPPAR, PLAT, 0.005)); }); b.i(0, 0, 0.0285, 0, () => b.fonster(0, 0, 0.06, 0.08, { ...F, form: 'rund', post: 0, karm: 0.008 })); b.i(0, 0, 0.0255, 0, () => { for (const y of [0.12, 0.183, 0.243, 0.31]) b.rad(2, 0.05, q => b.fonster(q, y, 0.026, 0.042, F)); b.fonster(0, 0.38, 0.03, 0.055, { ...F, form: 'rund' }); }); });
    b.klar(fig);
  },

  // Bryggen i Bergen: rad av smala trähus med gavlarna mot kajen, i rött, ockra och vitt, med tegeltak och ljusa karmar, som på händelsens foto.
  // Husen är yngre än hansatiden: en fjärdedel är från tiden efter branden 1702
  'wharf-gables'(fig) {
    const b = new Bygge(), ROD = 0x8a4338, MR = 0x7a4037, OCKRA = 0xb28a4f, VIT = 0xcfc8b8, TEGELTAK = 0x935a45, D = 0.62;
    let x = -0.56;
    [[0.17, 0.27, 0.16, ROD, 3], [0.18, 0.3, 0.17, MR, 3], [0.155, 0.25, 0.15, OCKRA, 2], [0.165, 0.26, 0.155, VIT, 3], [0.18, 0.29, 0.17, ROD, 3], [0.15, 0.25, 0.14, 0xa87b48, 2], [0.09, 0.19, 0.1, MR, 1]].forEach(([w, h, t, farg, n], k) => {
      const mx = x + w / 2; x += w + (k % 2 ? 0.014 : 0.004);
      b.i(mx, 0, (k % 3) * 0.008, 0, () => {
        b.lada(w, h, D, 0, 0, 0, farg, TRA, 0.002); b.lada(w + 0.004, 0.018, D + 0.006, 0, 0, 0, 0x77736a, KVADER, 0.002);
        b.i(0, h, D / 2, 0, () => b.tri([-w / 2, 0, 0], [w / 2, 0, 0], [0, t, 0], farg, TRA));
        b.i(0, h - 0.004, 0, Math.PI / 2, () => b.sadeltak(D + 0.03, t + 0.008, w + 0.012, 0, 0, 0, TEGELTAK, PANNOR, 0.008));
        b.i(0, 0, D / 2 + 0.0165, 0, () => b.par(s => b.skiva([[s * (w / 2 + 0.008), h - 0.012], [s * (w / 2 + 0.008), h + 0.004], [0, h + t + 0.012], [0, h + t - 0.006]].sort(() => 0), 0.006, -0.003, 0xc9c1ae, PUTS)));
        const F = { form: 'rak', farg: 0xd8d2c4, karm: 0.0045, post: 1, tvar: 1, ut: 0.005, ruta: 0x40474a };
        b.i(0, 0, D / 2 + 0.0005, 0, () => {
          for (const y of [0.105, 0.175, 0.24]) if (y < h - 0.02) b.rad(n, w * 0.66, q => b.fonster(q, y, w * (n > 2 ? 0.17 : 0.2), 0.04, F));
          b.fonster(0, h + t * 0.12, w * 0.2, 0.042, F); if (w > 0.14) b.fonster(0, h + t * 0.52, w * 0.14, 0.03, { ...F, post: 0 });
          b.lada(w, 0.004, 0.006, 0, 0.088, 0, 0xb9b09c, PUTS, 0); b.lada(w, 0.004, 0.006, 0, h - 0.006, 0, 0xb9b09c, PUTS, 0);
          b.fonster(-w * 0.2, 0.004, w * 0.24, 0.07, { form: k % 2 ? 'rund' : 'rak', farg: 0x4c5b50, karm: 0.004 }); if (n > 1) b.fonster(w * 0.2, 0.024, w * 0.34, 0.045, { ...F, post: 2 });
          b.par(s => b.lada(0.007, h, 0.006, s * (w / 2 - 0.004), 0, 0.001, 0xb9b09c, PUTS, 0)); b.fritt(() => b.lada(0.008, 0.008, 0.045, 0, h + t * 0.86, 0.02, 0x4e463c, TRA)); // lyftbommen
        });
        if (!k) b.i(-w / 2 - 0.0005, 0, 0, -Math.PI / 2, () => { for (const y of [0.105, 0.19]) b.rad(7, D * 0.85, q => b.fonster(q, y, 0.032, 0.042, F)); });
      });
    });
    b.klar(fig);
  },

  // Operahuset i Tbilisi, den nymoriska byggnaden från 1896: randigt murverk, hög mittbåge, två torn med blyhuvar och lägre flyglar, efter händelsens foto
  'opera-house'(fig) {
    const b = new Bygge(), GUL = 0xc6a269, RAND = 0x91633f, VIT = 0xd9d0bd, F = { form: 'lok', farg: VIT, karm: 0.006 };
    /** Murkropp med omväxlande ljusa och mörka skift. */
    const randig = (w, h, d, x, y, z, st = 0.021) => { const n = Math.round(h / st); for (let k = 0; k < n; k++) b.lada(w, h / n, d, x, y + k * h / n, z, k % 2 ? RAND : GUL, KVADER, 0); };
    b.lada(1.1, 0.045, 0.5, 0, 0, 0, 0x85807a, KVADER);
    b.par(s => { randig(0.34, 0.2, 0.44, s * 0.38, 0.045, 0); b.lada(0.35, 0.012, 0.45, s * 0.38, 0.245, 0, VIT); b.svangtak(0.36, 0.46, 0.05, 0.24, s * 0.38, 0.257, 0, BLY, PLAT, { svang: 0, lyft: 0 }); b.i(s * 0.38, 0, 0.2205, 0, () => { b.rad(3, 0.2, x => { b.fonster(x, 0.06, 0.05, 0.11, F); b.par(q => b.fonster(x + q * 0.013, 0.195, 0.016, 0.035, { ...F, karm: 0.002 })); }); }); b.i(s * 0.5505, 0, 0, s * Math.PI / 2, () => b.rad(5, 0.34, x => { b.fonster(x, 0.06, 0.042, 0.11, F); b.fonster(x, 0.195, 0.022, 0.035, { ...F, karm: 0.003 }); })); });
    randig(0.44, 0.4, 0.4, 0, 0.045, 0.06); b.lada(0.45, 0.016, 0.42, 0, 0.445, 0.06, VIT); tinnar(b, 0.3, 0, 0.46, 0.255, VIT, 0.012, 0.014);
    b.lada(0.5, 0.36, 0.3, 0, 0.04, -0.12, 0xb99a6a, TEGEL); b.svangtak(0.52, 0.32, 0.09, 0.3, 0, 0.4, -0.12, BLY, PLAT, { svang: 0, lyft: 0 }); // salongen bakom
    b.par(s => { randig(0.1, 0.44, 0.1, s * 0.19, 0.045, 0.23); b.lada(0.115, 0.014, 0.115, s * 0.19, 0.485, 0.23, VIT); b.svarv([[0.05, 0], [0.05, 0.02]], s * 0.19, 0.497, 0.23, VIT, PUTS, { n: 12 }); b.kupol(0.05, s * 0.19, 0.515, 0.23, BLY, PLAT, { h: 0.95, lok: 0.06, n: 20 }); b.spira(s * 0.19, 0.56, 0.23, 0.045, GULD, 0.005); b.i(s * 0.19, 0, 0.2805, 0, () => { b.par(q => b.fonster(q * 0.018, 0.4, 0.02, 0.055, { ...F, karm: 0.003 })); b.fonster(0, 0.3, 0.034, 0.055, F); b.fonster(0, 0.05, 0.036, 0.11, F); }); });
    b.i(0, 0, 0.265, 0, () => { b.skiva([[-0.13, 0.045], [0.13, 0.045], [0.13, 0.43], [-0.13, 0.43]], 0.03, 0, VIT, PUTS, [oppning(0.13, 0.22, 'lok').map(([x, y]) => [x, y + 0.18]).reverse()]);
      b.i(0, 0.18, 0.004, 0, () => { b.fonster(0, 0, 0.128, 0.215, { form: 'lok', karm: 0, ruta: 0x7d5b41 }); b.i(0, 0, 0.001, 0, () => b.fonster(0, 0.01, 0.05, 0.12, F)); }); b.i(0, 0, 0.0305, 0, () => { b.fonster(0, 0.05, 0.05, 0.1, F); b.par(s => { b.fonster(s * 0.07, 0.05, 0.036, 0.09, F); b.fonster(s * 0.098, 0.2, 0.034, 0.12, F); }); b.lada(0.26, 0.018, 0.03, 0, 0.165, 0.004, VIT); }); });
    for (let k = 0; k < 4; k++) b.lada(0.3 - k * 0.012, 0.045 - k * 0.011, 0.02, 0, 0, 0.305 + k * 0.018, 0xa39c90, KVADER, 0.001);
    b.klar(fig);
  },

  // Khediveoperan i Kairo efter händelsens foto från omkring 1869: ljus putsad fasad, pelargång med fem öppningar, balkong med fem bågfönster och en gavel
  // överst. Den byggdes mest av trä och brann ner 1971
  'khedivial-opera'(fig) {
    const b = new Bygge(), P = 0xd5cbb6, LJ = 0xe4dccb, F = { form: 'rak', farg: LJ, karm: 0.007, ruta: 0x6a6358, post: 1 };
    b.lada(0.82, 0.42, 0.7, 0, 0, -0.06, P, PUTS); b.lada(0.86, 0.018, 0.74, 0, 0.412, -0.06, LJ); b.lada(0.84, 0.01, 0.72, 0, 0.396, -0.06, LJ);
    b.par(s => { b.lada(0.12, 0.33, 0.46, s * 0.46, 0, -0.12, P, PUTS); b.lada(0.135, 0.014, 0.48, s * 0.462, 0.33, -0.12, LJ); });
    b.lada(0.62, 0.11, 0.6, 0, 0.43, -0.08, P, PUTS); b.i(0, 0.54, 0.22, 0, () => { b.lada(0.65, 0.014, 0.05, 0, 0, 0, LJ); b.skiva([[-0.32, 0.014], [0.32, 0.014], [0, 0.085]], 0.02, -0.01, P, PUTS); b.fritt(() => b.par(s => b.stang([s * 0.33, 0.014, 0.01], [0, 0.092, 0.01], 0.008, LJ, PUTS, 4))); skiva(b, 0, 0.042, 0.011, 0.018, 0.004, LJ); });
    b.i(0, 0.55, -0.1, Math.PI / 2, () => b.sadeltak(0.6, 0.08, 0.64, 0, 0, 0, 0x8f8270, PLAT, 0.006));
    b.i(0, 0, 0.2205, 0, () => b.rad(5, 0.4, x => b.fonster(x, 0.45, 0.05, 0.07, { ...F, form: 'rund', karm: 0.004 })));
    b.i(0, 0, 0.2905, 0, () => { b.rad(5, 0.32, x => { b.fonster(x, 0.235, 0.044, 0.11, { ...F, form: 'rund' }); }); b.par(s => b.rad(2, 0.1, x => { b.fonster(x, 0.235, 0.036, 0.085, F); b.fonster(x, 0.12, 0.034, 0.055, F); b.fonster(x, 0.03, 0.034, 0.065, F); }, s * 0.315)); b.lada(0.45, 0.17, 0.003, 0, 0.012, 0.001, 0x453d34, GLAS, 0); b.par(s => b.lada(0.02, 0.4, 0.012, s * 0.4, 0, 0, LJ)); });
    b.lada(0.5, 0.012, 0.1, 0, 0, 0.34, LJ); b.lada(0.5, 0.02, 0.095, 0, 0.19, 0.335, LJ); b.rad(6, 0.45, x => { b.stam(0.011, 0.0095, 0.165, x, 0.012, 0.37, LJ, PUTS, 14); b.lada(0.027, 0.01, 0.027, x, 0.012, 0.37, LJ, PUTS, 0.002); b.lada(0.027, 0.01, 0.027, x, 0.18, 0.37, LJ, PUTS, 0.002); });
    b.lada(0.49, 0.006, 0.008, 0, 0.235, 0.378, LJ); b.rad(34, 0.48, x => b.lada(0.005, 0.026, 0.005, x, 0.21, 0.378, LJ, PUTS, 0)); // balkongens räcke
    b.i(-0.5205, 0, -0.12, -Math.PI / 2, () => { for (const y of [0.04, 0.2]) b.rad(5, 0.36, x => b.fonster(x, y, 0.036, 0.08, F)); });
    b.klar(fig);
  },

  // Universitetshuset i Uppsala, färdigt 1887, som på händelsens foto: långt tegelhus i två våningar med stenband, mittparti med tre stora bågar och bred trappa.
  // Universitetet grundades 1477, så huset är en senare byggnad
  'university-hall'(fig) {
    const b = new Bygge(), TEG = 0x9c7160, STEN = 0xb3a48e, F = { farg: STEN, karm: 0.006, ruta: 0x47413b };
    b.lada(1.16, 0.035, 0.4, 0, 0, 0, STEN, KVADER); b.lada(1.12, 0.1, 0.37, 0, 0.035, 0, TEG, TEGEL); b.lada(1.12, 0.12, 0.37, 0, 0.145, 0, TEG, TEGEL); b.lada(1.135, 0.012, 0.385, 0, 0.134, 0, STEN); b.lada(1.15, 0.02, 0.4, 0, 0.262, 0, STEN);
    b.svangtak(1.13, 0.38, 0.045, 0.8, 0, 0.282, 0, 0x6d6f6d, PLAT, { svang: 0, lyft: 0 }); b.rad(4, 0.8, x => b.lada(0.03, 0.05, 0.03, x + 0.03, 0.31, -0.04, TEG, TEGEL));
    b.i(0, 0, 0.1855, 0, () => b.par(s => b.rad(6, 0.38, x => { b.fonster(x, 0.05, 0.036, 0.066, { ...F, form: 'rund', post: 1 }); b.fonster(x, 0.16, 0.038, 0.074, { ...F, form: 'rak', post: 1, tvar: 1 }); b.lada(0.054, 0.008, 0.01, x, 0.242, 0.002, STEN, PUTS, 0.001); }, s * 0.355)));
    b.i(-0.5605, 0, 0, -Math.PI / 2, () => b.rad(4, 0.27, x => { b.fonster(x, 0.05, 0.036, 0.066, { ...F, post: 1 }); b.fonster(x, 0.16, 0.038, 0.074, { ...F, form: 'rak', post: 1, tvar: 1 }); }));
    b.par(s => { b.lada(0.12, 0.262, 0.42, s * 0.52, 0.0, 0, TEG, TEGEL); b.lada(0.13, 0.02, 0.43, s * 0.52, 0.262, 0, STEN); b.i(s * 0.52, 0, 0.2105, 0, () => { b.fonster(0, 0.05, 0.05, 0.066, { ...F, post: 1 }); b.fonster(0, 0.155, 0.056, 0.085, { ...F, post: 1 }); }); });
    // Mittpartiet
    b.lada(0.28, 0.33, 0.44, 0, 0, 0, STEN, KVADER); b.lada(0.3, 0.02, 0.46, 0, 0.325, 0, 0xc2b49e); b.lada(0.2, 0.04, 0.34, 0, 0.343, 0, STEN, KVADER); b.lada(0.215, 0.01, 0.355, 0, 0.383, 0, 0xc2b49e);
    b.i(0, 0, 0.2205, 0, () => { b.rad(3, 0.15, x => { b.fonster(x, 0.036, 0.042, 0.08, F); b.fonster(x, 0.158, 0.05, 0.115, { ...F, post: 1, tvar: 1 }); }); b.rad(4, 0.225, x => { b.stam(0.008, 0.007, 0.13, x, 0.15, 0.008, 0xc2b49e, PUTS, 10); b.lada(0.022, 0.012, 0.018, x, 0.278, 0.004, 0xc2b49e, PUTS, 0.002); }); b.lada(0.28, 0.014, 0.02, 0, 0.134, 0.004, 0xc2b49e); b.par(s => b.stam(0.007, 0.004, 0.032, s * 0.115, 0.045, 0.012, 0x8d7f6c, PUTS, 8)); });
    for (let k = 0; k < 6; k++) b.lada(0.3 + k * 0.03, 0.035 - k * 0.006, 0.024, 0, 0, 0.23 + k * 0.022, 0xa39a8a, KVADER, 0.001); b.par(s => { b.lada(0.05, 0.05, 0.13, s * 0.25, 0, 0.27, STEN, KVADER); });
    b.fritt(() => b.stang([0, 0.39, 0], [0, 0.5, 0], 0.003, 0x8c857a));
    b.klar(fig);
  },

  // Egyptiska museet i Kairo: rosa nyklassisk fasad i två våningar, mittparti med hög portalbåge mellan två nischer, flyglar med bågfönster, efter händelsens foto
  'cairo-museum'(fig) {
    const b = new Bygge(), ROSA = 0xc08871, LJ = 0xd3a48c, VIT = 0xdcd3c3, F = { farg: LJ, karm: 0.008, ruta: 0x5d6a6e };
    b.lada(1.14, 0.03, 0.5, 0, 0, 0, 0xb7a48f, KVADER); b.par(s => { b.lada(0.42, 0.2, 0.44, s * 0.345, 0.03, -0.01, ROSA, PUTS); b.lada(0.44, 0.02, 0.46, s * 0.345, 0.222, -0.01, LJ); b.lada(0.43, 0.03, 0.45, s * 0.345, 0.24, -0.01, ROSA, PUTS); b.lada(0.44, 0.01, 0.46, s * 0.345, 0.268, -0.01, LJ);
      b.i(s * 0.345, 0, 0.2105, 0, () => { b.rad(4, 0.31, x => { b.fonster(x, 0.045, 0.062, 0.09, { ...F, post: 2, tvar: 1 }); b.lada(0.052, 0.022, 0.004, x, 0.17, 0.001, VIT, PUTS, 0.001); }); b.rad(5, 0.4, x => { b.lada(0.014, 0.19, 0.012, x, 0.03, 0.002, LJ, PUTS, 0.002); }); b.lada(0.42, 0.008, 0.01, 0, 0.152, 0.001, LJ, PUTS, 0.001); });
      b.lada(0.09, 0.25, 0.48, s * 0.53, 0.03, 0, ROSA, PUTS); b.lada(0.1, 0.016, 0.49, s * 0.53, 0.28, 0, LJ); b.i(s * 0.53, 0, 0.2405, 0, () => { b.fonster(0, 0.045, 0.045, 0.11, F); b.fonster(0, 0.18, 0.036, 0.05, F); }); });
    b.i(-0.5755, 0, 0, -Math.PI / 2, () => b.rad(5, 0.38, x => { b.fonster(x, 0.045, 0.045, 0.09, { ...F, post: 1 }); b.fonster(x, 0.18, 0.034, 0.05, F); }));
    b.lada(0.29, 0.33, 0.5, 0, 0.03, 0.02, ROSA, PUTS); b.lada(0.31, 0.022, 0.52, 0, 0.352, 0.02, LJ); b.lada(0.3, 0.035, 0.51, 0, 0.37, 0.02, ROSA, PUTS); b.lada(0.315, 0.012, 0.525, 0, 0.403, 0.02, LJ); b.par(s => b.lada(0.07, 0.03, 0.05, s * 0.115, 0.415, 0.25, ROSA, PUTS));
    b.i(0, 0, 0.2705, 0, () => { b.fonster(0, 0.03, 0.12, 0.25, { ...F, karm: 0.018, ut: 0.014, farg: LJ, ruta: 0xcfc4b2 }); b.i(0, 0, 0.002, 0, () => { b.lada(0.075, 0.15, 0.006, 0, 0.03, 0.002, VIT); b.i(0, 0, 0.0055, 0, () => b.fonster(0, 0.03, 0.036, 0.1, { form: 'rak', karm: 0.004, farg: VIT })); b.fonster(0, 0.195, 0.07, 0.06, { ...F, karm: 0.003, post: 3, farg: VIT }); }); b.lada(0.022, 0.03, 0.014, 0, 0.285, 0.006, VIT); b.par(s => { b.lada(0.045, 0.1, 0.004, s * 0.108, 0.17, 0.002, VIT, PUTS, 0.001); b.svarv([[0.009, 0], [0.011, 0.035], [0.007, 0.058], [0.008, 0.066], [0, 0.076]], s * 0.108, 0.175, 0.007, 0xbfb5a4, PUTS, { n: 8, plan: false }); }); });
    b.svarv([[0.11, 0], [0.11, 0.03]], 0, 0.41, -0.05, ROSA, PUTS, { n: 12 });
    b.svarv([[0.1, 0], [0.085, 0.03], [0.05, 0.052], [0, 0.06]], 0, 0.44, -0.05, 0xa9a598, PLAT, { n: 28 }); // den låga lanterninen över rotundan
    b.klar(fig);
  },

  // Bete Giyorgis i Lalibela: korsformad kyrka huggen ur vulkanisk tuff, i en grop omkring 12 m djup, med tre kors i varandra på taket. Bergets
  // främre och vänstra sida är bortskuren, så att kyrkan syns
  'rock-church'(fig) {
    const b = new Bygge(), TUFF = 0x96674f, LJ = 0xa87a5e, BERGF = 0x8b6a52, H = 0.44, a = 0.21, c = 0.075;
    const kors = (r, w) => [[-w, r], [w, r], [w, w], [r, w], [r, -w], [w, -w], [w, -r], [-w, -r], [-w, -w], [-r, -w], [-r, w], [-w, w]], kontur = (r, w) => kors(r, w).map(([x, z]) => [x, z]);
    for (let k = 0; k < 3; k++) b.prisma(kontur(a + 0.045 - k * 0.013, c + 0.045 - k * 0.013), 0.012, k * 0.012, TUFF, BERG);
    b.prisma(kontur(a, c), H - 0.036, 0.036, TUFF, BERG);
    for (const y of [0.13, 0.235, 0.35]) b.prisma(kontur(a + 0.007, c + 0.007), 0.011, y, LJ, BERG);
    for (let k = 0; k < 3; k++) { const r = a - 0.014 - k * 0.05, w = c - 0.012 - k * 0.021; b.i(0, H, 0, 0, () => { const y = kontur(r, w), i = kontur(r - 0.016, Math.max(0.004, w - 0.012)); for (let q = 0; q < 12; q++) { const n = (q + 1) % 12, P = ([x, z], h) => [x, h, z]; b.fyr(P(y[q], 0), P(y[n], 0), P(y[n], 0.014), P(y[q], 0.014), LJ, BERG); b.fyr(P(y[q], 0.014), P(y[n], 0.014), P(i[n], 0.014), P(i[q], 0.014), LJ, BERG); b.fyr(P(i[n], 0), P(i[q], 0), P(i[q], 0.014), P(i[n], 0.014), LJ, BERG); } }); }
    b.runt(4, k => { b.i(0, 0, a + 0.0005, 0, () => { if (k !== 2) b.fonster(0, k ? 0.06 : 0.036, 0.042, k ? 0.055 : 0.085, { form: 'rak', karm: 0.007, farg: LJ, yta: BERG }); b.fonster(0, 0.262, 0.032, 0.062, { form: 'lok', karm: 0.007, farg: LJ, yta: BERG }); }); b.par(s => { b.i(s * (c + 0.0005), 0, a - 0.06, s * Math.PI / 2, () => { b.fonster(0, 0.262, 0.032, 0.062, { form: 'lok', karm: 0.007, farg: LJ, yta: BERG }); b.fonster(0, 0.07, 0.03, 0.042, { form: 'rak', karm: 0.006, farg: LJ, yta: BERG }); }); }); });
    // Berget runt gropen: ojämna väggar och överyta på tre sidor
    const brus = (x, z) => 0.5 + 0.5 * Math.sin(x * 9.1 + 2 * Math.sin(z * 7.3)) * Math.cos(z * 8.7 + Math.sin(x * 5.1)), N = 26, W = 0.62, I = 0.345;
    const y = (x, z) => { const ut = Math.max(Math.abs(x), -z) - 0.4; return (H + 0.02 + 0.05 * brus(x, z)) * (1 - Math.max(0, ut / 0.24) ** 2.2) * (1 - 0.75 * Math.max(0, (z + 0.12) / 0.24) ** 1.5) * (1 - 0.6 * Math.max(0, (-x - 0.3) / 0.32) ** 2); };
    const g = (i, j) => { const x = -W + 2 * W * i / N, z = -W + (W + 0.46) * j / N; return [x + 0.014 * (brus(z * 3, x * 2) - 0.5), Math.max(0, y(x, z)), z]; }, ute = (x, z) => z <= -I || (x >= I && z < 0.12);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const [A, B, C, D] = [g(i, j + 1), g(i + 1, j + 1), g(i + 1, j), g(i, j)], mx = (A[0] + C[0]) / 2, mz = (A[2] + C[2]) / 2; if (!ute(mx, mz)) continue;
      b.fyr(A, B, C, D, BERGF, BERG);
      const vagg = (p, q) => b.fyr([p[0], 0, p[2]], [q[0], 0, q[2]], q, p, 0x7d5a45, BERG);
      if (!ute(mx + 2 * W / N, mz)) vagg(B, C); if (!ute(mx - 2 * W / N, mz)) vagg(D, A); if (!ute(mx, mz + (W + 0.46) / N)) vagg(A, B); }
    b.klar(fig, 0.6);
  },

  // Nationalkongressen i Brasília: två kontorstorn med 28 våningar mellan en kupol (senaten) och en skål (deputeradekammaren) på en låg, bred byggnad.
  // Tornen är omkring 92-100 m; den låga byggnadens mått är valda
  'modernist-congress'(fig) {
    const b = new Bygge(), VIT = 0xdcd8cc, GRA = 0xbcb6a8, S = 0.0085;
    b.lada(1.16, 0.05, 0.4, 0, 0, 0.1, 0x6b665c, GLAS); b.lada(1.2, 0.014, 0.44, 0, 0.05, 0.1, VIT, PUTS); b.rad(17, 1.1, x => b.lada(0.008, 0.05, 0.012, x, 0, 0.312, VIT, PUTS, 0.001)); b.i(-0.585, 0, 0.1, -Math.PI / 2, () => b.rad(7, 0.36, x => b.lada(0.008, 0.05, 0.01, x, 0, 0.005, VIT, PUTS, 0.001)));
    b.i(0, 0, 0, 0, () => { b.fyr([-0.07, 0, 0.6], [0.07, 0, 0.6], [0.07, 0.064, 0.32], [-0.07, 0.064, 0.32], VIT, PUTS); b.par(s => { const P = [[s * 0.07, 0, 0.6], [s * 0.07, 0, 0.32], [s * 0.07, 0.064, 0.32]]; if (s > 0) b.tri(...P, GRA); else b.tri(P[0], P[2], P[1], GRA); }); }); // rampen
    b.kupol(0.12, -0.34, 0.064, 0.1, VIT, PUTS, { h: 0.52, n: 48 });
    b.svarv([[0.075, 0], [0.12, 0.018], [0.165, 0.058], [0.185, 0.094], [0.178, 0.094], [0.15, 0.058], [0, 0.03]], 0.34, 0.064, 0.1, VIT, PUTS, { n: 48 });
    b.par(s => b.i(s * 0.052, 0, -0.22, 0, () => { const h = 97 * S; b.lada(0.056, h, 0.2, 0, 0, 0, VIT, PUTS, 0.002); b.par(q => b.i(q * 0.0283, 0, 0, q * Math.PI / 2, () => { b.lada(0.18, h - 0.03, 0.002, 0, 0.016, 0, 0x5d6469, GLAS, 0); for (let k = 0; k < 28; k++) b.lada(0.18, 0.0065, 0.004, 0, 0.016 + k * (h - 0.03) / 28, 0, GRA, PUTS, 0); b.rad(13, 0.18, x => b.lada(0.003, h - 0.03, 0.0035, x, 0.016, 0, GRA, PUTS, 0)); })); }));
    b.lada(0.05, 0.05, 0.05, 0, 0.42, -0.22, VIT, PUTS); // gången mellan tornen
    b.klar(fig);
  },

  // Teleskopet SALT efter händelsens foto: vitt månghörnigt hus, silvergrå kupol av trekanter (25 m) och bredvid den det smala tornet för spegelns inriktning
  'observatory-dome'(fig) {
    const b = new Bygge(), VIT = 0xdad8d0, SILVER = 0xa9adad, F = { form: 'rak', karm: 0.003, farg: 0xc7c4ba, ruta: 0x565c60 }, R = 0.36, B = 0.44;
    b.svarv([[R * 1.06, 0], [R * 1.06, 0.02], [R, 0.022], [R * 0.99, B], [R * 1.03, B + 0.012], [R * 1.03, B + 0.026], [R * 0.95, B + 0.03]], 0, 0, 0, VIT, PUTS, { n: 16, plan: true });
    b.runt(16, k => b.i(0, 0, R * Math.cos(Math.PI / 16) - 0.001, 0, () => { for (const y of [0.13, 0.235, 0.34]) if ((k + Math.round(y * 9)) % 3) { b.fonster(0, y, 0.062, 0.028, F); for (let q = 1; q < 4; q++) b.lada(0.062, 0.002, 0.004, 0, y + q * 0.007, 0.002, 0xb7b4aa, PUTS, 0); } b.lada(0.004, B, 0.004, 0.0685, 0, -0.001, 0xc9c6bc, PUTS, 0); }), Math.PI / 16);
    // Kupolen: raka trekanter mellan ribbor
    const P = (r, s, n) => { const v = r * 0.262, u = (s + (r % 2) / 2) / n * TV; return [Math.sin(u) * Math.cos(v) * R * 0.97, B + 0.028 + Math.sin(v) * R * 0.92, Math.cos(u) * Math.cos(v) * R * 0.97]; }, n = 20;
    for (let r = 0; r < 5; r++) for (let s = 0; s < n; s++) { const o = r % 2, A = P(r, s, n), C = P(r, s + 1, n), D = P(r + 1, s + o, n), E = P(r + 1, s + o + 1, n); const t = q => [0xa3a7a7, 0xb1b5b4, 0x9a9e9f, 0xb9bcba][(r * 5 + s * 3 + q) % 4]; b.tri(A, C, D, t(0), PLAT); b.tri(D, C, E, t(1), PLAT); b.fritt(() => { b.stang(A, C, 0.0026, 0x858a8b, PUTS, 4); b.stang(A, D, 0.0026, 0x858a8b, PUTS, 4); b.stang(C, D, 0.0026, 0x858a8b, PUTS, 4); }); }
    for (let s = 0; s < n; s++) b.tri(P(5, s, n), P(5, s + 1, n), [0, B + 0.028 + R * 0.92, 0], SILVER, PLAT);
    b.lada(0.36, 0.2, 0.22, 0.27, 0, 0.3, VIT, PUTS); b.lada(0.375, 0.01, 0.235, 0.27, 0.198, 0.3, 0xc7c4ba); b.i(0.27, 0, 0.4105, 0, () => { b.fonster(0, 0, 0.06, 0.09, { ...F, post: 1 }); b.par(s => b.rad(3, 0.05, x => b.fonster(x, 0.11, 0.012, 0.055, F), s * 0.1)); });
    b.svarv([[0.05, 0], [0.045, 0.62], [0.045, 0.82], [0.062, 0.845], [0.062, 0.862], [0.045, 0.865]], 0.3, 0.2, 0.28, VIT, PUTS, { n: 24, plan: false }); b.svarv([[0.02, 0], [0.05, 0.022], [0.062, 0.055], [0.052, 0.09], [0.028, 0.112], [0, 0.118]], 0.3, 1.06, 0.28, 0xe4e2da, PUTS, { n: 24 }); for (const y of [0.42, 0.62, 0.82]) b.svarv([[0.05, 0], [0.05, 0.01]], 0.3, y, 0.28, 0xc7c4ba, PUTS, { n: 24 });
    b.klar(fig);
  },

  // Su Songs urtorn: omkring 12 m högt trätorn som smalnar uppåt, med armillarsfären på plattformen överst, vattenhjulet (3,4 m) inne i tornet och en
  // pagodlik front med små dörrar där figurer visade tiden. Sidan är öppen, så att hjulet syns
  'water-clock-tower'(fig) {
    const b = new Bygge(), TR = 0x7c5b40, LJ = 0x94714f, ROD = 0x7d4436, TAK = 0x5d625f, BRONS = 0x8d7748, S = 0.094;
    const vid = t => 0.33 - 0.09 * t, H = 0.86;
    b.lada(0.76, 0.05, 0.72, 0, 0, 0, 0x9a9284, KVADER);
    // Stommen: fyra lutande hörnstolpar, golv och väggar av brädor på tre sidor
    b.i(0, 0.05, 0, 0, () => {
      b.par(s => b.par(q => b.stang([s * vid(0), 0, q * vid(0)], [s * vid(1), H, q * vid(1)], 0.017, TR, TRA, 8)));
      for (const t of [0.02, 0.36, 0.68, 1]) { const w = vid(t) * 2 + 0.05; b.lada(w, 0.022, w, 0, H * t - 0.02, 0, LJ, TRA); }
      for (const [v, fran] of [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [-Math.PI / 2, 0.36]]) b.i(0, 0, 0, v, () => { for (const [t0, t1] of [[0.02, 0.36], [0.36, 0.68], [0.68, 1]]) if (t0 >= fran) { const a = vid(t0) - 0.012, c = vid(t1) - 0.012, y0 = H * t0, y1 = H * t1 - 0.02; b.fyr([-a, y0, a], [a, y0, a], [c, y1, c], [-c, y1, c], ROD, TRA); b.fyr([a, y0, a - 0.006], [-a, y0, a - 0.006], [-c, y1, c - 0.006], [c, y1, c - 0.006], 0x6a4a38, TRA); if (t0) b.i(0, y0, (a + c) / 2 + 0.004, 0, () => b.rad(3, a * 1.1, x => b.fonster(x, 0.07, 0.07, 0.12, { form: 'rak', karm: 0.007, farg: LJ, yta: TRA, post: 3, tvar: 2, ruta: 0x4b3f33 }))); } });
      // Vattenhjulet i den öppna sidan
      b.i(-0.2, 0.17, 0, [0, 0, 0], () => { const r = 1.68 * S; b.runt(1, () => { for (let k = 0; k < 18; k++) { const v = k / 18 * TV, w = (k + 1) / 18 * TV; b.stang([0, 0, 0], [0, Math.sin(v) * r, Math.cos(v) * r], 0.005, LJ, TRA, 4); for (const q of [-0.03, 0.03]) b.stang([q, Math.sin(v) * r * 0.92, Math.cos(v) * r * 0.92], [q, Math.sin(w) * r * 0.92, Math.cos(w) * r * 0.92], 0.006, LJ, TRA, 4); b.i(0, Math.sin(v) * r, Math.cos(v) * r, [-v, 0, 0], () => b.lada(0.06, 0.03, 0.026, 0, -0.015, 0, TR, TRA)); } }); b.stang([-0.09, 0, 0], [0.12, 0, 0], 0.012, BRONS, PLAT, 8); });
    });
    // Fronten: en pagod i fem våningar med dörrar
    b.i(0, 0.05, 0.36, 0, () => { for (let k = 0; k < 5; k++) { const w = 0.3 - k * 0.028, y = k * 0.105; b.lada(w, 0.1, 0.09 - k * 0.008, 0, y, 0, ROD, TRA); b.svangtak(w + 0.06, 0.15 - k * 0.012, 0.03, w * 0.9, 0, y + 0.082, 0, TAK, PANNOR, { svang: 0.2, lyft: 0.016, topp: 0.75, fot: 0.005 }); b.i(0, y, 0.0455 - k * 0.004, 0, () => b.rad(3, w * 0.62, x => b.fonster(x, 0.012, 0.042, 0.062, { form: 'rak', karm: 0.004, farg: BRONS }))); } });
    // Taket med plattform och armillarsfär
    b.svangtak(0.66, 0.66, 0.1, 0, 0, 0.05 + H * 0.68, 0, TAK, PANNOR, { svang: 0.22, lyft: 0.035, topp: 0.42 }); b.svangtak(0.62, 0.62, 0.09, 0, 0, 0.05 + H, 0, TAK, PANNOR, { svang: 0.22, lyft: 0.035, topp: 0.45 });
    const y = 0.05 + H + 0.085; b.lada(0.37, 0.016, 0.37, 0, y - 0.01, 0, LJ, TRA); b.runt(4, () => { b.rad(5, 0.34, x => b.lada(0.008, 0.05, 0.008, x, y, 0.172, ROD, TRA, 0.001)); b.lada(0.352, 0.008, 0.01, 0, y + 0.048, 0.172, ROD, TRA, 0.001); });
    b.fritt(() => b.i(0, y + 0.165, 0, 0, () => { const ring = (r, rot, t = 0.0055) => b.i(0, 0, 0, rot, () => { for (let k = 0; k < 32; k++) { const v = k / 32 * TV, w = (k + 1) / 32 * TV; b.stang([Math.cos(v) * r, Math.sin(v) * r, 0], [Math.cos(w) * r, Math.sin(w) * r, 0], t, BRONS, PLAT, 5); } }); ring(0.115, [0, 0, 0]); ring(0.115, [0, Math.PI / 2, 0]); ring(0.118, [Math.PI / 2, 0, 0], 0.008); ring(0.1, [Math.PI / 2 - 0.6, 0, 0]); ring(0.088, [0.3, 0.8, 0]); b.stang([-0.05, -0.07, 0.03], [0.05, 0.07, -0.03], 0.006, BRONS, PLAT, 6); b.runt(4, () => b.stang([0, -0.155, 0.08], [0, 0, 0.118], 0.007, BRONS, PLAT, 6), Math.PI / 4); }));
    b.klar(fig);
  },

  // Astronomiska uret i Prag, på en bit av rådhusets södra mur: urtavlan med himlens blå, skymningens rödbruna och nattens svarta fält, kalendertavlan under den,
  // apostlafönstren och den välvda huven. Kalendertavlan kom omkring 1490 och apostlarna på 1700-talet
  'astronomical-clock'(fig) {
    const b = new Bygge(), MUR = 0xb5a488, MORKST = 0x9a8f7e, BLA = 0x6d93ae, HIM = 0x9dbac6, ROD = 0xb87d58, SV = 0x2f3034, LJ = 0xb0a48f;
    b.lada(0.56, 1.2, 0.36, 0, 0, -0.07, MUR, KVADER); b.lada(0.6, 0.05, 0.4, 0, 0, -0.07, 0x857b6c, KVADER); b.lada(0.59, 0.02, 0.39, 0, 1.195, -0.07, 0xc4b498); b.i(-0.28, 0, -0.07, -Math.PI / 2, () => { b.fonster(0, 0.75, 0.09, 0.24, { form: 'spets', karm: 0.014, farg: 0xc4b498, post: 1, tvar: 2 }); b.fonster(0, 0.2, 0.07, 0.12, { form: 'rak', karm: 0.012, farg: 0xc4b498, post: 1, tvar: 1 }); });
    b.lada(0.42, 1.02, 0.06, 0, 0, 0.13, MORKST, KVADER);
    const Z = 0.161, ringar = (y, lista) => lista.forEach(([r, farg, x = 0, dy = 0], k) => skiva(b, x, y + dy, Z + k * 0.0022, r, 0.0022, farg));
    const streck = (y, n, r0, r1, bredd, farg, z) => b.i(0, y, z, 0, () => { for (let k = 0; k < n; k++) b.i(0, 0, 0, [0, 0, k / n * TV], () => b.lada(bredd, r1 - r0, 0.0022, 0, r0, 0, farg, PUTS, 0)); });
    // Den astronomiska tavlan
    const yA = 0.65; ringar(yA, [[0.172, LJ], [0.162, SV], [0.137, GULD], [0.133, BLA], [0.1, HIM, 0, 0.026], [0.075, ROD, 0, -0.055], [0.056, SV, 0, -0.07]]); streck(yA, 24, 0.142, 0.157, 0.006, GULD, Z + 0.006); streck(yA, 24, 0.12, 0.131, 0.0035, 0xcdb679, Z + 0.018);
    for (let k = 0; k < 40; k++) { const v = k / 40 * TV, w = (k + 1) / 40 * TV, r = 0.078, x = 0.022, y = yA - 0.014; b.stang([x + Math.cos(v) * r, y + Math.sin(v) * r, Z + 0.019], [x + Math.cos(w) * r, y + Math.sin(w) * r, Z + 0.019], 0.0058, k % 3 ? GULD : 0x57503f, PLAT, 4); }
    b.stang([-0.03, yA - 0.05, Z + 0.024], [0.075, yA + 0.112, Z + 0.024], 0.0028, GULD, PLAT, 4); skiva(b, 0.052, yA + 0.077, Z + 0.022, 0.013, 0.005, 0xc6a457); b.stang([0.02, yA + 0.035, Z + 0.023], [-0.07, yA - 0.1, Z + 0.023], 0.0024, 0xb9b6ac, PLAT, 4); skiva(b, -0.047, yA - 0.066, Z + 0.021, 0.011, 0.005, 0xb9b6ac);
    // Kalendertavlan
    const yK = 0.25; ringar(yK, [[0.168, LJ], [0.158, 0xc3b38f], [0.142, GULD], [0.138, 0x7c6a49]]); for (let k = 0; k < 12; k++) { const v = k / 12 * TV; skiva(b, Math.sin(v) * 0.108, yK + Math.cos(v) * 0.108, Z + 0.009, 0.026, 0.003, GULD); skiva(b, Math.sin(v) * 0.108, yK + Math.cos(v) * 0.108, Z + 0.011, 0.021, 0.003, [0x6f7f86, 0x8a7a5a, 0x7d6352][k % 3]); skiva(b, Math.sin(v + 0.26) * 0.066, yK + Math.cos(v + 0.26) * 0.066, Z + 0.009, 0.014, 0.003, 0xa98d50); } ringar(yK, [[0.0, GULD], [0.042, GULD], [0.035, 0x6d665a], [0.016, GULD]]);
    // Statyer på konsoler, apostlafönstren och huven
    const staty = (x, y, h, farg) => { b.lada(0.032, 0.014, 0.04, x, y - 0.014, 0.18, LJ, KVADER, 0.003); b.svarv([[h * 0.13, 0], [h * 0.15, h * 0.1], [h * 0.11, h * 0.5], [h * 0.15, h * 0.72], [h * 0.06, h * 0.82], [h * 0.085, h * 0.9], [h * 0.06, h * 0.98], [0, h]], x, y, 0.185, farg, PUTS, { n: 10, plan: false }); };
    b.par(s => { staty(s * 0.198, 0.6, 0.1, s < 0 ? 0x8c7657 : 0x6f6559); staty(s * 0.228, 0.595, 0.092, s < 0 ? 0x77694f : 0x8d6f5a); staty(s * 0.195, 0.2, 0.1, s < 0 ? 0xa48b5a : 0x7e6e5a); staty(s * 0.226, 0.195, 0.095, 0x776a58); b.svarv([[0.013, 0], [0.013, 0.72], [0.02, 0.73], [0.012, 0.76], [0, 0.86]], s * 0.205, 0.08, 0.15, LJ, PUTS, { n: 6 }); });
    b.lada(0.46, 0.022, 0.09, 0, 0.445, 0.14, LJ, KVADER); b.lada(0.46, 0.022, 0.09, 0, 0.845, 0.14, LJ, KVADER);
    b.i(0, 0.867, 0.1605, 0, () => { b.par(s => b.fonster(s * 0.075, 0.02, 0.055, 0.075, { form: 'rak', karm: 0.007, farg: LJ, post: 1, tvar: 1, ruta: 0x54697a })); b.svarv([[0.022, 0], [0.026, 0.02], [0.012, 0.04], [0.015, 0.055], [0, 0.07]], 0, 0.02, 0.008, 0x9b8f7b, PUTS, { n: 10, plan: false }); b.skiva(oppning(0.36, 0.24, 'rund').map(([x, y]) => [x, y]), 0.003, -0.002, 0x9f927b, KVADER); skiva(b, 0, 0.165, 0.002, 0.017, 0.006, GULD); });
    b.i(0, 0.867, 0.08, 0, () => { const p = oppning(0.4, 0.262, 'rund').slice(2), q = oppning(0.44, 0.285, 'rund').slice(2), n = Math.min(p.length, q.length); for (let k = 0; k < n - 1; k++) { const [a, c, d, e] = [p[k], p[k + 1], q[k], q[k + 1]]; b.fyr([a[0], a[1], 0.12], [d[0], d[1], 0.12], [e[0], e[1], 0.12], [c[0], c[1], 0.12], LJ, KVADER); b.fyr([d[0], d[1], 0.12], [d[0], d[1], 0], [e[0], e[1], 0], [e[0], e[1], 0.12], 0x78887b, PLAT); b.fyr([a[0], a[1], 0], [a[0], a[1], 0.12], [c[0], c[1], 0.12], [c[0], c[1], 0], 0x857966, PUTS); } });
    b.klar(fig);
  },

  // Den högsta harmonins hall i Förbjudna staden: 65 x 37 m, 11 fack bred och 5 djup, på tre terrasser av marmor, 30 m över gården. Dubbelt valmat tak
  // med gult glaserat tegel, avläst ur händelsens foto av ett annat hus i samma palats. Hallen byggdes först på 1420-talet och senast om 1695-1697
  'palace-roofs'(fig) {
    const b = new Bygge(), GULT = 0xb08a45, ROD = 0x85402f, GRON = 0x5a7468, MARM = 0xd2cbbb, S = 0.0125, B = 65 * S, D = 37 * S;
    [[1.14, 0.78], [1.04, 0.69], [0.95, 0.6]].forEach(([w, d], k) => { const y = k * 0.034; b.lada(w, 0.034, d, 0, y, 0, MARM, MARMOR); b.runt(4, q => { const l = q % 2 ? d : w, ut = q % 2 ? w : d; b.lada(l, 0.005, 0.007, 0, y + 0.05, ut / 2 - 0.007, 0xe0dacb, PUTS, 0.001); b.rad(Math.round(l / 0.042), l - 0.008, x => b.lada(0.008, 0.024, 0.009, x, y + 0.034, ut / 2 - 0.007, 0xe0dacb, PUTS, 0.002)); }); });
    for (let k = 0; k < 9; k++) b.lada(0.17, 0.102 - k * 0.0113, 0.02, 0, 0, 0.306 + k * 0.0175, 0xc8c0af, KVADER, 0.001); b.par(s => b.lada(0.012, 0.03, 0.15, s * 0.09, 0, 0.375, 0xe0dacb, PUTS, 0.003));
    const y = 0.102, vagg = 0.098;
    b.lada(B * 0.9, vagg + 0.03, D * 0.76, 0, y, 0, ROD, PUTS); b.i(0, y, D * 0.38 + 0.0008, 0, () => b.rad(11, B * 0.81, (x, k) => b.fonster(x, 0.003, 0.052, 0.07, { form: 'rak', karm: 0.004, farg: 0x9c6a3e, post: 3, tvar: 3, ruta: k % 10 ? 0x5e3a2a : 0x6d3b2d })));
    b.i(-B * 0.45 - 0.0008, y, 0, -Math.PI / 2, () => b.rad(5, D * 0.6, x => b.fonster(x, 0.003, 0.05, 0.07, { form: 'rak', karm: 0.004, farg: 0x9c6a3e, post: 2, tvar: 2, ruta: 0x5e3a2a })));
    b.par(s => b.rad(12, B * 0.95, x => b.stam(0.0085, 0.0085, vagg, x, y, s * D * 0.46, ROD, PUTS, 10))); b.par(s => b.rad(6, D * 0.92, z => b.stam(0.0085, 0.0085, vagg, s * B * 0.475, y, z, ROD, PUTS, 10)));
    b.lada(B * 0.965, 0.02, D * 0.94, 0, y + vagg - 0.012, 0, GRON, PUTS); b.lada(B * 1.0, 0.01, D * 1.0, 0, y + vagg + 0.006, 0, 0x4c6470, PUTS);
    b.fritt(() => b.svangtak(B * 1.12, D * 1.24, 0.1, B * 0.6, 0, y + vagg + 0.008, 0, GULT, PANNOR, { svang: 0.2, lyft: 0.022, topp: 0.62, n: 20 }));
    b.lada(B * 0.84, 0.055, D * 0.62, 0, y + vagg + 0.055, 0, ROD, PUTS); b.lada(B * 0.88, 0.016, D * 0.68, 0, y + vagg + 0.092, 0, GRON, PUTS);
    const y2 = y + vagg + 0.106, nock = B * 0.52; b.svangtak(B * 0.99, D * 0.92, 0.135, nock, 0, y2, 0, GULT, PANNOR, { svang: 0.24, lyft: 0.022, n: 20 });
    b.lada(nock, 0.017, 0.014, 0, y2 + 0.13, 0, 0xa07b3b, PUTS); b.par(s => { b.lada(0.018, 0.042, 0.016, s * nock / 2, y2 + 0.13, 0, 0xa07b3b, PUTS, 0.005); });
    b.par(s => b.par(q => b.fritt(() => { const P = t => { const X = B * 0.495 * (1 - t) + nock / 2 * t, Z = D * 0.46 * (1 - t); return [s * X, y2 + 0.006 + 0.135 * (t - 0.24 * Math.sin(t * Math.PI) * (1 - 0.3 * t)) + 0.022 * (1 - t) ** 2, q * Z]; }; for (let k = 0; k < 7; k++) b.stang(P(k / 7), P((k + 1) / 7), 0.0055, 0xa07b3b, PUTS, 5); for (let k = 0; k < 5; k++) { const p = P(0.04 + k * 0.045); b.lada(0.007, 0.014, 0.007, p[0], p[1] + 0.003, p[2], 0xa07b3b, PUTS, 0.002); } })));
    b.klar(fig);
  },

  // Karlsbron i Prag med Gamla stans brotorn: sandsten, 9,5 m bred och 13 m över vattnet, spann på 13,4 m, spetsiga pelare mot isen och ett gotiskt torn på 47 m med
  // spetsbågig port och brant tak. Statyerna på bron kom först från 1683 och är utelämnade. Tre av sexton spann visas
  'bridge-tower'(fig) {
    const b = new Bygge(), S = 0.0185, ST = 0x9a8869, LJ = 0xb09d7b, TAK = 0x5f6266, d = 9.5 * S, y = 13 * S * 0.86, n = 3, sp = 0.27, x0 = -0.6;
    const bagar = [...Array(n)].map((_, k) => [x0 + 0.05 + k * sp, x0 + 0.05 + k * sp + 13.4 * S * 0.86]);
    const kontur = [[x0, 0]]; for (const [a, c] of bagar) { const r = (c - a) / 2, m = (a + c) / 2; kontur.push([a, 0]); for (let k = 0; k <= 12; k++) { const v = Math.PI * (1 - k / 12); kontur.push([m + Math.cos(v) * r, 0.045 + Math.sin(v) * r * 1.02]); } kontur.push([c, 0]); }
    kontur.push([0.6, 0], [0.6, y + 0.02], [x0, y + 0.004]); b.skiva(kontur, d, -d / 2, ST, KVADER);
    b.par(s => { b.lada(1.2, 0.028, 0.014, 0, y + 0.004, s * (d / 2 - 0.004), LJ, KVADER); b.lada(1.2, 0.007, 0.02, 0, y - 0.004, s * (d / 2), LJ); });
    for (let k = 0; k <= n; k++) { const x = k < n ? bagar[k][0] - 0.022 : bagar[n - 1][1] + 0.03; b.par(s => { b.i(x, 0, s * d / 2, s > 0 ? 0 : Math.PI, () => { b.prisma([[-0.03, 0], [0.03, 0], [0, 0.075]], 0.13, 0, ST, KVADER); b.tri([-0.03, 0.13, 0], [0, 0.13, 0.075], [0, 0.2, 0], LJ, KVADER); b.tri([0, 0.13, 0.075], [0.03, 0.13, 0], [0, 0.2, 0], LJ, KVADER); }); }); }
    // Tornet
    b.i(0.42, 0, 0, 0, () => {
      const w = 0.23, t = 0.235, h = 0.6, G = { form: 'spets', farg: LJ, karm: 0.008 }; b.lada(w + 0.02, y, t + 0.02, 0, 0, 0, ST, KVADER); b.lada(w, h, t, 0, y, 0, ST, KVADER);
      for (const q of [0.0, 0.225, 0.4]) b.lada(w + 0.014, 0.012, t + 0.014, 0, y + 0.17 + q, 0, LJ);
      b.runt(4, k => b.i(0, y, k % 2 ? w / 2 + 0.0005 : t / 2 + 0.0005, 0, () => { if (k % 2) { b.fonster(0, 0, 0.1, 0.15, { ...G, karm: 0.014, ut: 0.01 }); b.par(s => { b.fonster(s * 0.055, 0.195, 0.05, 0.13, { ...G, ruta: 0x86765c }); b.svarv([[0.011, 0], [0.013, 0.04], [0.007, 0.075], [0.009, 0.085], [0, 0.1]], s * 0.055, 0.2, 0.01, LJ, PUTS, { n: 8, plan: false }); }); } else { b.fonster(-0.05, 0.05, 0.022, 0.06, G); b.fonster(0.05, 0.21, 0.03, 0.09, G); b.fonster(-0.05, 0.21, 0.03, 0.09, G); } b.par(s => b.fonster(s * 0.05, 0.42, 0.042, 0.1, { ...G, post: 1 })); }));
      b.lada(w + 0.035, 0.022, t + 0.035, 0, y + h - 0.006, 0, LJ, KVADER); b.runt(4, k => tinnar(b, w + 0.03, 0, y + h + 0.016, (k % 2 ? w : t) / 2 + 0.008, ST, 0.014, 0.02));
      b.svangtak(w * 0.98, t * 0.98, 0.27, 0.075, 0, y + h + 0.018, 0, TAK, PANNOR, { svang: 0, lyft: 0 }); b.lada(0.08, 0.008, 0.01, 0, y + h + 0.286, 0, 0x4e5154, PLAT); b.par(s => b.spira(s * 0.036, y + h + 0.29, 0, 0.07, GULD, 0.006));
      b.par(s => b.par(q => b.i(s * (w / 2 + 0.004), y + h - 0.03, q * (t / 2 + 0.004), 0, () => { b.svarv([[0.012, 0], [0.028, 0.03], [0.028, 0.1], [0.032, 0.105]], 0, 0, 0, ST, KVADER, { n: 8 }); b.svarv([[0.034, 0], [0, 0.15]], 0, 0.105, 0, TAK, PANNOR, { n: 8 }); b.spira(0, 0.25, 0, 0.035, GULD, 0.004); })));
      b.par(s => { b.i(0, y + h + 0.075, s * t * 0.36, s > 0 ? 0 : Math.PI, () => kvist(b, 0, 0, 0, 0.04, 0.045, 0x6a5c49, TAK, TRA)); });
    });
    b.klar(fig);
  },

  // Nanjingbron över Yangtze: fackverksbro av stål i två plan, väg överst och järnväg under, spann på 160 m, 24 m fri höjd, och brohuvudets två torn,
  // omkring 70 m höga med tre röda fanor. Ett spann av tio visas
  'truss-bridge'(fig) {
    const b = new Bygge(), S = 0.0054, STAL = 0x7d8a86, BET = 0xc3b69e, ROD = 0x9c4a3c, L = 160 * S, x0 = -0.62, y0 = 24 * S, h = 0.1, d = 19.5 * S * 1.1, x1 = x0 + L, slut = 0.62;
    const pel = x => { b.lada(0.055, y0 - 0.01, d * 1.05, x, 0, 0, BET, KVADER); b.lada(0.075, 0.014, d * 1.18, x, y0 - 0.02, 0, 0xcfc4ae); b.lada(0.085, 0.022, d * 1.3, x, 0, 0, 0xa89c86, KVADER); };
    pel(x0 + 0.03); pel(x1);
    b.lada(L + 0.02, 0.01, d * 0.82, x0 + L / 2, y0, 0, 0x6c6a63, PLAT); b.par(s => b.lada(L, 0.003, 0.003, x0 + L / 2, y0 + 0.01, s * 0.012, 0x4d4a45, PLAT, 0)); // järnvägen
    b.lada(L + 0.02, 0.012, d * 1.12, x0 + L / 2, y0 + h, 0, 0x8d8a82, PUTS);
    b.fritt(() => b.par(s => { const n = 16, z = s * d * 0.42, X = k => x0 + k * L / n; for (const yy of [y0 + 0.002, y0 + h - 0.002]) b.lada(L, 0.011, 0.009, x0 + L / 2, yy - 0.004, z, STAL, PLAT, 0.001); for (let k = 0; k <= n; k++) { b.lada(0.0055, h, 0.006, X(k), y0, z, STAL, PLAT, 0.001); if (k < n) { const u = k % 2; b.stang([X(k), y0 + (u ? h : 0), z], [X(k + 1), y0 + (u ? 0 : h), z], 0.0048, STAL, PLAT, 5); b.stang([X(k), y0 + h / 2, z], [X(k + 1), y0 + (u ? h : 0) * 0.5 + (u ? 0 : h * 0.5), z], 0.0032, STAL, PLAT, 4); } }
      b.lada(slut - x0, 0.004, 0.005, (slut + x0) / 2, y0 + h + 0.034, s * d * 0.545, 0xb7ab94, PUTS, 0); b.rad(46, slut - x0 - 0.01, x => b.lada(0.005, 0.022, 0.005, x, y0 + h + 0.012, s * d * 0.545, 0xc9beaa, PUTS, 0), (slut + x0) / 2); b.rad(9, slut - x0 - 0.1, x => { b.stang([x, y0 + h + 0.01, s * d * 0.53], [x, y0 + h + 0.075, s * d * 0.53], 0.0024, 0xa9a08e, PUTS, 5); b.lada(0.008, 0.01, 0.008, x, y0 + h + 0.073, s * d * 0.53, 0xd8d1bf, PUTS, 0.002); }, (slut + x0) / 2); }));
    // Infarten med valv, och brohuvudets torn
    const m = (x1 + slut) / 2, bagar = [[x1 + 0.17, 0.075], [x1 + 0.27, 0.075]].map(([x, w]) => oppning(w, 0.16, 'rund').map(([p, q]) => [p + x, q]).reverse()); b.skiva([[x1 - 0.005, 0], [slut, 0], [slut, y0 + h], [x1 - 0.005, y0 + h]], d * 1.02, -d * 0.51, BET, KVADER, bagar.filter(p => p.every(([x]) => x < slut - 0.01))); b.lada(slut - x1 + 0.01, 0.012, d * 1.12, m, y0 + h, 0, 0x8d8a82, PUTS);
    b.par(s => b.i(x1 + 0.07, 0, s * d * 0.78, 0, () => {
      const T = 70 * S - 0.075; b.lada(0.13, T * 0.74, 0.09, 0, 0, 0, BET, KVADER); b.lada(0.145, 0.012, 0.105, 0, T * 0.74, 0, 0xd4cab5); b.lada(0.105, T * 0.26, 0.075, 0, T * 0.74, 0, BET, KVADER); b.lada(0.12, 0.012, 0.09, 0, T, 0, 0xd4cab5);
      b.par(q => b.i(0, 0, q * 0.0455, q > 0 ? 0 : Math.PI, () => { b.rad(3, 0.076, x => { b.fonster(x, 0.04, 0.015, T * 0.6, { form: 'rak', karm: 0.003, farg: 0xd4cab5, tvar: 6, ruta: 0x5c605e }); }); })); b.i(-0.0655, 0, 0, -Math.PI / 2, () => b.rad(2, 0.036, x => b.fonster(x, 0.04, 0.014, T * 0.6, { form: 'rak', karm: 0.003, farg: 0xd4cab5, tvar: 6, ruta: 0x5c605e })));
      // De tre fanorna: vågiga dukar tätt efter varandra
      b.fritt(() => { for (let k = 0; k < 3; k++) { const x = -0.034 + k * 0.026, z = (k - 1) * 0.014, hh = 0.095 - k * 0.012; b.stang([x, T + 0.01, z], [x, T + 0.014 + hh, z], 0.0028, 0x7e3a2f, PUTS, 5); const P = (u, v) => [x + u * 0.05, T + 0.014 + hh * (0.36 + 0.62 * v) - 0.014 * u, z + 0.007 * Math.sin(u * 5 + k)]; for (let u = 0; u < 5; u++) { const Q = [P(u / 5, 0), P((u + 1) / 5, 0), P((u + 1) / 5, 1), P(u / 5, 1)]; b.fyr(...Q, ROD, PUTS); b.fyr(Q[1], Q[0], Q[3], Q[2], ROD, PUTS); } } });
    }));
    b.klar(fig);
  },
};
