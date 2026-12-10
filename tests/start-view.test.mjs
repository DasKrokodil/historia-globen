// Startbilden (#1317): reglerna i js/start-view.js. Zoomen är appens lägsta (0,8) på bred skärm utan delad adress, annars 1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startView, hasSharedAddress, START_ZOOM_WIDE, START_ZOOM_DEFAULT, WIDE_QUERY, chooseStartView, readSavedView, saveView, VIEW_KEY } from '../js/start-view.js';

test('bred skärm utan adress börjar på lägsta zoom över samma plats som förut', () => {
  assert.deepEqual(startView({ wide: true }), { lat: 34, lon: -50, zoom: 0.8 });
  assert.equal(START_ZOOM_WIDE, 0.8);
});

test('smal skärm och låg yta behåller zoom 1', () => {
  assert.deepEqual(startView({ wide: false }), { lat: 34, lon: -50, zoom: 1 });
  assert.equal(START_ZOOM_DEFAULT, 1);
  assert.match(WIDE_QUERY, /min-width: 761px/); // samma gräns som Visste du?-kortets ark nedtill
  assert.match(WIDE_QUERY, /min-height: 500px/); // låg yta (liggande telefon) är undantagen
});

test('en delad adress rör inte kameran: hash, äldre ?c= och ?tur= ger zoom 1', () => {
  for (const delad of [{ hash: '#y=1325' }, { hash: '#y=800&c=34,-50,1.6' }, { hash: '#t=tur&s=1' }, { search: '?c=56,13,3.2' }, { search: '?tur=forsta-varldskriget' }]) {
    assert.equal(hasSharedAddress(delad), true, JSON.stringify(delad));
    assert.equal(startView({ ...delad, wide: true }).zoom, 1, JSON.stringify(delad));
  }
});

test('en tom hash eller en fråga utan kamera räknas inte som delad adress', () => {
  for (const tom of [{ hash: '' }, { hash: '#' }, { search: '' }, { search: '?lang=sv' }, { search: '?ny=1' }]) {
    assert.equal(hasSharedAddress(tom), false, JSON.stringify(tom));
    assert.equal(startView({ ...tom, wide: true }).zoom, 0.8, JSON.stringify(tom));
  }
});

test('startzoomen är inom appens zoomgränser (Globe.setZoom: 0,8–3,2)', () => {
  const kalla = readFileSync(new URL('../js/globe.js', import.meta.url), 'utf8');
  assert.match(kalla, /Math\.max\(0\.8, z\)/, 'appens lägsta zoom är 0,8');
  assert.ok(START_ZOOM_WIDE >= 0.8 && START_ZOOM_WIDE <= 3.2);
});

// Startvyn (#2559): vilken vy i Lager sidan börjar i, och att datan i data/vyer.json håller det som beslutades 2026-11-30
const vyer = JSON.parse(readFileSync(new URL('../data/vyer.json', import.meta.url), 'utf8'));
const ids = vyer.views.map(v => v.id);

test('startvyn: delad adress går före sparat val, sparat val före nytt förval (#2559)', () => {
  const base = { defaultView: 'samtidigt', linkView: 'oversikt', ids };
  assert.equal(chooseStartView({ ...base }), 'samtidigt', 'nytt besök');
  assert.equal(chooseStartView({ ...base, saved: 'makt' }), 'makt', 'besökarens sparade val');
  assert.equal(chooseStartView({ ...base, shared: true, saved: 'makt' }), 'oversikt', 'en delad länk rör inte det sparade valet in i länken');
  assert.equal(chooseStartView({ ...base, saved: 'finns-inte' }), 'samtidigt', 'ett okänt id ger förvalet');
  assert.equal(chooseStartView({ defaultView: 'samtidigt', shared: true, ids }), 'samtidigt', 'utan linkView gäller förvalet');
});

test('startvyn: sparat val läses och skrivs bara som vyns id, och blockerad lagring ger inga fel (#2559)', () => {
  const mem = new Map();
  const store = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
  assert.equal(readSavedView(store), null);
  saveView('makt', store);
  assert.deepEqual([...mem], [[VIEW_KEY, 'makt']]);
  assert.equal(readSavedView(store), 'makt');
  saveView(null, store);
  assert.equal(readSavedView(store), null);
  const blocked = { getItem() { throw new Error('blockerad'); }, setItem() { throw new Error('blockerad'); }, removeItem() { throw new Error('blockerad'); } };
  assert.equal(readSavedView(blocked), null);
  assert.doesNotThrow(() => saveView('makt', blocked));
  assert.equal(readSavedView(null), null);
});

test('startvyn i datan: Visste du? utan riken och religioner, länkar som förut i Översikt, startåret har kort (#2559)', () => {
  const first = vyer.views.find(v => v.id === vyer.defaultView);
  assert.ok(first, `defaultView ${vyer.defaultView} finns bland vyerna`);
  assert.deepEqual(first.layers, ['funfacts'], 'bara Visste du?-kortet (och dess egna händelser)');
  assert.equal(first.tag ?? null, null);
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    assert.ok(first.name?.[lang] && first.description?.[lang], `namn och beskrivning på ${lang}`);
  }
  assert.ok(ids.includes(vyer.linkView), `linkView ${vyer.linkView} finns bland vyerna`);
  assert.ok(Number.isInteger(vyer.startYear), 'startYear är ett heltal');
  // Kortet måste gälla det visade året: minst ett synligt kort som jämför flera händelser
  const { funfacts } = JSON.parse(readFileSync(new URL('../data/funfacts.json', import.meta.url), 'utf8'));
  const visible = r => r === 'source-checked' || r === 'two-sources';
  const cards = funfacts.filter(f => visible(f.review) && f.events?.length > 1 && f.show[0] <= vyer.startYear && f.show[1] >= vyer.startYear);
  assert.ok(cards.length >= 1, `inget synligt Visste du?-kort med flera händelser år ${vyer.startYear}`);
});
