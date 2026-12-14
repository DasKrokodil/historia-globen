// Händelser som gäller hela jorden (#3386, beslut 2026-12-11, docs/beslut/2026-12-11-globala-handelser.md).
// En global händelse har `scope: "global"` och ingen plats (inget location, place eller locationPrecision). Den ritas aldrig som
// markör på klotet eller i Platt vy. model.js lägger den i en egen lista (data.globalEvents) och håller den utanför data.events,
// så att allt som räknar med en punkt (markörer, klustring, regionvy, platser, Samtidigt-listans världsdelar) slipper den.
// Rutan Hela jorden (js/ui/global-box.js) visar de globala händelser som gäller för året eller intervallet.
// Filen har inga importer och testas i node (tests/global-events.test.mjs).

export const GLOBAL_SCOPE = 'global';

/** Gäller händelsen hela jorden? */
export const isGlobal = e => e?.scope === GLOBAL_SCOPE;

/** Har händelsen en punkt att rita på klotet? En global händelse har det aldrig. */
export const hasPoint = e => !isGlobal(e) && Array.isArray(e?.location?.coordinates) && e.location.coordinates.length >= 2;

/** Delar händelserna i { local, global }: de som har en plats och de som gäller hela jorden, i datans ordning. */
export function splitGlobal(events = []) {
  const local = [], global = [];
  for (const e of events) (isGlobal(e) ? global : local).push(e);
  return { local, global };
}

/**
 * De globala händelser som rutan Hela jorden ska visa, äldst först.
 * - year: det hela året. Händelsen visas när året ligger inom start–end ("när året stämmer"), inte i tidsfönstret runt året.
 * - range: tidsintervallet { from, to } (#755). Då visas händelser som överlappar intervallet.
 * - visible(review): får uppgiften visas (draft visas inte, isVisibleReview i model.js).
 * - focus: det man följer. Ett urval (tema, plats) med eventIds visar bara sina egna händelser; andra fokus (krig, rike, religion,
 *   resa) gäller en plats på jorden, och då visas rutan inte.
 * - filters (kategorierna som syns) och tag (vyns urval, till exempel oversikt) gäller som för markörerna; tags(e) ger händelsens taggar.
 * - eventsOn: lagret Händelser är på. Avslaget lager visar ingen ruta.
 */
export function globalEventsFor(events = [], { year, range = null, visible = () => true, focus = null, filters = null, tag = null, tags = () => [], eventsOn = true } = {}) {
  if (!eventsOn) return [];
  const ids = focus?.eventIds ?? null;
  if (focus && !ids) return [];
  return events.filter(e => {
    if (!isGlobal(e) || !visible(e.review)) return false;
    if (ids) { if (!ids.has(e.id)) return false; }
    else if ((filters && !filters.has(e.category)) || (tag && !tags(e).includes(tag))) return false;
    return range ? e.start <= range.to && e.end >= range.from : e.start <= year && e.end >= year;
  }).sort((a, b) => a.start - b.start || a.end - b.end || (a.id < b.id ? -1 : 1));
}
