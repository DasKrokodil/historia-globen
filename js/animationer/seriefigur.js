// 3D-figurerna i en serie (#4904): platsen som senast tändes får en stor figur av det händelsen handlar om, en i taget, och i slutbilden står figuren för
// seriens egen händelse kvar. I samtidigheten (flera) står på bred skärm varje händelse med figur vid sin plats samtidigt, lite mindre; på smal skärm den senaste som har en figur. Formen är händelsens fält figure (js/figurer.js, samma former som i ?prova=figurer). En plats utan figure får ingen figur: en annan händelses föremål vore fel.
// Allt är en ren funktion av tiden, kameran rörs inte, och scenen anger bara plats och tid.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { FORMER, VRIDNING } from '../figurer.js';
import { mjuk } from './bana.js';
import { skyltlage } from './skyltlage.js';

const STOR = 124, STOR_SMAL = 74;  // figurens största mått i bildpunkter, på bred och smal skärm
const LUFT = 9;                    // mellan punkten och figuren
const LANGT = [0, 0.7, 1.5];        // extra avstånd som prövas när platserna närmast punkten är upptagna, i halva figurbredder
const KANT = 5;                    // luft mot kartans kant uppåt och nedåt
const HOGT = [0, 0.4];             // och extra höjd uppåt eller nedåt, i figurhöjder
const HOGT_FLERA = [0, 0.4, 0.8, 1.2, 1.6]; // i samtidigheten är det trängre: figuren får stå under eller över sin egen skylt hellre än på en annan världsdel
const MINDRE = [1, 0.84, 0.7, 0.58];     // hellre lite mindre än långt från punkten eller över en skylt
const FLERA = 0.6;                 // i samtidigheten står flera figurer samtidigt på bred skärm: då är de mindre
const KVAR = 0.75;                 // i slutbilden är figuren mindre, så att den inte täcker de andra platserna
const OVER = 0.3;                  // så stor del av figuren får sticka upp över kartans kant så att den ryms nära en punkt långt norrut
const OVER_FLERA = 0.12;           // i samtidigheten mindre, och bara på smal skärm
const RESER = 700, SNURR = 1.1;    // millisekunder tills figuren har rest sig, och hur långt den vrider sig under tiden (radianer)
const NARA = 1.08;                 // figuren står närmare kameran än kartan och ser därför lite större ut
const LUTAR = 0.2;                 // figuren lutas lite mot betraktaren, så att ovansidan syns

/** Bygger en figur. En skulpterad figur byggs i steg (en generator) och får högst 9 ms i taget, så att animationen inte hackar; klart anropas när den är hel. lever: false när scenen är stängd, och då avbryts bygget. */
export function byggHel(form, kropp, e, laddad, klart, lever = () => true) {
  const steg = FORMER[form](kropp, e, laddad);
  if (!steg?.next) { klart(); return; }
  const arbeta = () => {
    if (!lever()) return;
    try {
      for (const slut = performance.now() + 9; performance.now() < slut;) if (steg.next().done) { klart(); return; }
    } catch (err) { console.error('Figuren kunde inte byggas', err); return; }
    setTimeout(arbeta);
  };
  setTimeout(arbeta);
}

/** En mjuk mörk fläck: skuggan där figuren står på marken. */
let flackBild = null;
function flack() {
  if (flackBild) return flackBild;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(22,14,6,.9)'); g.addColorStop(0.45, 'rgba(22,14,6,.55)'); g.addColorStop(1, 'rgba(22,14,6,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return flackBild = new THREE.CanvasTexture(c);
}

/**
 * platser: [{ id, at: [lon, lat], start, vast, dy, matt, kvar }] i tidsordning (vast: skylten står väster om punkten, dy: dess höjd, matt(): dess mått i bildpunkter, kvar(smal): om den syns i slutbilden, styrka(ms): 1 medan händelsen pågår, svagare sedan). slut: { id, start } för slutbilden.
 * s: skissen (js/animationer/skiss.js), eller null när serien visas direkt på klotet. ruta: skissens kanter [väst, syd, öst, nord] i dess enheter.
 */
export function seriefigurer({ globe, grupp, data, smal, s, ruta, platser, slut, flera = false }) {
  let senast = null; // det som ritades sist: en figur som blir klar senare ritas in också i slutbilden, som står stilla
  const iScenen = () => { let o = grupp; while (o.parent) o = o.parent; return o !== grupp; };
  const bygg = (p, satt) => {
    const e = data.byId[p.id], form = e.figure;
    if (!FORMER[form]) return;
    const kropp = new THREE.Group(), stall = new THREE.Group();
    const klar = () => { kropp.traverse(o => { if (!o.material) return; o.material.transparent = true; o.renderOrder = 16; }); globe.invalidate(); }; // ritas efter skissens ytor
    byggHel(form, kropp, e, klar, () => { klar(); satt(mata(p, form, kropp, stall)); lagd = ''; if (senast) api.rita(...senast); }, iScenen);
  };
  const mata = (p, form, kropp, stall) => {
    const matt = new THREE.Box3().setFromObject(kropp), storlek = matt.getSize(new THREE.Vector3()), vrid = VRIDNING[form] ?? 0.5;
    kropp.rotation.y = vrid;
    const vriden = new THREE.Box3().setFromObject(kropp, true).getSize(new THREE.Vector3()).x; // så bred är figuren på skärmen
    // Foten: så långt åt sidorna når det som står på marken. En flagga står på sin stång, inte mitt under duken
    let [v0, v1] = [Infinity, -Infinity]; const v = new THREE.Vector3();
    kropp.updateMatrixWorld(true);
    kropp.traverse(o => { const p = o.isMesh && o.geometry.attributes.position; if (p) for (let i = 0; i < p.count; i++) if (v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).y < matt.max.y * 0.08) { v0 = Math.min(v0, v.x); v1 = Math.max(v1, v.x); } });
    const material = new Set(); kropp.traverse(o => o.material && material.add(o.material));
    stall.add(kropp); stall.visible = false; (s ? s.plan : grupp).add(stall);
    return { ...p, kropp, stall, vrid, matt: Math.max(storlek.x, storlek.z, matt.max.y), bredd: vriden * NARA, hojd: matt.max.y * NARA, fot: v1 > v0 ? [(v0 + v1) / 2 * NARA, (v1 - v0) / 2 * NARA] : [0, vriden * NARA / 2], material, xy: s?.xy(p.at) };
  };
  const figurer = platser.map(() => null); let sista = null;
  const kvar = Math.max(-1, platser.findLastIndex(p => p.start <= slut.start)); // är seriens egen händelse den sista platsen står figuren kvar utan att resa sig igen
  // Ett tunt streck från punkten till figurens fot visar vilken plats figuren hör till
  const del = (geo, varden, ordning) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, ...varden })); m.renderOrder = ordning; return m; };
  const mark = () => {
    const streck = new THREE.Group(), skugga = del(new THREE.PlaneGeometry(1, 1), { map: flack() }, 14);
    for (const [farg, tjock, ordning] of [[0x14202b, 4, 11.5], [0xe9d9ae, 1.8, 11.6]]) { const m = del(new THREE.PlaneGeometry(1, 1), { color: farg }, ordning); m.userData.tjock = tjock; streck.add(m); } streck.visible = skugga.visible = false; s.plan.add(streck, skugga);
    return { streck, skugga };
  };
  let lagd = '';
  const egen = s && mark(), marken = s && flera ? platser.map(p => FORMER[data.byId[p.id].figure] && mark()) : []; // en för figuren som står ensam, och i samtidigheten en var
  const goms = m => { if (m) m.streck.visible = m.skugga.visible = false; };
  let nu = null, knappar = 0; // knappar: underkanten på knappraden överst, som en hög karta på bred skärm går in under

  /** Var figuren står på kartan: bredvid punkten, över eller under den. Den plats väljs som täcker minst av skyltarna, de andra punkterna och kartans kant. mitt: kartans mitt på skärmen. lagda: figurerna som redan har fått plats i samtidigheten; då räknas alla skyltar och punkter, så att ingen figur flyttar sig när nästa kommer. */
  const plats = (f, i, px, halvStor, hojdStor, mitt, lagda = null) => {
    const [vast, syd, ost, nord] = ruta, hogst = (mitt.y - knappar - LUFT) * px, tak = smal() ? nord + hojdStor * (flera ? OVER_FLERA : OVER) : flera ? Math.min(nord, hogst) - KANT * px : Math.min(nord + hojdStor * OVER, hogst - KANT * px), iSlut = f === sista;
    const skyltar = platser.filter((p, k) => (lagda ? true : iSlut ? p.kvar(smal()) : k === i || (!smal() && k === i - 1)));
    const lador = skyltar.map(p => {
      const [x, y] = s.xy(p.at), [b, h] = p.matt(), sx = mitt.x + x / px, sy = mitt.y - y / px, dx = p.vast ? -10 : 10, hoger = globe.canvas.clientWidth;
      // Samma läge som skylten får i js/animationer.js: i samtidigheten (utan skiljSkyltar) skjuts den bara in från skärmens kant
      const [vx, vy] = flera ? [Math.max(LUFT - 1, Math.min(hoger - b - LUFT + 1, dx < 0 ? sx + dx - b : sx + dx)), sy + p.dy - 14] : skyltlage({ x: sx, y: sy, b, h, dx, dy: p.dy, hoger });
      return [(vx - 3 - mitt.x) * px, (mitt.y - vy - h - 3) * px, (vx + b + 3 - mitt.x) * px, (mitt.y - vy + 3) * px, p.id === f.id];
    });
    const prickar = platser.filter((p, k) => lagda || iSlut || k <= i).map(p => [...s.xy(p.at), p.id === f.id ? 60 : 20]);
    let bast = null;
    const val = LANGT.flatMap(bort => (flera ? HOGT_FLERA : HOGT).flatMap(lyft => [[f.vast ? 1 : -1, 1], [f.vast ? -1 : 1, 1], [f.vast ? 1 : -1, 0], [f.vast ? -1 : 1, 0]].map(v => [...v, bort, lyft])));
    for (const mindre of MINDRE) for (const [n, [sida, upp, bort, lyft]] of val.entries()) {
      const halv = halvStor * mindre, hojd = hojdStor * mindre;
      const mal = [f.xy[0] + sida * (LUFT * px + halv * (1 + bort)), upp ? f.xy[1] - 4 * px + lyft * hojd : f.xy[1] + 4 * px - (1 + lyft) * hojd];
      const x = Math.max(vast + halv, Math.min(ost - halv, mal[0])), y = Math.max(syd + KANT * px, Math.min(tak - hojd, mal[1])), [x0, y0, x1, y1] = [x - halv, y, x + halv, y + hojd];
      let kostnad = n % 4 + (flera ? bort * 90 + lyft * 26 : (bort + lyft) * 26) + (1 - mindre) * 70 + (Math.abs(x - mal[0]) + Math.abs(y - mal[1])) / px * 0.9;
      for (const [a0, b0, a1, b1, egen] of lador) { const yta = Math.max(0, Math.min(x1, a1) - Math.max(x0, a0)) * Math.max(0, Math.min(y1, b1) - Math.max(y0, b0)) / (2 * halv * hojd); if (yta > 0) kostnad += (egen ? 70 : 40) + 200 * yta; }
      for (const [a, b, vikt] of prickar) if (a > x0 - 4 * px && a < x1 + 4 * px && b > y0 - 4 * px && b < y1 + 4 * px) kostnad += vikt;
      for (const [a0, b0, a1, b1] of lagda ?? []) kostnad += 260 * Math.max(0, Math.min(x1, a1) - Math.max(x0, a0)) * Math.max(0, Math.min(y1, b1) - Math.max(y0, b0)) / (2 * halv * hojd);
      if (flera) {
        // Figuren hör till den punkt den står närmast, och strecket går inte genom en annan plats skylt
        const till = ([a, b]) => Math.hypot(Math.max(x0 - a, 0, a - x1), Math.max(y0 - b, 0, b - y1)), my = (y0 + y1) / 2;
        if (platser.some(p => p.id !== f.id && till(s.xy(p.at)) < till(f.xy))) kostnad += 45;
        for (const [a0, b0, a1, b1, egen] of lador) if (!egen && [0.2, 0.4, 0.6, 0.8].some(d => { const a = f.xy[0] + (x - f.xy[0]) * d, b = f.xy[1] + (my - f.xy[1]) * d; return a > a0 && a < a1 && b > b0 && b < b1; })) kostnad += 60;
      }
      if (!bast || kostnad < bast[2]) bast = [x, y, kostnad, mindre];
    }
    return bast;
  };

  /** I samtidigheten blir figuren svagare när händelsen är över, i takt med sin punkt. */
  const dampa = (f, ms) => { const o = 0.4 + 0.6 * f.styrka(ms); for (const m of f.material) m.opacity = o; };

  /** Ställer figuren på kartan, med strecket till punkten och skuggan på marken (m). */
  const stallPa = (f, [x, y, mindre], px, stor, upp, { streck, skugga }) => {
    const halv = stor * f.bredd / 2 * mindre, fotX = x + f.fot[0] * stor * mindre, fot = Math.max(f.fot[1] * stor * mindre, 3 * px);
    f.stall.scale.setScalar(stor * mindre * Math.max(0.02, upp));
    f.kropp.rotation.y = f.vrid - SNURR * (1 - upp);
    // Figuren står framför kartan: längs kamerans siktlinje, annars skjuts den utåt vid kartans kant
    const fram = stor * 0.8, oga = s.plan.worldToLocal(globe.camera.getWorldPosition(new THREE.Vector3())), k = fram / oga.z;
    f.stall.position.set(x + (oga.x - x) * k, y + (oga.y - y) * k, fram);
    f.stall.rotation.x = LUTAR;
    // Strecket slutar vid figurens närmaste kant: i sidan nära marken, eller upptill när figuren står under punkten
    const hojd = stor * f.hojd * mindre, under = f.xy[1] > y + hojd * 0.9, inat = (v, m) => Math.max(-m, Math.min(m, v));
    const [dx, dy] = under ? [x + inat(f.xy[0] - x, halv * 0.25) - f.xy[0], y + hojd * 0.9 - f.xy[1]] : [fotX + inat(f.xy[0] - fotX, fot * 0.8) - f.xy[0], Math.max(y + 4 * px, Math.min(y + hojd * 0.3, f.xy[1])) - f.xy[1]];
    streck.visible = f.stall.visible && upp > 0.5; skugga.visible = f.stall.visible;
    for (const m of streck.children) m.scale.set(Math.hypot(dx, dy), m.userData.tjock * px, 1); skugga.scale.set((fot * 2.5 + 12 * px) * (0.3 + 0.7 * upp), (fot * 0.75 + 10 * px) * (0.3 + 0.7 * upp), 1); skugga.position.set(fotX + fot * 0.12, y + fot * 0.1, 0); skugga.material.opacity = 0.75 * upp; streck.position.set(f.xy[0] + dx / 2, f.xy[1] + dy / 2, 0); streck.rotation.z = Math.atan2(dy, dx);
  };

  // Samtidigheten på bred skärm. Platserna räknas om bara när kartan har flyttats eller skalats, för skyltarnas mått läses ur sidan
  let stallen = [];
  const ritaFlera = (ms, px, inne) => {
    if (nu) { nu.stall.visible = false; nu = null; goms(egen); }
    const mitt = globe.project(s.punkt(0, 0)), nyckel = [px, mitt.x, mitt.y].map(v => v.toFixed(4)).join() + platser.map(p => p.matt()[0]);
    const stor = f => STOR * FLERA * px / f.matt;
    if (nyckel !== lagd) {
      lagd = nyckel; stallen = []; knappar = document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 0;
      const lagda = [];
      for (const [i, f] of figurer.entries()) {
        if (!f) continue;
        const [x, y, , mindre] = plats(f, i, px, stor(f) * f.bredd / 2, stor(f) * f.hojd, mitt, lagda), halv = stor(f) * f.bredd / 2 * mindre;
        stallen[i] = [x, y, mindre]; lagda.push([x - halv, y, x + halv, y + stor(f) * f.hojd * mindre]);
      }
    }
    for (const [i, f] of figurer.entries()) {
      if (!f) continue;
      f.stall.visible = inne > 0.5 && ms >= f.start;
      stallPa(f, stallen[i], px, stor(f), mjuk(f.start, f.start + RESER, ms), marken[i]);
      dampa(f, ms); marken[i].skugga.material.opacity *= f.styrka(ms);
    }
  };

  const api = {
    /** px: en bildpunkt i scenens mått. inne: hur långt kartan har tonats in, 0–1. */
    rita(ms, px, inne) {
      senast = [ms, px, inne];
      if (flera && s && !smal()) { ritaFlera(ms, px, inne); return; }
      if (lagd) { lagd = ''; for (const [i, f] of figurer.entries()) if (f) { f.stall.visible = false; goms(marken[i]); } } // skärmen har blivit smal medan flera syntes
      const i = platser.findLastIndex((p, k) => ms >= p.start && (!flera || FORMER[data.byId[p.id].figure])), f = ms >= slut.start && platser[kvar]?.id !== slut.id ? sista : figurer[i];
      if (nu !== f) { if (nu) nu.stall.visible = false; nu = f ?? null; knappar = document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 0; }
      if (!f) { goms(egen); return; }
      f.stall.visible = inne > 0.5;
      const upp = mjuk(f.start, f.start + RESER, ms), stor = (smal() ? STOR_SMAL : STOR) * (f === sista || flera ? KVAR : 1) * px / f.matt, full = stor * f.bredd / 2;
      f.stall.scale.setScalar(stor * Math.max(0.02, upp));
      f.kropp.rotation.y = f.vrid - SNURR * (1 - upp);
      if (s) {
        const [x, y, , mindre] = plats(f, i, px, full, stor * f.hojd, globe.project(s.punkt(0, 0)));
        stallPa(f, [x, y, mindre], px, stor, upp, egen);
        if (flera) dampa(f, ms);
        return;
      }
      // På klotet: rakt ut från ytan men lutad mot skärmens uppåt, som figurerna i ?prova=figurer
      const normal = latLonToVec3(f.at[1], f.at[0], 1).normalize(), skarmUpp = new THREE.Vector3(0, 1, 0).applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert());
      const uppat = normal.clone().multiplyScalar(0.45).addScaledVector(skarmUpp, 0.9).normalize(), fram = normal.clone().addScaledVector(uppat, -normal.dot(uppat)).normalize(), hoger = uppat.clone().cross(fram);
      f.stall.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hoger, uppat, fram));
      f.stall.position.copy(normal).multiplyScalar(R * 1.01).addScaledVector(hoger, (f.vast ? 1 : -1) * (LUFT * px + full));
    },
    /** De synliga figurernas mitt på klotet, för proven. */
    mitt() {
      return [...figurer, sista].filter(f => f?.stall.visible).map(f => {
        f.stall.updateMatrix();
        const v = new THREE.Vector3(0, f.hojd / 2, 0).applyMatrix4(f.stall.matrix);
        if (s) { s.plan.updateMatrix(); v.applyMatrix4(s.plan.matrix); }
        return v;
      });
    },
  };
  platser.forEach((p, i) => bygg(p, f => { figurer[i] = f; }));
  bygg({ ...platser.find(p => p.id === slut.id), start: slut.start }, f => { sista = f; });
  return api;
}
