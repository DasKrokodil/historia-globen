// Stater utan känd gräns (#2930, förslaget A2 i docs/granskningar/2026-12-05-punkt-for-historisk-stat.md): en grupp i
// data/empires/index.json utan gränsfil med fältet capitalPoint. Kartan visar en romb på huvudstaden de år staten fanns
// enligt källorna (founded–dissolved), aldrig en yta. Här står det som både lagret, faktarutan, Fokus och testerna behöver;
// modulen drar inte in three.js, så att den går att läsa i node-testerna.
import { isVisibleReview, formatEventTime, formatCentury } from './model.js';

/** Rombens halva diagonal på lagerbilden, i grundmått (2048 i bredd, som ORIGIN_R). 3D-markören (empiremarks.js) täcker den. */
export const STATE_R = 7;

/** Är gruppen en stat utan känd gräns? Bara en grupp utan fil kan vara det (valideraren stoppar resten). */
export const isCapitalPointGroup = g => !!(g && !g.file && g.capitalPoint?.point?.coordinates);

/** Syns statens punkt det här året? Inom founded–dissolved (astronomiska år) och med en status som får visas. */
export const capitalPointVisible = (g, year) => isCapitalPointGroup(g) && isVisibleReview(g.capitalPoint.review)
  && year >= g.capitalPoint.founded && year <= g.capitalPoint.dissolved;

/** Grupperna vars punkt syns det här året; only = gruppen man följer i Fokus (då bara den). */
export const activeCapitalPoints = (groups, year, only = null) =>
  (groups ?? []).filter(g => (!only || g.id === only) && capitalPointVisible(g, year));

/**
 * Statens årtal som text, så som källan anger dem (förslaget 4d). Precision 7 (århundrade, Wikidatas skala) visas som
 * århundrade ("1200-talet", "13th century"); annars som år med formatEventTime, där edtf med ~ ger "cirka". Inget "cirka"
 * läggs till som källan inte har.
 */
export function capitalPointSpan(cp) {
  if (!cp) return '';
  if (cp.precision != null && cp.precision <= 7) {
    const a = formatCentury(cp.founded), b = formatCentury(cp.dissolved);
    return a === b ? a : `${a}–${b}`;
  }
  return formatEventTime({ start: cp.founded, end: cp.dissolved, edtf: cp.edtf ?? '' });
}

/**
 * Staterna vars punkt ligger nära { lon, lat }, närmast först. tolLon och tolLat är hur nära i grader (räknas av den som
 * anropar ur skärmpixlar, så att träffytan blir lika stor på skärmen vid alla zoomnivåer). Ger grupperna.
 */
export function capitalPointsNear(groups, year, lon, lat, tolLon, tolLat, only = null) {
  const dist = g => {
    const [x, y] = g.capitalPoint.point.coordinates;
    let dx = Math.abs(x - lon); if (dx > 180) dx = 360 - dx; // över datumlinjen
    return Math.hypot(dx / tolLon, (y - lat) / tolLat);
  };
  return activeCapitalPoints(groups, year, only).map(g => [g, dist(g)]).filter(([, d]) => d <= 1)
    .sort((a, b) => a[1] - b[1]).map(([g]) => g);
}
