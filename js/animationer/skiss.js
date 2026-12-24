// En förstorad skiss på kartan (#4739): en mörk botten med ram som ligger mot klotet vid en plats, för det som är för litet eller för stort för
// att visas på jordgloben. Delas av raket.js, uppfart.js, manfard.js och skugga.js. Skissen har egna enheter: nollpunkten är platsen, x åt höger och y uppåt.
import { THREE, R, latLonToVec3 } from '../globe.js';

/** exakt: skyltarna hålls på skissens plana yta, så att de står rätt även nära kanten. kanter: { vanster, hoger, upp, ner } från nollpunkten i skissens enheter. bredd: skissens bredd i klotradier. fri: ytan [topp, botten] mellan sidhuvudet och rutan i mobil. plats: [lon, lat]. storst: högsta bredden i bildpunkter. kort: faktarutan syns till höger på en bred skärm. */
export function skiss({ globe, grupp, farg, etikett, smal, fri, plats: [lon, lat], kanter: { vanster, hoger, upp, ner }, bredd, storst = 640, kort = true, exakt = false }) {
  const m = bredd * R / (vanster + hoger); // en enhet
  const start = latLonToVec3(lat, lon, 1), UPPAT = new THREE.Vector3(0, 1, 0), [mx, my] = [(hoger - vanster) / 2, (upp - ner) / 2];
  // x åt öster och y åt norr vid skissens mitt, så att den står rakt i bild
  const axlar = n => { const o = UPPAT.clone().cross(n).normalize(); return [o, n.clone().cross(o)]; };
  let ut = start.clone(), [ost, norr] = axlar(ut);
  for (let i = 0; i < 6; i++) { ut = start.clone().addScaledVector(ost, mx * m / R).addScaledVector(norr, my * m / R).normalize(); [ost, norr] = axlar(ut); }
  const huvud = kort ? null : document.querySelector('.masthead');
  /** Den fria bredden: mellan rutan och faktarutan på dator, hela skärmen i mobil. px: skissens bredd, sida: dess mitt från skärmens, i klotradier. */
  const friYta = () => {
    const w = globe.canvas.clientWidth, [v, h] = smal() ? [0, w] : [kort ? 404 : Math.max(404, Math.min(w * 0.42, huvud?.getBoundingClientRect().right ?? 0)), kort && w > 1200 ? w - 420 : w]; // faktarutan är dold upp till 1200 px, som i css/style.css. En stor skiss (kort: false) går också fri från sidhuvudet
    const hojd = smal() && fri?.() ? fri()[1] - fri()[0] - 8 : Infinity; // en lång text i rutan gör ytan låg: då blir skissen något mindre
    const px = Math.min(storst, (h - v) * (smal() ? 0.9 : 0.94), Math.max((h - v) * (exakt ? 0.5 : 0.75), hojd * (vanster + hoger) / (upp + ner)));
    return { px, sida: ((v + h) / 2 - w / 2) / px * bredd };
  };
  // Ligger skissen vid sidan av skärmens mitt lutar norr i bilden: vrid tillbaka så att den står vågrätt
  const lutning = friYta().sida * Math.tan(Math.asin(ut.y));
  ost.applyAxisAngle(ut, -lutning); norr.applyAxisAngle(ut, -lutning);
  // En stor skiss vid sidan av mitten skulle luta i djupled: vrid den mot kameran, så att en platt karta ser platt ut
  const vrid = kort ? 0 : -Math.atan(friYta().sida / 1.03), planOst = ost.clone().applyAxisAngle(norr, vrid), planUt = ut.clone().applyAxisAngle(norr, vrid);
  const plan = new THREE.Group();
  plan.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(planOst, norr, planUt));
  plan.position.copy(ut).multiplyScalar(R * 1.03).addScaledVector(planOst, -mx * m).addScaledVector(norr, -my * m); plan.scale.setScalar(m);
  grupp.add(plan);

  const ytor = []; // { material, full }: tonas in tillsammans
  const yta = (geo, namn, ordning, full = 1, i = plan) => {
    const material = new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    const del = new THREE.Mesh(geo, material); del.renderOrder = ordning; i.add(del); ytor.push({ material, full });
    return del;
  };
  const ruta = (x0, y0, x1, y1) => new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const K = (vanster + hoger) * 0.0047; // ramens tjocklek
  yta(ruta(-vanster - K, -ner - K, hoger + K, upp + K), '--brass', 8, 0.9);
  yta(ruta(-vanster, -ner, hoger, upp), '--night', 9, 1);

  /** En linje genom punkterna [x, y]. fram(andel) visar den till och med andelen 0-1. */
  const band = (punkter, namn, ordning, halv = 0.42, full = 1) => {
    const n = punkter.length - 1, index = [];
    const hornen = pp => pp.flatMap(([x, y], i) => {
      const f = pp[Math.max(0, i - 1)], e = pp[Math.min(n, i + 1)], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1;
      const nx = -(e[1] - f[1]) / l * halv, ny = (e[0] - f[0]) / l * halv;
      return [x + nx, y + ny, 0, x - nx, y - ny, 0];
    });
    for (let i = 1; i <= n; i++) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(hornen(punkter), 3)); geo.setIndex(index);
    const del = yta(geo, namn, ordning, full);
    del.frustumCulled = false;
    /** Flyttar linjen till lika många nya punkter. */
    del.flytta = nya => { geo.attributes.position.set(hornen(nya)); geo.attributes.position.needsUpdate = true; };
    del.fram = andel => geo.setDrawRange(0, Math.floor(andel * n) * 6);
    return del;
  };

  /** Platsen [lon, lat] på klotet för en punkt i skissen, för skyltarna. */
  const lonlat = (x, y) => { const v = ut.clone().multiplyScalar(1.03).addScaledVector(ost, (x - mx) * m / R).addScaledVector(norr, (y - my) * m / R).normalize(); return [(Math.atan2(v.z, -v.x) * 180 / Math.PI + 360) % 360 - 180, Math.asin(v.y) * 180 / Math.PI]; };
  return {
    plan, yta, ruta, band,
    /** Punkten (x, y) i skissen som läge i klotets grupp, för skyltar som ska sitta exakt på en stor skiss. */
    punkt: (x, y) => new THREE.Vector3(x, y, 0).multiplyScalar(m).applyQuaternion(plan.quaternion).add(plan.position),
    /** Skissens enheter per bildpunkt på skärmen. */
    enhet: () => (vanster + hoger) / friYta().px,
    tona(del) { for (const y of ytor) y.material.opacity = y.full * del; },
    skylt(x, y, namn, tid, dx, dy, mitt = false) { const l = etikett(lonlat(x, y), namn, tid, { dx, dy, mitt, ungefar: false }); l.tack(true); if (exakt) { plan.updateMatrix(); l.flytta(new THREE.Vector3(x, y, 0).applyMatrix4(plan.matrix)); } return l; },
    lonlat,
    /** Kameran rakt över skissen, så nära att den fyller den fria bredden. */
    kamera() {
      const { px, sida } = friYta(), avst = bredd * R * globe.canvas.clientHeight / (px * 2 * Math.tan(globe.camera.fov * Math.PI / 360)) + 1.03 * R;
      const [lo, la] = lonlat(mx - sida * (vanster + hoger) / bredd, my);
      return { lat: la, lon: lo, zoom: globe.baseDist / Math.max(1.2 * R, avst), max: 9, utanMarkorer: true, skiss: true };
    },
  };
}
