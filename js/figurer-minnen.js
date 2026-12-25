// 3D-figurer för de stilla minnena (#4904): en stilla byggnad eller ett föremål, dämpat och utan dekor. Aldrig människor, rök, eld eller rörelse.
// Samma former används av scenen minne (js/animationer/minne.js) och av provläget 3D-figurer (js/figurer.js), som läser händelsens
// fält figure (scenen läser först platsernas figure i spåret). Samma mått som i figurer.js: +y upp, +z fram, basen i y = 0. Förenklade illustrationer, inga rekonstruktioner.
import { THREE, R, latLonToVec3 } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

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
/** Skuggan på marken: utan den ser figuren ut att sväva. */
function markskugga(fig, b, d, x = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: skugga(), transparent: true, depthWrite: false }));
  m.position.set(x, 0.002, z);
  fig.add(m);
}
// Betong: svaga fläckar
const betong = () => yta('betong', '#b3aea2', 1, (ctx, n, slump) => {
  flackar(ctx, n, slump, 80, ['rgba(80,76,68,0.09)', 'rgba(226,222,210,0.1)'], 20);
});
const MORKT = 0x1c1917, KARM = 0xa39a8c;
const VITT = 0xf6f3ea, STAL = 0xb9c0c4, GLAS = 0xd9c08a, GRATT = 0x8f8b82;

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
    markskugga(fig, 1.8, 0.46, 0.02, 0.02);
    del(fig, vagg(-0.8, -0.08, vh, djup), mur());
    del(fig, vagg(0.08, 0.8, vh, djup, { x: 0.41, b: 0.1, h: 0.088 }), mur());
    for (const x of [-0.445, 0.445]) del(fig, sadeltak(0.74, 0.082, djup + 0.045), tegeltak(), x, vh - 0.004);
    for (const x of [-0.74, -0.65, -0.55, -0.45, -0.35, -0.26, -0.16, 0.14, 0.21, 0.29, 0.54, 0.63, 0.73]) fonster(fig, x, 0.066, fram, 0.03, 0.042);
    del(fig, vagg(-0.08, 0.08, 0.3, 0.2, { x: 0, b: 0.108, h: 0.125 }), mur());
    fonster(fig, 0, 0.262, 0.101, 0.134, 0.034, 5); // fönsterbandet högst upp i tornet
    for (const s of [-1, 1]) stenDel(fig, lada(0.004, 0.03, 0.15), MORKT, s * 0.0805, 0.262, 0, false);
    del(fig, new THREE.ConeGeometry(0.15, 0.088, 4).rotateY(Math.PI / 4).scale(0.9, 1, 1.06), tegeltak(), 0, 0.343, 0);
  },
  // Berlinmuren: fyra L-formade betongelement med ett rör överst, 3,6 m höga och 1,2 m breda, som från mitten av 1970-talet. Inget klotter, ingen öppning
  'concrete-wall'(fig) {
    markskugga(fig, 1.3, 0.5, 0.02, 0.1);
    stenDel(fig, lada(1.04, 0.74, 0.05), 0x4a463f, 0, 0.37, 0, false); // det mörka i fogarna
    for (let i = 0; i < 4; i++) {
      const x = -0.405 + i * 0.27;
      del(fig, lada(0.258, 0.76, 0.09), betong(), x, 0.38, 0);
      del(fig, lada(0.258, 0.05, 0.3), betong(), x, 0.025, 0.12); // elementets fot
    }
    del(fig, stolpe(0.052, 0.052, 1.08, 14), betong(), 0, 0.775, 0).rotation.z = Math.PI / 2;
  },
  // En valurna med springa i locket och en valsedel, utan text och partier. Ingen bestämd urna
  'ballot-box'(fig) {
    markskugga(fig, 1.05, 0.8, 0.02, 0.03);
    stenDel(fig, lada(0.74, 0.56, 0.5), 0x66706c, 0, 0.28, 0, false);
    stenDel(fig, lada(0.82, 0.08, 0.58), 0x4c5552, 0, 0.6, 0, false);
    stenDel(fig, lada(0.44, 0.012, 0.07), MORKT, 0, 0.645, 0, false);
    stenDel(fig, lada(0.36, 0.42, 0.025), VITT, 0, 0.81, 0, false);
    for (const y of [0.92, 0.82, 0.72]) {
      stenDel(fig, lada(0.17, 0.022, 0.01), GRATT, -0.05, y, 0.016, false);
      stenDel(fig, lada(0.05, 0.05, 0.01), MORKT, 0.11, y, 0.016, false);
    }
  },
  // Den tvåuddade nålen som användes vid smittkoppsvaccinationerna, bredvid en flaska vaccin
  'bifurcated-needle'(fig) {
    markskugga(fig, 0.95, 0.5, 0.03, 0.02);
    const nal = new THREE.Group(); nal.position.set(-0.2, 0, 0); nal.rotation.z = 0.12; fig.add(nal);
    stenDel(nal, stolpe(0.05, 0.05, 0.86, 10), STAL, 0, 0.43, 0, false);
    stenDel(nal, stolpe(0.085, 0.05, 0.12, 10), STAL, 0, 0.92, 0, false).scale.z = 0.6; // plattas ut före klykan
    for (const s of [-1, 1]) stenDel(nal, stolpe(0.01, 0.034, 0.2, 8), STAL, s * 0.052, 1.07, 0, false);
    stenDel(fig, stolpe(0.17, 0.17, 0.42, 16), GLAS, 0.24, 0.21, 0, false);
    stenDel(fig, stolpe(0.174, 0.174, 0.18, 16), VITT, 0.24, 0.19, 0, false);
    stenDel(fig, stolpe(0.08, 0.17, 0.1, 16), GLAS, 0.24, 0.47, 0, false);
    stenDel(fig, stolpe(0.1, 0.1, 0.09, 16), GRATT, 0.24, 0.56, 0, false);
  },
};

const BREDD = { 'camp-gatehouse': 240 }, HOJD = 110, HOJD_LAG = 60, LUFT = 15; // figurens största bredd (annars 176, med skuggan) och höjd på skärmen, höjden på en låg mobil, och avståndet från punkten upp till den, px
const SMAL = { 'camp-gatehouse': 158 / 214 }; // så mycket mindre är figuren på smal skärm (annars 120 / 176)
/**
 * Figuren i ett stilla minne, vid platsen at ([lon, lat]), eller dx pixlar bredvid den när den annars skulle täcka en annan plats. Ger funktionen som ställer den (med punkter()), eller null om formen inte finns här. Den är lika stor på
 * skärmen i varje fönster och vänd mot platsen dit scenens kamera ska, inte mot klotets läge just nu, så att den aldrig rör sig.
 */
export function stillByggnad({ globe, grupp, form, at, dx = 0, kamera, smal }) {
  if (!MINNEN[form]) return null;
  const hus = new THREE.Group();
  MINNEN[form](hus);
  grupp.add(hus);
  const { min, max } = new THREE.Box3().setFromObject(hus), topp = max.y, bredd = BREDD[form] ?? 176;
  const stall = () => {
    const { lat, lon } = kamera(), k = smal() ? SMAL[form] ?? 120 / 176 : 1, storlek = Math.min(bredd / (max.x - min.x), (smal() && globe.canvas.clientHeight < 720 ? HOJD_LAG : HOJD) / topp), px = 2 * Math.tan(globe.camera.fov * Math.PI / 360) * (globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);
    const mot = latLonToVec3(lat, lon).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).addScaledVector(mot, -mot.y).normalize();
    const upp = mot.clone().multiplyScalar(0.3).add(skarmUpp).normalize(), fram = mot.clone().addScaledVector(upp, -mot.dot(upp)).normalize();
    hus.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
    hus.rotateY(0.22); // också gaveln syns, så att det läses som en byggnad
    hus.position.copy(latLonToVec3(at[1], at[0], R * 1.004)).addScaledVector(skarmUpp, LUFT * px).addScaledVector(skarmUpp.clone().cross(mot), dx * k * px);
    // Närmare kameran längs siktlinjen: samma plats och storlek på skärmen, men fri från klotets buktning när platsen ligger långt från bildens mitt
    const oga = mot.clone().multiplyScalar(globe.camera.position.z), narmare = 1 - bredd * k * px / oga.distanceTo(hus.position);
    hus.position.lerpVectors(oga, hus.position, narmare);
    hus.scale.setScalar(storlek * k * px * narmare);
    hus.updateMatrix();
  };
  /** Tornets topp och byggnadens fot på klotet, för proven. */
  stall.punkter = () => [topp, 0].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(hus.matrix));
  return stall;
}
