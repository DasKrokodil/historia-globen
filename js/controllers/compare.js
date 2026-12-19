// Jämför två tider (#248): före och efter på samma glob med ett reglage mellan. Steg 1 (#3484) byggde ritvägen, steg 3 (#3485, beslut
// 2026-12-13: docs/beslut/2026-12-13-jamfor-tva-tider-reglaget.md) lägger på läget, reglaget och knappen.
//
// Med läget på ritas lagren två gånger i varje refresh: först för den andra tiden på den andra bilden (globe.compareCanvas), därefter för
// huvudtiden som vanligt på lagerbilden. Klotet delas av ett klippplan i en lodrät linje på skärmen: till vänster om linjen syns huvudtiden
// ("före"), till höger den andra ("efter"); linjen flyttas med reglaget (globe.setCompareSplit). Att huvudtiden uppdateras sist gör att
// lagrens val (synliga händelser, 3D-markörer, teckenförklaringen, tidslinjens märken) hör till huvudtiden. Den andra tiden är bara en bild:
// 3D-markörerna (händelser, rikenas medaljer) och klick hör till huvudtiden, och den skarpa detaljbilden är av medan läget är på.
// Lager med minne mellan omritningar lägger det per vy (rikeslagret, s.view), och lager med en enda aktiv bildfil eller en delad bild stöds inte
// (noCompare) och slås av medan läget är på; raden i Lager säger det.
//
// Läget heter 'jamfor' i lägeskontraktet (MODE_RULES i js/state.js): det avslutar Fokus och intervallet och stoppas av tur, lektion och jakt.
// Den andra bilden ritas bara om när något i den ändrats (paintKey i js/compare-rules.js): att huvudtiden flyttas, eller att besökaren spelar upp
// tiden, kostar ingen ny uppritning och uppladdning.
//
// Provparametern ?jamfor=<år> i adressen startar läget med den andra tiden (också på stående mobil, #3550), som i steg 1; den ger också proven fästet window.__jamfor.
import { LANG } from '../i18n.js';
import { defaultPair, paintKey } from '../compare-rules.js';
import { clampYear } from '../year-clamp.js';

export const COMPARE_PARAM = 'jamfor';

/** Den andra tiden ur adressen (?jamfor=<år>), som ett heltal, eller null när parametern saknas eller inte är ett årtal. */
export function compareYear(search = location.search) {
  const v = new URLSearchParams(search).get(COMPARE_PARAM);
  if (v === null || !/^-?\d{1,6}$/.test(v.trim())) return null;
  return Number(v);
}

/**
 * Kopplar jämförelsen till klotet. Ingenting skapas på klotet förrän start() anropas (på dator); render.js anropar paint först i varje refresh,
 * före lagrens vanliga update. areaView = zoomnivån för rikenas namn (zoomView) som den är just nu; den andra tidens namn och medaljer placeras
 * utan hänsyn till händelsernas markörer, som hör till huvudtiden.
 * Ger { start, stop, setYear, setSplit, paint, invalidate, blocked, on, active, year, split }.
 */
export function createCompare(app) {
  const { registry, globe, timeline, state, store } = app;
  let canvas = null, year = null, lastKey = null, paintMs = 0, paints = 0;
  const listeners = new Set();
  const emit = type => { for (const fn of [...listeners]) fn({ type, year, split: globe.compareSplit }); };

  /** Tillståndet för den andra tiden: en kopia där alla tidsfält är den andra tiden och view är 'compare'. */
  function stateFor(s, areaView) {
    const span = timeline.windowSpan(year);
    return { ...s, view: 'compare', areaView, year, wholeYear: year, areaYear: year, fine: false, range: null, playing: false,
      window: Math.max(span.before, span.after), windowBefore: span.before, windowAfter: span.after, faded: new Set() };
  }

  /**
   * Varför läget inte får börja just nu, som en nyckel efter 'compare.blocked.': 'narrow' (ett lågt fönster, till exempel en liggande telefon; stående mobil är med sedan #3550, mätt på en iPhone 14 Pro),
   * 'flat' (Platt vy visar inte klotet), 'domain' (jordens läge, #3779) eller 'mode' (en tur, en lektion eller en jakt stoppar det, MODE_RULES). Annars null.
   */
  function blocked() {
    if (canvas) return null;
    if (typeof matchMedia === 'function' && !matchMedia('(min-height: 601px)').matches) return 'narrow'; // en liggande telefon eller ett lågt fönster: för lite plats för reglaget (mobilen stående är med, #3550)
    if (globe._flatView) return 'flat';
    if (store.state?.domain === 'geologic') return 'domain'; // jämförelsen hör till människans år (#3779)
    if (!store.canEnter('jamfor')) return 'mode';
    return null;
  }

  /**
   * Börjar jämförelsen. second: den andra tiden (utan den: tio steg efter huvudtiden, eller före om det inte ryms, defaultPair). Fokus och
   * intervallet avslutas (MODE_RULES) och huvudtidens år står kvar. Ger false när läget inte får börja (blocked()).
   */
  function start({ year: second = null, split = 0.5 } = {}) {
    if (canvas) return true;
    if (blocked()) return false;
    if (!store.enter('jamfor')) return false;
    globe.canvas.addEventListener('webglcontextlost', onLost);
    timeline.pause();
    let y = second;
    if (y === null) {
      const pair = defaultPair(timeline.year, (from, n) => timeline.stepFrom(from, n));
      if (pair.main !== timeline.year) timeline.year = pair.main; // så nära slutet att det inte ryms: huvudtiden flyttas tillbaka
      y = pair.second;
    }
    year = clampYear(Math.round(y), timeline.domain);
    canvas = globe.enableCompare();
    globe.setCompareSplit(split);
    state.compare = { year, split: globe.compareSplit };
    lastKey = null;
    app.applyLayers(); // lager som inte stöds i jämförelsen slås av
    // Provets fäste (bara när provparametern ?jamfor=<år> finns och jämförelsen har börjat, aldrig för besökare): lagerbilderna, appen och en stoppknapp
    if (typeof location !== 'undefined' && compareYear() !== null) window.__jamfor = { app, get a() { return globe.overlayCanvas; }, get b() { return globe.compareCanvas; }, get year() { return year; }, stop };
    app.refresh();
    emit('start');
    return true;
  }

  /** Byter den andra tiden (hela år, inom tidslinjens gränser). */
  function setYear(y) {
    if (!canvas) return;
    const v = clampYear(Math.round(y), timeline.domain);
    if (v === year) return;
    year = v;
    state.compare.year = v;
    app.refresh();
    emit('year');
  }

  /** Flyttar skiljelinjen (andel av bredden). Ritar inte om bilderna: bara klippplanet ändras. */
  function setSplit(fraction) {
    if (!canvas) return;
    state.compare.split = globe.setCompareSplit(fraction);
    emit('split');
  }

  /** Den andra bilden ska ritas om vid nästa refresh (till exempel när platsernas gränser har laddats). */
  const invalidate = () => { lastKey = null; };

  function paint(s, view = null, areaView = null) {
    if (!globe.comparing) return; // läget stängdes
    if (globe._flatView) return; // Platt vy visar inte klotet: den andra bilden ritas om när klotet syns igen
    const key = paintKey(year, s, areaView, [LANG, globe._textureWidth]);
    if (key === lastKey) return; // inget i den andra tiden har ändrats: bilden står kvar (att huvudtiden flyttas räcker inte)
    const t0 = performance.now();
    try {
      const b = stateFor(s, areaView), ctx = globe.compareContext();
      registry.update(b);
      registry.draw(ctx, canvas.width, canvas.height, b, (draw, alpha) => globe.drawFaded(draw, alpha, ctx), view);
      globe.commitCompare();
      lastKey = key;
    } catch (err) { console.error('Jämförelsens andra tid kunde inte ritas', err); } // ett fel här ska inte stoppa huvudvyn
    paintMs += performance.now() - t0; paints++;
    // Renderingsstatus för proven och mätningen: den andra tiden, bildens storlek, antal ritningar och sammanlagd tid i ms
    globe.canvas.dataset.compare = `${year},${canvas.width}x${canvas.height},${paints},${paintMs.toFixed(1)}`;
  }

  /** Stänger bilden och ger tillbaka minnet; klotet ritas som förut. Läget i lägeskontraktet avslutas av den som anropar (stop) eller av store.enter. */
  function close({ redraw = true } = {}) {
    if (!canvas) return;
    globe.canvas.removeEventListener('webglcontextlost', onLost);
    canvas = null; year = null; lastKey = null;
    state.compare = null;
    app.applyLayers();
    globe.disableCompare();
    delete globe.canvas.dataset.compare;
    emit('stop');
    if (redraw) app.refresh();
  }

  /**
   * Skyddet för telefoner med lite grafikminne (#3550): den andra bilden är en extra stor textur, och tar grafikminnet slut förlorar webbläsaren
   * grafikkontexten. Då lämnas jämförelsen (klotet ritas som vanligt av three.js när kontexten kommer tillbaka) och bar.js berättar varför.
   */
  function onLost() {
    stop();
    emit('lost');
  }

  /** Lämnar jämförelsen (knappen Lämna jämförelsen, Escape). */
  function stop() {
    store.leave(['jamfor']);
    close();
  }
  // Fokus, en tur eller ett intervall som börjar avslutar jämförelsen och ritar själva om (MODE_RULES)
  store.onExit('jamfor', () => close({ redraw: false }));

  const api = {
    start, stop, setYear, setSplit, paint, invalidate, blocked,
    get active() { return !!canvas; },
    get year() { return year; },
    get split() { return globe.compareSplit; },
    /** fn({ type: 'start' | 'year' | 'split' | 'stop' | 'lost', year, split }) efter varje ändring. Ger en funktion som avslutar prenumerationen. */
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  return api;
}
