// Jordens skalpost (#3778): segment, upplösning, steg, uppspelningsfart och kartsteg ur data/geologi.json och data/forntida-kartsteg.json.
// Inget ändras i människans läge (tests/skalpost.test.mjs). Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HUMAN_SCALES } from '../js/time-scale.js';
import {
  buildGeologicScale, SEGMENT_UNITS, stepAt, roundMa, maToPos, posToMa, unitsAt, levelAt, speedsAt, mapStepAt, MAP_OLDER_LIMIT_MA,
  viewOf, viewPos, viewMa, inView, keepView, levelDepth, placeLabels,
} from '../js/jordens-skala.js';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const geologi = json('data/geologi.json');
const kartsteg = json('data/forntida-kartsteg.json');
const S = buildGeologicScale(geologi, kartsteg);

test('skalposten: sex segment som ansluter, täcker 4600–0 Ma och reglaget 0–1', () => {
  assert.equal(S.id, 'geologic');
  assert.equal(S.unit, 'Ma');
  assert.deepEqual(S.segments.map(s => s.id), SEGMENT_UNITS.map(u => u.id));
  assert.equal(S.segments[0].oldest, 4600);
  assert.equal(S.segments.at(-1).youngest, 0);
  assert.equal(S.segments[0].a, 0);
  assert.equal(S.segments.at(-1).b, 1);
  for (let i = 0; i < S.segments.length - 1; i++) {
    assert.equal(S.segments[i].youngest, S.segments[i + 1].oldest, `${S.segments[i].id} ansluter till nästa`);
    assert.ok(Math.abs(S.segments[i].b - S.segments[i + 1].a) < 1e-12);
  }
  assert.ok(Math.abs(SEGMENT_UNITS.reduce((n, u) => n + u.share, 0) - 1) < 1e-12, 'andelarna summerar till 1');
  // åldrarna är tabellens egna
  const phan = geologi.units.find(u => u.id === 'phanerozoic');
  assert.equal(S.segments.find(s => s.id === 'paleozoic').oldest, phan.oldest.ma);
  assert.equal(S.segments.find(s => s.id === 'cenozoic').oldest, 66);
});

test('skalposten byggs inte av en trasig tabell: saknad enhet, glapp och oordnade kartsteg ger fel', () => {
  assert.throws(() => buildGeologicScale({ units: geologi.units.filter(u => u.id !== 'mesozoic') }, kartsteg), /saknar enheten mesozoic/);
  assert.throws(() => buildGeologicScale({ units: [] }, kartsteg), /saknar enheter/);
  const glapp = geologi.units.map(u => (u.id === 'mesozoic' ? { ...u, oldest: { ma: 260 } } : u));
  assert.throws(() => buildGeologicScale({ units: glapp }, kartsteg), /ansluter inte/);
  assert.throws(() => buildGeologicScale(geologi, { steps: [0, 10, 5] }), /stigande/);
  assert.throws(() => buildGeologicScale(geologi, {}), /saknas/);
});

test('reglagets läge: omvänt mot sig självt i hela domänen, äldst till vänster och i dag till höger', () => {
  assert.equal(maToPos(S, 4600), 0);
  assert.equal(maToPos(S, 0), 1);
  assert.ok(Math.abs(maToPos(S, 66) - (1 - 0.19)) < 1e-9, 'gränsen mellan mesozoikum och kenozoikum');
  for (const m of [4600, 4031, 2500, 538.8, 251.902, 100, 66, 10, 2.58, 0.5, 0]) {
    assert.ok(Math.abs(posToMa(S, maToPos(S, m)) - m) < 1e-6, `rundtur för ${m}`);
  }
  let last = -1;
  for (let m = 4600; m >= 0; m -= 37) { const p = maToPos(S, m); assert.ok(p > last); last = p; }
  assert.equal(maToPos(S, 5000), 0, 'utanför domänen klampas');
  assert.equal(maToPos(S, -3), 1);
  assert.equal(maToPos(S, NaN), null);
  assert.equal(posToMa(S, 2), 0);
  assert.equal(posToMa(S, -1), 4600);
  assert.equal(posToMa(S, 'x'), null);
});

test('upplösning och avrundning följer tabellens gränser', () => {
  assert.deepEqual(S.resolution.map(r => r.step), [100, 50, 5, 1, 0.1]);
  assert.equal(stepAt(S, 3000), 100);
  assert.equal(stepAt(S, 800), 50);
  assert.equal(stepAt(S, 300), 5);
  assert.equal(stepAt(S, 66), 5);
  assert.equal(stepAt(S, 65.9), 1);
  assert.equal(stepAt(S, 10), 1);
  assert.equal(stepAt(S, 2.57), 0.1);
  assert.equal(stepAt(S, 0), 0.1);
  assert.equal(roundMa(S, 251.902), 250);
  assert.equal(roundMa(S, 66.04), 65);
  assert.equal(roundMa(S, 2.5749), 2.6);
  assert.equal(roundMa(S, 0.04), 0);
  assert.equal(roundMa(S, 4601), 4600, 'klampas till domänen');
  assert.equal(roundMa(S, 'x'), null);
  assert.deepEqual(S.steps, [100, 10, 1, 0.1]);
});

test('enheterna en tid ligger i: gränsen hör till den yngre, 0 till den yngsta och äldre än 4567 till Hadeikum', () => {
  const ids = m => unitsAt(S, m).map(u => u.id);
  assert.deepEqual(ids(0), ['phanerozoic', 'cenozoic', 'quaternary']);
  assert.deepEqual(ids(66), ['phanerozoic', 'cenozoic', 'paleogene'], '66 Ma är i paleogen, inte i krita');
  assert.deepEqual(ids(66.0001), ['phanerozoic', 'mesozoic', 'cretaceous']);
  assert.deepEqual(ids(251.902), ['phanerozoic', 'mesozoic', 'triassic']);
  assert.equal(ids(4600)[0], 'hadean');
  assert.equal(ids(4567)[0], 'hadean');
  assert.deepEqual(ids(3000), ['archean', 'mesoarchean'], 'arkeikum har eror men inga perioder');
  assert.deepEqual(unitsAt(S, 'x'), []);
  assert.equal(levelAt(S, 100), 'period');
  assert.equal(levelAt(S, 3000), 'era');
  assert.equal(levelAt(S, 4590), 'eon');
});

test('uppspelningsfart: per nivå, och förvald fart finns bland nivåerna', () => {
  for (const level of ['eon', 'era', 'period']) {
    assert.ok(S.speeds[level].includes(S.defaultSpeed[level]), `${level}: förvald fart bland nivåerna`);
    assert.deepEqual([...S.speeds[level]].sort((a, b) => a - b), S.speeds[level], `${level}: stigande`);
  }
  assert.deepEqual(speedsAt(S, 100), { level: 'period', speeds: S.speeds.period, defaultSpeed: S.defaultSpeed.period });
  assert.equal(speedsAt(S, 'x'), null);
});

test('kartsteg: källans egna 81 steg, närmaste steg, vid lika avstånd det yngre, ingen karta äldre än 540 Ma', () => {
  assert.equal(kartsteg.steps.length, 81);
  assert.equal(kartsteg.steps[0], 0);
  assert.equal(kartsteg.steps.at(-1), 535);
  assert.equal(kartsteg.source, 'paleocoastlines-v7-3');
  assert.deepEqual(mapStepAt(S, 0), { ma: 0, distance: 0 });
  assert.deepEqual(mapStepAt(S, 66), { ma: 65, distance: 1 });
  assert.deepEqual(mapStepAt(S, 100), { ma: 95, distance: 5 }, 'inget steg för 100: 95 och 105 är lika nära, det yngre gäller');
  const perm = mapStepAt(S, 251.902);
  assert.equal(perm.ma, 250);
  assert.ok(Math.abs(perm.distance - 1.902) < 1e-9);
  assert.equal(mapStepAt(S, 535).ma, 535);
  assert.equal(mapStepAt(S, 535 + MAP_OLDER_LIMIT_MA).ma, 535);
  assert.equal(mapStepAt(S, 540.5), null);
  assert.equal(mapStepAt(S, 2000), null);
  assert.equal(mapStepAt(S, 'x'), null);
  // varje tid från 0 till 540 får ett steg, och varje steg är ett av källans
  for (let m = 0; m <= 540; m += 0.5) assert.ok(kartsteg.steps.includes(mapStepAt(S, m).ma), `${m} Ma`);
});

test('kartstegen är desamma som verktygets utkast (data/utkast/jordens-historia/forntida-plats.json)', () => {
  assert.deepEqual(kartsteg.steps, json('data/utkast/jordens-historia/forntida-plats.json').kartsteg);
});

test('människans skalor är orörda av jordens skalpost', () => {
  assert.deepEqual(HUMAN_SCALES.map(p => p.id), ['human-pre', 'human-history']);
  assert.ok(HUMAN_SCALES.every(p => !('mapSteps' in p) && !('unit' in p)));
});

// ---------- nivåer (#1517) ----------
test('nivåvyn: hela jorden är skalpostens segment, en enhet visar sina barn med bredd efter längd', () => {
  const all = viewOf(S, null);
  assert.equal(all.id, null);
  assert.equal(all.children, S.segments);
  assert.equal(all.speedLevel, 'eon');
  const meso = viewOf(S, 'mesozoic');
  assert.deepEqual(meso.children.map(c => c.id), ['triassic', 'jurassic', 'cretaceous']);
  assert.equal(meso.oldest, 251.902);
  assert.equal(meso.youngest, 66);
  assert.equal(meso.children[0].a, 0);
  assert.equal(meso.children.at(-1).b, 1);
  assert.equal(meso.speedLevel, 'period');
  for (let i = 0; i < meso.children.length - 1; i++) assert.ok(Math.abs(meso.children[i].b - meso.children[i + 1].a) < 1e-12);
  // Jura är 201,4–143,1 Ma: andelen är dess längd av mesozoikums
  const jura = meso.children[1];
  assert.ok(Math.abs((jura.b - jura.a) - (201.4 - 143.1) / (251.902 - 66)) < 1e-9);
  assert.equal(viewOf(S, 'phanerozoic').speedLevel, 'era');
  assert.equal(viewOf(S, 'hadean').oldest, 4600, 'hadeikum börjar vid domänens gräns');
});

test('nivåvyn: en enhet utan barn visas som ett enda segment', () => {
  const jurassic = viewOf(S, 'jurassic');
  assert.deepEqual(jurassic.children.map(c => c.id), ['jurassic']);
  assert.equal(jurassic.speedLevel, 'period');
  const hadean = viewOf(S, 'hadean');
  assert.deepEqual(hadean.children.map(c => c.id), ['hadean']);
  assert.equal(viewOf(S, 'finns-inte').id, null, 'ett okänt id ger hela jorden');
});

test('nivåvyn: läget och tiden är varandras omvändning och följer vyns gränser', () => {
  for (const id of [null, 'phanerozoic', 'mesozoic', 'jurassic', 'proterozoic']) {
    const v = viewOf(S, id);
    assert.equal(viewPos(S, v, v.oldest), 0, `${id}: äldst är 0`);
    assert.ok(Math.abs(viewPos(S, v, v.youngest) - 1) < 1e-12, `${id}: yngst är 1`);
    for (const pos of [0, 0.1, 0.37, 0.5, 0.9, 1]) {
      const ma = viewMa(S, v, pos);
      assert.ok(Math.abs(viewPos(S, v, ma) - pos) < 1e-9, `${id} ${pos}`);
    }
  }
  assert.equal(viewMa(S, viewOf(S, 'mesozoic'), NaN), null);
  assert.equal(viewPos(S, viewOf(S, 'mesozoic'), 1000), 0, 'en tid utanför vyn klampas till kanten');
});

test('nivåvyn: tiden ligger kvar i vyn eller vyn går till grannen på samma djup', () => {
  assert.equal(inView(viewOf(S, 'mesozoic'), 66), true, 'gränsen hör till vyn');
  assert.equal(inView(viewOf(S, 'mesozoic'), 60), false);
  assert.equal(inView(viewOf(S, null), 4000), true);
  assert.equal(keepView(S, null, 100), null);
  assert.equal(keepView(S, 'mesozoic', 150), 'mesozoic');
  assert.equal(keepView(S, 'mesozoic', 60), 'cenozoic', 'ett steg över gränsen byter era');
  assert.equal(keepView(S, 'jurassic', 60), 'paleogene');
  assert.equal(keepView(S, 'phanerozoic', 1000), 'proterozoic');
  assert.equal(keepView(S, 'jurassic', 1000), 'tonian', 'äldre än perioderna: perioden som finns på djupet');
  assert.deepEqual(['eon', 'era', 'period', 'x'].map(levelDepth), [0, 1, 2, -1]);
});

test('placeLabels (#4677): namnen kapas aldrig, krockar aldrig och når sitt segment; det smalaste segmentets namn utelämnas först', () => {
  const kids = shares => { let at = 0; return shares.map(n => ({ a: at, b: at += n })); };
  const check = (children, widths, total, gap = 6) => {
    const at = placeLabels(children, widths, total, gap);
    let end = -gap;
    at.forEach((x, i) => {
      if (x == null) return;
      assert.ok(x >= 0 && x + widths[i] <= total + 1e-9 && x >= end + gap - 1e-9, `namn ${i}: ${at}`);
      assert.ok(x < children[i].b * total && x + widths[i] > children[i].a * total, `namn ${i} når inte sitt segment`);
      end = x + widths[i];
    });
    return at.map(x => x != null);
  };
  assert.deepEqual(check(kids([0.53, 0.35, 0.12]), [68, 66, 66], 336), [true, true, true], 'fanerozoikum i 400 px: alla tre namnen, också Kenozoikum');
  assert.deepEqual(check(kids([0.05, 0.12, 0.2, 0.22, 0.22, 0.19]), [58, 54, 80, 72, 70, 68], 336), [false, false, true, true, true, true]);
  assert.deepEqual(placeLabels(kids([1]), [500], 336), [null]);
});
