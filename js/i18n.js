// Språk i gränssnittet (#63, beslut 2026-11-05).
// Gränssnittets texter ligger i en fil per språk i data/ui/ (data skild från kod), och språken med vem som
// översatte och granskade står i data/ui/sprak.json. Datans texter (händelser, fun facts, riken) väljs med t()
// i model.js, med samma språk.
//
// Språket väljs i den här ordningen: ?lang= i adressen, det sparade valet (localStorage hg-lang), webbläsarens
// språk om det språket är markerat "auto" (bara färdiga översättningar väljs automatiskt, så att ingen hamnar i
// en halvfärdig översättning utan att ha valt den), annars svenska. Byte av språk laddar om sidan och behåller året (location.reload, eftersom adressens #-del annars stoppar omladdningen).
//
// Sidans fasta texter står på svenska i index.html. I ett annat språk byts de ut med attributen
// data-i18n="nyckel" (textinnehållet) och data-i18n-<attribut>="nyckel" (aria-label, title, placeholder,
// aria-roledescription). Saknas en nyckel i språket står svenskan kvar.

const BASE = 'sv';
const ATTRS = ['aria-label', 'title', 'placeholder', 'aria-roledescription'];
const OG_LOCALE = { sv: 'sv_SE', en: 'en_GB', de: 'de_DE', es: 'es_ES', fr: 'fr_FR' };

// Sökvägen räknas från den här filen (js/), så att det fungerar oavsett sidans adress. I node (testerna) läses
// filen från disk, eftersom fetch inte kan läsa file:-adresser där. I formulärets Cloudflare Pages Function
// (functions/api/feedback.js importerar model.js och därmed den här filen) finns varken fönster, node eller en
// giltig import.meta.url. Där får inget kasta fel, annars startar inte funktionen och hela publiceringen
// misslyckas; svenska används då.
async function getJSON(path) {
  try {
    const url = new URL(`../${path}`, import.meta.url);
    if (typeof window === 'undefined') {
      if (typeof process === 'undefined' || !process.versions?.node) return null;
      const fs = await import('node:fs/promises');
      return JSON.parse(await fs.readFile(url, 'utf8'));
    }
    const res = await fetch(url);
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

function storedLang() {
  if (typeof location === 'undefined') return null;
  try { return new URLSearchParams(location.search).get('lang') || localStorage.getItem('hg-lang'); } catch { return null; }
}

const META = (await getJSON('data/ui/sprak.json')) ?? { languages: [{ id: BASE, name: 'Svenska', auto: true, complete: true }] };
/** Språken i väljaren, i filens ordning. */
export const LANGUAGES = META.languages;
const known = id => LANGUAGES.some(l => l.id === id);

function chooseLang() {
  const chosen = storedLang();
  if (chosen && known(chosen)) return chosen;
  const nav = typeof window === 'undefined' ? {} : navigator; // utanför webbläsaren (Node har en egen engelsk navigator) gäller svenska
  for (const tag of nav.languages ?? [nav.language]) {
    const id = String(tag || '').slice(0, 2).toLowerCase();
    if (LANGUAGES.some(l => l.id === id && l.auto)) return id;
  }
  return BASE;
}

/** Sidans språk: 'sv', 'en' … */
export const LANG = chooseLang();
/** Uppgifterna om språket (namn, om översättningen är färdig, vem som översatte och granskade). */
export const LANG_INFO = LANGUAGES.find(l => l.id === LANG) ?? LANGUAGES[0];

// Ordböckerna: valt språk, engelska och svenska som reserv (samma ordning som t() i model.js)
const ORDER = [...new Set([LANG, 'en', BASE])];
const DICTS = await Promise.all(ORDER.map(id => known(id) ? getJSON(`data/ui/${id}.json`) : null));

/**
 * Språket som en text per språk faktiskt visas på, i samma ordning som t() i model.js (valt språk, engelska,
 * svenska), eller null för en vanlig sträng (#1308).
 */
export function textLang(obj) {
  if (obj == null || typeof obj !== 'object') return null;
  for (const l of ORDER) if (obj[l]) return l;
  return Object.keys(obj)[0] ?? null;
}
/** Attributet lang="…" när texten visas på ett reservspråk, så att skärmläsare uttalar den rätt (#1308). */
export function langAttr(obj) {
  const l = textLang(obj);
  return l && l !== LANG ? ` lang="${l}"` : '';
}

function lookup(key) {
  for (const d of DICTS) if (d && d[key] != null) return d[key];
  return null;
}
/**
 * Gick det valda språkets fil inte att läsa (#5051, F-23)? Då visas reservspråket, och sidans fasta texter i index.html står kvar
 * på svenska; applyStatic visar ett besked om det, så att blandningen inte kommer tyst.
 */
export const UI_LOAD_FAILED = known(LANG) && !DICTS[0];
/** Har det valda språket en egen text för nyckeln (inte en reserv)? */
export const hasUi = key => DICTS[0]?.[key] != null;

/**
 * Gränssnittets text för en nyckel, på valt språk (annars engelska, sedan svenska). {namn} byts mot vars.namn.
 * En lista (till exempel månaderna) ges tillbaka som den är. Saknas nyckeln helt ges nyckeln, så att det syns.
 */
export function ui(key, vars) {
  const v = lookup(key);
  if (v == null) return key;
  if (typeof v !== 'string' || !vars) return v;
  return v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
}

/** Byter sidans fasta texter (index.html) till valt språk. Gör inget på svenska. */
export function applyStatic(root = document) {
  document.documentElement.lang = LANG;
  if (UI_LOAD_FAILED) showLoadFailed();
  if (LANG === BASE) return;
  if (hasUi('meta.title')) document.title = ui('meta.title');
  const desc = document.querySelector('meta[name="description"]');
  if (desc && hasUi('meta.description')) desc.content = ui('meta.description');
  // Delningstaggarna följer språket (#5051, F-26). Delningsrobotar kör inte JS och ser svenskan, men en förhandsvisning i webbläsaren och
  // verktyg som läser DOM får rätt språk.
  const meta = (sel, value) => { const el = document.querySelector(sel); if (el && value) el.content = value; };
  if (hasUi('meta.title')) { meta('meta[property="og:title"]', ui('meta.title')); meta('meta[name="twitter:title"]', ui('meta.title')); }
  if (hasUi('meta.description')) { meta('meta[property="og:description"]', ui('meta.description')); meta('meta[name="twitter:description"]', ui('meta.description')); }
  meta('meta[property="og:locale"]', OG_LOCALE[LANG]);
  for (const el of root.querySelectorAll('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (!hasUi(key)) continue;
    setText(el, ui(key));
  }
  for (const attr of ATTRS) {
    for (const el of root.querySelectorAll(`[data-i18n-${attr}]`)) {
      const key = el.getAttribute(`data-i18n-${attr}`);
      if (hasUi(key)) el.setAttribute(attr, ui(key));
    }
  }
}

// Beskedet när språkfilen inte gick att läsa. Texten kan inte hämtas ur språkfilen (det är den som saknas), så den står här på svenska och engelska.
function showLoadFailed() {
  if (document.getElementById('ui-load-failed')) return;
  const el = document.createElement('div');
  el.id = 'ui-load-failed'; el.setAttribute('role', 'status');
  el.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;padding:8px 12px;border:1px solid var(--brass);border-radius:6px;background:var(--night-2);color:var(--parchment);font:var(--fs-2)/1.4 var(--f-body, sans-serif);text-align:center';
  el.textContent = 'Texterna kunde inte läsas, så en del visas på fel språk. Ladda om sidan. / The interface texts could not be loaded, so some text appears in the wrong language. Please reload the page.';
  document.body.append(el);
}

/** Skriver över några texter i minnet (provläget skojspråk, #1166) och byter dem på sidan, även på svenska. */
export function skrivOver(texter, root = document) {
  for (const [key, text] of Object.entries(texter)) {
    if (DICTS[0]) DICTS[0][key] = text;
    for (const el of root.querySelectorAll(`[data-i18n="${key}"]`)) setText(el, text);
  }
}

// Byter den första texten i elementet och lämnar inre element (räknare, ikoner, länkar) orörda.
function setText(el, text) {
  const node = [...el.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
  if (!node) { if (!el.children.length) el.textContent = text; else el.prepend(text + ' '); return; }
  const lead = /^\s*/.exec(node.textContent)[0], trail = /\s*$/.exec(node.textContent)[0];
  node.textContent = lead + text + trail;
}

const YEAR_KEY = 'hg-lang-year';
const CHOSEN_KEY = 'hg-lang-chosen';
const VIEW_KEY = 'hg-lang-view';
/** Året som sidan hade innan språket byttes, en gång; annars null. */
export function takeReturnYear() {
  try {
    const v = sessionStorage.getItem(YEAR_KEY);
    sessionStorage.removeItem(YEAR_KEY);
    return v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);
  } catch { return null; }
}

/**
 * Ytan som sidan hade innan språket byttes (#3410), en gång: { flat: true } när Platt karta var öppen, annars null. Bara sessionStorage:
 * adressen (#501) bär inte ytan, och en ny adressform kräver ett beslut. Upptäcktsresor (lagret discovery) står i adressens l=, så det
 * följer med omladdningen ändå.
 */
export function takeReturnView() {
  try {
    const v = sessionStorage.getItem(VIEW_KEY);
    sessionStorage.removeItem(VIEW_KEY);
    const view = v ? JSON.parse(v) : null;
    return view && typeof view === 'object' ? { flat: view.flat === true } : null;
  } catch { return null; }
}

/**
 * Språkväljaren (#63, synlig i översta raden sedan #1167): en knapp med en jordglob och språkets kod (SV, EN …)
 * som öppnar en kort lista med språkens egna namn. Ofärdiga översättningar har märket "beta" i listan, som förklaras av en rad under språken (#3499). Inga
 * flaggor: flaggor är länder, inte språk (beslut i #1167).
 * Byte sparar valet, kommer ihåg året och ytan (Glob eller Platt karta, #3410) och laddar om sidan (?lang= tas bort ur adressen, så att det sparade valet
 * gäller). beforeReload() anropas först och ska skriva vyn i adressen (address.flush, #882). onOpen() anropas när
 * listan öppnas, så att stängregistret (js/surfaces.js) kan stänga de andra menyerna. Returnerar { close }.
 */
/**
 * Efter ett språkbyte till en ofärdig översättning: en kort upplysning under språkknappen om att en del text visas
 * på reservspråket (#1308). Visas en gång per byte och försvinner när man stänger den eller efter en stund. Den ligger under
 * toppraden, inte över den (i smal skärm får den `--lang-notice-top` ur radens underkant, #4345), och main.js anmäler den i
 * stängregistret (gruppen besked), så att den stängs av varje ruta som öppnas. Ger upplysningen, eller null när ingen ska visas.
 */
function showBetaNotice(wrap) {
  let chosen = null;
  try { chosen = sessionStorage.getItem(CHOSEN_KEY); sessionStorage.removeItem(CHOSEN_KEY); } catch { /* utan lagring */ }
  if (chosen !== LANG || LANG_INFO.complete || !hasUi('lang.beta')) return null;
  const note = document.createElement('div');
  note.className = 'lang-notice';
  note.setAttribute('role', 'status');
  const text = document.createElement('p');
  text.textContent = ui('lang.beta');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'lang-notice-close';
  close.setAttribute('aria-label', ui('common.close'));
  close.textContent = '×';
  const bar = wrap.closest('.top-actions') ?? wrap;
  const place = () => note.style.setProperty('--lang-notice-top', `${Math.round(bar.getBoundingClientRect().bottom + 8)}px`);
  // Toppraden växer när knapparna får tyska, spanska eller franska ord och bryts till två rader: följ dess storlek, inte bara fönstrets
  const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null;
  const hide = () => { removeEventListener('resize', place); watch?.disconnect(); note.remove(); };
  close.addEventListener('click', hide);
  note.append(text, close);
  wrap.append(note);
  place();
  watch?.observe(bar);
  addEventListener('resize', place);
  setTimeout(hide, 15000);
  return note;
}

export function setupLangPicker({ toggle, menu, getYear, getView, beforeReload, onOpen }) {
  if (!toggle || !menu) return { close() {} };
  const wrap = toggle.parentElement;
  const code = toggle.querySelector('.lang-code');
  const label = ui('lang.label');
  if (code) code.textContent = LANG.toUpperCase();
  toggle.dataset.lang = LANG;
  toggle.setAttribute('aria-label', `${label}: ${LANG_INFO.name}`);
  toggle.title = label;
  menu.setAttribute('aria-label', label);
  const items = LANGUAGES.map(l => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lang-item';
    b.dataset.lang = l.id;
    b.lang = l.id;
    const name = document.createElement('span');
    name.textContent = l.name;
    b.append(name);
    if (!l.complete) {
      const beta = document.createElement('span');
      beta.className = 'lang-beta';
      beta.textContent = l.beta ?? 'beta';
      b.append(' ', beta);
      if (hasUi('lang.betaNote')) b.setAttribute('aria-describedby', 'lang-note');
    }
    if (l.id === LANG) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', () => (l.id === LANG ? set(false, true) : choose(l.id)));
    li.append(b);
    return li;
  });
  // Märket "beta" förklaras i listan (#3499): en rad under språken, på det språk besökaren läser nu. Märket i sig behåller varje språks egen stavning.
  if (LANGUAGES.some(l => !l.complete) && hasUi('lang.betaNote')) {
    const note = document.createElement('li');
    note.id = 'lang-note';
    note.className = 'lang-note';
    note.textContent = ui('lang.betaNote');
    items.push(note);
  }
  menu.replaceChildren(...items);
  const buttons = () => [...menu.querySelectorAll('button')];
  const notice = showBetaNotice(wrap);

  const isOpen = () => !menu.hidden;
  function set(open, refocus = false) {
    if (open === isOpen()) return;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    wrap.classList.toggle('lang-open', open);
    if (open) {
      wrap.querySelector('.lang-notice')?.remove(); // upplysningen och listan ligger på samma plats (#1308)
      onOpen?.();
      (menu.querySelector('[aria-current="true"]') ?? buttons()[0])?.focus({ preventScroll: true });
    } else if (refocus) toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', () => set(!isOpen()));
  document.addEventListener('pointerdown', e => { if (isOpen() && !wrap.contains(e.target)) set(false); });
  wrap.addEventListener('focusout', e => { if (isOpen() && e.relatedTarget && !wrap.contains(e.relatedTarget)) set(false); });
  // Escape stänger listan centralt (stängregistret i js/main.js, #3495), så att Platt vy inte stängs i samma tryck
  wrap.addEventListener('keydown', e => {
    if (!isOpen()) return;
    const list = buttons(), i = list.indexOf(document.activeElement);
    const to = e.key === 'ArrowDown' ? (i + 1) % list.length : e.key === 'ArrowUp' ? (i - 1 + list.length) % list.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : -1;
    if (to >= 0 && list.length) { e.preventDefault(); list[to].focus(); }
  });

  function choose(id) {
    // Adressen skrivs färdig innan den läses nedan, annars tappar omladdningen steget i en tur eller lektion (#882)
    try { beforeReload?.(); } catch (err) { console.warn('Adressen kunde inte skrivas före språkbytet', err); }
    try {
      localStorage.setItem('hg-lang', id);
      sessionStorage.setItem(CHOSEN_KEY, id); // upplysningen om en ofärdig översättning visas efter omladdningen (#1308)
      const y = getYear?.();
      if (Number.isFinite(y)) sessionStorage.setItem(YEAR_KEY, String(y));
      const view = getView?.(); // Platt karta ligger kvar efter omladdningen (#3410)
      if (view) sessionStorage.setItem(VIEW_KEY, JSON.stringify(view)); else sessionStorage.removeItem(VIEW_KEY);
    } catch { /* utan lagring: bara adressen bär språket */ }
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    let stored = false;
    try { stored = localStorage.getItem('hg-lang') === id; } catch { /* ingen lagring */ }
    if (!stored) url.searchParams.set('lang', id);
    // Adressen ändras på plats och sidan laddas om. location.assign() räcker inte: adressen har en #-del
    // (url-state.js, #501), och en adress som bara skiljer sig i #-delen, eller inte alls, laddar inte om sidan.
    history.replaceState(history.state, '', url.href);
    location.reload();
  }
  return { close: () => set(false), notice };
}
