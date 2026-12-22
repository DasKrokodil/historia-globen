// Kortare förklaringar, "Visste du?-kort" och platskortet (#4360, #4363). Körs med node --test 'tests/*.test.mjs'.
// Låser det som är lätt att tappa vid en senare ändring: raden "Vad är det här?" (js/ui/explain.js), orden i besökarens texter, att nya texter finns på alla
// fem språk, att platsens inledning är en rad, och att "Nästa" på platskortet är en knapp. Webbläsarprovet (tests/webblasare.mjs) prövar raderna på sidan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explainHtml } from '../js/ui/explain.js';
import { Panel } from '../js/ui/panel.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dict = Object.fromEntries(LANGS.map(l => [l, json(`data/ui/${l}.json`)]));
const holders = s => (String(s).match(/\{\w+\}/g) ?? []).sort().join(',');

test('Vad är det här? är en riktig knapp med aria-expanded och aria-controls, hopfälld från början', () => {
  const html = explainHtml('prov-4360', '<p>Brödtext</p>', 'Vad är det här?');
  assert.match(html, /<button type="button" class="explain-btn btn-tertiary" aria-expanded="false" aria-controls="prov-4360">Vad är det här\?<\/button>/);
  assert.match(html, /<div id="prov-4360" class="explain-body" hidden><p>Brödtext<\/p><\/div>/);
});

test('index.html har samma rad i Teman och Turer, och knappens aria-controls pekar på en ruta som finns', () => {
  const index = read('index.html');
  for (const id of ['theme-explain', 'tour-explain']) {
    assert.match(index, new RegExp(`aria-expanded="false" aria-controls="${id}"`), `knappen för ${id}`);
    assert.match(index, new RegExp(`<div id="${id}" class="explain-body" hidden>`), `rutan ${id} är dold från början`);
  }
  assert.ok(!/data-i18n="focus\.note\.themes"[^>]*>[^<]*<\/p>\s*<p class="layer-note pad" data-i18n="theme\.jumpNote"/.test(index) || index.includes('theme-explain'));
});

test('de nya texterna finns på alla fem språk med samma platshållare', () => {
  const keys = ['explain.button', 'theme.lead', 'tour.lessonLead', 'focus.nearMore', 'layers.afterCard', 'quote.original', 'quote.originalPlain', 'quote.about', 'place.jumpTo'];
  for (const k of keys) {
    for (const l of LANGS) {
      assert.ok(typeof dict[l][k] === 'string' && dict[l][k].trim(), `${l}: ${k} saknas`);
      assert.equal(holders(dict[l][k]), holders(dict.sv[k]), `${l}: ${k} har andra platshållare än svenskan`);
    }
  }
  assert.equal(holders(dict.sv['place.jumpTo']), '{time}', 'Hoppa till {time}');
  assert.equal(dict.sv['explain.button'], 'Vad är det här?');
});

test('besökarens texter säger Visste du?-kort, inte fun fact (Källor är #4340 och ligger kvar)', () => {
  for (const [k, v] of Object.entries(dict.sv)) {
    if (typeof v !== 'string' || !/fun fact/i.test(v)) continue;
    assert.ok(/^(sources|source|kallor|review\.)/.test(k) || /^sources?\./.test(k) || k.startsWith('review.subjectHelp.Fun'), `${k} säger fun fact: "${v}"`);
  }
  assert.match(dict.sv['teacher.quizText'], /Visste du\?-kort/);
  assert.match(dict.sv['review.subjectHelp.Händelsen'], /Visste du\?-kortet/);
  assert.match(read('index.html'), /ur sidans Visste du\?-kort\./);
});

test('Inställningar: pausvalen är satsdelar under en rubrik som slutar på "när …", och en egen grupp för det som händer efter kortet', () => {
  assert.match(dict.sv['layers.pauseAt'], /när …$/);
  const index = read('index.html');
  assert.match(index, /<div class="settings-group" role="group" aria-labelledby="settings-pause-h">/);
  assert.match(index, /id="settings-after-h"/);
  for (const k of ['layers.pFf', 'layers.pFocus', 'layers.pWars', 'layers.pMajor', 'layers.pEmpire', 'layers.pRoute', 'layers.pTheme']) {
    assert.ok(!/^Pausa/.test(dict.sv[k]), `${k} ska fortsätta rubriken, inte upprepa Pausa: "${dict.sv[k]}"`);
  }
  for (const l of LANGS) for (const k of ['layers.pFfLabel', 'layers.pFocusLabel', 'layers.pAutoLabel']) assert.equal(dict[l][k], undefined, `${l}: ${k} behövs inte längre`);
});

test('Skämttexter, Stat och tidsskalans skarv har sina nya ord (#4360)', () => {
  assert.equal(dict.sv['humor.label'], 'Skämttexter');
  assert.equal(dict.sv['facts.kind.empire'], 'Stat');
  assert.equal(dict.sv['search.type.empire'], 'Stat');
  assert.match(dict.sv['tlegend.seam'], /tidsskalan ändras här/);
});

test('Just nu: tidsfönstret säger vilket år det är runt, och märkena är enkla ord', () => {
  for (const l of LANGS) for (const k of ['justnu.windowYears', 'justnu.windowDays']) {
    for (const form of dict[l][k]) assert.equal(holders(form), '{at},{n}', `${l}: ${k}: ${form}`);
  }
  assert.equal(dict.sv['justnu.windowYears'][1], 'Visar ±{n} år runt {at}');
});

test('platsens inledning är en rad, utom där första raden är landets egen historia', () => {
  const two = new Set(['moldavien', 'malta', 'cypern']);
  for (const p of json('data/platser.json').places) {
    if (p.type !== 'country') continue;
    for (const l of LANGS) assert.equal(p.intro[l].split('\n').filter(Boolean).length, two.has(p.id) ? 2 : 1, `${p.id} ${l}`);
  }
});

test('platskortet: Nästa är en knapp med tid och titel, och raden är vanlig text när det inte finns något att hoppa till', () => {
  globalThis.matchMedia ??= () => ({ matches: false });
  const html = [];
  const el = { addEventListener() {}, focus() {} };
  const panel = { detail: { set innerHTML(v) { html.push(v); }, querySelector: () => el, querySelectorAll: () => [] }, styles: json('data/styles.json'), srcById: {}, setDetailOpen() {}, onSelect() {} };
  const common = { label: 'Plats', name: { sv: 'Mali' }, intro: { sv: 'x' }, summary: 's', events: [], aboutLabel: 'Om', state: 'Inga händelser just nu.' };
  Panel.prototype.showSelection.call(panel, common);
  assert.match(html.at(-1), /<p class="place-state" data-place-state>Inga händelser just nu\.<\/p>/, 'utan något att hoppa till är raden vanlig text');
  assert.ok(!/place-jump/.test(html.at(-1)));
  Panel.prototype.showSelection.call(panel, { ...common, stateJump: { year: 1325, time: '1325', title: 'Mansa Musa i Kairo', run() {} } });
  const card = html.at(-1);
  assert.match(card, /<button[^>]*class="[^"]*btn-tertiary[^"]*place-jump[^"]*"[^>]*data-place-jump|<button[^>]*data-place-jump[^>]*class="[^"]*place-jump/, 'Nästa är en knapp');
  assert.ok(card.includes('Mansa Musa i Kairo') && card.includes('1325'), 'knappen säger tid och titel');
});
