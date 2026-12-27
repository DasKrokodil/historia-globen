// Sök förstår årtal (#5099, UX-fynd 6): frågan "1066" ger händelserna vars tidsspann täcker året, på samma sätt som i ämnesvyn
// (js/amnen-hemvy.js, provläget). Den som skriver ett årtal i Sök och följ får träffar i stället för "Inga träffar".
// Ren logik utan DOM; huvudprogrammet (js/main.js) kopplar den till sökningen av händelser. Beslut: docs/beslut/2026-12-28-sok-forstar-artal.md.

/** Ett årtal i frågan: "1066", "1066 e.Kr.", "2550 f.Kr." (→ astronomiskt år, 1 − N). Ger null för allt annat. */
export function arUrFraga(query) {
  const m = String(query ?? '').trim().match(/^(\d{1,5})\s*(f\.?\s?kr\.?|e\.?\s?kr\.?|bc|bce|ad|ce)?$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return /^(f|bc)/i.test(m[2] ?? '') ? 1 - n : n;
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
