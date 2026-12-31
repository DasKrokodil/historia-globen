// #4208 (beslut 7 i designgranskningen 2026-12-20): samma ordform för att lämna ett läge, och en väg tillbaka till året före en tur.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const ui = Object.fromEntries(LANGS.map(l => [l, JSON.parse(fs.readFileSync(new URL(`../data/ui/${l}.json`, import.meta.url), 'utf8'))]));

test('Följ har samma utgångsord (sv Avsluta, #5637) i fokusraden, platskortet och platsens karta, på alla språk', () => {
  for (const l of LANGS) {
    assert.ok(ui[l]['focus.exit']?.trim(), `${l}: focus.exit saknas`);
    assert.equal(ui[l]['place.exit'], ui[l]['focus.exit'], `${l}: platskortet och fokusraden ska ha samma utgångsord`);
    assert.equal(ui[l]['focus.exitPlace'], undefined, `${l}: focus.exitPlace är borttagen`);
  }
  assert.equal(ui.sv['focus.exit'], 'Avsluta');
});

test('svenska utgångar använder ordformen Lämna …', () => {
  const sv = ui.sv;
  assert.equal(sv['lesson.exit'], 'Lämna lektionen');
  assert.equal(sv['compare.exit'], 'Lämna jämförelsen');
  assert.equal(sv['tour.endTrip'], 'Lämna resan');
  const turer = JSON.parse(fs.readFileSync(new URL('../data/turer/index.json', import.meta.url), 'utf8'));
  assert.equal(turer.labels.end.sv, 'Lämna turen');
  for (const [k, v] of Object.entries(sv)) assert.doesNotMatch(String(v), /Sluta följa|Tillbaka till hela tiden/, `${k} använder en gammal utgång: ${v}`);
});

test('tillbakalänken efter en tur och förvarningens knappar finns på alla fem språken', () => {
  for (const l of LANGS) {
    for (const k of ['tour.backToYear', 'lesson.left', 'warning.back', 'warning.backTheme']) assert.ok(ui[l][k]?.trim(), `${l}: ${k} saknas`);
    assert.match(ui[l]['tour.backToYear'], /\{year\}/, `${l}: tour.backToYear ska ha {year}`);
    assert.match(ui[l]['lesson.left'], /\{year\}/, `${l}: lesson.left ska ha {year}`);
  }
  assert.equal(ui.sv['warning.back'], 'Välj en annan tur');
  assert.equal(ui.sv['tour.backToYear'], 'Tillbaka till {year}');
});
