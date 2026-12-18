// Jordens skalpost (#3778): segment, upplösning, steg, uppspelningsfart och kartsteg ur data/geologi.json och data/forntida-kartsteg.json.
// Inget ändras i människans läge (tests/skalpost.test.mjs). Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HUMAN_SCALES } from '../js/time-scale.js';
import {
  buildGeologicScale, SEGMENT_UNITS, stepAt, roundMa, maToPos, posToMa, unitsAt, levelAt, speedsAt, mapStepAt, MAP_OLDER_LIMIT_MA,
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
