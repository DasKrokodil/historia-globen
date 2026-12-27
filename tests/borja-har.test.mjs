// Börja här! (#4262, docs/beslut/2026-12-21-stora-knappar-borja-har-4262.md): lappen vid första besöket. Rena regler i js/ui/borjahar.js,
// markeringen i index.html, rörelsen i css/style.css och texterna i alla fem språken. Webbläsarprovet ("Börja här!", #4262) ligger i tests/webblasare.mjs.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEY, HIDING_CLASSES, START_KEYS, isSeen, markSeen, shouldShow, placement, isCollapsed } from '../js/ui/borjahar.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = read('index.html');
const css = read('css/style.css');
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dicts = Object.fromEntries(LANGS.map(l => [l, JSON.parse(read(`data/ui/${l}.json`))]));
const minne = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('sparat val: bara 1 betyder sett, och blockerad lagring ger en lapp per sidladdning', () => {
  const s = minne();
  assert.equal(KEY, 'hg-borja-har');
  assert.equal(isSeen(s), false);
  markSeen(s);
  assert.equal(isSeen(s), true);
  s.setItem(KEY, '0');
  assert.equal(isSeen(s), false);
  const blockerad = { getItem() { throw new Error('blockerad'); }, setItem() { throw new Error('blockerad'); } };
  assert.equal(isSeen(blockerad), false);
  assert.doesNotThrow(() => markSeen(blockerad));
  assert.equal(isSeen(null), false);
});

test('shouldShow: bara vid ett första besök med startvyn och ett synligt kort', () => {
  assert.equal(shouldShow({ anchor: true }), true);
  assert.equal(shouldShow({ anchor: true, seen: true }), false, 'redan stängd');
  assert.equal(shouldShow({ anchor: true, shared: true }), false, 'delad adress');
  assert.equal(shouldShow({ anchor: true, surfaceOpen: true }), false, 'en meny, panel eller dialog är öppen');
  assert.equal(shouldShow({ anchor: false }), false, 'kortet syns inte');
  for (const c of HIDING_CLASSES) assert.equal(shouldShow({ anchor: true, classes: ['app', c] }), false, `läget ${c}`);
  for (const c of ['touring', 'lesson', 'focusing', 'presentation-mode', 'region-view']) assert.ok(HIDING_CLASSES.includes(c), c);
});

test('tangenter som betyder att besökaren har börjat räknar inte Tab och Skift', () => {
  for (const k of ['Enter', ' ', 'ArrowLeft', 'ArrowRight']) assert.ok(START_KEYS.has(k), k);
  for (const k of ['Tab', 'Shift', 'Escape']) assert.ok(!START_KEYS.has(k), k);
});

test('placement: ovanför kortet, inom bild och under knapparna överst, annars ingen lapp', () => {
  const view = { width: 400, height: 800 };
  const size = { width: 300, height: 80 };
  const p = placement({ anchor: { left: 16, top: 560, width: 368, height: 120 }, view, size });
  assert.ok(p, 'det finns plats');
  assert.equal(p.top, 560 - 80 - 12);
  assert.ok(p.left >= 16 && p.left + 300 <= 400 - 16);
  assert.ok(p.arrow >= 18 && p.arrow <= 300 - 18);
  const kant = placement({ anchor: { left: 380, top: 560, width: 40, height: 40 }, view, size });
  assert.equal(kant.left, 400 - 300 - 16, 'lappen hålls inom bild');
  assert.equal(placement({ anchor: { left: 16, top: 150, width: 368, height: 120 }, view, size }), null, 'ingen plats ovanför');
  assert.equal(placement({ anchor: null, view, size }), null);
});

test('markeringen: en lugn anmärkning, ingen modal, ett kryss med namn och dold från början', () => {
  const m = html.match(/<div id="borja-har"[\s\S]*?<\/div>/);
  assert.ok(m, 'lappen finns i index.html');
  const lapp = m[0];
  assert.match(lapp, /role="note"/);
  assert.match(lapp, /aria-labelledby="borja-har-title"/);
  assert.match(lapp, /\bhidden\b/);
  assert.doesNotMatch(lapp, /aria-modal|role="dialog"|role="alertdialog"/);
  assert.match(lapp, /<button id="borja-har-close"[^>]*aria-label="Stäng"[^>]*data-i18n-aria-label="common\.close"/);
  assert.match(lapp, /data-i18n="start\.here">Börja här!</);
  assert.match(lapp, /aria-controls="intro"/);
});

test('rörelsen står still med Lugn rörelse och prefers-reduced-motion, och lappen är ett besked i stängregistret', () => {
  assert.match(css, /html\.calm \.borja-har[^{]*\{[^}]*animation:\s*none/);
  const rm = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*?\.borja-har[^{]*\{[^}]*animation:\s*none/);
  assert.ok(rm, 'reducerad rörelse stänger av lappens rörelse');
  assert.match(read('js/ui/borjahar.js'), /surfaces\?\.watch\('borja-har', root, 'besked'/);
  assert.match(css, /\.borja-har-x\s*\{[^}]*width:\s*44px[^}]*height:\s*44px|\.borja-har-x\s*\{[^}]*height:\s*44px[^}]*width:\s*44px/);
});

test('texterna finns i alla fem språken, och tidslinjetipset är borta (#4460)', () => {
  for (const l of LANGS) {
    for (const k of ['start.here', 'start.line']) assert.ok(dicts[l][k]?.trim(), `${l}: ${k}`);
    assert.ok(!('tip.year' in dicts[l]), `${l}: tip.year står redan i help.s2t`);
  }
  assert.doesNotMatch(html, /id="year-tip"/);
  assert.match(html, /data-i18n="start\.line">Läs kortet nedanför\.</);
  assert.equal(dicts.sv['start.here'], 'Börja här!');
});

test('hopfällt kort eller flik: lappen ber om ett tryck (#4571)', () => {
  const card = cls => ({ id: 'funfact', classList: { contains: c => cls.includes(c) } });
  assert.equal(isCollapsed(card(['ff-s-closed'])), true);
  assert.equal(isCollapsed(card(['ff-scrolls'])), false);
  assert.equal(isCollapsed({ id: 'ff-tab' }), true);
  assert.equal(isCollapsed(null), false);
});
