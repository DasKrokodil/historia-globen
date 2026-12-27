// Farkosterna till sjöss i provläget 3D-figurer, omritade efter riktiga förebilder så att de inte ser ut som leksaker (#4906). Samma regler som i
// js/figurer-fordon.js: fören åt +x, förebildens proportioner, ett nät. Källa per drag i docs/beslut/2026-12-25-figurer-fordon-och-foremal.md.
import { THREE } from './globe.js';
import { del, spira, linor, nat, balk, svarv, tub, skrov, rasegel, vant, rigg, roder, racke, vimpel, korg, livbat, ekskrov } from './figurer-farder.js';
import { fardig, kaross, ror, tunna } from './figurer-fordon.js';

const EK = 0x6b5236, MORK_EK = 0x4a3826, LJUS_EK = 0x8b7150, SPIRA = 0x7a6245, DUK = 0xd9cdb1, SVART = 0x26241f, STAL = 0x8d9294, GLAS = 0x2d3942, VITT = 0xdcd8cb, KOPPAR = 0x8a5a3c;
const { PI, cos, sin, abs } = Math;
const mellan = (a, b, t) => a + (b - a) * t;

/** Ett segel mellan fyra hörn (två lika ger en trekant), sytt av våder och buktat i sidled. */
function segel(fig, [a, b, c, d], buk) {
  const n = 12, p = (u, v) => [0, 1, 2].map(k => mellan(mellan(a[k], b[k], u), mellan(d[k], c[k], u), v) + (k === 2 ? buk * sin(PI * u) * sin(PI * v) : 0));
  nat(fig, Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => p(i / n, j / n))), i => [DUK, i % 3 ? 0.98 : 0.9]);
}

/** Formerna. Namnen är värdena i händelsernas fält figure. */
export const farkoster = {
  // Trieste 1958–1960, i meter: den stora flottören fylld med bensin, sfären under den, schaktet bakom sfären, två trattar med järnhagel och tornet på däck
  *bathyscaphe(ut) {
    const fig = new THREE.Group(), RAND = 0x3a3b3c, BAND = [7.3, 6.3, 5.1, 3.8, 2.2, -0.2, -2, -3.8, -5.2, -6.3, -7.1, -7.9];
    kaross(fig, [[-9.07, 1.35, 5.35, 2.7, 2.6], [-8.7, 1.62, 5.5, 2.35, 2.3], [-7.6, 1.755, 5.6, 2.1, 2.1], [-3, 1.755, 5.6, 2.1, 2.1], [3, 1.755, 5.6, 2.1, 2.1], [7.6, 1.755, 5.6, 2.1, 2.1], [8.7, 1.62, 5.5, 2.35, 2.3], [9.07, 1.35, 5.35, 2.7, 2.6]], x => (BAND.some(b => abs(x - b) < 0.2) ? RAND : VITT), { antal: 120 });
    yield;
    const klot = del(fig, new THREE.SphereGeometry(1.08, 30, 20), 0xc9c5b8); klot.position.set(-0.4, 1.08, 0);
    ror(fig, [0.45, 0.98, 0], [0.86, 0.93, 0], 0.3, STAL, 0.85); ror(fig, [0.84, 0.93, 0], [0.9, 0.92, 0], 0.17, GLAS, 1); // fönstret
    for (const v of [-0.5, 0.5]) ror(fig, [-0.4, 1.7, v], [-0.4, 2.3, v * 1.4], 0.11, STAL, 1);
    tub(fig, [[-1.2, 1.35, 0, 0.42], [-1.9, 1.5, 0, 0.46], [-2.2, 2, 0, 0.5], [-2.2, 2.7, 0, 0.5]], 0xc9c5b8); // schaktet från sfären upp genom flottören
    for (const x of [3.1, -4.1]) { svarv(fig, [[0.12, 0], [0.16, 0.35], [0.4, 0.5], [0.85, 0.95], [0.9, 1.25]], 0xb9b5a8, [x, 1.05, 0]); }
    for (const s of [-1, 1]) balk(fig, [2.4, 1.2, 0.07], 0xb9b5a8, [-8.1, 2.3, s * 0.75]); // fenorna akterut
    balk(fig, [14.6, 0.16, 1.5], 0xaaa698, [0, 5.66, 0]); // däcket
    racke(fig, [-7, 5.72, 0.72], [7, 5.72, 0.72], 0.55, 14);
    kaross(fig, [[-3.2, 0.62, 7.7, 5.7, 5], [-2.4, 0.72, 7.7, 5.7, 5], [-1.5, 0.6, 7.7, 5.7, 5]], () => VITT, { antal: 10 }); // tornet
    balk(fig, [1.9, 0.07, 1.4], RAND, [-2.35, 7.72, 0]);
    for (const [x, z] of [[-3, 0.5], [-3, -0.5], [-1.7, 0.5], [-1.7, -0.5]]) ror(fig, [x, 7.7, z], [x, 8.3, z], 0.035, STAL, 1);
    ror(fig, [-2.9, 7.7, 0], [-2.9, 9, 0], 0.05, STAL, 0.6);
    for (const x of [5.2, 3.6]) { ror(fig, [x, 5.7, 0], [x, 6.4, 0], 0.09, STAL, 1); tunna(fig, x - 0.4, x + 0.4, 6.5, 0.2, 0x9a9789); for (const v of [0.4, 0.4 + PI / 2]) balk(fig, [0.04, 1 * abs(cos(v)) + 0.1, 1 * abs(sin(v)) + 0.1], RAND, [x + 0.45, 6.5, 0]); } // motorer med propellrar på däck
    for (const x of [-8.4, 8.4]) ror(fig, [x, 5.4, 0], [x, 6.1, 0], 0.07, STAL, 1);
    yield* fardig(ut, fig, 1.2 / 18.14);
  },

  // Endeavour 1768–1771 efter Atkins målning: fullriggad, bred och trubbig bog, låg relief, fyrkantig akter. Skrovets längd mot bredd 29,77 : 8,89
  *'three-mast-bark'(ut) {
    const fig = new THREE.Group();
    const pa = skrov(fig, [[-0.5, 0.088, 0.3, 0.06], [-0.42, 0.115, 0.275, 0.015], [-0.2, 0.135, 0.235, 0], [0.1, 0.137, 0.225, 0], [0.28, 0.125, 0.24, 0], [0.38, 0.078, 0.255, 0.02], [0.42, 0.006, 0.265, 0.08]], s => (s < 0.3 ? MORK_EK : s > 0.56 && s < 0.68 ? 0x3c352c : s > 0.9 ? 0x54483a : 0x9a7a4c), { reling: 0x54483a });
    yield;
    for (const z of [-0.055, -0.02, 0.02, 0.055]) balk(fig, [0.008, 0.026, 0.022], GLAS, [-0.503, 0.255, z]); // akterfönstren
    for (const sida of [-1, 1]) for (let i = 0; i < 5; i++) { const [x, y, z] = pa(-0.26 + i * 0.11, 0.8, sida); balk(fig, [0.022, 0.02, 0.006], SVART, [x, y, z]); }
    balk(fig, [0.1, 0.035, 0.09], EK, [-0.2, 0.225, 0]); balk(fig, [0.09, 0.03, 0.1], MORK_EK, [0.14, 0.215, 0]);
    livbat(fig, 0.05, 0.25, 0.03);
    for (const [x, topp, bas, b] of [[0.27, 0.99, 0.21, 0.12], [-0.05, 1.09, 0.2, 0.135], [-0.33, 0.9, 0.23, 0.115]]) {
      const h = topp - bas;
      spira(fig, [x, bas, 0], [x - 0.012, topp, 0], 0.013, SPIRA, 0.35);
      vant(fig, x, bas + h * 0.43, bas + 0.02, b, { antal: 5, steg: 0.017 }); vant(fig, x - 0.004, bas + h * 0.72, bas + h * 0.43, b * 0.3, { antal: 3, steg: 0.01 });
      korg(fig, x, bas + h * 0.43, 0.03);
      yield;
    }
    for (const [x, y, b, h] of [[0.27, 0.4, 0.37, 0.2], [0.27, 0.63, 0.3, 0.21], [0.27, 0.83, 0.2, 0.13], [-0.05, 0.415, 0.42, 0.23], [-0.05, 0.68, 0.34, 0.24], [-0.05, 0.905, 0.22, 0.14], [-0.33, 0.61, 0.23, 0.19], [-0.33, 0.775, 0.15, 0.1]]) { rasegel(fig, x, y, b, h); yield; }
    segel(fig, [[-0.345, 0.3, 0], [-0.6, 0.32, 0.03], [-0.52, 0.56, 0.03], [-0.345, 0.49, 0]], 0.03); // mesanen
    spira(fig, [-0.34, 0.3, 0], [-0.63, 0.32, 0.03], 0.007); spira(fig, [-0.34, 0.49, 0], [-0.54, 0.57, 0.03], 0.006);
    spira(fig, [0.38, 0.25, 0], [0.72, 0.41, 0], 0.013); // bogsprötet
    segel(fig, [[0.42, 0.29, 0], [0.55, 0.335, 0], [0.285, 0.66, 0], [0.285, 0.66, 0]], 0.03); segel(fig, [[0.5, 0.335, 0], [0.7, 0.405, 0], [0.285, 0.86, 0], [0.285, 0.86, 0]], 0.035); // stagseglen förut
    linor(fig, [[[0.72, 0.41, 0], [0.26, 0.97, 0]], [[0.26, 0.97, 0], [-0.06, 1.07, 0]], [[0.36, 0.26, 0], [-0.05, 0.6, 0]], [[-0.06, 1.07, 0], [-0.34, 0.88, 0]], [[-0.02, 0.24, 0], [-0.33, 0.52, 0]]]);
    roder(fig, -0.5, 0.27); vimpel(fig, -0.062, 1.085, 0.2, 0.02);
    yield* fardig(ut, fig, 1);
  },

  // Egyptiskt havsgående skepp efter en avritad bild från omkring 1250 f.Kr.: lågt skrov, papyrusformad akter, stagrep på klykor, femton åror per sida och ett brett, lågt segel mellan två rår
  *'punt-ship'(ut) {
    const fig = new THREE.Group(), PAPYRUS = 0xa58c56, REP = 0xb59c6a;
    const pa = skrov(fig, [[-0.52, 0.01, 0.235, 0.17], [-0.42, 0.05, 0.19, 0.08], [-0.24, 0.088, 0.155, 0.02], [0, 0.1, 0.145, 0], [0.24, 0.088, 0.155, 0.02], [0.42, 0.05, 0.19, 0.08], [0.54, 0.01, 0.235, 0.17]], s => (s > 0.8 ? 0x6f5530 : s > 0.62 && s < 0.7 ? MORK_EK : 0x93713f), { dack: 0.015, reling: LJUS_EK });
    yield;
    tub(fig, [[-0.5, 0.215, 0, 0.018], [-0.57, 0.27, 0, 0.017], [-0.615, 0.34, 0, 0.015], [-0.6, 0.405, 0, 0.014], [-0.55, 0.43, 0, 0.015]], PAPYRUS); // aktern böjs in över däcket och slutar i en papyrusblomma
    const blom = svarv(fig, [[0.013, 0], [0.02, 0.02], [0.042, 0.055], [0.038, 0.062], [0.001, 0.056]], 0x7f8a55, [-0.556, 0.429, 0], true); blom.rotation.z = -PI / 2 + 0.3;
    tub(fig, [[0.52, 0.21, 0, 0.017], [0.555, 0.25, 0, 0.015], [0.565, 0.34, 0, 0.013]], PAPYRUS); // förstäven, rak uppåt
    for (const x of [-0.39, 0.4]) { // plattformarna i för och akter
      balk(fig, [0.12, 0.006, 0.085], LJUS_EK, [x, 0.215, 0]);
      for (const s of [-1, 1]) { balk(fig, [0.12, 0.036, 0.004], 0x8f5a3c, [x, 0.237, s * 0.042]); for (const d of [-0.055, 0.055]) spira(fig, [x + d, 0.16, s * 0.04], [x + d, 0.215, s * 0.04], 0.004, EK, 1); }
    }
    const rep = [[-0.47, 0.215], [-0.3, 0.262], [-0.1, 0.268], [0.1, 0.268], [0.3, 0.262], [0.47, 0.215]]; // stagrepet som håller uppe för och akter
    tub(fig, rep.map(([x, y]) => [x, y, 0, 0.0085]), REP);
    for (const [x, y] of rep.slice(1, -1)) for (const s of [-1, 1]) spira(fig, [x, 0.13, 0], [x + 0.004, y + 0.012, s * 0.013], 0.006, EK, 0.8);
    yield;
    for (const sida of [-1, 1]) for (let i = 0; i < 15; i++) { // årorna
      const x = -0.3 + i * 0.043, [px, y, z] = pa(x, 0.97, sida), ut2 = [px - 0.05, 0.056, z + sida * 0.1];
      spira(fig, [px + 0.02, y + 0.028, z - sida * 0.035], ut2, 0.0035, LJUS_EK, 1);
      const blad = balk(fig, [0.012, 0.036, 0.004], LJUS_EK, [ut2[0] + 0.004, 0.071, ut2[2] - sida * 0.01]); blad.rotation.set(-sida * 0.75, 0, -0.35);
    }
    yield;
    for (const s of [-1, 1]) { // styråran på var sida, lutad mot en stolpe
      spira(fig, [-0.44, 0.18, s * 0.055], [-0.44, 0.32, s * 0.055], 0.0065, EK, 1);
      spira(fig, [-0.375, 0.38, s * 0.05], [-0.565, 0.075, s * 0.085], 0.006, LJUS_EK, 1);
      const blad = balk(fig, [0.026, 0.1, 0.006], LJUS_EK, [-0.55, 0.105, s * 0.082]); blad.rotation.z = -0.56;
    }
    spira(fig, [0, 0.13, 0], [0, 0.625, 0], 0.013, SPIRA, 0.7); // masten midskepps
    const s = new THREE.Group(); s.position.set(0.018, 0, 0); s.rotation.y = 0.95; fig.add(s);
    const L = 0.5, over = u => 0.585 - 0.02 * u * u, under = u => 0.3 + 0.075 * u * u; // båda rårna är långa; den nedre böjer sig uppåt mot ändarna
    nat(s, Array.from({ length: 25 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const u = i / 12 - 1, v = j / 8; return [u * L * 0.95, mellan(under(u), over(u), v), 0.012 + 0.075 * sin(PI * v) * (1 - 0.6 * u * u)]; })), i => [DUK, i % 3 ? 0.98 : 0.88]);
    for (const f of [over, under]) tub(s, [-1, -0.5, 0, 0.5, 1].map(u => [u * L, f(u), 0.004, 0.011 - 0.006 * abs(u)]), SPIRA);
    linor(s, [-1, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1].map(u => [[u * L * 0.95, under(u), 0], [0, 0.61, 0]]));
    linor(fig, [[[0, 0.61, 0], [0.53, 0.23, 0]], [[0, 0.61, 0], [-0.47, 0.21, 0]]]);
    yield* fardig(ut, fig, 1);
  },

  // Fultons North River Steamboat 1807: långt, smalt och lågt skrov, öppna skovelhjul, hög svart skorsten, maskinen synlig midskepps och två master
  *'paddle-steamer'(ut) {
    const fig = new THREE.Group();
    const pa = skrov(fig, [[-0.6, 0.045, 0.125, 0.05], [-0.54, 0.056, 0.118, 0.01], [-0.3, 0.063, 0.108, 0], [0.2, 0.063, 0.106, 0], [0.45, 0.045, 0.114, 0], [0.56, 0.018, 0.122, 0.02], [0.6, 0.002, 0.128, 0.04]], s => (s > 0.82 ? 0x3a352d : s > 0.55 ? 0xc9c0a8 : 0x3f4246), { dack: 0.006, reling: MORK_EK });
    yield;
    racke(fig, [-0.58, 0.115, 0.046], [-0.05, 0.103, 0.06], 0.032, 14); racke(fig, [0.24, 0.103, 0.058], [0.5, 0.112, 0.034], 0.032, 7);
    for (const sida of [-1, 1]) {
      for (let i = 0; i < 20; i++) { const x = -0.5 + i * 0.05; if (abs(x - 0.13) > 0.08) { const [px, y, z] = pa(x, 0.72, sida); balk(fig, [0.014, 0.01, 0.004], GLAS, [px, y, z]); } }
      const R = 0.0615, y0 = 0.112, inre = 0.073, yttre = 0.103; // hjulet: 4,6 m i diameter och 1,2 m brett, två kransar med åtta ekrar
      for (const z of [inre, yttre]) {
        const krans = del(fig, new THREE.TorusGeometry(R * 0.74, 0.0032, 6, 32), SVART); krans.position.set(0.13, y0, sida * z);
        for (let k = 0; k < 8; k++) { const v = (k + 0.5) * PI / 4; spira(fig, [0.13, y0, sida * z], [0.13 + cos(v) * R, y0 + sin(v) * R, sida * z], 0.0032, 0x5b2d24, 1); }
      }
      for (let k = 0; k < 8; k++) { const v = (k + 0.5) * PI / 4, b = balk(fig, [0.02, 0.005, 0.034], 0x6d3a2c, [0.13 + cos(v) * R * 0.87, y0 + sin(v) * R * 0.87, sida * (inre + yttre) / 2]); b.rotation.z = v; }
    }
    ror(fig, [0.13, 0.112, -0.112], [0.13, 0.112, 0.112], 0.0055, SVART, 1); // axeln tvärs över däcket
    yield;
    for (const s of [-1, 1]) { spira(fig, [0.02, 0.1, s * 0.02], [0.05, 0.185, s * 0.02], 0.004, EK, 1); spira(fig, [0.08, 0.1, s * 0.02], [0.05, 0.185, s * 0.02], 0.004, EK, 1); spira(fig, [0.05, 0.17, s * 0.026], [0.13, 0.13, s * 0.026], 0.0035, STAL, 1); } // maskinens ställning och vevstakar
    svarv(fig, [[0.001, 0], [0.018, 0], [0.018, 0.05], [0.02, 0.052], [0.02, 0.057], [0.001, 0.057]], KOPPAR, [0.05, 0.1, 0]); spira(fig, [0.05, 0.155, 0], [0.05, 0.19, 0], 0.003, STAL, 1); balk(fig, [0.008, 0.006, 0.058], STAL, [0.05, 0.188, 0]);
    svarv(fig, [[0.0165, 0], [0.0165, 0.2], [0.019, 0.2], [0.019, 0.207], [0.012, 0.207]], SVART, [-0.04, 0.1, 0]);
    tunna(fig, -0.2, -0.055, 0.118, 0.028, KOPPAR); // pannan ligger halvt under däck
    nat(fig, Array.from({ length: 13 }, (_, i) => [-1, -0.5, 0, 0.5, 1].map(z => [-0.46 + i * 0.02, 0.172 + 0.01 * (1 - z * z), z * 0.055])), i => [DUK, i % 3 ? 1 : 0.9]); // soltaket
    for (const s of [-1, 1]) for (const x of [-0.46, -0.38, -0.3, -0.22]) spira(fig, [x, 0.105, s * 0.05], [x, 0.173, s * 0.053], 0.0028, LJUS_EK, 1);
    rigg(fig, 0.32, 0.105, 0.46, 0.05, [[0.66, 0.2]]);
    spira(fig, [-0.5, 0.11, 0], [-0.505, 0.44, 0], 0.009, SPIRA, 0.45); vant(fig, -0.5, 0.36, 0.115, 0.05, { antal: 3, steg: 0.014 });
    segel(fig, [[-0.51, 0.16, 0], [-0.7, 0.175, 0.03], [-0.66, 0.4, 0.03], [-0.51, 0.33, 0]], 0.025);
    spira(fig, [-0.505, 0.158, 0], [-0.72, 0.174, 0.03], 0.0055); spira(fig, [-0.505, 0.33, 0], [-0.675, 0.41, 0.03], 0.005);
    linor(fig, [[[0.59, 0.125, 0], [0.31, 0.45, 0]], [[0.31, 0.42, 0], [-0.03, 0.29, 0]], [[-0.505, 0.4, 0], [-0.05, 0.29, 0]]]);
    roder(fig, -0.6, 0.12);
    yield* fardig(ut, fig, 1);
  },
};
