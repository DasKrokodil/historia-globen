// Provläget 3D-figurer (#4901): tre förslag på en vandrare med käpp, A, B och C. DasKrokodil väljer ett, och först därefter byts figuren i
// animationerna. Samma regler som i figurer.js: +y upp, +z fram. Spelpjäser utan ansikte, som krigartyperna: en resenär i lång
// klädnad, inte en verklig person. Ingen fotplatta: skorna är lägst, i y = 0,055, och skuggan på marken ritas av den som ställer ut figuren. Kläderna är med flit allmänna och har inga tecken för ett visst folk eller en viss tro
// (docs/beslut/2026-12-25-vandrarfigur-forslag.md).
import { THREE } from './globe.js';

export function vandrare({ stenDel, stolpe, halvklot }) {
  const HUD = 0xb08a5c, KAPP = 0x5a3b1e, SKO = 0x3b2813, LADER = 0x7a4e28;
  /** Ett rör mellan två punkter, r vid a och r2 vid b. */
  const ror = (fig, a, b, r, farg, r2 = r, kant = false) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 10), farg, 0, 0, 0, kant);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const klot = (fig, r, farg, x, y, z, [sx, sy, sz] = [1, 1, 1]) => { const m = stenDel(fig, new THREE.SphereGeometry(r, 16, 12), farg, x, y, z, false); m.scale.set(sx, sy, sz); return m; };
  /** En svarvad form ur [radie, höjd] nedifrån och upp: klädnad, mantel eller huva. */
  const svarv = (fig, profil, farg, x = 0, y = 0, z = 0, kant = false) => {
    const m = stenDel(fig, new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), 18), farg, x, y, z, kant);
    m.material.side = THREE.DoubleSide;
    return m;
  };
  const sko = (fig, x, z) => klot(fig, 0.075, SKO, x, 0.1, z, [0.85, 0.6, 1.5]);

  return {
    // A, den stadige: spelpjäsens proportioner, lång klädnad med skärp, väska på en rem över axeln och en rak käpp i manshöjd
    'wanderer-a'(fig) {
      const drakt = 0x3f6f73, ljus = 0xe8d9b4;
      sko(fig, -0.1, 0.17); sko(fig, 0.11, -0.03);
      svarv(fig, [[0.27, 0.12], [0.235, 0.34], [0.17, 0.62], [0.2, 0.86], [0.16, 0.96], [0.06, 1.0]], drakt);
      stenDel(fig, stolpe(0.182, 0.182, 0.055, 18), LADER, 0, 0.63, 0, false); // skärpet
      ror(fig, [-0.18, 0.9, 0], [-0.36, 0.76, 0.2], 0.07, drakt, 0.06);
      ror(fig, [0.18, 0.9, 0], [0.27, 0.62, 0.1], 0.07, drakt, 0.06);
      klot(fig, 0.055, HUD, -0.37, 0.76, 0.22); klot(fig, 0.055, HUD, 0.28, 0.58, 0.12);
      klot(fig, 0.14, HUD, 0, 1.13, 0.01);
      svarv(fig, [[0.17, 0.95], [0.13, 1.02], [0.07, 1.04]], ljus); // halsduk
      stenDel(fig, halvklot(0.155), ljus, 0, 1.15, -0.005, false); // enkel mössa av tyg
      ror(fig, [-0.17, 0.95, 0.05], [0.25, 0.56, 0.12], 0.02, LADER); // remmen
      stenDel(fig, new THREE.BoxGeometry(0.1, 0.18, 0.24), LADER, 0.3, 0.47, 0.02);
      ror(fig, [-0.39, 0.06, 0.26], [-0.36, 1.3, 0.2], 0.026, KAPP);
    },
    // B, den långe (vald av DasKrokodil 2026-12-25, men mindre leksak): naturliga kroppsmått, mjukt tyg med veck och ansiktet i huvans skugga
    'wanderer-b'(fig) { vandraren(fig); },
    // C, den lille: stort huvud och kort kropp, bredbrättad hatt, stor packning med hoprullad filt och en kort käpp med krok
    'wanderer-c'(fig) {
      const drakt = 0x5c7a3c, hatt = 0xe2c27c, filt = 0xb5533a;
      sko(fig, -0.13, 0.16); sko(fig, 0.13, 0.02);
      svarv(fig, [[0.31, 0.12], [0.29, 0.3], [0.23, 0.56], [0.2, 0.68], [0.08, 0.74]], drakt);
      stenDel(fig, stolpe(0.265, 0.275, 0.06, 18), LADER, 0, 0.42, 0, false);
      ror(fig, [-0.2, 0.62, 0.02], [-0.4, 0.53, 0.2], 0.085, drakt, 0.07); ror(fig, [0.2, 0.62, 0.02], [0.32, 0.42, 0.14], 0.085, drakt, 0.07);
      klot(fig, 0.07, HUD, -0.42, 0.53, 0.22); klot(fig, 0.07, HUD, 0.33, 0.38, 0.16);
      klot(fig, 0.2, HUD, 0, 0.87, 0.02);
      svarv(fig, [[0.4, 0.9], [0.39, 0.935], [0.2, 0.98], [0.17, 1.1], [0.1, 1.15], [0, 1.16]], hatt, 0, 0, 0, false);
      stenDel(fig, stolpe(0.195, 0.205, 0.045, 18), LADER, 0, 0.995, 0, false);
      stenDel(fig, new THREE.BoxGeometry(0.4, 0.36, 0.2), LADER, 0, 0.55, -0.3);
      ror(fig, [-0.27, 0.79, -0.3], [0.27, 0.79, -0.3], 0.085, filt);
      ror(fig, [-0.44, 0.06, 0.27], [-0.42, 0.72, 0.23], 0.032, KAPP);
      const krok = stenDel(fig, new THREE.TorusGeometry(0.075, 0.03, 8, 14, Math.PI), KAPP, -0.42, 0.72, 0.155, false); krok.rotation.y = Math.PI / 2;
    },
  };
}

/** Värdet vid x mellan punkterna [x, ...värden], mjukt mellan dem. */
function mellan(punkter, x) {
  const i = Math.max(0, Math.min(punkter.length - 2, punkter.findIndex((p, n) => n && x <= p[0]) - 1)), a = punkter[i], b = punkter[i + 1];
  const t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), f = t * t * (3 - 2 * t);
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * f);
}

/** En mjuk yta: punkt(u, v) ger [x, y, z, ljus]. Ljuset (cirka 0,5–1,1) målar vecken och skuggorna, så att tyget syns även när figuren är liten. */
function yta(fig, punkt, farg, nu = 48, nv = 20) {
  const lage = [], ton = [], index = [], bas = new THREE.Color(farg);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const [x, y, z, ljus = 1] = punkt(i / nu, j / nv);
    lage.push(x, y, z); ton.push(bas.r * ljus, bas.g * ljus, bas.b * ljus);
    if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(lage, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(ton, 3));
  geo.setIndex(index); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x140e08, side: THREE.DoubleSide }));
  fig.add(m);
  return m;
}
const TAU = Math.PI * 2;
/** Ett mjukt rör genom punkterna, med egen tjocklek vid varje punkt: ärm, ben eller käpp. */
function lem(fig, punkter, tjocklek, farg, ljus = () => 1) {
  const kurva = new THREE.CatmullRomCurve3(punkter.map(p => new THREE.Vector3(...p))), n = 18, ram = kurva.computeFrenetFrames(n);
  return yta(fig, (u, v) => {
    const k = Math.round(v * n), p = kurva.getPoint(k / n), r = mellan(tjocklek.map((t, i) => [i / (tjocklek.length - 1), t]), v)[0];
    p.addScaledVector(ram.normals[k], Math.cos(u * TAU) * r).addScaledVector(ram.binormals[k], Math.sin(u * TAU) * r);
    return [p.x, p.y, p.z, ljus(u, v)];
  }, farg, 14, n);
}
const kula = (fig, [x, y, z], [a, b, c], farg, ljus = () => 1) => yta(fig, (u, v) => {
  const s = Math.sin(v * Math.PI), h = -Math.cos(v * Math.PI);
  return [x + Math.sin(u * TAU) * s * a, y + h * b, z + Math.cos(u * TAU) * s * c, ljus(u, v)];
}, farg, 20, 14);

/** Vandraren: cirka 1,5 hög, huvudet en sjundedel av längden. Ansiktet ligger i skugga och har inga drag: ingen verklig person. */
function vandraren(fig) {
  const MANTEL = 0x7d5139, DRAKT = 0xb39d72, SJAL = 0xc4b189, SKINN = 0x8f6544, STOVEL = 0x3d2b1d, TRA = 0x76532f, SACK = 0xa08a60;
  const lut = y => 0.13 * Math.max(0, (y - 0.3) / 1.1) ** 1.3; // hela kroppen lutar framåt i steget
  // Benen i ett långt steg: hälen i marken fram, tån kvar bak
  lem(fig, [[-0.06, 0.66, 0.03], [-0.065, 0.38, 0.15], [-0.07, 0.09, 0.21]], [0.07, 0.052, 0.036], STOVEL);
  lem(fig, [[0.06, 0.66, 0.0], [0.065, 0.4, -0.02], [0.07, 0.15, -0.2]], [0.07, 0.052, 0.036], STOVEL);
  const fot = (x, y, z, vinkel) => { const m = kula(fig, [0, 0, 0.045], [0.04, 0.034, 0.092], STOVEL); m.position.set(x, y, z); m.rotation.x = vinkel; };
  fot(-0.07, 0.085, 0.215, -0.18); fot(0.07, 0.12, -0.2, 0.55);
  // Klänningen under manteln
  yta(fig, (u, v) => {
    const t = u * TAU, y = 0.3 + v * 0.8, [a, b] = mellan([[0.3, 0.135, 0.19], [0.65, 0.12, 0.145], [1.1, 0.12, 0.085]], y), veck = Math.sin(t * 8 + 1) * (1 - v);
    return [Math.sin(t) * a * (1 + 0.05 * veck), y - 0.02 * Math.sin(t * 2), Math.cos(t) * b * (1 + 0.05 * veck) + lut(y) * 0.9 + 0.01, 0.78 + 0.16 * veck + 0.1 * v];
  }, DRAKT, 56, 14);
  // Manteln: öppen fram, vecken djupast nedtill, och nederkanten släpar bakåt av farten
  yta(fig, (u, v) => {
    const glipa = 0.5 * (1 - v) ** 0.8 + 0.04, t = glipa + u * (TAU - 2 * glipa), y0 = 0.17 + v * 1.07;
    const [a, b] = mellan([[0.17, 0.245, 0.29], [0.5, 0.205, 0.235], [0.85, 0.178, 0.155], [1.08, 0.185, 0.12], [1.17, 0.14, 0.1], [1.24, 0.07, 0.07]], y0);
    const fall = (1 - v) ** 0.9, veck = (Math.sin(t * 9 + 1.4 * Math.sin(t * 2)) + 0.5 * Math.sin(t * 15 + 2 + v * 2)) / 1.5;
    const r = 1 + 0.12 * veck * fall, bak = Math.max(0, -Math.cos(t));
    return [Math.sin(t) * a * r, y0 + 0.03 * Math.sin(t * 3 + 1) * fall, Math.cos(t) * b * r + lut(y0) - 0.12 * bak * (1 - v) ** 2, 0.84 + 0.34 * veck * (0.35 + 0.65 * fall)];
  }, MANTEL, 110, 26);
  // Axelkragen som huvan sitter på
  yta(fig, (u, v) => {
    const t = u * TAU, y = 1.06 + v * 0.23, [a, b] = mellan([[1.06, 0.205, 0.15], [1.16, 0.165, 0.12], [1.23, 0.1, 0.095], [1.29, 0.075, 0.08]], y), veck = Math.sin(t * 6 + 0.8);
    return [Math.sin(t) * a * (1 + 0.04 * veck * (1 - v)), y + 0.018 * Math.sin(t * 4) * (1 - v) - 0.03 * Math.max(0, Math.cos(t)) * (1 - v), Math.cos(t) * b + lut(1.18), 0.9 + 0.14 * veck * (1 - v) + (v < 0.06 ? -0.2 : 0)];
  }, MANTEL, 60, 12);
  // Huvudet: ansiktet djupt inne i huvan, en sjal över hakan
  const hy = 1.375, hz = lut(1.36) + 0.02;
  kula(fig, [0, hy - 0.005, hz + 0.018], [0.066, 0.09, 0.075], SKINN, (u, v) => 0.72 - 0.42 * Math.max(0, v - 0.45) / 0.55);
  yta(fig, (u, v) => {
    const t = u * TAU, y = hy - 0.125 + v * 0.095, r = 1 + 0.06 * Math.sin(t * 5 + v * 9);
    return [Math.sin(t) * 0.076 * r, y, hz + 0.012 + Math.cos(t) * 0.084 * r, 0.82 + 0.2 * Math.sin(v * 12 + t)];
  }, SJAL, 36, 10);
  yta(fig, (u, v) => { // ringar från öppningen och bakåt till huvans hängande spets
    const t = u * TAU, [z, a, b, ned] = mellan([[0, 0.088, 0.077, 0.108, 0], [0.12, 0.07, 0.092, 0.124, 0], [0.45, -0.01, 0.099, 0.128, 0.006], [0.75, -0.085, 0.07, 0.092, 0.03], [1, -0.15, 0.004, 0.006, 0.075]], v);
    const veck = Math.sin(t * 5 + v * 7);
    return [Math.sin(t) * a * (1 + 0.03 * veck), hy + 0.012 + Math.cos(t) * b - ned, hz + z - 0.014 * Math.cos(t) * -1, 0.92 + 0.14 * veck * v - (v < 0.05 ? 0.12 : 0)];
  }, MANTEL, 40, 22);
  // Armarna: vida ärmar, höger hand om käppen, vänster arm i takt med steget
  const arm = (p, r) => lem(fig, p, r, MANTEL, (u, v) => 0.9 + 0.16 * Math.sin(v * 16 + u * TAU));
  arm([[-0.07, 1.13, 0.1], [-0.2, 1.0, 0.13], [-0.225, 0.95, 0.25], [-0.215, 0.975, 0.315]], [0.045, 0.06, 0.05, 0.056]);
  arm([[0.08, 1.14, 0.1], [0.19, 1.0, 0.06], [0.215, 0.83, 0.07], [0.205, 0.735, 0.12]], [0.045, 0.06, 0.05, 0.055]);
  kula(fig, [-0.213, 0.985, 0.345], [0.026, 0.036, 0.03], SKINN); kula(fig, [0.202, 0.7, 0.135], [0.022, 0.042, 0.03], SKINN);
  // Käppen: en avkvistad gren, inte en rak pinne
  lem(fig, [[-0.235, 0.05, 0.4], [-0.222, 0.5, 0.385], [-0.222, 0.98, 0.35], [-0.206, 1.3, 0.335], [-0.215, 1.6, 0.31]], [0.011, 0.014, 0.015, 0.014, 0.019], TRA, (u, v) => 0.9 + 0.2 * Math.sin(v * 23));
  // Säcken på ryggen, hopknuten upptill och tyngst nertill, och remmen som går från knuten över axeln, runt bröstet och tillbaka under armen
  yta(fig, (u, v) => {
    const t = u * TAU, y = 0.76 + v * 0.46, [a, b] = mellan([[0.76, 0.01, 0.01], [0.79, 0.09, 0.06], [0.89, 0.135, 0.092], [1.02, 0.115, 0.08], [1.13, 0.035, 0.03], [1.16, 0.026, 0.024], [1.22, 0.055, 0.04]], y);
    const veck = (Math.sin(t * 3 + 1 + v * 2) + 0.6 * Math.sin(t * 8 + v * 5) * v) / 1.6, r = 1 + 0.09 * veck;
    return [0.025 + Math.sin(t) * a * r + 0.02 * (v - 0.5), y + 0.012 * Math.sin(t * 2) * v, lut(0.98) - 0.165 + 0.05 * Math.max(0, v - 0.5) + Math.cos(t) * b * r, 0.84 + 0.26 * veck - 0.22 * (1 - v) ** 3 - (Math.abs(y - 1.15) < 0.014 ? 0.35 : 0)];
  }, SACK, 44, 30);
  lem(fig, [[0.04, 1.13, -0.07], [0.095, 1.24, 0.04], [0.1, 1.2, 0.17], [0.05, 1.11, 0.25], [-0.03, 1.02, 0.255], [-0.115, 0.93, 0.2], [-0.2, 0.87, 0.07], [-0.1, 0.85, -0.13]], [0.011, 0.011, 0.011, 0.011], STOVEL);
}
