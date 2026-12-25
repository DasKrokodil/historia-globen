// Provläget 3D-figurer (#4901): tre förslag på en vandrare med käpp, A, B och C. DasKrokodil väljer ett, och först därefter byts figuren i
// animationerna. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0. Spelpjäser utan ansikte, som krigartyperna: en resenär i lång
// klädnad, inte en verklig person. Kläderna är med flit allmänna och har inga tecken för ett visst folk eller en viss tro
// (docs/beslut/2026-12-25-vandrarfigur-forslag.md).
import { THREE } from './globe.js';

export function vandrare({ stenDel, stolpe, halvklot }) {
  const HUD = 0xb08a5c, KAPP = 0x5a3b1e, SKO = 0x3b2813, LADER = 0x7a4e28, FOT = 0x8d8478;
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
  const platta = fig => stenDel(fig, stolpe(0.38, 0.4, 0.06, 24), FOT, 0, 0.03, 0);

  return {
    // A, den stadige: spelpjäsens proportioner, lång klädnad med skärp, väska på en rem över axeln och en rak käpp i manshöjd
    'wanderer-a'(fig) {
      const drakt = 0x3f6f73, ljus = 0xe8d9b4;
      platta(fig);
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
    // B, den långe: smal och framåtlutad i ett långt steg, mantel med uppfälld huva, bylte på ryggen och en lång käpp framför sig
    'wanderer-b'(fig) {
      const mantel = 0x7d3f2c, drakt = 0xd9c394;
      platta(fig);
      ror(fig, [-0.07, 0.6, 0.02], [-0.1, 0.13, 0.24], 0.07, drakt, 0.05); ror(fig, [0.07, 0.6, 0], [0.1, 0.15, -0.22], 0.07, drakt, 0.05);
      sko(fig, -0.1, 0.28); sko(fig, 0.1, -0.2);
      const kropp = new THREE.Group(); // allt ovanför höften lutar framåt
      kropp.position.y = 0.3; kropp.rotation.x = 0.14;
      fig.add(kropp);
      svarv(kropp, [[0.25, 0], [0.2, 0.3], [0.15, 0.62], [0.17, 0.78], [0.12, 0.88]], mantel);
      ror(kropp, [-0.13, 0.76, 0.02], [-0.25, 0.56, 0.26], 0.075, mantel, 0.055);
      klot(kropp, 0.05, HUD, -0.26, 0.55, 0.3);
      klot(kropp, 0.115, HUD, 0, 1.0, 0.045);
      klot(kropp, 0.15, mantel, 0, 1.0, -0.025, [1, 1.1, 0.95]); // huvan, öppen framåt
      const topp = stenDel(kropp, new THREE.ConeGeometry(0.125, 0.2, 14), mantel, 0, 1.0, -0.2, false); topp.rotation.x = -1.85; // hänger bakåt
      klot(kropp, 0.17, drakt, 0.02, 0.66, -0.24, [1.15, 0.9, 0.85]); // byltet
      ror(kropp, [0.02, 0.78, -0.22], [0.06, 0.87, -0.26], 0.05, drakt, 0.02);
      ror(kropp, [0.13, 0.8, -0.14], [-0.13, 0.6, 0.15], 0.018, SKO);
      ror(fig, [-0.27, 0.06, 0.52], [-0.25, 1.55, 0.34], 0.024, KAPP);
    },
    // C, den lille: stort huvud och kort kropp, bredbrättad hatt, stor packning med hoprullad filt och en kort käpp med krok
    'wanderer-c'(fig) {
      const drakt = 0x5c7a3c, hatt = 0xe2c27c, filt = 0xb5533a;
      platta(fig);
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
