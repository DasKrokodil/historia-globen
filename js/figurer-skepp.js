// 3D-figurer av fartyg (#4904): används både av provläget 3D-figurer (js/figurer.js) och av scenen rutt (js/animationer/rutt.js). Regler som i
// figurer-delar.js, men längden är 1 och fören ligger åt +x. Vad varje drag bygger på, och vad som är osäkert, står i
// docs/beslut/2026-12-25-figurer-skepp-4904.md. Illustrationer, inga rekonstruktioner.
import { THREE } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

/** Ett skrov av tvärsnitt från aktern till fören: [x, halva bredden vid däck, däckets höjd, bottnens höjd, bottnens bredd som andel]. */
export function skrov(fig, snitt, farg) {
  const punkter = [], index = [], n = 6;
  for (const [x, b, dack, botten, smal] of snitt) {
    const midja = botten + (dack - botten) * 0.45;
    for (const [y, z] of [[dack, b], [midja, b * 0.94], [botten, b * smal], [botten, -b * smal], [midja, -b * 0.94], [dack, -b]]) punkter.push(x, y, z);
  }
  for (let i = 0; i < snitt.length - 1; i++) for (let k = 0; k < n; k++) {
    const a = i * n + k, b = i * n + (k + 1) % n;
    index.push(a, b, a + n, b, b + n, a + n);
  }
  const sist = (snitt.length - 1) * n;
  for (let k = 1; k < n - 1; k++) index.push(0, k + 1, k, sist, sist + k, sist + k + 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(punkter, 3));
  geo.setIndex(index);
  const m = stenDel(fig, geo, farg);
  m.material.side = THREE.DoubleSide;
  return m;
}

/** Skattflottans skepp: sex master men bara tre satta segel, som på bilden från omkring 1420. Mattsegel med spröt, trubbig för, högt akterskepp och balanserat roder. */
export function skattskepp(fig) {
  const TRA = 0x7a4a26, MORKT = 0x3b2813, DACK = 0xb98d55, MATTA = 0xfff4d6;
  skrov(fig, [[-0.5, 0.075, 0.3, 0.12, 0.7], [-0.42, 0.09, 0.27, 0.04, 0.6], [-0.2, 0.1, 0.18, 0, 0.6], [0.15, 0.1, 0.165, 0, 0.6], [0.36, 0.085, 0.2, 0.03, 0.6], [0.5, 0.055, 0.27, 0.13, 0.75]], TRA);
  // Akterskeppet i två våningar, backen i fören och rodret
  stenDel(fig, lada(0.2, 0.07, 0.17), DACK, -0.39, 0.3, 0);
  stenDel(fig, lada(0.1, 0.06, 0.14), TRA, -0.44, 0.36, 0);
  stenDel(fig, lada(0.13, 0.04, 0.12), DACK, 0.39, 0.245, 0);
  stenDel(fig, lada(0.09, 0.17, 0.02), MORKT, -0.5, 0.08, 0, false);
  const mast = (x, topp, z = 0) => stenDel(fig, stolpe(0.006, 0.011, topp - 0.15, 6), MORKT, x, (topp + 0.15) / 2, z, false);
  // De sex masterna står växelvis åt sidorna; tre av dem har segel
  mast(0.45, 0.5, 0.02); mast(-0.33, 0.62, -0.03); mast(-0.46, 0.56, 0.03);
  for (const [x, topp, b, z] of [[0.28, 0.72, 0.24, -0.02], [0.05, 0.96, 0.32, 0.02], [-0.18, 0.82, 0.26, -0.02]]) {
    mast(x, topp + 0.04, z);
    const segel = new THREE.Group();
    segel.position.set(x, 0, z + 0.014); segel.rotation.y = 0.35; // sett från sidan syns nästan hela duken
    fig.add(segel);
    const h = topp - 0.27, form = new THREE.Shape();
    form.moveTo(b * 0.32, 0); form.lineTo(b * 0.34, h * 0.86); form.lineTo(-b * 0.36, h); form.quadraticCurveTo(-b * 0.78, h * 0.55, -b * 0.6, h * 0.04);
    const geo = new THREE.ExtrudeGeometry(form, { depth: 0.008, bevelEnabled: false, curveSegments: 6 });
    stenDel(segel, geo, MATTA, 0, 0.25, 0);
    for (let i = 0; i < 6; i++) { // spröten
      const u = i / 5, vanster = -b * (0.6 + 0.09 * Math.sin(Math.PI * u) - 0.24 * u ** 2), hoger = b * (0.32 + 0.02 * u);
      const y = 0.25 + h * (0.02 + 0.9 * u);
      const s = stenDel(segel, lada(hoger - vanster, 0.009, 0.018), TRA, (hoger + vanster) / 2, y, 0.004, false);
      s.rotation.z = -Math.atan2(h * 0.14 * u, b * 0.7);
    }
  }
}

/** Formerna i provläget 3D-figurer (händelsens fält figure). */
export const skepp = {
  'treasure-junk'(fig) {
    stenDel(fig, stolpe(0.6, 0.62, 0.05, 20), 0x2f7fb8, 0, 0.025, 0).scale.z = 0.5;
    const skrovet = new THREE.Group();
    skrovet.position.y = 0.03; skrovet.scale.setScalar(1.15);
    skattskepp(skrovet);
    fig.add(skrovet);
  },
};
