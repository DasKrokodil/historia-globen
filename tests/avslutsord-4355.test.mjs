// Avslutsord (#4355, T-01, T-10, T-11) och betaraden (#4345, T-31, T-04). Kör: node --test tests/avslutsord-4355.test.mjs
// Beslutet: docs/beslut/2026-12-21-avslutsord-och-beta-4355.md. Webbläsarprovet för samma sak heter "ord och mikrotext (#3499): × heter Stäng …" i tests/webblasare.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const rot = new URL('../', import.meta.url);
const lasa = sokvag => readFileSync(new URL(sokvag, rot), 'utf8');
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'];
const ui = Object.fromEntries(SPRAK.map(l => [l, JSON.parse(lasa(`data/ui/${l}.json`))]));
const html = lasa('index.html');
const intro = JSON.parse(lasa('data/intro.json'));
const vyer = JSON.parse(lasa('data/vyer.json'));

test('ingen sträng i data/ui/sv.json innehåller "Lämna förslag" (det heter Skicka förslag)', () => {
  const traffar = Object.entries(ui.sv).filter(([, v]) => /lämna (ett )?förslag/i.test(JSON.stringify(v)));
  assert.deepEqual(traffar.map(([k]) => k), []);
  assert.equal(ui.sv['help.feedbackBtn'], 'Skicka förslag');
  assert.equal(ui.sv['feedback.title'], 'Skicka förslag');
  assert.equal(ui.sv['feedback.submit'], 'Skicka förslag', 'knappen i formuläret heter som menyn och rubriken');
});

test('index.html, data/ui och hjälptexterna har inte kvar "Lämna förslag"', () => {
  assert.ok(!/lämna (ett )?förslag/i.test(html), 'index.html');
  for (const l of SPRAK) assert.ok(!/lämna (ett )?förslag/i.test(JSON.stringify(ui[l])), `data/ui/${l}.json`);
  const datamappar = readdirSync(new URL('data/', rot)).filter(f => f.endsWith('.json'));
  for (const f of datamappar) assert.ok(!/lämna (ett )?förslag/i.test(lasa(`data/${f}`)), `data/${f}`);
});

test('ordlistan har Skicka förslag på alla fem språk', () => {
  const ordlista = lasa('docs/ordlista-oversattning.md');
  assert.match(ordlista, /Skicka förslag/);
  for (const l of SPRAK.slice(1)) assert.ok(ordlista.includes(ui[l]['help.feedbackBtn']), `${l}: ordlistan nämner "${ui[l]['help.feedbackBtn']}"`);
});

test('varje × i index.html heter Stäng (common.close), utom turkortets dolda kryss', () => {
  const kryss = [...html.matchAll(/<button\b[^>]*>\s*×\s*<\/button>/g)].map(m => m[0]).filter(b => !b.includes('id="tour-close"'));
  assert.ok(kryss.length >= 12, `hittade ${kryss.length} kryss`);
  for (const b of kryss) {
    assert.match(b, /aria-label="Stäng"/, b);
    assert.match(b, /data-i18n-aria-label="common\.close"/, b);
  }
  assert.ok(html.includes('id="tour-close"') && /id="tour-close"[^>]*hidden/.test(html), 'turkortets kryss är dolt, Lämna turen är utgången (#1572)');
});

test('× som skapas i koden använder ui(common.close), utom märkena i Just nu-raden (Ta bort)', () => {
  const filer = ['js/ui/legend.js', 'js/ui/panel.js', 'js/ui/routepop.js', 'js/ui/cluster-list.js', 'js/ui/focusmenu.js', 'js/ui/layers.js', 'js/controllers/range.js', 'js/i18n.js', 'js/ui/citat.js'];
  let antal = 0;
  for (const f of filer) {
    const rader = lasa(f).split('\n');
    rader.forEach((rad, i) => {
      if (!/>×<\/button>|textContent = '×'|el\('span', null, '×'\)/.test(rad)) return;
      antal++;
      if (/el\('span', null, '×'\)/.test(rad)) return; // texten i knappen; namnet sätts på knappen några rader upp (citat.js, provas nedan)
      // namnet sätts på samma rad eller på raden före eller efter (i18n.js)
      assert.ok(rader.slice(Math.max(0, i - 1), i + 2).join('\n').includes("ui('common.close')"), `${f}: ${rad.trim().slice(0, 120)}`);
    });
  }
  assert.ok(antal >= 12, `hittade ${antal} kryss i koden`);
  const citat = lasa('js/ui/citat.js');
  assert.match(citat, /close\.setAttribute\('aria-label', ui\('common\.close'\)\)/);
  const justnu = lasa('js/ui/justnu.js');
  assert.match(justnu, /className = 'just-nu-x'/, 'kryssen i Just nu-raden tar bort ett märke, de är inte stängknappar');
});

test('nycklarna som gav kryssen egna namn finns inte kvar i något språk', () => {
  const borta = ['help.close', 'settings.close', 'about.close', 'privacy.close', 'teacher.close', 'quiz.close', 'feedback.closeLabel', 'tip.yearClose',
    'legend.hintClose', 'legend.closeEmpires', 'quote.close', 'hunt.close', 'intro.close', 'quote.strip.close'];
  for (const l of SPRAK) for (const k of borta) assert.ok(!(k in ui[l]), `${l}: ${k}`);
  for (const k of borta) assert.ok(!html.includes(`"${k}"`), `index.html pekar på ${k}`);
  for (const f of ['js/main.js', 'js/ui/legend.js', 'js/ui/citat.js', 'js/ui/intro.js', 'js/ui/help.js']) for (const k of borta) assert.ok(!lasa(f).includes(`'${k}'`), `${f} pekar på ${k}`);
  for (const l of SPRAK) assert.ok(ui[l]['common.close'], `${l}: common.close`);
});

test('"Dölj" finns bara på sådant som går att visa igen', () => {
  // Varje nyckel är en växel med en synlig väg tillbaka: Visste du?-kortet fälls till fliken, resten har Visa som motsatsknapp.
  // medal.hide (#5664, ordalydelsen står i issuet): medaljerna döljs för det här kortet och kommer tillbaka med nästa Visste du?-kort.
  const tillatna = new Set(['medal.hide', 'time.fold', 'global.hide', 'global.hideLabel', 'duk.hideAnswer', 'ff.min', 'quote.strip.hideOriginal', 'theme.species.hideInterp']);
  const dolj = Object.entries(ui.sv).filter(([, v]) => /\bDölj\b/.test(JSON.stringify(v))).map(([k]) => k);
  assert.deepEqual(dolj.filter(k => !tillatna.has(k)), [], '"Dölj" på något som inte går att visa igen');
  assert.ok(!/Dölj Dagens citat/.test(JSON.stringify(ui.sv)), '× på citatraden heter Stäng, inte Dölj');
  assert.match(html, /id="ff-tab"[^>]*aria-label="Visste du\? 1: visa kortet"/, 'Visste du?-kortet har en synlig flik tillbaka');
});

test('Visste du?-kortet: Nästa kort och Hoppa till på alla fem språk', () => {
  assert.equal(ui.sv['ff.next'], 'Nästa kort');
  assert.equal(ui.sv['ff.surpriseTarget'], 'Nästa Visste du?: {title}');
  assert.match(html, /<button id="ff-next"[^>]*data-i18n="ff\.next">Nästa kort<\/button>/);
  for (const l of SPRAK) {
    assert.ok(ui[l]['ff.next'], `${l}: ff.next`);
    assert.ok(ui[l]['ff.surpriseTarget'].includes('{title}'), `${l}: ff.surpriseTarget har {title}`);
    assert.ok(!ui[l]['ff.surpriseTarget'].includes('→'), `${l}: ff.surpriseTarget är ett verb, inte "Visste du? →"`);
    assert.ok(ui[l]['ff.surpriseTarget'].includes(ui[l]['ff.surprise'].replace(/…\?$/, '')), `${l}: knappen säger vilket kort som kommer`);
  }
  assert.ok(!('common.next' in ui.sv) || !html.includes('data-i18n="common.next"'), 'common.next används inte längre av kortet');
});

test('Kom igång har bara en väg ut: ×', () => {
  assert.ok(!html.includes('id="intro-skip"'), 'Hoppa över är borttaget');
  assert.ok(!('skip' in intro.labels), 'data/intro.json har ingen text för Hoppa över');
  for (const l of SPRAK) assert.equal(intro.labels.close[l], ui[l]['common.close'], `${l}: kryssets namn är common.close`);
  const js = lasa('js/ui/intro.js');
  assert.ok(!/skip/.test(js), 'js/ui/intro.js nämner inte skip');
  assert.ok(!/skip/.test(lasa('js/main.js').slice(lasa('js/main.js').indexOf('intro = new Intro('), lasa('js/main.js').indexOf('intro = new Intro(') + 400)));
});

test('märket för Händelser av är översatt: es och fr har inte engelskans off', () => {
  const av = vyer.panel.badgeOff;
  assert.equal(av.sv, 'av');
  assert.equal(av.en, 'off');
  for (const l of ['de', 'es', 'fr']) assert.ok(av[l] && av[l] !== av.en, `${l}: "${av[l]}"`);
  // Mätt 2026-12-21 (se beslutet): längre ord bröt toppraden, spanskans "desactivado" och "apagado" i 1280 px och franskans "désactivé", "arrêt" och "éteint" i 360-400 px
  for (const l of ['es', 'fr']) assert.ok(av[l].length <= 3, `${l}: märket "${av[l]}" ska vara högst tre tecken så att toppraden inte bryts`);
});

test('betaraden är ett besked i stängregistret och ligger under toppraden', () => {
  const main = lasa('js/main.js');
  assert.match(main, /surfaces\.register\('lang-notice', 'besked'/);
  const i18n = lasa('js/i18n.js');
  assert.match(i18n, /return \{ close: \(\) => set\(false\), notice \}/);
  assert.match(i18n, /--lang-notice-top/);
  assert.match(lasa('css/style.css'), /\.lang-notice \{ position: fixed; top: var\(--lang-notice-top, 56px\)/);
});
