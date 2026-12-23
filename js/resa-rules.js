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

export const GAMES = ['when', 'meanwhile', 'order', 'courier', 'puzzle', 'memory', 'oldest', 'dig', 'vault', 'ear', 'quote', 'rumor',
  'tracker', 'wherewhen', 'control'];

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
  if (kind === 'wherewhen') return stops.some(e => e.id !== here.id && e.image);
  if (kind === 'tracker') return stops.filter(e => e.id !== here.id && e.image).length >= 3;
  if (kind === 'control') return stops.some(e => certainlyOther(here, e));
  return true;
}

/** Språkets huvudkod: zh-Hant → zh, rm-sursilv → rm. */
export const baseLang = code => code.split('-')[0];

/** Rätt språk och tre andra ur listan, blandade. */
export function languageOptions(answer, list, rnd = Math.random) {
  const wrong = shuffle([...new Set(list.map(baseLang))].filter(l => l !== baseLang(answer)), rnd).slice(0, 3);
  return shuffle([baseLang(answer), ...wrong], rnd);
}

// ---------- Ljusarkivet: smyg förbi lampvakterna. Turordning, inga reflexer. ----------

// Fem gånger fem rutor: start nederst, dörren överst och en lampvakt i var och en av de tre raderna emellan.
export const VAULT = { cols: 5, rows: 5, start: 22, goal: 2, guardRows: [1, 2, 3] };
const MOVES = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
const CYCLE = 2 * (VAULT.cols - 1); // vakten går fram och tillbaka: så många drag tills den är tillbaka

/** Vaktens ruta efter drag nummer t. */
export function guardAt(guard, t) {
  const p = (guard.phase + t) % CYCLE;
  return guard.row * VAULT.cols + (p < VAULT.cols ? p : CYCLE - p);
}

/** Lyser rutan efter drag nummer t? */
export const isLit = (vault, cell, t) => vault.guards.some(g => guardAt(g, t) === cell);

/** Blir man sedd om man går till rutan i draget efter nummer t? Ljus både nu och i nästa läge gäller. */
export const vaultCaught = (vault, cell, t) => isLit(vault, cell, t) || isLit(vault, cell, t + 1);

/** Rutan man hamnar i med steget [dx, dy], eller null utanför brädet. */
export function vaultStep(cell, [dx, dy]) {
  const x = cell % VAULT.cols + dx, y = Math.floor(cell / VAULT.cols) + dy;
  return x >= 0 && x < VAULT.cols && y >= 0 && y < VAULT.rows ? y * VAULT.cols + x : null;
}

/** Minsta antalet drag (att stå kvar räknas) till dörren utan att bli sedd, eller null. */
export function vaultPar(vault) {
  let front = [VAULT.start];
  const seen = new Set([`${VAULT.start}:0`]);
  for (let t = 0; front.length; t++) {
    const next = [];
    for (const cell of front) for (const move of MOVES) {
      const to = vaultStep(cell, move);
      if (to == null || vaultCaught(vault, to, t) || seen.has(`${to}:${(t + 1) % CYCLE}`)) continue;
      if (to === VAULT.goal) return t + 1;
      seen.add(`${to}:${(t + 1) % CYCLE}`);
      next.push(to);
    }
    front = next;
  }
  return null;
}

/** Lottade vakter. Går alltid att klara, men inte genom att bara gå rakt upp. */
export function makeVault(rnd = Math.random) {
  for (;;) {
    const vault = { guards: VAULT.guardRows.map(row => ({ row, phase: Math.floor(rnd() * CYCLE) })) };
    const par = vaultPar(vault);
    if (par > VAULT.rows - 1) return { ...vault, par };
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

/** Skolläget: reglerna för en epok ur skolans indelning. En resa, inom en enda tidsålder. */
export function schoolConfig(config, period) {
  const { parts, regions, periods } = config.school;
  return { ...config, stops: periods[period], partsNeeded: parts, goal: { regions, ages: 1 } };
}

// ---------- Spåra tidstjuven, Var och när, Tidskontrollen och Extrajobbet ----------

const STOPWORDS = new Set(['the', 'and', 'for', 'von', 'der', 'die', 'das', 'den', 'des', 'und', 'och', 'det', 'les', 'aux', 'los', 'las', 'del', 'est', 'une', 'una']);
const wordsOf = text => text.toLocaleLowerCase().match(/\p{L}+/gu) ?? [];
/** Delar orden minst sex bokstäver i följd (pyramiderna – Cheopspyramiden)? */
const shareRun = (a, b) => {
  for (let i = 0; i + 6 <= a.length; i++) if (b.includes(a.slice(i, i + 6))) return true;
  return false;
};

/** Orden ur rubriken och platsnamnet, som en ledtråd aldrig får innehålla. */
export const secretWords = (...texts) => [...new Set(texts.flatMap(wordsOf))].filter(w => w.length >= 3 && !STOPWORDS.has(w));

/** Skulle ordet avslöja något av de hemliga orden? */
export const gives = (word, secrets) => {
  const w = word.toLocaleLowerCase();
  return secrets.some(k => w === k || (k.length >= 4 && w.includes(k)) || (w.length >= 4 && k.includes(w)) || shareRun(w, k));
};

/**
 * En mening ur sammanfattningen som ledtråd: den som kräver minst döljande, med rubrikens och platsens ord och alla
 * siffror utbytta mot ___. Inget nytt skrivs, texten är händelsens egen. null om inget går att använda.
 */
export function summaryClue(summary, title, place) {
  const secrets = secretWords(title, place);
  const hide = sentence => {
    let hidden = 0;
    const text = sentence.replace(/\p{L}+|\p{N}+/gu, w => (/\p{N}/u.test(w) || gives(w, secrets) ? (hidden++, '___') : w));
    return { text: text.replace(/___(?:[\s,.\u00a0’'-]*___)+/g, '___'), hidden, share: hidden / Math.max(1, wordsOf(sentence).length) };
  };
  // Hellre en mening med få luckor än en full av dem
  const all = (summary ?? '').split(/(?<=[.!?])\s+(?=\p{Lu})/u).filter(s => s.length >= 30).map(hide)
    .filter(c => (c.text.match(/___/g)?.length ?? 0) <= 2 && wordsOf(c.text).filter(w => w.length > 1).length >= 6);
  const short = all.filter(c => c.text.length <= 220);
  const best = (short.length ? short : all).sort((a, b) => a.hidden - b.hidden || a.share - b.share)[0];
  return best ? best.text : null;
}

/** Målet (helst obesökt) och två andra platser: en från samma tid och en från samma världsdel, så att ledtrådarna behövs. */
export function trackerSet(config, stops, visited, here, rnd = Math.random) {
  const others = shuffle(stops.filter(e => e.id !== here.id && e.image), rnd);
  const target = others.find(e => !visited.includes(e)) ?? others[0];
  // Aldrig samma både tidsålder och världsdel som målet: de två första ledtrådarna räcker alltid för att veta
  const rest = others.filter(e => e !== target && (ageOf(config, e) !== ageOf(config, target) || regionOf(e) !== regionOf(target)));
  const picked = [target];
  const add = fits => {
    const e = rest.find(x => !picked.includes(x) && fits(x));
    if (e) picked.push(e);
  };
  add(e => ageOf(config, e) === ageOf(config, target) && regionOf(e) !== regionOf(target));
  add(e => regionOf(e) === regionOf(target) && ageOf(config, e) !== ageOf(config, target));
  while (picked.length < 3) add(() => true);
  return { target, options: shuffle(picked, rnd) };
}

/** Lönen efter antalet visade ledtrådar: 3, 2 eller 1. */
export const trackerPoints = clues => Math.max(1, 4 - clues);

/** Var och när: kartan ger 0–2 och året 0–2. Tillsammans 3 (nästan allt rätt), 2, 1 eller 0 mynt. */
export function whereWhenResult(target, guess, year, now) {
  const km = haversineKm(target.location.coordinates, guess);
  const where = km <= 800 ? 2 : km <= 2500 ? 1 : 0;
  const when = guessPoints(target, year, now);
  const total = where + (when >= 2 ? 2 : when);
  return { km, miss: guessMiss(target, year), points: total >= 3 ? 3 : total };
}

/** Säkert fel att byta mot: en annan världsdel och mer än 500 år emellan. */
export const certainlyOther = (a, b) => regionOf(a) !== regionOf(b) && gapBetween(a, b) > 500;

/**
 * Tidskontrollens pass: en besökt händelse där ett fält (title, year eller place) har bytts mot värdet ur en händelse
 * som säkert är en annan. shown säger vilken händelse varje fält kommer ifrån.
 */
export function controlSet(stops, visited, here, rnd = Math.random) {
  for (const target of shuffle([...new Set([here, ...visited])], rnd)) {
    const other = shuffle(stops, rnd).find(e => certainlyOther(target, e));
    if (!other) continue;
    const field = ['title', 'year', 'place'][Math.floor(rnd() * 3)];
    return { target, other, field, shown: { title: target, year: target, place: target, [field]: other } };
  }
  return null;
}

/** Extrajobbets uppgifter: vad hände först, vilken världsdel och vilken tidsålder, om vartannat. */
export function quickTasks(config, stops, count = 5, rnd = Math.random) {
  const pool = shuffle(stops, rnd);
  const oneAge = e => ageOf(config, e) === ageOf(config, { start: e.end ?? e.start });
  const kinds = shuffle(['first', 'region', 'age'], rnd);
  return [...Array(count).keys()].map(i => {
    const type = kinds[i % kinds.length];
    if (type === 'first') {
      const a = pool.shift();
      const b = pool.splice(pool.findIndex(x => gapBetween(a, x) > 0 && Math.abs(a.start - x.start) >= 500), 1)[0];
      return { type, options: [a, b], answer: a.start < b.start ? a : b, events: [a, b] };
    }
    const event = pool.splice(type === 'age' ? pool.findIndex(oneAge) : 0, 1)[0];
    if (type === 'age') return { type, event, options: config.ages.map(a => a.id), answer: ageOf(config, event), events: [event] };
    const answer = regionOf(event);
    const wrong = shuffle(['Europa', 'Asien', 'Afrika', 'Amerika', 'Oceanien'].filter(r => r !== answer), rnd).slice(0, 2);
    return { type, event, options: shuffle([answer, ...wrong], rnd), answer, events: [event] };
  });
}

/** Extrajobbets lön: ett mynt per rätt, och alltid minst så att den billigaste biljetten går att köpa. */
export const extraPay = (right, coins, tickets) => Math.max(1, right, tickets.length ? Math.min(...tickets.map(d => d.cost)) - coins : 0);
