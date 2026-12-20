// Humorläge (#924, #2623): när humorvarianterna visas. Ren modul utan DOM, så att den går att prova i node (tests/humor-policy.test.mjs).
// Beslut: docs/beslut/2026-12-01-humorlage-2622.md. Humorn är en personlig visningsinställning (localStorage hg-humor, av från början),
// aldrig ett fält i adressen: delade länkar bär inte satir. Spärren är härledd ur lägena, inte en egen flagga.

export const HUMOR_KEY = 'hg-humor';
/** Språken som har humorvarianter (undantaget från "översätt samtidigt", 2026-11-12). Övriga språk visar den vanliga texten, aldrig engelsk reservtext. */
export const HUMOR_LANGS = ['sv', 'en'];
/** Lägena där humor alltid är av: lektionen och Samtidighetsjakten (lägeskontraktet i js/state.js). */
export const HUMOR_LOCKED_MODES = ['lektion', 'jakt'];

/** Bär den råa adressen läget Lektion (m=lektion)? Läses före hämtning och ritning, också när länken saknar giltig tur. */
export function hashLocksHumor(hash) {
  return new URLSearchParams(String(hash ?? '').replace(/^#/, '')).get('m') === 'lektion';
}

/** Är humor spärrad av skolan? activeModes är lägena som pågår (store.state.modes → läge). */
export function humorLocked({ hash = '', activeModes = [] } = {}) {
  return hashLocksHumor(hash) || activeModes.some(m => HUMOR_LOCKED_MODES.includes(m));
}

/**
 * Det som visningen och inställningen går efter: { on, reason }. reason är null när humor visas eller är vald bort av besökaren, annars
 * 'locked' (lektion eller jakt) eller 'lang' (språket saknar humorvarianter). pref är det sparade valet (true bara om det är uttryckligen på).
 */
export function effectiveHumor({ pref = false, locked = false, lang = 'sv' } = {}) {
  if (locked) return { on: false, reason: 'locked' };
  if (!HUMOR_LANGS.includes(lang)) return { on: false, reason: 'lang' };
  return { on: pref === true, reason: null };
}

/** Det sparade valet ur localStorage-strängen: bara '1' är på; allt annat (saknas, trasigt, okänt) är av. */
export function parsePref(raw) {
  return raw === '1';
}

/**
 * Humortexten för en händelse på språket, eller null. En variant visas bara när en människa har godkänt den (approved: true),
 * den finns på just det språket och texten inte är tom. Ingen reservtext från ett annat språk.
 */
export function humorText(doc, eventId, lang) {
  const v = doc?.humor?.[eventId];
  if (!v || v.approved !== true) return null;
  const text = v.text?.[lang];
  return typeof text === 'string' && text.trim() ? text.trim() : null;
}

/** Finns minst en godkänd variant (approved: true) i filen? Annars döljs kryssrutan i Inställningar (granskningen 2026-12-20, B2). */
export function hasApproved(doc) {
  return Object.values(doc?.humor ?? {}).some(v => v?.approved === true);
}
