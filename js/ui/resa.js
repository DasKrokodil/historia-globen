// Tidsresenären (#472): prototypen av tidsresenärsspelet. En ruta ovanpå globen: landa, gör ett jobb, välj nästa hopp.
// Reglerna finns i js/resa-rules.js, värdena och resmålen i data/resa.json. Inget sparas.
import { t, formatEventTime, isVisibleReview, needDetails, loadResa, loadMisconceptions, loadQuotes, REGIONS } from '../model.js';
import { ui } from '../i18n.js';
import { figure, imageCredit } from './panel.js';
import { stopsOf, destinations, passport, regionOf, canPlay, job, reward, pickJob, beforeAfter, makePrices, offerIn, hasCertificate } from '../resa-rules.js';
import { node } from './resa-dom.js';
import { playGame } from './resa-games.js';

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
      this.arrive(this.stops[Math.floor(Math.random() * this.stops.length)]);
    }));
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
      const head = node('p', 'resa-count', ui('resa.stampNeeded', { n: got.size, goal }));
      return [head, list];
    };
    const meter = node('div', 'resa-meter');
    meter.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < Math.min(this.coins, 30); i++) meter.append(node('span', 'is-full'));
    const book = node('div', 'resa-passport');
    book.append(node('p', 'resa-passport-title', ui('resa.passport')),
      ...row(REGIONS, stamps.regions, r => ui(`region.${r}`), this.config.goal.regions),
      ...row(ages.map(a => a.id), stamps.ages, id => ui(AGE_KEY[id]), this.config.goal.ages));
    this.status.replaceChildren(node('p', 'resa-energy', ui('resa.coins', { n: this.coins })), meter);
    const certificates = this.config.themes.filter(theme => hasCertificate(this.config, this.wins, theme.id));
    if (certificates.length) book.append(node('p', 'resa-count', `${ui('resa.certificates')}: ${certificates.map(theme => ui(`resa.theme.${theme.id}`)).join(', ')}`));
    this.book.replaceChildren(book);
  }

  /** Landar vid en händelse: globen vrids dit och ett temajobb lottas. */
  async arrive(here) {
    this.here = here;
    this.visited.push(here);
    const [lon, lat] = here.location.coordinates;
    this.globe.flyTo(lat, lon);
    await this.work();
  }

  /** Ett temajobb på platsen: briefing, två frågor och ett småspel. Används också för extrajobbet. */
  async work() {
    const here = this.here;
    const turn = this.turn = (this.turn ?? 0) + 1;
    // Året ställs till i år tills tiden är gissad, så att tidslinjen inte avslöjar svaret
    this.timeline.year = new Date().getFullYear();
    this.drawStatus();
    this.body.replaceChildren();
    const audio = this.config.audioEvents.map(id => this.data.byId[id]).filter(e => e && isVisibleReview(e.review));
    try { await needDetails([...this.stops, ...audio]); } catch { /* utan detaljer: ingen briefing, bild eller ljud */ }
    let quotes = [];
    try { [quotes] = await Promise.all([loadQuotes(), loadMisconceptions()]); } catch { /* utan citaten lottas de inte */ }
    if (this.turn !== turn) return;
    const extra = {
      quotes: quotes.filter(q => isVisibleReview(q.review) && q.original.lang !== 'en'),
      clips: audio.flatMap(e => (e.audio ?? []).filter(c => !c.reconstructed).map(c => ({ ...c, event: e }))),
      myths: this.data.misconceptions ?? [],
    };
    const ready = { quote: extra.quotes.length, ear: extra.clips.length, rumor: extra.myths.length };
    const chosen = pickJob(this.config.themes, this.themes, this.games, k => (k in ready ? ready[k] > 0 : canPlay(this.config, this.stops, here, k)));
    this.themes.push(chosen.theme);
    this.games.push(chosen.game);
    this.job = { ...chosen, extra, turn };
    this.briefing();
  }

  heading(extra) {
    return [node('p', 'resa-place', ui('resa.arrived', { place: t(this.here.place) })),
      node('p', 'resa-job', [ui(`resa.theme.${this.job.theme}`), extra].filter(Boolean).join(' · '))];
  }

  briefing() {
    this.show(...[...this.heading(), node('p', 'intro-text', ui(`resa.brief.${this.job.theme}`)), this.postcard(this.here),
      node('h3', 'resa-label', t(this.here.title)), this.here.summary ? node('p', 'intro-funfact', t(this.here.summary)) : null,
      this.button(ui('resa.toJob'), null, () => this.askWhen())].filter(Boolean));
  }

  /** En fråga med valfri ledtråd: den tar bort ett felaktigt svar. */
  ask(text, choices, onPick) {
    const options = node('div', 'intro-choices');
    const buttons = choices.map(c => {
      const b = this.button(c.label, null, () => onPick(c));
      b.dataset.right = c.right ? 'yes' : '';
      options.append(b);
      return b;
    });
    const clue = this.button(ui('resa.clue', { n: this.config.cluePrice }), null, () => {
      const wrong = buttons.filter(b => !b.dataset.right && !b.disabled);
      if (wrong.length < 2 || this.coins < this.config.cluePrice) return;
      this.coins -= this.config.cluePrice;
      wrong[Math.floor(Math.random() * wrong.length)].disabled = true;
      clue.disabled = true;
      this.drawStatus();
    });
    clue.disabled = choices.length < 3 || this.coins < this.config.cluePrice;
    this.show(...this.heading(), node('p', 'intro-text', text), options, ...(choices.length < 3 ? [] : [clue]));
  }

  /** Facit för en fråga, och vidare. */
  feedback(pay, facit, onward) {
    this.coins += pay;
    this.drawStatus();
    this.show(...this.heading(), node('p', 'quiz-verdict', pay ? ui('resa.right', { n: pay }) : ui('resa.wrong')),
      node('p', 'intro-funfact', facit), this.button(ui('resa.continue'), null, onward));
  }

  askWhen() {
    const q = job(this.config, this.stops, this.here, 2);
    this.ask(ui('resa.jobWhen', { title: t(this.here.title) }),
      q.options.map(e => ({ label: formatEventTime(e), right: e === q.answer, event: e })), c => {
        this.timeline.year = this.here.start;
        this.feedback(reward(q, c.event) === 3 ? 1 : 0, `${t(this.here.title)}: ${formatEventTime(this.here)}`, () => this.askOrder());
      });
  }

  askOrder() {
    const q = beforeAfter(this.stops, this.here);
    if (!q) return this.prepare();
    this.ask(ui('resa.beforeAfter', { other: t(q.other.title), title: t(this.here.title) }),
      [true, false].map(before => ({ label: ui(before ? 'resa.before' : 'resa.after'), right: before === q.before })),
      c => this.feedback(c.right ? 1 : 0, `${t(q.other.title)}: ${formatEventTime(q.other)}`, () => this.prepare()));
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
    const { game: kind, extra, turn } = this.job;
    // Vid samtidighetsspelet behövs platsens år
    this.timeline.year = here.start;
    const game = playGame(kind, {
      here, stops: this.stops, ...extra, config: this.config, data: this.data,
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

  /** Efter småspelet: lönen (med påslag för yrkesintyg), facit, marknaden, nästa hopp, bilden och källorna. */
  finish({ points, facit, events }, insured) {
    const { theme } = this.job;
    const certified = hasCertificate(this.config, this.wins, theme);
    const bonus = points && certified ? this.config.certificateBonus : 0;
    const pay = points ? points + bonus : insured ? this.config.insurancePay : 0;
    if (points) this.wins[theme] = (this.wins[theme] ?? 0) + 1;
    this.coins += pay;
    this.timeline.year = this.here.start;
    this.drawStatus();
    const verdict = node('p', 'quiz-verdict', points === 3 ? ui('resa.right', { n: pay })
      : points ? ui('resa.near', { n: pay }) : pay ? ui('resa.insured', { n: pay }) : ui('resa.wrong'));
    const earned = points && !certified && hasCertificate(this.config, this.wins, theme)
      ? node('p', 'resa-job', ui('resa.newCertificate', { role: ui(`resa.theme.${theme}`), n: this.config.certificateBonus })) : null;
    const list = node('ul', 'resa-facit');
    for (const line of facit) list.append(node('li', null, line));
    const about = node('div', 'resa-about');
    about.innerHTML = figure(this.here, this.data.srcById); // samma bild, bildtext och kredit som i faktarutan
    const sources = node('div', 'resa-sources');
    this.drawSources(sources, [this.here, ...events]);
    // Resmålen och marknadens vara lottas en gång per landning, så att ett köp inte byter biljetterna
    this.stop = {
      tickets: destinations(this.config, this.stops, this.visited, this.here),
      offer: offerIn(this.prices, regionOf(this.here)),
      after: node('div'),
    };
    this.drawAfter();
    this.show(...[verdict, earned, list, this.stop.after, about, sources].filter(Boolean));
  }

  drawAfter() {
    this.stop.after.replaceChildren(...this.market(), ...this.choices());
  }

  /** Marknaden: köp dagens souvenir här och sälj den där den är mer värd. */
  market() {
    const place = regionOf(this.here);
    const { offer } = this.stop;
    const box = node('div', 'intro-choices resa-market');
    const trade = (label, meta, stub, disabled, act) => {
      const b = this.button(label, meta, () => {
        act();
        this.drawStatus();
        this.drawAfter();
        this.stop.after.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
      }, stub);
      b.disabled = disabled;
      box.append(b);
    };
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
    });
    return box.children.length ? [node('p', 'resa-job', ui('resa.market', { n: this.bag.length, max: this.config.bagSize })), box] : [];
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

  /** Nästa hopp: hemresan när passet är fullt, biljetter man har råd med, annars ett extrajobb. */
  choices() {
    const out = [];
    if (passport(this.config, this.visited).full) out.push(this.button(ui('resa.home'), null, () => this.end('resa.won')));
    const list = this.stop.tickets.filter(d => d.cost <= this.coins);
    if (list.length) {
      out.push(node('p', 'intro-text', ui('resa.next')));
      const box = node('div', 'intro-choices');
      for (const d of list) {
        const e = d.event;
        const meta = [ui(`region.${regionOf(e)}`), ui('resa.cost', { n: d.cost }), d.together ? ui('resa.together') : null];
        box.append(this.button(t(e.place), meta.filter(Boolean).join(' · '), () => { this.coins -= d.cost; this.arrive(e); }, `−${d.cost}`));
      }
      out.push(box);
    } else {
      out.push(this.button(ui('resa.extraJob'), ui('resa.broke'), () => this.work()));
    }
    return out;
  }

  end(key) {
    this.show(node('p', 'quiz-verdict', ui(key, { n: this.coins })), this.button(ui('resa.again'), null, () => this.intro()));
  }
}
