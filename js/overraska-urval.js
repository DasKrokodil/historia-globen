// Urvalet och den korta texten i provläget Överraska mig (#4459). Rena funktioner utan DOM, så att de går att prova i node.
// Slumpen väljer bara bland befintliga, källkontrollerade fun facts; här skrivs inga uppgifter.

/** Wikidatas precision: 6 är årtusende. Så grov datering (djup förhistoria) räknas som osäkert spann. */
const GROV_PRECISION = 6;

/** De fun facts som får överraska: synliga, inte på hoppa-listan, med minst en bild, säkert daterade och i valda kategorier. */
export function overraskaUrval(funfacts, byId, { hoppa = {}, filter = null, synlig = () => true } = {}) {
  return funfacts.filter(f => {
    if (f.kind || f.events.length < 2 || !synlig(f.review) || hoppa[f.id]) return false; // ett samband har minst två händelser
    const evs = f.events.map(id => byId[id]);
    if (evs.some(e => !e || (filter && !filter.has(e.category)))) return false;
    if (!evs.some(e => e.image)) return false;
    return !evs.some(e => (e.precision ?? 9) <= GROV_PRECISION || String(e.edtf ?? '').includes('?'));
  });
}

// Förkortningar som slutar med punkt utan att meningen gör det (sv, en, de, es, fr)
const FORKORTNING = /(?:\b(?:f|e)\.\s?Kr|\b[vn]\. Chr|\b[ad]\. C|\b(?:av|apr)\. J\.-C|\b(?:ca|cirka|c|t\.ex|bl\.a|St|Ste|Mr|Mrs|Dr|env|vs|approx|z\.B|bzw|[vnad]|av|apr|J\.-C)|\b\p{Lu}|(?<![\d.,]|\d[ \u00a0\u202f])\b\d{1,2})\.$/u;

/** Den första meningen i en text. Hittas ingen säker gräns ges hela texten. */
export function forstaMeningen(text) {
  const s = String(text ?? '').trim();
  const grans = /[.!?](?=\s+[\p{Lu}\d¿¡«„“"])/gu;
  for (let m; (m = grans.exec(s));) {
    const del = s.slice(0, m.index + 1);
    if (!FORKORTNING.test(del)) return del;
  }
  return s;
}
