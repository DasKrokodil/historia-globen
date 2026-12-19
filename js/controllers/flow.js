// Flödesmotorn (#399, beslut 2026-12-11, docs/beslut/2026-12-11-flodesmotor-ritvag.md): animerade flöden ritas på en egen liten
// ekvirektangulär flödesbild (js/globe.js, enableFlow), som ensam ritas om och laddas upp medan flödet rör sig. Lagerbilden ritas som
// förut bara vid refresh. Lagren ritar sitt flöde med drawFlow i registret (js/layers/registry.js); i dag bara linjelagret.
//
// Flödet är AV för besökare. Det finns inga källbelagda siffror för hur många människor som fördes längs varje väg och period, och
// inga påhittade siffror får ligga i data/. Därför slås flödet bara på med provparametern ?flodesprov=1 i adressen, och då med
// provdatan i data/prov/flodesprov.json: syntetiska värden, tydligt märkta, som appen inte läser annars. Filen är en kopia av
// tests/fixtures/flodesprov.json som bygget för dev lägger i dist/ (scripts/flodesprov.py, #3868) och som aldrig publiceras i
// produktion; lokalt serveras den ur källträdet av tests, som stubbar sökvägen. Utan parametern skapas ingenting: ingen flödesbild, ingen sfär, ingen hämtning. Se
// docs/flodesmotor.md.
//
// Flödets klocka går bara medan uppspelningen spelar, och står still när den är pausad, när Lugn rörelse är vald och när webbläsaren
// säger prefers-reduced-motion (villkor 3 i beslutet). Prickarna ritas då på sina platser utan att röra sig.
import { loadSources } from '../model.js';

export const FLOW_PARAM = 'flodesprov';
export const FLOW_WIDTH_PARAM = 'flodesbredd';
export const FLOW_PROV_URL = 'data/prov/flodesprov.json';
// Flödesbildens bredd (#4124, B): på 1024 blev prickarna suddiga när bilden sträcktes över klotet. Smal skärm och pekskärm får 1536 × 768
// (cirka 4,7 MB), bred skärm 2048 × 1024 (cirka 8 MB); mobilens egen klotbild är också 2048 × 1024 (#1421). &flodesbredd=<bredd> styr för hand.
export const FLOW_WIDTH_NARROW = 1536;
export const FLOW_WIDTH_WIDE = 2048;
export function defaultFlowWidth({ narrow = innerWidth <= 760, coarse = matchMedia('(pointer: coarse)').matches } = {}) {
  return narrow || coarse ? FLOW_WIDTH_NARROW : FLOW_WIDTH_WIDE;
}

/** Är provläget för flödet påslaget i adressen (?flodesprov=1)? */
export function flowProvOn(search = location.search) {
  return new URLSearchParams(search).get(FLOW_PARAM) === '1';
}

/**
 * Kopplar flödet till klotet, Platt vy och uppspelningen. Returnerar null utan provparametern (då görs ingenting alls), annars
 * { update() }, som render.js anropar efter varje refresh.
 */
export function createFlow(app, { search = location.search } = {}) {
  if (!flowProvOn(search)) return null;
  const { registry, globe, flatMap, timeline, state } = app;
  const routes = registry.get('routes');
  const width = new URLSearchParams(search).get(FLOW_WIDTH_PARAM);
  const canvas = globe.enableFlow(width ? Number(width) : defaultFlowWidth());
  flatMap.enableFlow(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let clock = 0, last = null, raf = 0, frames = 0, particles = 0, paintMs = 0;
  const moving = () => timeline.playing && !state.calm && !reduce.matches && registry.flowing();

  function paint() {
    const t0 = performance.now();
    particles = registry.drawFlow(globe.flowContext(), canvas.width, canvas.height, state, clock);
    globe.commitFlow(particles > 0);
    flatMap.drawFlow(particles > 0);
    paintMs += performance.now() - t0;
    // Renderingsstatus för proven och mätningen (docs/granskningar/2026-12-11-flodesmotor-matning.md): prickar, bildrutor med rörelse,
    // klockan i sekunder, bildens storlek och sammanlagd tid i ms för att rita flödet (utan uppladdningen, som sker när klotet ritas)
    globe.canvas.dataset.flow = `${particles},${frames},${clock.toFixed(3)},${canvas.width}x${canvas.height},${paintMs.toFixed(1)}`;
  }

  function tick(now) {
    raf = 0;
    if (!moving()) { last = null; return; }
    if (last !== null) clock += Math.min(0.1, (now - last) / 1000); // en lång paus i fliken ger inget hopp
    last = now; frames++;
    paint();
    raf = requestAnimationFrame(tick);
  }

  function update() {
    paint();
    if (moving() && !raf) raf = requestAnimationFrame(tick);
  }

  routes.flowOn = true;
  // Källorna i teckenförklaringen (#3750) kommer ur källregistret; det laddas bara i provläget och teckenförklaringen ritas om när det finns
  loadSources().then(() => app.refresh()).catch(err => console.warn('Källregistret kunde inte laddas för flödets teckenförklaring', err));
  fetch(FLOW_PROV_URL)
    .then(r => (r.ok ? r.json() : Promise.reject(new Error(`${FLOW_PROV_URL}: ${r.status}`))))
    .then(prov => { routes.setFlowOverlay(prov); app.refresh(); })
    .catch(err => console.warn('Flödets provdata kunde inte laddas (bara i provläget ?flodesprov=1)', err));
  reduce.addEventListener?.('change', update);
  return { update, get particles() { return particles; }, get clock() { return clock; } };
}
