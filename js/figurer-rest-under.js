// Provläget 3D-figurer (#4695): antikens underverk och andra kända byggnader. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Mycket förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restUnder({ stenDel, lada, stolpe, halvklot }) {
  const STEN = 0xcfc4ac, SOCKEL = 0x8d8478, SAND = 0xd9bd82, VITT = 0xf6f3ea;
  const MORKT = 0x3b2813, GULD = 0xe6b73c, BRONS = 0xa8743a, ROSA = 0xc9825f, GRONT = 0x6d8850, VATTEN = 0x2f7fb8;
  const bas = (fig, b = 1, d = 0.6, farg = SOCKEL, h = 0.06) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const cyl = (fig, rt, rb, h, farg, x, y, z, n = 12, kant = true) => stenDel(fig, stolpe(rt, rb, h, n), farg, x, y, z, kant);
  const kon = (fig, r, h, farg, x, y, z, n = 8, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const klot = (fig, r, farg, x, y, z) => stenDel(fig, new THREE.SphereGeometry(r, 12, 8), farg, x, y, z, false);
  /** En platt form i x–y-planet med djupet d, centrerad i z. */
  const platt = (fig, punkter, d, farg, x = 0, y = 0, z = 0, kant = true) => {
    const s = new THREE.Shape(); punkter.forEach(([px, py], i) => s[i ? 'lineTo' : 'moveTo'](px, py));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  /** Tak på en fyrkantig byggnad: (stympad) pyramid med sidan b nedtill och t upptill. */
  const pyramid = (fig, b, t, h, farg, y, z = 0) => { cyl(fig, t * Math.SQRT1_2, b * Math.SQRT1_2, h, farg, 0, y, z, 4).rotation.y = Math.PI / 4; };

  return {
    // Empire State Building: avtrappad skyskrapa i art deco med mast
    'art-deco-skyscraper'(fig) {
      bas(fig, 0.85, 0.6);
      let y = 0.06;
      for (const [b, h, d] of [[0.66, 0.2, 0.42], [0.5, 0.14, 0.34], [0.38, 0.92, 0.27], [0.3, 0.16, 0.22], [0.2, 0.12, 0.16]]) {
        box(fig, b, h, d, STEN, 0, y + h / 2, 0);
        for (let i = 1; i < b / 0.07 - 0.5; i++) box(fig, 0.022, h * 0.82, 0.008, 0x56636e, -b / 2 + i * 0.07, y + h / 2, d / 2 + 0.004, false);
        y += h;
      }
      cyl(fig, 0.045, 0.065, 0.14, 0xaeb6bb, 0, y + 0.07, 0, 8);
      kon(fig, 0.045, 0.07, 0xaeb6bb, 0, y + 0.175, 0, 8);
      cyl(fig, 0.006, 0.012, 0.24, 0x9aa0a4, 0, y + 0.32, 0, 5, false);
    },
  };
}
