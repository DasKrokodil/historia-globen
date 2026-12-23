// Rutan Hela jorden (#3386, beslut 2026-12-11): händelser som gäller hela jorden (scope "global") har ingen plats och ingen markör.
// De står i en egen ruta uppe till vänster, under årtalet, när året (eller tidsintervallet) stämmer. En rad öppnar den vanliga
// faktarutan (källor, not, granskningsstatus). Rutan visas bara när det finns en global händelse att visa (js/global-events.js
// väljer dem), och den finns kvar i Platt vy men aldrig i regionvyn eller när man följer en plats.
// Knappen Dölj fäller ihop rutan till sin rubrik (aria-expanded); den förblir hopfälld tills listan byts. Escape i rutan fäller ihop
// den och lämnar fokus på knappen. Rutan stänger inga andra ytor och stängs inte av dem, därför står den inte i stängregistret
// (js/surfaces.js), som Länder och landskap här (js/ui/places-here.js).
import { ui, langAttr } from '../i18n.js';
import { t, formatEventTime, CAT } from '../model.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function createGlobalBox({ onSelect }) {
  const box = document.createElement('section');
  box.id = 'global-box';
  box.className = 'global-box';
  box.hidden = true;
  box.setAttribute('aria-labelledby', 'global-box-title');
  box.innerHTML = `<div class="global-box-head">
      <h2 id="global-box-title" class="global-box-title"><span class="global-box-globe" aria-hidden="true"></span><span data-global-title></span> <span class="count" data-global-count></span></h2>
      <button type="button" class="link-btn global-box-toggle" aria-expanded="true" aria-controls="global-box-body" data-global-toggle></button>
    </div>
    <div id="global-box-body" class="global-box-body">
      <p class="global-box-note" data-global-note></p>
      <ul class="global-box-list" data-global-list></ul>
    </div>`;
  // Direkt efter Länder och landskap här (eller rubrikfältet) i DOM, så att tabbordningen följer det som syns uppe till vänster
  const anchor = document.getElementById('places-here') ?? document.querySelector('header.masthead');
  if (anchor) anchor.after(box); else document.body.append(box);
  const $ = sel => box.querySelector(sel);
  const toggle = $('[data-global-toggle]'), body = $('#global-box-body'), list = $('[data-global-list]');

  let key = '', collapsed = false, shown = [];

  function setCollapsed(on) {
    collapsed = on;
    body.hidden = on;
    box.classList.toggle('collapsed', on);
    toggle.setAttribute('aria-expanded', String(!on));
    toggle.textContent = ui(on ? 'global.show' : 'global.hide');
    toggle.setAttribute('aria-label', on ? ui('global.showLabel', { n: shown.length }) : ui('global.hideLabel'));
  }
  toggle.addEventListener('click', () => setCollapsed(!collapsed));
  // Escape i rutan fäller ihop den, före lägenas egna Escape (Platt vy, Fokus), som annars skulle stänga mer än rutan.
  // Lyssnaren ligger på window i fångstfasen, som regionvyns (js/controllers/region.js), och gäller bara när fokus är i rutan.
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || box.hidden || !box.contains(document.activeElement)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!collapsed) setCollapsed(true);
    toggle.focus({ preventScroll: true });
  }, { capture: true });
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-global-event]');
    if (b) onSelect(b.dataset.globalEvent);
  });

  // Länder och landskap här ligger på samma ställe (#1954): står den raden framme läggs rutan under den. Rubrikfältet kan också bli högre än
  // rutans fasta plats (ett intervall som radbryts, två rader knappar i mobil): då läggs rutan under det, så att den inte täcker Tillbaka till ett år (#755)
  const masthead = document.querySelector('header.masthead');
  function place() {
    if (box.hidden) return;
    box.style.top = '';
    const fixed = box.getBoundingClientRect().top;
    const r = document.getElementById('places-here')?.getBoundingClientRect(); // en dold rad har höjden 0
    let top = r?.height ? r.bottom + 8 : fixed;
    const m = masthead?.getBoundingClientRect();
    if (m?.height && m.top <= top) top = Math.max(top, m.bottom + 8); // i låg liggande yta kan rubrikfältet ligga längst ner: då rörs inte rutan
    if (top !== fixed) box.style.top = `${Math.round(top)}px`;
  }
  if (masthead && typeof ResizeObserver === 'function') new ResizeObserver(place).observe(masthead);

  /** Visar händelserna (ur globalEventsFor) eller döljer rutan när listan är tom. */
  function update(events = []) {
    shown = events;
    const next = events.map(e => e.id).join();
    if (!events.length) { box.hidden = true; key = ''; return; }
    if (next !== key) {
      key = next;
      $('[data-global-title]').textContent = ui('global.title');
      $('[data-global-count]').textContent = String(events.length);
      $('[data-global-note]').textContent = ui('global.note');
      list.innerHTML = events.map(e => `<li><button type="button" class="global-box-event" data-global-event="${esc(e.id)}">`
        + `<span class="dot" style="background:${esc(CAT[e.category]?.color ?? 'var(--brass)')}" aria-hidden="true"></span>`
        + `<span class="global-box-when">${esc(formatEventTime(e))}</span> <span class="global-box-name"${langAttr(e.title)}>${esc(t(e.title))}</span></button></li>`).join('');
      setCollapsed(false); // en ny lista visas utfälld, också efter Dölj
    }
    box.hidden = false;
    place();
  }

  return { update, el: box, isCollapsed: () => collapsed };
}
