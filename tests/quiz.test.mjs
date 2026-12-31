// Quizet (#65): reglerna i js/quiz-rules.js. Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { quizPool, closePairs, MIN_GAP, MAX_SPAN, MIN_PRECISION, HARD_POOL, gapBetween, distance, isSafelyWrong, makeQuestion, nextQuestion, quizFunfacts, shuffle, hardness, pickWrong, wrongAnswers } from '../js/quiz-rules.js';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const visible = r => r === 'source-checked' || r === 'two-sources';
// En förutsägbar slump, så att testet blir detsamma varje gång
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const ev = (id, start, end = start, over = {}) => ({ id, start, end, precision: 9, review: 'source-checked', ...over });

test('avståndet till ett spann', () => {
  assert.equal(distance(1500, ev('x', 1400, 1450)), 50);
  assert.equal(distance(1300, ev('x', 1400, 1450)), 100);
  assert.equal(distance(1420, ev('x', 1400, 1450)), 0);
});

test('reglerna för ett säkert felaktigt svar', () => {
  const a = ev('a', 1500), b = ev('b', 1510, 1520, { partOf: 'kriget' });
  const ff = { id: 'f', events: ['a', 'b'] };
  const ok = (e, msg) => assert.ok(isSafelyWrong(e, a, b, ff, visible), msg);
  const no = (e, msg) => assert.ok(!isSafelyWrong(e, a, b, ff, visible), msg);
  ok(ev('lång-före', 1100), '400 år före är fel');
  ok(ev('precis', 1500 - MIN_GAP), `exakt ${MIN_GAP} år före räcker`);
  no(ev('nära', 1500 - MIN_GAP + 1), 'mindre än 200 år från A');
  no(ev('nära-b', 1520 + MIN_GAP - 1), 'mindre än 200 år från B');
  no(ev('spann', 1000, 1000 + MAX_SPAN + 1), `spann över ${MAX_SPAN} år`);
  no(ev('grov', 1000, 1000, { precision: MIN_PRECISION - 1 }), 'för grov precision');
  no(ev('utkast', 1000, 1000, { review: 'draft' }), 'utkast syns inte');
  no(ev('a', 1000), 'en händelse i samma fun fact');
  no(ev('slag', 1000, 1000, { partOf: 'kriget' }), 'samma krig som B');
  no(ev('kriget', 1000, 1000, { kind: 'war' }), 'kriget som B hör till');
  no(ev('slutet-nära', 1270, 1310), 'starten ligger långt bort men slutet för nära A');
});

test('en fråga har A, rätt svar ur samma fun fact och två säkert felaktiga svar, i blandad ordning', () => {
  const events = [ev('a', 1500), ev('b', 1500, 1505), ev('c', 1000), ev('d', 2000), ev('e', 1450)];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const ff = { id: 'f', events: ['a', 'b'], review: 'source-checked' };
  const q = makeQuestion(ff, byId, events, visible, seeded(3));
  assert.ok(q);
  assert.ok(['a', 'b'].includes(q.a.id) && ['a', 'b'].includes(q.answer.id) && q.a.id !== q.answer.id);
  assert.equal(q.options.length, 3);
  assert.ok(q.options.includes(q.answer));
  assert.deepEqual(q.options.filter(o => o !== q.answer).map(o => o.id).sort(), ['c', 'd']);
  // Utan två felaktiga svar hoppas fun facten över
  assert.equal(makeQuestion(ff, byId, events.filter(e => e.id !== 'd'), visible), null);
  // En fun fact med bara en synlig händelse blir ingen fråga
  assert.equal(makeQuestion({ ...ff, events: ['a', 'saknas'] }, byId, events, visible), null);
});

test('en fun fact som jämför avstånd i tid blir ingen fråga om samtidighet', () => {
  const events = [ev('kleopatra', -68, -29), ev('apollo', 1969), ev('pyramid', -2600, -2560), ev('c', 1000), ev('d', 600)];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const ff = { id: 'avstand', events: ['kleopatra', 'apollo', 'pyramid'], review: 'source-checked' };
  assert.equal(makeQuestion(ff, byId, events, visible), null);
  assert.equal(quizFunfacts([ff], byId, visible).length, 0);
  assert.equal(gapBetween(ev('x', 1900, 1910), ev('y', 1950)), 40);
});

test('ett par som inte pågår samma år blir ingen fråga om samtidighet (#1311)', () => {
  const events = [ev('solpyramiden', 200), ev('taupo', 232), ev('c', 1000), ev('d', 1500)];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const ff = { id: 'nara', events: ['solpyramiden', 'taupo'], review: 'source-checked' };
  assert.equal(makeQuestion(ff, byId, events, visible), null, '32 år isär är nära i tid, inte samtidigt');
});

test('blandningen behåller alla poster', () => {
  const list = [1, 2, 3, 4, 5];
  assert.deepEqual(shuffle(list, seeded(7)).sort(), list);
  assert.deepEqual(list, [1, 2, 3, 4, 5], 'originalet ändras inte');
});

test('frågorna upprepas inte förrän alla har kommit', () => {
  const events = [ev('a', 1500), ev('b', 1500), ev('c', 1000), ev('d', 2000), ev('x', 800), ev('y', 800), ev('z', 1300)];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const ffs = [{ id: 'f1', events: ['a', 'b'], review: 'source-checked' }, { id: 'f2', events: ['x', 'y'], review: 'source-checked' }];
  const asked = new Set(['f1']);
  for (let i = 1; i < 6; i++) assert.equal(nextQuestion(ffs, byId, events, visible, asked, seeded(i)).funfact.id, 'f2');
});

test('riktig data: varje fun fact som kan bli en fråga ger säkert felaktiga svar', () => {
  const events = json('data/events.json').events, funfacts = json('data/funfacts.json').funfacts;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const pool = quizFunfacts(funfacts, byId, visible);
  assert.ok(pool.length >= 10, `bara ${pool.length} fun facts kan bli frågor`);
  for (const f of pool) {
    for (let seed = 1; seed <= 5; seed++) {
      const q = makeQuestion(f, byId, events, visible, seeded(seed));
      if (!q) continue;
      assert.ok(f.events.includes(q.a.id) && f.events.includes(q.answer.id), f.id);
      assert.equal(gapBetween(q.a, q.answer), 0, `${f.id}: ${q.a.id} och ${q.answer.id} pågår inte samma år`);
      for (const o of q.options.filter(o => o !== q.answer)) {
        assert.ok(isSafelyWrong(o, q.a, q.answer, f, visible), `${f.id}: ${o.id} är inte säkert fel`);
        assert.ok(o.precision >= MIN_PRECISION && o.end - o.start <= MAX_SPAN, `${f.id}: ${o.id}`);
        for (const x of [q.a, q.answer]) {
          assert.ok(distance(o.start, x) >= MIN_GAP && distance(o.end, x) >= MIN_GAP, `${f.id}: ${o.id} ligger för nära ${x.id}`);
        }
      }
    }
  }
});

// Svårare felsvar (#1314, steg 1)
test('felsvar från samma världsdel och kategori, nära i tid, väljs före de som syns på namnet', () => {
  const reg = e => e.reg ?? null;
  const a = ev('a', 1500, 1500, { category: 'krig', reg: 'Europa' }), b = ev('b', 1505, 1505, { category: 'krig', reg: 'Europa' });
  const lika = [ev('l1', 1000, 1000, { category: 'krig', reg: 'Europa' }), ev('l2', 2000, 2000, { category: 'krig', reg: 'Europa' })];
  const olika = [ev('o1', -3000, -3000, { category: 'konst', reg: 'Asien' }), ev('o2', 400, 400, { category: 'konst', reg: 'Afrika' }),
    ev('o3', 100, 100, { category: 'teknik', reg: 'Oceanien' }), ev('o4', 1900, 1900, { category: 'teknik', reg: 'Amerika' }),
    ev('o5', -1000, -1000, { category: 'konst', reg: 'Asien' }), ev('o6', 800, 800, { category: 'teknik', reg: 'Asien' })];
  assert.equal(hardness(lika[0], a, b, reg).likeness, 2);
  assert.equal(hardness(olika[0], a, b, reg).likeness, 0);
  for (let seed = 1; seed <= 20; seed++) {
    const wrong = pickWrong([...olika, ...lika], a, b, reg, seeded(seed));
    assert.deepEqual(wrong.map(e => e.id).sort(), ['l1', 'l2'], `seed ${seed}: de lika först`);
  }
});

test('närhet i tid avgör bland lika svåra, och slumpen dras bara bland de bästa', () => {
  const a = ev('a', 1500), b = ev('b', 1500);
  const kand = [-3000, -2000, -1000, 0, 500, 1000, 1900, 2000, 2100].map((y, i) => ev(`k${i}`, y));
  const nara = ['k5', 'k6'].sort(); // 1000 (500 år) och 1900 (400 år) ligger närmast; 500 (1000 år) räknas som sämre
  const valda = new Set();
  for (let seed = 1; seed <= 60; seed++) for (const e of pickWrong(kand, a, b, () => null, seeded(seed))) valda.add(e.id);
  assert.ok(valda.has('k5') && valda.has('k6'), 'de närmaste kan väljas');
  assert.ok(!valda.has('k0'), 'det längst bort väljs inte när det finns närmare');
  assert.ok(valda.size <= HARD_POOL, `högst ${HARD_POOL} olika felsvar kommer ifråga`);
  assert.deepEqual(nara, ['k5', 'k6']);
});

test('ett felsvar är aldrig närmare än MIN_GAP, hur likt det än är', () => {
  const a = ev('a', 1500, 1500, { category: 'krig' }), b = ev('b', 1500, 1500, { category: 'krig' });
  const events = [a, b, ev('nara', 1500 - MIN_GAP + 1, 1500 - MIN_GAP + 1, { category: 'krig' }), ev('x', 800, 800, { category: 'konst' }), ev('y', 2100, 2100, { category: 'konst' })];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const ff = { id: 'f', events: ['a', 'b'], review: 'source-checked' };
  for (let seed = 1; seed <= 20; seed++) {
    const q = makeQuestion(ff, byId, events, visible, seeded(seed), () => 'Europa');
    assert.deepEqual(q.options.filter(o => o !== q.answer).map(o => o.id).sort(), ['x', 'y']);
  }
});

test('riktig data: felsvaren är lika världsdel och kategori oftare än förut, och fortfarande säkert fel', async () => {
  globalThis.location ??= { search: '?lang=sv' }; // model.js läser språket ur adressen
  const { region } = await import('../js/model.js');
  const regionOf = e => { const [lon, lat] = e.location?.coordinates ?? []; return Number.isFinite(lon) && Number.isFinite(lat) ? region(lat, lon) : null; };
  const events = json('data/events.json').events, funfacts = json('data/funfacts.json').funfacts;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const pool = quizFunfacts(funfacts, byId, visible);
  let hard = 0, plain = 0, n = 0;
  for (const f of pool) for (let seed = 1; seed <= 5; seed++) {
    const q = makeQuestion(f, byId, events, visible, seeded(seed), regionOf);
    const old = makeQuestion(f, byId, events, visible, seeded(seed));
    if (!q || !old) continue;
    n += 1;
    for (const o of q.options.filter(o => o !== q.answer)) {
      assert.ok(isSafelyWrong(o, q.a, q.answer, f, visible), `${f.id}: ${o.id} är inte säkert fel`);
      hard += hardness(o, q.a, q.answer, regionOf).likeness;
    }
    for (const o of old.options.filter(o => o !== old.answer)) plain += hardness(o, old.a, old.answer, regionOf).likeness;
  }
  assert.ok(n > 20, `bara ${n} frågor provades`);
  assert.ok(hard > plain * 1.3, `felsvaren blev inte märkbart likare: ${hard} mot ${plain}`);
});

// Sant eller myt? (#846): påståenden ur data/missuppfattningar.json
import { quizMyths, nextMyth, isMythTurn, turnKind, timeQuestion, nextTime, roundGap, isApprox, funfactFor, MIN_ORDER_GAP, MIN_CLOSER_DIFF, gapOf, orderQuestion, isOrderRight, nextOrder, quizTrueClaims, isTrueClaimTurn, nextMythQuestion } from '../js/quiz-rules.js';

test('frågesorterna turas om: samtidighet, Sant eller myt, tid och Ordna i tid', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(turnKind), ['together', 'myth', 'time', 'together', 'order', 'myth', 'together', 'myth']);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(isMythTurn), [false, true, false, false, false, true]);
  const kinds = Array.from({ length: 6 }, (_, i) => turnKind(i));
  assert.equal(kinds.filter(k => k === 'myth').length, 2, 'Sant eller myt är fortfarande var tredje fråga (#846)');
});

test('Sant eller myt: bara synliga poster med påstående och svar, utan upprepning förrän alla har kommit', () => {
  const myths = [
    { id: 'a', claim: { sv: 'A' }, truth: { sv: 'a' }, review: 'source-checked' },
    { id: 'b', claim: { sv: 'B' }, truth: { sv: 'b' }, review: 'two-sources' },
    { id: 'utkast', claim: { sv: 'U' }, truth: { sv: 'u' }, review: 'draft' },
    { id: 'utan-svar', claim: { sv: 'X' }, review: 'source-checked' },
  ];
  assert.deepEqual(quizMyths(myths, visible).map(m => m.id), ['a', 'b']);
  const asked = new Set();
  const first = nextMyth(myths, visible, asked, seeded(3)); asked.add(first.id);
  const second = nextMyth(myths, visible, asked, seeded(3)); asked.add(second.id);
  assert.notEqual(first.id, second.id, 'samma påstående kom två gånger i rad');
  assert.ok(['a', 'b'].includes(nextMyth(myths, visible, asked, seeded(3)).id), 'börjar om när alla har kommit');
  assert.equal(nextMyth([], visible), null);
});

test('Sant eller myt: varje kontrollerad post i datan kan bli en fråga, med källor', () => {
  const doc = json('data/missuppfattningar.json');
  const pool = quizMyths(doc.misconceptions, visible);
  assert.ok(pool.length >= 15, `för få frågor: ${pool.length}`);
  for (const m of pool) assert.ok(m.sources?.length, `${m.id} saknar källor`);
});

// Tid och samtidighet (#846): frågor ur data/quiz.json, svaret räknat ur händelsernas årtal
test('Vad kom först: svaret och avståndet räknas ur starterna, och för nära par blir ingen fråga', () => {
  const byId = { a: ev('a', 1096, 2026), b: ev('b', 1325, 1521, { edtf: '1325~/1521' }), c: ev('c', 1100) };
  const q = timeQuestion({ id: 'x', kind: 'first', events: ['b', 'a'] }, byId, visible);
  assert.equal(q.answer.id, 'a');
  assert.equal(q.gap, 229);
  assert.equal(q.approx, true, '~ i edtf gör avståndet ungefärligt');
  assert.equal(roundGap(q.gap, q.approx), 230);
  assert.equal(timeQuestion({ id: 'y', kind: 'first', events: ['a', 'c'] }, byId, visible), null, `under ${MIN_ORDER_GAP} år emellan`);
  assert.equal(timeQuestion({ id: 'z', kind: 'first', events: ['a', 'saknas'] }, byId, visible), null);
});

test('Vad låg närmast: avstånden räknas som avstånd mellan spann, och för lika avstånd blir ingen fråga', () => {
  const byId = { k: ev('k', -68, -29), p: ev('p', -2599, -2599, { precision: 7 }), m: ev('m', 1969), o: ev('o', -2050) };
  const q = timeQuestion({ id: 'k', kind: 'closer', events: ['k', 'p', 'm'] }, byId, visible);
  assert.equal(q.answer.id, 'm');
  assert.deepEqual(q.gaps, { p: 2531, m: 1998 });
  assert.equal(isApprox(byId.p), true, 'precision gröre än år är ungefärlig');
  assert.equal(timeQuestion({ id: 'l', kind: 'closer', events: ['k', 'm', 'o'] }, byId, visible), null, `1998 mot 1982 år: under ${MIN_CLOSER_DIFF} års skillnad`);
});

test('varje fråga i data/quiz.json pekar på synliga händelser och ger ett tydligt svar', () => {
  const evs = json('data/events.json'); const list = evs.events ?? evs;
  const byId = Object.fromEntries(list.map(e => [e.id, e]));
  const posts = json('data/quiz.json').questions;
  assert.ok(posts.length >= 8, `för få frågor: ${posts.length}`);
  assert.equal(new Set(posts.map(p => p.id)).size, posts.length, 'id måste vara unika');
  for (const p of posts.filter(p => p.kind !== 'order')) assert.ok(timeQuestion(p, byId, visible), `${p.id} ger ingen fråga`);
  for (const p of posts.filter(p => p.kind === 'order')) assert.ok(orderQuestion(p, byId, visible), `${p.id} ger ingen ordningsfråga`);
  const ffs = json('data/funfacts.json'); const ffl = ffs.funfacts ?? ffs;
  const q = timeQuestion(posts.find(p => p.id === 'oxford-tenochtitlan'), byId, visible);
  assert.equal(funfactFor(q, ffl, visible)?.id, 'oxford-tenochtitlan', 'fun facten om samma händelser hittas');
  const asked = new Set();
  const timePosts = posts.filter(p => p.kind !== 'order');
  for (let i = 0; i < timePosts.length; i++) { const n = nextTime(timePosts, byId, visible, asked, seeded(i + 1)); assert.ok(!asked.has(n.post.id), 'en fråga kom två gånger'); asked.add(n.post.id); }
});

// Ordna i tid (#3539)
test('Ordna i tid: rätt ordning ur starterna, aldrig redan rätt från början, och för nära grannar ger ingen fråga', () => {
  const es = [ev('a', 800), ev('b', 1500), ev('c', 1100), ev('d', 1950)];
  const byId = Object.fromEntries(es.map(e => [e.id, e]));
  for (let seed = 1; seed <= 30; seed++) {
    const q = orderQuestion({ id: 'o', kind: 'order', events: ['d', 'a', 'b', 'c'] }, byId, visible, seeded(seed));
    assert.deepEqual(q.answer.map(e => e.id), ['a', 'c', 'b', 'd']);
    assert.deepEqual(q.options.map(e => e.id).sort(), ['a', 'b', 'c', 'd']);
    assert.ok(!isOrderRight(q, q.options), `seed ${seed}: svarsknapparna står redan i rätt ordning`);
    assert.ok(isOrderRight(q, q.answer) && isOrderRight(q, ['a', 'c', 'b', 'd']));
  }
  const post = ev => ({ id: 'o', kind: 'order', events: ev });
  assert.equal(orderQuestion(post(['a', 'b']), byId, visible), null, 'två händelser räcker inte');
  assert.equal(orderQuestion(post(['a', 'b', 'a']), byId, visible), null, 'samma händelse två gånger');
  assert.equal(orderQuestion(post(['a', 'b', 'saknas']), byId, visible), null, 'saknad händelse');
  assert.equal(orderQuestion({ ...post(['a', 'b', 'c']), kind: 'first' }, byId, visible), null, 'fel sort');
  const close = { ...byId, e: ev('e', 1100 + MIN_ORDER_GAP - 1) };
  assert.equal(orderQuestion(post(['a', 'c', 'e']), close, visible), null, `grannar närmare än ${MIN_ORDER_GAP} år`);
  assert.ok(orderQuestion(post(['a', 'c', 'e']), { ...byId, e: ev('e', 1100 + MIN_ORDER_GAP) }, visible));
  assert.equal(orderQuestion(post(['a', 'b', 'c']), { ...byId, b: ev('b', 1500, 1500, { review: 'draft' }) }, visible), null, 'utkast syns inte');
});

// Kortare avstånd per post (#3541, kalla kriget)
test('minGap: en post får ange ett kortare avstånd (2–49 år), men aldrig med ungefärliga årtal, och ogiltiga värden ger 50', () => {
  const es = [ev('a', 1949), ev('b', 1955), ev('c', 1957)];
  const byId = Object.fromEntries(es.map(e => [e.id, e]));
  const order = over => ({ id: 'o', kind: 'order', events: ['c', 'a', 'b'], ...over });
  assert.equal(orderQuestion(order(), byId, visible), null, 'utan minGap gäller 50 år');
  assert.deepEqual(orderQuestion(order({ minGap: 2 }), byId, visible).answer.map(e => e.id), ['a', 'b', 'c']);
  assert.equal(orderQuestion(order({ minGap: 3 }), byId, visible), null, 'b och c ligger bara 2 år isär');
  for (const bad of [1, 0, -5, 50, 200, 2.5, '5', true, null]) assert.equal(gapOf({ minGap: bad }), MIN_ORDER_GAP, `minGap ${JSON.stringify(bad)} ska ge ${MIN_ORDER_GAP}`);
  assert.equal(gapOf({ minGap: 5 }), 5);
  assert.equal(gapOf({}), MIN_ORDER_GAP);
  // Ungefärligt årtal bär inte en ordning på några få år
  const fuzzy = { ...byId, b: ev('b', 1955, 1955, { edtf: '1955~' }) };
  assert.equal(orderQuestion(order({ minGap: 2 }), fuzzy, visible), null, 'ungefärligt årtal med kort minGap');
  assert.ok(orderQuestion(order({ minGap: 2 }), { ...byId, b: ev('b', 1955, 1955, { precision: 11 }) }, visible), 'dagsprecision duger');
  // Vad kom först?: samma regel
  const first = over => ({ id: 'f', kind: 'first', events: ['b', 'a'], ...over });
  assert.equal(timeQuestion(first(), byId, visible), null, 'sex år räcker inte utan minGap');
  const q = timeQuestion(first({ minGap: 5 }), byId, visible);
  assert.equal(q.answer.id, 'a'); assert.equal(q.gap, 6);
  assert.equal(timeQuestion(first({ minGap: 5 }), fuzzy, visible), null, 'ungefärligt årtal med kort minGap');
});

test('kortare avstånd i datan (#3541, #3554, #3555): kalla kriget har fem frågor, välfärdsturen fem och flyktturen fem, alla på precisa årtal, och minGap bara där den behövs', () => {
  const evs = json('data/events.json'); const list = evs.events ?? evs;
  const byId = Object.fromEntries(list.map(e => [e.id, e]));
  const posts = json('data/quiz.json').questions;
  const withGap = posts.filter(p => p.minGap != null);
  assert.equal(withGap.length, 15);
  const kk = withGap.filter(p => /^(first|ordna)-(kk|nato|korea)/.test(p.id));
  assert.equal(kk.length, 5, 'fem frågor om kalla kriget');
  assert.equal(withGap.filter(p => /^(first-(rostratt|folkpension|barnbidrag)|ordna-valfard)/.test(p.id)).length, 5, 'fem frågor om välfärd');
  assert.equal(withGap.filter(p => /^(first-(usa|flyktingkonvention|turkiet)|ordna-flykt)/.test(p.id)).length, 5, 'fem frågor om flykt');
  for (const p of withGap) {
    assert.ok(['first', 'order'].includes(p.kind), p.id);
    assert.ok(Number.isInteger(p.minGap) && p.minGap >= 2 && p.minGap < MIN_ORDER_GAP, `${p.id}: minGap ${p.minGap}`);
    const q = p.kind === 'order' ? orderQuestion(p, byId, visible) : timeQuestion(p, byId, visible);
    assert.ok(q, `${p.id} ger ingen fråga`);
    assert.equal(q.approx, false, `${p.id}: ungefärligt årtal`);
    // minGap är det faktiska minsta avståndet, inte en löst vald gräns
    const years = p.events.map(id => byId[id].start).sort((a, b) => a - b);
    const smallest = Math.min(...years.slice(1).map((y, i) => y - years[i]));
    assert.ok(smallest >= p.minGap, `${p.id}: minsta avstånd ${smallest} under minGap ${p.minGap}`);
    if (kk.includes(p)) assert.ok(years[0] >= 1948 && years.at(-1) <= 1991, `${p.id}: utanför kalla kriget 1948–1991`);
  }
});

test('Ordna i tid: frågorna upprepas inte förrän alla har kommit, och posterna i datan ger frågor', () => {
  const evs = json('data/events.json'); const list = evs.events ?? evs;
  const byId = Object.fromEntries(list.map(e => [e.id, e]));
  const posts = json('data/quiz.json').questions.filter(p => p.kind === 'order');
  assert.ok(posts.length >= 6, `för få ordningsfrågor: ${posts.length}`);
  const asked = new Set();
  for (let i = 0; i < posts.length; i++) { const q = nextOrder(posts, byId, visible, asked, seeded(i + 1)); assert.ok(!asked.has(q.post.id)); asked.add(q.post.id); }
  assert.ok(nextOrder(posts, byId, visible, asked, seeded(1)), 'börjar om när alla har kommit');
  assert.equal(nextOrder([], byId, visible), null);
});

// Sanna påståenden i Sant eller myt? (#3540)
test('Sant eller myt: varannan fråga har ett sant påstående, den första är en myt, och poängen räknas bara då', () => {
  const myths = [
    { id: 'a', claim: { sv: 'A' }, truth: { sv: 'a' }, trueClaim: { sv: 'Aa' }, review: 'source-checked' },
    { id: 'b', claim: { sv: 'B' }, truth: { sv: 'b' }, trueClaim: { sv: 'Bb' }, review: 'two-sources' },
    { id: 'c', claim: { sv: 'C' }, truth: { sv: 'c' }, review: 'source-checked' },
    { id: 'utkast', claim: { sv: 'U' }, truth: { sv: 'u' }, trueClaim: { sv: 'Uu' }, review: 'draft' },
  ];
  assert.deepEqual([0, 1, 2, 3].map(isTrueClaimTurn), [false, true, false, true]);
  assert.deepEqual(quizTrueClaims(myths, visible).map(m => m.id), ['a', 'b'], 'bara synliga poster med trueClaim');
  const first = nextMythQuestion(myths, visible, new Set(), 0, seeded(2));
  assert.equal(first.isTrue, false); assert.equal(first.counted, true);
  const second = nextMythQuestion(myths, visible, new Set(), 1, seeded(2));
  assert.equal(second.isTrue, true); assert.ok(['a', 'b'].includes(second.myth.id), 'ett sant påstående ur en post som har ett');
  const asked = new Set(['a']);
  for (let seed = 1; seed <= 10; seed++) assert.equal(nextMythQuestion(myths, visible, asked, 1, seeded(seed)).myth.id, 'b', 'redan ställda upprepas inte');
  // Utan sanna påståenden är det som förut: bara myter, och ingen poäng
  const old = myths.map(({ trueClaim, ...m }) => m);
  for (const k of [0, 1, 2, 3]) { const q = nextMythQuestion(old, visible, new Set(), k, seeded(3)); assert.equal(q.isTrue, false); assert.equal(q.counted, false); }
  assert.equal(nextMythQuestion([], visible), null);
});

test('Sant eller myt: varje trueClaim i datan har alla språk och hör till en synlig post med källor', () => {
  const pool = quizTrueClaims(json('data/missuppfattningar.json').misconceptions, visible);
  assert.ok(pool.length >= 10, `för få sanna påståenden: ${pool.length}`);
  for (const m of pool) {
    assert.deepEqual(Object.keys(m.trueClaim).sort(), ['de', 'en', 'es', 'fr', 'sv'], `${m.id}: trueClaim saknar ett språk`);
    assert.ok(m.sources?.length, `${m.id} saknar källor`);
    assert.notEqual(m.trueClaim.sv, m.claim.sv, `${m.id}: trueClaim är samma som myten`);
  }
});

// Undantagen (#4981): händelserna i exclude används aldrig, varken som fråga, rätt svar eller felsvar
test('en händelse i exclude blir varken fråga, rätt svar eller felsvar', () => {
  const events = [ev('a', 1500), ev('b', 1500), ev('c', 1000), ev('d', 2000), ev('helig', 1001)];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const data = { events, byId, misconceptions: [{ id: 'm1', events: ['helig'] }, { id: 'm2', events: ['a'] }, { id: 'm3', year: 5 }] };
  assert.equal(quizPool(data, []).events, events);
  const pool = quizPool(data, ['helig']);
  assert.deepEqual(pool.events.map(e => e.id), ['a', 'b', 'c', 'd']);
  assert.equal(pool.byId.helig, undefined);
  assert.deepEqual(pool.misconceptions.map(m => m.id), ['m2', 'm3']);
  const medHelig = { id: 'f', review: 'source-checked', events: ['a', 'helig'] };
  assert.equal(makeQuestion({ ...medHelig, events: ['a', 'b', 'helig'] }, pool.byId, pool.events, visible, seeded(3)).options.some(e => e.id === 'helig'), false);
  assert.equal(makeQuestion(medHelig, pool.byId, pool.events, visible), null);
  assert.equal(timeQuestion({ kind: 'first', events: ['a', 'helig'] }, pool.byId, visible), null);
});

test('soldansen och sotarpojken är undantagna, och ingen annan händelse', () => {
  const { exclude, questions } = json('data/quiz.json');
  assert.deepEqual(exclude, ['soldansen-forbjuds-1883', 'sotarpojken-george-brewster-1875']); // #4981 och #5628; fler kräver ett nytt beslut
  const data = json('data/events.json'), events = Array.isArray(data) ? data : data.events, byId = Object.fromEntries(events.map(e => [e.id, e]));
  for (const id of exclude) {
    assert.ok(byId[id], `${id} finns`);
    assert.ok(!questions.some(q => q.events.includes(id)), `${id} är ingen fråga`);
  }
  const facts = json('data/funfacts.json'), funfacts = Array.isArray(facts) ? facts : facts.funfacts, pool = quizPool({ events, byId }, exclude);
  const kan = (d, id) => quizFunfacts(funfacts, d.byId, visible).some(f => { const [a, b] = closePairs(f, d.byId, visible)[0]; return wrongAnswers(d.events, a, b, f, visible).some(e => e.id === id); });
  assert.ok(kan({ events, byId }, exclude[0]), 'utan fältet kan den bli felsvar');
  for (const id of exclude) assert.ok(!kan(pool, id), `med fältet kan ${id} inte det`);
});

// DasKrokodils beslut 2026-12-31 (#5628): sotarpojkens död hålls även utanför lektioner för yngre elever och uppdragen
test('sotarpojken finns inte i lektioner för F–3 och 4–6 eller i uppdragen', () => {
  const id = 'sotarpojken-george-brewster-1875';
  const turer = ['data/turer', 'data/turer/jordens'].flatMap(dir => readdirSync(new URL(`../${dir}/`, import.meta.url))
    .filter(f => f.endsWith('.json')).map(f => json(`${dir}/${f}`)));
  const yngre = turer.filter(t => ['F-3', '4-6'].includes(t.lesson?.grades));
  assert.ok(yngre.length, 'det finns lektioner för yngre');
  for (const t of yngre) assert.ok(!JSON.stringify(t).includes(id), `${t.id} använder händelsen`);
  assert.ok(!JSON.stringify(json('data/uppdrag.json')).includes(id));
});
