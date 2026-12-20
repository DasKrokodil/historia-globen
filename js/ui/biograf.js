/**
 * PROTOTYP: Berättelsen först (stora grepp 2026-12-20).
 * Foajén (startskärmen) och biografen (en berättelsespelare där globen är scenen).
 * Allt innehåll kommer ur data som redan finns: turerna (data/turer/) och Visste du?-korten (data/funfacts.json).
 * Etiketter och urval står i data/biograf.json. Inga nya fakta.
 */
import { t, formatYear, loadSources } from '../model.js';

const fill = (s, vars) => String(s ?? '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
const words = s => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Hur länge en scen står kvar utan röst: läshastighet för en vuxen som också tittar på kartan. */
const sceneMs = s => Math.max(7000, 3500 + (words(s.title) + words(s.text)) * 330);

/** Adressen som sidan öppnades med, innan adressmodulen skriver in läget (för att veta om besöket är nytt). */
export const FIRST_SEARCH = location.search, FIRST_HASH = location.hash;

export async function loadBiograf() {
  try { const r = await fetch('data/biograf.json'); return r.ok ? r.json() : null; } catch { return null; }
}

export class Biograf {
  constructor(cfg, doc) {
    this.cfg = cfg; // { app, timeline, globe, flatMap, layers, toursData, data, select, mark, narrow }
    this.doc = doc;
    this.L = doc?.labels?.sv ?? {};
    this.stories = this.buildCatalog();
    this.voice = false; this.klass = false; this.playing = false;
    this.build();
  }

  l(key, vars = {}) { return fill(this.L[key] ?? key, vars); }

  // ---------- Katalogen: turer och fun facts blir berättelser ----------

  buildCatalog() {
    const { toursData, data } = this.cfg;
    const ev = data.byId;
    const out = [];
    for (const tour of toursData.tours ?? []) {
      if (tour.contentWarning) continue; // PROTOTYP: känsliga turer går genom förvarningen i den riktiga sidan
      if (tour.review === 'draft') continue;
      const scenes = tour.steps.filter(s => s.camera).map(s => ({
        at: s.at, lat: s.camera.lat, lon: s.camera.lon, zoom: s.camera.zoom,
        kicker: t(s.chapter) || '', title: t(s.title) || '', text: t(s.text) || '',
        event: s.open ?? null, question: t(s.question) || '', task: s.task ?? null, sources: s.sources ?? [],
      }));
      if (!scenes.length) continue;
      const poster = scenes.map(s => ev[s.event]?.image).find(Boolean) ?? null;
      out.push({ id: tour.id, kind: tour.group === 'resa' ? 'resa' : 'tur', group: tour.group ?? null, title: t(tour.title), teaser: t(tour.summary) || scenes[0].text, scenes, poster, takeaways: tour.takeaways ?? [] });
    }
    for (const f of data.funfacts ?? []) {
      if (f.review === 'draft') continue;
      const es = (f.events ?? []).map(id => ev[id]).filter(e => e?.location?.coordinates);
      if (es.length < 2) continue;
      const scenes = es.map((e, i) => {
        const [lon, lat] = e.location.coordinates;
        return { at: e.start, lat, lon, zoom: 1.7, kicker: i === 0 ? `${this.l('place', { n: 1 })} · ${t(e.place) || ''}` : `${this.l('elsewhere')} · ${t(e.place) || ''}`, title: t(e.title), text: t(e.summary) || '', event: e.id, sources: e.sources ?? [] };
      });
      const mid = midpoint(es.map(e => e.location.coordinates));
      const at = Math.max(...es.map(e => e.start)); // klippet står på det senaste året, då alla leden har hänt eller pågår
      scenes.push({ kind: 'samtidigt', at, lat: mid[1], lon: mid[0], zoom: 1.0, kicker: this.l('samtidigt'), title: es.map(e => formatYear(e.start)).join(' · '), text: t(f.text), events: es.map(e => e.id), sources: [...new Set(es.flatMap(e => e.sources ?? []))] });
      const title = es.map(e => shortName(t(e.title))).join(' och ');
      out.push({ id: `ff-${f.id}`, kind: 'kort', title, teaser: t(f.text), scenes, posters: es.map(e => e.image).filter(Boolean).slice(0, 2), poster: es.find(e => e.image)?.image ?? null, show: f.show });
    }
    for (const s of out) s.ms = s.scenes.reduce((n, sc) => n + sceneMs(sc), 0);
    return out;
  }

  find(id) { return this.stories.find(s => s.id === id); }

  duration(s) {
    const sec = Math.round(s.ms / 1000);
    return sec < 75 ? this.l('seconds', { n: Math.round(sec / 5) * 5 }) : this.l('minutes', { n: Math.max(1, Math.round(sec / 60)) });
  }

  // ---------- DOM ----------

  build() {
    const root = this.cfg.app.root ?? document.getElementById('app');
    this.root = root;
    // Foajén
    const foyer = this.foyer = el('section', 'bio-foyer');
    foyer.id = 'bio-foyer'; foyer.setAttribute('aria-labelledby', 'bio-brand'); foyer.hidden = true;
    root.appendChild(foyer);
    // Spelaren
    const p = this.player = el('section', 'bio-player');
    p.id = 'bio-player'; p.hidden = true; p.setAttribute('aria-label', 'Berättelse');
    p.innerHTML = `
      <div class="bio-vignette" aria-hidden="true"></div>
      <div class="bio-top">
        <div class="bio-progress" aria-hidden="true"></div>
        <div class="bio-topline">
          <span class="bio-story-title"></span>
          <span class="bio-scene-count"></span>
          <button type="button" class="bio-icon bio-close" aria-label="${this.l('close')}" title="${this.l('close')}">✕</button>
        </div>
      </div>
      <div class="bio-year" aria-live="polite"><span class="bio-year-num"></span></div>
      <div class="bio-split" hidden></div>
      <article class="bio-caption">
        <figure class="bio-fig" hidden><img alt=""><figcaption></figcaption></figure>
        <p class="bio-kicker"></p>
        <h2 class="bio-title" tabindex="-1"></h2>
        <div class="bio-text"></div>
        <div class="bio-task" hidden></div>
        <div class="bio-question" hidden><span class="bio-question-label">${this.l('think')}</span><p></p></div>
      </article>
      <div class="bio-controls">
        <button type="button" class="bio-icon bio-prev" aria-label="${this.l('prev')}" title="${this.l('prev')}">⏮</button>
        <button type="button" class="bio-icon bio-play" aria-label="${this.l('pause')}">⏸</button>
        <button type="button" class="bio-icon bio-next" aria-label="${this.l('next')}" title="${this.l('next')}">⏭</button>
        <button type="button" class="bio-chip bio-voice" aria-pressed="false"></button>
        <button type="button" class="bio-chip bio-klass-btn" aria-pressed="false">${this.l('classroom')}</button>
        <button type="button" class="bio-chip bio-explore">${this.l('exploreHere')}</button>
      </div>
      <div class="bio-end" hidden></div>`;
    root.appendChild(p);
    const $ = s => p.querySelector(s);
    this.ui = {
      progress: $('.bio-progress'), storyTitle: $('.bio-story-title'), count: $('.bio-scene-count'), year: $('.bio-year-num'),
      caption: $('.bio-caption'), fig: $('.bio-fig'), kicker: $('.bio-kicker'), title: $('.bio-title'), text: $('.bio-text'),
      task: $('.bio-task'), question: $('.bio-question'), split: $('.bio-split'), end: $('.bio-end'),
      play: $('.bio-play'), voice: $('.bio-voice'), klass: $('.bio-klass-btn'),
    };
    this.voiceLabel(this.l('voice'), '🔈');
    $('.bio-close').onclick = () => this.finish(true);
    $('.bio-prev').onclick = () => this.go(this.i - 1);
    $('.bio-next').onclick = () => this.go(this.i + 1);
    this.ui.play.onclick = () => (this.playing ? this.pause() : this.resume());
    this.ui.voice.onclick = () => this.setVoice(!this.voice);
    this.ui.klass.onclick = () => this.setKlass(!this.klass);
    $('.bio-explore').onclick = () => this.exploreHere();
    // Bryggan: pillret som tar en tillbaka till berättelsen
    const pill = this.pill = el('div', 'bio-pill');
    pill.hidden = true;
    pill.innerHTML = `<button type="button" class="bio-pill-back">▶ <span></span></button><button type="button" class="bio-icon bio-pill-close" aria-label="${this.l('close')}">✕</button>`;
    pill.querySelector('.bio-pill-back').onclick = () => this.backToStory();
    pill.querySelector('.bio-pill-close').onclick = () => { pill.hidden = true; this.story = null; };
    root.appendChild(pill);
    // Hem: knappen Berättelser i sidhuvudet (S-11: ingen hittar hem)
    const home = this.home = el('button', 'bio-home');
    home.type = 'button'; home.innerHTML = `<span aria-hidden="true">▶</span> ${this.l('foyer')}`; home.title = this.l('foyerTitle');
    home.onclick = () => this.openFoyer();
    document.querySelector('.masthead .brand')?.after(home);
    addEventListener('keydown', e => this.key(e));
  }

  // ---------- Foajén ----------

  renderFoyer() {
    const f = this.foyer; f.textContent = '';
    const inner = el('div', 'bio-foyer-inner');
    const head = el('header', 'bio-foyer-head');
    const h = el('h1', 'bio-brand', this.l('brand')); h.id = 'bio-brand';
    head.append(h, el('p', 'bio-tagline', this.l('tagline')));
    inner.appendChild(head);
    const hero = this.find(this.doc?.hero) ?? this.stories[0];
    if (hero) {
      const card = el('div', 'bio-hero');
      const art = posterEl(hero, 'bio-hero-art');
      const body = el('div', 'bio-hero-body');
      body.append(el('p', 'bio-kicker', this.l('heroKicker')), el('h2', 'bio-hero-title', hero.title), el('p', 'bio-hero-teaser', hero.teaser));
      const row = el('div', 'bio-hero-actions');
      const play = el('button', 'bio-primary', `▶ ${this.l('play')}`); play.type = 'button'; play.onclick = () => this.start(hero.id);
      row.append(play, el('span', 'bio-meta', `${this.duration(hero)} · ${this.l('scenes', { n: hero.scenes.length })}`));
      body.appendChild(row);
      card.append(art, body);
      inner.appendChild(card);
    }
    for (const row of this.doc?.rows ?? []) {
      let items = [];
      if (row.kind === 'funfacts') items = this.stories.filter(s => s.kind === 'kort' && s.posters?.length >= 2).slice(0, row.limit ?? 12);
      else items = this.stories.filter(s => s.kind !== 'kort' && row.groups.includes(s.group) && s.id !== hero?.id).sort((a, b) => row.groups.indexOf(a.group) - row.groups.indexOf(b.group));
      if (!items.length) continue;
      const sec = el('section', 'bio-row');
      const hd = el('div', 'bio-row-head');
      hd.append(el('h2', 'bio-row-title', this.l(`row.${row.id}`)), el('p', 'bio-row-note', this.l(`row.${row.id}.note`)));
      const list = el('ul', 'bio-shelf');
      for (const s of items) {
        const li = el('li');
        const b = el('button', `bio-tile bio-tile-${s.kind}`); b.type = 'button';
        b.append(posterEl(s, 'bio-tile-art'), el('span', 'bio-tile-title', s.title), el('span', 'bio-tile-meta', this.duration(s)));
        b.onclick = () => this.start(s.id);
        li.appendChild(b); list.appendChild(li);
      }
      sec.append(hd, list);
      inner.appendChild(sec);
    }
    const doors = el('div', 'bio-doors');
    const ex = el('button', 'bio-door'); ex.type = 'button';
    ex.append(el('strong', '', `${this.l('explore')} →`), el('span', '', this.l('exploreNote')));
    ex.onclick = () => this.closeFoyer();
    const te = el('button', 'bio-door'); te.type = 'button';
    te.append(el('strong', '', this.l('teacher')), el('span', '', this.l('teacherNote')));
    te.onclick = () => { this.setKlass(true); this.start(this.doc?.hero ?? this.stories[0].id); };
    doors.append(ex, te);
    inner.appendChild(doors);
    f.appendChild(inner);
  }

  openFoyer() {
    this.stop(); this.pill.hidden = true; this.player.hidden = true;
    this.renderFoyer();
    this.foyer.hidden = false;
    this.root.classList.add('bio-foyer-on');
    this.root.classList.remove('bio-on', 'bio-explore-on');
    this.cfg.globe.autoRotate = !calm();
    this.cfg.globe.setViewLift?.(0);
    requestAnimationFrame(() => this.foyer.querySelector('.bio-primary')?.focus({ preventScroll: true }));
  }

  closeFoyer() {
    this.foyer.hidden = true;
    this.root.classList.remove('bio-foyer-on');
  }

  // ---------- Spelaren ----------

  start(id) {
    const s = this.find(id);
    if (!s) return;
    this.closeFoyer();
    loadSources()?.catch?.(() => {}); // källorna behövs i eftertexterna
    this.story = s; this.i = -1;
    const { app, layers } = this.cfg;
    app.surfaces?.closeAll?.();
    // Scenen ska vara lugn: bara händelserna, och besökarens lager kommer tillbaka när berättelsen slutar
    this.savedLayers ??= { ...layers.on };
    this.setLayers(['events']);
    this.root.classList.add('bio-on'); this.root.classList.remove('bio-explore-on');
    this.player.hidden = false; this.pill.hidden = true;
    this.ui.storyTitle.textContent = s.title;
    this.ui.progress.textContent = '';
    for (let k = 0; k < s.scenes.length; k++) this.ui.progress.appendChild(el('span', 'bio-seg')).appendChild(el('i'));
    this.playing = !this.klass;
    this.shownYear = this.cfg.timeline.year;
    this.go(0);
  }

  go(i) {
    const s = this.story;
    if (!s) return;
    if (i >= s.scenes.length) return this.showEnd();
    i = Math.max(0, i);
    this.clearTimer(); this.hush();
    this.i = i;
    const sc = s.scenes[i];
    const { timeline, globe, flatMap, select, mark } = this.cfg;
    this.ui.end.hidden = true; this.player.classList.remove('is-ending');
    // Tiden: en räkneverkseffekt i den stora siffran, sedan står tidslinjen på scenens år
    this.rollYear(this.shownYear ?? sc.at, sc.at);
    this.shownYear = sc.at;
    timeline.pause?.();
    timeline.year = sc.at;
    // Kameran: långsamt, som en åkning
    globe.flyTo(sc.lat, sc.lon, calm() ? 1 : 2600, { force: true });
    globe.setZoom(sc.zoom ?? 1.6);
    flatMap?.setView?.(sc.lat, sc.lon, sc.zoom);
    select?.(null, false);
    if (sc.event) mark?.(sc.event);
    // Bildtexten
    const ev = sc.event ? this.cfg.data.byId[sc.event] : null;
    this.ui.count.textContent = this.l('sceneOf', { current: i + 1, total: s.scenes.length });
    this.ui.kicker.textContent = sc.kicker; this.ui.kicker.hidden = !sc.kicker;
    this.ui.title.textContent = sc.title;
    this.ui.text.textContent = '';
    for (const para of sc.text.split(/\n\n+/)) this.ui.text.appendChild(el('p', '', para));
    this.renderFig(ev?.image);
    this.renderSplit(sc);
    this.renderTask(sc);
    this.ui.question.hidden = !(sc.question && this.klass);
    this.ui.question.querySelector('p').textContent = sc.question;
    this.ui.caption.scrollTop = 0;
    this.ui.caption.classList.remove('is-in'); void this.ui.caption.offsetWidth; this.ui.caption.classList.add('is-in');
    // Framstegsremsan
    [...this.ui.progress.children].forEach((seg, k) => {
      seg.classList.toggle('is-done', k < i); seg.classList.toggle('is-now', k === i);
      seg.firstChild.style.animationDuration = `${this.durationOf(sc)}ms`;
    });
    this.lift();
    this.setPlaying(this.playing);
    if (this.playing) this.arm();
    requestAnimationFrame(() => { if (this.klass || !this.playing) this.ui.title.focus({ preventScroll: true }); });
  }

  durationOf(sc) { return sceneMs(sc); }

  waitsForChild(sc) { return sc.task && !this.solved?.has(sc); }

  arm() {
    const sc = this.story.scenes[this.i];
    if (this.klass || this.waitsForChild(sc)) { this.setPlaying(false, true); return; }
    if (this.voice && this.speak(sc)) return; // rösten går vidare när den läst klart
    this.timer = setTimeout(() => this.go(this.i + 1), this.durationOf(sc));
  }

  clearTimer() { clearTimeout(this.timer); this.timer = null; clearInterval(this.countdown); }

  pause() { this.clearTimer(); this.hush(); this.setPlaying(false); }
  resume() { this.setPlaying(true); if (this.klass) return this.go(this.i + 1); this.go(this.i); }
  stop() { this.clearTimer(); this.hush(); this.playing = false; }

  setPlaying(on, waiting = false) {
    this.playing = on;
    this.player.classList.toggle('is-paused', !on);
    this.player.classList.toggle('is-waiting', waiting);
    this.ui.play.textContent = on ? '⏸' : '▶';
    this.ui.play.setAttribute('aria-label', on ? this.l('pause') : this.l('resume'));
  }

  // Rösten: webbläsarens talsyntes (finns redan i turerna). Ger false om det inte finns någon svensk röst.
  speak(sc) {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    const v = synth.getVoices().find(x => /^sv/i.test(x.lang));
    if (!v) { this.voiceLabel(this.l('voiceMissing'), '🔇'); return false; }
    const u = new SpeechSynthesisUtterance([sc.title, sc.text].filter(Boolean).join('. '));
    u.voice = v; u.lang = v.lang; u.rate = 0.95;
    u.onend = () => { if (this.playing && this.story?.scenes[this.i] === sc) this.timer = setTimeout(() => this.go(this.i + 1), 1200); };
    synth.cancel(); synth.speak(u);
    return true;
  }
  hush() { try { window.speechSynthesis?.cancel(); } catch { /* ingen röst */ } }

  setVoice(on) {
    this.voice = on;
    this.ui.voice.setAttribute('aria-pressed', String(on));
    this.voiceLabel(on ? this.l('voiceOn') : this.l('voiceOff'), on ? '🔊' : '🔈');
    if (this.story && this.playing) this.go(this.i);
  }

  voiceLabel(text, icon) {
    const b = this.ui.voice; b.textContent = '';
    b.append(el('span', 'bio-chip-icon', icon), el('span', 'bio-chip-text', ` ${text}`));
    b.title = text; b.setAttribute('aria-label', text);
  }

  setKlass(on) {
    this.klass = on;
    this.root.classList.toggle('bio-klass', on);
    this.ui.klass.setAttribute('aria-pressed', String(on));
    this.ui.klass.textContent = on ? `✓ ${this.l('classroom')}` : this.l('classroom');
    if (this.story) { this.playing = !on; this.go(this.i); }
  }

  rollYear(from, to) {
    const out = this.ui.year;
    cancelAnimationFrame(this.rollRaf);
    if (from === to || calm()) { out.textContent = formatYear(to); return; }
    const t0 = performance.now(), ms = Math.min(1800, 500 + Math.log10(Math.abs(to - from) + 1) * 400);
    const tick = now => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      out.textContent = formatYear(Math.round(from + (to - from) * e));
      if (k < 1) this.rollRaf = requestAnimationFrame(tick);
    };
    this.rollRaf = requestAnimationFrame(tick);
  }

  renderFig(img) {
    const fig = this.ui.fig;
    if (!img?.file) { fig.hidden = true; return; }
    fig.hidden = false;
    fig.querySelector('img').src = img.file;
    const kind = img.kind === 'illustration' ? this.l('illustration') : this.l('photo');
    fig.querySelector('figcaption').textContent = [kind, t(img.credit), t(img.license)].filter(Boolean).join(' · ');
    fig.classList.toggle('is-illustration', img.kind === 'illustration');
  }

  // Samtidigt-klippet: två (eller tre) bilder sida vid sida med sina år
  renderSplit(sc) {
    const box = this.ui.split;
    box.textContent = '';
    this.player.classList.toggle('is-samtidigt', sc.kind === 'samtidigt');
    if (sc.kind !== 'samtidigt') { box.hidden = true; return; }
    box.hidden = false;
    for (const id of sc.events) {
      const e = this.cfg.data.byId[id];
      const cell = el('div', 'bio-split-cell');
      if (e.image?.file) { const im = el('img'); im.src = e.image.file; im.alt = ''; cell.appendChild(im); }
      if (e.image?.kind === 'illustration') cell.appendChild(el('span', 'bio-poster-tag', this.l('illustration')));
      cell.append(el('span', 'bio-split-year', formatYear(e.start)), el('span', 'bio-split-name', t(e.place) || t(e.title)));
      box.appendChild(cell);
    }
    this.ui.fig.hidden = true;
  }

  // Barnens uppgifter i resorna: svarsknappar i bildtexten, berättelsen väntar
  renderTask(sc) {
    const box = this.ui.task;
    box.textContent = '';
    if (!sc.task) { box.hidden = true; return; }
    this.solved ??= new Set();
    box.hidden = false;
    box.appendChild(el('p', 'bio-task-label', `${this.l('yourTurn')}: ${t(sc.task.prompt)}`));
    const done = () => { this.solved.add(sc); box.appendChild(el('p', 'bio-task-ok', `★ ${this.l('right')}`)); if (sc.task.explain) box.appendChild(el('p', 'bio-task-explain', t(sc.task.explain.text))); this.setPlaying(true); if (!this.klass) this.timer = setTimeout(() => this.go(this.i + 1), 6000); };
    if (sc.task.kind === 'answerFromChoices') {
      const row = el('div', 'bio-choices');
      for (const c of sc.task.choices) {
        const b = el('button', 'bio-choice', t(c.text)); b.type = 'button';
        b.onclick = () => {
          if (this.solved.has(sc)) return;
          if (c.id === sc.task.correct) { b.classList.add('is-right'); done(); } else { b.classList.add('is-wrong'); b.textContent = `${t(c.text)} · ${this.l('tryAgain')}`; }
        };
        row.appendChild(b);
      }
      box.appendChild(row);
    } else {
      const label = sc.task.kind === 'goToYear' ? formatYear(sc.at) : (t(this.cfg.data.byId[sc.event]?.title) || '');
      const b = el('button', 'bio-choice', `→ ${label}`); b.type = 'button';
      b.onclick = () => { if (sc.task.kind === 'openEvent' && sc.event) this.cfg.select(sc.event, false); b.classList.add('is-right'); done(); };
      box.appendChild(b);
    }
    if (this.solved.has(sc)) box.hidden = true;
  }

  lift() {
    const { globe, narrow } = this.cfg;
    requestAnimationFrame(() => {
      if (!narrow?.matches || this.player.hidden) return globe.setViewLift?.(0);
      const cap = this.ui.caption.getBoundingClientRect().top;
      const top = this.player.querySelector('.bio-year').getBoundingClientRect().bottom;
      globe.setViewLift?.(Math.max(0, globe.centerY() - (top + cap) / 2));
    });
  }

  // ---------- Bryggan: pausa och titta själv ----------

  exploreHere() {
    if (!this.story) return;
    this.pause();
    this.root.classList.remove('bio-on'); this.root.classList.add('bio-explore-on');
    this.player.hidden = true;
    this.cfg.globe.setViewLift?.(0);
    this.pill.querySelector('.bio-pill-back span').textContent = `${this.l('backToStory')} · ${this.story.title} · ${this.l('sceneOf', { current: this.i + 1, total: this.story.scenes.length })}`;
    this.pill.hidden = false;
  }

  backToStory() {
    if (!this.story) return;
    this.pill.hidden = true;
    this.root.classList.add('bio-on'); this.root.classList.remove('bio-explore-on');
    this.player.hidden = false;
    this.cfg.app.surfaces?.closeAll?.();
    this.playing = !this.klass;
    this.go(this.i);
  }

  // ---------- Eftertexterna ----------

  showEnd() {
    this.clearTimer(); this.hush();
    const s = this.story, last = s.scenes[s.scenes.length - 1];
    this.player.classList.add('is-ending');
    [...this.ui.progress.children].forEach(seg => { seg.classList.add('is-done'); seg.classList.remove('is-now'); });
    const box = this.ui.end; box.textContent = ''; box.hidden = false;
    box.appendChild(el('p', 'bio-kicker', this.l('credits')));
    box.appendChild(el('h2', 'bio-end-title', s.title));
    const known = s.takeaways?.filter(x => x.status === 'belagt') ?? [], unknown = s.takeaways?.filter(x => x.status !== 'belagt') ?? [];
    for (const [label, list] of [[this.l('known'), known], [this.l('unknown'), unknown]]) {
      if (!list.length) continue;
      box.appendChild(el('h3', 'bio-end-h', label));
      const ul = el('ul', 'bio-end-list'); for (const x of list) ul.appendChild(el('li', '', t(x.text))); box.appendChild(ul);
    }
    // Källorna rullar som eftertexter (källtransparensen är sidans styrka)
    const ids = [...new Set(s.scenes.flatMap(x => x.sources ?? []))];
    const src = ids.map(id => this.cfg.data.srcById?.[id]).filter(Boolean);
    if (src.length) {
      box.appendChild(el('h3', 'bio-end-h', this.l('sources')));
      const ul = el('ul', 'bio-end-sources');
      for (const x of src.slice(0, 8)) { const li = el('li'); const a = el('a', '', t(x.title) || x.title || x.id); a.href = x.url; a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a); ul.appendChild(li); }
      box.appendChild(ul);
    }
    // Vidare: nära i tid, utforska själv, nästa berättelse
    const near = this.stories.filter(x => x.kind === 'kort' && x.id !== s.id && x.show && Math.abs((x.show[0] + x.show[1]) / 2 - last.at) <= 150).slice(0, 3);
    if (near.length) {
      box.appendChild(el('h3', 'bio-end-h', this.l('nearby', { year: formatYear(last.at) })));
      const ul = el('ul', 'bio-shelf bio-shelf-small');
      for (const x of near) { const li = el('li'); const b = el('button', 'bio-tile bio-tile-kort'); b.type = 'button'; b.append(posterEl(x, 'bio-tile-art'), el('span', 'bio-tile-title', x.title)); b.onclick = () => this.start(x.id); li.appendChild(b); ul.appendChild(li); }
      box.appendChild(ul);
    }
    const acts = el('div', 'bio-end-actions');
    const ex = el('button', 'bio-primary', this.l('exploreYear', { year: formatYear(last.at) })); ex.type = 'button';
    ex.onclick = () => this.finish(false);
    const again = el('button', 'bio-chip', `↺ ${this.l('again')}`); again.type = 'button'; again.onclick = () => this.start(s.id);
    acts.append(ex, again);
    box.appendChild(acts);
    const pool = this.stories.filter(x => x.kind === s.kind && x.id !== s.id);
    const nxt = pool[(pool.indexOf(s) + 1 + Math.floor(Math.random() * pool.length)) % pool.length];
    if (nxt && !this.klass) {
      const up = el('div', 'bio-nextup');
      const txt = el('span', '', ''); const stopB = el('button', 'bio-chip', this.l('nextStop')); stopB.type = 'button';
      const go = el('button', 'bio-tile-inline', `▶ ${nxt.title}`); go.type = 'button'; go.onclick = () => this.start(nxt.id);
      up.append(txt, go, stopB); box.appendChild(up);
      let n = 12; txt.textContent = this.l('nextUp', { n });
      this.countdown = setInterval(() => { n -= 1; txt.textContent = this.l('nextUp', { n }); if (n <= 0) { clearInterval(this.countdown); this.start(nxt.id); } }, 1000);
      stopB.onclick = () => { clearInterval(this.countdown); up.remove(); };
      box.addEventListener('pointerdown', () => { clearInterval(this.countdown); }, { once: true });
    }
    // Ordningen: vidare först (handlingarna), sedan det man vet, närliggande och källorna som eftertexter
    const head = [...box.children].slice(0, 2);
    const tail = [box.querySelector('.bio-end-actions'), box.querySelector('.bio-nextup')].filter(Boolean);
    box.prepend(...head, ...tail);
    this.cfg.globe.setZoom(1.0);
    this.lift();
    requestAnimationFrame(() => box.querySelector('.bio-end-title')?.focus?.({ preventScroll: true }));
  }

  setLayers(wanted) {
    const { layers, app } = this.cfg;
    const ids = app.tour?.app?.controlled ?? Object.keys(layers.on);
    for (const id of ids) {
      const on = wanted.includes(id);
      if (!!layers.on[id] === on) continue;
      layers.set(id, on); layers.onChange(id, on);
    }
  }

  restoreLayers() {
    if (!this.savedLayers) return;
    const want = Object.keys(this.savedLayers).filter(k => this.savedLayers[k]);
    this.savedLayers = null;
    this.setLayers(want);
  }

  /** Lämnar berättelsen och står kvar på dess år, med hela sidan framme. */
  finish(early) {
    this.stop();
    this.restoreLayers();
    this.player.hidden = true; this.pill.hidden = true;
    this.root.classList.remove('bio-on', 'bio-explore-on');
    this.cfg.globe.setViewLift?.(0);
    if (early) this.story = null;
  }

  key(e) {
    if (this.player.hidden || e.target.closest?.('input,textarea')) return;
    if (e.key === 'Escape') { e.preventDefault(); this.player.classList.contains('is-ending') ? this.finish(false) : this.exploreHere(); } // Esc avbryter inget (TG-04): berättelsen pausar och pillret tar en tillbaka
    else if (e.key === 'ArrowRight') { e.preventDefault(); this.go(this.i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); this.go(this.i - 1); }
    else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); this.klass ? this.go(this.i + 1) : (this.playing ? this.pause() : this.resume()); }
  }
}

function posterEl(s, cls) {
  const box = el('span', cls);
  box.setAttribute('aria-hidden', 'true');
  const imgs = s.posters?.length >= 2 ? s.posters : s.poster ? [s.poster] : [];
  if (!imgs.length) { box.classList.add('is-empty'); box.appendChild(el('span', 'bio-poster-globe', '◐')); }
  for (const im of imgs) { const i = el('img'); i.src = im.file; i.alt = ''; i.loading = 'lazy'; box.appendChild(i); }
  if (imgs.length >= 2) box.classList.add('is-split');
  if (imgs.some(x => x.kind === 'illustration')) box.appendChild(el('span', 'bio-poster-tag', 'Illustration'));
  return box;
}

/** Ett kort namn till affischen: händelsens rubrik utan verbet på slutet, högst några ord. */
function shortName(title) {
  const w = String(title).split(/\s+/);
  return w.length <= 4 ? title : `${w.slice(0, 4).join(' ')} …`;
}

/** Mittpunkten mellan platser på klotet, [lon, lat] (via 3D-vektorer, så att datumlinjen inte ställer till det). */
function midpoint(coords) {
  let x = 0, y = 0, z = 0;
  for (const [lon, lat] of coords) { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; x += Math.cos(a) * Math.cos(b); y += Math.cos(a) * Math.sin(b); z += Math.sin(a); }
  return [Math.atan2(y, x) * 180 / Math.PI, Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI];
}
