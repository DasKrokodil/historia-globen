// Lindbergh från New York till Paris 20–21 maj 1927. Start, mål och flygtiden är källbelagda. Vägen är storcirkeln mellan punkterna och
// farten är jämn: båda är förenklingar, så linjen är streckad. Planet är en egen enkel form.
import { starta, THREE, farg, mjuk, kl, bage } from './skiss.js';
const UT = [0.8, 9.2], MIN = 33 * 60 + 30;
function plan() {
  const g = new THREE.Group(), skrov = new THREE.MeshLambertMaterial({ color: farg('--parchment'), emissive: 0x4a4436, side: THREE.DoubleSide }), brun = new THREE.MeshLambertMaterial({ color: farg('--brass-deep'), emissive: 0x2a200e, side: THREE.DoubleSide });
  const del = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.renderOrder = 6; m.add(Object.assign(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), new THREE.LineBasicMaterial({ color: 0x3b2813 })), { renderOrder: 7 })); g.add(m); return m; };
  del(new THREE.CylinderGeometry(0.075, 0.03, 0.8, 10).rotateX(Math.PI / 2), skrov, 0, 0, -0.05);   // +z är nosen
  del(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 10).rotateX(Math.PI / 2), brun, 0, 0, 0.4);
  del(new THREE.BoxGeometry(1.35, 0.025, 0.21), skrov, 0, 0.09, 0.14);                                // en enda, hög vinge
  del(new THREE.BoxGeometry(0.4, 0.018, 0.13), skrov, 0, 0.01, -0.4); del(new THREE.BoxGeometry(0.02, 0.19, 0.14), skrov, 0, 0.08, -0.41);
  const prop = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshBasicMaterial({ color: farg('--parchment-dim'), transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false })); prop.position.z = 0.49; prop.renderOrder = 7; g.add(prop);
  g.userData.prop = prop; return g;
}
starta({
  id: 'lindberghs-flygning-new-york-paris-1927', dag: '20–21 MAJ 1927', langd: 10.4,
  not: 'Linjen är dragen direkt mellan flygplatserna. Den verkliga vägen är inte utritad i källan.',
  vy(s, t) { const f = mjuk(0, 1, kl((t - UT[0]) / (UT[1] - UT[0]))), vila = s.lage === 'vila', nara = vila ? 0 : mjuk(0, 1.2, t) * (1 - mjuk(9.2, 10.3, t)); s.kamera(vila && s.smal() ? 40 : 45 + 3 * nara, -36 + (-30 + 60 * f) * nara * 0.8, (s.smal() ? 1.15 : 1.4) + 0.45 * nara); },
  async bygg(s) {
    const [a, b] = s.data.linjer['lindberghs-flygning-linje'].path, pa = bage(a, b, 0.005), hog = f => pa(f).multiplyScalar(1 + 0.03 * Math.min(1, 6 * f, 6 * (1 - f))), N = 60, streck = [];
    const matt = farg('--parchment-dim'), lampa = farg('--brass-light');
    for (let i = 0; i < N; i++) { const k = new THREE.CatmullRomCurve3([0, 0.3, 0.6].map(u => pa((i + u) / (N - 0.4)))), m = new THREE.Mesh(new THREE.TubeGeometry(k, 4, 0.0026, 6), new THREE.MeshBasicMaterial({ color: matt, transparent: true, depthWrite: false })); m.renderOrder = 3; s.grupp.add(m); streck.push(m); }
    const p = plan(); s.grupp.add(p);
    const skugga = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: farg('--night'), transparent: true, opacity: 0.35, depthWrite: false })); skugga.renderOrder = 2; s.grupp.add(skugga);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshBasicMaterial({ color: lampa, transparent: true, side: THREE.DoubleSide, depthWrite: false })); ring.position.copy(pa(1)); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pa(1).normalize()); ring.renderOrder = 4; s.grupp.add(ring);
    const eA = s.etikett(a, '<b>Roosevelt Field</b>', { dx: s.smal() ? 4 : -12, dy: 36 }), eB = s.etikett(b, '<b>Le Bourget</b>', { dx: s.smal() ? -4 : 12, dy: 36 });
    const m4 = new THREE.Matrix4();
    return t => {
      const f = kl((t - UT[0]) / (UT[1] - UT[0])), pos = hog(f), fram = hog(Math.min(1, f + 0.004)).sub(hog(Math.max(0, f - 0.004))), upp = pos.clone().normalize(); fram.addScaledVector(upp, -fram.dot(upp)).normalize();
      p.position.copy(pos); m4.makeBasis(upp.clone().cross(fram), upp, fram); p.quaternion.setFromRotationMatrix(m4); p.rotateZ(0.05 * Math.sin(t * 1.3) * Math.min(1, 8 * f, 8 * (1 - f))); p.scale.setScalar((s.smal() ? 46 : 58) * s.px); p.userData.prop.visible = f > 0 && f < 1;
      skugga.position.copy(pa(f)); skugga.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), upp); skugga.scale.setScalar(13 * s.px);
      streck.forEach((m, i) => { const bakom = i / (N - 1) <= f && f > 0; m.material.color.copy(bakom ? lampa : matt); m.material.opacity = bakom ? 1 : 0.5; });
      const pu = kl((t - UT[1]) / 1.1); ring.visible = pu > 0; ring.scale.setScalar((10 + 16 * pu) * s.px); ring.material.opacity = 0.9 - 0.5 * pu;
      eA.tand(t > 0); eB.tand(f >= 1);
      const min = Math.round(f * MIN);
      s.sag({ tid: `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`, rad: f >= 1 ? 'Framme på Le Bourget. Cirka 5 800 km, ensam och utan mellanlandning.' : f > 0 ? 'Ensam över Atlanten i Spirit of St. Louis.' : 'Start från Roosevelt Field i New York.', illu: 'Vägen är dragen direkt och farten är jämn: den verkliga vägen är inte utritad. Planet är inte skalenligt.' });
    };
  },
});
