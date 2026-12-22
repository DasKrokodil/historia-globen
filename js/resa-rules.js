// Tidsresenären (#472): spelreglerna. Alla historiska uppgifter räknas fram ur händelserna; här skrivs inga fakta.
// Testas i node (tests/resa.test.mjs).
import { region } from './model.js';
import { gapBetween, relationToYear, haversineKm } from './samtidighet.js';

export const regionOf = e => region(e.location.coordinates[1], e.location.coordinates[0]);
export const ageOf = (config, e) => config.ages.find(a => a.until == null || e.start <= a.until).id;

/** Resmålen: händelserna i config.stops som finns, syns och har en punkt. */
export const stopsOf = (config, byId, isVisible) => config.stops.map(id => byId[id])
  .filter(e => e && isVisible(e.review) && e.location?.type === 'Point');

const shuffle = (list, rnd) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Hände b ungefär samtidigt som a, på en annan världsdel? */
export const isMeanwhile = (config, a, b) => regionOf(a) !== regionOf(b)
  && relationToYear(b, a.start, config.meanwhileWindow) != null;

/** Hoppets pris: 1–4 efter avståndet i tid, +1 till en annan världsdel. Samtidigt på en annan världsdel kostar bara 1. */
export function cost(config, from, to) {
  if (isMeanwhile(config, from, to)) return 1;
  const gap = gapBetween(from, to);
  const time = gap <= config.meanwhileWindow ? 1 : gap <= 500 ? 2 : gap <= 2000 ? 3 : 4;
  return time + (regionOf(from) === regionOf(to) ? 0 : 1);
}

/** Stämplarna ur de besökta händelserna, och om resan får avslutas. */
export function passport(config, visited) {
  const regions = new Set(visited.map(regionOf));
  const ages = new Set(visited.map(e => ageOf(config, e)));
  return { regions, ages, full: regions.size >= config.goal.regions && ages.size >= config.goal.ages };
}

/**
 * Högst tre resmål från here: ett samtidigt (om det finns), ett som ger en ny stämpel och ett billigt.
 * Ger [{ event, cost, together }], även sådana resenären inte har råd med.
 */
export function destinations(config, stops, visited, here, rnd = Math.random) {
  const seen = new Set(visited.map(e => e.id));
  const pool = shuffle(stops.filter(e => !seen.has(e.id)), rnd);
  const { regions, ages } = passport(config, visited);
  const picked = [];
  const add = e => { if (e && !picked.includes(e)) picked.push(e); };
  add(pool.find(e => isMeanwhile(config, here, e)));
  add(pool.find(e => !regions.has(regionOf(e)) || !ages.has(ageOf(config, e))));
  add([...pool].sort((a, b) => cost(config, here, a) - cost(config, here, b)).find(e => !picked.includes(e)));
  for (const e of pool) { if (picked.length >= 3) break; add(e); }
  return shuffle(picked, rnd).map(event => ({ event, cost: cost(config, here, event), together: isMeanwhile(config, here, event) }));
}

/**
 * Jobbet på en plats. kind 'when': gissa tiden; kind 'meanwhile': vilken händelse hände ungefär samtidigt någon annanstans.
 * Udda besök frågar efter samtidighet när det går, annars tiden. Ger { kind, options: händelser, answer }.
 */
export function job(config, stops, here, turn, rnd = Math.random) {
  const others = shuffle(stops.filter(e => e.id !== here.id), rnd);
  // Tydligt fel: minst så många år bort (mer ju längre tillbaka, eftersom dateringarna blir grövre)
  const far = e => gapBetween(e, here) > Math.max(200, Math.abs(2000 - here.start) / 10);
  if (turn % 2 === 1) {
    const answer = others.find(e => isMeanwhile(config, here, e));
    const wrong = others.filter(far).slice(0, 2);
    if (answer && wrong.length === 2) return { kind: 'meanwhile', answer, options: shuffle([answer, ...wrong], rnd) };
  }
  const wrong = [];
  for (const e of others) {
    if (wrong.length === 3) break;
    if (far(e) && wrong.every(w => Math.abs(w.start - e.start) > 200)) wrong.push(e);
  }
  return { kind: 'when', answer: here, options: [here, ...wrong].sort((a, b) => a.start - b.start) };
}

/** Energin för ett svar: 3 för rätt, 1 för nära i tid (bara 'when'), annars 0. */
export function reward(q, choice) {
  if (choice.id === q.answer.id) return 3;
  const near = Math.max(200, Math.abs(2000 - q.answer.start) / 4);
  return q.kind === 'when' && Math.abs(choice.start - q.answer.start) <= near ? 1 : 0;
}

// ---------- Småspelen: man vet inte vilket jobb som väntar förrän man har landat ----------

export const GAMES = ['when', 'meanwhile', 'order', 'courier', 'puzzle', 'memory'];

/** Lottar nästa jobb, aldrig något av de två senaste. allowed: de spel som går att spela här. */
export function pickGame(history, allowed, rnd = Math.random) {
  const fresh = allowed.filter(k => !history.slice(-2).includes(k));
  const pool = fresh.length ? fresh : allowed;
  return pool[Math.floor(rnd() * pool.length)];
}

/** Arkivet: platsens händelse och två till, minst 300 år från varandra. options blandade, answer äldst först. */
export function orderSet(stops, here, rnd = Math.random) {
  const picked = [here];
  for (const e of shuffle(stops, rnd)) {
    if (picked.length === 3) break;
    if (picked.every(p => gapBetween(p, e) > 0 && Math.abs(p.start - e.start) >= 300)) picked.push(e);
  }
  if (picked.length < 3) return null;
  return { answer: [...picked].sort((a, b) => a.start - b.start), options: shuffle(picked, rnd) };
}

/** Kuriren: avståndet i km mellan trycket [lon, lat] och målet, och energin för det. */
export function courierResult(target, guess) {
  const km = haversineKm(target.location.coordinates, guess);
  return { km, points: km <= 800 ? 3 : km <= 2500 ? 1 : 0 };
}

/** Pusslets bitar i blandad ordning, aldrig färdigt från början. */
export function shuffledTiles(count, rnd = Math.random) {
  const tiles = shuffle([...Array(count).keys()], rnd);
  return tiles.every((v, i) => v === i) ? [...tiles.slice(1), tiles[0]] : tiles;
}

/** Fotografen: två platser till med bild, ur andra världsdelar när det går. */
export function memorySet(stops, here, rnd = Math.random) {
  const others = shuffle(stops.filter(e => e.id !== here.id && e.image), rnd);
  others.sort((a, b) => (regionOf(a) === regionOf(here)) - (regionOf(b) === regionOf(here)));
  return here.image && others.length >= 2 ? [here, ...others.slice(0, 2)] : null;
}
