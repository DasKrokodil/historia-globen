// Jämför två tider (#3485, steg 3 av #248): de rena reglerna utan DOM, så att noden kan pröva dem (tests/jamfor-regler.test.mjs).
// Gränssnittet (js/ui/comparebar.js) och styrningen (js/controllers/compare.js) använder dem.
import { yearToPos, posToYear, MAX_YEAR } from './timeline.js';
import { scaleForYear } from './time-scale.js';
import { roundToStep } from './model.js';
import { clampYear } from './year-clamp.js';

/** Läget på det andra årtalets reglage går från 0 till SLIDER_MAX (ett heltal, så att `input type=range` och tangenterna räcker). */
export const SLIDER_MAX = 1000;

/** Hur långt ifrån varandra de två tiderna står när jämförelsen börjar: så många steg på reglaget (tio år i historisk tid). */
export const DEFAULT_STEPS = 10;

/**
 * Reglagets läge (0 till SLIDER_MAX) för ett år, på det reglage året hör till (ett drag byter aldrig reglage, som på tidslinjen, #1958).
 * scales: tidslinjens reglage (timeline.scales).
 */
export function sliderFromYear(year, scales) {
  const sc = scaleForYear(year, scales);
  return Math.round(yearToPos(year, sc) * SLIDER_MAX);
}

/** Året för ett läge på det reglage som `near` (det andra årtalet just nu) hör till, avrundat till reglagets upplösning. */
export function yearFromSlider(value, near, scales) {
  const sc = scaleForYear(near, scales);
  return clampYear(roundToStep(posToYear(Math.max(0, Math.min(1, value / SLIDER_MAX)), sc), sc), sc);
}

/**
 * Var skiljelinjen står som andel av canvasens bredd, ur reglagets värde. Knoppen på ett `input type=range` har en egen bredd och dess mitt
 * går från halva knappen till bredden minus halva knappen, så linjen och klippplanet räknas på samma sätt (annars hamnar linjen vid sidan av knoppen).
 * value, min och max är reglagets; width och thumb är reglagets bredd och knoppens, i pixlar.
 */
export function splitFraction(value, min, max, width, thumb) {
  if (!(width > 0)) return 0.5;
  const t = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0.5;
  return (thumb / 2 + t * Math.max(0, width - thumb)) / width;
}

/**
 * Det omvända till splitFraction: reglagets värde som ger skiljelinjen vid andelen fraction (en delad länk, #3550). Avrundat till ett heltal
 * och inom reglagets gränser. Samma mått som splitFraction: width och thumb är reglagets bredd och knoppens, i pixlar.
 */
export function sliderFromSplit(fraction, min, max, width, thumb) {
  if (!(width > thumb) || !(max > min)) return Math.round((min + max) / 2);
  const t = Math.max(0, Math.min(1, (fraction * width - thumb / 2) / (width - thumb)));
  return Math.round(min + t * (max - min));
}

/**
 * De två tiderna när jämförelsen börjar: huvudtiden (före, till vänster) står kvar och den andra (efter, till höger) hamnar DEFAULT_STEPS steg
 * senare. Står huvudtiden så nära slutet av tidslinjen att det inte ryms flyttas huvudtiden tillbaka i stället, så att "efter" aldrig ligger
 * före "före". Ger { main, second }.
 * step(y, n): ett steg på n enheter från året (timeline.stepFrom).
 */
export function defaultPair(year, step, { max = MAX_YEAR } = {}) {
  const later = step(year, DEFAULT_STEPS);
  if (later <= max && later > year) return { main: year, second: later };
  return { main: step(year, -DEFAULT_STEPS), second: year };
}

/**
 * Det som avgör om den andra bilden måste ritas om. Den andra tiden är en bild som bara ändras när något i den ändrats (året, lagren, kategorierna,
 * zoomnivån, språket, bildens storlek, märkena): att huvudtiden flyttas ändrar den inte, och uppspelning och drag ska inte kosta en uppladdning
 * (cirka 100 ms i programvaruläge, kommentaren i #3485). Nyckeln är en text; samma text betyder samma bild.
 * s: tillståndet, areaView: zoomnivån för rikesnamnen (zoomView), extra: det som inte ligger i tillståndet (språk, bildbredd, laddad data).
 */
export function paintKey(year, s, areaView, extra = []) {
  const on = Object.keys(s.layers ?? {}).filter(k => s.layers[k]).sort();
  const { keepouts, markers, ...view } = areaView ?? {};
  return JSON.stringify([year, on, [...(s.filters ?? [])].sort(), s.tag ?? null, s.calm ? 1 : 0, s.labels ?? null, view, s.factsGroup ?? null, s.highlight ? [...s.highlight].sort() : null, s.selectedId ?? null, ...extra]);
}
