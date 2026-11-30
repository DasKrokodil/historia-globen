// Öst–västskalan i Platt karta vid inzoomning (#2573, beslut 2026-11-30).
// Bilden är ekvirektangulär (beslut 1): en grad i öst–väst är lika bred som en grad i nord–syd, så vid 60° N är allt cirka
// dubbelt så brett som på marken. Regionvyn (#1641) ritar därför en grad i öst–väst cos(mittbredden) gånger så bred. Här
// görs samma sak för vanlig inzoomning, men tonas in: vid hela världen (zoom 1) är kartan som förut, och från zoom
// KX_FROM till KX_TO tonas skalan över till cos(kartans mittbredd). 4096-bilderna ändras inte (affisch och fysisk glob).
export const KX_FROM = 2, KX_TO = 5;
/** Bredden som ger minsta skalan: nära polerna blir cos för liten, och kartan ska ändå täcka ytan i sidled. */
export const KX_MAX_LAT = 80;

/**
 * Öst–västskalan (1 = som bilden) för zoom och kartans mittbredd (grader). Mjuk övergång (smoothstep) mellan KX_FROM och KX_TO.
 */
export function flatKx(zoom, lat) {
  if (!(zoom > KX_FROM)) return 1;
  const u = Math.min(1, (zoom - KX_FROM) / (KX_TO - KX_FROM));
  const t = u * u * (3 - 2 * u);
  const c = Math.cos(Math.min(KX_MAX_LAT, Math.abs(lat)) * Math.PI / 180);
  return 1 + (c - 1) * t;
}
