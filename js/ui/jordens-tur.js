// Turen i jordens läge (#1520): ett kort i jordens panel som går steg för steg genom miljoner år. Egen, liten spelare: den vanliga
// (js/ui/tour.js) räknar i människans år och är avstängd i jordens läge (#3779). Innehållet ligger i data/turer/jordens/<id>.json,
// och orden på knapparna i data/turer/index.json (labels), samma som i de andra turerna.
import { ui } from '../i18n.js';
import { t } from '../model.js';

const MOVE_MS = 2400; // så lång tid tar kartans väg mellan två steg

/** Tiden (Ma) när delen k (0–1) av vägen mellan två steg är gången, i hela miljoner år på vägen och exakt i målet. */
export function maBetween(from, to, k) {
  return k >= 1 ? to : Math.round(from + (to - from) * Math.max(0, k));
}

/** Problem i en jordtur, som text (tom lista när turen är hel). known.sources: mängden id i data/sources.json, known.ranges: id i data/jordens-bergskedjor.json. */
export function earthTourProblems(tour, { sources = null, ranges = null, langs = ['sv', 'en', 'de', 'es', 'fr'] } = {}) {
  const out = [];
  const full = (v, where) => { for (const l of langs) if (!v?.[l]?.trim()) out.push(`${where}: text saknas på ${l}`); };
  const src = (list, where) => {
    if (!list?.length) out.push(`${where}: källa saknas`);
    for (const id of list ?? []) if (sources && !sources.has(id)) out.push(`${where}: källan ${id} finns inte`);
  };
  for (const k of ['title', 'start', 'summary', 'audience']) full(tour[k], k);
  if (!['source-checked', 'two-sources'].includes(tour.review)) out.push('review: turen är inte källkontrollerad');
  tour.steps?.forEach((s, i) => {
    const where = `steg ${i + 1} (${s.id})`;
    if (!Number.isFinite(s.ma) || s.ma < 0) out.push(`${where}: ma saknas`);
    if (i && s.ma >= tour.steps[i - 1].ma) out.push(`${where}: tiden går inte framåt`);
    if (!['belagt', 'omtvistat', 'okant'].includes(s.status)) out.push(`${where}: status ${s.status}`);
    if (Math.abs(s.camera?.lat) > 90 || Math.abs(s.camera?.lon) > 180 || s.camera == null) out.push(`${where}: kameran`);
    full(s.title, `${where} title`); full(s.text, `${where} text`); src(s.sources, where);
    if (!s.question !== !s.answer) out.push(`${where}: fråga och svar ska finnas tillsammans`);
    if (s.question) {
      full(s.question, `${where} question`); full(s.answer.text, `${where} answer`); src(s.answer.sources, `${where} answer`);
      for (const id of s.answer.sources ?? []) if (!s.sources.includes(id)) out.push(`${where}: svarets källa ${id} står inte i steget`);
    }
    if (s.fact) { full(s.fact.text, `${where} fact`); src(s.fact.sources, `${where} fact`); }
    for (const m of s.images ?? []) {
      full(m.label, `${where} ${m.file} label`); full(m.caption, `${where} ${m.file} caption`); src([m.source].filter(Boolean), `${where} ${m.file}`);
      if (!m.file || !m.credit || !m.license || !['illustration', 'historisk'].includes(m.kind)) out.push(`${where}: bilden ${m.file} saknar fil, upphov, licens eller sort`);
    }
    for (const f of s.figures ?? []) if (!f.form || !(Math.abs(f.lat) <= 90) || !(Math.abs(f.lon) <= 180)) out.push(`${where}: figuren ${f.form}`);
    for (const id of s.ranges ?? []) if (ranges && !ranges.has(id)) out.push(`${where}: bergskedjan ${id} finns inte`);
    if (s.ranges?.length) full(tour.figureMark, 'figureMark');
    if (s.figures?.length || s.ranges?.length) full(tour.figureNote, 'figureNote');
    if (s.figureNote) full(s.figureNote, `${where} figureNote`);
  });
  if (!tour.steps?.length) out.push('turen har inga steg');
  const { lesson } = tour;
  for (const k of ['prerequisites', 'teacher', 'exitTicket']) full(lesson?.[k], `lesson.${k}`);
  full(lesson?.exitAnswer?.text, 'lesson.exitAnswer'); src(lesson?.exitAnswer?.sources, 'lesson.exitAnswer');
  if (!lesson?.curriculum?.length) out.push('lesson.curriculum saknas');
  for (const c of lesson?.curriculum ?? []) { full(c.text, 'lesson.curriculum'); src(c.sources, 'lesson.curriculum'); }
  return out;
}

export class EarthTour {
  /**
   * @param {{ tour: object, labels: object, root: HTMLElement, host: HTMLElement, player: object, store: object, globe?: object,
   *   figures?: { visa: (figures: object[], wait?: number) => void, igen: () => void, vyLutning: (figures?: object[]) => number }, ranges?: { visa: (ids: string[]) => void }, openSources?: (ids: string[]) => void, onShow?: () => void }} o root: jordens panel (#geo-slider), där kortet ligger; host: raden där startknappen läggs
   */
  constructor({ tour, labels, root, host, player, store, globe = null, figures = null, ranges = null, openSources = null, onShow = null }) {
    Object.assign(this, { tour, labels, root, player, store, globe, figures, ranges, openSources, onShow, i: -1, _raf: 0 });
    this.startBtn = button('geo-tour-start', t(tour.start), () => this.start());
    this.startBtn.dataset.tour = tour.id;
    host.append(this.startBtn);
    this.card = el('section', 'geo-tour');
    this.card.setAttribute('aria-label', t(tour.title));
    this.card.dataset.tour = tour.id;
    this.card.hidden = true;
    root.prepend(this.card);
    store.subscribe(({ type }) => { if (type === 'domain' && this.active && store.state.domain !== 'geologic') this.end(false); });
    // Escape avslutar turen (#5208, U1) när inget annat ligger överst: menyer och dialoger stängs först av det centrala Escape
    // (js/surfaces.js tar tangenten i fångstfasen och markerar den), bildrutan och ordrutan stoppar tangenten själva. Fokus går till startknappen (end).
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || e.defaultPrevented || !this.active) return;
      e.preventDefault();
      this.end();
    });
  }

  get active() { return this.i >= 0; }

  start() { this.go(0); }

  /** Visar steg i. Från ett steg till ett annat går kartan genom tiden däremellan; i lugnt läge och vid starten hoppar den. */
  go(i) {
    const step = this.tour.steps[i];
    if (!step) return;
    const jump = !this.active || this.globe?.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.i = i;
    this.player.pause();
    const opened = this.card.hidden;
    this.root.classList.add('geo-touring');
    this.card.hidden = false;
    this._draw(step);
    if (opened) { this.onShow?.(); this._zoom = this.globe?.zoom ?? null; }
    this.globe?.flyTo(step.camera.lat - (this.figures?.vyLutning(step.figures) ?? 0), step.camera.lon, jump ? 0 : MOVE_MS);
    this.figures?.visa(step.figures ?? [], jump ? 0 : MOVE_MS); // figuren reser sig när kartan är framme (#4709)
    this.ranges?.visa(step.ranges ?? []); // bergskedjorna följer tiden medan den går (#4720)
    this._move(step.ma, jump, this._zoom && this._zoom * (step.camera.zoom ?? 1));
  }

  /** Tiden går till steget, och kameran till stegets zoom (camera.zoom gånger den zoom då hela klotet ryms). */
  _move(to, jump, zoom = null) {
    cancelAnimationFrame(this._raf);
    const fromZoom = this.globe?.zoom;
    const zoomTo = k => { if (zoom && fromZoom !== zoom) this.globe.setZoom(fromZoom * (zoom / fromZoom) ** k); };
    if (jump) { this.player.setMa(to); zoomTo(1); return; }
    const from = this.player.ma, t0 = performance.now();
    const tick = now => {
      const k = (now - t0) / MOVE_MS;
      this.player.setMa(maBetween(from, to, k));
      zoomTo(Math.max(0, Math.min(1, k)));
      if (k < 1) this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  end(focus = true) {
    cancelAnimationFrame(this._raf);
    this.i = -1;
    this.figures?.visa([]);
    this.ranges?.visa([]);
    if (this._zoom) this.globe.setZoom(this._zoom);
    this._zoom = null;
    this.dialog?.close();
    this.card.hidden = true;
    this.root.classList.remove('geo-touring');
    if (focus) { this.onShow?.(); this.startBtn.focus(); }
  }

  _draw(step) {
    const { tour, labels, i } = this, last = i === tour.steps.length - 1;
    const word = key => t(labels[key]);
    const head = el('h2', 'geo-tour-title', t(step.title));
    head.tabIndex = -1;
    const parts = [
      el('p', 'geo-tour-step', word('step').replace('{current}', i + 1).replace('{total}', tour.steps.length)),
      head,
      el('p', 'geo-tour-status', [word(`status-${step.status}`), this.ranges && step.ranges?.length ? t(tour.figureMark) : null].filter(Boolean).join(' · ')),
      el('p', 'geo-tour-text', t(step.text)),
    ];
    if (step.fact) {
      const fact = el('div', 'geo-tour-fact');
      fact.append(el('strong', '', ui('ff.kind.funfact')), el('p', '', t(step.fact.text)));
      parts.splice(3, 0, fact); // före texten, så att den syns utan att rulla
    }
    if (step.question) parts.push(ask(word('question'), step.question, step.answer.text));
    if (last) parts.push(ask(`${ui('duk.exitTicket')}:`, tour.lesson.exitTicket, tour.lesson.exitAnswer.text));
    const text = el('div', 'geo-tour-body');
    if ((this.figures && step.figures?.length) || (this.ranges && step.ranges?.length)) parts.push(el('p', 'geo-tour-note', t(step.figureNote ?? tour.figureNote)));
    text.append(...parts, this._teacher());
    const nav = el('div', 'geo-tour-nav');
    const back = button('geo-step', word('back'), () => this.go(this.i - 1));
    back.disabled = i === 0;
    nav.append(back, button('geo-play', word(last ? 'done' : 'next'), () => (last ? this.end() : this.go(this.i + 1))));
    if (this.openSources) nav.append(button('geo-step', word('sources'), () => this.openSources(this._sources(step, last))));
    // Nedslaget (#4719) går att spela om; i lugnt läge och med minskad rörelse visas bara slutbilden, och då finns inget att spela
    if (this.figures && step.figures?.some(f => f.form === 'asteroid') && !this.globe?.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches) nav.append(button('geo-step geo-tour-replay', ui('time.replay'), () => this.figures.igen()));
    if (!last) nav.append(button('geo-step', word('end'), () => this.end()));
    const main = el('div', 'geo-tour-main');
    main.append(text);
    if (step.images?.length) main.append(this._images(step.images));
    const x = button('geo-tour-x', '✕', () => this.end());
    x.setAttribute('aria-label', word('end')); // Lämna turen, synligt kryss (#5260)
    this.card.replaceChildren(main, nav, x);
    text.scrollTop = 0;
    head.focus({ preventScroll: true }); // skärmläsaren läser det nya stegets rubrik
  }

  _sources(step, last) {
    return [...new Set([...step.sources, ...(step.fact?.sources ?? []), ...(step.images ?? []).map(m => m.source), ...(last ? this.tour.lesson.exitAnswer.sources : []), ...this.tour.lesson.curriculum.flatMap(c => c.sources)])];
  }

  /** Stegets bilder som små knappar med sort (rekonstruktion, skelett); ett tryck visar hela bilden med bildtext och licens. */
  _images(images) {
    const box = el('div', 'geo-tour-pics');
    box.append(...images.map(m => {
      const b = button('geo-tour-pic', null, () => this._openImage(m));
      const img = el('img');
      img.src = m.file;
      img.alt = '';
      b.append(img, el('span', '', t(m.label)));
      b.setAttribute('aria-haspopup', 'dialog');
      // Namnet säger vad bilden visar och vem (#5208, U2): "Rekonstruktion, Mamenchisaurus, öppna större bild"
      const form = (this.tour.steps[this.i].figures ?? []).map(f => f.form).find(f => m.file.includes(f)) ?? (this.tour.steps[this.i].figures ?? [])[0]?.form;
      const taxon = form ? form[0].toUpperCase() + form.slice(1) : '';
      const name = [t(m.label), taxon && !t(m.label).toLowerCase().includes(taxon.toLowerCase()) ? taxon : '', ui('geo.tour.picOpen')].filter(Boolean).join(', ');
      b.setAttribute('aria-label', name);
      return b;
    }));
    return box;
  }

  _openImage(m) {
    this.dialog?.remove();
    const d = this.dialog = el('dialog', 'geo-tour-dialog');
    d.setAttribute('aria-label', t(m.label));
    const img = el('img');
    img.src = m.file;
    img.alt = t(m.caption);
    d.append(img, el('p', '', t(m.caption)), button('geo-step', ui('common.close'), () => d.close()));
    d.addEventListener('keydown', e => e.stopPropagation()); // Escape och pilarna gäller bara rutan
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
  }

  /** Lärarfälten: målgrupp och tid, kopplingen till kursplanen, förkunskaper och upplägget. Hopfällt i varje steg. */
  _teacher() {
    const { lesson, audience } = this.tour;
    const box = el('details', 'geo-tour-teacher');
    const time = new Intl.NumberFormat(document.documentElement.lang || 'sv', { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(lesson.minutes);
    box.append(el('summary', '', ui('top.teacher')), el('p', '', `${t(audience)} · ${time}`), ...lesson.curriculum.map(c => el('p', '', t(c.text))), el('p', '', t(lesson.prerequisites)), el('p', '', t(lesson.teacher)));
    return box;
  }
}

/** En fråga med ett möjligt svar, som fälls ut. */
function ask(label, question, answer) {
  const box = el('div', 'geo-tour-ask');
  const q = el('p');
  q.append(el('strong', '', label), ' ', t(question));
  const more = el('details');
  more.append(el('summary', '', ui('duk.answerLabel')), el('p', '', t(answer)));
  box.append(q, more);
  return box;
}

function button(cls, text, onClick) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

function el(tag, cls = '', text = null) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
