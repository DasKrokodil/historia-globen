// Turregistret (#4247): data/turer/index.json bär en kort post per tur (rubrik, grupp, sammanfattning, lärarfält, antal steg, stepCount),
// så att Turer-menyn, krigskorten och För lärare kan ritas utan att alla turfiler hämtas vid start. Posterna räknas ur
// turfilerna här och checkas in; tests/tour.test.mjs kontrollerar att de är i takt med turfilerna.
//   node tools/tur_index.mjs          skriver om data/turer/index.json
//   node tools/tur_index.mjs --check  ger felkod 1 om registret inte stämmer med turfilerna
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, ROOT), 'utf8'));

/** Registerposten för en tur: bara det som menyn, krigskorten, För lärare och länkarna behöver före turfilen. */
export function metaOf(tour) {
  const m = { title: tour.title };
  for (const key of ['group', 'war', 'empire']) if (tour[key] != null) m[key] = tour[key];
  if (tour.summary) m.summary = tour.summary;
  if (tour.audience) m.audience = tour.audience;
  if (tour.lesson) m.lesson = { grades: tour.lesson.grades, minutes: tour.lesson.minutes };
  m.review = tour.review;
  m.stepCount = tour.steps.filter(s => !s.prova).length; // provsteg (#4135) räknas inte
  return m;
}

/** Hela registret med posterna (meta) ur turfilerna, i samma ordning som tours. */
export function buildIndex(index, readTour = id => read(`data/turer/${id}.json`)) {
  const meta = {};
  for (const id of index.tours) meta[id] = metaOf(readTour(id));
  return { ...index, meta };
}

/** JSON på en rad i registrets stil: { "sv": "Text", "en": "Text" } och ["a", "b"]. */
const inline = v => Array.isArray(v) ? `[${v.map(inline).join(', ')}]`
  : v && typeof v === 'object' ? `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`).join(', ')} }`
    : JSON.stringify(v);

/** Skriver registret med en rad per etikett och per tur, så att diffen blir läsbar. */
export function format(index) {
  const lines = ['{'];
  const keys = Object.keys(index);
  keys.forEach((key, i) => {
    const comma = i < keys.length - 1 ? ',' : '';
    const value = index[key];
    if (key === 'labels' || key === 'meta') {
      const entries = Object.entries(value);
      lines.push(`  ${JSON.stringify(key)}: {`);
      entries.forEach(([k, v], j) => lines.push(`    ${JSON.stringify(k)}: ${inline(v)}${j < entries.length - 1 ? ',' : ''}`));
      lines.push(`  }${comma}`);
    } else lines.push(`  ${JSON.stringify(key)}: ${inline(value)}${comma}`);
  });
  lines.push('}');
  return `${lines.join('\n')}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = new URL('data/turer/index.json', ROOT);
  const next = format(buildIndex(read('data/turer/index.json')));
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== next) { console.error('data/turer/index.json stämmer inte med turfilerna: kör node tools/tur_index.mjs'); process.exit(1); }
  } else writeFileSync(file, next);
}
