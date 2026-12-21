// Källregistret i omgångar (#3529): Om källorna ritar bara de första raderna och fler på begäran (knappen Visa fler).
// Rena funktioner utan DOM, så att indelningen går att prova i Node (tests/sources-batches.test.mjs).
//
// Hela registret som en enda tabell var 10 948 rader och 64 000 DOM-noder (1,3 miljoner synliga tecken), och det var den
// layouten som tog tid vid öppning. Första vyn ska vara kort; resten nås med Visa fler, sökningen, gruppkorten och statusfiltret.

export const FIRST_ROWS = 5;    // rader i första vyn
export const MIN_STEP = 40;     // minst så många rader till vid varje Visa fler
export const MAX_STEP = 1000;   // och högst så många, så att ett enda tryck aldrig ritar om hela registret

/**
 * Antal rader som ska visas efter ett tryck på Visa fler: lika många till som visas nu (så att ett långt register nås
 * på några få tryck), men mellan MIN_STEP och MAX_STEP, och aldrig fler än det finns.
 */
export const stepFor = limit => Math.min(MAX_STEP, Math.max(MIN_STEP, limit));
export function nextLimit(limit, total) {
  return Math.min(total, limit + stepFor(limit));
}

/**
 * Vilka rader som ritas: de första `limit` i listans ordning, och dessutom alla rader med `pinned` (de som besökaren
 * uttryckligen bett om, till exempel källorna för ett kort eller ett steg i en tur) oavsett hur långt ned de ligger.
 * Ger en lista med true/false per rad, i samma ordning som `rows`.
 */
export function visibleRows(rows, limit) {
  let free = Math.max(0, limit);
  return rows.map(row => {
    if (row.pinned) return true;
    if (free > 0) { free--; return true; }
    return false;
  });
}

/**
 * Hur många rader som är ritade och hur många som finns, och hur många som läggs till av nästa Visa fler.
 * `visible` är svaret från visibleRows.
 */
export function progress(visible, limit) {
  const total = visible.length;
  const shown = visible.filter(Boolean).length;
  return { shown, total, rest: total - shown, next: Math.min(total - shown, stepFor(limit)) };
}

/**
 * Ett antal med språkets tusentalsavstånd ("11 986" på svenska, "11.986" på tyska), så att stora tal går att läsa i Om källorna (#4340).
 */
export function formatCount(n, lang = 'sv') {
  return new Intl.NumberFormat(lang, { useGrouping: true, maximumFractionDigits: 0 }).format(n);
}

/**
 * Raden "Läget just nu": hur många uppgifter som har kontrollerad källa och hur många som stämmer mot en andra källa, och sedan
 * en hel mening om utkasten ("1 uppgift är ett utkast", i ental och flertal) som utelämnas när det inte finns några (#4340).
 * `ui` är textfunktionen (nyckel, variabler) och `lang` språket för tusentalsavstånden.
 */
export function totalText(counts, ui, lang = 'sv') {
  const checked = counts.checked + counts.two;
  const head = ui('sources.total', { checked: formatCount(checked, lang), two: formatCount(counts.two, lang) });
  if (!counts.draft) return head;
  const draft = ui(counts.draft === 1 ? 'sources.draftOne' : 'sources.draftMany', { draft: formatCount(counts.draft, lang) });
  return `${head} ${draft}`;
}
