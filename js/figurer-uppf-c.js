// Provläget 3D-figurer (#4695): uppfinningar, del C. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Förenklade former för att kännas igen i litet format; illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';

export function uppfinningarC({ stenDel, lada, stolpe, halvklot }) {
  const SVART = 0x26221d, STEN = 0xcfc4ac,
    JARN = 0x7d7a74, ROTT = 0xb23b2a, VATTEN = 0x3f7fa6, GRONT = 0x5f8a3f;
  const sockel = (fig, b = 0.8, d = 0.45, farg = 0x8d8478) => stenDel(fig, lada(b, 0.07, d), farg, 0, 0.035, 0);
  /** En skiva vänd framåt. */
  const skiva = (fig, r, t, farg, x, y, z, kant = true) => {
    const m = stenDel(fig, stolpe(r, r, t, 24), farg, x, y, z, kant);
    m.rotation.x = Math.PI / 2;
    return m;
  };

  return {
    // Algebran: bokstaven x i en kvadrat
    'x-in-square'(fig) {
      sockel(fig, 0.6, 0.3);
      stenDel(fig, lada(0.95, 0.95, 0.1), 0xe8d5a6, 0, 0.56, 0);
      for (const y of [0.11, 1.01]) stenDel(fig, lada(1.02, 0.07, 0.13), 0x2f6f8a, 0, y, 0);
      for (const x of [-0.475, 0.475]) stenDel(fig, lada(0.07, 0.95, 0.13), 0x2f6f8a, x, 0.56, 0);
      for (const v of [0.72, -0.72]) stenDel(fig, lada(0.14, 0.74, 0.04), ROTT, 0, 0.56, 0.07).rotation.z = v;
    },
    // Atlantkabeln: tjock kabel i tvärsnitt under en vågig havsyta
    'sea-cable-section'(fig) {
      sockel(fig, 1.1, 0.55, 0xb09a6a);
      const snett = new THREE.Group(); snett.position.set(0, 0.37, 0); snett.rotation.y = -0.4; fig.add(snett);
      skiva(snett, 0.3, 0.55, 0x3b332b, 0, 0, -0.1);
      skiva(snett, 0.23, 0.02, 0xc9a869, 0, 0, 0.185);
      skiva(snett, 0.15, 0.02, SVART, 0, 0, 0.2);
      for (let i = 0; i < 7; i++) {
        const v = i * Math.PI / 3, r = i < 6 ? 0.075 : 0;
        skiva(snett, 0.036, 0.04, 0xe08a45, Math.cos(v) * r, Math.sin(v) * r, 0.21, false);
      }
    },
  };
}
