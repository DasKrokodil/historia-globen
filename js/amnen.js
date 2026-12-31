// Ämnen (#5054, storstädningen spår 2A): åtta visningsgrupperingar av de 15 kategorierna, ur data/amnen.json.
// Ingen UI här (den bygger spår 2B) och ingen ny adress: aktivt ämne härleds ur state.filters (k=) och
// lagren (l=), så gamla länkar och QR-koder fortsätter fungera. Passar inget ämne är det "Eget urval" (null).
// Ordet är alltid "Ämne" (id `amne`/`amnen` i kod); "tema" betyder de handplockade temana i data/teman.json.

/** Läser och kontrollerar data/amnen.json i minnet. Ger listan med ämnen. */
export function parseAmnen(doc) {
  const list = doc?.amnen;
  if (doc?.version !== 1 || !Array.isArray(list) || !list.length) throw new Error('amnen.json: version 1 med en lista amnen väntades');
  return list.map(a => ({ ...a, lager: a.lager ?? [] }));
}

/** Myturerna (#5637): tur-id ur ämnenas fält mytologier. Deras årtal är källans eller platsens, inte berättelsens. */
export function mytTurer(doc) {
  return new Set((doc?.amnen ?? []).flatMap(a => (a.mytologier ?? []).map(m => m.tur)));
}

/** Lagren som något ämne styr (utöver händelselagret). De släcks när ett annat ämne tillämpas. */
export function styrdaLager(amnen) {
  return [...new Set(amnen.flatMap(a => a.lager))];
}

const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));

/**
 * Aktivt ämne (id) ur tillståndet, eller null = "Eget urval".
 * Ett ämne är aktivt när kategorierna som syns är exakt ämnets, händelselagret är på,
 * och varje lager som något ämne styr är på precis när just det här ämnet tänder det.
 * @param {{filters: Iterable<string>, layers?: Object<string, boolean>}} state
 */
export function aktivtAmne(state, amnen) {
  const filters = new Set(state?.filters ?? []);
  const layers = state?.layers ?? {};
  if (layers.events === false) return null;
  const styrda = styrdaLager(amnen);
  for (const a of amnen) {
    if (!sameSet(filters, new Set(a.kategorier))) continue;
    if (styrda.every(l => !!layers[l] === a.lager.includes(l))) return a.id;
  }
  return null;
}

/**
 * Tillämpar ett ämne med samma mekanism som förvalen: panel.setFilters och layers.set/onChange (som adressen, js/controllers/address.js).
 * app = { panel, layers }. Okänt id ändrar ingenting och ger false.
 */
export function tillampaAmne(app, amnen, id) {
  const a = amnen.find(x => x.id === id);
  if (!a) return false;
  const { panel, layers } = app;
  const on = new Set(['events', ...a.lager]);
  for (const name of ['events', ...styrdaLager(amnen)]) {
    const want = on.has(name);
    if (name in layers.on && !!layers.on[name] !== want) { layers.set(name, want); layers.onChange?.(name, want); }
  }
  panel.setFilters(a.kategorier);
  return true;
}

/** Antal visbara händelser per ämne (för raderna i ämnesarket): events = händelselistan, bara de som visas (inte draft). */
export function antalPerAmne(events, amnen) {
  const perKategori = {};
  for (const e of events) if (e.review !== 'draft') perKategori[e.category] = (perKategori[e.category] ?? 0) + 1;
  return Object.fromEntries(amnen.map(a => [a.id, a.kategorier.reduce((n, c) => n + (perKategori[c] ?? 0), 0)]));
}
