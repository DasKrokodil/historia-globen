// Tidsresenären (#472): prototypen av tidsresenärsspelet. En ruta ovanpå globen: landa, gissa året, gå runt i staden
// (anslagstavlan, marknaden, tidsmaskinen), sov och hoppa vidare tills tidsmaskinens delar räcker för att resa hem.
// Reglerna finns i js/resa-rules.js, värdena och resmålen i data/resa.json. Bara topplistan sparas (hg-resa-top).
import { t, formatEventTime, isVisibleReview, needDetails, loadResa, loadMisconceptions, loadQuotes, formatYear, REGIONS } from '../model.js';
import { ui } from '../i18n.js';
import { figure, imageCredit } from './panel.js';
import { stopsOf, destinations, passport, regionOf, canPlay, pickJob, beforeAfter, makePrices, offerIn, hasCertificate, yearFromSlider, sliderFromYear, guessPoints, barnNight, tripScore, addToTop, finaleSet } from '../resa-rules.js';
import { node } from './resa-dom.js';
import { playGame } from './resa-games.js';

const TOP_KEY = 'hg-resa-top';
const NOW = new Date().getFullYear();
const AGE_KEY = { early: 'resa.ageEarly', middle: 'resa.ageMiddle', late: 'resa.ageLate' };

export class TimeTravel {
  constructor(parent, data, { globe, timeline }) {
    Object.assign(this, { data, globe, timeline });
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
    this.config ??= await loadResa();
    this.stops = stopsOf(this.config, this.data.byId, isVisibleReview);
    this.root.hidden = false;
    this.intro();
  }

  close(refocus = true) {
    if (this.root.hidden) return;
    this.root.hidden = true;
    if (refocus) document.getElementById('more-toggle')?.focus({ preventScroll: true });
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
    const credit = node('span');
    credit.innerHTML = imageCredit(e, this.data.srcById, false); // imageCredit escapar texten
    caption.append(credit);
    card.append(picture, caption);
    return card;
  }

  show(...children) {
    this.body.replaceChildren(...children);
    this.root.scrollTop = 0;
    this.body.querySelector('button')?.focus({ preventScroll: true });
  }

  intro() {
    this.status.replaceChildren();
    this.book.replaceChildren();
    const { goal } = this.config;
    this.show(node('p', 'intro-text', ui('resa.intro', goal)), this.button(ui('resa.start'), null, () => {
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
    }), ...this.topList());
  }

  drawStatus() {
    const { ages } = this.config;
    const stamps = passport(this.config, this.visited);
    const row = (ids, got, label, goal) => {
      const list = node('ul', 'resa-stamps');
      list.setAttribute('aria-label', ui('resa.stampNeeded', { n: got.size, goal }));
      for (const id of ids) {
        const li = node('li', got.has(id) ? 'resa-stamp is-stamped' : 'resa-stamp', label(id));
        if (got.has(id)) li.append(node('span', 'sr-only', ` ${ui('resa.stamped')}`));
        list.append(li);
      }
      return [list];
    };
    const meter = node('div', 'resa-meter');
    meter.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < Math.min(this.coins, 30); i++) meter.append(node('span', 'is-full'));
    const book = node('div', 'resa-passport');
    book.append(node('p', 'resa-passport-title', ui('resa.passport')),
      ...row(REGIONS, stamps.regions, r => ui(`region.${r}`), this.config.goal.regions),
      ...row(ages.map(a => a.id), stamps.ages, id => ui(AGE_KEY[id]), this.config.goal.ages));
    this.status.replaceChildren(node('p', 'resa-energy', `${ui('resa.coins', { n: this.coins })} · ${ui('resa.parts', { n: this.parts, goal: this.config.partsNeeded })}`), meter);
    const certificates = this.config.themes.filter(theme => hasCertificate(this.config, this.wins, theme.id));
    if (certificates.length) book.append(node('p', 'resa-count', `${ui('resa.certificates')}: ${certificates.map(theme => ui(`resa.theme.${theme.id}`)).join(', ')}`));
    this.book.replaceChildren(book);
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
    this.drawStatus();
    this.body.replaceChildren();
    const audio = this.config.audioEvents.map(id => this.data.byId[id]).filter(e => e && isVisibleReview(e.review));
    try { await needDetails([...this.stops, ...audio]); } catch { /* utan detaljer: ingen briefing, bild eller ljud */ }
    let quotes = [];
    try { [quotes] = await Promise.all([loadQuotes(), loadMisconceptions()]); } catch { /* utan citaten lottas de inte */ }
    if (this.turn !== turn) return;
    this.extra = {
      quotes: quotes.filter(q => isVisibleReview(q.review) && q.original.lang !== 'en'),
      clips: audio.flatMap(e => (e.audio ?? []).filter(c => !c.reconstructed).map(c => ({ ...c, event: e }))),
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
    const slider = node('input', 'resa-slider');
    slider.type = 'range';
    slider.min = 0;
    slider.max = 1000;
    slider.value = sliderFromYear(1000, NOW);
    slider.setAttribute('aria-label', ui('resa.guessLabel'));
    const value = node('p', 'resa-year');
    let year = 1000;
    const draw = () => {
      value.textContent = formatYear(year);
      slider.setAttribute('aria-valuetext', formatYear(year));
    };
    slider.addEventListener('input', () => { year = yearFromSlider(+slider.value, NOW); draw(); });
    const steps = node('div', 'resa-steps');
    for (const step of [-100, -10, 10, 100]) {
      const b = node('button', null, `${step > 0 ? '+' : '−'}${Math.abs(step)}`);
      b.type = 'button';
      b.addEventListener('click', () => { year = Math.min(NOW, year + step); slider.value = sliderFromYear(year, NOW); draw(); });
      steps.append(b);
    }
    const hint = node('p', 'resa-count');
    hint.setAttribute('role', 'status');
    const clue = this.button(ui('resa.clue', { n: price }), null, () => {
      this.coins -= price;
      clue.disabled = true;
      hint.textContent = ui(AGE_KEY[this.config.ages.find(a => a.until == null || this.here.start <= a.until).id]);
      this.drawStatus();
    });
    clue.disabled = this.coins < price;
    const confirm = this.button(ui('resa.guessConfirm'), null, () => this.guessDone(year));
    draw();
    this.show(...[this.place(), this.note ? node('p', 'resa-job', this.note) : null, this.postcard(this.here),
      node('p', 'intro-text', ui('resa.guessTask', { title: t(this.here.title) })), value, slider, steps, confirm, clue, hint].filter(Boolean));
    this.note = null;
    this.rested = false;
    slider.focus({ preventScroll: true });
  }

  guessDone(year) {
    const points = guessPoints(this.here, year, NOW);
    this.coins += points;
    this.guessed += points;
    this.timeline.year = this.here.start;
    // Anslagstavlan: två olika jobb. Det bättre betalda låses upp av en god gissning.
    const playable = k => {
      const ready = { quote: this.extra.quotes.length, ear: this.extra.clips.length, rumor: this.extra.myths.length };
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
    this.drawStatus();
    this.show(this.place(), node('p', 'quiz-verdict', points === 3 ? ui('resa.right', { n: points }) : points ? ui('resa.near', { n: points }) : ui('resa.wrong')),
      node('p', 'intro-funfact', `${t(this.here.title)}: ${formatEventTime(this.here)}`),
      this.button(ui('resa.intoTown'), null, () => this.town()));
  }

  /** Stadsskärmen: man väljer själv vart man går. */
  town() {
    this.drawStatus();
    const hub = node('div', 'resa-hub');
    for (const [icon, key, open] of [['📰', 'resa.board', () => this.board()], ['🛒', 'resa.bazaar', () => this.bazaar()], ['⏳', 'resa.machine', () => this.machine()]]) {
      const b = this.button(`${icon} ${ui(key)}`, null, open);
      hub.append(b);
    }
    this.show(this.place(), node('p', 'intro-text', ui('resa.townText')), hub);
  }

  back() {
    return this.button(ui('resa.backToTown'), null, () => this.town());
  }

  /** Anslagstavlan: två jobb, men vilket småspel som gömmer sig bakom får man inte veta. */
  board() {
    const list = node('div', 'intro-choices');
    for (const offer of this.stop.jobs) {
      const b = this.button(ui(`resa.theme.${offer.theme}`), offer.locked ? ui('resa.locked') : offer.bonus ? ui('resa.betterPay', { n: offer.bonus }) : ui(`resa.brief.${offer.theme}`),
        () => this.briefing(offer));
      b.disabled = !!offer.locked || this.stop.done;
      list.append(b);
    }
    this.show(...[this.place(), node('p', 'resa-job', ui('resa.board')), this.stop.done ? node('p', 'intro-text', ui('resa.boardDone')) : null, list, this.back()].filter(Boolean));
  }

  heading(extra) {
    return [this.place(), node('p', 'resa-job', [ui(`resa.theme.${this.job.theme}`), extra].filter(Boolean).join(' · '))];
  }

  briefing(offer) {
    this.job = offer;
    this.stop.done = true;
    this.themes.push(offer.theme);
    this.games.push(offer.game);
    this.show(...[...this.heading(), node('p', 'intro-text', ui(`resa.brief.${offer.theme}`)),
      node('h3', 'resa-label', t(this.here.title)), this.here.summary ? node('p', 'intro-funfact', t(this.here.summary)) : null,
      this.button(ui('resa.toJob'), null, () => this.askOrder())].filter(Boolean));
  }

  askOrder() {
    const q = beforeAfter(this.stops, this.here);
    if (!q) return this.prepare();
    const options = node('div', 'intro-choices');
    for (const before of [true, false]) {
      options.append(this.button(ui(before ? 'resa.before' : 'resa.after'), null, () => {
        const right = before === q.before;
        if (right) this.coins++;
        this.drawStatus();
        this.show(...this.heading(), node('p', 'quiz-verdict', right ? ui('resa.right', { n: 1 }) : ui('resa.wrong')),
          node('p', 'intro-funfact', `${t(q.other.title)}: ${formatEventTime(q.other)}`), this.button(ui('resa.continue'), null, () => this.prepare()));
      }));
    }
    this.show(...this.heading(), node('p', 'intro-text', ui('resa.beforeAfter', { other: t(q.other.title), title: t(this.here.title) })), options);
  }

  /** Före småspelet: försäkringen ger lön även om det går fel. */
  prepare() {
    const { insurancePrice: price, insurancePay: pay } = this.config;
    const insure = this.button(ui('resa.insure', { n: price, pay }), null, () => { this.coins -= price; this.drawStatus(); this.play(true); });
    insure.disabled = this.coins < price;
    this.show(...this.heading(), node('p', 'intro-text', ui('resa.ready', { game: ui(`resa.game.${this.job.game}`) })),
      this.button(ui('resa.play'), null, () => this.play(false)), insure);
  }

  play(insured) {
    const here = this.here;
    const { turn } = this;
    const game = playGame(this.job.game, {
      here, stops: this.stops, ...this.extra, config: this.config, data: this.data,
      button: (...args) => this.button(...args),
      credit: e => {
        const p = node('p', 'resa-credit');
        p.innerHTML = imageCredit(e, this.data.srcById, false); // imageCredit escapar texten
        return p;
      },
      done: result => { if (this.turn === turn) this.finish(result, insured); },
    });
    this.show(...this.heading(ui(`resa.game.${game.kind}`)), game.el);
  }

  /** Efter småspelet: lönen, en del till tidsmaskinen när det gick bra, facit, bilden och källorna. */
  finish({ points, facit, events }, insured) {
    const { theme, bonus: offerBonus } = this.job;
    const certified = hasCertificate(this.config, this.wins, theme);
    const bonus = points ? offerBonus + (certified ? this.config.certificateBonus : 0) : 0;
    const pay = points ? points + bonus : insured ? this.config.insurancePay : 0;
    if (points) {
      this.wins[theme] = (this.wins[theme] ?? 0) + 1;
      this.parts++;
    }
    this.coins += pay;
    this.drawStatus();
    const verdict = node('p', 'quiz-verdict', points === 3 ? ui('resa.right', { n: pay })
      : points ? ui('resa.near', { n: pay }) : pay ? ui('resa.insured', { n: pay }) : ui('resa.wrong'));
    const lines = [];
    if (points) lines.push(node('p', 'resa-job', ui('resa.newPart', { n: this.parts, goal: this.config.partsNeeded })));
    if (points && !certified && hasCertificate(this.config, this.wins, theme)) {
      lines.push(node('p', 'resa-job', ui('resa.newCertificate', { role: ui(`resa.theme.${theme}`), n: this.config.certificateBonus })));
    }
    const list = node('ul', 'resa-facit');
    for (const line of facit) list.append(node('li', null, line));
    const about = node('div', 'resa-about');
    about.innerHTML = figure(this.here, this.data.srcById); // samma bild, bildtext och kredit som i faktarutan
    const sources = node('div', 'resa-sources');
    this.drawSources(sources, [this.here, ...events]);
    this.show(verdict, ...lines, list, this.back(), about, sources);
  }

  /** Marknaden: köp, sälj, gräv ned en tidskapsel och gräv upp den i en senare tid. */
  bazaar() {
    const place = regionOf(this.here);
    const { offer } = this.stop;
    const box = node('div', 'intro-choices resa-market');
    const trade = (label, meta, stub, disabled, act) => {
      const b = this.button(label, meta, () => { act(); this.bazaar(); }, stub);
      b.disabled = disabled;
      box.append(b);
    };
    const { capsule } = this;
    if (capsule && capsule.region === place && this.here.start >= capsule.year + this.config.capsuleYears) {
      const worth = capsule.paid * this.config.capsuleFactor;
      trade(ui('resa.digUp', { item: ui(`resa.item.${capsule.item}`) }), null, `+${worth}`, false, () => { this.coins += worth; this.capsule = null; });
    }
    if (offer) {
      const price = this.prices[offer][place];
      const full = this.bag.length >= this.config.bagSize;
      trade(ui('resa.buy', { item: ui(`resa.item.${offer}`) }), full ? ui('resa.bagFull') : null, `−${price}`,
        full || this.coins < price, () => { this.coins -= price; this.bag.push({ item: offer, paid: price }); this.stop.offer = null; });
    }
    this.bag.forEach((thing, i) => {
      const price = this.prices[thing.item][place];
      trade(ui('resa.sell', { item: ui(`resa.item.${thing.item}`) }), ui('resa.paid', { n: thing.paid }), `+${price}`,
        false, () => { this.coins += price; this.bag.splice(i, 1); });
      if (!this.capsule) {
        trade(ui('resa.bury', { item: ui(`resa.item.${thing.item}`) }), ui('resa.buryHint'), '⛏', false,
          () => { this.capsule = { ...thing, region: place, year: this.here.start }; this.bag.splice(i, 1); });
      }
    });
    this.drawStatus();
    this.show(this.place(), node('p', 'resa-job', ui('resa.market', { n: this.bag.length, max: this.config.bagSize })), box, this.back());
  }

  /** Tidsmaskinen: biljetter, hemresan när delarna räcker, annars ett extrajobb om mynten är slut. */
  machine() {
    const out = [this.place(), node('p', 'resa-job', ui('resa.machine'))];
    if (this.parts >= this.config.partsNeeded) out.push(this.button(ui('resa.home'), null, () => this.finale()));
    const list = this.stop.tickets.filter(d => d.cost <= this.coins);
    if (list.length) {
      out.push(node('p', 'intro-text', ui('resa.next')));
      const box = node('div', 'intro-choices');
      for (const d of list) {
        const e = d.event;
        const meta = [ui(`region.${regionOf(e)}`), ui('resa.cost', { n: d.cost }), d.together ? ui('resa.together') : null];
        box.append(this.button(t(e.place), meta.filter(Boolean).join(' · '), () => this.lodging(d), `−${d.cost}`));
      }
      out.push(box);
    } else if (this.stop.done) {
      out.push(this.button(ui('resa.extraJob'), ui('resa.broke'), () => { this.stop.done = false; this.hops++; this.board(); }));
    } else {
      out.push(node('p', 'intro-text', ui('resa.broke')));
    }
    out.push(this.back());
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
    this.show(node('p', 'resa-job', ui('resa.finale')), node('p', 'intro-text', ui('resa.orderTask')), options);
  }

  /** Hemma: poängen, topplistan och loggboken med resan i tidsordning. */
  summary(finale) {
    const stamps = passport(this.config, this.visited);
    const score = tripScore({ parts: this.parts, guessed: this.guessed, finale, coins: this.coins, stamps: stamps.regions.size + stamps.ages.size, hops: this.hops });
    this.saveTop({ score, date: new Date().toISOString().slice(0, 10) });
    this.timeline.year = NOW;
    const log = node('ol', 'resa-facit');
    for (const e of [...new Set(this.visited)].sort((a, b) => a.start - b.start)) log.append(node('li', null, `${formatEventTime(e)}: ${t(e.title)} (${t(e.place)})`));
    this.show(node('p', 'quiz-verdict', ui('resa.won', { n: this.coins })), node('p', 'resa-year', ui('resa.score', { n: score })),
      this.button(ui('resa.again'), null, () => this.intro()), ...this.topList(), node('p', 'resa-job', ui('resa.logbook')), log);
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
    for (const x of top) list.append(node('li', null, `${x.score} · ${x.date}`));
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
