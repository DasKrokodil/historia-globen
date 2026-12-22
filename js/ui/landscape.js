// Liggande telefon (#4204): under 480 px höjd blir turkortet, faktarutan, Samtidigt och Sök och följ en panel i högra delen, och globen
// flyttas till den vänstra delen. Tidsknapparna ligger på en rad som går att fälla ihop.
//
// Själva placeringen av panelerna ligger i css/style.css (avsnittet "Liggande telefon: panel till höger"). Här görs bara det som CSS inte når:
//   1. Globen flyttas åt vänster med samma setViewShift som projektorläget använder (js/ui/duk.js), så att klotets mitt och den valda
//      markören ligger mitt i den fria vänstra delen i stället för bakom panelen.
//   2. Rotens klass lp-panel och måttet --lp-panel-w (panelens bredd i bildpunkter) sätts medan någon panel står till höger, så att
//      tidsraden kan ta bara den vänstra delen och inte ligga under panelen.
//   3. Knappen som fäller ihop tidsknapparna (#time-fold): läget hör till sidan och minns inte mellan besök.
// Panelerna mäts, inte antas: en panel räknas om den syns och ligger i högra halvan.

import { ui } from '../i18n.js';

/** Samma gräns som @media i css/style.css: bred layout (över 760 px) som är låg och ligger. */
export const LP_QUERY = '(min-width: 761px) and (max-width: 1100px) and (max-height: 480px) and (orientation: landscape)';

/** Ytorna som ligger som panel till höger. */
export const LP_PANELS = ['tour-card', 'detail', 'panel', 'focus-menu', 'layer-menu'];

export class LandscapePanel {
  constructor({ root, globe, getElement, foldBtn }) {
    this.root = root;
    this.globe = globe;
    this.get = getElement;
    this.foldBtn = foldBtn;
    this.mq = matchMedia(LP_QUERY);
    this.width = 0;
    this.raf = 0;
    this.folded = false;
    const schedule = () => { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.update()); };
    this.schedule = schedule;
    this.mq.addEventListener?.('change', schedule);
    addEventListener('resize', schedule);
    // Panelerna öppnas och stängs med hidden, klass eller style; roten byter klass när en tur, ett fokus eller ett kort startar.
    const mo = new MutationObserver(schedule);
    for (const id of LP_PANELS) { const el = this.get(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); }
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    foldBtn?.addEventListener('click', () => this.fold(!this.folded));
    this.fold(false);
    schedule();
  }

  /** Sant i liggande telefon (bred layout under 480 px höjd). */
  get on() { return this.mq.matches; }

  /** Fäller ihop eller visar tidsknapparna (stegknapparna och växlaren mellan tidsreglagen). */
  fold(on) {
    this.folded = on;
    this.root.classList.toggle('lp-time-folded', on);
    if (!this.foldBtn) return;
    this.foldBtn.setAttribute('aria-expanded', String(!on));
    const label = ui(on ? 'time.unfold' : 'time.fold');
    this.foldBtn.setAttribute('aria-label', label);
    this.foldBtn.title = label;
    this.schedule();
  }

  /** Bredden i bildpunkter från den vänstraste panelen till högerkanten, eller 0 när ingen panel står till höger. */
  measure() {
    let left = Infinity;
    for (const id of LP_PANELS) {
      const el = this.get(id);
      if (!el || el.hidden || el.closest('[hidden]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 40 || r.left < innerWidth * 0.3) continue;
      left = Math.min(left, r.left);
    }
    return Number.isFinite(left) ? Math.round(innerWidth - left) : 0;
  }

  update() {
    const w = this.mq.matches ? this.measure() : 0;
    if (w !== this.width) {
      this.width = w;
      this.root.classList.toggle('lp-panel', w > 0);
      if (w > 0) this.root.style.setProperty('--lp-panel-w', `${w}px`); else this.root.style.removeProperty('--lp-panel-w');
      // Projektorläget (duk) har eget skifte; då rör vi inte globen.
      if (!this.root.classList.contains('duk')) this.globe?.setViewShift?.(Math.round(w / 2)); // positivt: klotet flyttas åt vänster (duk.js flyttar åt höger med negativt)
      dispatchEvent(new Event('resize')); // tidslinjen räknar om årtalen efter bredden (js/timeline.js)
    }
  }
}
