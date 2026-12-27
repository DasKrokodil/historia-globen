// Byggdelarna till 3D-figurerna (#4904): delas av provläget 3D-figurer (js/figurer.js) och scenerna i js/animationer/, som annars skulle
// behöva hämta alla figurer. Reglerna för en figur: +y är upp, +z fram, basen ligger i y = 0 och bredden är ungefär 1.
import { THREE } from './globe.js';

/** En del i en stilla figur: form, färg och en mörk kant, så att den syns mot det pergamentfärgade landet. */
export function stenDel(fig, geo, farg, x = 0, y = 0, z = 0, kant = true) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: farg, emissive: 0x241d12, flatShading: true }));
  mesh.position.set(x, y, z);
  fig.add(mesh);
  if (kant) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: 0x3b2813 })));
  return mesh;
}
export const lada = (b, h, d) => new THREE.BoxGeometry(b, h, d);
export const stolpe = (rTopp, rBas, h, n = 10) => new THREE.CylinderGeometry(rTopp, rBas, h, n);
export const halvklot = r => new THREE.SphereGeometry(r, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2);
