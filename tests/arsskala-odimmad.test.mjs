// #4205 (TG-03): årsskalan dimmas inte när tidslåset gäller (tur och lektion). Knapparna får vara tonade, men årtalen under reglaget
// ska ha full kontrast. Provet läser css/style.css, eftersom regeln inte kan provas utan webbläsare här.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('reglaget (.track) har full opacitet också när det är låst', () => {
  assert.match(css, /\.timebar \.track\.time-locked[^{]*\{\s*opacity:\s*1;?\s*\}/);
});

test('knapparna är fortfarande tonade när de är låsta', () => {
  assert.match(css, /\.timebar \.time-locked, \.timebar \.time-locked:hover \{ opacity: \.35;/);
});

test('regeln som återställer reglaget står efter regeln som tonar', () => {
  assert.ok(css.indexOf('.timebar .track.time-locked') > css.indexOf('.timebar .time-locked, .timebar .time-locked:hover'));
});
