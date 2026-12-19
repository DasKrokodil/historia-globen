// Jordens tid som något man kan sätta, stega och spela upp (#3778, del 2 av #1516 och av #397; beslut docs/beslut/2026-12-18-jordens-skalpost-3778.md).
//
// Spelaren är styrningen bakom jordens tidsreglage: den läser och skriver `ma` i tillståndet (store.setDomain, #3777), rundar efter
// skalpostens upplösning (js/jordens-skala.js) och spelar upp med skalpostens fart per nivå. Den har inget DOM och ingen egen klocka:
// `schedule` och `cancel` (requestAnimationFrame och cancelAnimationFrame i webbläsaren) och `now` skickas in, så att den prövas i
// node. Den används först när jordens läge slås på (GEOLOGIC_ENABLED i js/state.js); människans Timeline rörs inte.
//
// Riktning: tiden går framåt från gammalt till nytt, så "framåt" (+1) minskar `ma` och "bakåt" (-1) ökar det.
import { GEOLOGIC_MAX_MA, GEOLOGIC_MIN_MA, geologicMa } from './state.js';
import { roundMa, stepAt, speedsAt, mapStepAt, unitsAt } from './jordens-skala.js';

const MAX_FRAME_MS = 250; // en lång paus (bakgrundsflik) ska inte hoppa över tiden

export class GeologicPlayer {
  /**
   * @param {object} scale skalposten (buildGeologicScale)
   * @param {{ state: object, setDomain: Function }} store tillståndet (createStore)
   * @param {{ schedule?: Function, cancel?: Function, now?: Function, onChange?: Function }} [opts]
   */
  constructor(scale, store, { schedule, cancel, now, onChange } = {}) {
    this.scale = scale;
    this.store = store;
    this.schedule = schedule ?? (cb => globalThis.requestAnimationFrame(cb));
    this.cancel = cancel ?? (id => globalThis.cancelAnimationFrame(id));
    this.now = now ?? (() => globalThis.performance.now());
    this.onChange = onChange ?? (() => {});
    this.playing = false;
    this.speed = null; // null = den förvalda farten för nivån
    this.level = null; // nivån som styr farten (reglagets vy, #1517); null = den finaste nivån som finns för tiden
    this._raf = null;
    this._last = 0;
    this._exact = null; // tiden i flyttal under uppspelning; tillståndet får det avrundade värdet
  }

  /** Är jordens läge på? Spelaren ändrar inget i människans läge. */
  get active() { return this.store.state.domain === 'geologic'; }

  /** Tiden nu i Ma; i dag (0) när jordens läge saknar tid. */
  get ma() { return geologicMa(this.store.state.ma) ?? GEOLOGIC_MIN_MA; }

  /** Enheterna tiden ligger i, [eon, era?, period?], för raden "Fanerozoikum › Mesozoikum › Krita". */
  get units() { return unitsAt(this.scale, this.ma); }

  /** Kartsteget för tiden (js/jordens-skala.js mapStepAt) eller null när ingen karta finns. */
  get mapStep() { return mapStepAt(this.scale, this.ma); }

  /** Farten nu (Ma per sekund): den valda om nivån har den, annars närmaste i nivåns lista, annars den förvalda. */
  get currentSpeed() {
    const s = this.speeds;
    if (!s) return null;
    if (this.speed == null) return s.defaultSpeed;
    return s.speeds.reduce((a, b) => (Math.abs(b - this.speed) < Math.abs(a - this.speed) ? b : a));
  }

  /** Fartnivåerna och den förvalda farten: för nivån som reglaget visar (setLevel), annars för den finaste nivån vid tiden. */
  get speeds() {
    if (this.level && this.scale.speeds[this.level]) return { level: this.level, speeds: this.scale.speeds[this.level], defaultSpeed: this.scale.defaultSpeed[this.level] };
    return speedsAt(this.scale, this.ma);
  }

  /** Låter nivån (eon, era eller period) styra farten, som i reglagets nivåvy (#1517); null går tillbaka till den finaste nivån vid tiden. */
  setLevel(level) {
    this.level = typeof level === 'string' && this.scale.speeds[level] ? level : null;
  }

  /** Sätter tiden (Ma). Rundas efter upplösningen och klampas till domänen. Ger true när tiden ändrades. Utan jordens läge sker inget. */
  setMa(value) {
    if (!this.active) return false;
    const next = roundMa(this.scale, value);
    if (next == null || next === this.store.state.ma) return false;
    this.store.setDomain('geologic', { ma: next });
    this.onChange();
    return true;
  }

  /** Läget i reglaget (0 = äldst, 1 = i dag) sätts: tiden vid läget. */
  setPos(pos, posToMa) { return this.setMa(posToMa(this.scale, pos)); }

  /** Ett steg framåt (+1, mot i dag) eller bakåt (-1) av en storlek ur skalpostens stegknappar (annars närmaste), minst upplösningens steg vid tiden. Stoppar uppspelningen. */
  step(direction, size) {
    if (!this.active) return false;
    this.pause();
    const sizes = this.scale.steps;
    const s = sizes.reduce((a, b) => (Math.abs(b - size) < Math.abs(a - size) ? b : a));
    // Ett steg mindre än upplösningen vid tiden skulle avrundas tillbaka till samma tid: då gäller upplösningens steg.
    return this.setMa(this.ma - Math.sign(direction) * Math.max(s, stepAt(this.scale, this.ma)));
  }

  /** Väljer fart (Ma per sekund); en fart som nivån saknar ersätts av den närmaste när den läses (currentSpeed). */
  setSpeed(value) {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) this.speed = value;
  }

  /** Startar uppspelningen från tiden nu mot i dag. Står tiden redan i dag börjar den om från äldsta tiden. Ger true när den startade. */
  play() {
    if (!this.active || this.playing) return false;
    if (this.ma <= GEOLOGIC_MIN_MA) this.setMa(GEOLOGIC_MAX_MA);
    this.playing = true;
    this._exact = this.ma;
    this._last = this.now();
    this._raf = this.schedule(t => this._frame(t));
    this.onChange();
    return true;
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    if (this._raf != null) this.cancel(this._raf);
    this._raf = null;
    this._exact = null;
    this.onChange();
  }

  toggle() { return this.playing ? (this.pause(), false) : this.play(); }

  _frame() {
    if (!this.playing) return;
    if (!this.active) { this.pause(); return; }
    const t = this.now();
    const dt = Math.min(MAX_FRAME_MS, Math.max(0, t - this._last));
    this._last = t;
    // Står något annat än spelaren på tiden (en länk, en tidsändring utifrån) följer uppspelningen det i stället för att köra över det.
    if (roundMa(this.scale, this._exact) !== this.store.state.ma) this._exact = this.ma;
    this._exact = Math.max(GEOLOGIC_MIN_MA, this._exact - (this.currentSpeed * dt) / 1000);
    this.setMa(this._exact);
    if (this._exact <= GEOLOGIC_MIN_MA) { this.pause(); return; }
    this._raf = this.schedule(x => this._frame(x));
  }
}
