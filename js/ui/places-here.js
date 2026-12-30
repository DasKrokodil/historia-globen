// "Länder och landskap här" (#1954, alternativ C): när konturerna syns (inzoomat, vanligt läge) står en rad med knappar för de platser
// med kort som ligger under mitten av vyn, och platsens namn ritas vid konturen (layers/places.js, labelIds). Det är upptäckten på
// kartan; Sök och följ → Länder och landskap (A) och Enter på globen är kvar som reservväg för tangentbord och skärmläsare.
// Raden är hopfälld som standard (#5409): en liten knapp "Länder och landskap här (3)" fäller ut knapparna vid tryck (inget lagras). Ett tryck på
// "Följ X" startar inte Följ utan öppnar platsrutan (js/platsruta.js, #4767) med "Öppna X" och kryss, så att ett feltryck inte ändrar vy eller år.
import { inGeometry } from '../place-geo.js';
import { ui } from '../i18n.js';
import { t } from '../model.js';

/** Högst så många knappar i raden (ett land och några landskap i bild). */
export const HERE_MAX = 4;
/** Hur långt mitten ska ha flyttat sig (grader) innan raden räknas om. */
const MOVE_DEG = 0.05;
const POLL_MS = 250;

/**
 * Platserna med kort vars gräns innehåller punkten, de minsta (landskap) först, högst `max`. Rent urval utan webbläsare, för prov.
 * Bara dagens gräns räknas, som vid ett tryck (placeAt), och bara platser vars gräns har laddats (#4255).
 */
export function placesHere(cards, lon, lat, max = HERE_MAX) {
  if (lon == null || lat == null) return [];
  const area = p => {
    const g = p.boundary.geometry;
    let w = Infinity, e = -Infinity, s = Infinity, n = -Infinity;
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) for (const [x, y] of poly[0]) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); }
    return (e - w) * (n - s);
  };
  return cards.filter(p => p.boundary?.geometry && inGeometry(p.boundary.geometry, lon, lat))
    .map(p => ({ p, a: area(p) })).sort((x, y) => x.a - y.a).slice(0, max).map(x => x.p);
}

export function createPlacesHere(app) {
  const { state, registry } = app;
  const layer = registry.get('places');
  const box = document.createElement('div');
  box.id = 'places-here';
  box.className = 'places-here';
  box.setAttribute('role', 'group');
  box.hidden = true;
  const toggle = document.createElement('button');
  toggle.id = 'places-here-toggle';
  toggle.type = 'button';
  toggle.className = 'places-here-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'places-here-list');
  const list = document.createElement('div');
  list.id = 'places-here-list';
  list.className = 'places-here-list';
  list.hidden = true;
  box.setAttribute('aria-labelledby', toggle.id);
  box.append(toggle, list);
  let open = false, shown = [];
  const setOpen = on => { open = on; list.hidden = !on; toggle.setAttribute('aria-expanded', String(on)); };
  toggle.addEventListener('click', () => setOpen(!open));
  // Ett drag på kartan är ett annat ärende: raden viks ihop. Escape i raden gör detsamma och fokus går till knappen
  for (const c of [app.globe?.canvas, app.flatMap?.canvas]) c?.addEventListener('pointerdown', () => setOpen(false), { passive: true });
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); toggle.focus(); } });
  // Direkt efter rubrikfältet i DOM, så att tabbordningen följer det som syns uppe till vänster (och inte hamnar efter tidslinjen)
  const masthead = document.querySelector('header.masthead');
  if (masthead) masthead.after(box); else document.body.append(box);

  let key = '', lastLon = null, lastLat = null, lastLoaded = 0;

  function setLabels(ids) {
    const next = new Set(ids), same = next.size === layer.labelIds?.size && [...next].every(id => layer.labelIds.has(id));
    if (same) return;
    layer.labelIds = next;
    app.refresh();
  }

  // Rutan får inte ligga över rubrikfältets rader (#5408): under dess uppmätta underkant, men aldrig högre upp än stilmallen säger
  function underRubrikfaltet() {
    box.style.top = '';
    if (!masthead || box.hidden) return;
    const botten = masthead.getBoundingClientRect().bottom;
    const lag = botten + 6;
    if (lag > box.getBoundingClientRect().top && innerHeight > 480 && lag < innerHeight * 0.6) box.style.top = `${Math.ceil(lag)}px`;
  }
  addEventListener('resize', underRubrikfaltet);

  function update() {
    const on = !!state.labels?.placeHints && !state.focus && app.places.allowed();
    if (!on) { if (!box.hidden) { box.hidden = true; key = ''; setOpen(false); } if (layer.labelIds?.size) setLabels([]); return; }
    const { lon, lat } = app.places.centre();
    // Raden räknas också om när fler gränser har laddats (#4255), även om mitten står still
    const loaded = app.places.cards().reduce((n, p) => n + (p.boundary?.geometry ? 1 : 0), 0);
    if (!box.hidden && lastLon != null && loaded === lastLoaded && Math.abs(lon - lastLon) < MOVE_DEG && Math.abs(lat - lastLat) < MOVE_DEG) return;
    lastLon = lon; lastLat = lat; lastLoaded = loaded;
    app.places.loadVisible?.(); // gränserna för platserna i bild (#4255); raden räknas om när de har kommit (nästa varv)
    const found = placesHere(app.places.cards(), lon, lat);
    const next = found.map(p => p.id).join();
    if (next === key && !box.hidden) return;
    // En knapp med tangentbordsfokus byggs inte om medan globen driver: fokus ska inte hamna på sidan (listan räknas om när fokus lämnat raden)
    if (box.contains(document.activeElement)) { lastLon = null; return; }
    key = next;
    box.hidden = !found.length;
    if (box.hidden) setOpen(false);
    render(found);
    underRubrikfaltet();
    setLabels(found.map(p => p.id));
  }

  function render(found) {
    shown = found;
    toggle.textContent = `${ui('placesHere.label')} (${found.length})`;
    list.replaceChildren();
    for (const p of found) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip-btn places-here-btn';
      b.dataset.platsId = p.id;
      // Den synliga texten säger vad knappen gör ("Följ Nya Zeeland"), och aria-label är samma text (WCAG 2.5.3)
      const text = ui('placesHere.follow', { place: t(p.name) });
      b.textContent = text;
      b.setAttribute('aria-label', text);
      // Ett drag som börjar på knappen är inget val (pekaren har flyttat sig mer än en fingerbredd)
      let x0 = 0, y0 = 0, drog = false;
      b.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; drog = false; });
      b.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) drog = true; });
      b.addEventListener('click', () => { if (drog) { drog = false; return; } app.places.openFor(p, toggle); });
      list.append(b);
    }
  }

  setInterval(() => { if (!document.hidden) { update(); if (!box.hidden) underRubrikfaltet(); } }, POLL_MS);
  return { update };
}
