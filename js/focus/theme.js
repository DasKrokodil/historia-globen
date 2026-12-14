// Fokustypen tema (#398): ett namngivet urval av händelser, valt med en händelselista (data/teman.json).
// Temats linjer (#3465) räknas ur route.event mot temats händelser (js/theme-lines.js); temat visar dem i full styrka och dämpar övriga
// linjer (js/layers/lines.js, emphasis) tills besökaren väljer Visa alla linjer i temakortet.
import { loadThemes, loadRoutes, t, isVisibleReview } from '../model.js';
import { ui, LANG } from '../i18n.js';
import { formatYearSpan } from '../controllers/facts.js';
import { hasPoint } from '../global-events.js';
import { langs, pointCenter, selectionSpan, warnHuntImpossible } from './util.js';
import { themeKeywords } from '../search-index.js';
import { themeRouteIds } from '../theme-lines.js';

export function entry(app) {
  const { $, data, panel, layers } = app;
  let list = null; // temana, hämtade första gången menyn öppnas
  let keywords = new Map(); // temats id → nyckelorden (#3462), räknade när temana har hämtats
  // Temat visar bara händelser som syns (draft räknas inte)
  const visible = theme => theme.events.map(i => data.byId[i]).filter(e => e && isVisibleReview(e.review)).sort((a, b) => a.start - b.start);
  /**
   * Raderna i temakortet under namnet (#3465): vad som ingår, Börja vid första händelsen och växeln mellan temats linjer och alla linjer.
   * Texten och knappen följer f.linesOnly, och om lagret Resor och handelsvägar är av säger raden det i stället för att låta som att linjer syns.
   */
  function scopeOf(f) {
    const lines = f.routeIds.size, layerOff = !app.state.layers.routes;
    const events = ui('theme.scope.events')[f.themeEvents.length === 1 ? 0 : 1].replace('{count}', f.themeEvents.length);
    const linesText = lines ? ui('theme.scope.lines')[lines === 1 ? 0 : 1].replace('{count}', lines) : '';
    const year = app.timeline.format(Math.round(f.from));
    return {
      text: `${events}${linesText}`,
      layersNote: layersNote(f),
      start: { text: ui('theme.scope.start', { year }) },
      lines: !lines ? null : { text: ui(f.linesOnly && !layerOff ? 'theme.lines.all' : 'theme.lines.theme'),
        note: layerOff ? ui('theme.lines.off', { layer: ui('layer.routes') }) : ui(f.linesOnly ? 'theme.lines.onlyTheme' : 'theme.lines.everything') },
    };
  }
  /**
   * Raden i kortet om lagren som temat slog på (#3646): "Lagret Händelser slogs på så att temat syns. Det stängs av igen när du avslutar
   * temat." Tom när inget lager behövde slås på (de stod redan på, eller temats vy slog på dem).
   */
  function layersNote(f) {
    const on = f.layersTurnedOn ?? [];
    if (!on.length) return '';
    const names = new Intl.ListFormat(LANG, { type: 'conjunction' }).format(on.map(id => ui(`layer.${id}`)));
    return ui('theme.layers.on')[on.length === 1 ? 0 : 1].replace('{layers}', names);
  }
  /**
   * Ett tema visar sina händelser, och sina linjer om det har några: lagren Händelser och Resor och handelsvägar slås på när temat börjar
   * (#3646), så att globen inte är tom när "Visste du?" eller annat är förvalt. Vilka som slogs på sparas för raden i kortet. Lagren
   * återställs när temat slutar (MODE_RULES.fokus.restoreFor, #3467). Kallas efter temats vy, som kan ha slagit på dem redan.
   */
  function ensureLayers(f) {
    f.layersTurnedOn = [];
    for (const id of ['events', ...(f.routeIds.size ? ['routes'] : [])]) {
      if (app.state.layers[id]) continue;
      app.layers.set(id, true);
      app.layers.onChange(id, true);
      f.layersTurnedOn.push(id);
    }
  }
  /** Temats introduktionskort (#398), med händelserna i tidsordning. Knappen Fakta i fokusraden öppnar det igen. */
  function showCard(f) {
    app.store.setSelected(null);
    panel.showSelection({ label: ui('theme.label'), name: f.theme.name, intro: f.theme.intro, notes: [ui('theme.filters')],
      summary: ui('theme.events', { count: f.themeEvents.length }), events: f.themeEvents, sources: f.theme.sources, ariaLabel: ui('theme.cardLabel'),
      scope: { ...scopeOf(f), onStart: () => startAtFirst(f), onToggleLines: () => toggleLines(f) } });
    app.surfaces.closeAll({ narrow: app.narrow.matches });
    $('app').classList.add('has-detail');
  }
  /** Raderna om linjerna i det öppna kortet ritas om (växeln eller lagret har ändrats) utan att kortet ritas om. */
  function syncScope(f) {
    if (app.state.focus === f) panel.setSelectionScope(scopeOf(f));
  }
  /**
   * Börja vid första händelsen (#3465): tiden går till temats första år (timeline klämmer det mot fokusspannet) och globen vänder sig dit.
   * Flyttas året visas raden "Vi hoppade från … till … · Tillbaka till …" (jump-back, #997, #3467), som när temat börjar.
   */
  function startAtFirst(f) {
    const go = () => {
      app.timeline.pause?.();
      app.playback.startAt(Math.round(f.from));
      app.timeline.year = Math.round(f.from);
      const first = f.themeEvents.find(hasPoint);
      if (first) { app.globe.flyTo(first._lat, first._lon); app.flatMap.reveal?.(first._lat, first._lon); }
      app.refresh();
    };
    if (!app.jumpBack || Math.abs(app.timeline.year - Math.round(f.from)) < 0.5) { go(); return; }
    app.jumpBack.run(go, $('detail').querySelector('[data-scope-start]') ?? undefined, { fromTo: true });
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
      const theme = (await loadThemes()).find(x => x.id === id);
      const evs = theme ? visible(theme) : [];
      // Saknas alla händelser börjar inget tema
      if (!evs.length) return { unavailable: 'theme.unavailable' };
      const { from, to, lastEnd } = selectionSpan(evs);
      const eventIds = new Set(evs.map(e => e.id));
      const routeIds = themeRouteIds(await loadRoutes(), eventIds); // temats linjer (#3465), ur route.event
      // Mitten räknas på händelserna med en punkt: en global händelse (#3386) har ingen
      return { title: `${t(theme.name)} · ${formatYearSpan(evs[0].start, lastEnd)}`, short: t(theme.name), from, to,
        center: pointCenter(evs.filter(hasPoint)), zoom: 1, theme, themeEvents: evs, eventIds,
        routeIds, linesOnly: routeIds.size > 0 };
    },
    // Temat börjar vid sin första händelse när det väljs i en meny, med vägen tillbaka under årtalet (#3467, js/controllers/focus.js)
    startsAtFirst: true,
    // Temats vy slås på före urvalet. Lagren, vyns urval och kameran blir som innan när temat slutar (#3467, MODE_RULES.fokus.restoreFor
    // i js/state.js; ersätter "lagren står kvar efteråt" från #398)
    prepare: f => { if (f.theme.view) layers.applyView(f.theme.view); ensureLayers(f); },
    start(f) {
      watchLayers();
      showCard(f);
      // En jakt pågår samtidigt med temat (#893). Temat begränsar vad som syns, så säg det när uppdraget inte går att klara
      warnHuntImpossible(app.hunt, f.themeEvents, 'theme.huntImpossible');
    },
    facts: { has: () => true, show: showCard },
    async menuLoad() { if (!list) { list = await loadThemes(); keywords = themeKeywords(list); } },
    // Ett tema visas med antal synliga händelser och spann ("12 händelser · 2200 f.Kr.–1989", #398).
    // Teman är en egen ingång högst upp under Alla (#1113), men fortfarande en del av Sök och följ.
    // Sökningen hittar teman på namnet och på nyckelord ur temats egen inledning (#3462); frågan "tema" visar hela gruppen (byTabName).
    menu: () => [{ title: 'Teman', note: `${ui('focus.note.themes')} ${ui('theme.jumpNote')}`, loading: !list, byTabName: true, items: !list ? [] : list.map(th => {
      const evs = visible(th);
      if (!evs.length) return null;
      const to = Math.max(...evs.map(e => e.end));
      return { key: `theme:${th.id}`, label: t(th.name), terms: langs(th.name), keywords: keywords.get(th.id), sub: `${ui('focus.themeCount', { count: evs.length })} · ${formatYearSpan(evs[0].start, to)}`, from: evs[0].start, to };
    }).filter(Boolean) }],
  };
}
