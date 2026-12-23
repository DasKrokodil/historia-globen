// Tidsresenären (#472): spelreglerna i js/resa-rules.js, prövade mot den riktiga datan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stopsOf, cost, passport, destinations, job, reward, isMeanwhile, pickGame, GAMES, orderSet, courierResult, shuffledTiles, memorySet, makeVault, vaultPar, languageOptions, canPlay, pickJob, beforeAfter, makePrices, offerIn, hasCertificate, yearFromSlider, sliderFromYear, guessPoints, barnNight, addToTop, finaleSet, tripScore, missingForHome, bestRegion, canBury, guessMiss, duelSet, digSet, tripConfig, schoolConfig, VAULT, guardAt, isLit, vaultCaught, vaultStep, summaryClue, secretWords, gives, trackerSet, trackerPoints, whereWhenResult, controlSet, certainlyOther, quickTasks, extraPay, regionOf, ageOf } from '../js/resa-rules.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const config = read('data/resa.json');
const byId = Object.fromEntries(read('data/events.json').events.map(e => [e.id, e]));
const stops = stopsOf(config, byId, r => r === 'source-checked' || r === 'two-sources');

// Fast slumpföljd, så att ett fel går att upprepa
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('varje resmål i data/resa.json finns, är källkontrollerat och har en punkt', () => {
  assert.deepEqual(config.stops.filter(id => !stops.some(e => e.id === id)), []);
  assert.equal(new Set(config.stops).size, config.stops.length);
});

test('samtidigt på en annan världsdel kostar 1, annars 1–5', () => {
  for (const a of stops) for (const b of stops) {
    const price = cost(config, a, b);
    if (isMeanwhile(config, a, b)) assert.equal(price, 1);
    else assert.ok(price >= 1 && price <= 5);
  }
});

test('jobben har ett rätt svar bland tre eller fyra olika, och rätt ger mest energi', () => {
  const rnd = seeded(7);
  for (const here of stops) for (const turn of [1, 2]) {
    const q = job(config, stops, here, turn, rnd);
    assert.ok(q.options.length >= 3, `${here.id} ${q.kind}`);
    assert.equal(q.options.filter(e => e.id === q.answer.id).length, 1);
    assert.equal(reward(q, q.answer), 3);
    for (const e of q.options) if (e !== q.answer) assert.ok(reward(q, e) < 3);
    if (q.kind === 'meanwhile') assert.ok(isMeanwhile(config, here, q.answer));
  }
});

test('en resenär som alltid svarar rätt kommer hem', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rnd = seeded(seed);
    let here = stops[Math.floor(rnd() * stops.length)], energy = config.startCoins;
    const visited = [here];
    while (!passport(config, visited).full) {
      energy += 3;
      const next = destinations(config, stops, visited, here, rnd).filter(d => d.cost <= energy).sort((a, b) => a.cost - b.cost);
      assert.ok(next.length, `fast vid ${here.id} (frö ${seed})`);
      const had = passport(config, visited);
      const gives = x => { const now = passport(config, [...visited, x.event]); return now.regions.size > had.regions.size || now.ages.size > had.ages.size; };
      const d = next.find(gives) ?? next[0];
      energy -= d.cost; here = d.event; visited.push(here);
      assert.ok(visited.length <= stops.length);
    }
  }
});

test('småspelen lottas utan att upprepa de två senaste', () => {
  const rnd = seeded(3), history = [];
  for (let i = 0; i < 100; i++) {
    const k = pickGame(history, GAMES, rnd);
    assert.ok(!history.slice(-2).includes(k));
    history.push(k);
  }
  assert.equal(new Set(history).size, GAMES.length);
});

test('varje resmål ger en tydlig ordningsfråga, kurirpoäng och ett pussel som inte redan är löst', () => {
  const rnd = seeded(11);
  for (const here of stops) {
    const set = orderSet(stops, here, rnd);
    assert.ok(set, here.id);
    assert.deepEqual(set.answer.map(e => e.start), set.options.map(e => e.start).sort((a, b) => a - b));
    assert.equal(courierResult(here, here.location.coordinates).points, 3);
    const tiles = shuffledTiles(9, rnd);
    assert.ok(tiles.some((v, i) => v !== i));
    if (here.image) assert.equal(memorySet(stops, here, rnd).length, 3);
  }
});

test('Ljusarkivet går alltid att lösa, men inte genom att gå rakt upp', () => {
  const rnd = seeded(5);
  for (let i = 0; i < 300; i++) {
    const vault = makeVault(rnd);
    assert.ok(vault.par >= VAULT.rows && vault.par === vaultPar(vault));
  }
});

test('lampvakten går ett steg i taget och ljuset räknas både nu och i nästa läge', () => {
  const guard = { row: 1, phase: 0 };
  assert.deepEqual([0, 1, 4, 5, 8].map(t => guardAt(guard, t)), [5, 6, 9, 8, 5]);
  const vault = { guards: [guard] };
  assert.ok(isLit(vault, 5, 0) && vaultCaught(vault, 5, 0) && vaultCaught(vault, 6, 0));
  assert.ok(!vaultCaught(vault, 7, 0) && !vaultCaught(vault, VAULT.start, 3));
  assert.equal(vaultStep(0, [-1, 0]), null);
  assert.equal(vaultStep(VAULT.start, [0, -1]), VAULT.start - VAULT.cols);
});

test('språkfrågan har rätt svar bland fyra olika språk', () => {
  const o = languageOptions('rm-sursilv', config.languages, seeded(2));
  assert.equal(new Set(o).size, 4);
  assert.ok(o.includes('rm'));
});

test('samtidighetsjobbet lottas bara där det finns något samtidigt', () => {
  for (const here of stops) if (canPlay(config, stops, here, 'meanwhile')) assert.equal(job(config, stops, here, 1).kind, 'meanwhile');
});

test('temajobben lottas så att spelet går att spela och temat inte upprepas', () => {
  const rnd = seeded(9), themes = [], games = [];
  const playable = k => k !== 'puzzle';
  for (let i = 0; i < 100; i++) {
    const chosen = pickJob(config.themes, themes, games, playable, rnd);
    assert.ok(playable(chosen.game));
    assert.ok(config.themes.find(t => t.id === chosen.theme).games.includes(chosen.game));
    assert.ok(!themes.slice(-2).includes(chosen.theme));
    themes.push(chosen.theme); games.push(chosen.game);
  }
});

test('före eller efter har alltid ett tydligt svar', () => {
  const rnd = seeded(13);
  for (const here of stops) {
    const q = beforeAfter(stops, here, undefined, rnd);
    assert.equal(q.before, q.other.start < here.start);
    assert.ok(Math.abs(q.other.start - here.start) >= 100);
  }
});

test('souvenirerna har olika pris i varje världsdel och marknadens vara är billig när det går', () => {
  const rnd = seeded(21), regions = ['Europa', 'Asien', 'Afrika', 'Amerika', 'Oceanien'];
  const prices = makePrices(config.souvenirs, regions, rnd);
  for (const item of config.souvenirs) assert.equal(new Set(Object.values(prices[item])).size, regions.length);
  for (const r of regions) {
    const offer = offerIn(prices, r, rnd);
    const cheapest = Math.min(...config.souvenirs.map(i => prices[i][r]));
    assert.ok(prices[offer][r] <= Math.max(3, cheapest));
  }
  assert.equal(hasCertificate(config, { spy: 1 }, 'spy'), false);
  assert.equal(hasCertificate(config, { spy: 2 }, 'spy'), true);
});

test('årtalsreglaget går från förhistorien till i fjol och tillbaka', () => {
  assert.equal(yearFromSlider(0, 2026), 2026 - 13000);
  assert.equal(yearFromSlider(1000, 2026), 2025);
  for (const year of [-10000, -500, 1000, 1969]) assert.ok(Math.abs(yearFromSlider(sliderFromYear(year, 2026), 2026) - year) <= Math.max(3, (2026 - year) * 0.01));
});

test('en gissning inom händelsens tid ger tre, en helt fel ger noll', () => {
  for (const here of stops) {
    assert.equal(guessPoints(here, here.start, 2026), 3);
    assert.equal(guessPoints(here, here.start - (2026 - here.start) - 500, 2026), 0);
  }
});

test('tidstjuven tar aldrig mer än man har, topplistan har högst fem och finalen har ett tydligt svar', () => {
  assert.equal(barnNight(1, config, () => 0), 1);
  assert.equal(barnNight(9, config, () => 0.99), 0);
  let top = [];
  for (const score of [5, 9, 1, 7, 3, 8]) top = addToTop(top, { score });
  assert.deepEqual(top.map(x => x.score), [9, 8, 7, 5, 3]);
  const set = finaleSet(stops.slice(0, 8), seeded(4));
  assert.deepEqual(set.answer.map(e => e.start), set.options.map(e => e.start).sort((a, b) => a - b));
  assert.ok(tripScore({ parts: 5, guessed: 10, finale: 4, coins: 3, stamps: 6, hops: 6 }) > 0);
});

test('hemresan kräver delar och pass, och förra stoppet används i jämförelsen', () => {
  assert.deepEqual(missingForHome(config, stops.slice(0, 1), 0), { parts: config.partsNeeded, regions: config.goal.regions - 1, ages: config.goal.ages - 1 });
  assert.deepEqual(missingForHome(config, stops, config.partsNeeded), { parts: 0, regions: 0, ages: 0 });
  const here = stops[0];
  const pyramid = byId.cheopspyramiden;
  const previous = stops.find(e => e.start > 1900);
  assert.equal(beforeAfter(stops, pyramid, previous).other, previous);
  assert.equal(bestRegion({ flute: { europe: 2, asia: 6 } }, 'flute'), 'asia');
  assert.equal(canBury(config, stops, stops, here), false);
  assert.equal(guessMiss(here, here.start), 0);
});

test('nya spelen har tydliga svar och kort resa har lägre mål', () => {
  const pairs = duelSet(stops, 3, seeded(5));
  assert.equal(pairs.length, 3);
  assert.equal(new Set(pairs.flat()).size, 6);
  for (const [a, b] of pairs) assert.ok(Math.abs(a.start - b.start) >= 200);
  const here = stops[0];
  const set = digSet(stops, [here], here, seeded(9));
  assert.ok(set.target !== here && set.options.includes(set.target) && set.options.length === 4);
  assert.equal(tripConfig(config, 'short').partsNeeded, 3);
  assert.ok(tripConfig(config, 'short').goal.regions < tripConfig(config, 'long').goal.regions);
});

test('tidstjuvens ledtråd ur sammanfattningen avslöjar aldrig rubriken eller platsen', () => {
  let found = 0;
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) for (const e of stops) {
    const clue = summaryClue(e.summary?.[lang], e.title[lang], e.place[lang]);
    if (!clue) continue;
    found++;
    const secrets = secretWords(e.title[lang], e.place[lang]);
    assert.deepEqual((clue.match(/\p{L}+/gu) ?? []).filter(w => gives(w, secrets)), [], `${e.id} ${lang}: ${clue}`);
    assert.doesNotMatch(clue, /\p{N}/u);
  }
  assert.ok(found > stops.length * 3); // de flesta har en tredje ledtråd; utan den räcker tidsålder och världsdel
});

test('tidstjuven har tre olika platser och fler ledtrådar ger mindre lön', () => {
  const rnd = seeded(31);
  for (const here of stops) {
    const { target, options } = trackerSet(config, stops, [here], here, rnd);
    assert.equal(new Set(options).size, 3);
    assert.ok(options.includes(target) && !options.includes(here));
    assert.ok(options.every(e => e.image));
    assert.equal(options.filter(e => ageOf(config, e) === ageOf(config, target) && regionOf(e) === regionOf(target)).length, 1);
  }
  assert.deepEqual([1, 2, 3].map(trackerPoints), [3, 2, 1]);
});

test('Var och när ger tre för nästan rätt och noll för helt fel', () => {
  const e = byId.cheopspyramiden;
  assert.equal(whereWhenResult(e, e.location.coordinates, e.start, 2026).points, 3);
  assert.equal(whereWhenResult(e, [-150, -40], 2000, 2026).points, 0);
  assert.equal(whereWhenResult(e, e.location.coordinates, 2000, 2026).points, 2);
});

test('Tidskontrollen byter exakt ett fält mot något som säkert är fel', () => {
  const rnd = seeded(17), fields = new Set();
  for (const here of stops) for (let i = 0; i < 5; i++) {
    const set = controlSet(stops, [here], here, rnd);
    assert.ok(set, here.id);
    fields.add(set.field);
    assert.ok(certainlyOther(set.target, set.other));
    assert.ok(Math.abs(set.other.start - set.target.start) > 500);
    assert.notEqual(regionOf(set.other), regionOf(set.target));
    assert.deepEqual(Object.keys(set.shown).filter(k => set.shown[k] !== set.target), [set.field]);
  }
  assert.equal(fields.size, 3);
});

test('Extrajobbet har fem tydliga uppgifter', () => {
  const rnd = seeded(41);
  for (let i = 0; i < 300; i++) {
    const tasks = quickTasks(config, stops, 5, rnd);
    assert.equal(tasks.length, 5);
    for (const q of tasks) {
      assert.ok(q.options.includes(q.answer));
      assert.equal(new Set(q.options).size, q.options.length);
      if (q.type === 'first') assert.ok(Math.abs(q.options[0].start - q.options[1].start) >= 500);
      if (q.type === 'age') assert.equal(ageOf(config, { start: q.event.end ?? q.event.start }), q.answer);
    }
  }
});

test('Extrajobbet ger alltid råd med den billigaste biljetten, även med noll rätt', () => {
  const rnd = seeded(43);
  for (const here of stops) for (const coins of [0, 1, 2]) {
    const tickets = destinations(config, stops, [here], here, rnd);
    const after = coins + extraPay(0, coins, tickets);
    assert.ok(after > coins && tickets.some(d => d.cost <= after));
  }
  assert.equal(extraPay(5, 0, []), 5);
});

test('skolläget: varje epoks resmål finns, är kontrollerade, ligger i epoken och räcker för målet', () => {
  const byId = Object.fromEntries(read('data/events.json').events.map(e => [e.id, e]));
  const periods = read('data/perioder.json').divisions.find(d => d.id === 'lgr22').periods;
  for (const [id, stops] of Object.entries(config.school.periods)) {
    const period = periods.find(p => p.id === id);
    assert.ok(period, id);
    assert.equal(new Set(stops).size, stops.length, id);
    const events = stops.map(x => byId[x]);
    for (const [i, e] of events.entries()) {
      assert.ok(e && e.review !== 'draft' && e.location?.type === 'Point' && e.image, stops[i]);
      assert.ok(e.start >= period.start && e.start <= period.end, `${stops[i]} ligger utanför ${id}`);
    }
    assert.ok(new Set(events.map(regionOf)).size > config.school.regions, id);
  }
});

test('schoolConfig: epokens resmål och mål inom en tidsålder', () => {
  const c = schoolConfig(config, 'norden-800-1500');
  assert.equal(c.goal.ages, 1);
  assert.deepEqual(c.stops, config.school.periods['norden-800-1500']);
});
