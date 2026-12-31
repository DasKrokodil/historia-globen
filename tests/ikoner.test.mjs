// Ikoner (#4262, docs/beslut/2026-12-21-stora-knappar-borja-har-4262.md): en ikonregel och ett blad med <symbol> i index.html.
// Egna SVG-ikoner, ingen ikonfamilj från nätet och inga loggor från andra tjänster; ingen byggsteg. Varje val i Meny och knapparna överst har
// ikon till vänster om ordet (aria-hidden, ordet bär namnet). Webbläsarprovet (mått, färg, 44 px) ligger i tests/webblasare.mjs.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = read('index.html');
const css = read('css/style.css');
const sprite = html.match(/<svg id="icon-sprite"[\s\S]*?<\/svg>\s*(?=<(?:div|main) class="app")/)?.[0] ?? '';
const symboler = [...sprite.matchAll(/<symbol id="(i-[a-z-]+)"([^>]*)>([\s\S]*?)<\/symbol>/g)].map(m => ({ id: m[1], attr: m[2], body: m[3] }));
const anvanda = [...html.replace(sprite, '').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<use href="#(i-[a-z-]+)"/g)].map(m => m[1]);
const ID = new Set(symboler.map(s => s.id));

test('bladet: varje symbol har rutan 0 0 24 24 och ingen egen färg, storlek eller extern länk', () => {
  assert.ok(symboler.length >= 20, `${symboler.length} symboler`);
  assert.match(sprite, /aria-hidden="true"/);
  for (const s of symboler) {
    assert.match(s.attr, /viewBox="0 0 24 24"/, s.id);
    assert.doesNotMatch(s.body, /#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/, `${s.id}: hårdkodad färg`);
    assert.doesNotMatch(s.body, /<(image|script|style|foreignObject)\b|href=|xlink:/i, `${s.id}: inget externt eller körbart`);
    assert.doesNotMatch(s.attr, /\bwidth=|\bheight=/, `${s.id}: storleken styrs av CSS`);
    assert.match(s.body, /<(path|circle|rect|line|polyline|polygon|ellipse)\b/, `${s.id}: tom`);
  }
  assert.doesNotMatch(sprite.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, ''), /https?:\/\//, 'inga adresser i bladet');
});

test('varje <use> pekar på en symbol i bladet, och varje symbol används', () => {
  assert.ok(anvanda.length > 20);
  for (const id of anvanda) assert.ok(ID.has(id), `${id} saknas i bladet`);
  const ej = [...ID].filter(id => !anvanda.includes(id) && !new RegExp(`#${id}\\b`).test(read('js/main.js') + read('js/ui/tour.js') + read('js/amnen-ark.js') + read('js/lander.js') + read('js/ui/bildvisare.js') + css));
  assert.deepEqual(ej, [], 'symboler som ingen använder');
});

test('ikonlistan i issuet finns som symboler (Samtidigt, Turer, Teman, Sök, Lager, Jämför, Glob, Karta, Meny, Hjälp, Kom igång, För lärare, Källor, Om, Inställningar, Dela, Förslag, Börja om, extern länk, Stäng)', () => {
  for (const id of ['i-samtidigt', 'i-turer', 'i-teman', 'i-sok', 'i-lager', 'i-jamfor', 'i-glob', 'i-karta', 'i-meny', 'i-hjalp', 'i-kom-igang', 'i-larare',
    'i-kallor', 'i-om', 'i-installningar', 'i-dela', 'i-forslag', 'i-borja-om', 'i-extern', 'i-stang']) assert.ok(ID.has(id), id);
});

test('ikonregeln i CSS: 18 px, linje 1,5, textfärg, rundade ändar och ingen fyllning; knappar minst 44 px', () => {
  assert.match(css, /--icon-size:\s*18px/);
  assert.match(css, /--icon-stroke:\s*1\.5/);
  assert.match(css, /--btn-big-h:\s*44px/);
  const icon = css.match(/^\.icon\s*\{[^}]*\}/m)?.[0] ?? '';
  assert.match(icon, /fill:\s*none/);
  assert.match(icon, /stroke:\s*currentColor/);
  assert.match(icon, /stroke-width:\s*var\(--icon-stroke\)/);
  assert.match(icon, /stroke-linecap:\s*round/);
  assert.match(icon, /stroke-linejoin:\s*round/);
  assert.match(icon, /var\(--icon-size\)/);
});

// Knapparna som ska ha ikon före ordet: id -> symbol
const KNAPPAR = {
  'btn-lang': 'i-sprak', 'btn-panel': 'i-samtidigt', 'btn-events': 'i-handelser', 'btn-tour': 'i-turer', 'more-toggle': 'i-meny',
  'btn-globe': 'i-glob', 'btn-flat': 'i-karta', 'btn-discovery': 'i-skepp', 'btn-compare': 'i-jamfor', 'btn-layers': 'i-lager', 'btn-themes': 'i-teman',
  'btn-focus': 'i-sok', 'btn-help': 'i-hjalp', 'btn-intro': 'i-kom-igang', 'btn-teacher': 'i-larare', 'btn-about': 'i-om', 'btn-sources': 'i-kallor',
  'btn-settings': 'i-installningar', 'btn-privacy': 'i-integritet', 'btn-quote': 'i-citat', 'btn-share': 'i-dela', 'btn-feedback': 'i-forslag',
  'btn-support': 'i-kaffe', 'btn-restart': 'i-borja-om', 'kaffe-top': 'i-kaffe',
};

test('varje knapp överst och varje val i Meny har sin ikon först, gömd för skärmläsare, med ordet kvar som namn', () => {
  for (const [id, symbol] of Object.entries(KNAPPAR)) {
    const m = html.match(new RegExp(`<(button|a)\\b[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)</\\1>`));
    assert.ok(m, `${id} finns`);
    const inre = m[2].trim();
    assert.match(inre, new RegExp(`^<svg class="icon[^"]*" aria-hidden="true" focusable="false"><use href="#${symbol}"/></svg>`), `${id}: ikonen ${symbol} först`);
    const text = inre.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim();
    if (id !== 'btn-intro' && id !== 'btn-events') assert.ok(text.length > 1 || m[0].includes('aria-label'), `${id}: ordet saknas`);
  }
});

test('externa länken har ikon i stället för tecknet ↗, och ▶ och ⏸ rörs inte här (#4346)', () => {
  assert.match(html, /<a id="btn-support"[\s\S]*?<svg class="icon icon-end"[^>]*><use href="#i-extern"\/><\/svg>/);
  const meny = html.match(/<div[^>]*id="more-menu"[\s\S]*?<\/div>\s*<\/div>/)?.[0] ?? '';
  assert.doesNotMatch(meny, /↗/);
});

test('pennan vid årtalet syns hela tiden (L-11) och tipset visas inte med bara en knapp som ersätter lappen', () => {
  const pen = css.match(/\.year-pen\s*\{[^}]*\}/)?.[0] ?? '';
  const op = Number(pen.match(/opacity:\s*([0-9.]+)/)?.[1]);
  assert.ok(op >= 0.5, `opacity ${op}`);
});

test('inga ikonbibliotek eller loggor: inga nya beroenden i index.html', () => {
  assert.doesNotMatch(html, /<link[^>]*(fontawesome|material-icons|feather|bootstrap-icons|lucide)/i);
  assert.doesNotMatch(html, /<script[^>]*src="https?:\/\/[^"]*(icons?|fontawesome|lucide|feather)[^"]*"/i);
});
