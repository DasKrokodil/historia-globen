// Klickrutan för vägar och resor (#38): en liten ruta i samma stil som religionernas klickruta, med vägens
// namn, tid, sammanfattning, källor och "Läs mer" till den kopplade händelsen (fältet event).
import { CAT, MONTHS_SHORT, t, formatYear, formatEventTime, reviewLabel, needDetails } from '../model.js';
import { ui } from '../i18n.js';
import { splitParagraphs } from '../paragraphs.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kindLabel = kind => ui(`route.kind.${kind}`);

/** En del av en EDTF-sträng som text: "3 aug 1492", "aug 1492" eller "1492". */
function edtfText(s) {
  const m = /^(-?\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(s.replace(/[~?%]/g, ''));
  if (!m) return null;
  const y = formatYear(Number(m[1]));
  return [m[3] && Number(m[3]), m[2] && MONTHS_SHORT[Number(m[2]) - 1], y].filter(Boolean).join(' ');
}
/** Etappens tid ur edtf, annars ur from och to (hela år). */
function legTime(leg) {
  const parts = (leg.edtf ?? '').split('/').map(edtfText);
  const approx = (leg.edtf ?? '').includes('~') ? ui('route.approx') : '';
  if (leg.edtf && parts.every(Boolean)) return approx + parts.join('–');
  const a = Math.floor(leg.from), b = Math.floor(leg.to);
  return a === b ? formatYear(a) : `${formatYear(a)}–${formatYear(b)}`;
}

/** Färdsättet (#2600): bara där etappen har ett källbelagt mode; texten börjar med " · " så att den hänger på raden för etappen. */
const modeText = leg => leg?.mode ? ui(`route.mode.${leg.mode}`) : '';
const modeLabel = leg => leg?.mode ? ` · ${esc(modeText(leg))}` : '';

const narrowView = matchMedia('(max-width: 760px)');
// Raderna längst ner som kortet inte ska ligga bakom (#3463, som panelerna i #3418): tidslinjen, fokusraden, pausraden och krigets spelknapp
const BOTTOM_ROWS = '.timebar, #focus-bar, #pause-note, #war-play';
// Kortet hamnar inte under faktarutan eller Samtidigt-panelen, som ligger över kartan i bred skärm
const COVERS = '#detail, #panel.open, #funfact';

export class RoutePop {
  constructor(pop, { srcById, byId }) {
    Object.assign(this, { pop, srcById, byId });
    this.route = null;
    this.onEvent = () => {};
    this.onReport = null;
    this.onChange = null; // anropas med kortets vänstra-uppe-läge när det visas och med null när det stängs (main.js: namnet, kameran)
    pop.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) this.hide();
      const ev = e.target.closest('[data-event]');
      if (ev) { this.hide(); this.onEvent(ev.dataset.event); }
      const report = e.target.closest('[data-report]');
      if (report) this.onReport?.({ type: 'route', id: report.dataset.report, label: t(this.route.title), year: Math.round(this.route.start) }, report);
    });
    // Escape stänger rutan (Platt vy stängs först vid nästa Escape)
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) this.hide(); });
  }

  /** Översta kanten (i fönstret) för raderna längst ner som syns: kortet slutar ovanför dem. */
  _bottomLimit() {
    let top = innerHeight;
    for (const el of document.querySelectorAll(narrowView.matches ? `${BOTTOM_ROWS}, #detail` : BOTTOM_ROWS)) { // faktarutan är ett ark längst ner i smal skärm
      if (el.hidden || !el.offsetParent) continue;
      const r = el.getBoundingClientRect();
      if (r.height > 0) top = Math.min(top, r.top);
    }
    return top;
  }

  /**
   * Visar rutan vid klickpunkten (x, y i fönstret). hit = LinesLayer.hitTest(): { route, leg }.
   * I smal skärm (#3463) ligger kortet i stället längst ner, ovanför raderna där, och högst 80 % av ytan, så att linjens mitt
   * (dit kameran riktas, main.js) ligger fritt ovanför kortet; x och y används inte då. Annars hamnar kortet under punkten, och finns
   * det inte plats där ovanför, vid sidan; det täcker aldrig punkten. avoid (valfri, fönstrets koordinater: { left, right, top, bottom })
   * är det som ska hållas fritt, till exempel punkten med linjens namn över; utan den är det klickpunkten.
   */
  show({ route, leg }, x, y, avoid = null) {
    // Källregistret laddas vid första klicket (#337); rutan ritas om med källorna när det har kommit
    needDetails([])?.then(() => { if (this.route === route && this.leg === leg && !this.pop.hidden) this.show({ route, leg }, x, y, avoid); })
      .catch(err => console.error(err));
    const col = CAT[route.category]?.color ?? '#f1dfb4';
    const ids = [...new Set([...(route.sources ?? []), ...(leg?.sources ?? [])])];
    const links = ids.map(id => this.srcById[id]).filter(Boolean).map(s => /^https:\/\//.test(s.url ?? '')
      ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(t(s.title))}<span class="sr-only"> ${esc(ui('common.opensNewTab'))}</span></a>`
      : esc(t(s.title)));
    const ev = route.event && this.byId[route.event];
    const multi = (route.legs?.length ?? 0) > 1;
    // Ritas rutan om (källregistret har kommit) för samma väg ska utfällda avsnitt stå kvar öppna
    const same = this.route === route && this.leg === leg && !this.pop.hidden;
    const wasOpen = sel => same && !!this.pop.querySelector(`${sel}[open]`);
    const noteOpen = wasOpen('.rp-note-d'), aboutOpen = wasOpen('.rp-about');
    this.route = route; this.leg = leg;
    // Ordning (#1571): rubrik, tid, sammanfattning, noten som en hopfälld rad (oenigheten syns alltid som en rad), Läs mer,
    // och sist en hopfälld rad med källor och status. Osäkerhet göms inte: noten har sin rubrik synlig.
    const hadFocus = this.pop.contains(document.activeElement); // ritas rutan om ska fokus stanna i den (#3621)
    this.pop.innerHTML = `<button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <div class="rp-head"><span class="swatch" style="background:${esc(col)}"></span><strong>${esc(t(route.title))}</strong></div>
      <p class="rp-note">${esc(kindLabel(route.kind))} · ${esc(formatEventTime(route))}</p>
      ${multi && leg ? `<p class="rp-note">${esc(ui('route.leg'))}: ${esc(legTime(leg))}${leg.uncertain ? ` · ${esc(ui('route.uncertain'))}` : ''}${modeLabel(leg)}</p>`
        : leg?.uncertain ? `<p class="rp-note">${esc(ui('route.uncertain'))}${modeLabel(leg)}</p>` : leg?.mode ? `<p class="rp-note">${esc(modeText(leg))}</p>` : ''}
      ${route.summary ? splitParagraphs(t(route.summary)).map(x => `<p class="rp-summary">${esc(x)}</p>`).join('') : ''}
      ${route.note ? `<details class="rp-disc rp-note-d"${noteOpen ? ' open' : ''}><summary>${esc(t(route.note.title))}</summary><p>${esc(t(route.note.text))}</p></details>` : ''}
      ${ev ? `<button type="button" class="info-btn rp-more" data-event="${esc(ev.id)}">${esc(ui('route.readMore', { title: t(ev.title) }))}</button>` : ''}
      <details class="rp-disc rp-about"${aboutOpen ? ' open' : ''}><summary>${esc(ui('route.sourcesCount', { n: ids.length }))} · ${esc(reviewLabel(route.review, kindLabel(route.kind)))}</summary>
        ${links.length ? `<p class="rp-src">${links.join(', ')}</p>` : ''}
        ${this.onReport ? `<button type="button" class="link-btn report-btn" data-report="${esc(route.id)}" aria-haspopup="dialog" aria-controls="feedback">${esc(ui('feedback.reportCorrection'))}</button>` : ''}
      </details>`;
    this.pop.setAttribute('aria-label', t(route.title));
    this.pop.hidden = false;
    this.pop.scrollTop = 0;
    if (hadFocus) this.pop.querySelector('[data-close]').focus({ preventScroll: true });
    const host = this.pop.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    // Rutan hålls mellan knapparna uppe och tidslinjen nere, och rullar inuti när texten är lång
    const minTop = Math.max(8, (document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 0) - host.top + 8);
    const maxBottom = Math.min(host.height, this._bottomLimit() - host.top) - 8;
    const docked = narrowView.matches;
    this.pop.classList.toggle('route-pop-docked', docked);
    this.pop.style.maxHeight = `${Math.max(120, docked ? Math.min(maxBottom - minTop, (maxBottom - minTop) * 0.8) : maxBottom - minTop)}px`;
    const w = this.pop.offsetWidth, h = this.pop.offsetHeight;
    const { left, top } = docked ? { left: (host.width - w) / 2, top: maxBottom - h }
      : this._place(w, h, { minTop, maxBottom, width: host.width, covers: this._covers(host) }, avoid
        ? { left: avoid.left - host.left, right: avoid.right - host.left, top: avoid.top - host.top, bottom: avoid.bottom - host.top }
        : { left: x - host.left, right: x - host.left, top: y - host.top, bottom: y - host.top + 14 });
    this.pop.style.left = `${left}px`; this.pop.style.top = `${top}px`;
    this._dock = docked ? { host, maxBottom } : null;
    // Kortets övre kant i fönstret: kameran (main.js) lyfter klotet så att linjens mitt hamnar mellan knapparna överst och kortet
    this.onChange?.({ route, top: top + host.top, minTop: minTop + host.top, docked });
  }

  /** Kort och paneler som kan ligga ovanpå kartan och som kortet inte ska hamna under: deras rutor i värdens koordinater. */
  _covers(host) {
    return [...document.querySelectorAll(COVERS)].filter(el => !el.hidden && el.offsetParent).map(el => el.getBoundingClientRect())
      .filter(r => r.width > 0 && r.height > 0)
      .map(r => ({ left: r.left - host.left, right: r.right - host.left, top: r.top - host.top, bottom: r.bottom - host.top }));
  }

  /**
   * Platsen för kortet (w × h) i värdens koordinater: under det som ska hållas fritt (a), annars över det, annars vid sidan (höger, vänster), den
   * första som ryms inom ytan och inte hamnar under ett annat kort; ryms ingen, så nära som får plats.
   */
  _place(w, h, { minTop, maxBottom, width, covers = [] }, a) {
    const clampX = x => Math.min(Math.max(8, x), width - w - 8), clampY = y => Math.max(minTop, Math.min(y, maxBottom - h));
    const cx = clampX((a.left + a.right) / 2 - w / 2), cy = clampY((a.top + a.bottom) / 2 - h / 2);
    const free = (left, top) => left >= 8 && left + w <= width - 8 && top >= minTop && top + h <= maxBottom
      && !covers.some(c => left < c.right && left + w > c.left && top < c.bottom && top + h > c.top);
    const tries = [[cx, a.bottom], [cx, a.top - h], [a.right + 8, cy], [a.left - 8 - w, cy]];
    const ok = tries.find(([l, t]) => free(l, t));
    return ok ? { left: ok[0], top: ok[1] } : { left: cx, top: clampY(a.bottom) };
  }

  /**
   * Smal skärm utan lyft (Platt vy): kortet kortas så att det börjar under y (fönstrets koordinater), till exempel linjens mitt med namnet
   * ovanför. Kortet rullar då inuti; det blir aldrig lägre än 120 px.
   */
  fitBelow(y) {
    if (this.pop.hidden || !this._dock) return;
    const { host, maxBottom } = this._dock, room = maxBottom - (y - host.top);
    if (this.pop.offsetHeight <= room) return;
    this.pop.style.maxHeight = `${Math.max(120, room)}px`;
    this.pop.style.top = `${maxBottom - this.pop.offsetHeight}px`;
  }

  hide() {
    const was = this.route;
    this.pop.hidden = true; this.route = null;
    if (was) this.onChange?.(null);
  }
}
