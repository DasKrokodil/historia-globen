// "Just nu"-raden (#3466, del av #3460): vad märkena säger och gör. Kör: node --test 'tests/*.test.mjs'
// Raden ritas av js/ui/justnu.js; innehållet räknas i js/just-nu-rules.js (rena funktioner), och prövas här på alla fem språk med de riktiga
// språkfilerna. Webbläsarprovet (tests/webblasare.mjs, "Just nu-raden …") prövar raden på sidan: knappar, tangentbord, 400 px.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { justNuModel, removedMessage, KIND_KEYS, IGNORES_CATEGORIES } from '../js/just-nu-rules.js';
import { FOCUS_TYPES } from '../js/state.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

/** Texterna på ett språk, som sidan hämtar dem (ui och pluralUi i js/model.js), men en nyckel som saknas kastar. */
function textFor(lang) {
  const dict = JSON.parse(read(`data/ui/${lang}.json`));
  const get = key => { if (!(key in dict)) throw new Error(`${lang}.json saknar ${key}`); return dict[key]; };
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
  return {
    ui: (key, vars = {}) => (typeof get(key) === 'string' ? fill(get(key), vars) : get(key)),
    plural: (key, n, vars = {}) => fill(get(key)[n === 1 ? 0 : 1], { n, ...vars }),
    group: n => String(n),
  };
}

const theme = { type: 'theme', name: 'Himlen' };
const base = { focus: theme, view: { id: 'samtidigt', name: 'Visste du?', isDefault: true }, window: { fine: false, n: 83, at: '1325' }, categories: { on: 14, total: 14 } };

test('utan fokus finns ingen rad: underrubriken står kvar', () => {
  assert.equal(justNuModel({ ...base, focus: null }, textFor('sv')), null);
});

test('raden har märken i ordningen läge, vy, tidsfönster och kategorier, och ingen återställningsknapp (#4363)', () => {
  const model = justNuModel(base, textFor('sv'));
  assert.deepEqual(model.chips.map(c => c.id), ['focus', 'view', 'window', 'categories']);
  assert.equal(model.chips[0].text, 'Tema: Himlen');
  assert.equal(model.chips[1].text, 'Visste du?');
  assert.equal(model.chips[2].text, 'Visar ±83 år runt 1325');
  assert.equal(model.chips[3].text, 'Alla kategorier');
  assert.equal(model.reset, undefined, 'Börja om från början ligger bara i Meny (#4363, T-15)');
});

test('bara märken med en egen kontroll har ×: det man följer alltid, vyn och kategorierna bara när de avviker', () => {
  const grund = justNuModel(base, textFor('sv')).chips;
  assert.deepEqual(grund.map(c => c.remove?.action ?? null), ['focus', null, null, null], 'startvyn och alla kategorier har inget att ta bort');
  const avvikande = justNuModel({ ...base, view: { id: 'resor', name: 'Resor och handel', isDefault: false }, categories: { on: 5, total: 14 } }, textFor('sv')).chips;
  assert.deepEqual(avvikande.map(c => c.remove?.action ?? null), ['focus', 'view', null, 'categories']);
  assert.equal(avvikande[3].text, '5 av 14 kategorier');
  const anpassad = justNuModel({ ...base, view: { id: null, name: 'Anpassad', isDefault: false } }, textFor('sv')).chips;
  assert.equal(anpassad[1].remove.action, 'view', 'Anpassad går också att ta bort: den leder till startvyn');
});

test('tidsfönstret är en klartext-mening med förklaring, och ingen kontroll ändrar det', () => {
  const sv = justNuModel(base, textFor('sv')).chips[2];
  assert.match(sv.text, /±83 år runt 1325/, 'N år runt året, så att det syns runt vilket år (#4363, T-15)');
  assert.match(sv.title, /tidsfönstret/);
  assert.equal(sv.remove, null, 'tidsfönstret följer det man följer: ett × vore en ny kontroll');
  const dagar = justNuModel({ ...base, window: { fine: true, n: 1, at: '22 jan 1914' } }, textFor('sv')).chips[2];
  assert.equal(dagar.text, 'Visar ±1 dag runt 22 jan 1914');
  assert.equal(justNuModel({ ...base, window: { fine: true, n: 12, at: '22 jan 1914' } }, textFor('sv')).chips[2].text, 'Visar ±12 dagar runt 22 jan 1914');
  const karta = justNuModel({ ...base, window: { placeMapYear: '1680' } }, textFor('sv')).chips[2];
  assert.equal(karta.text, 'Visar händelser som har börjat senast 1680');
  assert.ok(karta.title);
});

test('temat och platsen säger att kategorierna inte gäller medan man följer dem, krig och rike gör det inte', () => {
  for (const type of Object.keys(KIND_KEYS)) {
    const chip = justNuModel({ ...base, focus: { type, name: 'X' } }, textFor('sv')).chips[3];
    assert.equal(!!chip.title, type in IGNORES_CATEGORIES, type);
  }
});

test('varje fokustyp har ett ord i märket, och märket säger typen och namnet', () => {
  assert.deepEqual(Object.keys(KIND_KEYS).sort(), [...FOCUS_TYPES].sort(), 'en ny fokustyp i js/state.js behöver ett ord i KIND_KEYS');
  const sv = textFor('sv');
  const ord = { war: 'Krig', empire: 'Stat', religion: 'Religion', route: 'Resa', theme: 'Tema', place: 'Plats' };
  for (const type of FOCUS_TYPES) assert.equal(justNuModel({ ...base, focus: { type, name: 'Namn' } }, sv).chips[0].text, `${ord[type]}: Namn`);
});

for (const lang of LANGS) {
  test(`${lang}: varje text finns, ×-knappens namn innehåller märkets synliga text och börjar inte med tecknet ×`, () => {
    const text = textFor(lang);
    for (const type of FOCUS_TYPES) {
      const model = justNuModel({
        focus: { type, name: 'Namn' }, view: { id: 'resor', name: 'Vynamn', isDefault: false },
        window: { fine: false, n: 12000, at: '1325' }, categories: { on: 3, total: 14 },
      }, text);
      for (const chip of model.chips) {
        assert.ok(chip.text.trim(), `${lang} ${type} ${chip.id}: märket är tomt`);
        assert.ok(!/\{\w+\}/.test(`${chip.text} ${chip.title} ${chip.srPrefix}`), `${lang} ${type} ${chip.id}: en platshållare blev kvar`);
        if (chip.remove) {
          assert.ok(chip.remove.label.includes(chip.text), `${lang} ${chip.id}: "${chip.remove.label}" innehåller inte "${chip.text}" (WCAG 2.5.3)`);
          assert.ok(!chip.remove.label.startsWith('×'));
        }
      }
      assert.ok(removedMessage(model.chips[0], text).includes(model.chips[0].text));
    }
  });
  test(`${lang}: tidsfönstret i dagar och år, ett och flera, och platsens karta`, () => {
    const text = textFor(lang);
    const win = window => justNuModel({ ...base, window }, text).chips.find(c => c.id === 'window');
    for (const w of [{ fine: false, n: 1, at: '1325' }, { fine: false, n: 83, at: '1325' }, { fine: true, n: 1, at: '22 jan 1914' }, { fine: true, n: 9, at: '22 jan 1914' }]) {
      assert.ok(win(w).text.includes(String(w.n)), `${lang}: ${win(w).text}`);
      assert.ok(win(w).text.includes(w.at), `${lang}: året eller datumet står i märket: ${win(w).text}`);
      assert.ok(win(w).text.includes('±'), `${lang}: ±N: ${win(w).text}`);
      assert.ok(win(w).title);
    }
    const ettOchFlera = fine => [win({ fine, n: 1, at: 'X' }).text, win({ fine, n: 2, at: 'X' }).text.replace('2', '1')];
    assert.notEqual(...ettOchFlera(true), `${lang}: en dag och flera dagar skiljer sig`);
    if (lang !== 'sv') assert.notEqual(...ettOchFlera(false), `${lang}: ett år och flera år skiljer sig`); // svenskan har samma ord i båda formerna
    assert.ok(win({ placeMapYear: '1680' }).text.includes('1680'));
  });
}

// ×:en gör det kontrollerna redan gör (rubriken i js/ui/justnu.js): provet låser att de kontrollerna finns kvar med samma uppgift, så att en ändring där inte
// tyst gör att raden gör något annat än kontrollen.
test('åtgärderna är de befintliga kontrollernas egna', () => {
  const justnu = read('js/ui/justnu.js'), index = read('index.html'), layers = read('js/ui/layers.js'), panel = read('js/ui/panel.js'), main = read('js/main.js');
  assert.match(index, /id="focus-exit"/);
  assert.match(main, /\$\('focus-exit'\)\.addEventListener\('click'/);
  assert.match(justnu, /\$\('focus-exit'\)\.click\(\)/, 'det man följer tas bort med Tillbaka till hela tiden');
  assert.match(layers, /restore\.addEventListener\('click', \(\) => \{ this\.applyView\(this\.views\.defaultView \?\? 'standard', true\); this\.onChoose\(null\); \}\)/);
  assert.match(justnu, /layers\.applyView\(layers\.views\.defaultView \?\? 'standard', true\);\s*layers\.onChoose\(null\);/, 'vyn återgår som Återställ i Lager');
  assert.match(panel, /this\.setFilters\(this\.allCategories\);/);
  assert.match(justnu, /app\.panel\.setFilters\(app\.panel\.allCategories\)/, 'kategorierna återgår som Visa alla kategorier');
});

// En enda återställning (#3501, beslut D4, #4363): Börja om från början ligger bara i Meny (js/controllers/restart.js). Raden Just nu har ingen knapp för den
// (T-15: den hör hemma i menyn, inte bland märkena).
test('Börja om från början finns bara i Meny, inte i raden Just nu', () => {
  const justnu = read('js/ui/justnu.js'), restart = read('js/controllers/restart.js'), main = read('js/main.js'), index = read('index.html');
  assert.ok(!/just-nu-reset/.test(justnu + index + read('css/style.css')), 'knappen i raden är borta');
  assert.match(restart, /\$\('restart-yes'\)\?\.addEventListener\('click', \(\) => run\(button\)\)/, 'Ja i Meny anropar run (Meny frågar först, #4261)');
  assert.match(main, /app\.restart = createRestart\(/);
  const more = index.slice(index.indexOf('<div class="menu-end"'), index.indexOf('<aside id="help"')); // Börja om från början står sist i Meny (#3500, #4261)
  assert.equal((more.match(/id="btn-restart"/g) ?? []).length, 1, 'en återställning i Meny');
  assert.ok(!/Börja om</.test(more), 'Börja om finns inte kvar som knapp i Mer');
  for (const step of ['app.range?.close()', 'app.endFocus(false)', 'app.restoreStartPreset', 'panel.setFilters(panel.allCategories)', 'timeline.resetSpeed()', 'timeline.year = startYear', 'app.select(null)', 'surfaces.closeAll()', 'globe.flyTo(start.lat']) {
    assert.ok(restart.includes(step), `återställningen saknar ${step}`);
  }
  for (const lang of LANGS) {
    const d = JSON.parse(read(`data/ui/${lang}.json`));
    for (const key of ['restart.button', 'restart.title', 'restart.locked', 'restart.done']) assert.ok(typeof d[key] === 'string' && d[key].trim(), `${lang}: ${key} saknas`);
    assert.equal(d['justnu.reset'], undefined, `${lang}: justnu.reset ersätts av restart.button`);
  }
});
