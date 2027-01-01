// 3D-figurer (#5654): omgång 3 av utökningen, andra sidor i krigen och andra världsdelar. Regler som i js/figurer-utokning-2.js: +y upp, +z fram,
// marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Krigarna är typer utan ansiktsdrag.
// Det viktigaste valet sägs i händelsens figureNote. Källa och val per figur: docs/beslut/2026-12-31-figurer-utokning-omgang-3.md.
import { THREE } from './globe.js';
import { kedja, brus } from './jordens-skulptur.js';
import { hex, plagg, platta, hallning, manniska, skulpt } from './figurer-skulpt.js';
import { Bygge, PUTS, TRA, PLAT, MORK, BERG } from './figurer-murverk.js';
import { sten, stenmur } from './figurer-byggdelar.js';
import { par, ton, klot, lem, skrov, relief, streck, oval } from './figurer-utokning-2.js';

const PI = Math.PI, TV = PI * 2, klamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EK = 0x7d5f42, MORK_EK = 0x4d3a2a, LJUS_EK = 0x9a7d58, JARN = 0x85898a, JARN_MORK = 0x5a5e60, LADER = 0x4b3828, BRONS = 0x8f7440, REP = 0x8c7c60;
/** Ett hjul i planet z med ekrar, mitten i (x, y, z). */
function hjul(b, x, y, z, r, ekrar, tjock = 0.03) {
  for (let k = 0; k < 28; k++) { const [v, w] = [k, k + 1].map(q => q / 28 * TV); for (const s of [-1, 1]) b.stang([x + Math.cos(v) * r * 0.93, y + Math.sin(v) * r * 0.93, z + s * tjock * 0.25], [x + Math.cos(w) * r * 0.93, y + Math.sin(w) * r * 0.93, z + s * tjock * 0.25], r * 0.07, EK, PUTS, 6); }
  for (let k = 0; k < ekrar; k++) { const v = k / ekrar * TV + 0.2; b.stang([x, y, z], [x + Math.cos(v) * r * 0.9, y + Math.sin(v) * r * 0.9, z], r * 0.05, LJUS_EK, PUTS, 5); }
  b.stang([x, y, z - tjock], [x, y, z + tjock], r * 0.17, MORK_EK, PUTS, 12);
}

/** Bokstäver som ristade streck i en ruta 1 × 1,5, för inskriften på stenen från Takht-i Sangin. */
const BOKSTAV = { Α: [[0, 0, 0.5, 1.5], [0.5, 1.5, 1, 0], [0.2, 0.6, 0.8, 0.6]], Ν: [[0, 0, 0, 1.5], [0, 1.5, 1, 0], [1, 0, 1, 1.5]], Ε: [[0, 0, 0, 1.5], [0, 1.5, 0.9, 1.5], [0, 0.75, 0.7, 0.75], [0, 0, 0.9, 0]], Υ: [[0, 1.5, 0.5, 0.8], [1, 1.5, 0.5, 0.8], [0.5, 0.8, 0.5, 0]], Χ: [[0, 0, 1, 1.5], [0, 1.5, 1, 0]],
  Η: [[0, 0, 0, 1.5], [1, 0, 1, 1.5], [0, 0.75, 1, 0.75]], Θ: [[0.1, 0.2, 0.1, 1.3], [0.1, 1.3, 0.9, 1.3], [0.9, 1.3, 0.9, 0.2], [0.9, 0.2, 0.1, 0.2], [0.35, 0.75, 0.65, 0.75]], Κ: [[0, 0, 0, 1.5], [0, 0.7, 0.8, 1.5], [0, 0.7, 0.8, 0]], Τ: [[0, 1.5, 1, 1.5], [0.5, 1.5, 0.5, 0]], Ρ: [[0, 0, 0, 1.5], [0, 1.5, 0.7, 1.4], [0.7, 1.4, 0.7, 0.8], [0.7, 0.8, 0, 0.7]],
  Ο: [[0.5, 0.2, 0.05, 0.75], [0.05, 0.75, 0.5, 1.3], [0.5, 1.3, 0.95, 0.75], [0.95, 0.75, 0.5, 0.2]], Σ: [[0.9, 1.5, 0, 1.5], [0, 1.5, 0.5, 0.75], [0.5, 0.75, 0, 0], [0, 0, 0.9, 0]], Ω: [[0, 0.1, 0.3, 0.1], [0.3, 0.1, 0.05, 0.8], [0.05, 0.8, 0.5, 1.4], [0.5, 1.4, 0.95, 0.8], [0.95, 0.8, 0.7, 0.1], [0.7, 0.1, 1, 0.1]], Ξ: [[0, 1.5, 1, 1.5], [0.2, 0.75, 0.8, 0.75], [0, 0, 1, 0]], Ι: [[0.5, 0, 0.5, 1.5]] };

export const utokning3 = {
  // Slaget vid Jao Modo: kanon på kamelrygg. Hur den satt fast sägs inte: sadelställningen med klyka är vald
  'camel-cannon'(fig) {
    const g = new THREE.Group(); g.scale.setScalar(0.92); g.rotation.y = PI / 2; fig.add(g); // nosen åt +x
    const ben = (d, p, fot) => [kedja(p.map(([y, z, r]) => [d, y, z, r]), { k: 0.03 }), kedja([[d, 0.045, fot - 0.01, 0.034, 1.1], [d, 0.034, fot + 0.045, 0.032, 1.2]], { k: 0.012, del: 'fot' })], Y = 1.045, Z = -0.045, v = 0.5, rikt = [Math.sin(v), 0.1, Math.cos(v)], p = t => [rikt[0] * t, Y + rikt[1] * t, Z + rikt[2] * t];
    return skulpt(g, { former: [
      kedja([[0, 0.72, -0.3, 0.115, 0.9], [0, 0.71, -0.1, 0.15, 0.92], [0, 0.7, 0.14, 0.14, 0.86], [0, 0.72, 0.25, 0.095, 0.8]], { k: 0.04 }), ...[-0.24, 0.15].map(z => kedja([[0, 0.8, z, 0.085, 0.8], [0, 0.93, z, 0.058, 0.75], [0, 0.995, z - 0.012, 0.036, 0.7]], { k: 0.045 })), // två pucklar: valt
      kedja([[0, 0.72, 0.25, 0.09, 0.75], [0, 0.65, 0.4, 0.064, 0.8], [0, 0.74, 0.53, 0.05, 0.85], [0, 0.92, 0.56, 0.042], [0, 1.02, 0.57, 0.04]], { k: 0.04 }), kedja([[0, 1.04, 0.56, 0.05, 0.85], [0, 1.03, 0.65, 0.038, 0.85], [0, 1.0, 0.72, 0.032, 0.95]], { k: 0.02 }),
      ...par(d => [kedja([[d * 0.035, 1.085, 0.54, 0.014], [d * 0.045, 1.11, 0.53, 0.007]], { k: 0.008 }), klot(d * 0.038, 1.06, 0.605, 0.009, 'mork', 1, 0.003), ...ben(d * 0.085, [[0.62, 0.18, 0.07], [0.38, 0.19, 0.034], [0.34, 0.195, 0.036], [0.2, 0.185, 0.021], [0.06, 0.185, 0.021]], 0.19), ...ben(d * 0.09, [[0.66, -0.3, 0.09], [0.42, -0.29, 0.042], [0.32, -0.36, 0.028], [0.2, -0.37, 0.021], [0.06, -0.35, 0.021]], -0.345)]),
      kedja([[0, 0.74, -0.41, 0.018], [0, 0.6, -0.44, 0.012], [0, 0.48, -0.43, 0.018], [0, 0.44, -0.43, 0.005]], { k: 0.01 }), plagg([[-0.19, 0.152, 0.13], [0.11, 0.152, 0.13]], { rot: [PI / 2, 0, 0], pos: [0, 0.745, -0.005], k: 0.004, del: 'tacke' }), ...par(d => platta([0.02, 0.075, 0.075], { r: 0.012, pos: [d * 0.172, 0.67, -0.03], rot: [0, 0, d * 0.1], del: 'vaska' })),
    ], farger: { kropp: q => ton(0x9b7850, 0.84 + 0.26 * brus(q.x * 30, q.y * 14, q.z * 30)), fot: 0x7d6245, tacke: q => (q.z < -0.165 || q.z > 0.085 || q.y < 0.655 ? hex(0xa08548) : hex(0x7d4133)), vaska: LADER, mork: 0x2b2723 },
      foremal(b) {
        for (const z of [Z - 0.075, Z + 0.075]) for (const d of [-1, 1]) b.stav([d * 0.172, 0.64, z], [d * 0.05, 0.925, z], 0.013, EK).stav([d * 0.05, 0.925, z], [-d * 0.02, 0.95, z], 0.013, EK); // sadelställningen
        for (const d of [-1, 1]) b.stav([d * 0.165, 0.66, Z - 0.11], [d * 0.165, 0.66, Z + 0.11], 0.011, EK); b.lagg(new THREE.BoxGeometry(0.11, 0.022, 0.2), LJUS_EK, { pos: [0, 0.952, Z] }).stav([0, 0.95, Z], [0, 1.0, Z], 0.016, JARN_MORK);
        const s = [Math.cos(v), 0, -Math.sin(v)]; for (const d of [-1, 1]) b.stav([0, 0.995, Z], [s[0] * d * 0.04, 1.02, Z + s[2] * d * 0.04], 0.009, JARN_MORK).stav([s[0] * d * 0.04, 1.02, Z + s[2] * d * 0.04], [s[0] * d * 0.04, Y + 0.01, Z + s[2] * d * 0.04], 0.009, JARN_MORK); b.stav([s[0] * 0.046, Y, Z + s[2] * 0.046], [-s[0] * 0.046, Y, Z - s[2] * 0.046], 0.009, JARN_MORK);
        b.stav(p(-0.14), p(0.27), 0.033, BRONS, 0.024).stav(p(0.27), p(0.3), 0.03, BRONS, 0.031).stav(p(0.3), p(0.303), 0.019, 0x26221f, 0.019).stav(p(-0.17), p(-0.14), 0.02, BRONS, 0.036).stav(p(-0.2), p(-0.17), 0.013, BRONS, 0.011); for (const t of [-0.09, 0.05, 0.17]) b.stav(p(t), p(t + 0.014), 0.036 - t * 0.02, BRONS); // eldröret
        for (const d of [-1, 1]) b.stav([d * 0.035, 1.0, 0.68], [d * 0.05, 0.86, 0.5], 0.004, LADER).stav([d * 0.05, 0.86, 0.5], [d * 0.03, 0.93, 0.1], 0.004, LADER);
      } });
  },
  // Slaget vid Haengju: hwacha, tvåhjulig vagn med ram för hundra raketer, sju rader: tio nederst och femton i de andra. Måtten är från 1451 (1 m = 0,5)
  'rocket-cart'(fig) {
    const b = new Bygge(), R = 0.2175, A = 0.3, v = 0.6, B = 0.575, H = 0.2;
    b.i(-0.17, 0, 0, PI, () => { // raketerna åt -x, så att spetsarna syns i kortets bild
    for (const s of [-1, 1]) hjul(b, 0, R, s * 0.235, R, 12, 0.028); b.stang([0, R, -0.25], [0, R, 0.25], 0.017, MORK_EK, PUTS, 8);
    b.par(s => { b.lada(1.15, 0.032, 0.03, -0.17, A - 0.032, s * 0.165, EK, TRA, 0.004); b.lada(0.06, A - R - 0.03, 0.04, 0, R, s * 0.165, MORK_EK, TRA, 0.003); }); for (const x of [-0.735, -0.4, -0.15, 0.12, 0.39]) b.lada(0.03, 0.026, 0.34, x, A - 0.03, 0, MORK_EK, TRA, 0.003); for (let k = 0; k < 9; k++) b.lada(0.054, 0.01, 0.31, -0.12 + k * 0.057, A, 0, k % 2 ? LJUS_EK : EK, TRA, 0.002);
    b.par(s => { b.stang([-0.52, A - 0.02, s * 0.165], [-0.6, 0.008, s * 0.19], 0.012, EK, PUTS, 6); b.stang([-0.1, A, s * 0.2], [-0.075, A + 0.2, s * 0.27], 0.014, EK, PUTS, 6); b.stang([0.17, A, s * 0.2], [0.04, A + 0.27, s * 0.27], 0.014, EK, PUTS, 6); }); // benen som håller vagnen upprätt, och ramens stöd
    b.i(-0.02, A + 0.2, 0, [0, 0, v], () => {
      for (const y of [-H / 2 - 0.014, H / 2]) b.lada(0.13, 0.014, B + 0.03, 0, y, 0, EK, TRA, 0.003); b.par(s => b.lada(0.13, H, 0.014, 0, -H / 2, s * (B / 2 + 0.007), EK, TRA, 0.003)); for (const x of [-0.05, 0.055]) b.lada(0.012, H, B, x, -H / 2, 0, x > 0 ? 0x6d5236 : 0x5c4630, TRA, 0);
      b.fritt(() => { for (let r = 0; r < 7; r++) { const n = r ? 15 : 10; for (let k = 0; k < n; k++) {
        const y = -H / 2 + (r + 0.5) * H / 7, z = (k - (n - 1) / 2) * B / 15.4, o = brus(r * 3.1, k * 2.7, 4) * 0.02;
        b.stang([0.058, y, z], [0.067, y, z], 0.0118, MORK, PUTS, 8); b.stang([-0.2 + o, y, z], [0.32 + o, y, z], 0.0032, LJUS_EK, PUTS, 4); b.stang([0.16 + o, y, z], [0.27 + o, y, z], 0.0078, 0xb9a67e, PUTS, 6); b.i(0.32 + o, y, z, [0, 0, -PI / 2], () => b.svarv([[0.0065, 0], [0, 0.026]], 0, 0, 0, JARN, PLAT, { n: 4 })); // krutröret av papper och spetsen
      } } });
    });
    });
    b.klar(fig, 0.4);
  },
  // Slaget vid Riachuelo: hjulfregatten Amazonas, 56,88 × 9,81 m, med sidohjul, skorsten och tre master (1 m = 0,0211)
  'paddle-frigate'(fig) {
    const b = new Bygge(), S = [[-0.6, 0.055, 0.135], [-0.52, 0.083, 0.122], [-0.2, 0.1025, 0.106], [0.18, 0.1, 0.108], [0.44, 0.066, 0.122], [0.6, 0.004, 0.145]], SVART = 0x3d3a37, VIT = 0xc9c0a8;
    skrov(b, S, SVART, LJUS_EK, { bukt: 0.16, sank: 0.016, n: 40, band: [[0.99, 0.0045, VIT], [0.72, 0.0058, VIT], [0.79, 0.0058, VIT]] });
    b.par(s => { for (const x of [-0.36, 0.27]) { b.lada(0.026, 0.02, 0.006, x, 0.067, s * 0.097, MORK, PUTS, 0); b.i(x, 0.077, s * 0.094, [s * PI / 2, 0, 0], () => b.svarv([[0.007, 0], [0.0055, 0.035], [0, 0.035]], 0, 0, 0, JARN_MORK, PLAT, { n: 8, plan: false })); } }); // fyra kanoner i batteri
    const HX = 0.0, HR = 0.115, HY = 0.085; b.par(s => { const z = s * 0.133; // hjulen och hjulhusen
      for (let k = 0; k < 14; k++) { const v = k / 14 * TV, c = [HX + Math.cos(v) * HR * 0.86, HY + Math.sin(v) * HR * 0.86]; if (c[1] < 0.01) continue; b.stang([HX, HY, z], [c[0], c[1], z], 0.003, 0x7d4133, PUTS, 4); b.i(c[0], c[1], z, [0, 0, v], () => b.lada(0.026, 0.004, 0.042, 0, 0, 0, 0x7d4133, TRA, 0)); }
      const halv = Array.from({ length: 21 }, (_, k) => { const v = k / 20 * PI; return [HX + Math.cos(v) * HR, HY + 0.008 + Math.sin(v) * HR]; }); for (const zz of [z - 0.028, z + 0.024]) b.skiva(halv, 0.004, zz, SVART, PUTS);
      for (let k = 0; k < 20; k++) { const [a, c] = [halv[k], halv[k + 1]]; b.fyr([a[0], a[1], z + 0.028], [c[0], c[1], z + 0.028], [c[0], c[1], z - 0.028], [a[0], a[1], z - 0.028], VIT, PUTS); b.fyr([a[0], a[1], z - 0.028], [c[0], c[1], z - 0.028], [c[0], c[1], z + 0.028], [a[0], a[1], z + 0.028], VIT, PUTS); }
      for (let k = 1; k < 8; k++) { const v = k / 8 * PI; b.stang([HX + Math.cos(v) * 0.03, HY + 0.012 + Math.sin(v) * 0.03, z + s * 0.029], [HX + Math.cos(v) * HR * 0.92, HY + 0.008 + Math.sin(v) * HR * 0.92, z + s * 0.029], 0.0025, VIT, PUTS, 4); }
    }); b.lada(0.03, 0.006, 0.27, HX, HY + HR + 0.004, 0, LJUS_EK, TRA, 0.001); // bryggan mellan hjulhusen
    b.stam(0.025, 0.023, 0.2, 0.09, 0.09, 0, SVART, PLAT, 18); b.svarv([[0.027, 0], [0.027, 0.012], [0.019, 0.012], [0.019, 0]], 0.09, 0.285, 0, SVART, PLAT, { n: 18, plan: false }); b.lada(0.12, 0.022, 0.07, 0.09, 0.09, 0, VIT, TRA, 0.003); b.lada(0.09, 0.02, 0.06, -0.3, 0.095, 0, EK, TRA, 0.003); for (const x of [0.24, -0.12]) b.lada(0.05, 0.012, 0.045, x, 0.092, 0, MORK_EK, TRA, 0.002);
    b.fritt(() => {
      for (const [x, h, ra] of [[0.33, 0.6, [[0.25, 0.17], [0.4, 0.13], [0.51, 0.09]]], [-0.2, 0.65, [[0.27, 0.18], [0.43, 0.14], [0.55, 0.095]]], [-0.45, 0.48, []]]) {
        b.stam(0.0095, 0.004, h, x, 0.095, 0, LJUS_EK, PUTS, 8); b.lada(0.03, 0.004, 0.04, x, 0.095 + h * 0.42, 0, MORK_EK, PUTS, 0.001);
        for (const [y, w] of ra) { b.stang([x + 0.012, 0.095 + y, -w], [x + 0.012, 0.095 + y, w], 0.0042, MORK_EK, PUTS, 5); for (const s of [-1, 1]) { b.stang([x + 0.013, 0.103 + y, s * 0.012], [x + 0.013, 0.1005 + y, s * w * 0.9], 0.0078, VIT, PUTS, 6); b.stang([x, 0.095 + Math.min(h, y + 0.11), 0], [x + 0.012, 0.095 + y, s * w * 0.96], 0.0011, REP, PUTS, 3); } } // rårna med beslagna segel
        for (const s of [-1, 1]) for (const q of [-0.035, -0.012, 0.012]) b.stang([x, 0.095 + h * 0.7, 0], [x + q - 0.01, 0.112, s * (Math.abs(x) > 0.4 ? 0.082 : 0.09)], 0.0012, REP, PUTS, 3);
      }
      b.stang([-0.45, 0.2, 0], [-0.67, 0.225, 0], 0.0045, LJUS_EK, PUTS, 5); b.stang([-0.45, 0.4, 0], [-0.58, 0.475, 0], 0.004, LJUS_EK, PUTS, 5); b.stang([-0.46, 0.214, 0], [-0.64, 0.236, 0], 0.0085, VIT, PUTS, 6); b.stang([-0.58, 0.475, 0], [-0.66, 0.228, 0], 0.0011, REP, PUTS, 3);
      b.stang([0.56, 0.135, 0], [0.78, 0.2, 0], 0.0065, LJUS_EK, PUTS, 6); for (const y of [0.5, 0.35]) b.stang([0.33, 0.095 + y, 0], [y > 0.4 ? 0.77 : 0.68, y > 0.4 ? 0.198 : 0.17, 0], 0.0012, REP, PUTS, 3); b.stang([-0.2, 0.68, 0], [0.33, 0.56, 0], 0.0011, REP, PUTS, 3); b.stang([-0.45, 0.55, 0], [-0.2, 0.46, 0], 0.0011, REP, PUTS, 3);
    });
    b.klar(fig, -0.5);
  },
  // Belägringen av Tyros: de två trätornen ytterst på vägbanken, klädda med råhudar, med katapulter överst och kastmaskiner längre ner
  'siege-tower'(fig) {
    const b = new Bygge(), Y = 0.13, HUD = [0x8a6a4a, 0x7a5a3e, 0x94765a, 0x6d5138, 0x85674c], STEG = 6, h = 0.128, half = t => 0.145 - 0.036 * t;
    for (const [vag, fro] of [[[[-0.5, -0.4], [-0.5, 0.36]], 1], [[[-0.5, 0.36], [0.5, 0.36]], 2], [[[0.5, 0.36], [0.5, -0.4]], 3], [[[0.5, -0.4], [-0.5, -0.4]], 4]]) stenmur(b, vag, 0.1, 0.11, 2, () => Y * 0.94, [0x8d877a, 0x9c9587, 0x7f7a6f], { fro, nu: 8, nv: 4 });
    b.lada(1.0, Y - 0.012, 0.76, 0, 0, -0.02, 0x9a8f79, BERG, 0.004); for (let k = 0; k < 26; k++) { const [x, z] = [brus(k * 3.7, 1, 2) - 0.5, brus(k * 2.3, 7, 5) - 0.5]; sten(b, 0.05, 0.022, 0.04, x * 0.85, Y - 0.018, z * 0.65 - 0.02, k % 2 ? 0x8d877a : 0xa49c8c, { fro: k, vrid: k, nu: 6, nv: 3 }); }
    for (const X of [-0.24, 0.24]) b.i(X, Y - 0.004, 0.06, 0, () => {
      const hy = k => k * h, hal = (k, s) => s === 0 && (k === 1 || k > 2) && k < 5; b.lada(0.19, h * STEG, 0.19, 0, 0, 0, 0x2c251f, PUTS, 0.002);
      for (let s = 0; s < 4; s++) b.i(0, 0, 0, s * PI / 2, () => { for (let k = 0; k < STEG; k++) { const w0 = half(k / STEG), w1 = half((k + 1) / STEG), n = 4, P = (q, t, ut = 0) => { const w = w0 + (w1 - w0) * t; return [-w + 2 * w * q, hy(k) + t * h, w + ut]; };
        for (let q = 0; q < n; q++) { if (hal(k, s) && (q === 1 || q === 2)) { b.fyr(P(q / n, 0, 0.002), P((q + 1) / n, 0, 0.002), P((q + 1) / n, 0.32, 0.002), P(q / n, 0.32, 0.002), HUD[(q + k + s) % 5], PUTS); continue; }
          const f = HUD[Math.floor(brus(q * 3.3 + s * 9 + X * 20, k * 2.9, 6) * 9) % 5], e = 0.004 + 0.006 * brus(q * 5, k * 3, s + X), m = P((q + 0.5) / n, 0.5, e + 0.005), hn = [P(q / n, -0.06, 0.004 + e), P((q + 1) / n, -0.03, 0.004 + e), P((q + 1) / n, 1, 0.001), P(q / n, 1, 0.001)]; for (let j = 0; j < 4; j++) b.tri(hn[j], hn[(j + 1) % 4], m, f, PUTS); } // hudarna hänger över varandra
        b.lada(w1 * 2 + 0.014, 0.011, 0.014, 0, hy(k + 1) - 0.006, w1 + 0.002, MORK_EK, TRA, 0.002); }
        const [a, c] = [half(0), half(1)]; b.stang([-a, 0, a], [-c, hy(STEG), c], 0.009, EK, PUTS, 6); });
      for (const y of [1, 3]) for (const x of [-0.022, 0.022]) b.stang([x, hy(y) + 0.075, 0.08], [x, hy(y) + 0.08, 0.185], 0.0045, LJUS_EK, PUTS, 5); for (const y of [1, 3]) for (const s of [-1, 1]) b.stang([0, hy(y) + 0.068, 0.15], [s * 0.052, hy(y) + 0.068, 0.128], 0.0055, MORK_EK, PUTS, 5); // kastmaskinernas pilar i öppningarna
      const T = hy(STEG), w = half(1); b.lada(w * 2 + 0.03, 0.012, w * 2 + 0.03, 0, T, 0, EK, TRA, 0.002); for (let s = 0; s < 4; s++) b.i(0, T + 0.012, 0, s * PI / 2, () => { for (let k = 0; k < 5; k++) b.lada((w * 2 + 0.02) / 5 - 0.003, k % 2 ? 0.032 : 0.056, 0.008, -w + (k + 0.5) * (w * 2) / 5, 0, w + 0.008, HUD[(k + s) % 5], PUTS, 0.002); });
      b.i(0, T + 0.012, -0.01, 0, () => { b.par(s => { b.lada(0.012, 0.014, 0.15, s * 0.034, 0.02, 0, EK, TRA, 0.001); b.stang([s * 0.034, 0.03, 0.02], [s * 0.034, 0.105, 0.03], 0.006, EK, PUTS, 5); }); b.lada(0.082, 0.014, 0.014, 0, 0.1, 0.03, MORK_EK, TRA, 0.001); b.stang([-0.045, 0.034, 0.02], [0.045, 0.034, 0.02], 0.011, REP, PUTS, 8); b.stang([0, 0.034, 0.02], [0, 0.125, -0.055], 0.0055, LJUS_EK, PUTS, 5); b.svarv([[0.004, 0], [0.016, 0.006], [0.012, 0.009], [0, 0.004]], 0, 0.124, -0.056, LJUS_EK, PUTS, { n: 10 }); }); // katapulten på taket
    });
    b.klar(fig, 0.45);
  },
  // Andra slaget vid Dongola: stenkastare som drogs med rep. Bommen vrider sig på en fyrbent ställning, slungan sitter i den långa änden
  'rope-pulled-catapult'(fig) {
    const b = new Bygge(), Y = 0.8, v = 0.62, L = 0.74, K = 0.27, u = [Math.cos(v), Math.sin(v)], P = t => [t * u[0], Y + t * u[1], 0]; // t < 0 är den långa änden
    b.par(s => { for (const d of [-1, 1]) { b.stang([d * 0.3, 0.012, s * 0.27], [-d * 0.02, Y + 0.05, s * 0.095], 0.018, EK, PUTS, 8); b.stang([d * 0.162, 0.392, s * 0.187], [d * 0.155, 0.412, s * 0.183], 0.024, REP, PUTS, 8); } b.lada(0.68, 0.028, 0.032, 0, 0, s * 0.275, MORK_EK, TRA, 0.004); b.stang([-0.175, 0.38, s * 0.2], [0.175, 0.38, s * 0.2], 0.012, LJUS_EK, PUTS, 6); for (let k = 0; k < 5; k++) b.stang([-0.026, Y - 0.028 + k * 0.012, s * 0.1], [0.026, Y - 0.022 + k * 0.012, s * 0.1], 0.021, REP, PUTS, 7); });
    for (const x of [-0.3, 0.3]) b.lada(0.032, 0.026, 0.62, x, 0.012, 0, MORK_EK, TRA, 0.004); for (const x of [-0.175, 0.175]) b.stang([x, 0.38, -0.2], [x, 0.38, 0.2], 0.011, LJUS_EK, PUTS, 6); b.stang([0, Y, -0.125], [0, Y, 0.125], 0.017, MORK_EK, PUTS, 10);
    b.fritt(() => {
      b.stang(P(K), P(-0.1), 0.021, LJUS_EK, PUTS, 8); b.stang(P(-0.1), P(-0.45), 0.018, LJUS_EK, PUTS, 8); b.stang(P(-0.45), P(-L), 0.013, LJUS_EK, PUTS, 8); for (const t of [K - 0.02, 0.05, -0.06, -0.25, -0.45, -0.62]) b.stang(P(t), P(t + 0.018), 0.026 - Math.max(0, -t) * 0.012, REP, PUTS, 8); // bommen, lindad med rep
      const E = P(K - 0.005), rep = (a, c, sank, n = 7) => { let f = a; for (let i = 1; i <= n; i++) { const t = i / n, p = a.map((q, j) => q + (c[j] - q) * t - (j === 1 ? sank * 4 * t * (1 - t) : 0)); b.stang(f, p, 0.0042, REP, PUTS, 4); f = p; } }; b.stang([E[0], E[1], -0.17], [E[0], E[1], 0.17], 0.014, EK, PUTS, 8);
      for (let k = 0; k < 12; k++) { const z = -0.16 + k * 0.029, c = [E[0] + 0.17 + 0.1 * brus(k * 3.1, 2, 8), 0.02 + 0.03 * (k % 2), z * 1.9]; rep([E[0], E[1], z], [E[0] + 0.05 + (k % 3) * 0.035, 0.36, z * 1.5], 0.015); rep([E[0] + 0.05 + (k % 3) * 0.035, 0.36, z * 1.5], c, 0.04, 5); } // dragrepen
      const S = P(-L), G = [-0.42, 0.055, 0]; for (const s of [-1, 1]) rep(S, [G[0] + s * 0.02, G[1] + 0.012, s * 0.045], 0.02); b.i(...G, 0, () => b.svarv([[0.012, 0.0], [0.05, 0.018], [0.062, 0.04], [0.054, 0.04], [0.02, 0.012], [0, 0.01]], 0, -0.03, 0, LADER, PUTS, { n: 14, plan: false }));
    });
    sten(b, 0.08, 0.075, 0.08, -0.42, 0.04, 0, 0x9c9587, { fro: 4, nu: 12, nv: 7, kant: 0.75 }); for (const [x, z, r, y, f] of [[-0.5, 0.36, 0.08, 0, 5], [-0.41, 0.4, 0.075, 0, 6], [-0.455, 0.31, 0.07, 0, 7], [-0.455, 0.36, 0.07, 0.062, 8]]) sten(b, r, r * 0.92, r, x, y, z, f % 2 ? 0x8d877a : 0xa49c8c, { fro: f, vrid: f, nu: 10, nv: 6, kant: 0.75 });
    b.klar(fig, -0.35);
  },
  // Pachacámac: den övre delen av den snidade trästolpen, två gestalter bredvid varandra. Stolpen är 2,34 m hög och 13 cm tjock; här visas ungefär 75 cm
  'carved-wooden-idol'(fig) {
    const U = 0.00578, R = 0.125, HEL = 248, MIT = 33, L = [], F = [], strek = (x0, l, r = 1.5, d = 0.011) => L.push([x0, l, r, d]), falt = (x0, x, y, a, b, h, f = null) => F.push([x0, x, y, a, b, h, f]), sp = l => [l, l.map(([x, y]) => [-x, y])]; // mått som i källans ritning: 135 enheter runt om
    for (const [c, a] of [[-3, true], [64, false]]) {
      const y = q => q + MIT, s = (l, r, d) => strek(c, l.map(([x, h]) => [x, y(h)]), r, d), bada = (l, r, d) => { for (const q of sp(l)) s(q, r, d); }, f = (x, h, ax, b, hh, farg) => falt(c, x, y(h), ax, b, hh, farg);
      f(0, 195, 24, 21, 0.012, a ? 'gul' : 'rod'); f(0, 151, 25, 23, 0.018); f(0, 88, 24, 40, 0.01); for (const d of [-1, 1]) { f(d * 24, 142, 5, 8, 0.018, 'rod'); f(d * 11.5, 34, 11, 23, 0.014); f(d * 11.5, 7, 12, 7, 0.018); f(d * 21, 104, 5, 22, 0.014); }
      if (a) { for (const r of [6, 12, 18]) s(oval(0, 184, r, r * 1.45, 12, -PI / 2, PI), 1.4); s([[-24, 183], [24, 183]], 1.6); } else { for (const h of [180, 197]) for (let k = 0; k < 4; k++) s([[-21 + k * 11, h], [-15.5 + k * 11, h + 13], [-10 + k * 11, h]], 1.4); s([[-24, 195], [24, 195]], 1.4); s([[-24, 177], [24, 177]], 1.6); } // fjädrar på den ena, ormar på den andra
      s([[-25, 173], [25, 173]], 1.6); bada([[5, 158], [12, 164], [19, 158], [12, 153], [5, 158]], 1.4); for (const d of [-1, 1]) f(d * 12, 158, 3, 3, 0.012); f(0, 154, 3.4, 12, 0.02); bada([[2, 165], [6, 146], [0, 144]], 1.3); f(0, 137, 11, 5, 0.008); s([[-11, 141], [11, 141], [11, 133], [-11, 133], [-11, 141]], 1.3); s([[-11, 137], [11, 137]], 1.1); for (const x of [-6, 0, 6]) s([[x, 141], [x, 133]], 1.1, 0.008); s([[-25, 128], [25, 128]], 1.8, 0.014);
      bada([[16, 126], [16, 100], [22, 92]], 1.5); if (a) { s([[-9, 118], [9, 118], [11, 106], [5, 97], [-5, 97], [-11, 106], [-9, 118]], 1.4); bada(oval(18, 97, 4.5, 6, 10), 1.3); for (let k = 0; k < 4; k++) s(oval(-16.5 + k * 11, 74, 3.8, 8, 10), 1.3); } else for (const h of [110, 98, 74, 64]) for (let k = 0; k < 4; k++) s([[-14 + k * 8, h], [-10 + k * 8, h + 9], [-8 + k * 8, h]], 1.3);
      for (const h of [88, 60, 14]) s([[-24, h], [24, h]], 1.7, 0.013); s([[0, 58], [0, 0]], 2, 0.016); bada([[2, 24], [22, 24]], 1.4); if (!a) for (const h of [30, 38, 46]) bada([[3, h], [12, h + 7], [21, h]], 1.3); for (const x of [6, 11.5, 17]) bada([[x, 9], [x, 0]], 1.2);
    }
    for (const x0 of [-45, 0, 45]) { strek(x0, [[-20, 6], [-20, 25], [-6, 25], [-6, 8], [8, 8], [8, 25], [20, 25], [20, 6]], 1.7, 0.012); strek(x0, oval(-13, 13, 4, 5, 8), 1.3); strek(x0, [[11, 12], [14, 17], [17, 12], [14, 8], [11, 12]], 1.3); } strek(0, [[-68, 31], [68, 31]], 2.2, 0.016); // mittpartiet fortsätter nedåt med djur och band
    const mark = new Map(), dx = (x, x0) => ((x - x0 + 67.5) % 135 + 135) % 135 - 67.5;
    const P = (u, v) => {
      const vv = klamp((v - 0.03) / 0.94), y = vv * HEL, x = u * 135 - 67.5; let ut = 0, gr = 0, f = null;
      for (const [x0, cx, cy, a, b, h, farg] of F) { const q = Math.max(Math.abs(dx(x, x0) - cx) / a, Math.abs(y - cy) / b) ** 6; if (q < 6) { const k = h / (1 + q); ut = Math.max(ut, k); if (farg && q < 1) f = farg; } }
      for (const [x0, l, r, d] of L) { const X = dx(x, x0); if (Math.abs(X) > 32 && x0) continue; const q = streck(X, y, l) / r; if (q < 2.4) gr = Math.max(gr, d * Math.exp(-q * q * 0.8)); }
      mark.set(`${u},${v}`, [gr, f]); const lock = v < 0.03 ? v / 0.03 : v > 0.97 ? (1 - v) / 0.03 : 1, r = (R - 0.012 + ut - gr * 0.8) * lock, w = (x / 135) * TV; return [Math.sin(w) * r, y * U, Math.cos(w) * r];
    };
    relief(fig, P, 132, 214, (u, v, [x, y, z]) => { const [gr, f] = mark.get(`${u},${v}`), n = brus(x * 30, y * 5, z * 30), m = brus(x * 60 + 3, y * 60, z * 60), t = (0.78 + 0.36 * n) * (1 - Math.min(0.55, gr * 42)), a = hex(0x7a5a3d), c = hex(f === 'rod' ? 0x9a3f30 : 0xb08f45), k = f && m > 0.4 ? Math.min(0.75, (m - 0.4) * 2.6) : 0; return a.map((q, i) => Math.min(1, (q + (c[i] - q) * k) * t)); }, { roughness: 0.78 });
  },
  // Kotosh: den större av de två relieferna med korsade händer, höger arm över vänster, i lera på ett stycke vägg
  *'crossed-hands-relief'(fig) {
    const hand = (d, z) => { const a = [d * 0.19, 0.285], v = 0.72, rikt = f => [d * Math.sin(f), -Math.cos(f)], r = rikt(v), t = [r[1], -r[0]], M = (q, b) => [a[0] + r[0] * q + t[0] * b, a[1] + r[1] * q + t[1] * b]; // handryggen och fyra spretande fingrar, tummen inåt
      return [kedja([[...M(-0.02, 0), z, 0.05, 1], [...M(0.05, 0), z - 0.002, 0.057, 1.1]], { k: 0.025, del: 'arm' }), ...[-1.5, -0.5, 0.5, 1.5].map(i => { const q = rikt(v - i * 0.2), s = M(0.075, d * i * 0.029), l = 0.165 - Math.abs(i + 0.3) * 0.02; return lem([[...s, z + 0.012], [s[0] + q[0] * l * 0.55, s[1] + q[1] * l * 0.55, z + 0.008], [s[0] + q[0] * l, s[1] + q[1] * l, z - 0.006]], 0.0225, 'arm', 0.0165, 0.006); }), lem([[a[0] - d * 0.03, a[1] - 0.005, z + 0.01], [a[0] - d * 0.055, a[1] - 0.075, z + 0.004], [a[0] - d * 0.05, a[1] - 0.12, z - 0.006]], 0.0225, 'arm', 0.0165, 0.012)]; };
    yield* skulpt(fig, { fri: true, steg: 0.0098, former: [
      platta([0.47, 0.375, 0.075], { r: 0.03, k: 0.03, pos: [0, 0.375, 0], del: 'vagg' }), kedja([[-0.36, 0.74, -0.01, 0.055], [-0.1, 0.77, -0.01, 0.045], [0.22, 0.745, -0.01, 0.055], [0.38, 0.73, -0.01, 0.045]], { k: 0.03, del: 'vagg' }),
      kedja([[0.35, 0.71, 0.085, 0.07, 1], [0.13, 0.52, 0.09, 0.062, 1], [-0.18, 0.3, 0.09, 0.047, 1]], { k: 0.025, del: 'arm' }), ...hand(-1, 0.09), kedja([[-0.35, 0.71, 0.09, 0.07, 1], [-0.12, 0.52, 0.128, 0.062, 1], [0.05, 0.395, 0.122, 0.055, 1], [0.18, 0.3, 0.094, 0.047, 1]], { k: 0.012, del: 'arm' }), ...hand(1, 0.092),
    ], farger: { vagg: q => ton(0xb7a88b, 0.8 + 0.3 * brus(q.x * 16, q.y * 16, q.z * 16) ), arm: q => ton(0xc4b698, 0.86 + 0.2 * brus(q.x * 20, q.y * 20, q.z * 20)) } });
  },
  // Offren vid Solön: rökelsekar av keramik med ett kattdjurs huvud på den ena sidan och svansen på den andra
  *'puma-incense-burner'(fig) {
    const g = new THREE.Group(); g.rotation.y = -PI / 2; fig.add(g); const LERA = 0xa39682, kant = w => 0.55 + 0.055 * Math.abs(Math.sin(w * 2.5)) ** 0.6 + 0.05 * Math.sin(w / 2) ** 2, prof = [[0.272, 0], [0.262, 0.03], [0.222, 0.13], [0.222, 0.24], [0.258, 0.38], [0.315, 0.53]];
    relief(g, (u, v) => { const w = u * TV, H = kant(w), inne = v > 0.56, t = v < 0.52 ? v / 0.52 : inne ? 1 - (v - 0.56) / 0.44 * 0.8 : 1, y = t * H, q = klamp(t) * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(q)), [a, c] = [prof[i], prof[i + 1]], k = q - i, m = k * k * (3 - 2 * k); let r = a[0] + (c[0] - a[0]) * (0.5 * k + 0.5 * m) - (inne ? 0.026 : v >= 0.52 ? 0.012 : 0); if (v > 0.97) r *= (1 - v) / 0.03; return [Math.sin(w) * r, y, Math.cos(w) * r]; }, 96, 60, (u, v, [x, y, z]) => hex(LERA).map(q => q * (v > 0.6 ? 0.5 : 0.8 + 0.3 * brus(x * 14, y * 14, z * 14)) * (v < 0.52 && brus(x * 5, y * 5 + 3, z * 5) > 0.68 ? 0.86 : 1)), { roughness: 0.85 });
    yield* skulpt(g, { fri: true, steg: 0.0088, former: [
      platta([0.15, 0.155, 0.021], { r: 0.02, k: 0.02, pos: [0, 0.715, 0.272], rot: [0.3, 0, 0], del: 'lera' }), kedja([[0, 0.52, 0.27, 0.075, 1.2], [0, 0.63, 0.34, 0.085, 1.15], [0, 0.66, 0.43, 0.092, 1.1]], { k: 0.03, del: 'lera' }), // skölden bakom huvudet och halsen
      kedja([[0, 0.665, 0.48, 0.078, 1.12], [0, 0.648, 0.54, 0.058, 1.15]], { k: 0.02, del: 'lera' }), kedja([[0, 0.585, 0.47, 0.05, 1.3], [0, 0.578, 0.535, 0.036, 1.4]], { k: 0.012, del: 'lera' }), kedja([[-0.028, 0.614, 0.565, 0.016, 1], [0.028, 0.614, 0.565, 0.016, 1]], { k: 0.004, del: 'mork' }), klot(0, 0.672, 0.592, 0.019, 'lera', 1.6, 0.012),
      ...par(d => [klot(d * 0.012, 0.67, 0.612, 0.0065, 'mork', 1, 0.002), lem([[d * 0.028, 0.735, 0.525], [d * 0.055, 0.738, 0.505], [d * 0.078, 0.722, 0.475]], 0.0125, 'lera', 0.01, 0.006), klot(d * 0.05, 0.713, 0.524, 0.0125, 'mork', 1.3, 0.003), lem([[d * 0.075, 0.735, 0.425], [d * 0.105, 0.782, 0.41]], 0.034, 'lera', 0.022, 0.016), lem([[d * 0.03, 0.628, 0.572], [d * 0.031, 0.596, 0.577]], 0.0085, 'tand', 0.004, 0.003), lem([[d * 0.02, 0.65, 0.596], [d * 0.058, 0.64, 0.565], [d * 0.07, 0.6, 0.52]], 0.0085, 'lera', 0.0075, 0.006), ...[0, 1].map(i => lem([[d * (0.062 + i * 0.004), 0.662 - i * 0.018, 0.56], [d * 0.092, 0.664 - i * 0.026, 0.52]], 0.0045, 'mork', 0.0035, 0.003))]),
      kedja([[0, 0.38, -0.25, 0.045], [0, 0.47, -0.36, 0.05], [0, 0.6, -0.4, 0.056], [0, 0.78, -0.405, 0.06], [0, 0.9, -0.4, 0.057]], { k: 0.03, del: 'lera' }), // svansen står rakt upp
    ], farger: { lera: q => ton(LERA, 0.84 + 0.28 * brus(q.x * 14, q.y * 14, q.z * 14)), tand: 0xd0c7b2, mork: 0x4a4036 } });
  },
  // Oxustemplet i Takht-i Sangin: den lilla silenen i brons som blåser i dubbelflöjt, på en sten med grekisk inskrift
  *'flute-silenus'(fig) {
    const b = new Bygge(), K = Math.SQRT1_2, SAND = 0xb9ab8c, r = q => q / 2 / K, prof = [[0.56, 0], [0.56, 0.1], [0.53, 0.115], [0.53, 0.125], [0.545, 0.135], [0.51, 0.18], [0.455, 0.215], [0.42, 0.26], [0.395, 0.34], [0.395, 0.44], [0.415, 0.52], [0.46, 0.585], [0.52, 0.625], [0.52, 0.65], [0.5, 0.66], [0.5, 0.668], [0.575, 0.68], [0.59, 0.76], [0.57, 0.775], [0, 0.775]]; b.svarv(prof.map(([w, h]) => [w ? r(w) : 0, h]), 0, 0, 0, SAND, BERG, { n: 4 });
    const bredd = y => { let i = 6; while (i < prof.length - 2 && y > prof[i + 1][1]) i++; const [p, q] = [prof[i], prof[i + 1]]; return p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); };
    b.fritt(() => ['ΕΥΧΗΝ', 'ΑΝΕΘΗΚΕΝ', 'ΑΤΡΟΣΩΚΗΣ', 'ΟΞΩΙ'].forEach((rad, j) => { const y = 0.525 - j * 0.082, n = rad.length, B = [0.27, 0.32, 0.325, 0.25][j], st = B / n; [...rad].forEach((c, k) => { for (const [x0, y0, x1, y1] of BOKSTAV[c]) { const p = (x, h) => [-B / 2 + (k + 0.14) * st + x * st * 0.7, y + h * 0.031, bredd(y + h * 0.031) / 2 + 0.0008]; b.stang(p(x0, y0), p(x1, y1), 0.0026, 0x5f5340, PUTS, 4); } }); })); // raderna läses på bilden hos Encyclopædia Iranica
    b.klar(fig, 0.2);
    const g = new THREE.Group(); g.position.set(0, 0.773, 0.02); g.scale.setScalar(0.44); fig.add(g);
    const h = hallning({ hoft: [[-0.08, 0.74, 0], [0.07, 0.74, 0]], kna: [[-0.085, 0.41, 0.03], [0.085, 0.41, 0.03]], vrist: [[-0.075, 0.065, -0.01], [0.075, 0.065, -0.01]], ta: [[-0.095, 0.024, 0.12], [0.095, 0.024, 0.12]], bage: [[-0.27, 0.98, 0.08], [0.27, 0.98, 0.08]], hand: [[-0.095, 1.17, 0.22], [0.095, 1.17, 0.22]] });
    yield* skulpt(g, { fri: true, steg: 0.0145, former: [...manniska(h, { tjock: { lar: 0.026, vad: 0.018, overarm: 0.018, underarm: 0.012, fot: 0.004 } }), kedja([[0, 0.84, 0.07, 0.135, 1.12], [0, 0.95, 0.06, 0.118, 1.2], [0, 1.06, 0.02, 0.1, 1.35]], { k: 0.05 }), kedja([[0, 1.31, 0.0, 0.092, 1], [0, 1.35, -0.005, 0.088, 1]], { k: 0.02 }), ...par(d => [lem([[d * 0.05, 1.29, 0.075], [d * 0.055, 1.2, 0.085], [d * 0.03, 1.12, 0.09]], 0.034, 'har', 0.018, 0.02), klot(d * 0.09, 1.33, -0.01, 0.022, 'kropp'), klot(d * 0.033, 1.335, 0.082, 0.012, 'mork', 1.2, 0.004)]), klot(0, 1.305, 0.095, 0.021, 'kropp', 1.2), kedja([[0, 1.22, 0.075, 0.045, 1.3], [0, 1.14, 0.09, 0.028, 1.2]], { k: 0.02, del: 'har' }), plagg([[1.36, 0.1, 0.098, 0, -0.008], [1.395, 0.1, 0.098, 0, -0.008]], { k: 0.015, del: 'har' })],
      farger: { kropp: q => ton(0x7a5634, 0.82 + 0.36 * brus(q.x * 18, q.y * 18, q.z * 18)), har: 0x5e4229, mork: 0x32241a }, foremal(f) { for (const d of [-1, 1]) f.stav([d * 0.012, 1.262, 0.115], [d * 0.13, 1.08, 0.36], 0.0165, 0x8f6a40, 0.02); } });
  },
  // Ifá: bricka för spådom med Eshus ansikte på kanten, vit lera i mitten, sexton palmnötter och en klubba att slå med
  *'divination-tray'(fig) {
    const R = 0.44, IN = 0.72, L = [], st = (l, r = 0.012, h = 0.013) => L.push([l, r, h]), pol = (v, q) => [Math.sin(v) * q, Math.cos(v) * q];
    for (const q of [IN + 0.015, 0.975]) st(Array.from({ length: 73 }, (_, k) => pol(k / 72 * TV, q)), 0.013, 0.012);
    for (let f = 0; f < 8; f++) { const v0 = 0.36 + f * (TV - 0.72) / 8, v1 = 0.36 + (f + 1) * (TV - 0.72) / 8; st([pol(v0, IN + 0.03), pol(v0, 0.96)], 0.013); st([pol(v1, IN + 0.03), pol(v1, 0.96)], 0.013); const m = 4; for (let k = 0; k < m; k++) { const [a, c] = [k, k + 1].map(q => v0 + (v1 - v0) * (0.06 + 0.88 * q / m)); if (f % 2) { st([pol(a, 0.77), pol(c, 0.93)], 0.014); st([pol(a, 0.93), pol(c, 0.77)], 0.014); } else st([pol(a, 0.775), pol((a + c) / 2, 0.925), pol(c, 0.775)], 0.016); } } // kantens mönster: vald form
    const A = 0.835, ansikte = (x, y) => { const X = x / 0.2, Y = (y - A) / 0.165, q = Math.hypot(X, Y), g = (d, b) => Math.exp(-((d / b) ** 2)); let h = q < 1 ? 0.04 * Math.sqrt(1 - q * q * 0.92) : 0; // Eshu: pannan utåt, hakan in mot mitten
      h += 0.03 * Math.exp(-((X / 0.13) ** 2) - ((Y + 0.06) / 0.34) ** 2); for (const d of [-1, 1]) { const e = Math.hypot((X - d * 0.42) / 0.27, (Y - 0.2) / 0.17); h += 0.026 * Math.exp(-(e ** 4)) - 0.018 * g(e, 0.34) + 0.02 * g(streck(X, Y, [[d * 0.16, 0.44], [d * 0.44, 0.54], [d * 0.72, 0.4]]), 0.07) + (q < 1.15 ? 0.022 * g(Math.hypot((X - d * 0.98) / 0.13, Y / 0.24), 0.8) : 0); } return h + 0.022 * g(streck(X, Y, [[-0.26, -0.46], [0.26, -0.46]]), 0.075) + 0.022 * g(streck(X, Y, [[-0.24, -0.68], [0.24, -0.68]]), 0.075); };
    const LUT = 1.02, g = new THREE.Group(); g.rotation.x = LUT; g.position.set(0, 0.018, -0.02); fig.add(g); const bricka = new THREE.Group(); bricka.position.z = -R; g.add(bricka); const minne = new Map(), upp = (x, y, h) => { const z = -R - y * R; return [x * R, 0.018 + h * Math.cos(LUT) - z * Math.sin(LUT), -0.02 + h * Math.sin(LUT) + z * Math.cos(LUT)]; };
    const P = (u, v) => { const w = u * TV - 0.42 * Math.sin(u * TV), k = v * 100, q = k < 24 ? k / 24 * 0.69 : k < 86 ? 0.69 + (k - 24) / 62 * 0.31 : k < 92 ? 1 : 1 - (k - 92) / 8, x = Math.sin(w) * q, y = Math.cos(w) * q; let h = q > IN ? 0.03 : 0.012 + 0.018 * klamp((q - IN + 0.02) / 0.02), f = q <= IN - 0.02 ? 'vit' : 'tra', m = 0;
      if (k < 86) { if (q > IN && !(Math.abs(x) < 0.25 && y > 0.6)) for (const [l, r, hh] of L) { const s = streck(x, y, l) / r; if (s < 2) { m = Math.max(m, Math.exp(-(s ** 4))); h = Math.max(h, 0.03 + hh * Math.exp(-(s ** 4))); } } const a = y > 0.6 && Math.abs(x) < 0.3 ? ansikte(x, y) : 0; if (a > 0.013) { h = Math.max(h, 0.026 + a); f = 'ansikte'; m = klamp((a - 0.02) * 24, -0.6); } } else h = k < 92 ? 0.03 * (1 - (k - 86) / 6) : 0; minne.set(`${u},${v}`, [f, m]); return [x * R, h, y * -R]; };
    relief(bricka, P, 256, 100, (u, v, [x, y, z]) => { const [f, m] = minne.get(`${u},${v}`), n = brus(x * 40, y * 40, z * 40), a = hex({ vit: 0xd6d0c0, tra: 0x5f4029, ansikte: 0x74502f }[f]); return a.map(q => Math.min(1, q * (f === 'vit' ? 0.88 + 0.2 * n : (0.74 + 0.3 * n) * (1 + 0.5 * m)))); }, { roughness: 0.62 });
    yield* skulpt(fig, { fri: true, steg: 0.0078, former: Array.from({ length: 16 }, (_, k) => { const x = -0.36 + (k % 6) * 0.066 + 0.008 * brus(k * 3, 1, 1), z = 0.12 + Math.floor(k / 6) * 0.066 + 0.008 * brus(k, 5, 2), v = k * 1.7; return kedja([[x - Math.cos(v) * 0.009, 0.019, z - Math.sin(v) * 0.009, 0.0185], [x + Math.cos(v) * 0.009, 0.018, z + Math.sin(v) * 0.009, 0.0165]], { k: 0.002, del: 'not' }); }), farger: { not: q => ton(0x4a3324, 0.8 + 0.5 * brus(q.x * 60, q.y * 60, q.z * 60)) },
      foremal(b) {
        const a = [0.1, 0.024, 0.26], c = [0.42, 0.02, 0.13], p = t => a.map((q, i) => q + (c[i] - q) * t); b.stav(p(0), p(0.42), 0.023, 0xb9a783, 0.015).stav(p(0.42), p(1), 0.014, 0xb9a783, 0.004); for (const t of [0.02, 0.14, 0.27, 0.4]) b.stav(p(t), p(t + 0.035), 0.026 - t * 0.02, 0x9c8a66); // klubban
        for (const [k, tecken] of [[1, 2, 1, 1], [2, 1, 1, 2]].entries()) tecken.forEach((n, j) => { for (let q = 0; q < n; q++) b.lagg(new THREE.BoxGeometry(0.014, 0.003, 0.058), 0x8a6d4c, { pos: upp(-0.15 + k * 0.3 + (n > 1 ? (q - 0.5) * 0.085 : 0), 0.29 - j * 0.19, 0.0125), rot: [LUT, 0, 0] }); }); // streck i den vita leran: ett exempel
        for (const d of [-1, 1]) b.stav([d * 0.16, 0.012, -0.47], [d * 0.1, 0.5, -0.35], 0.012, LADER); b.stav([-0.16, 0.012, -0.47], [0.16, 0.012, -0.47], 0.012, LADER); // stödet bakom brickan är valt, så att mönstret syns
      } });
  },
};

/** Krigartyper: raden i provmärkningen säger vad figuren visar (prova.figurer.type.<form> i data/ui/). */
export const krigare3 = {
  // Tjuktjerna: rustning av band av sälskinn, som går att fälla ihop, och en vingliknande sköld över ena axeln
  'hide-hoop-warrior'(fig) {
    const h = hallning({ bage: [[-0.25, 0.94, 0.02], [0.245, 0.96, -0.02]], hand: [[-0.27, 0.9, 0.24], [0.27, 1.02, 0.1]] }), N = 11, Y0 = 0.42, Y1 = 1.09, B = (Y1 - Y0) / N, PALS = q => ton(0x6d5440, 0.74 + 0.5 * brus(q.x * 70, q.y * 26, q.z * 70));
    return skulpt(fig, { former: [
      ...manniska(h, { delar: { bal: 'pals', overarm: 'pals', underarm: 'pals', lar: 'pals', vad: 'pals', fot: 'sko' }, tjock: { overarm: 0.022, underarm: 0.018, lar: 0.014, vad: 0.016, fot: 0.002 } }), ...[0, 1].map(i => klot(...h.hand[i], 0.035, 'pals')),
      plagg([[Y0, 0.232, 0.2, 0.01, 0.014], [0.6, 0.206, 0.176, 0.008, 0.01], [0.8, 0.176, 0.146, 0.004, 0.006], [0.96, 0.152, 0.124], [Y1, 0.13, 0.106]], { ring: { hojd: B, djup: 0.015 }, k: 0.003, del: 'band' }), platta([0.105, 0.075, 0.011], { r: 0.012, k: 0.003, pos: [0, 1.085, 0.118], rot: [-0.12, 0, 0], del: 'platta' }),
      plagg([[1.1, 0.115, 0.092], [1.17, 0.088, 0.08], [1.215, 0.082, 0.082]], { k: 0.012, del: 'pals' }), plagg([[1.29, 0.086, 0.094, 0, -0.016], [1.35, 0.09, 0.098, 0, -0.012], [1.405, 0.062, 0.068, 0, -0.01], [1.42, 0.03, 0.034, 0, -0.01]], { k: 0.012, del: 'mossa' }), kedja([[0, 1.245, 0.052, 0.034, 1.1], [0, 1.3, 0.056, 0.036, 1.15]], { k: 0.008, del: 'kropp' }),
    ], farger: { pals: PALS, mossa: q => ton(0x4f3d30, 0.76 + 0.5 * brus(q.x * 70, q.y * 40, q.z * 70)), sko: LADER, platta: q => ton(0xa58c68, 0.86 + 0.2 * brus(q.x * 30, q.y * 30, q.z * 30)),
      band: q => { const t = (q.y - Y0) / B, k = Math.floor(t), v = Math.atan2(q.x / 1.15, q.z), snore = Math.abs(((v / TV * 10 + 10.25) % 1) - 0.5) < 0.045; return ton(k === 3 || k === 7 ? 0x6b4a33 : 0xcabd9f, (snore ? 0.52 : 1) * (t % 1 < 0.13 ? 0.6 : 1) * (0.88 + 0.18 * brus(q.x * 26, q.y * 50, q.z * 26))); } },
      foremal(b) {
        // Vingen: fyra styva skivor bredvid varandra, från ryggens mitt ut över vänster arm
        let p = [-0.05, -0.15], v = 0.12; for (let k = 0; k < 4; k++) { const w = 0.115, c = [p[0] + Math.cos(v) * w / 2, p[1] + Math.sin(v) * w / 2], H = [0.6, 0.64, 0.62, 0.55][k], y = 0.8 + H / 2 + [0.02, 0, 0, 0.02][k]; b.lagg(new THREE.BoxGeometry(w - 0.005, H, 0.013, 1, 9), (x, yy) => (Math.abs(yy) > H * 0.42 ? 0x6b4a33 : 0xcabd9f), { pos: [c[0], y, c[1]], rot: [0, -v, 0] }); for (const q of [-0.3, 0, 0.3]) for (const s of [-1, 1]) b.stav([c[0] - Math.cos(v) * w * 0.46 - Math.sin(v) * s * 0.008, y + q * H, c[1] - Math.sin(v) * w * 0.46 + Math.cos(v) * s * 0.008], [c[0] + Math.cos(v) * w * 0.46 - Math.sin(v) * s * 0.008, y + q * H, c[1] + Math.sin(v) * w * 0.46 + Math.cos(v) * s * 0.008], 0.004, 0x5a4532); p = [p[0] + Math.cos(v) * w, p[1] + Math.sin(v) * w]; v += 0.2; }
        let f = null; const H = h.hand[0], l = 0.4; for (let i = 0; i <= 20; i++) { const t = i / 10 - 1, a = Math.abs(t), u = 0.13 * a ** 1.7 - (a > 0.82 ? (a - 0.82) * 0.5 : 0), q = [H[0] - 0.012 + u * 0.8, H[1] + t * l, H[2] + 0.016 - u * 0.4]; if (f) b.stav(f, q, 0.012, 0x6a4d31); f = q; } b.stav([H[0] + 0.062, H[1] - l * 0.82, H[2] - 0.021], [H[0] + 0.062, H[1] + l * 0.82, H[2] - 0.021], 0.0032, 0xd0c5a6); // bågen, med sträng av sena
      } });
  },
  // Qin Liangyus trupper: soldat med pik på vitt skaft, hjälm och sköld av rotting. Krok och ring på piken nämns bara i den ena källan
  'white-shaft-spearman'(fig) {
    const h = hallning({ kna: [[-0.1, 0.41, 0.03], [0.12, 0.42, 0.06]], vrist: [[-0.115, 0.065, -0.01], [0.15, 0.065, 0.01]], ta: [[-0.15, 0.024, 0.125], [0.21, 0.024, 0.13]], bage: [[-0.25, 0.93, 0.03], [0.225, 0.91, 0.05]], hand: [[-0.25, 0.97, 0.23], [0.19, 0.86, 0.22]] }), ROCK = 0x4f5d6b, ROTTING = 0xa58a58, flata = (t, v) => ton(ROTTING, 0.72 + 0.34 * Math.abs(Math.sin(t)) * (0.6 + 0.4 * Math.sin(v)));
    return skulpt(fig, { former: [
      ...manniska(h, { delar: { bal: 'rock', overarm: 'rock', underarm: 'rock', lar: 'byxa', vad: 'linda', fot: 'sko' }, tjock: { overarm: 0.019, underarm: 0.014, lar: 0.018, vad: 0.008, fot: 0.004 } }), ...[0, 1].map(i => klot(...h.hand[i], 0.032, 'kropp')),
      plagg([[0.53, 0.194, 0.158, 0.008, 0.014], [0.7, 0.16, 0.131, 0.004, 0.008], [0.85, 0.126, 0.1]], { veck: { n: 8, djup: 0.01, fas: 1 }, del: 'rock' }), plagg([[0.84, 0.127, 0.101], [0.98, 0.144, 0.107, 0, 0.004], [1.09, 0.136, 0.092], [1.17, 0.07, 0.06]], { veck: { n: 7, djup: 0.004 }, k: 0.014, del: 'rock' }), plagg([[0.826, 0.134, 0.107], [0.872, 0.134, 0.107]], { del: 'skarp' }), kedja([[0.05, 0.84, 0.112, 0.016], [0.062, 0.7, 0.142, 0.014], [0.058, 0.6, 0.152, 0.018]], { k: 0.006, del: 'skarp' }),
      plagg([[1.312, 0.138, 0.144, 0, 0.004], [1.328, 0.13, 0.136, 0, 0.003], [1.35, 0.1, 0.107], [1.4, 0.085, 0.092], [1.44, 0.055, 0.06], [1.462, 0.014, 0.015]], { k: 0.004, del: 'hjalm' }), kedja([[0, 1.245, 0.052, 0.034, 1.1], [0, 1.3, 0.054, 0.036, 1.15]], { k: 0.008, del: 'kropp' }), ...par(d => lem([[d * 0.072, 1.32, 0.03], [d * 0.05, 1.235, 0.055], [0, 1.212, 0.062]], 0.006, 'skarp', 0.006, 0.003)),
    ], farger: { rock: ROCK, byxa: 0x5d5348, linda: 0xa39a86, sko: 0x3a332d, skarp: 0x8a4a3c, hjalm: q => { const r = Math.hypot(q.x, q.z); return flata(r * 210 + q.y * 90, Math.atan2(q.x, q.z) * 26); } },
      foremal(b) {
        const [x, , z] = h.hand[0], p = y => [x + (y - 0.97) * 0.05, y, z + 0.004]; b.stav(p(0.075), p(1.33), 0.0135, 0xddd8ca, 0.0125).stav(p(1.27), p(1.345), 0.018, JARN_MORK, 0.015); // vitt skaft
        b.blad([[0, 0.2], [0.024, 0.12], [0.02, 0.03], [0.012, 0], [-0.012, 0], [-0.02, 0.03], [-0.024, 0.12]], 0.012, JARN, { pos: p(1.335), rot: [0, 0, -0.05] }, 0.004); { let f = null; for (let i = 0; i <= 10; i++) { const v = i / 10 * 2.7, q = [p(1.33)[0] - 0.012 - Math.sin(v) * 0.062, 1.36 + (1 - Math.cos(v)) * -0.032 + 0.012, z]; if (f) b.stav(f, q, 0.0085 - i * 0.0005, JARN); f = q; } } // kroken
        b.lagg(new THREE.TorusGeometry(0.032, 0.0075, 6, 18), JARN_MORK, { pos: [p(0.04)[0], 0.04, z] }).stav(p(0.068), p(0.11), 0.0165, JARN_MORK);
        const S = { pos: [0.225, 0.8, 0.285], rot: [PI / 2 - 0.08, 0, -0.35] }, R = 0.235, prof = Array.from({ length: 53 }, (_, i) => { const t = i / 52; return new THREE.Vector2(Math.max(0.0001, R * (1 - t)), 0.085 * (1 - (1 - t) ** 2)); }), rgb = ([r, g, c]) => (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(c * 255);
        b.lagg(new THREE.LatheGeometry(prof, 72), (a, y, c) => rgb(flata(Math.hypot(a, c) * 174, Math.atan2(a, c) * 18)), S).lagg(new THREE.TorusGeometry(R, 0.0125, 6, 40).rotateX(PI / 2), 0x7d6238, S); // skölden är flätad i ringar
      } });
  },
};
