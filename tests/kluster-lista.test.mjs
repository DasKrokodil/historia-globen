// Klungor som inte kan delas (#3551): canSplit avgör om ett tryck ska zooma eller öppna listan, clusterRows ger raderna i listan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canSplit, clusterRows, cluster } from '../js/ui/clusters.js';

const m = (id, x, y, extra = {}) => ({ e: { id, start: 1900, category: 'war', title: { sv: id }, ...extra }, p: { x, y }, keep: false });

test('canSplit: händelser på exakt samma koordinat delas aldrig, hur långt man än zoomar', () => {
  const same = [m('a', 100, 100), m('b', 100, 100), m('c', 100, 100)];
  assert.equal(canSplit(same, 1), false);
  assert.equal(canSplit(same, 3.2), false);
  assert.equal(canSplit(same, 1000), false, 'även med en orimligt stor förstoring');
  assert.equal(canSplit(same, { x: 5, y: 5 }), false);
});

test('canSplit: zoomen redan störst (gain 1 eller mindre) ger false, även när medlemmarna ligger olika', () => {
  const two = [m('a', 100, 100), m('b', 120, 100)]; // 20 px isär: en klunga (radie 30)
  assert.equal(canSplit(two, 1), false);
  assert.equal(canSplit(two, 0.5), false);
  assert.equal(canSplit(two, 1.0000001), false, 'ett försumbart zoomsteg delar inget');
});

test('canSplit: en klunga som delas av största zoom ger true, annars false (radien 30 px)', () => {
  const two = [m('a', 100, 100), m('b', 110, 100)]; // 10 px isär
  assert.equal(canSplit(two, 2), false, '20 px: fortfarande en klunga');
  assert.equal(canSplit(two, 2.9), false, '29 px: fortfarande en klunga');
  assert.equal(canSplit(two, 3.1), true, '31 px: delas');
  assert.equal(canSplit(two, 3.2), true);
  assert.equal(canSplit(two, 3.2, 40), false, 'med en större radie (regionvyns högar) delas den inte');
});

test('canSplit: delas klungan i flera delar räcker det, även om några medlemmar ligger kvar ihop', () => {
  const trio = [m('a', 100, 100), m('b', 100, 100), m('c', 108, 100)]; // två på samma plats och en 8 px bort
  assert.equal(canSplit(trio, 4), true, 'c hamnar 32 px från a och b, som ligger kvar ihop');
  assert.equal(canSplit(trio, 3), false, '24 px: en klunga');
});

test('canSplit: gain per riktning ({ x, y }): öst–väst som inte växer delar inte en klunga som ligger i öst–väst', () => {
  const lag = [m('a', 100, 100), m('b', 110, 100)]; // bara i sidled
  assert.equal(canSplit(lag, { x: 1, y: 8 }), false);
  assert.equal(canSplit(lag, { x: 4, y: 1 }), true);
  const hog = [m('a', 100, 100), m('b', 100, 110)]; // bara i höjdled
  assert.equal(canSplit(hog, { x: 1, y: 4 }), true);
  assert.equal(canSplit(hog, { x: 8, y: 1 }), false);
  assert.equal(canSplit(hog, { x: 1, y: 1 }), false);
});

test('canSplit: färre än två medlemmar ger false', () => {
  assert.equal(canSplit([], 3), false);
  assert.equal(canSplit([m('a', 1, 1)], 3), false);
});

test('canSplit stämmer med cluster(): det som canSplit säger delas delas verkligen av klustringen efter förstoringen', () => {
  // Slumpade klungor: för varje klunga som cluster() ger vid skärmläget, och varje gain, ska canSplit ge samma svar som en omklustring
  let n = 0;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 200; k++) {
    const items = Array.from({ length: 12 }, (_, i) => ({ e: { id: `e${i}` }, p: { x: rnd() * 120, y: rnd() * 120 }, keep: false }));
    for (const c of cluster(items).clusters) {
      for (const gain of [1, 1.8, 3.2]) {
        const sprid = c.members.map(x => ({ e: x.e, p: { x: x.p.x * gain, y: x.p.y * gain }, keep: false }));
        const r = cluster(sprid);
        assert.equal(canSplit(c.members, gain), r.singles.length > 0 || r.clusters.length !== 1);
        n++;
      }
    }
  }
  assert.ok(n > 100, `provet prövade bara ${n} klungor`);
});

test('clusterRows: äldst först, lika år i klungans ordning, färg och titel ur kategori och rubrik', () => {
  const CAT = { war: { color: '#a33' }, art: { color: '#33a' } };
  const t = x => x.sv;
  const fy = y => `${y}`;
  const rows = clusterRows([
    m('c', 0, 0, { start: 1950 }), m('a', 0, 0, { start: 1948, category: 'art' }), m('b', 0, 0, { start: 1948 }), m('d', 0, 0, { start: 1948, category: 'okänd' }),
  ], CAT, t, fy);
  assert.deepEqual(rows.map(r => r.id), ['a', 'b', 'd', 'c']);
  assert.deepEqual(rows[0], { id: 'a', title: 'a', year: '1948', color: '#33a' });
  assert.equal(rows[1].color, '#a33');
  assert.equal(rows[2].color, '#d6b06a', 'okänd kategori: mässing');
});

test('cluster: händelser på samma skärmpunkt hamnar alltid i samma klunga, även när en klunga skapats emellan', () => {
  // L först, A går med L (25 px). X (50 px från L) blir en egen klunga, och B (samma punkt som A) hade förut hittat X före L i rutnätet.
  const it = (id, x) => ({ e: { id }, p: { x, y: 0 }, keep: false });
  const { clusters, singles } = cluster([it('L', 50), it('A', 25), it('X', 0), it('B', 25)]);
  const iKlunga = id => clusters.findIndex(c => c.members.some(m => m.e.id === id));
  assert.notEqual(iKlunga('A'), -1);
  assert.equal(iKlunga('A'), iKlunga('B'), 'A och B ligger på samma punkt och ska vara i samma klunga');
  assert.equal(singles.length + clusters.reduce((n, c) => n + c.members.length, 0), 4, 'ingen händelse tappas bort');
});
