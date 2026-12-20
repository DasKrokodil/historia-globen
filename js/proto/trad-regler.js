// PROTOTYP (stora grepp: samtidigheten, 2026-12-20). Rena regler utan DOM för Samtidigt-tråden.
// Allt räknas ur datan: årtalen och platserna i data/genererat/handelser.json och near-tabellen i data/funfacts.json.
// Ordet "samtidigt" betyder samma sak som i js/samtidighet.js (beslut #1311): därför används dess funktioner här.
import { spread, relation, nearLimit, gapBetween, isApprox } from '../samtidighet.js';

export { spread, relation, nearLimit, gapBetween, isApprox };

const EARTH_KM = 6371;
const DEG = Math.PI / 180;

/** Astronomiskt år som text: 0 = 1 f.Kr. */
export function yearText(y) {
  const n = Math.round(y);
  return n <= 0 ? `${fmt(1 - n)} f.Kr.` : `${n}`;
}
export function fmt(n) {
  return Math.abs(n) >= 10000 ? n.toLocaleString('sv-SE') : String(n);
}

/** Händelsens tid som text, med "cirka" när dateringen är ungefärlig och spann när den varar. */
export function spanText(e) {
  const c = isApprox(e) ? 'cirka ' : '';
  if (e.start === e.end) return c + yearText(e.start);
  const open = /^\.\./.test(e.edtf ?? '');
  return open ? `${c}fram till ${yearText(e.end)}` : `${c}${yearText(e.start)}–${yearText(e.end)}`;
}

/** Fågelvägen mellan två platser i km (haversine), avrundat till ett läsbart tal. */
export function distanceKm(a, b) {
  const [lon1, lat1] = a.location.coordinates, [lon2, lat2] = b.location.coordinates;
  const dLat = (lat2 - lat1) * DEG, dLon = (lon2 - lon1) * DEG;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function kmText(km) {
  if (km < 50) return 'samma trakt';
  const r = km < 1000 ? Math.round(km / 10) * 10 : Math.round(km / 100) * 100;
  return `cirka ${r.toLocaleString('sv-SE')} km`;
}

/** Mittpunkten på storcirkeln mellan platserna, som { lat, lon }, och vinkeln mellan dem i grader. */
export function midpoint(events) {
  let x = 0, y = 0, z = 0;
  for (const e of events) {
    const [lon, lat] = e.location.coordinates;
    x += Math.cos(lat * DEG) * Math.cos(lon * DEG); y += Math.cos(lat * DEG) * Math.sin(lon * DEG); z += Math.sin(lat * DEG);
  }
  const len = Math.hypot(x, y, z);
  if (len < 0.15) { const [lon, lat] = events[0].location.coordinates; return { lat, lon, wide: true }; }
  return { lat: Math.atan2(z, Math.hypot(x, y)) / DEG, lon: Math.atan2(y, x) / DEG, wide: len / events.length < 0.5 };
}

/** Tidsaxeln för dubbelspåret: från tidigaste start till senaste slut, med luft på båda sidor. */
export function axisFor(events) {
  const lo = Math.min(...events.map(e => e.start)), hi = Math.max(...events.map(e => e.end));
  const pad = Math.max(12, (hi - lo) * 0.18);
  return { from: Math.floor(lo - pad), to: Math.ceil(hi + pad) };
}

/** Jämna skalstreck för en axel. */
export function ticks(axis, max = 6) {
  const span = axis.to - axis.from;
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const step = steps.find(s => span / s <= max) ?? 10000;
  // Streck på jämna år som besökaren läser dem (2500 f.Kr., inte astronomiskt -2500 = 2501 f.Kr.); år 0 finns inte i den räkningen
  const toH = y => y <= 0 ? y - 1 : y, toY = h => h < 0 ? h + 1 : h;
  const out = [];
  for (let h = Math.ceil(toH(axis.from) / step) * step; h <= toH(axis.to); h += step) if (h !== 0) out.push(toY(h));
  return out;
}

/** Var händelsen står i förhållande till ett år: 'now', 'before' (har hänt) eller 'after' (händer senare), och avståndet i år. */
export function stateAt(e, year) {
  if (year >= e.start && year <= e.end) return { state: 'now', years: 0 };
  return year < e.start ? { state: 'after', years: e.start - year } : { state: 'before', years: year - e.end };
}

export function stateText(e, year) {
  const s = stateAt(e, Math.round(year));
  if (s.state === 'now') return e.start === e.end ? (isApprox(e) ? 'ungefär nu' : 'det här året') : 'pågår';
  const n = s.years;
  const w = n === 1 ? '1 år' : `${fmt(n)} år`;
  return s.state === 'after' ? `om ${w}` : `för ${w} sedan`;
}

/** Relationen i ord, som besökaren ser den. Gränsen för "nära i tid" står med (ur datan). */
export const RELATION_WORD = { together: 'Samtidigt', near: 'Nära i tid', apart: 'Långt isär' };
export function relationDefinition(rel, limit) {
  if (rel === 'together') return 'minst ett gemensamt år';
  if (rel === 'near') return `högst ${limit} år isär`;
  return `mer än ${limit} år isär`;
}

/** Avståndet i tid som text. */
export function gapText(events) {
  const g = spread(events);
  const c = events.some(isApprox) ? 'cirka ' : '';
  if (g === 0) {
    // En öppen början (edtf "../…") är en visningsgräns, inte en källuppgift: då räknas ingen längd
    if (events.some(e => /^\.\./.test(e.edtf ?? ''))) return 'minst ett gemensamt år';
    const s = Math.max(...events.map(e => e.start)), en = Math.min(...events.map(e => e.end));
    const n = en - s + 1;
    return n <= 1 ? 'samma år' : `samtidigt i ${c}${fmt(n)} år`;
  }
  return g === 1 ? `${c}1 år isär` : `${c}${fmt(g)} år isär`;
}
