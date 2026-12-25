// 3D-figurer för de stilla minnena (#4904): en enda stilla byggnad, dämpad och utan dekor. Aldrig människor, rök, eld eller rörelse.
// Samma former används av scenen minne (js/animationer/minne.js) och av provläget 3D-figurer (js/figurer.js), som båda läser händelsens
// fält figure. Samma mått som i figurer.js: +y upp, +z fram, basen i y = 0. Förenklade illustrationer, inga rekonstruktioner.
import { THREE, R, latLonToVec3 } from './globe.js';
import { stenDel, lada } from './figurer-delar.js';

/** En yta med svag struktur, ritad en gång: rita(ctx, storlek) och hur många gånger den upprepas per enhet. Slumpen är alltid densamma. */
const ytor = {};
function yta(namn, grund, upprepa, rita) {
  if (ytor[namn]) return ytor[namn];
  const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), ctx = c.getContext('2d');
  let fro = 7;
  const slump = () => (fro = fro * 16807 % 2147483647) / 2147483647;
  ctx.fillStyle = grund; ctx.fillRect(0, 0, n, n);
  rita(ctx, n, slump);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(upprepa, upprepa); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (ytor[namn] = t);
}
const flackar = (ctx, n, slump, antal, farger, r) => {
  for (let i = 0; i < antal; i++) {
    ctx.fillStyle = farger[i % farger.length];
    ctx.beginPath(); ctx.ellipse(slump() * n, slump() * n, r * (0.4 + slump()), r * (0.3 + slump() * 0.6), slump() * 3, 0, Math.PI * 2); ctx.fill();
  }
};
// Vittrad tegelmur: svaga mörka och ljusa fläckar. Tak: rader av tegel längs huset.
const mur = () => yta('mur', '#6b564a', 1.3, (ctx, n, slump) => {
  flackar(ctx, n, slump, 90, ['rgba(44,34,30,0.13)', 'rgba(158,138,120,0.09)', 'rgba(96,62,50,0.14)'], 16);
});
const tegeltak = () => yta('tak', '#5a4a42', 5, (ctx, n, slump) => {
  flackar(ctx, n, slump, 60, ['rgba(32,27,25,0.1)', 'rgba(140,120,106,0.07)'], 22);
  ctx.fillStyle = 'rgba(20,15,13,0.42)';
  for (let x = 0; x < n; x += 32) ctx.fillRect(x, 0, 7, n);
});
const skugga = () => yta('skugga', 'rgba(0,0,0,0)', 1, (ctx, n) => {
  for (let i = 0; i < 24; i++) { const k = i / 24 * n * 0.46; ctx.fillStyle = 'rgba(12,9,7,0.045)'; ctx.fillRect(k * 0.35, k, n - k * 0.7, n - 2 * k); }
});
const MORKT = 0x1c1917, KARM = 0xa39a8c;

/** En del utan konturlinjer: ytan och ljuset ger formen. */
function del(fig, geo, struktur, x = 0, y = 0, z = 0) {
  const m = stenDel(fig, geo, 0xffffff, x, y, z, false);
  m.material.map = struktur; m.material.emissive.set(0x0c0907);
  return m;
}
/** Ett fönster med ljus karm och spröjs, på framsidan z. */
function fonster(fig, x, y, z, b, h, rutor = 2) {
  stenDel(fig, lada(b, h, 0.004), KARM, x, y, z, false);
  for (let i = 0; i < rutor; i++) stenDel(fig, lada(b / rutor * 0.72, h * 0.8, 0.004), MORKT, x + (i + 0.5 - rutor / 2) * b / rutor * 0.92, y, z + 0.002, false);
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
  // Grindbyggnaden i Auschwitz-Birkenau sedd inifrån lägret, som på Stanisław Muchas foto efter befrielsen 1945: ett torn med valvport och fönsterband,
  // och två långa låga längor, den högra med en mindre port. Proportionerna är avlästa ur fotot; längorna är kortade (fotot visar inte hela), och det som står på
  // tornets tak, skorstenarna, spåren och allt i förgrunden är utelämnat.
  'camp-gatehouse'(fig) {
    const djup = 0.17, vh = 0.112, fram = djup / 2 + 0.001;
    del(fig, vagg(-0.8, -0.08, vh, djup), mur());
    del(fig, vagg(0.08, 0.8, vh, djup, { x: 0.41, b: 0.1, h: 0.088 }), mur());
    for (const x of [-0.445, 0.445]) del(fig, sadeltak(0.74, 0.082, djup + 0.045), tegeltak(), x, vh - 0.004);
    for (const x of [-0.74, -0.65, -0.55, -0.45, -0.35, -0.26, -0.16, 0.14, 0.21, 0.29, 0.54, 0.63, 0.73]) fonster(fig, x, 0.066, fram, 0.03, 0.042);
    del(fig, vagg(-0.08, 0.08, 0.3, 0.2, { x: 0, b: 0.108, h: 0.125 }), mur());
    fonster(fig, 0, 0.262, 0.101, 0.134, 0.034, 5); // fönsterbandet högst upp i tornet
    for (const s of [-1, 1]) stenDel(fig, lada(0.004, 0.03, 0.15), MORKT, s * 0.0805, 0.262, 0, false);
    del(fig, new THREE.ConeGeometry(0.15, 0.088, 4).rotateY(Math.PI / 4).scale(0.9, 1, 1.06), tegeltak(), 0, 0.343, 0);
  },
};

const BREDD = 214, BREDD_SMAL = 158, LUFT = 15; // byggnadens bredd på skärmen och avståndet från punkten upp till den, px
/**
 * Byggnaden i ett stilla minne, vid platsen at ([lon, lat]). Ger funktionen som ställer den (med punkter()), eller null om formen inte finns här. Den är lika stor på
 * skärmen i varje fönster och vänd mot platsen dit scenens kamera ska, inte mot klotets läge just nu, så att den aldrig rör sig.
 */
export function stillByggnad({ globe, grupp, form, at, kamera, smal }) {
  if (!MINNEN[form]) return null;
  const hus = new THREE.Group();
  MINNEN[form](hus);
  // Skuggan på marken: utan den ser huset ut att sväva. I provläget 3D-figurer lägger js/figurer-mark.js sin egen
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.46).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: skugga(), transparent: true, depthWrite: false }));
  mark.position.set(0.02, 0.002, 0.02);
  hus.add(mark);
  grupp.add(hus);
  const topp = new THREE.Box3().setFromObject(hus).max.y;
  const stall = () => {
    const { lat, lon } = kamera(), px = 2 * Math.tan(globe.camera.fov * Math.PI / 360) * (globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);
    const mot = latLonToVec3(lat, lon).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).addScaledVector(mot, -mot.y).normalize();
    const upp = mot.clone().multiplyScalar(0.3).add(skarmUpp).normalize(), fram = mot.clone().addScaledVector(upp, -mot.dot(upp)).normalize();
    hus.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
    hus.rotateY(0.22); // också gaveln syns, så att det läses som en byggnad
    hus.position.copy(latLonToVec3(at[1], at[0], R * 1.004)).addScaledVector(skarmUpp, LUFT * px);
    hus.scale.setScalar((smal() ? BREDD_SMAL : BREDD) * px / 1.6);
    hus.updateMatrix();
  };
  /** Tornets topp och byggnadens fot på klotet, för proven. */
  stall.punkter = () => [topp, 0].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(hus.matrix));
  return stall;
}
