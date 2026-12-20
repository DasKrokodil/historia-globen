// Knappen Teman, kortlistan och temakortet med temats linjer (#3465, del av #3460, etapp 2).
// Temats linjer härleds ur route.event mot temats händelser (ingen datamodelländring), lagret dämpar övriga linjer när en betoning är satt,
// och texterna finns på alla fem språk. Webbläsarkontrollen "knappen Teman" i tests/webblasare.mjs provar knappen, listan och kortet i en riktig sida.
// node --test tests/teman-knapp.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';
import { themeRouteIds } from '../js/theme-lines.js';

// Linjelagret importerar moduler som hämtar three.js från en adress; här byts den mot en tom modul (ingenting ritas)
register('data:text/javascript,' + encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    if (specifier.startsWith('https://')) return { url: 'data:text/javascript,export default {}', shortCircuit: true };
    return next(specifier, context);
  }
`));
const { LinesLayer } = await import('../js/layers/lines.js');

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dicts = Object.fromEntries(LANGS.map(l => [l, json(`data/ui/${l}.json`)]));

const route = (id, event, review = 'source-checked', from = 1900, path = [[0, 0], [20, 0]]) =>
  ({ id, kind: 'trade', category: 'vetenskap', review, title: { sv: id }, event, legs: [{ from, to: from + 10, path }] });

test('temats linjer är de synliga linjer vars event är en av temats händelser', () => {
  const routes = [route('a', 'e1'), route('b', 'e2'), route('c', 'e1', 'draft'), route('d', undefined), route('e', 'e9'), route('f', 'e2', 'two-sources')];
  assert.deepEqual([...themeRouteIds(routes, new Set(['e1', 'e2']))].sort(), ['a', 'b', 'f']);
  assert.equal(themeRouteIds(routes, new Set()).size, 0);
  assert.equal(themeRouteIds(null, new Set(['e1'])).size, 0);
});

test('mot den riktiga datan: varje tema får de linjer som dess händelser pekar på, och teman utan sådana får inga', () => {
  const index = json('data/routes/index.json');
  const routes = index.files.map(f => typeof f === 'string' ? f : f.file).flatMap(f => json(f.includes('/') ? f : `data/routes/${f}`).routes);
  const themes = json('data/teman.json').themes;
  let total = 0;
  for (const th of themes) {
    const ids = themeRouteIds(routes, new Set(th.events));
    for (const id of ids) {
      const r = routes.find(x => x.id === id);
      assert.ok(th.events.includes(r.event), `${th.id}: ${id} pekar på ${r.event}, som inte ingår i temat`);
    }
    total += ids.size;
  }
  assert.ok(total > 0, 'minst ett tema har linjer (transport och kommunikation, mat)');
  assert.ok(themeRouteIds(routes, new Set(themes.find(t => t.id === 'transport-kommunikation').events)).size > 0);
  // Ingen datamodelländring: temana har inget eget fält för linjer
  for (const th of themes) assert.ok(!('routes' in th) && !('lines' in th), `${th.id} har ett eget linjefält`);
});

const shown = (layer, year = 1905) => { layer.update({ year, window: 83, windowBefore: 83 }); return layer.active; };

test('utan betoning ritas alla linjer i full styrka; med betoning dämpas de som inte ingår, och betoningen kan tas bort igen', () => {
  const layer = new LinesLayer([route('mitt', 'e1'), route('annat', 'e2')]);
  assert.equal(layer.emphasis, null);
  const plain = shown(layer);
  assert.deepEqual(plain.map(a => [a.route.id, !!a.dim]), [['mitt', false], ['annat', false]]);
  const full = plain[0].alpha;
  assert.equal(plain[1].alpha, full);

  layer.emphasis = new Set(['mitt']);
  const emphasised = shown(layer);
  const by = Object.fromEntries(emphasised.map(a => [a.route.id, a]));
  assert.equal(by.mitt.alpha, full, 'temats linje i full styrka');
  assert.ok(!by.mitt.dim);
  assert.ok(by.annat.dim);
  assert.ok(by.annat.alpha > 0 && by.annat.alpha < full / 2, `den dämpade linjen syns men svagt (${by.annat.alpha} mot ${full})`);

  layer.emphasis = null;
  assert.deepEqual(shown(layer).map(a => [a.route.id, a.alpha, !!a.dim]), [['mitt', full, false], ['annat', full, false]], 'Visa alla linjer tar tillbaka alla');
});

test('en dämpad resa får inget skepp, och en linje i full styrka ritas sist så att den ligger överst', () => {
  const voyage = id => ({ id, kind: 'voyage', category: 'upptackt', review: 'source-checked', title: { sv: id }, event: id, legs: [{ from: 1900, to: 1910, path: [[0, 0], [20, 0]] }] });
  const layer = new LinesLayer([voyage('a'), voyage('b')]);
  layer.emphasis = new Set(['b']);
  const [a, b] = shown(layer, 1905);
  assert.equal(a.ships.length, 0, 'dämpad: inget skepp');
  assert.equal(b.ships.length, 1, 'betonad: skeppet finns kvar');
  // Ritordningen: de dämpade först. Prov via ett ritunderlag som noterar ordningen på linjernas strokes
  const strokes = [];
  const ctx = new Proxy({}, { get: (t, k) => k === 'globalAlpha' ? t.globalAlpha ?? 1 : k === 'stroke' ? () => strokes.push(t.globalAlpha) : (typeof k === 'string' && k !== 'then' ? (t[k] ?? (() => {})) : undefined), set: (t, k, v) => { t[k] = v; return true; } });
  layer.drawOverlay(ctx, 2048, 1024);
  assert.ok(strokes.length >= 4);
  assert.ok(strokes[0] < strokes.at(-1), 'det första som ritas är det dämpade');
});

test('ett klick träffar temats linje före en dämpad som ligger lika nära, men en dämpad linje går att träffa när den är ensam', () => {
  const layer = new LinesLayer([route('dampad', 'e2', 'source-checked', 1900, [[0, 0.1], [20, 0.1]]), route('mitt', 'e1', 'source-checked', 1900, [[0, 0.5], [20, 0.5]])]);
  layer.emphasis = new Set(['mitt']);
  shown(layer);
  // Punkten ligger närmare den dämpade linjen (0,1 grader) än temats (0,5), men båda ligger inom träffytan
  assert.equal(layer.hitTest(10, 0.2, 1.5).route.id, 'mitt');
  // Utanför temats träffyta men inom den dämpades
  assert.equal(layer.hitTest(10, -0.6, 1.0).route.id, 'dampad');
  layer.emphasis = null;
  shown(layer);
  assert.equal(layer.hitTest(10, 0.2, 1.5).route.id, 'dampad', 'utan betoning gäller närmaste linje som förut');
});

test('texterna för knappen Teman och temakortet finns på alla fem språk med samma platshållare', () => {
  const KEYS = ['top.themes', 'theme.scope.events', 'theme.scope.lines', 'theme.scope.start', 'theme.lines.all', 'theme.lines.theme',
    'theme.lines.onlyTheme', 'theme.lines.everything', 'theme.lines.off', 'theme.layersOn', 'theme.contents', 'theme.layers.title', 'theme.current'];
  const holders = v => [...new Set((Array.isArray(v) ? v.join(' ') : v).match(/\{\w+\}/g) ?? [])].sort().join();
  for (const key of KEYS) for (const l of LANGS) {
    assert.ok(dicts[l][key], `${l}: ${key} saknas`);
    assert.equal(holders(dicts[l][key]), holders(dicts.sv[key]), `${l}: ${key} har andra platshållare än svenskan`);
  }
  for (const key of ['theme.scope.events', 'theme.scope.lines']) for (const l of LANGS) assert.equal(dicts[l][key].length, 2, `${l}: ${key} ska ha en form för ett och en för flera`);
  assert.equal(dicts.sv['top.themes'], 'Teman');
});

test('Kom igång, Hjälp och Sök och följ nämner knappen Teman på alla fem språk', () => {
  const WORD = { sv: /knappen Teman/, en: /Themes button/, de: /Schaltfläche Themen/, es: /botón Temas/, fr: /bouton Thèmes/ };
  const intro = json('data/intro.json').steps.find(s => s.kind === 'choices');
  for (const l of LANGS) {
    assert.match(intro.text[l], WORD[l], `${l}: Kom igång nämner inte knappen`);
    assert.match(dicts[l]['help.s3t'], WORD[l], `${l}: Hjälp nämner inte knappen`);
    assert.match(dicts[l]['focus.themesHint'], WORD[l], `${l}: meningen i Sök och följ nämner inte knappen`);
  }
  assert.ok(read('index.html').includes(`>${dicts.sv['help.s3t']}</span>`), 'reservtexten i index.html är samma som sv.json');
});

test('knappen Teman står först under Utforska bland knapparna som blir kvar i mobilens Meny, och menyn följer stängregistret', () => {
  const html = read('index.html');
  const group = html.slice(html.indexOf('id="ag-explore"'), html.indexOf('<div class="extra-wrap">'));
  const ids = [...group.matchAll(/<button id="([^"]+)"/g)].map(m => m[1]);
  // Samtidigt och Händelser flyttas ut ur gruppen i smal skärm (js/ui/viewmenu.js), så Teman blir först kvar
  // Händelser (#4202) står bredvid Samtidigt och följer med det ut ur gruppen
  assert.deepEqual(ids.slice(0, 4), ['btn-panel', 'btn-events', 'btn-themes', 'btn-focus']);
  assert.match(html, /id="theme-menu"[^>]*class="[^"]*layer-menu/);
  // Lägenas Escape (Platt vy, Fokus, regionvyn) ser menyn genom registret (surfaces.anyOpen(), #3495 ersatte listan OVERLAY_IDS): den måste ha isOpen
  assert.match(read('js/main.js'), /surfaces\.register\('themes', 'meny'[^\n]*isOpen: \(\) => focusCtl\.themeMenu\.isOpen/);
  assert.match(read('js/main.js'), /surfaces\.register\('themes', 'meny'/);
  assert.match(read('css/style.css'), /\.app\.lesson #btn-themes/, 'Teman döljs i lektionsläget som Sök och följ');
});

test('temaikonerna finns lokalt och lämnar Förintelsen utan dekoration (#3653)', () => {
  const { themes } = JSON.parse(read('data/teman.json'));
  const icons = themes.filter(th => th.icon);
  assert.equal(icons.length, 8); // sju händelseteman och artstemat (#3722)
  assert.equal(themes.find(th => th.id === 'forintelsen').icon, undefined);
  assert.equal(themes.find(th => th.id === 'teknik').icon, 'press');
  for (const { icon } of icons) {
    assert.match(icon, /^[a-z0-9-]+$/);
    assert.match(read(`img/icons/${icon}.svg`), /<svg\b/);
  }
});
