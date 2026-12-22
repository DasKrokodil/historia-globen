// Tidsresenären (#472): prototypen av tidsresenärsspelet. En ruta ovanpå globen: landa, gör ett jobb, välj nästa hopp.
// Reglerna finns i js/resa-rules.js, värdena och resmålen i data/resa.json. Inget sparas.
import { t, isVisibleReview, needDetails, loadResa, loadMisconceptions, loadQuotes, REGIONS } from '../model.js';
import { ui } from '../i18n.js';
import { figure, imageCredit } from './panel.js';
import { stopsOf, destinations, passport, regionOf, pickGame, canPlay, GAMES } from '../resa-rules.js';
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
      this.energy = this.config.startEnergy;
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
    for (let i = 0; i < Math.max(this.energy, this.config.startEnergy); i++) meter.append(node('span', i < this.energy ? 'is-full' : ''));
    const book = node('div', 'resa-passport');
    book.append(node('p', 'resa-passport-title', ui('resa.passport')),
      ...row(REGIONS, stamps.regions, r => ui(`region.${r}`), this.config.goal.regions),
      ...row(ages.map(a => a.id), stamps.ages, id => ui(AGE_KEY[id]), this.config.goal.ages));
    this.status.replaceChildren(node('p', 'resa-energy', ui('resa.energy', { n: this.energy })), meter);
    this.book.replaceChildren(book);
  }

  /** Landar vid en händelse: globen vrids dit och ett jobb lottas. Året ställs först efter jobbet så att det inte avslöjas. */
  async arrive(here) {
    this.here = here;
    this.visited.push(here);
    const [lon, lat] = here.location.coordinates;
    this.globe.flyTo(lat, lon);
    this.drawStatus();
    this.body.replaceChildren();
    const audio = this.config.audioEvents.map(id => this.data.byId[id]).filter(e => e && isVisibleReview(e.review));
    try { await needDetails([...this.stops, ...audio]); } catch { /* utan detaljer: inga bilder eller ljud */ }
    let quotes = [];
    try { [quotes] = await Promise.all([loadQuotes(), loadMisconceptions()]); } catch { /* utan citaten lottas de inte */ }
    if (this.here !== here) return;
    const extra = {
      quotes: quotes.filter(q => isVisibleReview(q.review) && q.original.lang !== 'en'),
      clips: audio.flatMap(e => (e.audio ?? []).filter(c => !c.reconstructed).map(c => ({ ...c, event: e }))),
      myths: this.data.misconceptions ?? [],
    };
    const ready = { quote: extra.quotes.length, ear: extra.clips.length, rumor: extra.myths.length };
    const kind = pickGame(this.games, GAMES.filter(k => (k in ready ? ready[k] : canPlay(this.config, this.stops, here, k))));
    this.games.push(kind);
    // Vid samtidighetsjobbet visas platsens år; annars i år, så att förra platsens år inte ger en ledtråd
    this.timeline.year = kind === 'meanwhile' ? here.start : new Date().getFullYear();
    const game = playGame(kind, {
      here, stops: this.stops, ...extra, config: this.config, data: this.data, turn: this.visited.length,
      button: (...args) => this.button(...args),
      credit: e => {
        const p = node('p', 'resa-credit');
        p.innerHTML = imageCredit(e, this.data.srcById, false); // imageCredit escapar texten
        return p;
      },
      done: result => { if (this.here === here) this.finish(result); },
    });
    const card = game.postcard ? this.postcard(here) : null;
    this.show(...[node('p', 'resa-place', ui('resa.arrived', { place: t(here.place) })),
      node('p', 'resa-job', ui(`resa.game.${game.kind}`)), card, game.el].filter(Boolean));
  }

  /** Efter jobbet: energin, facit, nästa hopp, bilden och källorna. */
  finish({ points, facit, events }) {
    this.energy += points;
    this.timeline.year = this.here.start;
    this.drawStatus();
    const verdict = node('p', 'quiz-verdict', points === 3 ? ui('resa.right', { n: points })
      : points ? ui('resa.near', { n: points }) : ui('resa.wrong', { answer: '' }).replace(/[\s:]+$/, ''));
    const list = node('ul', 'resa-facit');
    for (const line of facit) list.append(node('li', null, line));
    const about = node('div', 'resa-about');
    about.innerHTML = figure(this.here, this.data.srcById); // samma bild, bildtext och kredit som i faktarutan
    const sources = node('div', 'resa-sources');
    this.drawSources(sources, events);
    this.show(verdict, list, ...this.choices(), about, sources);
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

  /** Nästa hopp: hemresan när passet är fullt, annars resmål man har råd med, annars hjälp hem. */
  choices() {
    const out = [];
    if (passport(this.config, this.visited).full) {
      out.push(this.button(ui('resa.home'), null, () => this.end('resa.won')));
    }
    const list = destinations(this.config, this.stops, this.visited, this.here).filter(d => d.cost <= this.energy);
    if (list.length) {
      out.push(node('p', 'intro-text', ui('resa.next')));
      const box = node('div', 'intro-choices');
      for (const d of list) {
        const e = d.event;
        const meta = [ui(`region.${regionOf(e)}`), ui('resa.cost', { n: d.cost }), d.together ? ui('resa.together') : null];
        box.append(this.button(t(e.place), meta.filter(Boolean).join(' · '), () => { this.energy -= d.cost; this.arrive(e); }, `−${d.cost}`));
      }
      out.push(box);
    } else if (!out.length) {
      out.push(this.button(ui('resa.again'), ui('resa.lost'), () => this.intro()));
    }
    return out;
  }

  end(key) {
    this.show(node('p', 'quiz-verdict', ui(key, { n: this.energy })), this.button(ui('resa.again'), null, () => this.intro()));
  }
}
