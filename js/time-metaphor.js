// Tidsmetaforen "metern" (#1103, beslut 2026-12-18): hela tidslinjen som en linje där 1 mm är 100 år. Alla tal räknas ur
// tidslinjens egna gränser (MIN_YEAR, MAX_YEAR, PREHISTORY_LAST) och aldrig hårdkodas, så att "1 020 mm" blir rätt också nästa år.
// Ren funktion utan DOM och språk; texterna och talformatet sätts av den som anropar (js/ui/teacher.js).
import { MIN_YEAR, MAX_YEAR } from './state.js';
import { PREHISTORY_LAST } from './time-scale.js';

export const YEARS_PER_MM = 100;

/**
 * Tal för metern. years: tidslinjens hela spann; mm och cm: spannet i millimeter och (avrundat) centimeter;
 * recentYears/recentMm/recentCm: delen efter 3000 f.Kr. (det historiska reglaget); beforeCm: resten (det första reglaget);
 * recentShare: den sena delens andel (0–1). Avrundningen är till hela mm och cm; texten säger "cirka".
 */
export function metreFacts({ min = MIN_YEAR, max = MAX_YEAR, split = PREHISTORY_LAST } = {}) {
  const years = max - min;
  const recentYears = max - split - 1; // -2999 (3000 f.Kr.) till max, båda med
  const mm = Math.round(years / YEARS_PER_MM);
  const recentMm = Math.round(recentYears / YEARS_PER_MM);
  return {
    years, mm, cm: Math.round(mm / 10),
    recentYears, recentMm, recentCm: Math.round(recentMm / 10),
    beforeCm: Math.round((mm - recentMm) / 10),
    recentShare: recentYears / years,
  };
}

/** Händelsens avstånd från början och från i dag på metern, i cm (avrundat), för faktarutan (nästa steg i #1103). */
export function metrePosition(year, { min = MIN_YEAR, max = MAX_YEAR } = {}) {
  const y = Math.min(Math.max(year, min), max);
  const fromStart = Math.round((y - min) / YEARS_PER_MM / 10);
  return { fromStart, fromNow: Math.round((max - y) / YEARS_PER_MM / 10) };
}

/** Når lektionen före 3000 f.Kr. (#1103, del 4)? Utläses ur turen: något stegs år eller lesson.lock.years är PREHISTORY_LAST eller tidigare. */
export function reachesDeepTime(tour, split = PREHISTORY_LAST) {
  const years = [...(Array.isArray(tour?.steps) ? tour.steps : []).map(s => s?.at), ...(tour?.lesson?.lock?.years ?? [])];
  return years.some(y => Number.isFinite(y) && y <= split);
}

/** Tal för Tidsbilden på lektionsbladen: papperets skala 1 mm = 1 000 år, och lektionens steg på meterremsan (1 mm = 100 år). */
export function paperFacts(tour, opts = {}) {
  const f = metreFacts(opts);
  const years = (Array.isArray(tour?.steps) ? tour.steps : []).map(s => s?.at).filter(Number.isFinite);
  const first = years.length ? metrePosition(Math.min(...years), opts).fromStart : 0;
  const last = years.length ? metrePosition(Math.max(...years), opts).fromStart : f.cm;
  return { ...f, paperMm: Math.round(f.years / 1000), paperRecentMm: Math.round(f.recentYears / 1000), firstCm: first, lastCm: last };
}

/** Följdfrågan på elevbladet (beslut 2026-12-23): hur långt 100 000 år är på samma linje (1 000 mm, 1 m), så att tidsdjupet blir en sträcka man kan visa med armarna. */
export const QUESTION_LONG_YEARS = 100000;
export const longQuestionAnswer = () => { const mm = QUESTION_LONG_YEARS / YEARS_PER_MM; return { years: QUESTION_LONG_YEARS, mm, m: mm / 1000 }; };

/** Mätfrågan på elevbladet: {years} år delat med YEARS_PER_MM, och svaret i mm och cm (3 000 år: 30 mm, 3 cm). */
export const QUESTION_YEARS = 3000;
export const questionAnswer = () => { const mm = QUESTION_YEARS / YEARS_PER_MM; return { years: QUESTION_YEARS, mm, cm: mm / 10 }; };
