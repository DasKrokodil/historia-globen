// Provläget Rymden (?prova=rymden, #60): rymdobjekten i data/rymd-banor.json som små lysande prickar på schematiska banor en bit ovanför
// klotet, från uppsändningsåret till slutåret. Kartbilden är oförändrad: ringarna och prickarna är 3D-objekt ovanpå klotet, som markörer
// och bågar (arkitekturbeslut 4), och namnskyltarna följer dem som i js/svarar.js. Skylten öppnar händelsen om uppsändningen.
// Ingen verklig position och ingen levande bandata: lutningen formar banan (samma kurva som lagret Banor runt jorden, js/orbit-track.js),
// omloppstiden styr farten objekten emellan, och alla ligger lika högt på bilden. Bildtexten i datan säger det. Webb (card-only) ritas aldrig.
// Lugn rörelse, prefers-reduced-motion och knappen Stanna banorna: allt står stilla. Platt karta har lagret Banor runt jorden i stället.
// Utan provläget hämtas inte ens modulen.
import { THREE, R, latLonToVec3 } from './globe.js';
import { loadOrbits, isVisibleReview, t } from './model.js';
import { activeAt, isDrawable, orbitPoint, shiftFor } from './orbit-track.js';
import { ui } from './i18n.js';

const HOJD = R * 1.14;      // samma höjd för alla: höjden över jorden är inte skalenlig
const MS_PER_MIN = 350;     // en minut i omloppstid är så här lång tid på skärmen: ISS går ett varv på cirka 33 sekunder
const PRICK_PX = 6, LINJE_PX = 1.2, STEG = 180;
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');

export async function createRymden(app) {
  const { $, data, globe, timeline, layers } = app;
  const doc = await loadOrbits();
  const ritade = doc.objects.filter(isDrawable);
  const alla = ritade.map((obj, i) => ({ obj, inc: obj.orbit.inclinationDeg.value, skift: shiftFor(i, ritade.length), varv: obj.orbit.periodMin.value * MS_PER_MIN, fas: i / ritade.length }))
    .filter(o => isVisibleReview(o.obj.review));
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  const skyltar = document.createElement('div');
  skyltar.id = 'prova-rymden'; skyltar.className = 'prova-namn-lager';
  $('labels').after(skyltar);
  let aktiva = [], tid = 0, forra = null, stoppad = false, pxNu = 0;
  const lugn = () => layers.calm || reducerad.matches;
  const synlig = () => $('flat-view').hidden && !globe.regionOpen;
  const hallen = () => !!skyltar.querySelector(':hover, :focus-visible'); // en skylt som ska tryckas på får inte glida undan
  const gar = () => aktiva.length > 0 && !stoppad && !lugn() && synlig();

  // ---------- Raden i provmärkningen: bildtexten och Stanna banorna ----------
  const info = document.createElement('span');
  info.className = 'prova-figur-info';
  info.textContent = ui('prova.rymden.note');
  const stopp = document.createElement('button');
  stopp.type = 'button'; stopp.id = 'prova-banor-stopp'; stopp.className = 'link-btn';
  stopp.addEventListener('click', () => { stoppad = !stoppad; knapp(); globe.invalidate(); });
  $('prova-note')?.append(info, stopp);
  function knapp() {
    info.hidden = !aktiva.length;
    stopp.hidden = !aktiva.length || lugn();
    stopp.textContent = ui(stoppad ? 'prova.rymden.start' : 'prova.rymden.stop');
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
    if (event) { skylt.type = 'button'; skylt.addEventListener('click', () => app.select(event.id, false)); }
    skylt.className = 'prova-namn'; skylt.dataset.objekt = o.obj.id;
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
      globe.canvas.dataset.rymdobjekt = String(aktiva.length); // för proven
      globe.invalidate();
    }
    knapp();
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
    if (!aktiva.length) return;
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
        || (under !== globe.canvas && !under?.closest('#labels, #prova-rymden'))
        || lagda.some(l => Math.abs(l.x - x) < (l.bredd + bredd) / 2 + 4 && Math.abs(l.y - y) < 48);
      // visibility i stället för hidden: skylten behåller sin bredd, och fokus flyttas inte av att en prick går bakom klotet
      a.skylt.style.visibility = dold && document.activeElement !== a.skylt ? 'hidden' : '';
      if (!dold) lagda.push({ x, y, bredd });
      a.skylt.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }
  globe.onFrame(rita, gar);
  timeline.addEventListener('change', byt);
  reducerad.addEventListener('change', () => { knapp(); globe.invalidate(); });
  $('settings').addEventListener('change', () => { knapp(); globe.invalidate(); }); // Lugn rörelse
  byt();
}
