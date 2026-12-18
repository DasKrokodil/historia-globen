// Jordens tidsreglage (#3778, del 2 av #1516 och av #397): segmenterat reglage, tidsrad, stegknappar, uppspelning och fart för jordens läge.
// Komponenten ritar bara det skalposten (js/jordens-skala.js) och spelaren (js/jordens-spelare.js) ger; tiden ägs av tillståndet (`ma`).
// Den är avstängd för besökare: ingen kod monterar den förrän jordens läge slås på (GEOLOGIC_ENABLED i js/state.js, #3779). Människans
// Timeline rörs inte.
import { ui } from '../i18n.js';
import { formatMa, t } from '../model.js';
import { maToPos, posToMa, stepAt } from '../jordens-skala.js';

const RES = 1000; // reglagets upplösning: 6 segment på 1 000 lägen räcker för dragning; de små stegen tas med stegknapparna
const fmtNum = n => new Intl.NumberFormat(document.documentElement.lang || 'sv', { maximumFractionDigits: 1 }).format(n);

export class GeologicSlider {
  /**
   * @param {HTMLElement} root elementet som fylls (rör inget annat)
   * @param {import('../jordens-spelare.js').GeologicPlayer} player
   * @param {{ subscribe: Function }} store tillståndet; reglaget ritar om när `ma` eller `domain` ändras
   */
  constructor(root, player, store) {
    this.root = root;
    this.player = player;
    this.scale = player.scale;
    this.store = store;
    root.classList.add('geo-slider');
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', ui('geo.label'));
    this.readout = el('p', 'geo-readout');
    this.readout.setAttribute('aria-live', 'polite');
    this.path = el('p', 'geo-path');

    this.range = el('input', 'geo-range');
    Object.assign(this.range, { type: 'range', min: 0, max: RES, step: 1 });
    this.range.setAttribute('aria-label', ui('geo.label'));
    this.range.addEventListener('input', () => {
      this.player.pause();
      this.player.setMa(posToMa(this.scale, Number(this.range.value) / RES));
      this._sync();
    });
    // Ett tangenttryck ska alltid flytta tiden ett helt steg (reglagets egna steg är mindre än upplösningen och fastnar på samma tid)
    this.range.addEventListener('keydown', e => {
      const big = e.shiftKey || e.key === 'PageUp' || e.key === 'PageDown';
      const dir = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        this.player.pause();
        this.player.setMa(e.key === 'Home' ? this.scale.oldest : this.scale.youngest);
        return;
      }
      if (!dir) return;
      e.preventDefault();
      this.player.step(dir, stepAt(this.scale, this.player.ma) * (big ? 10 : 1));
    });
    this.segs = el('div', 'geo-segs');
    this.segs.setAttribute('aria-hidden', 'true');
    for (const s of this.scale.segments) {
      const d = el('div', 'geo-seg');
      d.style.width = `${(s.b - s.a) * 100}%`;
      d.textContent = t(this.scale.units.find(u => u.id === s.id).name);
      this.segs.append(d);
    }
    const track = el('div', 'geo-track');
    track.append(this.segs, this.range);

    this.back = this.scale.steps.map(n => this._stepButton(-1, n));
    this.fwd = [...this.scale.steps].reverse().map(n => this._stepButton(1, n));
    this.playBtn = el('button', 'geo-play');
    this.playBtn.type = 'button';
    this.playBtn.addEventListener('click', () => { this.player.toggle(); this._sync(); });
    const controls = el('div', 'geo-controls');
    controls.append(...this.back, this.playBtn, ...this.fwd);

    this.speedLabel = el('label', 'geo-speed');
    this.speedSelect = el('select');
    this.speedSelect.addEventListener('change', () => { this.player.setSpeed(Number(this.speedSelect.value)); this._sync(); });
    this.speedLabel.append(el('span'), this.speedSelect);
    this.mapNote = el('p', 'geo-map');

    root.replaceChildren(this.readout, this.path, track, controls, this.speedLabel, this.mapNote);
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

  /** Ritar om allt som beror på tiden: texten, reglagets läge, knapparnas läge, farten och kartraden. */
  _sync() {
    const p = this.player;
    const ma = p.ma, units = p.units;
    const text = formatMa(ma, units.at(-1)?.youngest?.margin ?? 0);
    this.readout.textContent = text;
    this.range.value = String(Math.round(maToPos(this.scale, ma) * RES));
    this.range.setAttribute('aria-valuetext', text);
    this.path.textContent = units.map(u => t(u.name)).join(' › ');
    this.playBtn.textContent = ui(p.playing ? 'geo.pause' : 'geo.play');
    this.playBtn.setAttribute('aria-pressed', p.playing ? 'true' : 'false');
    for (const b of this.back) b.disabled = ma >= this.scale.oldest;
    for (const b of this.fwd) b.disabled = ma <= this.scale.youngest;
    const speeds = this.scale.speeds[units.at(-1)?.level ?? 'eon'];
    this.speedLabel.firstChild.textContent = ui('geo.speed');
    this.speedSelect.replaceChildren(...speeds.map(n => {
      const o = el('option');
      o.value = String(n);
      o.textContent = ui('geo.speedOption', { n: fmtNum(n), unit: ui('geo.unit') });
      o.selected = n === p.currentSpeed;
      return o;
    }));
    const map = p.mapStep;
    this.mapNote.textContent = !map ? ui('geo.map.none') : map.distance === 0 ? ui('geo.map.exact') : ui('geo.map.near', { ma: formatMa(map.ma) });
  }

  destroy() {
    this._unsub?.();
    this.player.pause();
    this.player.onChange = () => {};
    this.root.replaceChildren();
    this.root.classList.remove('geo-slider');
  }
}

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}
