// Ämnesarket (#5055, provläget ?prova=amnen): de rena delarna utan DOM, så att de går att prova i node (tests/amnen-ark.test.mjs).
// Ett ämne är en visningsgruppering av kategorierna (data/amnen.json, spår 2A). Det ändrar inga kategorier och flyttar aldrig tiden.

/** Ämnen ur datafilen: bara poster med id, namn och minst en kategori. Resten hoppas över. */
export function giltigaAmnen(doc) {
  const lista = Array.isArray(doc?.amnen) ? doc.amnen : [];
  return lista.filter(a => a && typeof a.id === 'string' && a.namn && Array.isArray(a.kategorier) && a.kategorier.length);
}

/** Antal synliga händelser per ämne: Map(ämnes-id → antal). events = [{ category }]. */
export function raknaPerAmne(events, amnen) {
  const perKat = new Map();
  for (const e of events) perKat.set(e.category, (perKat.get(e.category) ?? 0) + 1);
  return new Map(amnen.map(a => [a.id, a.kategorier.reduce((n, k) => n + (perKat.get(k) ?? 0), 0)]));
}

/**
 * Aktivt ämne ur kategorierna som syns (state.filters). Ett ämne är aktivt när filtret är exakt dess kategorier; alla kategorier
 * på ger null ("Samtidigt: alla ämnen"), och allt annat ger 'eget' ("Eget urval", så att gamla länkar med k= fortsätter fungera).
 */
export function aktivtAmne(filters, amnen, alla) {
  const f = new Set(filters);
  if (alla.size && f.size === alla.size && [...alla].every(k => f.has(k))) return null;
  for (const a of amnen) if (a.kategorier.length === f.size && a.kategorier.every(k => f.has(k))) return a.id;
  return 'eget';
}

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
