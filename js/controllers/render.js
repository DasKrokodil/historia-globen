// Omritningen (#402, del av #389): refresh() fyller i det gemensamma tillståndet, låter lagren välja vad
// som syns (beslut 2), ritar lagerbilden (beslut 1) och uppdaterar listan, teckenförklaringarna och årtalet.
// Sist får uppspelningen (playback.js) se om något ska pausa. Här finns också namnens storlek efter zoom
// (#154, #271, #301, #358) och rikets berättelse för Samtidigt-kortet (#171).
import { showsGapNote } from '../map-gap-note.js';
import { loadEventDetails, formatWindowYear, formatEventTime, formatYear, pluralUi, roundWindow, roundWindowSpan, groupDigits, t, isVisibleReview, eventTags } from '../model.js';
import { globalEventsFor } from '../global-events.js';
import { LANG, ui } from '../i18n.js';
import { ZOOM_LEVELS, zoomLevel, pxPerImg, zoomView, eventKeepouts } from '../ui/zoomlevels.js';
import { empireStory } from '../ui/funfact.js';
import { rangeParts, rangeText } from './range.js';
import { PREHISTORY_LAST } from '../time-scale.js';
import { placeStateLine } from '../focus/place.js';
import { reportFailure, clearFailure, hasFailure } from '../ui/data-fel.js';

/**
 * Yngre läsare (#1191): en lektion för årskurs F-3 eller 4-6, eller Samtidighetsjakten, som riktar sig till elever upp till
 * 13 år (beslut 2026-11-08 om tilltal). Där skrivs tidsfönstret i ord i stället för med "±".
 */
const YOUNG_GRADES = ['F-3', '4-6'];
/** Hur länge året ska stå still innan statusraden läser upp det, så att ett drag i reglaget inte läser upp varje år (#1305). */
const YEAR_STATUS_MS = 600;
export function createRender(app) {
  const youngReaders = () => !!app.hunt?.active || YOUNG_GRADES.includes(app.lesson?.tour?.lesson?.grades);
  const { $, state, data, views, registry, globe, flatMap, timeline, panel, ff, layers, relLegend, empireLegend, empireLegendButton, routePop } = app;
  const layer = registry.get('events'), areas = registry.get('areas'), religions = registry.get('religions'), routes = registry.get('routes');
  let visible = [];

  // Skärmläsarens statusrad (#1305): året och antalet träffar efter varje årsbyte, hur året än byttes (knapparna +10 och −10,
  // drag, årshopp, Visste du?). Året är ändå ingen live-region (#506): raden läses upp en gång när året har stått still en
  // stund, och inte under uppspelning, i ett intervall (egen live-rad, #977), i en tur eller medan en pausrad syns (de har
  // egna uppläsningar). Ett år utan Samtidigt-kort säger det. Kortets text följer med bara om ett nytt kort lästes upp under
  // tiden, annars skulle den här raden skriva över den.
  // Årtalet och knapparna överst delar raden i smal skärm (#1101): "100 000" i 30 px täcks av språkknappen på franska i 400 px, där
  // knapparna är bredare. Typstorleken minskas ett steg i taget tills årtalet ryms, men inte under 18 px. Bara långa årtal
  // (fem tecken eller fler, alltså förhistorien och intervall) mäts, så att vanliga år inte kostar någon mätning.
  function fitYear() {
    const big = $('year-big'), actions = document.querySelector('.top-actions');
    big.style.fontSize = '';
    if (innerWidth > 760 || big.textContent.length < 5 || !actions) return;
    const row = actions.getBoundingClientRect();
    if (!row.width) return;
    const clash = () => { const b = big.getBoundingClientRect(); return b.right > row.left - 8 && b.bottom > row.top && b.top < row.bottom; };
    for (let size = parseFloat(getComputedStyle(big).fontSize); size > 18 && clash();) big.style.fontSize = `${--size}px`;
  }
  addEventListener('resize', fitYear);
  document.fonts?.ready.then(fitYear); // måtten ändras när typsnittet har laddats

  let statusYear = null, statusTimer = 0, statusCard = '';
  const capital = s => (s ? s[0].toLocaleUpperCase(LANG) + s.slice(1) : s);
  function announceYear() {
    statusTimer = 0;
    // Texterna för året är inte inlästa än (eller gick inte att läsa): inget "0 händelser" före svaret (#5079, F-15)
    if (detailsPending) { statusTimer = setTimeout(announceYear, 300); return; }
    if (hasFailure('ar')) return; // beskedet om felet lästes redan upp av data-fel.js
    if (state.domain === 'geologic') return; // människoåret hör inte till jordens läge (#3779); reglaget där läser upp sin egen tid
    if (timeline.playing || state.range || app.tour?.active || !$('pause-note').hidden) return;
    if (state.sprak) { timeline.announce(app.sprakLager?.formatera() ?? ''); return; } // språken: året och hur många som går att läsa (#5229)
    const year = timeline.year, fine = !!state.focus?.fine;
    // Året som i rubriken, i förhistorien avrundat till reglagets upplösning (#1320)
    const at = fine ? ui('time.onDate', { date: timeline.format(year) }) : ui('panel.atYear', { year: timeline.format(Math.floor(year)) });
    const n = visible.filter(v => v.inside).length; // samma tal som märket på Samtidigt: det som pågår (#1320)
    const count = String(ui('status.hits')[n === 1 ? 0 : 1]).replace('{n}', groupDigits(n));
    const parts = [capital(ui('status.year', { at, count }))];
    const stepNote = timeline.takeStepNote(); // ny upplösning i förhistorien (#1089)
    if (stepNote) parts.push(stepNote);
    if (ff.announcedKey && ff.announcedKey !== statusCard) parts.push(ff.announcement()); // ett nytt kort lästes upp medan året byttes
    else if (!fine && ff.enabled && !ff.active.length) parts.push(ui('status.noCard'));
    timeline.announce(parts.join(' '));
  }

  // Rikesnamnen ritas i kartbilden (beslut 1) och växer därför med globen: vid max zoom ser
  // kartbilden ca 10 gånger större ut på skärmen. Därför görs namnen mindre i bilden när man
  // zoomar in (men inte under 0,25, då blir texten för oskarp) och tonas sedan ut, så att de
  // inte täcker markörerna (#154). Värdena ändras i steg och bilden ritas om först 150 ms efter
  // att zoomandet stannat. Platt vy (och en fysisk glob) får grundstorleken.
  const zoomMag = () => globe.magnification(); // förstoring i mitten av klotet (också i regionvyn på globen, #1644)
  // Religionernas namn i områdena syns bara vid nära zoom på globen, utzoomat och i Platt vy bara symbolen (#271)
  const NAMES_MAG = 2.4;
  const religionNames = () => $('flat-view').hidden && zoomMag() >= NAMES_MAG;
  // Riken med symbol (#301): utzoomat på globen bara symbolen, vid nära zoom och i Platt vy även namnet
  const empireNames = () => !$('flat-view').hidden || zoomMag() >= NAMES_MAG;
  // Nutida staters flaggor (#1193) syns bara vid nära zoom på globen och i Platt vy från nivån Inzoomat; annars namnet
  const modernFlags = () => $('flat-view').hidden ? zoomMag() >= NAMES_MAG : zoomLevel(pxPerImg(globe, flatMap)) >= 2;
  // Platsernas prickade konturer och tryck på dem (#1161): i vanligt läge (aldrig i Fokus, tur, lektion eller intervall) och inzoomat:
  // på globen vid samma nära zoom som religionernas namn, i Platt vy när kartan är förstorad (zoom 1 visar hela världen). Nivån
  // Inzoomat för flaggorna räcker inte: en inramad plats i mobilbredd når den aldrig
  const PLACE_FLAT_ZOOM = 1.2; // en inramad plats i mobilbredd (400 px, högt format) får zoom omkring 1,4
  const placeHints = () => !!app.places?.allowed() && ($('flat-view').hidden ? zoomMag() >= NAMES_MAG : flatMap.zoom >= PLACE_FLAT_ZOOM);
  // Konturens bredd räknas i skärmpixlar (bildpunkter på 4096-bilden per skärmpixel), annars blir den hårfin när kartan visas litet
  // och grov när den visas stort (#1627). Två värdesiffror: vid stark förstoring är talet litet, och det får aldrig bli 0
  const placePx = () => Number((1 / pxPerImg(globe, flatMap)).toPrecision(2));
  // Platsens linje ritas i Fokus på en plats, i en turs steg med en plats (#1163) och som markeringar (placeHints): i alla tre
  // räknas den om när zoomen ändras (#1641), annars blir den lika bred som vid förra omritningen
  const places = registry.get('places');
  const placeLine = l => l.placeHints || state.focus?.type === 'place' || !!places?.step || !!places?.stepMark || !!places?.stepLine; // också markören och linjen i ett turssteg (#1785)
  function nameStyle() {
    if (!$('flat-view').hidden) return [ZOOM_LEVELS[zoomLevel(flatMap.scale)].flatScale, 1]; // efter zoomnivån (#358)
    const mag = zoomMag();
    const scale = Math.max(0.25, Math.pow(mag, -0.7));
    const fade = Math.min(1, Math.max(0, (mag - 5) / 5)); // 0 vid mag 5 (zoom ca 2,3), 1 vid max
    return [Math.round(scale * 20) / 20, Math.round((1 - 0.5 * fade) * 20) / 20];
  }
  // Platt karta (#2572): rikesnamn, medaljer och händelsernas sken räknas i skärmpixlar och följer därför kartans skala. 0 = globen
  const flatPx = () => ($('flat-view').hidden ? 0 : flatMap.scale);
  let nameTimer = 0;
  const syncNameScale = () => {
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => {
      const [sc, al] = nameStyle();
      const l = state.labels;
      // Ny zoomnivå (#358) ändrar vilka rikesnamn och medaljer som får plats
      if (l.scale !== sc || l.alpha !== al || l.religionNames !== religionNames() || l.empireNames !== empireNames() || l.modernFlags !== modernFlags() || l.placeHints !== placeHints() || (placeLine(l) && Math.abs(Math.log(l.placePx / placePx())) > 0.12)
        || (state.sprak && Math.abs(Math.log(l.placePx / placePx())) > 0.12) // språkens punkter och namn räknas i skärmpixlar (#5229)
        || (!l.flatPx !== !flatPx() || (l.flatPx && Math.abs(Math.log(l.flatPx / flatPx())) > 0.12))
        || areas.view.level !== zoomLevel(pxPerImg(globe, flatMap))) refresh();
    }, 150);
  };
  globe.onZoom = flatMap.onZoom = syncNameScale; // ny zoomnivå (#358) ritar om lagerbilden

  // Lagerbilden (beslut 1) ritas om vid varje refresh, med lagren i registrets ritordning (Z i layers/registry.js).
  // I fokusläget dämpas påslagna lager som inte hör till det man följer (#235); "Behåll mina lager" visar dem som vanligt.
  // Under en övergång för riken (#78) ritas bara lagerbilden om, en gång per bildruta, tills övergången är klar;
  // annars ritas inget mellan refresh.
  // Regionvyn på globen (#1644): som i Platt vys regionvy ritas bara lagren som räknar i skärmpixlar (platsens linje med omgivningen
  // nedtonad); world-lagren kommer tillbaka när vyn lämnas. Utan den är allt som förut
  // En animation av ett litet område (js/animationer.js) döljer dem på samma sätt, men bara på globen: i Platt karta ska punkterna synas (#4927)
  // px (#3027): bildpunkter per skärmpixel i det skarpa utsnittet, så att rikenas kanter inte växer med zoomen; saknas i helbilden
  const globeView = px => (app.region?.globeOpen || (app.animationNara && flatMap.hidden) ? { region: true, px } : px ? { px } : null);
  globe.detail.setLayers((ctx, W, H, drawFaded, px) => registry.draw(ctx, W, H, state, drawFaded, globeView(px)));
  // Regionvyns skarpa karta i Platt vy (#1641): bara lagren som räknar i skärmpixlar (`region` i posten), unit = bildpunkter per skärmpixel
  flatMap.setRegionLayers((ctx, W, H, drawFaded, unit) => registry.draw(ctx, W, H, state, drawFaded, { region: true, unit }));
  // Den skarpa kartan vid inzoomning i Platt karta (#2572): alla lager, i skärmens upplösning, unit = bildpunkter per skärmpixel
  flatMap.setSharpLayers((ctx, W, H, drawFaded, unit) => registry.draw(ctx, W, H, state, drawFaded, { sharp: true, unit }));
  let overlayRaf = 0;
  function drawOverlay() {
    cancelAnimationFrame(overlayRaf); overlayRaf = 0;
    const ctx = globe.overlayContext();
    registry.draw(ctx, globe.overlayCanvas.width, globe.overlayCanvas.height, state, (draw, alpha) => globe.drawFaded(draw, alpha), globeView());
    globe.commitOverlay();
    globe.detail.layersChanged(); // det skarpa utsnittet vid inzoomning ritas om när det blir stilla
    flatMap.draw(); // Platt vy ritas om med samma bilder (gör inget när den är stängd)
    flatMap.regionLayersChanged(); // regionvyns skarpa karta ritas om när det blir stilla (#1641)
    if (registry.animating()) overlayRaf = requestAnimationFrame(drawOverlay);
  }

  // Händelsernas långa fält (sammanfattning, bild, källor) för det som syns laddas strax efter att man har dragit
  // dit (#337), så att faktarutan och Samtidigt-kortets bilder oftast redan finns när man klickar
  let prefetchTimer = 0, detailsPending = null;
  function prefetchDetails() {
    clearTimeout(prefetchTimer);
    prefetchTimer = setTimeout(() => {
      const evs = [...visible.map(v => v.e), ...ff.active.flatMap(f => f.events.map(id => data.byId[id]))];
      if (!evs.some(e => e && !e._full)) { clearFailure('ar'); return; }
      // Utan nät (#5079, F-15): synligt besked med Försök igen i stället för tystnad; statusraden väntar på inläsningen
      const load = () => {
        const p = loadEventDetails(evs).then(() => clearFailure('ar'), err => {
          console.warn('Händelsernas texter kunde inte laddas', err);
          reportFailure('ar', ui('fel.year'), load);
        });
        const vantan = p.finally(() => { if (detailsPending === vantan) detailsPending = null; }); // jämför med löftet som sparas, annars nollställs det aldrig
        detailsPending = vantan;
        return p;
      };
      load();
    }, 400);
  }

  function refresh() {
    const focus = state.focus;
    // Namn och symboler på lagerbilden efter zoom och vy (#154, #271, #301)
    const [scale, alpha] = nameStyle();
    state.labels = { scale, alpha, religionNames: religionNames(), empireNames: empireNames(), modernFlags: modernFlags(), placeHints: placeHints(), placePx: placePx(), flatPx: flatPx() };
    if (state.labels.placeHints) app.places.ensure().then(() => app.places.loadVisible?.()); // platslistan laddas först när man har zoomat in, och gränserna för platserna i bild (#4255)
    // I fokusläget för korta krig är året ett decimaltal (#204). Händelser och krig får då sina
    // datum ur edtf (span), medan riken, religioner och fun facts får det hela året som förut.
    const year = timeline.year, wholeYear = Math.floor(year), fine = !!focus?.fine;
    const span = e => timeline.spanOf(e);
    // Spelade det när ritningen började? Ett nytt Samtidigt-kort kan pausa nedan, men krigets
    // stopp ska ändå visas, annars börjar Fortsätt om från krigets början (#224)
    const playing = timeline.playing;
    // Med ett tidsintervall (#755) gäller hela intervallet och inget tidsfönster runt året
    const range = state.range;
    const windowSpan = range ? { before: 0, after: 0 } : timeline.windowSpan(year); // före och efter kan vara olika långa (#1319)
    const window = Math.max(windowSpan.before, windowSpan.after);
    // Tidslinjen äger året; tillståndet speglar det (#403)
    // Riken och religioner visas för intervallets slutår (alternativ A i förstudien, #756); utan intervall för året
    const areaYear = range ? Math.floor(range.to) : wholeYear;
    app.store.mirror({ year, wholeYear, areaYear, fine, window, windowBefore: windowSpan.before, windowAfter: windowSpan.after, span, playing, filters: panel.filters });
    // Statusraden (#1305): första ritningen läses inte upp, och inte heller uppspelningens år
    const yearKey = fine ? year : wholeYear;
    if (statusYear !== null && yearKey !== statusYear && !playing && !range) {
      if (!statusTimer) statusCard = ff.announcedKey;
      clearTimeout(statusTimer);
      statusTimer = setTimeout(announceYear, YEAR_STATUS_MS);
    }
    statusYear = yearKey;
    // Singular och plural ur språkfilen ([en, flera]), till exempel "±1 dag" och "±3 dagar"
    // Talet med språkets tusentalsavgränsare, så att förhistoriens fönster blir "±12 000 år" (#1088)
    const plural = (key, n) => String(ui(key)[n === 1 ? 0 : 1]).replace('{n}', groupDigits(n));
    // Vid en segmentgräns är fönstret olika långt före och efter året (#1319): då skrivs båda sidorna i klartext, annars "±"
    const shownSpan = roundWindowSpan(windowSpan);
    const asym = !shownSpan.same;
    const spanVars = { before: groupDigits(shownSpan.before), after: groupDigits(shownSpan.after) };
    const within = fine ? plural('time.withinDays', Math.round(window * 365.25))
      : asym ? ui('time.withinYearsAsym', spanVars) : plural('time.withinYears', roundWindow(window)); // avrundat (#1191)
    ff.story = focus?.type === 'empire' ? storyFor(focus.id) : [];
    ff.setAnnouncements(!range);
    ff.update(wholeYear, panel.filters, focus?.eventIds ?? null);
    state.highlight = ff.highlightIds();
    // Rikets faktaruta är öppen (#3076): huvudstaden visas för det riket som i Fokus (factsGroup, läses av rikeslagret)
    const factsKey = !panel.detail.hidden && panel.detail.dataset.facts;
    state.factsGroup = factsKey ? factsKey.split(':')[0] : null;
    const eventsOn = layers.on.events;
    // Jämför två tider (#3484, bara med ?jamfor=<år>): den andra tiden ritas på den andra bilden först, så att huvudtiden uppdateras sist
    app.compare?.paint(state, globeView(), { ...zoomView(globe, flatMap), keepouts: [], markers: [] });
    // Alla lager väljer vad som syns (beslut 2), i registrets ordning
    visible = registry.update(state).events;
    timeline.setMarks(registry.marks(state), { curated: !!state.tag });
    layers.setCoverage(registry.coverage(state), registry.unsupported(state), registry.notInDomain(state)); // raden i Lager om påslagna lager som saknar data i året (#1960)
    prefetchDetails();
    const rangeLabel = range && rangeText(range.from, range.to);
    // Ett tema (#398) och en plats (#579) är urval av händelser: ett år utan träff förklaras, med nästa händelse
    const nextThemeEvent = focus?.themeEvents && !visible.length ? focus.themeEvents.find(e => e.start > wholeYear) : null;
    const emptyText = app.focusTypes.of(focus)?.empty; // urvalets egna texter står i dess post (js/focus/, #1327)
    const themeEmpty = !focus?.themeEvents || focus.species || visible.length ? null : nextThemeEvent
      ? ui(emptyText.next, { next: `${formatEventTime(nextThemeEvent)} · ${t(nextThemeEvent.title)}` })
      : ui(emptyText.year);
    // Tillståndsraden i landskortet (#1260): året före landets form eller utan händelser förklaras i kortet, inte bara i listan som är stängd
    // Året utan händelser: kortet säger det och har en knapp som hoppar till nästa händelse (#4363, T-16). Listan i Samtidigt har kvar hela meningen med "Nästa: …".
    const placeNext = focus?.type === 'place' && focus.themeEvents?.length && nextThemeEvent ? nextThemeEvent : null;
    panel.setPlaceState(focus?.type === 'place' ? placeStateLine(focus.place, wholeYear, focus.themeEvents?.length ? (placeNext ? ui(emptyText.year) : themeEmpty) : null, data.empireGroups) : '',
      placeNext ? { year: Math.floor(placeNext.start), time: formatEventTime(placeNext), title: t(placeNext.title),
        run: () => { timeline.pause?.(); timeline.year = Math.floor(placeNext.start); panel.detail.querySelector('h3')?.focus({ preventScroll: true }); } } : null);
    panel.offCount = layer.offCount; // knappen Samtidigts tal när Händelser är av (#5637)
    panel.render(visible, wholeYear, window, eventsOn, range ? { at: ui('range.at', { range: rangeLabel }), bare: rangeLabel, within, range }
      : fine ? { at: ui('time.onDate', { date: timeline.format(year) }), bare: timeline.format(year), within, fine: true }
      // Före 3000 f.Kr. säger en tom lista att det inte finns fynd i vår data där, inte att något saknas (#1958)
      : themeEmpty ? { themeEmpty, within } : { within, prehistory: wholeYear <= PREHISTORY_LAST });
    // Rutan Hela jorden (#3386): globala händelser har ingen markör och står i en egen ruta när året eller intervallet stämmer
    app.globalBox?.update(globalEventsFor(state.sprak ? [] : data.globalEvents, { year: wholeYear, range, visible: isVisibleReview, focus,
      filters: panel.filters, tag: state.tag, tags: eventTags, eventsOn }));
    // Etiketten "Områden visas för år N" (#756) när riken eller religioner syns, och hur många markörer gränsen döljer
    app.range?.render(visible.filter(v => v.inside).length, { areasYear: areas.enabled || religions.enabled ? areaYear : null, capped: layer.capped });
    // Samma markörer i Platt vy (#313): de som syns på klotet, de i listan får klustras och etikett
    flatMap.setMarkers({ list: layer.utanSken ? [] : layer.sprites.filter(sp => sp.userData.active).map(sp => sp.userData),
      labeled: new Set(visible.map(v => v.e.id)),
      quiet: app.lesson?.active ? new Set(visible.filter(v => !v.inside && v.e.id !== state.selectedId).map(v => v.e.id)) : null, keep: ff.highlightIds(), selectedId: state.selectedId,
      equal: state.focus?.type === 'place' }); // quiet: lektion (#4180), ingen etikett på det som bara är nära i tid
    // Zoomnivån (#358): vilka rikesnamn och medaljer som får plats, och de viktigaste händelserna som ska hållas fria.
    // Rikena har redan valt sina områden i registry.update; namnens platser räknas när de ritas (AreasLayer._layout),
    // så det räcker att sätta vyn här, när händelserna (visible) är kända och innan lagerbilden och markörerna ritas.
    areas.setView({ ...zoomView(globe, flatMap), keepouts: eventKeepouts(visible, { selectedId: state.selectedId, highlight: state.highlight, text: app.labelText }),
      // Alla händelsemarkörer som syns, med halva storleken på skärmen, så att huvudstädernas namn viker undan (#616)
      markers: layer.sprites.filter(sp => sp.userData.active).map(({ userData: u }) => ({ lon: u.event._lon, lat: u.event._lat, r: (flatMap.hidden ? (u.px ?? 22) : flatMap.markerPx(u)) / 2 + 2 })) });
    flatMap.obstacles = areas.placedBoxes(); // händelseetiketterna i Platt vy hamnar inte på rikesnamnen
    panel.setCurveYear(wholeYear);
    panel.setDetailYear(wholeYear); // ett öppet händelsekort märks "Från …" när året flyttats (#3413)
    if (routePop.route && !routes.active.some(a => a.route === routePop.route)) routePop.hide(); // vägen syns inte längre
    const legend = registry.legend(state);
    // Flödet (#399, #3750): hur många människor en prick står för, att siffrorna är uppskattningar och källan med namn och länk. I provläget
    // med provdata står i stället att siffrorna är påhittade. Står med bildlagrens rader
    const flow = app.flow?.hidden() ? null : legend.flow, flowSources = (flow?.sources ?? []).map(id => data.srcById[id]).filter(Boolean);
    const flowNotes = flow ? [{ id: 'flow', title: ui(flow.prov ? 'legend.flowTitle' : 'legend.flowTitleReal'),
      text: flow.prov ? ui('legend.flowProv') : ui('legend.flowNote'), sources: flowSources.map(s => ({ title: s.title, url: s.url })),
      // Enheten och källan syns även när teckenförklaringen är hopfälld (#3750)
      pinned: { swatch: 'flow', text: ui('legend.flowUnit', { n: flow.units.map(groupDigits).join(' / ') }),
        source: flowSources.length ? { url: flowSources[0].url, text: ui('legend.flowSource') } : null } }] : [];
    // Märkningen av en annan grundkarta (#1420) står först och alltid, före bildlagrens egna noter
    const images = [...(legend.baseNote ? [legend.baseNote] : []), ...(legend.orbits ?? []), ...(legend.images ?? []), ...flowNotes];
    relLegend.update(legend.items ?? [], { areas: !!legend.areas, war: !!legend.war, fadable: registry.fadable(state).map(e => e.name), keep: !!layers.on.keep,
      discovery: legend.discovery ?? null, spread: legend.spread ?? null, images: images.length ? images : null,
      // Lager medan du följer ett tema (#3467): lagren i Lager som är på (inte inställningarna), med Lagers egna namn
      theme: state.focus?.type === 'theme' && !state.sprak ? { layers: registry.entries.filter(e => registry.viewLayers(views?.groups).includes(e.id) && layers.on[e.id]).map(e => e.name) } : null });
    empireLegend.update(legend.empires ?? [], views?.empireLegend ?? {});
    empireLegendButton.hidden = !layers.on.areas || !(legend.empires?.length);
    if (empireLegendButton.hidden && !$('empire-legend').hidden) empireLegend.onClose();
    if (!religions.enabled || state.faded.has('religions')) relLegend.hidePop();
    registry.markers(state);
    drawOverlay();
    app.flow?.update(); // flödesbilden (#399), när året har ett flöde; lagerbilden ovan ritas inte om för flödets skull

    // Korta krig: "22 jan" stort och året där tideräkningen annars står (#204)
    const [num, era] = range ? rangeParts(range.from, range.to) : timeline.formatParts(year);
    $('year-big').textContent = num;
    $('year-era').textContent = era;
    fitYear();
    $('year-jump').classList.toggle('fine', fine);
    // Platsens karta visar påbörjade händelser till och med kartans år, inte fokusfönstret (#2695).
    const placeMap = focus?.type === 'place' && (app.region?.globeOpen || (!flatMap.hidden && flatMap.region));
    $('year-segment').textContent = range ? ui('range.segment')
      : placeMap ? ui('time.followPlaceMap', { name: focus.short, year: formatYear(areaYear) })
      : focus ? pluralUi(fine ? 'time.followDays' : 'time.followYears', fine ? Math.round(window * 365.25) : Math.round(window), { name: focus.short })
      : asym ? ui('time.windowYearsAsym', { where: formatWindowYear(year), ...spanVars })
      // Raden visar bara perioden (#3558: "även N år före och efter" togs bort för att ge plats åt Dagens citat). Förklaringen av tidsfönstret
      // finns kvar i title på raden och som dold text för skärmläsare (windowNote nedan, #1191, #1307).
      // I förhistorien var raden samma år en gång till ("3002 F.KR." under "3002 f.Kr.", #4347): året står i huvudet och raden lämnas då tom (den döljs i CSS)
      : formatWindowYear(year) === timeline.format(year) ? ''
      : formatWindowYear(year);
    // "Just nu"-raden (#3466) ersätter underrubriken medan man följer något; utan fokus dold (js/ui/justnu.js)
    app.justNu?.update({ fine, window, at: fine ? timeline.format(year) : formatYear(wholeYear), placeMapYear: placeMap ? areaYear : null });
    // Tonade markörer är nära i tid, inte samtida (#1191): förklaringen står i title och som dold text för skärmläsare
    const windowNote = range || focus ? '' : asym ? ui('time.windowNoteAsym', spanVars)
      : pluralUi('time.windowNote', roundWindow(window), { n: groupDigits(roundWindow(window)) });
    $('year-segment').title = windowNote;
    // Kartnoten (#4493): tom yta på kartan är ofta källbrist
    $('map-gap-note').hidden = !showsGapNote({ year: wholeYear, areasOn: layers.on.areas, focus, range });
    $('year-window-note').textContent = windowNote;
    // Pauserna i uppspelningen: krigets och resans stopp, grundanden, rikets nyckelår och krig som bryter ut
    app.playback.check({ year, fine, span, playing, eventsOn });
    $('app').classList.toggle('has-detail', !$('detail').hidden);
    app.playback.showNextPause();
  }
  // Byte mellan mobilglob och Platt vy byter canvasstorlek. Rita om lagren i den nya upplösningen.
  globe.onTextureSizeChange = () => refresh();

  // Rikets berättelse (#171): korten byggs en gång per rike ur facts.milestones
  const stories = new Map();
  function storyFor(id) {
    if (!stories.has(id)) stories.set(id, empireStory(data.empireGroups.find(g => g.id === id), data.byId));
    return stories.get(id);
  }

  return { refresh, syncNameScale, storyFor, get visible() { return visible; } };
}
