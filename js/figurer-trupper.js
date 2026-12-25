// Trupperna i slagen (#4925): samma skulpterade människor och hästar som krigartyperna (js/figurer-skulpt.js), men i ett grövre nät så att många
// får plats, och med sidans färg på det tyg som skilde dem åt. Huvuden utan ansiktsdrag och samma stenton för alla, aldrig en namngiven person.
// Vad varje typ bygger på står i slagets fil i data/animationer/ (notes) och i dess källor. +y är upp, +z fram, sulorna i y = 0.
import { THREE } from './globe.js';
import { kedja, brus } from './jordens-skulptur.js';
import { plagg, platta, hallning, manniska, skulpt, Foremal } from './figurer-skulpt.js';

const JARN = 0x85898a, LADER = 0x5a4331, SKAFT = 0x74583a, LINNE = 0xd3c8ac, HUD = 0x989590, SIDA = 'sida';
const TAU = Math.PI * 2;
let SIDAN = 0; // sidans färg medan en form byggs
const F = v => (v === SIDA ? SIDAN : v), alla = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, F(v)]));
/** Gör om ett Foremal eller en figurgrupp till ett enda nät med färg per punkt. */
function ihop(grupp) {
  grupp.updateMatrixWorld(true);
  const pos = [], norm = [], farg = [];
  grupp.traverse(o => {
    if (!o.isMesh) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).clone().applyMatrix4(o.matrixWorld);
    pos.push(g.attributes.position.array); norm.push(g.attributes.normal.array); farg.push(g.attributes.color.array);
    g.dispose(); o.geometry.dispose(); o.material.dispose();
  });
  const slut = lista => { const ut = new Float32Array(lista.reduce((s, a) => s + a.length, 0)); let i = 0; for (const a of lista) { ut.set(a, i); i += a.length; } return new THREE.BufferAttribute(ut, 3); };
  const ut = new THREE.BufferGeometry();
  ut.setAttribute('position', slut(pos)); ut.setAttribute('normal', slut(norm)); ut.setAttribute('color', slut(farg));
  return ut;
}
/** Skålad sköld med framsidan mot +z, i xy-planet: halva måtten, buktning och form(vinkel). */
function skold(rx, ry, bukt = 0.03, form = () => 1, n = 28) {
  const pos = [0, 0, bukt], index = [];
  for (let k = 1; k <= 3; k++) for (let i = 0; i < n; i++) {
    const v = i / n * TAU, r = k / 3, f = form(v); pos.push(Math.sin(v) * rx * r * f, Math.cos(v) * ry * r * f, bukt * (1 - r * r));
    const a = 1 + (k - 1) * n + i, b = 1 + (k - 1) * n + (i + 1) % n;
    if (k === 1) index.push(0, b, a); else index.push(a - n, b, a, a - n, b - n, b);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}

// ---------- Huvudbonader, dräkter, vapen: byggstenar som typerna sätter ihop ----------
const HUVUD = {
  kalott: () => [plagg([[1.3, 0.083, 0.094], [1.36, 0.078, 0.088], [1.41, 0.045, 0.05], [1.43, 0.01, 0.011]], { del: 'hatt' })],
  spets: () => [plagg([[1.3, 0.086, 0.097], [1.36, 0.076, 0.086], [1.43, 0.035, 0.04], [1.5, 0.008, 0.009]], { del: 'hatt' })],
  brattad: () => [plagg([[1.3, 0.082, 0.093], [1.37, 0.074, 0.084], [1.42, 0.03, 0.034]], { del: 'hatt' }), plagg([[1.3, 0.15, 0.165], [1.318, 0.13, 0.145]], { del: 'hatt' })],
  slokhatt: () => [plagg([[1.32, 0.09, 0.1], [1.43, 0.074, 0.082], [1.485, 0.03, 0.034]], { del: 'hatt' }), plagg([[1.33, 0.15, 0.165], [1.348, 0.13, 0.145]], { del: 'hatt' })], // ryttarens huvud sitter högre
  kon: () => [plagg([[1.3, 0.17, 0.18], [1.35, 0.1, 0.108], [1.4, 0.03, 0.032]], { del: 'hatt' })],
  turban: () => [plagg([[1.3, 0.098, 0.108], [1.34, 0.11, 0.12], [1.385, 0.085, 0.092], [1.41, 0.03, 0.03]], { ring: { hojd: 0.03, djup: 0.008 }, del: 'hatt' })],
  // trekantig hatt med uppvikt brätte
  trekant: (y = 0, z = 0) => [plagg([[1.31, 0.084, 0.094], [1.38, 0.078, 0.086], [1.42, 0.03, 0.034]], { del: 'hatt' }), kedja([[0, 1.35 + y, 0.17 + z, 0.022, 1.6], [-0.15, 1.36 + y, -0.08 + z, 0.022, 1.6], [0.15, 1.36 + y, -0.08 + z, 0.022, 1.6], [0, 1.35 + y, 0.17 + z, 0.022, 1.6]], { k: 0.008, del: 'hatt' })],
  // pälsmössa med nedfällda öronlappar
  pals: () => [plagg([[1.25, 0.092, 0.075, 0, -0.022], [1.31, 0.1, 0.106, 0, -0.008], [1.39, 0.094, 0.1], [1.43, 0.05, 0.055]], { k: 0.006, veck: { n: 11, djup: 0.003 }, del: 'hatt' })],
  // hög mjuk ullmössa med toppen åt sidan
  ullmossa: () => [plagg([[1.3, 0.09, 0.098], [1.38, 0.088, 0.094], [1.48, 0.068, 0.072, 0.012, -0.01], [1.54, 0.022, 0.024, 0.03, -0.02]], { k: 0.006, veck: { n: 9, djup: 0.003 }, del: 'hatt' })],
  keps: () => [plagg([[1.31, 0.081, 0.092], [1.385, 0.079, 0.088], [1.4, 0.06, 0.066]], { del: 'hatt' }), platta([0.05, 0.005, 0.034], { r: 0.004, pos: [0, 1.313, 0.112], rot: [0.25, 0, 0], del: 'rem' })],
  cylinder: () => [plagg([[1.31, 0.079, 0.089], [1.5, 0.088, 0.096], [1.51, 0.08, 0.086]], { del: 'hatt' }), platta([0.05, 0.005, 0.034], { r: 0.004, pos: [0, 1.313, 0.112], rot: [0.25, 0, 0], del: 'rem' })],
  stal: () => [plagg([[1.29, 0.105, 0.125], [1.32, 0.09, 0.104], [1.38, 0.076, 0.086], [1.415, 0.03, 0.034]], { del: 'hatt' })],
  fat: () => [plagg([[1.315, 0.142, 0.156], [1.332, 0.12, 0.134], [1.345, 0.088, 0.1], [1.39, 0.07, 0.08], [1.415, 0.03, 0.034]], { del: 'hatt' })],
  rund: () => [plagg([[1.29, 0.094, 0.11], [1.33, 0.09, 0.103], [1.39, 0.072, 0.082], [1.42, 0.03, 0.034]], { del: 'hatt' })],
  tropik: () => [plagg([[1.305, 0.125, 0.15, 0, -0.008], [1.325, 0.1, 0.118], [1.38, 0.084, 0.096], [1.42, 0.05, 0.056], [1.435, 0.012, 0.013]], { del: 'hatt' })],
  fez: () => [plagg([[1.31, 0.081, 0.09], [1.46, 0.068, 0.074], [1.468, 0.05, 0.055]], { del: 'hatt' })],
  band: () => [...HUVUD.har(), plagg([[1.305, 0.088, 0.097, 0, -0.004], [1.355, 0.088, 0.096, 0, -0.004]], { k: 0.002, del: 'band' })],
  nackskydd: () => [plagg([[1.24, 0.135, 0.145, 0, -0.03], [1.3, 0.1, 0.112, 0, -0.01], [1.325, 0.088, 0.1], [1.39, 0.074, 0.084], [1.43, 0.03, 0.034]], { ring: { hojd: 0.022, djup: 0.004 }, del: 'hatt' })],
  // hög vit huvudbonad som faller bakåt
  filt: () => [plagg([[1.31, 0.083, 0.092], [1.46, 0.078, 0.084], [1.52, 0.06, 0.062, 0, -0.03]], { del: 'hatt' }), kedja([[0, 1.5, -0.04, 0.06, 0.6], [0, 1.36, -0.13, 0.055, 0.5], [0, 1.22, -0.14, 0.05, 0.4]], { k: 0.02, del: 'hatt' })],
  har: () => [plagg([[1.3, 0.074, 0.08, 0, -0.012], [1.36, 0.075, 0.08, 0, -0.01], [1.4, 0.04, 0.045]], { del: 'hatt' })],
};
const VAPEN = {
  spjut: b => b.stav([-0.27, 0.0, 0.2], [-0.25, 1.75, 0.13], 0.012, SKAFT).lagg(new THREE.ConeGeometry(0.026, 0.13, 5), JARN, { pos: [-0.249, 1.81, 0.128] }),
  pik: b => b.stav([-0.27, 0.0, 0.2], [-0.23, 2.7, 0.12], 0.012, SKAFT).lagg(new THREE.ConeGeometry(0.024, 0.12, 5), JARN, { pos: [-0.229, 2.75, 0.118] }),
  kastspjut: b => b.stav([-0.255, 0.62, -0.32], [-0.235, 1.12, 0.72], 0.011, SKAFT).lagg(new THREE.ConeGeometry(0.022, 0.1, 5), JARN, { pos: [-0.234, 1.14, 0.765], rot: [1.12, 0, 0] }),
  bage: b => { const p = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [0.26, 0.86 + u * 0.5, 0.3 - 0.14 * u * u + 0.05 * u ** 4]; }); for (let i = 1; i < 9; i++) b.stav(p[i - 1], p[i], 0.012, 0x5d3f28); b.stav(p[0], p[8], 0.003, LINNE); b.stav([0.1, 0.85, -0.16], [-0.12, 1.25, -0.15], 0.036, LADER); return b; },
  gevar: b => b.stav([-0.21, 0.74, 0.02], [-0.02, 1.1, 0.62], 0.012, JARN).stav([-0.245, 0.66, -0.1], [-0.13, 0.89, 0.27], 0.022, 0x5b3d26),
  axlat: b => b.stav([-0.2, 0.72, 0.15], [-0.15, 1.52, -0.22], 0.012, JARN).stav([-0.205, 0.68, 0.17], [-0.175, 1.12, -0.03], 0.021, 0x5b3d26),
  svard: b => b.blad([[0, 0.52], [0.02, 0.42], [0.022, 0], [-0.022, 0], [-0.02, 0.42]], 0.012, JARN, { pos: [-0.235, 0.78, 0.2], rot: [0.55, 0, 0.1] }, 0.003).stav([-0.235, 0.7, 0.15], [-0.235, 0.79, 0.2], 0.014, LADER),
  langspjut: b => b.stav([-0.27, 0.0, 0.2], [-0.235, 2.08, 0.12], 0.012, SKAFT).lagg(new THREE.ConeGeometry(0.02, 0.14, 5), JARN, { pos: [-0.234, 2.14, 0.118] }),
  stotspjut: b => b.stav([-0.262, 0.62, -0.02], [-0.262, 0.98, 0.3], 0.011, SKAFT).blad([[0, 0.24], [0.026, 0.1], [0.012, 0], [-0.012, 0], [-0.026, 0.1]], 0.008, JARN, { pos: [-0.262, 0.98, 0.3], rot: [0.73, 0, 0] }, 0.002),
  armborst: b => b.stav([-0.2, 0.84, -0.04], [0.0, 0.99, 0.5], 0.018, 0x5b3d26).stav([-0.24, 0.98, 0.38], [0.0, 0.99, 0.48], 0.013, JARN).stav([0.0, 0.99, 0.48], [0.22, 0.98, 0.3], 0.013, JARN).stav([-0.24, 0.98, 0.38], [0.22, 0.98, 0.3], 0.003, LINNE),
  // tvåhandsyxan hålls upprätt framför kroppen
  yxa: b => b.stav([-0.262, 0.42, 0.17], [-0.262, 1.52, 0.17], 0.013, SKAFT).blad([[0, 0.09], [0.13, 0.13], [0.15, 0], [0.13, -0.13], [0, -0.05]], 0.016, JARN, { pos: [-0.255, 1.42, 0.17], rot: [0, -0.9, 0] }, 0.003),
  // musköten vilar på en gaffel
  gaffel: b => VAPEN.gevar(b).stav([-0.03, 0.0, 0.62], [-0.05, 1.04, 0.54], 0.01, SKAFT).stav([-0.08, 1.1, 0.54], [-0.05, 1.03, 0.54], 0.007, JARN).stav([-0.02, 1.12, 0.54], [-0.05, 1.03, 0.54], 0.007, JARN),
  // slungan hänger med stenen i skålen, redo att svingas
  slunga: b => b.stav([-0.262, 0.86, 0.18], [-0.3, 0.42, 0.3], 0.007, LINNE).stav([-0.262, 0.86, 0.18], [-0.26, 0.42, 0.33], 0.007, LINNE).lagg(new THREE.SphereGeometry(0.035, 8, 6), 0x8a8478, { pos: [-0.28, 0.4, 0.315] }),
  // stjärnformad stenklubba på skaft
  klubba: b => { b.stav([-0.262, 0.6, 0.1], [-0.262, 1.28, 0.24], 0.014, SKAFT); for (let i = 0; i < 6; i++) { const v = i / 6 * TAU; b.stav([-0.262, 1.27, 0.238], [-0.262 + Math.cos(v) * 0.085, 1.27 + Math.sin(v) * 0.02, 0.238 + Math.sin(v) * 0.085], 0.026, 0x6f6a60, 0.008); } return b; },
  ingen: b => b,
};
const SKOLDAR = { rundtopp: [0.2, 0.33, 0.04, v => (Math.cos(v) >= 0 ? 1 : Math.min(1.12, 0.8 / Math.max(0.01, -Math.cos(v)), 1 / Math.max(0.01, Math.abs(Math.sin(v)))))], atta: [0.18, 0.33, 0.045, v => 1 - 0.42 * Math.abs(Math.sin(v)) ** 6], rak: [0.2, 0.28, 0.045, v => (Math.cos(v) > 0 ? Math.min(1, 0.72 / Math.cos(v)) : 1 - 0.18 * Math.abs(Math.sin(2 * v)))], ko: [0.24, 0.46, 0.03],  rund: [0.25, 0.25, 0.05], stor: [0.32, 0.32, 0.075], oval: [0.2, 0.36, 0.04], hog: [0.2, 0.46, 0.03, v => (Math.abs(Math.sin(v)) ** 6 * 0.15 + 0.92)], droppe: [0.21, 0.42, 0.045, v => (Math.cos(v) < 0 ? 1 - 0.3 * Math.abs(Math.sin(2 * v)) : 1)], liten: [0.15, 0.15, 0.035] };

/** En fotsoldat. rock: [nedre kant, vidd, färg]; ben, sko, hatt, pansar, arm: färger; sida: tyget i sidans färg heter SIDA. */
function soldat(fig, { hatt = 'kalott', hattfarg = JARN, rock = [0.5, 0.17, SIDA], ovre = null, arm = null, ben = HUD, vad = null, sko = LADER, pansar = null, balte = LADER, vapen = 'spjut', skoldform = null, skoldfarg = SIDA, skoldkant = LADER, packning = null, mantel = null, band = 0, sikte = false }) {
  const h = hallning(sikte ? { bage: [[-0.23, 0.95, 0.06], [0.15, 0.93, 0.22]], hand: [[-0.19, 0.86, 0.08], [0.0, 0.97, 0.36]] } : { bage: [[-0.205, 0.915, 0.0], [0.215, 0.9, 0.01]], hand: [[-0.262, 0.85, 0.17], [0.25, 0.82, 0.18]] }), [y0, vidd, rf] = rock, s = skoldform && SKOLDAR[skoldform];
  return skulpt(fig, {
    former: [
      ...manniska(h, { delar: { bal: 'ovre', overarm: 'arm', underarm: arm ? 'arm' : 'kropp', lar: 'ben', vad: 'vad', fot: 'sko' }, tjock: { overarm: 0.012, underarm: arm ? 0.01 : 0, lar: 0.016, vad: vad ? 0.01 : 0.002, fot: 0.004 } }),
      plagg([[y0, vidd, vidd * 0.82, 0.006, 0.008], [0.68, 0.148, 0.12], [0.84, 0.118, 0.094]], { veck: { n: 9, djup: 0.014 }, del: 'rock' }),
      plagg([[0.82, 0.121, 0.096], [0.98, 0.142, 0.106, 0, 0.004], [1.1, 0.15, 0.092], [1.17, 0.075, 0.06]], { veck: pansar ? null : { n: 7, djup: 0.005 }, k: 0.02, del: 'ovre' }),
      plagg([[0.825, 0.127, 0.103], [0.862, 0.127, 0.103]], { del: 'balte' }),
      ...(mantel ? [plagg([[0.42, 0.22, 0.12, 0.02, -0.1], [0.85, 0.185, 0.1, 0.015, -0.07], [1.1, 0.175, 0.09, 0.01, -0.03], [1.2, 0.07, 0.062]], { veck: { n: 10, djup: 0.018 }, del: 'mantel' })] : []),
      ...(packning ? [platta([0.105, 0.105, 0.05], { r: 0.03, pos: [0, 1.0, -0.15], del: 'packning' })] : []),
      ...HUVUD[hatt](),
    ],
    farger: alla({ rock: rf, ovre: pansar ?? ovre ?? rf, arm: arm ?? rf, ben, vad: vad ?? ben, sko, balte, hatt: hattfarg, rem: 0x2a2522, mantel: mantel ?? 0, band, packning: packning ?? 0 }),
    foremal(b) {
      VAPEN[vapen](b);
      if (s) b.lagg(skold(...s), F(skoldfarg), { pos: [0.24, Math.max(s[1] + 0.03, 0.84), 0.27], rot: [-0.05, 0.25, 0] }).lagg(skold(s[0] * 1.07, s[1] * 1.05, s[2] * 0.7, s[3]), F(skoldkant), { pos: [0.24, Math.max(s[1] + 0.03, 0.84), 0.258], rot: [-0.05, 0.25, 0] });
    },
  });
}
/** Hästens former, med nosen mot +z (samma häst som krigartypen mameluk i js/figurer-krigare.js). */
const hastformer = (dx = 0, dz = 0) => {
  const led = (punkter, o) => kedja(punkter.map(([x, y, z, ...rest]) => [x + dx, y, z + dz, ...rest]), o);
  const ben = (x, z0, z1, z2, y0, fram) => [led([[x * 0.8, y0, z0, 0.062, 0.75], [x, 0.36, z1, 0.036], [x, 0.22, z1 + (fram ? 0 : 0.03), 0.024], [x, 0.07, z2, 0.021]], { k: 0.03, del: 'hast' }), led([[x, 0.05, z2 + 0.004, 0.023], [x, 0.018, z2 + 0.014, 0.028]], { k: 0.006, del: 'hov' })];
  return [
    led([[0, 0.6, -0.36, 0.118, 0.9], [0, 0.6, -0.2, 0.135, 0.9], [0, 0.575, 0, 0.138, 0.92], [0, 0.59, 0.18, 0.132, 0.86], [0, 0.62, 0.29, 0.1, 0.8]], { k: 0.03, del: 'hast' }),
    led([[0, 0.66, 0.27, 0.098, 0.68], [0, 0.82, 0.4, 0.068, 0.68], [0, 0.945, 0.475, 0.052, 0.72]], { k: 0.045, del: 'hast' }),
    led([[0, 0.955, 0.485, 0.05, 0.78], [0, 0.88, 0.585, 0.036, 0.8], [0, 0.82, 0.655, 0.03, 0.95]], { k: 0.02, del: 'hast' }),
    led([[0, 0.76, 0.24, 0.024, 0.6], [0, 0.9, 0.345, 0.032, 0.6], [0, 1.01, 0.44, 0.026, 0.6], [0, 0.99, 0.5, 0.014, 0.8]], { k: 0.012, del: 'man' }),
    ...ben(-0.068, 0.24, 0.27, 0.27, 0.55, true), ...ben(0.068, 0.24, 0.27, 0.27, 0.55, true), ...ben(-0.07, -0.33, -0.33, -0.36, 0.56), ...ben(0.07, -0.33, -0.33, -0.36, 0.56),
    led([[0, 0.68, -0.44, 0.026], [0, 0.6, -0.53, 0.034], [0, 0.36, -0.55, 0.036], [0, 0.2, -0.53, 0.016]], { k: 0.015, del: 'man' }),
  ];
};
function ryttare(fig, { hast = 0x6a4a38, man = 0x33291f, tacke = SIDA, rock = SIDA, ben = 0x6b5a45, hatt = 'kalott', hattfarg = JARN, pansar = null, vapen = 'lans', skoldform = null, skoldfarg = SIDA }) {
  const upp = 0.42, s = skoldform && SKOLDAR[skoldform], hatten = HUVUD[hatt](-0.2, -0.03); // ryttarens huvud sitter lägre
  const lyft = f => (!f.avstand ? f : { ...f, lo: [f.lo[0], f.lo[1] - 0.2, f.lo[2] - 0.03], hi: [f.hi[0], f.hi[1] - 0.2, f.hi[2] - 0.03], avstand: (x, y, z) => f.avstand(x, y + 0.2, z + 0.03) });
  return skulpt(fig, {
    former: [
      ...hastformer(),
      plagg([[-0.33, 0.126, 0.144], [-0.18, 0.138, 0.158], [0.1, 0.139, 0.158]], { rot: [Math.PI / 2, 0, 0], pos: [0, 0.59, -0.03], k: 0.004, del: 'tacke' }),
      ...[-1, 1].flatMap(d => [kedja([[d * 0.07, 0.78, -0.03, 0.066], [d * 0.152, 0.665, 0.1, 0.054], [d * 0.166, 0.56, 0.082, 0.05]], { k: 0.02, del: 'ben' }), kedja([[d * 0.16, 0.6, 0.085, 0.038], [d * 0.167, 0.4, 0.055, 0.03], [d * 0.17, 0.36, 0.12, 0.024]], { k: 0.01, del: 'sko' })]),
      plagg([[0.66, 0.166, 0.15, 0, -0.03], [0.78, 0.132, 0.12, 0, -0.03], [0.9, 0.09, 0.075, 0, -0.025]], { veck: { n: 9, djup: 0.012 }, k: 0.01, del: 'rock' }),
      plagg([[0.88, 0.095, 0.078, 0, -0.025], [1.0, 0.11, 0.082, 0, -0.022], [1.09, 0.114, 0.068, 0, -0.025], [1.14, 0.054, 0.044, 0, -0.022]], { k: 0.02, del: 'ovre' }),
      kedja([[-0.115, 1.07, -0.025, 0.036], [-0.18, 0.92, 0.02, 0.03], [-0.165, 0.88, 0.14, 0.026]], { k: 0.02, del: 'ovre' }), kedja([[0.115, 1.07, -0.025, 0.036], [0.17, 0.92, 0.03, 0.03], [0.08, 0.86, 0.17, 0.026]], { k: 0.02, del: 'ovre' }),
      kedja([[0, 1.13, -0.025, 0.036], [0, 1.17, -0.02, 0.05], [0, 1.2, -0.022, 0.056]], { k: 0.02, del: 'huvud' }), ...hatten.map(lyft).map(f => ({ ...f, k: 0.004 })),
    ],
    farger: alla({ hast, man, hov: 0x2e2823, tacke, rock, ben, sko: LADER, ovre: pansar ?? rock, huvud: HUD, hatt: hattfarg, rem: 0x2a2522 }),
    foremal(b) {
      if (vapen === 'lans') b.stav([-0.19, 0.62, -0.36], [-0.15, 1.18, 1.0], 0.011, SKAFT).lagg(new THREE.ConeGeometry(0.022, 0.1, 5), JARN, { pos: [-0.148, 1.198, 1.045], rot: [1.18, 0, 0] });
      if (vapen === 'bage') { const p = Array.from({ length: 7 }, (_, i) => { const u = i / 3 - 1; return [0.1, 0.92 + u * 0.27, 0.27 - 0.1 * u * u]; }); for (let i = 1; i < 7; i++) b.stav(p[i - 1], p[i], 0.012, 0x5d3f28); b.stav(p[0], p[6], 0.003, LINNE); }
      if (vapen === 'karbin') b.stav([-0.19, 0.84, 0.02], [-0.04, 0.99, 0.5], 0.011, JARN).stav([-0.2, 0.8, -0.08], [-0.13, 0.9, 0.22], 0.019, 0x5b3d26);
      if (vapen === 'sabel') b.blad([[0, 0.42], [0.03, 0.3], [0.018, 0], [-0.012, 0], [-0.004, 0.3]], 0.012, JARN, { pos: [-0.165, 0.9, 0.16], rot: [-0.15, 0, 0.12] }, 0.003);
      if (s) b.lagg(skold(...s.slice(0, 4)), F(skoldfarg), { pos: [0.21, 0.92, 0.1], rot: [0, 0.9, 0], skala: [0.8, 0.8, 0.8] });
    },
  });
}

/** Stridsvagn med två hästar. man: besättningen från vänster [x, z, hatt, hattfarg, sysla]; bak: korgen sitter framför axeln. Axeln ligger i z = -0.3 och hjulen rullar (js/animationer/tidsstil.js). */
function hastvagn(fig, { man, hast = 0x6a4a38, bak = false, skoldform = null }) {
  const z0 = bak ? -0.18 : -0.3, gubbe = ([x, z, hatt, , sysla]) => {
    const y = 0.4, fram = sysla === 'tom' ? [0.94, 0.2] : sysla === 'skold' ? [0.92, 0.16] : [1.04, 0.2];
    return [
      ...[-1, 1].map(d => kedja([[x + d * 0.04, y + 0.42, z, 0.05], [x + d * 0.045, y + 0.02, z, 0.034]], { k: 0.015, del: 'ben' })),
      plagg([[y + 0.24, 0.1, 0.085], [y + 0.42, 0.075, 0.062], [y + 0.62, 0.088, 0.064], [y + 0.69, 0.045, 0.038]], { pos: [x, 0, z], k: 0.01, del: 'rock' }),
      ...[-1, 1].map(d => kedja([[x + d * 0.085, y + 0.64, z, 0.028], [x + d * 0.105, fram[0], z + 0.07, 0.023], [x + d * 0.05, fram[0], z + fram[1], 0.02]], { k: 0.012, del: 'arm' })),
      kedja([[x, y + 0.68, z, 0.026], [x, y + 0.76, z + 0.005, 0.043]], { k: 0.012, del: 'huvud' }), kedja([[x, y + 0.785, z - (hatt ? 0.012 : 0.004), 0.049, 1], [x, y + (hatt ? 0.7 : 0.77), z - 0.03, hatt ? 0.05 : 0.044]], { k: 0.012, del: 'hatt' }),
    ];
  };
  return skulpt(fig, {
    former: [...hastformer(-0.17, 0.55), ...hastformer(0.17, 0.55), ...man.flatMap(gubbe)],
    farger: alla({ hast, man: 0x33291f, hov: 0x2e2823, ben: HUD, rock: man[0][5] ?? SIDA, arm: HUD, huvud: HUD, hatt: man[0][3] }),
    foremal(b) {
      const T0 = 0x8a6a48;
      lada(b, [0, 0.37, z0], [0.4, 0.03, 0.36], T0); lada(b, [0, 0.52, z0 + 0.18], [0.4, 0.28, 0.022], F(SIDA)); for (const s of [-1, 1]) lada(b, [s * 0.2, 0.49, z0 + 0.03], [0.018, 0.22, 0.3], F(SIDA));
      b.stav([0, 0.36, z0], [0, 0.66, 0.78], 0.018, T0).stav([-0.27, 0.68, 0.8], [0.27, 0.68, 0.8], 0.016, T0).stav([-0.3, 0.3, -0.3], [0.3, 0.3, -0.3], 0.016, T0); // tistelstång, ok och axel
      for (const s of [-1, 1]) { b.lagg(new THREE.TorusGeometry(0.255, 0.02, 5, 22), 0x5a4532, { pos: [s * 0.29, 0.3, -0.3], rot: [0, Math.PI / 2, 0] }); for (let i = 0; i < 6; i++) { const v = i / 6 * TAU; b.stav([s * 0.29, 0.3, -0.3], [s * 0.29, 0.3 + Math.cos(v) * 0.25, -0.3 + Math.sin(v) * 0.25], 0.011, 0x5a4532); } b.stav([s * 0.05, 0.98, z0 + 0.2], [s * 0.17, 0.86, 1.1], 0.004, LADER); }
      for (const [x, z, , , sysla] of man) {
        if (sysla === 'bage') { const p = Array.from({ length: 7 }, (_, i) => { const u = i / 3 - 1; return [x, 1.05 + u * 0.27, z + 0.24 - 0.1 * u * u]; }); for (let i = 1; i < 7; i++) b.stav(p[i - 1], p[i], 0.011, 0x5d3f28); b.stav(p[0], p[6], 0.003, LINNE); }
        if (sysla === 'spjut') b.stav([x - 0.06, 0.92, z - 0.3], [x - 0.06, 1.14, z + 0.6], 0.011, SKAFT).lagg(new THREE.ConeGeometry(0.022, 0.1, 5), JARN, { pos: [x - 0.06, 1.155, z + 0.64], rot: [1.33, 0, 0] });
        if (sysla === 'skold' && skoldform) { const s = SKOLDAR[skoldform]; b.lagg(skold(...s), F(SIDA), { pos: [x + 0.1, 0.92, z + 0.14], rot: [0, 0.8, 0], skala: [0.85, 0.85, 0.85] }); }
      }
    },
  });
}

// ---------- Skepp: +z är fören, vattenlinjen i y = 0 ----------
/** Ett skrov av tvärsnitt [z, halv bredd, köl, däck], med färg per höjd och ett däck. */
function skrov(b, snitt, farg, dack, rund = 0.5) {
  const pos = [], index = [], n = 7, rad = ([z, w, y0, y1]) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, a = Math.abs(u); return [Math.sign(u) * w * Math.min(1, (a * 1.35) ** rund), y0 + (y1 - y0) * a ** 2.4, z]; });
  for (const q of snitt) pos.push(...rad(q).flat());
  for (let k = 1; k < snitt.length; k++) for (let i = 1; i < n; i++) { const a = (k - 1) * n + i - 1, c = k * n + i - 1; index.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); g.computeVertexNormals(); b.lagg(g, farg);
  const dp = [], di = []; snitt.forEach(([z, w, , y1]) => dp.push(-w * 0.97, y1 - 0.012, z, w * 0.97, y1 - 0.012, z));
  for (let k = 1; k < snitt.length; k++) { const a = 2 * k - 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); d.setIndex(di); d.computeVertexNormals(); b.lagg(d, dack);
}
const lada = (b, [x, y, z], [w, h, d], farg, rot) => b.lagg(new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w * 12)), Math.max(1, Math.round(h * 24)), Math.max(1, Math.round(d * 24))), farg, { pos: [x, y, z], rot });
const TRA = 0x755d46, TRA2 = 0x887058, DACK = 0xb39f80, SEGEL = 0xcdbb92, plank = (a, c, n = 14) => (x, y, z) => (Math.abs(((z * n) % 1 + 1) % 1 - 0.5) > 0.42 ? c : a);
const aror = (b, n, z0, z1, x, y, ut) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const z = z0 + (z1 - z0) * i / (n - 1); b.stav([s * x, y, z], [s * (x + ut), 0.0, z - 0.05], 0.0055, TRA2, 0.004); } };
/** Tak med uppåtböjda hörn över ett torn. */
const tak = (b, [x, y, z], w, d, h, farg) => { const g = new THREE.ConeGeometry(0.72, h, 4, 3, true).rotateY(Math.PI / 4).scale(w, 1, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = 0.5 - p.getY(i) / h; p.setY(i, p.getY(i) + h * 0.4 * u * u - h * 0.25 * u); } g.computeVertexNormals(); b.lagg(g, farg, { pos: [x, y + h / 2, z] }); };
/** Mast med ett segel av mattor eller duk på tvärslåar. */
const segel = (b, z, hojd, w, h, y0) => { b.stav([0, y0, z], [0, hojd, z], 0.014, TRA, 0.009); const g = new THREE.PlaneGeometry(w, h, 6, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.cos(p.getX(i) / w * Math.PI)); g.computeVertexNormals(); b.lagg(g, (x, y) => (Math.abs(((y / h * 6) % 1 + 1) % 1) < 0.16 ? 0x9b7d52 : SEGEL), { pos: [0, hojd - h / 2 - 0.03, z + 0.02] }); };
/** Däck tonat i sidans färg, som på en handkolorerad bild: uppifrån är det mest däcket som syns. */
const dackton = () => { let v = 0; for (const k of [16, 8, 0]) v |= Math.round(((DACK >> k) & 255) * 0.42 + ((SIDAN >> k) & 255) * 0.58) << k; return v; };
/** En enfärgad vimpel i sidans färg. Den visar bara vilken sida fartyget hör till. */
const vimpel = (b, [x, y, z], l, h) => lada(b, [x, y - h / 2, z - l / 2], [0.008, h, l], F(SIDA));
function panokseon(b) {
  skrov(b, [[-0.5, 0.1, 0.0, 0.17], [-0.42, 0.13, -0.03, 0.14], [0, 0.15, -0.04, 0.12], [0.36, 0.14, -0.03, 0.14], [0.48, 0.115, 0.01, 0.17]], (x, y) => (((y / 0.045) % 1 + 1) % 1 < 0.18 ? 0x55402b : TRA), DACK);
  lada(b, [0, 0.19, -0.02], [0.35, 0.1, 0.86], (x, y, z) => (y > 0.02 ? F(SIDA) : plank(TRA2, 0x55402b)(x, y, z))); lada(b, [0, 0.242, -0.02], [0.33, 0.008, 0.84], dackton());
  lada(b, [0, 0.31, -0.06], [0.16, 0.13, 0.17], plank(TRA2, 0x55402b, 24)); tak(b, [0, 0.37, -0.06], 0.19, 0.2, 0.09, 0x4d5450);
  segel(b, 0.22, 0.78, 0.3, 0.36, 0.24); segel(b, -0.3, 0.66, 0.24, 0.28, 0.24); aror(b, 8, -0.34, 0.32, 0.17, 0.12, 0.17); vimpel(b, [0, 0.8, 0.22], 0.2, 0.1); vimpel(b, [0, 0.68, -0.3], 0.18, 0.09);
}
function skoldpaddsskepp(b) {
  skrov(b, [[-0.5, 0.1, 0.0, 0.17], [-0.42, 0.13, -0.03, 0.14], [0, 0.15, -0.04, 0.12], [0.36, 0.14, -0.03, 0.14], [0.48, 0.115, 0.01, 0.17]], (x, y) => (((y / 0.045) % 1 + 1) % 1 < 0.18 ? 0x55402b : TRA), DACK);
  lada(b, [0, 0.17, 0], [0.34, 0.08, 0.86], (x, y, z) => (y > 0.012 ? F(SIDA) : plank(TRA2, 0x55402b)(x, y, z)));
  b.lagg(new THREE.CylinderGeometry(0.185, 0.185, 0.9, 14, 12, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.78, 1), (x, y, z) => ((((z * 13) % 1 + 1) % 1 < 0.13 || Math.abs(((Math.atan2(x, y) * 3.2) % 1 + 1) % 1 - 0.5) > 0.44) ? 0x3f3a30 : 0x6f6a55), { pos: [0, 0.205, 0] });
  for (let i = 0; i < 9; i++) for (const v of [-0.95, -0.5, 0, 0.5, 0.95]) { const z = -0.4 + i * 0.1; b.lagg(new THREE.ConeGeometry(0.007, 0.04, 4), JARN, { pos: [Math.sin(v) * 0.19, 0.205 + Math.cos(v) * 0.15, z], rot: [0, 0, -v] }); }
  b.stav([0, 0.24, 0.42], [0, 0.35, 0.55], 0.034, TRA2, 0.026).stav([0, 0.35, 0.54], [0, 0.335, 0.64], 0.034, TRA2, 0.018); aror(b, 8, -0.34, 0.32, 0.17, 0.12, 0.17); b.stav([0, 0.3, -0.42], [0, 0.6, -0.44], 0.008, TRA, 0.005); vimpel(b, [0, 0.6, -0.44], 0.2, 0.1);
}
function atakebune(b, torn = true) {
  skrov(b, [[-0.5, 0.1, 0.01, 0.16], [-0.4, 0.125, -0.03, 0.13], [0, 0.14, -0.04, 0.12], [0.32, 0.11, -0.03, 0.14], [0.5, 0.012, 0.03, 0.2]], TRA, DACK);
  const h = torn ? 0.15 : 0.08, glugg = (x, y, z) => (Math.abs(y - h * 0.12) < 0.012 && ((z * 16) % 1 + 1) % 1 < 0.36 ? 0x2a221b : y < -h * 0.28 ? F(SIDA) : 0xa08256);
  lada(b, [0, 0.14 + h / 2, -0.06], [0.31, h, 0.74], glugg); lada(b, [0, 0.142 + h, -0.06], [0.33, 0.008, 0.76], dackton());
  if (torn) { lada(b, [0, 0.35, -0.08], [0.18, 0.12, 0.24], (x, y) => (Math.abs(y) < 0.015 ? 0x2a221b : 0xc9bda0)); tak(b, [0, 0.4, -0.08], 0.22, 0.28, 0.1, 0x3f4448); } else { segel(b, 0.02, 0.6, 0.26, 0.3, 0.2); }
  aror(b, torn ? 12 : 9, -0.4, 0.26, 0.155, 0.13, 0.15); for (const x of torn ? [-0.13, 0.13] : [0]) { b.stav([x, h + 0.14, -0.4], [x, h + 0.5, -0.4], 0.008, TRA, 0.005); vimpel(b, [x, h + 0.5, -0.4], 0.17, 0.14); }
}
/** Ångfartyg från 1860-talet: skrov med målad gång, skorsten och två riggade master utan segel. hjul: skovelhjul i kåpor. */
function angare(b, hjul) {
  const skrovfarg = (x, y) => (y > 0.055 && y < 0.115 ? F(SIDA) : y < 0.012 ? 0x7a4a38 : 0x34302c);
  skrov(b, [[-0.5, 0.05, 0.02, 0.15], [-0.42, 0.075, -0.03, 0.135], [-0.1, 0.09, -0.04, 0.12], [0.2, 0.085, -0.04, 0.125], [0.4, 0.05, -0.03, 0.145], [0.5, 0.005, 0.0, 0.165]], skrovfarg, dackton());
  b.stav([0, 0.12, 0.02], [0, 0.34, 0.0], 0.026, (x, y) => (y > 0.02 && y < 0.09 ? F(SIDA) : 0x2c2927)); lada(b, [0, 0.145, -0.2], [0.09, 0.05, 0.14], 0xa89474); lada(b, [0, 0.14, 0.13], [0.08, 0.04, 0.1], 0xa89474);
  for (const [z, h] of [[0.27, 0.56], [-0.12, 0.6], ...(hjul ? [[-0.36, 0.48]] : [])]) { b.stav([0, 0.1, z], [0, h, z], 0.0085, TRA, 0.005); for (const [y, w] of [[0.62, 0.15], [0.82, 0.11]]) b.stav([-w, h * y, z], [w, h * y, z], 0.005, TRA); for (const s of [-1, 1]) b.stav([s * 0.08, 0.12, z - 0.05], [0, h * 0.86, z], 0.0022, 0x4a4138); }
  b.stav([0, 0.15, 0.48], [0, 0.2, 0.64], 0.008, TRA, 0.004); b.stav([0, 0.57, -0.12], [0, 0.18, -0.5], 0.002, 0x4a4138); b.stav([0, 0.54, 0.27], [0, 0.19, 0.62], 0.002, 0x4a4138);
  vimpel(b, [0, 0.62, -0.12], 0.2, 0.09); vimpel(b, [0, 0.33, -0.5], 0.13, 0.08); b.stav([0, 0.15, -0.49], [0, 0.34, -0.5], 0.006, TRA, 0.004);
  if (hjul) for (const s of [-1, 1]) { b.lagg(new THREE.CylinderGeometry(0.11, 0.11, 0.055, 18, 1, false), (x, y, z) => (Math.hypot(x, z) < 0.08 ? F(SIDA) : 0x4a443c), { pos: [s * 0.12, 0.09, 0.02], rot: [0, 0, Math.PI / 2] }); }
}
/** Chata: låg däckslös pråm, spetsig i båda ändar, med en kanon. */
function chata(b) {
  skrov(b, [[-0.5, 0.01, 0.0, 0.1], [-0.3, 0.13, -0.03, 0.08], [0.3, 0.13, -0.03, 0.08], [0.5, 0.01, 0.0, 0.1]], (x, y) => (y > 0.05 ? F(SIDA) : TRA), dackton());
  b.stav([0, 0.11, -0.16], [0, 0.14, 0.24], 0.045, 0x3a3835, 0.028); lada(b, [0, 0.08, -0.04], [0.1, 0.05, 0.22], TRA);
  for (const [x, z] of [[-0.075, -0.2], [0.075, -0.16], [0.07, 0.1]]) { b.stav([x, 0.07, z], [x, 0.2, z], 0.022, F(SIDA), 0.018); b.lagg(new THREE.SphereGeometry(0.018, 8, 6), HUD, { pos: [x, 0.222, z] }); }
}
/** Krigselefant med nosen mot +z: kropp, huvud, öron, snabel och betar, ett täcke i sidans färg och en förare på nacken. */
function elefant(fig) {
  const G = 0x77716a, ben = (x, z) => kedja([[x * 0.95, 0.56, z, 0.085, 0.8], [x, 0.3, z + 0.01, 0.05], [x, 0.05, z + 0.012, 0.052]], { k: 0.03, del: 'hud' });
  return skulpt(fig, {
    former: [
      kedja([[0, 0.68, -0.42, 0.15, 0.95], [0, 0.72, -0.24, 0.2, 0.92], [0, 0.72, 0.0, 0.21, 0.92], [0, 0.74, 0.2, 0.18, 0.9]], { k: 0.05, del: 'hud' }),
      kedja([[0, 0.84, 0.3, 0.13, 0.9], [0, 0.92, 0.42, 0.13, 0.95], [0, 0.82, 0.5, 0.1, 0.9]], { k: 0.05, del: 'hud' }),
      kedja([[0, 0.78, 0.54, 0.066], [0, 0.58, 0.62, 0.05], [0, 0.36, 0.63, 0.038], [0, 0.2, 0.66, 0.028], [0, 0.17, 0.72, 0.024]], { k: 0.03, del: 'hud' }),
      ...[-1, 1].flatMap(d => [ben(d * 0.085, 0.2), ben(d * 0.085, -0.36)]),
      plagg([[-0.3, 0.226, 0.236], [-0.1, 0.242, 0.254], [0.1, 0.236, 0.248]], { rot: [Math.PI / 2, 0, 0], pos: [0, 0.725, 0], k: 0.004, del: 'tacke' }),
      // föraren
      ...[-1, 1].map(d => kedja([[d * 0.05, 1.04, 0.2, 0.05], [d * 0.13, 0.97, 0.3, 0.036], [d * 0.15, 0.82, 0.27, 0.028]], { k: 0.02, del: 'ben' })),
      kedja([[0, 1.05, 0.19, 0.075, 0.9], [0, 1.2, 0.19, 0.08, 0.75], [0, 1.27, 0.19, 0.045]], { k: 0.03, del: 'rock' }),
      kedja([[-0.09, 1.24, 0.19, 0.032], [-0.13, 1.12, 0.26, 0.026], [-0.08, 1.08, 0.36, 0.022]], { k: 0.015, del: 'rock' }), kedja([[0.09, 1.24, 0.19, 0.032], [0.13, 1.12, 0.26, 0.026], [0.08, 1.08, 0.36, 0.022]], { k: 0.015, del: 'rock' }),
      kedja([[0, 1.3, 0.19, 0.03], [0, 1.36, 0.195, 0.048]], { k: 0.015, del: 'huvud' }), kedja([[0, 1.39, 0.185, 0.062, 1], [0, 1.41, 0.185, 0.05]], { k: 0.01, del: 'hatt' }),
    ],
    farger: alla({ hud: G, tacke: SIDA, ben: 0xc7b994, rock: SIDA, huvud: HUD, hatt: LINNE }),
    foremal(b) {
      for (const d of [-1, 1]) {
        b.lagg(skold(0.13, 0.17, 0.03, v => (Math.cos(v) < -0.2 ? 0.86 : 1), 18), 0x857d74, { pos: [d * 0.19, 0.84, 0.31], rot: [0, d * 0.95, d * -0.12] });
        b.stav([d * 0.065, 0.74, 0.54], [d * 0.09, 0.62, 0.66], 0.022, 0xe6dcc2, 0.018).stav([d * 0.09, 0.62, 0.66], [d * 0.085, 0.62, 0.79], 0.018, 0xe6dcc2, 0.006);
      }
      b.stav([0, 0.76, -0.55], [0, 0.42, -0.62], 0.016, G, 0.01).stav([0, 0.42, -0.62], [0, 0.34, -0.62], 0.02, 0x3a342e, 0.008);
    },
  });
}
/** Kanon på hjullavett från 1800-talet, med två man. */
function kanon(b) {
  b.stav([0, 0.42, -0.45], [0, 0.56, 0.62], 0.1, 0x6f6440, 0.065); lada(b, [0, 0.3, -0.45], [0.12, 0.1, 0.8], TRA, [0.28, 0, 0]);
  for (const s of [-1, 1]) { b.lagg(new THREE.TorusGeometry(0.3, 0.032, 6, 22), 0x5a4532, { pos: [s * 0.2, 0.33, 0], rot: [0, Math.PI / 2, 0] }); for (let i = 0; i < 6; i++) { const v = i / 6 * TAU; b.stav([s * 0.2, 0.33, 0], [s * 0.2, 0.33 + Math.cos(v) * 0.29, Math.sin(v) * 0.29], 0.014, 0x5a4532); } }
}

/** Trirem: smalt skrov med ramm i vattenlinjen, tre rader åror, uppsvängd akter. dack: hela däcket täckt och högre, med sköldar längs relingen. */
function trirem(b, dack) {
  const h = dack ? 0.018 : 0;
  skrov(b, [[-0.5, 0.012, 0.03, 0.17], [-0.42, 0.045, -0.02, 0.12], [-0.2, 0.062, -0.035, 0.105 + h], [0.2, 0.062, -0.035, 0.105 + h], [0.42, 0.036, -0.03, 0.115 + h], [0.5, 0.008, -0.01, 0.13]], (x, y) => (y > 0.075 ? F(SIDA) : y < 0.02 ? 0x3d3129 : TRA), dackton());
  b.stav([0, 0.005, 0.44], [0, 0.0, 0.6], 0.02, 0x9a7a3a, 0.012); // rammen
  for (const s of [-1, 1]) b.lagg(new THREE.SphereGeometry(0.012, 8, 6), 0xe9e2d0, { pos: [s * 0.024, 0.085, 0.455] });
  let q = [0, 0.13, -0.47]; for (const p of [[0, 0.21, -0.53], [0, 0.27, -0.52], [0, 0.3, -0.47]]) { b.stav(q, p, 0.014, TRA2, 0.01); q = p; }
  if (!dack) b.stav([0, 0.12, 0.49], [0, 0.2, 0.5], 0.012, TRA2, 0.008);
  for (const [y, ut, fas] of [[0.045, 0.1, 0], [0.07, 0.125, 0.008], [0.095, 0.15, 0.016]]) for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const z = -0.34 + i * 0.045 + fas; b.stav([s * 0.058, y, z], [s * (0.058 + ut), 0.0, z - 0.035], 0.0032, TRA2, 0.0042); }
  if (dack) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.lagg(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 10), i % 2 ? 0xb9a884 : F(SIDA), { pos: [s * 0.064, 0.14, -0.28 + i * 0.07], rot: [0, 0, Math.PI / 2] });
  for (const z of [-0.2, 0, 0.2]) { b.stav([0.02, 0.1 + h, z], [0.02, 0.165 + h, z], 0.011, F(SIDA), 0.009); b.lagg(new THREE.SphereGeometry(0.0095, 8, 6), HUD, { pos: [0.02, 0.177 + h, z] }); }
}
/** Litet roddskepp med en rad åror och en mast med hoprullat segel. */
function roddskepp(b) {
  skrov(b, [[-0.5, 0.03, 0.04, 0.15], [-0.35, 0.07, -0.02, 0.1], [0, 0.085, -0.035, 0.09], [0.32, 0.06, -0.02, 0.1], [0.5, 0.008, 0.03, 0.15]], (x, y) => (y > 0.06 ? F(SIDA) : TRA), dackton());
  b.stav([0, 0.12, 0.48], [0, 0.14, 0.62], 0.012, TRA2, 0.006); aror(b, 12, -0.32, 0.3, 0.075, 0.08, 0.15); b.stav([0, 0.08, 0.06], [0, 0.46, 0.06], 0.011, TRA, 0.006).stav([-0.02, 0.33, -0.22], [0.02, 0.44, 0.32], 0.017, SEGEL, 0.01); vimpel(b, [0, 0.47, 0.06], 0.15, 0.07);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { b.stav([s * 0.045, 0.08, -0.26 + i * 0.12], [s * 0.04, 0.15, -0.27 + i * 0.12], 0.016, F(SIDA), 0.013); b.lagg(new THREE.SphereGeometry(0.014, 8, 6), HUD, { pos: [s * 0.04, 0.172, -0.27 + i * 0.12] }); }
}
/** Högt segelskepp med rundat skrov, kastell i för och akter och ett fyrkantigt segel. */
function segelskepp(b) {
  skrov(b, [[-0.5, 0.09, 0.05, 0.3], [-0.36, 0.14, -0.02, 0.24], [0, 0.165, -0.04, 0.17], [0.3, 0.12, -0.02, 0.21], [0.5, 0.015, 0.06, 0.29]], (x, y) => (y > 0.13 ? F(SIDA) : ((y / 0.04) % 1 + 1) % 1 < 0.2 ? 0x55402b : TRA), dackton());
  lada(b, [0, 0.31, -0.4], [0.2, 0.09, 0.2], plank(TRA2, 0x55402b)); lada(b, [0, 0.29, 0.36], [0.13, 0.07, 0.16], plank(TRA2, 0x55402b)); segel(b, 0.02, 0.86, 0.46, 0.4, 0.15); b.stav([0, 0.25, -0.36], [0, 0.6, -0.36], 0.01, TRA, 0.006); vimpel(b, [0, 0.89, 0.02], 0.18, 0.08);
}
/** Slagskepp från 1910-talet: fem dubbeltorn i mittlinjen och två skorstenar. mellan: mittornet står mellan skorstenarna, annars bakom dem. */
function slagskepp(b, mellan) {
  const f = 0x7b8287, m = 0x565d63;
  skrov(b, [[-0.5, 0.025, 0.0, 0.055], [-0.38, 0.062, -0.03, 0.055], [-0.1, 0.078, -0.035, 0.06], [0.15, 0.074, -0.035, 0.066], [0.36, 0.044, -0.03, 0.078], [0.5, 0.004, 0.0, 0.09]], (x, y) => (y < 0.006 ? 0x35373a : f), dackton());
  lada(b, [0, 0.082, 0.06], [0.1, 0.05, 0.34], f);
  for (const [z, y, s] of [[0.33, 0.088, 1], [0.25, 0.118, 1], [mellan ? 0.0 : -0.13, 0.1, -1], [-0.27, 0.108, -1], [-0.35, 0.074, -1]]) { b.stav([0, y - 0.05, z], [0, y - 0.01, z], 0.034, m); lada(b, [0, y, z], [0.066, 0.03, 0.07], f); for (const x of [-0.015, 0.015]) b.stav([x, y + 0.002, z + s * 0.03], [x, y + 0.008, z + s * 0.12], 0.006, m); }
  for (const z of mellan ? [0.08, -0.08] : [0.07, -0.03]) b.stav([0, 0.1, z], [0, 0.205, z], 0.025, m, 0.023);
  lada(b, [0, 0.13, 0.17], [0.075, 0.06, 0.06], f); lada(b, [0, 0.165, 0.175], [0.095, 0.014, 0.04], f); b.stav([0, 0.13, 0.15], [0, 0.34, 0.15], 0.008, m, 0.005); for (const s of [-1, 1]) if (!mellan) b.stav([s * 0.04, 0.12, 0.11], [0, 0.28, 0.15], 0.005, m); lada(b, [0, 0.28, 0.15], [0.036, 0.022, 0.036], m);
  b.stav([0, 0.1, -0.19], [0, 0.28, -0.19], 0.006, m, 0.004); vimpel(b, [0, 0.28, -0.19], 0.1, 0.05);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.stav([s * 0.066, 0.05, -0.12 + i * 0.055], [s * 0.092, 0.052, -0.1 + i * 0.055], 0.005, m);
}
/** Krigsfartyg från 1880- och 1890-talen med två skorstenar och två master. torn: kanonerna, [x, z, riktning, storlek]; vit eller grå. */
function kryssare(b, { farg, bred = 1, torn, skorsten = [0.07, -0.06], gul = 0xa88a52 }) {
  const m = 0x3a3b3b, h = 0.075;
  skrov(b, [[-0.5, 0.02 * bred, 0.02, h + 0.012], [-0.38, 0.055 * bred, -0.03, h], [-0.1, 0.075 * bred, -0.035, h], [0.18, 0.07 * bred, -0.035, h + 0.004], [0.38, 0.036 * bred, -0.03, h + 0.014], [0.47, 0.006, -0.01, h + 0.022], [0.5, 0.003, -0.02, 0.02]], (x, y) => (y < 0.004 ? 0x5b3b33 : y > h - 0.014 ? F(SIDA) : farg), 0xa3957a);
  lada(b, [0, h + 0.022, 0.02], [0.075 * bred, 0.045, 0.3], farg); lada(b, [0, h + 0.06, 0.17], [0.07, 0.03, 0.05], farg); lada(b, [0, h + 0.08, 0.17], [0.1, 0.008, 0.03], farg);
  for (const z of skorsten) b.stav([0, h, z], [0, h + 0.17, z - 0.004], 0.021, gul, 0.02).stav([0, h + 0.155, z - 0.004], [0, h + 0.175, z - 0.004], 0.0215, m);
  for (const [z, l] of [[0.21, 0.32], [-0.2, 0.3]]) { b.stav([0, h, z], [0, h + l, z - 0.008], 0.008, gul, 0.004); lada(b, [0, h + l * 0.62, z - 0.004], [0.034, 0.018, 0.034], m); b.stav([-0.06, h + l * 0.8, z - 0.006], [0.06, h + l * 0.8, z - 0.006], 0.003, m); }
  for (const [x, z, v, s] of torn) { const c = Math.sin(v), k = Math.cos(v); b.stav([x, h - 0.01, z], [x, h + 0.02 * s, z], 0.034 * s, farg); for (const q of s > 1.1 ? [0] : [-0.011, 0.011]) b.stav([x + k * q, h + 0.024 * s, z - c * q], [x + k * q + c * 0.11 * s, h + 0.034 * s, z - c * q + k * 0.11 * s], 0.0075 * s, m); }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.stav([s * 0.062 * bred, h * 0.72, -0.12 + i * 0.06], [s * 0.092 * bred, h * 0.76, -0.105 + i * 0.06], 0.005, m);
  vimpel(b, [0, h + 0.3, -0.21], 0.12, 0.06);
}
/** Slagskepp från 1910-talet ombyggt mellan krigen: fyra torn i mittlinjen, en skorsten och två trebenta master. Förenklat. */
function slagskeppFyra(b) {
  const f = 0x6d757b, m = 0x4b5258;
  skrov(b, [[-0.5, 0.03, 0.0, 0.055], [-0.38, 0.066, -0.03, 0.055], [-0.1, 0.084, -0.035, 0.06], [0.15, 0.08, -0.035, 0.066], [0.36, 0.05, -0.03, 0.078], [0.5, 0.004, 0.0, 0.09]], (x, y) => (y < 0.006 ? 0x35373a : f), dackton());
  lada(b, [0, 0.085, 0.0], [0.11, 0.055, 0.28], f);
  for (const [z, y, s] of [[0.33, 0.088, 1], [0.24, 0.12, 1], [-0.23, 0.112, -1], [-0.33, 0.076, -1]]) { b.stav([0, y - 0.05, z], [0, y - 0.01, z], 0.036, m); lada(b, [0, y, z], [0.074, 0.032, 0.076], f); for (const x of [-0.019, 0, 0.019]) b.stav([x, y + 0.002, z + s * 0.03], [x, y + 0.008, z + s * 0.12], 0.0055, m); }
  b.stav([0, 0.1, 0.01], [0, 0.23, 0.01], 0.03, m, 0.028);
  for (const z of [0.13, -0.12]) { for (const [x, d] of [[0, 0.03], [-0.035, -0.03], [0.035, -0.03]]) b.stav([x, 0.1, z + d], [0, 0.33, z], 0.006, m); lada(b, [0, 0.335, z], [0.055, 0.035, 0.05], f); }
  lada(b, [0, 0.14, 0.15], [0.08, 0.06, 0.05], f); vimpel(b, [0, 0.4, -0.12], 0.1, 0.05);
}
/** Enmotorigt lågvingat plan utan dubbla vingar, med lång huv. Samma grundform som torpedplanet i js/figurer-sjoslag.js, grövre. */
function lagvingat(b) {
  const f = F(SIDA), vinge = (s, z0, d0, z1, d1, x1, y0, y1) => { const F2 = new THREE.Shape([[0, z0 + d0 / 2], [x1 * 0.9, z1 + d1 / 2], [x1, z1], [x1 * 0.9, z1 - d1 / 2], [0, z0 - d0 / 2]].map(([x, z]) => new THREE.Vector2(x, z))); const g = new THREE.ExtrudeGeometry(F2, { depth: 0.012, bevelEnabled: false }).rotateX(Math.PI / 2); g.scale(s, 1, 1); if (s < 0) { const i = g.attributes.position.array; for (let k = 0; k < i.length; k += 9) for (let q = 0; q < 3; q++) [i[k + 3 + q], i[k + 6 + q]] = [i[k + 6 + q], i[k + 3 + q]]; g.computeVertexNormals(); } b.lagg(g, f, { pos: [0, y0, 0], rot: [0, 0, s * Math.atan2(y1 - y0, x1)] }); };
  planskrov(b, [[-0.5, 0.17, 0.01], [-0.32, 0.158, 0.034], [-0.05, 0.15, 0.052], [0.2, 0.14, 0.055], [0.3, 0.138, 0.054]], f); b.lagg(new THREE.CylinderGeometry(0.05, 0.056, 0.06, 14).rotateX(Math.PI / 2), 0x2f3134, { pos: [0, 0.138, 0.32] });
  b.lagg(new THREE.SphereGeometry(0.036, 10, 8).scale(1, 0.95, 4.4), (x, y, z) => (Math.abs(((z * 18) % 1 + 1) % 1 - 0.5) > 0.4 ? 0x5d635c : 0x23282c), { pos: [0, 0.19, 0.0] });
  for (const s of [-1, 1]) { vinge(s, 0.1, 0.24, 0.07, 0.11, 0.62, 0.12, 0.165); vinge(s, -0.42, 0.13, -0.43, 0.07, 0.22, 0.175, 0.178); }
  lada(b, [0, 0.235, -0.45], [0.01, 0.13, 0.1], f, [-0.2, 0, 0]); for (const v of [0.4, 2.5, 4.6]) b.stav([0, 0.138, 0.355], [Math.cos(v) * 0.13, 0.138 + Math.sin(v) * 0.13, 0.355], 0.009, 0x2a2b2c, 0.005);
}
/** Storkanon av brons utan hjul, i en bädd av stockar, med stenkulor bredvid. */
function storkanon(b) {
  for (let i = 0; i < 6; i++) b.stav([-0.34, 0.06, -0.5 + i * 0.19], [0.34, 0.06, -0.5 + i * 0.19], 0.06, i % 2 ? TRA : TRA2); for (const s of [-1, 1]) b.stav([s * 0.24, 0.17, -0.56], [s * 0.24, 0.17, 0.5], 0.065, TRA2);
  b.stav([0, 0.28, -0.62], [0, 0.31, -0.18], 0.1, 0x7d6a3c).stav([0, 0.31, -0.18], [0, 0.37, 0.66], 0.165, 0x8a7543, 0.175); for (const z of [-0.18, 0.2, 0.62]) b.lagg(new THREE.TorusGeometry(0.172, 0.022, 6, 20), 0x6f5d33, { pos: [0, 0.31 + (z + 0.18) * 0.07, z] }); b.lagg(new THREE.CircleGeometry(0.12, 16), 0x1d1a16, { pos: [0, 0.372, 0.668] });
  for (const [x, y, z] of [[0.55, 0.11, -0.3], [0.55, 0.11, -0.07], [0.55, 0.28, -0.18]]) b.lagg(new THREE.SphereGeometry(0.11, 10, 8), 0xa39c8c, { pos: [x, y, z] });
}
/** Band med hjul på var sida. l: längd, h: höjd, x: läge i sidled, b0: bredd. */
function band(b, l, h, x, b0) {
  for (const s of [-1, 1]) {
    lada(b, [s * x, h * 0.5, 0], [b0, h, l * 0.76], (px, y, z) => (Math.abs(y) > h * 0.4 ? (((z * 30) % 1 + 1) % 1 < 0.35 ? 0x26241f : 0x45413a) : 0x34312b));
    for (const e of [-1, 1]) b.lagg(new THREE.CylinderGeometry(h * 0.5, h * 0.5, b0, 12), 0x3a372f, { pos: [s * x, h * 0.5, e * l * 0.38], rot: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 6; i++) b.lagg(new THREE.CylinderGeometry(h * 0.3, h * 0.3, b0 * 1.08, 10), 0x6d675a, { pos: [s * x, h * 0.32, (i / 5 - 0.5) * l * 0.7], rot: [0, 0, Math.PI / 2] });
  }
}
/** Stridsvagn med nosen mot +z. hog: hög vagn med rundat torn och snedställd front, annars låg med kantigt torn. */
function stridsvagn(b, hog) {
  const f = F(SIDA), m = (x, y, z) => (Math.abs(((z * 7) % 1 + 1) % 1 - 0.5) > 0.47 ? 0x3a372f : f);
  band(b, 1, 0.17, 0.19, 0.075);
  if (hog) {
    lada(b, [0, 0.21, -0.06], [0.45, 0.15, 0.76], m); lada(b, [0, 0.2, 0.36], [0.44, 0.03, 0.24], f, [0.85, 0, 0]); lada(b, [0, 0.12, 0.42], [0.3, 0.12, 0.08], f);
    b.lagg(new THREE.CylinderGeometry(0.135, 0.165, 0.13, 14, 2), f, { pos: [0, 0.35, 0.02] }).lagg(new THREE.SphereGeometry(0.135, 14, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.3, 1), f, { pos: [0, 0.415, 0.02] });
    b.stav([0, 0.355, 0.16], [0, 0.365, 0.52], 0.024, 0x4a463c, 0.017); lada(b, [0, 0.35, 0.17], [0.13, 0.09, 0.05], f);
  } else {
    lada(b, [0, 0.185, -0.02], [0.43, 0.09, 0.84], m); lada(b, [0, 0.24, -0.02], [0.32, 0.05, 0.56], m); lada(b, [0, 0.13, 0.42], [0.3, 0.1, 0.1], f, [-0.4, 0, 0]);
    lada(b, [0, 0.325, 0.0], [0.24, 0.12, 0.27], f); lada(b, [0, 0.32, 0.16], [0.18, 0.1, 0.07], f, [-0.25, 0, 0]);
    b.lagg(new THREE.CylinderGeometry(0.05, 0.055, 0.045, 10), f, { pos: [0, 0.405, -0.07] }).stav([0, 0.325, 0.18], [0, 0.33, 0.48], 0.018, 0x4a463c, 0.013);
  }
}
/** Den första sortens stridsvagn: romboid med band runt hela skrovet, kanoner i utbyggnader på sidorna, inget torn och två styrhjul bak. */
/** Stridsvagn med lågt skrov, lutande sidor och ett runt torn långt fram. Vit vinterfärg utan märken. */
function rundtorn(b) {
  const f = 0xd9dad3, m = (x, y, z) => (Math.sin(x * 21 + z * 13) * Math.sin(z * 17 - x * 9 + y * 11) > 0.42 ? 0x8f9484 : f);
  band(b, 1, 0.17, 0.2, 0.08);
  const F2 = new THREE.Shape([[-0.23, 0.13], [0.23, 0.13], [0.23, 0.17], [0.16, 0.26], [-0.16, 0.26], [-0.23, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)));
  b.lagg(new THREE.ExtrudeGeometry(F2, { depth: 0.8, bevelEnabled: false, steps: 6 }), m, { pos: [0, 0, -0.44] }); lada(b, [0, 0.2, 0.4], [0.33, 0.02, 0.2], f, [0.95, 0, 0]);
  b.lagg(new THREE.CylinderGeometry(0.11, 0.155, 0.12, 16, 2).scale(1, 1, 1.2), m, { pos: [0, 0.32, 0.08] }).lagg(new THREE.SphereGeometry(0.11, 14, 5, 0, TAU, 0, Math.PI / 2).scale(1, 0.25, 1.2), f, { pos: [0, 0.38, 0.08] });
  b.stav([0, 0.325, 0.22], [0, 0.34, 0.62], 0.02, 0x5a5c56, 0.015); lada(b, [0, 0.325, 0.23], [0.1, 0.07, 0.06], f);
}
function romboid(b) {
  const f = F(SIDA), kant = [[-0.5, 0.12], [-0.4, 0.0], [0.2, 0.0], [0.5, 0.21], [0.47, 0.31], [0.34, 0.34], [-0.3, 0.29]];
  const skiva = (s, x, bredd, farg) => { const F2 = new THREE.Shape(kant.map(([z, y]) => new THREE.Vector2(z * s, (y - 0.17) * s + 0.17))); b.lagg(new THREE.ExtrudeGeometry(F2, { depth: bredd, bevelEnabled: false }).rotateY(-Math.PI / 2), farg, { pos: [x + bredd / 2, 0, 0] }); };
  for (const s of [-1, 1]) {
    skiva(1, s * 0.17, 0.1, (x, y, z) => (((z + y) * 26 % 1 + 1) % 1 < 0.35 ? 0x26241f : 0x45413a)); skiva(0.86, s * 0.17, 0.115, f);
    for (let i = 0; i < kant.length; i++) { const [z0, y0] = kant[i], [z1, y1] = kant[(i + 1) % kant.length], n = Math.round(Math.hypot(z1 - z0, y1 - y0) / 0.05); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, z = z0 + (z1 - z0) * u, y = y0 + (y1 - y0) * u; lada(b, [s * 0.17, Math.max(y, 0.008), z], [0.104, 0.014, 0.022], 0x5a554a, [-Math.atan2(y1 - y0, z1 - z0), 0, 0]); } } // bandets länkar
    lada(b, [s * 0.265, 0.15, 0.02], [0.1, 0.15, 0.24], f); lada(b, [s * 0.26, 0.15, 0.15], [0.08, 0.13, 0.05], f, [0, s * 0.5, 0]); b.stav([s * 0.275, 0.16, 0.13], [s * 0.29, 0.165, 0.42], 0.017, 0x3a372f, 0.013);
    b.lagg(new THREE.TorusGeometry(0.075, 0.012, 5, 16), 0x4a443a, { pos: [s * 0.06, 0.085, -0.72], rot: [0, Math.PI / 2, 0] }); for (let i = 0; i < 4; i++) { const v = i / 4 * Math.PI; b.stav([s * 0.06, 0.085 - Math.cos(v) * 0.07, -0.72 - Math.sin(v) * 0.07], [s * 0.06, 0.085 + Math.cos(v) * 0.07, -0.72 + Math.sin(v) * 0.07], 0.006, 0x4a443a); }
    b.stav([s * 0.05, 0.13, -0.42], [s * 0.05, 0.09, -0.72], 0.012, 0x4a443a);
  }
  lada(b, [0, 0.17, 0], [0.25, 0.22, 0.72], f); lada(b, [0, 0.33, 0.26], [0.2, 0.09, 0.14], f); lada(b, [0, 0.335, 0.333], [0.13, 0.02, 0.006], 0x1f1c18); lada(b, [0, 0.29, -0.06], [0.1, 0.04, 0.3], 0x4a463c); b.stav([-0.09, 0.085, -0.72], [0.09, 0.085, -0.72], 0.01, 0x4a443a);
}
/** Flygplan med nosen mot +z. Skrovet av tvärsnitt [z, y, radie], vingar som tunna skivor; band ger färgen över vingen. */
const planskrov = (b, snitt, farg) => { for (let i = 1; i < snitt.length; i++) { const [z0, y0, r0] = snitt[i - 1], [z1, y1, r1] = snitt[i]; b.stav([0, y0, z0], [0, y1, z1], r0, farg, r1); } };
/** Tvåsitsigt dubbeldäckat spaningsflygplan med öppna sittrum. */
function dubbeldackare(b) {
  const f = F(SIDA), duk = (x, y, z) => (Math.abs(((x * 16) % 1 + 1) % 1 - 0.5) > 0.42 ? 0x8f8874 : f);
  planskrov(b, [[-0.5, 0.17, 0.012], [-0.1, 0.15, 0.045], [0.22, 0.14, 0.055], [0.36, 0.14, 0.05]], f); b.lagg(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 12).rotateX(Math.PI / 2), 0x3a372f, { pos: [0, 0.14, 0.38] });
  lada(b, [0, 0.1, 0.12], [1.12, 0.012, 0.17], duk); lada(b, [0, 0.29, 0.16], [1.2, 0.012, 0.17], duk);
  for (const x of [-0.48, -0.26, -0.06, 0.06, 0.26, 0.48]) for (const z of [0.06, 0.2]) b.stav([x, 0.1, z - 0.02], [x, 0.29, z + 0.02], 0.006, 0x6b5740);
  lada(b, [0, 0.175, -0.45], [0.38, 0.01, 0.12], f); lada(b, [0, 0.23, -0.49], [0.01, 0.13, 0.11], f); lada(b, [0, 0.14, 0.415], [0.34, 0.03, 0.01], 0x5a4331, [0, 0, 0.6]);
  for (const s of [-1, 1]) { b.stav([s * 0.05, 0.1, 0.16], [s * 0.09, 0.035, 0.2], 0.008, 0x6b5740); b.lagg(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 12), 0x2a2723, { pos: [s * 0.1, 0.035, 0.2], rot: [0, 0, Math.PI / 2] }); }
  for (const z of [0.02, -0.08]) b.lagg(new THREE.SphereGeometry(0.026, 9, 7), HUD, { pos: [0, 0.215, z] }).lagg(new THREE.SphereGeometry(0.029, 9, 5, 0, TAU, 0, Math.PI / 2), 0x4a3a2c, { pos: [0, 0.218, z] });
}
/** Tvåmotorigt transportplan från 1940-talet med svarta och vita ränder runt vingar och kropp. */
function transportplan(b) {
  const f = 0x6c6f62, rand = v => { const k = Math.floor(v); return k < 0 || k > 4 ? null : k % 2 ? 0x1f2022 : 0xe9e6da; };
  planskrov(b, [[-0.5, 0.17, 0.014], [-0.3, 0.145, 0.04]], f); for (let k = 0; k < 5; k++) planskrov(b, [[-0.3 + k * 0.035, 0.145 - k * 0.002, 0.041 + k * 0.004], [-0.265 + k * 0.035, 0.143 - k * 0.002, 0.045 + k * 0.004]], rand(k));
  planskrov(b, [[-0.125, 0.135, 0.062], [0.3, 0.13, 0.062], [0.42, 0.125, 0.045], [0.47, 0.12, 0.018]], f); lada(b, [0, 0.165, 0.39], [0.07, 0.025, 0.02], 0x23262a, [-0.6, 0, 0]);
  for (const s of [-1, 1]) {
    b.lagg(new THREE.BoxGeometry(0.7, 0.016, 0.22, 40, 1, 2), (x, y, z) => rand((s * x + 0.13) / 0.036) ?? f, { pos: [s * 0.37, 0.125, 0.1], rot: [0, s * 0.13, s * 0.07] });
    b.stav([s * 0.2, 0.115, 0.05], [s * 0.2, 0.115, 0.3], 0.036, f, 0.042); for (const v of [0.5, 2.6, 4.7]) b.stav([s * 0.2, 0.115, 0.32], [s * 0.2 + Math.cos(v) * 0.1, 0.115 + Math.sin(v) * 0.1, 0.32], 0.009, 0x2a2b2c, 0.006);
  }
  lada(b, [0, 0.185, -0.44], [0.42, 0.012, 0.11], f); lada(b, [0, 0.25, -0.46], [0.012, 0.16, 0.12], f, [-0.2, 0, 0]);
}
/** En fallskärm med en soldat under. Tas ner på marken av scenen (faller). */
function fallskarm(b) {
  b.lagg(new THREE.SphereGeometry(0.34, 18, 7, 0, TAU, 0, Math.PI * 0.46).scale(1, 0.72, 1), (x, y, z) => (Math.abs(((Math.atan2(x, z) / TAU * 12) % 1 + 1) % 1 - 0.5) > 0.42 ? 0x7f7c70 : 0xbdb9a8), { pos: [0, 0.78, 0] });
  for (let i = 0; i < 8; i++) { const v = i / 8 * TAU; b.stav([0, 0.27, 0], [Math.sin(v) * 0.33, 0.8, Math.cos(v) * 0.33], 0.0035, 0x8a8577); }
  b.stav([0, 0.13, 0], [0, 0.26, 0], 0.034, F(SIDA), 0.028); for (const s of [-1, 1]) b.stav([s * 0.018, 0.14, 0], [s * 0.026, 0.005, 0.012], 0.018, F(SIDA), 0.013).stav([s * 0.03, 0.24, 0], [s * 0.03, 0.34, 0], 0.012, F(SIDA)); b.lagg(new THREE.SphereGeometry(0.026, 9, 7), HUD, { pos: [0, 0.295, 0] }).lagg(new THREE.SphereGeometry(0.033, 10, 6, 0, TAU, 0, Math.PI / 2), 0x5c5f46, { pos: [0, 0.298, 0] });
}
/** En sittande eller stående rad människor i en båt: hjälm och axlar. */
const folk = (b, rader, y) => { for (const [x, z] of rader) { b.stav([x, y - 0.05, z], [x, y + 0.02, z], 0.026, F(SIDA), 0.022); b.lagg(new THREE.SphereGeometry(0.021, 8, 6), HUD, { pos: [x, y + 0.04, z] }).lagg(new THREE.SphereGeometry(0.027, 9, 5, 0, TAU, 0, Math.PI / 2), 0x565a44, { pos: [x, y + 0.043, z] }); } };
/** Landstigningsbåt: öppen låda med ramp i fören. */
function landstigningsbat(b) {
  const f = 0x6a7078;
  skrov(b, [[-0.5, 0.13, 0.0, 0.17], [-0.3, 0.15, -0.04, 0.16], [0.2, 0.15, -0.04, 0.17], [0.46, 0.14, 0.0, 0.2]], f, 0x4f4a40);
  for (const s of [-1, 1]) lada(b, [s * 0.145, 0.19, 0.0], [0.014, 0.07, 0.92], (x, y) => (y > 0.012 ? F(SIDA) : f)); lada(b, [0, 0.15, 0.47], [0.28, 0.2, 0.02], (x, y) => (Math.abs(((y * 22) % 1 + 1) % 1) < 0.2 ? 0x4c5158 : f), [-0.18, 0, 0]);
  lada(b, [0, 0.2, -0.38], [0.24, 0.09, 0.16], f); const r = []; for (let i = 0; i < 6; i++) for (const x of [-0.08, 0, 0.08]) r.push([x + 0.01 * (i % 2), 0.32 - i * 0.1]); folk(b, r, 0.2);
}
/** Amfibietraktor: hög sluten låda på band som både går i vatten och på land. */
function amfibietraktor(b) {
  band(b, 1, 0.24, 0.2, 0.09); lada(b, [0, 0.23, -0.02], [0.36, 0.26, 0.8], (x, y) => (y > 0.07 ? F(SIDA) : 0x60665c)); lada(b, [0, 0.27, 0.42], [0.34, 0.03, 0.24], 0x60665c, [0.75, 0, 0]);
  const r = []; for (let i = 0; i < 5; i++) for (const x of [-0.09, 0.09]) r.push([x, 0.24 - i * 0.12]); folk(b, r, 0.38);
}
/** Örlogsfartyg från mitten av 1900-talet: smalt skrov, två skorstenar, kanontorn för och akter. */
function jagare(b) {
  const f = 0x7d858b, m = 0x5a6167;
  skrov(b, [[-0.5, 0.03, 0.0, 0.05], [-0.35, 0.048, -0.02, 0.055], [0, 0.052, -0.025, 0.06], [0.25, 0.04, -0.02, 0.08], [0.5, 0.004, 0.01, 0.1]], (x, y) => (y < 0.008 ? 0x3d3f42 : f), dackton());
  lada(b, [0, 0.095, 0.1], [0.07, 0.07, 0.14], f); lada(b, [0, 0.14, 0.12], [0.055, 0.03, 0.07], f); lada(b, [0, 0.08, -0.08], [0.06, 0.04, 0.24], f);
  for (const z of [0.01, -0.12]) b.stav([0, 0.09, z], [0, 0.18, z - 0.012], 0.02, m);
  for (const [z, y, s] of [[0.33, 0.1, 1], [0.24, 0.115, 1], [-0.26, 0.075, -1], [-0.35, 0.07, -1]]) { lada(b, [0, y, z], [0.045, 0.03, 0.05], f); for (const x of [-0.01, 0.01]) b.stav([x, y, z + s * 0.02], [x, y + 0.012, z + s * 0.08], 0.005, m); }
  b.stav([0, 0.15, 0.08], [0, 0.31, 0.06], 0.006, m, 0.004); b.stav([-0.04, 0.26, 0.065], [0.04, 0.26, 0.065], 0.003, m); vimpel(b, [0, 0.31, 0.06], 0.08, 0.045);
}

/**
 * Typerna. hojd och gap är i skissens enheter (slagets bredd är cirka 100), matt är formens höjd i egna enheter. skott: arrow, spear, musket, rifle,
 * cannon eller gun; rider: hästens ben rör sig; stilla: går aldrig; flyger: höjden över marken i skissens enheter; faller: sjunker till marken medan den visas; vagn: två hästar med en vagn efter sig; grov: hög men byggd som en soldat; bygg får (figur) och ger en generator eller fyller ett Foremal.
 */
const PANSARHAST = { hatt: 'spets', pansar: 0x7f8386 }, SOLD = { hojd: 6.4, gap: 3, matt: 1.4 }, HAST = { hojd: 7.2, gap: 5, djup: 1.5, matt: 1.4, rider: true }, FARTYG = { flyter: true, oreda: 0.12 };
const flack = (a, b) => (x, y, z) => (brus(x * 9 + 4, y * 9 + 2, z) > 0.62 ? b : a); // kohudens fläckar
const KOHUD = (a, b) => ({ hatt: 'band', hattfarg: 0x2d2622, band: 0x7a5a3a, rock: [0.62, 0.15, 0x6b4c34], ovre: HUD, arm: HUD, ben: HUD, vad: HUD, sko: HUD, vapen: 'stotspjut', skoldform: 'ko', skoldfarg: flack(a, b), skoldkant: 0x6b4c34 });
export const FIGURER = {
  // Cannae. Libyerna bar erövrad romersk utrustning och har därför samma figur som romarna
  'roman-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'spets', hattfarg: 0xa8864a, pansar: 0x7f8386, rock: [0.52, 0.165, LINNE], skoldform: 'oval', vapen: 'spjut' }) },
  'celtic-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'har', hattfarg: 0x8a6a42, ovre: HUD, arm: null, rock: [0.62, 0.15, 0x8a7350], ben: 0x7d6a4c, vad: 0x7d6a4c, skoldform: 'oval', vapen: 'svard' }) },
  'iberian-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'har', hattfarg: 0x3f342a, rock: [0.56, 0.16, LINNE], arm: LINNE, balte: 0x6d3a55, skoldform: 'oval', vapen: 'svard' }) },
  'heavy-horse': { ...HAST, bygg: f => ryttare(f, { ...PANSARHAST, hattfarg: 0xa8864a, rock: LINNE, ben: HUD, skoldform: 'rund' }) },
  'numidian-horse': { ...HAST, hojd: 6.8, skott: 'spear', bygg: f => ryttare(f, { hast: 0x8a7258, tacke: 0x8a7258, rock: SIDA, ben: HUD, hatt: 'har', hattfarg: 0x3a3028, skoldform: 'liten', skoldfarg: 0xb79f78 }) },
  // Hattin
  'crusader-knight': { ...HAST, bygg: f => ryttare(f, { hast: 0x5b4636, tacke: 0xb7a888, rock: 0x8b8f92, ben: 0x8b8f92, pansar: 0x8b8f92, hatt: 'spets', skoldform: 'droppe' }) },
  'crusader-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'spets', rock: [0.48, 0.17, 0xa99a78], pansar: 0x9a8a68, arm: 0xa99a78, ben: 0x6f6350, vad: 0x6f6350, skoldform: 'droppe', vapen: 'spjut' }) },
  'turkish-horse-archer': { ...HAST, hojd: 6.9, skott: 'arrow', bygg: f => ryttare(f, { hast: 0x7b5a41, tacke: 0xc2a469, rock: SIDA, ben: 0xc7b994, hatt: 'spets', hattfarg: 0x9a8a5a, vapen: 'bage' }) },
  // Hansan
  panokseon: { ...FARTYG, hojd: 8.6, gap: 11, matt: 0.78, skott: 'cannon', mynning: 0.22, bygg: (f, b) => panokseon(b) },
  'turtle-ship': { ...FARTYG, hojd: 4.6, gap: 11, matt: 0.42, skott: 'cannon', mynning: 0.4, bygg: (f, b) => skoldpaddsskepp(b) },
  atakebune: { ...FARTYG, hojd: 6, gap: 9.5, matt: 0.5, bygg: (f, b) => atakebune(b) },
  sekibune: { ...FARTYG, hojd: 5.6, gap: 7.5, matt: 0.6, bygg: (f, b) => atakebune(b, false) },
  // Panipat
  'matchlock-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'turban', hattfarg: LINNE, rock: [0.42, 0.17, SIDA], ben: LINNE, vad: LINNE, vapen: 'gevar', sikte: true }) },
  'sword-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'turban', hattfarg: LINNE, rock: [0.46, 0.17, SIDA], ben: 0xc7b994, vad: 0xc7b994, vapen: 'svard', skoldform: 'rund', skoldfarg: 0x5f4a38 }) },
  'mail-horse': { ...HAST, bygg: f => ryttare(f, { hast: 0x5b4636, tacke: SIDA, rock: SIDA, pansar: 0x7f8386, ben: 0xc7b994, hatt: 'spets' }) },
  'war-elephant': { hojd: 11, gap: 11, djup: 1.2, matt: 1.45, rider: true, bygg: f => elefant(f) },
  // Crécy. Hästarna är utan rustning och täcke: täcket har hästens färg
  'longbow-foot': { ...SOLD, skott: 'arrow', bygg: f => soldat(f, { hatt: 'kalott', rock: [0.5, 0.17, SIDA], ben: 0x7d6a4c, vad: 0x7d6a4c, vapen: 'bage' }) },
  'mail-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'spets', rock: [0.5, 0.17, SIDA], ovre: SIDA, arm: 0x7f8386, ben: 0x7f8386, vad: 0x7f8386, sko: 0x6d7174, vapen: 'spjut', skoldform: 'rak' }) },
  'crossbow-foot': { ...SOLD, skott: 'arrow', bygg: f => soldat(f, { hatt: 'kalott', rock: [0.5, 0.17, SIDA], ben: 0x6f6350, vad: 0x6f6350, vapen: 'armborst', sikte: true }) },
  'lance-horse': { ...HAST, bygg: f => ryttare(f, { tacke: 0x6a4a38, rock: SIDA, ben: 0x7f8386, hatt: 'spets', skoldform: 'rak' }) },
  // Nagashino
  'cone-hat-gunner': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'kon', hattfarg: 0x3a332c, rock: [0.56, 0.17, SIDA], pansar: 0x4a423a, arm: SIDA, ben: 0xb8ab8c, vad: 0x4a423a, vapen: 'gevar', sikte: true }) },
  'cone-hat-spear': { ...SOLD, bygg: f => soldat(f, { hatt: 'kon', hattfarg: 0x3a332c, rock: [0.56, 0.17, SIDA], pansar: 0x4a423a, arm: SIDA, ben: 0xb8ab8c, vad: 0x4a423a, vapen: 'langspjut' }) },
  'plate-skirt-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'nackskydd', hattfarg: 0x3f3a36, rock: [0.55, 0.185, SIDA], pansar: SIDA, arm: 0x4a423a, ben: 0x5a5248, vad: 0x3f3a36, vapen: 'spjut' }) },
  // Riachuelo. rokare: skorstenens läge [z, y] i formens egna mått
  'paddle-steamer': { ...FARTYG, hojd: 7.4, gap: 11, matt: 0.6, skott: 'cannon', mynning: 0.25, rokare: [0, 0.34], bygg: (f, b) => angare(b, true) },
  'screw-steamer': { ...FARTYG, hojd: 6.6, gap: 10, matt: 0.6, skott: 'cannon', mynning: 0.25, rokare: [0, 0.34], bygg: (f, b) => angare(b, false) },
  'gun-barge': { ...FARTYG, hojd: 2.1, gap: 6, matt: 0.24, skott: 'cannon', mynning: 0.7, bygg: (f, b) => chata(b) },
  // Salamis
  'greek-trireme': { ...FARTYG, hojd: 4.4, gap: 6.2, matt: 0.3, bygg: (f, b) => trirem(b, false) },
  'persian-trireme': { ...FARTYG, hojd: 4.4, gap: 6.2, matt: 0.3, bygg: (f, b) => trirem(b, true) },
  // Gettysburg
  'union-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'keps', hattfarg: 0x2c3444, rock: [0.62, 0.165, SIDA], ben: 0x7f93a8, vad: 0x7f93a8, sko: 0x2c2723, vapen: 'gevar', packning: 0x3a332c, sikte: true }) },
  'confederate-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'brattad', hattfarg: 0x6d5a44, rock: [0.62, 0.165, 0x8d8a7e], balte: SIDA, ben: 0x8a7a60, vad: 0x8a7a60, sko: 0x3a3028, vapen: 'gevar', packning: SIDA, sikte: true }) },
  // Adwa. Den etiopiska soldaten bär en vit bomullsschal med en bård i sidans färg
  'sun-helmet-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'tropik', hattfarg: 0xd9cfb4, rock: [0.62, 0.16, 0xd6ccb2], balte: SIDA, ben: 0xd6ccb2, vad: 0x6f6350, sko: 0x3a3028, vapen: 'gevar', packning: SIDA, sikte: true }) },
  'fez-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'fez', hattfarg: 0x9c3328, rock: [0.6, 0.165, 0xdfd6bf], balte: SIDA, ben: 0xdfd6bf, vad: HUD, sko: HUD, vapen: 'gevar', packning: SIDA, sikte: true }) },
  'shawl-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'har', hattfarg: 0x2d2622, rock: [0.56, 0.165, SIDA], ovre: 0xe4dcc8, arm: 0xe4dcc8, balte: 0x6b4a30, ben: 0xe4dcc8, vad: HUD, sko: HUD, mantel: 0xe4dcc8, vapen: 'gevar', sikte: true }) },
  'shawl-horse': { ...HAST, bygg: f => ryttare(f, { hast: 0x6d4f3a, tacke: SIDA, rock: 0xe4dcc8, ben: 0xe4dcc8, hatt: 'har', hattfarg: 0x2d2622, skoldform: 'rund', skoldfarg: SIDA }) },
  // Isandlwana. Det röda pannbandet är källans skillnad mellan de två afrikanska typerna; tyget och sköldfärgen är valda. Skölden är av kohud, lika inom ett regemente
  'red-coat-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'tropik', hattfarg: 0xc4ad84, rock: [0.62, 0.165, 0xa8372b], balte: 0xe4dcc8, ben: 0x2f3648, vad: 0x2a2623, sko: 0x2a2623, vapen: 'gevar', sikte: true }) },
  'red-band-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'band', hattfarg: 0x2d2622, band: 0xc43324, rock: [0.6, 0.155, 0x7a6248], ovre: 0xa8977a, arm: null, vad: HUD, sko: HUD, vapen: 'stotspjut', skoldform: 'ko', skoldfarg: 0x7b5b40 }) },
  'carbine-horse': { ...HAST, skott: 'rifle', bygg: f => ryttare(f, { hast: 0x5b4636, tacke: 0x8a7450, rock: 0xa58b5c, ben: 0xa58b5c, hatt: 'slokhatt', hattfarg: 0x6d5a44, vapen: 'karbin' }) },
  'pale-shield-foot': { ...SOLD, bygg: f => soldat(f, KOHUD(0xe0d6c0, 0x8a5a3c)) },
  'dark-shield-foot': { ...SOLD, bygg: f => soldat(f, KOHUD(0x37302b, 0xd8cdb6)) },
  // El Alamein
  'dish-helmet-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'fat', hattfarg: 0x8d8468, rock: [0.66, 0.155, SIDA], ben: SIDA, vad: 0x9a9072, sko: 0x3a3028, vapen: 'gevar', packning: 0x8a7f62, sikte: true }) },
  'steel-helmet-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'stal', hattfarg: 0x5f6250, rock: [0.64, 0.155, SIDA], ben: SIDA, vad: 0x3a342c, sko: 0x2c2723, vapen: 'gevar', packning: 0x6a604a, sikte: true }) },
  'tall-tank': { hojd: 5.1, gap: 11, matt: 0.45, skott: 'gun', mynning: 0.52, bygg: (f, b) => stridsvagn(b, true) },
  'low-tank': { hojd: 4.7, gap: 11, matt: 0.43, skott: 'gun', mynning: 0.48, bygg: (f, b) => stridsvagn(b, false) },
  // Inchon
  'round-helmet-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'rund', hattfarg: 0x5c5f46, rock: [0.66, 0.155, SIDA], ben: SIDA, vad: 0x857b5e, sko: 0x3a3028, vapen: 'gevar', packning: 0x6a6448, sikte: true }) },
  'landing-craft': { ...FARTYG, hojd: 2.7, gap: 7, matt: 0.26, bygg: (f, b) => landstigningsbat(b) },
  'landing-tractor': { ...FARTYG, hojd: 3.4, gap: 6.5, matt: 0.42, bygg: (f, b) => amfibietraktor(b) },
  destroyer: { ...FARTYG, hojd: 5.6, gap: 9, matt: 0.31, skott: 'cannon', mynning: 0.3, bygg: (f, b) => jagare(b) },
  // Hastings. Yxan är huskarlens; den runda skölden bars på båda sidor
  'axe-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'spets', rock: [0.46, 0.17, 0x7f8386], ovre: 0x7f8386, arm: 0x7f8386, balte: SIDA, ben: 0x7d6a4c, vad: 0x7d6a4c, vapen: 'yxa', skoldform: 'droppe' }) },
  'round-shield-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'spets', rock: [0.5, 0.17, SIDA], ben: 0x7d6a4c, vad: 0x7d6a4c, vapen: 'spjut', skoldform: 'rund' }) },
  'short-bow-foot': { ...SOLD, skott: 'arrow', bygg: f => soldat(f, { hatt: 'har', hattfarg: 0x5a4332, rock: [0.52, 0.165, SIDA], ben: 0x7d6a4c, vad: 0x7d6a4c, vapen: 'bage' }) },
  'kite-shield-horse': { ...HAST, bygg: f => ryttare(f, { tacke: 0x6a4a38, rock: 0x7f8386, ben: 0x7d6a4c, hatt: 'spets', skoldform: 'droppe' }) },
  // Lützen
  'musketeer-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'brattad', hattfarg: 0x4a3d31, rock: [0.6, 0.175, SIDA], ben: 0x7a6a50, vad: 0xb8ab8c, vapen: 'gaffel', sikte: true }) },
  'pike-foot': { ...SOLD, hojd: 13.3, matt: 2.9, grov: true, bygg: f => soldat(f, { hatt: 'stal', rock: [0.6, 0.175, SIDA], ben: 0x7a6a50, vad: 0xb8ab8c, vapen: 'pik' }) },
  'cuirassier-horse': { ...HAST, bygg: f => ryttare(f, { hast: 0x4f3b2e, tacke: SIDA, rock: SIDA, pansar: 0x5a5e62, ben: 0x5a5e62, hatt: 'stal', hattfarg: 0x5a5e62, vapen: 'sabel' }) },
  'light-horse': { ...HAST, bygg: f => ryttare(f, { hast: 0x6a4a38, tacke: 0x8a7450, rock: SIDA, ben: 0x7a6a50, hatt: 'slokhatt', hattfarg: 0x4a3d31, vapen: 'sabel' }) },
  // Somme
  'rhomboid-tank': { hojd: 4.8, gap: 12, matt: 0.4, skott: 'gun', mynning: 0.4, bygg: (f, b) => romboid(b) },
  biplane: { hojd: 4, gap: 16, matt: 0.36, stilla: true, flyger: 15, bygg: (f, b) => dubbeldackare(b) },
  // Dagen D
  'striped-plane': { hojd: 3.9, gap: 15, matt: 0.33, stilla: true, flyger: 17, bygg: (f, b) => transportplan(b) },
  parachute: { hojd: 7.6, gap: 6, matt: 1, stilla: true, flyger: 15, faller: true, bygg: (f, b) => fallskarm(b) },
  // Kadesh
  'light-chariot': { ...HAST, hojd: 6.4, gap: 8.5, djup: 1.5, vagn: true, skott: 'arrow', bygg: f => hastvagn(f, { bak: true, hast: 0x7b5a41, man: [[-0.09, -0.2, '', 0x2d2622, 'tom', LINNE], [0.1, -0.16, '', 0x2d2622, 'bage']] }) },
  'heavy-chariot': { ...HAST, hojd: 6.4, gap: 8.5, djup: 1.5, vagn: true, bygg: f => hastvagn(f, { hast: 0x5b4636, skoldform: 'atta', man: [[-0.12, -0.2, 'hjalm', 0x8a7446, 'tom', SIDA], [0.0, -0.36, 'hjalm', 0x8a7446, 'spjut'], [0.13, -0.2, 'hjalm', 0x8a7446, 'skold']] }) },
  'round-top-shield-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'har', hattfarg: 0x2d2622, rock: [0.5, 0.16, LINNE], ovre: HUD, arm: HUD, balte: SIDA, ben: HUD, vad: HUD, sko: HUD, vapen: 'spjut', skoldform: 'rundtopp' }) },
  'eight-shield-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'nackskydd', hattfarg: 0x8a7446, rock: [0.4, 0.17, SIDA], ben: HUD, vad: HUD, sko: LADER, vapen: 'spjut', skoldform: 'atta' }) },
  // Konstantinopel. De vita och de röda huvudbonaderna är källans skillnad mellan de två osmanska typerna
  'white-cap-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'filt', hattfarg: 0xeae4d4, rock: [0.4, 0.175, SIDA], ben: 0xc7b994, vad: 0xc7b994, vapen: 'svard', skoldform: 'rund', skoldfarg: 0x7b5d3f }) },
  'red-cap-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'fez', hattfarg: 0xa8342a, rock: [0.5, 0.17, SIDA], ben: 0xc7b994, vad: 0xc7b994, vapen: 'spjut', skoldform: 'rund', skoldfarg: 0x7b5d3f }) },
  bombard: { hojd: 4.4, gap: 9, matt: 0.55, stilla: true, skott: 'cannon', mynning: 0.75, bygg: (f, b) => storkanon(b) },
  'small-galley': { ...FARTYG, hojd: 3.6, gap: 4.6, matt: 0.5, bygg: (f, b) => roddskepp(b) },
  'high-ship': { ...FARTYG, hojd: 8, gap: 7, matt: 0.9, bygg: (f, b) => segelskepp(b) },
  // Jylland. rokare: främre skorstenen
  'battleship-aft-turret': { ...FARTYG, hojd: 3.6, gap: 10, matt: 0.34, skott: 'cannon', mynning: 0.35, rokare: [0.07, 0.21], bygg: (f, b) => slagskepp(b, false) },
  'battleship-mid-turret': { ...FARTYG, hojd: 3.6, gap: 10, matt: 0.34, skott: 'cannon', mynning: 0.35, rokare: [0.08, 0.21], bygg: (f, b) => slagskepp(b, true) },
  'small-warship': { ...FARTYG, hojd: 1.9, gap: 4, matt: 0.31, skott: 'cannon', mynning: 0.3, rokare: [0.01, 0.18], bygg: (f, b) => jagare(b) },
  // Poltava. De ryska rockarna var i verkligheten blandade
  'tricorne-blue-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'trekant', hattfarg: 0x2d2824, rock: [0.52, 0.18, 0x3b5678], arm: 0x3b5678, balte: 0xc2a04e, ben: 0xc2a04e, vad: 0xc2a04e, vapen: 'gevar', packning: LADER, sikte: true }) },
  'tricorne-green-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'trekant', hattfarg: 0x2d2824, rock: [0.52, 0.18, 0x5c6a47], arm: 0x5c6a47, balte: SIDA, ben: 0x8a7a5c, vad: 0xb8ab8c, vapen: 'gevar', packning: LADER, sikte: true }) },
  'tricorne-pike-foot': { ...SOLD, hojd: 13.3, matt: 2.9, grov: true, bygg: f => soldat(f, { hatt: 'trekant', hattfarg: 0x2d2824, rock: [0.52, 0.18, 0x3b5678], arm: 0x3b5678, balte: 0xc2a04e, ben: 0xc2a04e, vad: 0xc2a04e, vapen: 'pik' }) },
  'tricorne-blue-horse': { ...HAST, bygg: f => ryttare(f, { hast: 0x5b4636, tacke: 0x3b5678, rock: 0x3b5678, ben: 0xb09a5e, hatt: 'trekant', hattfarg: 0x2d2824, vapen: 'sabel' }) },
  'tricorne-green-horse': { ...HAST, bygg: f => ryttare(f, { hast: 0x4f3b2e, tacke: SIDA, rock: 0x5c6a47, ben: 0x8a7a5c, hatt: 'trekant', hattfarg: 0x2d2824, vapen: 'sabel' }) },
  // Cusco. Båda sidor hade andinska krigare: tunikans överdel och skölden har sidans färg
  'sling-foot': { ...SOLD, skott: 'stone', bygg: f => soldat(f, { hatt: 'band', hattfarg: 0x2d2622, band: SIDA, rock: [0.52, 0.16, 0xcdbf9e], ovre: SIDA, arm: null, ben: HUD, vad: HUD, sko: LADER, vapen: 'slunga', skoldform: 'liten' }) },
  'star-club-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'kalott', hattfarg: 0x8f7a56, rock: [0.52, 0.17, 0xcdbf9e], ovre: SIDA, arm: null, ben: HUD, vad: HUD, sko: LADER, vapen: 'klubba', skoldform: 'rak' }) },
  'steel-cap-sword-foot': { ...SOLD, bygg: f => soldat(f, { hatt: 'fat', hattfarg: 0x85898a, rock: [0.62, 0.17, 0x6f5a44], pansar: 0x85898a, arm: SIDA, ben: 0x6b5a45, vad: 0x9a8a6c, vapen: 'svard', skoldform: 'rund' }) },
  'steel-cap-horse': { ...HAST, bygg: f => ryttare(f, { tacke: 0x6a4a38, rock: SIDA, pansar: 0x85898a, ben: 0x6b5a45, hatt: 'fat', hattfarg: 0x85898a }) },
  // Yalu. rokare: främre skorstenen
  'barbette-ironclad': { ...FARTYG, hojd: 5.6, gap: 10, matt: 0.42, skott: 'cannon', mynning: 0.3, rokare: [0.07, 0.25], bygg: (f, b) => kryssare(b, { farg: 0x858b8d, bred: 1.3, skorsten: [0.02, -0.07], torn: [[-0.05, 0.13, 0, 1.1], [0.05, 0.08, 0, 1.1], [0, 0.36, 0, 0.7], [0, -0.38, Math.PI, 0.7]] }) },
  'grey-cruiser': { ...FARTYG, hojd: 4.9, gap: 9, matt: 0.42, skott: 'cannon', mynning: 0.3, rokare: [0.07, 0.25], bygg: (f, b) => kryssare(b, { farg: 0x858b8d, torn: [[0, 0.33, 0, 0.9], [0, -0.35, Math.PI, 0.8]] }) },
  'white-cruiser': { ...FARTYG, hojd: 4.9, gap: 9, matt: 0.42, skott: 'cannon', mynning: 0.3, rokare: [0.07, 0.25], bygg: (f, b) => kryssare(b, { farg: 0xe6e1d2, torn: [[0, 0.33, 0, 0.9], [0, -0.35, Math.PI, 0.8]] }) },
  'big-gun-cruiser': { ...FARTYG, hojd: 5.2, gap: 9, matt: 0.42, skott: 'cannon', mynning: 0.3, rokare: [0.0, 0.25], bygg: (f, b) => kryssare(b, { farg: 0xe6e1d2, bred: 1.15, skorsten: [0.03], torn: [[0, -0.33, Math.PI, 1.6], [0, 0.35, 0, 0.6]] }) },
  // Pearl Harbor
  'four-turret-battleship': { ...FARTYG, hojd: 5.6, gap: 10, matt: 0.4, skott: 'cannon', mynning: 0.35, bygg: (f, b) => slagskeppFyra(b) },
  'low-wing-plane': { hojd: 3.6, gap: 13, matt: 0.36, stilla: true, flyger: 13, bygg: (f, b) => lagvingat(b) },
  // Ain Jalut. Samma båge på båda sidor; hjälm och rustning skiljer dem åt
  'lamellar-horse-archer': { ...HAST, hojd: 6.7, skott: 'arrow', bygg: f => ryttare(f, { hast: 0x8a7050, tacke: 0x7b5d3f, rock: SIDA, pansar: 0x7a5236, ben: 0x5a4636, hatt: 'nackskydd', hattfarg: 0x7f7a6c, vapen: 'bage' }) },
  'round-shield-horse-archer': { ...HAST, hojd: 7.1, skott: 'arrow', bygg: f => ryttare(f, { hast: 0x5b4030, tacke: SIDA, rock: SIDA, ben: 0xc7b994, hatt: 'spets', hattfarg: 0xa8a594, vapen: 'bage', skoldform: 'rund' }) },
  // Leipzig
  'shako-blue-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'cylinder', hattfarg: 0x25262a, rock: [0.6, 0.168, 0x34486a], ovre: 0xe4dcc8, arm: 0x34486a, balte: 0xe4dcc8, ben: 0xd6ccb2, vad: 0x2f2b28, sko: 0x2a2623, vapen: 'gevar', packning: 0x6a4a34, sikte: true }) },
  'shako-cover-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'cylinder', hattfarg: 0x1f2022, rock: [0.62, 0.165, 0x2f4263], balte: SIDA, ben: 0x8d8f8c, vad: 0x3a3a3a, sko: 0x2a2623, vapen: 'gevar', packning: 0x6a4a34, sikte: true }) },
  'shako-green-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'cylinder', hattfarg: 0x25262a, rock: [0.62, 0.165, 0x46583f], balte: 0xe4dcc8, ben: 0xd6ccb2, vad: 0x3a342e, sko: 0x2a2623, vapen: 'gevar', packning: 0x8d8a7e, sikte: true }) },
  'shako-white-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'cylinder', hattfarg: 0x25262a, rock: [0.6, 0.168, 0xe6dfcc], balte: SIDA, ben: 0xe0d8c4, vad: 0x2f2b28, sko: 0x2a2623, vapen: 'gevar', packning: 0x6a4a34, sikte: true }) },
  'brim-hat-blue-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'brattad', hattfarg: 0x25262a, rock: [0.62, 0.165, 0x3b5678], balte: 0xe4dcc8, ben: 0x5a6470, vad: 0x5a6470, sko: 0x2a2623, vapen: 'gevar', packning: 0x6a4a34, sikte: true }) },
  // Pukehinahina. Inga mönster eller tatueringar; tygets färg är sidans
  'cloth-skirt-gunner': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'har', hattfarg: 0x2d2622, rock: [0.54, 0.165, SIDA], ovre: 0x4d4a42, arm: 0xd6ccb2, balte: 0x6b4a30, ben: HUD, vad: HUD, sko: HUD, vapen: 'gevar', sikte: true }) },
  'forage-cap-foot': { ...SOLD, skott: 'musket', bygg: f => soldat(f, { hatt: 'keps', hattfarg: 0x27303f, rock: [0.62, 0.165, 0x34425a], balte: SIDA, ben: 0x3a3f49, vad: 0x2c2b2b, sko: 0x2a2623, vapen: 'gevar', sikte: true }) },
  // Stalingrad i november. Inga märken på någon sida
  'fur-cap-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'pals', hattfarg: 0x9b9078, rock: [0.62, 0.172, 0xa39a7c], arm: 0xa39a7c, balte: SIDA, ben: 0xa39a7c, vad: 0x55493c, sko: 0x55493c, vapen: 'gevar', sikte: true }) },
  'wool-cap-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'ullmossa', hattfarg: 0xb8ab8c, rock: [0.34, 0.19, 0x84764f], arm: 0x84764f, balte: SIDA, ben: 0x5a4f3a, vad: 0x5a4f3a, sko: 0x3a3028, vapen: 'gevar', sikte: true }) },
  'long-coat-foot': { ...SOLD, skott: 'rifle', bygg: f => soldat(f, { hatt: 'stal', hattfarg: 0x5a5f5c, rock: [0.32, 0.19, 0x5f6864], arm: 0x5f6864, balte: SIDA, ben: 0x3a342c, vad: 0x2c2723, sko: 0x2c2723, vapen: 'gevar', sikte: true }) },
  'round-turret-tank': { hojd: 4.9, gap: 11, matt: 0.43, skott: 'gun', mynning: 0.6, bygg: (f, b) => rundtorn(b) },
  'field-gun': { hojd: 3, gap: 5, matt: 0.7, stilla: true, skott: 'cannon', mynning: 0.8, bygg: (f, b) => kanon(b) },
};

// ---------- Föremål på marken, och pilen ----------
/** En lövmassa: ett klot med ojämn yta. */
const klot = (r, h) => {
  const g = new THREE.IcosahedronGeometry(r, 4), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = brus(v.x / r * 2.6 + 9, v.y / r * 2.6 + r * 40, v.z / r * 2.6) + 0.5 * brus(v.x / r * 6, v.y / r * 6, v.z / r * 6 + 3); v.multiplyScalar(0.62 + 0.42 * n); p.setXYZ(i, v.x, v.y * h, v.z); }
  g.computeVertexNormals(); return g;
};
const plankx = x => (Math.abs(((x * 8) % 1 + 1) % 1 - 0.5) > 0.42 ? 0x55402b : TRA2);
const KALK = 0xcfc5ae, LERA = 0xbfa677, mur = (x, y) => (((y / 0.085) % 1 + 1) % 1 < 0.22 ? 0xa8664a : KALK); // ljus kalksten med band av tegel
const LOV = 0x6f7f4a, STAM = 0x6b4f38;
/** hojd: höjden i skissens enheter, matt: formens egen höjd. */
const TING = {
  arrow: [1, 1, b => { b.stav([0, 0, -0.5], [0, 0, 0.42], 0.022, SKAFT); b.lagg(new THREE.ConeGeometry(0.05, 0.16, 4), JARN, { pos: [0, 0, 0.5], rot: [Math.PI / 2, 0, 0] }); for (const v of [0, Math.PI / 2]) b.lagg(new THREE.PlaneGeometry(0.13, 0.2).rotateX(Math.PI / 2), LINNE, { pos: [0, 0, -0.42], rot: [0, 0, v] }); }],
  tree: [9, 1.5, b => { b.stav([0, 0, 0], [0.03, 0.72, 0], 0.045, STAM, 0.025); b.stav([0.02, 0.5, 0], [0.2, 0.85, 0.05], 0.022, STAM, 0.012); b.stav([0.02, 0.45, 0], [-0.2, 0.85, -0.04], 0.022, STAM, 0.012); for (const [x, y, z, r] of [[0, 0.95, 0, 0.36], [0.22, 0.8, 0.08, 0.25], [-0.22, 0.84, -0.05, 0.26], [0.03, 1.25, -0.03, 0.25]]) b.lagg(klot(r, 0.9), LOV, { pos: [x, y, z] }); }],
  bush: [2.6, 0.5, b => { for (const [x, z, r] of [[0, 0, 0.26], [0.24, 0.06, 0.18], [-0.22, 0.04, 0.2]]) b.lagg(klot(r, 0.8), LOV, { pos: [x, r * 0.62, z] }); }],
  tent: [5.5, 1, b => { b.lagg(new THREE.ConeGeometry(0.75, 0.62, 12, 1, true), LINNE, { pos: [0, 0.69, 0] }); b.lagg(new THREE.CylinderGeometry(0.75, 0.72, 0.4, 12, 1, true), LINNE, { pos: [0, 0.2, 0] }); b.stav([0, 0.95, 0], [0, 1.12, 0], 0.02, SKAFT); }],
  // vagn med en sköld av trä framför, mot +z
  cart: [4.2, 0.8, b => { lada(b, [0, 0.36, 0], [0.9, 0.06, 0.5], TRA2); for (const z of [-0.24, 0.24]) lada(b, [0, 0.47, z], [0.9, 0.16, 0.025], TRA); for (const s of [-1, 1]) { b.lagg(new THREE.TorusGeometry(0.25, 0.03, 6, 20), 0x5a4532, { pos: [s * 0.5, 0.28, 0], rot: [0, Math.PI / 2, 0] }); for (let i = 0; i < 4; i++) { const v = i / 4 * Math.PI; b.stav([s * 0.5, 0.28 - Math.cos(v) * 0.24, -Math.sin(v) * 0.24], [s * 0.5, 0.28 + Math.cos(v) * 0.24, Math.sin(v) * 0.24], 0.014, 0x5a4532); } } lada(b, [0, 0.42, 0.4], [1.0, 0.72, 0.035], plankx, [-0.12, 0, 0]); }],
  house: [5.6, 0.9, b => { lada(b, [0, 0.25, 0], [0.9, 0.5, 0.56], (x, y) => (Math.abs(y - 0.04) < 0.07 && Math.abs(((x * 3.4) % 1 + 1) % 1 - 0.5) < 0.17 ? 0x4a4036 : 0xc9bda0)); const g = new THREE.CylinderGeometry(0.4, 0.4, 0.98, 3, 6).rotateZ(Math.PI / 2).rotateX(-Math.PI / 6 + Math.PI); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0).scale(1, 0.62, 1); b.lagg(g, 0x7a4f3c, { pos: [0, 0.48, 0] }); lada(b, [0.28, 0.86, 0], [0.08, 0.2, 0.08], 0x7a5a48); }],
  windmill: [10, 1.5, b => { for (const v of [0, 1, 2, 3]) b.stav([Math.cos(v * Math.PI / 2) * 0.26, 0, Math.sin(v * Math.PI / 2) * 0.26], [0, 0.42, 0], 0.03, TRA); lada(b, [0, 0.72, 0], [0.4, 0.62, 0.46], plankx); b.lagg(new THREE.ConeGeometry(0.36, 0.3, 4).rotateY(Math.PI / 4), 0x6b4f3a, { pos: [0, 1.17, 0] }); for (let i = 0; i < 4; i++) { const v = 0.4 + i * Math.PI / 2, c = Math.cos(v), s = Math.sin(v); b.stav([0, 0.86, 0.28], [c * 0.72, 0.86 + s * 0.72, 0.28], 0.018, TRA); b.lagg(new THREE.BoxGeometry(0.52, 0.15, 0.012, 9, 3, 1), (x, y) => (Math.abs(((x * 14) % 1 + 1) % 1 - 0.5) > 0.36 ? 0x6b4f3a : SEGEL), { pos: [c * 0.45 - s * 0.075, 0.86 + s * 0.45 + c * 0.075, 0.285], rot: [0, 0, v] }); } }],
  hedgehog: [2.6, 0.8, b => { for (const [x, z] of [[0.36, 0.2], [-0.36, 0.2], [0, -0.42]]) b.stav([x, 0, z], [-x * 0.8, 0.8, -z * 0.8], 0.045, 0x4c463d); }],
  // murar längs x med utsidan mot +z; höjden gäller tornen
  'outer-wall': [3, 0.42, b => { lada(b, [0, 0.13, 0], [1, 0.26, 0.09], mur); for (let i = 0; i < 9; i++) lada(b, [-0.46 + i * 0.115, 0.285, 0.03], [0.06, 0.05, 0.03], KALK); lada(b, [0, 0.18, 0.05], [0.22, 0.36, 0.17], mur); for (const x of [-0.08, 0, 0.08]) lada(b, [x, 0.385, 0.115], [0.045, 0.05, 0.03], KALK); }],
  'inner-wall': [5, 0.7, b => { lada(b, [0, 0.21, 0], [1, 0.42, 0.13], mur); for (let i = 0; i < 9; i++) lada(b, [-0.46 + i * 0.115, 0.45, 0.05], [0.06, 0.06, 0.03], KALK); lada(b, [0, 0.31, 0.07], [0.26, 0.62, 0.24], mur); for (const s of [-1, 0, 1]) for (const z of [-0.03, 0.17]) lada(b, [s * 0.1, 0.655, z], [0.055, 0.07, 0.035], KALK); }],
  // stad på en kulle: ringmur med torn och låga hus
  'walled-town': [9, 1.1, b => { b.lagg(new THREE.CylinderGeometry(0.98, 1.3, 0.3, 22, 1), 0x9c8558, { pos: [0, 0.15, 0] }); for (let i = 0; i < 9; i++) { const v = i / 9 * TAU, w = (i + 0.5) / 9 * TAU; lada(b, [Math.sin(v) * 0.86, 0.6, Math.cos(v) * 0.86], [0.2, 0.7, 0.2], LERA, [0, v, 0]); lada(b, [Math.sin(v) * 0.86, 0.97, Math.cos(v) * 0.86], [0.26, 0.07, 0.26], 0xd0b98c, [0, v, 0]); lada(b, [Math.sin(w) * 0.81, 0.5, Math.cos(w) * 0.81], [0.58, 0.44, 0.08], LERA, [0, w, 0]); } for (const [x, z, h] of [[0.1, 0.1, 0.62], [-0.35, 0.25, 0.42], [0.4, -0.25, 0.45], [-0.2, -0.35, 0.5], [0.35, 0.35, 0.36]]) lada(b, [x, 0.3 + h / 2, z], [0.32, h, 0.3], (a, y) => (Math.abs(y - h * 0.2) < 0.05 && Math.abs(a) < 0.04 ? 0x4a4036 : 0xc9b083)); }],
  'shield-row': [3.2, 0.9, b => { for (let i = -3; i <= 3; i++) b.lagg(skold(...SKOLDAR.rundtopp), i % 2 ? 0xb79f78 : 0x8a5a3c, { pos: [i * 0.36, 0.36, 0], rot: [-0.12, 0, 0], skala: [0.95, 1.15, 1] }); }],
  // jordskans: fyrkantig vall med öppningar för kanoner
  redoubt: [1.7, 0.3, b => { for (let i = 0; i < 4; i++) { const v = i * Math.PI / 2, c = Math.cos(v), s = Math.sin(v); for (const q of [-0.34, 0.34]) b.stav([s * 0.6 + c * (q - 0.24), 0.08, c * 0.6 - s * (q - 0.24)], [s * 0.6 + c * (q + 0.24), 0.08, c * 0.6 - s * (q + 0.24)], 0.17, 0x8c7850); b.stav([s * 0.6 - c * 0.12, 0.05, c * 0.6 + s * 0.12], [s * 0.6 + c * 0.12, 0.05, c * 0.6 - s * 0.12], 0.09, 0x7a6845); } }],
  'thatched-house': [4.4, 0.85, b => { lada(b, [0, 0.22, 0], [0.95, 0.44, 0.56], (x, y) => (Math.abs(x) < 0.09 && y < 0.1 ? 0x3d352c : ((y / 0.11 + (Math.floor(x * 6) % 2) * 0.5) % 1 + 1) % 1 < 0.14 ? 0x8f8672 : 0xb0a78f)); const g = new THREE.CylinderGeometry(0.44, 0.44, 1.08, 3, 6).rotateZ(Math.PI / 2).rotateX(-Math.PI / 6 + Math.PI); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0).scale(1, 0.68, 1); b.lagg(g, (x, y, z) => (Math.abs(((x * 17) % 1 + 1) % 1 - 0.5) > 0.36 ? 0x8d7440 : 0xa88b4f), { pos: [0, 0.4, 0] }); }],
  // fästning med tre sicksackmurar av stora stenar mot +z och tre runda torn. Tornens form är antagen
  'zigzag-fortress': [7.5, 0.9, b => { const sten = (x, y) => (((y / 0.075) % 1 + 1) % 1 < 0.16 || (((x + Math.floor(y / 0.075) * 0.05) / 0.11) % 1 + 1) % 1 < 0.12 ? 0x7f7866 : 0xaea48c); for (let k = 0; k < 3; k++) for (let i = 0; i < 10; i++) { const x0 = -1.4 + i * 0.28, z = 0.62 - k * 0.24, a = i % 2 ? 1 : -1; lada(b, [x0 + 0.14, 0.12 + k * 0.11, z], [0.31, 0.24 + k * 0.03, 0.07], sten, [0, a * 0.55, 0]); } for (const [x, z, h, r] of [[-0.55, -0.2, 0.6, 0.15], [0.1, -0.28, 0.8, 0.2], [0.68, -0.18, 0.56, 0.15]]) b.stav([x, 0.1, z], [x, 0.1 + h, z], r, sten, r * 0.9); }],
  // gles, låg palissad av smala störar framför en låg jordvall
  'low-palisade': [2, 0.7, b => { b.lagg(new THREE.SphereGeometry(0.5, 14, 6, 0, TAU, 0, Math.PI / 2).scale(1.5, 0.42, 0.34), 0x8a7350, { pos: [0, 0, -0.26] }); for (let i = -5; i <= 5; i++) b.stav([i * 0.13, 0, 0], [i * 0.13 + (i % 3) * 0.012, 0.6 + 0.09 * ((i * 7 + 40) % 3), 0.01], 0.014, 0x7b6448, 0.011); for (const y of [0.24, 0.5]) b.stav([-0.7, y, 0.015], [0.7, y + 0.02, 0.015], 0.012, 0x6d583e); }],
  // skyttegrav med ett lågt tak av ris och jord; det mesta ligger under marken
  'covered-trench': [1.1, 0.5, b => { b.lagg(new THREE.SphereGeometry(0.5, 16, 6, 0, TAU, 0, Math.PI / 2).scale(1.7, 0.5, 0.62), (x, y, z) => (Math.sin(x * 23 + z * 31) > 0.35 ? 0x7d7148 : 0x8f7a54), { pos: [0, 0, 0] }); for (const x of [-0.5, 0, 0.5]) lada(b, [x, 0.07, 0.27], [0.24, 0.1, 0.05], 0x2e261f); for (let i = 0; i < 9; i++) b.stav([-0.7 + i * 0.17, 0.12, -0.2], [-0.66 + i * 0.17, 0.2, 0.26], 0.014, 0x6d583e); }],
  flagpole: [8, 1, b => { b.stav([0, 0, 0], [0, 1, 0], 0.012, 0x7b6448, 0.008); const g = new THREE.PlaneGeometry(0.34, 0.15, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.17) * 17) * 0.018); b.lagg(g, 0xcabfa6, { pos: [0.18, 0.9, 0] }).lagg(g.clone().rotateY(Math.PI), 0xcabfa6, { pos: [0.18, 0.9, 0] }); }],
  'water-bowl': [1.5, 1, b => { b.lagg(new THREE.SphereGeometry(0.5, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2).scale(1, 0.9, 1), 0x7b5434, { pos: [0, 0.46, 0] }).lagg(new THREE.CylinderGeometry(0.46, 0.46, 0.02, 18), 0x7fa3b4, { pos: [0, 0.44, 0] }).lagg(new THREE.TorusGeometry(0.49, 0.03, 5, 20).rotateX(Math.PI / 2), 0x5d3f28, { pos: [0, 0.46, 0] }); }],
  // skadat hus utan tak, med ojämna murar och tomma fönster
  'ruined-house': [6.5, 0.8, b => { const m = (x, y) => (Math.abs(((x * 5) % 1 + 1) % 1 - 0.5) < 0.2 && Math.abs(((y * 4) % 1 + 1) % 1 - 0.5) < 0.24 ? 0x33312e : 0x9d978a); for (const [x, z, l, v, h] of [[0, 0.3, 1, 0, 0.62], [0, -0.3, 1, 0, 0.9], [-0.5, 0, 0.6, Math.PI / 2, 0.98], [0.5, 0, 0.6, Math.PI / 2, 0.5]]) for (let i = 0; i < 5; i++) { const u = (i - 2) * l / 5, hh = h * (0.72 + 0.28 * Math.abs(Math.sin(i * 2.3 + x * 5 + z * 9))); lada(b, [x + Math.cos(v) * u, hh / 2, z + Math.sin(v) * u], [l / 5 + 0.005, hh, 0.06], m, [0, v, 0]); } for (const [x, z] of [[0.2, 0.05], [-0.15, -0.1], [0.35, 0.42]]) lada(b, [x, 0.04, z], [0.2, 0.09, 0.14], 0x8a857a, [0, x * 5, 0]); }],
  // enkel bro av trä, med färdriktningen längs x
  bridge: [2, 0.42, b => { lada(b, [0, 0.16, 0], [1.3, 0.06, 0.4], TRA2); for (const z of [-0.19, 0.19]) { lada(b, [0, 0.3, z], [1.3, 0.03, 0.03], 0x6d583e); for (let i = -3; i <= 3; i++) lada(b, [i * 0.2, 0.2, z], [0.03, 0.22, 0.03], 0x6d583e); } for (const x of [-0.35, 0.35]) lada(b, [x, 0.06, 0], [0.08, 0.16, 0.36], 0x5a4532); }],
  // stadsport: ett fyrkantigt porthus med spetsigt tak och ett stycke mur på var sida
  'town-gate': [6.5, 0.9, b => { lada(b, [0, 0.3, 0], [0.42, 0.6, 0.36], (x, y) => (Math.abs(x) < 0.1 && y < 0.02 ? 0x3d352c : 0xb5a98c)); b.lagg(new THREE.ConeGeometry(0.34, 0.36, 4, 1).rotateY(Math.PI / 4), 0x7a4a38, { pos: [0, 0.78, 0] }); for (const s of [-1, 1]) lada(b, [s * 0.5, 0.14, 0], [0.6, 0.28, 0.12], 0xa89c80); }],
  boom: [1.1, 0.16, b => { for (let i = 0; i < 6; i++) { b.stav([-0.42 + i * 0.17, 0.05, -0.05], [-0.42 + i * 0.17, 0.05, 0.05], 0.045, TRA2); if (i) b.stav([-0.59 + i * 0.17, 0.09, 0], [-0.42 + i * 0.17, 0.09, 0], 0.016, 0x3a3835); } }],
  palisade: [4.6, 1, b => { for (let i = -3; i <= 3; i++) b.stav([i * 0.19, 0, 0.02 * (i % 2)], [i * 0.19 + 0.01, 1 - 0.05 * Math.abs(i % 2), 0], 0.035, 0x8a6a48, 0.03); for (const y of [0.35, 0.75]) b.stav([-0.66, y, 0.03], [0.66, y, 0.03], 0.024, 0x7b5d3f); }],
};
export function ting(namn) {
  const [hojd, matt, gor] = TING[namn], b = new Foremal(); gor(b);
  return { geo: b.geometri(), hojd, matt };
}

const cache = new Map();
/** Truppens nät i sidans färg. Byggs en gång per sort och färg. */
export function truppform(namn, sidfarg, steg) {
  const nyckel = `${namn}|${sidfarg}|${steg}`;
  if (!cache.has(nyckel)) {
    const g = new THREE.Group(), tal = parseInt(sidfarg.slice(1), 16), b = new Foremal(); g.userData.steg = steg; SIDAN = tal;
    const it = FIGURER[namn].bygg(g, b); if (it?.next) while (!it.next().done);
    if (b.pos.length) g.add(new THREE.Mesh(b.geometri(), new THREE.MeshBasicMaterial()));
    cache.set(nyckel, ihop(g));
  }
  return cache.get(nyckel);
}
