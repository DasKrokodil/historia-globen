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

export const GAMES = ['when', 'meanwhile', 'order', 'courier', 'puzzle', 'memory', 'oldest', 'dig', 'vault', 'ear', 'quote', 'rumor'];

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

/** Kan spelet spelas här? Frågas före lottningen, så att rubriken, årtalet och spelet alltid stämmer överens. */
export function canPlay(config, stops, here, kind) {
  if (kind === 'meanwhile') return job(config, stops, here, 1).kind === 'meanwhile';
  if (kind === 'puzzle') return !!here.image;
  if (kind === 'dig') return stops.some(e => e.id !== here.id && e.image);
  if (kind === 'memory') return !!memorySet(stops, here);
  return true;
}

/** Språkets huvudkod: zh-Hant → zh, rm-sursilv → rm. */
export const baseLang = code => code.split('-')[0];

/** Rätt språk och tre andra ur listan, blandade. */
export function languageOptions(answer, list, rnd = Math.random) {
  const wrong = shuffle([...new Set(list.map(baseLang))].filter(l => l !== baseLang(answer)), rnd).slice(0, 3);
  return shuffle([baseLang(answer), ...wrong], rnd);
}

// ---------- Ljusarkivet: smuggla ut dokumentet förbi strålarna. Turordning, inga reflexer. ----------

export const VAULT = { cols: 5, rows: 6, start: 27, goal: 2, walls: 4, beams: 4 };
const MOVES = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];

/** Lyser rutan efter drag nummer t? */
export const isLit = (vault, cell, t) => vault.beams.some(b => b.cells.includes(cell) && (t + b.offset) % b.period === 0);

/** Rutan man hamnar i med steget [dx, dy], eller null vid vägg eller kant. */
export function vaultStep(vault, cell, [dx, dy]) {
  const x = cell % VAULT.cols + dx, y = Math.floor(cell / VAULT.cols) + dy;
  const next = y * VAULT.cols + x;
  return x >= 0 && x < VAULT.cols && y >= 0 && y < VAULT.rows && !vault.walls.includes(next) ? next : null;
}

/** Minsta antalet drag (att stå kvar räknas) till målet utan att träffas, eller null. Perioderna 2 och 3 går jämnt upp i 6. */
export function vaultPar(vault) {
  let front = [VAULT.start];
  const seen = new Set([`${VAULT.start}:0`]);
  for (let t = 1; front.length; t++) {
    const next = [];
    for (const cell of front) for (const move of MOVES) {
      const to = vaultStep(vault, cell, move);
      if (to == null || isLit(vault, to, t) || seen.has(`${to}:${t % 6}`)) continue;
      if (to === VAULT.goal) return t;
      seen.add(`${to}:${t % 6}`);
      next.push(to);
    }
    front = next;
  }
  return null;
}

/** En lottad, lösbar labyrint. */
export function makeVault(rnd = Math.random) {
  const { cols, rows, start, goal } = VAULT;
  for (;;) {
    const walls = shuffle([...Array(cols * rows).keys()].filter(c => c !== start && c !== goal), rnd).slice(0, VAULT.walls);
    const beams = shuffle([...Array(rows - 2).keys()].map(y => y + 1), rnd).concat(2).slice(0, VAULT.beams).map(y => {
      const from = Math.floor(rnd() * 2);
      return { cells: [0, 1, 2, 3].map(i => y * cols + from + i).filter(c => !walls.includes(c)), period: 2 + Math.floor(rnd() * 2), offset: Math.floor(rnd() * 3) };
    });
    const vault = { walls, beams };
    const par = vaultPar(vault);
    if (par >= 6) return { ...vault, par };
  }
}

// ---------- Temajobben: en roll, en briefing, två frågor och ett småspel ----------

/** Teman som har minst ett spel som går att spela. playable: (spel) => sant eller falskt. */
export const themesFor = (themes, playable) => themes.filter(theme => theme.games.some(playable));

/** Lottar tema (aldrig något av de två senaste) och ett av temats spel (helst inte det senast spelade). */
export function pickJob(themes, themeHistory, gameHistory, playable, rnd = Math.random) {
  const open = themesFor(themes, playable);
  const id = pickGame(themeHistory, open.map(t => t.id), rnd);
  const games = open.find(t => t.id === id).games.filter(playable);
  return { theme: id, game: pickGame(gameHistory, games, rnd) };
}

/** Fråga två: hände other före eller efter here? Minst 100 år isär, så att svaret inte hänger på osäkra årtal. */
export function beforeAfter(stops, here, previous, rnd = Math.random) {
  const apart = e => e && gapBetween(e, here) > 0 && Math.abs(e.start - here.start) >= 100;
  const other = apart(previous) ? previous : shuffle(stops, rnd).find(apart); // helst förra stoppet, så att resan hänger ihop
  return other ? { other, before: other.start < here.start } : null;
}

// ---------- Souvenirer och yrkesintyg: påhittade spelföremål, inga historiska påståenden ----------

/** Resans priser: varje souvenir får ett eget pris (1–6 mynt) i varje världsdel, så att det lönar sig att sälja på rätt plats. */
export function makePrices(items, regions, rnd = Math.random) {
  return Object.fromEntries(items.map(item => {
    const prices = shuffle([1, 2, 3, 4, 5, 6], rnd);
    return [item, Object.fromEntries(regions.map((r, i) => [r, prices[i % prices.length]]))];
  }));
}

/** Dagens vara på marknaden: en av dem som är billiga (högst 3 mynt) här, annars den billigaste. */
export function offerIn(prices, region, rnd = Math.random) {
  const items = shuffle(Object.keys(prices), rnd).sort((a, b) => prices[a][region] - prices[b][region]);
  const cheap = items.filter(i => prices[i][region] <= 3);
  return cheap.length ? cheap[Math.floor(rnd() * cheap.length)] : items[0];
}

/** Har man intyg i rollen? wins: antal lyckade småspel per tema. */
export const hasCertificate = (config, wins, theme) => (wins[theme] ?? 0) >= config.certificateAt;

// ---------- Gissa året själv, nattlogi, poäng ----------

const MAX_AGO = 13000; // reglagets vänstra ände: så många år före nu

/** Reglaget 0–1000 till ett år. Logaritmiskt, så att de senaste århundradena går att ställa noga. */
export const yearFromSlider = (position, now) => now - Math.round(MAX_AGO ** ((1000 - position) / 1000));
export const sliderFromYear = (year, now) => Math.round(1000 * (1 - Math.log(Math.min(MAX_AGO, Math.max(1, now - year))) / Math.log(MAX_AGO)));

/** Hur många år fel gissningen är: 0 inom händelsens tid. */
export const guessMiss = (e, year) => Math.max(0, e.start - year, year - (e.end ?? e.start));

/** 3, 2, 1 eller 0 efter hur nära gissningen ligger. Marginalen växer med åldern, eftersom dateringarna blir grövre. */
export function guessPoints(e, year, now) {
  const miss = guessMiss(e, year);
  const margin = Math.max(25, (now - e.start) * 0.1);
  return miss <= margin * 0.4 ? 3 : miss <= margin ? 2 : miss <= margin * 3 ? 1 : 0;
}

/** Natten i ladan: ibland tar en tidstjuv mynt. Ger antalet tagna mynt. */
export const barnNight = (coins, config, rnd = Math.random) => (rnd() < config.thiefRisk ? Math.min(coins, config.thiefTakes) : 0);

/** Resans poäng, när man är hemma. */
export const tripScore = ({ parts, guessed, finale, coins, stamps, hops }) =>
  Math.max(0, parts * 50 + guessed * 20 + finale * 25 + coins * 5 + stamps * 10 - hops * 5);

/** Topplistan med den nya resan inlagd: högst fem, bäst först. */
export const addToTop = (top, entry) => [...top, entry].sort((a, b) => b.score - a.score).slice(0, 5);

/** Hemresans sista uppgift: upp till fyra händelser ur resan, minst 100 år isär, blandade och i rätt ordning. */
export function finaleSet(visited, rnd = Math.random) {
  const picked = [];
  for (const e of shuffle(visited, rnd)) {
    if (picked.length < 4 && picked.every(p => Math.abs(p.start - e.start) >= 100)) picked.push(e);
  }
  return picked.length < 2 ? null : { answer: [...picked].sort((a, b) => a.start - b.start), options: shuffle(picked, rnd) };
}

/** Vad som saknas för hemresan: maskindelar, världsdelar och tidsåldrar (0 = klart). */
export function missingForHome(config, visited, parts) {
  const { regions, ages } = passport(config, visited);
  return { parts: Math.max(0, config.partsNeeded - parts), regions: Math.max(0, config.goal.regions - regions.size), ages: Math.max(0, config.goal.ages - ages.size) };
}

/** Världsdelen där souveniren säljs dyrast. */
export const bestRegion = (prices, item) => Object.keys(prices[item]).reduce((a, b) => (prices[item][b] > prices[item][a] ? b : a));

/** Går en nedgrävd sak att hämta? Kräver ett obesökt resmål i samma världsdel tillräckligt mycket senare. */
export const canBury = (config, stops, visited, here) => stops.some(e => !visited.includes(e)
  && regionOf(e) === regionOf(here) && e.start >= here.start + config.capsuleYears);

/** Vem är äldst: upp till tre par händelser, minst 200 år isär, ingen händelse två gånger. */
export function duelSet(stops, rounds = 3, rnd = Math.random) {
  const pool = shuffle(stops, rnd);
  const pairs = [];
  while (pairs.length < rounds && pool.length > 1) {
    const a = pool.shift();
    const i = pool.findIndex(b => gapBetween(a, b) > 0 && Math.abs(a.start - b.start) >= 200);
    if (i >= 0) pairs.push([a, ...pool.splice(i, 1)]);
  }
  return pairs;
}

/** Utgrävningen: bilden av en annan plats (helst obesökt), med fyra händelser att välja mellan. */
export function digSet(stops, visited, here, rnd = Math.random) {
  const others = shuffle(stops.filter(e => e.id !== here.id && e.image), rnd);
  const target = others.find(e => !visited.includes(e)) ?? others[0];
  return target ? { target, options: shuffle([target, ...others.filter(e => e !== target).slice(0, 3)], rnd) } : null;
}

/** Resans mål: kort eller lång, ur config.trips. */
export function tripConfig(config, id) {
  const { parts, regions, ages } = config.trips[id];
  return { ...config, partsNeeded: parts, goal: { regions, ages } };
}
