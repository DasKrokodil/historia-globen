// 3D-figurerna i en serie (#4904): platsen som senast tändes får en stor figur av det händelsen handlar om, en i taget, och i slutbilden står figuren för
// seriens egen händelse kvar. Formen är händelsens fält figure (js/figurer.js, samma former som i ?prova=figurer); saknas den används seriens egen figur.
// Allt är en ren funktion av tiden, kameran rörs inte, och scenen anger bara plats och tid.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { FORMER, VRIDNING } from '../figurer.js';
import { mjuk } from './bana.js';

const STOR = 112, STOR_SMAL = 66;  // figurens största mått i bildpunkter, på bred och smal skärm
const LUFT = 9;                    // mellan punkten och figuren
const LANGT = [0, 0.7, 1.5];        // extra avstånd som prövas när platserna närmast punkten är upptagna, i halva figurbredder
const HOGT = [0, 0.4];             // och extra höjd uppåt eller nedåt, i figurhöjder
const KVAR = 0.75;                 // i slutbilden är figuren mindre, så att den inte täcker de andra platserna
const OVER = 0.3;                  // så stor del av figuren får sticka upp över kartans kant på smal skärm, där kartan är låg
const RESER = 700, SNURR = 1.1;    // millisekunder tills figuren har rest sig, och hur långt den vrider sig under tiden (radianer)
const NARA = 1.08;                 // figuren står närmare kameran än kartan och ser därför lite större ut
const LUTAR = 0.2;                 // figuren lutas lite mot betraktaren, så att ovansidan syns

/**
 * platser: [{ id, at: [lon, lat], start, vast, dy, text, kvar }] i tidsordning (vast: skylten står väster om punkten, dy: dess höjd, kvar: om den syns i slutbilden). slut: { id, start } för slutbilden.
 * s: skissen (js/animationer/skiss.js), eller null när serien visas direkt på klotet. ruta: skissens kanter [väst, syd, öst, nord] i dess enheter.
 */
export function seriefigurer({ globe, grupp, data, smal, s, ruta, platser, slut }) {
  const reserv = data.byId[slut.id]?.figure;
  const bygg = p => {
    const e = data.byId[p.id], form = FORMER[e.figure] ? e.figure : reserv;
    if (!FORMER[form]) return null;
    const kropp = new THREE.Group(), stall = new THREE.Group();
    const klar = () => { kropp.traverse(o => { if (!o.material) return; o.material.transparent = true; o.renderOrder = 16; }); globe.invalidate(); }; // ritas efter skissens ytor
    FORMER[form](kropp, e, klar); klar();
    const matt = new THREE.Box3().setFromObject(kropp), storlek = matt.getSize(new THREE.Vector3()), vrid = VRIDNING[form] ?? 0.5;
    kropp.rotation.y = vrid;
    const vriden = new THREE.Box3().setFromObject(kropp, true).getSize(new THREE.Vector3()).x; // så bred är figuren på skärmen
    stall.add(kropp); stall.visible = false; (s ? s.plan : grupp).add(stall);
    return { ...p, kropp, stall, vrid, matt: Math.max(storlek.x, storlek.z, matt.max.y), bredd: vriden * NARA, hojd: matt.max.y * NARA, xy: s?.xy(p.at) };
  };
  const figurer = platser.map(bygg), sista = bygg({ ...platser.find(p => p.id === slut.id), start: slut.start });
  const kvar = Math.max(-1, platser.findLastIndex(p => p.start <= slut.start)); // är seriens egen händelse den sista platsen står figuren kvar utan att resa sig igen
  // Ett tunt streck från punkten till figurens fot visar vilken plats figuren hör till
  const streck = s && new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x3b2813, transparent: true, depthTest: false }));
  if (streck) { streck.renderOrder = 12; streck.visible = false; s.plan.add(streck); }
  let nu = null, knappar = 0; // knappar: underkanten på knappraden överst, som en hög karta på bred skärm går in under

  /** Var figuren står på kartan: bredvid punkten, över eller under den. Den plats väljs som täcker minst av skyltarna, de andra punkterna och kartans kant. */
  const plats = (f, i, px, halv, hojd) => {
    const [vast, syd, ost, nord] = ruta, tak = smal() ? nord + hojd * OVER : Math.min(nord, (globe.project(s.punkt(0, 0)).y - knappar - LUFT) * px), iSlut = f === sista;
    const skyltar = platser.filter((p, k) => (iSlut ? p.kvar === 'all' || (p.kvar === 'wide' && !smal()) : k === i || (!smal() && k === i - 1)));
    const lador = skyltar.map(p => { const [x, y] = s.xy(p.at), b = (24 + 8 * p.text.length) * px, x0 = p.vast ? x - 10 * px - b : x + 10 * px; return [x0, y - (p.dy + 16) * px, x0 + b, y - (p.dy - 16) * px, 80]; });
    const prickar = platser.filter((p, k) => iSlut || k <= i).map(p => [...s.xy(p.at), p.id === f.id ? 60 : 20]);
    let bast = null;
    const val = LANGT.flatMap(bort => HOGT.flatMap(lyft => [[f.vast ? 1 : -1, 1], [f.vast ? -1 : 1, 1], [f.vast ? 1 : -1, 0], [f.vast ? -1 : 1, 0]].map(v => [...v, bort, lyft])));
    for (const [n, [sida, upp, bort, lyft]] of val.entries()) {
      const mal = [f.xy[0] + sida * (LUFT * px + halv * (1 + bort)), upp ? f.xy[1] - 4 * px + lyft * hojd : f.xy[1] + 4 * px - (1 + lyft) * hojd];
      const x = Math.max(vast + halv, Math.min(ost - halv, mal[0])), y = Math.max(syd, Math.min(tak - hojd, mal[1])), [x0, y0, x1, y1] = [x - halv, y, x + halv, y + hojd];
      let kostnad = n % 4 + (bort + lyft) * 4 + (Math.abs(x - mal[0]) + Math.abs(y - mal[1])) / px * 0.2;
      for (const [a0, b0, a1, b1, vikt] of lador) kostnad += vikt * Math.max(0, Math.min(x1, a1) - Math.max(x0, a0)) * Math.max(0, Math.min(y1, b1) - Math.max(y0, b0)) / (4 * halv * hojd) * 4;
      for (const [a, b, vikt] of prickar) if (a > x0 - 4 * px && a < x1 + 4 * px && b > y0 - 4 * px && b < y1 + 4 * px) kostnad += vikt;
      if (!bast || kostnad < bast[2]) bast = [x, y, kostnad];
    }
    return bast;
  };

  return {
    /** px: en bildpunkt i scenens mått. inne: hur långt kartan har tonats in, 0–1. */
    rita(ms, px, inne) {
      const i = platser.findLastIndex(p => ms >= p.start), f = ms >= slut.start && platser[kvar]?.id !== slut.id ? sista : figurer[i];
      if (nu !== f) { if (nu) nu.stall.visible = false; nu = f ?? null; knappar = document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 0; }
      if (!f) { if (streck) streck.visible = false; return; }
      f.stall.visible = inne > 0.5;
      const upp = mjuk(f.start, f.start + RESER, ms), stor = (smal() ? STOR_SMAL : STOR) * (f === sista ? KVAR : 1) * px / f.matt, halv = stor * f.bredd / 2, hojd = stor * f.hojd;
      f.stall.scale.setScalar(stor * Math.max(0.02, upp));
      f.kropp.rotation.y = f.vrid - SNURR * (1 - upp);
      if (s) {
        const [x, y] = plats(f, i, px, halv, hojd);
        // Figuren står framför kartan: längs kamerans siktlinje, annars skjuts den utåt vid kartans kant
        const fram = stor * 0.8, oga = s.plan.worldToLocal(globe.camera.getWorldPosition(new THREE.Vector3())), del = fram / oga.z;
        f.stall.position.set(x + (oga.x - x) * del, y + (oga.y - y) * del, fram);
        f.stall.rotation.x = LUTAR;
        const [dx, dy] = [x - f.xy[0], y + 4 * px - f.xy[1]];
        streck.visible = f.stall.visible && upp > 0.5;
        streck.scale.set(Math.hypot(dx, dy), 1.6 * px, 1); streck.position.set(f.xy[0] + dx / 2, f.xy[1] + dy / 2, 0); streck.rotation.z = Math.atan2(dy, dx);
        return;
      }
      // På klotet: rakt ut från ytan men lutad mot skärmens uppåt, som figurerna i ?prova=figurer
      const normal = latLonToVec3(f.at[1], f.at[0], 1).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert());
      const uppat = normal.clone().multiplyScalar(0.45).addScaledVector(skarmUpp, 0.9).normalize(), fram = normal.clone().addScaledVector(uppat, -normal.dot(uppat)).normalize(), hoger = uppat.clone().cross(fram);
      f.stall.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hoger, uppat, fram));
      f.stall.position.copy(normal).multiplyScalar(R * 1.01).addScaledVector(hoger, (f.vast ? 1 : -1) * (LUFT * px + halv));
    },
    /** Figurens mitt på klotet, för proven. */
    mitt() {
      if (!nu?.stall.visible) return [];
      nu.stall.updateMatrix();
      const v = new THREE.Vector3(0, nu.hojd / 2, 0).applyMatrix4(nu.stall.matrix);
      if (s) { s.plan.updateMatrix(); v.applyMatrix4(s.plan.matrix); }
      return [v];
    },
  };
}
