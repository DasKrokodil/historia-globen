// Kartnot för områden utan känd gräns (#4493, docs/beslut/2026-12-23-kartnot-utan-grans.md). Rikesytorna täcker långt ifrån hela landytan före
// kolonialgränserna (docs/granskningar/2026-12-21-faktabalans/geograf.md, G6), så en tom yta är ofta källbrist. Noten är en rad text, inga gränser ritas.

/** Åren då staterna finns i kartan men stora delar av världen saknar gränser: från 3000 f.Kr. (astronomiskt −2999) till före 1880. */
export const GAP_NOTE_FROM = -2999;
export const GAP_NOTE_BEFORE = 1880;

/** Sant när noten ska visas: rikeslagret på, ett vanligt år i människans historia och inget man följer. */
export function showsGapNote({ year, areasOn, focus = null, range = null }) {
  return !!areasOn && !focus && !range && year >= GAP_NOTE_FROM && year < GAP_NOTE_BEFORE;
}
