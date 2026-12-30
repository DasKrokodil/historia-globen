// Teman i Kom igång, Hjälp och Sök och följ samt träffytor och textstorlek i tidslinjen (#3464, del av #3460).
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nearestGaps, nearestPoint } from '../js/timeline.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dicts = Object.fromEntries(LANGS.map(l => [l, JSON.parse(read(`data/ui/${l}.json`))]));
const intro = JSON.parse(read('data/intro.json'));
const css = read('css/style.css').replace(/\/\*[\s\S]*?\*\//g, ''); // utan kommentarer
const html = read('index.html');
const THEME_WORD = { sv: /ämnen/i, en: /subjects/i, de: /Bereiche/, es: /ámbitos/i, fr: /domaines/i }; // ett ord för teman: ämne (#5350 f)

test('Kom igång nämner teman och var listan Teman finns, på alla fem språk (#3465, #4608)', () => {
  const step = intro.steps.find(s => s.kind === 'choices');
  for (const l of LANGS) {
    assert.match(step.text[l], THEME_WORD[l], `${l}: Kom igång nämner inte teman`);
    assert.ok(step.text[l].includes(dicts[l]['top.themes']), `${l}: Kom igång ska säga var temana finns (${dicts[l]['top.themes']})`);
  }
});

test('Hjälp nämner teman, listan Teman och Sök och följ på alla fem språk, och index.html har samma svenska text', () => {
  for (const l of LANGS) {
    const text = dicts[l]['help.s3t'];
    assert.match(text, THEME_WORD[l], `${l}: Hjälp nämner inte teman`);
    assert.ok(text.includes(dicts[l]['top.focus']), `${l}: Hjälp ska fortfarande säga var krig, riken och religioner finns`);
    assert.ok(text.includes(dicts[l]['top.themes']), `${l}: Hjälp ska säga var temana finns (${dicts[l]['top.themes']})`);
  }
  assert.ok(html.includes(`>${dicts.sv['help.s3t']}</span>`), 'den svenska reservtexten i index.html ska vara samma som sv.json');
});

test('Sök har ingen mening om knappen Teman längre (#4261, L-03)', () => {
  for (const l of LANGS) assert.ok(!('focus.themesHint' in dicts[l]), `${l}: focus.themesHint ska vara borta`);
  assert.doesNotMatch(read('js/ui/focusmenu.js'), /focus\.themesHint/, 'focusmenu.js ska inte visa meningen');
});

test('nearestGaps ger avståndet till närmaste granne och räknar samma plats en gång', () => {
  const gaps = nearestGaps([0.5, 0.1, 0.1, 0.12, 0.9]);
  assert.equal(gaps.size, 4);
  assert.ok(Math.abs(gaps.get(0.1) - 0.02) < 1e-9);
  assert.ok(Math.abs(gaps.get(0.12) - 0.02) < 1e-9);
  assert.ok(Math.abs(gaps.get(0.5) - 0.38) < 1e-9);
  assert.ok(Math.abs(gaps.get(0.9) - 0.4) < 1e-9);
  assert.equal(nearestGaps([0.3]).get(0.3), Infinity);
  assert.equal(nearestGaps([]).size, 0);
});

const rule = selector => {
  const found = [...css.matchAll(/(^|\n)([^{}\n@][^{}]*)\{([^{}]*)\}/g)].filter(m => m[2].split(',').map(x => x.trim()).includes(selector));
  assert.ok(found.length, `ingen CSS-regel för ${selector}`);
  return found.map(m => m[3]).join(';');
};

test('osynliga träffytor för temamärkena och Visste du?-märkena är minst 24 px och ligger under märkena', () => {
  const tz = rule('.tz');
  assert.match(tz, /width:\s*clamp\(24px,[^;]*,\s*44px\)/, 'bredden ska vara minst 24 och högst 44 px');
  assert.match(tz, /(^|;|\s)height:\s*24px/, 'höjden ska vara minst 24 px');
  assert.match(tz, /pointer-events:\s*auto/);
  // Skiktet ligger före märkenas skikt i reglaget, så att märkena ligger över ytorna
  assert.ok(html.indexOf('id="track-zones"') > 0 && html.indexOf('id="track-zones"') < html.indexOf('id="track-dots"'));
  assert.ok(html.indexOf('id="track-zones"') < html.indexOf('id="track-ff"'));
  assert.match(rule('.track-zones'), /pointer-events:\s*none/);
  // Märkenas egna mått ändras inte: ingen utvidgning på själva märket
  assert.doesNotMatch(rule('.tdot'), /::after/);
  assert.match(rule('.tdot'), /width:\s*6px;\s*height:\s*6px/);
  assert.match(rule('.tff'), /width:\s*9px;\s*height:\s*9px/);
});

test('Visste du?-ytan är 44 × 44 px på pekskärm och i smal skärm, märket oförändrat (#4348, L-17)', () => {
  // Utan kommentarer: det är den kompilerade regeln som prövas, inte ett ord i en kommentar
  const m = /@media\s*\(max-width:\s*760px\),\s*\(pointer:\s*coarse\)\s*\{([^@]*?\.tz-ff\s*\{[^}]*\}[^@]*?)\}\s*(?=\n)/.exec(css);
  assert.ok(m, 'ingen @media (max-width: 760px), (pointer: coarse) med .tz-ff');
  assert.match(m[1], /\.tz-ff\s*\{\s*width:\s*44px;\s*height:\s*44px;\s*\}/, 'ytan ska vara 44 × 44 px');
  // Krigets lägre märke får ytan inom reglagets 48 px (4 + 44) i stället för att sticka ut under raden
  assert.match(m[1], /\.track\.storied \.tz-ff\s*\{\s*top:\s*4px;/);
  // Fin pekare i bred skärm behåller 24 px, och märket är fortfarande 9 px (rutan 13 px roterad) med osynligt skikt under
  assert.match(rule('.tz'), /height:\s*24px/);
  assert.match(rule('.tff'), /width:\s*9px;\s*height:\s*9px/);
  assert.match(rule('.tff'), /rotate\(45deg\)/);
  // Fokusringen är den vanliga (2 px, 3 px ut) och ligger på märket, inte på ytan
  assert.match(rule('.tff:focus-visible'), /outline:\s*2px solid var\(--parchment\);\s*outline-offset:\s*3px/);
  assert.doesNotMatch(css, /\.tz[^{]*:focus-visible/);
});

test('nearestPoint väljer märket närmast pekpunkten, också när ytorna överlappar (#4348)', () => {
  // Märken 5 px isär, ytor 44 px breda: ett tryck rakt över ett märke ger alltid just det märket
  const marks = [0, 5, 10, 15, 20].map(x => ({ x, y: 6, id: `m${x}` }));
  for (const m of marks) assert.equal(nearestPoint(m.x, m.y + 12, marks).id, m.id);
  // Mellan två märken vinner det närmaste, i sidled och i höjdled
  assert.equal(nearestPoint(6.5, 6, marks).id, 'm5');
  assert.equal(nearestPoint(8.5, 6, marks).id, 'm10');
  const rows = [{ x: 0, y: 6, id: 'rhomb' }, { x: 0, y: 18, id: 'dot' }];
  assert.equal(nearestPoint(0, 10, rows).id, 'rhomb');
  assert.equal(nearestPoint(0, 15, rows).id, 'dot');
  // Lika avstånd: den första vinner; tom lista ger null
  assert.equal(nearestPoint(2.5, 6, marks).id, 'm0');
  assert.equal(nearestPoint(0, 0, []), null);
});

test('Följer och Står still i fokusraden är minst 12 px', () => {
  for (const sel of ['.focus-label', '.focus-state']) {
    for (const m of css.matchAll(new RegExp(`(^|\\n)\\s*${sel.replace('.', '\\.')}\\s*\\{([^}]*)\\}`, 'g'))) {
      const size = /font(?:-size)?:\s*(?:[^;]*?\s)?(\d+(?:\.\d+)?)px/.exec(m[2]);
      if (size) assert.ok(Number(size[1]) >= 12, `${sel} har ${size[1]} px`);
    }
  }
});
