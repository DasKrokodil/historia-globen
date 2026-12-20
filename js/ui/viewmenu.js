// Mobilmenyn (#530, grupperna sedan #651): i smal skärm står bara Samtidigt och knappen Meny i sidhuvudet.
// Grupperna Vy (Glob, Platt karta, Upptäcktsresor), Utforska (Sök och följ, Turer, Lager) och
// Mer (Kom igång, Källor, Hjälp, Dela) samlas i en nedfällbar panel bakom Meny. I datorn syns knappen inte och
// grupperna står i sidhuvudet (CSS: .more-menu är display: contents), med Mer som en liten egen meny.
// Knapparna själva sköts av sina egna moduler; den här filen öppnar och stänger menyn, flyttar Samtidigt ut ur
// gruppen i smal skärm och skickar fokus till Meny när en knapp som ligger i den stängda menyn ska få fokus.
const narrow = matchMedia('(max-width: 760px)');

export class ViewMenu {
  /** toggle: knappen Meny. menu: panelen. keep: det som står kvar i sidhuvudet i smal skärm (Samtidigt och Händelser, #4202). */
  constructor({ toggle, menu, keep, label }) {
    Object.assign(this, { toggle, menu, keep, root: toggle.closest('.top-actions') ?? toggle.parentElement });
    this.onOpen = () => {}; // fylls i av main.js: meddelar stängregistret att Meny öppnades (#3533)
    if (label) toggle.querySelector('#more-label').textContent = label;
    // Platsen i gruppen Utforska som Samtidigt flyttas tillbaka till i datorbredd
    this.home = keep ? { parent: keep.parentElement, next: keep.nextElementSibling } : null;
    toggle.addEventListener('click', () => this.set(!this.isOpen));
    // Ett val i menyn stänger den (knappens egen åtgärd körs först)
    menu.addEventListener('click', e => { if (narrow.matches && e.target.closest('button')) this.set(false); });
    document.addEventListener('pointerdown', e => {
      if (this.isOpen && !this.root.contains(e.target)) this.set(false);
    });
    // Tab ut ur menyn stänger den
    this.root.addEventListener('focusout', e => {
      if (this.isOpen && e.relatedTarget && !this.root.contains(e.relatedTarget)) this.set(false);
    });
    // Escape stänger menyn centralt (stängregistret i js/main.js, #3495)
    // När en panel (Lager, Fokus, Hjälp …) stängs går fokus tillbaka till sin knapp. Ligger knappen i den stängda
    // menyn syns den inte, och då får Meny fokus i stället (#530).
    for (const b of menu.querySelectorAll('button')) {
      if (b === keep || keep?.contains(b)) continue; // Samtidigt och Händelser står tillsammans (#4202)
      const own = b.focus.bind(b);
      b.focus = opts => (this.hidesButtons ? toggle.focus(opts) : own(opts));
    }
    narrow.addEventListener('change', () => { this.set(false); this.place(); });
    this.place();
    // Ledtråd att Meny går att rulla (#3573): klassen has-more-below ger en tonad nederkant i CSS när mer väntar under raden.
    // Den räknas om vid öppning, rullning och när menyns eller innehållets storlek ändras (fönstret, rader som visas eller döljs).
    // Menyns och radernas storlek bevakas; att en rad visas eller döljs ger också en ändring av radens storlek.
    menu.addEventListener('scroll', () => this.updateScrollCue(), { passive: true });
    if (typeof ResizeObserver === 'function') {
      const sizes = new ResizeObserver(() => this.updateScrollCue());
      sizes.observe(menu);
      for (const child of menu.children) sizes.observe(child);
    }
    // Surfplattans årtalsblock ligger under knappradens verkliga höjd (#992), även efter radbrytning och fontladdning.
    const masthead = this.root.parentElement.querySelector('.masthead');
    if (masthead) {
      const reserve = () => {
        const h = `${this.root.getBoundingClientRect().height}px`;
        masthead.style.setProperty('--tablet-actions-height', h);
        this.root.parentElement.style.setProperty('--tablet-actions-reserve', h); // också för Visste du?-kortet (#4178), som inte ligger inuti masthead
      };
      new ResizeObserver(reserve).observe(this.root);
      reserve();
    }
  }

  get isOpen() { return this.root.classList.contains('more-open'); }
  /** Smal skärm och stängd meny: knapparna i menyn syns inte. */
  get hidesButtons() { return narrow.matches && !this.isOpen; }

  /** Samtidigt står bredvid Meny i smal skärm och i gruppen Utforska i datorn. */
  place() {
    if (!this.keep) return;
    const had = this.keep.contains(document.activeElement) ? document.activeElement : null; // en av knapparna i paret (#4202)
    if (narrow.matches) { if (this.keep.nextElementSibling !== this.toggle) this.toggle.before(this.keep); }
    else if (this.keep.parentElement !== this.home.parent) this.home.parent.insertBefore(this.keep, this.home.next);
    if (had) had.focus({ preventScroll: true });
  }

  /** Sätter has-more-below när Meny är öppen, rullbar (smal skärm) och har mer innehåll under den synliga delen. */
  updateScrollCue() {
    const m = this.menu;
    const more = narrow.matches && this.isOpen && m.scrollTop + m.clientHeight < m.scrollHeight - 2;
    m.classList.toggle('has-more-below', more);
  }

  set(open) {
    const opening = open && !this.isOpen;
    this.root.classList.toggle('more-open', open);
    this.toggle.setAttribute('aria-expanded', String(open));
    if (opening) this.menu.scrollTop = 0; // öppnas alltid överst (#4203, TG-09): den förra rullningen ska inte dölja början
    this.updateScrollCue();
    if (open) {
      this.onOpen(); // stänger andra menyer och popovers (Hoppa till år) också med tangentbord (#3533)
      this.menu.querySelector('button:not([hidden])')?.focus({ preventScroll: true });
    }
  }
}

/**
 * Mer (#651): Källor, Hjälp och Dela (Språk står i översta raden, #1167). I datorn står de i en liten meny bakom knappen Mer, i mobilen som en
 * rad längst ner i Meny (där syns knappen Mer inte och raden är alltid öppen, CSS). Ett val stänger menyn, liksom
 * Escape, ett klick utanför och Tab ut ur den. När en panel som öppnades härifrån (Hjälp, Källor) stängs och
 * knappen ligger i den stängda menyn får Mer fokus i stället.
 */
export class ExtraMenu {
  constructor({ toggle, menu }) {
    Object.assign(this, { toggle, menu, wrap: toggle.parentElement });
    this.onOpen = () => {}; // fylls i av main.js: meddelar stängregistret att Mer öppnades (#3533)
    toggle.addEventListener('click', () => this.set(!this.isOpen));
    menu.addEventListener('click', e => { if (!narrow.matches && e.target.closest('button')) this.set(false); });
    document.addEventListener('pointerdown', e => { if (this.isOpen && !this.wrap.contains(e.target)) this.set(false); });
    this.wrap.addEventListener('focusout', e => {
      if (this.isOpen && e.relatedTarget && !this.wrap.contains(e.relatedTarget)) this.set(false);
    });
    // Escape stänger menyn centralt (stängregistret i js/main.js, #3495)
    for (const b of menu.querySelectorAll('button')) {
      const own = b.focus.bind(b); // ViewMenus omdirigering i mobilen ligger under (main.js skapar ViewMenu först)
      b.focus = opts => (!narrow.matches && !this.isOpen ? toggle.focus(opts) : own(opts));
    }
    narrow.addEventListener('change', () => this.set(false));
    addEventListener('resize', () => this.fit());
  }

  get isOpen() { return this.wrap.classList.contains('extra-open'); }

  set(open) {
    this.wrap.classList.toggle('extra-open', open);
    this.toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      this.onOpen(); // som Meny (#3533)
      this.fit();
      this.menu.querySelector('button')?.focus({ preventScroll: true });
    } else this.menu.style.maxHeight = '';
  }

  /**
   * Låg höjd (#1712, #3794): menyn får högst så mycket höjd som finns under sin egen överkant, så att alla val går att rulla fram även när toppraden
   * bryts till fler rader (kaffeknappen vid 800 px bredd gör raden högre). CSS har kvar en fast marginal (146 px) som reserv. Räknas om vid storleksändring.
   */
  fit() {
    if (narrow.matches || !this.isOpen) return;
    const top = this.menu.getBoundingClientRect().top;
    // 8 px luft under menyn, 14 px padding och kant (menyn är content-box)
    this.menu.style.maxHeight = `${Math.max(120, Math.floor(innerHeight - top - 8 - 14))}px`;
  }
}
