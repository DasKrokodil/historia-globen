// Provläget 3D-figurer: kända byggnader, upptäckter, sport och kultur. Samma regler som i figurer.js: +y upp, +z fram,
// basen i y = 0, bredden ungefär 1. Mycket förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';
import { roddbat } from './figurer-djur.js';

export function kanda({ stenDel, lada, stolpe, halvklot }) {
  const STEN = 0xcfc4ac, GRA = 0x9b978c, SOCKEL = 0x8d8478, SAND = 0xd9bd82, TEGEL = 0xa9603f;
  const TRA = 0x6e4a26, GULD = 0xe6b73c, TURKOS = 0x2f9a9a, BLA = 0x2457a8, ROTT = 0xa8382a, VATTEN = 0x2f7fb8;
  const bas = (fig, b = 1, d = 0.6, farg = SOCKEL, h = 0.06) => stenDel(fig, lada(b, h, d), farg, 0, h / 2, 0);
  const box = (fig, b, h, d, farg, x, y, z, kant = true) => stenDel(fig, lada(b, h, d), farg, x, y, z, kant);
  const cyl = (fig, rt, rb, h, farg, x, y, z, n = 12, kant = true) => stenDel(fig, stolpe(rt, rb, h, n), farg, x, y, z, kant);
  const kon = (fig, r, h, farg, x, y, z, n = 8, kant = true) => stenDel(fig, new THREE.ConeGeometry(r, h, n), farg, x, y, z, kant);
  const kupol = (fig, r, farg, x, y, z, hojd = 1) => { const m = stenDel(fig, halvklot(r), farg, x, y, z, false); m.scale.y = hojd; return m; };
  const ring = (fig, R, r, farg, x, y, z, n = 24) => stenDel(fig, new THREE.TorusGeometry(R, r, 6, n), farg, x, y, z, false);
  const platt = (fig, punkter, d, farg, x = 0, y = 0, z = 0, kant = true) => {
    const s = new THREE.Shape(); punkter.forEach(([px, py], i) => s[i ? 'lineTo' : 'moveTo'](px, py));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, x, y, z, kant);
  };
  const port = (fig, b, h, farg, x, y, z) => {
    const s = new THREE.Shape(), r = b / 2;
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI); s.lineTo(-r, 0);
    return stenDel(fig, new THREE.ShapeGeometry(s, 6), farg, x, y, z, false);
  };
  const tak = (fig, b, d, h, farg, x, y, z) => platt(fig, [[-b / 2, 0], [b / 2, 0], [0, h]], d, farg, x, y, z);
  /** Kvadratiskt pyramidtak med sidan b. */
  const spets = (fig, b, h, farg, x, y, z) => { kon(fig, b * 0.71, h, farg, x, y + h / 2, z, 4).rotation.y = Math.PI / 4; };
  const hjul = (fig, r, farg, x, y, z) => { cyl(fig, r, r, 0.04, farg, x, y, z, 14).rotation.x = Math.PI / 2; };

  return {
    // Olympisk fackla och de fem ringarna
    'olympic-torch'(fig) {
      bas(fig, 1, 0.45);
      cyl(fig, 0.035, 0.025, 0.5, GRA, 0, 0.31, -0.1, 8);
      cyl(fig, 0.11, 0.04, 0.1, GULD, 0, 0.6, -0.1, 12);
      kon(fig, 0.085, 0.24, 0xff8a1e, 0, 0.77, -0.1, 8, false);
      kon(fig, 0.045, 0.15, 0xffd23a, 0, 0.73, -0.03, 8, false);
      [[-0.27, BLA], [0, 0x1c1c1c], [0.27, ROTT]].forEach(([x, f]) => ring(fig, 0.12, 0.018, f, x, 0.34, 0.08));
      [[-0.135, GULD], [0.135, 0x2e8b45]].forEach(([x, f]) => ring(fig, 0.12, 0.018, f, x, 0.23, 0.1));
    },
    // Tre roddare i en smal båt
    'rowing-boat': roddbat,
    // Pekskrift och lertavlor i hyllor: ett forntida bibliotek
    'scroll-shelves'(fig) {
      bas(fig, 0.95, 0.45);
      box(fig, 0.8, 0.7, 0.05, TRA, 0, 0.41, -0.12);
      for (const y of [0.08, 0.3, 0.52, 0.76]) box(fig, 0.84, 0.035, 0.26, TRA, 0, y, 0);
      for (const x of [-0.41, 0.41]) box(fig, 0.035, 0.72, 0.26, TRA, x, 0.42, 0);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) cyl(fig, 0.047, 0.047, 0.2, (i + r) % 3 ? 0xe8d8ae : SAND, -0.31 + i * 0.103, 0.145 + r * 0.22, 0.02, 10).rotation.x = Math.PI / 2;
    },
  };
}
