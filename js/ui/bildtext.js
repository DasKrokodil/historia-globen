/**
 * Kort bildrad i händelsekortet (#4343, fynd T-17). Den hela bildtexten står alltid under "Om bilden och källan"; raden vid bilden
 * ska läsas som en hel text och får bryta över två rader. Därför kortas en lång bildtext vid en meningsgräns (hela meningar, utan "…"),
 * och bara om inte ens den första meningen ryms kortas den vid ett ord med "…".
 */
const SENTENCE_END = /[.!?](?=\s|$)/g;
const MIN_SENTENCE = 12; // en första "mening" kortare än så är oftast en förkortning, inte en hel mening

export function truncateCaption(text, length, sentenceSlack = 0) {
  const full = text.trim();
  const chars = Array.from(full);
  if (chars.length <= length) return full;
  // En hel mening får vara något längre än raden (sentenceSlack tecken), eftersom raden får bryta över två rader
  const fits = chars.slice(0, length + sentenceSlack).join('');
  let end = -1;
  for (const match of fits.matchAll(SENTENCE_END)) end = match.index + 1;
  if (end >= MIN_SENTENCE) return fits.slice(0, end).trimEnd();
  let short = chars.slice(0, Math.max(1, length - 1)).join('');
  const boundary = short.lastIndexOf(' ');
  if (boundary > short.length * 0.55) short = short.slice(0, boundary);
  return `${short.trimEnd()}…`;
}
