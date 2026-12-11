// Dagens citat (#2617, del av #566): ett kort under Mer med dagens citat ur data/citat.json.
// Vilket citat som visas avgör js/citat-rules.js (samma citat för alla samma datum, aldrig samma två dagar i rad).
// Originalet visas alltid exakt som i källan; översättningen är Historia-globens egen och märks så (beslut 2026-12-03).
import { formatEventTime, loadSources, region, t } from '../model.js';
import { LANG, textLang, ui } from '../i18n.js';
import { dayNumber, quoteForDay } from '../citat-rules.js';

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

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

export class QuoteCard {
  /** root: kortet, body: dess innehåll, button: knappen i Mer. data: { byId, srcById }. */
  constructor({ root, body, button }, data, { canGo = () => true } = {}) {
    Object.assign(this, { root, body, button, data, canGo });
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

  parts(q) {
    const out = [];
    const fig = el('figure', 'quote-fig');
    const original = el('blockquote', 'quote-original', q.original.text);
    original.lang = q.original.lang;
    fig.append(original);
    // Översättningen bara när sidans språk inte är originalets (beslut 2026-12-03: originalets språk står inte bland översättningarna)
    if (q.translation && q.original.lang.split('-')[0] !== LANG) {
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
    if (q.note) out.push(el('p', 'quote-note', t(q.note)));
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
    out.push(el('p', 'quote-rule', ui('quote.rule')));
    // Osäkert datum (spann eller ~ i edtf): knappen säger "cirka", så att året inte ser exakt ut
    if (this.canGo()) {
      const go = el('button', 'focus-action quote-go', ui(q.event ? 'quote.goEvent' : 'quote.go', { year: formatEventTime({ start: q.year, end: q.year, edtf: /[~/?]/.test(q.edtf ?? '') ? '~' : '' }) }));
      go.type = 'button';
      go.dataset.year = String(q.year);
      if (q.event) go.dataset.event = q.event;
      go.addEventListener('click', () => this.onGo?.(q));
      out.push(go);
    }
    return out;
  }
}
