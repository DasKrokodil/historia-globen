// "Länder och landskap här" (#1954, alternativ C): när konturerna syns (inzoomat, vanligt läge) står en rad med knappar för de platser
// med kort som ligger under mitten av vyn, och platsens namn ritas vid konturen (layers/places.js, labelIds). Det är upptäckten på
// kartan; Sök och följ → Länder och landskap (A) och Enter på globen är kvar som reservväg för tangentbord och skärmläsare.
// Knapparna är avsiktliga val och följer platsen direkt, utan väntan på ett dubbeltryck (konturens egen regel, 380 ms, ändras inte).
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
  const heading = document.createElement('span');
  heading.id = 'places-here-label';
  heading.className = 'places-here-label';
  box.setAttribute('aria-labelledby', heading.id);
  box.append(heading);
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

  function update() {
    const on = !!state.labels?.placeHints && !state.focus && app.places.allowed();
    if (!on) { if (!box.hidden) { box.hidden = true; key = ''; } if (layer.labelIds?.size) setLabels([]); return; }
    const { lon, lat } = app.places.centre();
    // Raden räknas också om när fler gränser har laddats (#4255), även om mitten står still
    const loaded = app.places.cards().reduce((n, p) => n + (p.boundary?.geometry ? 1 : 0), 0);
    if (!box.hidden && lastLon != null && loaded === lastLoaded && Math.abs(lon - lastLon) < MOVE_DEG && Math.abs(lat - lastLat) < MOVE_DEG) return;
    lastLon = lon; lastLat = lat; lastLoaded = loaded;
    app.places.loadVisible?.(); // gränserna för platserna i bild (#4255); raden räknas om när de har kommit (nästa varv)
    const list = placesHere(app.places.cards(), lon, lat);
    const next = list.map(p => p.id).join();
    if (next === key && !box.hidden) return;
    // En knapp med tangentbordsfokus byggs inte om medan globen driver: fokus ska inte hamna på sidan (listan räknas om när fokus lämnat raden)
    if (box.contains(document.activeElement)) { lastLon = null; return; }
    key = next;
    box.hidden = !list.length;
    render(list);
    setLabels(list.map(p => p.id));
  }

  function render(list) {
    heading.textContent = ui('placesHere.label');
    for (const el of [...box.querySelectorAll('button')]) el.remove();
    for (const p of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip-btn places-here-btn';
      // Den synliga texten säger vad knappen gör ("Följ Nya Zeeland"), och aria-label är samma text (WCAG 2.5.3)
      const text = ui('placesHere.follow', { place: t(p.name) });
      b.textContent = text;
      b.setAttribute('aria-label', text);
      b.addEventListener('click', () => app.places.follow(p));
      box.append(b);
    }
  }

  setInterval(() => { if (!document.hidden) update(); }, POLL_MS);
  return { update };
}
