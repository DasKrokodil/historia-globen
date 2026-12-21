// Spelikonerna (#4346, fynd I-11): spela, pausa och spela igen är delade SVG-banor (js/ui/icons.js) och inget textmärke för spela
// (U+25B6, som kan bli en färgad emoji på iOS) finns kvar i index.html, js/ eller data/ui/*.json. Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ICON_PATHS, iconSvg } from '../js/ui/icons.js';

const root = new URL('../', import.meta.url).pathname;
const read = p => readFileSync(join(root, p), 'utf8');
const walk = dir => readdirSync(join(root, dir)).flatMap(n => {
  const rel = `${dir}/${n}`;
  return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
});

// Tecknen som kan bli emoji på iOS och som aldrig ska stå som knapptext: spela, spela baklänges, paus, spela/paus och romerska två (Ⅱ) som pausmärke
const FORBIDDEN = [/\u25B6/, /\u25C0/, /\u23F8/, /\u23EF/, /\u2161/, /&#9654;/i, /&#x25B6;/i, /\\u25B6/i, /\\u\{25B6\}/i, /&#9208;/, /&#x23F8;/i];

test('inget textmärke för spela eller paus i index.html, js/ eller data/ui/', () => {
  const files = ['index.html', ...walk('js').filter(f => f.endsWith('.js')), ...readdirSync(join(root, 'data/ui')).filter(f => f.endsWith('.json')).map(f => `data/ui/${f}`)];
  const hits = [];
  for (const f of files) {
    read(f).split('\n').forEach((line, i) => {
      for (const re of FORBIDDEN) if (re.test(line)) hits.push(`${f}:${i + 1} ${re}`);
    });
  }
  assert.deepEqual(hits, [], `textmärke för spela kvar: ${hits.join(', ')}`);
});

test('iconSvg ger en dekorativ SVG i textfärg för play, pause och again, och inget för okända namn', () => {
  for (const name of ['play', 'pause', 'again']) {
    const svg = iconSvg(name);
    assert.match(svg, /^<svg class="btn-ico" viewBox="0 0 16 16"[^>]*aria-hidden="true"/);
    assert.ok(svg.includes(`d="${ICON_PATHS[name]}"`) && svg.includes('fill="currentColor"'));
  }
  assert.match(iconSvg('play', { end: true }), /class="btn-ico btn-ico-end"/);
  assert.equal(iconSvg('okand'), '');
});

test('knapparna i index.html får sin ikon av data-icon, med ren text bredvid, och Spela-knappens ikon har samma bana', () => {
  const html = read('index.html');
  for (const [id, attr] of [['focus-action', 'data-icon="play"'], ['pause-go', 'data-icon="play"'], ['pause-finish', 'data-icon-end="play"'], ['wp-finish', 'data-icon-end="play"']]) {
    const m = html.match(new RegExp(`<button id="${id}"[^>]*>([^<]*)</button>`));
    assert.ok(m, `#${id} finns`);
    assert.ok(m[0].includes(attr), `#${id} har ${attr}`);
    assert.match(m[1], /^[\p{L} ]+$/u, `#${id} har bara ord som text: "${m[1]}"`);
  }
  assert.ok(html.includes(`<path id="play-icon" d="${ICON_PATHS.play}"`), 'btn-play använder samma bana som play');
});

test('nycklarna focus.play, play.continue och play.finish är rena ord på alla fem språk', () => {
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(read(`data/ui/${l}.json`));
    for (const k of ['focus.play', 'play.continue', 'play.finish', 'story.hint']) {
      assert.ok(ui[k], `${l}: ${k} finns`);
      assert.ok(!/[\u25B6\u2161]|&#/.test(ui[k]), `${l}: ${k} har inget märke: ${ui[k]}`);
    }
    for (const k of ['focus.play', 'play.continue', 'play.finish']) assert.match(ui[k], /^[\p{L}’ ]+$/u, `${l}: ${k} är bara ord`);
  }
});
