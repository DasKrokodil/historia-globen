// Vad betyder "samtidigt"? (#1311, docs/beslut/2026-11-13-definition-av-samtidigt.md)
//
// En regel för fun facts, quizet och Samtidighetsjakten, så att ordet betyder samma sak överallt:
// - samtidigt (together): händelserna pågår minst ett gemensamt år, räknat på start och slut (astronomiska år);
// - nära i tid (near): inget gemensamt år, men högst ett visst antal år isär. Antalet år står alltid med;
// - tidsavstånd (apart): längre isär än så. Fun facts av den sorten jämför avstånd i tid (Kleopatra).
// Hur många år "nära i tid" får vara står i datan, inte här: fun facts i data/funfacts.json (nearYears) och
// jakten i uppdraget (window i data/uppdrag.json). Avståndet räknas rakt av på astronomiska år, som i panelen
// (beslut 2026-11-09), så 1903 och 1904 ligger 1 år isär även om det bara skiljer 26 dagar.
// Filen har inga importer och delas av sidan och testerna (tests/samtidighet.test.mjs).

export const RELATIONS = ['together', 'near', 'apart'];

/** Avståndet i år mellan två spann (0 när de har ett gemensamt år). */
export const gapBetween = (x, y) => Math.max(0, x.start - y.end, y.start - x.end);

/**
 * Avståndet i år för en grupp händelser: senaste start minus tidigaste slut, och 0 när alla har ett gemensamt år.
 * För två händelser är det samma sak som gapBetween.
 */
export function spread(events) {
  if (!events?.length) return 0;
  const latestStart = Math.max(...events.map(e => e.start));
  const earliestEnd = Math.min(...events.map(e => e.end));
  return Math.max(0, latestStart - earliestEnd);
}

/** Pågår alla händelserna minst ett gemensamt år? */
export const together = events => events.length > 0 && spread(events) === 0;

/**
 * Hur många år "nära i tid" får vara, ur tabellen near i data/funfacts.json: [{ until, years }, …, { years }].
 * Raden väljs efter året där avståndet börjar (det tidigaste slutet): den första raden vars until (astronomiskt år)
 * är minst det året, annars den sista raden utan until. Före vår tideräkning är dateringarna grövre (beslutet #1311).
 */
export function nearLimit(table, year) {
  for (const row of table ?? []) if (row.until == null || year <= row.until) return row.years;
  return 0;
}

/**
 * Relationen i tid mellan händelserna: 'together', 'near' (högst nearLimit år isär) eller 'apart'.
 * table är tabellen near ur datan (data/funfacts.json).
 */
export function relation(events, table) {
  const gap = spread(events);
  if (gap === 0) return 'together';
  const from = Math.min(...events.map(e => e.end));
  return gap <= nearLimit(table, from) ? 'near' : 'apart';
}

/** Relationen mellan en händelse och ett år, med window år för "nära i tid" (jakten), eller null när den ligger längre bort. */
export function relationToYear(e, year, window) {
  const gap = gapBetween(e, { start: year, end: year });
  if (gap === 0) return 'together';
  return gap <= window ? 'near' : null;
}

/** Är händelsens tid ungefärlig? (edtf med ~, ?, % eller okända siffror u och X, eller precision grövre än år) */
export const isApprox = e => /[~?%uX]/.test(e.edtf ?? '') || !(e.precision >= 9);

/**
 * Avståndet för visning: exakt när båda årtalen är säkra, annars avrundat till närmaste tiotal (och skrivet med "cirka").
 * Under 10 år avrundas inte, så att "cirka 3 år" aldrig blir "cirka 0 år".
 */
export const roundGap = (n, approx) => (approx && n >= 10 ? Math.round(n / 10) * 10 : n);

/**
 * Det som Samtidigt-kortet visar om en fun fact: { relation, years, approx }. years är avståndet avrundat för
 * visning (bara för 'near'); approx är sant när något av årtalen är ungefärligt.
 */
export function funfactTiming(funfact, byId) {
  const events = (funfact.events ?? []).map(id => byId[id]).filter(Boolean);
  const approx = events.some(isApprox);
  const rel = funfact.relation ?? null;
  return { relation: rel, years: rel === 'near' ? roundGap(spread(events), approx) : null, approx };
}

// ---------- Dubbelspåret i Visste du?-kortet (#4222) ----------
// Allt nedan räknas ur händelsernas start och slut med reglerna ovan. Inga årtal står i koden, och inga texter: kortet skriver orden.

/** Händelsens spann i astronomiska år; en händelse utan slut är ett enda år. */
export const spanOf = e => ({ start: e.start, end: Number.isFinite(e.end) ? e.end : e.start });

/** Åren där alla händelserna pågår samtidigt ({ start, end }), eller null när de inte har något gemensamt år. */
export function overlapOf(events) {
  if (!events?.length) return null;
  const spans = events.map(spanOf);
  const start = Math.max(...spans.map(s => s.start)), end = Math.min(...spans.map(s => s.end));
  return start <= end ? { start, end } : null;
}

/** Ska bågen mellan två platser lysa vid det valda året? Bara när båda händelserna pågår då (samma regel som "samtidigt"). */
export function arcLit(a, b, year) {
  const ov = overlapOf([a, b]);
  return Number.isFinite(year) && !!ov && ov.start <= year && year <= ov.end;
}

/**
 * Den stora siffran: { years, approx } för fun facts som är "nära i tid" eller "tidsavstånd" (avståndet i år, rundat och med
 * approx när något årtal är ungefärligt, så att kortet skriver "cirka"), annars null. För "samtidigt" finns ingen siffra:
 * ett gemensamt år säger ingenting om hur mycket, och spåret visar överlappet.
 */
export function gapFigure(funfact, byId) {
  const events = (funfact.events ?? []).map(id => byId[id]).filter(Boolean);
  if (events.length < 2 || (funfact.relation !== 'near' && funfact.relation !== 'apart')) return null;
  const approx = events.some(isApprox);
  return { years: roundGap(spread(events), approx), approx };
}

/**
 * Spårets mått i procent av bredden: skalan går från första start till sista slut, med lite luft, och beror inte på det visade
 * året (spåret ska stå still medan året ändras). Ger { lo, hi, bars: [{ left, width }], overlap: { left, width } | null, now }
 * där now är året på skalan (0-100, hålls inom kanten).
 */
export function rulerLayout(events, year) {
  const spans = events.map(spanOf);
  let lo = Math.min(...spans.map(s => s.start)), hi = Math.max(...spans.map(s => s.end));
  const pad = Math.max(1, Math.round((hi - lo) * 0.06));
  lo -= pad; hi += pad;
  const pct = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  const bar = s => ({ left: pct(s.start), width: Math.max(0, pct(s.end) - pct(s.start)) });
  const ov = overlapOf(events);
  return { lo, hi, bars: spans.map(bar), overlap: ov ? bar(ov) : null, now: Number.isFinite(year) ? pct(year) : null };
}

/**
 * Det händelserna på ett Visste du?-kort har gemensamt i tid (#5678): överlappet { start, end, approx } i astronomiska år, eller
 * null. Bara fun facts med relationen 'together' och minst två händelser, alla kända; annars finns inget gemensamt att säga, och
 * raden visar inget år. approx är sant när något av årtalen är ungefärligt.
 */
export function commonTime(funfact, byId) {
  const ids = funfact?.events ?? [];
  const events = ids.map(id => byId[id]).filter(Boolean);
  if (funfact?.relation !== 'together' || events.length < 2 || events.length !== ids.length) return null;
  const overlap = overlapOf(events);
  return overlap && { ...overlap, approx: events.some(isApprox) };
}

// ---------- Avståndet mellan platserna i Visste du?-kortet (#4263) ----------
// Regeln kommer från historikern och geografen (kommentar i issuet): avståndet visas bara när det går att räkna ärligt.

/** Jordens medelradie i km och gränsen under vilken inget avstånd visas (samma stad eller trakt) respektive stegen vi avrundar till. */
export const EARTH_RADIUS_KM = 6371;
export const MIN_DISTANCE_KM = 100;
export const DISTANCE_STEP_KM = 100;

/** Storcirkelavståndet i km mellan två punkter (haversine), ur gradtal: [longitud, latitud] som i GeoJSON. Aldrig ur pixlar. */
export function haversineKm(a, b) {
  const rad = d => d * Math.PI / 180;
  const dLat = rad(b[1] - a[1]), dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Har händelsen en exakt punkt? Inte ett område (locationPrecision), inte en vid eller global händelse (scope) och inte ett krig. */
export const hasExactPoint = e => !!e && e.location?.type === 'Point' && Array.isArray(e.location.coordinates)
  && e.location.coordinates.every(Number.isFinite) && !e.locationPrecision && !e.scope && e.kind !== 'war';

/**
 * Avståndet mellan platserna för en fun fact: { km } avrundat till hela hundratal (visas med "cirka"), eller null när regeln inte
 * tillåter det: kortet ska ha exakt två händelser, båda med en exakt punkt, och avståndet ska vara minst 100 km.
 */
export function distanceFigure(funfact, byId) {
  const ids = funfact?.events ?? [];
  if (ids.length !== 2) return null;
  const [a, b] = ids.map(id => byId[id]);
  if (!hasExactPoint(a) || !hasExactPoint(b)) return null;
  const km = haversineKm(a.location.coordinates, b.location.coordinates);
  if (km < MIN_DISTANCE_KM) return null;
  return { km: Math.round(km / DISTANCE_STEP_KM) * DISTANCE_STEP_KM };
}
