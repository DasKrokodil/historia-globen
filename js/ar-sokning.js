// Sök förstår årtal (#5099, UX-fynd 6): frågan "1066" ger händelserna vars tidsspann täcker året, på samma sätt som i ämnesvyn
// (js/amnen-hemvy.js, provläget). Den som skriver ett årtal i Sök och följ får träffar i stället för "Inga träffar".
// Ren logik utan DOM; huvudprogrammet (js/main.js) kopplar den till sökningen av händelser. Beslut: docs/beslut/2026-12-28-sok-forstar-artal.md.

const PREFIX = '(?:år|ar|anno|year|jahr|año|ano|an)';
const ERA = 'f\\.?\\s?kr\\.?|e\\.?\\s?kr\\.?|bc|bce|ad|ce|v\\.?\\s?chr\\.?|n\\.?\\s?chr\\.?|a\\.?\\s?c\\.?|j\\.?\\s?-?c\\.?';

/** Ett årtal i frågan: "1066", "1066 e.Kr.", "2550 f.Kr." (→ astronomiskt år, 1 − N). Ger null för allt annat. */
export function arUrFraga(query) {
  const m = String(query ?? '').trim().match(new RegExp(`^(?:${PREFIX}\\s+)?(\\d{1,5})\\s*(${ERA})?$`, 'iu'));
  if (!m) return null;
  const n = Number(m[1]);
  return /^(f|bc|v\.?\s?chr|a\.?\s?c)/i.test(m[2] ?? '') ? 1 - n : n;
}

/** Ett årtal ur en längre fras (#5284): "1066 Hastings", "slaget 1500 f.Kr.". Tar det första talet som står för sig; null om inget finns. */
export function arIFras(query) {
  const m = String(query ?? '').match(new RegExp(`(?:^|\\s)(?:${PREFIX}\\s+)?(\\d{1,5})(?:\\s*(${ERA}))?(?=\\s|$|[.,;:!?])`, 'iu'));
  if (!m) return null;
  const n = Number(m[1]);
  return /^(f|bc|v\.?\s?chr|a\.?\s?c)/i.test(m[2] ?? '') ? 1 - n : n;
}

/** Frågan utan årtalet som arIFras tog ("1066 Hastings" → "Hastings"). */
export function utanArtal(query) {
  return String(query ?? '').replace(new RegExp(`(^|\\s)(?:${PREFIX}\\s+)?\\d{1,5}(?:\\s*(?:${ERA}))?(?=\\s|$|[.,;:!?])`, 'iu'), ' ').trim();
}

/** Poster ur sökindexet (js/search-index.js) vars spann täcker året. De som börjar just då först, sedan korta spann före långa. Högst limit. */
export function traffarPaAr(index, ar, limit = 30) {
  if (!Number.isFinite(ar)) return [];
  const slut = i => (Number.isFinite(i.end) ? i.end : i.start);
  const hit = index.filter(i => Number.isFinite(i.start) && i.start <= ar && ar <= slut(i));
  const startar = i => (i.start === ar ? 0 : 1);
  hit.sort((a, b) => startar(a) - startar(b) || (slut(a) - a.start) - (slut(b) - b.start));
  return hit.slice(0, limit);
}
