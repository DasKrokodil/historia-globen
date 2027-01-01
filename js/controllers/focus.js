// Fokusläget (#109, #113, #402, del av #389): följ ett krig, ett rike, ett försvunnet land, en religion, en resa,
// ett tema eller en plats. Tidslinjen och globen zoomar in, och uppspelningen går långsamt. Här finns också
// Fokus-menyns listor och raden "Tiden flyttades" (#167). Det man följer står i state.focus, state.focusWar och
// state.focusRoute, som lagren läser.
//
// Varje typ är en post i js/focus/ (#1327, kontraktet står överst i js/focus/registry.js): posten laddar och räknar
// spannet, säger vad kortet visar och ger sin grupp i menyn. Här står bara det som är lika för alla typer.
import { formatYear, groupDigits, placesLoadStatus, loadThemes } from '../model.js';
import { FocusMenu } from '../ui/focusmenu.js';
import { ThemeMenu } from '../ui/thememenu.js';
import { ui } from '../i18n.js';
import { isProva } from '../prova.js';
import { warStory } from './story.js';
import { buildWarp } from '../focus-warp.js';
import { formatYearSpan } from './facts.js';
import { createFocusTypes } from '../focus/registry.js';
import { FOCUS_ENTRIES } from '../focus/index.js';
import { founding as foundingOf } from '../focus/religion.js';
import { hasPoint } from '../global-events.js';

export function createFocus(app) {
  const { $, state, data, views, globe, timeline, panel } = app;
  const types = app.focusTypes = createFocusTypes(FOCUS_ENTRIES.map(entry => entry(app)));

  /** Händelser där en religion grundades (founding: true), i tidsordning. */
  const founding = id => foundingOf(data.events, id);

  let pendingPlaceNotice = null, noticeTimer = null;
  // Beskedet hör till begäran som visade det. En ny adress kan hinna före medan platsen laddas.
  const clearNotice = () => {
    pendingPlaceNotice = null;
    clearTimeout(noticeTimer);
    const notice = $('focus-notice');
    notice.hidden = true;
    notice.replaceChildren(); // gammal text ska inte stå kvar för skärmläsaren när beskedet visas igen (#2491)
    notice.classList.remove('has-actions');
  };
  /** Platserna kunde inte hämtas (#2781): beskedet får Försök igen och Stäng, ligger högst upp i smal skärm (så att det inte täcker
   *  stegknapparna) och stängs av sig självt efter 30 s (WCAG 2.2.1), som beskedet om en trasig länk (LINK_NOTICE_MS). */
  const showRetryNotice = (key, opts) => {
    const opener = document.activeElement, notice = $('focus-notice'), button = (text, onClick) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'link-btn'; b.textContent = text; b.addEventListener('click', onClick);
      return b;
    };
    notice.replaceChildren(
      Object.assign(document.createElement('span'), { textContent: ui('place.loadError') }),
      button(ui('focus.places.retry'), () => { clearNotice(); startFocus(key, opts); }),
      button(ui('common.close'), () => { clearNotice(); if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true }); }),
    );
    notice.classList.add('has-actions');
    notice.hidden = false;
    noticeTimer = setTimeout(clearNotice, 30000);
  };

  /**
   * Förvarning (#4183): ett tema med contentWarning (data/teman.json) frågar först, i alla vägar in (menyerna, Sök och följ, länkar och Följ-knappar).
   * Fortsätt börjar temat med samma val, Tillbaka börjar inget. Ger true medan frågan väntar: temat är på väg, länken är inte trasig.
   * Ett annat fokus eller en tur som hunnit börja under tiden stoppar Fortsätt (startFocusNow kontrollerar biljetten).
   */
  async function startFocus(key, opts = {}) {
    const [type, id] = key.split(':');
    if (type === 'theme' && app.contentWarning) {
      const warning = (await loadThemes()).find(x => x.id === id)?.contentWarning;
      if (warning && app.contentWarning.needs(warning)) {
        app.contentWarning.ask(warning, {
          kind: 'theme', // Välj ett annat tema (#4208)
          opener: opts.announce ?? document.activeElement,
          onContinue: () => { if (app.store.canEnter('fokus')) startFocusNow(key, opts); },
        });
        return true;
      }
    }
    return startFocusNow(key, opts);
  }

  /**
   * Börjar läget Fokus (#893). Fokuset börjar bara om biljetten fortfarande gäller när det har laddats: ingen nyare
   * begäran om Fokus (en annan länk, Bakåt, Avsluta) och ingen tur, lektion eller intervall har börjat under tiden
   * (#865). Ger true när fokuset började.
   *
   * Ordningen är en del av kontraktet (#1327): biljetten tas, raden i menyn döljs, posten laddar (load, som får
   * lägga till data men inte ändra vyn), beskedet visas om urvalet saknas och biljetten fortfarande gäller, biljetten kontrolleras, det gamla fokuset
   * slutar, läget börjar, året jämförs med spannet, posten förbereder (prepare), fokuset sätts, det gemensamma
   * ställs in och ritas, och sist visar posten sitt kort (start).
   *
   * within ({ from, to }, valfri, #1448): en period inom fokusets spann, till exempel ett rike i landskortet. Året stannar bara om det
   * ligger inom perioden; annars börjar fokuset vid periodens första år, och raden om flytten nämner perioden.
   *
   * origin ({ key, name }, valfri, #1713): fokuset började från ett annat fokus som det ersätter, till exempel Följ riket i landskortet.
   * Fokusraden får då knappen "Till platsen …" som börjar följa origin.key igen, så att man inte måste använda webbläsarens Bakåt.
   *
   * announce (element, valfri, #3467): besökaren valde fokuset i en meny (knappen Teman eller Sök och följ), och elementet är menyns knapp.
   * En typ med startsAtFirst (temat) börjar då vid sin första händelse, med kameran där, och raden "Vi hoppade från … till … · Tillbaka
   * till …" (jump-back, #997) ger vägen tillbaka, som efter Kom igång (#3404). Utan announce (adress, en turs utgång) börjar den som förut.
   */
  async function startFocusNow(key, { within = null, origin = null, fromAddress = false, announce = null } = {}) {
    const ticket = app.store.ticket('fokus');
    const [type, id] = key.split(':');
    clearNotice();
    const post = types.get(type);
    if (fromAddress && type === 'place' && ['idle', 'loading'].includes(placesLoadStatus())) {
      pendingPlaceNotice = ticket;
      $('focus-notice').textContent = ui('place.loadingLink');
      $('focus-notice').hidden = false;
    }
    // En okänd typ eller ett okänt id börjar inget fokus
    let loaded;
    try {
      loaded = post ? await post.load(id) : null;
    } finally {
      if (pendingPlaceNotice === ticket) clearNotice();
    }
    if (!loaded) return false;
    if (loaded.unavailable) {
      // Beskedet visas bara om ingen nyare begäran har tagit över: en plats som laddas långsamt och saknas ska inte ge ett
      // besked ovanpå den vy som besökaren redan har gått vidare till (#865, #1162)
      if (app.store.current(ticket)) {
        if (loaded.unavailable === 'place.loadError') showRetryNotice(key, { within, origin, fromAddress: false });
        else {
          $('focus-notice').textContent = ui(loaded.unavailable);
          $('focus-notice').hidden = false;
        }
      }
      return false;
    }
    const f = { type, id, ...loaded };
    if (origin?.key) f.origin = { key: origin.key, name: origin.name, label: origin.label };
    types.checkLoaded(post, f);
    // Något annat tog över medan fokuset laddades, eller ett läge som stoppar Fokus pågår (lektionen, #795)
    if (!app.store.current(ticket) || !app.store.canEnter('fokus')) return false;
    // Ett tidsintervall som pågår avslutas av Fokus (MODE_RULES). En typ med startsAtRangeEnd (platsen, #1163) börjar vid intervallets
    // slutår, som Tillbaka till ett år, och kortet säger att intervallet avslutades; övriga typer börjar som förut vid intervallets början
    const closedRange = post.startsAtRangeEnd && state.range ? { from: state.range.from, to: state.range.to } : null;
    const prevYearNow = state.range ? state.range.to : timeline.year;
    const beforeCamera = { ...globe.view }; // för Tillbaka när temat flyttar året (#3467)
    const fore = platsFore(type, prevYearNow, fromAddress);
    if (state.focus) endFocus(false);
    // Läget Fokus börjar med fokustypen (#3467): ett tema återställer lager och kamera när det slutar (MODE_RULES.fokus.restoreFor).
    // Bilden tas när en tur som pågår har avslutats (turens lager återställs, inte dess fokus), så att den inte får med turens lager.
    app.store.enter('fokus', () => app.modeSnapshot?.() ?? null, { kind: type });
    // Året stannar om det ligger inom spannet; annars flyttas det till starten och flytten visas (#167). Efter ett intervall: slutåret
    // om det ligger inom spannet, annars intervallets början om den gör det (som förut), annars spannets start
    const inSpan = y => y >= f.from && y <= f.to;
    const prevYear = closedRange ? [closedRange.to, closedRange.from].map(Math.floor).find(inSpan) ?? Math.floor(closedRange.from) : timeline.year;
    if (closedRange) f.closedRange = closedRange;
    const inWithin = y => !within || (y >= within.from && y <= within.to);
    const prevText = timeline.format(prevYear), keepYear = inSpan(prevYear) && inWithin(prevYear);
    const periodStart = within && inSpan(within.from) ? within.from : null;
    // Temat börjar vid sin första händelse när det väljs i en meny (#3467), inte ur en adress, ett intervall eller en period
    const atFirst = !!(announce && post.startsAtFirst && !fromAddress && !closedRange && !within);
    const first = atFirst ? f.themeEvents?.find(hasPoint) : null;
    if (atFirst) f.yearBefore = prevYear; // Tillbaka till hela tiden återställer året före temat (#3647)
    if (fore) f.fore = fore;
    post.prepare?.(f, { fromAddress });
    const { war = null, route = null } = post.follows?.(f) ?? {};
    app.store.setFocus(f, { war, route });
    app.playback.clearRouteStops();
    app.applyLayers();
    if (first) { globe.flyTo(first._lat, first._lon, 900); app.flatMap?.reveal?.(first._lat, first._lon); }
    else globe.flyTo(f.center[0], f.center[1], 900);
    globe.setZoom(f.zoom);
    $('focus-title').textContent = f.title; $('focus-title').title = f.title; // hela namnet som hjälpetikett när titeln radbryts eller kortas (#5327)
    $('focus-facts').hidden = !post.facts?.has(f);
    // Platsens knapp heter Om platsen och temats Om temat i stället för det anonyma Fakta (#1790, #3648); data-i18n följer med vid språkbyte
    const factsKey = { place: 'place.cardLabel', theme: 'theme.aboutButton' }[f.type] ?? 'focus.facts';
    $('focus-facts').dataset.i18n = factsKey;
    $('focus-facts').textContent = ui(factsKey);
    showOrigin(f.origin);
    $('focus-bar').dataset.type = f.type; // Följ-kortets mall väljs per läge (css/style.css, #5664)
    $('focus-bar').hidden = false;
    $('app').classList.add('focusing');
    // Följarket (#3564): en plats som följs får på telefon ett ark i botten med pausen i (css/style.css, js/main.js placePauseNote)
    $('app').classList.toggle('folj-plats', f.type === 'place');
    app.surfaces.closeGroup('sidopanel'); // listan stängs så att det man följer syns
    // En plats följs på en täthetsvägd skala när dess händelser klumpar sig i tiden (#3024)
    const warp = f.type === 'place' && !f.fine && f.themeEvents ? buildWarp(f.themeEvents.map(e => e.start), f.from, f.to) : null;
    timeline.setFocus({ from: f.from, to: f.to, fine: !!f.fine, warp });
    // Krigets kapitel på tidslinjen hör till det man följer (state.focusWar), inte till en typ
    const focusWar = state.focusWar;
    if (focusWar) timeline.setStory(warStory(focusWar, { timeline, focus: f, end: app.playback.warEndOf() }));
    const startYear = atFirst ? Math.round(f.from) : keepYear ? prevYear : periodStart ?? f.from;
    f.startYear = startYear; // kortet kan säga vilket år det visas för (#1163)
    app.playback.startAt(startYear);
    timeline.year = startYear;
    // Perioden som valdes i landskortet (#1448) står i raden, eftersom riket som följs är hela gruppen (Sverige 980–2024)
    const period = within?.name ? ui('focus.chosenPeriod', { name: within.name, years: formatYearSpan(within.from, within.to) }) : '';
    // Temat som börjar vid sin första händelse säger flytten i raden under årtalet (jump-back) i stället för i fokusraden
    showMoved(atFirst || (keepYear && !period) ? null : { prevYear, prevText, startYear, short: f.short, movedKey: post.movedKey, moved: !keepYear, period,
      why: periodStart != null ? ui('focus.movedPeriod', { years: formatYearSpan(within.from, within.to) }) : null });
    app.refresh();
    post.start?.(f, { fromAddress });
    // Vägen tillbaka (#3467): året och kameran från före temat. Ligger året utanför temats spann avslutas temat först (som Tillbaka till
    // hela tiden, med temats återställning av lagren), eftersom tidslinjen annars håller året inom spannet
    if (atFirst && Math.abs(prevYear - startYear) >= 0.5) {
      app.jumpBack?.offer({ year: prevYear, camera: beforeCamera }, announce instanceof Element ? announce : undefined, {
        to: startYear, sticky: true, back: saved => { if (state.focus === f && !inSpan(saved.year)) endFocus(false); } });
    }
    return true;
  }
  /** Knappen Fakta i fokusraden: postens faktaruta eller kort för det man följer. */
  function showFacts() {
    const f = state.focus;
    if (f) types.of(f)?.facts?.show(f);
  }
  /** Följer man ett urval (tema eller plats)? Då hör kortet till fokuset, och Escape och Avsluta lämnar det. */
  const isSelection = () => !!state.focus?.eventIds;
  /**
   * Raden i fokusraden när tiden flyttades till fokusets start (#167), med en väg tillbaka. period (#1448): perioden som valdes i
   * landskortet står först i raden, också när tiden inte flyttades (moved: false; då utan Tillbaka). Raden är role="status".
   */
  let movedBack = null;
  function showMoved(m) {
    $('focus-moved').hidden = !m;
    $('app').classList.toggle('focus-moved-on', !!m);
    movedBack = m;
    if (!m) return;
    const moved = m.moved !== false;
    const why = m.why ?? (m.movedKey ? ui(m.movedKey) : ui('focus.movedStart', { name: m.short }));
    const parts = [m.period, moved ? ui('focus.moved', { year: timeline.format(m.startYear), why }) : ''].filter(Boolean);
    $('focus-moved-text').textContent = `${parts.join(' · ')}${moved ? ' · ' : ''}`;
    $('focus-moved-back').hidden = !moved;
    $('focus-moved-back').textContent = moved ? ui('focus.movedBack', { year: m.prevText }) : '';
  }
  // Raden behövs bara innan man börjar spela: under uppspelningen gör den fokusraden högre och krockar med pausraden (#647)
  timeline.addEventListener('playstate', () => { if (timeline.playing && movedBack) showMoved(null); });
  // Raden säger året tiden flyttades till. Står året inte längre där (slutkortet, ett hopp, en länk som pekar efter slutet, dragning)
  // stämmer den inte, och då försvinner den; en vald period (#1448) står kvar, utan "Tiden flyttades" och Tillbaka (#1857).
  // Toleransen är en dag i fokusläget för korta krig och ett halvt år annars, så att avrundningen när året sätts inte räknas.
  timeline.addEventListener('change', () => {
    const m = movedBack;
    if (!m || m.moved === false) return;
    const tol = timeline.focus?.fine ? 1 / 365.25 : 0.5;
    if (Math.abs(timeline.year - m.startYear) <= tol) return;
    showMoved(m.period ? { ...m, moved: false } : null);
  });
  // Tillbaka lämnar fokus och går till året man stod på, eftersom det ligger utanför spannet
  $('focus-moved-back').addEventListener('click', () => {
    const y = movedBack?.prevYear;
    // Kortet för det man följde visar det gamla året (#5283): det stängs, som när ett tema avslutas
    if (y != null) { app.store.setSelected(null); panel.setDetailOpen(false); }
    if (state.focus?.fore) { leaveFocus(y); return; } // en plats med platsrutan på: också kameran och vyn (#4767)
    endFocus(false);
    if (y != null) timeline.year = y;
    app.refresh();
  });
  /** Knappen tillbaka till det fokus som ersattes (#1713, till exempel platsen när Följ riket trycktes); dold när fokuset inte kom därifrån. */
  function showOrigin(origin) {
    const button = $('focus-origin');
    button.hidden = !origin;
    button.textContent = origin ? ui(origin.label ?? 'focus.originPlace', { name: origin.name }) : '';
  }
  $('focus-origin').addEventListener('click', async () => {
    const origin = state.focus?.origin;
    if (!origin) return;
    // Platsens kort tar tangentbordsfokus själv när det ritas (showPlaceCard); misslyckas starten ligger fokus kvar på knappen
    await startFocus(origin.key);
  });
  /**
   * Besökaren lämnar fokus (Tillbaka till hela tiden, Avsluta temat, Escape). Ett tema som började i en meny lämnar året från före temat (#3647),
   * inte året där temat råkade stå; övriga fokus lämnar året som det är.
   */
  function leaveFocus(year = null) {
    const fore = state.focus?.fore;
    const y = year ?? fore?.year ?? state.focus?.yearBefore;
    endFocus(y == null);
    if (fore) {
      // Vyn först: den som stänger platsens karta har redan återställt sin egen, och det här är vyn från före platsen
      if (app.flatMap.hidden === !!fore.flat) app.viewMode.setSurface(fore.flat ? 'flat' : 'globe');
      if (fore.flat) app.flatMap.setView(fore.flat.lat, fore.flat.lon, fore.flat.zoom);
      globe.flyTo(fore.camera.lat, fore.camera.lon, 900, { force: true });
      globe.setZoom(fore.camera.zoom);
    }
    if (y != null) { timeline.year = y; app.refresh(); }
  }
  /**
   * År, kamera och vy från före platsen (#4767), som leaveFocus ställer tillbaka; bara med platsrutan på. Byter man plats i Följ gäller
   * bilden från före den första. En plats ur en adress har inget före.
   */
  function platsFore(type, year, fromAddress) {
    if (!isProva('platsruta') || type !== 'place') return null;
    if (state.focus) return state.focus.fore ?? null;
    if (fromAddress) return null;
    return { year, camera: { ...globe.view }, flat: app.flatMap.hidden ? null : app.flatMap.camera() };
  }
  function endFocus(redraw = true) {
    const wasTheme = isSelection();
    // Lägeskontraktet (#893): ett tema återställer lager, vyns urval och kamera (MODE_RULES.fokus.restoreFor, #3467); andra fokus inget
    const restore = app.store.leave(['fokus']);
    app.store.setFocus(null);
    if (wasTheme) {
      app.store.setSelected(null);
      panel.setDetailOpen(false);
    }
    app.playback.reset(); showMoved(null);
    app.jumpBack?.clearSticky(); // raden "Tillbaka till …" hör till temat (#3647)
    app.applyLayers();
    $('focus-bar').hidden = true;
    delete $('focus-bar').dataset.type;
    $('focus-bar').classList.remove('more-open'); $('focus-more').setAttribute('aria-expanded', 'false');
    showOrigin(null);
    $('app').classList.remove('focusing', 'folj-plats');
    timeline.setFocus(null);
    globe.setZoom(1);
    restoreAfter(restore);
    if (redraw) app.refresh();
  }
  /** Lagren, vyns urval och kameran från före temat (#3467), som när en tur slutar (TourPlayer.end). Tomt när inget ska återställas. */
  function restoreAfter(restore) {
    for (const [id, on] of Object.entries(restore.layers ?? {})) {
      if (!!app.layers.on[id] === on) continue;
      app.layers.set(id, on);
      app.layers.onChange(id, on);
    }
    if ('tag' in restore) app.layers.setTag(restore.tag); // efter lagren: ett lagerbyte lämnar vyn
    if (restore.camera) { globe.flyTo(restore.camera.lat, restore.camera.lon); globe.setZoom(restore.camera.zoom); }
  }

  /** Följer man en resa (#1380)? Escape lämnar den som ett tema, så att man kommer ut utan musen när stegknapparna har fokus. */
  const isRoute = () => state.focus?.type === 'route';

  /** Escape stänger först det som ligger ovanpå. När temakortet redan är stängt lämnar nästa Escape temat, och likadant resan. */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !(isSelection() || isRoute())) return;
    const overlay = app.surfaces.anyOpen() || !$('detail').hidden; // stängregistrets ytor (#3495) och faktarutan
    if (overlay || $('app').classList.contains('panel-open')) return;
    e.preventDefault();
    const from = state.focus?.opener;
    leaveFocus();
    // Fokus går till knappen man startade från (#4208, #5447), annars Sök (i nya sidan toppknappen btn-search), annars menyknappen
    [from, ...['btn-focus', 'btn-search', 'more-toggle'].map($)].find(el => el?.getClientRects().length)?.focus({ preventScroll: true });
  }, { capture: true });

  // Fokusmenyn listar posternas grupper. Resorna, religionerna, temana och platserna hämtas när menyn öppnas.
  // Tidsåldrarna i Fokus kommer från de globala bildstilarna, inte från ny historisk data (#507).
  const focusAges = data.styles.styles.filter(style => !style.regions.length).map(style => ({
    ...style, label: views?.focus?.timeAges?.[style.id] ?? '',
  }));
  const focusMenu = new FocusMenu({ button: $('btn-focus'), menu: $('focus-menu'), texts: {
    groupByAge: views?.focus?.groupByAge, showAll: views?.focus?.showAll, showNearest: views?.focus?.showNearest,
  }, ages: focusAges });
  // Sök som knapp i toppraden (#5049): samma ruta som Sök i Meny, med fokus i sökfältet (också med pekskärm)
  const searchTop = $('btn-search');
  searchTop?.addEventListener('click', () => (focusMenu.menu.hidden ? focusMenu.open(searchTop, { skriv: true }) : focusMenu.close()));
  // Varje post ger sin grupp, och varje rad har sitt tidsspann (from–to), så att menyn kan visa det som hör till
  // tiden man står i (#121). title är gruppens id (samma som flikarna i focusmenu.js); namnet hämtas där med ui() (#671)
  focusMenu.setGroups(types.menu());
  // Nära = inom fyra gånger det tidslinjen visar runt året (vid 1325 cirka ±150 år)
  const syncMenuTime = () => {
    // Fönstret kan vara olika långt före och efter året vid en segmentgräns (#1319)
    const year = Math.floor(timeline.year), span = timeline.windowSpan(year);
    const rb = Math.round(span.before * 4 / 10) * 10, ra = Math.round(span.after * 4 / 10) * 10;
    const window = rb === ra ? ui('focus.window', { years: rb, year: formatYear(year) })
      : ui('focus.windowAsym', { before: groupDigits(rb), after: groupDigits(ra), year: formatYear(year) });
    focusMenu.setTime({
      year, from: year - rb, to: year + ra,
      label: state.range ? `${window}. ${ui('focus.rangeYear')}` : window,
    });
  };
  // Byts året medan menyn är öppen (stegknapparna, uppspelning, adressen) ritas raden och listan om för det nya året (#993)
  timeline.addEventListener('change', () => { if (!focusMenu.menu.hidden) syncMenuTime(); });
  focusMenu.onOpen = async () => {
    app.surfaces.opened('focus');
    if (!pendingPlaceNotice) clearNotice();
    syncMenuTime();
    // Det som hämtas först nu (religioner, resor, teman, platser) hämtas en gång, och menyn ritas om en gång
    for (const post of types.all()) await post.menuLoad?.();
    focusMenu.setGroups(types.menu());
  };
  // Kortet som valet öppnar hör till menyknappen (#1696): Escape och Stäng ger fokus tillbaka dit, inte till Samtidigt
  focusMenu.onPick = async key => {
    // Knappen man startade från (Sök i toppraden, Länder), annars den synliga knappen för menyn (i smal skärm Meny), så att raden om flytten
    // hör till den (#3467) och kortet ger fokus tillbaka dit (#4208, #5447)
    const opener = focusMenu.lastOpener;
    app.detailFocus?.pickFromMenu(true, opener?.id || null);
    const button = [opener, $('btn-focus'), $('more-toggle')].find(el => el?.getClientRects().length) ?? $('btn-focus');
    try { return await startFocus(key, { announce: button }); } finally {
      if (state.focus) state.focus.opener = opener;
      app.detailFocus?.pickFromMenu(false);
    }
  };
  // Knappen Teman (#3465, del av #3460): samma teman som fliken Teman i Sök och följ, som en egen kortlista. Ett val startar temat med startFocus,
  // och kortet hör till knappen Teman (Escape och Stäng ger fokus tillbaka dit).
  const themeMenu = new ThemeMenu({ button: $('btn-themes'), menu: $('theme-menu'), list: $('theme-list') });
  themeMenu.onOpen = async () => {
    app.surfaces.opened('themes');
    if (!pendingPlaceNotice) clearNotice();
    const post = types.get('theme');
    await post.menuLoad?.();
    themeMenu.setItems(post.menu().flatMap(g => g.items));
    themeMenu.setCurrent(state.focus?.type === 'theme' ? `theme:${state.focus.id}` : null); // det följda temat markeras (#3651)
  };
  themeMenu.onPick = async key => {
    app.detailFocus?.pickFromMenu(true, 'btn-themes');
    const button = ['btn-themes', 'more-toggle'].map($).find(el => el?.getClientRects().length) ?? $('btn-themes');
    try { return await startFocus(key, { announce: button }); } finally { app.detailFocus?.pickFromMenu(false); }
  };
  focusMenu.onRetryPlaces = async () => {
    const request = types.get('place').menuLoad({ retry: true });
    focusMenu.setGroups(types.menu());
    await request;
    if (state.labels?.placeHints) app.places.ensure();
    focusMenu.setGroups(types.menu());
  };

  return { startFocus, endFocus, leaveFocus, founding, focusMenu, themeMenu, showFacts, isSelection, clearNotice };
}
