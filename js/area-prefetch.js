// Vilka rikesfiler som hämtas i förväg runt ett år (#4246). Ren funktion utan DOM, så att testerna delar den med js/layers/areas.js.

/** Marginal i år utanför en rikesgrupps tid (from–to) inom vilken filen hämtas: stilla, och under uppspelning. */
export const PREFETCH_PAD = 25, PLAY_PAD = 100;

/**
 * Rikesgrupperna vars fil ska hämtas för året. Med ±100 år hämtade lektionen Andra världskriget 274 filer (4,7 MB) på en gång; med ±25
 * år blir det 156. Under uppspelning (högsta hastighet 100 år/s) är marginalen PLAY_PAD, så att filerna hinner komma före året och
 * hämtas steg för steg med tiden. Gruppen som täcker året själv ligger alltid med, vilken marginalen än är.
 */
export const groupsToPrefetch = (groups, year, playing = false) => {
  const pad = playing ? PLAY_PAD : PREFETCH_PAD;
  return groups.filter(g => year >= g.from - pad && year <= g.to + pad);
};
