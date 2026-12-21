// #4364 (T-30): duken har ett par med samma ord åt båda håll, och lektionen och turen har samma knapptext för kortet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const ui = Object.fromEntries(LANGS.map(l => [l, JSON.parse(fs.readFileSync(new URL(`../data/ui/${l}.json`, import.meta.url), 'utf8'))]));

test('Visa på duken och Tillbaka till lektionen bildar ett par på alla fem språk', () => {
  assert.equal(ui.sv['duk.start'], 'Visa på duken');
  assert.equal(ui.sv['duk.plain'], 'Tillbaka till lektionen');
  assert.equal(ui.en['duk.plain'], 'Back to the lesson');
  assert.equal(ui.de['duk.plain'], 'Zurück zur Unterrichtsstunde');
  assert.equal(ui.es['duk.plain'], 'Volver a la lección');
  assert.equal(ui.fr['duk.plain'], 'Retour à la leçon');
  for (const l of LANGS) assert.doesNotMatch(ui[l]['duk.plain'], /Vanlig|Standard|Normale|normal|ordinaire/i, l);
});

test('de två tangenttipsen finns på alla fem språk och den gamla fotraden är borta', () => {
  for (const l of LANGS) {
    for (const k of ['duk.tipStepKeys', 'duk.tipStep', 'duk.tipEscKeys', 'duk.tipEsc']) assert.ok(String(ui[l][k] ?? '').trim(), `${l}: ${k} saknas`);
    assert.equal(ui[l]['duk.keys'], undefined, `${l}: duk.keys är kvar`);
  }
});

test('lektionen har inte egna knapptexter för kortet: de står i turregistrets labels, som i turen (#4364)', () => {
  for (const l of LANGS) {
    assert.equal(ui[l]['lesson.showEvent'], undefined, `${l}: lesson.showEvent är kvar`);
    assert.equal(ui[l]['lesson.showPlace'], undefined, `${l}: lesson.showPlace är kvar`);
  }
  const labels = JSON.parse(fs.readFileSync(new URL('../data/turer/index.json', import.meta.url), 'utf8')).labels;
  assert.equal(labels.read.sv, 'Läs om händelsen');
  assert.equal(labels.readPlace.sv, 'Läs om platsen');
  const tour = fs.readFileSync(new URL('../js/ui/tour.js', import.meta.url), 'utf8');
  assert.doesNotMatch(tour, /lesson\.show(Event|Place)/);
});
