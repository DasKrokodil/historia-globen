// Provläget 3D-figurer (#4695): uppfinningar, del A. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningarA({ stenDel, lada, stolpe, halvklot }) {
  const MORKT = 0x3b2813, STEN = 0xcfc4ac, JARN = 0x7d7a74, LERA = 0xb9774a, GRONT = 0x5f8a3c;
  /** En platt form i x–y-planet med tjocklek d. */
  const platt = (punkter, d) => {
    const s = new THREE.Shape(); punkter.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return geo;
  };
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  const klot = (fig, r, farg, x, y, z, skala = [1, 1, 1], kant = false) => {
    const m = stenDel(fig, new THREE.SphereGeometry(r, 12, 9), farg, x, y, z, kant);
    m.scale.set(...skala);
    return m;
  };

  return {
    // Skriften: lertavla med tre kilar
    'wedge-tablet'(fig) {
      sockel(fig, 0.8, 0.4, 0xb7a380);
      stenDel(fig, platt([[-0.38, 0.07], [0.38, 0.07], [0.43, 0.2], [0.42, 0.88], [0.32, 1.0], [-0.32, 1.0], [-0.42, 0.88], [-0.43, 0.2]], 0.18), 0xc9996a);
      const kil = (x, y, v) => stenDel(fig, platt([[-0.12, 0.09], [0.12, 0.09], [0.025, -0.03], [0.012, -0.24], [-0.012, -0.24], [-0.025, -0.03]], 0.035), MORKT, x, y, 0.1, false).rotation.z = v;
      kil(-0.19, 0.76, 0); kil(0.15, 0.72, Math.PI / 2); kil(0.02, 0.38, -0.75);
    },
    // Mynten: oval guldklimp (elektrum) med stämpel
    'electrum-coin'(fig) {
      const guld = 0xe3c15a;
      sockel(fig, 0.6, 0.35, 0x8d8478);
      klot(fig, 0.5, guld, 0, 0.6, 0, [1, 1.08, 0.3], true);
      stenDel(fig, new THREE.TorusGeometry(0.29, 0.035, 6, 20), 0x9a7a24, 0, 0.6, 0.14, false);
      // Förenklat lejonhuvud som stämpel: man och nos
      klot(fig, 0.15, 0x9a7a24, -0.03, 0.62, 0.14, [1, 1, 0.45]);
      stenDel(fig, lada(0.15, 0.11, 0.06), 0x9a7a24, 0.11, 0.56, 0.17, false);
      stenDel(fig, new THREE.ConeGeometry(0.05, 0.11, 4), 0x9a7a24, -0.07, 0.8, 0.15, false);
    },
  };
}
