// "I perspektiv" (#128, #2664, #2665): en jämförelse mellan två saker med varsitt värde och varsin källa.
// Kvoten är aldrig skriven för hand i datan: den räknas fram här ur de två värdena, så att den går att kontrollera
// (källpolicyn, regel 5 för fun facts). Avrundningen visas öppet ("ungefär").
// Datan ligger i data/perspektiv.json (schemas/perspektiv.schema.json, docs/datamodell.md).

const RANK = ['draft', 'source-checked', 'two-sources'];

/** Det större och det mindre ledet samt kvoten (större ÷ mindre) och dess avrundning. Null om något värde inte är ett positivt tal. */
export function compare(p) {
  const x = p?.a?.value, y = p?.b?.value;
  if (!(Number.isFinite(x) && Number.isFinite(y) && x > 0 && y > 0)) return null;
  const aBig = x >= y;
  const big = aBig ? p.a : p.b, small = aBig ? p.b : p.a;
  const ratio = big.value / small.value;
  return { big, small, ratio, rounded: roundRatio(ratio) };
}

/** Från och med 10 hela tal, annars en decimal ("2,0", "1,6", "26"). */
export function roundRatio(r) {
  return r >= 10 ? Math.round(r) : Math.round(r * 10) / 10;
}

/**
 * Korten i Visste du?-kortet (kind 'perspective'): en per jämförelse vars händelser finns. Visningsintervallet (show) och
 * granskningsnivån följer posten; nivån är aldrig högre än den lägsta av händelsernas.
 */
export function perspectiveCards(list, byId) {
  return (list ?? []).flatMap(p => {
    if (!compare(p) || !(p.events ?? []).every(id => byId[id])) return [];
    const evs = p.events.map(id => byId[id]);
    const level = Math.min(RANK.indexOf(p.review), ...evs.map(e => Math.max(0, RANK.indexOf(e.review))));
    return [{ id: `perspektiv-${p.id}`, kind: 'perspective', events: p.events, show: p.show, review: RANK[Math.max(0, level)], perspective: p, text: p.title }];
  });
}
