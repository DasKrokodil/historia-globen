// Teckenförklaring och klickruta för religionslagret (#166). Båda är vanliga
// HTML-element över globen (inte en del av kartbilden), och all text kommer ur
// data/ui/ via ui() och religions.json via t(). I fokusläget förklarar samma ruta också krigsområdena (#236)
// och säger vilka lager som är dämpade, med en knapp för att visa dem som vanligt (#235).
// I upptäcktsvyn (#101) står där vad "upptäckt" och dimman betyder, och krediten för kartbilderna.
import { t, CAT, formatYear, symbolImg } from '../model.js';
import { ui, LANG } from '../i18n.js';
import { areaKindWord } from '../area-kind.js';
import { speciesMark } from './species-mark.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cleanName = n => String(n).replace(/^\((.*)\)$/, '$1'); // "(Kingdom of France)" → "Kingdom of France"
// Svenskans löptext har gemener; andra språk behåller namnets skrivsätt (tyska substantiv har versal).
const religionName = r => LANG === 'sv' ? t(r.name).toLowerCase() : t(r.name);

const OBSTACLES = '.funfact, .ff-tab, .detail-card, .panel, .focus-bar, .pause-note';
const GAP = 10; // luft mellan förklaringen och det som ligger under
const HINT_KEY = 'hg-rel-tip'; // tipsraden har visats (#308)
const DISCOVERY_KEY = 'hg-discovery-legend-open'; // den hopfällda upptäcktsvyn (#375)

const LOW_LANDSCAPE = '(max-height: 480px) and (orientation: landscape)'; // samma gräns som låg liggande yta i css/style.css

/**
 * Lägger förklaringen under rubriken uppe till vänster och ger dess topp i px. I låg liggande yta (liggande telefon, #3606) kan stegknapparna eller, medan
 * ett land följs, följarket ligga över knappen (css/style.css lägger den då 110 px över kanten): då flyttas den överst till vänster, ovanför rubriken,
 * om det ryms (data-low-top, som css läser). Bara när något täcker den, så att alla andra ytor ligger som förut.
 * Med raden som alltid syns (flödets enhet och källa, #3750) är rutan högre och ryms inte där, och likadant när rubriken står för lågt: då läggs den till höger, under knapparna (data-low-right, #5239).
 */
/** Ovankanten på ämnesraden (pillret och statusraden): där slutar det som får ligga ovanför den i vänsterkolumnen. Oändligt om ingen rad syns. */
function amneRadTop() {
  const rad = [...document.querySelectorAll('.amne-rad > :not([hidden])')].filter(e => e.getClientRects().length && getComputedStyle(e).position !== 'absolute').map(e => e.getBoundingClientRect());
  return rad.length ? Math.min(...rad.map(b => b.top)) : Infinity;
}

function legendTop(lg) {
  const mast = document.querySelector('.masthead');
  let top = Math.round((mast ? mast.getBoundingClientRect().bottom : 56) + 8);
  delete lg.dataset.lowTop; delete lg.dataset.lowRight;
  // Figurnoten ("Figurerna är illustrationer · mer") ligger under årtalet; förklaringen lägger sig under den i stället för över den (#5237)
  const not = [...document.querySelectorAll('.prova-figur-info')].find(e => !e.hidden && e.getClientRects().length);
  if (not && !matchMedia(LOW_LANDSCAPE).matches) top = Math.max(top, Math.round(not.getBoundingClientRect().bottom + 8));
  lg.style.top = `${top}px`;
  if (!matchMedia(LOW_LANDSCAPE).matches) return top;
  const me = lg.getBoundingClientRect(); // där den hamnar nu: css har en egen plats medan ett land följs
  const h = (lg.querySelector('.rl-toggle')?.offsetHeight ?? 40) + (lg.querySelector('.rl-pinned')?.offsetHeight ?? 0) + 10;
  const bar = document.querySelector(document.querySelector('.app.focusing.focus-var') ? '#focus-bar' : '.controls');
  const r = bar && !bar.hidden && bar.getClientRects().length ? bar.getBoundingClientRect() : null;
  const covered = r && me.top + h > r.top + 8 && me.top < r.bottom - 8;
  // Ämnesraden (pillret och statusraden) ligger nere till vänster: når förklaringen ner dit läggs den i högerkolumnen i stället för över raden (#5276)
  const radTop = amneRadTop();
  // Med ämnesraden synlig är vänsterkolumnen rubrikens och radens: förklaringen står alltid i högerkolumnen, så att den aldrig hamnar över pillret eller rubrikens rader
  if (radTop !== Infinity && !covered) {
    lg.dataset.lowRight = '1';
    const under = ['.top-actions', '#amnen-spela'].map(q => { const n = document.querySelector(q); return n && n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden' ? n.getBoundingClientRect().bottom : 0; });
    top = Math.round(Math.max(62, ...under) + 8);
    lg.style.top = `${top}px`;
    return top;
  }
  if (covered && (mast ? mast.getBoundingClientRect().top : Infinity) >= h + 16) { lg.dataset.lowTop = '1'; lg.style.top = '8px'; top = 8; }
  else if (covered) { // med raden som alltid syns, eller när rubriken står för lågt för att förklaringen ska rymmas ovanför den (gamla ytan i 800 × 360, #5239): till höger, under knapparna
    lg.dataset.lowRight = '1';
    top = Math.round((document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 62) + 8);
    lg.style.top = `${top}px`;
  }
  return top;
}

/** Tecknet för en post i människans spridning (#1094), som på kartan (layers/spread.js): formen bär betydelsen, inte färgen. */
function spreadSwatch({ kind, certainty, color }) {
  const c = esc(color);
  if (kind === 'area') return `background:repeating-linear-gradient(45deg,${c} 0 1.5px,transparent 1.5px 5px);border:1.5px dashed ${c};box-sizing:border-box`;
  return `background:none;width:26px;height:0;flex:none;align-self:center;border-top:3px ${certainty === 'huvudvag' ? 'dashed' : 'dotted'} ${c}`;
}

export class ReligionLegend {
  constructor({ legend, pop }) {
    Object.assign(this, { legend, pop });
    this.onFacts = () => {};
    document.addEventListener('figurnot-andrad', () => this.fitSoon?.()); // noten visas, döljs eller viks ut: förklaringen flyttas så att ingen text ligger över annan (#5237)
    this.onKeep = () => {};
    this.onAbout = () => {}; // knappen "Läs om religionerna" (#308)
    this.onChooseLayers = () => {}; // knappen Välj lager under ett tema (#3467)
    this.hint = false;       // tipsraden visas (#308)
    // Hopfälld från början så att kartan är fri. Första gången religionslagret slås på öppnas den tillsammans med tipset (#1868).
    const wide = matchMedia('(min-width: 761px)');
    this.open = false;
    this.narrow = !wide.matches; // människans spridning: posterna är hopfällda i smal skärm (#1418)
    this.spreadOpen = new Set(); // de poster (rubrikerna) som är utfällda i smal skärm
    this.discoveryOpen = true;
    try { this.discoveryOpen = sessionStorage.getItem(DISCOVERY_KEY) !== '0'; } catch { /* utan lagring */ }
    wide.addEventListener('change', () => { this.open = false; this.narrow = !wide.matches; this.render(); this.fit(); });
    legend.addEventListener('click', e => {
      if (e.target.closest('[data-hint-close]')) { this.closeHint(); return; }
      if (e.target.closest('[data-about]')) { this.onAbout(); return; }
      if (e.target.closest('[data-choose-layers]')) { this.onChooseLayers(); return; }
      const keep = e.target.closest('[data-keep]');
      if (keep) { this.onKeep(keep.dataset.keep === '1'); return; }
      const li = e.target.closest('li[data-religion]');
      if (li) { this.onPin(li.dataset.religion); return; }
      const more = e.target.closest('[data-spread-toggle]');
      if (more) { this.toggleSpread(more.dataset.spreadToggle); return; }
      if (!e.target.closest('.rl-toggle')) return;
      if (this.focus?.discovery) {
        this.discoveryOpen = !this.discoveryOpen;
        try { sessionStorage.setItem(DISCOVERY_KEY, this.discoveryOpen ? '1' : '0'); } catch { /* utan lagring */ }
      } else this.open = !this.open;
      this.render(); this.fit();
    });
    // Upptäcktsvyns hopfällda avsnitt (#1571): öppet läge minns vi här, så att det står kvar när panelen ritas om
    this.sect = { read: false, images: false };
    this.legend.addEventListener('toggle', e => {
      const d = e.target.closest?.('details[data-sect]');
      if (d && this.sect[d.dataset.sect] !== d.open) { this.sect[d.dataset.sect] = d.open; this.fitSoon(); }
    }, true);
    this.fit = this.fit.bind(this);
    // En andra mätning när rubrikplattan har satt sig: noten under årtalet fälls in och ut efter första mätningen, och förklaringen stod då kvar för högt (#5277)
    this.fitSoon = () => { cancelAnimationFrame(this._raf); this._raf = requestAnimationFrame(this.fit); clearTimeout(this._sen); this._sen = setTimeout(this.fit, 700); };
    addEventListener('resize', this.fitSoon);
    // Samtidigt-kortet, faktarutan, panelen och fokusraden byter höjd och plats: förklaringen får det som blir över
    const ro = new ResizeObserver(this.fitSoon);
    for (const el of document.querySelectorAll(OBSTACLES + ', .masthead, .amne-rad, #amnen-spela, .timebar')) ro.observe(el);
    const rad = document.querySelector('.amne-rad'); // ämnesraden lyfts med style (js/amnen-ark.js): förklaringen flyttas när den hamnar i vägen (#5276)
    if (rad) new MutationObserver(this.fitSoon).observe(rad, { attributes: true, attributeFilter: ['style'] });
    new MutationObserver(this.fitSoon).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    document.addEventListener('animationend', this.fitSoon, true);
    this.highlight = null; // religionen som lyses upp på kartan (#271)
    this.pinned = null;    // religionen som är vald med tryck eller Enter, så att markeringen ligger kvar
    this.onPin = () => {};
    legend.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.hint && e.target.closest('.rl-hint')) { e.stopPropagation(); this.closeHint(); return; }
      const li = e.target.closest('li[data-religion]');
      if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.onPin(li.dataset.religion); }
    });
    this.names = new Map(); // rikets namn i Cliopatria → namn på valt språk, där det finns (data/religions-polities.json)
    pop.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) this.hidePop();
      const f = e.target.closest('[data-facts]');
      if (f) { this.hidePop(); this.onFacts(f.dataset.facts); }
    });
  }

  /**
   * Tipsraden (#308): visas första gången religionslagret slås på (sparas i localStorage som hg-rel-tip, så
   * att den inte kommer igen) och försvinner när man stänger den eller slår av lagret.
   */
  setHint(on) {
    if (!on) { if (this.hint) { this.hint = false; this.render(); this.fit(); } return; }
    let seen = false;
    try { seen = localStorage.getItem(HINT_KEY) === '1'; } catch { /* utan lagring */ }
    if (seen) return;
    try { localStorage.setItem(HINT_KEY, '1'); } catch { /* utan lagring */ }
    this.hint = true; this.open = true;
    if (this.items) { this.render(); this.fit(); }
  }
  closeHint() {
    const had = this.legend.contains(document.activeElement);
    this.hint = false; this.render(); this.fit();
    if (had) this.legend.querySelector('.rl-toggle')?.focus({ preventScroll: true });
  }

  /**
   * items från ReligionsLayer.legendItems(). focus (valfritt, fokusläget): war = ett följt krigs områden syns,
   * fadable = namnen på lager som dämpas (eller skulle dämpas) och keep = om de visas som vanligt (#235).
   * discovery (upptäcktsvyn, #101) = { perspective, credit, sources: [{ title, url }], coverage, partial } eller null.
   * spread (människans spridning, #1094) = { items: [{ kind, certainty, color, title, summary, note, sources }], coast } eller null;
   *   coast = raden om kusten (#1565): modellens kust och is, eller dagens kust utanför modellens spann; tom utan områden;
   * listan är också kartans textalternativ (#1106).
   * theme (#3467) = { layers: [namn] } medan man följer ett tema, annars null: rutan Lager medan du följer visas då alltid, med lagren som temat visar,
   * knappen Välj lager (öppnar Lager) och att lagren och kartans läge blir som innan när temat avslutas. Samma ruta och samma rad om dämpade
   * lager (Visa som vanligt) som platsen och de andra fokusen har; de får inte raderna om temat.
   * images (bildlagren, #1096) = [{ id, title, text, keys: [{ swatch, text }], sources: [{ title, url }], pinned }] (pinned = { swatch, text, source: { url, text } }: raden som syns även när listan är hopfälld) eller null: skivor med en text om
   * osäkerheten, till exempel istidens kust, som annars bara syns som färg.
   * Finns inget att förklara döljs rutan.
   */
  update(items, focus = {}) {
    this.items = items;
    this.focus = focus;
    this.render(); this.fit();
  }

  render() {
    const items = this.items ?? [], { areas = false, war = false, fadable = [], keep = false, discovery = null, spread = null, images = null, theme = null } = this.focus ?? {};
    if (!items.length && !areas && !war && !fadable.length && !discovery && !spread && !images && !theme) { this.legend.hidden = true; this.legend.textContent = ''; this._html = ''; return; }
    const unsure = items.some(i => i.unsure), inherited = items.some(i => i.inherited);
    const title = (items.length ? 1 : 0) + (areas ? 1 : 0) + (war ? 1 : 0) + (discovery ? 1 : 0) + (spread ? 1 : 0) + (images?.length ?? 0) + (theme ? 1 : 0) > 1 ? ui('legend.title')
      : items.length ? ui('legend.religions') : areas ? ui('legend.empires') : war ? ui('legend.warAreas') : discovery ? discovery.title
      : spread ? ui('legend.spread') : images ? images[0].title : ui('legend.followLayers');
    const open = discovery ? this.discoveryOpen : this.open;
    const religionsHtml = !items.length ? '' : `<ul>${items.map(({ religion: r, sure, unsure: u, inherited: i }) =>
      `<li data-religion="${esc(r.id)}" tabindex="0" role="button" aria-pressed="${this.pinned === r.id}" class="${this.highlight === r.id ? 'on' : ''}" title="${esc(ui('legend.highlightReligion', { religion: religionName(r) }))}"><span class="swatch" style="background:${esc(r.color)}"></span>${symbolImg(r)}<span class="rl-name">${esc(t(r.name))}${
        sure ? '' : u ? ` <em>${esc(ui('legend.unsure'))}</em>` : i ? ` <em>${esc(ui('legend.inherited'))}</em>` : ''}</span></li>`).join('')}</ul>${
      unsure ? `<p class="rl-note"><span class="swatch rl-unsure"></span>${esc(ui('legend.unsureNote'))}</p>` : ''}${
      inherited ? `<p class="rl-note"><span class="swatch rl-inherited"></span>${esc(ui('legend.inheritedNote'))}</p>` : ''}${
      // Uppgift saknas (#4317): områden utan färg, också kolonier, där kolonialmaktens religion inte visas
      `<p class="rl-note rl-missing"><span class="swatch" aria-hidden="true" style="background:transparent;border:1px solid var(--line)"></span>${esc(ui('legend.missingNote'))}</p>`}`;
    // Krigsskådeplatsen: skraffering i krigets färg med hel kantlinje, som på kartan (wars.js)
    const warHtml = !war ? '' : `<div class="rl-war"><p class="rl-note rl-row"><span class="swatch rl-hatch" style="--war:${esc(CAT.krig.color)}"></span>${esc(ui('legend.warNote'))}</p>
      <p class="rl-note">${esc(ui('legend.continentNote'))}</p></div>`;
    const areasHtml = !areas ? '' : `<div class="rl-areas">${this.empireLegend?.softEdge ? `<p class="rl-note"><span class="swatch rl-soft"></span>${esc(this.empireLegend.softEdge)}</p>` : ''}
      ${this.empireLegend?.influence ? `<p class="rl-note"><span class="swatch rl-influence"></span>${esc(this.empireLegend.influence)}</p>` : ''}</div>`;
    // Människans spridning (#1094): samma tecken som på kartan (område med snedstreck och streckad kant, våg med streck
    // eller prickar), vad varje post bygger på och dess källor. Listan är kartans textalternativ (#1106).
    // I smal skärm (#1418) visas bara namn, tecken och säkerhet per post; sammanfattningen, noten och källorna fälls ut per
    // post med en riktig knapp i rubriken (aria-expanded, tangentbord). I bred skärm står allt utfällt som förut.
    const narrow = !!this.narrow;
    const spreadHtml = !spread ? '' : `<div class="rl-spread" style="margin-top:6px;padding-top:4px;border-top:1px solid var(--line)"><p class="rl-note">${esc(ui('legend.spreadNote'))}</p>${spread.coast ? `<p class="rl-note" data-spread-coast>${esc(spread.coast)}</p>` : ''}<ul>${spread.items.map((i, n) => {
      const isOpen = !narrow || this.spreadOpen?.has(i.title), id = `rl-spread-more-${n}`;
      const head = narrow
        ? `<button type="button" class="rl-spread-toggle" data-spread-toggle="${esc(i.title)}" aria-expanded="${isOpen}" aria-controls="${id}"><span>${esc(i.title)}</span><span class="sr-only">, ${esc(ui('legend.spreadDetails'))}</span><span class="rl-chev" aria-hidden="true"></span></button>`
        : esc(i.title);
      return `<li class="rl-spread-item" style="display:block;margin-top:6px"><div class="rl-note rl-row"><span class="swatch" aria-hidden="true" style="${spreadSwatch(i)}"></span>${i.kind === 'wave' && i.certainty !== 'huvudvag' ? '<span aria-hidden="true">?</span>' : ''}<span><h3 class="rl-spread-head">${head}</h3> <em>(${esc(ui(`spread.certainty.${i.certainty}`))})</em>${i.species ? ` <span class="rl-species" style="display:inline-flex;align-items:center;gap:4px;white-space:nowrap">${speciesMark(i.species.marker, i.color, 24)}${esc(i.species.name)}</span>` : ''}</span></div>
        <p class="rl-spread-text" id="${id}" ${isOpen ? '' : 'hidden'}>${esc(i.summary)}${i.note ? ` ${esc(i.note)}` : ''}${i.sources.length ? ` ${esc(ui('legend.spreadSources'))} ${
          i.sources.map((s, k) => `<a class="rl-spread-src" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${k + 1}<span class="sr-only"> ${esc(s.title)} ${esc(ui('legend.newTab'))}</span></a>`).join(', ')}.` : ''}</p></li>`;
    }).join('')}</ul></div>`;
    // Bildlagren (#1096): ett tecken som på kartan (ljus yta med snedstreck och mörk kant), osäkerheten i text och källorna.
    // När bara bildlagret förklaras står skivans rubrik i knappen (så att "modell" syns hopfälld i mobil) och upprepas inte.
    // Har raden keys (#1564) står ett tecken per ytstil på egen rad, och rubriken och texten står utan tecken.
    const imagesHtml = !images ? '' : images.map(n => { const keyed = !!n.keys?.length; return `<div class="rl-images" data-image-note="${esc(n.id)}">
      ${n.title === title ? '' : `<p class="rl-note rl-row">${keyed || n.pinned ? '' : '<span class="swatch rl-shelf" aria-hidden="true"></span>'}<strong>${esc(n.title)}</strong></p>`}
      ${keyed ? n.keys.map(k => `<p class="rl-note rl-row" data-image-key="${esc(k.swatch)}"><span class="swatch rl-${esc(k.swatch)}" aria-hidden="true"></span>${esc(k.text)}</p>`).join('') : ''}
      ${n.fixed ? `<p class="rl-image-fixed" data-image-fixed>${esc(n.fixed)}</p>` : ''}
      <p class="rl-image-text">${n.title === title && !keyed && !n.fixed && !n.pinned ? '<span class="swatch rl-shelf" aria-hidden="true"></span> ' : ''}${esc(n.text)}${n.sources.length ? ` ${esc(ui('legend.spreadSources'))} ${
        n.sources.map((src, k) => `<a class="rl-spread-src" href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${k + 1}<span class="sr-only"> ${esc(src.title)} ${esc(ui('legend.newTab'))}</span></a>`).join(', ')}.` : ''}</p>
      ${n.credit ? `<p class="rl-note rl-image-credit" data-image-credit>${esc(n.credit)}</p>` : ''}</div>`; }).join('');
    // Flödets enhet och källa (#399, #3750) står utanför den hopfällbara listan: de ska synas så länge prickarna syns, även i mobil
    const pinned = images?.find(n => n.pinned)?.pinned;
    const pinnedHtml = !pinned ? '' : `<div class="rl-pinned" data-pinned-note><p class="rl-note rl-row"><span class="swatch rl-${esc(pinned.swatch)}" aria-hidden="true"></span><span>${esc(pinned.text)}</span></p>${
      pinned.source ? `<p class="rl-note"><a class="rl-spread-src" href="${esc(pinned.source.url)}" target="_blank" rel="noopener noreferrer">${esc(pinned.source.text)}<span class="sr-only"> ${esc(ui('legend.newTab'))}</span></a></p>` : ''}</div>`;
    // Vad symbolerna betyder (#271)
    const symbolsHtml = !items.length ? '' : `<p class="rl-note rl-sym-note">${esc(ui('legend.symbolsNote'))}</p>`;
    // Faktarutan på begäran (#308), när någon religion som syns har en
    const aboutHtml = !items.some(i => i.religion.facts) ? '' : `<button type="button" class="info-btn rl-about" data-about>${esc(ui('legend.aboutReligions'))}</button>`;
    // Tipsraden första gången lagret slås på (#308). Den står utanför den hopfällbara listan, så att den syns även i mobil.
    const hintHtml = !this.hint || !items.length ? '' : `<p class="rl-hint" role="note"><span>${esc(ui('legend.hint'))}</span><button type="button" class="rl-hint-close" data-hint-close aria-label="${esc(ui('common.close'))}">×</button></p>`;
    // Upptäcktsvyn (#375): förklaringen och kartkrediten följer samma hopfällbara kropp,
    // så att den inte täcker kartan i mobil. Den korta rubriken ligger kvar i knappen.
    const coverageHtml = !discovery || discovery.coverage == null ? '' : `<p class="rl-coverage" role="status">${esc(ui('discovery.coverage', { percent: discovery.coverage }))}</p>
      <p class="rl-note rl-coverage-note">${esc(ui('discovery.coverageNote'))}</p>`;
    const levelHtml = discovery?.partial ? `<p class="rl-note">${esc(ui('discovery.levelNote'))}</p>` : '';
    const discHtml = !discovery ? '' : `<details class="rl-sect" data-sect="read"${this.sect.read ? ' open' : ''}><summary>${esc(ui('discovery.readTitle'))}</summary><p class="rl-disc" role="note">${esc(discovery.perspective)}</p></details>`;
    // Kartbildernas kredit och filsidor (#1571): krediten står kvar att läsa i ett hopfällt avsnitt med antalet filsidor på raden;
    // filsidorna är 36 px stora rutor i en rullbar lista (under 24 px är träffytan för liten)
    const noKnowledge = discovery?.knowledgeCount === 0 ? `<p class="rl-note rl-no-knowledge">${esc(ui('discovery.noKnowledge'))}</p>` : '';
    const nSrc = discovery?.sources?.length ?? 0;
    const imagesTitle = n => String(ui('discovery.imagesTitle')[n === 1 ? 0 : 1]).replace('{n}', n);
    const creditHtml = !discovery ? '' : !nSrc ? `<p class="rl-note rl-credit">${esc(discovery.credit)}</p>`
      : `<details class="rl-sect" data-sect="images"${this.sect.images ? ' open' : ''}><summary>${esc(imagesTitle(nSrc))}</summary><p class="rl-note rl-credit">${esc(discovery.credit)} ${esc(ui('legend.filePages'))}</p><ul class="rl-files">${
        discovery.sources.map((s, i) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${i + 1}<span class="sr-only"> ${esc(s.title)} ${esc(ui('legend.newTab'))}</span></a></li>`).join('')}</ul></details>`;
    const joined = fadable.join(ui('legend.and'));
    const names = LANG === 'sv' ? joined.toLowerCase().replace(/^./, c => c.toUpperCase()) : joined;
    // Under ett tema (#3467): vad temat visar, Välj lager och att lagren blir som innan när temat avslutas (MODE_RULES.fokus.restoreFor)
    const themeHtml = !theme ? '' : `<div class="rl-follow" data-theme-layers><p class="rl-note">${esc(theme.layers.length
      ? ui('legend.themeLayers', { layers: theme.layers.join(', ') }) : ui('legend.themeLayersNone'))}</p>
      <p class="rl-note"><button type="button" class="link-btn" data-choose-layers aria-controls="layer-menu">${esc(ui('legend.chooseLayers'))}</button></p>
      <p class="rl-note" data-theme-restore>${esc(ui('legend.themeRestore'))}</p></div>`;
    const fadeHtml = !fadable.length ? '' : `<p class="rl-note rl-fade">${keep
      ? `${esc(ui('legend.layersNormal', { layers: names }))} <button type="button" class="link-btn" data-keep="0">${esc(ui('legend.dim'))}</button>`
      : `${esc(ui('legend.layersDimmed', { layers: names }))} <button type="button" class="link-btn" data-keep="1">${esc(ui('legend.showNormal'))}</button>`}</p>`;
    this.legend.setAttribute('aria-label', ui('legend.ariaLabel', { title: LANG === 'sv' ? title.toLowerCase() : title }));
    // Hopfälld i smal skärm (#309): religionerna som syns just nu som färgprickar på en rad under rubriken,
    // så att man ser vad som finns utan att förklaringen täcker globen. CSS visar raden bara i smal skärm.
    const DOTS = 9, shown = items.slice(0, items.length > DOTS + 1 ? DOTS : DOTS + 1);
    const dotsHtml = open || (!items.length && !war && !areas) ? '' : `<span class="rl-dots" aria-hidden="true">${
      shown.map(({ religion: r, sure }) => `<span class="rl-dot${sure ? '' : ' rl-dot-pale'}" style="background:${esc(r.color)}" title="${esc(t(r.name))}"></span>`).join('')}${
      items.length > shown.length ? `<span class="rl-more">+${items.length - shown.length}</span>` : ''}${
      war ? `<span class="rl-dot rl-hatch" style="--war:${esc(CAT.krig.color)}" title="${esc(ui('legend.warTheatre'))}"></span>` : ''}</span>`;
    const html = `<button type="button" class="rl-toggle" aria-expanded="${open}" aria-controls="rl-body"><span class="rl-title">${esc(title)}</span><span class="rl-chev" aria-hidden="true"></span>${dotsHtml}</button>${hintHtml}${pinnedHtml}
      <div id="rl-body" class="rl-body" ${open ? '' : 'hidden'}>${coverageHtml}${levelHtml}${discHtml}${noKnowledge}${aboutHtml}${religionsHtml}${symbolsHtml}${areasHtml}${warHtml}${spreadHtml}${imagesHtml}${creditHtml}${themeHtml}${fadeHtml}</div>`;
    // Samma innehåll ritas inte om, så att musen och tangentbordets fokus ligger kvar på raden (#271)
    if (html !== this._html) {
      const focused = this.legend.contains(document.activeElement) && document.activeElement.dataset.religion;
      // Knappen och källänkarna (#399): uppspelningen byter innehåll, och fokus får inte tappas
      const here = this.legend.contains(document.activeElement) ? document.activeElement : null;
      const focusedToggle = here?.matches('.rl-toggle'), focusedLink = here?.matches('a.rl-spread-src') ? here.href : null;
      const focusedMore = this.legend.contains(document.activeElement) ? document.activeElement.dataset?.spreadToggle : undefined;
      const scroll = this.legend.querySelector('.rl-body')?.scrollTop ?? 0;
      this.legend.innerHTML = this._html = html;
      const body = this.legend.querySelector('.rl-body'); if (body) body.scrollTop = scroll;
      if (focused) this.legend.querySelector(`[data-religion="${focused}"]`)?.focus({ preventScroll: true });
      if (focusedMore !== undefined) [...this.legend.querySelectorAll('[data-spread-toggle]')].find(b => b.dataset.spreadToggle === focusedMore)?.focus({ preventScroll: true });
      if (focusedToggle) this.legend.querySelector('.rl-toggle')?.focus({ preventScroll: true });
      if (focusedLink) [...this.legend.querySelectorAll('a.rl-spread-src')].find(a => a.href === focusedLink)?.focus({ preventScroll: true });
    }
    this.legend.toggleAttribute?.('data-bara-tema', !!theme && title === ui('legend.followLayers')); // bara temats lagerruta: göms i nya sidan (css, #4572)
    this.legend.hidden = false;
  }

  /** Fäller ut eller ihop en post i människans spridning (smal skärm, #1418); tangentbordsfokus ligger kvar på knappen. */
  toggleSpread(title) {
    if (!this.spreadOpen) this.spreadOpen = new Set();
    if (!this.spreadOpen.delete(title)) this.spreadOpen.add(title);
    this.render(); this.fit();
  }

  /** Lägger förklaringen under rubriken uppe till vänster och begränsar listans höjd så att den slutar
   *  ovanför det som ligger under: Samtidigt-kortet (eller fliken), faktarutan, panelen och fokusraden (#193).
   *  Får listan för lite plats fälls den ihop till knappen; listan scrollas om den är för hög. */
  fit() {
    const lg = this.legend;
    if (lg.hidden) return;
    const top = legendTop(lg);
    const mast = lg.dataset.lowTop ? document.querySelector('.masthead') : null; // ovanför rubriken: listan slutar där rubriken börjar
    const body = lg.querySelector('.rl-body'); if (!body) return;
    const open = this.focus?.discovery ? this.discoveryOpen : this.open;
    body.hidden = !open; body.style.maxHeight = '';
    if (!open) return;
    const me = lg.getBoundingClientRect();
    const tb = matchMedia(LOW_LANDSCAPE).matches ? document.querySelector('.timebar') : null; // i låg liggande yta slutar tidsraden 110 px upp, inte 150
    const nere = tb && tb.getClientRects().length ? Math.round(tb.getBoundingClientRect().top - 6) : innerHeight - 150;
    let limit = mast ? Math.min(nere, mast.getBoundingClientRect().top) : nere;
    if (!lg.dataset.lowRight) limit = Math.min(limit, amneRadTop() - 8); // till vänster slutar listan där ämnesraden (pillret, beskrivningen, statusraden) börjar (#5276, #5277)
    for (const el of document.querySelectorAll(OBSTACLES)) {
      if (el.hidden || getComputedStyle(el).display === 'none') continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.left < me.right && r.right > me.left && r.bottom > top) limit = Math.min(limit, r.top);
    }
    const head = lg.querySelector('.rl-toggle').offsetHeight + (lg.querySelector('.rl-hint')?.offsetHeight ?? 0) + (lg.querySelector('.rl-pinned')?.offsetHeight ?? 0);
    const room = limit - GAP - top - head - 14; // 14 = rutans utfyllnad
    if (room < 56) body.hidden = true; // för lite plats: bara knappen syns
    else body.style.maxHeight = `${Math.floor(room)}px`;
  }

  /**
   * Visar en ruta vid klickpunkten (x, y i fönstret) med religionen och riket på platsen (#194).
   * hit.here = rikena på just den platsen (ReligionsLayer.polityAt), det mest träffande först; saknas den
   * (rikenas gränser kunde inte laddas, eller klicket hamnade mellan dem) visas rikena i området.
   */
  showPop(hit, x, y) {
    const { religion: r, snapshot, polities, here, loading } = hit;
    const name = p => { const n = cleanName(p.name); return this.names.get(n) ?? n; };
    let head = esc(t(r.name)) + (snapshot.inherited ? ` ${esc(ui('legend.inherited'))}` : ''), where;
    if (loading) {
      where = `<p class="rp-note">${esc(ui('legend.loadingEmpire'))}</p>`;
    } else if (here?.length) {
      const names = [...new Set(here.map(name))]; // "(Kingdom of France)" och "Kingdom of France" visas en gång
      head += ` · ${esc(names[0])}`;
      where = names.length > 1 ? `<p>${esc(ui('legend.alsoHere', { empires: names.slice(1, 3).join(', ') }))}</p>` : '';
    } else {
      const names = polities.map(name);
      where = `<p>${names.length <= 3
        ? esc(ui('legend.empireNames', { empires: names.join(', ') }))
        : esc(ui('legend.oneOfEmpires', { count: names.length, religion: religionName(r) }))}</p>`;
    }
    this.pop.innerHTML = `<button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <div class="rp-head"><span class="swatch" style="background:${esc(r.color)}"></span>${symbolImg(r)}<strong>${head}</strong></div>
      ${where}
      ${snapshot.inherited ? this.inheritedNote(hit, name) : snapshot.sure === false ? `<p class="rp-note">${esc(ui('legend.unsureArea'))}</p>` : ''}
      ${this.conversionNote(hit)}
      ${r.facts ? `<button type="button" class="info-btn rp-more" data-facts="${esc(r.id)}">${esc(ui('legend.moreReligion', { religion: religionName(r) }))}</button>` : ''}
      ${here?.[0]?.wikipedia && /^https:\/\/[a-z]+\.wikipedia\.org\//.test(here[0].wikipedia) ? `<a class="rp-wiki" href="${esc(here[0].wikipedia)}" target="_blank" rel="noopener noreferrer">${esc(ui('legend.empireWikipedia', { empire: name(here[0]) }))}<span class="sr-only"> ${esc(ui('legend.newTab'))}</span><span aria-hidden="true"> ↗</span></a>` : ''}`;
    this.pop.hidden = false;
    const host = this.pop.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const w = this.pop.offsetWidth, h = this.pop.offsetHeight;
    const left = Math.min(Math.max(8, x - host.left - w / 2), host.width - w - 8);
    const top = Math.min(Math.max(8, y - host.top + 14), host.height - h - 8);
    this.pop.style.left = `${left}px`; this.pop.style.top = `${top}px`;
  }

  /**
   * Meningen om rikets religionsbyte (conversion.note i religions.json, #2162), till exempel att källorna skiljer sig om
   * hur Ghanariket blev muslimskt. Den visas bara när området har religionen som riket bytte till, från bytets år. Före bytet visas
   * meningen om religionen före kristnandet (before.note, #866) när området har den religionen.
   */
  conversionNote(hit) {
    const { religion: r, snapshot: s, polities, here } = hit;
    if (s.inherited) return '';
    const p = here?.[0] ?? (polities.length === 1 ? polities[0] : null);
    const c = p?.conversion, b = p?.before;
    // Före kristnandet (before.note, #866): meningen om varför riket visas med sin äldre religion, till bytets år (eller until)
    if (b?.note && b.religion === r.id && s.start < (c?.since ?? b.until ?? Infinity)) return `<p class="rp-note">${esc(t(b.note))}</p>`;
    return c?.note && c.religion === r.id && s.start >= c.since ? `<p class="rp-note">${esc(t(c.note))}</p>` : '';
  }

  /**
   * Förklaringen för ett ärvt område (#269): varför riket på platsen inte har någon religion i lagret, och
   * att området visas med religionen det hade tidigare, med året och rikena där den senast stod i faktarutan.
   */
  inheritedNote(hit, name) {
    const { religion: r, snapshot: s, polities, here } = hit;
    const p = here?.[0] ?? (polities.length === 1 ? polities[0] : null);
    const later = p && [p.since, p.conversion?.since].find(y => y > s.start);
    const reason = !p ? ui('legend.missingReligionHere')
      : p.rule === 'saknas' ? ui('legend.missingReligion', { empire: name(p) })
      : later ? ui('legend.laterReligion', { empire: name(p), year: formatYear(later) })
      : /%/.test(p.text ?? '') ? ui('legend.censusReligion', { empire: name(p) })
      : ui('legend.noLayerReligion', { empire: name(p) });
    const from = [...new Set(s.inherited.from.map(n => name({ name: n })))];
    const empires = from.length <= 3 ? from.join(', ') : ui('legend.andMore', { empires: from.slice(0, 2).join(', ') });
    return `<p class="rp-note">${esc(ui('legend.inheritedArea', {
      reason, religion: religionName(r), year: formatYear(s.inherited.until), empires,
    }))}</p>`;
  }

  hidePop() { this.pop.hidden = true; }

  /**
   * Liten ruta med religionens symbol och namn där muspekaren är (#271), innan man klickar. tip = elementet
   * #religion-tip. hit = ReligionsLayer.hitTest(), eller null för att dölja rutan.
   */
  showTip(tip, hit, x, y) {
    if (!hit) { tip.hidden = true; return; }
    const { religion: r, snapshot: s } = hit;
    const html = `<span class="swatch" style="background:${esc(r.color)}"></span>${symbolImg(r)}<span>${esc(t(r.name))}${
      s.inherited ? ` <em>${esc(ui('legend.inherited'))}</em>` : s.sure === false ? ` <em>${esc(ui('legend.unsure'))}</em>` : ''}</span>`;
    if (tip._html !== html) tip.innerHTML = tip._html = html;
    tip.hidden = false;
    const host = tip.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const w = tip.offsetWidth;
    tip.style.left = `${Math.min(Math.max(8, x - host.left + 14), host.width - w - 8)}px`;
    tip.style.top = `${Math.max(8, y - host.top + 16)}px`;
  }
}

/** Välj ett rike när flera kartområden överlappar vid samma punkt. */
export class EmpireAreaPop {
  constructor(pop) {
    this.pop = pop;
    this.items = [];
    this.onChoose = () => {};
    this.onClose = () => {};
    pop.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) { this.onClose(); return; }
      const button = e.target.closest('[data-empire-choice]');
      const item = button && this.items[Number(button.dataset.empireChoice)];
      if (!item) return;
      this.hide();
      this.onChoose(item);
    });
  }

  show(items, x, y) {
    this.items = items;
    this.pop.innerHTML = `<button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <h3 class="rp-head">${esc(ui('empire.areaChoose'))}</h3>
      <ul class="empire-area-choices">${items.map((item, i) => `<li><button type="button" class="empire-area-choice" data-empire-choice="${i}">
        <span class="swatch${item.state ? ' swatch-rhombus' : ''}" style="background:${esc(item.color)}"></span><span>${esc(item.label)}${item.state && item.span ? ` <span class="empire-area-span">${esc(item.span)}</span>` : ''}</span></button></li>`).join('')}</ul>`;
    this.pop.hidden = false;
    const host = this.pop.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const w = this.pop.offsetWidth, h = this.pop.offsetHeight;
    this.pop.style.left = `${Math.min(Math.max(8, x - host.left - w / 2), host.width - w - 8)}px`;
    this.pop.style.top = `${Math.min(Math.max(8, y - host.top + 14), host.height - h - 8)}px`;
    this.pop.querySelector('[data-empire-choice]')?.focus({ preventScroll: true });
  }

  hide() {
    this.pop.hidden = true;
    this.items = [];
  }
}

/**
 * Rikesförklaringen (#437). Den delar placering, mobilformat och tangentbordsmönster med
 * ReligionLegend men visas bara när besökaren väljer "Vilket område?" i Lager. Det gör att
 * Riken fortfarande kan vara på vid start utan att en ruta täcker globen (#427, #428).
 */
export class EmpireLegend {
  constructor({ legend }) {
    this.legend = legend;
    this.items = [];
    this.text = {};
    this.visible = false;
    this.open = matchMedia('(min-width: 761px)').matches;
    this.highlight = null;
    this.pinned = null;
    this.onPin = () => {};
    this.onClose = () => {};
    const wide = matchMedia('(min-width: 761px)');
    wide.addEventListener('change', () => { this.open = wide.matches; this.narrow = !wide.matches; this.render(); this.fit(); });
    legend.addEventListener('click', e => {
      const close = e.target.closest('[data-empire-close]');
      if (close) { this.onClose(); return; }
      const item = e.target.closest('li[data-empire]');
      if (item) { this.onPin(item.dataset.empire); return; }
      if (!e.target.closest('.el-toggle')) return;
      this.open = !this.open; this.render(); this.fit();
    });
    legend.addEventListener('keydown', e => {
      const item = e.target.closest('li[data-empire]');
      if (item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.onPin(item.dataset.empire); }
      if (e.key === 'Escape') { e.stopPropagation(); this.onClose(); }
    });
    this.fit = this.fit.bind(this);
    // En andra mätning när rubrikplattan har satt sig: noten under årtalet fälls in och ut efter första mätningen, och förklaringen stod då kvar för högt (#5277)
    this.fitSoon = () => { cancelAnimationFrame(this._raf); this._raf = requestAnimationFrame(this.fit); clearTimeout(this._sen); this._sen = setTimeout(this.fit, 700); };
    addEventListener('resize', this.fitSoon);
    const ro = new ResizeObserver(this.fitSoon);
    for (const el of document.querySelectorAll(OBSTACLES + ', .masthead')) ro.observe(el);
    new MutationObserver(this.fitSoon).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  }

  update(items, text = {}) {
    this.items = items ?? [];
    this.text = text;
    this.render(); this.fit();
  }

  setVisible(visible) {
    this.visible = visible;
    if (!visible) this.pinned = this.highlight = null;
    this.render(); this.fit();
  }

  render() {
    if (!this.visible || !this.items.length) { this.legend.hidden = true; this.legend.textContent = ''; this._html = ''; return; }
    // Områden som inte är en stat (#1300) i en egen lista, med mönsterruta och typord i stället för stjärnan
    const areas = this.items.filter(item => item.group.areaKind).sort(byName);
    // Stater utan känd gräns (#2930, capitalPoint): en egen lista med romben, bara när någon sådan punkt syns
    const states = this.items.filter(item => item.group.capitalPoint && !item.group.areaKind).sort(byName);
    const colonies = this.items.filter(item => item.colonial && !item.group.areaKind && !item.group.capitalPoint).sort(byName);
    const others = this.items.filter(item => !item.colonial && !item.group.areaKind && !item.group.capitalPoint).sort(byName);
    const item = ({ group, colonial }) => {
      const name = t(group.name);
      const kindWord = areaKindWord(group.areaKind);
      const label = kindWord ? `${name} · ${kindWord}` : colonial ? `${name} · ${this.text.colonies ?? ui('legend.colonies')}` : name;
      const mark = kindWord ? `<span class="el-area" aria-hidden="true" style="--area:${esc(group.color)}"></span>`
        : group.capitalPoint ? `<span class="el-state" aria-hidden="true" style="--state:${esc(group.color)}"></span>`
        : symbolImg(group) || '<span class="el-star" aria-hidden="true">★</span>';
      // En stat utan känd gräns (#2930): skärmläsaren hör vad romben betyder; raden öppnar också faktarutan (main.js, onPin)
      const aria = kindWord ? ` aria-label="${esc(`${name}, ${kindWord}`)}"`
        : group.capitalPoint ? ` aria-label="${esc(`${name}, ${ui('facts.kind.capitalPoint')}`)}"` : '';
      return `<li data-empire="${esc(group.id)}" tabindex="0" role="button"${aria} aria-pressed="${this.pinned === group.id}" class="${this.highlight === group.id ? 'on' : ''}" title="${esc(this.text.highlight ?? ui('legend.highlightEmpire'))}">${group.capitalPoint && !kindWord ? '' : `<span class="swatch" style="background:${esc(group.color)}"></span>`}${mark}<span class="rl-name">${esc(label)}</span></li>`;
    };
    const areasHtml = areas.length ? `<p class="el-heading">${esc(ui('legend.areaKinds'))}</p><ul>${areas.map(item).join('')}</ul>` : '';
    const statesHtml = states.length ? `<p class="el-heading">${esc(ui('legend.capitalPoint'))}</p><ul>${states.map(item).join('')}</ul>` : '';
    const more = (this.text.more ?? ui('legend.moreEmpires')).replace('{count}', others.length);
    const coloniesHtml = colonies.length ? `<p class="el-heading">${esc(this.text.colonial ?? ui('legend.colonialEmpires'))}</p><ul>${colonies.map(item).join('')}</ul>` : '';
    const othersHtml = others.length ? `<details class="el-more"><summary>${esc(more)}</summary><ul>${others.map(item).join('')}</ul></details>` : '';
    const dots = this.open ? '' : `<span class="rl-dots" aria-hidden="true">${this.items.slice(0, 10).map(({ group }) =>
      `<span class="rl-dot" style="background:${esc(group.color)}" title="${esc(t(group.name))}"></span>`).join('')}${
      this.items.length > 10 ? `<span class="rl-more">+${this.items.length - 10}</span>` : ''}</span>`;
    // Noten om tomma ytor (#4318): Cliopatria ritar inte gränser för alla stater och samhällen, så tom yta är inte "ingen stat"
    const html = `<button type="button" class="rl-toggle el-toggle" aria-expanded="${this.open}" aria-controls="el-body"><span class="rl-title">${esc(this.text.title ?? ui('legend.empires'))}</span><span class="rl-chev" aria-hidden="true"></span>${dots}</button>
      <button type="button" class="el-close" data-empire-close aria-label="${esc(ui('common.close'))}">×</button>
      <div id="el-body" class="rl-body" ${this.open ? '' : 'hidden'}>${coloniesHtml}${areasHtml}${statesHtml}${othersHtml}<p class="rl-note el-note el-no-borders">${esc(ui('legend.noBorders'))}</p><p class="rl-note el-note">${esc(this.text.highlight ?? ui('legend.highlightEmpire'))}</p></div>`;
    if (html !== this._html) {
      const focused = this.legend.contains(document.activeElement) && document.activeElement.dataset.empire;
      const scroll = this.legend.querySelector('.rl-body')?.scrollTop ?? 0;
      this.legend.innerHTML = this._html = html;
      const body = this.legend.querySelector('.rl-body'); if (body) body.scrollTop = scroll;
      if (focused) this.legend.querySelector(`[data-empire="${focused}"]`)?.focus({ preventScroll: true });
    }
    this.legend.hidden = false;
  }

  fit() {
    const lg = this.legend;
    if (lg.hidden) return;
    const top = legendTop(lg);
    const mast = lg.dataset.lowTop ? document.querySelector('.masthead') : null; // ovanför rubriken: listan slutar där rubriken börjar
    const body = lg.querySelector('.rl-body'); if (!body) return;
    body.hidden = !this.open; body.style.maxHeight = '';
    if (!this.open) return;
    const me = lg.getBoundingClientRect();
    const tb = matchMedia(LOW_LANDSCAPE).matches ? document.querySelector('.timebar') : null; // i låg liggande yta slutar tidsraden 110 px upp, inte 150
    const nere = tb && tb.getClientRects().length ? Math.round(tb.getBoundingClientRect().top - 6) : innerHeight - 150;
    let limit = mast ? Math.min(nere, mast.getBoundingClientRect().top) : nere;
    for (const el of document.querySelectorAll(OBSTACLES)) {
      if (el.hidden || getComputedStyle(el).display === 'none') continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.left < me.right && r.right > me.left && r.bottom > top) limit = Math.min(limit, r.top);
    }
    const head = lg.querySelector('.rl-toggle').offsetHeight;
    const room = limit - GAP - top - head - 14;
    if (room < 56) body.hidden = true;
    else body.style.maxHeight = `${Math.floor(room)}px`;
  }
}

const byName = (a, b) => t(a.group.name).localeCompare(t(b.group.name), 'sv');
