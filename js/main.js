// Startar allt och kopplar ihop delarna:
// tidsreglaget skickar ut året → lagret väljer händelser → globen och panelen ritar om.
// Ansvaret ligger i js/controllers/ (#402): val av händelse, fokusläget, faktarutor om riken och religioner,
// omritningen, uppspelningens pauser, krigets berättelse och etiketterna. Här skapas delarna och kopplas ihop.
import { arUrFraga, arIFras, utanArtal, traffarPaAr } from './ar-sokning.js';
import { parseYearInput, loadAll, loadAllEventDetails, loadMoments, loadReligionPolities, loadRoutes, loadSources, loadSpace, spaceFor, t, formatYear, formatEventTime, isVisibleReview, isPerson, CAT } from './model.js';
import { decisiveCapitalPoints, nearestCapitalPoint, isCapitalPointGroup, capitalPointSpan, STATE_HIT_MOUSE_PX, STATE_HIT_TOUCH_PX } from './capital-point.js';
import { buildIndex, search as searchIndex, isGroupQuery } from './search-index.js';
import { isGlobal, hasPoint } from './global-events.js';
import { createGlobalBox } from './ui/global-box.js';
import { placeSuggestions, eventsNear, RADIUS_KM } from './place-search.js';
import { applyIcons } from './ui/icons.js';
import { applyStatic, setupLangPicker, takeReturnYear, takeReturnView, LANG_INFO, ui } from './i18n.js';
import { bindStatus, say } from './ui/status.js';
import { Globe, paintBase } from './globe.js';
import { paintRegionBase, loadWater, waterLoaded } from './region-paper.js';
import { Timeline, setupYearJump } from './timeline.js';
import { setupYearField } from './ui/year-field.js';
import { createFfCluster } from './ui/ff-cluster.js';
import { LevelSwitch } from './ui/level-switch.js';
import { LandscapePanel } from './ui/landscape.js';
import { LAYERS } from './layers/index.js';
import { hasTag } from './layers/events.js';
import { Panel } from './ui/panel.js';
import { FunFacts } from './ui/funfact.js';
import { SourcesDialog } from './ui/sources.js';
import { MoonView } from './ui/moon.js';
import { createHimlaklot } from './himlaklot.js';
import { QrSheet } from './ui/qr-sheet.js';
import { LineageSheet } from './ui/lineage-sheet.js';
import { LayerMenu, loadViews } from './ui/layers.js';
import { ReligionLegend, EmpireLegend, EmpireAreaPop } from './ui/legend.js';
import { RoutePop } from './ui/routepop.js';
import { ClusterList } from './ui/cluster-list.js';
import { Help } from './ui/help.js';
import { renderCategoryLegend } from './ui/kategoriforklaring.js';
import { ForgetSettings } from './ui/forget.js';
import { QuoteCard } from './ui/citat.js';
import { Quiz } from './ui/quiz.js';
import { ArtQuiz } from './ui/allmanbildning.js';
import { ContentWarning } from './ui/content-warning.js';
import { Hunt, loadMissions } from './ui/uppdrag.js';
import { Intro, loadIntro } from './ui/intro.js';
import { TourPlayer, loadTours } from './ui/tour.js';
import { LessonMode } from './ui/lesson.js';
import { Duk } from './ui/duk.js';
import { BigText } from './ui-scale.js';
import { FlatMap } from './ui/flatmap.js';
import { downloadPoster, baseMapNoteText } from './ui/poster.js';
import { Feedback } from './ui/feedback.js';
import { Sheet } from './ui/sheet.js';
import { ViewMenu } from './ui/viewmenu.js';
import { ViewMode } from './ui/viewmode.js';
import { createStore, toJSON, timeLock, GEOLOGIC_ENABLED } from './state.js';
import { visaProvMarkning, isProva } from './prova.js';
import { startaAmnen } from './ui/amnen-kort.js';
import { startaStartbild } from './amnen-start.js';
import { LayerRegistry } from './layers/registry.js';
import { createSelection } from './controllers/selection.js';
import { createOlderFinds } from './controllers/older-finds.js';
import { createFacts } from './controllers/facts.js';
import { createFocus } from './controllers/focus.js';
import { createDetailFocus } from './controllers/detail-focus.js';
import { createRender } from './controllers/render.js';
import { createFlow } from './controllers/flow.js';
import { createPlayback } from './controllers/playback.js';
import { createRange } from './controllers/range.js';
import { createLabels } from './controllers/labels.js';
import { createRouteView } from './controllers/linjer.js';
import { createPlaces } from './controllers/places.js';
import { createRegion } from './controllers/region.js';
import { createGround } from './controllers/ground.js';
import { createAddress } from './controllers/address.js';
import { createBack } from './controllers/back.js';
import { createJumpBack } from './controllers/jump-back.js';
import { createRestart } from './controllers/restart.js';
import { createDomain } from './controllers/domain.js';
import { createJustNu } from './ui/justnu.js';
import { createLinkNotice } from './controllers/link-notice.js';
import { createPresentation } from './controllers/presentation.js';
import { startView, WIDE_QUERY, hasSharedAddress, chooseStartView, readSavedView, saveView } from './start-view.js';
import { TeacherGuide } from './ui/teacher.js';
import { StartHint } from './ui/borjahar.js';
import { Humor } from './ui/humor.js';
import { createSurfaces, skarmklass } from './surfaces.js';
import { areaAt } from './area-lookup.js';
// Jordens läge (#3778): den dolda förhandsvisningen ?geologi=1; jordens läge är i övrigt avstängt (GEOLOGIC_ENABLED i state.js)
import { geologicPreview, mountGeologicPreview } from './geologic-preview.js';
import { perspectiveCards } from './perspektiv.js';
// Ämnen (#5054): modulen används av ämnesarket (spår 2B, bakom ?prova=amnen); importen håller den nåbar för validate-site tills dess.
import { parseAmnen } from './amnen.js';
export { parseAmnen }; // återexporteras så att importen inte tas bort som oanvänd

const $ = id => document.getElementById(id);

// Samtidigt-kortet (#120): när ett krig bryter ut visas vad mer som hände i världen
// inom några år. Allt hämtas ur händelserna, som var och en har källa.
const NEAR_YEARS = 5;
const RANK = ['draft', 'source-checked', 'two-sources'];
function warCards(events) {
  const shown = e => !e.partOf || e.top || e.major;
  return events.filter(e => e.kind === 'war').flatMap(war => {
    const near = events
      .filter(e => e !== war && e.kind !== 'war' && e.partOf !== war.id && shown(e) && Math.abs(e.start - war.start) <= NEAR_YEARS)
      .sort((a, b) => Math.abs(a.start - war.start) - Math.abs(b.start - war.start)).slice(0, 3);
    if (!near.length) return [];
    const evs = [war, ...near];
    return [{
      id: `war-${war.id}`, kind: 'war', events: evs.map(e => e.id), show: [war.start, war.start + 4],
      review: RANK[Math.min(...evs.map(e => Math.max(0, RANK.indexOf(e.review))))],
      // Texten på valt språk (#1240); språkbyte laddar om sidan, så den byggs en gång
      text: { sv: ui('ff.warStarts', { war: t(war.title), year: formatYear(war.start) }) },
      // Ett senare år än starten (#4266): "bröt ut 1967" på 1969 ska inte låta som om det hände nu
      textLater: { sv: ui('ff.warStartedEarlier', { war: t(war.title), year: formatYear(war.start) }) },
    }];
  });
}

async function start() {
  // Språket (#63): sidans fasta texter på valt språk innan något annat skriver i dem
  applyStatic();
  applyIcons(); // spela-ikonen i knapparna (#4346); texten ovan står kvar bredvid
  $('lang-note').hidden = !!LANG_INFO.complete;
  // Presentationsläget (#488): ?presentation=1 i adressen, eller knappen i För lärare (#1315). Det sparar inget val.
  const presentation = createPresentation({ $, flush: () => app.address?.flush() });
  // Lagrens grupper och förinställda vyer (#357) är en liten fil; den hämtas samtidigt med resten
  const [data, views, introData, toursData] = await Promise.all([loadAll(), loadViews(), loadIntro(), loadTours()]);
  const globe = new Globe($('globe-canvas'), $('year-jump'));
  globe.addZoomSurface($('labels')); // etiketterna ovanpå klotet: nypning och mushjul zoomar globen, inte sidan
  globe.drawBase(data.land);
  const flatMap = new FlatMap({
    root: $('flat-view'), box: $('flat-box'), canvas: $('flat-canvas'),
    zoomIn: $('flat-in'), zoomOut: $('flat-out'), reset: $('flat-reset'),
    sources: () => [globe.baseCanvas, globe.overlayCanvas],
    // Regionvyns skarpa grundkarta (#1641): samma ritning som globens utsnitt, med den finare kusten när den har laddats
    // I den skarpa kartan vid stark inzoomning (#2572, widths.fine) hämtas den finare kusten första gången och kartan ritas om med den
    base: (ctx, W, H, widths) => {
      if (widths.fine && globe.baseIsToday !== false && !globe.detail.fineLand) globe.detail.loadFineLand()?.then(land => { if (land) flatMap.regionLayersChanged(); });
      // Platsens karta (#2699): papperskartans yta och vatten; sjöarna och floderna hämtas första gången och kartan ritas om med dem
      if (widths.region && !waterLoaded()) loadWater().then(w => { if (w) flatMap.regionLayersChanged(); });
      const land = globe.baseLand();
      if (land) (widths.region ? paintRegionBase : paintBase)(ctx, W, H, land, widths);
    },
    onToggle: open => {
      app.viewMode?.sync();
      globe.setFlatView(open); // Platt vy behåller 4096 × 2048 även när mobilens glob är mindre (#390)
      app.syncNameScale(); app.refresh();
    },
    // Markörerna i Platt vy (#313): klick öppnar faktarutan som på globen, etiketterna som på globen
    labels: $('flat-labels'), onSelect: id => app.select(id), labelText: (...a) => app.labelText(...a), fillLabel: (...a) => app.fillLabel(...a),
  });
  const poster = views?.poster;
  const posterButton = $('flat-poster');
  posterButton.hidden = !poster;
  if (poster) {
    posterButton.textContent = ui('poster.button');
    posterButton.title = ui('poster.button');
    posterButton.setAttribute('aria-label', ui('poster.button'));
  }

  // Det gemensamma tillståndet och lagerregistret (#338)
  // Åtgärder och prenumeration (#403): tidslinjen äger året, övriga val ändras med store.set…
  const store = createStore();
  const state = store.state;
  const registry = new LayerRegistry();
  // Det delade underlaget för controllerna (#402): komponenterna och funktionerna som de kopplas ihop med.
  // Funktionerna fylls i när varje controller skapas längre ner; anropen sker först efter starten.
  const narrow = matchMedia('(max-width: 760px)');
  const app = { $, data, views, state, store, registry, globe, flatMap, narrow, surfaces: createSurfaces() }; // surfaces: stängregistret (#894)
  app.landscape = new LandscapePanel({ root: $('app'), globe, getElement: $, foldBtn: $('time-fold') }); // liggande telefon: panel till höger, globen till vänster (#4204)
  // Skärmklassen för regeln om rutor som är öppna samtidigt (#4354, RUTREGEL i js/surfaces.js): mobil, liggande telefon, surfplatta, dator under och över 1400 px
  const skarmFraga = {
    liggande: matchMedia('(max-height: 480px) and (orientation: landscape)'),
    platta: matchMedia('(min-width: 761px) and (max-width: 1100px), (pointer: coarse) and (min-width: 761px) and (max-width: 1194px)'), // som Visste du?-kortets surfplatteläge (js/ui/funfact.js)
    trang: matchMedia('(max-width: 1399px)'),
  };
  app.surfaces.screen = () => skarmklass({ smal: narrow.matches, liggande: skarmFraga.liggande.matches, platta: skarmFraga.platta.matches, trang: skarmFraga.trang.matches });
  app.bigText = new BigText({ input: $('settings').querySelector('input[data-big-text]'), root: $('app') }); // Stor text och förstoring från 1 600 px (#4205)
  // Listan över en klunga som inte kan delas (#3551): ett tryck på en rad öppnar händelsen, som ett tryck på en enskild markör. Samma ruta på globen och i Platt karta.
  app.clusterList = flatMap.clusterList = new ClusterList($('cluster-list'), {
    onSelect: id => app.select(id),
    fallbackFocus: () => (!$('flat-view').hidden ? $('flat-canvas') : $('globe-canvas')),
  });
  // Hela tillståndet som JSON (#403): år, kamera, fokus, lager, kategorier och Lugn rörelse. Används av #64/#501.
  app.snapshot = () => toJSON(state, globe.view);
  // Det lagren får när de skapas: klotet, datan och vägar tillbaka till main.js (omritning, faktarutor)
  let glyphRaf = 0;
  const env = {
    globe, data, labelsEl: $('labels'), registry,
    // Lagren anropar de här när något har laddats (riken, gränser, vägar, symboler, bilder): jämförelsens andra bild, som annars bara ritas om när
    // ett val ändras (paintKey i js/compare-rules.js), ritas då om också (#3485)
    refresh: () => { app.compare?.invalidate(); app.refresh(); },
    // En symbol som laddas klart ritas in på lagerbilden (en omritning per bildruta räcker)
    refreshSoon: () => { app.compare?.invalidate(); cancelAnimationFrame(glyphRaf); glyphRaf = requestAnimationFrame(() => app.refresh()); },
    // Grundkartan som ritas (#51): { row, slice } i jordens läge, null för dagens karta. Rekonstruktionen följer samma flagga som jordens läge
    // (GEOLOGIC_ENABLED, #4659, #5209 punkt 3), så att besökaren aldrig ser dagens kust med årtal från andra tider
    earthMap: GEOLOGIC_ENABLED,
    onBase: shown => { app.baseShown = shown; app.onBaseShown?.(shown); },
    showReligionFacts: id => app.showReligionFacts(id),
    showEmpireFacts: (...args) => app.showEmpireFacts(...args),
  };
  // Lagren anmäler sig i registret (layers/index.js), och raderna i Lager byggs ur det (före LayerMenu nedan)
  for (const make of LAYERS) for (const entry of [make(env)].flat()) registry.add(entry);
  registry.buildMenu($('layer-menu'), views?.groups);
  // Lagren som main.js gör mer med än att rita: klick, fokus, listan och etiketterna
  const layer = registry.get('events'), areas = registry.get('areas'), religions = registry.get('religions'), routes = registry.get('routes');
  const empireGroups = new Map(data.empireGroups.map(g => [g.id, g]));
  // tol = träffytan i grader ({ lon, lat }) för stater utan känd gräns (#2930), som bara har en romb på huvudstaden. På globen
  // är romben en klickbar 3D-markör (empiremarks.js), så där behövs ingen; i Platt karta räknas den ur skärmpixlar (flatTol)
  const empireChoicesAt = (ll, tol = null) => {
    if (!ll || !areas.enabled || state.faded.has('areas')) return [];
    const choices = new Map();
    // En romb som ligger tydligt närmast väljs ensam, så att två tätt liggande stater inte alltid ger valmenyn (#2982)
    if (tol) for (const group of decisiveCapitalPoints(areas.activeStates, areas.year, ll.lon, ll.lat, tol.lon, tol.lat)) {
      choices.set(group.id, { group, polity: null, period: null, label: t(group.name), color: group.color, state: true, span: capitalPointSpan(group.capitalPoint) });
    }
    for (const hit of areaAt(areas.active, ll.lon, ll.lat, { geometry: item => item.period.geometry }).items) {
      const group = empireGroups.get(hit.polity.group);
      if (!group?.file) continue;
      const own = group.polityFacts?.[hit.polity.id]?.facts ? hit.polity : null;
      const key = own ? `${group.id}:${own.id}` : group.id;
      if (!choices.has(key)) choices.set(key, {
        group, polity: own, period: hit.period, label: t(own ? own.name : group.name), color: hit.polity.color ?? group.color,
      });
    }
    return [...choices.values()].sort((a, b) => a.group.id.localeCompare(b.group.id) || (a.polity?.id ?? '').localeCompare(b.polity?.id ?? ''));
  };
  app.empireAt = (ll, tol = null) => empireChoicesAt(ll, tol).length > 0;
  // Platt karta, smal skärm: faktarutan som ark täcker nedre delen av kartan. Flytta kartan så att platsen syns ovanför arket (#2982).
  // Arket flyttar sig i en övergång, så kontrollen görs en gång direkt och en gång när det har lagt sig.
  app.revealAboveSheet = (lat, lon) => {
    if (flatMap.hidden || !app.narrow.matches) return;
    const run = () => { const sheet = $('detail'); if (!sheet.hidden && !flatMap.hidden) flatMap.revealAbove(lat, lon, sheet.getBoundingClientRect().top); };
    requestAnimationFrame(() => requestAnimationFrame(run));
    setTimeout(run, 400);
  };
  const panel = new Panel({
    root: $('panel'), list: $('event-list'), filters: $('filters'), chips: $('panel-filters'), detail: $('detail'),
    sub: $('panel-sub'), count: $('panel-count'), toggle: $('btn-panel'), close: $('panel-close'), eventsToggle: $('btn-events'),
  }, data, { empireLegend: views?.empireLegend, uncertainty: views?.uncertainty, panel: views?.panel, tags: views?.tags });
  visaProvMarkning($('year-segment')); // provläge på dev (#4458): inget utan ?prova= och bara i dev-bygget
  bindStatus($('screen-reader-status')); // statusraden för skärmläsare har en enda väg in (js/ui/status.js, #1419)
  const ff = new FunFacts({
    root: $('funfact'), text: $('ff-text'), events: $('ff-events'), review: $('ff-review'),
    pager: $('ff-pager'), next: $('ff-next'), srcBtn: $('ff-sources'),
    pics: $('ff-pics'), kind: $('ff-kind'), min: $('ff-min'), tab: $('ff-tab'), tabCount: $('ff-tab-count'), handle: $('ff-handle'), status: $('screen-reader-status'),
  }, { funfacts: [...data.funfacts, ...warCards(data.events), ...perspectiveCards(data.perspektiv, data.byId)], byId: data.byId, srcById: data.srcById, styles: data.styles, surprise: $('ff-surprise') });
  // Smal skärm (#361): faktarutan som ark nedifrån med tre lägen, och mobilmenyn (#530): Samtidigt och Meny i raden överst
  const detailSheet = new Sheet($('detail'));
  const viewMenu = new ViewMenu({ toggle: $('more-toggle'), menu: $('more-menu'), label: t(views?.menu?.label) });
  const sources = new SourcesDialog({ root: $('sources-dialog'), body: $('sources-body'), close: $('sources-close'), openBtn: $('btn-sources') }, data);

  const timeline = new Timeline({
    track: $('track'), thumb: $('thumb'), segs: $('track-segments'), ticks: $('ticks'),
    zones: $('track-zones'), dots: $('track-dots'), ffMarks: $('track-ff'), chapters: $('track-chapters'), warMarks: $('track-war'), markNote: $('timeline-mark-note'), scaleNote: $('timeline-scale-note'), playBtn: $('btn-play'), playIcon: $('play-icon'), pauseNote: $('pause-note'), pauseText: $('pause-text'),
    pauseGo: $('pause-go'), status: $('screen-reader-status'),
    stepBtns: document.querySelectorAll('.step[data-step]'), speedBtn: $('btn-speed'),
  });
  // Tidslåset (#1322): reglaget låses i en tur, och i en lektion stannar det inom lektionens år (timeLock i js/state.js)
  timeline.lock = () => timeLock(store.state.modes, app.lesson?.lock?.years ?? null);
  store.subscribe(({ type }) => { if (type === 'mode') timeline.syncLock(); });
  // Växlaren mellan tidsreglagen (#1959): två nivåer med reglagens namn, och den som är vald följer året (timeline.scale)
  const scaleSwitch = new LevelSwitch($('scale-switch'), {
    levels: timeline.scales.map(sc => ({ id: sc.id, name: timeline.scaleName(sc) })),
    // Dörren för in en Tillbaka-rad (#997, beslut 2026-11-20): "Från 1325 · Tillbaka" återställer året, och reglaget följer året. Ingen rad när året redan låg
    // vid kanten dit dörren leder (högst ett år från ingångsåret): då är Tillbaka bara ett steg. Ett avslutat tidsintervall återställs inte (jump-back återställer året och kameran).
    onSelect: (id, button) => {
      const target = timeline.scales.find(sc => sc.id === id), to = timeline.scaleEntry(target);
      if (to == null) return;
      if (Math.abs(timeline.year - to) <= 1) timeline.goToScale(target);
      else jumpBack.run(() => timeline.goToScale(target), button);
    },
  });
  const syncScaleSwitch = () => { scaleSwitch.setCurrent(timeline.scale.id); scaleSwitch.setDisabled(timeline.locked || !!timeline.focus); };
  timeline.addEventListener('change', syncScaleSwitch);
  timeline.addEventListener('lockchange', syncScaleSwitch);
  timeline.addEventListener('focuschange', syncScaleSwitch);
  ff.setSurpriseRange(() => timeline.focus);
  // Ett hopp till ett år stänger intervallet (#755), Samtidigt följer året (#4267) och klotet vänds mot det; rutan vid årtalet och fältet vid reglaget (#5677) gör likadant
  const efterHopp = () => { app.range?.close(); panel.followYear(); app.refresh(); app.orientToPanelHighlight(); };
  const yearJump = setupYearJump(timeline, {
    button: $('year-jump'), pop: $('jump-pop'), input: $('jump-input'), msg: $('jump-msg'), epochs: $('jump-epochs'),
    events: data.events, onJump: (y, tl) => { if (tl === timeline) efterHopp(); }, // bara huvudtiden (jämförelsens andra årtal har egen väg, #3485)
    onSelect: id => app.select(id, false), // raderna i datumresultatet (#590); året är redan rätt
    onOpen: () => app.surfaces.opened('jump'), // årshoppet och intervallformuläret stänger varandra (#1141)
  });
  app.yearJump = yearJump; // jämförelsens andra årtal öppnar samma ruta (attach, #3485)
  setupYearField({ host: document.querySelector('.timebar .controls'), timeline, store, onJump: efterHopp }); // skriv in år direkt (#5677)
  app.surfaces.register('jump', 'popover', () => yearJump.close(), { isOpen: () => !$('jump-pop').hidden, opener: $('year-jump') });


  // Lagerväljaren: vilka lager som syns. Raderna och startläget kommer från registret.
  const layers = new LayerMenu({ button: $('btn-layers'), menu: $('layer-menu'), settings: $('settings'),
    views: views && { ...views, controlled: registry.viewLayers(views.groups),
      tagCount: tag => data.events.filter(e => hasTag(e, tag) && isVisibleReview(e.review)).length } });
  // En vy med tagg (#555), till exempel Framsteg, visar bara händelser med taggen
  layers.onTag = tag => { store.setTag(tag); panel.tag = tag; app.refresh?.(); };
  // Startvyn (#2559): ett nytt besök börjar i den vy som datan utser (defaultView, Visste du?-korten utan riken), ett sparat
  // uttryckligt vyval går före den, och en delad adress börjar som förut i linkView. Länkens egna lager, en tur och en lektion
  // ställs in efteråt (adressen) och får alltid företräde. Bara ett tryck på en vy i Lager sparas; Återställ startvyn tar bort valet.
  const sharedStart = hasSharedAddress({ hash: location.hash, search: location.search }); // läses före att sidan skriver sin egen adress; Börja här! (#4262) visas inte med en delad adress
  app.lankKamera = /[#&]c=/.test(location.hash) || new URLSearchParams(location.search).has('c'); // länken anger kameran: medaljerna vrider den inte vid start (#5576)
  const firstView = chooseStartView({
    shared: sharedStart, saved: readSavedView(),
    defaultView: views?.defaultView ?? null, linkView: views?.linkView ?? null, ids: views?.views?.map(v => v.id) ?? [],
  });
  if (firstView) layers.applyView(firstView);
  // Raden vid kortet syns så länge startvyn är vald, och leder vidare till riken och resten av Lager
  const startLine = $('ff-start');
  layers.onViewChange = id => { startLine.hidden = !views?.defaultView || id !== views.defaultView; };
  layers.onViewChange(layers.currentView());
  layers.onChoose = id => {
    saveView(id);
    if ((id ?? views?.defaultView) === views?.defaultView && ff.openForStart()) app.refresh?.();
  };
  // Återställ vyn (#3501): startförvalet som vid ett första besök. Som Återställ i Lager, men Visste du?-kortet öppnas som vid starten
  // (hopfällt i smal skärm), så att läget efteråt är detsamma som när sidan öppnas utan sparat val
  app.restoreStartPreset = () => {
    if (!views) return;
    layers.applyView(views.defaultView ?? 'standard', true);
    layers.restoreUncontrolled(); // Mina lager (Behåll mina lager, ögonblick) som vid starten; en länk kan ha slagit av dem
    saveView(null);
    if (ff.openForStart(true)) app.refresh?.();
  };
  $('ff-start-empires').addEventListener('click', () => { layers.set('areas', true); layers.onChange('areas', true); });
  $('ff-start-layers').addEventListener('click', () => layers.open());
  // Raden "Översikt: ett urval … Visa alla" (#1139) gör samma sak som Standard i Lager: alla händelser, samma lager
  panel.onShowAllEvents = () => layers.applyView('standard');
  panel.onEnableEvents = () => {
    layers.set('events', true);
    layers.onChange('events', true);
  };
  // Knappen Händelser bredvid Samtidigt tänder och släcker markörerna (#4202): samma lager som i Lager, så kryssrutan där följer med
  panel.onToggleEvents = on => {
    layers.set('events', on);
    layers.onChange('events', on);
  };
  state.pause = layers.pause;
  store.setLayers(layers.on); store.setCalm(layers.calm);
  // Lugn rörelse (#246): också rikenas övergångar (#78) stängs av (i lagrets apply)
  globe.setCalm(layers.calm); layers.onCalm = on => { store.setCalm(on); globe.setCalm(on); registry.apply(state); };
  // Teckenförklaring och klickruta för religionslagret (#166)
  const relLegend = new ReligionLegend({ legend: $('religion-legend'), pop: $('religion-pop') });
  relLegend.empireLegend = views?.empireLegend ?? {};
  // Rikesförklaringen öppnas från Lager, aldrig automatiskt när Riken är på (#437, #427).
  const empireLegend = new EmpireLegend({ legend: $('empire-legend') });
  const empireLegendButton = document.createElement('button');
  empireLegendButton.type = 'button';
  empireLegendButton.className = 'link-btn empire-legend-button';
  empireLegendButton.textContent = views?.empireLegend?.show ?? 'Vilket område?';
  empireLegendButton.setAttribute('aria-controls', 'empire-legend');
  empireLegendButton.setAttribute('aria-expanded', 'false');
  // Knappen hör till Lagermenyns första nivå: Riken kan vara på i en färdig vy utan att
  // besökaren först behöver öppna ”Anpassa själv” för att hitta förklaringen (#437).
  $('layer-menu').querySelector('.view-chips')?.after(empireLegendButton);
  // Klickrutan för vägar och resor (#38); "Läs mer" öppnar den kopplade händelsen
  const routePop = new RoutePop($('route-pop'), data);
  const empireAreaPop = new EmpireAreaPop($('empire-pop'));
  routePop.onEvent = id => app.select(id);
  relLegend.onFacts = id => app.showReligionFacts(id);
  relLegend.onAbout = () => app.showAboutReligions(); // "Läs om religionerna" (#308)
  relLegend.names = new Map(data.polities.map(p => [p.name.en, t(p.name)]));
  // Visa som vanligt / Dämpa i teckenförklaringen ändrar valet "Behåll mina lager" i Lager (#235)
  relLegend.onKeep = on => { layers.set('keep', on); app.refresh(); };
  // Välj lager i rutan Lager medan du följer, under ett tema (#3467): öppnar Lager, samma meny och samma val som annars
  relLegend.onChooseLayers = () => layers.open();
  // Markering när man pekar (#271): musen eller tangentbordets fokus på en religion i undermenyn, i Fokus eller i
  // teckenförklaringen lyser upp religionens områden och tonar ner de andra. I mobilen trycker man på religionen i
  // teckenförklaringen (tryck i Lager och Fokus gör redan något annat); markeringen ligger kvar tills man trycker igen.
  // Ändringen ritas en gång per bildruta, så att flera händelser i rad bara ger en omritning.
  let pinnedReligion = null, wantHighlight = null, hlRaf = 0;
  const setHighlight = id => {
    wantHighlight = id ?? null;
    cancelAnimationFrame(hlRaf);
    hlRaf = requestAnimationFrame(() => {
      if (religions.highlight === wantHighlight && relLegend.pinned === pinnedReligion) return;
      religions.highlight = relLegend.highlight = wantHighlight; relLegend.pinned = pinnedReligion;
      app.refresh();
    });
  };
  relLegend.onPin = id => { pinnedReligion = pinnedReligion === id ? null : id; setHighlight(pinnedReligion); };
  let pinnedEmpire = null, wantEmpireHighlight = null, empireHlRaf = 0;
  const setEmpireHighlight = id => {
    wantEmpireHighlight = id ?? null;
    cancelAnimationFrame(empireHlRaf);
    empireHlRaf = requestAnimationFrame(() => {
      if (areas.highlight === wantEmpireHighlight && empireLegend.pinned === pinnedEmpire) return;
      areas.highlight = empireLegend.highlight = wantEmpireHighlight; empireLegend.pinned = pinnedEmpire;
      app.refresh();
    });
  };
  empireLegend.onPin = id => {
    pinnedEmpire = pinnedEmpire === id ? null : id; setEmpireHighlight(pinnedEmpire);
    // En stat utan känd gräns (#2930) har ingen yta att klicka på: raden i teckenförklaringen öppnar också faktarutan, så att den
    // nås med tangentbordet även i Platt karta, där romben inte är en knapp
    const g = pinnedEmpire && empireGroups.get(pinnedEmpire);
    if (isCapitalPointGroup(g)) app.showEmpireFacts(g.id);
  };
  empireLegend.onClose = () => {
    empireLegend.setVisible(false);
    empireLegendButton.setAttribute('aria-expanded', 'false');
    pinnedEmpire = null; setEmpireHighlight(null);
    // Klick i rutan ligger utanför Lager och kan stänga menyn före ×-klicket. Välj
    // därför alltid den knapp som faktiskt syns, och upprepa fokus efter omritningen.
    const returnFocus = () => ($('layer-menu').hidden ? $('btn-layers') : empireLegendButton);
    returnFocus().focus({ preventScroll: true });
    requestAnimationFrame(() => returnFocus().focus({ preventScroll: true }));
  };
  empireLegendButton.addEventListener('click', () => {
    const open = !$('empire-legend').hidden;
    if (open) empireLegend.onClose();
    else {
      // Menyn ligger ovanpå kartan i mobil. Stäng den först, så att rikesrutan inte öppnas bakom den.
      app.surfaces.closeGroup('meny', 'focus'); // bara Lager-menyn (Fokus-menyn ligger kvar som förut)
      empireLegend.setVisible(true); empireLegendButton.setAttribute('aria-expanded', 'true');
    }
  });
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const religion = e.target.closest?.('[data-religion]');
    const empire = e.target.closest?.('[data-empire]');
    setHighlight(religion ? religion.dataset.religion : pinnedReligion);
    setEmpireHighlight(empire ? empire.dataset.empire : pinnedEmpire);
  });
  document.addEventListener('focusin', e => {
    const religion = e.target.closest?.('[data-religion]');
    const empire = e.target.closest?.('[data-empire]');
    if (religion) setHighlight(religion.dataset.religion);
    if (empire) setEmpireHighlight(empire.dataset.empire);
  });
  document.addEventListener('focusout', e => {
    if (e.target.closest?.('[data-religion]')) setHighlight(pinnedReligion);
    if (e.target.closest?.('[data-empire]')) setEmpireHighlight(pinnedEmpire);
  });
  // I fokusläge syns det man följer även om lagret är avslaget i menyn
  const applyLayers = () => {
    registry.apply(state);
    ff.enabled = layers.on.funfacts && state.domain !== 'geologic' && !state.sprak; // Visste du? jämför människoår och gäller inte i jordens läge (#3779), och inte medan språken visas (#5229)
  };
  applyLayers();
  // Controllerna (#402). Ordningen följer den gamla main.js, så att lyssnarna kopplas i samma ordning.
  Object.assign(app, { timeline, panel, ff, layers, relLegend, empireLegend, empireLegendButton, routePop, detailSheet, applyLayers });
  const selection = createSelection(app);
  const facts = createFacts(app);
  Object.assign(app, { select: selection.select, orientToPanelHighlight: selection.orientToPanelHighlight,
    ensureReligions: facts.ensureReligions, setReligions: facts.setReligions, showReligionFacts: facts.showReligionFacts,
    showEmpireFacts: facts.showEmpireFacts, showAboutReligions: facts.showAboutReligions });
  const showEmpireChoice = (choice, focus = false) => app.showEmpireFacts(choice.group.id, choice.polity, { period: choice.period, focus });
  empireAreaPop.onChoose = choice => showEmpireChoice(choice, true);
  const focusCtl = createFocus(app);
  // Ögonblicksbilden från före ett läge (#893): det som en utgång kan återställa (MODE_RULES i js/state.js)
  app.modeSnapshot = () => {
    const controlled = registry.viewLayers(views?.groups);
    return {
      year: timeline.year, // står alltid kvar vid utgången, men finns med så att bilden är hel
      layers: Object.fromEntries(controlled.map(l => [l, !!layers.on[l]])),
      focus: state.focus ? `${state.focus.type}:${state.focus.id}` : null,
      camera: globe.view,
      tag: state.tag ?? null, // vyns urval (till exempel Översikt, #1139): lektionen släpper det och utgången återställer det
      filters: [...panel.filters],
    };
  };
  // Fokus (att följa ett krig, rike, en religion eller resa) stoppas av lektionsläget (#795) och av de andra lägen som
  // tabellen MODE_RULES i js/state.js säger (#893): en länk i en faktaruta eller en gammal adress kan inte släppa låset
  const startFocus = (key, opts) => (store.canEnter('fokus') ? focusCtl.startFocus(key, opts) : Promise.resolve(false));
  // Platskortet göms i litet läge medan platsens karta är öppen i stående mobil (css/style.css, #3345): att be om det (Om platsen, ett tryck på
  // platsen, Enter) ska då också lyfta arket, annars hände ingenting synligt
  const showFocusFacts = () => {
    const wasHidden = narrow.matches && $('app').classList.contains('region-view') && !$('detail').hidden && detailSheet.state === 'closed';
    if (wasHidden) detailTitle = ''; // kortet har inte setts: rubriken läses upp som när det öppnas (panel.onDetailChange)
    focusCtl.showFacts();
    if (!wasHidden) return;
    detailSheet.set('half');
    $('detail').querySelector('h3')?.focus({ preventScroll: true }); // fokus på rubriken som för ett nyöppnat platskort (#1260); ritades medan kortet var dolt
  };
  Object.assign(app, { startFocus, endFocus: focusCtl.endFocus, founding: focusCtl.founding, focusMenu: focusCtl.focusMenu, showFocusFacts, clearFocusNotice: focusCtl.clearNotice });
  // Språkens historia (#4725): modulen och datan hämtas först när man trycker. Raden Se språken i temat Språk och skrift (#5229) öppnar den som helskärmsscen;
  // funktionen står här, före starten är klar, så att raden går att trycka på så snart temakortet syns (temat kan börja ur en adress)
  let sprakhistoria = null;
  const oppnaSprakhistoria = async (val = {}) => {
    try { (await (sprakhistoria ??= import('./sprakhistoria.js').then(m => m.createSprakhistoria(app)))).oppna(val); }
    catch (err) { sprakhistoria = null; console.error('Språkens historia kunde inte öppnas', err); }
  };
  app.oppnaSprakScen = (tillbaka, val = {}) => oppnaSprakhistoria({ ...val, scen: true, tillbaka });
  // Språken på jordgloben (#5229, steg 3): knapparna i Följ-fältet hämtas först när temat Språk och skrift börjar (js/focus/theme.js)
  let sprakLager = null;
  app.laddaSprakLager = () => (sprakLager ??= import('./controllers/sprak-lager.js').then(m => (app.sprakLager = m.createSprakLager(app)))
    .catch(err => { sprakLager = null; console.error('Språken på jordgloben kunde inte laddas', err); return null; }));
  // Rutan Hela jorden (#3386): en rad öppnar faktarutan; året står redan rätt
  app.globalBox = createGlobalBox({ onSelect: id => app.select(id, false) });
  app.justNu = createJustNu(app); // raden Just nu ersätter underrubriken i Fokus (#3466); ritas av omritningen nedan
  const render = createRender(app);
  Object.assign(app, { render, refresh: render.refresh, syncNameScale: render.syncNameScale, storyFor: render.storyFor });
  // Flödesmotorn (#399): prickarna på vägar med källbelagda siffror; flödesbilden skapas först när ett år har ett flöde (js/controllers/flow.js, docs/flodesmotor.md)
  app.flow = createFlow(app);
  // Jämför två tider (#248, steg 1 #3484, steg 3 #3485): knappen Jämför och provparametern ?jamfor=<år>. Gränssnittet och styrningen hämtas först vid
  // första trycket (eller med parametern), så att startsträckan för besökare är oförändrad; innan dess är app.compare null och render.js ritar inget extra
  app.compare = null;
  let compareBar = null;
  const loadCompare = () => (compareBar ??= import('./ui/comparebar.js').then(m => { const bar = m.createCompareBar(app); app.compare = bar.compare; return bar; })
    .catch(err => { compareBar = null; console.error('Jämförelsen kunde inte laddas', err); return null; }));
  $('btn-compare').addEventListener('click', async () => (await loadCompare())?.toggle());
  // En delad länk med j och js (#3550): adressen öppnar jämförelsen. Ger null när det gick, annars varför det inte får (compare.blocked), eller 'load' när modulen inte gick att hämta
  app.openCompare = async o => { const bar = await loadCompare(); return bar ? bar.open(o) : 'load'; };
  if (/[?&]jamfor=/.test(location.search)) {
    Promise.all([loadCompare(), import('./controllers/compare.js')]).then(([bar, m]) => { const y = m.compareYear(); if (bar && y !== null) bar.begin({ year: y }); });
  }
  const jumpBack = createJumpBack(app);
  app.jumpBack = jumpBack; // ett tema som börjar vid sin första händelse erbjuder vägen tillbaka (#3467, js/controllers/focus.js)
  ff.onSurprise = fact => jumpBack.run(() => {
    timeline.pause();
    timeline.year = fact.show[0];
    ff.minimized = false; ff.autoClosed = false; // kortet för det man hoppade till ska öppnas, även när det var ihopfällt (granskning 2026-12-28, fynd 11); valet sparas inte
    app.refresh();
    app.orientToPanelHighlight();
  }, $('ff-surprise'));
  // Slumpikonen (#5664, DasKrokodil 2027-01-01): samma slump som Visste du?; tänder kortet och vänder klotet till det
  $('slump-top').addEventListener('click', () => {
    if (!layers.on.funfacts) { layers.set('funfacts', true); layers.onChange('funfacts', true); }
    ff.sheet = 'half';
    const fact = ff.surpriseNow();
    if (!fact) return;
    ff.minimized = false; ff.autoClosed = false; ff._show(); // öppet kort också på bred skärm, där det annars står kvar som flik
    const events = (fact?.events ?? []).map(id => data.byId[id]).filter(e => Number.isFinite(e?._lat));
    const e = events.find(x => x.image) ?? events[0];
    if (!e) return;
    const calm = layers.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Smal skärm: kortet täcker nedre delen, sikta söder om platsen så att den hamnar ovanför
    globe.flyTo(app.narrow.matches ? Math.max(-80, e._lat - 28) : e._lat, e._lon, calm ? 1 : 900);
    app.flatMap?.reveal?.(e._lat, e._lon);
  });

  const labels = createLabels(app);
  app.routeView = createRouteView(app); // vald linje, linjens namn och Visa linjen på kartan (#3463)
  Object.assign(app, { labelText: labels.labelText, fillLabel: labels.fillLabel });

  app.playback = createPlayback(app);
  // Tidsintervallet (#755): läget 'intervall' i lägeskontraktet, med formuläret i årshoppet och raden under årtalet
  app.range = createRange(app);
  // Tryck på en plats med kort (#1161): konturerna, trycket, tangentbordets Enter och knappen Visa i Platt karta
  app.places = createPlaces(app);
  // Regionvyn (#1641): Visa i Platt karta för en liten plats ger en skarp, inzoomad karta med kantlinje
  app.region = createRegion(app);
  createGround(app); // kartbotten i platsens karta (kind grund i data/bildlager.json, #2702)

  panel.onSelect = (...a) => app.select(...a);
  panel.onFocus = id => app.startFocus(`war:${id}`);
  // Riken i kriget (#76) öppnar rikets faktaruta (utan faktaruta följs riket). Ett försvunnet lands
  // efterträdare eller föregångare som finns som rike (#72, follow) börjar följas direkt.
  // I lektionsläget (#795) följs ingenting: ett rike öppnar bara sin faktaruta
  panel.onEmpire = (id, follow = false) => ((!follow || app.lesson?.active) && app.showEmpireFacts(id)) || app.startFocus(`empire:${id}`);
  // Dagens länder i rikeskortet (#1955): Följ landet börjar följa platsen; i lektionsläget följs ingenting, så där är länderna bara text
  panel.onFollowPlace = id => app.startFocus(`place:${id}`);
  panel.followLocked = () => !!app.lesson?.active;
  // En lektion för åk 4–6 (eller F–3) visar missuppfattningarnas enklare texter i du-form där de finns (#1316, fältet young)
  panel.youngReaders = () => !!app.lesson?.young;
  // Följ riket i landskortet (#1448): riket följs från periodens år, så att länken "Sverige-Norge 1815–1904" inte börjar år 980.
  // I lektionsläget följs ingenting, som ovan: riket öppnar bara sin faktaruta
  // Följ riket ersätter platsen (Fokus-typerna utesluter varandra; kortet säger det), och fokusraden har en knapp tillbaka till platsen (#1713). Rikets faktarutor är redan laddade för kortet, så
  // rikets kort ritas direkt, och tangentbordsfokus flyttas dit (knappen som trycktes finns inte längre)
  panel.onPlaceEmpire = async r => {
    if (app.lesson?.active) return app.showEmpireFacts(r.empire);
    const started = await app.startFocus(`empire:${r.empire}`, { within: { from: r.from, to: r.to, name: t(r.name) }, origin: r.origin });
    if (started && !document.querySelector('#detail')?.contains(document.activeElement)) {
      const target = !$('detail').hidden ? $('detail').querySelector('[data-close]') : $('focus-facts').hidden ? $('focus-exit') : $('focus-facts');
      target?.focus({ preventScroll: true });
    }
    return started;
  };
  $('focus-more').addEventListener('click', () => { // #5280 c: på telefon ligger de mindre knapparna bakom Mer
    const open = !$('focus-bar').classList.contains('more-open');
    $('focus-bar').classList.toggle('more-open', open);
    $('focus-more').setAttribute('aria-expanded', String(open));
  });
  // Knappen man söker med (#4208, #5447): Sök och följ (btn-focus) finns inte synlig i nya sidan, där är det toppknappen btn-search; annars Meny
  const fokuseraSok = () => ['btn-focus', 'btn-search', 'more-toggle'].map($).find(el => el?.getClientRects().length)?.focus({ preventScroll: true });
  $('focus-exit').addEventListener('click', () => {
    const selection = focusCtl.isSelection(); // ett tema eller en plats (#1327): fokus går tillbaka till knappen
    focusCtl.leaveFocus();
    // Krig, rike, religion och resa (#5722, V1): Avsluta försvinner med raden, så fokus går till samma knapp i stället för till sidan
    const now = document.activeElement;
    if (selection || !now || now === document.body || !now.getClientRects().length) fokuseraSok();
  });
  $('focus-close').addEventListener('click', () => $('focus-exit').click()); // krysset är samma utgång som Avsluta (#5664)
  // Kortets kryss stänger bara kortet, inte Följ: medan man följer säger knappen det (#5664)
  const namngeKryss = () => {
    const kryss = $('detail').querySelector(':scope > [data-close]');
    if (!kryss) return;
    const namn = ui($('app').classList.contains('focusing') ? 'focus.closeCard' : 'common.close');
    if (kryss.getAttribute('aria-label') !== namn) { kryss.setAttribute('aria-label', namn); kryss.title = namn; }
  };
  new MutationObserver(namngeKryss).observe($('detail'), { childList: true });
  new MutationObserver(namngeKryss).observe($('app'), { attributes: true, attributeFilter: ['class'] });
  // Knappen Fakta i fokusraden öppnar faktarutan eller kortet för det man följer igen (#170); posten i js/focus/ vet vilket
  $('focus-facts').addEventListener('click', () => showFocusFacts());
  panel.onThemeEvent = id => app.select(id, !app.tour?.active); // i en tur styr steget året: en rad i platsens kort hoppar inte (#1163)
  panel.onEndTheme = () => {
    focusCtl.leaveFocus();
    fokuseraSok();
  };
  panel.onFilter = (...a) => { store.setFilters(panel.filters); app.refresh(...a); };
  ff.onSelect = (...a) => app.select(...a);
  ff.onReopen = () => app.refresh();
  ff.onReveal = () => app.select(null); // samma som × i faktarutan
  ff.onArcs = pairs => { globe.setArcs(pairs); flatMap.setArcs(pairs); };
  // På dator och surfplatta får faktarutan ensam vara läsytan. FunFacts behåller
  // däremot sitt eget hopfällda/öppna val och visar det igen när rutan stängs.
  // Fokus och skärmläsare (#1138): hela kortet byts via innerHTML, så #detail är inte aria-live (allt lästes om vid varje byte).
  // I stället säger statusraden rubriken en gång per ny ruta. Kom man från Samtidigt-kortet, som döljs, går fokus till Stäng
  // och tillbaka till samma knapp när rutan stängs (kortet ritas om, så knappen hittas på id eller händelse-id).
  // Fokus flyttas direkt, inte i nästa bildruta (#1436): se js/controllers/detail-focus.js
  let detailTitle = '';
  const detailFocus = createDetailFocus({ $ });
  app.detailFocus = detailFocus; // Sök och följ säger till när ett val pågår, så att kortet hittar tillbaka till knappen (#1696)
  panel.onDetailChange = open => {
    const detail = $('detail'), active = document.activeElement;
    if (open) {
      // Ett kort eller en rad i Samtidigt-listan (#1323): fokus går till Stäng, och tillbaka när rutan stängs
      const fromSurface = detailFocus.open(active);
      ff.setDetailOpen(true);
      if (fromSurface) detail.querySelector('[data-close]')?.focus({ preventScroll: true });
      const title = detail.querySelector('h3')?.textContent.trim() ?? '';
      const kind = detail.classList.contains('detail-selection') ? detail.querySelector('.story-label')?.textContent.trim() : ''; // Plats och Tema i stället för Om händelsen, också i en turs steg där inget Fokus pågår (#1163)
      if (title && title !== detailTitle) say(`${kind || ui('detail.label')}: ${title}`, 'faktaruta', { priority: 2, immediate: true }); // går före Samtidigt-kortet och pausraden (#1419)
      detailTitle = title;
      return;
    }
    ff.setDetailOpen(false);
    detailFocus.close(active);
    detailTitle = '';
  };
  // Kortets källor (#337): rikets berättelse har egna, fun facts och krigskort ärver händelsernas, som har laddats
  // när dialogen visar dem (Om källorna laddar alla händelsers källor först)
  ff.onSources = f => sources.open(() => f.kind === 'empire' ? f.sources
    : [...new Set(f.events.flatMap(id => data.byId[id]?.sources ?? []))], f.kind ? 'card' : 'funfact'); // rätt ord överst (#1860)
  panel.onSources = opener => sources.open(null, 'funfact', opener); // knappen Om källorna under (i) vid granskningsstatusen (#310)
  panel.onAboutSources = opener => sources.open(null, 'card', opener); // knappen i kortet: kortet står kvar under Källor (#3522)
  sources.onSettings = (...a) => app.refresh(...a);

  // Mobilpanelen (#239): när man drar i globen stängs Samtidigt-kortet, så att globen syns. Ett tryck räknas inte.
  {
    const canvas = $('globe-canvas');
    let down = null;
    canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointermove', e => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) { down = null; ff.autoClose(); detailSheet.autoClose(); }
    });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { down = null; });
  }

  // Faktarutan som ark (#361): när arket står halvt lyfts klotet, så att dess mitt (där den valda markören hamnar
  // efter flyTo) ligger mitt i den fria ytan mellan raden överst och arket. Litet ark och datorn: inget lyft.
  // Helt ark täcker ändå globen, så lyftet står kvar som i halvt läge.
  {
    let raf = 0;
    // Vilolyft (#5328): i smal, stående skärm flyttas klotet upp mot rubriken när inget kort, ark, Följ-fält eller tur är öppet
    const vilolyft = () => {
      const stilla = narrow.matches && $('detail').hidden && $('funfact').hidden && $('focus-bar').hidden && !app.tour?.active && !document.querySelector('dialog[open]');
      if (!stilla) return globe.setIdleLift(0);
      // Noten "Figurerna är illustrationer · mer" (.prova-figur-info) får egen plats ovanför klotet i stället för att ligga över det
      const rubrik = Math.max(...['.top-actions', '#year-jump', '#year-segment', '.prova-note .prova-figur-info:not([hidden])'].map(q => document.querySelector(q)?.getBoundingClientRect().bottom ?? 0));
      globe.setIdleLift(Math.min(140, Math.max(0, Math.floor(globe.topPx() - rubrik - 12))));
    };
    const lift = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        vilolyft();
        if (app.liftAnimation?.()) return; // spelarens ruta ligger över arket, och klotet ska stå kvar ovanför den (#4901)
        const route = narrow.matches ? app.routeView?.liftPx() : null; // linjens klickruta ligger längst ner och går före faktarutans lyft (#3463)
        if (route != null) return globe.setViewLift(route);
        const sprak = app.sprakLager?.lyft(); // språkens rader i Följ-fältet tar nedre delen (#5229)
        if (sprak != null) return globe.setViewLift(sprak);
        const st = narrow.matches && !$('detail').hidden ? detailSheet.state : null;
        const arkTopp = st === 'half' ? $('detail').getBoundingClientRect().top : 0, bottom = q => document.querySelector(q)?.getBoundingClientRect().bottom ?? 0;
        // Rader under rubriken som skulle fylla remsan ovanför kortet tonas ned så länge, annars skymmer de den valda platsen (#5694)
        const rader = ['year-segment', 'map-gap-note'].map($).filter(Boolean);
        for (const r of rader) r.classList.toggle('skymmer-platsen', st === 'half' && arkTopp - r.getBoundingClientRect().bottom < 44);
        if (st === 'full') return;
        // Under en guidad tur lyfter turens kort klotet (js/ui/tour.js), annars inget lyft
        if (st !== 'half') return app.tour?.active ? app.tour.lift() : globe.setViewLift(app.medaljLyft?.() ?? 0); // medaljerna på datorn (#5284)
        // Noten och årsraden under rubriken räknas bara med när remsan ovanför arket är tillräckligt hög även efter dem
        const rubrik = Math.max(bottom('.top-actions'), bottom('#year-jump')), notering = bottom('.prova-note .prova-figur-info:not([hidden])');
        const top = Math.max(rubrik, arkTopp - notering >= 70 ? notering : 0, ...rader.filter(r => !r.classList.contains('skymmer-platsen')).map(r => r.getBoundingClientRect().bottom));
        // Den valda platsen, inte klotets mitt, ska hamna mitt i den fria remsan (#5333): när klotet har lutat är platsen inte i mitten av bilden
        const vald = state.selectedId ? data.byId[state.selectedId] : null;
        // Under flygningen dit räknas det på klotets främsta punkt, där platsen hamnar; med klotets mitt gungade bilden förbi och tillbaka (#5694)
        let fran = globe.centerY();
        if (vald && hasPoint(vald)) fran = globe._fly ? globe.frontY() : globe.pointYUtanLyft(vald._lat, vald._lon) ?? fran;
        globe.setViewLift(Math.max(0, fran - (top + arkTopp) / 2), 350, true);
      });
    };
    detailSheet.onChange = lift;
    globe.canvas.addEventListener('hg:globe-flight', e => { if (e.detail.phase === 'end') lift(); }); // platsen ligger rätt först när flygningen är klar (#5333)
    for (const id of ['detail', 'funfact', 'focus-bar', 'map-gap-note']) new MutationObserver(lift).observe($(id), { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('close', lift, true); document.addEventListener('toggle', lift, true);
    setTimeout(lift, 0);
    app.relift = lift; // linjernas klickruta tar bort sitt lyft av klotet när den stängs (js/controllers/linjer.js)
    window.addEventListener('resize', lift);
  }
  // Platsraden i faktarutan (#312, bara smal skärm): fäller ihop rutan till litet läge och visar markören på globen
  // Knappen Visa i Platt karta i platsens kort (#1161): vyn byts och kartan ramar in platsen. På smal skärm fälls kortet ihop till
  // litet läge så att kartan syns. Fokus läggs sist på Lämna regionvyn eller kartan, efter arkets omställning (#1950).
  panel.onPlaceFlat = place => {
    app.places.showInFlat(place); // en stor plats får regionvyn på globen (#1644), där arket också fälls ihop
    if (narrow.matches) detailSheet.set('closed');
    const target = app.region.globeOpen ? $('globe-region-back') : flatMap.region ? $('flat-region-back') : flatMap.canvas;
    target.focus({ preventScroll: true });
  };
  panel.onShowPlace = e => {
    if (!hasPoint(e)) return; // en global händelse (#3386) har ingen plats att visa; faktarutan har då ingen sådan knapp
    detailSheet.set('closed');
    globe.flyTo(e._lat, e._lon);
    flatMap.reveal(e._lat, e._lon);
  };

  let popClick = 0; // räknar klick, så att en sen klickruta inte visas efter ett nytt klick
  // Klick nära en väg eller resa som syns (#38) visar klickrutan; den närmaste linjen inom träffytan i skärmpixlar väljs (#3463,
  // js/controllers/linjer.js). Sant om en väg träffades.
  const routeClick = (ll, x, y, pointerType) => !!app.routeView.pick(ll, x, y, pointerType);
  // Händelsens yta (footprint, #3461, beslut 2026-12-12): ett klick i en yta som syns öppnar händelsens faktaruta. Ytan ritas inte i
  // platsens karta (regionvyn), så där tar den inget klick. Sant om en yta träffades.
  const footprintClick = ll => {
    if (!ll || app.region?.globeOpen || (!flatMap.hidden && flatMap.region)) return false;
    const e = layer.footprintAt(ll.lon, ll.lat);
    if (e) app.select(e.id);
    return !!e;
  };
  const pickEmpireArea = (ll, x, y, tol = null) => {
    showEmpireAreaTip(null);
    const choices = empireChoicesAt(ll, tol);
    if (!choices.length) return false;
    if (choices.length > 1) empireAreaPop.show(choices, x, y);
    else if (app.omradeEtikett) app.omradeEtikett.visa(choices[0].label, x, y, () => showEmpireChoice(choices[0])); // nya sidan: bara namnet, kortet från "Mer om" (#4572)
    else showEmpireChoice(choices[0]);
    return true;
  };
  const empireAreaTip = $('empire-area-tip');
  let empireAreaHintSeen = false;
  try { empireAreaHintSeen = localStorage.getItem('hg-empire-area-hint') === '1'; } catch { /* utan lagring */ }
  // text = tipset för en romb (statens namn och årtal, #2982): visas varje gång pekaren står på den, inte bara första gången
  const showEmpireAreaTip = (point, text = null) => {
    if (!point || (empireAreaHintSeen && !text)) { empireAreaTip.hidden = true; return; }
    if (!text) {
      empireAreaHintSeen = true;
      try { localStorage.setItem('hg-empire-area-hint', '1'); } catch { /* utan lagring */ }
    }
    empireAreaTip.textContent = text ?? ui('empire.areaHint');
    empireAreaTip.hidden = false;
    const host = empireAreaTip.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    const w = empireAreaTip.offsetWidth;
    empireAreaTip.style.left = `${Math.min(Math.max(8, point.x - host.left + 14), host.width - w - 8)}px`;
    empireAreaTip.style.top = `${Math.max(8, point.y - host.top + 16)}px`;
  };
  const higherPriorityAreaAt = ll => !!(ll && (
    app.routeView.hitAt(ll, 'mouse')
    || religions.enabled && !state.faded.has('religions') && religions.active.length && religions.hitTest(ll.lon, ll.lat)
  ));
  // Romben för en stat utan känd gräns (#2930) i Platt karta: STATE_HIT_MOUSE_PX runt den med mus, STATE_HIT_TOUCH_PX med finger
  const hitPx = pointerType => (!pointerType || pointerType === 'mouse' ? STATE_HIT_MOUSE_PX : STATE_HIT_TOUCH_PX);
  const flatTol = pointerType => {
    const d = flatMap.degPerPx(), px = hitPx(pointerType);
    return { lon: d.lon * px, lat: d.lat * px };
  };
  // Ett tryck som träffar både en händelsemedalj (med fingrets marginal) och en romb går till romben när den ligger närmare
  // Romben inom sin träffyta vid punkten, annars null. Den går före ett landskort under den (#4129), som den går före en medalj.
  const nearState = (ll, pointerType) => (ll && areas.enabled && !state.faded.has('areas')
    ? nearestCapitalPoint(areas.activeStates, areas.year, ll.lon, ll.lat, flatMap.degPerPx(), hitPx(pointerType)) : null);
  flatMap.preferMapClick = (ll, markerPx, pointerType) => {
    const near = nearState(ll, pointerType);
    return !!near && near.px < markerPx;
  };
  flatMap.stateAt = ll => !!nearState(ll, 'mouse');
  flatMap.empireAt = ll => !higherPriorityAreaAt(ll) && (flatMap.stateAt(ll) || !app.places.canTapAt(ll)) && app.empireAt(ll, flatTol('mouse'));
  // Över en romb visar tipset statens namn och årtal, som titeln på globen (#2982); annars den vanliga tipsraden
  flatMap.onEmpireHover = (point, ll) => {
    const state = point && ll ? empireChoicesAt(ll, flatTol('mouse')).find(c => c.state) : null;
    showEmpireAreaTip(point, state ? [state.label, state.span].filter(Boolean).join(' · ') : null);
  };
  {
    const canvas = $('globe-canvas');
    let raf = 0;
    canvas.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      if (e.pointerType !== 'mouse' || e.buttons) {
        canvas.classList.remove('on-empire');
        showEmpireAreaTip(null);
        return;
      }
      raf = requestAnimationFrame(() => {
        const ll = globe.pickLatLon(e.clientX, e.clientY);
        const marker = globe.pick(e.clientX, e.clientY, layer.sprites.filter(s => s.visible));
        const empire = !marker && !higherPriorityAreaAt(ll) && !app.places.canTapAt(ll) && app.empireAt(ll);
        canvas.classList.toggle('on-empire', empire);
        showEmpireAreaTip(empire ? { x: e.clientX, y: e.clientY } : null);
      });
    });
    canvas.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      canvas.classList.remove('on-empire');
      showEmpireAreaTip(null);
    });
  }
  // Ett tryck på ett land eller landskap med kort: i nya sidan en etikett med namnet först och kortet från "Mer om" (#4572); annars som förut.
  // Platsen man redan följer öppnar sitt kort direkt (tap), som förut.
  const tryckPlats = (ll, pointerType, x, y) => {
    const namn = app.omradeEtikett && app.places.etikettAt?.(ll);
    if (!namn) return app.places.tap(ll, pointerType === 'touch' || pointerType === 'pen', x, y);
    app.omradeEtikett.visa(namn, x, y, () => app.places.tap(ll, false, x, y));
    return true;
  };
  // I Platt vy: klick bredvid markörerna (#38)
  flatMap.onMapClick = (ll, x, y, pointerType) => {
    showEmpireAreaTip(null);
    relLegend.hidePop(); routePop.hide(); empireAreaPop.hide(); app.omradeEtikett?.dolj(); popClick++;
    if (app.sprakLager?.klickPlatt(ll, x, y)) return; // språken har globen för sig själva (#5229)
    if (routeClick(ll, x, y, pointerType)) return;
    if (footprintClick(ll)) return; // händelsens yta (#3461); ritas inte i platsens karta, så den tar inget klick där
    const rh = ll && religions.enabled && !state.faded.has('religions') && religions.active.length && religions.hitTest(ll.lon, ll.lat);
    if (rh && app.omradeEtikett) { app.omradeEtikett.visa(t(rh.religion.name), x, y, () => showReligionPop(rh, ll, x, y)); return; } // nya sidan: etikett först (#4572)
    if (rh) { showReligionPop(rh, ll, x, y); return; }
    if (app.tryck) { app.tryck(ll, x, y, pointerType); return; } // ?prova=tryck (#4495)
    // sist: platsens kort (#1161). Platt vy har inget dubbeltryck som zoomar, men med finger väntar trycket ändå lite (#1978): kortet
    // som öppnas lägger sig annars över tryckpunkten innan webbläsaren har skickat sitt klick, som då träffar kortet
    // En romb inom sin träffyta går före landskortet (#4129); ett tryck bredvid romben öppnar fortfarande kortet
    if (!nearState(ll, pointerType) && tryckPlats(ll, pointerType, x, y)) return;
    pickEmpireArea(ll, x, y, flatTol(pointerType));
  };
  /** Zoomar mjukt in till en måttlig nivå när en markör eller figur trycks (#5333); aldrig ut, och inte i regionvyn eller med Lugn rörelse. */
  const MARKOR_ZOOM = 1.7;
  let zoomBild = 0;
  function zoomaMotMarkor() {
    cancelAnimationFrame(zoomBild);
    const fran = globe.zoom;
    if (globe.region || fran >= MARKOR_ZOOM) return;
    if (globe.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) { globe.setZoom(MARKOR_ZOOM); app.relift?.(); return; }
    const t0 = performance.now(), MS = 700;
    const steg = nu => {
      const s = Math.max(0, Math.min(1, (nu - t0) / MS)), e = 1 - (1 - s) ** 3; // bildrutans tid kan ligga före t0: kameran zoomade då ut först (#5694)
      globe.setZoom(fran + (MARKOR_ZOOM - fran) * e); app.relift?.();
      if (s < 1) zoomBild = requestAnimationFrame(steg);
    };
    zoomBild = requestAnimationFrame(steg);
  }
  globe.onClick = (x, y, pointerType) => {
    showEmpireAreaTip(null);
    if (app.sprakLager?.klick(x, y)) return; // språken har globen för sig själva (#5229)
    // Regionvyn på globen (#1644): medaljerna är dolda och markörerna är knappar; ett tryck bredvid dem fäller ihop och avmarkerar
    if (app.region?.globeOpen) { app.region.background(); app.places.tap(globe.pickLatLon(x, y), pointerType === 'touch' || pointerType === 'pen'); return; } // och ett tryck på platsen öppnar kortet (#1791)
    const hit = globe.pick(x, y, layer.sprites.filter(s => s.visible));
    relLegend.hidePop(); routePop.hide(); empireAreaPop.hide(); app.omradeEtikett?.dolj(); popClick++;
    app.select(hit ? hit.userData.event.id : null);
    if (hit) zoomaMotMarkor(); // kameran närmar sig det man tryckte på (#5333)
    const ll = globe.pickLatLon(x, y);
    // Händelsemarkörer har företräde, sedan vägar och resor (de ritas ovanpå områdena)
    if (!hit && routes.active.length && routeClick(ll, x, y, pointerType)) return;
    // Händelsens yta (#3461): skuggbandet 1919 öppnar händelsens faktaruta, som markören. Markörer och vägar har företräde
    if (!hit && footprintClick(ll)) return;
    // Annars: vilken religion ligger under klicket? (#166)
    let rh = null;
    if (!hit && religions.enabled && !state.faded.has('religions') && religions.active.length) {
      rh = ll && religions.hitTest(ll.lon, ll.lat);
      if (rh && app.omradeEtikett) app.omradeEtikett.visa(t(rh.religion.name), x, y, () => showReligionPop(rh, ll, x, y)); // nya sidan: etikett först (#4572)
      else if (rh) showReligionPop(rh, ll, x, y);
    }
    // Provläget ?prova=tryck (#4495) tar platsens och rikets plats: närmaste händelser i en bubbla
    if (!hit && !rh && app.tryck) { app.tryck(ll, x, y, pointerType); return; }
    // Sist: platsens kort och rikets yta. Markörer, vägar, religioner och platser har företräde
    if (!hit && !rh && !tryckPlats(ll, pointerType, x, y)) pickEmpireArea(ll, x, y);
  };
  // Riket på just den platsen (#194): rikenas gränser laddas vid det första klicket.
  // Ett senare klick vinner om laddningen hinner bli klar efter det.
  let religionPolitiesReady = false;
  async function showReligionPop(rh, ll, x, y) {
    const n = popClick;
    // Första gången tar laddningen en stund: rutan visas direkt och fylls i när riket är känt
    const waiting = !religionPolitiesReady;
    if (waiting) relLegend.showPop({ ...rh, loading: true }, x, y);
    try {
      rh.here = religions.polityAt(rh, ll.lon, ll.lat, (await loadReligionPolities()).polities);
      religionPolitiesReady = true;
    } catch (err) {
      console.warn(err); // utan rikenas gränser visas rikena i området, som förut
    }
    if (n === popClick && !(waiting && relLegend.pop.hidden)) relLegend.showPop(rh, x, y); // inte om rutan stängdes under tiden
  }

  // Platt vy (#292): världen som en platt karta för skärmar, med zoom och panorering.
  // Tidslinjen, Samtidigt, Lager och Fokus fungerar som vanligt medan den är öppen.
  // Vyväljaren (#651): Glob, Platt karta och Upptäcktsresor
  app.viewMode = new ViewMode({ globe: $('btn-globe'), flat: $('btn-flat'), discovery: $('btn-discovery'), back: $('flat-globe'), backTo: $('globe-canvas') }, { flatMap, layers });
  // Mjuk övergång mellan Glob och Platt karta (#3817, standard sedan 2027-01-01): klotet rullas ut när man byter med knapparna. Kopplas in
  // direkt efter knapparna, så att inte heller ett tidigt tryck byter hårt. Stängs av med platt: false i js/prova-uppflyttat.js
  if (isProva('platt')) import('./platt-prov.js').then(m => m.createPlattProv(app)).catch(err => console.warn('Övergången kunde inte laddas', err));
  const POSTER_NOTICE_MS = 8000;
  posterButton.addEventListener('click', async () => {
    if (!poster) return;
    posterButton.disabled = true;
    try {
      await Promise.all([loadSources(), loadAllEventDetails()]);
      const { filename } = await downloadPoster({
        baseCanvas: globe.baseCanvas, overlayCanvas: globe.overlayCanvas,
        year: Math.floor(timeline.year), events: data.events.filter(event => isVisibleReview(event.review) && !isPerson(event)), srcById: data.srcById, // personer bara i temat (#2644)
        mapNote: baseMapNoteText(registry.legend(state).baseNote), // märkningen när grundkartan inte är dagens (#1420)
      });
      // Nedladdningen startar utan något annat tecken (#3496): besked-raden (#1324) säger vad som sparas och var det hamnar
      app.linkNotice.showText(ui('poster.saved', { name: filename }), { ms: POSTER_NOTICE_MS });
    } catch (err) {
      console.error(err);
      window.alert(ui('poster.error'));
    } finally {
      posterButton.disabled = false;
    }
  });
  // Stängknappen i Lager, Sök och följ och Turer (mobil, #1309): menyerna fyller nästan hela skärmen. Knappen gör samma sak som
  // knappen som öppnade menyn, så att stängregistret och fokus beter sig som vid ett vanligt stängande.
  document.addEventListener('click', e => {
    const x = e.target.closest?.('.menu-x');
    const opener = x && { 'layer-menu': 'btn-layers', 'focus-menu': 'btn-focus', 'theme-menu': 'btn-themes', 'tour-menu': 'btn-tour' }[x.closest('.layer-menu')?.id];
    if (opener) $(opener).click();
  });
  // Escape stänger Platt vy, men först det som ligger ovanpå: varje yta i stängregistret (menyer, Hjälp, förslagsformuläret, panelen,
  // popoverna; #3495 ersatte den handskrivna listan, som saknade Språk, Meny, Mer och Turer) och faktarutan, som inte är anmäld
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || flatMap.hidden) return;
    if (e.defaultPrevented && isProva('platsruta')) return; // samma Escape lämnade nyss platsen (controllers/focus.js): Platt karta står kvar (#4767)
    const open = app.surfaces.anyOpen() || !$('detail').hidden;
    // Escape i turens kort avslutar turen (js/ui/tour.js), inte Platt vy
    if (open || $('app').classList.contains('panel-open') || $('tour-card').contains(document.activeElement)) return;
    flatMap.setOpen(false);
    $('btn-flat').focus({ preventScroll: true });
  }, { capture: true });

  layers.onChange = async (name, on) => {
    store.setLayers(layers.on);
    applyLayers(); app.refresh();
    if (name === 'discovery') app.viewMode?.sync(); // Upptäcktsresor i Vy följer lagret (#651)
    // Lagret slås bara på: menyn står kvar öppen och ingen faktaruta öppnas (#308). Första gången
    // visar teckenförklaringen en tipsrad; faktarutan finns bakom knappen "Läs om religionerna".
    if (name === 'religions') relLegend.setHint(on);
    if (name === 'areas' && !on && !$('empire-legend').hidden) empireLegend.onClose();
    await app.ensureReligions();
  };
  // Nyckelår i rikets och religionens faktaruta hoppar dit i tiden
  panel.onYear = year => { timeline.year = year; };

  // Rikenas namn ritas med IM Fell English, rita om när typsnittet har laddats
  document.fonts?.ready.then(() => { app.compare?.invalidate(); app.refresh(); }); // typsnitten ändrar textmåtten på lagerbilderna

  // Menyerna uppe till höger och sidopanelen: en öppnad yta stänger sin grupp (js/surfaces.js, #894)
  const { surfaces } = app;
  surfaces.register('panel', 'sidopanel', () => panel.setOpen(false), { isOpen: () => panel.root.classList.contains('open'), backable: () => narrow.matches }); // Tillbaka stänger Samtidigt i smal skärm (#5099)
  const mapOpener = () => !$('flat-view').hidden ? $('flat-canvas') : $('globe-canvas');
  empireAreaPop.onClose = () => { empireAreaPop.hide(); mapOpener().focus({ preventScroll: true }); };
  surfaces.watch('empire-pop', $('empire-pop'), 'popover', () => empireAreaPop.hide(), { opener: mapOpener });
  // Religionens och vägens ruta på kartan är popovers som rikets (#3495): de stod förut bara i den handskrivna listan OVERLAY_IDS
  surfaces.watch('religion-pop', $('religion-pop'), 'popover', () => relLegend.hidePop(), { opener: mapOpener });
  surfaces.watch('route-pop', $('route-pop'), 'popover', () => routePop.hide(), { opener: mapOpener });
  // Listan över en klunga (#3551) är också en popover: krysset, tryck utanför och Escape stänger den, och fokus går tillbaka till klungknappen
  surfaces.watch('cluster-list', $('cluster-list'), 'popover', refocus => app.clusterList.hide(refocus ? 'anchor' : null), { opener: () => app.clusterList.anchor });
  // Platskortet (#1865) stänger som krysset (platsen följs kvar) och har egen Escape-lyssnare i panel.js, så det är inte med i det centrala Escape.
  // En dialog stänger kortet (#3495), utom när den öppnades inifrån kortet (Hjälpens ordförklaringar #2471, Förslag om platsen)
  const placeCardOpen = () => !$('detail').hidden && $('detail').classList.contains('detail-place');
  // Kortet som turens steg självt öppnade hör till steget: Tillbaka går till föregående steg (#736), inte bara stänger kortet (#5576)
  const turStegetsKort = () => { const s = app.tour?.active ? app.tour.step : null; return !!s && (s.open ? state.selectedId === s.open : !!s.place && placeCardOpen()); };
  surfaces.register('place-card', 'kort', (refocus, by) => {
    if (!placeCardOpen() || (by && $('detail').contains(surfaces.openerOf(by)))) return;
    app.select(null, false);
  }, { isOpen: placeCardOpen, central: false, card: () => !turStegetsKort() }); // första Tillbaka stänger kortet (#5346, js/controllers/back.js)
  // Händelsekortet (faktarutan för en händelse, ett rike eller en religion; #3522, stängregeln del 3) står i samma grupp: en öppnad meny
  // eller dialog stänger det, så att det inte står kvar bakom med ett täckt kryss. Som platskortet står det kvar när dialogen öppnades
  // inifrån kortet (månvyn, Hjälpens ordförklaringar, Förslag, Om källorna), och Escape och krysset är dess egna (panel.js). Samtidigt-
  // panelen stänger det också i bred skärm (#4354, S-07: förut bara i smal skärm, och knappen blev mässingsfärgad utan att panelen syntes bakom kortet):
  // den som öppnas sist vinner. En panel som redan är öppen när kortet öppnas ur dess lista ligger kvar dold under kortet (#2781). Kortet anropar inte opened(), så det stänger inget själv.
  const eventCardOpen = () => !$('detail').hidden && !$('detail').classList.contains('detail-place');
  surfaces.register('event-card', 'kort', (refocus, by) => {
    if (!eventCardOpen() || (by && $('detail').contains(surfaces.openerOf(by)))) return;
    app.select(null, false);
  }, { isOpen: eventCardOpen, central: false, card: () => !turStegetsKort() });
  // Menyerna stängs av det centrala Escape (#3495; förut egna lyssnare i varje meny) och lägger då fokus på sin knapp som förut.
  // isOpen gör att lägena (Platt vy, Fokus, regionvyn) ser dem genom surfaces.anyOpen().
  const menu = (id, isOpen, close, button) => surfaces.register(id, 'meny', refocus => {
    if (!isOpen()) return;
    const opener = id === 'focus' ? app.focusMenu.opener : $(button); // listan kan ha öppnats med knappen Länder (#4767)
    close();
    // Knappen kan vara dold i nya sidan (toppknappen Språk göms, raden ligger i Meny): fokus går då till Meny i stället för att hamna på body (#5283)
    if (refocus) (opener.getClientRects().length ? opener : $('more-toggle')).focus({ preventScroll: true });
  }, { isOpen, central: true });
  menu('layers', () => !$('layer-menu').hidden, () => layers.close(), 'btn-layers');
  menu('focus', () => !$('focus-menu').hidden, () => app.focusMenu.close(), 'btn-focus');
  surfaces.register('themes', 'meny', () => focusCtl.themeMenu.close(false), { isOpen: () => focusCtl.themeMenu.isOpen, opener: $('btn-themes'), central: true }); // Teman (#3465)
  // Meny (en meny på alla skärmar sedan #4261; förut Meny i mobilen och Mer i datorn) stängs när en annan meny öppnas, till exempel språklistan (#1167)
  menu('viewmenu', () => viewMenu.isOpen, () => viewMenu.set(false), 'more-toggle');
  panel.onOpen = () => { surfaces.opened('panel'); app.orientToPanelHighlight(); };
  layers.onOpen = () => surfaces.opened('layers');
  viewMenu.onOpen = () => surfaces.opened('viewmenu'); // Meny anmäler sig som öppnad (#3533): den stänger Hoppa till år och andra menyer också med tangentbord
  // Under en tur väntar Samtidigt (#1865): knappen är inaktiv så länge klassen touring står på sidan (turen, lektionen och slutkortet)
  const syncPanelWait = () => panel.setWaiting($('app').classList.contains('touring'));
  new MutationObserver(syncPanelWait).observe($('app'), { attributes: true, attributeFilter: ['class'] });
  syncPanelWait();

  // Sök och följ (#651, tidigare Sök #570): händelserna söks i samma ruta som det man kan följa. En händelse öppnas
  // på sitt år (lagret Händelser och händelsens kategori slås på om de är av); resten börjar följas i Fokus.
  let eventIndex = null;
  app.focusMenu.searchEvents = q => {
    // Globala händelser (#3386) går att söka; platsen är då Hela jorden
    eventIndex ??= buildIndex({ events: [...data.events, ...data.globalEvents] }, { t, visible: isVisibleReview }).filter(it => it.type === 'event');
    const ar = arUrFraga(q); // ett årtal ger händelserna som täcker året (#5099)
    const row = it => ({
      key: `event:${it.id}`, label: it.title, from: it.start, to: it.end,
      sub: [CAT[it.ref.category] ? t(CAT[it.ref.category].name) : '', formatEventTime(it.ref), it.place || (isGlobal(it.ref) ? ui('global.place') : '')].filter(Boolean).join(' · '), color: CAT[it.ref.category]?.color ?? 'var(--brass)',
    }); // kategorins namn står som text i raden, inte bara som färg (#5347)
    const rows = (ar !== null ? traffarPaAr(eventIndex, ar, 30) : searchIndex(eventIndex, q, 30)).map(row);
    // Inga träffar men ett årtal i frågan ("år 1066", "1066 Hastings"): hoppa till året, och sök på resten av orden (#5284)
    // Ett helt datum ("1914-07-28") går till dess år, och ett ensamt årtal får raden först även när det finns träffar (#5347)
    const datum = ar === null ? parseYearInput(q) : null;
    const jar = ar ?? (datum?.type === 'date' ? datum.year : rows.length ? null : arIFras(q));
    // Ett år utanför tidslinjen ("99999") ger ingen rad som inte gör något (#5447)
    if (jar === null || jar < timeline.scales[0].from || jar > timeline.scales.at(-1).to) return rows;
    if (rows.length && ar === null && datum?.type !== 'date') return rows;
    const rest = ar !== null || datum?.type === 'date' ? '' : utanArtal(q);
    const jump = { key: `year:${jar}`, label: ui('search.jumpYear', { year: formatYear(jar) }), from: jar, to: jar, sub: '', color: 'var(--brass)' };
    return [jump, ...(rest ? searchIndex(eventIndex, rest, 30).map(row) : rows)];
  };
  // Linjer (#3462): handelsvägar, kablar, järnvägar och skuggband söks på namnet och på orden i den kopplade händelsen (route.event).
  // Resorna (kind voyage) har sin egen grupp under Resor och finns inte här. Vägarna hämtas efter starten; tills de har kommit finns inga träffar.
  let routeList = null, lineIndex = null;
  loadRoutes().then(list => { routeList = list; lineIndex = null; }).catch(err => console.error(err));
  app.focusMenu.searchLines = q => {
    if (!routeList) return [];
    lineIndex ??= buildIndex({ routes: routeList, events: [...data.events, ...data.globalEvents] }, { t, visible: isVisibleReview, eventById: id => data.byId[id] }).filter(it => it.type === 'line');
    // Frågan "linjer" är gruppens eget namn: då visas alla linjer, i tidsordning
    const hits = isGroupQuery(q, ui('focus.tab.lines')) ? [...lineIndex].sort((a, b) => a.start - b.start) : searchIndex(lineIndex, q, 30);
    return hits.map(it => ({
      key: `line:${it.id}`, label: it.title, from: it.start, to: it.end,
      sub: [ui(`route.kind.${it.ref.kind}`), formatEventTime(it.ref)].join(' · '), color: CAT[it.ref.category]?.color ?? 'var(--brass)',
    }));
  };
  // Vad hände här? (#15): fliken Plats söker i platsnamnen som redan finns i händelserna och listar händelserna inom radien
  app.focusMenu.radiusKm = RADIUS_KM;
  app.focusMenu.searchPlaces = q => placeSuggestions(data.events, q, { t, visible: isVisibleReview });
  app.focusMenu.eventsNear = place => eventsNear(data.events, place, { visible: isVisibleReview, t }).map(({ event: e, approximate }) => ({
    key: `event:${e.id}`, label: t(e.title), approximate,
    sub: [formatEventTime(e), t(e.place)].filter(Boolean).join(' · '), color: CAT[e.category]?.color ?? 'var(--brass)',
  }));
  // Väljer man en linje i sökningen (#3462) slås lagret Linjer på, tiden flyttas till linjens början, kameran vrids mot linjens
  // mitt och linjens ruta öppnas mitt i bilden: samma ruta som ett klick på linjen ger. Linjer har inget eget fokus (js/focus/route.js gäller resor).
  const showLine = async id => {
    const route = (routeList ?? await loadRoutes()).find(r => r.id === id);
    if (!route) return;
    timeline.pause();
    if (!layers.on.routes) { layers.set('routes', true); layers.onChange('routes', true); }
    if (!panel.filters.has(route.category)) $('filters').querySelector(`[data-cat="${route.category}"]`)?.click();
    if (state.focus) app.endFocus(false);
    timeline.year = route.start;
    const path = route.legs.flatMap(leg => leg.path), mid = path[Math.floor(path.length / 2)];
    if (mid) { globe.flyTo(mid[1], mid[0]); flatMap.reveal(mid[1], mid[0]); }
    // Rutan öppnas när linjen har ritats för det nya året; ritas den för tidigt döljer omritningen den, eftersom vägen då inte syns än
    requestAnimationFrame(() => requestAnimationFrame(() => {
      routePop.show({ route, leg: route.legs[0] }, innerWidth / 2, innerHeight / 2);
      app.routeView.focusPop(); // tangentbord och skärmläsare (#3621)
    }));
  };
  // Guidade turer (#5510): registrets rubriker på alla språk, och ett tryck gör det Starta turen i turmenyn gör
  app.focusMenu.searchOnly.set('Turer', () => (app.store?.state?.domain === 'geologic' ? [] : app.tour?.entries ?? [])
    .map(x => ({ key: `tour:${x.id}`, label: t(x.title), terms: Object.values(x.title), color: 'var(--brass)' })));
  const follow = app.focusMenu.onPick;
  app.focusMenu.onPick = key => {
    if (key.startsWith('tour:')) return app.tour.open(key.slice(5), app.tour.button);
    if (key.startsWith('line:')) return showLine(key.slice(5));
    if (key.startsWith('year:')) { // Hoppa till år N ur Sök (#5284)
      timeline.pause();
      if (state.focus) app.endFocus(false);
      timeline.year = Number(key.slice(5));
      return;
    }
    if (!key.startsWith('event:')) return follow(key);
    const e = data.byId[key.slice(6)];
    if (!e) return;
    timeline.pause();
    if (!layers.on.events) { layers.set('events', true); layers.onChange('events', true); }
    if (!panel.filters.has(e.category)) $('filters').querySelector(`[data-cat="${e.category}"]`)?.click();
    if (state.focus) app.endFocus(false);
    timeline.year = e.start;
    app.select(e.id, false);
  };

  // Ämnena, spår 2C (#5056): hemvy, källa på kortet, Sök som följer ämnet, Spela ämne. Bara ?prova=amnen
  if (isProva('amnen')) {
    startaAmnen({
      app, $, data, ff, panel, focusMenu: app.focusMenu, timeline, globe, shared: sharedStart, buildIndex, visible: isVisibleReview,
      beskriv: e => [formatEventTime(e), t(e.place) || (isGlobal(e) ? ui('global.place') : '')].filter(Boolean).join(' · '),
      farg: e => CAT[e.category]?.color ?? 'var(--brass)',
      kategori: e => (CAT[e.category] ? t(CAT[e.category].name) : ''),
      visaHandelse: e => app.focusMenu.onPick(`event:${e.id}`),
    }).catch(err => console.error(err));
  }

  labels.start();

  // Startbildens lugna läge sätts innan laddningsskärmen går bort, inte när ämnesfilen har hämtats: annars flyttar sig raden och rutor
  // som öppnats under den första sekunden cirka 40 px (#5236)
  if (isProva('amnen')) app.avslutaStart = startaStartbild(document.body, document);

  $('loading').hidden = true;
  window.hgStartKlar?.();
  // Hjälpen öppnas bara från knappen Hjälp (#245, #527).
  let intro = null;
  const help = new Help({
    root: $('help'), button: $('btn-help'), close: $('help-close'),
    events: data.events, canShowHistory: () => !timeline.locked && !timeline.focusLocked,
    onHistoryEvent: id => {
      if (timeline.locked || timeline.focusLocked) return;
      timeline.pause();
      app.endFocus(false);
      app.range?.close();
      timeline.year = data.byId[id].start;
      app.select(id, false);
    },
  });
  panel.onGlossary = opener => {
    help.open(false, opener);
    const glossary = $('help-glossary');
    glossary.open = true;
    glossary.querySelector('summary').focus();
  };
  // Teckenförklaringen för kategorierna (#4362): rutnätet i Hjälp byggs ur CATEGORIES, och genvägen under Kategorier i Lager öppnar Hjälp på det.
  // Hjälp öppnas som en dialog och stänger Lager-menyn via stängregistret (js/surfaces.js), som när en ordförklaring öppnas ur ett landskort.
  renderCategoryLegend($('help-cats'));
  layers.onCategorySymbols = opener => {
    help.open(false, opener);
    $('help-markers').open = true;
    $('help-cats-h').focus({ preventScroll: true });
    $('help-cats-h').scrollIntoView({ block: 'start' }); // rubriken överst i kortet, så att hela rutnätet syns
  };
  // Inställningar (#1574): rörelse och pauser, flyttade från Lager till Mer
  const settingsCard = new Help({ root: $('settings'), button: $('btn-settings'), close: $('settings-close') });
  // Om projektet (#3414): samma kort som Inställningar; raderna längst ned öppnar förslagsformuläret och Om källorna
  const aboutCard = new Help({ root: $('about'), button: $('btn-about'), close: $('about-close') });
  // Dagens citat (#2617, del av #566): kortet ritas när knappen trycks (QuoteCard före Help), och knappen hoppar till citatets år.
  // Har citatet en händelse öppnas faktarutan för den, annars visas bara året. I en tur eller lektion med låst tid hoppar knappen inte.
  const quoteCard = new QuoteCard({ root: $('quote'), body: $('quote-body'), button: $('btn-quote'), strip: $('quote-strip'), stripBody: $('quote-strip-body') }, data,
    { canGo: () => !timeline.locked && !timeline.focusLocked });
  const quoteHelp = new Help({ root: $('quote'), button: $('btn-quote'), close: $('quote-close') });
  quoteCard.renderStrip(); // raden i toppen (#3558) ritas direkt, utan att någon meny öppnas
  quoteCard.onGo = q => {
    if (timeline.locked || timeline.focusLocked) return;
    quoteHelp.close(false);
    timeline.pause();
    app.endFocus(false);
    app.range?.close();
    timeline.year = q.year;
    if (q.event && data.byId[q.event]) app.select(q.event, false);
    else app.refresh();
  };
  // Besökarnas förslag (docs/feedback.md): från Hjälp och från faktarutans "Rapportera faktafel"
  const feedback = new Feedback($('feedback'));
  $('help-symbols').addEventListener('click', () => { // hela symbolförklaringen finns i Lager (#4460)
    help.close(false); layers.open();
    const sect = $('layer-symbols'), head = sect.querySelector('summary');
    sect.open = true; head.focus({ preventScroll: true }); head.scrollIntoView({ block: 'nearest' });
  });
  $('help-feedback').addEventListener('click', () => { help.close(false); feedback.open({ opener: $('btn-help') }); });
  $('btn-feedback').addEventListener('click', () => feedback.open({ opener: $('btn-feedback') })); // Skicka förslag i Meny, under Dela (#1575, #4261, namnet #4355)
  sources.onFeedback = () => { sources.hide(); feedback.open({ opener: $('btn-sources') }); }; // och i raden om projektet i Om källorna
  // Om projektet (#3414): kortet stängs först, och fokus går till menyknappen (som är synlig, eller Mer när menyn är stängd) innan nästa ruta öppnas
  $('about-feedback').addEventListener('click', () => { aboutCard.close(false); feedback.open({ opener: $('btn-about') }); });
  $('about-sources').addEventListener('click', () => { aboutCard.close(true); sources.open(); });
  // Om dina uppgifter (#4240, menyval under Om sedan #4261): integritetssidan öppnas från menyn, från Om projektet och från förslagsformuläret (som stängs
  // utan att det skrivna försvinner) och läggs under menyknapparna. Länken till IMY går till myndighetens sida på valt språk.
  const privacyCard = new Help({ root: $('privacy'), button: $('btn-privacy'), anchor: $('btn-about'), close: $('privacy-close') });
  $('privacy-imy').href = ui('privacy.complain.url');
  $('about-privacy').addEventListener('click', () => { aboutCard.close(false); privacyCard.open(true, $('btn-about')); });
  $('fb-privacy-open').addEventListener('click', () => { const back = feedback.opener; feedback.close(); privacyCard.open(true, back?.isConnected ? back : $('btn-about')); });
  $('privacy-feedback').addEventListener('click', () => { privacyCard.close(false); feedback.open({ opener: privacyCard.opener ?? $('btn-about') }); });
  $('privacy-settings').addEventListener('click', () => { privacyCard.close(false); settingsCard.open(true); });
  // Länken Om dina uppgifter under Sparat i webbläsaren (#4360, T-22): Inställningar stängs och Om dina uppgifter öppnas; Stäng där lämnar fokus på Inställningar-knappen
  $('settings-privacy').addEventListener('click', () => { settingsCard.close(false); privacyCard.open(true, $('btn-settings')); });
  const report = (object, btn) => {
    object.year = Math.round(timeline.year);
    feedback.open({ opener: btn, event: object.type === 'event' ? data.byId[object.id] : null, object });
  };
  panel.onReport = report;
  routePop.onReport = report;
  const homeYear = views?.startYear ?? timeline.year; // Återställ vyn (#3415, #3501) går hit
  timeline.init(takeReturnYear() ?? views?.startYear ?? timeline.year); // året finns kvar efter byte av språk; startåret står i data/vyer.json (#2559)
  // Språkväljaren i översta raden (#1167). Adressen skapas längre ned; beforeReload anropas först vid byte.
  const langPicker = setupLangPicker({
    toggle: $('btn-lang'), menu: $('lang-menu'), getYear: () => timeline.year, getView: () => ({ flat: !flatMap.hidden }),
    beforeReload: () => app.address?.flush(), onOpen: () => surfaces.opened('lang'),
  });
  menu('lang', () => !$('lang-menu').hidden, () => langPicker.close(), 'btn-lang');
  // Upplysningen om en ofärdig översättning (#1308) är ett besked som alla andra: den stängs av varje ruta, meny eller dialog som öppnas och av Escape (#4345),
  // så att den inte ligger kvar över panelernas rubriker.
  if (langPicker.notice) {
    const betaNotice = langPicker.notice;
    surfaces.register('lang-notice', 'besked', () => betaNotice.remove(), { isOpen: () => betaNotice.isConnected });
    surfaces.opened('lang-notice');
  }
  // Startkameran (#1317): på dator börjar globen på lägsta zoom så att kortets händelser ligger fria från Visste du?-kortet; en delad adress anger själv kameran
  const start = startView({ hash: location.hash, search: location.search, wide: matchMedia(WIDE_QUERY).matches });
  globe.flyTo(start.lat, start.lon, 1600);
  if (start.zoom !== 1) globe.setZoom(start.zoom);
  globe.autoRotate = false;

  // Frivillig introduktion (#363, #516): startas från Utforska och sätter bara då introduktionens år.
  let introFrom = null;
  const introStory = [...(toursData.entries ?? []), ...(toursData.tours ?? [])].find(x => x.id === 'tre-platser-1325' && x.title) ?? null; // berättelsen i Välj en väg (#4463)
  intro = new Intro({
    root: $('intro'), close: $('intro-close'), progress: $('intro-progress'), title: $('intro-title'), content: $('intro-content'),
    back: $('intro-back'), next: $('intro-next'),
  }, introData, {
    events: data.events, funfacts: data.funfacts,
    onStart: year => {
      if (!Number.isInteger(year)) return;
      introFrom = { year: timeline.year, camera: { ...globe.view } }; // för "Tillbaka till …" när introduktionen stängs (#3404, U-02)
      timeline.year = year;
    },
    onClose: () => {
      const from = introFrom;
      introFrom = null;
      // På nya sidan står raden kvar, så att introduktionens "Du kan hoppa tillbaka när du vill" stämmer (#5664, nr 13)
      if (from && from.year !== timeline.year) jumpBack.offer(from, introButton, { sticky: Boolean(app.amnen) });
    },
    onExplore: () => $('track').focus({ preventScroll: true }),
    onFollow: () => $('btn-focus').click(),
    // Välj en väg (#4463): bara i provläget ?prova=overraska
    ...(isProva('overraska') && {
      onSurprise: () => app.overraska?.slumpa(),
      story: introStory && { title: introStory.title, start: () => app.tour?.open(introStory.id, $('btn-intro')) },
    }),
    // Gör ett uppdrag öppnar standarduppdraget (#4608); går det inte (lektion, inga uppdrag) får tidslinjen fokus
    onTask: () => { if (!app.hunt?.start(null, $('more-toggle'))) $('track').focus({ preventScroll: true }); },
    fallbackFocus: () => $('more-toggle'),
  });
  app.restart = createRestart(app, { jumpBack, startYear: homeYear }); // Börja om från början i Meny (#3501; knappen i raden Just nu är borttagen, #4363)
  const introButton = $('btn-intro');
  introButton.hidden = !intro.ready;
  const introLabel = introButton.querySelector('.btn-label'); // ikonen står kvar framför texten (#4262)
  introLabel.textContent = introData?.labels?.start ? t(introData.labels.start) : introLabel.textContent;
  introButton.addEventListener('click', () => intro.open(introButton));
  if (isProva('amnen')) import('./ui/ny-har.js').then(m => m.visaNyHar(intro)).catch(err => console.error('Länken Kom igång kunde inte visas', err));
  // Börja här! (#4262): lappen vid första besöket, över Visste du?-kortet; stänger sig själv när besökaren börjar och visas inte igen (js/ui/borjahar.js)
  app.startHint = new StartHint({
    root: $('borja-har'), closeBtn: $('borja-har-close'), introLink: $('borja-har-intro'), introBtn: introButton,
    anchors: [$('funfact'), $('ff-tab')], app: $('app'), surfaces: app.surfaces, shared: sharedStart,
  });

  // Teckenförklaringen under tidslinjen (#1003): öppen som standard, och valet att fälla ihop den sparas
  const tLegend = $('timeline-legend');
  try { if (localStorage.getItem('hg-teckenforklaring') === 'hopfalld') tLegend.open = false; } catch { /* utan lagring: öppen */ }
  // Sparas i klicket (före ändringen), inte i toggle-händelsen som kommer senare och kan hinna missas vid en omladdning
  tLegend.querySelector('summary').addEventListener('click', () => {
    try { localStorage.setItem('hg-teckenforklaring', tLegend.open ? 'hopfalld' : 'oppen'); } catch { /* utan lagring */ }
  });

  // Quiz (#65): frågor ur befintliga fun facts, startas från För lärare (#1575). Raden där döljs om datan inte räcker till en fråga.
  const quiz = new Quiz({
    root: $('quiz'), closeBtn: $('quiz-close'), score: $('quiz-score'), event: $('quiz-event'), eventTitle: $('quiz-event-title'),
    eventMeta: $('quiz-event-meta'), question: $('quiz-question'), options: $('quiz-options'), result: $('quiz-result'),
    verdict: $('quiz-verdict'), funfact: $('quiz-funfact'), sources: $('quiz-sources'), next: $('quiz-next'),
    title: $('quiz-title'), origin: $('quiz-origin'),
  }, data, { fallbackFocus: () => $('more-toggle') });

  // Allmänbildningsquizet, spåret konst (#1126): en egen dialog bredvid quizet, startad från För lärare
  const artQuiz = new ArtQuiz({
    root: $('art'), closeBtn: $('art-close'), score: $('art-score'), start: $('art-start'), levels: $('art-levels'), message: $('art-message'),
    view: $('art-view'), image: $('art-image'), credit: $('art-credit'), levelNow: $('art-level'), title: $('art-item'), question: $('art-question'),
    options: $('art-options'), result: $('art-result'), verdict: $('art-verdict'), facts: $('art-facts'), note: $('art-note'),
    sources: $('art-sources'), actions: $('art-actions'), next: $('art-next'), change: $('art-change'),
  }, data, { fallbackFocus: () => $('more-toggle') });

  // Tidsresenären (#472) har en egen sida, spel.html, som bara finns på dev; den gamla provadressen leder dit (#4458)
  if (isProva('resa')) location.replace(`spel.html${location.search.includes('lang=') ? `?lang=${new URLSearchParams(location.search).get('lang')}` : ''}`);

  // Samtidighetsjakten (#741): ett elevuppdrag, startas från För lärare (#1575). Knappen i faktarutan finns bara medan jakten pågår.
  const refreshDetail = () => { if (panel.selectedId && !$('detail').hidden) panel.showDetail(data.byId[panel.selectedId]); };
  const hunt = new Hunt({
    root: $('hunt'), title: $('hunt-title'), task: $('hunt-task'), years: $('hunt-years'), progress: $('hunt-progress'),
    list: $('hunt-list'), message: $('hunt-message'), done: $('hunt-done'), reflection: $('hunt-reflection'),
    sources: $('hunt-sources'), closeBtn: $('hunt-close'), endBtn: $('hunt-end'),
  }, await loadMissions(), { timeline, byId: data.byId, srcById: data.srcById, onChange: refreshDetail, fallbackFocus: () => $('more-toggle'), store, get lesson() { return app.lesson; }, get tour() { return app.tour; } });
  app.hunt = hunt;
  panel.huntFor = e => hunt.buttonFor(e);
  panel.onHunt = e => hunt.add(e);

  // Guidade turer (#47): en tur är data i data/turer/, och spelaren styr tidslinjen, kameran, Lager och faktarutan
  const tour = new TourPlayer({
    button: $('btn-tour'), menu: $('tour-menu'), menuTitle: $('tour-menu-title'), list: $('tour-list'),
    card: $('tour-card'), progress: $('tour-progress'), meter: $('tour-meter'), name: $('tour-name'), title: $('tour-title'), text: $('tour-text'),
    read: $('tour-read'), srcBtn: $('tour-sources'), back: $('tour-back'), next: $('tour-next'), closeBtn: $('tour-close'), endBtn: $('tour-end'),
    chapter: $('tour-chapter'), question: $('tour-question'), questionLabel: $('tour-question-label'), questionText: $('tour-question-text'), status: $('tour-status'),
  }, toursData, {
    printRoot: $('print-sheet'),
    get lesson() { return app.lesson; }, // lektionsläget (#795) skapas efter spelaren
    get duk() { return app.duk; }, // duken (#4223) skapas efter lektionsläget; turen anropar onStep vid varje steg
    get places() { return app.places; }, // turens steg med en plats (#1163)
    get landscape() { return app.landscape; }, // liggande telefon (#4204): faktarutan öppnas inte av sig själv i en tur
    get hunt() { return app.hunt; }, // en resa börjar inte tyst över en jakt (#2625)
    get contentWarning() { return app.contentWarning; }, // förvarningen före känsligt innehåll (#4183)
    get linkNotice() { return app.linkNotice; }, // raden efter att turen lämnats (#1572)
    get ff() { return ff; }, // Visste du?-kortet väntar medan beskedet om en avslutad tur står kvar (#5664)
    timeline, globe, flatMap, layers, narrow, root: $('app'), events: data.byId, srcById: data.srcById,
    layerIds: new Set(registry.entries.map(e => e.id)), controlled: registry.viewLayers(views?.groups), empires: new Set(data.empireGroups.map(g => g.id)),
    select: (id, jump) => app.select(id, jump),
    // Markera en händelse på globen utan att öppna faktarutan (turens steg i smal skärm)
    mark: id => { panel.showDetail(null); store.setSelected(id); app.refresh(); },
    focusKey: () => (state.focus ? `${state.focus.type}:${state.focus.id}` : null),
    startFocus: key => app.startFocus(key), endFocus: redraw => app.endFocus(redraw),
    store, snapshot: () => app.modeSnapshot(),
    openSources: ids => sources.open(() => ids, 'tour'), // "det här steget i turen" (#1860)
    fallbackFocus: () => $('track'),
    refresh: () => app.refresh(), // Tillbaka till året före turen (#4208)
    get address() { return app.address; },
  });
  app.tour = tour;
  // Lägeskontraktet (#893): så avslutas varje läge när ett annat läge som avslutar det börjar (MODE_RULES i js/state.js)
  store.onExit('fokus', () => app.endFocus(false));
  store.onExit('tur', takenBy => tour.end({ takenBy }));
  store.onExit('lektion', takenBy => tour.end({ takenBy })); // lektionen hör till sin tur och slutar med den
  store.onExit('jakt', () => hunt.end(false));
  let teacher = null; // För lärare (#1315) skapas efter lektionsläget; closeMenus nedan anropas först när sidan körs
  // Lektionsläget (#795): en lektionslänk (m=lektion) startar turen med menyerna dolda och bandet överst
  app.lesson = new LessonMode({
    band: $('lesson-band'), title: $('lesson-band-title'), exit: $('lesson-exit'), printBtn: $('lesson-print'), printStatus: $('lesson-print-status'),
    dukBtn: $('lesson-duk'), confirm: $('lesson-confirm'), confirmNo: $('lesson-confirm-no'), confirmYes: $('lesson-confirm-yes'), notice: $('lesson-notice'), noticeText: $('lesson-notice-text'), retry: $('lesson-retry'), noticeClose: $('lesson-notice-close'), endLinks: $('tour-lesson-end'), endList: $('tour-lesson-end-list'), qrBtn: $('lesson-qr'),
  }, { showQr: opener => app.showQr?.(opener), root: $('app'), printRoot: $('print-sheet'), timeline, tour, hunt, toursData, store, layers, snapshot: () => app.modeSnapshot(), closeMenus: () => { surfaces.closeAll(); help.close(false); teacher?.close(false); }, get duk() { return app.duk; } });
  // Duken (#4223): lektionsläget som klassrummets projektorläge; tangenterna bindas längre ner, efter det centrala Escape
  app.duk = new Duk({
    bar: $('duk-bar'), ribbon: $('duk-ribbon'), count: $('duk-count'), prev: $('duk-prev'), next: $('duk-next'), exit: $('duk-exit'), plain: $('duk-plain'), qr: $('duk-qr'),
    talk: $('duk-talk'), talkLabel: $('duk-talk-label'), talkText: $('duk-talk-text'), answerBtn: $('duk-answer-btn'), answer: $('duk-answer'), answerText: $('duk-answer-text'),
  }, { root: $('app'), tour, globe, surfaces, get lesson() { return app.lesson; }, showQr: opener => app.showQr?.(opener) });
  // För lärare (#1315): lektionerna, utskriften, quizet, jakten och presentationsläget under Mer
  teacher = new TeacherGuide({
    root: $('teacher'), button: $('btn-teacher'), close: $('teacher-close'), list: $('teacher-lessons'), empty: $('teacher-lessons-empty'),
    quizBtn: $('teacher-quiz'), quizRow: $('teacher-quiz-row'), dailyBtn: $('teacher-daily'), dailyRow: $('teacher-daily-row'), huntBtn: $('teacher-hunt'), linkStatus: $('teacher-link-status'), huntRow: $('teacher-hunt-row'), presentationBtn: $('teacher-presentation'), presentationRow: $('teacher-presentation-row'), artBtn: $('teacher-art'),
  }, { tour, quiz, artQuiz, hunt, presentation, narrow, get lesson() { return app.lesson; } });
  // Förhistorien (#1102): raden om åldrar i faktarutan leder till kortet. I en lektion är För lärare dolt (#885), och då finns ingen knapp
  panel.canOpenTeacher = () => !app.lesson?.active;
  panel.onTeacherPrehistory = opener => {
    teacher.open(false, opener);
    const box = $('teacher-prehistory');
    box.open = true;
    box.querySelector('summary').focus({ preventScroll: true });
    box.scrollIntoView({ block: 'start' });
  };
  $('help-teacher').addEventListener('click', () => { help.close(false); teacher.open(true); });
  // Berättelseläget (#247): krigets första kort får "Följ berättelsen" när en tur berättar om kriget
  panel.tourFor = id => { const x = tour.forWar(id); return x && { id: x.id, label: tour.storyLabel(x) }; };
  // Rikens fall (#499): rikets faktaruta får en knapp när en tur följer rikets fall
  panel.empireTourFor = id => { const x = tour.forEmpire(id); return x && { id: x.id, label: tour.storyLabel(x, 'fall') }; };
  panel.onTour = (id, btn) => tour.open(id, btn);
  panel.howTour = () => { const x = tour.entries?.find(y => y.id === 'hur-vet-vi-det-har'); return x ? { id: x.id, label: t(x.title) } : null; };
  tour.onOpen = () => surfaces.opened('tours'); // Turer-menyn är en egen yta i gruppen meny (#1323): closeAll() skulle stänga den nyss öppnade menyn
  // Dialogerna och Escape (#1323, js/surfaces.js). Dialogerna är en grupp: bara en är öppen, och en öppnad dialog pausar
  // uppspelningen och nedräkningen, som inte fortsätter av sig själva. Registret märker öppnandet på attributet hidden, så att
  // dialogernas egen kod inte ändras. Escape stänger det översta öppna (dialog, årshopp eller intervallformulär, jakt, Turer-menyn)
  // också när fokus ligger utanför ytan, och fokus går tillbaka till ytans knapp.
  surfaces.onDialogOpen = () => { timeline.pause(); app.playback.stopCountdown(); };
  // En meny som öppnas medan en plats spelas (#3564, underlaget till #3557, 1.2): spelningen pausas, så att den inte går vidare bakom menyn, och
  // fortsätter inte av sig själv (Spela i Följ-raden). Bara när tidslinjen spelar: står den still vid ett stopp ska pausrutan stå kvar som den är.
  // En sak i taget på mobil (#4203, ID-04): en öppnad meny, sidopanel, dialog eller popover (Hoppa till år, intervallet) fäller ner Visste du?-arket
  // till handtaget. Det fälls inte upp igen av sig självt. Kort (platskort, händelsekort) och besked fäller inte ner det.
  surfaces.onSurfaceOpen = (id, group) => { if (group === 'meny' || group === 'sidopanel' || group === 'dialog' || id === 'jump' || id === 'range' || id === 'ff-cluster') ff.yieldToSurface(); };
  surfaces.onMenuOpen = () => { if (timeline.playing && state.focus?.type === 'place') timeline.pause(); };
  // Visste du? är en läsruta i regeln om rutor som är öppna samtidigt (#4354, RUTREGEL i js/surfaces.js): kortet viker sig (fälls ihop till fliken eller
  // handtaget) när en annan ruta öppnas och skärmen inte rymmer båda, och ett tryck på fliken eller handtaget stänger i sin tur det som annars blir kvar
  // (surfaces.opened). Öppnandet märks på kortets hidden och klass, så att FunFacts egen kod inte behöver känna till registret.
  surfaces.register('funfact', 'lasning', () => ff.foldForSurface(), { isOpen: () => ff.shown, central: false });
  // Klungan av Visste du?-märken i smal skärm (#4409): ett val går till kortets år (samma år som märket står på) och öppnar just det kortet
  createFfCluster({ root: $('ff-cluster'), title: $('ff-cluster-title'), list: $('ff-cluster-list'), close: $('ff-cluster-close'), track: $('track'), timeline, surfaces,
    onPick: mark => {
      ff.requestedId = mark.id;
      timeline.pause();
      timeline.year = Math.round((mark.from + mark.to) / 2);
      ff.setSheet('half');
      app.refresh();
    } });
  // Besökarens eget tryck (fliken, handtaget, kortet, en dragning) stänger det som annars blir kvar; när kortet visas av sig självt (ett år får nya kort,
  // Spela öppnar det) vinner de som redan är öppna, och kortet viker sig i stället (surfaces.trim med passive).
  let ffWasShown = ff.shown, ffByUser = false;
  const ffUser = () => { ffByUser = true; setTimeout(() => { ffByUser = false; }, 0); };
  for (const [el, ev] of [[$('ff-tab'), 'click'], [$('funfact'), 'click'], [$('funfact'), 'keydown'], [$('funfact'), 'pointerup']]) el.addEventListener(ev, ffUser, true);
  new MutationObserver(() => {
    const nu = ff.shown;
    if (nu && !ffWasShown) { if (ffByUser) surfaces.opened('funfact'); else surfaces.trim('funfact', { passive: true }); }
    ffWasShown = ff.shown;
  }).observe($('funfact'), { attributes: true, attributeFilter: ['hidden', 'class'] });
  surfaces.watch('help', $('help'), 'dialog', refocus => help.close(refocus !== false), { opener: () => help.opener?.isConnected ? help.opener : $('btn-help') });
  surfaces.watch('settings', $('settings'), 'dialog', refocus => settingsCard.close(refocus !== false), { opener: $('btn-settings') });
  // Glöm mina inställningar (#4244): bekräftelsen är en egen yta, så att Escape avbryter den före Inställningar
  new ForgetSettings({ button: $('settings-forget'), box: $('settings-forget-confirm'), yes: $('settings-forget-yes'), no: $('settings-forget-no'), surfaces });
  surfaces.watch('about', $('about'), 'dialog', refocus => aboutCard.close(refocus !== false), { opener: $('btn-about') });
  surfaces.watch('privacy', $('privacy'), 'dialog', refocus => privacyCard.close(refocus !== false), { opener: () => (privacyCard.opener?.isConnected ? privacyCard.opener : $('btn-about')) });
  app.kort = { help, settings: settingsCard, about: aboutCard, privacy: privacyCard, sources }; // korten som Meny slår ihop (#5664, js/ui/meny-samman.js)
  surfaces.watch('teacher', $('teacher'), 'dialog', refocus => teacher.close(refocus !== false), { opener: () => (teacher.opener?.isConnected ? teacher.opener : $('btn-teacher')) });
  // Källor: knappen är den som öppnade dialogen (sources.returnTo, till exempel Om källorna i ett kort), annars Om källorna i Mer, så att
  // ett kort som dialogen öppnades ifrån står kvar under den (#3522)
  surfaces.watch('sources', $('sources-dialog'), 'dialog', refocus => sources.hide(refocus !== false), { opener: () => (sources.returnTo?.isConnected ? sources.returnTo : $('btn-sources')) });
  surfaces.watch('intro', $('intro'), 'dialog', refocus => intro.close(refocus !== false), { opener: $('btn-intro') });
  // Förvarningen före känsligt innehåll (#4183): Escape, ett tryck utanför och en annan öppnad dialog är Tillbaka; fokus går tillbaka till knappen som startade
  app.contentWarning = new ContentWarning({ root: $('content-warning'), text: $('content-warning-text'), cont: $('content-warning-continue'), back: $('content-warning-back') });
  surfaces.watch('content-warning', $('content-warning'), 'dialog', refocus => app.contentWarning.dismiss(refocus !== false), { opener: () => app.contentWarning.pending?.opener ?? null });
  surfaces.watch('quiz', $('quiz'), 'dialog', refocus => quiz.close(refocus !== false), { opener: $('btn-teacher') });
  surfaces.watch('art', $('art'), 'dialog', refocus => artQuiz.close(refocus !== false), { opener: $('btn-teacher') });
  // Förslagsformuläret är modalt (#4336, S-02): medan det är öppet blockeras toppraden (se surfaces.onStateChange nedan), och fokus går tillbaka
  // till knappen bara när formuläret stängs av besökaren (refocus), inte när en annan dialog öppnas och tar fokus (S-10)
  surfaces.watch('feedback', $('feedback'), 'dialog', refocus => feedback.close(refocus !== false), { opener: () => feedback.opener, modal: true });
  feedback.onToggle = () => surfaces.sync();
  // Dialog och modal dialog (#4336): klasserna dialog-open (en dialog är öppen: Följ-fältet döljs i smal skärm, css/style.css, S-08) och dialog-modal
  // (förslagsformuläret) står på #app. Under en modal dialog är toppraden (Samtidigt, Meny, Mer, språk och årtalet som öppnar Hoppa till år)
  // inert: ingenting i den går att trycka på eller nå med tangentbordet, och Samtidigt-panelen öppnas inte bakom formuläret (S-02).
  const topBar = [document.querySelector('.top-actions'), document.querySelector('.year-readout')].filter(Boolean);
  surfaces.onStateChange = ({ dialog, modal }) => {
    $('app').classList.toggle('dialog-open', dialog);
    $('app').classList.toggle('dialog-modal', modal);
    for (const el of topBar) el.inert = modal;
  };
  panel.blocked = () => surfaces.modalOpen();
  // Källor, Kom igång och Skicka förslag märker sin knapp med aria-expanded som de andra dialogknapparna (#3518): sätts när dialogen öppnas
  // och nollställs när den stängs, oavsett vilken knapp eller länk som öppnade den (Skicka förslag öppnas också från Hjälp och Om projektet)
  for (const [dialog, button] of [['sources-dialog', 'btn-sources'], ['intro', 'btn-intro'], ['feedback', 'btn-feedback']]) {
    const sync = () => $(button).setAttribute('aria-expanded', String(!$(dialog).hidden));
    new MutationObserver(sync).observe($(dialog), { attributes: true, attributeFilter: ['hidden'] });
    sync();
  }
  // Månvyn (#1527): Visa på månen i faktarutan öppnar en platt månkarta i en dialog. Knappen finns bara när händelsen har en post i
  // data/rymd.json, som laddas efter starten (loadSpace); kartbilden laddas först när dialogen öppnas. Escape (centralt) och Tillbaka
  // till jorden stänger på samma sätt, och fokus går tillbaka till knappen. Dialogen döljer faktarutan och Samtidigt-kortet medan den är öppen.
  const moon = new MoonView({ root: $('moon-dialog'), title: $('moon-title'), body: $('moon-body'), back: $('moon-back'), live: $('moon-live'), app: $('app') }, data);
  const moonButton = () => $('detail').querySelector('[data-moon]');
  panel.moonFor = e => spaceFor(e.id); // en himlakropp i taget per händelse: månen eller Mars (#3738)
  createHimlaklot(app, moon); // himlakroppen som klot i dialogen (#4685, standard sedan #4692)
  // Byter eller stängs faktarutan medan månvyn är öppen (Bakåt och Framåt, en länk), stängs månvyn utan att flytta fokus
  const detailChanged = panel.onDetailChange;
  panel.onDetailChange = open => {
    detailChanged(open);
    if (moon.isOpen && (!open || $('detail').dataset.eventId !== moon.eventId)) moon.close(false);
  };
  panel.onMoon = async e => {
    const item = spaceFor(e.id), map = data.space?.maps?.[item?.body];
    if (!item || !map) return;
    await loadSources().catch(err => console.warn(err)); // källornas titlar; utan dem står "saknas" och vyn fungerar ändå
    if ($('detail').hidden || $('detail').dataset.eventId !== e.id) return; // faktarutan bytte medan källorna laddades
    const journey = moments.enabled ? (await loadMoments()).journeys?.find(j => j.event === e.id && isVisibleReview(j.review)) ?? null : null; // schematisk färd (#2607), av med Ögonblick i Lager
    if ($('detail').hidden || $('detail').dataset.eventId !== e.id) return;
    moon.open({ event: e, item, map, year: timeline.year, opener: moonButton, journey });
  };
  surfaces.watch('qr', $('qr-dialog'), 'dialog', refocus => app.qr?.close(refocus !== false), { opener: () => app.qr?.opener });
  surfaces.watch('moon', $('moon-dialog'), 'dialog', refocus => moon.close(refocus !== false), { opener: moonButton });
  // Släktträdet (#3782): Visa släktträd i Kortfattat öppnar ett eget ark; en följbar gren börjar följa riket eller landet, med knappen
  // Tillbaka till {rike} i fokusraden (origin, #1713). Faktarutan göms medan arket är öppet (lineage-open), som för månvyn.
  const lineageSheet = new LineageSheet({ root: $('lineage-dialog'), title: $('lineage-title'), body: $('lineage-body'), back: $('lineage-back'), live: $('lineage-live'), app: $('app') });
  const lineageButton = () => $('detail').querySelector('[data-lineage-tree]');
  panel.onLineageTree = ({ name, group, lineage, opener }) => lineageSheet.open({ name, group, lineage, opener: lineageButton || opener,
    canFollowPlace: !!panel.onFollowPlace && !panel.followLocked?.(),
    onFollow: (node, from) => {
      const origin = from.group ? { key: `empire:${from.group}`, name: from.name, label: 'lineage.originBack' } : null;
      if (node.kind === 'group') { if (!(app.lesson?.active && app.showEmpireFacts(node.id))) app.startFocus(`empire:${node.id}`, { origin }); }
      else app.startFocus(`place:${node.id}`, { origin });
    } });
  // Byter eller stängs faktarutan medan arket är öppet, stängs arket utan att flytta fokus
  const detailChanged2 = panel.onDetailChange;
  panel.onDetailChange = open => { detailChanged2(open); if (lineageSheet.isOpen && !open) lineageSheet.close(false); };
  surfaces.watch('lineage', $('lineage-dialog'), 'dialog', refocus => lineageSheet.close(refocus !== false), { opener: lineageButton });
  loadSpace().then(() => {
    // En faktaruta som öppnades innan filen hade laddats får knappen nu
    const id = $('detail').dataset.eventId, e = id && data.byId[id];
    if (e && !$('detail').hidden && spaceFor(id) && !moonButton() && panel.selectedId === id) panel.showDetail(e);
  });
  // Ögonblick (#2605, beslut 2026-12-03-ogonblick-pulse.md): knappen Spela ögonblick i faktarutan spelar ringen på kartan (lagret
  // layers/moments.js, på globen och i Platt vy) och lämnar en stilla markering. Inget startar av sig självt, Lugn rörelse ger bara
  // markeringen, och raden Ögonblick i Lager stänger av både knappen och ringen. Knappen delar rad med Visa på månen (.detail-chips).
  const moments = registry.get('moments');
  const momentOf = id => { const m = moments.momentFor(id); return m && { state: moments.eventId === id ? moments.state : 'idle', replay: m.replay && !state.calm }; };
  panel.momentFor = e => momentOf(e.id);
  // Humorläget (#924, #2623): satirrutan efter faktatexten och kryssrutan i Inställningar; reglerna står i js/humor-policy.js
  const humor = new Humor({ input: $('settings').querySelector('input[data-humor]'), note: $('settings').querySelector('[data-humor-note]'), store });
  panel.humorFor = e => humor.blockFor(e);
  humor.onChange = () => { const id = $('detail').dataset.eventId, e = id && !$('detail').hidden && data.byId[id]; if (e && panel.selectedId === id && !!humor.blockFor(e) !== !!$('detail').querySelector('[data-humor-block]')) panel.showDetail(e); }; // bara när satirrutan kommer eller går
  const shownEvent = () => { const id = $('detail').dataset.eventId; return id && !$('detail').hidden ? data.byId[id] : null; };
  const redrawCard = () => { const e = shownEvent(); if (e && (moments.items.has(e.id) || $('detail').querySelector('[data-moment]'))) panel.showDetail(e); }; // knappen kommer eller går när datan laddats eller lagret slagits av eller på
  moments.onChange = st => {
    const e = shownEvent(), m = e && momentOf(e.id);
    if (e && m) panel.refreshMoment(e, m);
    const title = e ? t(e.title) : '';
    if (e && st === 'playing') say(ui('moment.sayPlaying', { title }), 'ogonblick', { priority: 1, immediate: true });
    else if (e && st === 'still' && moments.eventId === e.id) say(ui('moment.sayDone', { title }), 'ogonblick', { priority: 1, immediate: true });
  };
  moments.onToggle = redrawCard;
  panel.onMoment = e => moments.play(e.id, { calm: state.calm });
  loadMoments().then(doc => { moments.load(doc); redrawCard(); });
  surfaces.watch('hunt', $('hunt'), 'uppdrag', refocus => hunt.end(refocus !== false), { opener: $('btn-teacher') });
  surfaces.register('tours', 'meny', () => tour.closeMenu(), { isOpen: () => !$('tour-menu').hidden, opener: $('btn-tour'), central: true });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (surfaces.escape()) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  app.duk.bindKeys(); // efter det centrala Escape: en öppen dialog stängs före duken
  // Tillståndet i adressen (#501) och knappen Dela (#64). En tur i adressen (t och s, eller ?tur=<id>) startar
  // direkt vid rätt steg och går före en delad vy (#736), till exempel från en lektion eller ett test.
  app.linkNotice = createLinkNotice(app); // raden om en trasig länk (#1324); adressen fyller i den
  createDomain(app); // domänvakten (#3779): jordens läge stänger av det som hör till människans år; före adressen, som kan byta domän
  createOlderFinds(app);
  app.back = createBack({ surfaces: app.surfaces, keepView: () => app.address?.keepView(), unmarked: () => app.address?.restoreWritten() }); // Tillbaka stänger översta ytan (#5074); adressen frågar den först i popstate
  const address = createAddress(app);
  app.address = address;
  await address.start();
  // Provläget Överraska mig (#4459): bara med ?prova=overraska i dev-bygget; annars hämtas inte ens modulen
  if (isProva('overraska') || isProva('gissa')) {
    try { app.overraska = await (await import('./overraska.js')).createOverraska(app, { gissa: isProva('gissa'), baraGissa: !isProva('overraska'), iAdressen: new URLSearchParams(location.search).has('prova') }); app.overraska.oppnaLank(); }
    catch (err) { console.error('Provläget Överraska mig kunde inte startas', err); }
  }
  // Provläget Globen svarar (#4456 paket 3): bara med ?prova=svarar i dev-bygget
  if (isProva('svarar')) {
    try { (await import('./svarar.js')).createSvarar(app); }
    catch (err) { console.error('Provläget Globen svarar kunde inte startas', err); }
  }
  // Provläget Medaljer med trådar (#4456 skiss A): bara med ?prova=medaljer i dev-bygget
  if (isProva('medaljer')) {
    try { (await import('./medaljer.js')).createMedaljer(app); }
    catch (err) { console.error('Provläget Medaljer kunde inte startas', err); }
  }
  // Uppflyttade områden (#5127, #5140): musik, figurer och väsen startar när webbläsaren är ledig efter första bilden, så att deras
  // moduler och data (1,6 MB JS) inte räknas in i startmängden. Väntas inte in.
  (async () => {
    await new Promise(klar => setTimeout(() => (typeof requestIdleCallback === 'function' ? requestIdleCallback(klar, { timeout: 2000 }) : klar()), 2000)); // 2 s efter start, sedan när webbläsaren är ledig
    // Provläget Musik (#4723): bara med ?prova=musik i dev-bygget. Figurerna för stycken visas också utan ?prova=figurer
    let musik = null;
    if (isProva('musik')) {
      try { musik = await (await import('./musik.js')).createMusik(app); }
      catch (err) { console.error('Provläget Musik kunde inte startas', err); }
    }
    // Provläget 3D-figurer (#4494): bara med ?prova=figurer (eller ?prova=musik, då bara musikens figurer) i dev-bygget
    if (isProva('figurer') || musik) {
      try { (await import('./figurer.js')).createFigurer(app, { bara: isProva('figurer') ? null : musik }); app.refresh(); }
      catch (err) { console.error('Provläget 3D-figurer kunde inte startas', err); }
    }
    // Väsen (#5019): figurer ur folktro och sägner som står på klotet. Bara med ?prova=vasen i dev-bygget
    if (isProva('vasen')) {
      try { await (await import('./vasen.js')).createVasen(app); }
      catch (err) { console.error('Provläget Väsen kunde inte startas', err); }
    }
  })();
  // Myten och källorna (#4977): samling, jämförelse med historiska bilder och en bild i faktarutan. Bara med ?prova=missforstand i dev-bygget
  if (isProva('missforstand')) {
    try { await (await import('./myten-och-kallorna.js')).createMytenOchKallorna(app); }
    catch (err) { console.error('Provläget Myten och källorna kunde inte startas', err); }
  }
  // Platsrutan (#4767): ett tryck på kartan visar riket då och platsen i dag i stället för att öppna platsen. Av som standard
  if (isProva('platsruta')) {
    try {
      (await import('./platsruta.js')).createPlatsruta(app, {
        rikenVid: (ll, pointerType) => (!areas.enabled || state.faded.has('areas') ? null : empireChoicesAt(ll, flatMap.hidden ? null : flatTol(pointerType))), visaRike: val => showEmpireChoice(val, true),
      });
    } catch (err) { console.error('Platsrutan kunde inte startas', err); }
    app.places.rutaKlar(); // tryck som kom innan rutan var laddad
  }
  // Länder (#4767): en egen knapp i menyn Visa till listan med länder och regioner. Av som standard
  if (isProva('lander')) {
    try { (await import('./lander.js')).createLander(app); }
    catch (err) { console.error('Knappen Länder kunde inte startas', err); }
  }
  // Provläget Tryck var som helst (#4495): bara med ?prova=tryck i dev-bygget
  if (isProva('tryck')) {
    try { (await import('./tryck.js')).createTryck(app); }
    catch (err) { console.error('Provläget Tryck var som helst kunde inte startas', err); }
  }
  // Ämnesarket (#5055, storstädningen k1): bara med ?prova=amnen i dev-bygget; annars hämtas inte ens modulen
  if (isProva('amnen')) {
    try { app.amnen = await (await import('./amnen-ark.js')).createAmnenArk(app); }
    catch (err) { console.error('Ämnesarket kunde inte startas', err); }
    // Tomma Sök visar senaste sökningar, Välj ett ämne och Bläddra (#5664, nr 14)
    if (app.amnen && app.focusMenu) app.focusMenu.start = { amne: () => app.amnen.oppna() };
    // Telefonen i ämnesläget: högst fyra lager över klotet (#5554)
    try { if (app.amnen) (await import('./ui/mobil-lager.js')).createMobilLager(app); }
    catch (err) { console.error('Mobilens ämnesrad kunde inte startas', err); }
    // Meny med färre rader (#5664): Inställningar, Hjälp, Om och Dela och förslag
    try { if (app.amnen) (await import('./ui/meny-samman.js')).slaIhopMeny(app); }
    catch (err) { console.error('Menyn kunde inte slås ihop', err); }
  }
  document.documentElement.classList.remove('nya-skal', 'nya-skal-utan-ar'); // startskalet (js/start-vakt.js) släpper taget när sidans egen start är klar
  // Provläget Ditt år (#4496): bara med ?prova=dittar i dev-bygget
  if (isProva('dittar')) {
    try { (await import('./dittar.js')).createDittAr(app); }
    catch (err) { console.error('Provläget Ditt år kunde inte startas', err); }
  }
  // Provläget Spela ett par (#4224): bara med ?prova=par i dev-bygget
  if (isProva('par')) {
    try { (await import('./spela-par.js')).createSpelaPar(app); }
    catch (err) { console.error('Provläget Spela ett par kunde inte startas', err); }
  }
  // Provläget Relief (#4966): bara med ?prova=relief i dev-bygget. Väntas inte in, så att bergen hämtas vid sidan om starten
  if (isProva('relief')) {
    import('./prov-relief.js').then(m => m.createRelief(app)).catch(err => console.error('Provläget Relief kunde inte startas', err));
  }
  // Provläget Animationer (#4739): bara med ?prova=animationer i dev-bygget
  if (isProva('animationer')) {
    try { await (await import('./animationer.js')).createAnimationer(app); }
    catch (err) { console.error('Provläget Animationer kunde inte startas', err); }
  }
  // Rymdobjekt i rörelse (#60, #4670): på som standard, av med valet i Lager. Väntas inte in, så att resten av starten inte fördröjs.
  import('./rymden.js').then(m => m.createRymden(app)).catch(err => console.error('Rymdobjekten kunde inte startas', err))
    .then(() => import('./uppskjutning.js')).then(m => m.createUppskjutning(app)) // raketen vid uppskjutningen (#454), samma val i Lager
    .catch(err => console.error('Uppskjutningarna kunde inte startas', err));
  // Jordens läge (#397, #51, #4659): på för alla besökare (GEOLOGIC_ENABLED i state.js). Provläget ?prova=jorden är borta och ignoreras.
  // Dinosaurieturerna bygger på Paleobiology Database (#52, licensen är inte kontrollerad) och visas bara i dev med ?prova=dinosaurier.
  if (GEOLOGIC_ENABLED || geologicPreview(location.search)) {
    try { await mountGeologicPreview({ store, app, dinosaurer: isProva('dinosaurier'), tourIndex: toursData.index, openSources: ids => sources.open(() => ids, 'tour'), host: document.querySelector('footer.timebar'), search: location.search, onSwitch: () => address.flush({ push: true }) }); } catch (err) { console.warn('Jordens läge kunde inte monteras', err); }
  }
  // Provläget Källkritisk karta (#365): bara med ?prova=kallkritik i dev-bygget
  if (isProva('kallkritik')) {
    try { (await import('./kallkritik.js')).createKallkritik(app); }
    catch (err) { console.error('Provläget Källkritisk karta kunde inte startas', err); }
  }
  // Provläget Språklabbet (#4200): bara med ?prova=sprakbord i dev-bygget
  if (isProva('sprakbord')) {
    try { await (await import('./sprakbord.js')).createSprakbord(app); }
    catch (err) { console.error('Provläget Språklabbet kunde inte startas', err); }
  }
  // Språkens historia (#4725): en knapp bredvid Månen som klot i Lager. Modulen och datan hämtas först när man trycker
  const sprakKnapp = Object.assign(document.createElement('button'), { type: 'button', id: 'sprak-oppna', className: 'link-btn', textContent: ui('prova.sprak.heading'), onclick: () => oppnaSprakhistoria() });
  document.querySelector('.klot-oppnare')?.append(sprakKnapp);
  if (isProva('sprakhistoria')) await oppnaSprakhistoria(); // länken från provet öppnar läget direkt
  // Provläget Skojspråk (#1166): bara med ?prova=latin i dev-bygget
  if (isProva('latin')) {
    try { await (await import('./skojlatin.js')).createSkojlatin(); }
    catch (err) { console.error('Provläget Skojspråk kunde inte startas', err); }
  }
  // Språkbytet (#3410) laddar om sidan: Platt karta, som adressen inte bär, öppnas igen (Upptäcktsresor står i adressens l=)
  if (takeReturnView()?.flat) app.viewMode.setSurface('flat');
  // Startvyn (#2559) är kortet och dess egna händelser: står sidan i den när adressen är läst (nytt besök, eller en länk eller ett
  // språkbyte med samma lager), öppnas kortet utan att det sparas som besökarens val. Inte i en tur eller lektion, och inte i smal skärm (#3412).
  if (views?.defaultView && layers.currentView() === views.defaultView && !tour.active && ff.openForStart(true)) app.refresh?.();
  // Dela (#64): bekräftelsen visas i besked-raden (#3406, U-05), där ögat är. Knappen ligger i en meny som stängs av klicket, så texten på knappen syntes aldrig.
  // Skärmläsaren får samma text i statusraden (say), och raden läses därför inte upp en gång till (announce: false). Ingen rad när länken ska kopieras för hand: då visar webbläsaren en egen ruta.
  // Länken och raden om vart den leder står också i rutan (#4185), och i en lektion får rutan knappen Visa QR-kod
  const SHARE_NOTICE_MS = 8000;
  $('btn-share').addEventListener('click', () => address.share((text, kind, info) => {
    const detail = info ? `${info.opens}\n${info.url}` : '';
    say(info ? `${text} ${info.opens}` : text, 'dela', { priority: 1, immediate: true });
    if (kind === 'copied') {
      app.linkNotice.showText(detail ? `${text}\n${detail}` : text, { ms: SHARE_NOTICE_MS, announce: false,
        action: app.lesson?.active ? { label: ui('qr.show'), run: () => app.showQr() } : null });
    }
  }));
  // QR-kod och länk till samma lektionssteg (#4185): knappen i lektionsbandet (läraren) och i rutan efter Dela. Ytan är en dialog i stängregistret
  const qrSheet = new QrSheet({ root: $('qr-dialog'), title: $('qr-title'), lead: $('qr-lead'), code: $('qr-code'), url: $('qr-url'), note: $('qr-note'), close: $('qr-close') });
  app.qr = qrSheet;
  app.showQr = opener => { const { url, opens } = address.describe(); qrSheet.open({ url, opens, opener: opener ?? (() => [$('lesson-qr'), $('year-jump')].find(b => b?.getClientRects().length)) }); };
}


/** Korten ovanför fokusraden (#183): fokusraden växer när raden "Tiden flyttades" syns och flyttas upp när pausraden
 *  syns, så CSS får höjden som --focus-top (avstånd från sidans underkant till fokusradens ovankant). */
function trackFocusBar() {
  const app = $('app'), bar = $('focus-bar'), timebar = document.querySelector('.timebar');
  // Raden "Pauser · Spela klart" och "Nästa paus" svävar ovanför tidsraden och följer med den uppåt när stegknapparna syns (efter en sökning).
  // --focus-clear är det lägsta avståndet från sidans underkant som Följ-kortet får ha för att inte ligga över dem (#5722).
  const clear = () => {
    let top = Infinity;
    for (const id of ['war-play', 'next-pause']) {
      const r = $(id).getBoundingClientRect();
      if (r.height > 0) top = Math.min(top, r.top);
    }
    if (top < Infinity) app.style.setProperty('--focus-clear', `${Math.round(window.innerHeight - top + 8)}px`);
    else app.style.removeProperty('--focus-clear');
  };
  const update = () => {
    const on = !bar.hidden && bar.offsetHeight > 0;
    app.classList.toggle('focus-var', on);
    if (!on) return;
    clear();
    app.style.setProperty('--focus-top', `${Math.round(window.innerHeight - bar.getBoundingClientRect().top)}px`);
  };
  new ResizeObserver(update).observe(bar);
  new ResizeObserver(update).observe(timebar);
  new MutationObserver(update).observe(timebar, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  new MutationObserver(update).observe(app, { attributes: true, attributeFilter: ['class'], subtree: true });
  window.addEventListener('resize', update);
  update();
  return update;
}
const updateFocusTop = trackFocusBar();

/** Knapparna överst kan bli en rad högre än korten räknar med (#3835): kaffelänken efter Mer (#3794) får inte plats bredvid Lager i 761–1350 px
 *  bred vy och hamnar på en tredje rad. CSS räknar korten under knapparna med 150 px (två rader); här mäts raden, så att faktarutan och Samtidigt-kortet
 *  får tak under dess verkliga underkant (--top-reserve = underkant + 38 px (8 px luft och kortets padding och kant), aldrig under 150 px) och inte lägger sitt kryss under en knapp. */
function trackTopActions() {
  const app = $('app'), actions = document.querySelector('.top-actions');
  const update = () => {
    const bottom = actions.getBoundingClientRect().bottom;
    if (actions.offsetHeight > 0 && bottom + 38 > 150) app.style.setProperty('--top-reserve', `${Math.round(bottom + 38)}px`);
    else app.style.removeProperty('--top-reserve');
  };
  new ResizeObserver(update).observe(actions);
  new MutationObserver(update).observe(app, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', update);
  update();
}
trackTopActions();

/** Pausraden kan bli flera rader hög (#647). CSS får dess ovankant som --pause-top (avstånd från sidans underkant),
 *  så att fokusraden alltid ligger ovanför den i stället för ett fast antal pixlar upp. */
function trackPauseNote(after) {
  const app = $('app'), note = $('pause-note'), bar = $('focus-bar');
  const update = () => {
    // I följarket (#3564) ligger pausrutan inne i Följ-raden: raden behöver då inte flyttas upp över den
    const on = !note.hidden && note.offsetHeight > 0 && !bar.contains(note);
    app.classList.toggle('pause-var', on);
    if (on) app.style.setProperty('--pause-top', `${Math.round(window.innerHeight - note.getBoundingClientRect().top)}px`);
    after(); // fokusraden flyttades: korten ovanför den följer med
  };
  new ResizeObserver(update).observe(note);
  new MutationObserver(update).observe(note, { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', update);
  update();
  return update;
}
const updatePauseTop = trackPauseNote(updateFocusTop);

/** Följarket (#3564): medan en plats följs på telefon (stående eller liggande) ligger pausrutan i Följ-raden, mellan rubrikraden och knapparna,
 *  i stället för i tidsraden under raden. Noden flyttas (samma id, samma lyssnare, role="status" kvar) och läggs före Fortsätt, så att
 *  läsordningen följer det man ser och tabbordningen är oförändrad (pausrutans knappar är dolda när en plats följs). Utanför läget, under
 *  en tur eller lektion och i bred skärm ligger den först i tidsraden som förut. Hur arket ser ut står i css/style.css (följarket).
 *  En resa (#5664) får på stående telefon pausrutan sist i Följ-raden, som kortets fot med stoppknapparna. */
function placePauseNote(after) {
  const app = $('app'), note = $('pause-note'), bar = $('focus-bar'), home = document.querySelector('.timebar');
  const phone = matchMedia('(max-width: 760px), (max-height: 480px) and (orientation: landscape)');
  const upright = matchMedia('(max-width: 760px) and (min-height: 481px)');
  const sync = () => {
    const is = name => app.classList.contains(name);
    const sheet = phone.matches && is('folj-plats') && !is('touring') && !is('lesson');
    const foot = upright.matches && is('folj-resa') && !is('touring') && !is('lesson') && !is('duk');
    const to = sheet || foot ? bar : home;
    if (note.parentElement === to) return;
    const had = note.contains(document.activeElement) ? document.activeElement : null;
    if (sheet) bar.insertBefore(note, $('focus-action'));
    else if (foot) bar.append(note); // sist även i dokumentet: tabbordningen följer det man ser
    else home.prepend(note);
    had?.focus({ preventScroll: true });
    after();
  };
  new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ['class'] });
  phone.addEventListener('change', sync);
  upright.addEventListener('change', sync);
  sync();
  // Arket ligger direkt ovanför tidsraden, vars höjd beror på vilka knappar som syns (stegknapparna är dolda i glesa platser, #3563):
  // CSS får tidsradens ovankant som --timebar-top (avstånd från sidans underkant), i stället för ett fast mått med plats för stegknapparna
  // Pausrutan kan ligga fast ovanför tidsraden och flyttas då utan att ändra storlek (#1380): mät även den på nytt
  const measure = () => { app.style.setProperty('--timebar-top', `${Math.round(window.innerHeight - home.getBoundingClientRect().top)}px`); after(); };
  new ResizeObserver(measure).observe(home);
  window.addEventListener('resize', measure);
  measure();
}
placePauseNote(updatePauseTop);

// Safari på iPad och iPhone: globen sköter själv nypgesterna med pekhändelser. Stoppa därför Safaris
// sidzoom bara när gesten börjar på globen; resten av sidan ska gå att zooma som vanligt (#191, #404).
// Etiketterna och klustren ovanpå klotet räknas som globen, så att sidan inte zoomas när gesten börjar på dem.
for (const type of ['gesturestart', 'gesturechange']) {
  for (const el of [$('globe-canvas'), $('labels')]) el.addEventListener(type, e => e.preventDefault(), { passive: false });
}

start().catch(err => {
  console.error(err);
  // Ett begripligt, översatt besked med Försök igen (#5050, F-12); det tekniska felet står bara i konsolen
  window.hgStartFel?.('data');
});
