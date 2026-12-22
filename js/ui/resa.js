// Tidsresenären (#472): prototypen av tidsresenärsspelet. En ruta ovanpå globen: landa, gör ett jobb, välj nästa hopp.
// Reglerna finns i js/resa-rules.js, värdena och resmålen i data/resa.json. Inget sparas.
import { t, formatEventTime, isVisibleReview, needDetails, loadResa } from '../model.js';
import { ui } from '../i18n.js';
import { stopsOf, destinations, job, reward, passport, ageOf, regionOf } from '../resa-rules.js';

const AGE_KEY = { early: 'resa.ageEarly', middle: 'resa.ageMiddle', late: 'resa.ageLate' };

const node = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
};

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
    this.body = node('div', 'resa-body');
    this.body.setAttribute('aria-live', 'polite');
    this.root.append(head, this.status, this.body);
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

  button(label, meta, onClick) {
    const b = node('button', 'intro-choice quiz-option');
    b.type = 'button';
    b.append(node('span', 'quiz-option-title', label));
    if (meta) b.append(node('span', 'quiz-option-time', meta));
    b.addEventListener('click', onClick);
    return b;
  }

  show(...children) {
    this.body.replaceChildren(...children);
    this.root.scrollTop = 0;
    this.body.querySelector('button')?.focus({ preventScroll: true });
  }

  intro() {
    this.status.replaceChildren();
    const { goal } = this.config;
    this.show(node('p', 'intro-text', ui('resa.intro', goal)), this.button(ui('resa.start'), null, () => {
      this.energy = this.config.startEnergy;
      this.visited = [];
      this.arrive(this.stops[Math.floor(Math.random() * this.stops.length)]);
    }));
  }

  drawStatus() {
    const { goal } = this.config;
    const stamps = passport(this.config, this.visited);
    const ages = this.config.ages.filter(a => stamps.ages.has(a.id)).map(a => ui(AGE_KEY[a.id]));
    this.status.replaceChildren(
      node('p', 'resa-energy', ui('resa.energy', { n: this.energy })),
      node('p', 'resa-stamps', `${ui('resa.passport')}: ${ui('resa.stampNeeded', { n: stamps.regions.size, goal: goal.regions })} 🌍 · ${ui('resa.stampNeeded', { n: stamps.ages.size, goal: goal.ages })} ⌛`),
      node('p', 'resa-stamps', [...[...stamps.regions].map(r => ui(`region.${r}`)), ...ages].join(' · ')),
    );
  }

  /** Landar vid en händelse: globen vrids dit, men året ställs först efter svaret så att det inte avslöjas. */
  arrive(here) {
    this.here = here;
    this.visited.push(here);
    const [lon, lat] = here.location.coordinates;
    this.globe.flyTo(lat, lon);
    const q = job(this.config, this.stops, here, this.visited.length);
    if (q.kind === 'meanwhile') this.timeline.year = here.start;
    this.drawStatus();
    const vars = { title: t(here.title), time: formatEventTime(here) };
    const options = node('div', 'intro-choices');
    for (const e of q.options) {
      options.append(this.button(q.kind === 'when' ? formatEventTime(e) : t(e.title), null, () => this.answer(q, e)));
    }
    this.show(node('p', 'intro-event-label', ui('resa.arrived', { place: t(here.place) })),
      node('p', 'intro-text', ui(q.kind === 'when' ? 'resa.jobWhen' : 'resa.jobMeanwhile', vars)), options);
  }

  answer(q, choice) {
    const n = reward(q, choice);
    this.energy += n;
    this.timeline.year = this.here.start;
    this.drawStatus();
    const answer = q.kind === 'when' ? formatEventTime(q.answer) : `${t(q.answer.title)} (${formatEventTime(q.answer)})`;
    const verdict = node('p', 'quiz-verdict', n === 3 ? ui('resa.right', { n }) : n ? ui('resa.near', { n }) : ui('resa.wrong', { answer }));
    const fact = node('p', 'intro-funfact', `${t(this.here.title)}: ${formatEventTime(this.here)}`
      + (q.kind === 'meanwhile' ? ` · ${answer}` : ''));
    const sources = node('div', 'resa-sources');
    this.drawSources(sources, q.kind === 'meanwhile' ? [this.here, q.answer] : [this.here]);
    this.show(verdict, fact, ...this.choices(), sources);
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
        box.append(this.button(t(e.place), meta.filter(Boolean).join(' · '), () => { this.energy -= d.cost; this.arrive(e); }));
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
