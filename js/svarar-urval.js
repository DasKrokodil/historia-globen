// Vilka händelser Globen svarar (?prova=svarar, #4456 paket 3) ringar in när året byts. Rena funktioner; allt kommer ur start och plats.

export const FONSTER = 25; // år: efter ett stort hopp visas bara det som nyss börjat
export const MAX_RINGAR = 4; // varje ring har en namnskylt: fler går inte att läsa

/** Händelser med säkert år och plats. Ungefärliga år ('?', grövre än ett år) och personer (födelseår) ringas inte in. */
export function kanRingas(e, { filter, synlig }) {
  return e.kind !== 'person' && (e.precision ?? 9) >= 9 && !String(e.edtf ?? '').includes('?')
    && Number.isFinite(e._lat) && Number.isFinite(e._lon) && synlig(e.review) && (!filter || filter.has(e.category));
}

/**
 * Det som börjar mellan det förra året och det nya, åt båda hållen, högst `fonster` år från det nya. Framåt räknas (från, till],
 * bakåt [till, från). Närmast det nya året först, högst `max` stycken.
 */
export function nyaHandelser(events, fran, till, val) {
  const { max = MAX_RINGAR, fonster = FONSTER } = val;
  if (fran === till) return [];
  const inom = fran < till
    ? s => s > Math.max(fran, till - fonster) && s <= till
    : s => s >= till && s < Math.min(fran, till + fonster);
  return events.filter(e => inom(e.start) && kanRingas(e, val))
    .sort((a, b) => Math.abs(a.start - till) - Math.abs(b.start - till) || a.id.localeCompare(b.id))
    .slice(0, max);
}
