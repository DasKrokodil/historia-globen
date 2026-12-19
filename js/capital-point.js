// Stater utan känd gräns (#2930, förslaget A2 i docs/granskningar/2026-12-05-punkt-for-historisk-stat.md): en grupp i
// data/empires/index.json utan gränsfil med fältet capitalPoint. Kartan visar en romb på huvudstaden de år staten fanns
// enligt källorna (founded–dissolved), aldrig en yta. Här står det som både lagret, faktarutan, Fokus och testerna behöver;
// modulen drar inte in three.js, så att den går att läsa i node-testerna.
import { isVisibleReview, formatEventTime, formatCentury } from './model.js';

/** Rombens halva diagonal på lagerbilden, i grundmått (2048 i bredd, som ORIGIN_R). 3D-markören (empiremarks.js) täcker den. */
export const STATE_R = 7;
/** Platt karta: rombens halva diagonal är minst så här många skärmpixlar, också i mobilen, så att den syns på hela världen. */
export const STATE_FLAT_MIN_PX = 8;
/** Platt karta: hur nära romben ett klick träffar, i skärmpixlar, med mus och med finger (44 px tryckyta, som medaljerna). */
export const STATE_HIT_MOUSE_PX = 12, STATE_HIT_TOUCH_PX = 22;
/** Globen: 3D-rombens storlek på skärmen (px). Minst 24 px (WCAG 2.5.8), i mobilen minst 32 px, och högst som rikenas medaljer. */
export const STATE_MIN_PX = 24, STATE_MIN_PX_TOUCH = 32, STATE_MAX_PX = 36;
/** Globen i mobilen: den osynliga knappen över romben är minst så här stor (osynlig marginal runt romben). */
export const STATE_BUTTON_PX_TOUCH = 44;
/** Rombens teckning, relativt halva diagonalen r: pergamentkonturen ytterst, den mörka konturen innanför och pricken i mitten. */
const PARCHMENT = '#f6e7c4', DARK = 'rgba(16,22,30,0.92)';

/**
 * Ritar romben för en stat utan känd gräns (#2930) med mitten i (cx, cy) och halva diagonalen r. lw = linjebredd per enhet.
 * Ytterst en tunn ljus pergamentkontur och innanför den en mörk, så att romben syns på land och hav oavsett statens färg; sedan
 * statens färg och en liten pergamentprick i mitten. Samma teckning på lagerbilden (areas.js) och i 3D-markören (empiremarks.js).
 */
export function drawRhombus(ctx, cx, cy, r, color, lw) {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'miter';
  path();
  ctx.lineWidth = 3.6 * lw; ctx.strokeStyle = PARCHMENT; ctx.stroke();
  ctx.lineWidth = 2 * lw; ctx.strokeStyle = DARK; ctx.stroke();
  ctx.fillStyle = color; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = PARCHMENT; ctx.fill();
  ctx.restore();
}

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
 * Den närmaste staten vars romb ligger inom maxPx skärmpixlar från { lon, lat }, som { group, px }, eller null. deg = grader per
 * skärmpixel ({ lon, lat }, till exempel flatMap.degPerPx()). Används i Platt karta, så att romben vinner över en medalj längre bort.
 */
export function nearestCapitalPoint(groups, year, lon, lat, deg, maxPx) {
  let best = null;
  for (const g of activeCapitalPoints(groups, year)) {
    const [x, y] = g.capitalPoint.point.coordinates;
    let dx = Math.abs(x - lon); if (dx > 180) dx = 360 - dx;
    const px = Math.hypot(dx / deg.lon, (y - lat) / deg.lat);
    if (px <= maxPx && (!best || px < best.px)) best = { group: g, px };
  }
  return best;
}

/** Avståndet från { lon, lat } till statens punkt, i enheten tolLon × tolLat (1 = ytterkanten av träffytan), över datumlinjen. */
const distTo = (g, lon, lat, tolLon, tolLat) => {
  const [x, y] = g.capitalPoint.point.coordinates;
  let dx = Math.abs(x - lon); if (dx > 180) dx = 360 - dx; // över datumlinjen
  return Math.hypot(dx / tolLon, (y - lat) / tolLat);
};

/**
 * Staterna vars punkt ligger nära { lon, lat }, närmast först. tolLon och tolLat är hur nära i grader (räknas av den som
 * anropar ur skärmpixlar, så att träffytan blir lika stor på skärmen vid alla zoomnivåer). Ger grupperna.
 */
export function capitalPointsNear(groups, year, lon, lat, tolLon, tolLat, only = null) {
  return activeCapitalPoints(groups, year, only).map(g => [g, distTo(g, lon, lat, tolLon, tolLat)]).filter(([, d]) => d <= 1)
    .sort((a, b) => a[1] - b[1]).map(([g]) => g);
}

/**
 * Som capitalPointsNear, men när två romber ligger så tätt att träffytorna överlappar (Dahomey och Benin, cirka 14 px isär) väljs
 * den närmaste ensam så fort trycket ligger närmare den än halva avståndet mellan rombernas mitt (#2982). Annars skulle varje
 * tryck i närheten öppna valmenyn, och träffytan för en enskild romb blev mindre än 24 px (WCAG 2.5.8). Vid sidan av linjen
 * mellan de två, mitt emellan dem, där man faktiskt inte kan avgöra vilken som menades, visas valmenyn som förut.
 */
export function decisiveCapitalPoints(groups, year, lon, lat, tolLon, tolLat, only = null) {
  const near = capitalPointsNear(groups, year, lon, lat, tolLon, tolLat, only);
  if (near.length < 2) return near;
  const [a, b] = near;
  const [bx, by] = b.capitalPoint.point.coordinates;
  const between = distTo(a, bx, by, tolLon, tolLat); // avståndet mellan de två rombernas mitt, i samma enhet
  return distTo(a, lon, lat, tolLon, tolLat) < between / 2 ? [a] : near;
}
