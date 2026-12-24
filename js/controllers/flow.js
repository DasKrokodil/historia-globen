// Flödesmotorn (#399, beslut 2026-12-11, docs/beslut/2026-12-11-flodesmotor-ritvag.md): animerade flöden ritas på en egen liten
// ekvirektangulär flödesbild (js/globe.js, enableFlow), som ensam ritas om och laddas upp medan flödet rör sig. Lagerbilden ritas som
// förut bara vid refresh. Lagren ritar sitt flöde med drawFlow i registret (js/layers/registry.js); i dag bara linjelagret.
//
// Flödet är på för besökare (beslut 2026-12-24, docs/beslut/2026-12-24-flodet-pa-for-besokare-399.md): när Linjer är på och året har en
// etapp med källbelagda siffror i data/routes/ (Manning och Liu 2020) syns prickarna. Flödesbilden och sfären skapas först då. Provläget
//   ?flodesprov=1    byter siffrorna mot provdatan i data/prov/flodesprov.json: påhittade värden, tydligt märkta, för mätningar av tekniken.
//                    Filen är en kopia av tests/fixtures/flodesprov.json som bygget för dev lägger i dist/ (scripts/flodesprov.py, #3868),
//                    aldrig i produktion. Saknas den visas de källbelagda siffrorna.
// Se docs/flodesmotor.md.
//
// Flödets klocka går bara medan uppspelningen spelar, och står still när den är pausad, när Lugn rörelse är vald och när webbläsaren
// säger prefers-reduced-motion (villkor 3 i beslutet). Prickarna ritas då på sina platser utan att röra sig.
import { loadSources } from '../model.js';

export const FLOW_PARAM = 'flodesprov';
export const FLOW_WIDTH_PARAM = 'flodesbredd';
const WIDE = '(min-width: 900px) and (pointer: fine)'; // dator: en större flödesbild, så att prickarna är skarpa. Mobilen har den mindre, som är mätt på telefon
export const FLOW_PROV_URL = 'data/prov/flodesprov.json';

/** Är provläget för flödet påslaget i adressen (?flodesprov=1)? */
export function flowProvOn(search = location.search) {
  return new URLSearchParams(search).get(FLOW_PARAM) === '1';
}

/**
 * Kopplar flödet till klotet, Platt vy och uppspelningen. Returnerar { update() }, som render.js anropar efter varje refresh, och
 * hidden(), som säger om flödet är dolt just nu.
 */
export function createFlow(app, { search = location.search } = {}) {
  const prov = flowProvOn(search);
  const { registry, globe, flatMap, timeline, state } = app;
  const routes = registry.get('routes');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let canvas = null, clock = 0, last = null, raf = 0, frames = 0, particles = 0, paintMs = 0;
  /** Prickarna hör till ett enda år och ligger på hela klotet: de döljs i jämförelsen av två tider och i regionvyn, där linjerna inte ritas. */
  const hidden = () => !!(state.compare || app.region?.globeOpen || (!flatMap.hidden && flatMap.region));
  const flowing = () => !hidden() && registry.flowing();
  const moving = () => timeline.playing && !state.calm && !reduce.matches && flowing();

  /** Flödesbilden, sfären och Platt vys yta skapas första gången ett år har ett flöde, så att andra år inte kostar något. */
  function ensure() {
    if (canvas) return;
    const width = new URLSearchParams(search).get(FLOW_WIDTH_PARAM);
    canvas = globe.enableFlow(width ? Number(width) : matchMedia(WIDE).matches ? 2048 : undefined);
    flatMap.enableFlow(canvas);
    loadSources().then(() => app.refresh()).catch(() => {}); // källänken i teckenförklaringen (#3750)
  }

  function paint() {
    if (!flowing() && !particles) return; // inget att rita och inget att sudda
    ensure();
    const t0 = performance.now();
    const ctx = globe.flowContext(); // tömd
    particles = flowing() ? registry.drawFlow(ctx, canvas.width, canvas.height, state, clock) : 0;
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

  // Med provdatan slås flödet på först när den är laddad, så att källbelagda och påhittade siffror aldrig blandas
  if (prov) {
    fetch(FLOW_PROV_URL)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`${FLOW_PROV_URL}: ${r.status}`))))
      .then(doc => { routes.setFlowOverlay(doc); routes.flowOn = true; app.refresh(); })
      .catch(err => { console.warn('Flödets provdata kunde inte laddas (bara i provläget ?flodesprov=1)', err); routes.flowOn = true; app.refresh(); });
  } else routes.flowOn = true;
  reduce.addEventListener?.('change', update);
  return { update, hidden, get particles() { return particles; }, get clock() { return clock; } };
}
