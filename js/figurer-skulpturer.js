// Provläget 3D-figurer (#4695): föremål bland skulpturerna; statyerna själva finns i js/figurer-statyer.js (#4906). Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0, bredden
// ungefär 1. Mycket förenklade, stiliserade symboler som ska kännas igen i litet format; illustrationer, inga kopior.
import { THREE } from './globe.js';

export function skulpturer({ stenDel, lada, stolpe, halvklot }) {
  const SOCKEL = 0x8d8478, GULD = 0xe0b23c;
  const klot = (fig, x, y, z, r, farg) => stenDel(fig, new THREE.SphereGeometry(r, 12, 9), farg, x, y, z, false);
  const ring = (fig, x, y, z, r, t, farg) => stenDel(fig, new THREE.TorusGeometry(r, t, 6, 22), farg, x, y, z, false);

  return {
    // Gundestrupkitteln: bred silverkittel med reliefplattor runt om
    'gundestrup-cauldron'(fig) {
      const silver = 0xc3c6c4, morkt = 0x8b908e;
      stenDel(fig, stolpe(0.26, 0.3, 0.08, 16), SOCKEL, 0, 0.04, 0);
      stenDel(fig, halvklot(0.46), morkt, 0, 0.45, 0, false).rotation.x = Math.PI;
      stenDel(fig, new THREE.CylinderGeometry(0.5, 0.47, 0.38, 24, 1, true), silver, 0, 0.64, 0).material.side = THREE.DoubleSide;
      ring(fig, 0, 0.84, 0, 0.5, 0.032, silver).rotation.x = Math.PI / 2;
      ring(fig, 0, 0.45, 0, 0.47, 0.022, silver).rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++) {
        const v = i / 7 * Math.PI * 2, plats = r => [Math.sin(v) * r, Math.cos(v) * r];
        const [x, z] = plats(0.485), [hx, hz] = plats(0.5);
        stenDel(fig, lada(0.3, 0.29, 0.03), morkt, x, 0.645, z).rotation.y = v;
        klot(fig, hx, 0.69, hz, 0.065, GULD);
        stenDel(fig, lada(0.14, 0.09, 0.03), silver, plats(0.51)[0], 0.56, plats(0.51)[1], false).rotation.y = v;
      }
    },
  };
}
