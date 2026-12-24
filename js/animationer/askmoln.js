// Animationen askmoln (#4739): ett vulkanutbrott sett rakt uppifrån, med askmolnet som driver med vinden och strömmarna av het gas och aska längs marken.
// Tider, räckvidd och riktning kommer ur raderna i track. Molnets och strömmarnas form är en förenkling: mellan den längsta räckvidden (reach, åt
// hållet bearing) och räckvidden åt motsatt håll (back) dras en jämn kurva. Där strömmarna har gått fram ligger askan kvar, med en linje längst ut.
// Området är några mil brett, så globen visar det med samma smala synfält som regionvyn (frame i track). Inget blinkar och ingen explosion ritas.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text } from '../model.js';
import { ui } from '../i18n.js';
import { kl, klockslag, mjuk, raknaUt } from './bana.js';

const [SORT, FRAN, TILL, KM, RIKTNING, BAK] = [0, 1, 2, 3, 4, 5], MOLN = 0, JORDRADIE = 6371, VARV = 120, STEG = 16;

export function skapa({ grupp, post, farg, etikett, smal }) {
  const { rows: rader, hours, play, places, frame } = post.track, forst = rader[0][FRAN];
  const timme = ms => forst + kl((ms - play[0]) / (play[1] - play[0])) * hours;
  const [lat0, lon0] = places[0].point; // den första platsen är vulkanen
  const upp = latLonToVec3(lat0, lon0, 1), norr = latLonToVec3(lat0 + 90, lon0, 1), ost = new THREE.Vector3().crossVectors(norr, upp);
  const hall = Array.from({ length: VARV + 1 }, (_, i) => { const a = i / VARV * Math.PI * 2; return norr.clone().multiplyScalar(Math.cos(a)).addScaledVector(ost, Math.sin(a)); });
  const grad = i => i / VARV * 360, punkt = (i, km, ut) => ut.copy(upp).multiplyScalar(Math.cos(km / JORDRADIE)).addScaledVector(hall[i], Math.sin(km / JORDRADIE)).multiplyScalar(R * 1.0002);
  const v = new THREE.Vector3(), natt = farg('--night'), ljus = farg('--parchment');

  /** En yta runt vulkanen: rita(km(varv), tathet(varv, andel 0–1 av vägen ut), inre(varv)). Med inre blir det ett band i stället. */
  function yta(color, ordning) {
    const geo = new THREE.BufferGeometry(), n = (VARV + 1) * (STEG + 1), pos = new Float32Array(n * 3), fargen = new Float32Array(n * 4), index = [];
    for (let i = 0; i <= VARV; i++) for (let j = 0; j <= STEG; j++) {
      color.toArray(fargen, (i * (STEG + 1) + j) * 4);
      if (i < VARV && j < STEG) { const a = i * (STEG + 1) + j, b = a + STEG + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(fargen, 4)); geo.setIndex(index);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
    m.renderOrder = ordning; m.frustumCulled = false; grupp.add(m);
    m.rita = (km, tathet, inre = () => 0) => {
      for (let i = 0; i <= VARV; i++) for (let j = 0, k = km(i), k0 = inre(i, k); j <= STEG; j++) {
        const o = i * (STEG + 1) + j;
        punkt(i, k0 + (k - k0) * j / STEG, v).toArray(pos, o * 3); fargen[o * 4 + 3] = tathet(i, j / STEG);
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    };
    return m;
  }
  const strom = farg('--brass').lerp(ljus, 0.25), aska = natt.clone().lerp(ljus, 0.22);
  const avlagring = yta(natt.clone().lerp(farg('--brass'), 0.3), 2);
  const ytor = rader.map(r => yta(r[SORT] === MOLN ? aska : strom, r[SORT] === MOLN ? 4 : 3));
  const kant = [[natt, 0.85, 5], [farg('--lamp'), 0.45, 6]].map(([f, bredd, ordning]) => ({ bredd, yta: yta(f, ordning) })); // linjen längst ut, med mörk kant så att den syns mot landet

  const vuxen = (r, h) => mjuk(r[FRAN], r[FRAN] + Math.min(r[SORT] === MOLN ? 4 : 1.8, r[TILL] - r[FRAN]), h); // hur långt ut raden har nått, 0–1
  const slut = h => 1 - mjuk(forst + hours - 2, forst + hours, h); // i slutbilden ligger bara askan kvar
  const kvar = (r, h) => (r[TILL] >= forst + hours ? 1 : 1 - mjuk(r[TILL], r[TILL] + (r[SORT] === MOLN ? 4 : 2), h)); // tonar bort efteråt
  const lappar = places.map(p => ({ h: p.point[2] / 60, etikett: !(p.wide && smal()) && etikett([p.point[1], p.point[0]], text(p.name), '', { dx: p.side === 'west' ? -12 : 12, dy: p.dy ?? -4, ungefar: false, overst: true }) }));
  const ram = { type: 'Polygon', coordinates: [[[frame[0], frame[1]], [frame[2], frame[1]], [frame[2], frame[3]], [frame[0], frame[3]], [frame[0], frame[1]]]] };
  const tuss = (i, u, h) => 0.75 + 0.25 * Math.sin(grad(i) * Math.PI / 180 * 9 + u * 5) * Math.sin(u * 11 - h * 0.9 + Math.sin(grad(i) * Math.PI / 180 * 4)); // mjuka tussar som driver utåt

  /** Hur långt ut strömmarna har nått som mest åt varje håll, vid timmen h. */
  const nadd = h => Array.from({ length: VARV + 1 }, (_, i) => Math.max(0, ...rader.filter(r => r[SORT] !== MOLN).map(r => raknaUt(r[KM], r[RIKTNING], r[BAK], grad(i)) * vuxen(r, h))));
  return {
    rita(ms) {
      const h = timme(ms), langst = nadd(h);
      rader.forEach((r, n) => {
        const ut = vuxen(r, h), styrka = Math.min(1, ut * 3) * kvar(r, h), m = ytor[n];
        m.visible = styrka > 0.01;
        if (!m.visible) return;
        const moln = r[SORT] === MOLN, km = i => raknaUt(r[KM], r[RIKTNING], r[BAK], grad(i)) * ut;
        m.rita(km, moln ? (i, u) => 0.95 * styrka * tuss(i, u, h) * (1 - u ** 1.5) : (i, u) => slut(h) * styrka * (0.25 + 0.55 * u ** 3) * (u > 0.99 ? 0.3 : 1));
      });
      avlagring.visible = Math.max(...langst) > 0;
      if (avlagring.visible) avlagring.rita(i => langst[i], () => 0.5);
      for (const k of kant) {
        k.yta.visible = avlagring.visible;
        if (avlagring.visible) k.yta.rita(i => langst[i] + (k.bredd - 0.45) / 2, () => 1, (i, km) => Math.max(0, km - k.bredd));
      }
      for (const l of lappar) if (l.etikett) l.etikett.tand(h >= l.h);
      const min = Math.round(h * 60);
      return ui('animation.day', { day: Math.floor(min / 1440) + 1, time: klockslag(min) });
    },
    kamera: () => ({ ram, ruta: { west: frame[0], south: frame[1], east: frame[2], north: frame[3] } }),
    egenKlocka: true,
    langKlocka: true,
    platt(ctx, W, H, u) {
      const xy = (i, km) => { punkt(i, km, v).normalize(); const la = Math.asin(v.y) * 180 / Math.PI, d = km / JORDRADIE * 180 / Math.PI, a = grad(i) * Math.PI / 180; return [(lon0 + d * Math.sin(a) / Math.cos(lat0 * Math.PI / 180) + 180) / 360 * W, (90 - la) / 180 * H]; };
      const langst = nadd(forst + hours);
      ctx.beginPath(); for (let i = 0; i < VARV; i++) ctx[i ? 'lineTo' : 'moveTo'](...xy(i, langst[i])); ctx.closePath();
      ctx.fillStyle = 'rgba(70,62,52,0.55)'; ctx.fill();
      ctx.strokeStyle = 'rgba(12,24,44,0.8)'; ctx.lineWidth = 4 * u; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.95)'; ctx.lineWidth = 2 * u; ctx.stroke();
    },
  };
}
