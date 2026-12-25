// 3D-figurer för de stilla minnena (#4904): en enda stilla byggnad, dämpad och utan dekor. Aldrig människor, rök, eld eller rörelse.
// Samma former används av scenen minne (js/animationer/minne.js) och av provläget 3D-figurer (js/figurer.js), som båda läser händelsens
// fält figure. Samma mått som i figurer.js: +y upp, +z fram, basen i y = 0. Förenklade illustrationer, inga rekonstruktioner.
import { THREE, R, latLonToVec3 } from './globe.js';

const TEGEL = 0x77655a, TAK = 0x4f4742, MORKT = 0x1f1a17, KANT = 0x2a221c;

function del(fig, geo, farg, x = 0, y = 0, z = 0, kant = true) {
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: farg, emissive: 0x14100c, flatShading: true }));
  mesh.position.set(x, y, z);
  if (kant) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: KANT })));
  fig.add(mesh);
  return mesh;
}
/** En vägg från x0 till x1 med höjden h och djupet d. port: { x, b, h }, en öppen valvport rakt igenom. */
function vagg(x0, x1, h, d, port) {
  const s = new THREE.Shape();
  s.moveTo(x0, 0);
  if (port) {
    const { x, b, h: ph } = port, r = b / 2, valv = r * 0.45; // låg valvbåge
    s.lineTo(x - r, 0); s.lineTo(x - r, ph - valv); s.quadraticCurveTo(x, ph + valv, x + r, ph - valv); s.lineTo(x + r, 0);
  }
  s.lineTo(x1, 0); s.lineTo(x1, h); s.lineTo(x0, h); s.lineTo(x0, 0);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -d / 2);
}
/** Ett sadeltak längs x, med lite takfot. */
function sadeltak(b, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h);
  return new THREE.ExtrudeGeometry(s, { depth: b, bevelEnabled: false }).translate(0, 0, -b / 2).rotateY(Math.PI / 2);
}

export const MINNEN = {
  // Grindbyggnaden i Auschwitz-Birkenau sedd inifrån lägret, som på Stanisław Muchas foto från 1945: ett torn med valvport och fönsterband,
  // och två långa låga längor, den högra med en mindre port. Proportionerna är avlästa ur fotot; längorna är kortade, och det som står på
  // tornets tak, skorstenarna, spåren och allt i förgrunden är utelämnat.
  'camp-gatehouse'(fig) {
    const djup = 0.15, vh = 0.115;
    del(fig, vagg(-0.6, -0.08, vh, djup), TEGEL);
    del(fig, vagg(0.08, 0.6, vh, djup, { x: 0.41, b: 0.095, h: 0.09 }), TEGEL);
    for (const x of [-0.34, 0.34]) del(fig, sadeltak(0.53, 0.08, djup + 0.04), TAK, x, vh);
    for (const x of [-0.5, -0.4, -0.3, -0.2, 0.15, 0.22, 0.29, 0.53]) del(fig, new THREE.PlaneGeometry(0.028, 0.04), MORKT, x, 0.066, djup / 2 + 0.002, false);
    del(fig, vagg(-0.08, 0.08, 0.3, 0.19, { x: 0, b: 0.11, h: 0.13 }), TEGEL);
    del(fig, new THREE.BoxGeometry(0.13, 0.036, 0.2), MORKT, 0, 0.262, 0, false); // fönsterbandet, runt om
    del(fig, new THREE.ConeGeometry(0.128, 0.085, 4).rotateY(Math.PI / 4), TAK, 0, 0.3425, 0);
  },
};

const BREDD = 176, BREDD_SMAL = 120, LUFT = 15; // byggnadens bredd på skärmen och avståndet från punkten upp till den, px
/**
 * Byggnaden i ett stilla minne, vid platsen at ([lon, lat]). Ger funktionen som ställer den (med punkter()), eller null om formen inte finns här. Den är lika stor på
 * skärmen i varje fönster och vänd mot platsen dit scenens kamera ska, inte mot klotets läge just nu, så att den aldrig rör sig.
 */
export function stillByggnad({ globe, grupp, form, at, kamera, smal }) {
  if (!MINNEN[form]) return null;
  const hus = new THREE.Group();
  MINNEN[form](hus);
  grupp.add(hus);
  const topp = new THREE.Box3().setFromObject(hus).max.y;
  const stall = () => {
    const { lat, lon } = kamera(), px = 2 * Math.tan(globe.camera.fov * Math.PI / 360) * (globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);
    const mot = latLonToVec3(lat, lon).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).addScaledVector(mot, -mot.y).normalize();
    const upp = mot.clone().multiplyScalar(0.3).add(skarmUpp).normalize(), fram = mot.clone().addScaledVector(upp, -mot.dot(upp)).normalize();
    hus.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
    hus.rotateY(0.22); // också gaveln syns, så att det läses som en byggnad
    hus.position.copy(latLonToVec3(at[1], at[0], R * 1.004)).addScaledVector(skarmUpp, LUFT * px);
    hus.scale.setScalar((smal() ? BREDD_SMAL : BREDD) * px / 1.2);
    hus.updateMatrix();
  };
  /** Tornets topp och byggnadens fot på klotet, för proven. */
  stall.punkter = () => [topp, 0].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(hus.matrix));
  return stall;
}
