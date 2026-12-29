// Hjälp i två nivåer och Mer-menyn (#3500, del av #3489 och #3460, docs/beslut/2026-12-12-hjalp-tva-nivaer.md).
// Nivå 1: tre korta steg. Nivå 2: hopfällda rader ("Läs om en plats", "Mer om tidslinjen", ordlistan, markörerna).
// Tangentbordsraderna (.help-kbd) visas bara med mus och tangentbord; ingen text som visas på pekskärm nämner tangenter.
// Mer-menyn: Hjälp och guide överst, Börja om sist och avskild. Webbläsarprovet för mått och pekskärm ligger i tests/webblasare.mjs
// ("Hjälp i två nivåer och Mer-menyn (#3500)").
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dicts = Object.fromEntries(LANGS.map(l => [l, json(`data/ui/${l}.json`)]));
const html = read('index.html');
const css = read('css/style.css');
const helpHtml = html.slice(html.indexOf('<aside id="help"'), html.indexOf('</aside>', html.indexOf('<aside id="help"')));
const menuHtml = html.slice(html.indexOf('<div id="more-menu"'), html.indexOf('<aside id="help"'));

// Tangentbordsord per språk. Texter som visas på pekskärm får inte innehålla något av dem.
const KEYBOARD = {
  sv: /tangentbord|piltangent|\bEnter\b|\bTab\b|\bHome\b|\bEnd\b/,
  en: /keyboard|arrow keys|\bEnter\b|\bTab\b|\bHome\b|\bEnd\b/,
  de: /Tastatur|Pfeiltasten|Eingabetaste|\bTab\b|\bPos1\b|\bEnde\b/,
  es: /teclado|flechas?\b|\bIntro\b|\bTab\b|\bInicio y Fin\b/,
  fr: /clavier|fléchées|\bEntrée\b|\bTab\b|\bDébut et Fin\b/,
};

/** Nycklarna på elementen i Hjälp som alltid syns (inte .help-kbd), med de hopfällda raderna öppna. */
function visibleHelpKeys() {
  const withoutKbd = helpHtml.replace(/<span class="help-kbd"[^>]*>.*?<\/span>/gs, '');
  return [...withoutKbd.matchAll(/data-i18n="(help\.[^"]+)"/g)].map(m => m[1]);
}

test('Hjälp börjar med tre korta steg, och resten ligger i hopfällda rader som är stängda från början', () => {
  const steps = helpHtml.match(/<ol class="help-steps">.*?<\/ol>/s)[0];
  assert.equal((steps.match(/<li>/g) ?? []).length, 3, 'Hjälp ska börja med exakt tre steg');
  for (const key of ['help.s1', 'help.s2', 'help.s3']) assert.ok(steps.includes(`data-i18n="${key}"`), `${key} är ett av de tre stegen`);
  for (const id of ['help-place', 'help-timeline', 'help-glossary']) {
    const tag = new RegExp(`<details id="${id}"[^>]*>`).exec(helpHtml)?.[0];
    assert.ok(tag, `${id} är en <details> (tangentbordsbar, hopfälld)`);
    assert.doesNotMatch(tag, /\sopen[\s>=]/, `${id} är stängd från början`);
  }
  // Ingen förklaring har tagits bort, bara flyttats: steg 4 och 5 och ordlistan finns kvar i Hjälp
  for (const key of ['help.s4', 'help.s4t', 'help.s5', 'help.s5t', 'help.moreTimeline', 'help.glossary.title', 'help.glossary.countryText', 'help.m5', 'help.m5k']) {
    assert.ok(helpHtml.includes(`data-i18n="${key}"`), `${key} finns kvar i Hjälp`);
  }
  // "Mer om tidslinjen" innehåller steg 5 (Två reglage)
  const timeline = helpHtml.match(/<details id="help-timeline".*?<\/details>/s)[0];
  assert.ok(timeline.includes('data-i18n="help.moreTimeline"') && timeline.includes('data-i18n="help.s5t"'));
  // Texten om teman (#3464) ligger kvar i steg 3
  assert.match(steps, /ämnen/i, 'steg 3 nämner fortfarande ämnena (förut teman, #5350 f)');
});

test('tangentbordsraderna har egna nycklar och göms utom med mus och tangentbord (hover: hover och pointer: fine)', () => {
  const kbd = [...helpHtml.matchAll(/class="help-kbd" data-i18n="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(kbd.sort(), ['help.m5k', 'help.s4k', 'help.s5k']);
  assert.match(css, /\.help-kbd \{ display: none; \}/, 'tangentbordsraderna är dolda som grundregel');
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{ \.help-kbd \{ display: inline; \} \}/, 'och visas bara med mus och tangentbord');
  for (const l of LANGS) for (const k of kbd) assert.ok(dicts[l][k]?.length > 20, `${l}: ${k} saknas`);
});

for (const l of LANGS) test(`${l}: texterna som visas på pekskärm nämner inga tangentbordsord, tangentbordsraderna gör det`, () => {
  const d = dicts[l];
  for (const key of visibleHelpKeys()) {
    if (key === 'help.title') continue;
    assert.doesNotMatch(d[key], KEYBOARD[l], `${l}: ${key} visas på pekskärm men nämner en tangent: ${d[key]}`);
  }
  for (const k of ['help.s4k', 'help.s5k', 'help.m5k']) assert.match(d[k], KEYBOARD[l], `${l}: ${k} är tangentbordsraden men nämner ingen tangent`);
  // Fakta och innebörd är desamma: gränsen, knapparnas namn och "Platt karta" finns kvar i de delar som visas för alla
  assert.match(d['help.s5t'], /3000/, `${l}: help.s5t nämner gränsen`);
  assert.ok(d['help.s5t'].length > 200, `${l}: help.s5t`);
  assert.ok(d['help.s4t'].includes(d['place.flatMap']), `${l}: help.s4t använder knappens namn`);
  assert.match(d['help.m5'], /\d|[:：]/, `${l}: help.m5 har klungans förklaring`);
});

test('franskan har hårt blanksteg före kolon i de nya texterna', () => {
  for (const k of ['help.s4k', 'help.s4t', 'help.m5', 'help.moreTimeline', 'restart.ask']) {
    assert.doesNotMatch(dicts.fr[k], /\S :/, `fr: ${k} har ett vanligt blanksteg före kolon`);
  }
  assert.match(dicts.fr['help.s4k'], /clavier :/);
});

test('artigt tilltal i de nya hjälptexterna: Sie, usted och vous (inte du, tú och tu)', () => {
  const joined = l => ['help.s4k', 'help.s5k', 'help.m5k', 'help.s4t', 'help.s5t'].map(k => dicts[l][k]).join(' ');
  assert.doesNotMatch(joined('de'), /\b(du|dich|dein\w*|Tippe|Bewege|drücke)\b/);
  assert.doesNotMatch(joined('es'), /\b(tú|tienes|mueve|pulsa|toca|acerca)\b/i);
  assert.doesNotMatch(joined('fr'), /\b(tu|toi|ton|ta|déplace|appuie|touche|zoome)\b/);
  assert.match(dicts.de['help.s4k'], /Bewegen Sie/);
  assert.match(dicts.es['help.s4k'], /\bmueva\b/);
  assert.match(dicts.fr['help.s4k'], /\bdéplacez\b/);
});

test('Menyn: För lärare överst, fem grupper (Karta, Visa, Hjälp, Om, Dela) och sist Börja om, avskilt och med en fråga (#4261, L-05)', () => {
  const order = [...menuHtml.matchAll(/<(button|a) id="(btn-[a-z]+)"|<div class="menu-top"|<span id="mg-[a-z]+-l" class="menu-label"[^>]*data-i18n="([^"]+)"|<div class="menu-end"/g)]
    .map(m => m[2] ?? (m[3] ? `label:${m[3]}` : (m[0].includes('menu-top') ? 'top' : 'end')));
  assert.deepEqual(order, [
    'top', 'btn-teacher',
    'label:menu.map', 'btn-globe', 'btn-flat', 'btn-discovery', 'btn-compare',
    'label:menu.show', 'btn-layers', 'btn-themes', 'btn-focus',
    'label:top.help', 'btn-help', 'btn-intro',
    'label:menu.about', 'btn-about', 'btn-sources', 'btn-settings', 'btn-privacy', 'btn-quote',
    'label:menu.share', 'btn-share', 'btn-feedback', 'btn-support',
    'end', 'btn-restart',
  ]);
  // Börja om från början (#4182, hette Återställ vyn #3501): samma id och samma nycklar för namn och förklaring; sist i menyn med en fråga (L-05)
  assert.match(menuHtml, /<button id="btn-restart"[^>]*data-i18n-title="restart\.title" data-i18n="restart\.button"><svg class="icon"[^>]*><use href="#i-borja-om"\/><\/svg>Börja om från början<\/button>/); // med ikon (#4262): ordet står kvar direkt efter ikonen
  assert.match(menuHtml, /<button id="restart-yes"[^>]*data-i18n="restart\.yes"/);
  assert.match(css, /\.menu-end \{[^}]*border-top: 1px solid var\(--line\)/, 'linjen över Börja om från början syns');
  assert.ok(!/id="btn-more"|id="extra-menu"/.test(html), 'Mer är borta: en meny på alla skärmar');
});

test('gruppnamnen i Meny finns på alla fem språk och skiljer sig från varandra', () => {
  for (const l of LANGS) {
    const d = dicts[l];
    const names = ['menu.map', 'menu.show', 'top.help', 'menu.about', 'menu.share'].map(k => d[k]);
    assert.equal(new Set(names).size, names.length, `${l}: gruppnamnen är unika`);
    for (const n of names) assert.ok(n?.length >= 2, `${l}: gruppnamn saknas`);
    for (const k of ['restart.ask', 'restart.yes', 'restart.no']) assert.ok(d[k]?.trim(), `${l}: ${k} saknas`);
  }
  assert.deepEqual(['menu.map', 'menu.show', 'top.help', 'menu.about', 'menu.share'].map(k => dicts.sv[k]), ['Karta', 'Visa', 'Hjälp', 'Om', 'Dela']);
  // Namnen från granskningen 2026-12-21 (L-02, L-03): Gammal karta i stället för Upptäcktsresor som kartstil, Sök i stället för Sök och följ
  assert.equal(dicts.sv['top.discovery'], 'Gammal karta');
  assert.equal(dicts.sv['top.focus'], 'Sök');
  assert.equal(dicts.sv['top.compare'], 'Jämför två tider');
});

test('Hjälpen har hopfällda avsnitt om Samtidigt och Lager (#4207, ID-03), på alla fem språk, och de nämner knapparnas riktiga namn', () => {
  for (const id of ['help-samtidigt', 'help-lager']) {
    const tag = new RegExp(`<details id="${id}"[^>]*>`).exec(helpHtml)?.[0];
    assert.ok(tag, `${id} är en <details> i Hjälpen`);
    assert.doesNotMatch(tag, /\sopen[\s>=]/, `${id} är stängd från början`);
  }
  const keys = ['help.samtidigt', 'help.samtidigtT', 'help.samtidigtE', 'help.lager', 'help.lagerT', 'help.lagerS'];
  for (const k of keys) assert.ok(helpHtml.includes(`data-i18n="${k}"`), `${k} står i Hjälpen`);
  for (const l of LANGS) for (const k of keys) assert.ok(dicts[l][k]?.length > 15, `${l}: ${k} saknas`);
  // Svenska HTML-texten är samma som i sv.json (HTML-texten visas innan språkfilen hunnit laddas)
  for (const k of keys.filter(k => k.endsWith('T') || k.endsWith('E') || k.endsWith('S'))) assert.ok(helpHtml.includes(`>${dicts.sv[k]}<`), `${k}: texten i index.html skiljer sig från sv.json`);
  // Namnen i texterna är de som står på knapparna och i menyerna på varje språk (top.panel, top.events, top.layers, Fler val, Stäng av alla, Återställ)
  const views = json('data/vyer.json');
  for (const l of LANGS) {
    const sa = `${dicts[l]['help.samtidigtT']} ${dicts[l]['help.samtidigtE']}`;
    const la = `${dicts[l]['help.lagerT']} ${dicts[l]['help.lagerS']}`;
    for (const name of [dicts[l]['top.panel'], dicts[l]['top.events'], dicts[l]['layers.categories']]) assert.ok(sa.includes(name), `${l}: avsnittet om Samtidigt nämner inte "${name}"`);
    for (const name of [dicts[l]['top.layers'], views.customize[l], views.layerActions.disableAll[l], views.layerActions.restore[l], dicts[l]['legend.symbols']]) assert.ok(la.replace(/\u00a0/g, ' ').includes(name.replace(/\u00a0/g, ' ')), `${l}: avsnittet om Lager nämner inte "${name}"`);
  }
  // Tangentbordsord får inte stå i texter som syns på pekskärm
  for (const l of LANGS) for (const k of keys) assert.doesNotMatch(dicts[l][k], KEYBOARD[l], `${l}: ${k} nämner tangentbord`);
});

test('Lager och Teman är låga ark i stående mobil, högst 45 % av höjden (#4261, S-04)', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  const i = css.indexOf('Lager och Teman som låga ark i mobil');
  assert.ok(i > 0, 'regeln finns');
  const block = css.slice(i, i + 1500);
  assert.match(block, /max-width: 760px\) and \(min-height: 561px\)/);
  assert.match(block, /#layer-menu, #app:not\(\.touring\) \.theme-menu/);
  assert.match(block, /max-height: 45dvh !important/);
  assert.match(block, /bottom: 0/);
});
