// Provläget Globen svarar (?prova=svarar, #4456 paket 3): när året byts får det som börjar en mässingsring och en namnskylt med
// årtalet, årtalet rullar som ett räkneverk och himlen skiftar svagt per epok. Skylten öppnar händelsen. Inget nytt lager: allt tonar
// bort självt. Utan provläget hämtas inte ens modulen. Ringarna är 3D-objekt ovanpå klotet, som markörer och bågar (arkitekturbeslut 4),
// och skyltarna följer dem som globens övriga etiketter; Platt karta får inga. Lugn rörelse och prefers-reduced-motion: stilla ringar
// utan puls, inget räkneverk, himlen byter utan övergång.
import { THREE, R, latLonToVec3 } from './globe.js';
import { nyaHandelser, MAX_RINGAR } from './svarar-urval.js';
import { isVisibleReview, formatYear, t } from './model.js';

const LIVSTID = 5000; // ms: skylten ska hinna läsas
const VAX = 900, UT = 800; // ms: ringen växer, och allt tonar ut på slutet
const KANDIDATER = 60;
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
  const ringar = new Map(); // händelsens id → { nod, skylt, bredd, t0 }
  const skyltar = document.createElement('div');
  skyltar.id = 'prova-namn'; skyltar.className = 'prova-namn-lager';
  $('labels').after(skyltar);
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
    r.skylt.remove();
    ringar.delete(id);
    rot.dataset.ringar = ringar.size; // för proven
    globe.invalidate();
  }
  /** Skyltens ruta på skärmen, ovanför ringen och inom sidkanterna. null när platsen är på baksidan eller ligger under något annat. */
  function ruta(nod, bredd) {
    const p = globe.project(nod.position);
    if (p.facing <= 0.15) return null;
    const c = globe.canvas.getBoundingClientRect(), under = document.elementFromPoint(c.left + p.x, c.top + p.y);
    if (under !== globe.canvas && !under?.closest('#labels, #prova-namn')) return null;
    const x = Math.min(Math.max(p.x, bredd / 2 + 6), c.width - bredd / 2 - 6);
    return { x, y: p.y - RADIE - 4, bredd };
  }
  const krockar = (a, b) => Math.abs(a.x - b.x) < (a.bredd + b.bredd) / 2 + 4 && Math.abs(a.y - b.y) < 36;

  function placera(r) {
    const q = ruta(r.nod, r.bredd);
    r.skylt.hidden = !q;
    if (q) r.skylt.style.transform = `translate(-50%, -100%) translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
  }

  /** Lägger en ring med skylt om platsen syns och skylten inte hamnar på en annan. Svarar om det blev någon. */
  function ring(e, nya) {
    taBort(e.id);
    const nod = new THREE.Group();
    nod.position.copy(latLonToVec3(e._lat, e._lon, R * 1.008));
    nod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nod.position.clone().normalize());
    const skylt = document.createElement('button');
    skylt.type = 'button'; skylt.className = 'prova-namn'; skylt.dataset.id = e.id;
    const ar = document.createElement('b'), namn = document.createElement('span');
    ar.textContent = formatYear(e.start); namn.textContent = t(e.title);
    skylt.append(ar, namn);
    skylt.addEventListener('click', () => app.select(e.id, false));
    skyltar.append(skylt);
    const bredd = skylt.offsetWidth, q = ruta(nod, bredd);
    // Skyltar från det här året går före; äldre får vika när platsen är upptagen
    if (!q || nya.some(n => krockar(n, q))) { skylt.remove(); return false; }
    for (const [id, r] of ringar) { const gammal = ruta(r.nod, r.bredd); if (gammal && krockar(gammal, q)) taBort(id); }
    while (ringar.size >= MAX_RINGAR) taBort(ringar.keys().next().value);
    for (const d of delar) {
      const m = new THREE.Mesh(d.geo, new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: d.opacity, depthWrite: false, side: THREE.DoubleSide }));
      m.renderOrder = d.order;
      m.userData.opacity = d.opacity;
      nod.add(m);
    }
    nod.scale.setScalar(RADIE * globe._pxWorld() * (lugn() ? 0.8 : 0.3));
    const t0 = performance.now(), r = { nod, skylt, bredd, t0 };
    ringar.set(e.id, r);
    grupp.add(nod);
    placera(r);
    nya.push(q);
    setTimeout(() => { if (ringar.get(e.id)?.t0 === t0) taBort(e.id); }, LIVSTID); // även i Lugn rörelse, där inga bilder går av sig själva
    rot.dataset.ringar = ringar.size;
    globe.invalidate();
    return true;
  }
  globe.onFrame(() => {
    const px = globe._pxWorld(), nu = performance.now();
    for (const r of ringar.values()) {
      placera(r);
      if (lugn()) continue;
      const alder = nu - r.t0, s = Math.min(1, alder / VAX), ut = 1 - Math.pow(1 - s, 3);
      const syns = Math.min(1, Math.max(0, (LIVSTID - alder) / UT));
      r.nod.scale.setScalar(RADIE * px * (0.3 + 0.7 * ut));
      for (const m of r.nod.children) m.material.opacity = m.userData.opacity * syns;
      r.skylt.style.opacity = syns;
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
    if (!app.flatMap.hidden) return;
    globe.camera.updateMatrixWorld(); globe.group.updateMatrixWorld();
    const nya = [];
    for (const e of nyaHandelser(data.events, fran, y, { filter: panel.filters, synlig: isVisibleReview, max: KANDIDATER })) {
      if (nya.length >= MAX_RINGAR) break;
      ring(e, nya);
    }
  }
  timeline.addEventListener('change', byte);
  himmel();
}
