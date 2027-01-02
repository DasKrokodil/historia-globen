// Vy och stil (#1577): Glob och Platt karta är två ytor, medan Upptäcktsresor är en fristående stil.
// Upptäcktsstilen är lagret discovery (#101) med resorna och fungerar därför både på globen och i Platt karta.
// Knapparna följer också när Platt vy eller lagret slås på och av någon annanstans (Lager, adressen, en tur).
export class ViewMode {
  /** buttons: { globe, flat, discovery, back, backTo }. flatMap: Platt vy. layers: Lager-menyn (set och onChange). */
  constructor(buttons, { flatMap, layers }) {
    Object.assign(this, { buttons, flatMap, layers });
    this.animate = null; // mjuk övergång (#3817, js/platt-prov.js): knapparnas byte går via den när den är inkopplad
    this.pending = null; // ytan som övergången är på väg till ('globe' eller 'flat'), annars null
    const choose = surface => (this.animate ?? (s => this.setSurface(s)))(surface);
    buttons.globe.addEventListener('click', () => choose('globe'));
    buttons.back?.addEventListener('click', () => { choose('globe'); this.focusBack(); });
    buttons.flat.addEventListener('click', () => choose(this.flat ? 'globe' : 'flat'));
    buttons.discovery.addEventListener('click', () => this.setDiscovery(!this.layers.on.discovery));
    this.sync();
  }

  /** Glob-knappen på kartan (#5722) försvinner med kartan: fokus går till klotet, som är dolt tills övergången är klar. */
  focusBack() {
    if (this.pending) { requestAnimationFrame(() => this.focusBack()); return; }
    const now = document.activeElement;
    if (!now || now === document.body || now === this.buttons.back) this.buttons.backTo?.focus({ preventScroll: true });
  }

  /** Är Platt karta vald? Under en övergång räknas ytan den är på väg till. */
  get flat() { return this.pending ? this.pending === 'flat' : !this.flatMap.hidden; }

  layer(name, on) {
    if (!!this.layers.on[name] === on) return;
    this.layers.set(name, on);
    this.layers.onChange(name, on);
  }

  /** Väljer ytan utan att ändra den valda kartstilen. */
  setSurface(surface) {
    this.flatMap.setOpen(surface === 'flat');
    this.sync();
  }

  /** Slår på eller av upptäcktsstilen utan att byta mellan glob och platt karta. */
  setDiscovery(on) {
    if (on) this.layer('routes', true);
    this.layer('discovery', on);
    this.sync();
  }

  /** Markerar den valda ytan och stilen oberoende av varandra. */
  sync() {
    this.buttons.globe.setAttribute('aria-pressed', String(!this.flat));
    this.buttons.flat.setAttribute('aria-pressed', String(this.flat));
    this.buttons.discovery.setAttribute('aria-pressed', String(!!this.layers.on.discovery));
  }
}
