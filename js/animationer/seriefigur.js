// 3D-figurerna i en serie (#4904): platsen som senast tändes får en stor figur av det händelsen handlar om, en i taget, och i slutbilden står figuren för
// seriens egen händelse kvar. Formen är händelsens fält figure (js/figurer.js, samma former som i ?prova=figurer); saknas den används seriens egen figur.
// Allt är en ren funktion av tiden, kameran rörs inte, och scenen anger bara plats och tid.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { FORMER, VRIDNING } from '../figurer.js';
import { mjuk } from './bana.js';

const STOR = 112, STOR_SMAL = 66;  // figurens största mått i bildpunkter, på bred och smal skärm
const LUFT = 9;                    // mellan punkten och figuren
const KVAR = 0.75;                 // i slutbilden är figuren mindre, så att den inte täcker de andra platserna
const OVER = 0.3;                  // så stor del av figuren får sticka upp över kartans kant på smal skärm, där kartan är låg
const RESER = 700, SNURR = 1.1;    // millisekunder tills figuren har rest sig, och hur långt den vrider sig under tiden (radianer)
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
    const matt = new THREE.Box3().setFromObject(kropp), storlek = matt.getSize(new THREE.Vector3());
    stall.add(kropp); stall.visible = false; (s ? s.plan : grupp).add(stall);
    return { ...p, kropp, stall, vrid: VRIDNING[form] ?? 0.5, bredd: Math.max(storlek.x, storlek.z), hojd: matt.max.y, xy: s?.xy(p.at) };
  };
  const figurer = platser.map(bygg), sista = bygg({ ...platser.find(p => p.id === slut.id), start: slut.start });
  const kvar = Math.max(-1, platser.findLastIndex(p => p.start <= slut.start)); // är seriens egen händelse den sista platsen står figuren kvar utan att resa sig igen
  let nu = null;

  /** Var figuren står på kartan: bredvid punkten, över eller under den. Den plats väljs som täcker minst av skyltarna, de andra punkterna och kartans kant. */
  const plats = (f, i, px, halv, hojd) => {
    const [vast, syd, ost, nord] = ruta, over = smal() ? hojd * OVER : 0, iSlut = f === sista;
    const skyltar = platser.filter((p, k) => (iSlut ? p.kvar === 'all' || (p.kvar === 'wide' && !smal()) : k === i || (!smal() && k === i - 1)));
    const lador = skyltar.map(p => { const [x, y] = s.xy(p.at), b = (24 + 8 * p.text.length) * px, x0 = p.vast ? x - 10 * px - b : x + 10 * px; return [x0, y - (p.dy + 16) * px, x0 + b, y - (p.dy - 16) * px, p.id === f.id ? 40 : 25]; });
    const prickar = platser.filter((p, k) => iSlut || k <= i).map(p => s.xy(p.at));
    let bast = null;
    for (const [n, [sida, upp]] of [[f.vast ? 1 : -1, 1], [f.vast ? -1 : 1, 1], [f.vast ? 1 : -1, 0], [f.vast ? -1 : 1, 0]].entries()) {
      const mal = [f.xy[0] + sida * (LUFT * px + halv), upp ? f.xy[1] - 4 * px : f.xy[1] + 4 * px - hojd];
      const x = Math.max(vast + halv, Math.min(ost - halv, mal[0])), y = Math.max(syd, Math.min(nord + over - hojd, mal[1])), [x0, y0, x1, y1] = [x - halv, y, x + halv, y + hojd];
      let kostnad = n + (Math.abs(x - mal[0]) + Math.abs(y - mal[1])) / px * 0.2;
      for (const [a0, b0, a1, b1, vikt] of lador) kostnad += vikt * Math.max(0, Math.min(x1, a1) - Math.max(x0, a0)) * Math.max(0, Math.min(y1, b1) - Math.max(y0, b0)) / (4 * halv * hojd) * 4;
      for (const [a, b] of prickar) if (a > x0 - 4 * px && a < x1 + 4 * px && b > y0 - 4 * px && b < y1 + 4 * px) kostnad += 6;
      if (!bast || kostnad < bast[2]) bast = [x, y, kostnad];
    }
    return bast;
  };

  return {
    /** px: en bildpunkt i scenens mått. inne: hur långt kartan har tonats in, 0–1. */
    rita(ms, px, inne) {
      const i = platser.findLastIndex(p => ms >= p.start), f = ms >= slut.start && platser[kvar]?.id !== slut.id ? sista : figurer[i];
      if (nu !== f) { if (nu) nu.stall.visible = false; nu = f ?? null; }
      if (!f) return;
      f.stall.visible = inne > 0.5;
      const upp = mjuk(f.start, f.start + RESER, ms), stor = (smal() ? STOR_SMAL : STOR) * (f === sista ? KVAR : 1) * px / Math.max(f.bredd, f.hojd), halv = stor * f.bredd / 2, hojd = stor * f.hojd;
      f.stall.scale.set(stor, stor * Math.max(0.02, upp), stor);
      f.kropp.rotation.y = f.vrid - SNURR * (1 - upp);
      if (s) {
        const [x, y] = plats(f, i, px, halv, hojd);
        f.stall.position.set(x, y, stor * 0.8);
        f.stall.rotation.x = LUTAR;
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
