// Allmänbildningsquizet, spåret konst (#1126, beslut 2027-01-01): reglerna för frågorna i data/allmanbildning/konst.json.
// Svaren räknas ur verkets egna uppgifter (artist, start, end); distraktorerna är felsvar och påstår inget.
// Filen har inga importer från webbläsaren och testas i node (tests/allmanbildning.test.mjs).
import { shuffle } from './quiz-rules.js';

export const LEVELS = ['latt', 'medel', 'proffs'];
export const OPTIONS = 4;
// Minsta avstånd i år mellan verkets period och ett felsvar i "När gjordes verket?": ju svårare nivå, desto närmare får de ligga
export const TIME_GAP = { latt: 800, medel: 300, proffs: 150 };

/** År mellan två perioder [start, end]; 0 när de överlappar. */
export const periodGap = ([a1, a2], [b1, b2]) => Math.max(0, b1 - a2, a1 - b2);

/** Det rätta svaret: konstnärens namn, eller verkets period [start, end]. */
export const answerOf = q => (q.ask === 'artist' ? q.artist : [q.start, q.end]);

/** Nyckel för ett svarsalternativ, så att namn och perioder kan jämföras som text. */
export const optionKey = v => (Array.isArray(v) ? v.join('/') : v);

/** Får frågan visas? Den ska ha rätt slags uppgifter och en bild vars fil inte har visat sig saknas (missing: id). */
export function playable(q, missing = new Set()) {
  if (!q?.image?.file || missing.has(q.id) || !LEVELS.includes(q.level) || q.review === 'draft') return false;
  const right = q.ask === 'artist' ? typeof q.artist === 'string' : q.ask === 'time' && Number.isFinite(q.start) && Number.isFinite(q.end);
  return right && q.distractors?.length === OPTIONS - 1;
}

/** Nästa fråga på nivån, utan upprepning förrän alla har kommit (asked: id, töms då); null när ingen kan visas. */
export function nextArtQuestion(questions, level, asked = new Set(), missing = new Set(), rnd = Math.random) {
  const pool = (questions ?? []).filter(q => q.level === level && playable(q, missing));
  if (!pool.length) return null;
  let fresh = pool.filter(q => !asked.has(q.id));
  if (!fresh.length) { for (const q of pool) asked.delete(q.id); fresh = pool; }
  return shuffle(fresh, rnd)[0];
}

/** Svarsalternativen i blandad ordning: det rätta och de tre distraktorerna. */
export const optionsOf = (q, rnd = Math.random) => shuffle([answerOf(q), ...q.distractors], rnd);

export const isRight = (q, value) => optionKey(value) === optionKey(answerOf(q));
