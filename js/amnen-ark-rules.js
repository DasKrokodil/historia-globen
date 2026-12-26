// Ämnesarket (#5055, provläget ?prova=amnen): de rena delarna utan DOM, så att de går att prova i node (tests/amnen-ark.test.mjs).
// Datan, härledningen av aktivt ämne och tillämpningen ligger i js/amnen.js (spår 2A, #5054). Här: tema → ämne och närmaste år.

/** Det ämne ett tema hör till: den kategori som flest av temats händelser har, och ämnet som äger den. null om ingen träff. */
export function amneForTema(tema, byId, amnen) {
  const rakna = new Map();
  for (const id of tema.events ?? []) {
    const k = (byId instanceof Map ? byId.get(id) : byId[id])?.category;
    if (k) rakna.set(k, (rakna.get(k) ?? 0) + 1);
  }
  let basta = null;
  for (const [k, n] of rakna) if (!basta || n > basta[1] || (n === basta[1] && k < basta[0])) basta = [k, n];
  if (!basta) return null;
  return amnen.find(a => a.kategorier.includes(basta[0]))?.id ?? null;
}

/**
 * Närmaste år med en händelse i ämnet, för raden "Gå till närmaste". events = [{ category, start, end }]. Händelser som pågår året räknas
 * som året självt. Ger null när ämnet saknar händelser. Vid lika avstånd väljs det tidigare året.
 */
export function narmasteAr(events, kategorier, year) {
  const kat = new Set(kategorier);
  let basta = null, avstand = Infinity;
  for (const e of events) {
    if (!kat.has(e.category)) continue;
    const from = e.start, to = e.end ?? e.start;
    const ar = year < from ? from : year > to ? to : year;
    const d = Math.abs(ar - year);
    if (d < avstand || (d === avstand && ar < basta)) { avstand = d; basta = ar; }
  }
  return basta;
}

/** Antal händelser i ämnet som pågår nära året: inom fönstret (år) kring det, där en händelse räknas om dess spann når in i fönstret. */
export function iAmnetNara(events, kategorier, year, fonster) {
  const kat = new Set(kategorier);
  let n = 0;
  for (const e of events) {
    if (kat.has(e.category) && e.start <= year + fonster && (e.end ?? e.start) >= year - fonster) n++;
  }
  return n;
}
