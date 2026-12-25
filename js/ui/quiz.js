// Quizet "Vad hände samtidigt som …?" (#65): en dialog som Hjälp och introduktionen, startad från Mer.
// Frågorna byggs av js/quiz-rules.js ur befintliga fun facts, så inga nya fakta skrivs. Efter svaret visas
// rätt eller fel, alla tre händelsernas årtal, fun factens text och händelsernas källor. Poängen räknas bara
// under besöket och sparas inte.
// Tre sorters frågor turas om (#846): samtidighet, "Sant eller myt?" ur data/missuppfattningar.json (besökaren gissar
// och får sedan vad källorna säger, varifrån missuppfattningen kommer och källorna; räknas inte i poängen, eftersom rätt
// svar alltid är myt) och tid ur data/quiz.json ("Vad kom först?" och "Vad låg närmast?"; svaret och avståndet räknas
// fram ur händelsernas årtal). Saknas frågor av en sort blir det en samtidighetsfråga.
import { t, formatEventTime, isVisibleReview, loadSources, needDetails, loadMisconceptions, loadQuizPosts, loadAllEventDetails, region } from '../model.js';
import { dailyQuestion } from '../daily-question.js';
import { ui, LANG } from '../i18n.js';
import { quizPool, nextQuestion, nextMythQuestion, nextTime, nextOrder, isOrderRight, turnKind, roundGap, funfactFor } from '../quiz-rules.js';

// Världsdelen för felsvaren (#1314): ur händelsens punkt, annars null (då räknas bara kategori och avstånd i tid)
const regionOf = e => {
  const [lon, lat] = e.location?.coordinates ?? [];
  return Number.isFinite(lon) && Number.isFinite(lat) ? region(lat, lon) : null;
};

const focusable = root => [...root.querySelectorAll('button:not([disabled]), [href]')]
  .filter(el => !el.hidden && el.offsetParent !== null);

export class Quiz {
  /**
   * els: dialogens delar i index.html (root, close, score, title, event, eventTitle, eventMeta, question,
   *      options, result, verdict, funfact, sources, next).
   * data: { events, byId, funfacts, srcById } från loadAll (srcById fylls i av loadSources).
   */
  constructor(els, data, { fallbackFocus } = {}) {
    Object.assign(this, els, { data, fallbackFocus });
    this.asked = new Set();
    this.askedMyths = new Set();
    this.askedTimes = new Set();
    this.askedOrders = new Set();
    this.mythTurns = 0; // Sant eller myt-frågor ställda under besöket; varannan har ett sant påstående (#3540)
    this.count = 0; // frågor ställda under besöket; samtidighet, Sant eller myt och tid turas om (#846)
    this.titleText = this.title?.textContent ?? '';
    this.eventLabel = this.event.querySelector('.intro-event-label');
    this.eventLabelText = this.eventLabel?.textContent ?? '';
    this.right = 0; this.total = 0;
    this.q = null; this.opener = null; this.daily = false; this.request = 0;
    this.closeBtn.addEventListener('click', () => this.close());
    this.next.addEventListener('click', () => this.daily ? this.openDaily(this.opener) : this.ask());
    document.addEventListener('keydown', e => { if (!this.root.hidden) this.onKeydown(e); });
    // Ett klick på den mörka bakgrunden utanför rutan stänger quizet
    this.root.addEventListener('pointerdown', e => { if (e.target === this.root) this.close(); });
  }

  /** Finns det minst en fråga i datan? (annars döljs knappen) */
  get ready() {
    const { funfacts, byId, events } = this.data;
    return !!nextQuestion(funfacts, byId, events, isVisibleReview, new Set(), () => 0, regionOf);
  }

  open(opener = null) {
    this.daily = false; this.request += 1;
    delete this.root.dataset.daily;
    this.next.textContent = ui('quiz.next');
    this.opener = opener;
    this.root.hidden = false;
    loadMisconceptions(); // laddas medan den första frågan läses; utan dem blir alla frågor om samtidighet
    if (this.data.quizExclude) { this.ask(); return; }
    // Första gången: vänta in listan över händelser som aldrig används i quizet, så att ingen av dem hinner dyka upp
    const request = this.request;
    this.event.hidden = true; this.result.hidden = true; this.next.hidden = true;
    this.question.textContent = ''; this.options.replaceChildren();
    this.closeBtn.focus({ preventScroll: true });
    loadQuizPosts().then(() => { if (request === this.request && !this.root.hidden && !this.daily) this.ask(); });
  }

  /** Datan som frågorna byggs av: utan händelserna i exclude, eller null när listan inte gick att ladda. */
  get pool() { return this.data.quizExclude ? quizPool(this.data, this.data.quizExclude) : null; }

  /** En fråga, utan poäng eller nästa-runda. Källorna laddas innan frågan visas. */
  async openDaily(opener = null, date = new Date()) {
    const request = ++this.request;
    this.daily = true; this.opener = opener; this.q = null;
    this.root.dataset.daily = 'true'; this.root.hidden = false;
    this.title.textContent = ui('daily.title');
    if (this.eventLabel) this.eventLabel.textContent = this.eventLabelText;
    if (this.origin) this.origin.hidden = true;
    this.score.hidden = true; this.event.hidden = true;
    this.result.hidden = true; this.next.hidden = true;
    this.options.replaceChildren(); this.question.textContent = ui('daily.loading');
    this.closeBtn.focus({ preventScroll: true });
    try {
      await Promise.all([loadAllEventDetails(), loadSources(), loadQuizPosts()]);
      if (request !== this.request || this.root.hidden || !this.daily) return;
      if (!this.pool) throw new Error('data/quiz.json saknas');
      const { funfacts } = this.data, { byId, events } = this.pool;
      this.showQuestion(dailyQuestion(funfacts, byId, events, isVisibleReview, date, regionOf), false);
    } catch {
      if (request !== this.request || this.root.hidden || !this.daily) return;
      this.question.textContent = ui('daily.error');
      this.next.textContent = ui('daily.retry'); this.next.hidden = false;
      this.next.focus({ preventScroll: true });
    }
  }

  close(refocus = true) {
    if (this.root.hidden) return;
    this.root.hidden = true; this.request += 1;
    if (refocus) {
      const fallback = this.fallbackFocus?.();
      const target = this.opener?.isConnected && this.opener.offsetParent !== null ? this.opener : fallback;
      target?.focus({ preventScroll: true });
    }
    this.opener = null;
  }

  /** Ställer nästa fråga. Fun facterna kommer i blandad ordning och upprepas inte förrän alla har kommit. */
  ask() {
    if (!this.pool) { this.showQuestion(null); return; }
    const { funfacts } = this.data, { byId, events, misconceptions } = this.pool;
    const kind = turnKind(this.count);
    const myth = kind === 'myth' ? nextMythQuestion(misconceptions, isVisibleReview, this.askedMyths, this.mythTurns) : null;
    const time = kind === 'time' ? nextTime(this.data.quizPosts, byId, isVisibleReview, this.askedTimes) : null;
    const order = kind === 'order' ? nextOrder(this.data.quizPosts, byId, isVisibleReview, this.askedOrders) : null;
    this.count += 1;
    if (myth) { this.mythTurns += 1; this.askMyth(myth); return; }
    if (order) { this.askOrder(order); return; }
    if (time) { this.askTime(time); return; }
    if (this.title) this.title.textContent = this.titleText;
    if (this.eventLabel) this.eventLabel.textContent = this.eventLabelText;
    if (this.origin) this.origin.hidden = true;
    const q = nextQuestion(funfacts, byId, events, isVisibleReview, this.asked, Math.random, regionOf);
    this.showQuestion(q);
  }

  showQuestion(q, remember = true) {
    const { byId } = this.data;
    this.q = q;
    this.result.hidden = true;
    this.next.hidden = true;
    this.showScore();
    if (!q) {
      this.event.hidden = true;
      this.question.textContent = ui('quiz.empty');
      this.options.replaceChildren();
      requestAnimationFrame(() => this.closeBtn.focus({ preventScroll: true }));
      return;
    }
    if (remember) {
      if (this.asked.has(q.funfact.id)) this.asked.clear(); // alla har kommit en gång: börja om
      this.asked.add(q.funfact.id);
    }
    // Källorna står i händelsernas långa fält; de laddas medan man läser frågan
    needDetails(q.funfact.events.map(id => byId[id]))?.catch(() => {});
    this.event.hidden = false;
    this.eventTitle.textContent = t(q.a.title);
    this.eventMeta.textContent = `${formatEventTime(q.a)} · ${t(q.a.place)}`;
    this.question.textContent = ui('quiz.question');
    this.options.replaceChildren(...q.options.map(e => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'intro-choice quiz-option'; b.dataset.event = e.id;
      const name = document.createElement('span'); name.className = 'quiz-option-title'; name.textContent = t(e.title);
      const when = document.createElement('span'); when.className = 'quiz-option-time'; when.hidden = true;
      when.textContent = formatEventTime(e);
      b.append(name, when);
      b.addEventListener('click', () => this.answer(e.id));
      return b;
    }));
    // Direkt, inte i nästa bildruta: rutan är redan synlig, och fokus ska stå på första svaret när frågan visas
    this.options.querySelector('button')?.focus({ preventScroll: true });
  }

  /**
   * Sant eller myt? (#846): påståendet och två knappar. Inga årtal att avslöja. Påståendet är antingen en myt (claim) eller,
   * varannan gång, det sanna påståendet ur samma post (trueClaim, #3540). Frågorna räknas i poängen när det finns sanna
   * påståenden; annars är rätt svar alltid myt och frågan räknas inte.
   */
  askMyth({ myth: m, isTrue, counted }) {
    if (this.askedMyths.size >= (this.data.misconceptions ?? []).length) this.askedMyths.clear();
    this.askedMyths.add(m.id);
    this.q = { myth: m, isTrue, counted };
    this.result.hidden = true;
    this.next.hidden = true;
    this.showScore();
    if (this.title) this.title.textContent = ui('quiz.mythTitle');
    if (this.eventLabel) this.eventLabel.textContent = ui('quiz.mythLabel');
    this.event.hidden = false;
    this.eventTitle.textContent = t(isTrue ? m.trueClaim : m.claim);
    this.eventMeta.textContent = ui(isTrue ? 'quiz.mythMetaTrue' : 'quiz.mythMeta');
    this.question.textContent = ui('quiz.mythQuestion');
    this.options.replaceChildren(...[['true', 'quiz.mythTrue'], ['myth', 'quiz.mythFalse']].map(([value, key]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'intro-choice quiz-option'; b.dataset.answer = value;
      const name = document.createElement('span'); name.className = 'quiz-option-title'; name.textContent = ui(key);
      b.append(name);
      b.addEventListener('click', () => this.answerMyth(value));
      return b;
    }));
    this.options.querySelector('button')?.focus({ preventScroll: true });
  }

  /**
   * Tid (#846): "Vad kom först?" med två händelser, eller "Vad låg närmast?" med händelsen i rutan och två att
   * jämföra med. Årtalen visas först efter svaret. Räknas i poängen.
   */
  askTime(q) {
    if (this.askedTimes.size >= (this.data.quizPosts ?? []).length) this.askedTimes.clear();
    this.askedTimes.add(q.post.id);
    this.q = { time: q };
    this.result.hidden = true;
    this.next.hidden = true;
    this.showScore();
    const first = q.kind === 'first';
    if (this.title) this.title.textContent = ui(first ? 'quiz.firstTitle' : 'quiz.closerTitle');
    if (this.eventLabel) this.eventLabel.textContent = this.eventLabelText;
    this.event.hidden = first;
    if (!first) {
      this.eventTitle.textContent = t(q.subject.title);
      this.eventMeta.textContent = `${formatEventTime(q.subject)} · ${t(q.subject.place)}`;
    }
    needDetails([...(q.subject ? [q.subject] : []), ...q.options])?.catch(() => {});
    this.question.textContent = ui(first ? 'quiz.firstQuestion' : 'quiz.closerQuestion');
    this.options.replaceChildren(...q.options.map(e => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'intro-choice quiz-option'; b.dataset.event = e.id;
      const name = document.createElement('span'); name.className = 'quiz-option-title'; name.textContent = t(e.title);
      const when = document.createElement('span'); when.className = 'quiz-option-time'; when.hidden = true;
      when.textContent = formatEventTime(e);
      b.append(name, when);
      b.addEventListener('click', () => this.answerTime(e.id));
      return b;
    }));
    this.options.querySelector('button')?.focus({ preventScroll: true });
  }

  /**
   * Ordna i tid (#3539): tre eller fyra händelser; besökaren trycker på dem i tidsordning, äldst först. Varje tryck sätter
   * ett nummer på knappen, ett tryck på en vald händelse tar bort den och de som valdes efter den, och när alla är valda
   * kommer facit. Årtalen visas först då. Räknas i poängen.
   */
  askOrder(q) {
    if (this.askedOrders.size >= (this.data.quizPosts ?? []).length) this.askedOrders.clear();
    this.askedOrders.add(q.post.id);
    this.q = { order: q, picked: [] };
    this.result.hidden = true;
    this.next.hidden = true;
    this.showScore();
    if (this.title) this.title.textContent = ui('quiz.orderTitle');
    if (this.eventLabel) this.eventLabel.textContent = this.eventLabelText;
    this.event.hidden = true;
    needDetails(q.options)?.catch(() => {});
    this.question.textContent = ui('quiz.orderQuestion');
    this.options.replaceChildren(...q.options.map(e => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'intro-choice quiz-option'; b.dataset.event = e.id;
      const rank = document.createElement('span'); rank.className = 'quiz-option-rank'; rank.hidden = true;
      const name = document.createElement('span'); name.className = 'quiz-option-title'; name.textContent = t(e.title);
      const when = document.createElement('span'); when.className = 'quiz-option-time'; when.hidden = true;
      when.textContent = `${formatEventTime(e)} · ${t(e.place)}`;
      b.append(rank, name, when);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => this.pickOrder(e.id));
      return b;
    }));
    this.options.querySelector('button')?.focus({ preventScroll: true });
  }

  /** Ett tryck i ordningsfrågan: lägg till händelsen sist, eller ta bort den och de som valdes efter den. */
  pickOrder(id) {
    const state = this.q;
    const q = state?.order;
    if (!q || !this.result.hidden) return;
    const at = state.picked.indexOf(id);
    if (at >= 0) state.picked.length = at; else state.picked.push(id);
    for (const b of this.options.querySelectorAll('button')) {
      const n = state.picked.indexOf(b.dataset.event) + 1;
      const rank = b.querySelector('.quiz-option-rank');
      rank.hidden = !n;
      rank.textContent = n ? `${n}.` : '';
      b.setAttribute('aria-pressed', n ? 'true' : 'false');
    }
    if (state.picked.length === q.options.length) this.answerOrder();
  }

  /** Facit för ordningsfrågan: rätt eller fel, rätt ordning med årtal och källorna. */
  answerOrder() {
    const state = this.q;
    const q = state.order;
    const right = isOrderRight(q, state.picked);
    this.total += 1;
    if (right) this.right += 1;
    for (const b of this.options.querySelectorAll('button')) {
      const at = state.picked.indexOf(b.dataset.event);
      b.disabled = true;
      b.classList.toggle('is-answer', q.answer[at]?.id === b.dataset.event);
      b.classList.toggle('is-wrong', q.answer[at]?.id !== b.dataset.event);
      b.querySelector('.quiz-option-time').hidden = false;
    }
    const list = q.answer.map(e => `${t(e.title)} (${formatEventTime(e)})`).join('; ');
    this.verdict.textContent = ui(right ? 'quiz.orderRight' : 'quiz.orderWrong');
    this.verdict.className = `quiz-verdict ${right ? 'is-right' : 'is-wrong'}`;
    this.funfact.textContent = ui('quiz.orderAnswer', { list });
    if (this.origin) this.origin.hidden = true;
    this.showOrderSources(q.answer, state);
    this.showScore();
    this.result.hidden = false;
    this.next.hidden = false;
    this.next.focus({ preventScroll: true });
  }

  async showOrderSources(events, state) {
    this.sources.replaceChildren();
    try { await (needDetails(events) ?? loadSources()); } catch { /* utan källregistret visas id:na */ }
    if (this.q !== state) return;
    this.sources.replaceChildren(...[...new Set(events.flatMap(e => e.sources ?? []))].map(id => this.sourceItem(id)));
  }

  /** Facit för en tidsfråga: rätt eller fel, årtalen, avståndet räknat ur årtalen, fun facten om det finns en, och källorna. */
  answerTime(id) {
    const q = this.q?.time;
    if (!q || !this.result.hidden) return;
    const right = id === q.answer.id;
    this.total += 1;
    if (right) this.right += 1;
    for (const b of this.options.querySelectorAll('button')) {
      b.disabled = true;
      b.classList.toggle('is-answer', b.dataset.event === q.answer.id);
      b.classList.toggle('is-wrong', b.dataset.event === id && !right);
      b.querySelector('.quiz-option-time').hidden = false;
      if (b.dataset.event === id) b.setAttribute('aria-pressed', 'true');
    }
    const years = n => { const s = new Intl.NumberFormat(LANG).format(roundGap(n, q.approx)); return q.approx ? `${ui('quiz.about')} ${s}` : s; };
    this.verdict.textContent = right ? ui('quiz.right') : ui('quiz.wrong', { answer: t(q.answer.title) });
    this.verdict.className = `quiz-verdict ${right ? 'is-right' : 'is-wrong'}`;
    const [b, c] = q.options;
    const explain = q.kind === 'first'
      ? ui('quiz.firstAnswer', { first: t(q.answer.title), second: t(q.options.find(e => e !== q.answer).title), n: years(q.gap) })
      : ui('quiz.closerAnswer', { b: t(b.title), x: years(q.gaps[b.id]), c: t(c.title), y: years(q.gaps[c.id]) });
    const ff = funfactFor(q, this.data.funfacts, isVisibleReview);
    this.funfact.textContent = ff ? `${explain} ${t(ff.text)}` : explain;
    if (this.origin) this.origin.hidden = true;
    this.showTimeSources(q);
    this.showScore();
    this.result.hidden = false;
    this.next.hidden = false;
    this.next.focus({ preventScroll: true });
  }

  async showTimeSources(q) {
    const es = [...(q.subject ? [q.subject] : []), ...q.options];
    this.sources.replaceChildren();
    try { await (needDetails(es) ?? loadSources()); } catch { /* utan källregistret visas id:na */ }
    if (this.q?.time !== q) return;
    this.sources.replaceChildren(...[...new Set(es.flatMap(e => e.sources ?? []))].map(id => this.sourceItem(id)));
  }

  /** Facit för Sant eller myt: stämmer det eller är det en myt, vad källorna säger, varifrån myten kommer och källorna. */
  answerMyth(value) {
    const m = this.q?.myth;
    if (!m || !this.result.hidden) return;
    const { isTrue, counted } = this.q;
    const correct = isTrue ? 'true' : 'myth';
    const right = value === correct;
    for (const b of this.options.querySelectorAll('button')) {
      b.disabled = true;
      b.classList.toggle('is-answer', b.dataset.answer === correct);
      b.classList.toggle('is-wrong', b.dataset.answer === value && !right);
      if (b.dataset.answer === value) b.setAttribute('aria-pressed', 'true');
    }
    if (counted) { this.total += 1; if (right) this.right += 1; this.showScore(); }
    this.verdict.textContent = ui(isTrue ? (right ? 'quiz.mythRightTrue' : 'quiz.mythWrongTrue') : (right ? 'quiz.mythRight' : 'quiz.mythWrong'));
    this.verdict.className = `quiz-verdict ${right ? 'is-right' : 'is-wrong'}`;
    this.funfact.textContent = t(m.truth);
    if (this.origin) {
      this.origin.hidden = isTrue || !m.origin;
      this.origin.textContent = !isTrue && m.origin ? `${ui('quiz.mythOrigin')} ${t(m.origin)}` : '';
    }
    this.showMythSources(m);
    this.result.hidden = false;
    this.next.hidden = false;
    this.next.focus({ preventScroll: true });
  }

  async showMythSources(m) {
    this.sources.replaceChildren();
    try { await loadSources(); } catch { /* utan källregistret visas id:na */ }
    if (this.q?.myth !== m) return;
    this.sources.replaceChildren(...(m.sources ?? []).map(id => this.sourceItem(id)));
  }

  sourceItem(id) {
    const src = this.data.srcById?.[id];
    const li = document.createElement('li');
    if (src?.url) {
      const a = document.createElement('a');
      a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = src.title;
      li.append(a);
    } else li.textContent = src?.title ?? id;
    return li;
  }

  /** Svaret: rätt eller fel, alla årtal, fun facten och källorna. Svarsknapparna låses. */
  answer(id) {
    const q = this.q;
    if (!q || q.myth || q.time || q.order || !this.result.hidden) return;
    const right = id === q.answer.id;
    if (!this.daily) {
      this.total += 1;
      if (right) this.right += 1;
    }
    for (const b of this.options.querySelectorAll('button')) {
      b.disabled = true;
      b.classList.toggle('is-answer', b.dataset.event === q.answer.id);
      b.classList.toggle('is-wrong', b.dataset.event === id && !right);
      b.querySelector('.quiz-option-time').hidden = false;
      if (b.dataset.event === id) b.setAttribute('aria-pressed', 'true');
    }
    this.verdict.textContent = right ? ui('quiz.right') : ui('quiz.wrong', { answer: t(q.answer.title) });
    this.verdict.className = `quiz-verdict ${right ? 'is-right' : 'is-wrong'}`;
    this.funfact.textContent = t(q.funfact.text);
    this.showSources(q);
    this.showScore();
    this.result.hidden = false;
    this.next.hidden = this.daily;
    (this.daily ? this.closeBtn : this.next).focus({ preventScroll: true });
  }

  /** Källorna är fun factens händelsers källor (data/funfacts.json, notes), som länkar ur källregistret. */
  async showSources(q) {
    const { byId } = this.data;
    this.sources.replaceChildren();
    try { await (needDetails(q.funfact.events.map(id => byId[id])) ?? loadSources()); } catch { /* utan källregistret visas id:na */ }
    if (this.q !== q) return;
    const ids = [...new Set(q.funfact.events.flatMap(id => byId[id]?.sources ?? []))];
    this.sources.replaceChildren(...ids.map(id => this.sourceItem(id)));
  }

  showScore() {
    this.score.hidden = this.daily;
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
