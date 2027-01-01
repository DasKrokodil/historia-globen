// Provläge på dev (#4458, beslut 2026-12-23): nya idéer byggs på main men ligger bakom ?prova=<namn> (flera: ?prova=a,b). Av som
// standard, fungerar bara i bygget för dev och ignoreras helt i produktion (js/prova-bygge.js). Inget sparas i localStorage, och
// utan parametern gäller bara de prov som står i PA_PA_DEV nedan. Ett provläge frågar isProva('namn') och gör inget annat när svaret är nej.
import { PROVLAGE } from './prova-bygge.js';
import { ui } from './i18n.js';
import { UPPFLYTTADE, UPPFLYTTADE_I_PRODUKTION, AMNEN_STANDARD, AMNEN_I_PRODUKTION } from './prova-uppflyttat.js';

export const PROVA_PARAM = 'prova';
const NAMN = /^[a-z0-9-]{1,30}$/;
/** Provlägen som inte finns mer (#4659): en gammal länk med ?prova=jorden ger ingen provmärkning och stänger inte av de andra proven. */
export const AVVECKLADE = ['jorden'];

/** Namnen i ?prova= när bygget får ha provlägen, annars en tom mängd. Namn med andra tecken hoppas över. */
export function provaNamn(search, byggt) {
  if (!byggt) return new Set();
  const raw = new URLSearchParams(String(search ?? '')).getAll(PROVA_PARAM).join(',');
  return new Set(raw.split(',').map(s => s.trim()).filter(s => NAMN.test(s) && !AVVECKLADE.includes(s)));
}

/** Prov som DasKrokodil har godkänt för vanliga dev: på utan parameter i dev-bygget, fortfarande aldrig i produktion. */
export const PA_PA_DEV = ['overraska', 'gissa', 'svarar', 'medaljer'];

/** Områden som flyttats upp ur provläge (js/prova-uppflyttat.js): på i dev, i produktion först när DasKrokodil släpper dem. */
export const uppflyttade = Object.entries(UPPFLYTTADE).filter(([, pa]) => pa).map(([namn]) => namn);

/** Påslagna namn. Med ?prova= gäller exakt det som står där (?prova=av stänger allt); utan parametern de godkända. De uppflyttade
 *  områdena är alltid på när bygget får ha dem (dev, eller produktion efter släppet), utom med ?prova=av i dev. */
export function aktivaNamn(search, byggt, upp = []) {
  const q = new URLSearchParams(String(search ?? ''));
  const ord = q.getAll(PROVA_PARAM).join(',').split(',').map(s => s.trim()).filter(Boolean);
  const valt = q.has(PROVA_PARAM) && !(ord.length > 0 && ord.every(s => AVVECKLADE.includes(s))); // bara ?prova=jorden räknas som att inget är valt
  const bas = valt ? provaNamn(search, byggt) : new Set(byggt ? PA_PA_DEV : []);
  return bas.has('av') ? bas : new Set([...bas, ...upp]);
}

const sok = typeof location === 'undefined' ? '' : location.search;
/** Den nya sidan (ämnesvyn) som standard: i dev-bygget, och i produktion bara när AMNEN_I_PRODUKTION är true (js/prova-uppflyttat.js).
 *  Aldrig med ?vy=dagens eller (i dev) ?prova=av. ?prova= i övrigt gör inget i produktion (provaNamn ger då en tom mängd). */
export function nyaSidan(search, byggt = PROVLAGE, iProduktion = AMNEN_I_PRODUKTION) {
  if (!AMNEN_STANDARD || !(byggt || iProduktion)) return false;
  const q = new URLSearchParams(String(search ?? ''));
  return q.get('vy') !== 'dagens' && !provaNamn(search, byggt).has('av');
}
export const arNyaSidan = nyaSidan(sok);
const aktiva = aktivaNamn(sok, PROVLAGE, [...(PROVLAGE || UPPFLYTTADE_I_PRODUKTION ? uppflyttade : []), ...(arNyaSidan ? ['amnen'] : [])]);
const valda = new Set([...provaNamn(sok, PROVLAGE)].filter(n => n !== 'av')); // bara de man själv har skrivit i adressen märks på sidan

// Uppflyttade områden hör till standardvyn: en gammal adress med ?prova=vasen ska inte ge banderollen "Provläge: vasen" (#5554)
const markta = new Set([...valda].filter(n => !uppflyttade.includes(n)));

export const isProva = namn => aktiva.has(namn);
/** Står namnet i adressens ?prova=? Då får ett uppflyttat område visa det som ännu bara är prov (bara i bygget för dev). */
export const provSkrivet = namn => valda.has(namn);

/** Frågesträngen utan ?prova= (för länkar som delas och för Stäng av). Utan påslaget provläge lämnas den orörd. */
export function utanProva(search, pa = valda.size > 0) {
  if (!pa) return search;
  const q = new URLSearchParams(search);
  q.delete(PROVA_PARAM);
  const s = q.toString();
  return s ? `?${s}` : '';
}

let ankare = null;

/** Lägets namn på sidans språk (#4805); saknas en översättning står namnet i adressen. */
const provNamn = n => { const t = ui(`prova.namn.${n}`); return t.startsWith('prova.namn.') ? n : t; };

/** Raden "Provläge: <namn> · Stäng av" under årtalet, så att ett prov aldrig tas för standardvyn. Gör inget utan provläge. */
export function visaProvMarkning(efter) {
  ankare = efter || null;
  if (!markta.size || !efter) return;
  const rad = skapaRad(efter);
  const text = document.createElement('span');
  text.textContent = ui('prova.label', { name: [...markta].map(provNamn).join(', ') });
  const av = document.createElement('button');
  av.type = 'button';
  av.className = 'link-btn prova-off';
  av.textContent = ui('prova.off');
  av.addEventListener('click', () => location.assign(`${location.pathname}${utanProva(location.search)}${location.hash}`));
  rad.append(text, av);
}

function skapaRad(efter) {
  const rad = document.createElement('p');
  rad.id = 'prova-note';
  rad.className = markta.size ? 'prova-note' : 'prova-note prova-tyst'; // utan eget provläge ingen streckad ruta (nya sidan, #5127)
  efter.after(rad);
  return rad;
}

/** Raden under årtalet där ett område lägger sin knapp. Uppflyttade områden (js/prova-uppflyttat.js) har ingen provmärkning, så raden
 *  skapas då här, utan text, första gången något ber om den. Utan ankare (sidan är inte uppbyggd) ges ingen rad. */
export function provaRad() {
  return document.getElementById('prova-note') || (ankare ? skapaRad(ankare) : null);
}
