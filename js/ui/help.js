// Kort hjälp: tre steg ("Dra globen", "Byt år", "Följ en berättelse").
// Hjälpen öppnas med knappen Hjälp, försvinner vid första interaktionen eller med Stäng.
import { selectEventsForMonthDay } from '../date-events.js';
import { formatYear, isVisibleReview, t } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { fitAboveTimebar } from './timebar-room.js';

export class Help {
  constructor({ root, button, close, events = [], onHistoryEvent, canShowHistory = () => true }) {
    Object.assign(this, { root, button, closeBtn: close, events, onHistoryEvent, canShowHistory });
    button.addEventListener('click', () => (root.hidden ? this.open(true) : this.close()));
    close.addEventListener('click', () => this.close());
    // Det fasta Stäng längst ned i kortet (mobil, #3518): samma stängning som ×
    for (const foot of root.querySelectorAll('[data-help-foot-close]')) foot.addEventListener('click', () => this.close());
    // Första interaktionen någon annanstans på sidan stänger hjälpen: ett tryck, ett klick, hjulet eller
    // en tangent (utom Tab, så att man kan gå till Stäng med tangentbordet).
    const away = e => {
      if (root.hidden || root.contains(e.target) || button.contains(e.target)) return;
      if (e.type === 'keydown' && (e.key === 'Tab' || e.key === 'Shift')) return;
      this.close();
    };
    for (const type of ['pointerdown', 'wheel', 'keydown']) document.addEventListener(type, away, { capture: true, passive: true });
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape') this.close(true);
      // För lärare och Inställningar är dialoger (#1713). Tab stannar bland deras synliga kontroller;
      // Escape och ett tryck utanför stänger som förut. Den vanliga hjälpens tangentbeteende ändras inte.
      if (e.key !== 'Tab' || root.getAttribute('role') !== 'dialog') return;
      const items = [...root.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]')]
        .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      const first = items[0], last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /** Öppna hjälpen. Från knappen flyttas fokus till Stäng, så att tangentbordsanvändare hittar den. */
  open(fromButton, opener = this.button) {
    this.opener = opener;
    this.showHistory();
    // Under knapparna uppe till höger, som kan ligga i flera rader (som menyerna Lager och Fokus)
    const r = (this.button.closest('.top-actions') ?? this.button).getBoundingClientRect();
    this.root.style.top = `${Math.round(r.bottom + 10)}px`;
    this.root.style.maxHeight = `calc(100dvh - ${Math.round(r.bottom + 18)}px)`;
    this.root.hidden = false;
    fitAboveTimebar(this.root); // slutar ovanför tidsreglaget och rullar internt (#3418)
    this.button.setAttribute('aria-expanded', 'true');
    if (fromButton) this.closeBtn.focus({ preventScroll: true });
  }

  showHistory() {
    const section = this.root.querySelector('[data-today-history]');
    if (!section) return;
    const now = new Date();
    const day = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const found = selectEventsForMonthDay(day, this.events.filter(e => isVisibleReview(e.review)), now.getFullYear());
    section.hidden = !found.length || !this.onHistoryEvent || !this.canShowHistory();
    const summary = section.querySelector('summary');
    // Engelskan som brittisk ("4 December", som kalenderdatumen i model.js) och singular för en händelse (#2781)
    const date = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { month: 'long', day: 'numeric' }).format(now);
    summary.textContent = ui(found.length === 1 ? 'jump.onThisDay.one' : 'jump.onThisDay', { date, count: found.length });
    section.querySelector('ol').replaceChildren(...found.map(event => {
      const item = document.createElement('li'), button = document.createElement('button');
      button.type = 'button'; button.className = 'jump-date-event'; button.dataset.id = event.id;
      button.textContent = `${formatYear(event.start)} · ${t(event.title)}`;
      button.addEventListener('click', () => { this.close(false); this.onHistoryEvent(event.id); });
      item.append(button);
      return item;
    }));
  }

  /** Stäng hjälpen. Fokus tillbaka till knappen om det låg i hjälpen. */
  close(refocus = this.root.contains(document.activeElement)) {
    if (this.root.hidden) return;
    this.root.hidden = true;
    this.button.setAttribute('aria-expanded', 'false');
    if (refocus) (this.opener?.isConnected ? this.opener : this.button).focus({ preventScroll: true });
  }
}
