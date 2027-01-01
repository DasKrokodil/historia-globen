// Visste du?-kortet (hette Samtidigt-kortet till #1867; knappen och listan heter fortfarande Samtidigt): fun facts och annat som hände
// samtidigt (till exempel när ett krig bryter ut). Kortet visas när året ligger inom postens intervall, med bågar på globen
// mellan de platser som hör ihop. Det kan fällas ihop till en flik (#120).
// I smal skärm (högst 760 px) är kortet en panel underifrån med tre lägen (#239): stängd (handtag och
// rubrikraden), halv och hel. Man drar i handtaget eller trycker på det, och kortet stängs när man drar i globen.
import { CAT, CAT_ICON, REVIEW, REGIONS, region, t, formatYear, formatEventTime, styleFor, isVisibleReview, reviewLabel, REVIEW_SUBJECT_HELP, needDetails, pluralUi } from '../model.js';
import { funfactTiming, gapFigure, distanceFigure, rulerLayout, arcLit } from '../samtidighet.js';
import { compare } from '../perspektiv.js';
import { ui, LANG, langAttr } from '../i18n.js';
import { say, clearStatus } from './status.js';

// Kortets slag (funfact, war, empire, vanished); rubriken står i ff.kind.<slag> i data/ui/ (#670)
const kindLabel = kind => ui(`ff.kind.${kind}`);

/**
 * Relationen i tid för en fun fact, enligt definitionen av "samtidigt" (#1311): "Samtidigt", "Ungefär samtidigt",
 * "Nära i tid: 33 år isär" (med "cirka" när ett årtal är ungefärligt) eller "Jämför avstånd i tid". Tom utan relation.
 */
export function relationLabel(f, byId) {
  const { relation, years, approx } = funfactTiming(f, byId);
  if (relation === 'together') return ui(approx ? 'ff.relation.togetherApprox' : 'ff.relation.together');
  if (relation === 'near') return pluralUi(approx ? 'ff.relation.nearApprox' : 'ff.relation.near', years);
  if (relation === 'apart') return ui('ff.relation.apart');
  return '';
}

/**
 * Rikets berättelse (#171): rikets nyckelår (facts.milestones i empires/index.json) som kort
 * i Samtidigt-kortet när man följer riket i Fokus. Kortet visas från nyckelåret till året före
 * nästa nyckelår, högst 25 år. Länkade händelser (events) visas som knappar, inte som text.
 */
export function empireStory(group, byId) {
  const ms = [...(group?.facts?.milestones ?? [])].sort((a, b) => a.year - b.year);
  return ms.map((m, i) => ({
    id: `empire-${group.id}-${m.year}`, kind: 'empire', year: m.year, empire: t(group.name), vanished: !!group.vanished, // försvunnet land (#72)
    area: !!group.areaKind, // område som inte är en stat (#1300): "Områdets berättelse", aldrig "Rikets"
    show: [m.year, Math.min((ms[i + 1]?.year ?? Infinity) - 1, m.year + 25)],
    events: (m.events ?? []).filter(id => byId[id]),
    label: t(m.label) || formatYear(m.year), title: t(m.title), body: t(m.text), mapNote: t(m.mapNote),
    sources: m.sources ?? [], review: group.facts.review,
  }));
}
// Panelens lägen i smal skärm (#239), från minst till störst
const SHEET = ['closed', 'half', 'full'];
const narrow = matchMedia('(max-width: 760px)');
const shortPhone = matchMedia('(max-width: 760px) and (max-height: 740px)'); // samma höjd som "Kort telefon" i css/style.css (#5507)
// Surfplatta (#4179, S-16): 761-1100 px, och iPad med pekskärm upp till 1194 px (iPad Pro 11 liggande, 1180 px för iPad Air). Där börjar kortet också hopfällt.
const tabletStart = matchMedia('(min-width: 761px) and (max-width: 1100px), (pointer: coarse) and (min-width: 761px) and (max-width: 1194px)');
const HINT_KEY = 'hg-ff-drag-hint'; // "Visa mer" vid handtaget har visats (#310, ny text #4215)
const HINT_MS = 6000;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Väljer en redan synlig fun fact med en uttrycklig, jämn turordning mellan
 * världsdelarna. En fact får vara kandidat för varje världsdel där någon av
 * dess länkade händelser ligger. Vid lika många tidigare val bryter seedet
 * lika, och nästa fact inom världsdelen väljs också deterministiskt. De fem
 * senast visade facts hoppas över när det finns en annan kandidat i tur.
 */
export function pickBalancedFunFact(funfacts, byId, counts, seed, recent = []) {
  const candidates = new Map(REGIONS.map(name => [name, []]));
  for (const fact of funfacts) {
    if (fact.kind || !isVisibleReview(fact.review)) continue;
    const regions = new Set(fact.events.map(id => byId[id]).filter(Boolean).map(event => {
      const [lon, lat] = event.location?.coordinates ?? [event._lon, event._lat];
      return Number.isFinite(lat) && Number.isFinite(lon) ? region(lat, lon) : null;
    }).filter(Boolean));
    for (const name of regions) candidates.get(name)?.push(fact);
  }
  const available = REGIONS.filter(name => candidates.get(name)?.length);
  if (!available.length) return null;
  const least = Math.min(...available.map(name => counts.get(name) ?? 0));
  const tied = available.filter(name => (counts.get(name) ?? 0) === least);
  const selectedRegion = tied[seed % tied.length];
  const options = candidates.get(selectedRegion);
  // Regionbalansen väljs före rotationen. Därmed blir inte den datatätaste
  // världsdelen vanligare bara för att en annan nyss har visats.
  const fresh = options.filter(fact => !recent.includes(fact.id));
  const rotation = fresh.length ? fresh : options;
  const fact = rotation[Math.floor(seed / tied.length) % rotation.length];
  counts.set(selectedRegion, (counts.get(selectedRegion) ?? 0) + 1);
  return { fact, region: selectedRegion };
}

export class FunFacts {
  constructor(els, { funfacts, byId, srcById, styles, surprise }) {
    Object.assign(this, els);
    this.all = funfacts; this.byId = byId; this.srcById = srcById; this.styles = styles;
    this.active = []; this.index = 0; this.shownKey = '';
    this.story = []; // rikets berättelse i fokus (#171), sätts av main.js
    this.pre = this.root.querySelector('.ff-pre');
    // En bild som inte laddas visar annars webbläsarens trasiga-bild-ikon (#5051, F-22): bilden döljs, ramen och bildtexten står kvar.
    // error bubblar inte, därför fångas den på vägen ner. Egenskapen display (inte hidden), eftersom .ff-pic img sätter display: block.
    for (const box of [this.pics, this.events]) box?.addEventListener('error', ev => { if (ev.target?.tagName === 'IMG') ev.target.style.display = 'none'; }, true);
    this.enabled = true; // fun facts är ett eget lager som kan slås av
    this.onArcs = () => {};
    this.linkAll = () => false; // provläget Överraska mig (js/overraska.js)
    this.quiet = () => false; // provläget Gissa först: kortet läses inte upp före gissningen, svaret står i texten
    this.onSelect = () => {}; // öppnar hela faktarutan ("Läs mer")
    this.onReveal = () => {}; // stänger faktarutan när fliken trycks medan rutan täcker kortet
    this.onSources = () => {};
    this.onNew = () => {};
    this.ledRegel = null; // (f, filters, themeIds) → sant, falskt eller null (som förut); provläget ?prova=amnen (#5056)
    this.onShown = () => {}; // efter att kortet ritats, före uppläsningen (provläget Överraska mig, #4459)
    this.onSynced = () => {}; // efter att fliken och kortet fått sina lägen
    this.onReopen = () => {}; // arket räknas som öppet igen vid byte till bred skärm: kortets markörer ritas om
    this._announcedKey = '';
    this.announcementsEnabled = true;
    this.surprise = surprise;
    this.surpriseCounts = new Map();
    this.surpriseStep = 0;
    this.dismissed = false;
    this.held = false; this.holdTimer = 0; // kortet väntar medan beskedet om en avslutad tur står kvar (#5664)
    this.surpriseRecent = [];
    this.requestedId = null;
    this.onSurprise = () => {};
    // Kortet startar litet (#1867, "Visste du? 4": fliken i dator, stängd panel i mobil), så att globen syns först. Det öppnas när
    // besökaren trycker på det, eller av sig självt när besökaren startar uppspelningen med Spela (openForPlay). Ett eget val sparas:
    // öppnat (0) blir kvar öppet nästa gång, ihopfällt (1) likaså; utan val startar kortet litet. Den automatiska öppningen sparas aldrig:
    // `chosen` är sant bara när besökaren har valt (sparat val vid start, eller ett tryck på kortet sedan dess), och då öppnar Spela inget.
    this.minimized = true; this.chosen = false;
    try { const saved = localStorage.getItem('hg-ff-min'); this.minimized = saved !== '0'; this.chosen = saved === '0' || saved === '1'; } catch { /* utan lagring */ }
    this.peekCount = this.root.querySelector('#ff-peek-count');
    this.relation = this.root.querySelector('#ff-relation'); // relationen i tid på en egen rad under "Visste du?" (#4342)
    // Panelen i smal skärm (#239): ihopfällt kort (minimized) visas som stängd panel i stället för en flik.
    // autoClosed: stängd av att man drar i globen. Det sparas inte, och nästa nya kort öppnar panelen igen.
    this.sheet = 'half'; this.autoClosed = false;
    // På bred skärm delar faktarutan och kortet samma läsyta (#998). Detta är
    // tillfälligt och ska därför inte skriva över besökarens sparade val ovan.
    this.detailOpen = false;
    // "Visa mer" vid handtaget första gången panelen visas (#310). Utan lagring visas den varje gång.
    this.hint = this.root.querySelector('#ff-drag-hint');
    this.hintDone = false; this.hintTimer = 0;
    try { this.hintDone = localStorage.getItem(HINT_KEY) === '1'; } catch { /* utan lagring */ }
    this._initSheet();
    narrow.addEventListener('change', () => {
      // Att arket fällts ner är ett mobilläge: på bred skärm finns inget ark, och kortets händelser ska få tillbaka sina markörer (#4930)
      const reopened = !narrow.matches && !!this.autoClosed;
      if (reopened) this.autoClosed = false;
      this._show();
      if (reopened) this.onReopen();
    });
    this.next.addEventListener('click', () => { this.index = (this.index + 1) % this.active.length; this.root.scrollTop = 0; this._show(); });
    // Rullar kortet (#4268) visas en skugga längst ned så länge mer finns att läsa
    this.root.addEventListener('scroll', () => this._syncScrollCue(), { passive: true });
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => this._syncScrollCue()).observe(this.root);
    // Klippet vid hel rad (#4342) räknas om när fönstret ändras och när typsnitten har kommit (raderna flyttas då)
    let fitFrame = 0;
    const refit = () => { cancelAnimationFrame(fitFrame); fitFrame = requestAnimationFrame(() => { this._fitRows(); this._syncScrollCue(); }); };
    addEventListener('resize', refit);
    // Texten och knappraden kan få sin slutliga höjd efter första visningen (#5340). Kortets höjd ändrar inte deras, så det blir ingen rundgång.
    if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(refit); for (const el of this.root.querySelectorAll('.ff-text, .ff-foot')) ro.observe(el); }
    document.fonts?.ready.then(() => { this._fitRows(); this._syncScrollCue(); });
    this.min.addEventListener('click', () => this.setMinimized(true));
    // Kryss uppe till höger (#5350 h): döljer kortet och fliken till nästa besök. Sparas inte, så kortet är tillbaka när sidan öppnas igen.
    this.close = this.root.querySelector('#ff-close');
    this.close?.addEventListener('click', () => {
      this.dismissed = true; this._show();
      document.getElementById('amne-knapp')?.focus({ preventScroll: true }); // fokus hamnade på body när kortet försvann (#5637)
    });
    // Står faktarutan öppen i bred skärm döljs kortet (#998); ett tryck på fliken stänger då rutan, så att kortet syns direkt
    this.tab.addEventListener('click', () => { this.setMinimized(false); if (this.detailOpen && !narrow.matches) this.onReveal(); });
    // I smal skärm klipps texten efter tre rader; ett tryck på den visar hela (#168)
    this.text.addEventListener('click', () => this.root.classList.toggle('ff-open'));
    // Kortets källor räknas fram i main.js (händelsernas källor laddas först när de behövs, #337)
    this.srcBtn.addEventListener('click', () => { const f = this.active[this.index]; if (f) this.onSources(f); });
    this.surprise?.addEventListener('click', () => {
      const picked = this.nextSurprise;
      if (!picked) return;
      this.surpriseCounts.set(picked.region, (this.surpriseCounts.get(picked.region) ?? 0) + 1);
      this.surpriseStep++;
      this.surpriseRecent.push(picked.fact.id);
      if (this.surpriseRecent.length > 5) this.surpriseRecent.shift();
      this.requestedId = picked.fact.id;
      this._prepareSurprise(true);
      this.onSurprise(picked.fact, picked.region);
    });
    this._prepareSurprise();
  }

  /** Begränsa Visste du?-målet när tidslinjen följer ett fokus, så att visat år alltid kan nås (#997). */
  setSurpriseRange(getRange) {
    this.surpriseRange = getRange;
    this._prepareSurprise(true);
  }

  /** Namnet på nästa kort i knappen (#5283): de två första händelsernas rubriker ur datan, inte ett årtal som kan skilja sig från texten. */
  _surpriseTitle(fact) {
    const names = fact.events.map(id => this.byId[id] && t(this.byId[id].title)).filter(Boolean).slice(0, 2);
    if (!names.length) return formatYear(fact.show[0]);
    return new Intl.ListFormat(LANG, { type: 'conjunction' }).format(names);
  }

  /** Förhandsvalet förbrukar varken regionbalans, steg eller listan över senast visade kort (#997). */
  _prepareSurprise(force = false) {
    const range = this.surpriseRange?.() ?? null;
    const rangeKey = range ? `${range.from}:${range.to}` : '';
    if (!force && rangeKey === this.surpriseRangeKey) return;
    this.surpriseRangeKey = rangeKey;
    const choices = range ? this.all.filter(fact => fact.show[0] >= range.from && fact.show[0] <= range.to) : this.all;
    this.nextSurprise = pickBalancedFunFact(choices, this.byId, new Map(this.surpriseCounts), this.surpriseStep, this.surpriseRecent);
    if (!this.surprise) return;
    const fact = this.nextSurprise?.fact;
    this.surprise.disabled = !fact;
    this.surprise.textContent = fact ? ui('ff.surpriseTarget', { title: this._surpriseTitle(fact) }) : ui('ff.surprise');
    if (fact) this.surprise.dataset.year = String(fact.show[0]);
    else delete this.surprise.dataset.year;
  }

  /** themeIds: händelserna i temat man följer (#398), eller null. Då visas bara kort vars händelser alla ingår i temat. */
  update(year, filters, themeIds = null) {
    this.year = year;
    this._prepareSurprise();
    // Rikets berättelse hör till fokusläget och visas även när Samtidigt-lagret är av, först i kortet
    const story = this.story.filter(f => year >= f.show[0] && year <= f.show[1] && isVisibleReview(f.review));
    const active = [...story, ...(!this.enabled ? [] : this.all.filter(f =>
      year >= f.show[0] && year <= f.show[1] &&
      isVisibleReview(f.review) &&
      (this.ledRegel?.(f, filters, themeIds) ?? f.events.every(id => this.byId[id] && (themeIds ? themeIds.has(id) : filters.has(this.byId[id].category))))) // ledRegel: provläget ?prova=amnen (#5056), något led i ämnet; null = som förut
      // Kort som jämför flera händelser (samtidighet) först, sedan det som började senast, så att det nya syns
      .sort((a, b) => (b.events.length > 1) - (a.events.length > 1) || b.show[0] - a.show[0]))];
    this.year = year;
    const key = active.map(f => f.id + (f.textLater && year > f.show[0] ? '+' : '')).join('|');
    const requestedIndex = this.requestedId ? active.findIndex(f => f.id === this.requestedId) : -1;
    if (key === this.shownKey && requestedIndex < 0) { this._syncYear(); return; } // samma kort: bara årslinjen och bågarna följer året (#4222)
    // Rikets berättelse pausar uppspelningen själv (main.js), med egen orsak och eget val i Lager
    const fresh = active.some(f => f.kind !== 'empire' && !this.active.includes(f));
    this.shownKey = key; this.active = active; this.index = requestedIndex >= 0 ? requestedIndex : 0;
    this.requestedId = null;
    if (fresh && this.autoClosed === true) { this.autoClosed = false; this.sheet = 'half'; } // 'yield' (#4203) står kvar: en meny eller dialog har fällt ner arket, och det fälls inte upp av sig självt
    this._show();
    if (fresh) this.onNew();
  }

  /**
   * Besökaren startade uppspelningen med Spela (#1867): ett litet kort öppnas, så att nya kort syns och uppspelningen pausar vid dem
   * (playback.js pausar bara när kortet är öppet). Öppningen är automatisk och sparas därför inte (`hg-ff-min` rörs inte): nästa besök
   * startar litet igen. Har besökaren själv valt, öppnat eller fällt ihop kortet (`chosen`), händer inget, så ett kort som besökaren har
   * stängt står stängt. Fokus flyttas inte. Ger sant när kortet öppnades.
   */
  openForPlay() {
    if (!this.minimized || this.chosen) return false;
    this.minimized = false; this.autoClosed = false;
    this._show();
    return true;
  }

  /**
   * Startvyn (#2559): vyn Visste du? visar bara kortet och dess egna händelser, och utan öppet kort vore kartan tom. Kortet öppnas
   * därför på samma villkor som vid Spela: inte sparat, och inte när besökaren själv har öppnat eller fällt ihop kortet (`chosen`).
   * Vid själva starten (initial) i smal skärm och på surfplatta öppnas inget (#3412, #4179).
   */
  openForStart(initial = false) {
    // I smal skärm (högst 760 px) börjar kortet hopfällt (#3412, ändrar punkt 4 i beslutet 2026-12-10 för små skärmar): globen ska synas först,
    // och handtaget visar "Visste du? 1". Det gäller bara själva starten (initial); väljer besökaren vyn Visste du? i Lager öppnas kortet som förut.
    if (initial && (narrow.matches || tabletStart.matches)) return false; // också surfplatta (#4179): kortet är då en flik som kan fällas ut
    return this.openForPlay();
  }

  /** Fäll ihop kortet till en flik, eller öppna det igen. Valet sparas. */
  setMinimized(on) {
    this.minimized = on; this.autoClosed = false; this.chosen = true;
    try { localStorage.setItem('hg-ff-min', on ? '1' : '0'); } catch { /* utan lagring */ }
    this._show();
    if (!narrow.matches) (on ? this.tab : this.min).focus?.();
    else if (on && this.root.contains(document.activeElement) && this.handle) this.handle.focus({ preventScroll: true }); // Dölj i arket (#3522): fokus till handtaget, inte till en knapp som döljs
  }

  /**
   * En tur slutade (#5664): kortet och fliken väntar, så att de inte kommer tillbaka ovanpå "Turen är slut". release() visar dem igen efter en
   * kort paus (beskedet har stängts, eller det kom aldrig något); intoningen är kortets vanliga, som Lugn rörelse och reducerad rörelse stänger av.
   */
  hold() {
    clearTimeout(this.holdTimer);
    this.held = true;
    this._show();
  }

  release(pause = 300) {
    if (!this.held) return;
    clearTimeout(this.holdTimer);
    this.holdTimer = setTimeout(() => { this.held = false; this._show(); }, pause);
  }

  /** Faktarutan ersätter kortet i bred skärm, men aldrig mobilens ark. */
  setDetailOpen(open) {
    this.detailOpen = open;
    this._show();
  }

  /** Syns kortet som en öppen läsruta just nu (#4354)? Inte som flik, stängd panel eller dolt under faktarutan. */
  get shown() { return !this.root.hidden && this.sheetState !== 'closed'; }

  /**
   * Regeln om rutor som är öppna samtidigt (#4354, RUTREGEL i js/surfaces.js) ber kortet vika sig för en annan ruta. Mobil: arket fälls ner till
   * handtaget (yieldToSurface). Dator, surfplatta och liggande telefon: kortet fälls ihop till fliken, men valet sparas inte (`hg-ff-min` rörs inte)
   * och fokus flyttas inte. `chosen` blir sant, så att Spela inte öppnar kortet igen bakom den nya rutan; ett tryck på fliken öppnar det.
   */
  foldForSurface() {
    if (!this.shown) return;
    if (narrow.matches) return this.yieldToSurface();
    const hadFocus = this.root.contains(document.activeElement);
    this.minimized = true; this.chosen = true; this.autoClosed = false;
    this._show();
    if (hadFocus) this.tab.focus?.({ preventScroll: true }); // fokus ligger inte kvar i ett dolt kort
  }

  /** Panelens läge i smal skärm: stängd, halv eller hel (#239). */
  get sheetState() { return this.minimized || this.autoClosed ? 'closed' : this.sheet; }

  /** Byt panelens läge. Att stänga med handtaget är samma val som att fälla ihop kortet (sparas, ingen paus). */
  setSheet(state) {
    if (state === 'closed') return this.setMinimized(true);
    this.sheet = state;
    if (this.minimized) this.setMinimized(false);
    else { this.autoClosed = false; this._show(); }
  }

  /** Stäng panelen när man drar i globen (bara smal skärm). Valet sparas inte. */
  autoClose() {
    if (!narrow.matches || this.sheetState === 'closed' || this.root.hidden) return;
    this.autoClosed = true;
    this._show();
  }

  /**
   * En meny, panel eller dialog öppnades (#4203, ID-04): i smal skärm fälls arket ner till handtaget, så att det inte ligger över eller
   * bakom ytan. Valet sparas inte (som autoClose), men till skillnad från det öppnar inte ett nytt kort arket igen (`autoClosed` är
   * 'yield', inte true); bara ett tryck på handtaget eller kortet öppnar det. Fokus flyttas inte: ytan som öppnades har fokus.
   */
  yieldToSurface() {
    if (!narrow.matches || this.sheetState === 'closed' || this.root.hidden) return;
    this.autoClosed = 'yield';
    this._show();
  }

  /**
   * Ett ämne valdes (#5507): på en kort telefon ryms inte Spela-raden, ämnesknappen och ett halvt utfällt kort samtidigt, så arket fälls ner till
   * handtaget. Tillfälligt: valet sparas inte, och som vid yieldToSurface öppnar varken nya kort eller Spela det; bara besökarens eget tryck gör det.
   * Gäller även när året just nu saknar kort, så att nästa kort inte dyker upp halvt utfällt under Spela-raden.
   */
  foldForTopic() {
    if (!shortPhone.matches || this.sheetState === 'closed') return;
    this.autoClosed = 'amne';
    this._show();
  }

  /**
   * Handtaget (#239): ett tryck stegar stängd → halv → hel → stängd, piltangenterna upp och ner byter läge, och
   * man kan dra. Medan man drar följer kortets höjd fingret, och när man släpper väljs det läge vars höjd ligger
   * närmast. Rubrikraden öppnar också en stängd panel, så att tryckytan blir större.
   */
  _initSheet() {
    const h = this.handle;
    if (!h) return;
    const step = d => this.setSheet(SHEET[Math.max(0, Math.min(2, SHEET.indexOf(this.sheetState) + d))]);
    let drag = null;
    h.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); this._hideHint(); step(e.key === 'ArrowUp' ? 1 : -1); }
    });
    h.addEventListener('pointerdown', e => {
      if (!narrow.matches) return;
      h.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, y: e.clientY, moved: false, heights: this._measureSheet() };
      drag.h0 = drag.heights[this.sheetState];
    });
    h.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) < 8) return;
      drag.moved = true;
      this._hideHint();
      const { closed, full } = drag.heights;
      this.root.classList.add('ff-dragging');
      this.root.style.height = `${Math.max(closed, Math.min(full, drag.h0 - dy))}px`;
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if (!d.moved) { this._fitRows(); return; } // ett tryck hanteras av click
      const now = this.root.getBoundingClientRect().height;
      this.root.classList.remove('ff-dragging');
      this.root.style.height = '';
      const near = SHEET.reduce((a, b) => Math.abs(d.heights[b] - now) < Math.abs(d.heights[a] - now) ? b : a);
      this._dragged = true; // klicket som följer på ett drag ska inte också stega
      this.setSheet(near);
    };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('click', () => {
      if (this._dragged) { this._dragged = false; return; }
      this._hideHint();
      this.setSheet(SHEET[(SHEET.indexOf(this.sheetState) + 1) % 3]);
    });
    this.root.querySelector('.ff-eyebrow')?.addEventListener('click', e => {
      if (narrow.matches && this.sheetState === 'closed' && !e.target.closest('button')) this.setSheet('half');
    });
  }

  /** Kortets höjd i de tre lägena, mätt utan att något ritas (klassen byts och återställs i samma steg). */
  _measureSheet() {
    const cls = this.root.classList, cur = `ff-s-${this.sheetState}`, out = {};
    this.root.style.maxHeight = ''; // klippet vid hel rad (#4342) räknas om efter draget
    cls.remove(cur);
    for (const s of SHEET) { cls.add(`ff-s-${s}`); out[s] = this.root.getBoundingClientRect().height; cls.remove(`ff-s-${s}`); }
    cls.add(cur);
    return out;
  }

  /** Visa "Visa mer" (en etikett som passar både drag och tryck, #4215) en gång, när panelen syns i smal skärm och kan dras upp. Försvinner av sig själv. */
  _maybeHint() {
    if (!this.hint || this.hintDone) return;
    if (!this.hint.hidden) { if (this.sheetState === 'full' || !narrow.matches) this._hideHint(); return; }
    if (!narrow.matches || this.root.hidden || this.sheetState === 'full') return;
    this.hint.hidden = false;
    try { localStorage.setItem(HINT_KEY, '1'); } catch { /* utan lagring */ }
    this.hintTimer = setTimeout(() => this._hideHint(), HINT_MS);
  }

  _hideHint() {
    if (!this.hint || this.hintDone) return;
    this.hintDone = true;
    this.hint.hidden = true;
    clearTimeout(this.hintTimer);
  }

  /** Handtagets läge för skärmläsare och tangentbord. */
  _syncSheet() {
    const st = this.sheetState;
    for (const s of SHEET) this.root.classList.toggle(`ff-s-${s}`, narrow.matches && s === st);
    if (!this.handle) return;
    this.handle.setAttribute('aria-expanded', String(st !== 'closed'));
    this.handle.setAttribute('aria-label', ui('ff.handle', { state: ui(`ff.sheet.${st}`), action: ui(st === 'full' ? 'ff.handle.close' : 'ff.handle.open') }));
  }

  /**
   * Bilderna överst i kortet (#190): händelsernas bilder visas alltid, högst tre sida vid sida, utan text
   * under dem utom händelsens namn (när det är flera) och "Läs mer", som öppnar hela faktarutan med
   * bildtext, kredit och licens. Illustrationer får etiketten "Illustration" i hörnet (bildregel 2:
   * den fulla märkningen står i faktarutan). Bildlösa händelser får i stället en avsiktlig
   * reservruta med kategori, ikon, år och titel i samma rad och höjd som bildkorten (#542).
   */
  _renderPics(evs, kind) {
    const withImg = evs.filter(e => e.image), rest = evs.filter(e => !e.image);
    const shown = [...withImg, ...rest].slice(0, 3);
    this.pics.hidden = !shown.length;
    this.root.classList.toggle('ff-has-pics', !!shown.length);
    this.root.classList.remove('ff-sym');
    if (!withImg.length && kind === 'war' && evs.length) return this._renderSymbol(evs[0]);
    if (!shown.length) { this.pics.innerHTML = ''; this.pics.classList.remove('ff-hero-2', 'ff-hero-3'); return; }
    this.pics.style.setProperty('--n', shown.length);
    // Större bild först (#4264): den första riktiga bilden får mer av raden än de övriga (bredden sätts i CSS), samma radhöjd i smal skärm.
    // Bara en bild som redan finns; en reservruta eller en ensam bild (som redan fyller raden) görs inte större.
    for (const n of [2, 3]) this.pics.classList.toggle(`ff-hero-${n}`, shown.length === n && !!shown[0].image);
    this.pics.innerHTML = shown.map(e => {
      const st = styleFor(e, this.styles), img = e.image, reserve = !img;
      const icon = e.icon || CAT_ICON[e.category] || 'star';
      const category = t(CAT[e.category]?.name) || e.category;
      const year = formatYear(e.start);
      const label = !img ? '' : img.placeholder ? ui('image.placeholder') : img.kind === 'illustration' ? ui('ff.illustration') : '';
      return `<button type="button" class="ff-pic frame-${st.frame}${reserve ? ' ff-reserve' : ''}" data-id="${esc(e.id)}" aria-label="${esc(`${reserve ? `${category}, ${year}, ${t(e.title)}` : ui('ff.pictureCard')}: ${ui('ff.readMoreAbout', { title: t(e.title) })}`)}"${reserve ? ` style="--ff-reserve-color:${esc(CAT[e.category]?.color || 'var(--brass)')}"` : ''}>
        ${img ? `<img src="${esc(img.file)}" alt="" width="800" height="600">` : `<span class="ff-reserve-top" aria-hidden="true"><img class="ff-reserve-icon" src="img/icons/${esc(icon)}.svg" alt="" width="40" height="40"><span class="ff-reserve-year">${esc(year)}</span></span><span class="ff-reserve-category" aria-hidden="true">${esc(category)}</span>`}
        ${label ? `<span class="ff-badge">${esc(label)}</span>` : ''}
        <span class="ff-cap${shown.length > 1 || reserve ? '' : ' ff-cap-reserve'}"><span class="ff-name">${esc(t(e.title))}</span></span>
      </button>`;
    }).join('');
    for (const b of this.pics.querySelectorAll('.ff-pic')) b.addEventListener('click', () => this.onSelect(b.dataset.id));
  }

  /**
   * Krigskort utan bild (#237): en egenritad grafisk symbol (ikon i stor storlek på tidsålderns ram), märkt
   * "Grafisk symbol" och aldrig "Illustration", eftersom det varken är en bild eller en historisk bild.
   * Knapparna med händelserna under finns kvar, och symbolen öppnar faktarutan för krigets händelse.
   */
  _renderSymbol(e) {
    const st = styleFor(e, this.styles), icon = e.icon || CAT_ICON[e.category] || 'star';
    const category = t(CAT[e.category]?.name) || e.category;
    const year = formatYear(e.start);
    this.pics.hidden = false;
    this.root.classList.add('ff-sym');
    this.pics.classList.remove('ff-hero-2', 'ff-hero-3');
    this.pics.style.setProperty('--n', 1);
    this.pics.innerHTML = `<button type="button" class="ff-pic ff-symbol ff-reserve frame-${st.frame}" data-id="${esc(e.id)}" aria-label="${esc(`${category}, ${year}, ${t(e.title)}: ${ui('ff.readMoreAbout', { title: t(e.title) })}`)}" style="--ff-reserve-color:${esc(CAT[e.category]?.color || 'var(--brass)')}">
      <span class="ff-reserve-top" aria-hidden="true"><img class="ff-reserve-icon" src="img/icons/${esc(icon)}.svg" alt="" width="40" height="40"><span class="ff-reserve-year">${esc(year)}</span></span>
      <span class="ff-reserve-category" aria-hidden="true">${esc(category)}</span>
      <span class="ff-badge">${esc(ui('ff.symbol'))}</span>
      <span class="ff-cap"><span class="ff-name">${esc(t(e.title))}</span></span>
    </button>`;
    this.pics.querySelector('.ff-pic').addEventListener('click', ev => this.onSelect(ev.currentTarget.dataset.id));
  }

  highlightIds() {
    const f = this.active[this.index];
    return new Set(f && !this.minimized && !this.autoClosed ? f.events : []);
  }

  /** Nyckeln för kortet som senast lästes upp (tom när inget kort läses upp); statusraden för året jämför den (#1305). */
  get announcedKey() { return this._announcedKey; }

  /** Texten som skärmläsaren får när ett nytt Samtidigt-kort visas. */
  announcement() {
    // Hårda mellanrum och radbrytningar blir vanliga mellanrum, så att uppläsningen och kortets text är samma text (jämförelsekortet, #128)
    return `${[this.kind.textContent.trim(), (this.relation?.textContent ?? '').trim()].filter(Boolean).join(' · ')}. ${this.text.textContent.replace(/\s+/g, ' ').trim()}`;
  }

  /** Intervallets egen live-rad får tala utan ett konkurrerande Samtidigt-kort (#977). */
  setAnnouncements(enabled) {
    if (this.announcementsEnabled === enabled) return;
    this.announcementsEnabled = enabled;
    this._announcedKey = '';
    if (!enabled) clearStatus('funfact');
  }

  _announce(f) {
    if (!this.announcementsEnabled || this.quiet?.(f)) return;
    const text = this.announcement();
    const key = `${f.id}:${this.index}:${text}`;
    if (key === this._announcedKey) return;
    this._announcedKey = key;
    say(text, 'funfact'); // via statusraden (js/ui/status.js, #1419): faktarutans rubrik går före
  }

  /**
   * "I perspektiv" (#128): rubriken, de två leden med värde och källa, och uträkningen. Kvoten räknas här ur värdena
   * (js/perspektiv.js) och avrundas öppet; inget i texten är skrivet för hand.
   */
  perspectiveHtml(p) {
    const c = compare(p);
    if (!c) return '';
    const num = n => n.toLocaleString(LANG, { maximumFractionDigits: 2 });
    const side = s => {
      const srcs = (s.sources ?? []).map(id => this.srcById?.[id]).filter(Boolean);
      return `<li class="ff-persp-side"><span class="ff-persp-label"${langAttr(s.label)}>${esc(t(s.label))}</span> <b class="ff-persp-value">${esc(num(s.value))}\u00a0${esc(t(s.unit))}</b>`
        + (s.note ? ` <span class="ff-persp-note"${langAttr(s.note)}>${esc(t(s.note))}</span>` : '')
        + (srcs.length ? ` <span class="ff-persp-src">${esc(ui('detail.source'))} ${srcs.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join(', ')}</span>` : '')
        + `</li>`;
    };
    return `<span class="ff-persp-head"${langAttr(p.title)}>${esc(t(p.title))}</span> `
      + `<span class="ff-persp-measure">${esc(ui('ff.perspective.measure', { measure: t(p.measure) }))}</span> `
      + `<ul class="ff-persp-list">${side(p.a)} ${side(p.b)}</ul> `
      + `<span class="ff-persp-calc"><b>${esc(ui('ff.perspective.calc'))}</b> ${esc(ui('ff.perspective.calcLine', { big: `${num(c.big.value)}\u00a0${t(c.big.unit)}`, small: `${num(c.small.value)}\u00a0${t(c.small.unit)}`, ratio: num(c.rounded) }))}</span>`;
  }

  /**
   * Dubbelspåret (#4222, samtidighetslinjalen): en rad per händelse med namn och tid och ett band som visar när den pågick, på en
   * gemensam skala. Det gemensamma överlappet är tonat bakom raderna och en tråd står på det år som visas (utan årsetikett: den såg ut som en pin
   * som pekade på tidslinjen, men skalan här är kortets egen, #4342; året står i sidhuvudet och i raderna). Den stora siffran
   * ("cirka 1 år isär") räknas med regeln i js/samtidighet.js och skrivs med "cirka" när något årtal är ungefärligt. Raderna är
   * knapparna som öppnar händelsen (samma klass som förut, ff-chip). Allt kommer ur händelsernas start och slut.
   */
  _rulerHtml(evs, f) {
    const L = rulerLayout(evs, this.year);
    const rows = evs.map((e, i) => {
      const b = L.bars[i];
      return `<button type="button" class="ff-chip ff-row" data-id="${esc(e.id)}"${langAttr(e.title)}>
        <span class="ff-row-head"><span class="ff-row-title">${esc(t(e.title))}</span><span class="ff-row-when">${esc(formatEventTime(e))}</span></span>
        <span class="ff-row-bar" aria-hidden="true"><i class="ff-span" style="left:${b.left.toFixed(2)}%;width:${b.width.toFixed(2)}%"></i></span>
      </button>`;
    }).join('');
    const ov = L.overlap;
    const gap = gapFigure(f, this.byId);
    const num = gap ? gap.years.toLocaleString(LANG) : '';
    const figure = gap ? `<p class="ff-gap"><span class="ff-gap-approx">${gap.approx ? esc(ui('ff.gap.approx')) : ''}</span> <b class="ff-gap-n">${esc(num)}</b> <span class="ff-gap-unit">${esc(pluralUi('ff.gap.unit', gap.years))}</span></p>` : '';
    // Avståndet mellan platserna (#4263): bara när regeln i js/samtidighet.js tillåter det. Platstexten visas inte här.
    const dist = distanceFigure(f, this.byId);
    const distance = dist ? `<p class="ff-distance">${esc(ui('ff.distance', { n: dist.km.toLocaleString(LANG) }))}</p>` : '';
    return `${distance}<div class="ff-ruler-rows">${ov ? `<span class="ff-overlap" aria-hidden="true" style="left:${ov.left.toFixed(2)}%;width:${ov.width.toFixed(2)}%"></span>` : ''}${rows}<span class="ff-now" aria-hidden="true"></span></div>${figure}`;
  }

  /** Flyttar årstråden i dubbelspåret när året ändras utan att kortet byts. */
  _moveRuler() {
    const now = this.events?.querySelector('.ff-now');
    const f = this.active[this.index];
    if (!now || !f || !Number.isFinite(this.year)) return;
    const { now: p } = rulerLayout(f.events.map(id => this.byId[id]), this.year);
    now.style.left = `${p}%`;
  }

  /**
   * Bågarna mellan platserna (#4222): en båge från första händelsen till en annan lyser bara när det valda året ligger där båda
   * pågår. Ändras bara när uppsättningen ändras, så att bågarna inte byggs om för varje steg på tidslinjen.
   */
  _syncArcs(force = false) {
    const f = this.active[this.index];
    const hidden = !f || f.kind === 'empire' || this.root.hidden || (narrow.matches && this.sheetState === 'closed' && !this.linkAll(f));
    const [a, ...rest] = hidden ? [] : f.events.map(id => this.byId[id]);
    const lit = rest.filter(b => arcLit(a, b, this.year));
    // Provläget Överraska mig binder ihop alla kortets händelser: de som inte pågår samtidigt får ett streckat streck
    const dashed = rest.length && this.linkAll(f) ? rest.filter(b => !lit.includes(b)) : [];
    const key = lit.map(b => b.id).join('|') + '/' + dashed.map(b => b.id).join('|') + (hidden ? '!' : '');
    if (!force && key === this._arcKey) return;
    this._arcKey = key;
    this.root.dataset.arcs = String(lit.length); // hur många bågar som lyser nu (för proven och för stilen)
    this.root.dataset.dashed = String(dashed.length);
    const par = b => [[a._lat, a._lon], [b._lat, b._lon]];
    this.onArcs([...lit.map(par), ...dashed.map(b => [...par(b), true])]);
  }

  _syncYear() {
    this._moveRuler();
    this._syncArcs();
    this.onSynced();
  }

  /**
   * Kortet klipps vid hel rad (#4342). Rullar kortet och kanten (kortets nederkant, eller den fasta knappraden i halvt läge på mobil)
   * går genom en rad i dubbelspåret, sänks kortets högsta höjd så att kanten hamnar ovanför raden: ingen rad syns halv i första
   * visningen. Kortet rullar som förut. Måttet räknas om när kortet ritas om, när fönstret ändras och när typsnitten har laddats.
   * Samma sak gäller faktatexten mot den fasta knappraden i halvt läge (#5340): på korta telefoner skar raden sista textraden mitt itu.
   */
  _fitRows() {
    const r = this.root;
    r.style.maxHeight = '';
    if (r.hidden || r.classList.contains('ff-dragging')) return;
    const rows = [...r.querySelectorAll('.ff-ruler .ff-row')];
    if (r.scrollHeight <= r.clientHeight + 1) return;
    const saved = r.scrollTop;
    r.scrollTop = 0;
    const box = r.getBoundingClientRect();
    const foot = r.querySelector('.ff-foot');
    const edge = foot && getComputedStyle(foot).position === 'sticky' ? foot.getBoundingClientRect().top : box.top + r.clientTop + r.clientHeight;
    const crosses = b => b.top < edge - 0.5 && b.bottom > edge + 0.5;
    const cut = rows.findIndex(e => crosses(e.getBoundingClientRect()));
    let top = null;
    // Är det första raden som klipps hamnar kanten ovanför hela dubbelspåret (inte en rad eller en tråd som sticker upp)
    if (cut >= 0) top = (cut ? rows[cut] : r.querySelector('.ff-ruler-rows')).getBoundingClientRect().top;
    else {
      // Faktatexten: minst en hel rad ska stå kvar, så den första raden tas aldrig bort
      const range = document.createRange();
      range.selectNodeContents(r.querySelector('.ff-text'));
      const lines = [...range.getClientRects()];
      const line = lines.find(crosses);
      if (line && line.top > lines[0].top + 1) top = line.top;
    }
    if (top !== null) {
      const cs = getComputedStyle(r);
      const extra = cs.boxSizing === 'border-box' ? 0 : r.offsetHeight - parseFloat(cs.height);
      r.style.maxHeight = `${(box.height - (edge - top) - extra).toFixed(2)}px`;
    }
    r.scrollTop = saved;
  }

  _syncScrollCue() {
    const r = this.root;
    r.classList.toggle('ff-scrolls', !r.hidden && r.scrollHeight - r.clientHeight - r.scrollTop > 2);
  }

  _show() {
    const f = this.active[this.index];
    // I smal skärm är det ihopfällda kortet en stängd panel, inte en flik (#239)
    const asSheet = narrow.matches;
    if (this.dismissed || this.held) { this.tab.hidden = true; this.root.hidden = true; this.root.dataset.funfactId = ''; this._arcKey = ''; this._announcedKey = ''; this.onArcs([]); this._syncSheet(); this.onSynced(); return; }
    this.tab.hidden = !f || (!this.minimized && !this.detailOpen) || asSheet;
    // Siffran är antalet kort i "Visste du?" (inte händelserna i Samtidigt-listan); fliken, raden i den stängda panelen och knappens namn säger samma sak
    const count = String(this.active.length);
    this.tabCount.textContent = count;
    if (this.peekCount) this.peekCount.textContent = count;
    this.tab.setAttribute('aria-label', ui('ff.show', { n: count }));
    this._syncSheet();
    this.onSynced();
    if (!f || (this.minimized && !asSheet) || (this.detailOpen && !asSheet)) { this.root.hidden = true; this.root.dataset.funfactId = ''; if (!(f && this.detailOpen && !asSheet)) this._announcedKey = ''; /* faktarutan som täcker kortet ska inte få det uppläst igen när den stängs (#1138) */ this._arcKey = ''; this.onArcs([]); return; }
    this.root.dataset.funfactId = f.id;
    const story = f.kind === 'empire';
    this.root.classList.toggle('ff-story', story);
    this.root.classList.remove('ff-open');
    // I stängd mobilpanel döljs typen och prefixet bär kortnamnet. På ett öppet vanligt kort finns namnet redan i typen.
    if (this.pre) this.pre.hidden = story || (!f.kind && !(asSheet && this.sheetState === 'closed'));
    this.kind.textContent = story ? `${kindLabel(f.vanished ? 'vanished' : f.area ? 'area' : 'empire')} · ${f.empire}` : f.kind ? kindLabel(f.kind) : kindLabel('funfact');
    // "Nära i tid: cirka 1 år isär" står på en egen rad i gemener under "Visste du?" (#4342), inte i versaler på samma rad; skärmläsaren får båda (announcement)
    const relation = story || f.kind ? '' : relationLabel(f, this.byId);
    this.relation.textContent = relation;
    this.relation.hidden = !relation;
    const evs = f.events.map(id => this.byId[id]);
    // Bilderna står i händelsernas långa fält, som laddas per period (#337): kortet ritas om när de har kommit
    needDetails(evs, { sources: false })?.then(() => { if (this.active[this.index] === f) this._show(); }).catch(err => console.error(err));
    this._renderPics(evs, f.kind);
    if (story) {
      this.text.innerHTML = `<span class="ff-story-head"><span class="ff-year">${esc(f.label)}</span> ${esc(f.title)}</span>`
        + `<span class="ff-story-text">${esc(f.body)}</span>`
        + (f.mapNote ? `<span class="ff-story-map"><b>${esc(ui('facts.aboutMapInline'))}</b> ${esc(f.mapNote)}</span>` : '');
    } else if (f.kind === 'perspective') {
      this.text.innerHTML = this.perspectiveHtml(f.perspective);
      // Källorna ligger i källregistret, som laddas vid första behov (#337): kortet ritas om när det har kommit
      needDetails([], { sources: true })?.then(() => { if (this.active[this.index] === f) this._show(); }).catch(err => console.error(err));
    } else {
      let text = t(f.textLater && this.year > f.show[0] ? f.textLater : f.text);
      // Krigskortet slutar med "Samtidigt i världen då:" och listan efter kolonet; när listan är dold (nya sidan, .ff-events) tas halvmeningen bort (fynd 13)
      if (f.kind === 'war' && text.trimEnd().endsWith(':') && getComputedStyle(this.events).display === 'none') text = text.trimEnd().replace(/(^|\.\s+)[^.]*:$/, '$1').trim();
      this.text.textContent = text;
    }
    // Två till fyra händelser på en vanlig fun fact får dubbelspåret (#4222); krigskort, perspektiv och rikets berättelse behåller knapparna
    const ruler = !story && !f.kind && evs.length >= 2 && evs.length <= 4;
    this.events.classList.toggle('ff-ruler', ruler);
    if (ruler) { this.events.setAttribute('role', 'group'); this.events.setAttribute('aria-label', ui('ff.ruler.label')); } else { this.events.removeAttribute('role'); this.events.removeAttribute('aria-label'); }
    this.events.innerHTML = ruler ? this._rulerHtml(evs, f) : evs.map(e => `<button type="button" class="ff-chip" data-id="${esc(e.id)}">${e.image ? `<img class="ff-thumb" src="${esc(e.image.file)}" alt="" loading="lazy">` : `<span class="dot" style="background:${CAT[e.category]?.color}"></span>`}${f.kind === 'war' ? `<span class="ff-year">${esc(formatYear(e.start))}</span>` : ''}${esc(t(e.title))}</button>`).join('');
    if (ruler) this._moveRuler();
    for (const b of this.events.querySelectorAll('.ff-chip')) b.addEventListener('click', () => this.onSelect(b.dataset.id));
    const rv = REVIEW[f.review] ?? REVIEW.draft;
    this.review.className = `review-badge ${rv.cls}`;
    const subject = story ? (f.vanished ? 'Landet' : f.area ? 'Området' : 'Riket') : f.kind === 'war' ? 'Kriget' : 'Fun facten';
    // På Visste du?-kortet är kortet själv det statusen gäller: "Källkontrollerad" räcker, utan "Fun facten:" framför (#3499). Vad den gäller står i förklaringen (title).
    // Kriget, Riket och Landet behåller sitt ämne, eftersom kortet där också rymmer händelser som har egen status.
    this.review.textContent = subject === 'Fun facten' ? rv.label : reviewLabel(f.review, subject);
    this.review.title = REVIEW_SUBJECT_HELP[subject] ?? ui(`review.subjectHelp.${subject}`); // Området (#1300) har ingen post i model.js
    this.pager.textContent = this.active.length > 1 ? ui('ff.pager', { n: this.index + 1, total: this.active.length }) : '';
    this.next.hidden = this.active.length < 2;
    this.root.hidden = false;
    this.onShown(f);
    this._announce(f);
    this._maybeHint();
    // Bågar från första händelsen till de övriga som pågår samtidigt med den vid det valda året (inte när panelen är stängd)
    this._syncArcs(true);
    this._fitRows();
    this._syncScrollCue();
  }
}
