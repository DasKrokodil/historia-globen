// Affisch A, "Vad hände samtidigt?": HTML-utskriftsvy för A4 och A3 (#2582, steg 2, del av #2555).
// Prototyp på en egen sida (affisch-a.html): nuvarande affisch (js/ui/poster.js) är oförändrad. Adressen är
// affisch-a.html?year=1000&lang=sv&size=a4. Texten är riktig HTML med länkar, så att den går att markera, läsa upp
// och spara som taggad PDF. Urval, korttexter och källnummer kommer ur js/poster-a.js.
import { loadAll, loadEventDetails, loadSources, formatYear, formatEventTime, t, isPerson } from './model.js';
import { LANG, LANGUAGES, ui, textLang } from './i18n.js';
import {
  selectPosterA, shortText, uncertaintyNote, hasSpan, numberSources, markerPositions, placeText, regionName,
  MAP_CROP, MAX_CARDS,
} from './poster-a.js';

const NS = 'http://www.w3.org/2000/svg';
const DEFAULT_YEAR = 1000; // året i det godkända exempelbladet (#2586)
const SIZES = ['a4', 'a3'];

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const svg = (tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
/** Text ur data på valt språk; visas den på ett reservspråk får elementet lang så att skärmläsaren uttalar den rätt. */
const dataText = (tag, obj, cls) => {
  const n = el(tag, cls, t(obj));
  const l = textLang(obj);
  if (l && l !== LANG) n.lang = l;
  return n;
};

/** Som dataText, men kortad vid meningsslut (shortText). */
const dataShort = (tag, obj, opts, cls) => {
  const n = el(tag, cls, shortText(t(obj), { ordinals: LANG === 'de' || textLang(obj) === 'de', ...opts }));
  const l = textLang(obj);
  if (l && l !== LANG) n.lang = l;
  return n;
};

export function readParams(search = location.search) {
  const q = new URLSearchParams(search);
  const raw = Number.parseInt(q.get('year') ?? '', 10);
  const size = SIZES.includes(q.get('size')) ? q.get('size') : 'a4';
  return { year: Number.isFinite(raw) && Math.abs(raw) < 100000 ? raw : DEFAULT_YEAR, size };
}

/** Pappersstorleken som @page. A3 är samma blad som A4 skalat 1,414 gånger (se css/affisch-a.css). */
function setPaper(size) {
  const style = document.createElement('style');
  style.textContent = `@page { size: ${size === 'a3' ? 'A3' : 'A4'} portrait; margin: 0; }`;
  document.head.append(style);
  document.body.dataset.size = size;
}

function toolbar({ year, size }) {
  const bar = el('form', 'tools');
  bar.method = 'get';
  bar.setAttribute('aria-label', ui('posterA.toolsLabel'));
  const field = (label, control) => {
    const wrap = el('label', 'tool');
    wrap.append(el('span', null, label), control);
    return wrap;
  };
  const yearInput = el('input');
  yearInput.type = 'number'; yearInput.name = 'year'; yearInput.value = String(year); yearInput.step = '1';
  yearInput.setAttribute('inputmode', 'numeric');
  const lang = el('select'); lang.name = 'lang';
  for (const l of LANGUAGES) {
    const o = el('option', null, l.name); o.value = l.id; o.selected = l.id === LANG; lang.append(o);
  }
  const paper = el('select'); paper.name = 'size';
  for (const s of SIZES) {
    const o = el('option', null, s.toUpperCase()); o.value = s; o.selected = s === size; paper.append(o);
  }
  const show = el('button', null, ui('posterA.show')); show.type = 'submit';
  const print = el('button', 'primary', ui('posterA.print')); print.type = 'button';
  print.addEventListener('click', () => window.print());
  bar.append(field(ui('posterA.yearLabel'), yearInput), field(ui('posterA.langLabel'), lang),
    field(ui('posterA.paperLabel'), paper), show, print);
  const hint = el('p', 'tools-hint', `${ui('posterA.yearHint')} ${ui('posterA.printHint')}`);
  const back = el('a', 'tools-back', ui('posterA.back')); back.href = './';
  const wrap = el('div', 'screen-only');
  wrap.append(el('p', 'proto', ui('posterA.prototype')), bar, hint, back);
  return wrap;
}

function mapFigure(cards, landPath) {
  const fig = el('figure', 'map');
  const root = svg('svg', {
    viewBox: `${MAP_CROP.x} ${MAP_CROP.y} ${MAP_CROP.width} ${MAP_CROP.height}`, role: 'img', class: 'map-svg',
    preserveAspectRatio: 'xMidYMid meet',
  });
  const labels = cards.map(({ event }, i) => `${i + 1}: ${t(event.title)}`).join('; ');
  root.setAttribute('aria-label', cards.length ? ui('posterA.mapLabel', { count: cards.length, list: labels }) : ui('posterA.mapLabelNone'));
  root.append(svg('rect', { x: MAP_CROP.x, y: MAP_CROP.y, width: MAP_CROP.width, height: MAP_CROP.height, class: 'map-sea' }));
  if (landPath) root.append(svg('path', { d: landPath, class: 'map-land' }));
  for (const p of markerPositions(cards)) {
    const g = svg('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, class: 'map-marker' });
    g.append(svg('circle', { r: 95, class: 'map-dot' }));
    const text = svg('text', { class: 'map-num', 'text-anchor': 'middle', y: 40 });
    text.textContent = String(p.n);
    g.append(text);
    root.append(g);
  }
  fig.append(root, el('figcaption', null, ui('posterA.mapCaption')));
  return fig;
}

function card({ event }, index, refs, year) {
  const li = el('li', 'card');
  const article = el('article');
  const head = el('h3');
  head.append(el('span', 'num', String(index + 1)), dataText('span', event.title, 'card-title'));
  const time = formatEventTime(event);
  const meta = el('p', 'meta');
  meta.append(el('span', 'time', time), document.createTextNode(' · '), dataText('span', event.place),
    document.createTextNode(regionName(event) ? ` · ${ui(`region.${regionName(event)}`)}` : ''));
  article.append(head, meta, dataShort('p', event.summary, {}, 'text'));
  const note = uncertaintyNote(event);
  if (note) {
    const p = el('p', 'uncertain');
    p.append(dataText('strong', note.title), document.createTextNode(': '), dataShort('span', note.text, { soft: 320, max: 320 }));
    article.append(p);
  } else if (hasSpan(event)) {
    article.append(el('p', 'uncertain', ui('posterA.span', { time, year: formatYear(year) })));
  }
  if (refs.length) {
    const p = el('p', 'refs');
    p.append(document.createTextNode(`${ui('posterA.sourcesShort')} `));
    refs.forEach((n, i) => {
      if (i) p.append(document.createTextNode(', '));
      const a = el('a', null, `[${n}]`); a.href = `#kalla-${n}`;
      a.setAttribute('aria-label', ui('posterA.sourceRef', { n }));
      p.append(a);
    });
    article.append(p);
  }
  li.append(article);
  return li;
}

function sourceList(list) {
  const sec = el('section', 'sources');
  sec.setAttribute('aria-labelledby', 'kallor-rubrik');
  const h = el('h2', null, ui('posterA.sourcesTitle')); h.id = 'kallor-rubrik';
  const ol = el('ol');
  for (const s of list) {
    const li = el('li'); li.id = `kalla-${s.n}`; li.value = s.n;
    li.append(el('span', 'src-n', `[${s.n}]`), document.createTextNode(` ${s.title}. `));
    const a = el('a', 'src-url', s.url); a.href = s.url; a.rel = 'noopener';
    li.append(a);
    ol.append(li);
  }
  sec.append(h, ol);
  return sec;
}

/** Märket före raden "HISTORIA-GLOBEN" (#4357, I-12): vindrosen ur img/favicon.svg, samma fil som flikens ikon. Dekoration: tomt alt och aria-hidden. */
function brandLine() {
  const line = el('p', 'kicker');
  const mark = el('img', 'brand-mark');
  mark.src = new URL('../img/favicon.svg', import.meta.url).href;
  mark.alt = ''; mark.width = 28; mark.height = 28;
  mark.setAttribute('aria-hidden', 'true');
  line.append(mark, el('span', null, ui('poster.title')));
  return line;
}

/** Sidans egen adress (utan hash), med år, språk och pappersstorlek, så att en utskrift går att hitta tillbaka till (#4357).
    Tas ur sidans adress, inte skriven i koden: samma rad blir rätt på produktionsdomänen, förhandsvisningar och hos den som kör egen kopia. */
export function sheetAddress({ year, size }, loc = location) {
  if (!/^https?:$/.test(loc.protocol)) return null; // från en fil på disk finns ingen adress att hitta tillbaka till
  const q = new URLSearchParams({ year: String(year), lang: LANG, size });
  return `${loc.origin}${loc.pathname}?${q}`;
}

/** Sista raden i foten: sidans adress (som länk och synlig text, utan https://), licensen och källornas licenser. Utan adress (prov) står webbplatsens namn ur texterna. */
function licenseLine(address) {
  const p = el('p', 'foot-address');
  if (address) {
    const a = el('a', 'src-url', address.replace(/^https?:\/\//, '')); a.href = address;
    p.append(a);
  } else p.append(document.createTextNode(ui('poster.website')));
  p.append(document.createTextNode(` · ${ui('poster.license')} · ${ui('posterA.sourceLicenses')}`));
  return p;
}

const dateText = date => new Intl.DateTimeFormat(LANG, { year: 'numeric', month: 'long', day: 'numeric' }).format(date);

export function buildSheet({ year, sheet, srcById, landPath, version, now = new Date(), address = null }) {
  const { cards, total, rule } = sheet;
  const { list, byCard } = numberSources(cards, srcById);
  const page = el('main', 'sheet');
  page.lang = LANG;

  const header = el('header', 'head');
  const titleBox = el('div', 'head-text');
  titleBox.append(brandLine(), el('h1', null, ui('posterA.title', { year: formatYear(year) })));
  const sub = cards.length === 0 ? ui('posterA.subtitleNone') : cards.length === 1 ? ui('posterA.subtitleOne')
    : ui('posterA.subtitle', { count: cards.length });
  titleBox.append(el('p', 'sub', sub));
  titleBox.append(el('p', 'nocause', ui('posterA.noCause')));
  header.append(titleBox, mapFigure(cards, landPath));
  page.append(header);

  const body = el('section', 'body');
  body.setAttribute('aria-labelledby', 'handelser-rubrik');
  const h2 = el('h2', 'sr-only', ui('posterA.eventsTitle')); h2.id = 'handelser-rubrik';
  body.append(h2);
  if (cards.length) {
    const ol = el('ol', 'cards');
    cards.forEach((c, i) => ol.append(card(c, i, byCard[i], year)));
    body.append(ol);
  } else {
    body.append(el('p', 'empty', ui('posterA.empty')));
  }
  const how = cards.length >= MAX_CARDS || cards.length === 0 ? null : ui('posterA.thinNote', { count: cards.length });
  const selection = rule === 'curated' ? ui('posterA.selectionCurated', { total, count: cards.length })
    : rule === 'spread' ? ui('posterA.selectionRule', { total, count: cards.length }) : null;
  const notes = [how, selection].filter(Boolean);
  if (notes.length) body.append(el('p', 'selection', notes.join(' ')));
  page.append(body);

  if (list.length) page.append(sourceList(list));

  const foot = el('footer', 'foot');
  const langName = LANGUAGES.find(l => l.id === LANG)?.name ?? LANG;
  foot.append(
    el('p', null, ui('posterA.footer', { language: langName, year: formatYear(year), date: dateText(now), version })),
    licenseLine(address));
  page.append(foot);
  return page;
}

async function fetchJSON(path) {
  try {
    const res = await fetch(new URL(`../${path}`, import.meta.url));
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

export async function start() {
  const params = readParams();
  document.documentElement.lang = LANG;
  document.title = ui('posterA.pageTitle');
  setPaper(params.size);
  const root = document.getElementById('affisch');
  root.replaceChildren(toolbar(params));
  try {
    const [data, curated, versionDoc] = await Promise.all([loadAll(), fetchJSON('data/affisch-a.json'), fetchJSON('data/version.json')]);
    const sheet = selectPosterA({ year: params.year, events: data.events.filter(e => !isPerson(e)), curated: curated ?? {} }); // personer bara i temat (#2644)
    await Promise.all([loadEventDetails(sheet.cards.map(c => c.event)), loadSources()]);
    const page = buildSheet({
      year: params.year, sheet, srcById: data.srcById, landPath: data.land?.path ?? null,
      version: versionDoc?.version ?? '?', address: sheetAddress(params),
    });
    root.append(page);
    document.body.dataset.ready = String(sheet.cards.length);
  } catch (err) {
    console.error('Affisch A kunde inte byggas', err);
    root.append(el('p', 'error', ui('posterA.error')));
    document.body.dataset.ready = 'error';
  }
}

if (typeof document !== 'undefined' && document.getElementById('affisch')) start();
