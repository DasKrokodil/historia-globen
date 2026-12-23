// Urvalet och den korta texten i provläget Överraska mig (#4459). Rena funktioner utan DOM, så att de går att prova i node.
// Slumpen väljer bara bland befintliga, källkontrollerade fun facts; här skrivs inga uppgifter.
import { isApprox, roundGap, spanOf } from './samtidighet.js';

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

/**
 * Gissningen i provläget Gissa först: { forst, nasta, alla, years, approx } när det går att säga säkert vad som kom först, annars null.
 * Den första händelsen ska vara slut innan var och en av de andra börjar; är något årtal ungefärligt krävs ett större avstånd.
 */
export function gissaFraga(f, byId) {
  const evs = (f.events ?? []).map(id => byId[id]);
  if (evs.length < 2 || evs.some(e => !e || e.kind === 'person')) return null;
  const alla = [...evs].sort((a, b) => a.start - b.start);
  const [forst, nasta] = alla;
  const slut = spanOf(forst).end;
  const ungefar = e => isApprox(forst) || isApprox(e);
  const saker = e => e.start - slut >= ([forst, e].some(x => !(x.precision >= 8)) ? 200 : ungefar(e) ? 100 : 2);
  if (!alla.slice(1).every(saker)) return null;
  return { forst, nasta, alla, years: roundGap(nasta.start - slut, ungefar(nasta)), approx: ungefar(nasta) };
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
