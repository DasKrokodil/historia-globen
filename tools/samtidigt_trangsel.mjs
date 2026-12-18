// Mäter hur många händelser listan Samtidigt har per år i historiens reglage, för trängseln 1950–2000 (#1961, fråga 2). Körs för hand, inte i CI.
// Appen och datan ändras inte.
//
//   node tools/samtidigt_trangsel.mjs [från-år] [till-år]      Markdown på stdout (standard 1800–MAX_YEAR)
//
// Samma metod och samma träffregel som tools/samtidigt_tomt.mjs (#3054): fönstret ur windowEdges() i js/timeline.js med reglaget
// HISTORY_SCALE och andelen 1,2 % som Timeline.windowSpan() använder utanför Fokus; händelserna ur data/genererat/handelser.json, bara
// synliga granskningsnivåer och för krigsdelar bara `top`; träffregeln avskriven ur EventsLayer.update() i js/layers/events.js, utan
// kategorifilter, tagg och tema (alla kategorier på). Ändras regeln där, ändra den här också.
// Antalet är träffar i listan Samtidigt (pågår eller nära i tid). Hur trångt det ser ut på skärmen går inte att mäta här.
import fs from 'node:fs';
import { windowEdges } from '../js/timeline.js';
import { HISTORY_SCALE } from '../js/time-scale.js';
import { isVisibleReview, isLongRunning } from '../js/model.js';
import { MAX_YEAR } from '../js/state.js';

const FRACTION = 0.012;
const from = Number(process.argv[2] ?? 1800), to = Number(process.argv[3] ?? MAX_YEAR);
const events = JSON.parse(fs.readFileSync(new URL('../data/genererat/handelser.json', import.meta.url), 'utf8')).events
  .filter(e => isVisibleReview(e.review) && (!e.partOf || e.top));
const count = year => {
  const { before, after } = windowEdges(year, FRACTION, HISTORY_SCALE);
  let inside = 0, near = 0;
  for (const e of events) {
    if (year >= e.start && year <= e.end || isLongRunning(e, year)) { inside++; continue; }
    const dist = Math.min(Math.abs(year - e.start), Math.abs(year - e.end));
    if (dist <= (e.end < year ? before : after)) near++;
  }
  return { year, before, after, inside, near, total: inside + near };
};
const med = xs => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const rows = [];
for (let y = from; y <= to; y++) rows.push(count(y));
const blocks = new Map();
for (const r of rows) { const b = Math.floor(r.year / 10) * 10; (blocks.get(b) ?? blocks.set(b, []).get(b)).push(r); }
console.log(`Händelser som räknas: ${events.length}. År ${from}–${to}. Fönster i år åt varje håll: ${Math.round(rows.at(-1).before)} / ${Math.round(rows.at(-1).after)} (${to}).\n`);
console.log('| Decennium | År | Fönster före / efter | Träffar min | median | max | Därav pågår (median) |');
console.log('|---|---:|---:|---:|---:|---:|---:|');
for (const [b, rs] of [...blocks.entries()].sort((p, q) => p[0] - q[0])) {
  const t = rs.map(r => r.total);
  console.log(`| ${b}–${b + 9} | ${rs.length} | ${Math.round(rs[0].before)} / ${Math.round(rs[0].after)} | ${Math.min(...t)} | ${med(t)} | ${Math.max(...t)} | ${med(rs.map(r => r.inside))} |`);
}
