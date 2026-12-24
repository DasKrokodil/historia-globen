// Flödesmotorn (#399, beslut 2026-12-11, docs/beslut/2026-12-11-flodesmotor-ritvag.md): animerade flöden ritas på en egen liten
// ekvirektangulär flödesbild (js/globe.js, enableFlow), som ensam ritas om och laddas upp medan flödet rör sig. Lagerbilden ritas som
// förut bara vid refresh. Lagren ritar sitt flöde med drawFlow i registret (js/layers/registry.js); i dag bara linjelagret.
//
// Flödet är AV för besökare tills DasKrokodil har sett det. Två provlägen finns, båda bara i bygget för dev:
//   ?prova=flode     de källbelagda siffrorna i data/routes/ (Manning och Liu 2020), alltså det besökarna ska få se
//   ?flodesprov=1    provdatan i data/prov/flodesprov.json: påhittade värden, tydligt märkta, för mätningar av tekniken. Filen är en kopia
//                    av tests/fixtures/flodesprov.json som bygget för dev lägger i dist/ (scripts/flodesprov.py, #3868), aldrig i produktion.
// Utan dem skapas ingenting: ingen flödesbild, ingen sfär, ingen hämtning. Med dem skapas flödesbilden först när ett år har ett flöde.
// Se docs/flodesmotor.md.
//
// Flödets klocka går bara medan uppspelningen spelar, och står still när den är pausad, när Lugn rörelse är vald och när webbläsaren
// säger prefers-reduced-motion (villkor 3 i beslutet). Prickarna ritas då på sina platser utan att röra sig.
import { loadSources } from '../model.js';
import { isProva } from '../prova.js';

export const FLOW_PARAM = 'flodesprov';
export const FLOW_WIDTH_PARAM = 'flodesbredd';
const WIDE = '(min-width: 900px) and (pointer: fine)'; // dator: en större flödesbild, så att prickarna är skarpa. Mobilen har den mindre, som är mätt på telefon
export const FLOW_PROV_URL = 'data/prov/flodesprov.json';

/** Är provläget för flödet påslaget i adressen (?flodesprov=1)? */
export function flowProvOn(search = location.search) {
  return new URLSearchParams(search).get(FLOW_PARAM) === '1';
}

/**
 * Kopplar flödet till klotet, Platt vy och uppspelningen. Returnerar null när flödet är av (då görs ingenting alls), annars
 * { update() }, som render.js anropar efter varje refresh. on = visa de källbelagda siffrorna.
 */
export function createFlow(app, { search = location.search, on = isProva('flode') } = {}) {
  const prov = flowProvOn(search);
  if (!prov && !on) return null;
  const { registry, globe, flatMap, timeline, state } = app;
  const routes = registry.get('routes');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let canvas = null, clock = 0, last = null, raf = 0, frames = 0, particles = 0, paintMs = 0;
  const moving = () => timeline.playing && !state.calm && !reduce.matches && registry.flowing();

  /** Flödesbilden, sfären och Platt vys yta skapas första gången ett år har ett flöde, så att andra år inte kostar något. */
  function ensure() {
    if (canvas) return;
    const width = new URLSearchParams(search).get(FLOW_WIDTH_PARAM);
    canvas = globe.enableFlow(width ? Number(width) : matchMedia(WIDE).matches ? 2048 : undefined);
    flatMap.enableFlow(canvas);
    loadSources().then(() => app.refresh()).catch(() => {}); // källänken i teckenförklaringen (#3750)
  }

  function paint() {
    if (!registry.flowing() && !particles) return; // inget att rita och inget att sudda
    ensure();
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

  // Med provdatan slås flödet på först när den är laddad, så att källbelagda och påhittade siffror aldrig blandas
  if (prov) {
    fetch(FLOW_PROV_URL)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`${FLOW_PROV_URL}: ${r.status}`))))
      .then(doc => { routes.setFlowOverlay(doc); routes.flowOn = true; app.refresh(); })
      .catch(err => console.warn('Flödets provdata kunde inte laddas (bara i provläget ?flodesprov=1)', err));
  } else routes.flowOn = true;
  reduce.addEventListener?.('change', update);
  return { update, get particles() { return particles; }, get clock() { return clock; } };
}
