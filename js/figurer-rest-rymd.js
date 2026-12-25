// Provläget 3D-figurer (#4695): rymdfarkoster. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function restRymd({ stenDel, lada, stolpe, halvklot }) {
  const VITT = 0xf6f3ea, SILVER = 0xc9d0d6, GRA = 0x8d8478, MORKGRA = 0x55524d, SVART = 0x26221d, GULD = 0xd6a844, BLATT = 0x2457a8, ORANGE = 0xc8702c, ROTT = 0xb23b2a, GRONT = 0x6f7f63, HUND = 0xc99560;
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 6), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const klot = (fig, r, farg, x, y, z, kant = false) => stenDel(fig, new THREE.SphereGeometry(r, 14, 10), farg, x, y, z, kant);
  /** Ett stativ och en grupp i höjden y där farkosten byggs kring sin mitt, lutad vz radianer. */
  const stativ = (fig, y, vz = 0) => {
    stenDel(fig, stolpe(0.2, 0.24, 0.05, 14), GRA, 0, 0.025, 0);
    ror(fig, [0, 0.05, 0], [0, y, 0], 0.018, MORKGRA);
    const g = new THREE.Group(); g.position.set(0, y, 0); g.rotation.z = vz; fig.add(g);
    return g;
  };
  /** En liggande cylinder längs x-axeln, r1 åt -x och r2 åt +x. */
  const tunna = (fig, r1, r2, langd, farg, x, n = 14) => {
    const m = stenDel(fig, stolpe(r2, r1, langd, n), farg, x, 0, 0);
    m.rotation.z = -Math.PI / 2;
    return m;
  };
  /** En solpanel med ljusa skarvar, b längs x och h längs y. */
  const panel = (fig, x, y, z, b, h, farg = BLATT) => {
    stenDel(fig, lada(b, h, 0.02), farg, x, y, z);
    const lodrat = h > b, n = 3;
    for (let i = 1; i < n; i++) {
      const s = i / n - 0.5;
      stenDel(fig, lada(lodrat ? b : 0.008, lodrat ? 0.008 : h, 0.026), SILVER, x + (lodrat ? 0 : s * b), y + (lodrat ? s * h : 0), z, false);
    }
  };
  /** En platt form i x–y-planet med tjocklek d. */
  const platt = (fig, punkter, d, farg, z = 0) => {
    const s = new THREE.Shape(); punkter.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, 0, 0, z);
  };

  return {
    // Hubble: silverrör med öppen lucka och två långa solpaneler
    'space-telescope'(fig) {
      const g = stativ(fig, 0.68, 0.35);
      tunna(g, 0.22, 0.22, 0.34, SILVER, -0.24);
      tunna(g, 0.17, 0.17, 0.52, SILVER, 0.19);
      for (const x of [-0.4, -0.07, 0.18, 0.44]) tunna(g, x < 0 ? 0.228 : 0.178, x < 0 ? 0.228 : 0.178, 0.03, GULD, x);
      stenDel(g, new THREE.CircleGeometry(0.155, 18), SVART, 0.452, 0, 0, false).rotation.y = Math.PI / 2;
      const lucka = stenDel(g, stolpe(0.17, 0.17, 0.025, 16), VITT, 0.55, 0.26, 0);
      lucka.rotation.z = -0.9;
      for (const s of [-1, 1]) {
        ror(g, [0.04, s * 0.15, 0], [0.04, s * 0.3, 0], 0.014, MORKGRA);
        panel(g, 0.04, s * 0.5, 0, 0.56, 0.24, 0x8a5a24);
      }
    },
  };
}
