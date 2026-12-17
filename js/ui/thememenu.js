// Teman-menyn (#3465, del av #3460): knappen Teman i huvudraden (och först under Utforska i mobilens Meny) öppnar en kortlista med temana:
// namn, antal händelser och tidsspann. Ett val startar temat som i Sök och följ (fokustypen tema, js/focus/theme.js); menyn är bara en
// tydligare ingång, ingen ny sorts urval. Raderna kommer från samma post som fliken Teman i Sök och följ (menu() ger key, label och sub).
// Menyn är en av menyerna i gruppen meny (js/surfaces.js): en öppnad meny stänger de andra, Escape och ett tryck utanför stänger den.
import { ui } from '../i18n.js';
import { fitAboveTimebar, fitAboveTourExit } from './timebar-room.js';

const LOW_MENU = 280; // px under knapparna: mindre än så räcker inte till rubriken och en rad, och menyn läggs över knapparna (som i Sök och följ, #1951)

// Namnet står alltid bredvid ikonen och är det som läses upp (#3653).
export function themeIcon(icon) {
  return typeof icon === 'string' && /^[a-z0-9-]+$/.test(icon)
    ? `<img class="theme-icon" src="img/icons/${icon}.svg" width="32" height="32" alt="" aria-hidden="true">` : '';
}

export class ThemeMenu {
  /** button: knappen Teman. menu: rutan. list: ul för korten. */
  constructor({ button, menu, list }) {
    Object.assign(this, { button, menu, list });
    this.items = [];     // [{ key: 'theme:<id>', label, sub }]
    this.loading = true; // temana hämtas första gången menyn öppnas
    this.current = null; // nyckeln för temat som följs nu (#3651), eller null
    this.onPick = () => {};
    this.onOpen = () => {};
    button.addEventListener('click', () => (menu.hidden ? this.open() : this.close()));
    list.addEventListener('click', e => {
      const pick = e.target.closest('[data-key]');
      if (!pick) return;
      const key = pick.dataset.key;
      this.close(false);
      this.onPick(key);
    });
    document.addEventListener('pointerdown', e => {
      if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) this.close(false);
    });
    menu.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); this.close(); } });
    this.render();
  }

  get isOpen() { return !this.menu.hidden; }

  /** Raderna: [{ key, label, sub }]. Anropas när temana har hämtats; loading = false. */
  setItems(items) {
    this.items = items;
    this.loading = false;
    this.render();
  }

  /** Temat som följs nu markeras i listan (#3651): key = 'theme:<id>' eller null. */
  setCurrent(key) {
    this.current = key ?? null;
    this.render();
  }

  render() {
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    this.list.innerHTML = this.loading ? `<li class="theme-menu-status">${esc(ui('focus.loading'))}</li>`
      : this.items.map(it => {
        const now = it.key === this.current;
        return `<li><button type="button" class="theme-pick${now ? ' is-current' : ''}" data-key="${esc(it.key)}"${now ? ' aria-current="true"' : ''}>${themeIcon(it.icon)}<span class="theme-pick-name">${esc(it.label)}${now ? ` <span class="theme-pick-now">${esc(ui('theme.current'))}</span>` : ''}</span><span class="theme-pick-sub">${esc(it.sub)}</span></button></li>`;
      }).join('');
  }

  open() {
    const r = (this.button.closest('.top-actions') ?? this.button).getBoundingClientRect();
    const low = innerHeight - r.bottom < LOW_MENU, top = low ? 8 : r.bottom + 8;
    this.menu.classList.toggle('theme-menu-low', low);
    this.menu.style.top = `${top}px`;
    this.menu.style.maxHeight = `calc(100dvh - ${top + 16}px)`;
    this.menu.scrollTop = 0;
    this.menu.hidden = false;
    if (!low) { fitAboveTimebar(this.menu); fitAboveTourExit(this.menu); } // slutar ovanför tidsreglaget och rullar internt (#3418), under en tur ovanför Lämna turen (#3522)
    this.button.setAttribute('aria-expanded', 'true');
    this.onOpen();
    // Första raden får fokus, så att tangentbordet går rakt in i listan; med pekskärm menyn själv, som i Sök och följ
    const first = this.list.querySelector('.theme-pick');
    if (first && matchMedia('(hover: hover) and (pointer: fine)').matches) first.focus({ preventScroll: true });
    else { this.menu.tabIndex = -1; this.menu.focus({ preventScroll: true }); }
  }

  /** Stänger menyn. refocus = sant: fokus går tillbaka till knappen om det låg i menyn. */
  close(refocus = true) {
    if (this.menu.hidden) return;
    const had = this.menu.contains(document.activeElement);
    this.menu.hidden = true;
    this.button.setAttribute('aria-expanded', 'false');
    if (had && refocus) this.button.focus({ preventScroll: true });
  }
}
