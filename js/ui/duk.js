// Duken (#4223): klassrummets projektorläge för de lektionslänkar som redan finns (#t=<tur>&m=lektion&v=duk). Det är lektionsläget (#795,
// js/ui/lesson.js) i ett lugnare skick, inte ett eget läge: inga menyer, en sak i taget, stort årtal och stor text, en tidsremsa längst ned,
// Föregående och Nästa. Fjärrkontrollen (en presentationsklicker) skickar PageDown och PageUp. Lektionsbandet finns kvar som reserv
// ("Tillbaka till lektionen"). Det finns inget annat klassläge: berättelsens Klassrum och samtidighetens Klassläge byggs inte (beslut 2 och 3,
// docs/beslut/2026-12-20-stora-grepp-nio-beslut.md).
//
// Faserna per steg är Berätta (stegets kort, stort) och Samtal (stegets fråga stort, och ett möjligt svar bakom ett tryck); sist lektionens
// avslutande fråga. Allt kommer ur turens data i data/turer/ (step.question, step.answer, lesson.exitTicket, lesson.exitAnswer): inget nytt
// innehåll och inget nytt datafält. Reglerna (ögonblicken, tidsremsan, tangenterna) står i js/duk-rules.js.
//
// Turen äger steget (js/ui/tour.js): duken byter steg genom tour.go(i), och tour.go anropar onStep, så att duken följer varje steg, också
// när adressen eller Bakåt flyttar det. Året står i det vanliga årtalet i sidhuvudet (Timeline äger tiden); duken gör det bara större.
// Utgångarna är lektionens: Lämna lektionen (#4208, läraren direkt och eleven efter en fråga) och Esc, som alltid frågar först (#4209).
import { t } from '../model.js';
import { ui } from '../i18n.js';
import { moments, firstMoment, stepMoment, ribbonPercents, keyAction, talkOf } from '../duk-rules.js';

const fill = (text, values) => Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), text);

export class Duk {
  /** els: bar, ribbon, count, prev, next, exit, plain (Tillbaka till lektionen), qr, talk, talkLabel, talkText, answerBtn, answer, answerText. app: { root, tour, lesson, globe, surfaces, showQr }. */
  constructor(els, app) {
    Object.assign(this, els, { app });
    this.active = false;
    this.tour = null;
    this.ms = [];
    this.at = 0;
    this.prev.addEventListener('click', () => this.move(-1));
    this.next.addEventListener('click', () => this.move(1));
    this.exit.addEventListener('click', () => this.app.lesson.finish(this.exit));
    this.plain.addEventListener('click', () => this.app.lesson.setDuk(false));
    this.qr?.addEventListener('click', () => this.app.showQr?.(this.qr));
    this.answerBtn.addEventListener('click', () => this.toggleAnswer());
    globalThis.addEventListener?.('resize', () => { if (this.active) this.placeGlobe(); });
  }

  /** Lektionen som visas: turen och dess ögonblick. Anropas av LessonMode.setDuk före eller efter att turen har startat. */
  start(tour) {
    if (this.active || !tour) return;
    this.active = true;
    this.tour = tour;
    this.ms = moments(tour);
    this.at = this.app.tour?.tour?.id === tour.id ? firstMoment(this.ms, this.app.tour.index) : 0;
    const { root } = this.app;
    root.classList.add('duk');
    this.bar.hidden = false;
    this.drawRibbon();
    this.showTeacherTools();
    // Kortet och frågan står över raden längst ned: de följer dess verkliga höjd (css, --duk-bar-h), som i bandets bekräftelse (lesson.js)
    const fit = () => root.style.setProperty('--duk-bar-h', `${this.bar.offsetHeight}px`);
    fit();
    if (typeof ResizeObserver === 'function') (this.watch = new ResizeObserver(fit)).observe(this.bar);
    this.render();
  }

  stop() {
    if (!this.active) return;
    this.active = false;
    this.tour = null;
    const { root, globe } = this.app;
    root.classList.remove('duk');
    delete root.dataset.dukPhase;
    this.watch?.disconnect();
    root.style.removeProperty('--duk-bar-h');
    this.bar.hidden = true;
    this.talk.hidden = true;
    globe?.setViewShift?.(0);
  }

  /** Knappen för QR-koden syns bara för läraren, som i lektionsbandet (#4185). */
  showTeacherTools() {
    if (this.qr) this.qr.hidden = !this.app.lesson?.teacher;
  }

  /** Turen har visat steg i (tour.go): duken följer, också när adressen eller Bakåt flyttade steget. */
  onStep(i) {
    if (!this.active) return;
    if (this.ms[this.at]?.i !== i) this.at = firstMoment(this.ms, i);
    this.render();
  }

  /** Ett ögonblick framåt (+1) eller bakåt (-1). I det sista ögonblicket är Nästa Klar, som i turkortet. */
  move(d) {
    if (!this.active) return;
    if (d > 0 && this.at === this.ms.length - 1) return this.app.lesson.finish(this.next);
    const n = stepMoment(this.ms, this.at, d);
    if (n === this.at) return;
    this.at = n;
    const m = this.ms[n];
    if (this.app.tour.index !== m.i) this.app.tour.go(m.i); // anropar onStep, som ritar
    else this.render();
  }

  toggleAnswer() {
    if (this.answerBtn.hidden) return;
    const open = this.answer.hidden;
    this.answer.hidden = !open;
    this.answerBtn.setAttribute('aria-expanded', String(open));
    this.answerBtn.textContent = ui(open ? 'duk.hideAnswer' : 'duk.showAnswer');
  }

  drawRibbon() {
    const pct = ribbonPercents(this.tour.steps, this.tour.lesson?.lock?.years ?? null);
    this.ribbon.replaceChildren(...this.tour.steps.map((s, i) => {
      const li = document.createElement('li');
      li.className = 'duk-dot';
      li.dataset.i = String(i);
      li.style.left = `${pct[i]}%`;
      return li;
    }));
  }

  render() {
    const m = this.ms[this.at];
    if (!m) return;
    const { root, tour } = this.app, labels = tour.labels ?? {}, last = this.at === this.ms.length - 1;
    root.dataset.dukPhase = m.phase;
    // Räknaren: stegets nummer och, i Samtal och den avslutande frågan, vad som visas (läses upp som status)
    const step = fill(t(labels.step) || '{current}/{total}', { current: m.i + 1, total: this.tour.steps.length });
    this.count.textContent = m.phase === 'samtal' ? `${step} · ${ui('duk.talk')}` : m.phase === 'exit' ? ui('duk.exitTicket') : step;
    this.prev.textContent = `← ${t(labels.back) || ''}`.trim();
    this.prev.disabled = this.at === 0;
    this.next.textContent = last ? t(labels.done) : `${t(labels.next)} →`;
    for (const dot of this.ribbon.children) {
      const i = +dot.dataset.i;
      dot.classList.toggle('is-now', i === m.i);
      dot.classList.toggle('is-done', i < m.i);
    }
    // Samtal och den avslutande frågan: frågan stort, och svaret ur data bakom ett tryck. Berätta är stegets egna kort (js/ui/tour.js).
    const talk = talkOf(this.tour, m, t);
    this.talk.hidden = !talk;
    this.answer.hidden = true;
    this.answerBtn.setAttribute('aria-expanded', 'false');
    this.answerBtn.textContent = ui('duk.showAnswer');
    if (talk) {
      this.talkLabel.textContent = talk.kind === 'exit' ? ui('duk.exitTicket') : `${step} · ${ui('duk.talk')}`;
      this.talkText.textContent = talk.text;
      this.answerText.textContent = talk.answer;
      this.answerBtn.hidden = !talk.answer;
    }
    this.placeGlobe();
  }

  /** Berätta: kortet står till vänster och klotet flyttas åt höger, så att stegets plats syns bredvid kortet. Annars står klotet i mitten. */
  placeGlobe() {
    const { globe, root } = this.app, m = this.ms[this.at];
    if (!globe?.setViewShift) return;
    requestAnimationFrame(() => {
      if (!this.active) return;
      const card = root.querySelector('#tour-card');
      const side = m?.phase === 'beratta' && innerWidth > 760 && card && !card.hidden;
      globe.setViewShift(side ? -Math.round(card.getBoundingClientRect().width / 2) : 0);
    });
  }

  /** Tangenterna (bindas av main.js efter det centrala Escape, js/surfaces.js, så att en öppen dialog stängs först). */
  bindKeys() {
    document.addEventListener('keydown', e => {
      if (!this.active) return;
      const action = keyAction(e);
      if (!action || e.defaultPrevented) return;
      const { lesson, surfaces } = this.app;
      if (!lesson.confirm?.hidden) return; // frågan "Lämna lektionen?" har sina egna knappar och sin egen Escape
      if (action !== 'escape' && surfaces?.anyOpen?.('dialog')) return; // en öppen dialog (Källor, QR-koden) äger tangenterna
      e.preventDefault(); e.stopPropagation();
      if (action === 'next') this.move(1);
      else if (action === 'prev') this.move(-1);
      else if (action === 'answer') this.toggleAnswer();
      else if (action === 'escape') lesson.askExit(this.exit); // Esc avslutar aldrig utan att fråga (#4209)
    }, true);
  }
}
