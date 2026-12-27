// Så står en stilla 3D-figur på klotet (#4906): fötterna på marken, lutningen efter marken och en mjuk skugga under. Gäller alla figurer i
// js/figurer.js. Alla riktningar är enhetsvektorer i klotets koordinater: normal är rakt ut från marken, mot går från platsen till kameran och
// skarmUpp är skärmens uppåt.
import { THREE, R } from './globe.js';

export const MARK = R * 1.004;            // strax ovanför kartans lager (det högsta ligger på 1,0035)
const LUTA = 1.35, MAX_LUTNING = 1.5;     // hur mycket en figur sedd rakt uppifrån reses mot skärmens uppåt, och taket i radianer
const SNETT = Math.tan(50 * Math.PI / 180); // på skärmen lutar en figur högst 50 grader från lodrätt (DasKrokodil 2026-12-25: 50–60)
const mjuk = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * Figurens uppåt. Vid klotets kant är det rakt ut från marken, men på skärmen aldrig snedare än SNETT, så att ett högt torn inte
 * ligger ner vid höger eller vänster kant. Ju mer uppifrån platsen ses, desto mer reses figuren mot skärmens uppåt,
 * annars syns bara hjässan eller taket. Den lutar aldrig mer än MAX_LUTNING från
 * normalen, så den ligger aldrig i marken (längst ner på klotet går det före SNETT).
 */
export function staUpp(normal, mot, skarmUpp) {
  const snett = Math.sqrt(Math.max(0, 1 - normal.dot(mot) ** 2));
  const b = LUTA * (1 - mjuk(0.45, 1, snett)) + LUTA * Math.max(0, -normal.dot(skarmUpp)); // nedanför mitten pekar marken nedåt på skärmen
  const upp = normal.clone().addScaledVector(skarmUpp, b).normalize();
  const y = upp.dot(skarmUpp), x = Math.sqrt(Math.max(0, 1 - y * y - upp.dot(mot) ** 2)); // på skärmen: uppåt och åt sidan
  upp.addScaledVector(skarmUpp, Math.max(0, x / SNETT - y)).normalize();
  if (upp.angleTo(normal) <= MAX_LUTNING) return upp;
  return normal.clone().applyAxisAngle(normal.clone().cross(upp).normalize(), MAX_LUTNING);
}

/** Lägger en riktning i figurens bottenplan på marken, längs synlinjen, så att skuggan alltid ligger precis under fötterna på skärmen. */
export function paMarken(v, normal, mot) {
  return v.clone().addScaledVector(mot, -v.dot(normal) / Math.max(0.15, mot.dot(normal)));
}

/** Rund fläck med radien 1 i planet y = 0 som tonar ut mot kanten. */
function flack(styrka, kant) {
  const pos = [0, 0, 0], farg = [0.05, 0.03, 0.015, styrka], index = [], n = 32, ringar = 6;
  for (let k = 1; k <= ringar; k++) for (let i = 0; i < n; i++) {
    const v = i / n * Math.PI * 2, r = k / ringar;
    pos.push(Math.sin(v) * r, 0, Math.cos(v) * r);
    farg.push(0.05, 0.03, 0.015, styrka * (1 - mjuk(kant, 1, r)));
    const a = 1 + (k - 1) * n + i, b = 1 + (k - 1) * n + (i + 1) % n;
    if (k === 1) index.push(0, a, b); else index.push(a - n, a, b, a - n, b, b - n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(farg, 4));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.renderOrder = 1.5; // över kartans lager och utsnitt
  return m;
}

/**
 * Skuggan till en färdigbyggd figur: en mörk fläck där figuren rör marken, och en svagare slagskugga åt höger och bakåt (ljuset kommer från
 * vänster, som i js/globe.js). Måtten tas ur figurens nedersta del, så att en smal stolpe får en liten skugga och ett tempel en stor.
 * vrid är figurens vridning kring sin egen axel.
 */
export function markskugga(fig, vrid = 0) {
  if (fig.userData.tonarUt) { const tom = new THREE.Group(); tom.matrixAutoUpdate = false; return tom; } // figuren har egen mark som tonar ut i kartan (js/figurer-terrang.js)
  fig.updateMatrixWorld(true);
  const in1 = fig.matrixWorld.clone().invert(), p = new THREE.Vector3(), c = Math.cos(vrid), s = Math.sin(vrid);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, topp = 0, bredd = 0;
  fig.traverse(o => {
    if (!o.isMesh) return;
    const a = o.geometry.attributes.position, m = in1.clone().multiply(o.matrixWorld);
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(m);
      topp = Math.max(topp, p.y); bredd = Math.max(bredd, Math.abs(p.x));
      if (p.y > 0.1) continue;
      const x = p.x * c + p.z * s, z = p.z * c - p.x * s; // som figuren står efter vridningen
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
    }
  });
  if (x0 > x1) x0 = z0 = -0.2, x1 = z1 = 0.2;
  const skugga = new THREE.Group(), kontakt = flack(0.78, 0.4), slag = flack(0.5, 0.15);
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, bx = (x1 - x0) / 2, bz = (z1 - z0) / 2, l = Math.min(0.62, topp * 0.36);
  kontakt.scale.set(bx * 1.18 + 0.06, 1, bz * 1.18 + 0.06);
  kontakt.position.set(mx, 0.002, mz);
  slag.scale.set(l + bx * 0.6, 1, Math.min(bz + 0.08, 0.2 + bredd * 0.35));
  slag.position.set(mx + l * 0.8, 0, mz - l * 0.42);
  slag.rotation.y = 0.45;
  skugga.add(slag, kontakt);
  skugga.matrixAutoUpdate = false;
  return skugga;
}

/**
 * Ställer figuren på platsen. bredd är figurens bredd i klotets mått och hojd hur mycket av höjden som har rest sig (0–1). Figuren flyttas
 * lite mot kameran längs synlinjen, så att klotet inte skär av den när den lutar; på skärmen står fötterna kvar på platsen.
 */
export function stallPaMarken(fig, skugga, { plats, mot, skarmUpp, bredd, hojd = 1, vrid = 0 }) {
  const normal = plats.clone().normalize(), upp = staUpp(normal, mot, skarmUpp);
  const fram = mot.clone().addScaledVector(upp, -mot.dot(upp));
  if (fram.lengthSq() < 1e-9) fram.copy(skarmUpp).addScaledVector(upp, -skarmUpp.dot(upp));
  fram.normalize();
  const sida = upp.clone().cross(fram);
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sida, upp, fram));
  fig.rotateY(vrid);
  fig.position.copy(plats).addScaledVector(mot, bredd * 0.9);
  fig.scale.set(bredd, bredd * hojd, bredd);
  const h = bredd * hojd;
  skugga.matrix.makeBasis(paMarken(sida, normal, mot).multiplyScalar(h), normal.clone().multiplyScalar(h), paMarken(fram, normal, mot).multiplyScalar(h))
    .setPosition(plats.clone().addScaledVector(mot, bredd * 0.05));
  skugga.matrixWorldNeedsUpdate = true;
}
