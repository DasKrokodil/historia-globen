// Delat av c2 och c3: orden, relationerna, himlen, ordvalet och texterna. Alla påståenden räknas fram ur ord.json och Glottolog-indelningen.
import { SPRAK, TRAD, KIND, NOT, hamta, h as element } from '../../sprakbord-2026-12-24/gemensam/skiss.js';
export { SPRAK, TRAD, KIND };
export const h = (tag, attr, ...barn) => element(tag, attr, ...barn.flat(9));
export const ORD = await hamta();
export const KODER = TRAD.flatMap(f => f.grenar.flatMap(g => g.sprak));
export const UTAN_LJUD = ['es', 'fi'];
export const $ = s => document.querySelector(s);
export const S = (tag, a = {}, ...barn) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) n.setAttribute(k, a[k]); n.append(...barn); return n; };
export const formI = (o, l) => o.former.find(f => f.lang === l);
export const gruppAv = (o, f) => o.grupper.find(g => g.id === f.group);
export const stor = s => s[0].toUpperCase() + s.slice(1);
export const ordet = f => h('span', { lang: f.lang }, f.word);
export const lugn = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TAL = ['noll', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju'];
/** Radar upp noder eller texter med komma och "och". */
export const rad = a => a.flatMap((x, i) => [i ? (i === a.length - 1 ? ' och ' : ', ') : '', x]);
export function relation(o, a, b) {
  if (a.group === b.group) return 'samma';
  return gruppAv(o, a).loanFrom === b.group || gruppAv(o, b).loanFrom === a.group ? 'lan' : 'annat';
}
/** Alla former som hör ihop med f, först samma grupp och sedan lån. */
export const slakt = (o, f) => ['samma', 'lan'].flatMap(k => o.former.filter(x => x !== f && relation(o, f, x) === k));
export const gren = l => SPRAK[l].gren;

const STJARNA = 'M14 1.5 L16.4 11.6 L26.5 14 L16.4 16.4 L14 26.5 L11.6 16.4 L1.5 14 L11.6 11.6 Z';
/** Himlatecknet: fylld stjärna = samma ursprung, halv = lån, tom = annat ursprung. Släckt = liten matt stjärna. */
export function stjarna(kind, s = 28) {
  const n = S('svg', { viewBox: '0 0 28 28', width: s, height: s, 'aria-hidden': 'true', class: `tecken ${kind}` });
  if (kind === 'slackt') { n.append(S('path', { d: 'M14 4 L15.8 12.2 L24 14 L15.8 15.8 L14 24 L12.2 15.8 L4 14 L12.2 12.2 Z', fill: 'var(--parchment-dim)' })); return n; }
  n.append(S('path', { d: STJARNA, fill: kind === 'samma' ? 'var(--brass-light)' : 'var(--night)', stroke: 'var(--brass-light)', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
  if (kind === 'lan') n.append(S('path', { d: 'M14 1.5 L11.6 11.6 L1.5 14 L11.6 16.4 L14 26.5 Z', fill: 'var(--brass-light)' }));
  return n;
}
/** Kör steg(0..1) som svar på ett tryck. Med minskad rörelse visas slutläget direkt. Ett nytt anrop avslutar det förra. */
let pagar;
export function rorelse(ms, steg) {
  pagar?.(); pagar = null;
  if (lugn() || !ms) return steg(1);
  let id, t0; const klar = () => { cancelAnimationFrame(id); steg(1); };
  pagar = klar; steg(0);
  const tick = t => { t0 ??= t; const k = Math.min(1, (t - t0) / ms); if (k === 1) { pagar = null; return steg(1); } steg(1 - (1 - k) ** 3); id = requestAnimationFrame(tick); };
  id = requestAnimationFrame(tick);
}
/** Stjärndamm bakom allt: fast frö per ruta, så att prickarna ligger still när sidan växer. Ren dekor.
    Damm bakom text suddas, annars kan en prick läsas som ett accenttecken. Anropa det returnerade när texten har ändrats. */
const TEXT = 'p, h1, h2, h3, summary, label, button, em, .c2-namn, .c2-text, .c3-etikett, .c-tecken li';
export function himmel(rot) {
  const c = h('canvas', { class: 'c-himmel', 'aria-hidden': 'true' }); rot.prepend(c);
  const farg = getComputedStyle(document.documentElement).getPropertyValue('--parchment').trim();
  const mala = () => {
    const w = document.documentElement.clientWidth, H = rot.offsetHeight, d = Math.min(2, devicePixelRatio), g = c.getContext('2d');
    c.width = w * d; c.height = H * d; g.scale(d, d); g.fillStyle = farg;
    for (let i = 0; i < w / 80; i++) for (let j = 0; j < H / 80; j++) {
      let s = (i * 7919 + j * 104729 + 17) % 2147483647; const r = () => (s = s * 48271 % 2147483647) / 2147483647; r(); r();
      const band = Math.exp(-(((i * 80 + 40) - w * .72 + (j * 80 - 300) * .55) ** 2) / (2 * 190 ** 2));
      for (let k = 0, n = 1 + Math.round(band * 16); k < n; k++) { const m = r() ** 6; g.globalAlpha = .1 + .26 * r() + .3 * m; g.beginPath(); g.arc((i + r()) * 80, (j + r()) * 80, .4 + .75 * m, 0, 7); g.fill(); }
    }
    const R = c.getBoundingClientRect();
    for (const e of rot.querySelectorAll(TEXT)) if (!e.matches('.c2-knapp')) { const q = e.getBoundingClientRect(); if (q.width) g.clearRect(q.left - R.left - 4, q.top - R.top - 3, q.width + 8, q.height + 6); }
  };
  let vantar; const sedan = () => { cancelAnimationFrame(vantar); vantar = requestAnimationFrame(mala); };
  new ResizeObserver(sedan).observe(rot); return sedan;
}
/** Ordvalet: en radiogrupp, alltså ett tabbstopp. Prickarna visar hur många ord som är framme. */
export function ordval(byt) {
  const f = h('fieldset', { class: 'c-val' }, h('legend', { class: 'sr' }, 'Välj betydelse'), ORD.map(o => h('label', { 'data-o': o.id },
    h('input', { type: 'radio', name: 'ord', class: 'sr', value: o.id, onchange: () => byt(o.id) }), h('span', {}, o.betydelse), h('span', { class: 'c-prickar', 'aria-hidden': 'true', style: 'padding:0;border:0' }, o.former.map(() => h('i'))))));
  f.uppdatera = (id, tanda) => ORD.forEach(o => { const l = f.querySelector(`[data-o=${o.id}]`); l.querySelector('input').checked = o.id === id; l.querySelectorAll('i').forEach((n, i) => n.classList.toggle('pa', i < tanda[o.id].size)); });
  return f;
}
export const kallrad = g => h('p', { class: 'kalla' }, g.kallor.length > 1 ? 'Källor: ' : 'Källa: ', g.kallor.map((k, i) => [i ? '; ' : '', h('a', { href: k.url, target: '_blank', rel: 'noopener' }, k.title)]));
/** Förklaring och källa. Nämner den ord som inte är framme frågar vi först, så att upptäckten inte avslöjas, men den går alltid att läsa. */
export function forklaring(o, f, tand, last, oppna) {
  const g = gruppAv(o, f), kvar = g.former.filter(x => !tand.has(x.lang)).length;
  if (kvar && !last) return h('div', { class: 'c-fork' }, h('p', {}, 'Förklaringen nämner ord som inte är framme än. '), h('button', { type: 'button', class: 'lank', onclick: oppna }, 'Läs den ändå'));
  return h('div', { class: 'c-fork', tabindex: '-1' }, h('p', {}, g.forklaring), kallrad(g));
}
export function ljud(f) {
  if (UTAN_LJUD.includes(f.lang)) return h('p', { class: 'skissnot' }, `Ingen inspelning på ${SPRAK[f.lang].namn} ännu.`);
  const not = h('p', { class: 'skissnot', role: 'status' });
  const b = h('button', { type: 'button', class: 'c-ljud', 'aria-pressed': 'false', 'aria-label': `Hör ${f.word} på ${SPRAK[f.lang].namn} (skiss, inget ljud ännu)`, onclick: () => {
    const pa = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(pa)); not.textContent = pa ? 'Skiss: inget ljud ännu. Talare: [platshållare]. Licens: [platshållare].' : ''; } }, h('span', { 'aria-hidden': 'true' }, 'Hör ordet'));
  return h('div', {}, b, not);
}
/** Språk, omskrift och sort. Sorten sägs först när det finns något framme att jämföra med. */
export const metarad = (o, f, tand) => { const k = gruppAv(o, f).kind, s = slakt(o, f); return h('p', { class: 'meta' }, [SPRAK[f.lang].namn, f.translit, (!s.length || s.some(x => tand.has(x.lang))) && KIND[k].toLowerCase()].filter(Boolean).join(', ')); };
/** Vad bilden visar, i ord. Räknas fram ur grupperna och språkens indelning. */
export function insikter(o) {
  const ut = [], p = (...x) => ut.push(h('p', { class: 'insikt' }, x));
  const samma = o.grupper.find(g => g.kind === 'samma');
  if (samma) {
    const n = new Set(samma.former.map(f => gren(f.lang))).size;
    p(rad(samma.former.map(ordet)), ' har samma ursprung, ', n > 1 ? `fast språken sitter på ${TAL[n]} olika grenar.` : 'och språken sitter på samma gren.');
  }
  for (const g of TRAD.flatMap(t => t.grenar)) { const f = o.former.filter(x => g.sprak.includes(x.lang)); if (f.length > 1 && f[0].group !== f[1].group) p(rad(f.map(ordet)), ' räknas inte till samma grupp, fast ', rad(f.map(x => SPRAK[x.lang].namn)), ' sitter på samma gren.'); }
  for (const g of o.grupper.filter(g => g.kind === 'lan')) p(rad(g.former.map(ordet)), ' är släkt med ', rad(o.grupper.find(x => x.id === g.loanFrom).former.map(ordet)), ' genom lån.');
  const fi = o.former.find(f => SPRAK[f.lang].familj !== 'indoeuropeiska'); if (fi) p(ordet(fi), ' är finska, som hör till en annan språkfamilj.');
  return ut;
}
/** Under bilden: om trädet, omstridda fall, NOT och allt som text. extra = rad om vad bilden inte betyder. */
export function under(extra) {
  const allt = h('div', { class: 'c-allt' }), rubrik = h('span');
  const n = h('div', { class: 'c-under' },
    h('div', {}, h('h2', {}, 'Om bilden'), h('p', {}, extra), h('p', {}, NOT)),
    h('div', {}, h('h2', {}, 'Om språkträdet'), h('p', {}, 'Språkens indelning: ', h('a', { href: 'https://glottolog.org/', target: '_blank', rel: 'noopener' }, 'Glottolog'), ', ', h('a', { href: 'https://creativecommons.org/licenses/by/4.0/', target: '_blank', rel: 'noopener' }, 'CC BY 4.0'), '. Trädet är förenklat: Glottolog har fler led emellan. Det visar inte hur grenarna är släkt inbördes.'),
      h('p', { class: 'skissnot' }, '[Platshållare: notis om omstridda fall. Skrivs när en källa är öppnad.]')),
    h('details', {}, h('summary', {}, rubrik), allt));
  n.uppdatera = o => {
    rubrik.textContent = `Alla ord för ${o.betydelse} som text`;
    allt.replaceChildren(...o.grupper.map(g => h('section', {}, h('p', { class: 'meta' }, KIND[g.kind]), h('h3', {}, g.former.map((f, i) => [i ? ', ' : '', ordet(f)])),
      h('p', { class: 'meta' }, g.former.map(f => `${SPRAK[f.lang].namn}${f.translit ? ` (${f.translit})` : ''}`).join(', ')), h('p', {}, g.forklaring), kallrad(g))));
  };
  return n;
}
/** Statusraden: tömd först, så att samma mening läses upp igen. */
export function sag(n, ...x) { n.replaceChildren(); requestAnimationFrame(() => n.replaceChildren(...x.flat(9))); }
