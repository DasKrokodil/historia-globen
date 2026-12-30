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

// I en längre fras är ett tal ett årtal om det har "år" framför, en tideräkning efter eller minst tre siffror. Då tas inte dagen i ett datum
// ("14 oktober 1066", "1 januari 1900") för ett år (#5447).
const IFRAS = () => new RegExp(`(^|\\s)(${PREFIX}\\s+)?(\\d{1,5})(\\s*(?:${ERA}))?(?=\\s|$|[.,;:!?])`, 'giu');
const arTraff = query => [...String(query ?? '').matchAll(IFRAS())].find(m => m[2] || m[4] || m[3].length >= 3);

/** Ett årtal ur en längre fras (#5284): "1066 Hastings", "slaget 1500 f.Kr.". Tar det första talet som är ett årtal; null om inget finns. */
export function arIFras(query) {
  const m = arTraff(query);
  if (!m) return null;
  const n = Number(m[3]);
  return /^(f|bc|v\.?\s?chr|a\.?\s?c)/i.test(m[4]?.trim() ?? '') ? 1 - n : n;
}

/** Frågan utan årtalet som arIFras tog ("1066 Hastings" → "Hastings"). */
export function utanArtal(query) {
  const q = String(query ?? ''), m = arTraff(q);
  return (m ? `${q.slice(0, m.index)} ${q.slice(m.index + m[0].length)}` : q).trim();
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
