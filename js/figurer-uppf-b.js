// Provläget 3D-figurer (#4695): fler uppfinningar och teknik. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningarB({ stenDel, lada, stolpe, halvklot }) {
  const TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, STEN = 0xcfc4ac, JARN = 0x7d7a74,
    LERA = 0xb5653b, BRONS = 0x9a7a38, VATTEN = 0x3f86a8, BLATT = 0x2457a8, SAND = 0xb7a380;
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  /** En platt form i x–y-planet med tjocklek d, centrerad i z. */
  const skiva = (fig, punkter, d, farg, z = 0) => {
    const form = new THREE.Shape(punkter.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(form, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    return stenDel(fig, geo, farg, 0, 0, z);
  };
  const ring = (fig, r, t, farg, x, y, z, liggande = false, bage = Math.PI * 2) => {
    const m = stenDel(fig, new THREE.TorusGeometry(r, t, 5, 24, bage), farg, x, y, z, false);
    if (liggande) m.rotation.x = Math.PI / 2;
    return m;
  };

  return {
    // Alfabetet: krukskärva med tre stora tecken (alef, bet, gimel, förenklade)
    'letter-shard'(fig) {
      sockel(fig, 0.9, 0.35);
      skiva(fig, [[-0.55, 0.14], [-0.2, 0.06], [0.45, 0.1], [0.58, 0.55], [0.4, 0.9], [0.05, 0.82], [-0.3, 0.95], [-0.52, 0.7]], 0.1, 0xd8a56a);
      const streck = (a, b) => ror(fig, [a[0], a[1], 0.065], [b[0], b[1], 0.065], 0.025, SVART);
      streck([-0.42, 0.52], [-0.16, 0.7]); streck([-0.42, 0.52], [-0.16, 0.36]); streck([-0.29, 0.75], [-0.29, 0.3]);
      streck([-0.04, 0.3], [-0.04, 0.7]); streck([-0.04, 0.7], [0.13, 0.61]); streck([0.13, 0.61], [-0.04, 0.5]);
      streck([0.24, 0.3], [0.33, 0.7]); streck([0.33, 0.7], [0.47, 0.54]);
    },
    // Vattenkvarnen: skovelhjul i en stenränna
    'water-mill-wheel'(fig) {
      for (const z of [-0.17, 0.17]) stenDel(fig, lada(1.25, 0.22, 0.07), STEN, 0, 0.11, z);
      stenDel(fig, lada(1.25, 0.08, 0.27), VATTEN, 0, 0.07, 0, false);
      for (const z of [-0.09, 0.09]) ring(fig, 0.45, 0.035, TRA, 0, 0.6, z);
      for (let i = 0; i < 4; i++) stenDel(fig, lada(0.9, 0.05, 0.05), MORKT, 0, 0.6, 0, false).rotation.z = i * Math.PI / 4;
      for (let i = 0; i < 10; i++) { const v = i * Math.PI / 5; stenDel(fig, lada(0.16, 0.05, 0.24), 0x8a5f32, Math.cos(v) * 0.48, 0.6 + Math.sin(v) * 0.48, 0).rotation.z = v; }
      ror(fig, [0, 0.6, -0.22], [0, 0.6, 0.22], 0.07, JARN);
    },
    // Lösa metalltyper: tre fyrkantiga stilar med upphöjda tecken
    'movable-type'(fig) {
      sockel(fig, 1.15, 0.5, TRA);
      [[-0.37, 0.52, 0.2], [0, 0.72, 0], [0.37, 0.6, -0.2]].forEach(([x, h, v], i) => {
        const g = new THREE.Group(); g.position.set(x, 0.07, 0); g.rotation.y = v; fig.add(g);
        stenDel(g, lada(0.3, h, 0.3), BRONS, 0, h / 2, 0);
        for (const [dx, dy, b, hh] of [[[0, 0.07, 0.2, 0.04], [0, -0.01, 0.04, 0.17], [0, -0.08, 0.18, 0.04]], [[-0.07, 0, 0.04, 0.2], [0.07, 0, 0.04, 0.2], [0, 0.03, 0.14, 0.04]], [[0, 0.08, 0.2, 0.04], [0, -0.08, 0.2, 0.04], [0.06, 0, 0.04, 0.16]]][i])
          stenDel(g, lada(b, hh, 0.04), SVART, dx, h - 0.17 + dy, 0.16, false);
      });
    },
  };
}
