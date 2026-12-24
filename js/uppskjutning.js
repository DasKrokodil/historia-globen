// Uppskjutningar (#454, #4670): händelser med typen launch i data/moments.json har knappen Spela ögonblick, och utöver ringen på kartan
// (js/layers/moments.js) lyfter en liten raket med ett ljusspår från uppskjutningsplatsen. Raketen är en enkel form byggd i koden, alltså
// en illustration, och färdvägen är densamma för alla. 3D-objekt ovanpå klotet (arkitekturbeslut 4); Platt karta visar bara ringen.
// Lugn rörelse och prefers-reduced-motion: bara den stilla markeringen. Valet Rymdobjekt i rörelse i Lager döljer även raketen.
import { THREE, R, latLonToVec3 } from './globe.js';
import { loadMoments } from './model.js';
import { ui } from './i18n.js';

const RAKET_PX = 30, SPAR_PX = 1.6;
const STEG = 64, SIDOR = 5;
const VINKEL = 24 * Math.PI / 180; // hur långt längs klotet färden går
const HOJD = 0.2;                  // hur högt över klotet den slutar, i klotradier (inte skalenligt)
const smal = matchMedia('(max-width: 760px)');
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');

/** Raketen: +y är nosen, längden är 1. */
function byggRaket() {
  const raket = new THREE.Group();
  const del = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = 6; raket.add(m); };
  const vit = new THREE.MeshLambertMaterial({ color: 0xf1e3c0, emissive: 0x3a3426 }), massing = new THREE.MeshLambertMaterial({ color: 0xb98d44 });
  del(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 12), vit, 0);
  del(new THREE.ConeGeometry(0.11, 0.24, 12), massing, 0.395);
  del(new THREE.BoxGeometry(0.42, 0.16, 0.03), massing, -0.22);
  del(new THREE.BoxGeometry(0.03, 0.16, 0.42), massing, -0.22);
  const eld = new THREE.ConeGeometry(0.09, 0.34, 10); eld.rotateX(Math.PI);
  del(eld, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9 }), -0.45);
  return raket;
}

export async function createUppskjutning(app) {
  const { $, data, globe, panel, registry } = app;
  const ogonblick = registry.get('moments');
  await loadMoments(); // lagret har då läst in filen (main.js väntar på samma löfte före den här modulen)
  const info = document.createElement('p');
  info.id = 'raket-note'; info.className = 'rymd-note'; info.hidden = true;
  info.textContent = ui('rymd.rocket');
  $('year-segment').after(info);
  let fard = null; // { grupp, raket, spar, vag }

  function stada() {
    if (!fard) return;
    fard.grupp.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    fard.grupp.removeFromParent();
    fard = null;
    delete globe.canvas.dataset.raket;
    globe.invalidate();
  }
  function starta(id) {
    stada();
    const [lon, lat] = ogonblick.at(id);
    const upp = latLonToVec3(lat, lon).normalize(), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), axel = upp.clone().cross(ost);
    // Först rakt upp, sedan allt mer åt sidan
    const punkt = f => upp.clone().applyAxisAngle(axel, VINKEL * f * f).multiplyScalar(R * (1.004 + HOJD * (1 - (1 - f) ** 2)));
    const vag = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => punkt(i / 23)));
    const spar = new THREE.Mesh(new THREE.TubeGeometry(vag, STEG, SPAR_PX * globe._pxWorld(), SIDOR), new THREE.MeshBasicMaterial({ color: 0xffe28c, transparent: true, opacity: 0.9, depthWrite: false }));
    spar.renderOrder = 5;
    const grupp = new THREE.Group(), raket = byggRaket();
    grupp.add(spar, raket);
    globe.group.add(grupp);
    fard = { grupp, raket, spar, vag };
    globe.canvas.dataset.raket = id; // för proven
    globe.invalidate();
  }
  const forut = ogonblick.onChange;
  ogonblick.onChange = lage => {
    forut(lage);
    const id = ogonblick.eventId, post = ogonblick.items.get(id);
    const raket = post?.type === 'launch' && lage === 'playing' && !reducerad.matches && (app.rymdPa?.() ?? true) && $('flat-view').hidden;
    info.hidden = !raket;
    if (raket) {
      // Som Visa på globen: faktarutan fälls ned, annars täcker den raketen. Kameran går till uppskjutningsplatsen.
      if (smal.matches) panel.onShowPlace?.({ ...data.byId[id], location: data.byId[post.from ?? id].location });
      starta(id);
    } else stada();
  };
  app.stoppaRaket = () => { info.hidden = true; stada(); }; // valet i Lager stängs av medan raketen flyger (js/rymden.js)
  globe.onFrame(() => {
    if (!fard) return;
    const p = ogonblick.progress(), f = 1 - (1 - p) ** 1.5;
    fard.raket.position.copy(fard.vag.getPoint(f));
    fard.raket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fard.vag.getTangent(f));
    fard.raket.scale.setScalar(RAKET_PX * globe._pxWorld());
    fard.spar.geometry.setDrawRange(0, Math.floor(f * STEG) * SIDOR * 6);
    const syns = Math.min(1, (1 - p) / 0.2); // tonar ut på slutet
    fard.spar.material.opacity = 0.9 * syns;
    for (const m of fard.raket.children) { m.material.transparent = true; m.material.opacity = syns; }
  }, () => !!fard);
  ogonblick.onToggle(); // en faktaruta som redan är öppen får knappen
}
