// Fokustypen tema (#398): ett namngivet urval av händelser, valt med en händelselista (data/teman.json).
// Temats linjer (#3465) räknas ur route.event mot temats händelser (js/theme-lines.js); temat visar dem i full styrka och dämpar övriga
// linjer (js/layers/lines.js, emphasis) tills besökaren väljer Visa alla linjer i temakortet.
import { loadThemes, loadRoutes, loadSpecies, loadSpeciesReference, loadEventDetails, loadSources, t, isVisibleReview } from '../model.js';
import { MIN_YEAR, MAX_YEAR } from '../state.js';
import { clampYear } from '../year-clamp.js';
import { PREHISTORY_SCALE } from '../time-scale.js';
import { ui, LANG } from '../i18n.js';
import { formatYearSpan } from '../controllers/facts.js';
import { hasPoint } from '../global-events.js';
import { langs, pointCenter, selectionSpan, warnHuntImpossible } from './util.js';
import { themeKeywords } from '../search-index.js';
import { themeRouteIds } from '../theme-lines.js';
import { RESOR_TEMA, seResornaRad, upptacktsresorna } from './resor.js';
import { isProva, arNyaSidan } from '../prova.js';
import { figure } from '../ui/panel.js';

/** Telefon, stående eller liggande (#5601): samma villkor som Följ-arket (js/main.js, placePauseNote) och css/style.css. */
const telefon = () => !!globalThis.matchMedia?.('(max-width: 760px), (max-height: 480px) and (orientation: landscape)').matches;

export function entry(app) {
  const { $, data, panel, layers } = app;
  let list = null; // temana, hämtade första gången menyn öppnas
  let keywords = new Map(); // temats id → nyckelorden (#3462), räknade när temana har hämtats
  let allSpecies = []; // arterna (data/arter.json), för artstemats rad i menyn (#3722)
  // Temat visar bara händelser som syns (draft räknas inte)
  const visible = theme => theme.events.map(i => data.byId[i]).filter(e => e && isVisibleReview(e.review)).sort((a, b) => a.start - b.start);
  /**
   * Ett artstema (#3722, beslut 2026-12-15 punkt 12): artposterna ur data/arter.json i stället för händelser. Arterna har inga koordinater och
   * ingen koppling till händelser, så temat har inga händelser (themeEvents och eventIds är tomma: globen visar inga händelsemarkörer, och
   * lagret Människans spridning, view spridning, bär kartan). Året klipps till tidslinjens gränser som för händelser före reglagets början
   * (selectionSpan, js/year-clamp.js); kortet visar det verkliga årtalet och noten theme.beforeScale. Rader i alfabetisk ordning efter språk.
   */
  async function loadSpeciesTheme(theme) {
    const [all, reference] = await Promise.all([loadSpecies(), loadSpeciesReference()]);
    const rows = theme.species.map(id => all.find(s => s.id === id)).filter(Boolean)
      .sort((a, b) => t(a.name).localeCompare(t(b.name), LANG));
    if (!rows.length) return { unavailable: 'theme.unavailable' };
    const first = Math.min(...rows.map(s => s.start)), last = Math.max(...rows.map(s => s.end ?? s.start));
    const from = clampYear(first, { from: MIN_YEAR, to: MAX_YEAR });
    const to = clampYear(last, { from, to: MAX_YEAR });
    const view = app.globe.view; // arterna har ingen plats att flyga till: kameran står kvar
    return { title: `${t(theme.name)} · ${formatYearSpan(first, last)}`, short: t(theme.name), from, to, center: [view.lat, view.lon], zoom: view.zoom ?? 1,
      theme, themeEvents: [], eventIds: new Set(), routeIds: new Set(), linesOnly: false, species: rows, speciesReference: reference };
  }
  /** Arternas rader som kortet ritar (js/ui/panel.js): märke, namn, fyndets tid, plats, fynd, datering, not och källor, och om fyndet ligger före tidslinjens början (#3723). */
  const speciesRows = f => f.species.map(s => ({ id: s.id, name: s.name, marker: s.marker, color: s.color, place: s.place,
    start: s.start, end: s.end ?? s.start, find: s.find, dating: s.dating, note: s.note, size: s.size, image: s.image, interpretation: s.interpretation, sources: s.sources ?? [],
    span: formatYearSpan(s.start, s.end ?? s.start), year: clampYear(s.start, { from: MIN_YEAR, to: MAX_YEAR }), before: s.start < MIN_YEAR }));
  // Samma axel för hela temat, oberoende av urval. Äldsta fyndet avrundas uppåt till en gällande siffra;
  // högra kanten är minst förhistoriens befintliga skalbyte. Med dagens data: 400 000–10 000 f.Kr. (#3724; äldsta fyndet är H. naledi, cirka 335 000 år).
  const speciesAxis = f => {
    const oldest = 1 - Math.min(...f.species.map(s => s.start));
    const unit = 10 ** Math.floor(Math.log10(oldest));
    return { from: 1 - Math.ceil(oldest / unit) * unit,
      to: Math.max(PREHISTORY_SCALE.seams[0].year, ...f.species.map(s => s.end ?? s.start)) };
  };
  /**
   * Raderna i temakortet under namnet (#3465): vad som ingår, Börja vid första händelsen och växeln mellan temats linjer och alla linjer.
   * Texten och knappen följer f.linesOnly, och om lagret Resor och handelsvägar är av säger raden det i stället för att låta som att linjer syns.
   */
  function scopeOf(f) {
    const lines = f.routeIds.size, layerOff = !app.state.layers.routes;
    const events = ui('theme.scope.events')[f.themeEvents.length === 1 ? 0 : 1].replace('{count}', f.themeEvents.length);
    const linesText = lines ? ui('theme.scope.lines')[lines === 1 ? 0 : 1].replace('{count}', lines) : '';
    const year = app.timeline.format(Math.round(f.from));
    // Lagren som temat slog på när det började (#3646) står i samma rad, så att en tom glob aldrig är en gåta
    const turnedOn = f.layersOn?.length ? ui('theme.layersOn')[f.layersOn.length === 1 ? 0 : 1].replace('{layers}', f.layersOn.join(', ')) : '';
    // På telefon (#5601) är kortet enda ytan före Följ: rubrikraden säger då antal och spann, "53 händelser · 3400 f.Kr.–2013 e.Kr."
    const head = telefon() && f.themeEvents.length > 1
      ? `${ui('focus.themeCount', { count: f.themeEvents.length })} · ${formatYearSpan(f.themeEvents[0].start, Math.max(...f.themeEvents.map(e => e.end)))}` : events;
    const rows = `${head}${linesText}`; // slutar den redan med punkt ("2025 e.Kr.") sätts ingen till (#5637)
    return {
      text: turnedOn ? `${rows}${rows.endsWith('.') ? '' : '.'} ${turnedOn}` : rows,
      start: { text: ui('theme.book.openFirst', { year }) },
      lines: !lines ? null : { text: ui(f.linesOnly && !layerOff ? 'theme.lines.all' : 'theme.lines.theme'),
        note: layerOff ? ui('theme.lines.off', { layer: ui('layer.routes') }) : ui(f.linesOnly ? 'theme.lines.onlyTheme' : 'theme.lines.everything') },
    };
  }
  /** Raden i Innehåll som hör till året: den som visas, annars den senaste som har börjat (#3651); före första raden ingen. */
  function currentEvent(f) {
    const shown = f.themeEvents.find(e => e.id === app.state.selectedId);
    if (shown) return shown;
    const year = app.timeline.year;
    return [...f.themeEvents].reverse().find(e => e.start <= year) ?? null;
  }
  // Bokens kapitel är befintliga händelser. Ingen separat karta, data eller uppspelningsmodell (#3652).
  if (panel) panel.themeChapterFor = e => { // panel saknas i prov som bara bygger fokustypens post (tests/domains.test.mjs)
    const f = app.state.focus;
    if (f?.type !== 'theme') return null;
    const index = f.themeEvents.findIndex(row => row.id === e.id);
    return index < 0 ? null : { n: index + 1, total: f.themeEvents.length, contents: () => showCard(f, true) };
  };
  // Kapitelkortet äger Föregående, Spela och Nästa (#5332); Följ-fältets knappar står kvar som dolda och gör jobbet
  if (panel) panel.onBookNav = kind => $({ prev: 'focus-prev-event', play: 'focus-action', next: 'focus-next-event' }[kind])?.click();
  function openChapter(f, id) {
    const e = f.themeEvents.find(row => row.id === id);
    if (!e || app.state.focus !== f) return;
    app.timeline.pause?.();
    app.timeline.year = Math.round(e.start);
    app.select(e.id, false);
    $('detail').querySelector('h3')?.focus({ preventScroll: true });
  }
  /**
   * En yta per fas (#5601): på telefon (stående eller liggande) är temakortet ytan så länge det är öppet. Det får Spela som primär knapp
   * och en tyst textlänk Lämna Följ, och Följ-fältet göms med visibility (css/style.css, .app.tema-yta). Knappen speglar #focus-action,
   * så att texten (Spela, Pausa, Fortsätt, Spela igen) har en enda källa. Raden under knappen visar det som fältet annars säger utan att
   * ha en knapp, plus raden om flyttad tid med sin Tillbaka, eftersom fältet är dolt.
   */
  let franFaktaknappen = false; // kortet öppnades med Om ämnet: när det stängs går fokus till Mer
  let ytaOppen = false;
  const spegla = button => {
    const action = $('focus-action');
    if (button.innerHTML !== action.innerHTML) button.innerHTML = action.innerHTML;
    button.dataset.action = action.dataset.action ?? '';
    button.setAttribute('aria-label', action.getAttribute('aria-label') ?? action.textContent.trim());
  };
  function syncStatus(row) {
    const parts = [];
    const notice = $('focus-notice');
    if (!notice.hidden && !notice.classList.contains('has-actions')) parts.push(notice.textContent.trim());
    const moved = !$('focus-moved').hidden, back = $('focus-moved-back');
    if (moved) parts.push($('focus-moved-text').textContent.trim());
    const text = parts.join(' · '), label = moved && !back.hidden ? back.textContent : '';
    const key = `${text}|${label}`;
    if (row.dataset.key === key) return;
    row.dataset.key = key;
    row.textContent = text ? `${text} ` : '';
    if (label) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'link-btn'; b.textContent = label;
      b.addEventListener('click', () => back.click());
      row.append(b);
    }
    row.hidden = !text && !label;
  }
  function syncYta() {
    const detail = $('detail'), button = detail.querySelector('[data-tema-spela]');
    const open = !detail.hidden && !!button && !detail.classList.contains('theme-start') && app.state.focus?.type === 'theme';
    $('app').classList.toggle('tema-yta', open);
    if (open) { spegla(button); syncStatus(detail.querySelector('[data-tema-status]')); }
    if (open === ytaOppen) return;
    ytaOppen = open;
    if (!telefon()) return;
    if (open) { $('focus-bar').classList.remove('more-open'); $('focus-more').setAttribute('aria-expanded', 'false'); return; }
    // Kortet stängdes (× eller Escape) efter Om ämnet: fältet är tillbaka, och fokus går till Mer
    if (franFaktaknappen && detail.hidden && app.state.focus?.type === 'theme') {
      const target = [$('focus-more'), $('focus-facts'), $('focus-action')].find(b => b.getClientRects().length);
      target?.focus({ preventScroll: true });
    }
    franFaktaknappen = false;
  }
  let ytaBevakas = false;
  function bevakaYtan() {
    if (ytaBevakas) return;
    ytaBevakas = true;
    const watch = (id, options) => new MutationObserver(syncYta).observe($(id), options);
    watch('detail', { childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'data-book-page'] });
    for (const id of ['focus-action', 'focus-moved', 'focus-notice']) watch(id, { childList: true, subtree: true, characterData: true, attributes: true });
  }
  /** Stänger temakortet så att kartan syns; Följ-fältet är kvar och får fokus. */
  function lamnaKortet() {
    if ($('detail').querySelector('[data-tema-spela]')) { app.store.setSelected(null); panel.setDetailOpen(false); }
    syncYta(); // fältet är dolt tills klassen tema-yta är borta, och ett dolt element tar inte fokus (MutationObserver kommer för sent, #5620)
    $('focus-action').focus({ preventScroll: true });
  }
  /** Spela-raden, statusraden och Lämna Följ i temakortet (#5601). Syns bara på telefon (css/style.css). */
  function ytaRader() {
    const detail = $('detail'), story = detail.querySelector?.('.story'); // proven utan DOM (tests/focus-types.test.mjs) har ingen
    if (!story || !globalThis.document) return;
    const rad = document.createElement('div');
    rad.className = 'tema-spela-rad';
    const spela = document.createElement('button');
    spela.type = 'button'; spela.className = 'focus-action tema-spela'; spela.dataset.temaSpela = '';
    spela.addEventListener('click', () => {
      const playing = app.timeline.playing;
      franFaktaknappen = false;
      $('focus-action').click();
      if (playing) return; // Pausa: kortet står kvar
      lamnaKortet(); // Spela: kortet stängs och fältet är ytan (stängde stoppet inte kortet självt)
    });
    rad.append(spela);
    const status = document.createElement('p');
    status.className = 'tema-status'; status.dataset.temaStatus = ''; status.setAttribute('role', 'status'); status.hidden = true;
    const scope = story.querySelector('[data-scope-text]');
    if (scope) scope.after(rad, status); else story.prepend(rad, status);
    const lamna = document.createElement('button');
    lamna.type = 'button'; lamna.className = 'link-btn tema-lamna'; lamna.dataset.temaLamna = ''; lamna.textContent = ui('focus.exit');
    lamna.addEventListener('click', () => $('focus-exit').click());
    story.append(lamna);
    bevakaYtan();
    syncYta();
    if (telefon() && !detail.classList.contains('theme-start')) {
      const h3 = detail.querySelector('h3'); // skärmläsaren läser ämnets namn (som platskortet)
      h3.tabIndex = -1;
      h3.focus({ preventScroll: true });
    }
  }
  /** Temats introduktionskort (#398), med händelserna i tidsordning. Knappen Fakta i fokusraden öppnar det igen. */
  function showCard(f, contents = true) {
    if (f.species) {
      app.store.setSelected(null);
      panel.showSelection({ label: ui('theme.label'), name: f.theme.name, icon: f.theme.icon, intro: f.theme.intro, notes: [ui('theme.species.note')],
        summary: '', events: [], sources: f.theme.sources, ariaLabel: ui('theme.cardLabel'),
        species: { rows: speciesRows(f), axis: speciesAxis(f), reference: f.speciesReference ?? null, onYear: row => { app.timeline.pause?.(); app.timeline.year = row.year; } } });
      app.surfaces.closeAll({ narrow: app.narrow.matches });
      $('app').classList.add('has-detail');
      ytaRader();
      return;
    }
    const currentId = currentEvent(f)?.id ?? null;
    app.store.setSelected(null);
    panel.showSelection({ label: ui('theme.label'), name: f.theme.name, icon: f.theme.icon, intro: f.theme.intro, notes: [ui('theme.filters')],
      summary: ui('theme.contents', { count: f.themeEvents.length }), currentId, events: f.themeEvents, sources: f.theme.sources, ariaLabel: ui('theme.cardLabel'),
      scope: { ...scopeOf(f), onStart: () => openChapter(f, f.themeEvents[0].id), onToggleLines: () => toggleLines(f),
        book: { page: contents ? 'contents' : 'cover', onSwitch: () => showCard(f, !contents), onEvent: id => openChapter(f, id) } } });
    app.surfaces.closeAll({ narrow: app.narrow.matches });
    $('app').classList.add('has-detail');
    seSprakenRad(f);
    seResornaRad(app, f, lamnaKortet);
    ytaRader();
  }
  /**
   * Raden Se språken i temat Språk och skrift (#5229, steg 1): öppnar dagens nattklot som helskärmsscen. Bara i nya sidan (?vy=dagens är orört).
   * Scenen stänger kortet (en dialog ligger ensam överst); när den stängs ritas temakortet om och fokus står på raden igen.
   * Knappen sätts in efter "Öppna första kapitlet" i kortet och efter Nästa i startrutan, och ritas om varje gång kortet ritas om.
   */
  function seSprakenRad(f) {
    if (!arNyaSidan || f.theme.id !== 'sprak-skrift') return;
    const box = $('detail');
    box.querySelectorAll('[data-se-spraken], [data-sprak-klot]').forEach(n => n.remove());
    const anchor = box.querySelector('[data-scope-start]');
    if (!anchor) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = `chip-btn${anchor.classList.contains('focus-action') ? ' focus-action' : ''}`; b.dataset.seSpraken = '';
    b.textContent = ui('theme.sprak.open');
    b.addEventListener('click', () => app.oppnaSprakScen?.(() => {
      if (app.state.focus !== f) return; // temat har lämnats medan scenen var öppen
      showCard(f);
      $('detail').querySelector('[data-se-spraken]')?.focus({ preventScroll: true });
    }));
    anchor.insertAdjacentElement('afterend', b);
    // Samma språk på den stora globen (#5229, steg 3): kortet stängs och Första texterna tänds; de andra sätten väljs i Följ-fältet
    const k = document.createElement('button');
    k.type = 'button'; k.className = 'chip-btn'; k.dataset.sprakKlot = '';
    k.textContent = ui('prova.sprak.lager.tand');
    k.addEventListener('click', async () => {
      const l = await app.laddaSprakLager?.();
      if (!l || app.state.focus !== f) return;
      lamnaKortet();
      l.visa();
      l.tand('roster');
    });
    b.insertAdjacentElement('afterend', k);
  }
  /**
   * Provläget teman (#4611): när temat börjar visas en enda ruta med rubrik, inledningens första mening, en bild och Nästa; resten ligger
   * hopfällt under Mer om temat, och raden Följer, Lager medan du följer, raden Tillbaka till och märkena under Just nu döljs så länge rutan
   * är öppen (css/style.css, .theme-start). Stäng (×), Nästa och Mer om temat tar tillbaka dem. Om temat öppnar det vanliga kortet.
   */
  function startBox(f) {
    const detail = $('detail'), story = detail.querySelector('.story'), intro = story?.querySelector('.place-intro');
    const next = story?.querySelector('[data-scope-start]');
    if (!intro || !next) return;
    detail.classList.add('theme-start');
    const lead = document.createElement('p');
    lead.className = 'theme-start-lead';
    lead.textContent = t(f.theme.intro).split(/(?<=[.!?])\s+(?=\p{Lu})/u)[0];
    const picture = document.createElement('div');
    picture.className = 'theme-start-picture';
    const more = document.createElement('details');
    more.className = 'theme-event-list theme-start-more';
    const summary = document.createElement('summary');
    summary.textContent = ui('theme.start.more');
    more.append(summary, ...story.childNodes);
    next.setAttribute('aria-label', `${ui('focus.nextShort').replace(/\s*›$/, '')}: ${next.textContent}`);
    next.textContent = ui('focus.nextShort');
    next.classList.add('focus-action');
    story.append(lead, picture, next, more);
    next.focus({ preventScroll: true });
    seSprakenRad(f); // raden låg i det som flyttades in under Mer om temat
    seResornaRad(app, f, lamnaKortet);
    // Bilden hör till de långa fälten: den första av temats första händelser som har en visas, med sin bildtext och kredit
    const candidates = f.themeEvents.slice(0, 12);
    loadEventDetails(candidates).then(() => {
      const e = candidates.find(row => row.image);
      if (e && picture.isConnected) picture.innerHTML = figure(e, panel.srcById);
    }).catch(err => console.error(err));
  }
  /** Raderna om linjerna i det öppna kortet ritas om (växeln eller lagret har ändrats) utan att kortet ritas om. */
  function syncScope(f) {
    if (app.state.focus === f) panel.setSelectionScope(scopeOf(f));
  }
  /**
   * Växeln Visa temats linjer / Visa alla linjer (#3465). Visa temats linjer slår också på lagret Resor och handelsvägar om det är av,
   * eftersom besökaren uttryckligen ber om att se linjerna; Visa alla linjer ändrar inga lager.
   */
  function toggleLines(f) {
    const layerOff = !app.state.layers.routes;
    if (layerOff) f.linesOnly = true;
    else f.linesOnly = !f.linesOnly;
    if (layerOff) { app.layers.set('routes', true); app.layers.onChange('routes', true); }
    app.applyLayers();
    app.refresh();
    syncScope(f);
  }
  // Lagret Resor och handelsvägar slås på eller av medan kortet är öppet: raden om linjerna följer med (prenumerationen tas första gången ett tema börjar)
  let watching = false;
  const watchLayers = () => {
    if (watching) return;
    watching = true;
    app.store.subscribe(({ type }) => { if (type === 'layers' && app.state.focus?.type === 'theme') syncScope(app.state.focus); });
  };
  return {
    type: 'theme',
    selectsBy: 'events',
    empty: { year: 'theme.emptyYear', next: 'theme.emptyYearNext' },
    async load(id) {
      // Källregistret laddas först nu: temakortets källrad ritas vid första visningen, inte först när en händelse har öppnats (#5052, F-21)
      const [themes] = await Promise.all([loadThemes(), loadSources().catch(err => console.warn(err))]);
      const theme = themes.find(x => x.id === id);
      if (theme?.species) return loadSpeciesTheme(theme);
      const evs = theme ? visible(theme) : [];
      // Saknas alla händelser börjar inget tema
      if (!evs.length) return { unavailable: 'theme.unavailable' };
      const { from, to, lastEnd } = selectionSpan(evs);
      const eventIds = new Set(evs.map(e => e.id));
      const routes = await loadRoutes(), routeIds = themeRouteIds(routes, eventIds); // temats linjer (#3465), ur route.event
      // Upptäcktsresor (#5245): alla upptäcktsresor i linjedatan hör till temat, även de utan kopplad händelse
      const resor = theme.id === RESOR_TEMA ? upptacktsresorna(routes) : null;
      resor?.forEach(r => routeIds.add(r.id));
      // Mitten räknas på händelserna med en punkt: en global händelse (#3386) har ingen
      return { title: `${t(theme.name)} · ${formatYearSpan(evs[0].start, lastEnd)}`, short: t(theme.name), from, to,
        center: pointCenter(evs.filter(hasPoint)), zoom: 1, theme, themeEvents: evs, eventIds,
        routeIds, linesOnly: routeIds.size > 0, resor };
    },
    // Temat börjar vid sin första händelse när det väljs i en meny, med vägen tillbaka under årtalet (#3467, js/controllers/focus.js)
    startsAtFirst: true,
    // Temats vy slås på före urvalet. Lagren, vyns urval och kameran blir som innan när temat slutar (#3467, MODE_RULES.fokus.restoreFor
    // i js/state.js; ersätter "lagren står kvar efteråt" från #398)
    // Temat slår också på lagren det behöver (#3646): Händelser alltid, Resor och handelsvägar om temat har linjer. Ur en adress gäller
    // lagren adressen bär. Namnen på lagren som slogs på sparas i f.layersOn, och kortet säger det.
    prepare: (f, { fromAddress = false } = {}) => {
      if (f.theme.view) layers.applyView(f.theme.view);
      f.layersOn = [];
      if (fromAddress) return;
      for (const [name, needed] of [['events', true], ['routes', f.routeIds?.size > 0]]) {
        if (!needed || app.state.layers[name]) continue;
        app.layers.set(name, true);
        app.layers.onChange(name, true);
        f.layersOn.push(ui(`layer.${name}`));
      }
    },
    start(f) {
      watchLayers();
      showCard(f);
      // Språken på jordgloben (#5229, steg 3): knapparna i Följ-fältet (js/controllers/sprak-lager.js)
      if (arNyaSidan && f.theme.id === 'sprak-skrift') app.laddaSprakLager?.().then(l => l?.visa());
      if (isProva('teman') && !f.species) startBox(f);
      if (f.species) return; // ingen jakt att varna för: temat har inga händelser
      // En jakt pågår samtidigt med temat (#893). Temat begränsar vad som syns, så säg det när uppdraget inte går att klara
      warnHuntImpossible(app.hunt, f.themeEvents, 'theme.huntImpossible');
    },
    facts: { has: () => true, show: f => { franFaktaknappen = true; showCard(f); } },
    async menuLoad() { if (!list) { [list, allSpecies] = await Promise.all([loadThemes(), loadSpecies()]); keywords = themeKeywords(list); } },
    // Ett tema visas med antal synliga händelser och spann ("12 händelser · 2200 f.Kr.–1989", #398).
    // Teman är en egen ingång högst upp under Alla (#1113), men fortfarande en del av Sök och följ.
    // Sökningen hittar teman på namnet och på nyckelord ur temats egen inledning (#3462); frågan "tema" visar hela gruppen (byTabName).
    menu: () => [{ title: 'Teman', note: `${ui('focus.note.themes')} ${ui('theme.jumpNote')}`, loading: !list, byTabName: true, items: !list ? [] : [...list].sort((a, b) => !!b.species - !!a.species).map(th => {
      if (th.species) { // artstemat står först (#3722) och räknar arter, inte händelser
        const rows = th.species.map(id => allSpecies.find(s => s.id === id)).filter(Boolean);
        if (!rows.length) return null;
        const first = Math.min(...rows.map(s => s.start)), last = Math.max(...rows.map(s => s.end ?? s.start));
        return { key: `theme:${th.id}`, label: t(th.name), icon: th.icon, terms: langs(th.name), keywords: keywords.get(th.id),
          sub: `${ui('focus.speciesCount', { count: rows.length })} · ${formatYearSpan(first, last)}`, from: clampYear(first, { from: MIN_YEAR, to: MAX_YEAR }), to: last };
      }
      const evs = visible(th);
      if (!evs.length) return null;
      const to = Math.max(...evs.map(e => e.end));
      return { key: `theme:${th.id}`, label: t(th.name), icon: th.icon, terms: langs(th.name), keywords: keywords.get(th.id), sub: `${ui('focus.themeCount', { count: evs.length })} · ${formatYearSpan(evs[0].start, to)}`, from: evs[0].start, to };
    }).filter(Boolean) }],
  };
}
