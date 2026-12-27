// Kort hjälp: tre steg ("Dra globen", "Byt år", "Följ en berättelse").
// Hjälpen öppnas med knappen Hjälp, försvinner vid första interaktionen eller med Stäng.
import { selectEventsForMonthDay, nearestEventsForMonthDay } from '../date-events.js';
import { formatYear, isVisibleReview, t } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { fitAboveTimebar } from './timebar-room.js';

export class Help {
  // button är menyvalet som öppnar och stänger kortet. Ett kort utan eget menyval (Om dina uppgifter, #4240) har button = null och
  // anchor = menyvalet som kortet läggs under och som fokus går tillbaka till.
  constructor({ root, button = null, anchor = button, close, events = [], onHistoryEvent, canShowHistory = () => true }) {
    Object.assign(this, { root, button, anchor, closeBtn: close, events, onHistoryEvent, canShowHistory });
    button?.addEventListener('click', () => (root.hidden ? this.open(true) : this.close()));
    close.addEventListener('click', () => this.close());
    // Det fasta Stäng längst ned i kortet (mobil, #3518): samma stängning som ×
    for (const foot of root.querySelectorAll('[data-help-foot-close]')) foot.addEventListener('click', () => this.close());
    // Första interaktionen någon annanstans på sidan stänger hjälpen: ett tryck, ett klick, hjulet eller
    // en tangent (utom Tab, så att man kan gå till Stäng med tangentbordet).
    const away = e => {
      if (root.hidden || root.contains(e.target) || button?.contains(e.target)) return;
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
        .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'
          && !(el.closest('details:not([open])') && !el.matches('details:not([open]) > summary'))); // innehåll i en hopfälld details går inte att fokusera
      const first = items[0], last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /** Öppna hjälpen. Från knappen flyttas fokus till Stäng, så att tangentbordsanvändare hittar den. */
  open(fromButton, opener = this.anchor) {
    this.opener = opener;
    this.showHistory();
    // Under knapparna uppe till höger, som kan ligga i flera rader (som menyerna Lager och Fokus)
    const r = (this.anchor.closest('.top-actions') ?? this.anchor).getBoundingClientRect();
    this.root.style.top = `${Math.round(r.bottom + 10)}px`;
    this.root.style.maxHeight = `calc(100dvh - ${Math.round(r.bottom + 18)}px)`;
    this.root.hidden = false;
    fitAboveTimebar(this.root); // slutar ovanför tidsreglaget och rullar internt (#3418)
    this.button?.setAttribute('aria-expanded', 'true');
    if (fromButton) this.closeBtn.focus({ preventScroll: true });
  }

  showHistory() {
    const section = this.root.querySelector('[data-today-history]');
    if (!section) return;
    const now = new Date();
    const today = `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const chosen = this.historyDate || today;
    const year = Number(chosen.slice(0, 4)), day = chosen.slice(5);
    const events = this.events.filter(e => isVisibleReview(e.review));
    const exact = selectEventsForMonthDay(day, events, year);
    const nearest = exact.length ? null : nearestEventsForMonthDay(day, events, year);
    const found = exact.length ? exact : nearest?.events ?? [];
    let input = section.querySelector('[data-history-date]');
    if (!input) {
      const label = document.createElement('label'); label.className = 'help-history-date';
      label.append(document.createTextNode(ui('history.chooseDate')));
      input = document.createElement('input'); input.type = 'date'; input.lang = LANG; input.dataset.historyDate = ''; // datumfältet följer webbläsarens språk; lang hjälper där det stöds (fynd 20)
      input.min = '0001-01-01'; input.max = '9999-12-31';
      input.addEventListener('change', () => {
        this.historyDate = input.value || null;
        this.showHistory();
      });
      label.append(input); section.insertBefore(label, section.querySelector('ol'));
    }
    input.value = chosen;
    section.hidden = !found.length || !this.onHistoryEvent || !this.canShowHistory();
    const summary = section.querySelector('summary');
    // Engelskan som brittisk ("4 December", som kalenderdatumen i model.js) och singular för en händelse (#2781)
    const shown = new Date(`${String(year).padStart(4, '0')}-${nearest?.monthDay ?? day}T12:00:00`);
    const date = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { month: 'long', day: 'numeric' }).format(shown);
    summary.textContent = nearest ? ui('history.nearest', { date }) : ui(found.length === 1 ? 'jump.onThisDay.one' : 'jump.onThisDay', { date, count: found.length });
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
    this.button?.setAttribute('aria-expanded', 'false');
    if (refocus) (this.opener?.isConnected ? this.opener : this.anchor)?.focus({ preventScroll: true });
  }
}
