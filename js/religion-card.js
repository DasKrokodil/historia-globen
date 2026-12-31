// Tro utan stat som kort (#873, #2615, beslut docs/beslut/2026-12-03-tro-utan-stat-kort-873.md). Ett kort är en post i
// data/religions.json utan snapshots: den har ingen yta på kartan, är tidlös och lyssnar inte på tidslinjens change.
// En post med status (till exempel germansk, som också har områden) visas med samma kortrader men behåller sina områden.
// Filen har ingen DOM och laddar ingen data, så att node-testerna kan läsa den (tests/religion-card.test.mjs).

/** Värdena i fältet status; levande tro beskrivs aldrig som förlorad. */
export const RELIGION_STATUS = ['living', 'historical', 'revived'];
/** Värdena i fältet sensitivity: restricted-sources-only betyder bara öppet publicerat, ingen text om hemligt eller heligt. */
export const RELIGION_SENSITIVITY = ['open', 'restricted-sources-only'];

/** Är posten ett kort utan yta på kartan (inga snapshots)? */
export const isReligionCard = r => !r?.snapshots?.length;

/** Ska posten visas som ett tidlöst kort (utan raden "Året på tidslinjen")? Kort utan områden och poster med status. */
export const isTimeless = r => isReligionCard(r) || RELIGION_STATUS.includes(r?.status);

/**
 * Faktarutans uppgifter för ett tidlöst kort: raderna Tidsram (facts.timeframe, med egna källor), Status, noten (facts.note:
 * title och text) och, för restricted-sources-only, Källurval läggs först bland raderna, och tidsramens källor läggs till rutans källor så att de
 * listas och räknas. ui = js/i18n.js ui() (skickas in så att filen klarar sig utan DOM). Ger facts oförändrad för andra poster.
 */
export function timelessFacts(r, ui) {
  const f = r?.facts;
  if (!f || !isTimeless(r)) return f;
  const rows = [];
  if (f.timeframe?.text) rows.push({ label: ui('facts.card.timeframe'), text: f.timeframe.text, kind: 'timeframe' });
  if (RELIGION_STATUS.includes(r.status)) rows.push({ label: ui('facts.card.status'), text: ui(`facts.card.status.${r.status}`), kind: 'status' });
  // Noten (till exempel att texterna skrevs ned i efterhand, beslutet punkt 3) står som egen rad, eftersom faktarutan annars inte visar note
  if (f.note?.text) rows.push({ label: f.note.title, text: f.note.text, kind: 'note' });
  if (r.sensitivity === 'restricted-sources-only') rows.push({ label: ui('facts.card.sensitivity'), text: ui('facts.card.sensitivity.restricted'), kind: 'sensitivity' });
  const sources = [...new Set([...(f.sources ?? []), ...(f.timeframe?.sources ?? [])])];
  return { ...f, items: [...rows, ...(f.items ?? [])], sources };
}

/**
 * Avsnittet Besläktat (#5603 del B): sambanden i doc.related (data/religions.json) som gäller en religion (religion: id) eller en
 * mytologi (myth: id i data/amnen.json). Varje samband skrivs en gång i datan och visas på alla kort det nämner. others = de andra
 * religionerna i sambandet som har en faktaruta och alltså går att öppna.
 */
export function relationsFor(doc, { religion = null, myth = null } = {}) {
  const byId = new Map((doc?.religions ?? []).map(r => [r.id, r]));
  return (doc?.related ?? []).filter(x => (religion ? x.between.includes(religion) : !!myth && !!x.myths?.includes(myth)))
    .map(x => ({ ...x, others: x.between.filter(id => id !== religion).map(id => byId.get(id)).filter(r => r?.facts) }));
}
