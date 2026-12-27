// Gemensam data till skisserna (#4697): orden ur data/ord.json, källorna ur data/sources.json och språkens klassificering.
// Skisserna ändrar inget i appen och skriver inga egna fakta om orden.
const ROT = new URL('../../../../', import.meta.url);

// Glottolog (CC BY 4.0), öppnad 2026-12-24, https://glottolog.org/resource/languoid/id/<glottokod>. Förenklad: bara familj och en gren.
// Glottolog har fler led emellan (till exempel "Classical Indo-European" och, för de romanska språken, "Italic").
export const SPRAK = {
  sv: { namn: 'svenska', familj: 'indoeuropeiska', gren: 'germanska', glottokod: 'swed1254' },
  en: { namn: 'engelska', familj: 'indoeuropeiska', gren: 'germanska', glottokod: 'stan1293' },
  fr: { namn: 'franska', familj: 'indoeuropeiska', gren: 'romanska', glottokod: 'stan1290' },
  es: { namn: 'spanska', familj: 'indoeuropeiska', gren: 'romanska', glottokod: 'stan1288' },
  ru: { namn: 'ryska', familj: 'indoeuropeiska', gren: 'slaviska', glottokod: 'russ1263' },
  hi: { namn: 'hindi', familj: 'indoeuropeiska', gren: 'indoariska', glottokod: 'hind1269' },
  fi: { namn: 'finska', familj: 'uraliska', gren: 'finska språk', glottokod: 'finn1318' },
};
export const TRAD = [
  { familj: 'indoeuropeiska', grenar: [
    { gren: 'germanska', sprak: ['sv', 'en'] }, { gren: 'romanska', sprak: ['fr', 'es'] },
    { gren: 'slaviska', sprak: ['ru'] }, { gren: 'indoariska', sprak: ['hi'] }] },
  { familj: 'uraliska', grenar: [{ gren: 'finska språk', sprak: ['fi'] }] },
];
export const KIND = { samma: 'Samma ursprung', lan: 'Släkt genom lån', annat: 'Annat ursprung' };
export const NOT = '”Annat ursprung” betyder att källan inte räknar ordet till samma grupp. Det utesluter inte att orden är släkt längre tillbaka.';

export async function hamta() {
  const [ord, kallor] = await Promise.all(['data/ord.json', 'data/sources.json'].map(f => fetch(new URL(f, ROT)).then(r => r.json())));
  const reg = Object.fromEntries(kallor.sources.map(s => [s.id, s]));
  // Varje ord: { id, betydelse, former: [{lang, word, translit?, group}], grupper: [{id, kind, forklaring, former, kallor: [{title,url}]}] }
  return ord.words.map(w => ({ id: w.id, betydelse: w.meaning.sv, former: w.forms, grupper: w.groups.map(g => {
    const former = w.forms.filter(f => f.group === g.id);
    return { id: g.id, loanFrom: g.loanFrom, kind: g.loanFrom ? 'lan' : former.length > 1 ? 'samma' : 'annat', forklaring: g.note.sv, former,
      kallor: g.sources.map(id => reg[id]).filter(Boolean) };
  }) }));
}

/** Litet element: h('p', { class: 'x', onclick: fn }, 'text', barn) */
export function h(tag, attr = {}, ...barn) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attr ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...barn.flat().filter(b => b !== undefined && b !== null && b !== false));
  return n;
}
