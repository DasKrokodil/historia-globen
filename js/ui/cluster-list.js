// Listan över en klunga som inte kan delas (#3551). En klunga (siffran som samlar händelser nära varandra) delas av att man zoomar in,
// men globens zoom tar slut och händelser på samma plats (Paris, London) ligger alltid i samma klunga. Då öppnar ett tryck i stället en kort
// lista med klungans händelser, och ett tryck på en rad öppnar händelsen som ett tryck på en enskild händelse. Samma ruta på globen
// (js/controllers/labels.js) och i Platt karta (js/ui/flatmap.js). Rutan är en popover i stängregistret (js/surfaces.js, grupp popover):
// krysset, ett tryck utanför och Escape stänger den, och fokus går tillbaka till klungknappen.
import { CAT, t, formatYear } from '../model.js';
import { ui } from '../i18n.js';
import { clusterRows } from './clusters.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Märker en klusterknapp som "öppnar lista" (list = sant) eller "zoomar" (falskt): klass för markören, och för skärmläsaren att knappen
 * öppnar en ruta. Anropas varje bildruta, så ett attribut skrivs bara när det ändras.
 */
export function markClusterMode(el, list) {
  if (el._list === list) return;
  el._list = list;
  el.classList.toggle('gcluster-list', list);
  if (list) {
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-controls', 'cluster-list');
    el.setAttribute('aria-expanded', 'false');
  } else {
    el.removeAttribute('aria-haspopup'); el.removeAttribute('aria-controls'); el.removeAttribute('aria-expanded');
  }
}

export class ClusterList {
  /**
   * pop: rutan (#cluster-list). onSelect(id): en rad trycktes. fallbackFocus(): där fokus hamnar när klungan försvinner medan rutan är öppen
   * (kartans duk).
   */
  constructor(pop, { onSelect, fallbackFocus }) {
    Object.assign(this, { pop, onSelect, fallbackFocus });
    this.anchor = null; // klusterknappen som rutan hör till
    this.key = '';      // klustrets innehåll när rutan öppnades: byts det har klungan ändrats
    this._at = { x: 0, y: 0 }; // klungknappens plats när rutan placerades
    pop.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) { this.hide('anchor'); return; }
      const row = e.target.closest('[data-event]');
      if (!row) return;
      this.hide(null);
      this.onSelect(row.dataset.event);
    });
    // Ett tryck eller hjulet utanför stänger rutan (klungknappen själv växlar den, så den hoppas över); ett drag på kartan flyttar klungan
    const outside = e => { if (!this.isOpen || pop.contains(e.target) || this.anchor?.contains(e.target)) return; this.hide(null); };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('wheel', outside, { capture: true, passive: true });
    addEventListener('resize', () => this.hide(null));
  }

  get isOpen() { return !this.pop.hidden; }

  /** Ett tryck på en klunga som inte kan delas: öppna rutan, eller stäng den om den redan visar just den klungan. */
  toggle(anchor, members) {
    if (this.isOpen && this.anchor === anchor) this.hide('anchor');
    else this.show(anchor, members);
  }

  show(anchor, members) {
    const rows = clusterRows(members, CAT, t, formatYear);
    this.hide(null);
    this.anchor = anchor; this.key = anchor._key;
    anchor.setAttribute('aria-expanded', 'true');
    const title = ui('cluster.listTitle');
    this.pop.setAttribute('aria-label', title);
    this.pop.innerHTML = `<button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <h3 class="rp-head">${esc(title)}</h3>
      <ul class="cluster-list-rows">${rows.map(r => `<li><button type="button" class="cluster-list-row" data-event="${esc(r.id)}">
        <span class="swatch" style="background:${esc(r.color)}" aria-hidden="true"></span><span class="cl-title">${esc(r.title)}</span><span class="cl-year">${esc(r.year)}</span></button></li>`).join('')}</ul>`;
    this.pop.hidden = false;
    this._place();
    this.pop.querySelector('[data-event]')?.focus({ preventScroll: true });
  }

  /** Rutan under klungan (eller över den, om det inte ryms under), inom ytan; raderna rullar när hela listan inte ryms. */
  _place() {
    const pop = this.pop, host = pop.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const a = this.anchor.getBoundingClientRect();
    this._at = { x: a.left, y: a.top };
    const rows = pop.querySelector('.cluster-list-rows');
    rows.style.maxHeight = '';
    const chrome = pop.offsetHeight - rows.offsetHeight; // rubrik och marginaler
    const gap = 10, margin = 8;
    const below = host.top + host.height - a.bottom - gap - margin, above = a.top - host.top - gap - margin;
    const wantRows = Math.min(rows.scrollHeight, 8 * 46); // högst cirka åtta rader synliga, sedan rullning
    const under = below >= chrome + wantRows || below >= above;
    const room = Math.max(46, (under ? below : above) - chrome);
    rows.style.maxHeight = `${Math.min(wantRows, room)}px`;
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const left = Math.min(Math.max(margin, a.left + a.width / 2 - host.left - w / 2), Math.max(margin, host.width - w - margin));
    const top = under ? a.bottom - host.top + gap : a.top - host.top - gap - h;
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.min(Math.max(margin, top), Math.max(margin, host.height - h - margin))}px`;
  }

  /**
   * Stänger rutan. focus: 'anchor' lägger fokus på klungknappen (krysset, tryck på klungan igen, Escape), 'fallback' på kartans duk (klungan har
   * försvunnit), null låter fokus vara (en rad öppnade händelsen, ett tryck utanför eller en annan yta öppnades).
   */
  hide(focus = null) {
    const was = this.isOpen, anchor = this.anchor;
    this.pop.hidden = true;
    this.anchor = null; this.key = '';
    anchor?.setAttribute('aria-expanded', 'false');
    if (!was || !focus) return;
    const visible = anchor && anchor.isConnected && !anchor.hidden && anchor.getClientRects().length > 0;
    (visible && focus === 'anchor' ? anchor : this.fallbackFocus?.())?.focus({ preventScroll: true });
  }

  /**
   * Anropas efter varje ritning av klungorna: rutan stängs om klungan den hör till har försvunnit eller ändrats (året byttes, kartan
   * flyttades) eller har blivit delbar, så att den inte står kvar vid fel plats med fel händelser. Fokus går då till kartans duk
   * om det låg i rutan.
   */
  sync() {
    if (!this.isOpen) return;
    const a = this.anchor;
    if (a && a.isConnected && !a.hidden && a._key === this.key && a._list) {
      const r = a.getBoundingClientRect(); // klungan har flyttat sig (piltangenterna, en flygning): rutan följer med
      if (Math.abs(r.left - this._at.x) > 0.5 || Math.abs(r.top - this._at.y) > 0.5) this._place();
      return;
    }
    this.hide(this.pop.contains(document.activeElement) ? 'fallback' : null);
  }
}
