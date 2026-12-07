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

/** Landskap med högst så här många händelser pausar vid alla (beslut 2026-11-27, #1847; alternativ A i #2453). */
export const ALL_STOPS_MAX = 9;

/** Glesa platsfokus: följ alla händelser när det finns färre än tolv. */
export const SPARSE_PLACE_EVENT_LIMIT = 12;

export function sparsePlaceEvents(placeEvents = []) {
  if (placeEvents.length < 2 || placeEvents.length >= SPARSE_PLACE_EVENT_LIMIT) return null;
  return [...placeEvents].sort((a, b) => a.start - b.start || (a.end ?? a.start) - (b.end ?? b.start));
}

/**
 * Stoppen när man följer en plats (#2453). Ett litet landskap (högst nio händelser) pausar vid alla sina händelser: en `major`
 * där kommer från Sveriges lista, inte från landskapet självt, och ska inte göra den till landskapets enda stopp (Södermanland,
 * Småland, Bohuslän). Andra platser och större landskap (Skåne, Uppland) väljer de viktiga som förut, via themeStops().
 */
export function placeStops(place, placeEvents = []) {
  if (place?.type === 'landskap' && placeEvents.length <= ALL_STOPS_MAX) {
    return [...placeEvents].sort((a, b) => a.start - b.start || (a.end ?? a.start) - (b.end ?? b.start));
  }
  return themeStops(placeEvents);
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
