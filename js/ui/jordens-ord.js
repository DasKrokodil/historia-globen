// "Vad betyder orden?" (#4677): förklarar namnen på jordens tidsåldrar i den låga panelen (js/ui/jordens-reglage.js). Först de enheter tiden
// ligger i (eon, era, period), sedan de andra namnen på skalan. Texterna kommer ur data/geologi-forklaringar.json, nivå och årtal ur
// data/geologi.json (ICS). Rutan ligger överst i panelen, så att skalan och knapparna står kvar under den och går att använda samtidigt.
import { ui } from '../i18n.js';
import { t } from '../model.js';

const num = ma => new Intl.NumberFormat(globalThis.document?.documentElement?.lang || 'sv', { maximumFractionDigits: ma >= 100 ? 0 : 1 }).format(ma);

/** Enhetens spann som text: "cirka 252–66 miljoner år sedan", eller till i dag. Högst en decimal (beslut 2026-11-14, punkt 9). */
export function spanText(unit) {
  const from = num(unit.oldest.ma), to = unit.youngest.ma;
  return to === 0 ? ui('geo.words.spanNow', { from }) : ui('geo.words.span', { from, to: num(to) });
}

/** Enheterna som förklaras: de tiden ligger i, och de andra på skalan som visas, var och en en gång. */
export function wordUnits(scale, now, view) {
  const ids = new Set(now.map(u => u.id));
  return { now, others: view.children.filter(c => !ids.has(c.id)).map(c => scale.units.find(u => u.id === c.id)) };
}

export class GeologicWords {
  /** @param {{ words: object, version: string, openSources?: (ids: string[]) => void }} o words: units i data/geologi-forklaringar.json */
  constructor({ words, version, openSources = null }) {
    this.words = words;
    this.btn = el('button', 'geo-step geo-words-btn', '?');
    this.btn.type = 'button';
    this.btn.title = ui('geo.words.open');
    this.btn.setAttribute('aria-label', ui('geo.words.open'));
    this.btn.setAttribute('aria-expanded', 'false');
    this.btn.setAttribute('aria-controls', 'geo-words');
    this.btn.addEventListener('click', () => (this.box.hidden ? this.open() : this.close()));
    this.box = el('section', 'geo-words');
    this.box.id = 'geo-words';
    this.box.hidden = true;
    this.box.setAttribute('aria-label', ui('geo.words.open'));
    const head = el('div', 'geo-words-head');
    this.title = el('h2', 'geo-words-title', ui('geo.words.open'));
    this.title.tabIndex = -1;
    const close = el('button', 'geo-step', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', ui('common.close'));
    close.addEventListener('click', () => this.close());
    head.append(this.title, close);
    this.list = el('div', 'geo-words-list');
    this.list.tabIndex = 0; // listan rullar: med tangentbordet också
    this.list.setAttribute('role', 'group');
    this.list.setAttribute('aria-label', ui('geo.words.list'));
    this.nowList = el('dl');
    this.otherHead = el('h3', '', ui('geo.words.others'));
    this.otherList = el('dl');
    this.list.append(this.nowList, this.otherHead, this.otherList, el('p', '', ui('geo.words.intro', { version })));
    if (openSources) {
      const src = el('button', 'geo-step geo-words-src', ui('top.sources'));
      src.type = 'button';
      src.addEventListener('click', () => openSources(this.sources()));
      this.list.append(src);
    }
    this.box.append(head, this.list);
    for (const e of [this.box, this.btn]) e.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !this.box.hidden) { ev.stopPropagation(); this.close(); } });
  }

  open() {
    this.box.hidden = false;
    this.btn.setAttribute('aria-expanded', 'true');
    this.list.scrollTop = 0;
    this.title.focus({ preventScroll: true });
  }

  close() {
    this.box.hidden = true;
    this.btn.setAttribute('aria-expanded', 'false');
    this.btn.focus({ preventScroll: true });
  }

  /** Källorna till de förklaringar som visas, och tidsskalans egna. */
  sources() {
    const { now, others } = this.shown;
    return [...new Set([...now, ...others].flatMap(u => [...(this.words[u.id]?.sources ?? []), ...u.sources]))];
  }

  /** Ritar om när tiden har bytt enhet eller skalan nivå; annars står texten (och läsarens plats i den) kvar. */
  sync(scale, now, view) {
    const key = [view.id, ...now.map(u => u.id)].join();
    if (key === this.key) return;
    this.key = key;
    this.shown = wordUnits(scale, now, view);
    this.nowList.replaceChildren(...this.shown.now.flatMap(u => this._row(u)));
    this.otherList.replaceChildren(...this.shown.others.flatMap(u => this._row(u)));
    this.otherHead.hidden = !this.shown.others.length;
  }

  /** Förklaringen som en rad, för den som håller muspekaren över ett namn. */
  hint(unit) {
    const w = this.words[unit.id];
    return [`${t(unit.name)} (${ui(`geo.level.${unit.level}`)}), ${spanText(unit)}.`, w ? t(w.text) : ''].join(' ').trim();
  }

  _row(unit) {
    const dt = el('dt');
    dt.append(el('strong', '', t(unit.name)), ' ', el('span', '', `${ui(`geo.level.${unit.level}`)} · ${spanText(unit)}`));
    const w = this.words[unit.id];
    return w ? [dt, el('dd', '', t(w.text))] : [dt];
  }
}

function el(tag, cls = '', text = null) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
