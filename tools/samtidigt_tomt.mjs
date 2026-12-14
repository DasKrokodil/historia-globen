// Mäter hur ofta Samtidigt är tomt i förhistorien (#3054, del av #1961). Körs för hand, inte i CI. Appen och datan ändras inte.
//
//   node tools/samtidigt_tomt.mjs            tabell som Markdown på stdout
//   node tools/samtidigt_tomt.mjs --json     samma mätning som JSON
//
// Mätningen använder koden som sidan använder, så att fönsterreglerna inte räknas om för hand:
//   - fönstrets längd före och efter året: windowEdges() i js/timeline.js, med reglaget "Före 3000 f.Kr." (PREHISTORY_SCALE i
//     js/time-scale.js) och andelen 1,2 % av reglaget som Timeline.windowSpan() använder utanför Fokus;
//   - händelserna: data/genererat/handelser.json (de som sidan laddar), bara synliga granskningsnivåer (isVisibleReview);
//   - träffregeln: samma som EventsLayer.update() i js/layers/events.js, utan kategorifilter (alla kategorier på) och utan tagg
//     eller tema: en händelse räknas om den pågår året (start ≤ år ≤ slut), är ett gammalt öppet spann (isLongRunning) eller
//     ligger högst `före`/`efter` år bort (före året mäts mot före, efter året mot efter). En händelse som ingår i ett krig
//     (partOf) räknas bara om den är top. Det är samma urval som listan Samtidigt räknar (visible.length i js/ui/panel.js).
// Regeln är avskriven ur events.js, inte importerad (lagret hör ihop med three.js). Ändras regeln där, ändra den här också.
//
// Vilka år som mäts: de år reglaget kan stå på. Före 10 000 f.Kr. är upplösningen 1000 år (1 - N·1000), därefter 100 år, och
// reglagets sista år är 3001 f.Kr. (-3000), som i roundToStep() i js/model.js. Resultatet redovisas per 1000 år (f.Kr.-tal).
//
// Tre varianter jämförs:
//   A  dagens regler (minsta fönster 10 000 år före 10 000 f.Kr., avtagande därefter)
//   B  samma reglage utan minsta fönster (bara 1,2 % av reglaget)
//   C  som A, men räknar bara det som pågår (utan "nära i tid"): när visas bara "nära"?
//   D  som A, men bara korta händelser (högst 1000 år mellan start och slut): långa bakgrundsspann (till exempel neandertalarna,
//      över 60 000 år) fyller annars listan utan att säga mycket om vad som hände just då
//   E  som B och D tillsammans (korta händelser, bara 1,2 % av reglaget)
import fs from 'node:fs';
import { windowEdges, yearToPos, yearsPerTenth, scaleForYear } from '../js/timeline.js';
import { PREHISTORY_SCALE, HISTORY_SCALE, PREHISTORY_LAST } from '../js/time-scale.js';
import { isVisibleReview, isLongRunning } from '../js/model.js';
import { MIN_YEAR } from '../js/state.js';

const FRACTION = 0.012; // Timeline.windowSpan() utanför Fokus
const events = JSON.parse(fs.readFileSync(new URL('../data/genererat/handelser.json', import.meta.url), 'utf8')).events
  .filter(e => isVisibleReview(e.review) && (!e.partOf || e.top));

// Reglagets år: 1 - N·1000 för N = 100 … 10 (−99 999 … −9999), 1 - N·100 för N = 99 … 31, och sist −3000 (3001 f.Kr.).
const grid = [];
for (let n = 100; n >= 10; n--) grid.push(1 - n * 1000);
for (let n = 99; n >= 31; n--) grid.push(1 - n * 100);
grid.push(PREHISTORY_LAST);

const noMin = { ...PREHISTORY_SCALE, windowMin: undefined };
const SHORT = 1000; // variant D och E: längsta spannet (år) som räknas som en kort händelse
const short = events.filter(e => e.end - e.start <= SHORT);

/** Händelserna som listan skulle ha vid året: { inside, near } (antal). */
function hits(year, before, after, list = events) {
  let inside = 0, near = 0;
  for (const e of list) {
    if (year >= e.start && year <= e.end || isLongRunning(e, year)) { inside++; continue; }
    const dist = Math.min(Math.abs(year - e.start), Math.abs(year - e.end));
    if (dist <= (e.end < year ? before : after)) near++;
  }
  return { inside, near };
}

const measure = year => {
  const a = windowEdges(year, FRACTION, PREHISTORY_SCALE), b = windowEdges(year, FRACTION, noMin);
  const sum = h => h.inside + h.near;
  const ha = hits(year, a.before, a.after), hb = hits(year, b.before, b.after);
  return { year, a, b, insideA: ha.inside, nearA: ha.near, totalA: sum(ha), totalB: sum(hb),
    totalD: sum(hits(year, a.before, a.after, short)), totalE: sum(hits(year, b.before, b.after, short)) };
};
const rows = grid.map(measure);

// 1000-årsblock i f.Kr.-tal: ett år med 1 - år = bce hör till blocket ceil(bce / 1000), som heter "(b-1)000–b000 f.Kr."
const blocks = new Map();
for (const r of rows) {
  const b = Math.ceil((1 - r.year) / 1000);
  if (!blocks.has(b)) blocks.set(b, []);
  blocks.get(b).push(r);
}
const med = xs => { const s = [...xs].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const table = [...blocks.entries()].sort((p, q) => q[0] - p[0]).map(([b, rs]) => ({
  block: b, from: (b - 1) * 1000, to: b * 1000, points: rs.length,
  before: Math.round(rs[0].a.before), after: Math.round(rs[0].a.after),
  emptyA: rs.filter(r => r.totalA === 0).length, emptyB: rs.filter(r => r.totalB === 0).length,
  emptyD: rs.filter(r => r.totalD === 0).length, emptyE: rs.filter(r => r.totalE === 0).length,
  noneInsideA: rs.filter(r => r.insideA === 0).length,
  minD: Math.min(...rs.map(r => r.totalD)), medianD: med(rs.map(r => r.totalD)), maxD: Math.max(...rs.map(r => r.totalD)),
  min: Math.min(...rs.map(r => r.totalA)), median: med(rs.map(r => r.totalA)), max: Math.max(...rs.map(r => r.totalA)),
}));

// Händelser som ligger helt före reglagets början kan aldrig visas i Samtidigt (året stannar vid MIN_YEAR)
// (de som slutar inom fönstret från första läget kan ändå visas som "nära" där)
const reachAtStart = windowEdges(MIN_YEAR, FRACTION, PREHISTORY_SCALE).after;
const beforeScale = events.filter(e => e.end < MIN_YEAR - reachAtStart);
const summary = {
  events: events.length, gridYears: grid.length, reachAtStart, beforeScale: beforeScale.map(e => e.id),
  barelyBeforeScale: events.filter(e => e.end < MIN_YEAR && e.end >= MIN_YEAR - reachAtStart).map(e => e.id),
  tomtA: rows.filter(r => r.totalA === 0).length, tomtB: rows.filter(r => r.totalB === 0).length,
  inteNagotPagarA: rows.filter(r => r.insideA === 0).length,
  tomtD: rows.filter(r => r.totalD === 0).length, tomtE: rows.filter(r => r.totalE === 0).length,
  tomtDFore10000: rows.filter(r => r.year <= -9999 && r.totalD === 0).length, tomtDEfter10000: rows.filter(r => r.year > -9999 && r.totalD === 0).length,
  tomtEFore10000: rows.filter(r => r.year <= -9999 && r.totalE === 0).length, tomtEEfter10000: rows.filter(r => r.year > -9999 && r.totalE === 0).length,
  korta: short.length,
  tomtAFore10000: rows.filter(r => r.year <= -9999 && r.totalA === 0).length, aar1000: rows.filter(r => r.year <= -9999).length,
  tomtAEfter10000: rows.filter(r => r.year > -9999 && r.totalA === 0).length, aar100: rows.filter(r => r.year > -9999).length,
};

if (process.argv.includes('--json')) { fs.writeSync(1, JSON.stringify({ summary, table, rows }, null, 1) + '\n'); process.exit(0); } // writeSync: en pipe hinner annars inte tömmas före exit

const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
console.log('| 1000 år (f.Kr.) | Punkter | Fönster före / efter (år) | Tomt A | Tomt B | Inget pågår (A) | Tomt D | Tomt E | Träffar A, min–median–max | Träffar D, min–median–max |');
console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const t of table) {
  console.log(`| ${fmt(t.from)}–${fmt(t.to)} | ${t.points} | ${fmt(t.before)} / ${fmt(t.after)} | ${t.emptyA} | ${t.emptyB} | ${t.noneInsideA} | ${t.emptyD} | ${t.emptyE} | ${t.min}–${t.median}–${t.max} | ${t.minD}–${t.medianD}–${t.maxD} |`);
}

// Fråga 2: lika breda reglage. Skalan per segment, och fönstret som andel av reglagets bredd vid några år.
console.log('\n| Reglage | Del | År i delen | Andel av bredden | År per procent av bredden | En tiondel av reglaget ≈ (år) |');
console.log('|---|---|---:|---:|---:|---:|');
for (const sc of [PREHISTORY_SCALE, HISTORY_SCALE]) {
  for (const sg of sc.segments) {
    const years = sg.to - sg.from, share = sg.b - sg.a;
    console.log(`| ${sc.id} | ${fmt(sg.from)} … ${fmt(sg.to)} | ${fmt(years)} | ${(share * 100).toFixed(0)} % | ${fmt(Math.round(years / (share * 100)))} | ${fmt(yearsPerTenth(sg))} |`);
  }
}
console.log('\n| År | Reglage | Fönster före / efter (år) | Fönstrets bredd som andel av reglaget |');
console.log('|---:|---|---:|---:|');
for (const y of [-99999, -60000, -20000, -9999, -5000, -3000, -2999, 1, 1500, 1900, 1950, 2000]) {
  const sc = scaleForYear(y), w = windowEdges(y, FRACTION, sc);
  const width = yearToPos(Math.min(sc.to, y + w.after), sc) - yearToPos(Math.max(sc.from, y - w.before), sc);
  console.log(`| ${fmt(y)} | ${sc.id} | ${fmt(Math.round(w.before))} / ${fmt(Math.round(w.after))} | ${(width * 100).toFixed(1)} % |`);
}
console.error(JSON.stringify(summary));
