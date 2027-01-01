// Menyn (#530, #651, #4261): i toppraden står bara Samtidigt, Turer, Meny och språk, på alla skärmar. Allt annat ligger i en enda meny bakom Meny, i fem grupper
// (Karta, Visa, Hjälp, Om, Dela) och sist Börja om. I bred skärm står grupperna uppställda med sina rubriker (CSS: två kolumner), i smal skärm (högst 760 px) är varje
// grupp en rubrikknapp som fäller ut sina val, en grupp i taget, så att menyn är sex rader och inte en lista med tjugo val (L-16).
// Knapparna själva sköts av sina egna moduler; den här filen öppnar och stänger menyn, fäller ut grupperna och skickar fokus till Meny när en knapp som ligger
// i den stängda menyn ska få fokus. Börja om frågar först (L-05): första trycket visar frågan, och Ja gör återställningen (js/controllers/restart.js).
const narrow = matchMedia('(max-width: 760px)');
const low = matchMedia('(min-width: 761px) and (max-height: 560px)'); // liggande, låg skärm: en kolumn som rullar (#5722)

export class ViewMenu {
  /** toggle: knappen Meny. menu: panelen med grupperna. */
  constructor({ toggle, menu, label }) {
    Object.assign(this, { toggle, menu, root: toggle.closest('.top-actions') ?? toggle.parentElement });
    this.groups = [...menu.querySelectorAll('.menu-group')].map(group => ({ group, head: group.querySelector('.menu-group-btn'), body: group.querySelector('.menu-group-body') }));
    this.confirm = menu.querySelector('#restart-confirm');
    this.restart = menu.querySelector('#btn-restart');
    this.onOpen = () => {}; // fylls i av main.js: meddelar stängregistret att Meny öppnades (#3533)
    if (label) toggle.querySelector('#more-label').textContent = label;
    toggle.addEventListener('click', () => this.set(!this.isOpen));
    // Rubrikerna fäller ut sin grupp (smal skärm); ett val i menyn stänger den (knappens egen åtgärd körs först). data-keep-open: Börja om och Avbryt lämnar menyn öppen.
    for (const { group, head } of this.groups) head.addEventListener('click', () => this.expand(this.isExpanded(group) ? null : group));
    menu.addEventListener('click', e => {
      const hit = e.target.closest('button, a');
      if (hit && !hit.classList.contains('menu-group-btn') && !hit.hasAttribute('data-keep-open')) this.set(false);
    });
    this.restart?.addEventListener('click', () => this.ask(true));
    menu.querySelector('#restart-no')?.addEventListener('click', () => { this.ask(false); this.restart.focus({ preventScroll: true }); });
    // Kaffeknappen (#5627) ligger i toppraden men räknas som utanför menyn: ett tryck eller Tab dit stänger den.
    const outside = node => !this.root.contains(node) || node.id === 'kaffe-top' || !!node.parentElement?.closest('#kaffe-top');
    document.addEventListener('pointerdown', e => {
      if (this.isOpen && outside(e.target)) this.set(false);
    });
    // Tab ut ur menyn stänger den
    this.root.addEventListener('focusout', e => {
      if (this.isOpen && e.relatedTarget && outside(e.relatedTarget)) this.set(false);
    });
    // Escape stänger menyn centralt (stängregistret i js/main.js, #3495)
    // När en panel (Lager, Sök, Hjälp …) stängs går fokus tillbaka till sin knapp. Ligger knappen i den stängda menyn syns den inte, och då får Meny fokus i stället (#530).
    for (const b of menu.querySelectorAll('.menu-top button, .menu-group-body button, .menu-group-body a, #btn-restart')) {
      const own = b.focus.bind(b);
      b.focus = opts => (!this.isOpen ? toggle.focus(opts) : own(opts));
    }
    narrow.addEventListener('change', () => { this.set(false); this.sync(); });
    this.sync();
    // Ledtråd att menyn går att rulla (#3573): klassen has-more-below ger en tonad nederkant i CSS när mer väntar under raden.
    // Den räknas om vid öppning, rullning och när menyns eller innehållets storlek ändras (fönstret, rader som visas eller döljs).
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

  isExpanded(group) { return this.groups.find(g => g.group === group)?.head.getAttribute('aria-expanded') === 'true'; }

  /** Fäller ut en grupp och fäller ihop de andra (en i taget). Utan grupp fälls alla ihop. I bred skärm står alla grupper alltid öppna. */
  expand(group) {
    for (const g of this.groups) {
      const open = !narrow.matches || g.group === group;
      g.head.setAttribute('aria-expanded', String(narrow.matches && open));
      g.body.hidden = !open;
    }
    this.updateScrollCue();
  }

  /** Smal eller bred skärm: grupperna fälls ihop respektive öppnas. */
  sync() { this.expand(null); }

  /** Frågan under Börja om (L-05): visas i stället för knappen tills man svarar. */
  ask(on) {
    if (!this.confirm) return;
    this.confirm.hidden = !on;
    this.restart.closest('.menu-end').classList.toggle('asking', on); // knappen döljs i CSS, så att raden Just nu (js/ui/justnu.js) fortfarande kan dölja den med hidden
    this.restart.setAttribute('aria-expanded', String(on));
    if (on) {
      this.menu.scrollTop = this.menu.scrollHeight; // frågan fälls ut längst ned: rulla menyn så att svaren syns helt (#5350 d, telefon)
      this.confirm.querySelector('button')?.focus({ preventScroll: true });
    }
    this.updateScrollCue();
  }

  /** Sätter has-more-below när Meny är öppen, rullbar (smal eller låg skärm) och har mer innehåll under den synliga delen. */
  updateScrollCue() {
    const m = this.menu;
    const more = (narrow.matches || low.matches) && this.isOpen && m.scrollTop + m.clientHeight < m.scrollHeight - 2;
    m.classList.toggle('has-more-below', more);
  }

  set(open) {
    const opening = open && !this.isOpen;
    this.root.classList.toggle('more-open', open);
    this.toggle.setAttribute('aria-expanded', String(open));
    if (opening) { this.menu.scrollTop = 0; this.sync(); this.ask(false); } // öppnas alltid överst och med hopfällda grupper (#4203, TG-09): den förra rullningen ska inte dölja början
    if (!open) {
      this.ask(false);
      // Ett val i menyn stänger den medan fokus ligger kvar på knappen som göms: fokus går till Meny i stället för att hamna på body (#5283)
      if (this.menu.contains(document.activeElement)) this.toggle.focus({ preventScroll: true });
    }
    this.updateScrollCue();
    if (open) {
      this.onOpen(); // stänger andra menyer och popovers (Hoppa till år) också med tangentbord (#3533)
      [...this.menu.querySelectorAll('.menu-top button, .menu-group-btn, .menu-group-body button, .menu-group-body a')].find(el => el.getClientRects().length)?.focus({ preventScroll: true });
    }
  }
}
