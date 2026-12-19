// Stater utan känd gräns (#2930, capitalPoint): när romben syns, träffytan och årtalen som text.
// Testposten är påhittad och tydligt märkt; den ligger bara i testet, aldrig i data/ (pilotdatan kommer i #2931).
// Varje språk får en egen process eftersom i18n.js väljer språk vid import.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const mod = new URL('../js/capital-point.js', import.meta.url).href;
const ui = lang => JSON.parse(readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));

const run = (lang, body) => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    globalThis.location = { search: '?lang=${lang}' };
    const cp = await import(${JSON.stringify(mod)});
    const state = (changes = {}) => ({ id: 'teststat-2930', name: { sv: 'Teststat (testpost)' }, color: '#b07a3a', from: 1100, to: 1300, polities: [],
      capitalPoint: { point: { type: 'Point', coordinates: [10, 5] }, capital: { name: { sv: 'Teststaden' } },
        founded: 1100, dissolved: 1300, edtf: '1100/1300', precision: 9, sources: ['wikidata'], review: 'source-checked', ...changes } });
    ${body}
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
};

test('romben syns bara de år staten fanns och bara med en status som får visas (#2930)', () => {
  const got = run('sv', `
    const g = state(), draft = { ...state({ review: 'draft' }), id: 'utkast' }, withFile = { ...state(), id: 'med-fil', file: 'data/empires/x.json' };
    const vanished = { id: 'forsvunnet', vanished: { point: { type: 'Point', coordinates: [1, 1] }, founded: 1, dissolved: 2 } };
    const ids = year => cp.activeCapitalPoints([g, draft, withFile, vanished], year).map(x => x.id);
    console.log(JSON.stringify({
      before: ids(1099), first: ids(1100), mid: ids(1200), last: ids(1300), after: ids(1301),
      onlyOther: cp.activeCapitalPoints([g], 1200, 'annat-rike').length, onlySelf: cp.activeCapitalPoints([g], 1200, g.id).length,
      isGroup: [g, draft, withFile, vanished].map(cp.isCapitalPointGroup),
    }));
  `);
  assert.deepEqual(got.before, []);
  assert.deepEqual(got.first, ['teststat-2930']);
  assert.deepEqual(got.mid, ['teststat-2930']);
  assert.deepEqual(got.last, ['teststat-2930']);
  assert.deepEqual(got.after, []);
  assert.equal(got.onlyOther, 0, 'i Fokus för ett annat rike syns staten inte');
  assert.equal(got.onlySelf, 1, 'i Fokus för staten syns den');
  assert.deepEqual(got.isGroup, [true, true, false, false], 'en grupp med fil eller ett försvunnet land är ingen stat utan känd gräns');
});

test('träffytan räknas i grader runt huvudstaden, också över datumlinjen (#2930)', () => {
  const got = run('sv', `
    const g = state(), east = { ...state({ point: { type: 'Point', coordinates: [179.5, 0] } }), id: 'ost' };
    const near = (lon, lat) => cp.capitalPointsNear([g, east], 1200, lon, lat, 1, 1).map(x => x.id);
    console.log(JSON.stringify({ hit: near(10.5, 5.5), miss: near(11.2, 5), dateline: near(-179.8, 0.2), outside: cp.capitalPointsNear([g], 1400, 10, 5, 1, 1).length }));
  `);
  assert.deepEqual(got.hit, ['teststat-2930']);
  assert.deepEqual(got.miss, []);
  assert.deepEqual(got.dateline, ['ost']);
  assert.equal(got.outside, 0, 'utanför statens år går romben inte att träffa');
});

test('två tätt liggande romber: den närmaste väljs ensam, mitt emellan visas båda (#2982)', () => {
  const got = run('sv', `
    // Dahomey och Benin låg cirka 14 px isär utzoomat: 0,1 grad per skärmpixel och träffytan 22 px (finger)
    const a = { ...state({ point: { type: 'Point', coordinates: [10, 5] } }), id: 'a' }, b = { ...state({ point: { type: 'Point', coordinates: [11.4, 5] } }), id: 'b' };
    const tol = 2.2; // 22 px * 0,1 grad
    const pick = (lon, lat = 5) => cp.decisiveCapitalPoints([a, b], 1200, lon, lat, tol, tol).map(x => x.id);
    const plain = lon => cp.capitalPointsNear([a, b], 1200, lon, 5, tol, tol).map(x => x.id);
    console.log(JSON.stringify({ onA: pick(10.2), offA: pick(9.3), beside: pick(10.6), mid: pick(10.7, 6), nearB: pick(11.0), onB: pick(11.5), far: pick(20),
      plainOnA: plain(10.2), only: cp.decisiveCapitalPoints([a], 1200, 10.1, 5, tol, tol).map(x => x.id) }));
  `);
  assert.deepEqual(got.onA, ['a'], 'ett tryck nära Dahomey ger Dahomey direkt');
  assert.deepEqual(got.offA, ['a'], 'också på sidan bort från grannen');
  assert.deepEqual(got.beside, ['a'], 'på linjen mellan dem är det alltid den närmaste');
  assert.deepEqual(got.mid, ['a', 'b'], 'ett tryck mitt emellan, vid sidan av linjen mellan dem, går inte att avgöra: valmenyn visar båda, närmast först');
  assert.deepEqual(got.nearB, ['b'], 'och nära den andra ger den andra direkt');
  assert.deepEqual(got.onB, ['b']);
  assert.deepEqual(got.far, []);
  assert.deepEqual(got.plainOnA, ['a', 'b'], 'capitalPointsNear är oförändrad: båda träffas');
  assert.deepEqual(got.only, ['a']);
});

test('närmaste romben i skärmpixlar, sökningen och teckningen (#2930)', async () => {
  const got = run('sv', `
    const g = state();
    const deg = { lon: 0.1, lat: 0.1 }; // 0,1 grad per skärmpixel
    const near = cp.nearestCapitalPoint([g], 1200, 10.5, 5, deg, 12), far = cp.nearestCapitalPoint([g], 1200, 12, 5, deg, 12);
    const calls = [];
    const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => calls.push(k), set: (o, k, v) => { o[k] = v; if (k === 'strokeStyle' || k === 'fillStyle') calls.push(k + '=' + v); return true; } });
    cp.drawRhombus(ctx, 0, 0, 8, '#123456', 1);
    console.log(JSON.stringify({ near: near && [near.group.id, Math.round(near.px)], far, calls }));
  `);
  assert.deepEqual(got.near, ['teststat-2930', 5]);
  assert.equal(got.far, null);
  const strokes = got.calls.filter(c => c.startsWith('strokeStyle='));
  assert.equal(strokes[0], 'strokeStyle=#f6e7c4', 'pergamentkonturen ritas först (ytterst), oavsett statens färg');
  assert.ok(got.calls.includes('fillStyle=#123456'));
  const { buildIndex, search } = await import(new URL('../js/search-index.js', import.meta.url).href);
  const index = buildIndex({ empireGroups: [{ id: 'teststat-2930', name: { sv: 'Teststat (testpost)' }, from: 1100, to: 1300, polities: [],
    capitalPoint: { capital: { name: { sv: 'Teststaden', en: 'Test city' } } } }] });
  assert.deepEqual(index[0].places, ['teststaden', 'test city'], 'huvudstaden går att söka');
  assert.equal(typeof search, 'function');
});

test('teckenförklaringen har en egen lista med romben för stater utan känd gräns (#2930)', () => {
  const legendMod = new URL('../js/ui/legend.js', import.meta.url).href;
  const i18nMod = new URL('../js/i18n.js', import.meta.url).href;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    globalThis.location = { search: '?lang=sv' };
    globalThis.document = { activeElement: null };
    globalThis.innerWidth = 1400; globalThis.innerHeight = 900;
    const { EmpireLegend } = await import(${JSON.stringify(legendMod)});
    const { ui } = await import(${JSON.stringify(i18nMod)});
    const element = () => ({ hidden: true, innerHTML: '', style: {}, contains: () => false, querySelector: () => null, setAttribute() {} });
    const state = { id: 'teststat-2930', name: { sv: 'Teststat (testpost)' }, color: '#b07a3a', capitalPoint: { founded: 1100, dissolved: 1300 } };
    const empire = { id: 'testrike', name: { sv: 'Testrike' }, color: '#123456' };
    const legend = Object.assign(Object.create(EmpireLegend.prototype), { legend: element(), visible: true, open: true, text: {},
      items: [{ group: state, colonial: false }, { group: empire, colonial: false }] });
    legend.render();
    const html = legend.legend.innerHTML;
    const heading = html.indexOf(ui('legend.capitalPoint')), more = html.indexOf('el-more');
    console.log(JSON.stringify({ heading, more, state: html.includes('class="el-state"'), stateInList: html.indexOf('teststat-2930') > heading && html.indexOf('teststat-2930') < more }));
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const got = JSON.parse(result.stdout);
  assert.ok(got.heading >= 0, 'rubriken legend.capitalPoint saknas');
  assert.ok(got.state, 'romben (el-state) saknas');
  assert.ok(got.stateInList, 'staten ska stå i sin egen lista, inte bland övriga riken');
});

for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
  test(`årtalen och de nya texterna på ${lang} (#2930)`, () => {
    const got = run(lang, `
      console.log(JSON.stringify({
        years: cp.capitalPointSpan(state().capitalPoint),
        approx: cp.capitalPointSpan(state({ edtf: '1100~/1300~' }).capitalPoint),
        century: cp.capitalPointSpan(state({ precision: 7, founded: 1201, dissolved: 1350 }).capitalPoint),
        sameCentury: cp.capitalPointSpan(state({ precision: 7, founded: 1201, dissolved: 1250 }).capitalPoint),
        bce: cp.capitalPointSpan(state({ founded: -499, dissolved: -199, edtf: '-0500/-0200' }).capitalPoint),
      }));
    `);
    const d = ui(lang);
    assert.equal(got.years, '1100–1300');
    assert.ok(got.approx.startsWith(d['time.approx']), `cirka bara när edtf säger det: ${got.approx}`);
    assert.ok(got.century.includes('–'), `två århundraden ger ett spann: ${got.century}`);
    assert.ok(!got.sameCentury.includes('–'), `samma århundrade ges en gång: ${got.sameCentury}`);
    assert.ok(got.bce.includes(d['time.bce']), `före vår tideräkning: ${got.bce}`);
    if (lang === 'sv') {
      assert.equal(got.century, '1200-talet–1300-talet');
      assert.equal(got.bce, '500–200 f.Kr.');
    }
    for (const key of ['facts.kind.capitalPoint', 'facts.capitalPoint.noBorder', 'facts.capitalPoint.span', 'facts.capitalPoint.capital',
      'focus.capitalPoint', 'legend.capitalPoint', 'marks.capitalPoint', 'sources.capitalPoint', 'review.subjectHelp.Staten']) {
      assert.ok(d[key], `${lang}.json saknar ${key}`);
    }
    if (lang !== 'sv') for (const key of ['review.subject.Staten', 'review.subject.Årtal och huvudstad']) assert.ok(d[key], `${lang}.json saknar ${key}`);
  });
}
