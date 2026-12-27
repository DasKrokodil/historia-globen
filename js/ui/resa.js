// Tidsresenären (#472): prototypen av tidsresenärsspelet. En ruta ovanpå globen: landa, gissa året, gå runt i staden
// (anslagstavlan, marknaden, tidsmaskinen), sov och hoppa vidare tills tidsmaskinens delar räcker för att resa hem.
// Reglerna finns i js/resa-rules.js, värdena och resmålen i data/resa.json. Bara topplistan sparas (hg-resa-top).
import { t, formatEventTime, isVisibleReview, needDetails, loadResa, loadPerioder, loadResaLjud, loadMisconceptions, loadQuotes, formatYear, REGIONS } from '../model.js';
import { ui } from '../i18n.js';
import { figure, imageCredit } from './panel.js';
import { stopsOf, destinations, passport, regionOf, canPlay, pickJob, beforeAfter, makePrices, offerIn, hasCertificate, yearFromSlider, guessPoints, guessMiss, missingForHome, bestRegion, canBury, barnNight, tripConfig, schoolConfig, tripScore, addToTop, finaleSet, extraPay } from '../resa-rules.js';
import { node, icon } from './resa-dom.js';
import { playGame, yearPicker } from './resa-games.js';

const TOP_KEY = 'hg-resa-top';
const NOW = new Date().getFullYear();
const AGE_KEY = { early: 'resa.ageEarly', middle: 'resa.ageMiddle', late: 'resa.ageLate' };

export class TimeTravel {
  constructor(parent, data, { globe, timeline, art }) {
    Object.assign(this, { data, globe, timeline, art }); // art: spelsidans bilder, guide och ljud (resa-scen.js)
    this.root = node('aside', 'resa');
    this.root.id = 'resa';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-labelledby', 'resa-title');
    const head = node('div', 'resa-head');
    const title = node('h2', 'intro-title', ui('resa.title'));
    title.id = 'resa-title';
    this.closeBtn = node('button', 'panel-x', '×');
    this.closeBtn.type = 'button';
    this.closeBtn.setAttribute('aria-label', ui('resa.close'));
    this.closeBtn.addEventListener('click', () => this.close());
    head.append(title, this.closeBtn);
    this.status = node('div', 'resa-status');
    this.book = node('div', 'resa-book'); // passet ligger under scenen, så att platsen syns först
    this.body = node('div', 'resa-body');
    this.body.setAttribute('aria-live', 'polite');
    this.root.append(head, this.status, this.body, this.book);
    parent.append(this.root);
  }

  async open() {
    this.screen = ['plain'];
    this.base ??= await loadResa();
    this.config = this.base;
    this.stops = stopsOf(this.config, this.data.byId, isVisibleReview);
    this.periods = ((await loadPerioder()).find(d => d.id === 'lgr22')?.periods ?? []).filter(p => this.base.school.periods[p.id]);
    const wanted = new URLSearchParams(location.search).get('skola');
    this.school = this.periods.find(p => p.id === wanted) ?? null;
    if (this.school) this.stops = stopsOf(schoolConfig(this.base, this.school.id), this.data.byId, isVisibleReview);
    this.root.hidden = false;
    this.intro();
  }

  close(refocus = true) {
    if (this.root.hidden) return;
    this.stopGame?.();
    this.root.hidden = true;
    if (refocus) document.getElementById('more-toggle')?.focus({ preventScroll: true });
  }

  /** Huvudknappen på en skärm: den man oftast ska trycka på. */
  primary(label, onClick) {
    const b = this.button(label, null, onClick);
    b.classList.add('is-primary');
    return b;
  }

  button(label, meta, onClick, stub) {
    const b = node('button', stub ? 'intro-choice resa-ticket' : 'intro-choice resa-choice');
    b.type = 'button';
    const main = node('span', 'resa-main');
    main.append(node('span', 'resa-label', label));
    if (meta) main.append(node('span', 'resa-meta', meta));
    b.append(main);
    if (stub) b.append(node('span', 'resa-stub', stub));
    b.addEventListener('click', onClick);
    return b;
  }

  /** Vykortet: händelsens bild med kredit. Bildtexten kan avslöja året och visas därför först efter svaret. */
  postcard(e) {
    const img = e.image;
    if (!img) return null;
    const card = node('figure', 'resa-postcard');
    const picture = node('img');
    picture.src = img.file;
    picture.alt = ui('resa.photoAlt', { place: t(e.place) });
    picture.width = 800;
    picture.height = 600;
    picture.addEventListener('error', () => card.remove());
    const caption = node('figcaption');
    if (img.kind !== 'historisk') caption.append(node('strong', null, `${ui('resa.illustration')} `));
    const about = node('details', 'resa-about-image');
    const credit = node('p', 'resa-credit');
    credit.innerHTML = imageCredit(e, this.data.srcById, false); // imageCredit escapar texten
    about.append(node('summary', null, ui('detail.imageAbout')), credit);
    caption.append(about);
    card.append(picture, caption);
    return card;
  }

  show(...children) {
    this.body.replaceChildren(...(this.art?.frame(this.screen[0], { ...this.screen[1], age: this.root.dataset.age }) ?? []), ...children);
    this.screen = ['plain'];
    this.root.scrollTop = 0;
    if (this.art) scrollTo(0, 0); // spelsidan rullar som sida, så bilden överst ska synas
    this.body.querySelector('button')?.focus({ preventScroll: true });
  }

  intro() {
    delete this.root.dataset.age;
    delete this.root.dataset.guessing;
    this.status.replaceChildren();
    this.book.replaceChildren();
    if (this.school) return this.schoolIntro();
    const trips = ['short', 'long'].map(id => this.button(ui(id === 'short' ? 'resa.tripShort' : 'resa.tripLong'),
      ui('resa.tripGoal', this.base.trips[id]), () => this.begin(id)));
    this.screen = ['intro'];
    this.show(node('p', 'intro-text', ui('resa.intro')), ...trips, ...this.schoolChoice(), ...this.topList());
  }

  /** Lärarens val på startskärmen: en epok ur skolans indelning. */
  schoolChoice() {
    if (!this.periods.length) return [];
    const box = node('details', 'resa-school');
    const list = node('div', 'intro-choices');
    for (const p of this.periods) list.append(this.button(t(p.name), ui('resa.school.grades', { grades: p.grades }), () => this.setSchool(p)));
    box.append(node('summary', null, ui('resa.school')), node('p', 'resa-count', ui('resa.school.help')), list);
    return [box];
  }

  /** Byter läge och skriver det i adressen, så att länken går att dela till klassen. */
  setSchool(period) {
    this.school = period;
    const url = new URL(location.href);
    if (period) url.searchParams.set('skola', period.id);
    else url.searchParams.delete('skola');
    history.replaceState(null, '', url);
    this.config = period ? schoolConfig(this.base, period.id) : this.base;
    this.stops = stopsOf(this.config, this.data.byId, isVisibleReview);
    this.intro();
  }

  schoolIntro() {
    const link = node('input', 'resa-link');
    link.readOnly = true;
    link.value = location.href;
    link.setAttribute('aria-label', ui('resa.school.link'));
    link.addEventListener('focus', () => link.select());
    const copy = this.button(ui('resa.school.copy'), null, async () => {
      try { await navigator.clipboard.writeText(link.value); copy.querySelector('.resa-label').textContent = ui('resa.school.copied'); }
      catch { link.focus(); } // utan urklipp: länken är markerad och går att kopiera för hand
    });
    const teacher = node('details', 'resa-school');
    const division = node('p', 'resa-count');
    loadPerioder().then(all => { division.textContent = t(all.find(d => d.id === 'lgr22')?.simplification) ?? ''; });
    teacher.append(node('summary', null, ui('resa.school.teacher')), node('p', 'resa-count', ui('resa.school.share')), link, copy, division,
      this.button(ui('resa.school.leave'), null, () => this.setSchool(null)));
    this.screen = ['intro', { school: true }];
    this.show(node('p', 'resa-job', t(this.school.name)), node('p', 'intro-text', ui('resa.school.intro')),
      this.primary(ui('resa.school.start'), () => this.begin('school')), teacher);
  }

  begin(trip) {
    this.trip = trip;
    this.config = this.school ? schoolConfig(this.base, this.school.id) : tripConfig(this.base, trip);
    this.coins = this.config.startCoins;
    this.themes = [];
    this.wins = {};
    this.bag = [];
    this.prices = makePrices(this.config.souvenirs, REGIONS);
    this.visited = [];
    this.games = [];
    this.parts = 0;
    this.hops = 0;
    this.guessed = 0;
    this.capsule = null;
    this.rested = false;
    this.arrive(this.stops[Math.floor(Math.random() * this.stops.length)]);
  }

  /** Överst: mynt och maskindelar. Passet ligger hopfällt under scenen och stämplas först när året är gissat. */
  drawStatus() {
    const { ages, goal, partsNeeded } = this.config;
    const stamps = passport(this.config, this.root.dataset.guessing ? this.visited.slice(0, -1) : this.visited);
    const row = (ids, got, label, need) => {
      const list = node('ul', 'resa-stamps');
      list.setAttribute('aria-label', ui('resa.stampNeeded', { n: got.size, goal: need }));
      for (const id of ids) {
        const li = node('li', got.has(id) ? 'resa-stamp is-stamped' : 'resa-stamp', label(id));
        if (got.has(id)) li.append(node('span', 'sr-only', ` ${ui('resa.stamped')}`));
        list.append(li);
      }
      return list;
    };
    const coins = node('p', 'resa-coins');
    coins.append(icon('coin'), node('span', null, ui('resa.coins', { n: this.coins })));
    const parts = node('p', 'resa-parts');
    for (let i = 0; i < partsNeeded; i++) {
      const gear = icon('gear');
      if (i < this.parts) gear.classList.add('is-full');
      parts.append(gear);
    }
    parts.append(node('span', 'sr-only', ui('resa.parts', { n: this.parts, goal: partsNeeded })));
    this.status.replaceChildren(coins, parts);

    const book = node('details', 'resa-passport');
    book.open = !!this.bookOpen;
    book.addEventListener('toggle', () => { this.bookOpen = book.open; });
    const count = Math.min(stamps.regions.size, goal.regions) + Math.min(stamps.ages.size, goal.ages);
    book.append(node('summary', 'resa-passport-title', `${ui('resa.passport')} ${ui('resa.stampNeeded', { n: count, goal: goal.regions + goal.ages })}`),
      row(REGIONS, stamps.regions, r => ui(`region.${r}`), goal.regions),
      row(ages.map(a => a.id), stamps.ages, id => ui(AGE_KEY[id]), goal.ages));
    const certificates = this.config.themes.filter(theme => hasCertificate(this.config, this.wins, theme.id));
    if (certificates.length) book.append(node('p', 'resa-count', `${ui('resa.certificates')}: ${certificates.map(theme => ui(`resa.theme.${theme.id}`)).join(', ')}`));
    this.book.replaceChildren(book);
  }

  /** Tidshoppet: ringar och rusande årtal medan data hämtas. Visar aldrig årtalet man ska till. Utan rörelse vid lugnt läge. */
  async jump() {
    if (document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.art?.fx('jump');
    const box = node('div', 'resa-jump');
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i++) box.append(node('span', 'resa-ring'));
    const year = node('p', 'resa-year');
    box.append(year);
    this.body.replaceChildren(box);
    const spin = setInterval(() => { year.textContent = formatYear(yearFromSlider(Math.random() * 1000, NOW)); }, 70);
    await new Promise(done => setTimeout(done, 1100));
    clearInterval(spin);
  }

  /** Landar vid en händelse: globen vrids dit, och först ska året gissas. */
  async arrive(here) {
    this.here = here;
    this.visited.push(here);
    const turn = this.turn = (this.turn ?? 0) + 1;
    const [lon, lat] = here.location.coordinates;
    this.globe.flyTo(lat, lon);
    // Året ställs till i år tills tiden är gissad, så att tidslinjen inte avslöjar svaret
    this.timeline.year = NOW;
    this.stopGame?.();
    delete this.root.dataset.age;
    this.root.dataset.guessing = 'true';
    this.drawStatus();
    this.body.replaceChildren();
    const jumped = this.visited.length > 1 ? this.jump() : null;
    const audio = this.config.audioEvents.map(id => this.data.byId[id]).filter(e => e && isVisibleReview(e.review));
    try { await needDetails([...this.stops, ...audio]); } catch { /* utan detaljer: ingen briefing, bild eller ljud */ }
    let quotes = [];
    try { [quotes] = await Promise.all([loadQuotes(), loadMisconceptions()]); } catch { /* utan citaten lottas de inte */ }
    await jumped;
    if (this.turn !== turn) return;
    let samples = [];
    try { samples = await loadResaLjud(); } catch { /* utan filen: bara händelsernas klipp */ }
    if (this.turn !== turn) return;
    this.extra = {
      quotes: quotes.filter(q => isVisibleReview(q.review) && q.original.lang !== 'en'),
      clips: [...samples, ...audio.flatMap(e => (e.audio ?? []).filter(c => !c.reconstructed))],
      heard: this.heard ??= new Set(),
      myths: this.data.misconceptions ?? [],
    };
    this.guess();
  }

  place() {
    return node('p', 'resa-place', ui('resa.arrived', { place: t(this.here.place) }));
  }

  /** Gissa året med reglaget. Ledtråden säger tidsåldern; den är gratis efter en natt på värdshuset. */
  guess() {
    const price = this.rested ? 0 : this.config.cluePrice;
    const picker = yearPicker();
    const [value, slider, steps] = picker.parts;
    const hint = node('p', 'resa-count');
    hint.setAttribute('role', 'status');
    const clue = this.button(price ? ui('resa.clue', { n: price }) : ui('resa.freeClue'), null, () => {
      this.coins -= price;
      clue.disabled = true;
      hint.textContent = ui(AGE_KEY[this.config.ages.find(a => a.until == null || this.here.start <= a.until).id]);
      this.drawStatus();
    });
    clue.disabled = this.coins < price;
    const confirm = this.primary(ui('resa.guessConfirm'), () => this.guessDone(picker.year));
    this.screen = ['guess'];
    this.show(...[this.place(), this.note ? node('p', 'resa-job', this.note) : null, this.postcard(this.here),
      node('p', 'intro-text', ui('resa.guessTask', { title: t(this.here.title) })), value, slider, steps, confirm, clue, hint].filter(Boolean));
    this.note = null;
    this.rested = false;
    slider.focus({ preventScroll: true });
  }

  guessDone(year) {
    const points = guessPoints(this.here, year, NOW);
    const miss = guessMiss(this.here, year);
    this.coins += points;
    this.guessed += points;
    this.art?.fx(points >= 2 ? 'correct' : 'wrong');
    this.timeline.year = this.here.start;
    delete this.root.dataset.guessing;
    this.root.dataset.age = this.config.ages.find(a => a.until == null || this.here.start <= a.until).id;
    // Anslagstavlan: två olika jobb. Det bättre betalda låses upp av en god gissning.
    const playable = k => {
      const ready = { quote: this.extra.quotes.length, ear: this.extra.clips.length, rumor: this.extra.myths.length };
      if (k === 'vault' && !this.games.length) return false; // smygspelet är för svårt som första jobb
      if (this.school && k in ready) return false; // citat, språkklipp och rykten håller sig inte till epoken
      return k in ready ? ready[k] > 0 : canPlay(this.config, this.stops, this.here, k);
    };
    const first = pickJob(this.config.themes, this.themes, this.games, playable);
    const second = pickJob(this.config.themes, [...this.themes, first.theme], this.games, playable);
    this.stop = {
      jobs: [{ ...first, bonus: 0 }, { ...second, bonus: this.config.knowledgeBonus, locked: points < 2 }],
      done: false,
      offer: offerIn(this.prices, regionOf(this.here)),
      tickets: destinations(this.config, this.stops, this.visited, this.here),
    };
    const stamp = node('p', points >= 2 ? 'resa-verdict is-right' : 'resa-verdict', miss ? ui('resa.off', { n: miss }) : ui('resa.spotOn'));
    this.town([node('p', 'resa-year', formatEventTime(this.here)), stamp,
      node('p', 'intro-funfact', [t(this.here.title), points ? ui('resa.plusCoins', { n: points }) : null].filter(Boolean).join(' · '))]);
  }

  /** Staden: anslagstavlans två jobb (vilket småspel som gömmer sig bakom får man inte veta), marknaden och tidsmaskinen. */
  town(news = []) {
    this.drawStatus();
    const jobs = node('div', 'intro-choices');
    for (const offer of this.stop.jobs) {
      const b = this.button(ui(`resa.theme.${offer.theme}`), offer.locked ? ui('resa.locked') : offer.bonus ? ui('resa.betterPay', { n: offer.bonus }) : null,
        () => this.briefing(offer));
      b.disabled = !!offer.locked;
      jobs.append(b);
    }
    const hub = node('div', 'resa-hub');
    for (const [name, key, open] of [['market', 'resa.bazaar', () => this.bazaar()], ['machine', 'resa.machine', () => this.machine()]]) {
      const b = this.button(ui(key), null, open);
      b.prepend(icon(name));
      hub.append(b);
    }
    const title = node('p', 'resa-job', ui('resa.board'));
    title.prepend(icon('board'));
    this.screen = ['town', { parts: this.parts, need: this.config.partsNeeded }];
    this.show(this.place(), ...news, title, this.stop.done ? node('p', 'intro-text', ui('resa.boardDone')) : jobs, hub);
  }

  back() {
    return this.button(ui('resa.backToTown'), null, () => this.town());
  }

  heading(extra) {
    return [this.place(), node('p', 'resa-job', [ui(`resa.theme.${this.job.theme}`), extra].filter(Boolean).join(' · '))];
  }

  briefing(offer) {
    this.job = offer;
    this.stop.done = true;
    this.themes.push(offer.theme);
    this.games.push(offer.game);
    const intro = [...this.heading(), node('p', 'intro-text', ui(`resa.brief.${offer.theme}`)),
      node('h3', 'resa-label', t(this.here.title)), this.postcard(this.here), this.here.summary ? node('p', 'intro-funfact', t(this.here.summary)) : null];
    const q = beforeAfter(this.stops, this.here, this.visited.at(-2));
    this.screen = ['job', { theme: offer.theme }];
    if (!q) return this.show(...intro.filter(Boolean), this.primary(ui('resa.toJob'), () => this.play()));
    const options = node('div', 'intro-choices');
    for (const before of [true, false]) {
      options.append(this.button(ui(before ? 'resa.before' : 'resa.after'), null, () => {
        const right = before === q.before;
        if (right) this.coins++;
        this.art?.fx(right ? 'coin' : 'wrong');
        this.drawStatus();
        this.show(...this.heading(), node('p', right ? 'resa-verdict is-right' : 'resa-verdict', right ? ui('resa.right', { n: 1 }) : ui('resa.wrong')),
          node('p', 'intro-funfact', `${t(q.other.title)}: ${formatEventTime(q.other)}`), this.primary(ui('resa.toJob'), () => this.play()));
      }));
    }
    const hint = node('p', 'resa-count');
    hint.setAttribute('role', 'status');
    const price = this.config.cluePrice;
    const clue = this.button(ui('resa.clue', { n: price }), null, () => {
      this.coins -= price;
      clue.disabled = true;
      // Tidsåldern när den skiljer sig; annars århundradet, så att ledtråden alltid säger något
      const age = e => this.config.ages.find(a => a.until == null || e.start <= a.until).id;
      const when = age(q.other) === age(this.here) ? formatYear(q.other.start > 0 ? Math.round(q.other.start / 100) * 100 : 1 - Math.round((1 - q.other.start) / 100) * 100) : ui(AGE_KEY[age(q.other)]);
      hint.textContent = ui('resa.otherClue', { other: t(q.other.title), when });
      this.drawStatus();
    });
    clue.disabled = this.coins < price;
    this.show(...intro.filter(Boolean), node('p', 'intro-text', ui('resa.beforeAfter', { other: t(q.other.title), title: t(this.here.title) })), options, clue, hint);
    this.root.scrollTop = 0;
  }

  play() {
    const { kind, el } = this.startGame(this.job.game, result => this.finish(result));
    this.show(...this.heading(ui(`resa.game.${kind}`)), el);
    if (kind === 'vault') el.scrollIntoView({ block: 'start' }); // knapparna ska synas
  }

  /** Startar ett småspel med allt det behöver. onDone anropas bara om man fortfarande är på samma plats. */
  startGame(name, onDone) {
    const { turn } = this;
    this.stopGame?.();
    const game = playGame(name, {
      here: this.here, stops: this.stops, visited: this.visited, ...this.extra, config: this.config, data: this.data,
      button: (...args) => this.button(...args),
      credit: e => {
        const p = node('p', 'resa-credit');
        p.innerHTML = imageCredit(e, this.data.srcById, false); // imageCredit escapar texten
        return p;
      },
      duck: on => this.art?.duck(on),
      fx: id => this.art?.fx(id),
      done: result => { if (this.turn === turn) onDone(result); },
    });
    this.stopGame = game.stop;
    return game;
  }

  /** Extrajobbet vid tidsmaskinen när biljetten inte går att betala: mynt men ingen maskindel. */
  sideJob() {
    const { el } = this.startGame('extra', ({ points, facit, events }) => {
      const pay = extraPay(points, this.coins, this.stop.tickets);
      this.coins += pay;
      this.hops++;
      this.drawStatus();
      this.art?.fx('coin');
      const list = node('ul', 'resa-facit');
      for (const line of facit) list.append(node('li', null, line));
      const sources = node('details', 'resa-sources');
      const inside = node('div');
      sources.append(node('summary', null, ui('resa.sources')), inside);
      this.drawSources(inside, events);
      this.show(node('p', 'resa-verdict is-right', ui('resa.extraDone', { n: points, goal: 5, pay })),
        this.primary(ui('resa.backToMachine'), () => this.machine()), list, sources);
    });
    this.screen = ['extra'];
    this.show(this.place(), node('p', 'resa-job', ui('resa.game.extra')), el);
  }

  /** Efter småspelet: lönen, en del till tidsmaskinen när det gick bra, facit, bilden och källorna. */
  finish({ points, facit, events, correct }) {
    const { theme, bonus: offerBonus } = this.job;
    const certified = hasCertificate(this.config, this.wins, theme);
    const bonus = points ? offerBonus + (certified ? this.config.certificateBonus : 0) : 0;
    const pay = points ? points + bonus : 0;
    if (points) {
      this.wins[theme] = (this.wins[theme] ?? 0) + 1;
      this.parts++;
    }
    this.coins += pay;
    this.drawStatus();
    const verdict = node('p', points ? 'resa-verdict is-right' : 'resa-verdict', points && (correct || points === 3) ? ui('resa.right', { n: pay })
      : points ? ui('resa.near', { n: pay }) : ui('resa.wrong'));
    const lines = [];
    if (points) lines.push(node('p', 'resa-job', ui('resa.newPart', { n: this.parts, goal: this.config.partsNeeded })));
    if (points && !certified && hasCertificate(this.config, this.wins, theme)) {
      lines.push(node('p', 'resa-job', ui('resa.newCertificate', { role: ui(`resa.theme.${theme}`), n: this.config.certificateBonus })));
    }
    const list = node('ul', 'resa-facit');
    for (const line of facit) list.append(node('li', null, line));
    const about = node('div', 'resa-about');
    about.innerHTML = figure(this.here, this.data.srcById); // samma bild, bildtext och kredit som i faktarutan
    const sources = node('details', 'resa-sources');
    const inside = node('div');
    sources.append(node('summary', null, ui('resa.sources')), inside);
    this.drawSources(inside, [this.here, ...events]);
    const onward = this.back();
    onward.classList.add('is-primary');
    this.art?.fx(points ? 'part' : 'wrong');
    this.screen = ['result', { ok: !!points, parts: this.parts, need: this.config.partsNeeded }];
    this.show(verdict, ...lines, list, about, onward, sources);
    this.root.scrollTop = 0;
  }

  /** Marknaden: köp, sälj, gräv ned en tidskapsel och gräv upp den i en senare tid. */
  bazaar() {
    const place = regionOf(this.here);
    const { offer } = this.stop;
    const box = node('div', 'intro-choices resa-market');
    const trade = (item, label, meta, stub, disabled, act) => {
      const b = this.button(label, meta, () => { act(); this.art?.fx('coin'); this.bazaar(); }, stub);
      const thing = this.art?.item(item);
      if (thing) b.prepend(thing);
      b.disabled = disabled;
      box.append(b);
    };
    const { capsule } = this;
    if (capsule && capsule.region === place && this.here.start >= capsule.year + this.config.capsuleYears) {
      const worth = capsule.paid * this.config.capsuleFactor;
      trade(capsule.item, ui('resa.digUp', { item: ui(`resa.item.${capsule.item}`) }), null, `+${worth}`, false, () => { this.coins += worth; this.capsule = null; });
    }
    if (offer) {
      const price = this.prices[offer][place];
      const full = this.bag.length >= this.config.bagSize;
      trade(offer, ui('resa.buy', { item: ui(`resa.item.${offer}`) }), full ? ui('resa.bagFull') : ui('resa.bestIn', { region: ui(`region.${bestRegion(this.prices, offer)}`) }), `−${price}`,
        full || this.coins < price, () => { this.coins -= price; this.bag.push({ item: offer, paid: price }); this.stop.offer = null; });
    }
    this.bag.forEach((thing, i) => {
      const price = this.prices[thing.item][place];
      const tip = ui('resa.bestIn', { region: ui(`region.${bestRegion(this.prices, thing.item)}`) });
      trade(thing.item, ui('resa.sell', { item: ui(`resa.item.${thing.item}`) }), `${ui('resa.paid', { n: thing.paid })} · ${tip}`, `+${price}`,
        false, () => { this.coins += price; this.bag.splice(i, 1); });
      if (!this.capsule && canBury(this.config, this.stops, this.visited, this.here)) {
        trade(thing.item, ui('resa.bury', { item: ui(`resa.item.${thing.item}`) }), ui('resa.buryHint'), '⛏', false,
          () => { this.capsule = { ...thing, region: place, year: this.here.start }; this.bag.splice(i, 1); });
      }
    });
    this.drawStatus();
    this.screen = ['market'];
    this.show(this.place(), node('p', 'resa-job', ui('resa.market', { n: this.bag.length, max: this.config.bagSize })), box, this.back());
  }

  /** Tidsmaskinen: biljetter, hemresan när delarna räcker, annars ett extrajobb om mynten är slut. */
  machine() {
    const out = [this.place(), node('p', 'resa-job', ui('resa.machine'))];
    const missing = missingForHome(this.config, this.visited, this.parts);
    const left = [['parts', 'resa.needParts'], ['regions', 'resa.needRegions'], ['ages', 'resa.needAges']]
      .filter(([k]) => missing[k]).map(([k, key]) => ui(key, { n: missing[k] }));
    if (left.length) out.push(node('p', 'resa-count', `${ui('resa.need')} ${left.join(', ')}`));
    else out.push(this.primary(ui('resa.home'), () => this.finale()));
    const list = this.stop.tickets.filter(d => d.cost <= this.coins);
    if (list.length) {
      out.push(node('p', 'intro-text', ui('resa.next')), node('p', 'resa-count', ui('resa.priceHelp')));
      const box = node('div', 'intro-choices');
      for (const d of list) {
        const e = d.event;
        const meta = [ui(`region.${regionOf(e)}`), d.together ? ui('resa.together') : null];
        box.append(this.button(t(e.place), meta.filter(Boolean).join(' · '), () => this.lodging(d), `−${d.cost}`));
      }
      out.push(box);
    } else {
      out.push(node('p', 'intro-text', ui('resa.broke')), this.primary(ui('resa.extraJob'), () => this.sideJob()));
    }
    out.push(this.back());
    this.screen = ['machine', { parts: this.parts, need: this.config.partsNeeded }];
    this.show(...out);
  }

  /** Natten före hoppet: gratis men osäkert i ladan, eller tryggt på värdshuset med en gratis ledtråd nästa gång. */
  lodging(d) {
    const travel = () => { this.coins = Math.max(0, this.coins - d.cost); this.hops++; this.arrive(d.event); };
    const barn = this.button(ui('resa.barn'), ui('resa.barnHint'), () => {
      const taken = barnNight(this.coins - d.cost, this.config);
      if (taken) { this.coins -= taken; this.note = ui('resa.thief', { n: taken }); }
      travel();
    });
    const inn = this.button(ui('resa.inn', { n: this.config.innPrice }), ui('resa.innHint'), () => {
      this.coins -= this.config.innPrice;
      this.rested = true;
      travel();
    });
    inn.disabled = this.coins < d.cost + this.config.innPrice;
    this.screen = ['lodging'];
    this.show(this.place(), node('p', 'intro-text', ui('resa.lodging')), barn, inn, this.back());
  }

  /** Hemresan: lägg händelser ur den egna resan i tidsordning. */
  finale() {
    const set = finaleSet(this.visited);
    if (!set) return this.summary(0);
    const options = node('div', 'intro-choices');
    const picked = [];
    for (const e of set.options) {
      const b = this.button(t(e.title), t(e.place), () => {
        b.disabled = true;
        picked.push(e);
        b.querySelector('.resa-label').prepend(`${picked.length}. `);
        if (picked.length < set.answer.length) options.querySelector('button:not([disabled])')?.focus();
        else this.summary(picked.filter((p, i) => p === set.answer[i]).length);
      });
      options.append(b);
    }
    this.screen = ['finale'];
    this.show(node('p', 'resa-job', ui('resa.finale')), node('p', 'intro-text', ui('resa.orderTask')), options);
  }

  /** Hemma: poängen, topplistan och loggboken med resan i tidsordning. */
  summary(finale) {
    const stamps = passport(this.config, this.visited);
    const score = tripScore({ parts: this.parts, guessed: this.guessed, finale, coins: this.coins, stamps: stamps.regions.size + stamps.ages.size, hops: this.hops });
    if (!this.school) this.saveTop({ score, trip: this.trip, date: new Date().toISOString().slice(0, 10) });
    this.timeline.year = NOW;
    const log = node('ol', 'resa-facit');
    for (const e of [...new Set(this.visited)].sort((a, b) => a.start - b.start)) log.append(node('li', null, `${formatEventTime(e)}: ${t(e.title)} (${t(e.place)})`));
    const diploma = node('div', 'resa-diploma');
    diploma.append(icon('machine'), node('p', 'resa-place', ui('resa.won', { n: this.coins })), node('p', 'resa-year resa-score', ui('resa.score', { n: score })));
    this.art?.fx('part');
    this.screen = ['home'];
    const after = this.school ? this.discussion() : this.topList();
    this.show(diploma, this.primary(ui('resa.again'), () => this.intro()), ...after, node('p', 'resa-job', ui('resa.logbook')), log);
  }

  /** Skolläget: samtalsfrågor efter resan i stället för topplista. Frågorna påstår inga fakta. */
  discussion() {
    const list = node('ol', 'resa-facit');
    for (const n of [1, 2, 3]) list.append(node('li', null, ui(`resa.school.q${n}`)));
    return [node('p', 'resa-job', ui('resa.school.talk')), list];
  }

  readTop() {
    try {
      const list = JSON.parse(localStorage.getItem(TOP_KEY) ?? '[]');
      return Array.isArray(list) ? list.filter(x => Number.isFinite(x?.score)) : [];
    } catch { return []; }
  }

  saveTop(entry) {
    try { localStorage.setItem(TOP_KEY, JSON.stringify(addToTop(this.readTop(), entry))); } catch { /* lagringen är blockerad */ }
  }

  topList() {
    const top = this.readTop();
    if (!top.length) return [];
    const list = node('ol', 'resa-facit');
    for (const x of top) list.append(node('li', null, [x.score, x.trip ? ui(x.trip === 'short' ? 'resa.tripShort' : 'resa.tripLong') : null, x.date].filter(Boolean).join(' · ')));
    return [node('p', 'resa-job', ui('resa.top')), list];
  }

  async drawSources(box, events) {
    try { await needDetails(events); } catch { return; }
    const list = node('ul', 'quiz-sources');
    for (const id of new Set(events.flatMap(e => e.sources ?? []))) {
      const source = this.data.srcById[id];
      if (!source) continue;
      const a = node('a', null, source.title);
      a.href = source.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const li = node('li');
      li.append(a);
      list.append(li);
    }
    box.replaceChildren(node('p', 'quiz-sources-label', ui('resa.sources')), list);
  }
}
