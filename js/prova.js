// Provläge på dev (#4458, beslut 2026-12-23): nya idéer byggs på main men ligger bakom ?prova=<namn> (flera: ?prova=a,b). Av som
// standard, fungerar bara i bygget för dev och ignoreras helt i produktion (js/prova-bygge.js). Inget sparas i localStorage, och
// utan parametern görs ingenting alls. Ett provläge frågar isProva('namn') och gör inget annat när svaret är nej.
import { PROVLAGE } from './prova-bygge.js';
import { ui } from './i18n.js';

export const PROVA_PARAM = 'prova';
const NAMN = /^[a-z0-9-]{1,30}$/;

/** Namnen i ?prova= när bygget får ha provlägen, annars en tom mängd. Namn med andra tecken hoppas över. */
export function provaNamn(search, byggt) {
  if (!byggt) return new Set();
  const raw = new URLSearchParams(String(search ?? '')).getAll(PROVA_PARAM).join(',');
  return new Set(raw.split(',').map(s => s.trim()).filter(s => NAMN.test(s)));
}

const aktiva = provaNamn(typeof location === 'undefined' ? '' : location.search, PROVLAGE);

export const isProva = namn => aktiva.has(namn);

/** Frågesträngen utan ?prova= (för länkar som delas och för Stäng av). Utan påslaget provläge lämnas den orörd. */
export function utanProva(search, pa = aktiva.size > 0) {
  if (!pa) return search;
  const q = new URLSearchParams(search);
  q.delete(PROVA_PARAM);
  const s = q.toString();
  return s ? `?${s}` : '';
}

/** Raden "Provläge: <namn> · Stäng av" under årtalet, så att ett prov aldrig tas för standardvyn. Gör inget utan provläge. */
export function visaProvMarkning(efter) {
  if (!aktiva.size || !efter) return;
  const rad = document.createElement('p');
  rad.id = 'prova-note';
  rad.className = 'prova-note';
  const text = document.createElement('span');
  text.textContent = ui('prova.label', { name: [...aktiva].join(', ') });
  const av = document.createElement('button');
  av.type = 'button';
  av.className = 'link-btn prova-off';
  av.textContent = ui('prova.off');
  av.addEventListener('click', () => location.assign(`${location.pathname}${utanProva(location.search)}${location.hash}`));
  rad.append(text, av);
  efter.after(rad);
}
