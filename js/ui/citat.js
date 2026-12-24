// Dagens citat (#2617, del av #566): ett kort under Mer med dagens citat ur data/citat.json.
// Vilket citat som visas avgör js/citat-rules.js (samma citat för alla samma datum, aldrig samma två dagar i rad).
// Originalet visas alltid exakt som i källan; översättningen är Historia-globens egen och märks så (beslut 2026-12-03).
import { formatEventTime, loadSources, region, t } from '../model.js';
import { hasUi, LANG, textLang, ui } from '../i18n.js';
import { dayNumber, isShortQuote, quoteForDay } from '../citat-rules.js';
import { explainEl } from './explain.js';

async function getJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Kunde inte läsa ${path} (${res.status})`);
  return res.json();
}

/** Världsdelen för ett citat: platsen för dess händelse, annars null (gruppen "utan plats" i citat-rules.js). */
export function quoteGroup(quote, byId) {
  const [lon, lat] = byId[quote.event]?.location?.coordinates ?? [];
  return Number.isFinite(lon) && Number.isFinite(lat) ? region(lat, lon) : null;
}

/** Start- och slutår ur citatets edtf ("-0550~/-0478~", "1691-03-01"), annars året. */
function span(quote) {
  const years = String(quote.edtf ?? '').split('/').map(part => /^(-?\d+)/.exec(part)?.[1]).map(Number);
  const [start, end] = years.length && years.every(Number.isFinite) ? [years[0], years.at(-1)] : [quote.year, quote.year];
  return { start, end, edtf: quote.edtf ?? '' };
}

// Raden i toppen är avstängd från början (#4207, GD-05, ID-07: citatets årtal läses som ett andra årtal bredvid året). Dagens citat finns i Mer; den som vill
// ha raden under årtalet slår på den med knappen i kortet. × på raden stänger den igen. Valet minns i webbläsaren ('hg-citat-visa' = 1).
const SHOW_KEY = 'hg-citat-visa';
const stored = () => { try { return localStorage.getItem(SHOW_KEY) === '1'; } catch { return false; } };

// Smal skärm (#4134): raden är hopfälld till en liten rad tills besökaren trycker på den. Valet (utfälld eller hopfälld) minns under sessionen,
// så att raden inte fälls ut igen vid varje omritning. Hopfälld är förvalet på alla skärmbredder (beslut 2026-12-20, #4178).
const OPEN_KEY = 'hg-citat-utfallt';
const openStored = () => { try { return sessionStorage.getItem(OPEN_KEY) === '1'; } catch { return false; } };
const storeOpen = open => { try { sessionStorage.setItem(OPEN_KEY, open ? '1' : '0'); } catch { /* utan lagring: valet gäller tills sidan laddas om */ } };

/** Språket som originalet står på, skrivet på sidans språk ("engelska"), eller '' när webbläsaren inte kan namnet. */
function languageName(code) {
  const own = `quote.lang.${code.split('-')[0]}`; // webbläsaren saknar namn på gamla språk och skulle visa koden (grc, non)
  if (hasUi(own)) return ui(own);
  try { return new Intl.DisplayNames([LANG], { type: 'language' }).of(code) ?? ''; } catch { return ''; }
}

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

export class QuoteCard {
  /** root: kortet, body: dess innehåll, button: knappen i Mer, strip och stripBody: raden i toppen (#3558). data: { byId, srcById }. */
  constructor({ root, body, button, strip = null, stripBody = null }, data, { canGo = () => true } = {}) {
    Object.assign(this, { root, body, button, strip, stripBody, data, canGo });
    this.quotes = null;
    this.onGo = null;
    // Kortet ritas innan Help-klassen öppnar det (main.js kopplar Help efter den här lyssnaren)
    button.addEventListener('click', () => { if (root.hidden) this.render(); });
  }

  async load() {
    if (this.quotes) return this.quotes;
    try { this.quotes = (await getJSON('data/citat.json')).citat ?? []; }
    catch (err) { console.warn('Dagens citat kunde inte laddas', err); this.quotes = []; }
    return this.quotes;
  }

  /** Dagens citat för datumet (besökarens kalender). */
  async today(date = new Date()) {
    const quotes = (await this.load()).filter(q => q.review === 'source-checked' || q.review === 'two-sources');
    return quoteForDay(quotes, dayNumber(date), q => quoteGroup(q, this.data.byId));
  }

  async render(date = new Date()) {
    const [quote] = await Promise.all([this.today(date), loadSources().catch(err => console.warn('Källregistret kunde inte laddas', err))]);
    this.body.replaceChildren(...(quote ? this.parts(quote) : [el('p', 'quote-empty', ui('quote.empty'))]));
  }

  /**
   * Raden i toppen (#3558): dagens citat på sidans språk med vem som sagt det, en liten källänk och en knapp som visar originalet.
   * Samma urval som kortet (this.today). Översättningen är Historia-globens egen och märks så (beslut 2026-12-03); är originalet på sidans
   * språk visas det direkt och knappen Original behövs inte. Texten kapas vid två rader; "Visa hela" visas bara när något kapats.
   * Saknas citatet eller källregistret döljs raden i stället för att gissa.
   */
  async renderStrip(date = new Date()) {
    if (!this.strip) return;
    if (!stored()) { this.strip.hidden = true; return; } // raden är avstängd från början (#4207); kortet under Mer finns kvar och har knappen som slår på den
    const quote = await this.today(date); // källregistret (2,4 MB) laddas inte här utan när någon närmar sig källänken (se nedan)
    if (!quote) { this.strip.hidden = true; return; }
    const sameLang = quote.original.lang.split('-')[0] === LANG;
    const translated = !sameLang && !!quote.translation;
    this.strip.classList.remove('is-full');
    this.strip.classList.toggle('is-open', openStored()); // utan is-open visas raden som en liten rad (#4134, #4178)
    const head = el('p', 'qs-head');
    const label = el('span', 'qs-label', ui('quote.title'));
    label.setAttribute('aria-hidden', 'true'); // rubriken finns redan som dold h2 för skärmläsare
    head.append(label);
    // Smal skärm (#4134): etiketten blir en knapp som fäller ut eller ihop raden; på bred skärm döljs knappen och etiketten ovan syns
    const fold = el('button', 'qs-fold');
    fold.type = 'button';
    fold.setAttribute('aria-controls', 'quote-strip-text');
    const foldLabel = el('span', 'qs-fold-label', ui('quote.title'));
    foldLabel.setAttribute('aria-hidden', 'true');
    const chevron = el('span', 'qs-chevron', '▾');
    chevron.setAttribute('aria-hidden', 'true');
    const foldYear = el('span', 'qs-fold-year', formatEventTime(span(quote))); // hopfälld rad: årtalet syns utan att man fäller ut (S-02)
    foldYear.setAttribute('aria-hidden', 'true');
    fold.append(foldLabel, foldYear, chevron);
    const syncFold = () => {
      const open = this.strip.classList.contains('is-open');
      fold.setAttribute('aria-expanded', String(open));
      fold.setAttribute('aria-label', ui(open ? 'quote.strip.collapse' : 'quote.strip.expand'));
      const x = this.strip.querySelector('.qs-close'); // hopfälld rad: bara en tabbstopp (knappen som fäller ut) före menyerna; × nås när raden är utfälld (S-02)
      if (x) x.tabIndex = open ? 0 : -1;
    };
    fold.addEventListener('click', () => {
      const open = !this.strip.classList.contains('is-open');
      this.strip.classList.toggle('is-open', open);
      storeOpen(open);
      syncFold();
    });
    syncFold();
    head.append(fold);
    if (translated) head.append(el('span', 'qs-own', ui('quote.strip.own')));
    const text = el('blockquote', 'qs-text');
    text.id = 'quote-strip-text';
    if (translated) {
      text.textContent = t(quote.translation);
      const lang = textLang(quote.translation);
      if (lang && lang !== LANG) text.lang = lang;
    } else {
      text.textContent = quote.original.text;
      text.lang = quote.original.lang;
    }
    const by = el('p', 'qs-by');
    if (quote.person) {
      by.append(el('span', 'qs-person', `— ${t(quote.person)}`));
      if (quote.work) by.append(el('span', 'qs-work', `, ${t(quote.work)}`));
    } else if (quote.work) {
      // Texter utan enskild upphovsperson (Magna Carta, FN:s förklaring): verket står ensamt och döljs inte i smal vy, annars blir raden "— , " eller bara ett årtal.
      by.append(el('span', 'qs-person', `— ${t(quote.work)}`));
    }
    by.append(el('span', 'qs-year', formatEventTime(span(quote))));
    const actions = el('p', 'qs-actions');
    const sourceId = quote.sources?.[0]?.id;
    if (sourceId) {
      // Källregistret laddas först när någon pekar på, fokuserar eller trycker på länken, så att sidstarten inte hämtar 2,4 MB (#337, #891).
      // Länken får sin adress då; ett tryck innan den är klar väntar in registret och öppnar sedan källan.
      const a = el('a', 'qs-source', ui('quote.strip.source'));
      a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('role', 'link'); a.tabIndex = 0;
      const arm = () => loadSources().then(byId => {
        const entry = byId[sourceId];
        if (entry?.url && !a.hasAttribute('href')) {
          a.href = entry.url;
          a.removeAttribute('role'); a.removeAttribute('tabindex');
          a.setAttribute('aria-label', ui('quote.strip.sourceLabel', { title: entry.title }));
        }
        return entry;
      }).catch(err => { console.warn('Källregistret kunde inte laddas', err); return null; });
      for (const type of ['pointerenter', 'focus', 'touchstart']) a.addEventListener(type, arm, { passive: true });
      a.addEventListener('keydown', e => { if (e.key === 'Enter' && !a.hasAttribute('href')) a.click(); });
      a.addEventListener('click', async e => {
        if (a.hasAttribute('href')) return;
        e.preventDefault();
        const entry = await arm();
        if (entry?.url) window.open(entry.url, '_blank', 'noopener,noreferrer'); // blockeras den är adressen nu satt, så nästa tryck följer länken
      });
      actions.append(a);
    }
    // × som minns valet (#3649); texten på raden tar inte tryck, men knappen gör det
    const close = el('button', 'qs-close');
    close.type = 'button';
    close.setAttribute('aria-label', ui('common.close')); close.title = ui('common.close'); // × heter alltid Stäng (#4355)
    const mark = el('span', null, '×'); mark.setAttribute('aria-hidden', 'true');
    close.append(mark);
    close.addEventListener('click', () => {
      try { localStorage.removeItem(SHOW_KEY); } catch { /* utan lagring: raden är dold tills sidan laddas om */ }
      this.stripObserver?.disconnect();
      this.strip.hidden = true;
      document.getElementById('year-jump')?.focus({ preventScroll: true });
    });
    head.append(close);
    const parts = [head, text, by, actions];
    if (translated) {
      const orig = el('blockquote', 'qs-original', quote.original.text);
      orig.lang = quote.original.lang;
      orig.id = 'quote-strip-original';
      orig.hidden = true;
      const language = languageName(quote.original.lang); // okänd språkkod: knappen säger bara Visa originalet
      const labels = { show: ui(language ? 'quote.strip.originalLang' : 'quote.strip.original', { lang: language }), hide: ui('quote.strip.hideOriginal') };
      const toggle = el('button', 'qs-toggle', labels.show);
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', orig.id);
      toggle.addEventListener('click', () => {
        const open = orig.hidden;
        orig.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? labels.hide : labels.show;
      });
      actions.append(toggle);
      parts.push(orig);
    }
    // Visa hela: bara när texten är kapad (mäts efter att raden ritats och när fönstret ändras), skild från Visa originalet
    const more = el('button', 'qs-more', ui('quote.strip.more'));
    more.type = 'button';
    more.hidden = true;
    more.setAttribute('aria-expanded', 'false');
    more.setAttribute('aria-controls', text.id);
    more.addEventListener('click', () => {
      const full = !this.strip.classList.contains('is-full');
      this.strip.classList.toggle('is-full', full);
      more.setAttribute('aria-expanded', String(full));
      more.textContent = ui(full ? 'quote.strip.less' : 'quote.strip.more');
    });
    actions.append(more);
    this.stripBody.replaceChildren(...parts);
    syncFold(); // sätter × som tabbstopp efter att raden finns i sidan
    this.strip.hidden = false;
    const measure = () => {
      if (this.strip.classList.contains('is-full')) { more.hidden = false; return; }
      more.hidden = !(text.scrollHeight > text.clientHeight + 1);
    };
    requestAnimationFrame(measure);
    this.stripObserver?.disconnect();
    if (typeof ResizeObserver === 'function') { this.stripObserver = new ResizeObserver(measure); this.stripObserver.observe(this.stripBody); }
  }

  parts(q) {
    const out = [];
    const fig = el('figure', 'quote-fig');
    const original = el('blockquote', 'quote-original', q.original.text);
    original.lang = q.original.lang;
    // Översättningen bara när sidans språk inte är originalets (beslut 2026-12-03: originalets språk står inte bland översättningarna)
    const translated = !!q.translation && q.original.lang.split('-')[0] !== LANG;
    // Originalet har en etikett som översättningen (#4360, T-21): "Originalet (engelska):" ovanför texten, när det finns en översättning att skilja det från
    if (translated) {
      const language = languageName(q.original.lang);
      fig.append(el('p', 'quote-label quote-original-label', ui(language ? 'quote.original' : 'quote.originalPlain', { lang: language })));
    }
    fig.append(original);
    if (translated) {
      const tr = el('p', 'quote-translation');
      const text = el('span', null, t(q.translation));
      const lang = textLang(q.translation);
      if (lang && lang !== LANG) text.lang = lang;
      tr.append(el('span', 'quote-label', ui('quote.translation')), ' ', text);
      fig.append(tr);
    }
    const who = [q.person && t(q.person), q.work && t(q.work)].filter(Boolean).join(', ');
    fig.append(el('figcaption', 'quote-by', `${who} · ${formatEventTime(span(q))}`));
    out.push(fig);
    if (q.attributed) out.push(el('p', 'quote-attributed', `${ui('quote.attributed')} ${t(q.attributed.reason)}`));
    if (q.context) out.push(el('p', 'quote-context', t(q.context)));
    const src = el('p', 'quote-source');
    src.append(el('span', 'quote-label', ui('quote.source')), ' ');
    q.sources.forEach((s, i) => {
      const entry = this.data.srcById?.[s.id];
      if (i) src.append('; ');
      if (entry?.url) {
        const a = el('a', null, entry.title);
        a.href = entry.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        src.append(a);
      } else src.append(entry?.title ?? s.id);
      src.append(`, ${s.locator}`);
    });
    out.push(src);
    // Korta citat ur skyddade verk omfattas inte av datans licens (beslut 2026-12-24): säg det där citatet visas
    if (isShortQuote(q)) out.push(el('p', 'quote-rights', ui('quote.rights')));
    // Källnoten (vilken utgåva, vad som är utelämnat) och regeln om dagens citat ligger bakom en fällbar rad (#4360, T-21): kortet visar citatet, vem och källan
    out.push(explainEl('quote-explain', [...(q.note ? [el('p', 'quote-note', t(q.note))] : []), el('p', 'quote-rule', ui('quote.rule'))], ui('quote.about')));
    // Osäkert datum (spann eller ~ i edtf): knappen säger "cirka", så att året inte ser exakt ut
    if (this.canGo()) {
      const go = el('button', 'focus-action quote-go', ui(q.event ? 'quote.goEvent' : 'quote.go', { year: formatEventTime({ start: q.year, end: q.year, edtf: /[~/?]/.test(q.edtf ?? '') ? '~' : '' }) }));
      go.type = 'button';
      go.dataset.year = String(q.year);
      if (q.event) go.dataset.event = q.event;
      go.addEventListener('click', () => this.onGo?.(q));
      out.push(go);
    }
    // Raden i toppen är avstängd från början (#4207): knappen slår på den under årtalet, och den försvinner när raden visas
    if (!stored()) {
      const show = el('button', 'focus-action quote-restore', ui('quote.restoreStrip'));
      show.type = 'button';
      show.addEventListener('click', () => {
        try { localStorage.setItem(SHOW_KEY, '1'); } catch { /* utan lagring: raden visas tills sidan laddas om */ }
        this.renderStrip();
        show.remove();
        document.getElementById('quote-close')?.focus({ preventScroll: true });
      });
      out.push(show);
    }
    return out;
  }
}
