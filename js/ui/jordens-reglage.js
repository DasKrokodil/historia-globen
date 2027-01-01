// Jordens tidsreglage (#3778, del 2 av #1516 och av #397): segmenterat reglage, tidsrad, stegknappar, uppspelning och fart för jordens läge.
// Komponenten ritar bara det skalposten (js/jordens-skala.js) och spelaren (js/jordens-spelare.js) ger; tiden ägs av tillståndet (`ma`).
// Den är avstängd för besökare: ingen kod monterar den förrän jordens läge slås på (GEOLOGIC_ENABLED i js/state.js, #3779). Människans
// Timeline rörs inte.
import { ui } from '../i18n.js';
import { formatMa, t } from '../model.js';
import { buildOverview } from './jordens-oversikt.js';
import { GeologicWords } from './jordens-ord.js';
import { stepAt, viewOf, viewPos, viewMa, keepView, placeLabels } from '../jordens-skala.js';

const RES = 1000; // reglagets upplösning: 6 segment på 1 000 lägen räcker för dragning; de små stegen tas med stegknapparna
const fmtNum = n => new Intl.NumberFormat(document.documentElement.lang || 'sv', { maximumFractionDigits: 1 }).format(n);

export class GeologicSlider {
  /**
   * @param {HTMLElement} root elementet som fylls (rör inget annat)
   * @param {import('../jordens-spelare.js').GeologicPlayer} player
   * @param {{ subscribe: Function }} store tillståndet; reglaget ritar om när `ma` eller `domain` ändras
   * @param {{ bigHost?: HTMLElement, compact?: boolean, words?: object }} [opts] words: förklaringarna av namnen, som GeologicWords tar dem (#4677); bigHost: huvudet, där den stora avläsningen och märkningen står
   */
  constructor(root, player, store, { bigHost = null, compact = false, words = null } = {}) {
    this.root = root;
    this.compact = compact; // provläget ?prova=jorden (#397): låg panel så att globen får plats; översiktsraden ligger i Om kartan
    root.classList.toggle('geo-compact', compact);
    this.viewId = null; // nivån som visas (#1517): null = hela jorden, annars en enhets id (eon, era eller period)
    this.view = viewOf(player.scale, null);
    this.player = player;
    this.scale = player.scale;
    this.store = store;
    root.classList.add('geo-slider');
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', ui('geo.label'));
    this.readout = el('p', 'geo-readout');
    this.readout.setAttribute('aria-live', 'polite');
    this.path = el('nav', 'geo-path');
    this.path.setAttribute('aria-label', ui('geo.crumbs.label'));
    this.big = bigHost ? el('p', 'geo-big') : null; // den stora avläsningen i huvudet (#1517); skärmläsaren läser den i readout
    if (this.big) { this.big.setAttribute('aria-hidden', 'true'); bigHost.append(this.big); }
    // Märkningen vid årtalet (#5208): står så länge globen visar en rekonstruerad karta, med streckad kant (inte bara färg)
    this.badge = bigHost ? el('p', 'geo-recon') : null;
    if (this.badge) bigHost.append(this.badge);
    this.ends = el('p', 'geo-ends');

    this.range = el('input', 'geo-range');
    Object.assign(this.range, { type: 'range', min: 0, max: RES, step: 1 });
    this.range.setAttribute('aria-label', ui('geo.label'));
    this.range.addEventListener('input', () => {
      this.player.pause();
      this.player.setMa(viewMa(this.scale, this.view, Number(this.range.value) / RES));
      this._sync();
    });
    // Ett tangenttryck ska alltid flytta tiden ett helt steg (reglagets egna steg är mindre än upplösningen och fastnar på samma tid)
    this.range.addEventListener('keydown', e => {
      const big = e.shiftKey || e.key === 'PageUp' || e.key === 'PageDown';
      const dir = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        this.player.pause();
        this.player.setMa(e.key === 'Home' ? this.view.oldest : this.view.youngest);
        return;
      }
      if (!dir) return;
      e.preventDefault();
      this.player.step(dir, stepAt(this.scale, this.player.ma) * (big ? 10 : 1));
    });
    this.segs = el('div', 'geo-segs');
    this.segs.setAttribute('aria-hidden', 'true');
    const track = el('div', 'geo-track');
    track.append(this.segs, this.range);

    this.back = this.scale.steps.map(n => this._stepButton(-1, n));
    this.fwd = [...this.scale.steps].reverse().map(n => this._stepButton(1, n));
    this.playBtn = el('button', 'geo-play');
    this.playBtn.type = 'button';
    this.playBtn.addEventListener('click', () => {
      // Står tiden i dag börjar uppspelningen om från nivåns början (hela jorden: från äldsta tiden, som spelaren själv gör)
      if (!this.player.playing && this.player.ma <= this.scale.youngest && this.viewId != null) this.player.setMa(this.view.oldest);
      this.player.toggle();
      this._sync();
    });
    const controls = this.controls = el('div', 'geo-controls');
    controls.append(...this.back, this.playBtn, ...this.fwd);

    this.speedLabel = el('label', 'geo-speed');
    this.speedSelect = el('select');
    this.speedSelect.addEventListener('change', () => { this.player.setSpeed(Number(this.speedSelect.value)); this._sync(); });
    this.speedLabel.append(el('span'), this.speedSelect);
    this.mapNote = el('p', 'geo-map');
    // Märkningen av kartan (#1518): står alltid, med streckad kant (inte bara färg). Den säger vad globen ritar: en forntida
    // karta (setBase, #51) med radens egen märkning ur data/bildlager.json, eller dagens kust när ingen forntida karta visas.
    this.mark = el('div', 'geo-mark');
    this.about = this._aboutBox();
    // Översiktsraden (#1519): hela jordens historia på en rad; ett drag där flyttar tiden (också före fanerozoikum, där kartan saknas)
    this.overview = buildOverview({ scale: this.scale, player, onJump: () => this._sync() });
    this.noMap = el('p', 'geo-nomap'); // förklaringen står synlig när ingen karta finns, inte bara i "Om kartan"

    this.about.firstChild.after(this.mapNote);
    if (compact) {
      // Låg panel (#4677): tidsskalan och knapparna syns; fart, tur och Om kartan ligger i raden under, som i smal skärm fälls ut med Mer.
      // Märkningen av kartan (modell, version, licens, rekonstruktion) står först i Om kartan i stället för på globen.
      this.names = el('div', 'geo-names');
      this.names.setAttribute('aria-hidden', 'true');
      track.prepend(this.names);
      new ResizeObserver(() => this._placeNames()).observe(track);
      this.more = el('div', 'geo-more');
      this.more.id = 'geo-more';
      this.more.append(this.speedLabel, this.about);
      this.moreBtn = el('button', 'geo-step geo-more-btn');
      this.moreBtn.type = 'button';
      this.moreBtn.textContent = ui('geo.more');
      this.moreBtn.setAttribute('aria-controls', this.more.id);
      this.moreBtn.setAttribute('aria-expanded', 'false');
      // Mer och Om kartan fäller ut innehåll i den rullande panelen: rulla så att det nya syns, annars hamnar Om kartan under kanten (#5260)
      const visaNytt = () => this.more.scrollIntoView({ block: 'nearest' });
      this.moreBtn.addEventListener('click', () => {
        const open = root.classList.toggle('geo-more-open');
        this.moreBtn.setAttribute('aria-expanded', String(open));
        if (open) visaNytt();
      });
      this.about.addEventListener('toggle', () => { if (this.about.open) visaNytt(); });
      controls.append(this.moreBtn);
      this.about.firstChild.after(this.mark, this.mapNote, this.ends, this.overview.root);
      this.words = words && new GeologicWords(words); // "Vad betyder orden?": knappen står efter nivåerna, rutan överst
      const levels = el('div', 'geo-levels');
      levels.append(this.path, ...(this.words ? [this.words.btn] : []));
      this.fieldHost = levels; // fältet för miljoner år (#5677) läggs sist i raden
      root.replaceChildren(this.readout, ...(this.words ? [this.words.box] : []), levels, track, controls, this.noMap, this.more);
    } else {
      controls.append(this.speedLabel);
      // Märkningen står i huvudet under den stora avläsningen (alltid synlig, även när panelen är hopfälld); stegraden om kartan ligger i "Om kartan"
      if (bigHost) bigHost.append(this.mark);
      root.replaceChildren(this.readout, this.path, track, this.ends, controls, this.noMap, ...(bigHost ? [] : [this.mark]), this.overview.root, this.about);
    }
    this._unsub = store.subscribe(({ type }) => { if (type === 'ma' || type === 'domain') this._sync(); });
    player.onChange = () => this._sync();
    this._sync();
  }

  _stepButton(direction, size) {
    const b = el('button', 'geo-step');
    b.type = 'button';
    b.dataset.step = String(direction * size);
    b.textContent = `${direction < 0 ? '−' : '+'}${fmtNum(size)}`;
    b.setAttribute('aria-label', ui(direction < 0 ? 'geo.back' : 'geo.forward', { n: fmtNum(size), unit: ui('geo.unit') }));
    b.addEventListener('click', () => { this.player.step(direction, size); this._sync(); });
    return b;
  }

  /** Väljer nivån som visas (en enhets id, eller null för hela jorden). Tiden flyttas in i nivån om den ligger utanför. */
  setView(id) {
    const view = viewOf(this.scale, id);
    this.player.pause();
    this.viewId = view.id;
    this.view = view;
    this.player.setLevel(view.speedLevel);
    const ma = this.player.ma;
    if (ma > view.oldest) this.player.setMa(view.oldest);
    else if (ma < view.youngest) this.player.setMa(view.youngest);
    this._sync();
  }

  /** Raden där turens startknapp läggs: bredvid farten i den låga panelen, annars bland knapparna. */
  get tourHost() { return this.more ?? this.controls; }

  _drawSegments() {
    const narrow = c => c.b - c.a;
    this.segs.replaceChildren(...this.view.children.map(c => {
      const d = el('div', 'geo-seg');
      d.style.width = `${(c.b - c.a) * 100}%`;
      d.title = t(this.scale.units.find(u => u.id === c.id).name);
      if (!this.compact) d.textContent = d.title;
      if (narrow(c) < 0.1) d.classList.add('geo-seg-narrow');
      else if (narrow(c) < 0.24) d.classList.add('geo-seg-mid');
      return d;
    }));
    this.segsFor = this.viewId;
    this._placeNames();
  }

  /** Den låga panelen: namnen i en egen rad över skalan, aldrig kapade. Ett namn får gå utanför sitt segment; ett som inte ryms alls utelämnas (placeLabels). */
  _placeNames() {
    if (!this.names) return;
    const width = this.names.clientWidth;
    const nodes = this.view.children.map(c => {
      const s = el('span');
      s.dataset.unit = c.id;
      s.textContent = t(this.scale.units.find(u => u.id === c.id).name);
      return s;
    });
    this.names.replaceChildren(...nodes);
    if (!width) return; // panelen är dold; ResizeObserver placerar namnen när den visas
    const at = placeLabels(this.view.children, nodes.map(n => n.offsetWidth), width);
    nodes.forEach((n, i) => { if (at[i] == null) n.remove(); else n.style.left = `${at[i]}px`; });
    this._markName();
  }

  _markName() {
    const ids = new Set(this.player.units.map(u => u.id));
    for (const n of this.names?.children ?? []) n.classList.toggle('geo-name-now', ids.has(n.dataset.unit));
  }

  /** Ritar om allt som beror på tiden: texten, reglagets läge, knapparnas läge, farten och kartraden. */
  _sync() {
    const p = this.player;
    const ma = p.ma, units = p.units;
    // Flyttas tiden ur nivån (ett steg över en gräns, en länk) följer nivån med till grannen på samma djup
    const keep = keepView(this.scale, this.viewId, ma);
    if (keep !== this.viewId) { this.viewId = keep; this.view = viewOf(this.scale, keep); }
    p.setLevel(this.view.speedLevel);
    if (this.segsFor !== this.viewId || !this.segs.firstChild) this._drawSegments();
    const text = formatMa(ma, units.at(-1)?.youngest?.margin ?? 0);
    this.readout.textContent = text;
    if (this.big) this.big.textContent = text;
    this.range.value = String(Math.round(viewPos(this.scale, this.view, ma) * RES));
    this.range.setAttribute('aria-valuetext', text);
    this._drawCrumbs(units);
    this.words?.sync(this.scale, units, this.view);
    this.ends.textContent = ui('geo.span', { from: formatMa(this.view.oldest), to: formatMa(this.view.youngest) });
    this.playBtn.textContent = ui(p.playing ? 'geo.pause' : 'geo.play');
    this.playBtn.setAttribute('aria-pressed', p.playing ? 'true' : 'false');
    for (const b of this.back) b.disabled = ma >= this.scale.oldest; // stegen går över nivåns gräns; vyn följer med till grannen (keepView)
    for (const b of this.fwd) b.disabled = ma <= this.scale.youngest;
    const speeds = this.scale.speeds[this.view.speedLevel];
    this.speedLabel.firstChild.textContent = ui('geo.speed');
    this.speedSelect.replaceChildren(...speeds.map(n => {
      const o = el('option');
      o.value = String(n);
      o.textContent = ui('geo.speedOption', { n: fmtNum(n), unit: ui('geo.unit') });
      o.selected = n === p.currentSpeed;
      return o;
    }));
    this._drawMark();
    this._markName();
    this.overview.sync(this.view);
    const map = p.mapStep;
    this.noMap.textContent = map ? '' : ui(this.compact ? 'geo.mark.today' : 'geo.map.none'); // låg panel: det viktigaste kort, skälet i Om kartan
    this.noMap.hidden = !!map;
    this.mapNote.textContent = !map ? (this.compact ? ui('geo.map.none') : '') : map.distance === 0 ? ui('geo.map.exact') : ui('geo.map.near', { ma: formatMa(map.ma) });
  }

  /** Kartan som globen ritar har bytts: { row, slice } ur data/bildlager.json, eller null för dagens kust. */
  setBase(shown) {
    this.base = shown;
    this._drawMark();
  }

  /** Mätraden i Om kartan (#1521), bara i provläget: antal kartbyten och tiden från byte till ritad bild, så att den går att läsa av i en telefon. */
  addSwap(ms) {
    const m = this.swaps ??= { n: 0, sum: 0, max: 0 };
    m.n++; m.sum += ms; m.max = Math.max(m.max, ms);
    if (!this.measure) this.about.append(this.measure = el('p', 'geo-measure'));
    this.measure.textContent = ui('geo.about.measure', { n: fmtNum(m.n), avg: fmtNum(Math.round(m.sum / m.n)), max: fmtNum(Math.round(m.max)) });
  }

  _drawMark() {
    const { base } = this;
    if (this.badge) this.badge.textContent = base ? ui('geo.recon.badge') : '';
    if (!base) { this.mark.textContent = ui('geo.mark.today'); return; }
    const title = el('strong'), what = el('p'), more = el('p');
    title.textContent = t(base.slice.title);
    what.append(title, ' · ', t(base.row.badge ?? base.row.name));
    more.textContent = t(base.row.label);
    this.mark.replaceChildren(what, more);
  }

  /** "Om kartan" (#1518): de tre nivåerna Fynd, Rekonstruktion och Omstritt som text, hur åldrar anges och var kustlinjerna kommer ifrån. */
  _aboutBox() {
    const box = el('details', 'geo-about');
    const sum = el('summary');
    sum.textContent = ui('facts.aboutMap');
    const list = el('ul');
    for (const key of ['geo.about.find', 'geo.about.recon', 'geo.about.disputed', 'geo.about.noFinds']) {
      const li = el('li');
      li.textContent = ui(key);
      list.append(li);
    }
    const dug = el('p'), dating = el('p'), source = el('p');
    dug.textContent = ui('geo.about.dug');
    dating.textContent = ui('geo.about.dating');
    source.textContent = ui('geo.about.source');
    box.append(sum, list, dug, dating, source);
    return box;
  }

  /** Brödsmulan: hela jorden och enheterna tiden ligger i. Ett tryck på en nivå visar den nivån; den som visas är markerad. */
  _drawCrumbs(units) {
    const items = [{ id: null, label: ui(this.compact ? 'geo.crumbs.rootShort' : 'geo.crumbs.root') }, ...units.map(u => ({ id: u.id, label: t(u.name), hint: this.words?.hint(u) }))];
    const nodes = [];
    items.forEach((it, i) => {
      if (i) { const sep = el('span', 'geo-crumb-sep'); sep.setAttribute('aria-hidden', 'true'); sep.textContent = '›'; nodes.push(sep); }
      const b = el('button', 'geo-crumb');
      b.type = 'button';
      b.dataset.unit = it.id ?? '';
      b.textContent = it.label;
      if (it.hint) b.title = it.hint;
      if (it.id === this.viewId) b.setAttribute('aria-current', 'true');
      else b.setAttribute('aria-label', ui('geo.crumbs.show', { name: it.id ? it.label : ui('geo.crumbs.root') }));
      b.addEventListener('click', () => this.setView(it.id));
      nodes.push(b);
    });
    const key = [this.viewId, ...items.map(it => it.id)].join();
    if (key === this.pathKey) return; // samma nivåer: knapparna (och fokus i dem) står kvar medan tiden går
    this.pathKey = key;
    const focused = this.path.contains(document.activeElement) ? document.activeElement.dataset.unit : null;
    this.path.replaceChildren(...nodes);
    if (focused != null) (nodes.find(n => n.dataset.unit === focused) ?? nodes.at(-1)).focus({ preventScroll: true });
    this.path.scrollLeft = this.path.scrollWidth; // en rad (låg panel): ryms den inte syns den finaste nivån
  }

  destroy() {
    this._unsub?.();
    this.player.pause();
    this.player.onChange = () => {};
    this.big?.remove();
    this.badge?.remove();
    this.mark?.remove();
    this.root.replaceChildren();
    this.root.classList.remove('geo-slider');
  }
}

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}
