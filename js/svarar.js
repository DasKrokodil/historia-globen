// Provläget Globen svarar (?prova=svarar, #4456 paket 3): korta mässingsringar där något börjar när året byts, årtalet rullar som ett
// räkneverk och himlen skiftar svagt per epok. Inget nytt lager: ringarna tonar bort själva. Utan provläget hämtas inte ens modulen.
// Ringarna är 3D-objekt ovanpå klotet, som markörer och bågar (arkitekturbeslut 4); Platt karta får inga. Lugn rörelse och
// prefers-reduced-motion: stilla ringar utan puls, inget räkneverk, himlen byter utan övergång.
import { THREE, R, latLonToVec3 } from './globe.js';
import { nyaHandelser, MAX_RINGAR } from './svarar-urval.js';
import { isVisibleReview } from './model.js';

const LIVSTID = 1400; // ms
const RADIE = 16; // px på skärmen när ringen har vuxit klart
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
// Epoker för himlens ton (dekoration, inga påståenden): första året då tonen gäller
const EPOKER = [[-Infinity, 'forntid'], [500, 'medeltid'], [1500, 'tidigmodern'], [1800, 'industri'], [1950, 'samtid']];
export const epokFor = y => EPOKER.findLast(([fran]) => y >= fran)[1];

export function createSvarar(app) {
  const { $, data, globe, timeline, panel, layers } = app;
  const rot = $('app'), arsSiffra = $('year-big');
  rot.classList.add('prova-svarar');
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  const ringar = new Map(); // händelsens id → { nod, t0 }
  let forra = timeline.year;
  const lugn = () => layers.calm || reducerad.matches;
  // Kant först, mässing ovanpå: syns både mot land och hav. Måtten är i andelar av den färdiga radien.
  const delar = [[0.6, 1.18, 0x0b1219, 0.8, 3], [0.78, 1, 0xe2c897, 1, 4]].map(([inre, yttre, color, opacity, order]) =>
    ({ geo: new THREE.RingGeometry(inre, yttre, 40), color, opacity, order }));

  function taBort(id) {
    const r = ringar.get(id);
    if (!r) return;
    for (const m of r.nod.children) m.material.dispose();
    grupp.remove(r.nod);
    ringar.delete(id);
    rot.dataset.ringar = ringar.size; // för proven
    globe.invalidate();
  }
  function ring(e) {
    taBort(e.id);
    while (ringar.size >= MAX_RINGAR) taBort(ringar.keys().next().value);
    const nod = new THREE.Group();
    for (const d of delar) {
      const m = new THREE.Mesh(d.geo, new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: d.opacity, depthWrite: false, side: THREE.DoubleSide }));
      m.renderOrder = d.order;
      m.userData.opacity = d.opacity;
      nod.add(m);
    }
    nod.position.copy(latLonToVec3(e._lat, e._lon, R * 1.008));
    nod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nod.position.clone().normalize());
    nod.scale.setScalar(RADIE * globe._pxWorld() * (lugn() ? 0.8 : 0.3));
    const t0 = performance.now();
    ringar.set(e.id, { nod, t0 });
    grupp.add(nod);
    setTimeout(() => { if (ringar.get(e.id)?.t0 === t0) taBort(e.id); }, LIVSTID); // även i Lugn rörelse, där inga bilder går av sig själva
    rot.dataset.ringar = ringar.size;
    globe.invalidate();
  }
  globe.onFrame(() => {
    if (lugn()) return;
    const px = globe._pxWorld(), nu = performance.now();
    for (const { nod, t0 } of ringar.values()) {
      const s = Math.min(1, (nu - t0) / LIVSTID), ut = 1 - Math.pow(1 - s, 3);
      nod.scale.setScalar(RADIE * px * (0.3 + 0.9 * ut));
      for (const m of nod.children) m.material.opacity = m.userData.opacity * (s < 0.5 ? 1 : 2 - 2 * s);
    }
  }, () => ringar.size > 0);

  function himmel() { rot.dataset.epok = epokFor(timeline.year); rot.classList.toggle('prova-lugn', lugn()); }
  let rullar = null;
  function byte() {
    const y = timeline.year, fran = forra;
    forra = y;
    himmel();
    if (!lugn() && rullar?.playState !== 'running') {
      rullar = arsSiffra.animate([{ transform: `translateY(${y > fran ? 35 : -35}%)`, opacity: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
    }
    for (const e of nyaHandelser(data.events, fran, y, { filter: panel.filters, synlig: isVisibleReview })) ring(e);
  }
  timeline.addEventListener('change', byte);
  himmel();
}
