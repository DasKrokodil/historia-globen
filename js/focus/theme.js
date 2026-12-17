// Fokustypen tema (#398): ett namngivet urval av händelser, valt med en händelselista (data/teman.json).
// Temats linjer (#3465) räknas ur route.event mot temats händelser (js/theme-lines.js); temat visar dem i full styrka och dämpar övriga
// linjer (js/layers/lines.js, emphasis) tills besökaren väljer Visa alla linjer i temakortet.
import { loadThemes, loadRoutes, t, isVisibleReview } from '../model.js';
import { ui } from '../i18n.js';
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
    // Lagren som temat slog på när det började (#3646) står i samma rad, så att en tom glob aldrig är en gåta
    const turnedOn = f.layersOn?.length ? `. ${ui('theme.layersOn', { layers: f.layersOn.join(', ') })}` : '';
    return {
      text: `${events}${linesText}${turnedOn}`,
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
  function openChapter(f, id) {
    const e = f.themeEvents.find(row => row.id === id);
    if (!e || app.state.focus !== f) return;
    app.timeline.pause?.();
    app.timeline.year = Math.round(e.start);
    app.select(e.id, false);
    $('detail').querySelector('h3')?.focus({ preventScroll: true });
  }
  /** Temats introduktionskort (#398), med händelserna i tidsordning. Knappen Fakta i fokusraden öppnar det igen. */
  function showCard(f, contents = true) {
    const currentId = currentEvent(f)?.id ?? null;
    app.store.setSelected(null);
    panel.showSelection({ label: ui('theme.label'), icon: f.theme.icon ?? null, name: f.theme.name, intro: f.theme.intro, notes: [ui('theme.filters')],
      summary: ui('theme.contents', { count: f.themeEvents.length }), currentId, events: f.themeEvents, sources: f.theme.sources, ariaLabel: ui('theme.cardLabel'),
      scope: { ...scopeOf(f), onStart: () => openChapter(f, f.themeEvents[0].id), onToggleLines: () => toggleLines(f),
        book: { page: contents ? 'contents' : 'cover', onSwitch: () => showCard(f, !contents), onEvent: id => openChapter(f, id) } } });
    app.surfaces.closeAll({ narrow: app.narrow.matches });
    $('app').classList.add('has-detail');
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
      return { key: `theme:${th.id}`, icon: th.icon ?? null, label: t(th.name), terms: langs(th.name), keywords: keywords.get(th.id), sub: `${ui('focus.themeCount', { count: evs.length })} · ${formatYearSpan(evs[0].start, to)}`, from: evs[0].start, to };
    }).filter(Boolean) }],
  };
}
