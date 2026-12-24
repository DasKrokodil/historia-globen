// Den dolda förhandsvisningen av jordens läge (#3778): ?geologi=1 (och valfritt &ma=252) i adressen monterar jordens tidsreglage i
// tidsraden, så att DasKrokodil kan prova segment, tidsrad, steg, uppspelning, fart och kartrad innan jordens läge slås på för
// besökare (GEOLOGIC_ENABLED i js/state.js, #3779). Utan ?geologi=1 händer ingenting här: människans läge är orört, och modulen
// hämtar inte ens tabellerna. Förhandsvisningen är medvetet inte kopplad till adressfältet (hashen skriver fortfarande människans
// vy); den delen byggs när flaggan slås på. Allt annat på sidan (globen, händelserna) är människans läge och ska inte tolkas som
// jordens historia: avstängningarna per funktion är #3779.
import { buildGeologicScale } from './jordens-skala.js';
import { GeologicPlayer } from './jordens-spelare.js';
import { GeologicSlider } from './ui/jordens-reglage.js';
import { EarthTour } from './ui/jordens-tur.js';
import { mountModeSwitch } from './ui/mode-switch.js';
import { GEOLOGIC_MIN_MA, GEOLOGIC_MAX_MA, geologicPreview as inPreview, geologicMa } from './state.js';

export const DEFAULT_PREVIEW_MA = 66;
// Provläget ?prova=jorden (#397): start på kartsteget 250 miljoner år, i nivån Fanerozoikum och med lugn fart, så att Spela upp visar hur
// kontinenterna flyttar sig därifrån till i dag. En adress som redan har en vy (hashen) gäller före starttiden.
export const PROVA_START = { ma: 250, view: 'phanerozoic', speed: 10, lat: 5, lon: 15 }; // lat och lon: mitt över landmassan i kartsteget
// Turerna i jordens läge (#1520, #4702, #4732), i den ordning startknapparna står
const EARTH_TOURS = ['pangea', 'dinosaurernas-tid', 'fjaderdinosaurierna', 'rekordjattarna', 'bergskedjorna'];
const START_HASH = globalThis.location?.hash ?? ''; // läses när modulen laddas: sidan skriver själv en hash strax efter starten

/** Ber adressen (location.search) om förhandsvisningen? */
export const geologicPreview = inPreview;

/** Tiden i förhandsvisningen ur adressen (&ma=252), annars DEFAULT_PREVIEW_MA; alltid ett tal inom domänen. */
export function previewMa(search, fallback = DEFAULT_PREVIEW_MA) {
  const raw = new URLSearchParams(String(search ?? '')).get('ma');
  const n = raw == null || raw.trim() === '' ? NaN : Number(raw);
  return Number.isFinite(n) ? Math.max(GEOLOGIC_MIN_MA, Math.min(GEOLOGIC_MAX_MA, n)) : fallback;
}

/** Startar förhandsvisningen i jordens läge? Ja när frågesträngen har en tid (&ma=252); annars står den i människans läge tills växlaren används. */
export function startsInGeologic(search) {
  const raw = new URLSearchParams(String(search ?? '')).get('ma');
  return raw != null && raw.trim() !== '' && Number.isFinite(Number(raw));
}

/**
 * Monterar förhandsvisningen. host är tidsraden (footer.timebar), där reglaget hamnar överst och människans reglage döljs med
 * klassen geo-preview på body (css/style.css). load(url) ger JSON; den kan bytas i prov.
 *
 * Adressen (#3778): en länk med #d=geologic&ma=252 har redan satt domänen och tiden när den här körs (controllers/address.js), och då
 * står tiden kvar; annars får förhandsvisningen sin tid ur &ma= i frågesträngen. Reglaget visas bara medan domänen är jordens: ett
 * Bakåt till en länk i människans läge döljer det (klassen på body), och Framåt visar det igen.
 */
export async function mountGeologicPreview({ store, host, app = null, prova = false, openSources = null, startHash = START_HASH, masthead = document.querySelector('.masthead'), onSwitch, body = document.body, search = '', load = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); }) }) {
  const [geologi, kartsteg, turord, ord, ...turer] = await Promise.all([load('data/geologi.json'), load('data/forntida-kartsteg.json'),
    ...(prova ? [load('data/turer/index.json'), load('data/geologi-forklaringar.json'), ...EARTH_TOURS.map(id => load(`data/turer/jordens/${id}.json`))] : [])]);
  const scale = buildGeologicScale(geologi, kartsteg);
  const root = document.createElement('section');
  root.id = 'geo-slider';
  host.prepend(root);
  // Förhandsvisningen startar i människans läge (#1517); lägesväxlaren byter. Bara en länk med &ma= eller #d=geologic startar i jordens.
  const first = prova && startHash.length < 2; // provläget utan vy i adressen: rakt in i jordens läge
  const startMa = previewMa(search, prova ? PROVA_START.ma : DEFAULT_PREVIEW_MA);
  if (store.state.domain !== 'geologic' && (first || startsInGeologic(search))) store.setDomain('geologic', { ma: startMa });
  else if (store.state.domain === 'geologic' && geologicMa(store.state.ma) == null) store.setDomain('geologic', { ma: startMa });
  const player = new GeologicPlayer(scale, store);
  const slider = new GeologicSlider(root, player, store, { bigHost: masthead, compact: prova, words: ord ? { words: ord.units, version: geologi.table.version, openSources } : null });
  if (prova) { player.setSpeed(PROVA_START.speed); slider.setView(PROVA_START.view); }
  if (app) { app.onBaseShown = shown => slider.setBase(shown); slider.setBase(app.baseShown ?? null); }
  const modeSwitch = masthead ? mountModeSwitch({ store, host: masthead, startMa, onSwitch }) : null;
  const show = () => { const on = store.state.domain === 'geologic'; body.classList.toggle('geo-preview', on); root.hidden = !on; if (!on) player.pause(); };
  store.subscribe(({ type }) => { if (type === 'domain') show(); });
  show();
  if (prova) app?.globe?.canvas.addEventListener('hg:base', e => slider.addSwap(e.detail.frame)); // mätningen #1521
  const fit = prova && app?.globe ? fitGlobe({ app, store, root, masthead, first }) : null;
  // Turerna (#1520, #4702): startknapparna står i reglagets rad, och kortet ersätter reglaget medan en tur pågår
  // Dinosauriefigurerna (#4709) hämtas bara när det finns ett klot att ställa dem på
  const figures = prova && app?.globe ? (await import('./jordens-figurer.js')).createJordensFigurer(app.globe, () => app.globe.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) : null;
  // Bergskedjorna (#4720) reser sig med tiden i turen Bergskedjorna
  const ranges = figures ? (await import('./jordens-bergskedjor.js')).createBergskedjor(app.globe, () => app.globe.calm || matchMedia('(prefers-reduced-motion: reduce)').matches, (await load('data/jordens-bergskedjor.json')).items, () => player.ma) : null;
  const tours = turer.map(tour => new EarthTour({ tour, labels: turord.labels, root, host: slider.tourHost, player, store, globe: app?.globe, figures, ranges, openSources, onShow: () => fit?.() }));
  return { scale, player, slider, root, modeSwitch, tours };
}

/**
 * Lägger globen i ytan ovanför jordens reglage (provläget, #397): lyft när panelen ändrar höjd, och vid starten en zoom så att hela klotet
 * syns och en kamera mitt över Pangea. I smal skärm börjar ytan under avläsningen i huvudet. I människans läge återställs lyftet.
 */
function fitGlobe({ app, store, root, masthead, first }) {
  const { globe } = app;
  const area = () => {
    const bottom = root.getBoundingClientRect().top;
    const top = app.narrow.matches ? Math.max(0, masthead?.getBoundingClientRect().bottom ?? 0) : 0;
    return { top, bottom, h: Math.max(120, bottom - top) };
  };
  const lift = () => {
    if (store.state.domain !== 'geologic') return;
    const a = area();
    globe.setViewLift(Math.max(0, globe.centerY() - (a.top + a.bottom) / 2));
  };
  new ResizeObserver(lift).observe(root);
  store.subscribe(({ type }) => { if (type === 'domain') { if (store.state.domain === 'geologic') lift(); else globe.setViewLift(0); } });
  lift();
  const zoom = () => globe.setZoom(Math.min(1, area().h / (globe.canvas.clientHeight * 0.87))); // hela klotet ryms i den fria ytan
  if (first) {
    globe.flyTo(PROVA_START.lat, PROVA_START.lon, 0);
    zoom();
  }
  return zoom; // turen (#1520) anpassar globen när kortet öppnas och stängs
}
