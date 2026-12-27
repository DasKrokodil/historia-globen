// Stoppen när man följer en plats eller ett tema (#1255, #1620), utan webbläsare så att testerna kan använda dem.
// playback.js visar stoppen och äger kön; här finns bara urvalet.

/**
 * Platsens eller temats stopp: händelserna med top eller major, annars alla, i tidsordning. Samma startår: den som slutar
 * först kommer först, så att en händelse det året (trohetseden i Malmö 1658) visas före en process som började då
 * (försvenskningen av Skåne 1658–1719); annars datans ordning.
 */
export function themeStops(themeEvents = []) {
  const evs = [...themeEvents].sort((a, b) => a.start - b.start || (a.end ?? a.start) - (b.end ?? b.start));
  const important = evs.filter(e => e.top || e.major);
  return important.length ? important : evs;
}

/**
 * Ett temas händelser som hållplatser (#3650, beslut 2026-12-14): varje händelse är en hållplats, i tidsordning, utan gräns och utan
 * top/major. Spela hoppar mellan dem (som i en gles plats) och Spola tiden pausar vid var och en. Tomt tema: null.
 */
export function themeSequence(themeEvents = []) {
  if (!themeEvents.length) return null;
  return [...themeEvents].sort((a, b) => a.start - b.start || (a.end ?? a.start) - (b.end ?? b.start));
}

/** Landskap med högst så här många händelser pausar vid alla (beslut 2026-11-27, #1847; alternativ A i #2453). */
export const ALL_STOPS_MAX = 9;

/** Glesa platsfokus: följ alla händelser när det finns färre än tolv. */
export const SPARSE_PLACE_EVENT_LIMIT = 12;

// Gränsen beror också på hur utspridda händelserna är i tid (#4577): en plats med högst så här många händelser och färre än en
// per århundrade mellan den första och den sista räknas som gles, så att den inte tappar stegknapparna när datan växer.
export const SPARSE_PLACE_SPREAD_LIMIT = 20;

/** Platsens alla händelser i tidsordning när platsen är gles (minst två), annars null. */
export function sparsePlaceEvents(placeEvents = []) {
  const n = placeEvents.length;
  if (n < 2 || n > SPARSE_PLACE_SPREAD_LIMIT) return null;
  const sorted = [...placeEvents].sort((a, b) => a.start - b.start || (a.end ?? a.start) - (b.end ?? b.start));
  if (n >= SPARSE_PLACE_EVENT_LIMIT && n >= (sorted.at(-1).start - sorted[0].start) / 100) return null;
  return sorted;
}

/**
 * Stoppen när man följer en plats (#2453). Ett litet landskap (högst nio händelser) pausar vid alla sina händelser: en `major`
 * där kommer från Sveriges lista, inte från landskapet självt, och ska inte göra den till landskapets enda stopp (Södermanland,
 * Småland, Bohuslän). Andra platser och större landskap (Skåne, Uppland) väljer de viktiga som förut, via themeStops(), men
 * med högst tre krig bland pauserna (#2714).
 */
export function placeStops(place, placeEvents = []) {
  if (place?.localStops?.length) {
    const ids = new Set(place.localStops);
    return capWarStops(themeSequence(placeEvents.filter(e => ids.has(e.id))) ?? []);
  }
  if (place?.type === 'landskap' && placeEvents.length <= ALL_STOPS_MAX) {
    return [...placeEvents].sort((a, b) => a.start - b.start || (a.end ?? a.start) - (b.end ?? b.start));
  }
  return capWarStops(themeStops(placeEvents));
}

/** Högst så här många av en plats pauser får vara krig (beslut 2026-12-07, #2714). */
export const WAR_STOPS_MAX = 3;

/** Hur stark krigets markering är: `top` och `major` (krigets viktigaste) före bara `top`, före bara `major`. */
const warRank = e => (e.top ? 2 : 0) + (e.major ? 1 : 0);

/**
 * Krigens `top` och `major` är satta för krigets egen vy och får inte ta över platsens pauser (#2714: Kina och Indien hade
 * fem respektive sex krig bland nio pauser). Har platsen fler än tre krig bland sina markerade händelser pausar den bara vid
 * de tre starkast markerade (`top` och `major` före `top` före `major`, därefter tidigast); platsens övriga pauser rörs inte.
 * Omarkerade händelser (reserven när ingen är markerad) och platser med högst tre krig påverkas inte. Krigets egen vy,
 * kartan och tidslinjen läser inte den här funktionen.
 */
function capWarStops(stops) {
  const isWar = e => e.category === 'krig' && (e.top || e.major);
  const wars = stops.filter(isWar);
  if (wars.length <= WAR_STOPS_MAX) return stops;
  const keep = new Set([...wars].sort((a, b) => warRank(b) - warRank(a) || a.start - b.start).slice(0, WAR_STOPS_MAX));
  return stops.filter(e => !isWar(e) || keep.has(e));
}

/** Nyckeln som ett visat stopp sparas under (skild från krigens och resornas). */
export const themeKey = e => 't:' + e.id;

/**
 * Stoppen som tiden passerade i ett steg och som inte har visats, i tidsordning. Alla kommer med, också flera samma år
 * (trohetseden och försvenskningen i Skåne 1658): den första visas nu och resten köas till nästa Fortsätt (#1620).
 */
export function passedThemeStops(stops, shown, passed) {
  return stops.filter(e => !shown.has(themeKey(e)) && passed(e.start));
}

/**
 * Var första Spela börjar i en gles plats (beslut 2026-12-13, #3563): vid platsens första händelse när ingen av platsens händelser har visats,
 * året fortfarande står där följningen började (startYear, inte flyttat för hand) och den första händelsen ligger före året. Annars null, och
 * Spela går som förut till nästa händelse från året. Utan regeln hoppade första Spela i Kazakstan (följd från 1325) över Botaifolket och Guldmannen.
 * events: platsens händelser i tidsordning (sparsePlaceEvents), shown: nycklarna för visade stopp (themeKey), untouched: året har inte flyttats för hand.
 */
export function firstPlaceStop(events, { year, startYear, shown = new Set(), untouched = true } = {}) {
  if (!untouched || !events?.length || year !== startYear || !(events[0].start < year)) return null;
  return events.some(e => shown.has(themeKey(e))) ? null : events[0];
}
