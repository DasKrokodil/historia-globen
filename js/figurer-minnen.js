// 3D-figurer för de stilla minnena (#4904): en stilla byggnad eller ett föremål, dämpat och utan dekor. Aldrig människor, rök, eld eller rörelse.
// Samma former används av scenen minne (js/animationer/minne.js) och av provläget 3D-figurer (js/figurer.js), som läser händelsens
// fält figure (scenen läser först platsernas figure i spåret). Samma mått som i figurer.js: +y upp, +z fram, basen i y = 0. Förenklade illustrationer, inga rekonstruktioner.
import { THREE, R, latLonToVec3 } from './globe.js';
import { stenDel, lada, stolpe } from './figurer-delar.js';

const TEGEL = 0x68574d, TAK = 0x4f4742, MORKT = 0x1f1a17;
const BETONG = 0xbdb9ae, VITT = 0xf6f3ea, STAL = 0xb9c0c4, GLAS = 0xd9c08a, GRATT = 0x8f8b82;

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
/** Sänker formen så att den lägsta punkten står på marken (y = 0): ingen fot, ingen platta (#4906). */
function paMarken(fig) {
  const botten = new THREE.Box3().setFromObject(fig).min.y;
  for (const del of fig.children) del.position.y -= botten;
}

export const MINNEN = {
  // Grindbyggnaden i Auschwitz-Birkenau sedd inifrån lägret, som på Stanisław Muchas foto efter befrielsen 1945: ett torn med valvport och fönsterband,
  // och två långa låga längor, den högra med en mindre port. Proportionerna är avlästa ur fotot; längorna är kortade, och det som står på
  // tornets tak, skorstenarna, spåren och allt i förgrunden är utelämnat.
  'camp-gatehouse'(fig) {
    const djup = 0.15, vh = 0.115;
    stenDel(fig, vagg(-0.6, -0.08, vh, djup), TEGEL);
    stenDel(fig, vagg(0.08, 0.6, vh, djup, { x: 0.41, b: 0.095, h: 0.09 }), TEGEL);
    for (const x of [-0.34, 0.34]) stenDel(fig, sadeltak(0.53, 0.08, djup + 0.04), TAK, x, vh);
    for (const x of [-0.5, -0.4, -0.3, -0.2, 0.15, 0.22, 0.29, 0.53]) stenDel(fig, new THREE.PlaneGeometry(0.028, 0.04), MORKT, x, 0.066, djup / 2 + 0.002, false);
    stenDel(fig, vagg(-0.08, 0.08, 0.3, 0.19, { x: 0, b: 0.11, h: 0.13 }), TEGEL);
    stenDel(fig, lada(0.13, 0.036, 0.2), MORKT, 0, 0.262, 0, false); // fönsterbandet, runt om
    stenDel(fig, new THREE.ConeGeometry(0.128, 0.085, 4).rotateY(Math.PI / 4), TAK, 0, 0.3425, 0);
  },
  // Berlinmuren: fyra L-formade betongelement med ett rör överst, 3,6 m höga och 1,2 m breda, som från mitten av 1970-talet. Inget klotter, ingen öppning
  'concrete-wall'(fig) {
    for (let i = 0; i < 4; i++) {
      const x = -0.405 + i * 0.27;
      stenDel(fig, lada(0.26, 0.76, 0.09), BETONG, x, 0.38, 0);
      stenDel(fig, lada(0.26, 0.05, 0.3), BETONG, x, 0.025, 0.12); // elementets fot
    }
    stenDel(fig, stolpe(0.085, 0.085, 1.1, 14), 0xd2cec3, 0, 0.79, 0, false).rotation.z = Math.PI / 2;
  },
  // En valurna med springa i locket och en valsedel, utan text och partier. Ingen bestämd urna
  'ballot-box'(fig) {
    stenDel(fig, lada(0.74, 0.56, 0.5), 0x66706c, 0, 0.28, 0);
    stenDel(fig, lada(0.82, 0.08, 0.58), 0x4c5552, 0, 0.6, 0);
    stenDel(fig, lada(0.44, 0.012, 0.07), MORKT, 0, 0.645, 0, false);
    stenDel(fig, lada(0.36, 0.42, 0.025), VITT, 0, 0.81, 0);
    for (const y of [0.92, 0.82, 0.72]) {
      stenDel(fig, lada(0.17, 0.022, 0.01), GRATT, -0.05, y, 0.016, false);
      stenDel(fig, lada(0.05, 0.05, 0.01), MORKT, 0.11, y, 0.016, false);
    }
  },
  // Den tvåuddade nålen som användes vid smittkoppsvaccinationerna, bredvid en flaska vaccin
  'bifurcated-needle'(fig) {
    const nal = new THREE.Group(); nal.position.set(-0.2, 0, 0); nal.rotation.z = 0.12; fig.add(nal);
    stenDel(nal, stolpe(0.05, 0.05, 0.86, 10), STAL, 0, 0.43, 0, false);
    stenDel(nal, stolpe(0.085, 0.05, 0.12, 10), STAL, 0, 0.92, 0, false).scale.z = 0.6; // plattas ut före klykan
    for (const s of [-1, 1]) stenDel(nal, stolpe(0.01, 0.034, 0.2, 8), STAL, s * 0.052, 1.07, 0, false);
    stenDel(fig, stolpe(0.17, 0.17, 0.42, 16), GLAS, 0.24, 0.21, 0, false);
    stenDel(fig, stolpe(0.174, 0.174, 0.18, 16), VITT, 0.24, 0.19, 0, false);
    stenDel(fig, stolpe(0.08, 0.17, 0.1, 16), GLAS, 0.24, 0.47, 0, false);
    stenDel(fig, stolpe(0.1, 0.1, 0.09, 16), GRATT, 0.24, 0.56, 0, false);
  },
  // Hiroshima: ruinen av industrihallen som den står bevarad, med kupolens stålskelett. Ingen eld och ingen rök
  'dome-ruin'(fig) {
    const VAGG = 0xb3a48c, TEGEL = 0x93735c, STAL2 = 0x5d5650;
    for (const [x, h, b] of [[-0.46, 0.3, 0.2], [-0.27, 0.42, 0.18], [0.27, 0.46, 0.18], [0.46, 0.26, 0.2]]) { // ytterväggarna, olika höga
      stenDel(fig, lada(b, h, 0.3), x < 0 ? VAGG : TEGEL, x, 0.05 + h / 2, 0);
      stenDel(fig, lada(0.08, 0.13, 0.01), MORKT, x, 0.19, 0.153, false);
    }
    stenDel(fig, stolpe(0.2, 0.22, 0.68, 12), VAGG, 0, 0.39, 0.03);
    for (const v of [-0.6, 0, 0.6]) for (const y of [0.22, 0.52]) stenDel(fig, lada(0.07, 0.14, 0.02), MORKT, Math.sin(v) * 0.212, y, 0.03 + Math.cos(v) * 0.212, false).rotation.y = v;
    for (let k = 0; k < 6; k++) stenDel(fig, new THREE.TorusGeometry(0.2, 0.011, 5, 16, Math.PI), STAL2, 0, 0.73, 0.03, false).rotation.y = k * Math.PI / 6; // spanten
    for (const [r, y] of [[0.2, 0.73], [0.165, 0.845], [0.095, 0.906]]) stenDel(fig, new THREE.TorusGeometry(r, 0.01, 5, 20), STAL2, 0, y, 0.03, false).rotation.x = Math.PI / 2;
    paMarken(fig);
  },
  // Nagasaki: den trekantiga svarta stenpelaren som märker ut platsen under explosionen
  'black-pillar'(fig) {
    const pelare = stenDel(fig, stolpe(0.17, 0.17, 1.05, 3), 0x2b2c30, 0, 0.635, 0);
    pelare.children[0].material.color.set(0x77787c); // ljus kant, annars syns inte att den är trekantig
    paMarken(fig);
  },
  // World Trade Center före den 11 september 2001: två hela, lika breda torn, antenn bara på det norra
  'square-towers'(fig) {
    for (const [x, z, h] of [[-0.2, -0.1, 1.2], [0.2, 0.1, 1.195]]) {
      stenDel(fig, lada(0.24, h, 0.24), 0xc9cdcf, x, 0.05 + h / 2, z);
      for (let k = -2; k <= 2; k++) { // de smala fönstren mellan pelarna
        stenDel(fig, lada(0.014, h - 0.06, 0.004), 0x7d868c, x + k * 0.044, 0.05 + h / 2, z + 0.122, false);
        stenDel(fig, lada(0.004, h - 0.06, 0.014), 0x7d868c, x - 0.122, 0.05 + h / 2, z + k * 0.044, false);
      }
    }
    stenDel(fig, stolpe(0.006, 0.014, 0.3, 6), 0x6b7074, -0.2, 1.4, -0.1, false);
    paMarken(fig);
  },
  // Phnom Penh: ett av skolhusen som blev fängelset S-21, tre våningar med öppna korridorer. Ingen taggtråd, inga fångar
  'school-block'(fig) {
    const PUTS = 0xd8d2c0, KORRIDOR = 0x7a7468;
    stenDel(fig, lada(1.1, 0.72, 0.26), KORRIDOR, 0, 0.4, -0.05);
    for (let v = 0; v <= 3; v++) stenDel(fig, lada(1.14, 0.035, 0.4), PUTS, 0, 0.06 + v * 0.235, 0);
    for (let v = 0; v < 3; v++) {
      if (v) stenDel(fig, lada(1.12, 0.075, 0.02), PUTS, 0, 0.115 + v * 0.235, 0.185, false); // räcket
      for (let i = 0; i < 7; i++) stenDel(fig, lada(0.035, 0.2, 0.035), PUTS, -0.54 + i * 0.18, 0.178 + v * 0.235, 0.18, false);
      for (let i = 0; i < 6; i++) stenDel(fig, lada(0.07, 0.15, 0.01), MORKT, -0.45 + i * 0.18, 0.155 + v * 0.235, 0.083, false);
    }
    for (const x of [-0.56, 0.56]) stenDel(fig, lada(0.03, 0.74, 0.4), PUTS, x, 0.41, 0);
    paMarken(fig);
  },
  // Ouidah: det portugisiska fortet, låg fyrkant med ett torn i varje hörn, kyrka och bostadshus, som det är restaurerat
  'corner-tower-fort'(fig) {
    const KALK = 0xe9e2d0, TAK = 0x9a5a42;
    for (const z of [-0.42, 0.42]) stenDel(fig, lada(0.96, 0.2, 0.06), KALK, 0, 0.14, z);
    for (const x of [-0.5, 0.5]) stenDel(fig, lada(0.06, 0.2, 0.8), KALK, x, 0.14, 0);
    for (const x of [-0.5, 0.5]) for (const z of [-0.42, 0.42]) {
      stenDel(fig, stolpe(0.11, 0.12, 0.36, 12), KALK, x, 0.22, z);
    }
    stenDel(fig, lada(0.16, 0.15, 0.02), MORKT, 0, 0.115, 0.452, false); // porten
    const hus = (b, h, d, x, z) => {
      stenDel(fig, lada(b, h, d), KALK, x, 0.04 + h / 2, z);
      const gavel = new THREE.Shape(); gavel.moveTo(-d / 2 - 0.02, 0); gavel.lineTo(d / 2 + 0.02, 0); gavel.lineTo(0, 0.13);
      const geo = new THREE.ExtrudeGeometry(gavel, { depth: b + 0.04, bevelEnabled: false }); geo.translate(0, 0, -b / 2 - 0.02); geo.rotateY(Math.PI / 2);
      stenDel(fig, geo, TAK, x, 0.04 + h, z);
    };
    hus(0.52, 0.34, 0.26, -0.08, -0.12); hus(0.2, 0.22, 0.24, 0.33, 0.1);
    paMarken(fig);
  },
};

const BREDD = 176, HOJD = 110, HOJD_LAG = 60, SMAL = 120 / 176, LUFT = 15; // figurens största bredd och höjd på skärmen, höjden på en låg mobil, hur mycket mindre den är på smal skärm, och avståndet från punkten upp till den, px
/**
 * Figuren i ett stilla minne, vid platsen at ([lon, lat]), eller dx pixlar bredvid den när den annars skulle täcka en annan plats. Ger funktionen som ställer den (med punkter()), eller null om formen inte finns här. Den är lika stor på
 * skärmen i varje fönster och vänd mot platsen dit scenens kamera ska, inte mot klotets läge just nu, så att den aldrig rör sig.
 */
export function stillByggnad({ globe, grupp, form, at, dx = 0, kamera, smal }) {
  if (!MINNEN[form]) return null;
  const hus = new THREE.Group();
  MINNEN[form](hus);
  grupp.add(hus);
  const { min, max } = new THREE.Box3().setFromObject(hus), topp = max.y;
  const stall = () => {
    const { lat, lon } = kamera(), k = smal() ? SMAL : 1, storlek = Math.min(BREDD / (max.x - min.x), (smal() && globe.canvas.clientHeight < 720 ? HOJD_LAG : HOJD) / topp), px = 2 * Math.tan(globe.camera.fov * Math.PI / 360) * (globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);
    const mot = latLonToVec3(lat, lon).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).addScaledVector(mot, -mot.y).normalize();
    const upp = mot.clone().multiplyScalar(0.3).add(skarmUpp).normalize(), fram = mot.clone().addScaledVector(upp, -mot.dot(upp)).normalize();
    hus.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upp.clone().cross(fram), upp, fram));
    hus.rotateY(0.22); // också gaveln syns, så att det läses som en byggnad
    hus.position.copy(latLonToVec3(at[1], at[0], R * 1.004)).addScaledVector(skarmUpp, LUFT * px).addScaledVector(skarmUpp.clone().cross(mot), dx * k * px);
    // Närmare kameran längs siktlinjen: samma plats och storlek på skärmen, men fri från klotets buktning när platsen ligger långt från bildens mitt
    const oga = mot.clone().multiplyScalar(globe.camera.position.z), narmare = 1 - BREDD * k * px / oga.distanceTo(hus.position);
    hus.position.lerpVectors(oga, hus.position, narmare);
    hus.scale.setScalar(storlek * k * px * narmare);
    hus.updateMatrix();
  };
  /** Tornets topp och byggnadens fot på klotet, för proven. */
  stall.punkter = () => [topp, 0].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(hus.matrix));
  return stall;
}
