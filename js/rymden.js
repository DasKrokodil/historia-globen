// Rymdobjekt i rörelse (#60, #4670): satelliterna och stationerna i data/rymd-banor.json som små lysande prickar på schematiska banor en
// bit ovanför klotet, från uppsändningsåret till slutåret. På som standard; valet i Lager stänger av dem och sparas till nästa besök
// (inte en del av länken eller de förinställda vyerna, som Lugn rörelse). Kartbilden är oförändrad: ringarna och prickarna är 3D-objekt
// ovanpå klotet, som markörer och bågar (arkitekturbeslut 4), och namnskyltarna följer dem. Skylten öppnar händelsen om uppsändningen.
// Ingen verklig position och ingen levande bandata: lutningen formar banan (samma kurva som lagret Banor runt jorden, js/orbit-track.js),
// omloppstiden styr farten objekten emellan, och alla ligger lika högt på bilden. Raden under årtalet säger det. Webb (card-only) ritas
// aldrig. Lugn rörelse, prefers-reduced-motion och knappen Stanna banorna: allt står stilla. Turer, lektioner, fokus, jämförelse, intervall,
// regionvy och jordens historia visar inga objekt; Platt karta har lagret Banor runt jorden i stället.
import { THREE, R, latLonToVec3 } from './globe.js';
import { loadOrbitObjects, isVisibleReview, t } from './model.js';
import { activeAt, isDrawable, orbitPoint, shiftFor } from './orbit-track.js';
import { ui } from './i18n.js';
import { arNyaSidan } from './prova.js';

const HOJD = R * 1.14;      // samma höjd för alla: höjden över jorden är inte skalenlig
const MS_PER_MIN = 1050;    // en minut i omloppstid är så här lång tid på skärmen: ISS går ett varv på cirka 98 sekunder (#4670)
const BILD_MS = 30;         // när bara banorna rör sig ritas cirka 30 bilder i sekunden, för batteriets skull
const NYCKEL = 'hg-rymdobjekt';
const LAGEN = '.touring, .focusing, .lesson, .comparing, .duk, .region-view, .animerar';
const PRICK_PX = 6, LINJE_PX = 1.2, STEG = 180;
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');

export async function createRymden(app) {
  const { $, data, globe, timeline, layers, store } = app;
  const doc = await loadOrbitObjects();
  const ritade = doc.objects.filter(isDrawable);
  const alla = ritade.map((obj, i) => ({ obj, inc: obj.orbit.inclinationDeg.value, skift: shiftFor(i, ritade.length), varv: obj.orbit.periodMin.value * MS_PER_MIN, fas: i / ritade.length }))
    .filter(o => isVisibleReview(o.obj.review));
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  const skyltar = document.createElement('div');
  skyltar.id = 'rymd-skyltar'; skyltar.className = 'rymd-namn-lager';
  skyltar.setAttribute('role', 'group'); skyltar.setAttribute('aria-label', ui('layer.spaceObjects'));
  $('labels').before(skyltar); // före markörerna: händelserna ligger överst och får trycket
  let aktiva = [], tid = 0, forra = null, stoppad = false, pxNu = 0, pa = !arNyaSidan; // nya sidan: inga lager syns vid start (k1), valet i Lager sparas och gäller före
  try { const s = localStorage.getItem(NYCKEL); if (s !== null) pa = s !== '0'; } catch { /* utan lagring */ }
  // En adress med tom lagerlista (`l=`) betyder "inga lager": då står Rymdobjekt av vid starten utan att valet sparas (#5108, F-10).
  if (new URLSearchParams(location.hash.slice(1)).get('l') === '') pa = false;
  app.rymdPa = () => pa; // raketen vid uppskjutningen följer samma val (js/uppskjutning.js)
  const lugn = () => layers.calm || reducerad.matches;
  const visas = () => pa && !globe.regionOpen && !$('app').matches(LAGEN) && store.state.domain !== 'geologic' && !store.state.range;
  const synlig = () => visas() && $('flat-view').hidden;
  const hallen = () => !!skyltar.querySelector(':hover, :focus-visible'); // en skylt som ska tryckas på får inte glida undan
  const gar = () => aktiva.length > 0 && !stoppad && !lugn() && synlig();

  // ---------- Raden under årtalet: bildtexten och Stanna banorna ----------
  const rad = document.createElement('p');
  rad.id = 'rymd-note'; rad.className = 'rymd-note'; rad.hidden = true;
  const info = document.createElement('span');
  info.textContent = ui('rymd.note');
  const stopp = document.createElement('button');
  stopp.type = 'button'; stopp.id = 'rymd-stopp'; stopp.className = 'link-btn';
  stopp.addEventListener('click', () => { stoppad = !stoppad; synka(); });
  rad.append(info, stopp);
  $('year-segment').after(rad);

  // ---------- Valet i Lager: på som standard, sparas till nästa besök ----------
  const val = document.createElement('label');
  val.className = 'layer-row rymd-val';
  const ruta = document.createElement('input');
  ruta.type = 'checkbox'; ruta.id = 'rymd-val'; ruta.checked = pa;
  const beskrivning = document.createElement('span');
  beskrivning.className = 'layer-note'; beskrivning.textContent = ui('layer.spaceObjectsNote');
  val.append(ruta, ` ${ui('layer.spaceObjects')} `, beskrivning);
  const symboler = $('layer-symbols');
  if (symboler?.parentElement === $('layer-menu')) symboler.before(val); else $('layer-menu').append(val);
  ruta.addEventListener('change', () => {
    pa = ruta.checked;
    if (!pa) app.stoppaRaket?.();
    try { localStorage.setItem(NYCKEL, pa ? '1' : '0'); } catch { /* utan lagring */ }
    synka();
  });

  /** Visar eller döljer allt efter valet, läget och rörelseinställningarna. */
  function synka() {
    const syns = visas();
    grupp.visible = syns;
    skyltar.hidden = !syns;
    rad.hidden = !synlig() || !aktiva.length;
    stopp.hidden = lugn();
    stopp.textContent = ui(stoppad ? 'rymd.start' : 'rymd.stop');
    globe.canvas.dataset.rymdobjekt = String(syns ? aktiva.length : 0); // för proven
    globe.invalidate();
  }

  const punkt = (o, u) => { const { lat, lon } = orbitPoint(o.inc, o.skift, u); return latLonToVec3(lat, lon, HOJD); };

  function bygg(o) {
    const nod = new THREE.Group();
    const kurva = new THREE.CatmullRomCurve3(Array.from({ length: STEG }, (_, i) => punkt(o, i / STEG * 2 * Math.PI)), true);
    const linje = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xd6b06a, transparent: true, opacity: 0.55, depthWrite: false }));
    linje.renderOrder = 3;
    const prick = new THREE.Group();
    for (const [skala, color, opacity, order] of [[1.7, 0x0b1219, 0.75, 4], [1, 0xfff1c9, 1, 5]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(skala, 16, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
      m.renderOrder = order;
      prick.add(m);
    }
    nod.add(linje, prick);
    grupp.add(nod);
    const event = data.byId[o.obj.event];
    const skylt = document.createElement(event ? 'button' : 'span');
    if (event) { skylt.type = 'button'; skylt.setAttribute('aria-label', ui('rymd.open', { name: t(o.obj.name) })); skylt.addEventListener('click', () => app.select(event.id, false)); }
    skylt.className = 'rymd-namn'; skylt.dataset.objekt = o.obj.id;
    const namn = document.createElement('span');
    namn.textContent = t(o.obj.name);
    skylt.append(namn);
    skyltar.append(skylt);
    return { ...o, nod, kurva, linje, prick, skylt, bredd: 0 };
  }
  function slang(a) {
    a.nod.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); });
    a.nod.removeFromParent();
    a.skylt.remove();
  }

  /** Objekten som var uppe det här året. */
  function byt() {
    const nu = alla.filter(o => activeAt(o.obj, Math.floor(timeline.year)));
    if (nu.map(o => o.obj.id).join() !== aktiva.map(a => a.obj.id).join()) {
      const kvar = new Map(aktiva.map(a => [a.obj.id, a]));
      aktiva = nu.map(o => { const a = kvar.get(o.obj.id); kvar.delete(o.obj.id); return a ?? bygg(o); });
      for (const a of kvar.values()) slang(a);
      pxNu = 0;
    }
    synka();
  }

  /** Skyms punkten av klotet? Siktlinjen från kameran går genom klotet innan den når punkten. */
  function skymd(varld) {
    const kam = globe.camera.position, d = varld.clone().sub(kam), langd = d.length();
    d.divideScalar(langd);
    const s = -kam.dot(d);
    return s > 0 && s < langd && kam.clone().addScaledVector(d, s).length() < R;
  }

  function rita(nu) {
    const dt = forra === null ? 0 : Math.min(100, nu - forra);
    forra = nu;
    if (!aktiva.length || !synlig()) return;
    if (gar() && !hallen()) tid += dt;
    const px = globe._pxWorld();
    if (Math.abs(px / (pxNu || 1e-9) - 1) > 0.1) { // linjen håller sin bredd när man zoomar
      pxNu = px;
      for (const a of aktiva) { a.linje.geometry.dispose(); a.linje.geometry = new THREE.TubeGeometry(a.kurva, STEG, LINJE_PX * px, 5, true); }
    }
    const ruta = globe.canvas.getBoundingClientRect(), lagda = [];
    for (const a of aktiva) {
      a.prick.position.copy(punkt(a, (tid / a.varv + a.fas) * 2 * Math.PI));
      a.prick.scale.setScalar(PRICK_PX * px);
      const p = globe.project(a.prick.position), bredd = a.bredd ||= a.skylt.offsetWidth;
      const under = document.elementFromPoint(ruta.left + p.x, ruta.top + p.y);
      const x = Math.min(Math.max(p.x, bredd / 2 + 6), ruta.width - bredd / 2 - 6), y = p.y - PRICK_PX * 2 - 4;
      const dold = skymd(a.prick.position.clone().applyMatrix4(globe.group.matrixWorld))
        || (under !== globe.canvas && !under?.closest('#labels, #rymd-skyltar'))
        || lagda.some(l => Math.abs(l.x - x) < (l.bredd + bredd) / 2 + 4 && Math.abs(l.y - y) < 48);
      // visibility i stället för hidden: skylten behåller sin bredd, och fokus flyttas inte av att en prick går bakom klotet
      a.skylt.style.visibility = dold && document.activeElement !== a.skylt ? 'hidden' : '';
      if (!dold) lagda.push({ x, y, bredd });
      a.skylt.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }
  globe.onFrame(rita, () => gar() && performance.now() - (forra ?? 0) >= BILD_MS);
  timeline.addEventListener('change', byt);
  store.subscribe(synka); // intervallet och jordens historia
  const lagen = new MutationObserver(synka); // turer, fokus, jämförelse, regionvy och Platt karta märks på sidan
  lagen.observe($('app'), { attributes: true, attributeFilter: ['class'] });
  lagen.observe($('flat-view'), { attributes: true, attributeFilter: ['hidden'] });
  reducerad.addEventListener('change', synka);
  $('settings').addEventListener('change', synka); // Lugn rörelse
  byt();
}
