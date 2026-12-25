// Läkaren med näbbmask (#4964), efter gravyren "Der Doctor Schnabel von Rom" från 1656: platt hatt med brätte, skinnhuva med runda glas och lång
// näbb, fotsid vaxad rock, handskar och en käpp att peka med. Gravyren är satirisk och svartvit: färgerna är antagna, och hur mycket dräkten
// användes är omstritt (docs/beslut/2026-12-25-pestdoktorn-rom-1656.md). +y är upp, skorna står i y = 0 och höjden är 1. Inget ansikte syns.
import { THREE } from './globe.js';
import { TAU, kula, lem, mellan, yta } from './figurer-vandrare.js';
import { yta as material } from './figurer-yta.js';

/** Skinn och vaxat tyg: texturen ger yta på nära håll, och färgen per punkt målar vecken. */
const kla = (m, namn, val) => { const n = material(namn, { farg: '#cdc8be', ...val }).clone(); n.vertexColors = true; n.side = THREE.DoubleSide; n.specular.setHex(0x3a362f); m.material = n; return m; };
const skinn = m => kla(m, 'pest-skinn', { korn: 1.4, flack: 0.4, djup: 1.6, glans: 26 }), tyg = m => kla(m, 'pest-tyg', { korn: 1.1, flack: 0.34, djup: 1.2, glans: 16 });

export const pestdoktorn = {
  'plague-doctor'(figur) {
    const fig = new THREE.Group();
    fig.scale.setScalar(1 / 1.6); fig.rotation.y = -0.85; // vänd snett åt vänster, som på gravyren, så att näbben syns från sidan
    figur.add(fig);
    const ROCK = 0x5b5245, HUVA = 0x6d5439, HATT = 0x342c26, HANDSKE = 0x5e472f, SKO = 0x2a1e16, TRA = 0x6f4e2d, MASSING = 0x8a6c3a;
    // Skorna sticker fram under rocken
    for (const [x, z, v] of [[-0.085, 0.17, -0.25], [0.09, 0.12, 0.3]]) { const m = kula(fig, [0, 0, 0.03], [0.045, 0.036, 0.105], SKO); m.position.set(x, 0.036, z); m.rotation.y = v; }
    // Rocken: fotsid och tung, med djupa veck nertill och en söm mitt fram
    tyg(yta(fig, (u, v) => {
      const t = u * TAU, y = 0.035 + v * 1.215, [a, b] = mellan([[0.035, 0.285, 0.255], [0.35, 0.25, 0.215], [0.75, 0.205, 0.165], [1.0, 0.19, 0.14], [1.12, 0.175, 0.115], [1.19, 0.09, 0.07], [1.25, 0.05, 0.05]], y);
      const fall = (1 - v) ** 0.7, veck = (1 - 2 * Math.abs(Math.sin(t * 4.5 + 0.9 * Math.sin(t * 2 + 0.5) + 0.35 * v)) ** 0.7 + 0.6 * Math.sin(t * 13 + 1.7 + v * 2.5)) / 1.6, r = 1 + 0.13 * veck * fall, som = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < 0.05 ? -0.22 : 0;
      return [Math.sin(t) * a * r, y + 0.012 * Math.sin(t * 3 + 1) * (1 - v), Math.cos(t) * b * r, 0.9 + 0.4 * veck * (0.3 + 0.7 * fall) + som - 0.25 * Math.max(0, 0.06 - v) / 0.06];
    }, ROCK, 150, 40));
    // Huvans krage ligger över axlarna
    skinn(yta(fig, (u, v) => {
      const t = u * TAU, y = 1.07 + v * 0.2, [a, b] = mellan([[1.07, 0.225, 0.155], [1.17, 0.185, 0.132], [1.22, 0.105, 0.1], [1.27, 0.07, 0.078]], y), veck = Math.sin(t * 7 + 0.6);
      return [Math.sin(t) * a * (1 + 0.035 * veck * (1 - v)), y - 0.025 * Math.cos(t) * (1 - v), Math.cos(t) * b, 0.92 + 0.13 * veck * (1 - v) - (v < 0.06 ? 0.25 : 0)];
    }, HUVA, 72, 14));
    // Huvudet i skinnhuva, och näbben som smalnar av och böjer sig nedåt
    const hy = 1.375, hz = 0.015;
    skinn(yta(fig, (u, v) => {
      const t = u * TAU, y = 1.19 + v * 0.3, [a, b] = mellan([[1.19, 0.125, 0.11], [1.235, 0.088, 0.09], [1.29, 0.078, 0.088], [1.36, 0.08, 0.094], [1.43, 0.072, 0.086], [1.475, 0.042, 0.052], [1.49, 0.001, 0.001]], y);
      const rynka = Math.sin(t * 5 + 6 * v) * Math.sin(v * Math.PI) ** 2, bak = 1 + 0.06 * Math.max(0, -Math.cos(t)) * (1 - v);
      return [Math.sin(t) * a * (1 + 0.035 * rynka), y, hz + Math.cos(t) * b * bak, 0.95 + 0.16 * rynka - 0.3 * Math.max(0, 0.2 - Math.abs(v - 0.2)) - 0.35 * Math.max(0, v - 0.75)];
    }, HUVA, 60, 30));
    skinn(yta(fig, (u, v) => {
      const t = u * TAU, [ned, a, b] = mellan([[0, 0, 0.062, 0.07], [0.25, 0.004, 0.047, 0.055], [0.6, 0.032, 0.029, 0.034], [0.88, 0.078, 0.013, 0.015], [1, 0.108, 0.002, 0.003]], v);
      const lage = mellan([[0, 0.05, 0], [0.5, 0.17, 0], [1, 0.275, 0]], v)[0], somm = Math.abs(Math.sin(t)) > 0.985 ? -0.3 : 0;
      return [Math.sin(t) * a, hy - 0.018 - ned + Math.cos(t) * b, hz + lage, 1.08 + somm - 0.18 * v + 0.05 * Math.cos(t)];
    }, HUVA, 44, 30));
    // Glasen: runda, i en ram på var sida om näbben
    const ram = new THREE.MeshPhongMaterial({ color: MASSING, shininess: 40, specular: 0x4a3f28 }), glas = new THREE.MeshPhongMaterial({ color: 0x46524f, shininess: 140, specular: 0xdfe6e0, emissive: 0x10161a });
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.066, hy + 0.024, hz + 0.066); g.rotation.y = s * 0.88; fig.add(g);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.006, 10, 30), ram));
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.028, 20, 10, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), glas); l.scale.z = 0.35; g.add(l);
    }
    // Hatten: brett platt brätte som buktar lite, låg kulle och ett band
    tyg(yta(fig, (u, v) => {
      const t = u * TAU, [r, y] = mellan([[0, 0.085, 0.012], [0.4, 0.15, 0.004], [0.46, 0.2, -0.006], [0.54, 0.2, -0.014], [0.6, 0.15, -0.008], [1, 0.07, 0]], v);
      return [Math.sin(t) * r, hy + 0.088 + y + 0.012 * Math.cos(2 * t) * (r / 0.186), hz - 0.008 + Math.cos(t) * r * 1.04, v < 0.46 ? 1.15 : 0.75];
    }, HATT, 56, 20));
    tyg(yta(fig, (u, v) => {
      const t = u * TAU, [r, y] = mellan([[0, 0.1, 0], [0.3, 0.098, 0.022], [0.72, 0.092, 0.06], [0.86, 0.07, 0.078], [1, 0.001, 0.084]], v);
      return [Math.sin(t) * r, hy + 0.094 + y, hz - 0.008 + Math.cos(t) * r, v < 0.28 ? 0.6 : 1.2];
    }, HATT, 44, 22));
    // Ärmarna är vida och har uppslag; höger hand lyfter käppen och vänster hand hänger fram
    const arm = (p, r) => tyg(lem(fig, p, r, ROCK, (u, v) => 0.9 + 0.3 * Math.sin(v * 17 + 1.6 * Math.sin(u * TAU)) * Math.sin(v * Math.PI)));
    arm([[-0.115, 1.085, 0.0], [-0.225, 0.96, 0.07], [-0.235, 0.86, 0.2], [-0.215, 0.88, 0.3]], [0.05, 0.074, 0.072, 0.082]);
    arm([[0.115, 1.085, 0.0], [0.225, 0.95, 0.05], [0.215, 0.83, 0.16], [0.175, 0.8, 0.255]], [0.05, 0.074, 0.072, 0.082]);
    const hand = ([x, y, z], ut, fingrar) => {
      skinn(lem(fig, [[x - ut[0] * 0.07, y - ut[1] * 0.07, z - ut[2] * 0.07], [x, y, z]], [0.034, 0.03], HANDSKE)); skinn(kula(fig, [x, y, z], [0.034, 0.03, 0.036], HANDSKE));
      for (const f of fingrar) skinn(lem(fig, [[x, y, z], ...f], [0.013, 0.011, 0.006], HANDSKE));
    };
    hand([-0.208, 0.9, 0.362], [0.05, 0.15, 0.98], [0, 1, 2, 3].map(i => [[-0.175, 0.935 - i * 0.02, 0.385 - i * 0.006], [-0.212, 0.93 - i * 0.02, 0.402 - i * 0.006]]));
    hand([0.158, 0.765, 0.315], [-0.15, -0.45, 0.88], [-1.5, -0.5, 0.5, 1.5].map(i => [[0.15 + i * 0.016, 0.715, 0.352 - Math.abs(i) * 0.004], [0.147 + i * 0.021, 0.655, 0.35]]));
    // Käppen, hållen nertill och lyft snett framåt
    lem(fig, [[-0.196, 0.8, 0.352], [-0.2, 0.92, 0.383], [-0.212, 1.25, 0.47], [-0.222, 1.56, 0.55]], [0.011, 0.0105, 0.0095, 0.008], TRA, (u, v) => 0.95 + 0.12 * Math.sin(v * 31));
  },
};
