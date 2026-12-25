// Provläget Väsen (?prova=vasen, #5019): figurer ur folktro och sägner, skulpterade i kod. Dragen kommer ur källorna i
// docs/beslut/2026-12-25-vasen-prov-5019.md, där det också står vad som är valt. Tolkningar av berättelser, inga avbildningar av människor:
// huvuden har den gemensamma stentonen (js/figurer-skulpt.js) och ingen figur bär ett verkligt folks dräkt. +y upp, +z fram, basen i y = 0.
import { THREE } from './globe.js';
import { kedja, brus } from './jordens-skulptur.js';
import { hex, plagg, platta, skulpt } from './figurer-skulpt.js';
import { gestalt } from './figurer-gestalt.js';
import { ben, pals, par, prick, profil } from './figurer-djur.js';

const { PI, sin, cos } = Math;
const MORKT = 0x2c2520, TRA = 0x6e4f33, ROD = 0xa8402e;
const flackig = (a, b, tat = 14) => q => { const n = brus(q.x * tat, q.y * tat, q.z * tat), u = hex(a), v = hex(b); return u.map((c, i) => c + (v[i] - c) * n); };
/** En båge som reser sig ur marken eller vattnet. */
const puckel = (z, halv, hojd, r, del = 'kropp') => kedja([[0, 0.03, z - halv, r * 0.7], [0, hojd * 0.8, z - halv * 0.5, r], [0, hojd, z, r * 1.08], [0, hojd * 0.8, z + halv * 0.5, r], [0, 0.03, z + halv, r * 0.7]], { k: 0.02, del });

/** Som skulpt(), men flyttad så att den lägsta punkten ligger på marken. */
function* pa(fig, val) {
  yield* skulpt(fig, val);
  const lagst = new THREE.Box3().setFromObject(fig).min.y;
  for (const o of fig.children) if (o.isMesh) o.geometry.translate(0, -lagst, 0);
}

export const vasen = {
  // Loch Ness-odjuret: lång hals och pucklar ur vattnet, som i de moderna berättelserna från 1933 och framåt
  'loch-ness-monster': fig => pa(profil(fig), {
    former: [plagg([[0, 0.26, 0.66], [0.016, 0.25, 0.64]], { k: 0.012, del: 'vatten' }),
      kedja([[0, 0.02, 0.24, 0.1], [0, 0.22, 0.3, 0.085], [0, 0.5, 0.29, 0.06], [0, 0.74, 0.31, 0.05], [0, 0.85, 0.38, 0.05]], { k: 0.03 }),
      kedja([[0, 0.875, 0.38, 0.062, 0.9], [0, 0.865, 0.47, 0.048, 0.95], [0, 0.85, 0.54, 0.034, 1.05]], { k: 0.025 }),
      ...par(d => [prick(d * 0.05, 0.9, 0.42, 0.012), prick(d * 0.018, 0.872, 0.567, 0.006)]),
      puckel(0.0, 0.17, 0.23, 0.085), puckel(-0.3, 0.14, 0.16, 0.07), kedja([[0, 0.02, -0.52, 0.04], [0, 0.12, -0.55, 0.03], [0, 0.17, -0.6, 0.012]], { k: 0.02 })],
    farger: { kropp: flackig(0x3f4a42, 0x6b7565), vatten: flackig(0x4d6a74, 0x86a0a4, 9), mork: MORKT },
  }),

  // Skogstrollet: stort och tungt med lång näsa, svans och en rygg där mossa och små granar växer
  troll: fig => pa(fig, {
    former: [
      kedja([[0, 0.42, -0.02, 0.24, 1.1], [0, 0.62, -0.04, 0.27, 1.12], [0, 0.82, -0.02, 0.22, 1.25]], { k: 0.06 }),
      kedja([[0, 0.94, 0.12, 0.155, 1.05], [0, 0.84, 0.18, 0.13, 1.1]], { k: 0.05, del: 'hud' }),
      kedja([[0, 0.93, 0.26, 0.04], [0, 0.86, 0.38, 0.048], [0, 0.75, 0.43, 0.058], [0, 0.72, 0.43, 0.045]], { k: 0.02, del: 'hud' }),
      kedja([[-0.14, 1.0, 0.22, 0.03], [0, 1.0, 0.27, 0.03], [0.14, 1.0, 0.22, 0.03]], { k: 0.02, del: 'har' }),
      kedja([[-0.09, 0.745, 0.27, 0.012], [0, 0.73, 0.305, 0.012], [0.09, 0.745, 0.27, 0.012]], { k: 0.006, del: 'mork' }),
      ...par(d => [prick(d * 0.075, 0.945, 0.262, 0.021, 'oga'), prick(d * 0.075, 0.943, 0.28, 0.01),
        kedja([[d * 0.15, 0.95, 0.1, 0.035], [d * 0.24, 0.99, 0.06, 0.045, 0.6], [d * 0.3, 1.04, 0.03, 0.01]], { k: 0.02, del: 'hud' }),
        kedja([[d * 0.27, 0.8, 0, 0.09], [d * 0.37, 0.58, 0.05, 0.075], [d * 0.35, 0.34, 0.16, 0.06]], { k: 0.04 }),
        kedja([[d * 0.35, 0.33, 0.17, 0.062], [d * 0.34, 0.24, 0.2, 0.062]], { k: 0.02, del: 'hud' }), ...[-1, 0, 1].map(i => kedja([[d * 0.34 + i * 0.035, 0.23, 0.22, 0.024], [d * 0.34 + i * 0.04, 0.16, 0.24, 0.018]], { k: 0.01, del: 'hud' })),
        kedja([[d * 0.13, 0.4, 0, 0.12], [d * 0.16, 0.2, 0.05, 0.09], [d * 0.16, 0.07, 0.03, 0.08]], { k: 0.04 }),
        kedja([[d * 0.16, 0.06, 0.03, 0.06, 1.1], [d * 0.18, 0.055, 0.17, 0.055, 1.35]], { k: 0.02, del: 'hud' }),
        kedja([[d * 0.1, 1.07, 0.02, 0.08], [d * 0.17, 0.95, -0.04, 0.07], [d * 0.19, 0.78, -0.06, 0.03]], { k: 0.03, del: 'har' })]),
      kedja([[0, 1.05, 0.12, 0.11, 1.2], [0, 1.03, 0, 0.13, 1.1], [0, 0.85, -0.14, 0.12, 1.2]], { k: 0.03, del: 'har' }),
      kedja([[0, 0.4, -0.22, 0.045], [0.1, 0.2, -0.36, 0.028], [0.26, 0.12, -0.36, 0.022], [0.36, 0.2, -0.33, 0.02]], { k: 0.02 }), kedja([[0.35, 0.19, -0.33, 0.03], [0.41, 0.28, -0.32, 0.045], [0.43, 0.36, -0.31, 0.008]], { k: 0.01, del: 'har' })],
    farger: { kropp: flackig(0x4d5238, 0x7a7350, 11), hud: flackig(0x7b7462, 0x958c76, 12), har: q => hex(0x3d3a27).map(v => v * (0.7 + 0.7 * brus(q.x * 40, q.y * 9, q.z * 40))), oga: 0xd8cf9c, mork: MORKT },
    foremal(b) { for (const [x, y, z, h] of [[-0.12, 0.98, -0.12, 0.26], [0.1, 1.0, -0.15, 0.2], [-0.01, 0.9, -0.24, 0.17]]) { b.stav([x, y - 0.05, z], [x, y + h * 0.4, z], 0.01, TRA); for (let i = 0; i < 4; i++) b.lagg(new THREE.ConeGeometry(h * (0.3 - i * 0.06), h * 0.36, 9), 0x3f5a3a, { pos: [x, y + h * (0.3 + i * 0.2), z] }); } },
  }),

  // Näcken som uppteckningarna beskriver honom: gammal gubbe med långt grönt hår och skägg, grå kläder och röd luva, med fiol på en sten i vattnet
  nacken: fig => pa(fig, {
    former: [plagg([[0, 0.5, 0.42], [0.016, 0.48, 0.4]], { k: 0.012, del: 'vatten' }),
      kedja([[-0.12, 0.13, -0.08, 0.2, 1.1], [0.1, 0.15, -0.06, 0.21, 1.15]], { k: 0.05, del: 'sten' }),
      ...gestalt({ hoft: [0, 0.44, -0.04], brost: [0, 0.8, 0], huvud: [0, 0.98, 0.04], blick: [0.35, -0.2, 0.9], grov: 1.15, delar: { bal: 'tyg', ben: 'byxa', fot: 'byxa', arm: 'tyg' },
        ben: [[[-0.12, 0.42, 0.28], [-0.13, 0.08, 0.27]], [[0.13, 0.4, 0.27], [0.15, 0.08, 0.3]]], arm: [[[-0.24, 0.62, 0.14], [-0.02, 0.72, 0.3]], [[0.22, 0.66, 0.14], [0.36, 0.8, 0.3]]] }),
      plagg([[0.4, 0.15, 0.13, 0, -0.03], [0.6, 0.145, 0.11, 0, -0.01], [0.82, 0.16, 0.09, 0, 0]], { veck: { n: 9, djup: 0.012 }, k: 0.02, del: 'tyg' }),
      kedja([[0.012, 0.95, 0.1, 0.045, 1.2], [0.0, 0.84, 0.13, 0.05, 1.3], [-0.02, 0.7, 0.13, 0.035, 1.3], [-0.03, 0.6, 0.13, 0.01]], { k: 0.012, del: 'har' }),
      ...par(d => kedja([[d * 0.05, 1.01, 0.0, 0.045], [d * 0.09, 0.9, -0.03, 0.045], [d * 0.12, 0.74, -0.05, 0.04], [d * 0.13, 0.58, -0.07, 0.012]], { k: 0.02, del: 'har' })), kedja([[0, 1.0, -0.03, 0.065], [0, 0.8, -0.1, 0.075, 1.3], [0, 0.6, -0.15, 0.03, 1.6]], { k: 0.03, del: 'har' }),
      kedja([[0, 1.035, 0.025, 0.074], [0, 1.1, 0, 0.055], [-0.02, 1.17, -0.05, 0.03], [-0.04, 1.17, -0.1, 0.014]], { k: 0.008, del: 'luva' })],
    farger: { tyg: 0x7d7d76, byxa: 0x5f605c, har: q => hex(0x5d7d56).map(v => v * (0.75 + 0.55 * brus(q.x * 45, q.y * 8, q.z * 45))), luva: ROD, sten: flackig(0x77736a, 0x99958a), vatten: flackig(0x43606a, 0x7f9aa0, 9) },
    foremal(b) { // fiolen under hakan, halsen ut mot vänster hand, och stråken i höger
      const fiol = { pos: [0.15, 0.85, 0.17], rot: [-1.2, 0.15, 1.95] };
      b.blad(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * PI; return [sin(a) * (0.058 + 0.014 * cos(2 * a) - 0.012 * cos(a)), -cos(a) * 0.115]; }), 0.034, 0x8a4f2a, fiol);
      b.stav([0.2, 0.86, 0.2], [0.42, 0.84, 0.31], 0.011, 0x3a2a1c).stav([-0.06, 0.71, 0.31], [0.3, 1.0, 0.27], 0.006, 0x4a3522);
    },
  }),

  // Gårdstomten: liten gubbe i grova grå arbetskläder med röd toppluva och skägg, och grötskålen med smörklick
  'farm-tomte': fig => pa(fig, {
    former: [
      ...gestalt({ hoft: [0, 0.36, 0], brost: [0, 0.66, 0], huvud: [0, 0.86, 0.02], grov: 1.45, s: 1, delar: { bal: 'tyg', ben: 'byxa', fot: 'sko', arm: 'tyg' }, ben: [[[-0.1, 0.2, 0.02], [-0.11, 0.08, 0]], [[0.1, 0.2, 0.02], [0.11, 0.08, 0]]], arm: [[[-0.26, 0.5, 0.04], [-0.2, 0.42, 0.2]], [[0.26, 0.5, 0.04], [0.27, 0.36, 0.16]]] }),
      plagg([[0.24, 0.19, 0.16], [0.42, 0.165, 0.14], [0.7, 0.15, 0.1]], { veck: { n: 8, djup: 0.012 }, k: 0.02, del: 'tyg' }), plagg([[0.4, 0.18, 0.155], [0.44, 0.18, 0.155]], { k: 0.004, del: 'mork' }),
      kedja([[0, 0.83, 0.085, 0.055, 1.35], [0, 0.72, 0.13, 0.07, 1.3], [0, 0.58, 0.16, 0.045, 1.2], [0, 0.48, 0.17, 0.01]], { k: 0.012, del: 'skagg' }), kedja([[-0.06, 0.845, 0.1, 0.014], [0, 0.852, 0.115, 0.022], [0.06, 0.845, 0.1, 0.014]], { k: 0.01, del: 'skagg' }),
      ...par(d => [kedja([[d * 0.06, 0.93, 0.0, 0.04], [d * 0.075, 0.84, 0.0, 0.035]], { k: 0.015, del: 'skagg' }), prick(d * 0.028, 0.885, 0.085, 0.008)]),
      kedja([[0, 0.93, 0.01, 0.088], [0, 1.02, 0, 0.066], [0.02, 1.13, -0.03, 0.035], [0.06, 1.2, -0.06, 0.01]], { k: 0.008, del: 'luva' })],
    farger: { tyg: 0x75736b, byxa: 0x55514a, sko: 0x4a3725, skagg: q => hex(0xcfcabb).map(v => v * (0.78 + 0.35 * brus(q.x * 50, q.y * 10, q.z * 50))), luva: ROD, mork: MORKT },
    foremal(b) { b.lagg(new THREE.LatheGeometry([[0.001, 0], [0.06, 0], [0.1, 0.05], [0.11, 0.085], [0.1, 0.085], [0.09, 0.07], [0.001, 0.078]].map(p => new THREE.Vector2(...p)), 26), (x, y, z) => (Math.hypot(x, z) < 0.095 && y > 0.06 ? 0xe6dcc0 : 0x8a6340), { pos: [0.33, 0, 0.27] }).lagg(new THREE.SphereGeometry(0.025, 12, 8), 0xe3bd55, { pos: [0.33, 0.08, 0.27], skala: [1, 0.5, 1] }); },
  }),

  // Kappa: vattenväsen med sköld på ryggen, näbb, simhud och en skål med vatten på hjässan, och en gurka i handen
  kappa: fig => pa(fig, {
    former: [
      ...gestalt({ hoft: [0, 0.42, 0], brost: [0, 0.76, 0.02], huvud: null, grov: 1.12, ben: [[[-0.13, 0.25, 0.1], [-0.12, 0.06, 0.0]], [[0.13, 0.25, 0.1], [0.12, 0.06, 0.0]]], arm: [[[-0.25, 0.6, 0.05], [-0.22, 0.52, 0.24]], [[0.25, 0.58, 0.02], [0.3, 0.38, 0.1]]] }),
      kedja([[0, 0.78, 0.02, 0.06], [0, 0.93, 0.04, 0.115, 1.05], [0, 0.97, 0.03, 0.11, 1.05]], { k: 0.03 }),
      kedja([[0, 0.92, 0.13, 0.05, 1.3], [0, 0.895, 0.2, 0.035, 1.2], [0, 0.87, 0.24, 0.012]], { k: 0.015, del: 'nabb' }), ...par(d => [prick(d * 0.052, 0.985, 0.125, 0.02, 'oga'), prick(d * 0.055, 0.985, 0.142, 0.01)]),
      kedja([[0, 0.72, -0.08, 0.17, 1.05], [0, 0.55, -0.09, 0.19, 1.05], [0, 0.42, -0.07, 0.14, 1.05]], { k: 0.012, del: 'skold' }), kedja([[0, 0.7, 0.05, 0.1, 1.2], [0, 0.5, 0.05, 0.11, 1.15]], { k: 0.02, del: 'buk' }),
      plagg([[1.045, 0.075, 0.075, 0, 0.03], [1.075, 0.095, 0.095, 0, 0.03]], { k: 0.01, del: 'skal' }), plagg([[1.074, 0.08, 0.08, 0, 0.03], [1.08, 0.08, 0.08, 0, 0.03]], { k: 0.001, del: 'vatten' }),
      ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 4.6 + PI, x = sin(a), z = cos(a); return kedja([[x * 0.09, 1.04, 0.03 + z * 0.09, 0.022], [x * 0.13, 0.97, 0.03 + z * 0.13, 0.024], [x * 0.145, 0.88, 0.03 + z * 0.14, 0.008]], { k: 0.008, del: 'har' }); }),
      ...par(d => [-1, 0, 1].map(i => kedja([[d * 0.12, 0.03, 0.06, 0.028], [d * 0.13 + i * 0.05, 0.02, 0.2, 0.02]], { k: 0.02 })))],
    farger: { kropp: flackig(0x5e7c58, 0x86a070), buk: 0xb9b487, skold: q => hex(0x5b4a30).map(v => v * ((sin(q.y * 42) > 0.93 || sin(q.x * 34 + 1.57) > 0.95) ? 0.62 : 0.9 + 0.3 * brus(q.x * 20, q.y * 20, q.z * 20))), nabb: 0xb39a55, har: 0x35302a, skal: 0x9fae8d, vatten: 0x9cc2cc, oga: 0xe0d9b4, mork: MORKT },
    foremal(b) { b.lagg(new THREE.CapsuleGeometry(0.026, 0.17, 6, 14), 0x4f7a3a, { pos: [-0.21, 0.55, 0.27], rot: [0.3, 0, 0.5] }); },
  }),

  // Ananse, spindeln, med krukan där han ville gömma all visdom
  'ananse-spider': fig => pa(profil(fig), {
    former: [kedja([[0, 0.4, -0.3, 0.16, 1.02], [0, 0.44, -0.16, 0.19, 1.02], [0, 0.4, -0.02, 0.12]], { k: 0.03 }), kedja([[0, 0.36, 0.1, 0.12, 1.1], [0, 0.37, 0.2, 0.1, 1.1]], { k: 0.03, del: 'fram' }),
      ...par(d => [prick(d * 0.035, 0.43, 0.28, 0.02), prick(d * 0.075, 0.41, 0.262, 0.013), kedja([[d * 0.03, 0.32, 0.28, 0.028], [d * 0.035, 0.24, 0.31, 0.012]], { k: 0.01, del: 'fram' }),
        ...[[0.95, 0.62], [0.35, 0.56], [-0.3, 0.56], [-0.95, 0.64]].map(([v, l]) => { const x = q => d * (0.08 + cos(v) * l * q), z = q => 0.11 + sin(v) * l * q; return kedja([[x(0), 0.35, z(0), 0.03], [x(0.4), 0.6, z(0.4), 0.026], [x(0.55), 0.6, z(0.55), 0.024], [x(0.88), 0.2, z(0.88), 0.018], [x(1), 0.012, z(1), 0.011]], { k: 0.012, del: 'ben' }); })])],
    farger: { kropp: q => hex((sin(q.z * 40) > 0.55 && q.y > 0.42) ? 0xc79a3e : 0x4a372a), fram: pals(0x54402f, 0.3, 40), ben: q => hex(sin(Math.hypot(q.x, q.z) * 48) > 0.5 ? 0xb58a3a : 0x3e2f25), mork: 0x15110e },
    foremal(b) { b.lagg(new THREE.LatheGeometry([[0.001, 0], [0.09, 0.02], [0.155, 0.1], [0.16, 0.16], [0.11, 0.24], [0.085, 0.27], [0.11, 0.31], [0.1, 0.31], [0.075, 0.27], [0.001, 0.26]].map(p => new THREE.Vector2(...p)), 32), (x, y) => (y > 0.1 && y < 0.17 && Math.round(y * 90) % 3 === 0 ? 0x6e3d26 : 0xa2603c), { pos: [0, 0.6, -0.17] }); },
  }),

  // Curupira: liten skogsväktare med eldrött hår och fötterna bakåt. Hårig kropp, som i en av varianterna, så att figuren inte liknar en människa ur ett verkligt folk
  curupira: fig => pa(fig, {
    former: [
      ...gestalt({ hoft: [0, 0.5, 0], brost: [0, 0.8, 0.01], huvud: [0, 0.98, 0.02], s: 0.94, grov: 1.12, delar: { huvud: 'hud', hand: 'hud', fot: 'hud' }, ben: [[[-0.1, 0.29, 0.04], [-0.12, 0.07, 0.03], [-0.13, 0.03, -0.14]], [[0.1, 0.29, 0.04], [0.12, 0.07, 0.03], [0.13, 0.03, -0.14]]], arm: [[[-0.23, 0.63, 0.0], [-0.19, 0.52, 0.12]], [[0.21, 0.6, -0.01], [0.15, 0.47, 0.1]]] }),
      ...par(d => prick(d * 0.026, 1.0, 0.084, 0.009)),
      ...Array.from({ length: 17 }, (_, i) => { const a = i / 17 * 2 * PI, x = sin(a), z = cos(a), h = 1 - 0.35 * z; return kedja([[x * 0.035, 1.045, z * 0.03, 0.036], [x * 0.085, 1.09 + 0.05 * h, z * 0.075 - 0.01, 0.026], [x * 0.12, 1.16 + 0.07 * h + 0.03 * (i % 2), z * 0.09 - 0.03, 0.005]], { k: 0.014, del: 'har' }); }),
      ...par(d => kedja([[d * 0.05, 1.05, -0.02, 0.04], [d * 0.075, 0.97, -0.04, 0.034], [d * 0.08, 0.9, -0.05, 0.01]], { k: 0.015, del: 'har' })),
      ...par(d => [0, 1, 2, 3].map(i => kedja([[d * (0.1 + 0.008 * i), 0.76 - i * 0.075, 0.02, 0.05], [d * (0.125 + 0.004 * i), 0.7 - i * 0.075, 0.03, 0.012]], { k: 0.03 }))), kedja([[0, 0.52, 0, 0.12, 1.1], [0, 0.44, 0.01, 0.075, 1.4]], { k: 0.03 })],
    farger: { har: q => { const t = Math.max(0, Math.min(1, (q.y - 1) / 0.25)), n = 0.85 + 0.3 * brus(q.x * 40, q.y * 10, q.z * 40); return [0.74 + 0.16 * t, 0.2 + 0.3 * t, 0.1].map(v => v * n); }, kropp: pals(0x6f5a3a, 0.45, 42), hud: 0x9a8d74, mork: MORKT },
  }),

  // Simorg: den väldiga fågeln med breda vingar och lång stjärt, vid boet på klippan
  simorg: fig => pa(fig, {
    former: [plagg([[0, 0.25, 0.22], [0.09, 0.2, 0.16, 0.01], [0.2, 0.15, 0.13, -0.01], [0.27, 0.1, 0.1]], { k: 0.03, del: 'klippa' }),
      kedja([[0, 0.42, -0.06, 0.09, 1.05], [0, 0.56, 0.0, 0.125, 1.02], [0, 0.72, 0.05, 0.09], [0, 0.86, 0.07, 0.05], [0, 0.96, 0.1, 0.05]], { k: 0.03 }), kedja([[0, 0.985, 0.11, 0.058], [0, 0.975, 0.16, 0.04]], { k: 0.02 }),
      kedja([[0, 0.98, 0.19, 0.03], [0, 0.965, 0.245, 0.02], [0, 0.925, 0.265, 0.006]], { k: 0.008, del: 'nabb' }), ...par(d => prick(d * 0.044, 1.0, 0.155, 0.01)),
      ...[-1, 0, 1].map(i => kedja([[i * 0.01, 1.03, 0.08, 0.018], [i * 0.04, 1.12, 0.04, 0.012], [i * 0.075, 1.18, -0.02, 0.018]], { k: 0.008, del: 'guld' })),
      ...par(d => [kedja([[d * 0.05, 0.42, 0, 0.045], [d * 0.055, 0.32, 0.03, 0.024], [d * 0.055, 0.27, 0.05, 0.022]], { k: 0.02, del: 'nabb' }),
        kedja([[d * 0.08, 0.7, 0.02, 0.06], [d * 0.3, 0.86, -0.02, 0.05], [d * 0.48, 0.96, -0.06, 0.03]], { k: 0.03 }),
        ...Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 0.12 + 0.38 * t, y = 0.72 + 0.24 * t, l = 0.26 + 0.12 * sin(t * PI) + 0.05 * t, v = -PI / 2 + 0.15 + t * 0.95; return kedja([[d * x, y, -0.03, 0.03], [d * (x + cos(v) * l * 0.6), y + sin(v) * l * 0.6, -0.05, 0.032], [d * (x + cos(v) * l), y + sin(v) * l, -0.07, 0.01]], { k: 0.006, del: i % 2 ? 'vinge' : 'guld' }); })]),
      ...[-2, -1, 0, 1, 2].map(i => kedja([[i * 0.02, 0.42, -0.1, 0.035], [i * 0.07, 0.3, -0.28, 0.036], [i * 0.13, 0.22, -0.46, 0.03], [i * 0.17, 0.3, -0.6, 0.012]], { k: 0.01, del: i % 2 ? 'vinge' : 'stjart' }))],
    farger: { kropp: flackig(0xa05a34, 0xc98a46, 20), vinge: 0x3f6f74, guld: 0xc99a40, stjart: 0x8f3f34, nabb: 0xb8893a, klippa: flackig(0x7d766a, 0xa09a8c), mork: MORKT },
  }),

  // Jackalopen: en vanlig präriehare med horn, som den uppstoppade från Douglas
  jackalope: fig => pa(profil(fig), {
    former: [kedja([[0, 0.24, -0.22, 0.16, 0.9], [0, 0.33, -0.08, 0.155, 0.85], [0, 0.4, 0.1, 0.115, 0.85], [0, 0.5, 0.18, 0.08, 0.9]], { k: 0.05 }), kedja([[0, 0.6, 0.22, 0.085, 0.88], [0, 0.575, 0.31, 0.058, 0.95], [0, 0.56, 0.35, 0.042]], { k: 0.03 }), prick(0, 0.575, 0.392, 0.012),
      ...par(d => [prick(d * 0.068, 0.62, 0.27, 0.017), kedja([[d * 0.04, 0.67, 0.18, 0.026, 0.8], [d * 0.075, 0.82, 0.1, 0.042, 0.55], [d * 0.09, 0.97, 0.04, 0.03, 0.55], [d * 0.095, 1.03, 0.02, 0.006]], { k: 0.012, del: 'ora' }),
        kedja([[d * 0.07, 0.33, 0.13, 0.05], [d * 0.065, 0.16, 0.17, 0.028], [d * 0.065, 0.035, 0.18, 0.026], [d * 0.065, 0.026, 0.24, 0.024]], { k: 0.02 }), kedja([[d * 0.11, 0.25, -0.2, 0.12, 0.7], [d * 0.13, 0.14, -0.06, 0.07, 0.8], [d * 0.12, 0.07, -0.16, 0.035]], { k: 0.03 }), kedja([[d * 0.12, 0.04, -0.2, 0.034], [d * 0.12, 0.03, 0.02, 0.028]], { k: 0.015 }),
        kedja([[d * 0.03, 0.67, 0.24, 0.02], [d * 0.09, 0.8, 0.26, 0.017], [d * 0.19, 0.93, 0.25, 0.014], [d * 0.21, 1.1, 0.29, 0.005]], { k: 0.006, del: 'horn' }), kedja([[d * 0.09, 0.8, 0.26, 0.014], [d * 0.1, 0.9, 0.33, 0.004]], { k: 0.006, del: 'horn' }), kedja([[d * 0.18, 0.92, 0.25, 0.013], [d * 0.28, 1.0, 0.24, 0.004]], { k: 0.006, del: 'horn' })]),
      kedja([[0, 0.24, -0.36, 0.05], [0, 0.29, -0.41, 0.04]], { k: 0.02, del: 'svans' })],
    farger: { kropp: q => (q.y < 0.16 && Math.abs(q.x) < 0.08 ? hex(0xcbbd9f) : pals(0x9a8159, 0.35, 34)(q)), ora: pals(0xa88d68, 0.2, 30), horn: 0x8d7350, svans: 0xd9d0ba, mork: MORKT },
  }),

  // Drop bear: en jättelik koala med grov orange päls, på väg ner från sin gren
  'drop-bear': fig => pa(fig, {
    former: [plagg([[0, 0.17, 0.16, -0.12, -0.18], [0.1, 0.12, 0.12, -0.12, -0.18], [0.5, 0.095, 0.095, -0.12, -0.2], [1.28, 0.08, 0.08, -0.1, -0.21]], { k: 0.02, del: 'bark' }), kedja([[-0.12, 1.05, -0.21, 0.05], [-0.28, 1.2, -0.24, 0.035], [-0.36, 1.33, -0.25, 0.026]], { k: 0.03, del: 'bark' }),
      kedja([[0.0, 0.42, 0.0, 0.18, 1.02], [0.0, 0.62, 0.0, 0.19, 1.05], [0.0, 0.8, 0.03, 0.14, 1.1]], { k: 0.05 }), kedja([[0, 0.97, 0.1, 0.15, 1.12], [0, 0.93, 0.13, 0.13, 1.15]], { k: 0.04 }), kedja([[0, 0.98, 0.235, 0.032, 1.1], [0, 0.92, 0.265, 0.042, 1.0]], { k: 0.012, del: 'mork' }),
      kedja([[-0.06, 0.855, 0.225, 0.013], [0, 0.835, 0.245, 0.016], [0.06, 0.855, 0.225, 0.013]], { k: 0.006, del: 'mork' }), ...par(d => [kedja([[d * 0.03, 0.835, 0.25, 0.011], [d * 0.03, 0.8, 0.255, 0.004]], { k: 0.003, del: 'tand' }),
        prick(d * 0.085, 1.0, 0.222, 0.017), kedja([[d * 0.13, 1.07, 0.05, 0.075, 0.9], [d * 0.18, 1.09, 0.04, 0.075, 0.9]], { k: 0.02, del: 'ora' }), kedja([[d * 0.14, 0.4, 0.02, 0.1], [d * 0.2, 0.3, 0.13, 0.07], [d * 0.12, 0.22, 0.05, 0.05]], { k: 0.03 })]),
      kedja([[-0.15, 0.78, 0, 0.075], [-0.28, 0.72, 0.0, 0.065], [-0.24, 0.74, -0.2, 0.055]], { k: 0.03 }), kedja([[0.15, 0.78, 0.02, 0.075], [0.29, 0.82, 0.12, 0.065], [0.32, 0.93, 0.26, 0.055]], { k: 0.03 }),
      ...[-1, 0, 1, 2].map(i => kedja([[0.32 + (i - 0.5) * 0.028, 0.95, 0.29, 0.02], [0.32 + (i - 0.5) * 0.038, 0.985, 0.35, 0.012], [0.32 + (i - 0.5) * 0.04, 0.96, 0.385, 0.003]], { k: 0.006, del: 'mork' })),
      kedja([[0, 0.72, 0.13, 0.085, 1.1], [0, 0.52, 0.13, 0.09, 1.1]], { k: 0.03, del: 'buk' })],
    farger: { kropp: q => { const n = brus(q.x * 9, q.y * 9, q.z * 9); return (n > 0.6 ? pals(0x6b4a30, 0.3, 40) : pals(0xb06f3a, 0.35, 40))(q); }, ora: pals(0xc79a6a, 0.3, 40), buk: pals(0xc9a57c, 0.3, 40), bark: q => hex(0x857a68).map(v => v * (0.75 + 0.5 * brus(q.x * 30, q.y * 5, q.z * 30))), tand: 0xe6dfc8, mork: MORKT },
  }),

  // Baba Jagas hus på hönsben: timrat, med brant tak, och morteln, stöten och kvasten bredvid
  'hut-on-chicken-legs': fig => pa(fig, {
    former: [platta([0.25, 0.17, 0.21], { r: 0.01, pos: [0, 0.68, 0], del: 'vagg' }), ...Array.from({ length: 6 }, (_, i) => i).flatMap(i => { const y = 0.535 + i * 0.058; return [...par(d => kedja([[-0.3, y, d * 0.215, 0.032], [0.3, y, d * 0.215, 0.032]], { k: 0.004, del: 'stock' })), ...par(d => kedja([[d * 0.255, y + 0.028, -0.26, 0.032], [d * 0.255, y + 0.028, 0.26, 0.032]], { k: 0.004, del: 'stock' }))]; }),
      ...par(d => [kedja([[d * 0.12, 0.52, 0, 0.075], [d * 0.15, 0.34, -0.06, 0.045], [d * 0.14, 0.14, 0.0, 0.027], [d * 0.14, 0.05, 0.0, 0.03]], { k: 0.02, del: 'ben' }), ...[-0.65, 0, 0.65].map(v => kedja([[d * 0.14, 0.045, 0, 0.026], [d * 0.14 + sin(v) * 0.1, 0.035, cos(v) * 0.1, 0.022], [d * 0.14 + sin(v) * 0.17, 0.012, cos(v) * 0.17, 0.006]], { k: 0.01, del: 'ben' })), kedja([[d * 0.14, 0.045, 0, 0.024], [d * 0.14, 0.012, -0.12, 0.006]], { k: 0.01, del: 'ben' })])],
    farger: { vagg: 0x5a4330, stock: q => hex(0x7c5d3f).map(v => v * (0.75 + 0.45 * brus(q.x * 9, q.y * 50, q.z * 9))), ben: q => hex(0xbf963f).map(v => v * (sin(q.y * 150) > 0.5 && q.y < 0.32 ? 0.72 : 1)) },
    foremal(b) {
      const gavel = [[-0.3, 0], [0.3, 0], [0, 0.36]];
      b.blad(gavel, 0.42, 0x6b5037, { pos: [0, 0.87, 0] });
      for (const d of [-1, 1]) for (let i = 0; i < 7; i++) b.lagg(new THREE.BoxGeometry(0.085, 0.022, 0.58), i % 2 ? 0x4e4436 : 0x5c5040, { pos: [d * (0.335 - i * 0.053), 0.86 + i * 0.062, 0], rot: [0, 0, -d * 0.62] });
      b.lagg(new THREE.BoxGeometry(0.13, 0.13, 0.03), 0x2a211a, { pos: [0, 0.7, 0.25] });
      for (const [x, y, w, h] of [[-0.075, 0.7, 0.022, 0.17], [0.075, 0.7, 0.022, 0.17], [0, 0.78, 0.17, 0.022], [0, 0.62, 0.17, 0.022]]) b.lagg(new THREE.BoxGeometry(w, h, 0.05), 0x9c4a33, { pos: [x, y, 0.255] });
      b.lagg(new THREE.LatheGeometry([[0.001, 0], [0.07, 0], [0.055, 0.04], [0.09, 0.1], [0.105, 0.22], [0.09, 0.22], [0.07, 0.1], [0.001, 0.08]].map(p => new THREE.Vector2(...p)), 24), 0x8a6a45, { pos: [0.42, 0, 0.16] });
      b.stav([0.4, 0.1, 0.16], [0.5, 0.42, 0.13], 0.018, 0x6a4c30, 0.024);
    },
  }),
};
