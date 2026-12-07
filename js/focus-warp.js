// Täthetsvägd skala för Fokus på en plats (#3024). Ett land som Belgien spänner över 34 000 år, men nästan alla händelser ligger de
// senaste två tusen: på en linjär skala klumpas de ihop längst till höger. Skalan blandar därför den linjära andelen med händelsernas
// fördelning, så att tätt belagda tider får mer plats och glesa mindre. Kurvan är styckvis linjär och strikt växande, så varje år har
// ett läge och tvärtom. Filen har inga beroenden.

export const WARP_LINEAR = 0.3; // andelen av reglaget som alltid är linjär (ingen epok blir mindre än så, räknat i år)
export const WARP_MIN_SPAN = 600; // kortare spann behåller den linjära skalan
export const WARP_MIN_EVENTS = 5;

/**
 * Kurvan för ett spann och händelsernas startår, eller null när den linjära skalan duger (kort spann, få händelser).
 * Resultatet är { xs, ps }: årtal och läge (0–1), båda stigande, med xs[0] = from och xs.at(-1) = to.
 */
export function buildWarp(years, from, to, alpha = WARP_LINEAR) {
  const span = to - from;
  const ys = years.filter(Number.isFinite).map(y => Math.min(to, Math.max(from, y))).sort((a, b) => a - b);
  if (span < WARP_MIN_SPAN || ys.length < WARP_MIN_EVENTS) return null;
  // Händelser per år, uppräknade till fördelningsfunktionen F (andelen händelser till och med året)
  const xs = [from], cum = [0];
  let n = 0;
  for (const y of ys) {
    n++;
    if (y === xs.at(-1)) cum[cum.length - 1] = n;
    else { xs.push(y); cum.push(n); }
  }
  if (xs.at(-1) < to) { xs.push(to); cum.push(n); }
  // Fördelningen före första händelsen är 0 och hoppar inte: F(from) räknas som andelen händelser på första året
  const ps = xs.map((x, i) => alpha * (x - from) / span + (1 - alpha) * cum[i] / n);
  // Normera så att slutet hamnar på exakt 1
  const last = ps.at(-1);
  return { xs, ps: ps.map(p => p / last) };
}

const locate = (arr, v) => {
  let lo = 0, hi = arr.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arr[m] <= v) lo = m; else hi = m; }
  return lo;
};

/** Läget (0–1) för ett år. */
export function warpPos(w, y) {
  const { xs, ps } = w;
  if (y <= xs[0]) return 0;
  if (y >= xs.at(-1)) return 1;
  const i = locate(xs, y);
  return ps[i] + (y - xs[i]) / (xs[i + 1] - xs[i]) * (ps[i + 1] - ps[i]);
}

/** Året vid ett läge (0–1), utan avrundning. */
export function warpYear(w, p) {
  const { xs, ps } = w;
  if (p <= 0) return xs[0];
  if (p >= 1) return xs.at(-1);
  const i = locate(ps, p);
  return xs[i] + (p - ps[i]) / (ps[i + 1] - ps[i]) * (xs[i + 1] - xs[i]);
}
