// Provläget 3D-figurer (#4695, ny design #4906): åtta krigartyper, en figur per typ. +y är upp, +z fram, sulorna i y = 0.
// Typer, inte porträtt: huvuden utan ansiktsdrag och samma stenton på huvud, händer och bara ben för alla (ingen hudfärg), vapnen i vila
// och dämpade färger. Klädsel och utrustning skiljer dem åt. Vad varje drag bygger på, och vad som är utelämnat, står i
// docs/beslut/2026-12-25-krigarfigurer-ny-design.md. Figurerna är illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';
import { kedja, brus } from './jordens-skulptur.js';
import { STEN, hex, plagg, platta, hallning, manniska, skulpt } from './figurer-skulpt.js';

const JARN = 0x85898a, JARN_MORK = 0x5e6263, LADER = 0x4b3828, SKAFT = 0x6a4d31, MASSING = 0xa98a4c, LINNE = 0xc9c0a8;
const TAU = Math.PI * 2;
const ton = (h, k) => hex(h).map(v => Math.min(1, v * k));
/** Liggande band: mörk skarv var hojd:e höjdmått. */
const band = (farg, hojd, bredd = 0.22, skarv = 0.55) => q => ton(farg, ((q.y / hojd) % 1 + 1) % 1 < bredd ? skarv : 1);
/** Skålad skiva (sköld) i xy-planet med framsidan mot +z: rx och ry är halva måtten, form(v) ändrar radien med vinkeln. */
function skalad(rx, ry, bukt, form = () => 1, ringar = 7, n = 40) {
  const pos = [], index = [];
  pos.push(0, 0, bukt);
  for (let k = 1; k <= ringar; k++) for (let i = 0; i < n; i++) {
    const v = i / n * TAU, r = k / ringar, f = form(v);
    pos.push(Math.sin(v) * rx * r * f, Math.cos(v) * ry * r * f, bukt * (1 - r * r));
    const a = 1 + (k - 1) * n + i, b = 1 + (k - 1) * n + (i + 1) % n;
    if (k === 1) index.push(0, b, a); else index.push(a - n, b, a, a - n, b - n, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const kalott = (r, del = 0.5) => new THREE.SphereGeometry(r, 18, 9, 0, TAU, 0, Math.PI * del);
const ring = (r, t) => new THREE.TorusGeometry(r, t, 7, 40);

export function krigare() {
  return {
    // Viking: tunika till knäna med bälte, lindade vader, mantel hopfäst vid vapenarmens axel, rund järnhjälm utan horn, kort yxa som hänger i handen
    viking(fig) {
      const h = hallning({ bage: [[-0.205, 0.915, 0.02], [0.215, 0.9, 0.0]], hand: [[-0.27, 0.79, 0.19], [0.27, 0.73, 0.14]] });
      return skulpt(fig, {
        former: [
          ...manniska(h, { delar: { bal: 'tunika', overarm: 'tunika', underarm: 'tunika', lar: 'byxa', vad: 'linda', fot: 'sko' }, tjock: { overarm: 0.014, underarm: 0.01, lar: 0.012, vad: 0.007, fot: 0.004 } }),
          plagg([[0.47, 0.2, 0.165, 0.015, 0.02], [0.66, 0.158, 0.128, 0.006, 0.01], [0.85, 0.118, 0.094]], { veck: { n: 9, djup: 0.016 }, del: 'tunika' }),
          plagg([[0.85, 0.12, 0.096], [0.98, 0.142, 0.106, 0, 0.004], [1.1, 0.15, 0.092], [1.17, 0.075, 0.06]], { veck: { n: 7, djup: 0.006, fas: 1 }, k: 0.02, del: 'tunika' }),
          plagg([[0.835, 0.126, 0.102], [0.872, 0.126, 0.102]], { del: 'lader' }),
          // Manteln är skjuten bakåt och åt vänster: den syns på ryggen och över vänster axel
          plagg([[0.4, 0.23, 0.13, 0.05, -0.1], [0.8, 0.19, 0.105, 0.045, -0.07], [1.05, 0.185, 0.1, 0.04, -0.035], [1.16, 0.135, 0.09, 0.022, -0.012], [1.215, 0.066, 0.062, 0.005, 0]], { veck: { n: 11, djup: 0.02, fas: 2 }, del: 'mantel' }),
          plagg([[1.302, 0.081, 0.092], [1.345, 0.079, 0.089], [1.385, 0.062, 0.07], [1.412, 0.03, 0.034], [1.42, 0.008, 0.009]], { del: 'hjalm' }),
          plagg([[1.3, 0.086, 0.097], [1.322, 0.086, 0.097]], { del: 'band' }),
          kedja([[-0.05, 1.302, 0.09, 0.009], [-0.024, 1.312, 0.1, 0.009], [0, 1.303, 0.103, 0.008], [0.024, 1.312, 0.1, 0.009], [0.05, 1.302, 0.09, 0.009]], { k: 0.004, del: 'band' }), // ögonbrynsbågarna
          platta([0.03, 0.036, 0.02], { r: 0.014, pos: [-0.1, 0.8, 0.075], rot: [0, -0.6, 0], del: 'lader' }), // pung vid bältet
        ],
        farger: { tunika: 0x8d9272, byxa: 0x574a3d, linda: band(0x8d7f66, 0.036), sko: LADER, lader: LADER, mantel: 0x874c3f, hjalm: JARN, band: JARN_MORK },
        foremal(b) {
          const s = { pos: [0.285, 0.71, 0.185], rot: [-0.1, 0.32, 0] }, m = new THREE.Matrix4().compose(new THREE.Vector3(...s.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.rot)), new THREE.Vector3(1, 1, 1));
          const pa = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m).toArray();
          b.lagg(skalad(0.255, 0.255, 0.014, () => 1, 30, 96), x => (((x + 0.3) / 0.073) % 1 < 0.17 ? 0x57482b : 0x9c8344), s); // plankor, målad gul
          b.lagg(ring(0.255, 0.009), 0x5c4630, s).lagg(kalott(0.052), JARN, { ...s, pos: pa(0, 0, 0.014), rot: [Math.PI / 2 - 0.1, 0, -0.32] }).lagg(ring(0.056, 0.006), JARN_MORK, { ...s, pos: pa(0, 0, 0.016) });
          b.stav([-0.312, 0.31, 0.2], [-0.268, 0.86, 0.196], 0.0125, SKAFT, 0.0115); // enhandsyxa med bladet nedåt
          b.blad([[0.014, 0.03], [-0.04, 0.034], [-0.115, 0.075], [-0.128, 0], [-0.112, -0.085], [-0.05, -0.02], [0.014, -0.024]], 0.022, (x) => (x < -0.09 ? 0xb4b7b5 : JARN), { pos: [-0.309, 0.345, 0.2], rot: [Math.PI, 0.35, -0.08] }, 0.006);
          b.lagg(ring(0.018, 0.006), MASSING, { pos: [-0.085, 1.135, 0.075], rot: [0, -0.5, 0] }); // spännet på axeln
        },
      });
    },
    // Romersk legionär: bandpansar med axelband, tunika, hjälm med kindskydd och nackskärm, välvd sköld på marken, kastspjut
    legionary(fig) {
      const h = hallning({ bage: [[-0.21, 0.92, 0.0], [0.215, 0.91, 0.02]], hand: [[-0.285, 0.86, 0.19], [0.245, 0.8, 0.17]] });
      const plat = (x, y, r, w) => [-1, 1].map(s => kedja([[s * x, y - 0.06, 0.1, r, w], [s * x * 1.02, y + 0.012, 0.055, r, w], [s * x * 1.02, y + 0.03, 0, r, w], [s * x * 1.02, y + 0.012, -0.055, r, w], [s * x, y - 0.06, -0.1, r, w]], { k: 0.003, del: 'jarn' }));
      return skulpt(fig, {
        former: [
          ...manniska(h, { delar: { bal: 'tunika', overarm: 'tunika', fot: 'sko' }, tjock: { overarm: 0.012, fot: 0.005 } }),
          plagg([[0.49, 0.185, 0.15, 0.012, 0.018], [0.68, 0.15, 0.12, 0.005, 0.01], [0.82, 0.125, 0.098]], { veck: { n: 10, djup: 0.015 }, del: 'tunika' }),
          plagg([[0.8, 0.128, 0.1], [0.92, 0.134, 0.106], [1.04, 0.152, 0.114, 0, 0.004], [1.12, 0.14, 0.09], [1.165, 0.075, 0.062]], { ring: { hojd: 0.052, djup: 0.014 }, k: 0.004, del: 'bandpansar' }),
          ...plat(0.092, 1.13, 0.012, 2.1), ...plat(0.138, 1.112, 0.012, 2), ...plat(0.182, 1.075, 0.012, 1.9),
          plagg([[0.785, 0.134, 0.106], [0.82, 0.134, 0.106]], { del: 'lader' }),
          plagg([[1.298, 0.081, 0.094], [1.35, 0.079, 0.09], [1.39, 0.06, 0.068], [1.415, 0.028, 0.032], [1.424, 0.008, 0.009]], { del: 'jarn' }),
          platta([0.074, 0.006, 0.048], { r: 0.005, pos: [0, 1.232, -0.105], rot: [-0.25, 0, 0], del: 'jarn' }), // nackskärmen
          plagg([[1.225, 0.068, 0.03, 0, -0.058], [1.31, 0.076, 0.03, 0, -0.062]], { del: 'jarn' }),
          kedja([[-0.074, 1.318, 0.05, 0.008], [0, 1.326, 0.1, 0.009], [0.074, 1.318, 0.05, 0.008]], { k: 0.004, del: 'massing' }),
          ...[-1, 1].map(s => platta([0.007, 0.05, 0.029], { r: 0.006, pos: [s * 0.062, 1.256, 0.036], rot: [0, -s * 0.35, s * 0.18], del: 'jarn' })),
          kedja([[-0.15, 0.8, 0.02, 0.016], [-0.165, 0.58, 0.0, 0.015]], { k: 0.004, del: 'lader' }), kedja([[-0.147, 0.86, 0.02, 0.012], [-0.146, 0.815, 0.02, 0.012]], { k: 0.004, del: 'massing' }), // svärdet på höger höft
        ],
        farger: { tunika: 0x86493b, sko: LADER, lader: LADER, jarn: JARN, massing: MASSING, bandpansar: q => ton(JARN, ((q.y - 0.8) / 0.052 % 1 + 1) % 1 > 0.86 ? 0.5 : 1) },
        foremal(b) {
          const r = 0.3, v = 0.72, H = 0.76, g = new THREE.CylinderGeometry(r, r, H, 16, 8, true, -v, 2 * v);
          const lage = { pos: [0.265, H / 2 + 0.012, -0.045], rot: [-0.05, 0.22, 0] };
          b.lagg(g, (x, y) => (Math.abs(y) > H / 2 - 0.02 || Math.abs(x) > r * Math.sin(v) - 0.012 ? MASSING : 0x833c32), lage);
          b.lagg(new THREE.CylinderGeometry(r - 0.012, r - 0.012, H, 16, 1, true, -v, 2 * v), 0x6a4d31, lage);
          b.lagg(kalott(0.052), MASSING, { pos: [0.33, H / 2 + 0.025, 0.245], rot: [Math.PI / 2 - 0.05, 0, -0.22] });
          b.stav([-0.3, 0.005, 0.24], [-0.285, 1.06, 0.18], 0.0135, SKAFT, 0.0135).stav([-0.286, 1.03, 0.182], [-0.279, 1.47, 0.157], 0.0065, JARN);
          b.lagg(new THREE.ConeGeometry(0.014, 0.06, 4), JARN, { pos: [-0.2785, 1.495, 0.156] }).lagg(new THREE.BoxGeometry(0.032, 0.09, 0.032), SKAFT, { pos: [-0.2855, 1.04, 0.182] });
        },
      });
    },
    // Samuraj: hjälm med nackskydd i lager, lackat plåtpansar med axelplattor och kjolplattor, armskydd och benskenor, långt spjut
    samurai(fig) {
      const h = hallning({ kna: [[-0.1, 0.41, 0.03], [0.125, 0.42, 0.06]], vrist: [[-0.115, 0.065, -0.01], [0.155, 0.065, 0.01]], ta: [[-0.155, 0.024, 0.125], [0.215, 0.024, 0.13]],
        bage: [[-0.22, 0.915, 0.0], [0.23, 0.9, -0.01]], hand: [[-0.3, 0.85, 0.18], [0.2, 0.78, 0.16]] });
      const LACK = 0x636b7c, SNORE = 0xa3523f;
      const lack = (y0, steg) => q => (((q.y - y0) / steg % 1 + 1) % 1 > 0.74 ? hex(SNORE) : ton(LACK, 1.15));
      return skulpt(fig, {
        former: [
          ...manniska(h, { delar: { bal: 'tyg', overarm: 'tyg', underarm: 'skena', lar: 'tyg', vad: 'skena', fot: 'sko' }, tjock: { overarm: 0.024, underarm: 0.012, lar: 0.03, vad: 0.01, fot: 0.004 } }),
          ...[0, 1].map(i => plagg([[0.36, 0.062, 0.066, h.kna[i][0], h.kna[i][2] - 0.012], [0.5, 0.098, 0.1, h.kna[i][0] * 0.9, 0.012], [0.72, 0.098, 0.105, h.hoft[i][0], 0]], { veck: { n: 7, djup: 0.01, fas: i }, k: 0.015, del: 'tyg' })),
          plagg([[0.8, 0.136, 0.112], [0.95, 0.146, 0.118, 0, 0.006], [1.07, 0.15, 0.108], [1.14, 0.115, 0.08]], { ring: { hojd: 0.057, djup: 0.008 }, del: 'pansar' }),
          plagg([[0.775, 0.134, 0.108], [0.812, 0.134, 0.108]], { del: 'skarp' }),
          ...Array.from({ length: 7 }, (_, i) => { const v = i / 7 * TAU; return platta([0.056, 0.098, 0.009], { pos: [Math.sin(v) * 0.166, 0.685, Math.cos(v) * 0.14], rot: [-0.2, v, 0], ordning: 'YXZ', del: 'flik' }); }),
          ...[-1, 1].map(s => platta([0.01, 0.1, 0.076], { pos: [s * 0.226, 1.05, 0.0], rot: [0, 0, s * 0.3], del: 'sode' })),
          plagg([[1.3, 0.09, 0.102], [1.35, 0.087, 0.098], [1.392, 0.064, 0.072], [1.418, 0.03, 0.033], [1.428, 0.01, 0.011]], { veck: { n: 16, djup: 0.003, fran: 1.43 }, del: 'hjalm' }),
          // Nackskyddet: fyra lager som vidgas nedåt, skjutet bakåt så att ansiktet är fritt
          plagg([[1.185, 0.152, 0.11, 0, -0.062], [1.25, 0.122, 0.09, 0, -0.045], [1.312, 0.094, 0.082, 0, -0.022]], { ring: { hojd: 0.0318, djup: 0.013 }, k: 0.003, del: 'nacke' }),
          platta([0.07, 0.005, 0.03], { r: 0.004, pos: [0, 1.312, 0.112], rot: [0.3, 0, 0], del: 'hjalm' }),
        ],
        farger: { tyg: 0x858069, sko: 0x5b5142, skena: band(LACK, 0.045, 0.16, 1.6), pansar: lack(0.8, 0.057), flik: lack(0.59, 0.049), sode: lack(0.95, 0.04), nacke: lack(1.185, 0.0318), hjalm: 0x474c58, skarp: 0xa79c7a },
        foremal(b) {
          b.stav([-0.315, 0.005, 0.24], [-0.297, 1.6, 0.16], 0.0115, 0x3a2b22).stav([-0.2985, 1.46, 0.167], [-0.2982, 1.485, 0.1655], 0.017, MASSING);
          b.blad([[0, 0.15], [0.016, 0.04], [0.012, 0], [-0.012, 0], [-0.016, 0.04]], 0.014, 0xaeb1af, { pos: [-0.297, 1.6, 0.16] }, 0.004);
        },
      });
    },
    // Mameluk: ryttare med lans, gul mössa (före 1290 utan turban), blå rock; hästen går åt +x med schabrak och stigbyglar
    mamluk(fig) {
      const inre = new THREE.Group(); inre.rotation.y = Math.PI / 2; fig.add(inre); // nosen åt figurens vänstra sida
      const HAST = 0x5f4033, MAN = 0x2f2722;
      const ben = (x, z0, z1, z2, y0, fram) => [kedja([[x * 0.8, y0, z0, 0.062, 0.75], [x, 0.36, z1, 0.036], [x, 0.22, z1 + (fram ? 0 : 0.03), 0.021], [x, 0.07, z2, 0.018]], { k: 0.03, del: 'hast' }),
        kedja([[x, 0.05, z2 + 0.004, 0.021], [x, 0.018, z2 + 0.014, 0.026]], { k: 0.006, del: 'hov' })];
      const s = 0.72, y = v => 0.86 + (v - 0.78) * s; // ryttaren är mindre än de stående, så att hästen får plats
      return skulpt(inre, {
        former: [
          kedja([[0, 0.6, -0.36, 0.118, 0.9], [0, 0.6, -0.2, 0.135, 0.9], [0, 0.575, 0, 0.138, 0.92], [0, 0.59, 0.18, 0.132, 0.86], [0, 0.62, 0.29, 0.1, 0.8]], { k: 0.03, del: 'hast' }),
          kedja([[0, 0.66, 0.27, 0.098, 0.68], [0, 0.82, 0.4, 0.068, 0.68], [0, 0.945, 0.475, 0.052, 0.72]], { k: 0.045, del: 'hast' }),
          kedja([[0, 0.955, 0.485, 0.05, 0.78], [0, 0.88, 0.585, 0.036, 0.8], [0, 0.82, 0.655, 0.029, 0.95]], { k: 0.02, del: 'hast' }),
          kedja([[0, 0.76, 0.24, 0.022, 0.6], [0, 0.9, 0.345, 0.03, 0.6], [0, 1.01, 0.44, 0.024, 0.6], [0, 0.99, 0.5, 0.012, 0.8]], { k: 0.012, del: 'man' }),
          ...[-1, 1].map(d => kedja([[d * 0.024, 0.995, 0.46, 0.014], [d * 0.03, 1.045, 0.468, 0.005]], { k: 0.008, del: 'hast' })),
          ...ben(-0.068, 0.24, 0.27, 0.27, 0.55, true), ...ben(0.068, 0.24, 0.36, 0.36, 0.55, true), ...ben(-0.07, -0.33, -0.33, -0.4, 0.56), ...ben(0.07, -0.33, -0.27, -0.31, 0.56),
          kedja([[0, 0.68, -0.44, 0.024], [0, 0.6, -0.53, 0.032], [0, 0.36, -0.55, 0.034], [0, 0.2, -0.53, 0.012]], { k: 0.015, del: 'man' }),
          plagg([[-0.33, 0.124, 0.142], [-0.18, 0.136, 0.156], [0.1, 0.137, 0.156]], { rot: [Math.PI / 2, 0, 0], pos: [0, 0.59, -0.03], k: 0.004, del: 'schabrak' }),
          // Ryttaren
          ...[-1, 1].flatMap(d => [kedja([[d * 0.07, 0.78, -0.03, 0.066], [d * 0.152, 0.665, 0.1, 0.054], [d * 0.166, 0.56, 0.082, 0.052]], { k: 0.02, del: 'rock' }), kedja([[d * 0.16, 0.6, 0.085, 0.036], [d * 0.165, 0.44, 0.05, 0.032]], { k: 0.004, del: 'byxa' }), kedja([[d * 0.165, 0.45, 0.05, 0.034], [d * 0.167, 0.375, 0.055, 0.027], [d * 0.17, 0.352, 0.125, 0.02]], { k: 0.01, del: 'stovel' })]),
          plagg([[0.66, 0.166, 0.15, 0, -0.03], [0.78, 0.132, 0.12, 0, -0.03], [0.9, 0.09, 0.075, 0, -0.025]], { veck: { n: 9, djup: 0.012 }, k: 0.01, del: 'rock' }),
          plagg([[0.9, 0.09, 0.074, 0, -0.025], [1.0, 0.108, 0.08, 0, -0.022], [1.09, 0.112, 0.066, 0, -0.025], [1.14, 0.054, 0.044, 0, -0.022]], { veck: { n: 6, djup: 0.004 }, k: 0.02, del: 'rock' }),
          plagg([[0.885, 0.095, 0.08, 0, -0.025], [0.915, 0.095, 0.08, 0, -0.025]], { del: 'skarp' }),
          kedja([[-0.112, 1.09, -0.025, 0.04], [-0.185, 0.95, 0.02, 0.031], [-0.215, 0.94, 0.14, 0.024]], { k: 0.012, del: 'rock' }), kedja([[-0.216, 0.94, 0.155, 0.021], [-0.217, 0.94, 0.17, 0.021]], { k: 0.006, del: 'kropp' }),
          kedja([[0.112, 1.09, -0.025, 0.04], [0.165, 0.94, 0.02, 0.031], [0.055, 0.86, 0.15, 0.023]], { k: 0.012, del: 'rock' }), kedja([[0.048, 0.857, 0.16, 0.021], [0.036, 0.853, 0.172, 0.02]], { k: 0.006, del: 'kropp' }),
          kedja([[0, 1.12, -0.022, 0.03], [0, 1.2, -0.012, 0.028]], { k: 0.015, del: 'kropp' }), kedja([[0, y(1.272) - 0.0, -0.006, 0.04, 0.94], [0, y(1.325), -0.018, 0.048, 0.9]], { k: 0.012, del: 'kropp' }),
          plagg([[y(1.31), 0.057, 0.063, 0, -0.016], [y(1.35), 0.055, 0.061, 0, -0.016], [y(1.39), 0.044, 0.049, 0, -0.017], [y(1.415), 0.026, 0.029, 0, -0.017], [y(1.424), 0.008, 0.009, 0, -0.017]], { del: 'mossa' }), // halvklotformad
          kedja([[0.075, 1.115, 0.03, 0.007, 1.8], [0, 1.0, 0.058, 0.007, 1.8], [-0.075, 0.91, 0.045, 0.007, 1.8]], { k: 0.003, del: 'skarp' }), // rem över bröstet
          ...[-1, 1].map(d => kedja([[d * 0.14, 1.035, -0.004, 0.041], [d * 0.148, 1.02, 0, 0.041]], { k: 0.002, del: 'skarp' })), // band på ärmarna
        ],
        farger: { hast: HAST, man: MAN, hov: 0x2a231d, byxa: LINNE, stovel: 0xa3926f, rock: 0x4c5d73, skarp: MASSING, mossa: 0xb89a45,
          schabrak: q => (q.z < -0.325 || q.z > 0.04 || q.y < 0.49 ? hex(0x3f3529) : ton(0xa08548, Math.sin(q.z * 75) * Math.sin(q.y * 75) > 0.35 ? 0.72 : 1)) },
        foremal(b) {
          b.stav([-0.225, 0.42, 0.085], [-0.21, 1.62, 0.235], 0.0095, SKAFT);
          b.blad([[0, 0.12], [0.016, 0.03], [0.008, 0], [-0.008, 0], [-0.016, 0.03]], 0.014, 0xaeb1af, { pos: [-0.21, 1.615, 0.234], rot: [0.12, 0, 0] }, 0.004);
          for (const d of [-1, 1]) b.stav([d * 0.022, 0.855, 0.64], [d * 0.03, 0.85, 0.18], 0.0045, LADER); // tyglarna
          b.stav([-0.034, 0.865, 0.6], [0.034, 0.865, 0.6], 0.006, LADER);
          for (const d of [-1, 1]) b.stav([d * 0.186, 0.6, 0.1], [d * 0.176, 0.405, 0.108], 0.006, LADER).lagg(ring(0.036, 0.006), JARN, { pos: [d * 0.17, 0.366, 0.11] }); // stigbyglarna
        },
      });
    },
    // Jaguarkrigare: hel fläckig dräkt, hjälm i form av ett jaguarhuvud med ansiktet i det öppna gapet, sköld med fjäderfrans, svärd med obsidian
    'jaguar-warrior'(fig) {
      const h = hallning({ bage: [[-0.21, 0.895, 0.0], [0.215, 0.91, 0.0]], hand: [[-0.27, 0.73, 0.14], [0.235, 0.83, 0.16]] });
      const PALS = 0xa77c45, FLACK = [0.13, 0.1, 0.08];
      const pals = q => { // rosetter: mörka fläckar i ett oregelbundet rutnät
        const c = 0.052, i = Math.floor(q.y / c), a = Math.atan2(q.x, q.z + 0.001) * 0.16 + q.x * 0.5 + (i % 2) * c / 2, j = Math.floor(a / c);
        const d = Math.hypot(q.y / c - i - 0.5 + (brus(i, j, 7) - 0.5) * 0.4, a / c - j - 0.5 + (brus(j, i, 3) - 0.5) * 0.4);
        return d < 0.31 ? FLACK : ton(PALS, 0.9 + 0.2 * q.n);
      };
      return skulpt(fig, {
        former: [
          ...manniska(h, { delar: { bal: 'pals', overarm: 'pals', underarm: 'pals', lar: 'pals', vad: 'pals' }, tjock: { bal: 0.02, overarm: 0.014, underarm: 0.012, lar: 0.014, vad: 0.012 } }),
          plagg([[0.68, 0.15, 0.122], [0.82, 0.13, 0.104], [1.0, 0.145, 0.108], [1.1, 0.14, 0.09], [1.17, 0.07, 0.058]], { veck: { n: 6, djup: 0.005 }, k: 0.03, del: 'pals' }),
          // Hjälmen: bärarens ansikte syns i det öppna gapet, nosen sitter ovanför pannan och underkäken under hakan
          kedja([[0, 1.24, -0.055, 0.06, 1.15], [0, 1.33, -0.06, 0.08, 1.05], [0, 1.4, -0.03, 0.078, 1.1]], { k: 0.02, del: 'pals' }),
          kedja([[0, 1.43, 0.02, 0.056, 1.25], [0, 1.432, 0.085, 0.042, 1.35], [0, 1.42, 0.125, 0.033, 1.35]], { k: 0.025, del: 'pals' }),
          kedja([[0, 1.428, 0.158, 0.012, 1.6], [0, 1.42, 0.16, 0.009, 1.2]], { k: 0.005, del: 'nos' }),
          ...[-1, 1].map(s => kedja([[s * 0.078, 1.38, -0.01, 0.022], [s * 0.08, 1.29, -0.012, 0.02], [s * 0.066, 1.215, 0.02, 0.02], [0, 1.196, 0.075, 0.018]], { k: 0.012, del: 'pals' })),
          ...[-1, 1].map(s => kedja([[s * 0.066, 1.47, -0.035, 0.028, 1.1], [s * 0.08, 1.508, -0.037, 0.015]], { k: 0.01, del: 'pals' })),
          ...[-1, 1].map(s => kedja([[s * 0.046, 1.472, 0.045, 0.012], [s * 0.047, 1.473, 0.047, 0.012]], { k: 0.002, del: 'nos' })),
          ...[0, 1].map(i => platta([0.042, 0.012, 0.106], { r: 0.01, pos: [(h.vrist[i][0] + h.ta[i][0]) / 2, 0.01, (h.vrist[i][2] + h.ta[i][2]) / 2], rot: [0, Math.atan2(h.ta[i][0] - h.vrist[i][0], h.ta[i][2] - h.vrist[i][2]), 0], del: 'sandal' })),
          ...[0, 1].map(i => kedja([[...h.vrist[i].map((v, k) => v + (k === 1 ? 0.004 : 0)), 0.039], [...h.vrist[i].map((v, k) => v + (k === 1 ? 0.03 : 0)), 0.039]], { k: 0.003, del: 'sandal' })),
        ],
        farger: { pals, nos: 0x211a15, sandal: 0x84483a },
        foremal(b) {
          for (const s of [-1, 1]) b.lagg(new THREE.ConeGeometry(0.008, 0.03, 6), 0xd8cfb8, { pos: [s * 0.042, 1.385, 0.125], rot: [Math.PI, 0, 0] });
          const p = [0.265, 0.84, 0.205], rot = [-0.05, 0.3, 0], o = new THREE.Object3D(); o.position.set(...p); o.rotation.set(...rot); o.updateMatrix();
          const pa = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(o.matrix).toArray();
          b.lagg(skalad(0.2, 0.2, 0.012, () => 1, 26, 80), (x, y) => { const r = Math.hypot(x, y); return r > 0.178 ? 0x4e7672 : y > 0.02 && Math.abs(y - 0.085) < 0.018 ? 0xb39a55 : y < -0.02 && Math.abs(y + 0.045 - x * x * 3) < 0.02 ? 0xb39a55 : 0x87453a; }, { pos: p, rot });
          for (let i = 0; i < 13; i++) { // fjäderfransen hänger från sköldens nederkant
            const x = (i - 6) * 0.029, y = -Math.sqrt(0.2 ** 2 - x * x);
            b.blad([[-0.013, 0.02], [0.013, 0.02], [0.015, -0.105], [0, -0.13], [-0.015, -0.105]], 0.006, (_, yy) => (yy < -0.08 ? 0x87453a : i % 2 ? 0xb39a55 : 0xa48c4b), { pos: pa(x, y, 0.002 + (i % 2) * 0.004), rot: [rot[0], rot[1], x * 0.9] });
          }
          b.stav([-0.272, 0.66, 0.15], [-0.282, 0.84, 0.165], 0.0125, SKAFT);
          const sv = { pos: [-0.292, 1.01, 0.178], rot: [0.08, 0.35, 0.055] };
          b.lagg(new THREE.BoxGeometry(0.066, 0.36, 0.022), 0x7a5a3a, sv);
          const so = new THREE.Object3D(); so.position.set(...sv.pos); so.rotation.set(...sv.rot); so.updateMatrix();
          for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.blad([[0, 0.026], [s * 0.026, 0.02], [s * 0.03, -0.018], [0, -0.026]], 0.008, 0x22202a, { pos: new THREE.Vector3(s * 0.032, -0.15 + i * 0.06, 0).applyMatrix4(so.matrix).toArray(), rot: sv.rot });
        },
      });
    },
    // Zulukrigare: stor spetsoval kohudssköld med stång och snörda remsor, kort stickspjut med brett blad, fransad dräkt, bara fötter
    'zulu-warrior'(fig) {
      const h = hallning({ bage: [[-0.2, 0.895, 0.0], [0.21, 0.9, 0.02]], hand: [[-0.245, 0.74, 0.14], [0.25, 0.8, 0.14]] });
      const FRANS = 0xbdb196;
      const frans = q => { const v = Math.atan2(q.x, q.z); return ton(FRANS, 0.9 + 0.17 * Math.sin(v * 26 + brus(v * 5, q.y * 5, 0) * 2)); };
      const manschett = (i, a, b, r0, r1) => kedja([[...a, r0], [...b, r1]], { k: 0.003, del: i });
      const m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      return skulpt(fig, {
        former: [
          ...manniska(h),
          plagg([[0.47, 0.19, 0.155, 0.012, 0.018], [0.6, 0.165, 0.134, 0.006, 0.01], [0.85, 0.118, 0.094]], { veck: { n: 26, djup: 0.004 }, k: 0.003, del: 'frans' }),
          plagg([[0.83, 0.135, 0.11], [0.98, 0.144, 0.108], [1.1, 0.126, 0.086], [1.18, 0.06, 0.052]], { veck: { n: 26, djup: 0.004, fas: 2 }, k: 0.003, del: 'frans' }),
          ...[0, 1].flatMap(i => [manschett('frans', m(h.axel[i], h.bage[i], 0.42), m(h.axel[i], h.bage[i], 0.86), 0.043, 0.047), manschett('frans', m(h.kna[i], h.vrist[i], 0.06), m(h.kna[i], h.vrist[i], 0.4), 0.05, 0.052)]),
          kedja([[0, 1.335, -0.018, 0.071, 0.92], [0, 1.35, -0.012, 0.067, 0.92]], { k: 0.004, del: 'har' }),
          ...[0, 1].map(i => kedja([[...m(h.bage[i], h.hand[i], 0.76), 0.03], [...m(h.bage[i], h.hand[i], 0.8), 0.03]], { k: 0.003, del: 'ring' })),
        ],
        farger: { frans, har: 0x3f3831, ring: MASSING },
        foremal(b) {
          const lage = { pos: [0.31, 0.605, 0.165], rot: [-0.06, 0.3, 0] }, o = new THREE.Object3D(); o.position.set(...lage.pos); o.rotation.set(...lage.rot); o.updateMatrix();
          const pa = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(o.matrix).toArray();
          const spets = v => 1 + 0.1 * Math.abs(Math.cos(v)) ** 6; // spetsig upptill och nertill
          b.lagg(skalad(0.2, 0.53, 0.035, spets, 40, 90), (x, y) => (brus(x * 13 + 4, y * 9 + 2, 1) > 0.63 ? 0x6e4e38 : 0xc4baa2), lage);
          for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { const y = (i - 8) * 0.05; b.lagg(new THREE.BoxGeometry(0.026, 0.02, 0.008), 0x3f3026, { pos: pa(s * 0.025, y, 0.036 * (1 - (y / 0.53) ** 2)), rot: lage.rot }); } // dubbel rad snörda remsor
          b.stav(pa(0, -0.6, -0.012), pa(0, 0.72, -0.012), 0.0095, SKAFT).stav(pa(0, 0.6, -0.012), pa(0, 0.72, -0.012), 0.019, 0x7c6a52, 0.013);
          b.stav([-0.23, 0.42, 0.21], [-0.262, 1.02, 0.085], 0.0095, SKAFT);
          b.blad([[0, 0.2], [0.022, 0.12], [0.026, 0.05], [0.009, 0], [-0.009, 0], [-0.026, 0.05], [-0.022, 0.12]], 0.014, 0xa3a6a4, { pos: [-0.262, 1.015, 0.086], rot: [-0.2, 0.2, 0.05] }, 0.005);
        },
      });
    },
    // Gurkha 1815: vit dräkt, rem över bröstet, skärp med khukuri i slida, rundad mörkblå mössa med guldkant, bara fötter, musköt med kolven i marken
    gurkha(fig) {
      const h = hallning({ bage: [[-0.21, 0.92, 0.0], [0.225, 0.9, -0.03]], hand: [[-0.27, 0.87, 0.18], [0.145, 0.8, 0.13]] });
      const VIT = 0xc8c1ae;
      return skulpt(fig, {
        former: [
          ...manniska(h, { delar: { bal: 'vit', overarm: 'vit', underarm: 'vit', lar: 'byxa', vad: 'byxa' }, tjock: { overarm: 0.012, underarm: 0.009, lar: 0.016, vad: 0.013 } }),
          plagg([[0.27, 0.218, 0.172, 0.024, 0.024], [0.6, 0.168, 0.134, 0.008, 0.012], [0.85, 0.12, 0.095]], { veck: { n: 11, djup: 0.017 }, del: 'vit' }),
          plagg([[0.85, 0.122, 0.096], [0.99, 0.143, 0.106, 0, 0.004], [1.1, 0.147, 0.09], [1.175, 0.066, 0.055]], { veck: { n: 6, djup: 0.004 }, k: 0.02, del: 'vit' }),
          plagg([[0.805, 0.134, 0.11], [0.84, 0.138, 0.114], [0.88, 0.132, 0.107]], { ring: { hojd: 0.025, djup: 0.006 }, del: 'skarp' }),
          kedja([[-0.09, 1.145, 0.07, 0.009, 2], [-0.03, 1.05, 0.118, 0.009, 2.2], [0.05, 0.95, 0.114, 0.009, 2.2], [0.115, 0.87, 0.075, 0.009, 2]], { k: 0.003, del: 'lader' }),
          kedja([[-0.09, 1.145, 0.05, 0.009, 2], [-0.07, 1.165, -0.01, 0.009, 2], [0, 1.05, -0.1, 0.009, 2.2], [0.115, 0.87, -0.06, 0.009, 2]], { k: 0.003, del: 'lader' }),
          plagg([[1.325, 0.074, 0.084], [1.36, 0.073, 0.082], [1.39, 0.06, 0.067], [1.412, 0.034, 0.038], [1.42, 0.01, 0.011]], { del: 'mossa' }),
          plagg([[1.318, 0.077, 0.087], [1.336, 0.077, 0.087]], { del: 'kant' }),
        ],
        farger: { vit: VIT, byxa: 0xb7af9b, skarp: 0x7d4439, lader: LADER, mossa: 0x35405a, kant: MASSING },
        foremal(b) {
          const k = { pos: [0.012, 0.848, 0.128], rot: [-0.1, 0.05, -0.42] }; // khukuri i slidan: rakt vid skaftet, sedan böjd nedåt och bredare
          b.blad([[-0.055, 0.016], [0.045, 0.02], [0.1, 0.004], [0.17, -0.062], [0.14, -0.078], [0.085, -0.05], [0.04, -0.018], [-0.055, -0.016]], 0.024, 0x3b2c21, k);
          b.blad([[-0.12, 0.018], [-0.055, 0.011], [-0.055, -0.011], [-0.12, -0.018]], 0.022, MASSING, k);
          const a = [-0.3, 0.02, 0.235], c = [-0.272, 1.3, 0.165], pa = t => a.map((v, i) => v + (c[i] - v) * t);
          b.stav(pa(0.2), pa(1), 0.0085, JARN_MORK, 0.007).stav(pa(0.17), pa(0.86), 0.0155, SKAFT, 0.0115);
          b.blad([[-0.045, 0], [0.032, 0], [0.018, 0.2], [0.014, 0.27], [-0.014, 0.27], [-0.02, 0.18]], 0.03, SKAFT, { pos: [-0.3, 0.006, 0.236], rot: [-0.054, 0.25, -0.02] });
          b.lagg(new THREE.BoxGeometry(0.014, 0.05, 0.03), JARN, { pos: pa(0.24) });
          for (const t of [0.45, 0.65, 0.84]) b.lagg(ring(0.0145, 0.0035), MASSING, { pos: pa(t), rot: [Math.PI / 2 - 0.054, 0, 0] });
        },
      });
    },
    // Janitsar: hög mössa med metallhylsa framtill och tygflik bakåt, lång rock med skärp och knäppning, vida byxor, musköt över vänster axel
    janissary(fig) {
      const h = hallning({ bage: [[-0.285, 0.95, -0.05], [0.25, 0.93, 0.03]], hand: [[-0.15, 0.845, 0.09], [0.2, 0.985, 0.19]] }); // höger hand i sidan
      const ROCK = 0x7f4639;
      return skulpt(fig, {
        former: [
          ...manniska(h, { delar: { bal: 'rock', overarm: 'rock', underarm: 'rock', lar: 'byxa', vad: 'byxa', fot: 'sko' }, tjock: { overarm: 0.02, underarm: 0.014, lar: 0.026, vad: 0.018, fot: 0.004 } }),
          ...[0, 1].map(i => plagg([[0.15, 0.052, 0.054, h.vrist[i][0], h.vrist[i][2]], [0.24, 0.078, 0.08, h.vrist[i][0] * 0.97, h.vrist[i][2] + 0.012], [0.42, 0.094, 0.098, h.kna[i][0], h.kna[i][2] * 0.7], [0.7, 0.1, 0.104, h.hoft[i][0], 0]], { veck: { n: 6, djup: 0.012, fas: i * 2 }, k: 0.012, del: 'byxa' })),
          // Rocken är öppen nertill framtill: en kil av byxorna syns
          plagg([[0.42, 0.225, 0.165, 0.012, -0.012], [0.62, 0.178, 0.138, 0.006, 0], [0.84, 0.128, 0.102]], { veck: { n: 8, djup: 0.018, fas: 0.6 }, del: 'rock' }),
          plagg([[0.84, 0.128, 0.102], [0.98, 0.148, 0.112, 0, 0.004], [1.1, 0.152, 0.094], [1.19, 0.064, 0.056]], { veck: { n: 6, djup: 0.005 }, k: 0.02, del: 'rock' }),
          plagg([[0.8, 0.14, 0.114], [0.835, 0.145, 0.12], [0.875, 0.138, 0.112]], { ring: { hojd: 0.026, djup: 0.007 }, del: 'skarp' }),
          kedja([[-0.09, 1.15, 0.065, 0.008, 2], [-0.02, 1.05, 0.12, 0.008, 2.2], [0.07, 0.93, 0.112, 0.008, 2.2], [0.12, 0.88, 0.07, 0.008, 2]], { k: 0.003, del: 'lader' }),
          plagg([[1.318, 0.081, 0.093], [1.37, 0.083, 0.094]], { del: 'massing' }),
          plagg([[1.365, 0.077, 0.087, 0, -0.002], [1.5, 0.083, 0.09, 0, -0.006], [1.565, 0.09, 0.094, 0, -0.012]], { del: 'filt' }),
          // Filten viker sig över toppen och faller ned över nacken
          kedja([[0, 1.558, -0.02, 0.02, 3.6], [0, 1.555, -0.1, 0.02, 3.7], [0, 1.44, -0.125, 0.017, 3.8], [0, 1.27, -0.135, 0.016, 4], [0, 1.12, -0.15, 0.014, 4.2]], { k: 0.012, del: 'filt' }),
        ],
        farger: { rock: q => (q.nz > 0.35 && Math.abs(q.x - 0.012) < 0.05 * (0.86 - q.y) / 0.44 && q.y < 0.8 ? hex(0x3d3a3a) : ton(ROCK, 1)), byxa: 0x4b5a6d, skarp: MASSING, sko: 0x8f7440, lader: LADER, massing: MASSING, filt: 0xc3baa3 },
        foremal(b) {
          for (let i = 0; i < 5; i++) b.lagg(new THREE.BoxGeometry(0.075 - i * 0.006, 0.009, 0.01), MASSING, { pos: [0, 1.11 - i * 0.045, 0.106 + Math.sin(i / 4 * Math.PI) * 0.012], rot: [-0.05, 0, 0] });
          b.stav([0, 1.33, 0.096], [0, 1.56, 0.094], 0.0125, MASSING, 0.0145).lagg(kalott(0.017), MASSING, { pos: [0, 1.56, 0.094] }); // skedhylsan
          const a = [0.2, 0.93, 0.235], c = [0.235, 1.6, -0.36], pa = t => a.map((v, i) => v + (c[i] - v) * t);
          b.stav(pa(0.1), pa(1), 0.0085, JARN_MORK, 0.0075).stav(pa(0), pa(0.72), 0.016, SKAFT, 0.012);
          b.stav(pa(0.02), [0.193, 0.79, 0.29], 0.017, SKAFT, 0.026).lagg(new THREE.BoxGeometry(0.016, 0.045, 0.045), JARN, { pos: pa(0.14), rot: [-0.72, 0, 0] });
          for (const t of [0.4, 0.68]) b.lagg(ring(0.0145, 0.0035), MASSING, { pos: pa(t), rot: [0.85, 0, 0] });
        },
      });
    },
  };
}
