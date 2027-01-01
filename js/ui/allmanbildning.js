// Allmänbildningsquizet, spåret konst (#1126): en egen dialog bredvid quizet (js/ui/quiz.js), med samma mönster
// (För lärare, knappar för svaren, rätt eller fel i text och med ✓ ✗, källorna efter svaret, poäng bara under besöket).
// Besökaren väljer kategori och nivå, ser ett konstverk och gissar konstnären eller tiden. Reglerna: js/allmanbildning-rules.js.
import { t, formatEventTime, loadSources, loadArtQuestions } from '../model.js';
import { ui } from '../i18n.js';
import { LEVELS, nextArtQuestion, optionsOf, optionKey, answerOf, isRight } from '../allmanbildning-rules.js';

const focusable = root => [...root.querySelectorAll('button:not([disabled]), [href], input:not([disabled])')]
  .filter(el => !el.hidden && el.offsetParent !== null);

const LEVEL_TEXT = { latt: 'art.levelLatt', medel: 'art.levelMedel', proffs: 'art.levelProffs' };

export class ArtQuiz {
  /**
   * els: dialogens delar i index.html (root, closeBtn, score, start, levels, message, view, figure, image, credit, levelNow,
   *      title, question, options, result, verdict, facts, note, sources, actions, next, change).
   * data: det loadAll gav (srcById fylls i av loadSources).
   */
  constructor(els, data, { fallbackFocus } = {}) {
    Object.assign(this, els, { data, fallbackFocus });
    this.questions = null; this.level = null; this.q = null; this.opener = null; this.request = 0;
    this.asked = new Set(); this.missing = new Set();
    this.right = 0; this.total = 0;
    this.closeBtn.addEventListener('click', () => this.close());
    this.next.addEventListener('click', () => this.ask());
    this.change.addEventListener('click', () => this.showStart());
    for (const b of this.levels.querySelectorAll('button[data-level]')) b.addEventListener('click', () => this.play(b.dataset.level));
    document.addEventListener('keydown', e => { if (!this.root.hidden) this.onKeydown(e); });
    this.root.addEventListener('pointerdown', e => { if (e.target === this.root) this.close(); });
  }

  open(opener = null) {
    this.opener = opener;
    this.root.hidden = false;
    this.showStart();
  }

  close(refocus = true) {
    if (this.root.hidden) return;
    this.root.hidden = true; this.request += 1;
    if (refocus) {
      const target = this.opener?.isConnected && this.opener.offsetParent !== null ? this.opener : this.fallbackFocus?.();
      target?.focus({ preventScroll: true });
    }
    this.opener = null;
  }

  /** Startrutan: kategori och nivå. */
  showStart() {
    this.request += 1; this.q = null;
    this.start.hidden = false; this.view.hidden = true; this.message.hidden = true;
    this.showScore();
    this.levels.querySelector(`button[data-level="${this.level ?? LEVELS[0]}"]`)?.focus({ preventScroll: true });
  }

  async play(level) {
    this.level = level;
    const request = ++this.request;
    this.start.hidden = true; this.view.hidden = true;
    this.say('art.loading');
    this.closeBtn.focus({ preventScroll: true });
    try {
      this.questions ??= await loadArtQuestions();
    } catch {
      if (request === this.request) this.fail('art.error');
      return;
    }
    if (request === this.request) this.ask();
  }

  say(key) { this.message.textContent = ui(key); this.message.hidden = false; }

  /** Inget att visa: säg det, och gå tillbaka till nivåvalet så att det går att försöka igen. */
  fail(key) {
    this.showStart();
    this.say(key);
  }

  /** Nästa fråga. Bilden laddas först; går den inte att hämta hoppas frågan över, så att ingen trasig bild visas. */
  async ask() {
    const request = ++this.request;
    this.view.hidden = true;
    let q, loaded = false;
    while (!loaded) {
      q = nextArtQuestion(this.questions, this.level, this.asked, this.missing);
      if (!q) { this.fail('art.empty'); return; }
      loaded = await this.load(q.image.file);
      if (request !== this.request || this.root.hidden) return;
      if (!loaded) this.missing.add(q.id);
    }
    this.asked.add(q.id);
    this.show(q);
  }

  load(src) {
    return new Promise(done => {
      const probe = new Image();
      probe.onload = () => done(true);
      probe.onerror = () => done(false);
      probe.src = src;
    });
  }

  show(q) {
    this.q = { q, answered: false };
    this.message.hidden = true; this.start.hidden = true; this.view.hidden = false;
    this.result.hidden = true; this.actions.hidden = true;
    this.image.src = q.image.file;
    this.image.alt = t(q.image.alt); // beskriver bilden utan att avslöja svaret
    this.credit.textContent = ui('art.imageBy', { credit: q.image.credit, license: q.image.license });
    this.levelNow.textContent = ui('art.levelNow', { level: ui(LEVEL_TEXT[q.level]) });
    // Titeln och platsen säger vad föremålet är i en tidsfråga; i en konstnärsfråga skulle de hjälpa för mycket
    const time = q.ask === 'time';
    this.title.hidden = !time;
    this.title.textContent = time ? `${t(q.title)} · ${t(q.place)}` : '';
    this.question.textContent = ui(time ? 'art.qTime' : 'art.qArtist');
    this.options.replaceChildren(...optionsOf(q).map(value => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'intro-choice quiz-option'; b.dataset.value = optionKey(value);
      const name = document.createElement('span'); name.className = 'quiz-option-title';
      name.textContent = this.label(q, value);
      b.append(name);
      b.addEventListener('click', () => this.answer(value));
      return b;
    }));
    this.showScore();
    this.options.querySelector('button')?.focus({ preventScroll: true });
  }

  /** Namnet, eller perioden skriven som sidans andra årtal. Felsvaren får samma "ca" som det rätta, så att formen inte avslöjar. */
  label(q, value) {
    if (!Array.isArray(value)) return value;
    const [start, end] = value;
    return formatEventTime({ start, end, edtf: q.edtf.includes('~') ? '~' : '' });
  }

  answer(value) {
    if (!this.q || this.q.answered) return;
    const { q } = this.q;
    this.q.answered = true;
    const right = isRight(q, value), answer = optionKey(answerOf(q));
    this.total += 1;
    if (right) this.right += 1;
    for (const b of this.options.querySelectorAll('button')) {
      b.disabled = true;
      b.classList.toggle('is-answer', b.dataset.value === answer);
      b.classList.toggle('is-wrong', b.dataset.value === optionKey(value) && !right);
      if (b.dataset.value === optionKey(value)) b.setAttribute('aria-pressed', 'true');
    }
    this.verdict.textContent = right ? ui('quiz.right') : ui('quiz.wrong', { answer: this.label(q, answerOf(q)) });
    this.verdict.className = `quiz-verdict ${right ? 'is-right' : 'is-wrong'}`;
    const when = formatEventTime(q);
    const rows = [t(q.title), q.artist && ui('art.byArtist', { artist: q.artist }), ui('art.when', { time: when }), ui('art.where', { place: t(q.place) })];
    this.facts.replaceChildren(...rows.filter(Boolean).map(text => {
      const li = document.createElement('li'); li.textContent = text; return li;
    }));
    this.note.hidden = !q.note;
    this.note.textContent = q.note ? t(q.note) : '';
    this.showSources(q);
    this.showScore();
    this.result.hidden = false; this.actions.hidden = false;
    this.next.focus({ preventScroll: true });
  }

  async showSources(q) {
    this.sources.replaceChildren();
    try { await loadSources(); } catch { /* utan källregistret visas id:na */ }
    if (this.q?.q !== q) return;
    this.sources.replaceChildren(...q.sources.map(id => {
      const src = this.data.srcById?.[id];
      const li = document.createElement('li');
      if (src?.url) {
        const a = document.createElement('a');
        a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = src.title;
        li.append(a);
      } else li.textContent = src?.title ?? id;
      return li;
    }));
  }

  showScore() {
    this.score.textContent = this.total ? ui('quiz.score', { right: this.right, total: this.total }) : '';
  }

  onKeydown(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    if (e.key !== 'Tab') return;
    const items = focusable(this.root);
    if (!items.length) return;
    const first = items[0], last = items.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}
