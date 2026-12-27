// Tempel, pyramider och heliga platser i provläget 3D-figurer (#4906), omritade efter måtten och kännetecknen i källorna: se tabellen i
// docs/beslut/2026-12-25-figurer-byggnader-4906.md. Materialen och skuggorna kommer ur js/figurer-murverk.js. Förenklade, inga rekonstruktioner.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TEGEL, PLAT, PANNOR, TRA, BERG, KAKEL, MARMOR } from './figurer-murverk.js';
import { gavelfalt, klippa, kolonn, skal, sten, stenmur, trappa } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const GULD = 0xb0914f, BLY = 0x868b8f, VIT = 0xe0d9ca;

export const byggnaderTempel = {
  // Brihadisvaratemplet: tornet (vimana) är 63,4 m högt på en fot som är 30,18 m i sida, två höga våningar och tretton som smalnar av, ett block på
  // 7,77 m, en välvd topp och en spets på 3,81 m. Hallarna framför tornet är avkortade och skulpturerna antydda som nischer
  'chola-vimana'(fig) {
    const b = new Bygge(), S = 0.0192, G = 0xb08d68, LJ = 0xc0a07a, MO = 0x9a7856, W = 30.18 * S;
    /** Liten paviljong på våningens kant: fyrkantig med välvd topp, eller avlång med tunntak. */
    const paviljong = (x, z, w, h, d, lang) => { b.lada(w, h * 0.55, d, x, 0, z, G, PUTS, 0.001); b.lada(w * 1.16, h * 0.1, d * 1.2, x, h * 0.52, z, LJ, PUTS, 0.001); if (lang) b.svarv([[d * 0.56, -w / 2], [d * 0.56, w / 2], [0, w / 2]], 0, 0, 0, LJ, PUTS, { n: 0 }); else b.svarv([[w * 0.5, 0], [w * 0.56, h * 0.12], [w * 0.36, h * 0.3], [0, h * 0.42]], x, h * 0.6, z, LJ, PUTS, { n: 8, plan: false }); };
    const tunna = (x, z, w, h, d) => { b.lada(w, h * 0.55, d, x, 0, z, G, PUTS, 0.001); b.lada(w * 1.1, h * 0.1, d * 1.2, x, h * 0.52, z, LJ, PUTS, 0.001); b.i(x, h * 0.6, z, [0, 0, Math.PI / 2], () => b.svarv([[0, -w / 2], [d * 0.56, -w / 2], [d * 0.56, w / 2], [0, w / 2]], 0, 0, 0, LJ, PUTS, { n: 10, plan: false, skala: [0.8, 1] })); };
    for (const [y, w, h] of [[0, 1.14, 0.03], [0.03, 1.09, 0.018], [0.048, 1.12, 0.016], [0.064, 1.06, 0.03]]) b.lada(W * w, h, W * w, 0, y, 0, y ? LJ : G, KVADER, 0.003); // sockeln med lister
    let y = 0.094;
    for (const h of [0.105, 0.09]) { // de två höga våningarna med nischer mellan pilastrar
      b.lada(W * 0.97, h, W * 0.97, 0, y, 0, G, KVADER); b.runt(4, () => b.i(0, y, W * 0.485, 0, () => { b.rad(6, W * 0.9, x => b.lada(0.016, h, 0.014, x, 0, 0, LJ, PUTS, 0.002)); b.rad(5, W * 0.72, x => b.fonster(x, h * 0.12, 0.034, h * 0.66, { form: 'rund', farg: LJ, karm: 0.007, ut: 0.012, ruta: 0x7a5f45 })); }));
      b.lada(W * 1.03, 0.014, W * 1.03, 0, y + h - 0.006, 0, LJ, PUTS, 0.005); b.lada(W * 0.99, 0.008, W * 0.99, 0, y + h + 0.006, 0, MO, PUTS, 0.002); y += h + 0.01;
    }
    const y0 = y, topp = 0.965, bredd = k => W * (0.93 - 0.67 * (k / 13) ** 0.93); // de tretton avsmalnande våningarna
    for (let k = 0; k < 13; k++) {
      const h = (topp - y0) / 13 * (1.16 - 0.32 * k / 12), w = bredd(k), n = Math.max(2, 6 - Math.floor(k / 3)), s = w / (n + 0.6);
      b.lada(w * 0.94, h, w * 0.94, 0, y, 0, G, PUTS, 0.002); b.lada(w * 1.0, h * 0.16, w * 1.0, 0, y + h * 0.86, 0, LJ, PUTS, 0.004);
      b.i(0, y, 0, 0, () => b.runt(4, () => { const z = w * 0.47; paviljong(-z, z, s * 0.62, h * 1.08, s * 0.62); for (let q = 1; q < n; q++) { const x = -z + q * 2 * z / n; if (q * 2 === n) tunna(x, z, s * 0.95, h * 1.1, s * 0.42); else tunna(x, z, s * 0.6, h * 0.98, s * 0.36); } b.i(0, 0, z + s * 0.22, 0, () => { if (n % 2) b.lada(s * 0.5, h * 0.8, 0.008, 0, 0, 0, LJ, PUTS, 0.002); }); }));
      y += h;
    }
    b.lada(7.77 * S, 0.018, 7.77 * S, 0, y, 0, LJ, PUTS, 0.004); y += 0.018;
    b.par(s => b.par(q => sten(b, 0.024, 0.022, 0.034, s * 0.058, y, q * 0.058, LJ, { kant: 0.7, ojamn: 0.2, fro: s + q * 3, nu: 8, nv: 5, yta: PUTS }))); // tjurarna i hörnen, bara som former
    b.svarv([[0.047, 0], [0.047, 0.035]], 0, y, 0, G, PUTS, { n: 8 }); // halsen och den välvda toppen
    b.svarv([[0.05, 0], [0.079, 0.008], [0.084, 0.03], [0.07, 0.062], [0.04, 0.09], [0, 0.104]], 0, y + 0.033, 0, LJ, PUTS, { n: 32, plan: false }); b.runt(4, () => b.i(0, y + 0.036, 0.083, 0, () => b.fonster(0, 0, 0.034, 0.045, { farg: LJ, karm: 0.007, ut: 0.007, ruta: 0x7a5f45 })), Math.PI / 4);
    b.svarv([[0.012, 0], [0.024, 0.012], [0.01, 0.026], [0.02, 0.036], [0.006, 0.05], [0, 0.073]], 0, y + 0.134, 0, 0xa08250, PUTS, { n: 12, plan: false });
    b.i(0, 0, W * 0.5, 0, () => { // hallen framför, avkortad, med trappor på båda sidor
      b.lada(W * 0.78, 0.09, 0.36, 0, 0, 0.18, G, KVADER, 0.003); b.lada(W * 0.7, 0.13, 0.34, 0, 0.09, 0.17, G, KVADER); b.lada(W * 0.76, 0.014, 0.355, 0, 0.215, 0.175, LJ, PUTS, 0.005); b.rad(9, W * 0.68, x => b.lada(0.03, 0.022, 0.02, x, 0.229, 0.335, LJ, PUTS, 0.006));
      b.i(0, 0.09, 0.3405, 0, () => { b.fonster(0, 0, 0.075, 0.105, { form: 'rak', farg: LJ, karm: 0.012, ut: 0.012 }); b.rad(6, W * 0.62, x => b.lada(0.014, 0.125, 0.012, x, 0, 0, LJ, PUTS, 0.002)); }); trappa(b, 0.13, 0.09, 0.11, 7, 0, 0, 0.47, LJ);
      b.par(s => b.i(s * W * 0.351, 0.09, 0.17, s * Math.PI / 2, () => { b.rad(5, 0.3, x => b.lada(0.014, 0.125, 0.01, x, 0, 0, LJ, PUTS, 0.002)); b.rad(4, 0.225, x => b.fonster(x, 0.02, 0.03, 0.075, { farg: LJ, karm: 0.005, ruta: 0x7a5f45 })); }));
    });
    b.klar(fig);
  },

  // Nyatapola i Bhaktapur: 33 m högt, fem trappsteg i tegel, fem tak med små tegelpannor på sneda strävor och en trappa med fem par väktare.
  // Väktarna är för små för att visas som gestalter och antyds bara
  'five-roof-temple'(fig) {
    const b = new Bygge(), TEG = 0xa5654a, KANT = 0xb98468, TR = 0x57402f, TAK = 0x8d5a45, H = 0.062, bas = 5 * H;
    for (let k = 0; k < 5; k++) { const w = 1.02 - k * 0.118; b.lada(w, H, w, 0, k * H, 0, TEG, TEGEL, 0.002); b.lada(w + 0.012, 0.01, w + 0.012, 0, (k + 1) * H - 0.008, 0, KANT, PUTS, 0.002); }
    const zt = 0.51; trappa(b, 0.13, bas, 0.3, 20, 0, 0, 0.583, 0xaa9d8a, PUTS);
    for (let k = 0; k < 5; k++) { const z = zt - 0.028 - k * 0.059; b.par(s => { b.lada(0.045, 0.024, 0.05, s * 0.093, (k + 1) * H, z, 0xa09482, KVADER); sten(b, 0.03, 0.05 - (k === 1 ? 0.008 : 0), k ? 0.046 : 0.028, s * 0.093, (k + 1) * H + 0.022, z, 0x9b9182, { kant: 0.75, ojamn: 0.32, smal: 0.35, fro: k + s, nu: 12, nv: 8, yta: PUTS }); }); }
    let y = bas;
    b.lada(0.2, 0.12, 0.2, 0, y, 0, TEG, TEGEL); // cellan med pelargången runt
    b.runt(4, () => { b.rad(5, 0.27, x => { b.stam(0.0085, 0.0075, 0.1, x, y, 0.135, TR, TRA, 8); b.lada(0.034, 0.01, 0.014, x, y + 0.096, 0.135, TR, TRA, 0.002); }); b.lada(0.31, 0.016, 0.02, 0, y + 0.104, 0.135, TR, TRA, 0.002); b.i(0, y, 0.1005, 0, () => { b.fonster(0, 0, 0.05, 0.08, { form: 'rak', farg: TR, karm: 0.014, ut: 0.008, ruta: 0x5a4030, yta: TRA }); b.par(s => b.fonster(s * 0.07, 0.03, 0.022, 0.034, { form: 'rak', farg: TR, karm: 0.008, ut: 0.006 })); }); });
    y += 0.118;
    const taket = [[0.6, 0.27], [0.5, 0.225], [0.405, 0.18], [0.315, 0.137], [0.225, 0.092]];
    taket.forEach(([w, vagg], k) => {
      const hv = k ? 0.088 - k * 0.004 : 0.03, ht = 0.088 - k * 0.005 + (k === 4 ? 0.045 : 0);
      if (k) { b.lada(vagg, hv + 0.03, vagg, 0, y - 0.03, 0, TEG, TEGEL); b.runt(4, () => b.i(0, y, vagg / 2 + 0.0005, 0, () => b.rad(k < 3 ? 3 : 1, vagg * 0.6, x => b.fonster(x, 0.012, vagg * 0.13 + 0.006, 0.036, { form: 'rak', farg: TR, karm: 0.007, ut: 0.006, yta: TRA })))); }
      const ut = w * 0.45; b.fritt(() => b.runt(4, () => { b.rad(k < 3 ? 6 : 4, vagg * 0.95, x => b.stang([x, y + hv * 0.12, vagg / 2], [x * 1.5, y + hv * 0.98, ut], 0.0045, TR, TRA, 4)); b.stang([vagg / 2, y + hv * 0.12, vagg / 2], [ut, y + hv * 0.98, ut], 0.0055, TR, TRA, 4); })); // strävorna under takfoten
      b.fritt(() => { b.svangtak(w, w, ht + (k === 4 ? 0 : 0.05), 0, 0, y + hv, 0, TAK, PANNOR, { svang: 0.02, lyft: 0.007, topp: k === 4 ? 1 : 0.78, fot: 0.011 }); b.runt(4, () => b.lada(w * 0.995, 0.007, 0.006, 0, y + hv - 0.017, w / 2 - 0.004, TR, TRA, 0.001)); });
      b.runt(4, () => b.stang([w / 2 - 0.002, y + hv + 0.008, w / 2 - 0.002], [k === 4 ? 0.004 : w * 0.13, y + hv + ht + (k === 4 ? 0 : 0.035), k === 4 ? 0.004 : w * 0.13], 0.005, 0x9c6b54, PUTS, 5));
      y += hv + ht - (k === 4 ? 0.004 : 0.012);
    });
    b.svarv([[0.026, 0], [0.03, 0.012], [0.016, 0.03], [0.022, 0.045], [0.009, 0.06], [0.012, 0.07], [0, 0.105]], 0, y - 0.006, 0, GULD, PLAT, { n: 12, plan: false });
    b.klar(fig);
  },

  // Kinkaku i Kyoto: 12,5 m hög i tre våningar. Den nedersta är omålat trä och vit puts, de två övre har bladguld. Taken är av spån, och överst står en
  // fågel Fenix i brons. En liten täckt brygga (tsuridono) sitter på baksidan. Dagens hus är en återuppbyggnad från 1955
  'golden-pavilion'(fig) {
    const b = new Bygge(), S = 0.082, TR = 0x5e452f, GU = 0xb8933f, LJ = 0xc9a751, SPAN = 0x6b5a49, PA = 0xd9d1c0, W = 0.86, D = 0.66;
    b.lada(W + 0.1, 0.035, D + 0.1, 0, 0, 0, 0x8c867b, KVADER, 0.008); // stensockeln vid dammens kant
    const y1 = 0.035, h1 = 3.5 * S;
    b.lada(W, 0.012, D, 0, y1 + 0.03, 0, TR, TRA); b.runt(4, k => b.rad(k % 2 ? 5 : 7, (k % 2 ? D : W) - 0.02, x => b.lada(0.014, 0.034, 0.014, x, y1, (k % 2 ? W : D) / 2 - 0.012, TR, TRA, 0.001)));
    b.lada(W * 0.8, h1 - 0.05, D * 0.72, 0, y1 + 0.04, -0.03, PA, PUTS, 0.001); // vita väggar bakom verandan
    b.runt(4, k => { const l = k % 2 ? D : W, u = (k % 2 ? W : D) / 2, n = k % 2 ? 5 : 6; b.rad(n, l - 0.02, x => b.lada(0.014, h1 - 0.03, 0.014, x, y1 + 0.04, u - 0.01, TR, TRA, 0.001)); b.lada(l, 0.016, 0.014, 0, y1 + h1 - 0.03, u - 0.01, TR, TRA, 0.001); b.lada(l, 0.008, 0.01, 0, y1 + h1 * 0.72, u - 0.01, TR, TRA, 0.001); });
    b.i(0, y1 + 0.042, D * 0.33 + 0.0005, 0, () => b.rad(5, W * 0.62, (x, k) => b.fonster(x, 0, 0.118, 0.17, { form: 'rak', farg: TR, karm: 0.007, ruta: k === 2 ? 0x4a3a2c : 0x6d5a45, post: 3, tvar: 5 })));
    b.par(s => b.i(s * W * 0.4005, y1 + 0.042, -0.03, s * Math.PI / 2, () => b.rad(3, D * 0.42, (x, k) => b.lada(0.13, 0.19, 0.004, x, 0, 0, k ? PA : 0x6d5a45, PUTS, 0.001))));
    /** Räcke runt en balkong. */
    const racke = (w, d, y, h, farg) => b.runt(4, k => { const l = k % 2 ? d : w, u = (k % 2 ? w : d) / 2; b.lada(l, 0.006, 0.006, 0, y + h, u, farg, PUTS, 0.001); b.lada(l, 0.004, 0.004, 0, y + h * 0.55, u, farg, PUTS, 0); b.rad(Math.round(l / 0.09), l, x => b.lada(0.006, h * 1.12, 0.006, x, y, u, farg, PUTS, 0.001)); });
    const y2 = y1 + h1, h2 = 2.7 * S; // andra våningen med balkong och det stora taket
    b.lada(W + 0.05, 0.014, D + 0.05, 0, y2, 0, GU, PUTS); racke(W + 0.04, D + 0.04, y2 + 0.012, 0.055, LJ); b.lada(W * 0.88, h2, D * 0.86, 0, y2 + 0.01, 0, GU, TRA, 0.002);
    b.runt(4, k => { const l = k % 2 ? D * 0.86 : W * 0.88, u = (k % 2 ? W * 0.88 : D * 0.86) / 2, n = k % 2 ? 4 : 6; b.rad(n, l - 0.012, x => b.lada(0.013, h2, 0.013, x, y2 + 0.01, u, LJ, PUTS, 0.001)); b.i(0, y2 + 0.014, u + 0.0005, 0, () => b.rad(n - 1, l * (1 - 1 / (n - 1)) - 0.01, (x, q) => b.fonster(x, 0.02, l / (n - 1) * 0.72, h2 * 0.62, { form: 'rak', farg: LJ, karm: 0.004, ruta: q % 2 ? 0x8f7233 : 0xa3823a, post: 4, tvar: q % 2 ? 4 : 0 }))); b.lada(l, 0.014, 0.018, 0, y2 + h2 - 0.02, u, LJ, PUTS, 0.002); });
    const y3 = y2 + h2 + 0.008; b.fritt(() => { b.svangtak(W * 1.3, D * 1.38, 0.15, W * 0.2, 0, y3 - 0.006, 0, SPAN, TRA, { svang: 0.18, lyft: 0.03, topp: 0.62, n: 18, fot: 0.018 }); b.runt(4, k => b.rad(k % 2 ? 16 : 20, (k % 2 ? D * 1.2 : W * 1.14), x => b.lada(0.006, 0.006, 0.12, x, y3 - 0.022, (k % 2 ? W * 1.15 : D * 1.2) / 2 - 0.02, LJ, PUTS, 0))); });
    const w3 = 0.44, y4 = y3 + 0.078, h3 = 2.5 * S; // tredje våningen i zenstil med klockformade fönster
    b.lada(w3 + 0.11, 0.016, w3 + 0.11, 0, y4, 0, GU, PUTS); racke(w3 + 0.1, w3 + 0.1, y4 + 0.014, 0.045, LJ); b.lada(w3, h3, w3, 0, y4 + 0.01, 0, GU, TRA, 0.002);
    b.runt(4, () => { b.par(s => b.lada(0.014, h3, 0.014, s * (w3 / 2 - 0.004), y4 + 0.01, w3 / 2 - 0.004, LJ, PUTS, 0.001)); b.i(0, y4 + 0.014, w3 / 2 + 0.0005, 0, () => { b.par(s => b.fonster(s * 0.145, 0.045, 0.075, 0.09, { form: 'lok', farg: LJ, karm: 0.006, ruta: 0x7c622c, post: 3 })); b.fonster(0, 0, 0.14, 0.135, { form: 'rak', farg: LJ, karm: 0.006, ruta: 0x8f7233, post: 3, tvar: 2 }); b.lada(w3, 0.014, 0.016, 0, h3 - 0.022, 0, LJ, PUTS, 0.002); }); });
    const y5 = y4 + h3 + 0.012; b.fritt(() => { b.svangtak(w3 * 1.72, w3 * 1.72, 0.2, 0, 0, y5, 0, SPAN, TRA, { svang: 0.24, lyft: 0.028, n: 18, fot: 0.016 }); b.runt(4, () => b.rad(14, w3 * 1.5, x => b.lada(0.005, 0.005, 0.1, x, y5 - 0.016, w3 * 0.78 - 0.02, LJ, PUTS, 0))); });
    b.lada(0.04, 0.022, 0.04, 0, y5 + 0.188, 0, 0x5d5342, PLAT); b.stam(0.004, 0.004, 0.03, 0, y5 + 0.2, 0, 0x7f6a3e, PLAT, 6); // fågeln: kropp, hals, stjärt och lyfta vingar
    b.fritt(() => b.i(0, y5 + 0.236, 0, 0.6, () => { const B = 0x8d7543; skal(b, (u, v) => { const a = u * Math.PI * 2, t = v * 2 - 1, r = 0.014 * Math.sqrt(Math.max(0, 1 - t * t)); return [t * 0.032, 0.005 * t + Math.sin(a) * r, -Math.cos(a) * r]; }, 10, 8, B, PLAT); b.stang([0.026, 0.004, 0], [0.036, 0.034, 0], 0.0045, B, PLAT, 6); b.stang([0.034, 0.034, 0], [0.05, 0.032, 0], 0.0045, B, PLAT, 6); for (const q of [-1, 0, 1]) b.stang([-0.026, 0, 0], [-0.062, 0.03 + Math.abs(q) * -0.008, q * 0.014], 0.003, B, PLAT, 5); b.par(s => { b.tri([0.012, 0.004, s * 0.008], [-0.016, 0.004, s * 0.008], [-0.018, 0.042, s * 0.04], B, PLAT); b.tri([-0.016, 0.004, s * 0.008], [0.012, 0.004, s * 0.008], [-0.018, 0.042, s * 0.04], B, PLAT); }); }));
    b.i(-W / 2 - 0.09, 0, -D * 0.2, 0, () => { b.lada(0.2, 0.012, 0.2, 0, y1 + 0.03, 0, TR, TRA); b.par(s => b.par(q => b.lada(0.012, 0.2, 0.012, s * 0.09, 0, q * 0.09, TR, TRA, 0.001))); b.i(0, 0.2, 0, 0, () => b.fritt(() => b.sadeltak(0.27, 0.075, 0.26, 0, 0, 0, SPAN, TRA))); }); // bryggan
    b.klar(fig);
  },

  // Himmelstemplets bönehall för goda skördar: 36 m bred och 38 m hög, helt i trä, tre runda blå tak och tre terrasser av marmor. Terrassernas mått är
  // valda. Hallen brann 1889 och byggdes upp igen, så figuren visar hur den ser ut i dag
  'temple-of-heaven'(fig) {
    const b = new Bygge(), BLA = 0x3f5470, ROD = 0x84402f, GRON = 0x4d6a68, S = 0.0158, bas = 6 * S;
    for (let k = 0; k < 3; k++) { // terrasserna med räcken
      const r = 0.63 - k * 0.085, y = k * bas / 3; b.svarv([[r, 0], [r, bas / 3 - 0.006], [r + 0.006, bas / 3 - 0.004], [r + 0.006, bas / 3], [0, bas / 3]], 0, y, 0, 0xd2cbbb, MARMOR, { n: 72, plan: false });
      const n = 60 - k * 8; b.runt(n, q => { const v = (q / n * Math.PI * 2 + 0.4) % (Math.PI / 2); if (v > 0.27 && v < 0.53) return; // öppning mot trapporna
        b.lada(0.007, 0.026, 0.007, 0, y + bas / 3, r - 0.002, VIT, PUTS, 0.002); });
      b.svarv([[r - 0.004, 0], [r, 0], [r, 0.012], [r - 0.004, 0.012]], 0, y + bas / 3 + 0.005, 0, VIT, PUTS, { n: 72, plan: false });
    }
    b.runt(4, () => { for (let k = 0; k < 3; k++) { const y = k * bas / 3, z = 0.63 - k * 0.085; trappa(b, 0.16, bas / 3, 0.055, 5, 0, y, z + 0.052, 0xc8c0af); b.lada(0.03, bas / 3 + 0.004, 0.02, 0, y, z + 0.012, 0xb9b0a0, PUTS, 0.002); b.par(s => b.lada(0.01, bas / 3 + 0.02, 0.06, s * 0.085, y, z + 0.02, VIT, PUTS, 0.003)); } });
    let y = bas;
    const tak = [[0.293, 0.225, 0.098, 0.105], [0.226, 0.17, 0.05, 0.098], [0.163, 0.115, 0.046, 0.135]]; // takfot, vägg, vägghöjd, takhöjd
    tak.forEach(([r, v, hv, ht], k) => {
      const topp = k === 2;
      if (!k) { // bottenvåningen med röda pelare och gallerdörrar
        b.svarv([[v, 0], [v, hv]], 0, y, 0, ROD, PUTS, { n: 48, plan: false }); b.svarv([[r * 0.95, 0], [r * 0.95, 0.006], [0, 0.006]], 0, y, 0, 0xcfc7b6, MARMOR, { n: 48, plan: false });
        b.runt(12, () => { b.stam(0.0095, 0.009, hv, 0, y, v + 0.012, 0x91432f, PUTS, 12); b.lada(0.115, 0.02, 0.01, 0, y + hv - 0.016, v + 0.002, GRON, PUTS, 0.002); }, Math.PI / 12); b.runt(12, () => b.i(0, y + 0.006, v * 0.991, 0, () => b.par(s => b.fonster(s * 0.026, 0, 0.042, hv * 0.74, { form: 'rak', farg: 0x9d6a35, karm: 0.004, ruta: 0x6b3529, post: 3, tvar: 3 }))));
      } else { b.svarv([[v, -0.03], [v, hv]], 0, y, 0, GRON, KAKEL, { n: 48, plan: false }); b.runt(24, () => b.lada(0.008, hv + 0.01, 0.008, 0, y - 0.008, v, 0xa9803d, PUTS, 0.001)); }
      y += hv; b.svarv([[v, -0.022], [v + 0.022, -0.012], [v + 0.03, 0]], 0, y, 0, 0x6a7f76, KAKEL, { n: 48, plan: false }); // konsolerna under takfoten
      const p = [[v * 0.9, -0.004], [r - 0.004, 0.0], [r, 0.004], [r, 0.011]], in1 = topp ? 0.013 : tak[k + 1][1] - 0.004; for (let q = 1; q <= 9; q++) { const t = q / 9; p.push([r + (in1 - r) * (topp ? t ** 0.86 : t), 0.011 + ht * (topp ? 0.66 * t + 0.34 * t ** 3 : 0.45 * t + 0.4 * t ** 2.2)]); }
      b.fritt(() => b.svarv(p, 0, y, 0, [0x35423f, 0xa9803d, BLA], PANNOR, { n: 72, plan: false })); y += (topp ? ht : ht * 0.85) + 0.011;
    });
    b.svarv([[0.013, 0], [0.022, 0.006], [0.018, 0.016], [0.026, 0.03], [0.022, 0.046], [0, 0.06]], 0, y - 0.006, 0, GULD, PLAT, { n: 20, plan: false });
    b.i(0, bas + 0.098 + 0.045, 0.262, [-0.35, 0, 0], () => b.lada(0.022, 0.045, 0.006, 0, 0.02, 0, 0x33476a, PUTS, 0.002)); // namnskylten
    b.klar(fig);
  },

  // Parthenon på Akropolisklippan: 69,5 x 30,9 m och 13,72 m hög, åtta doriska pelare på gavlarna och sjutton på långsidorna, tre trappsteg.
  // Skulpturerna och de andra byggnaderna på klippan är utelämnade; klippans form och höjd är valda
  'column-temple'(fig) {
    const b = new Bygge(), S = 0.0131, M = 0xd9cdb4, SK = 0xc2b496, W = 69.5 * S, D = 30.9 * S, H = 0.3, K = 0xa18c6d;
    const r = a => 1 / ((Math.abs(Math.sin(a)) / 0.555) ** 3.2 + (Math.abs(Math.cos(a)) / 0.36) ** 3.2) ** (1 / 3.2) * (1 + 0.05 * Math.sin(3 * a + 1));
    klippa(b, r, H, K, { brant: 0.72, ojamn: 0.12, skrovlig: 0.065, nu: 150, nv: 34, fro: 5, tack: 0.004 });
    const v0 = [...Array(61)].map((_, k) => { const a = k / 60 * Math.PI * 2, q = r(a) * 0.985; return [Math.sin(a) * q, Math.cos(a) * q]; }); // murarna runt klippans krön
    for (let k = 0; k < 60; k++) { const [a, c] = [v0[k], v0[k + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]); b.i((a[0] + c[0]) / 2, H - 0.075, (a[1] + c[1]) / 2, Math.atan2(-(c[1] - a[1]), c[0] - a[0]), () => b.lada(l * 1.08, 0.088, 0.03, 0, 0, 0, 0xb29c7a, KVADER, 0.002)); }
    let y = H + 0.002; for (let k = 0; k < 3; k++) { b.lada(W + 0.034 - k * 0.012, 0.0072, D + 0.034 - k * 0.012, 0, y, 0, M, KVADER, 0.001); y += 0.007; }
    const hk = 10.4 * S, rk = 0.95 * S, ex = W / 2 - rk * 1.25, ez = D / 2 - rk * 1.25;
    b.par(s => { b.rad(17, ex * 2, x => kolonn(b, x, y, s * ez, hk, rk, M)); b.rad(6, ez * 2 * 5 / 7, z => kolonn(b, s * ex, y, z, hk, rk, M)); b.rad(6, D * 0.55, z => kolonn(b, s * (ex - 0.066), y + 0.003, z, hk * 0.97, rk * 0.88, M)); });
    b.lada(W * 0.72, hk, D * 0.6, 0, y, 0, M, KVADER); b.par(s => b.i(s * W * 0.36, y, 0, s * Math.PI / 2, () => b.fonster(0, 0, 0.062, 0.115, { form: 'rak', farg: SK })));
    y += hk; b.lada(W - 0.012, 0.019, D - 0.012, 0, y, 0, M, PUTS, 0.001); b.lada(W - 0.01, 0.019, D - 0.01, 0, y + 0.019, 0, 0xcbbd9f, PUTS, 0.001); b.lada(W + 0.012, 0.007, D + 0.012, 0, y + 0.037, 0, M, PUTS, 0.002);
    b.runt(4, k => b.rad(k % 2 ? 15 : 33, (k % 2 ? D : W) - 0.024, x => b.lada(0.0095, 0.0175, 0.004, x, y + 0.0195, (k % 2 ? W : D) / 2 - 0.004, M, PUTS, 0.001))); // triglyferna
    const hg = 0.056; y += 0.044; b.fritt(() => b.sadeltak(W + 0.016, hg, D + 0.02, 0, y, 0, 0xcfc4ad, PANNOR, 0.004)); b.par(s => b.i(s * (W / 2 - 0.004), 0, 0, s * Math.PI / 2, () => gavelfalt(b, D + 0.012, hg, 0, y, 0.012, M, 0xb9aa8b, 0.008)));
    b.klar(fig);
  },

  // Pantheon: rund sal med 43 m i diameter och lika hög, 6,4 m tjock mur av tegel, kupol av betong med rund öppning på 9,1 m, och en förhall
  // med åtta korintiska pelare i första ledet och fyra åtta till bakom. Pelarna är 11,9 m och kapitälen 2,4 m. Murens indelning och förhallens djup är avlästa
  'pantheon-rotunda'(fig) {
    const b = new Bygge(), S = 0.0143, TEG = 0xa9866a, LJ = 0xc4b196, GR = 0x9a958c, R0 = (43.4 / 2 + 6.4) * S, z0 = -0.17;
    const n = { n: 72, plan: false }; b.svarv([[R0, 0], [R0, 0.128]], 0, 0, z0, TEG, TEGEL, n); b.svarv([[R0, 0], [R0 + 0.01, 0.004], [R0 + 0.012, 0.012], [R0 - 0.002, 0.014]], 0, 0.128, z0, LJ, PUTS, n);
    b.svarv([[R0 - 0.002, 0], [R0 - 0.002, 0.118]], 0, 0.14, z0, TEG, TEGEL, n); b.svarv([[R0 - 0.002, 0], [R0 + 0.01, 0.004], [R0 + 0.012, 0.012], [R0 - 0.004, 0.014]], 0, 0.258, z0, LJ, PUTS, n);
    b.svarv([[R0 - 0.004, 0], [R0 - 0.004, 0.156]], 0, 0.27, z0, TEG, TEGEL, n); b.svarv([[R0 - 0.004, 0], [R0 + 0.012, 0.006], [R0 + 0.016, 0.016], [R0 - 0.02, 0.018]], 0, 0.424, z0, LJ, PUTS, n);
    b.i(0, 0, z0, 0, () => b.runt(20, k => b.i(0, 0, R0 - 0.004, 0, () => { b.fonster(0, 0.312, k % 2 ? 0.05 : 0.075, 0.085, { form: 'rund', farg: 0x97725a, karm: 0.007, ut: 0.003, ruta: 0x9d7b61 }); if (k % 2) b.fonster(0, 0.175, 0.022, 0.03, { form: 'rak', farg: LJ, karm: 0.004 }); }))); // avlastningsbågarna av tegel
    // Kupolen: ringar som trappsteg nertill, sedan en flack skål med öppningen
    const p = [[R0 - 0.016, 0]]; let r = R0 - 0.018, y = 0; for (let k = 0; k < 7; k++) { p.push([r, y + 0.016], [r - 0.017, y + 0.0165]); r -= 0.0172; y += 0.0165; }
    const r1 = r, y1 = y; for (let k = 1; k <= 9; k++) { const t = k / 9, q = r1 + (4.55 * S - r1) * t; p.push([q, y1 + 0.066 * (1 - (1 - t) ** 1.9)]); }
    p.push([4.55 * S, y1 + 0.073], [4.55 * S - 0.007, y1 + 0.073], [4.55 * S - 0.008, y1 + 0.03], [0, y1 + 0.03]); const nk = p.length; b.svarv(p, 0, 0.44, z0, [...Array(nk - 2).fill(GR), 0x2b2520], PLAT, n);
    // Mellanbyggnaden och förhallen
    const W = 33.1 * S, hk = 14.3 * S, bas = 0.02, zf = 0.5; b.lada(W * 1.02, 0.4, 0.14, 0, 0, z0 + R0 + 0.0, TEG, TEGEL); b.lada(W * 1.05, 0.012, 0.15, 0, 0.258, z0 + R0, LJ); b.i(0, 0.355, z0 + R0 + 0.0705, 0, () => b.tri([-W * 0.5, -0.03, 0], [W * 0.5, -0.03, 0], [0, 0.043, 0], LJ, KVADER)); b.lada(W * 1.05, 0.014, 0.15, 0, 0.395, z0 + R0, LJ);
    const zb = z0 + R0 + 0.07, dj = zf - zb; b.lada(W + 0.03, bas, dj + 0.05, 0, 0, zb + dj / 2 + 0.01, LJ, KVADER, 0.003); trappa(b, W, bas, 0.03, 3, 0, 0, zf + 0.06, LJ, PUTS);
    b.rad(8, W - 0.05, (x, k) => kolonn(b, x, bas, zf - 0.02, hk, 0.75 * S, 0xa9a49b, 'korintisk', 16)); for (const z of [zf - 0.085, zf - 0.15]) b.rad(4, W - 0.05, x => { if (z > zb + 0.02) kolonn(b, x * (Math.abs(x) < 0.12 ? 0.98 : 1), bas, z, hk, 0.75 * S, 0xae9184, 'korintisk', 16); });
    b.i(0, bas, zb + 0.0005, 0, () => { b.fonster(0, 0, 0.066, 0.115, { form: 'rak', farg: LJ, karm: 0.012, ruta: 0x59503a }); b.par(s => b.fonster(s * 0.15, 0.0, 0.07, 0.15, { form: 'rund', farg: LJ, ruta: 0x6f5a48 })); });
    const ya = bas + hk; b.lada(W + 0.01, 0.036, dj, 0, ya, zb + dj / 2 - 0.004, LJ, PUTS, 0.002); b.lada(W + 0.034, 0.01, dj + 0.012, 0, ya + 0.034, zb + dj / 2, LJ, PUTS, 0.003); const hg = 0.108;
    b.lada(W * 0.8, 0.012, 0.002, 0, ya + 0.012, zf - 0.003, 0x8d7c66, PUTS, 0); // platsen för inskriften, utan läsbar text
    b.i(0, ya + 0.043, zb + dj / 2 + 0.002, Math.PI / 2, () => b.fritt(() => b.sadeltak(dj + 0.012, hg, W + 0.036, 0, 0, 0, GR, PLAT, 0.005))); gavelfalt(b, W + 0.028, hg - 0.004, 0, ya + 0.045, zf + 0.012, LJ, 0xb39f84, 0.013);
    b.klar(fig);
  },

  // Lincolnmonumentet: 57,8 x 36,1 m och 30 m högt, 36 räfflade doriska pelare på 13 m, en låg överbyggnad (attika) och trappor mot öster. Statyn i salen visas inte
  'memorial-temple'(fig) {
    const b = new Bygge(), S = 0.0198, M = 0xdcd6c9, LJ = 0xe6e0d4, SK = 0xc9c2b4, W = 57.8 * S, D = 36.1 * S, hk = 13.4 * S, rk = 1.15 * S;
    b.lada(W + 0.07, 0.03, D + 0.07, 0, 0, 0, 0xb9b3a8, KVADER, 0.002); let y = 0.03; for (let k = 0; k < 3; k++) { b.lada(W + 0.045 - k * 0.022, 0.018, D + 0.045 - k * 0.022, 0, y, 0, M, KVADER, 0.0015); y += 0.0178; }
    const ex = W / 2 - 0.036, ez = D / 2 - 0.036, pelare = (x, z) => kolonn(b, x, y, z, hk, rk, LJ, 'dorisk', 20);
    b.par(s => { b.rad(12, ex * 2, x => pelare(x, s * ez)); b.rad(6, ez * 2 * 5 / 7, z => pelare(s * ex, z)); }); // 12 + 12 + 6 + 6 = 36
    b.lada(W * 0.8, hk, D * 0.64, 0, y, -0.004, M, MARMOR); b.i(0, y, D * 0.32 - 0.003, 0, () => { b.fonster(0, 0, 0.27, hk * 0.97, { form: 'rak', farg: LJ, karm: 0.012, ruta: 0x5b554d }); b.par(s => kolonn(b, s * 0.05, 0, 0.006, hk * 0.97, rk * 0.95, LJ, 'dorisk', 18)); });
    y += hk; b.lada(W - 0.02, 0.034, D - 0.02, 0, y, 0, LJ, MARMOR, 0.002); b.lada(W - 0.018, 0.032, D - 0.018, 0, y + 0.034, 0, M, MARMOR, 0.002);
    b.runt(4, k => { const l = k % 2 ? D : W, u = (k % 2 ? W : D) / 2, n = k % 2 ? 8 : 12; b.rad(n, l - 0.072, x => b.i(x, y + 0.05, u - 0.009, [Math.PI / 2, 0, 0], () => { b.par(s => b.svarv([[0.0085, 0], [0.0085, 0.003], [0.005, 0.003]], s * 0.006, 0, 0, SK, PUTS, { n: 12, plan: false })); })); }); // dubbla kransar mellan delstaternas namn
    b.lada(W + 0.012, 0.016, D + 0.012, 0, y + 0.066, 0, LJ, PUTS, 0.004); b.runt(4, k => { const l = k % 2 ? D : W; b.rad(Math.round(l / 0.024), l, x => b.lada(0.009, 0.012, 0.005, x, y + 0.081, (k % 2 ? W : D) / 2 + 0.001, 0x978b7e, PUTS, 0.002)); });
    y += 0.08; b.lada(W * 0.8, 0.028, D * 0.66, 0, y, 0, M, MARMOR, 0.002); b.lada(W * 0.76, 0.088, D * 0.61, 0, y + 0.026, 0, LJ, MARMOR, 0.002); b.lada(W * 0.785, 0.013, D * 0.64, 0, y + 0.108, 0, LJ, PUTS, 0.004); b.lada(W * 0.74, 0.01, D * 0.59, 0, y + 0.12, 0, M, PUTS, 0.003);
    b.runt(4, k => { const l = (k % 2 ? D * 0.61 : W * 0.76), u = (k % 2 ? W * 0.76 : D * 0.61) / 2; b.rad(k % 2 ? 6 : 13, l * 0.9, x => b.i(x, y + 0.076, u, 0, () => { b.skiva([[-0.028, 0.008], [-0.018, -0.004], [0, -0.009], [0.018, -0.004], [0.028, 0.008], [0.017, 0.003], [0, -0.001], [-0.017, 0.003]], 0.004, 0, SK, PUTS); b.lada(0.007, 0.022, 0.005, 0.034, -0.006, 0, SK, PUTS, 0.001); })); }); // girlanderna
    const zt = D / 2 + 0.035; trappa(b, 0.34, 0.083, 0.13, 9, 0, 0, zt + 0.1, 0xcfc8ba); b.par(s => { b.lada(0.075, 0.07, 0.14, s * 0.21, 0, zt + 0.045, M, KVADER, 0.003); b.svarv([[0.012, 0], [0.008, 0.02], [0.02, 0.045], [0.024, 0.06], [0, 0.062]], s * 0.21, 0.07, zt + 0.06, 0xcdb9ab, PUTS, { n: 12, plan: false }); });
    b.klar(fig);
  },

  // Ġgantija på Gozo: två tempel sida vid sida innanför en gemensam mur, det södra (till vänster) större med fem absider och 6 m högt. Stenarnas antal och
  // det norra templets form är förenklade; taken är okända och utelämnade
  'megalith-temples'(fig) {
    const b = new Bygge(), F = [0xb9a37c, 0xc7b28b, 0xa8926d, 0xbfa983], FYLL = 0x9c8a66, H = 0.19;
    const lob = (cx, cz, r, c) => { const a0 = Math.asin((c - cx) / r), p = []; for (let k = 0; k <= 10; k++) { const a = a0 + (Math.PI - 2 * a0) * k / 10; p.push([cx + r * Math.sin(a), cz + r * Math.cos(a)]); } return p; };
    /** Halva templets insida från ingången till mitten längst in. */
    const halva = (zf, lober, slut) => { const c = 0.028, p = [[c, zf]]; for (const [cx, cz, r] of lober) p.push(...lob(cx, cz, r, c)); const [z3, r3] = slut; if (r3) { for (let k = 0; k <= 6; k++) { const a = 0.45 + (Math.PI - 0.45) * k / 6; p.push([r3 * Math.sin(a), z3 + r3 * Math.cos(a)]); } } else p.push([c, z3], [0, z3]); return p; };
    const S1 = halva(0.34, [[0.115, 0.185, 0.1], [0.14, -0.06, 0.125]], [-0.235, 0.085]), S2 = halva(0.33, [[0.08, 0.2, 0.072], [0.098, 0.02, 0.088]], [-0.09, 0]);
    const lagg = (P, x) => { const h = P.map(([a, z]) => [x + a, z]), v = P.map(([a, z]) => [x - a, z]); return [h, v]; }, [h1, v1] = lagg(S1, -0.26), [h2, v2] = lagg(S2, 0.29);
    const fram = [[-0.62, 0.34], [-0.52, 0.375], [-0.4, 0.355], [-0.288, 0.335], [-0.232, 0.335], [-0.12, 0.35], [0.02, 0.37], [0.13, 0.35], [0.262, 0.325], [0.318, 0.325], [0.42, 0.345], [0.52, 0.36]], bak = [[0.585, 0.25], [0.6, 0.06], [0.52, -0.12], [0.36, -0.23], [0.16, -0.3], [-0.06, -0.39], [-0.28, -0.42], [-0.5, -0.36], [-0.63, -0.18], [-0.67, 0.05], [-0.66, 0.22]];
    const V = ([x, z]) => new THREE.Vector2(x, -z), form = new THREE.Shape([...fram, ...bak].map(V)); for (const [h, v] of [[h1, v1], [h2, v2]]) form.holes.push(new THREE.Path([...h, ...v.slice().reverse()].filter(([, z], k) => k || z).map(([x, z]) => V([x, Math.min(z, 0.318)]))));
    b.geo(new THREE.ExtrudeGeometry(form, { depth: H * 0.62, bevelEnabled: false }).rotateX(-Math.PI / 2), FYLL, BERG); // jord och sten mellan murarna
    const p = { nu: 9, nv: 5, ojamn: 0.2 };
    [[h1, 1], [v1, 2], [h2, 3], [v2, 4]].forEach(([w, fro]) => stenmur(b, w.slice(1), 0.05, 0.035, 2, t => H * (0.62 + 0.24 * t), F, { ...p, fro }));
    const ring = [...bak]; ring.unshift([0.52, 0.36]); ring.push([-0.62, 0.34]); // yttermuren: stora stenar växelvis på bredden och på högkant
    let k = 0; for (let q = 1; q < ring.length; q++) { const [a, c] = [ring[q - 1], ring[q]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.round(l / 0.062); for (let j = 0; j < n; j++, k++) { const t = (j + 0.5) / n, bred = k % 2, h = H * (0.74 + 0.4 * brus3(k * 1.7, 3) + 0.22 * (q > 3 && q < 9)); sten(b, bred ? 0.082 : 0.042, h, bred ? 0.045 : 0.07, a[0] + (c[0] - a[0]) * t, 0, a[1] + (c[1] - a[1]) * t, F[k % 4], { vrid: Math.atan2(-(c[1] - a[1]), c[0] - a[0]), fro: k + 60, ...p, kant: 0.38 }); } }
    for (let q = 1; q < fram.length; q++) { if (q === 4 || q === 9) continue; const [a, c] = [fram[q - 1], fram[q]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 0.07)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, f = q * 9 + j, nar = q === 3 || q === 5 || q === 8 || q === 10; sten(b, l / n * 1.04, H * (0.62 + 0.3 * nar + 0.24 * brus3(f, 8)), 0.05, a[0] + (c[0] - a[0]) * t, 0, a[1] + (c[1] - a[1]) * t, F[f % 4], { vrid: Math.atan2(-(c[1] - a[1]), c[0] - a[0]), fro: f, ...p, kant: 0.36 }); } } // fasaden, inåtböjd vid de två ingångarna
    for (const [x, z] of [[-0.26, 0.345], [0.29, 0.335]]) { b.par(s => sten(b, 0.036, H * 1.02, 0.05, x + s * 0.046, 0, z, F[1], { fro: x * 9 + s, kant: 0.3, ojamn: 0.1 })); sten(b, 0.075, 0.016, 0.09, x, 0, z + 0.05, F[3], { kant: 0.35, fro: 8 }); }
    for (let q = 0; q < 14; q++) sten(b, 0.03 + 0.02 * brus3(q, 1), 0.02, 0.03, -0.6 + q * 0.09, 0, 0.42 + 0.05 * brus3(q * 3, 2), F[q % 4], { fro: q, vrid: q, ...p });
    b.klar(fig);
  },

  // Pulemelei på Savaiʻi: en hög av basaltsten i terrasser, 65 x 60 m, 12 m hög i söder (framåt) och 7 m i norr. En fot och tre plattformar ovanpå varandra med nästan lodräta sidor; stenarnas storlek är vald
  'basalt-platform'(fig) {
    const b = new Bygge(), S = 0.0192, W = 65 * S, D = 60 * S, F = [0x5a5650, 0x69645c, 0x4e4a45, 0x746e64], h = [12 * S, 7 * S];
    const pr = [[1, 0], [0.95, 0.24], [0.83, 0.26], [0.78, 0.5], [0.67, 0.52], [0.62, 0.76], [0.52, 0.78], [0.48, 1]], vid = t => { const q = t * (pr.length - 1), k = Math.min(pr.length - 2, Math.floor(q)); return [0, 1].map(j => pr[k][j] + (pr[k + 1][j] - pr[k][j]) * (q - k)); };
    const mark = z => { const t = Math.max(0, Math.min(1, (z / D) + 0.5)); return h[1] + (h[0] - h[1]) * t; }, kvadrat = (a, e = 0.2) => { const s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** e, Math.sign(c) * Math.abs(c) ** e]; };
    skal(b, (u, v) => { const [sx, sz] = kvadrat(u * Math.PI * 2), [r, y] = v > 0.86 ? [0.48 * (1 - (v - 0.86) / 0.14), 1] : vid(v / 0.86), z = sz * r * D / 2; return [sx * r * W / 2, Math.max(0, y * mark(sz * D / 2 * 0.6) - 0.006), z]; }, 96, 18, 0x4f4a42);
    let q = 0; for (const [r0, y0, r1, y1, n] of [[1, 0, 0.95, 0.24, 2], [0.83, 0.26, 0.78, 0.5, 2], [0.67, 0.52, 0.62, 0.76, 2], [0.52, 0.78, 0.48, 1, 2]]) for (let k = 0; k < n; k++) { // stenarna i varv på terrassernas sidor
      const t = (k + 0.3) / n, r = r0 + (r1 - r0) * t, y = y0 + (y1 - y0) * t; for (let s = 0; s < 4; s++) { const l = (s % 2 ? D : W) * r, u = (s % 2 ? W : D) * r / 2, m = Math.round(l / 0.05); for (let j = 0; j < m; j++, q++) { const o = brus3(q * 1.7, 5) - 0.5, x = (j + 0.5 + o * 0.5) / m * l - l / 2, [px, pz] = [[x, u], [u, -x], [-x, -u], [-u, x]][s], g = 0.042 * (1 + o * 0.7); sten(b, g * 1.35, g * 0.85, g * 1.1, px, Math.max(0, y * mark(pz * 0.6) - g * 0.15), pz, F[q % 4], { fro: q, vrid: s * Math.PI / 2 + o, kant: 0.45, ojamn: 0.2, nu: 8, nv: 4 }); } } }
    for (let k = 0; k < 110; k++, q++) { const x = ((Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1) - 0.5) * W * 0.46, z = ((Math.abs(Math.sin(k * 78.233) * 12543.7) % 1) - 0.5) * D * 0.46; sten(b, 0.05, 0.018, 0.045, x, mark(z * 0.6) - 0.01, z, F[k % 4], { fro: q, vrid: k, kant: 0.62, ojamn: 0.24, nu: 8, nv: 4 }); }
    b.klar(fig);
  },

  // Solpyramiden i Teotihuacan: 225 m i sida och 75 m hög, fem avsatser med lutande sidor och en trappa mitt fram med en lägre utbyggnad (foto). Altaret på toppen finns inte kvar
  'step-pyramid'(fig) {
    const b = new Bygge(), W = 1.2, H = 75 / 225 * W, ST = 0x8d7d69, LJ = 0xb3a48c;
    const pr = [[1, 0], [0.75, 0.27], [0.7, 0.275], [0.5, 0.52], [0.45, 0.525], [0.32, 0.72], [0.3, 0.725], [0.285, 0.81], [0.245, 0.815], [0.13, 1]];
    const kropp = (w, h, x, z, prof, fro, nu) => { for (let q = 1; q < prof.length; q++) { const [A, C] = [prof[q - 1], prof[q]], nv = Math.max(1, Math.round(Math.hypot(A[0] - C[0], A[1] - C[1]) / 0.05)); skal(b, (u, v) => { const r = A[0] + (C[0] - A[0]) * v, y = A[1] + (C[1] - A[1]) * v, a = (u * 4 + 0.5) % 4, s = Math.floor(a), t = (a - s) * 2 - 1, [px, pz] = [[t, 1], [1, -t], [-t, -1], [-1, t]][s], o = 0.014 * (brus3(px * r * 11 + fro, y * 9, pz * r * 11) - 0.5); return [x + px * (r * w / 2 + o), y * h, z + pz * (r * w / 2 + o)]; }, nu, nv, q % 2 ? ST : LJ, BERG); } };
    kropp(W, H, 0, -0.06, [...pr, [0, 1.004]], 3, 128);
    kropp(0.36, 0.085, 0, 0.52, [[1, 0], [0.93, 0.32], [0.87, 0.33], [0.82, 0.64], [0.76, 0.66], [0.71, 1], [0, 1.01]], 8, 48); trappa(b, 0.13, 0.086, 0.075, 8, 0, 0, 0.725, LJ, PUTS); // utbyggnaden mot Dödas väg
    const langs = y => { let k = 1; while (pr[k][1] < y) k++; const [a, c] = [pr[k - 1], pr[k]], t = (y - a[1]) / (c[1] - a[1]); return (a[0] + (c[0] - a[0]) * t) * W / 2 - 0.06; };
    const steg = 64; for (let k = 0; k < steg; k++) { const y = (k + 0.5) / steg, br = 0.17 - 0.075 * y, z = langs(Math.min(0.9999, (k + 1) / steg)); b.lada(br, H / steg * 1.4, 0.03, 0, k * H / steg, z, LJ, PUTS, 0.001); b.par(s => b.lada(0.011, H / steg * 1.9, 0.034, s * (br / 2 + 0.004), k * H / steg, z, 0xa3937c, PUTS, 0.001)); }
    b.klar(fig);
  },

  // Solporten i Tiwanaku: ett enda block, 3 m högt och 4 m brett, med fris och en gestalt med strålar kring huvudet och en stav i var hand. Dörrens och nischernas
  // mått och sprickan är avlästa ur händelsens foto. Relieferna är antydda, utan anletsdrag
  'sun-gate'(fig) {
    const b = new Bygge(), S = 0.29, W = 4 * S, H = 3 * S, T = 0.145, AN = 0x8f8377, LJ = 0x9f9386, d = 0.108, hd = 0.5;
    const kontur = [[-W / 2, 0], [-d, 0], [-d, hd], [d, hd], [d, 0], [W / 2 - 0.01, 0], [W / 2, 0.55], [W / 2 - 0.004, H - 0.075], [W / 2 - 0.03, H - 0.055], [0.36, H - 0.03], [0.2, H - 0.015], [0.02, H - 0.004], [-0.3, H], [-W / 2 + 0.03, H - 0.012], [-W / 2, H - 0.035], [-W / 2 + 0.008, 0.42], [-W / 2 - 0.004, 0.3]];
    b.skiva(kontur, T, -T / 2, AN, BERG);
    b.lada(W * 0.985, 0.235, 0.012, 0, hd + 0.055, T / 2 + 0.004, LJ, PUTS, 0.003); b.lada(W * 0.99, 0.01, 0.018, 0, hd + 0.045, T / 2 + 0.004, LJ, PUTS, 0.003); // frisen
    b.i(0, 0, T / 2 + 0.01, 0, () => {
      const R = 0x857a6d; b.par(s => { for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) b.i(s * (0.128 + k * 0.057), hd + 0.108 + r * 0.059, 0, 0, () => { b.lada(0.049, 0.053, 0.0025, 0, 0, 0, 0x877b6f, PUTS, 0.001); b.lada(0.019, 0.026, 0.006, 0, 0.004, 0.001, 0x978b7e, PUTS, 0.002); b.lada(0.016, 0.014, 0.007, -s * 0.002, 0.032, 0.001, 0x978b7e, PUTS, 0.002); b.lada(0.004, 0.044, 0.006, -s * 0.018, 0.004, 0.001, 0x978b7e, PUTS, 0.001); b.lada(0.01, 0.03, 0.005, s * 0.016, 0.014, 0.001, 0x978b7e, PUTS, 0.002); }); });
      b.rad(20, W * 0.93, (x, k) => { b.lada(0.03, 0.006, 0.005, x, hd + 0.066 + (k % 2) * 0.022, 0, R, PUTS, 0.001); b.lada(0.007, 0.028, 0.005, x + 0.013, hd + 0.066, 0, R, PUTS, 0.001); }); // bandet nederst
      b.lada(0.16, 0.262, 0.012, 0, hd + 0.062, 0, 0x8a7e72, PUTS, 0.004); // mittgestalten
      b.lada(0.078, 0.07, 0.014, 0, hd + 0.115, 0.008, LJ, PUTS, 0.004); b.lada(0.07, 0.066, 0.026, 0, hd + 0.196, 0.008, LJ, PUTS, 0.008); b.par(s => { b.lada(0.03, 0.013, 0.014, s * 0.049, hd + 0.156, 0.008, LJ, PUTS, 0.003); b.lada(0.008, 0.15, 0.014, s * 0.066, hd + 0.09, 0.008, LJ, PUTS, 0.002); b.lada(0.018, 0.028, 0.013, s * 0.018, hd + 0.088, 0.007, LJ, PUTS, 0.002); });
      for (let k = 0; k <= 12; k++) { const a = -2.2 + 4.4 * k / 12; b.i(Math.sin(a) * 0.047, hd + 0.229 + Math.cos(a) * 0.046, 0.01, [0, 0, -a], () => { b.lada(0.0055, 0.017, 0.007, 0, 0, 0, LJ, PUTS, 0.001); b.i(0, 0.02, 0, [Math.PI / 2, 0, 0], () => b.svarv([[0.005, -0.003], [0.005, 0.006], [0, 0.006]], 0, 0, 0, LJ, PUTS, { n: 8, plan: false })); }); }
    });
    b.i(0, 0, T / 2 + 0.0005, 0, () => { for (const [x, y, w, h] of [[-0.4, 0.235, 0.1, 0.052], [0.41, 0.245, 0.075, 0.046]]) b.fonster(x, y, w, h, { form: 'rak', karm: 0, ruta: 0x3f3832 }); b.par(s => b.lada(0.012, hd + 0.012, 0.006, s * (d + 0.012), 0, 0, LJ, PUTS, 0.002)); b.lada(0.24, 0.012, 0.006, 0, hd, 0, LJ, PUTS, 0.002); });
    b.fritt(() => { const sp = [[0.125, hd, 0], [0.15, 0.56, 0], [0.142, 0.63, 0], [0.19, 0.7, 0], [0.205, 0.77, 0], [0.24, H - 0.022, 0]]; for (let k = 1; k < sp.length; k++) b.stang([sp[k - 1][0], sp[k - 1][1], T / 2 + 0.0135], [sp[k][0], sp[k][1], T / 2 + 0.0135], 0.0032, 0x3b342e, PUTS, 4); }); // sprickan
    b.klar(fig);
  },

  // Al-Khazneh i Petra: 25,3 m bred och 39,1 m hög, huggen ur sandstenen. Sex pelare nertill, delat gavelfält med en rund tempelform och en urna överst.
  // Statyerna är hårt vittrade och utelämnade. Fasaden är yngre än händelsen, från 000-talet e.Kr.
  'petra-facade'(fig) {
    const b = new Bygge(), S = 0.0305, W = 25.3 * S, H = 39.1 * S, RO = 0xb27a5f, LJ = 0xbf8a6d, MO = 0x8f5b47, z = 0;
    const klippvagg = (x, w, h, d, zz, fro) => b.i(x, 0, zz, 0, () => skal(b, (u, v) => { const a = u * Math.PI * 2, e = 0.42, s = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e, c = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e, t = Math.min(1, v / 0.88), k = v > 0.88 ? 1 - (v - 0.88) / 0.12 : 1; let o = 0.07 * (brus3(s * 2.4 + fro, t * 6, c * 2.4 + fro) - 0.5) + 0.02; o -= 0.05 * t; return [s * (w / 2 + o) * k, t * h * (1 + 0.07 * (brus3(s * 1.5 + fro, 2, c * 1.5) - 0.5)), c * (d / 2 + o) * k]; }, 44, 26, 0xa8705a, BERG));
    klippvagg(0, 1.16, H + 0.045, 0.26, -0.19, 2); klippvagg(-0.52, 0.24, H + 0.03, 0.4, -0.03, 6); klippvagg(0.525, 0.25, H + 0.01, 0.38, -0.04, 11);
    b.lada(W + 0.03, H * 0.985, 0.08, 0, 0, z - 0.06, RO, PUTS, 0.002);
    b.lada(W, 0.028, 0.16, 0, 0, z + 0.03, MO, PUTS, 0.003); const y0 = 0.028, h1 = 0.43, rk = 0.024, xs = [-0.335, -0.215, -0.082, 0.082, 0.215, 0.335];
    xs.forEach((x, k) => kolonn(b, x, y0, z + (k > 0 && k < 5 ? 0.075 : 0.025), h1, rk, LJ, 'korintisk', 18));
    b.i(0, y0, z - 0.0195, 0, () => { b.fonster(0, 0, 0.1, 0.25, { form: 'rak', farg: LJ, karm: 0.018, ut: 0.012 }); b.par(s => b.lada(0.085, 0.27, 0.012, s * 0.275, 0.035, 0, MO, PUTS, 0.004)); });
    const y1 = y0 + h1; b.lada(W, 0.04, 0.085, 0, y1, z + 0.012, LJ, PUTS, 0.003); b.lada(0.49, 0.04, 0.12, 0, y1, z + 0.045, LJ, PUTS, 0.003); b.lada(W + 0.022, 0.014, 0.1, 0, y1 + 0.038, z + 0.014, LJ, PUTS, 0.004); b.lada(0.51, 0.014, 0.135, 0, y1 + 0.038, z + 0.046, LJ, PUTS, 0.004);
    b.i(0, y1 + 0.05, z + 0.046, Math.PI / 2, () => b.sadeltak(0.125, 0.085, 0.5, 0, 0, 0, RO, PUTS, 0.006)); gavelfalt(b, 0.49, 0.083, 0, y1 + 0.052, z + 0.112, LJ, MO, 0.012); b.lada(W, 0.1, 0.06, 0, y1 + 0.05, z - 0.01, RO, PUTS, 0.003); b.lada(W + 0.012, 0.012, 0.075, 0, y1 + 0.145, z - 0.008, LJ, PUTS, 0.004);
    const y2 = y1 + 0.156, h2 = 0.27; // övervåningen: rund tempelform i mitten mellan två halva gavlar
    b.par(s => { for (const x of [0.17, 0.335]) kolonn(b, s * x, y2, z + 0.026, h2, 0.02, LJ, 'korintisk', 16); b.lada(0.13, h2 * 0.9, 0.01, s * 0.255, y2, z - 0.018, MO, PUTS, 0.003); b.lada(0.225, 0.034, 0.075, s * 0.253, y2 + h2, z + 0.014, LJ, PUTS, 0.003); b.lada(0.24, 0.012, 0.09, s * 0.253, y2 + h2 + 0.032, z + 0.016, LJ, PUTS, 0.004);
      const k = [[s * 0.135, 0], [s * 0.375, 0], [s * 0.135, 0.105]]; b.i(0, y2 + h2 + 0.043, 0, 0, () => b.skiva(s > 0 ? k : [k[1], k[0], k[2]], 0.07, z - 0.022, RO, PUTS)); b.lada(0.055, 0.165, 0.045, s * 0.345, y2 + h2 + 0.09, z - 0.02, MO, PUTS, 0.005); });
    b.i(0, y2, z + 0.012, 0, () => { b.svarv([[0.082, 0], [0.082, 0.016], [0.06, 0.018], [0.06, h2]], 0, 0, 0, RO, PUTS, { n: 32, plan: false }); b.runt(7, k => b.stam(0.0145, 0.0125, h2 - 0.016, 0, 0.016, 0.07, LJ, PUTS, 12), -Math.PI / 2 * 0.96); b.svarv([[0.086, 0], [0.086, 0.026], [0.096, 0.03], [0.096, 0.04], [0.06, 0.062], [0.026, 0.13], [0.022, 0.137]], 0, h2, 0, LJ, PUTS, { n: 32, plan: false }); });
    b.svarv([[0.02, 0], [0.03, 0.008], [0.014, 0.02], [0.034, 0.048], [0.03, 0.07], [0.013, 0.085], [0.018, 0.092], [0, 0.1]], 0, y2 + h2 + 0.137, z + 0.012, LJ, PUTS, { n: 20, plan: false });
    b.klar(fig);
  },
};
