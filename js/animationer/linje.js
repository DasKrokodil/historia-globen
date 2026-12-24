// En stilla linje på globen för animationerna (#4739), till exempel Berlinmurens sträckning. Lika tjock på skärmen hur nära kameran än är:
// rören byggs om när måttet ändras (kameran flyger in). Linjen ligger över landet och har en mörk kant.
import { THREE, R, latLonToVec3 } from '../globe.js';

/** punkter: [[lat, lon], …]. Ger en funktion som ritar linjen för ett mått, en pixel i klotets längdenhet. */
export function stillaLinje({ grupp, farg }, punkter) {
  const bana = new THREE.CurvePath(), p = punkter.map(([lat, lon]) => latLonToVec3(lat, lon, R * 1.0004));
  for (let i = 1; i < p.length; i++) bana.add(new THREE.LineCurve3(p[i - 1], p[i]));
  const delar = [['--night', 0.85, 6, 2.5], ['--lamp', 1, 2.6, 3]].map(([f, opacity, bredd, ordning]) => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: farg(f), opacity, transparent: true, depthTest: false, depthWrite: false }));
    m.renderOrder = ordning; m.frustumCulled = false; grupp.add(m);
    return { m, bredd };
  });
  let ritat = 0;
  return px => {
    if (Math.abs(px / ritat - 1) <= 0.06) return;
    ritat = px;
    for (const { m, bredd } of delar) { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(bana, p.length * 3, bredd * px / 2, 6); }
  };
}
