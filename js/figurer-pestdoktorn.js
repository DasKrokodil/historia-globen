// Läkaren med näbbmask (#4964), efter gravyren "Der Doctor Schnabel von Rom" från 1656: platt hatt med brätte, skinnhuva med runda glas och lång
// näbb, fotsid vaxad rock, handskar och en käpp att peka med. Gravyren är satirisk och svartvit: färgerna är antagna, och hur mycket dräkten
// användes är omstritt (docs/beslut/2026-12-25-pestdoktorn-rom-1656.md). +y är upp, skorna står i y = 0 och höjden är 1. Inget ansikte syns.
import { THREE } from './globe.js';
import { TAU, kula, lem, mellan, yta } from './figurer-vandrare.js';

export const pestdoktorn = {
  'plague-doctor'(figur) {
    const fig = new THREE.Group();
    fig.scale.setScalar(1 / 1.6); fig.rotation.y = -0.85; // vänd snett åt vänster, som på gravyren, så att näbben syns från sidan
    figur.add(fig);
    const ROCK = 0x4d463b, HUVA = 0x6b5439, HATT = 0x2b2521, HANDSKE = 0x8a6d49, SKO = 0x2a1e16, TRA = 0x8a6238, MASSING = 0xb08a45;
    // Skorna sticker fram under rocken
    for (const [x, z, v] of [[-0.085, 0.17, -0.25], [0.09, 0.12, 0.3]]) { const m = kula(fig, [0, 0, 0.03], [0.045, 0.036, 0.105], SKO); m.position.set(x, 0.036, z); m.rotation.y = v; }
    // Rocken: fotsid och tung, med djupa veck nertill och en söm mitt fram
    yta(fig, (u, v) => {
      const t = u * TAU, y = 0.035 + v * 1.215, [a, b] = mellan([[0.035, 0.285, 0.255], [0.35, 0.25, 0.215], [0.75, 0.205, 0.165], [1.0, 0.19, 0.14], [1.12, 0.175, 0.115], [1.19, 0.09, 0.07], [1.25, 0.05, 0.05]], y);
      const fall = (1 - v) ** 0.7, veck = (Math.sin(t * 8 + 1.2 * Math.sin(t * 2 + 0.5)) + 0.55 * Math.sin(t * 13 + 1.7 + v * 1.5)) / 1.55, r = 1 + 0.1 * veck * fall, som = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < 0.05 ? -0.22 : 0;
      return [Math.sin(t) * a * r, y + 0.012 * Math.sin(t * 3 + 1) * (1 - v), Math.cos(t) * b * r, 0.9 + 0.36 * veck * (0.3 + 0.7 * fall) + som];
    }, ROCK, 120, 34);
    // Huvans krage ligger över axlarna
    yta(fig, (u, v) => {
      const t = u * TAU, y = 1.07 + v * 0.2, [a, b] = mellan([[1.07, 0.225, 0.155], [1.17, 0.185, 0.132], [1.22, 0.105, 0.1], [1.27, 0.07, 0.078]], y), veck = Math.sin(t * 7 + 0.6);
      return [Math.sin(t) * a * (1 + 0.035 * veck * (1 - v)), y - 0.025 * Math.cos(t) * (1 - v), Math.cos(t) * b, 0.92 + 0.13 * veck * (1 - v) - (v < 0.06 ? 0.25 : 0)];
    }, HUVA, 60, 12);
    // Huvudet i skinnhuva, och näbben som smalnar av och böjer sig nedåt
    const hy = 1.375, hz = 0.015;
    kula(fig, [0, hy, hz], [0.079, 0.115, 0.092], HUVA, (u, v) => 0.98 - 0.25 * Math.max(0, 0.35 - v));
    yta(fig, (u, v) => {
      const t = u * TAU, [ned, a, b] = mellan([[0, 0, 0.062, 0.07], [0.25, 0.004, 0.047, 0.055], [0.6, 0.032, 0.029, 0.034], [0.88, 0.078, 0.013, 0.015], [1, 0.108, 0.002, 0.003]], v);
      const lage = mellan([[0, 0.05, 0], [0.5, 0.17, 0], [1, 0.275, 0]], v)[0], somm = Math.abs(Math.sin(t)) > 0.985 ? -0.3 : 0;
      return [Math.sin(t) * a, hy - 0.018 - ned + Math.cos(t) * b, hz + lage, 1.08 + somm - 0.18 * v + 0.05 * Math.cos(t)];
    }, HUVA, 36, 26);
    // Glasen: runda, i en ram på var sida om näbben
    const ram = new THREE.MeshPhongMaterial({ color: MASSING, shininess: 60, specular: 0x6b5a35 }), glas = new THREE.MeshPhongMaterial({ color: 0xaebfba, shininess: 120, specular: 0xffffff, emissive: 0x2a3230 });
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.066, hy + 0.024, hz + 0.066); g.rotation.y = s * 0.88; fig.add(g);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0075, 10, 30), ram));
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 10, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), glas); l.scale.z = 0.35; g.add(l);
    }
    // Hatten: brett platt brätte som buktar lite, låg kulle och ett band
    yta(fig, (u, v) => {
      const t = u * TAU, [r, y] = mellan([[0, 0.085, 0.012], [0.4, 0.15, 0.004], [0.46, 0.186, -0.004], [0.54, 0.186, -0.014], [0.6, 0.15, -0.008], [1, 0.07, 0]], v);
      return [Math.sin(t) * r, hy + 0.088 + y + 0.012 * Math.cos(2 * t) * (r / 0.186), hz - 0.008 + Math.cos(t) * r * 1.04, v < 0.46 ? 1.15 : 0.75];
    }, HATT, 56, 20);
    yta(fig, (u, v) => {
      const t = u * TAU, [r, y] = mellan([[0, 0.098, 0], [0.3, 0.095, 0.03], [0.72, 0.09, 0.098], [0.86, 0.075, 0.115], [1, 0.001, 0.119]], v);
      return [Math.sin(t) * r, hy + 0.094 + y, hz - 0.008 + Math.cos(t) * r, v < 0.28 ? 0.6 : 1.2];
    }, HATT, 44, 22);
    // Ärmarna är vida och har uppslag; höger hand lyfter käppen och vänster hand hänger fram
    const arm = (p, r) => lem(fig, p, r, ROCK, (u, v) => 0.92 + 0.24 * Math.sin(v * 15 + u * TAU));
    arm([[-0.115, 1.085, 0.0], [-0.225, 0.96, 0.07], [-0.235, 0.86, 0.2], [-0.215, 0.88, 0.3]], [0.05, 0.074, 0.072, 0.082]);
    arm([[0.115, 1.085, 0.0], [0.225, 0.95, 0.05], [0.215, 0.83, 0.16], [0.175, 0.8, 0.255]], [0.05, 0.074, 0.072, 0.082]);
    const hand = ([x, y, z], ut, fingrar) => {
      lem(fig, [[x - ut[0] * 0.07, y - ut[1] * 0.07, z - ut[2] * 0.07], [x, y, z]], [0.034, 0.03], HANDSKE); kula(fig, [x, y, z], [0.034, 0.03, 0.036], HANDSKE);
      for (const f of fingrar) lem(fig, [[x, y, z], ...f], [0.013, 0.011, 0.006], HANDSKE);
    };
    hand([-0.208, 0.9, 0.362], [0.05, 0.15, 0.98], [0, 1, 2, 3].map(i => [[-0.175, 0.935 - i * 0.02, 0.385 - i * 0.006], [-0.212, 0.93 - i * 0.02, 0.402 - i * 0.006]]));
    hand([0.158, 0.765, 0.315], [-0.15, -0.45, 0.88], [-1.5, -0.5, 0.5, 1.5].map(i => [[0.15 + i * 0.016, 0.715, 0.352 - Math.abs(i) * 0.004], [0.147 + i * 0.021, 0.655, 0.35]]));
    // Käppen, hållen nertill och lyft snett framåt
    lem(fig, [[-0.196, 0.8, 0.352], [-0.2, 0.92, 0.383], [-0.212, 1.25, 0.47], [-0.222, 1.56, 0.55]], [0.011, 0.0105, 0.0095, 0.008], TRA, (u, v) => 0.95 + 0.12 * Math.sin(v * 31));
  },
};
