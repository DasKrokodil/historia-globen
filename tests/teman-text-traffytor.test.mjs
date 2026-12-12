// Teman i Kom igång, Hjälp och Sök och följ samt träffytor och textstorlek i tidslinjen (#3464, del av #3460).
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nearestGaps } from '../js/timeline.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dicts = Object.fromEntries(LANGS.map(l => [l, JSON.parse(read(`data/ui/${l}.json`))]));
const intro = JSON.parse(read('data/intro.json'));
const css = read('css/style.css').replace(/\/\*[\s\S]*?\*\//g, ''); // utan kommentarer
const html = read('index.html');
const THEME_WORD = { sv: /teman/i, en: /themes/i, de: /Themen/, es: /temas/i, fr: /thèmes/i };

test('Kom igång nämner teman och knappen Teman på alla fem språk (#3465: knappen ersätter vägen via Sök och följ)', () => {
  const step = intro.steps.find(s => s.kind === 'choices');
  for (const l of LANGS) {
    assert.match(step.text[l], THEME_WORD[l], `${l}: Kom igång nämner inte teman`);
    assert.ok(step.text[l].includes(dicts[l]['top.themes']), `${l}: Kom igång ska säga var temana finns (knappen ${dicts[l]['top.themes']})`);
  }
});

test('Hjälp nämner teman, knappen Teman och Sök och följ på alla fem språk, och index.html har samma svenska text', () => {
  for (const l of LANGS) {
    const text = dicts[l]['help.s3t'];
    assert.match(text, THEME_WORD[l], `${l}: Hjälp nämner inte teman`);
    assert.ok(text.includes(dicts[l]['top.focus']), `${l}: Hjälp ska fortfarande säga var krig, riken och religioner finns`);
    assert.ok(text.includes(dicts[l]['top.themes']), `${l}: Hjälp ska säga var temana finns (knappen ${dicts[l]['top.themes']})`);
  }
  assert.ok(html.includes(`>${dicts.sv['help.s3t']}</span>`), 'den svenska reservtexten i index.html ska vara samma som sv.json');
});

test('Sök och följ har en mening om att teman finns och var (knappen Teman), på alla fem språk', () => {
  for (const l of LANGS) {
    const text = dicts[l]['focus.themesHint'];
    assert.ok(text && text.length > 20, `${l}: saknar focus.themesHint`);
    assert.match(text, THEME_WORD[l], `${l}: meningen nämner inte teman`);
    assert.ok(text.includes(dicts[l]['top.themes']), `${l}: meningen ska nämna knappen (${dicts[l]['top.themes']})`);
  }
  const menu = read('js/ui/focusmenu.js');
  assert.match(menu, /ui\('focus\.themesHint'\)/, 'focusmenu.js ska visa meningen');
  assert.match(menu, /this\.tab === 'Alla'/, 'meningen visas i fliken Alla');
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

test('Följer och Står still i fokusraden är minst 12 px', () => {
  for (const sel of ['.focus-label', '.focus-state']) {
    for (const m of css.matchAll(new RegExp(`(^|\\n)\\s*${sel.replace('.', '\\.')}\\s*\\{([^}]*)\\}`, 'g'))) {
      const size = /font(?:-size)?:\s*(?:[^;]*?\s)?(\d+(?:\.\d+)?)px/.exec(m[2]);
      if (size) assert.ok(Number(size[1]) >= 12, `${sel} har ${size[1]} px`);
    }
  }
});
