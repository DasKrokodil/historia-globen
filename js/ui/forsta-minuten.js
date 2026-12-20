// PROTOTYP (gren prototyp/stora-grepp-ny-start): "Ögonblicket först", en ny startupplevelse.
// Första besöket börjar med ett val av tre ögonblick i stället för hela gränssnittet. Globen reser till året, visar två
// platser samma tid och sedan Visste du?-texten. Därefter får besökaren dra i tiden själv, och först då visas resten.
// Andra besöket: en rad "Välkommen tillbaka". ?start=elev: elevlänk. ?start=klass: gissa-och-se på projektor.
// Allt innehåll kommer ur data (funfacts, events, sources); urvalet och texterna ligger i data/forsta-minuten.json.
// Sparat lokalt (localStorage, hg-forsta-minuten): sedda ögonblicks-id, senaste år och antal besök. Inga personuppgifter.
import { t, formatYear, isVisibleReview, needDetails } from '../model.js';
import { latLonToVec3 } from '../globe.js';

const KEY = 'hg-forsta-minuten';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const wait = ms => new Promise(r => setTimeout(r, ms));
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* utan lagring */ } };

/** Adressen som sidan öppnades med (adressen skriver om hashen efter start). */
function firstUrl() {
  const nav = performance.getEntriesByType?.('navigation')?.[0];
  try { return new URL(nav?.name || location.href); } catch { return new URL(location.href); }
}

export async function mount(app) {
  const url = firstUrl();
  const mode = url.searchParams.get('start'); // ny | igen | elev | klass
  const shared = url.hash.replace(/^#/, '') !== '' || url.searchParams.has('tur') || url.searchParams.has('c') || url.searchParams.has('presentation');
  if (shared && !mode) return; // delade länkar går rakt in, som i dag
  let cfg;
  try { cfg = await (await fetch('data/forsta-minuten.json')).json(); } catch { return; }
  // Bilderna och källorna ligger i händelsernas långa fält, som annars laddas först när en faktaruta öppnas
  const ids = new Set(Object.values(cfg.decks).flat().flatMap(id => app.data.funfacts.find(f => f.id === id)?.events ?? []));
  try { await needDetails([...ids].map(id => app.data.byId[id]).filter(Boolean)); } catch { /* utan bilder */ }
  const fm = new FirstMinute(app, cfg);
  const st = load();
  if (mode === 'klass') return fm.classroom();
  if (mode === 'elev') return fm.deck('elev');
  if (mode === 'ny') return fm.deck('vuxen');
  if (mode === 'igen' || (st.visits ?? 0) > 0) return fm.welcomeBack();
  return fm.deck('vuxen');
}

class FirstMinute {
  constructor(app, cfg) {
    this.app = app; this.cfg = cfg;
    this.root = document.getElementById('app');
    this.data = app.data;
    this.facts = new Map(app.data.funfacts.map(f => [f.id, f]));
    this.layer = document.createElement('div');
    this.layer.className = 'fm';
    this.layer.setAttribute('aria-live', 'polite');
    document.body.append(this.layer);
    this.pins = [];
    this.animating = false;
    this._protoBar();
    document.addEventListener('keydown', e => this._key(e));
    const loop = () => { this._placePins(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  // ---- hjälp -----------------------------------------------------------
  tx(k, aud = this.aud || 'vuxen') { return this.cfg.texts[aud]?.[k] ?? this.cfg.texts.vuxen[k] ?? k; }
  stage(name) {
    for (const c of [...this.root.classList]) if (c.startsWith('fm-')) this.root.classList.remove(c);
    document.body.classList.toggle('fm-active', !!name);
    if (name) this.root.classList.add(`fm-s-${name}`);
    if (this.aud) this.root.classList.add(`fm-aud-${this.aud}`);
  }
  /** Ett ögonblick ur datan: fun fact, dess händelser (med plats) och ett år där båda pågår. */
  moment(id) {
    const f = this.facts.get(id);
    if (!f || !isVisibleReview(f.review)) return null;
    const evs = f.events.map(e => this.data.byId[e]).filter(Boolean);
    if (evs.length < 2 || !evs.every(e => e.location?.coordinates)) return null;
    const lo = Math.max(...evs.map(e => e.start)), hi = Math.min(...evs.map(e => e.end ?? e.start));
    let year = lo <= hi ? lo : Math.round((f.show[0] + f.show[1]) / 2);
    year = Math.min(f.show[1], Math.max(f.show[0], year));
    return { id, f, evs, year };
  }
  pick(aud, n) {
    const st = load(), seen = new Set(st.seen ?? []);
    const all = (this.cfg.decks[aud] ?? []).map(id => this.moment(id)).filter(Boolean);
    const day = Math.floor(Date.now() / 864e5);
    const rot = all.map((_, i) => all[(i + day) % all.length]);
    return [...rot.filter(m => !seen.has(m.id)), ...rot.filter(m => seen.has(m.id))].slice(0, n);
  }
  imgHtml(e, cls = '') {
    const img = e.image;
    if (!img) return `<span class="fm-img fm-img-none ${cls}"></span>`;
    const ill = img.kind === 'illustration' ? '<span class="fm-ill">Illustration</span>' : '';
    return `<span class="fm-img ${cls}"><img src="${esc(img.file)}" alt="" loading="eager" fetchpriority="high">${ill}</span>`;
  }
  yearOf(e) { const a = e.start, b = e.end ?? e.start; return a === b ? formatYear(a) : `${formatYear(a)}–${formatYear(b)}`; }
  setYear(y) { this.animating = true; this.app.timeline.year = y; this.animating = false; }
  eventsOn() {
    const l = this.app.layers;
    if (l && !l.on?.events) { l.set('events', true); l.onChange?.('events', true); }
  }
  /** Visste du?-kortet: dolt (inget sparas, fokus flyttas inte) eller visat med ett visst ögonblick, som då ritar bågen. */
  ffCard(id = null) {
    const ff = this.app.ff;
    ff.minimized = !id; ff.autoClosed = false; ff.requestedId = id; ff.shownKey = null;
    ff._show?.(); this.app.refresh?.();
  }
  hideFF() { this.ffCard(null); }

  // ---- 1. Startdäcket ----------------------------------------------------
  deck(aud) {
    this.aud = aud;
    this.stage('deck');
    this.app.timeline.pause?.();
    this.clearPins();
    this.hideFF();
    const n = aud === 'elev' ? 2 : 3;
    const moments = this.pick(aud, n);
    this.layer.innerHTML = `
      <div class="fm-brand"><p class="fm-eyebrow">${esc(this.tx('eyebrow'))}</p></div>
      <button class="fm-skip" type="button">${esc(this.tx('skip'))}</button>
      <section class="fm-deck" role="dialog" aria-modal="false" aria-labelledby="fm-title">
        <div class="fm-deck-head"><h2 id="fm-title" class="fm-title">${esc(this.tx('title'))}</h2>
        <p class="fm-lead">${esc(this.tx('lead'))}</p></div>
        <div class="fm-cards fm-n${moments.length}">
          ${moments.map(m => `
            <button class="fm-card" type="button" data-id="${esc(m.id)}">
              <span class="fm-pair">${this.imgHtml(m.evs[0])}${this.imgHtml(m.evs[1])}<span class="fm-amp" aria-hidden="true">&amp;</span></span>
              <span class="fm-card-body">
                <span class="fm-card-year">${esc(formatYear(m.year))}</span>
                <span class="fm-card-a">${esc(t(m.evs[0].title))}</span>
                <span class="fm-card-b"><span class="fm-same">samtidigt som</span> ${esc(t(m.evs[1].title))}</span>
              </span>
            </button>`).join('')}
        </div>
        <div class="fm-deck-foot">
          <button class="fm-link fm-self" type="button">${esc(this.tx('self'))} →</button>
          ${aud === 'vuxen' ? `<button class="fm-link fm-teach" type="button">${esc(this.tx('teacher'))}</button>` : ''}
        </div>
      </section>`;
    this.layer.querySelector('.fm-skip').onclick = () => this.finish();
    this.layer.querySelector('.fm-self').onclick = () => this.dragStage();
    const teach = this.layer.querySelector('.fm-teach');
    if (teach) teach.onclick = () => { this.aud = 'klass'; this.classroom(); };
    for (const b of this.layer.querySelectorAll('.fm-card')) b.onclick = () => this.travel(this.moment(b.dataset.id));
    // Globen snurrar långsamt medan man väljer
    this.spin();
    requestAnimationFrame(() => this.layer.querySelector('.fm-card')?.focus({ preventScroll: true }));
  }
  spin() {
    const g = this.app.globe;
    clearInterval(this._spin);
    this._spin = setInterval(() => {
      if (!this.root.classList.contains('fm-s-deck')) return clearInterval(this._spin);
      const v = g.view; g.flyTo(v.lat, v.lon + 6, 900, { force: true });
    }, 900);
  }

  // ---- 2. Resan: årtalet rullar, två platser, sedan texten ---------------
  async travel(m, { after = 'punch' } = {}) {
    if (!m) return;
    this.stage('travel');
    this.eventsOn();
    this.hideFF();
    this.clearPins();
    const st = load(); st.seen = [...new Set([...(st.seen ?? []), m.id])]; st.last = { year: m.year, fact: m.id }; save(st);
    const tl = this.app.timeline, g = this.app.globe;
    const [a, b] = m.evs;
    const [alon, alat] = a.location.coordinates, [blon, blat] = b.location.coordinates;
    this.layer.innerHTML = `
      <button class="fm-skip" type="button">${esc(this.tx('skip'))}</button>
      <div class="fm-odometer" aria-hidden="true"><span class="fm-odo-year"></span></div>`;
    this.layer.querySelector('.fm-skip').onclick = () => this.finish();
    const odo = this.layer.querySelector('.fm-odo-year');
    // Årtalet rullar från där man står till ögonblickets år (ungefär 2,4 s, snabbast i mitten)
    const from = tl.year, to = m.year, dur = 2400, t0 = performance.now();
    g.flyTo(alat, alon, dur, { force: true });
    await new Promise(res => {
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const y = Math.round(from + (to - from) * e);
        odo.textContent = formatYear(y);
        this.setYear(y);
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    this.layer.querySelector('.fm-odometer').classList.add('fm-landed');
    await wait(500);
    this.addPin(a, alat, alon, 'a');
    if (after === 'question') return; // klassrummet: stanna efter första platsen
    await wait(1700);
    await this.revealSecond(m);
    this.punch(m);
  }
  async revealSecond(m) {
    const [a, b] = m.evs, g = this.app.globe;
    const [alon, alat] = a.location.coordinates, [blon, blat] = b.location.coordinates;
    const mid = midpoint(alat, alon, blat, blon);
    // Ligger platserna nära varandra ryms båda: flyg till mitten. Annars till den andra platsen.
    if (mid.dist < 110) g.flyTo(mid.lat, mid.lon, 1300, { force: true }); else g.flyTo(blat, blon, 1300, { force: true });
    await wait(1100);
    this.ffCard(m.id); // bågen mellan platserna (Visste du?-kortets markering; själva kortet är dolt under introt)
    this.addPin(b, blat, blon, 'b');
    await wait(700);
  }
  punch(m, { classroom = false, onNext = null, nextLabel = null } = {}) {
    this.root.classList.add('fm-punching'); // globen lyfts så att kortet inte täcker platserna
    const srcIds = [...new Set(m.evs.flatMap(e => e.sources ?? []))];
    const srcs = srcIds.map(id => this.data.srcById?.[id]).filter(Boolean).slice(0, 3);
    const card = document.createElement('section');
    card.className = 'fm-punch';
    card.setAttribute('aria-labelledby', 'fm-punch-text');
    card.innerHTML = `
      <p class="fm-eyebrow">${esc(this.tx('punchEyebrow', classroom ? 'vuxen' : this.aud))} · ${esc(formatYear(m.year))}</p>
      <p id="fm-punch-text" class="fm-punch-text">${esc(t(m.f.text))}</p>
      <details class="fm-src"><summary>${esc(this.tx('sources', classroom ? 'vuxen' : this.aud))}</summary>
        <ul>${srcs.map(s => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(t(s.title) || s.title)}</a>` : esc(t(s.title) || s.title)}</li>`).join('')}</ul></details>
      <div class="fm-actions">
        ${classroom ? `<button class="fm-btn fm-primary fm-next" type="button">${esc(nextLabel)}</button>`
          : `<button class="fm-btn fm-again" type="button">${esc(this.tx('again'))}</button>
             <button class="fm-btn fm-primary fm-drag" type="button">${esc(this.tx('drag'))} →</button>`}
      </div>`;
    this.layer.append(card);
    if (classroom) card.querySelector('.fm-next').onclick = onNext;
    else {
      card.querySelector('.fm-again').onclick = () => this.deck(this.aud);
      card.querySelector('.fm-drag').onclick = () => this.dragStage();
    }
    requestAnimationFrame(() => card.querySelector('.fm-primary')?.focus({ preventScroll: true }));
  }

  // ---- 3. Första handgreppet: dra i tiden ----------------------------------
  dragStage() {
    this.stage('drag');
    this.eventsOn();
    this.hideFF();
    this.clearPins();
    this.layer.innerHTML = `
      <button class="fm-skip" type="button">${esc(this.tx('skip'))}</button>
      <div class="fm-coach" role="status"><p class="fm-coach-text">${esc(this.tx('coach'))}</p><p class="fm-count"></p><span class="fm-hand" aria-hidden="true"></span></div>`;
    this.layer.querySelector('.fm-skip').onclick = () => this.finish();
    const coach = this.layer.querySelector('.fm-coach'), count = this.layer.querySelector('.fm-count');
    const tl = this.app.timeline;
    const place = () => {
      const th = document.getElementById('thumb')?.getBoundingClientRect();
      if (!th) return;
      const w = coach.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, th.left + th.width / 2 - w / 2));
      coach.style.left = `${x}px`;
      coach.style.setProperty('--hand-x', `${th.left + th.width / 2 - x}px`);
      const bar = document.querySelector('.timebar')?.getBoundingClientRect();
      coach.style.bottom = `${innerHeight - (bar?.top ?? innerHeight - 120) + 14}px`;
    };
    const upd = () => {
      const y = Math.round(tl.year);
      const n = this.data.events.filter(e => isVisibleReview(e.review) && e.start <= y && (e.end ?? e.start) >= y).length;
      count.textContent = fill(this.tx('count'), { n, year: formatYear(y) });
      place();
    };
    let moves = 0, firstMove = 0;
    const onChange = () => {
      upd();
      if (this.animating) return;
      moves++; firstMove ||= performance.now();
      if (moves > 6 && performance.now() - firstMove > 1200) { tl.removeEventListener('change', onChange); this.unlock(); }
    };
    tl.addEventListener('change', onChange);
    this._dragCleanup = () => tl.removeEventListener('change', onChange);
    addEventListener('resize', place);
    requestAnimationFrame(upd); setTimeout(upd, 400);
  }
  unlock() {
    this.layer.querySelector('.fm-coach')?.remove();
    this.finish({ toast: this.tx('unlocked') });
  }

  // ---- Slut på introt: hela gränssnittet tonar in -------------------------
  finish({ toast = null } = {}) {
    this._dragCleanup?.();
    clearInterval(this._spin);
    this.clearPins();
    const st = load(); st.visits = (st.visits ?? 0) + 1; save(st);
    this.stage(null);
    this.root.classList.add('fm-reveal', 'fm-calm');
    setTimeout(() => this.root.classList.remove('fm-reveal'), 1400);
    this.layer.innerHTML = '';
    this.hideFF();
    if (toast) {
      const el = document.createElement('p');
      el.className = 'fm-toast'; el.setAttribute('role', 'status'); el.textContent = toast;
      const x = document.createElement('button'); x.type = 'button'; x.className = 'fm-toast-x'; x.setAttribute('aria-label', 'Stäng'); x.textContent = '×';
      x.onclick = () => el.remove(); el.append(x);
      this.layer.append(el);
      setTimeout(() => el.remove(), 9000);
    }
  }

  // ---- 4. Andra besöket --------------------------------------------------
  welcomeBack() {
    this.aud = 'vuxen';
    const st = load();
    st.visits = (st.visits ?? 0) + 1; save(st);
    const daily = this.pick('vuxen', 1)[0];
    const total = (this.cfg.decks.vuxen ?? []).length;
    const seen = (st.seen ?? []).filter(id => this.cfg.decks.vuxen.includes(id)).length;
    const last = st.last?.year != null ? st.last : null;
    const lastM = last?.fact ? this.moment(last.fact) : null;
    const band = document.createElement('section');
    band.className = 'fm-back';
    band.setAttribute('aria-labelledby', 'fm-back-title');
    this.root.classList.add('fm-calm');
    this.eventsOn(); // globen är aldrig tom: händelserna syns direkt (S-01)
    this.hideFF();
    band.innerHTML = `
      <div class="fm-back-head"><h2 id="fm-back-title" class="fm-back-title">${esc(this.tx('backTitle'))}</h2>
        <span class="fm-seen">${esc(fill(this.tx('backSeen'), { n: seen, total }))}</span>
        <button class="fm-x" type="button" aria-label="Stäng">×</button></div>
      <div class="fm-back-row">
        ${last ? `<button class="fm-back-opt fm-continue" type="button"><span class="fm-opt-k">${esc(this.tx('backContinue'))}</span>
          <span class="fm-opt-v">${esc(fill(this.tx('backLast'), { year: formatYear(last.year) }))}${lastM ? ` · ${esc(t(lastM.evs[0].title))}` : ''}</span></button>` : ''}
        ${daily ? `<button class="fm-back-opt fm-daily" type="button">${this.imgHtml(daily.evs[0], 'fm-mini')}${this.imgHtml(daily.evs[1], 'fm-mini')}
          <span class="fm-opt-text"><span class="fm-opt-k">${esc(this.tx('backDaily'))} · ${esc(formatYear(daily.year))}</span>
          <span class="fm-opt-v">${esc(t(daily.evs[0].title))} <i>samtidigt som</i> ${esc(t(daily.evs[1].title))}</span></span></button>` : ''}
      </div>`;
    this.layer.append(band);
    this.root.classList.add('fm-has-back');
    const close = () => { band.remove(); this.root.classList.remove('fm-has-back'); };
    band.querySelector('.fm-x').onclick = close;
    band.querySelector('.fm-continue')?.addEventListener('click', () => {
      close();
      this.setYear(last.year);
      const p = lastM?.evs[0]?.location?.coordinates;
      if (p) this.app.globe.flyTo(p[1], p[0], 1200, { force: true });
    });
    band.querySelector('.fm-daily')?.addEventListener('click', () => { close(); this.travel(daily); });
  }

  // ---- 5. Klassrummet: gissa och se --------------------------------------
  classroom() {
    this.aud = 'klass';
    this.stage('deck');
    this.root.classList.add('fm-klass');
    document.body.classList.add('fm-klass-body');
    this.clearPins();
    this.hideFF();
    this.queue = this.pick('klass', 5);
    this.qi = 0;
    this.layer.innerHTML = `
      <button class="fm-skip" type="button">${esc(this.tx('skip', 'vuxen'))}</button>
      <section class="fm-deck fm-klass-intro" aria-labelledby="fm-title">
        <p class="fm-eyebrow">${esc(this.tx('eyebrow'))}</p>
        <h2 id="fm-title" class="fm-title">${esc(this.tx('title'))}</h2>
        <p class="fm-lead">${esc(this.tx('lead'))}</p>
        <div class="fm-actions"><button class="fm-btn fm-primary fm-go" type="button">${esc(this.tx('start'))} →</button></div>
        <p class="fm-keys">${esc(this.tx('keys'))}</p>
      </section>`;
    this.layer.querySelector('.fm-skip').onclick = () => this.endClass();
    this.layer.querySelector('.fm-go').onclick = () => this.classStep();
    this.spin();
    this.layer.querySelector('.fm-go').focus({ preventScroll: true });
  }
  async classStep() {
    const m = this.queue[this.qi];
    if (!m) return this.endClass();
    this.phase = 'travel';
    await this.travel(m, { after: 'question' });
    this.root.classList.add('fm-klass');
    const a = m.evs[0];
    const q = document.createElement('section');
    q.className = 'fm-punch fm-question';
    q.innerHTML = `
      <p class="fm-eyebrow">${esc(fill(this.tx('progress'), { n: this.qi + 1, total: this.queue.length }))} · ${esc(this.yearOf(a))}</p>
      <p class="fm-q-event">${esc(t(a.title))}</p>
      <p class="fm-q-place">${esc(t(a.place))}</p>
      <p class="fm-punch-text">${esc(this.tx('question'))}</p>
      <div class="fm-actions"><button class="fm-btn fm-primary fm-reveal-btn" type="button">${esc(this.tx('reveal'))} ␣</button></div>`;
    this.layer.append(q);
    this.phase = 'question';
    const reveal = async () => {
      if (this.phase !== 'question') return;
      this.phase = 'travel';
      q.remove();
      await this.revealSecond(m);
      this.qi++;
      const last = this.qi >= this.queue.length;
      this.punch(m, { classroom: true, nextLabel: last ? this.tx('done') : `${this.tx('next')} →`, onNext: () => this.classNext() });
      this.phase = 'answer';
    };
    this._reveal = reveal;
    q.querySelector('.fm-reveal-btn').onclick = reveal;
    q.querySelector('.fm-reveal-btn').focus({ preventScroll: true });
  }
  classNext() {
    this.layer.querySelector('.fm-punch')?.remove();
    this.clearPins();
    if (this.qi >= this.queue.length) return this.endClass();
    this.classStep();
  }
  endClass() {
    this.root.classList.remove('fm-klass');
    document.body.classList.remove('fm-klass-body');
    this.phase = null;
    this.finish();
  }
  _key(e) {
    if (!document.body.classList.contains('fm-active')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return this.aud === 'klass' ? this.endClass() : this.finish(); }
    if (this.aud !== 'klass') return;
    if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'PageDown') {
      if (e.target?.closest?.('button') && e.key === ' ') return; // knappen sköter sig själv
      e.preventDefault();
      if (this.phase === 'question') this._reveal?.();
      else if (this.phase === 'answer') this.classNext();
      else if (!this.phase && this.layer.querySelector('.fm-go')) this.classStep();
    }
  }

  // ---- Stiften på globen ---------------------------------------------------
  addPin(e, lat, lon, which) {
    const el = document.createElement('div');
    el.className = `fm-pin fm-pin-${which}`;
    el.innerHTML = `<span class="fm-pin-dot" aria-hidden="true"></span>
      <span class="fm-pin-card">${this.imgHtml(e, 'fm-pin-img')}<span class="fm-pin-text">
        <span class="fm-pin-title">${esc(t(e.title))}</span>
        <span class="fm-pin-meta">${esc(t(e.place))} · ${esc(this.yearOf(e))}</span></span></span>`;
    this.layer.append(el);
    this.pins.push({ el, v: latLonToVec3(lat, lon) });
    requestAnimationFrame(() => el.classList.add('fm-in'));
  }
  clearPins() { for (const p of this.pins) p.el.remove(); this.pins = []; }
  _placePins() {
    if (!this.pins.length) return;
    const g = this.app.globe, r = g.canvas.getBoundingClientRect();
    for (const p of this.pins) {
      const s = g.project(p.v), x = r.left + s.x, y = r.top + s.y;
      p.el.style.transform = `translate(${x}px, ${y}px)`;
      p.el.classList.toggle('fm-behind', s.facing < 0.05);
      // Kortet till höger om stiftet, eller till vänster nära högerkanten, och alltid inom skärmen
      const card = p.el.querySelector('.fm-pin-card'), w = card.offsetWidth;
      const want = x > innerWidth * 0.55 ? x - 18 - w : x + 18;
      card.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, want)) - x}px`;
      p.x = x; p.y = y;
    }
    // Två platser nära varandra (till exempel Berlin och Genève): första kortet ovanför sitt stift, andra under
    const [a, b] = this.pins;
    const close = a && b && Math.hypot(a.x - b.x, a.y - b.y) < 110;
    if (a) a.el.querySelector('.fm-pin-card').style.top = close ? `${a.y <= b.y ? -84 : 18}px` : '';
    if (b) b.el.querySelector('.fm-pin-card').style.top = close ? `${a.y <= b.y ? 18 : -84}px` : '';
  }

  // ---- Prototypens egen remsa: byt läge utan att rensa webbläsaren ---------
  _protoBar() {
    const bar = document.createElement('details');
    bar.className = 'fm-proto';
    const P = this.cfg.texts.proto;
    bar.innerHTML = `<summary class="fm-proto-tag">${esc(P.tag)}</summary>
      <nav aria-label="Prototypens lägen"><a href="?start=ny">${esc(P.first)}</a><a href="?start=igen">${esc(P.return)}</a><a href="?start=elev">${esc(P.child)}</a><a href="?start=klass">${esc(P.class)}</a></nav>`;
    document.body.append(bar);
  }
}

/** Mittpunkten på storcirkeln mellan två platser, och avståndet i grader. */
function midpoint(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, toV = (la, lo) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const a = toV(lat1, lon1), b = toV(lat2, lon2), m = a.map((x, i) => x + b[i]), n = Math.hypot(...m) || 1;
  const dist = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / r;
  return { lat: Math.asin(m[2] / n) / r, lon: Math.atan2(m[1], m[0]) / r, dist };
}
