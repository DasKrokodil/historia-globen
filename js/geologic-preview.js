// Den dolda förhandsvisningen av jordens läge (#3778): ?geologi=1 (och valfritt &ma=252) i adressen monterar jordens tidsreglage i
// tidsraden, så att DasKrokodil kan prova segment, tidsrad, steg, uppspelning, fart och kartrad innan jordens läge slås på för
// besökare (GEOLOGIC_ENABLED i js/state.js, #3779). Utan ?geologi=1 händer ingenting här: människans läge är orört, och modulen
// hämtar inte ens tabellerna. Förhandsvisningen är medvetet inte kopplad till adressfältet (hashen skriver fortfarande människans
// vy); den delen byggs när flaggan slås på. Allt annat på sidan (globen, händelserna) är människans läge och ska inte tolkas som
// jordens historia: avstängningarna per funktion är #3779.
import { buildGeologicScale } from './jordens-skala.js';
import { GeologicPlayer } from './jordens-spelare.js';
import { GeologicSlider } from './ui/jordens-reglage.js';
import { mountModeSwitch } from './ui/mode-switch.js';
import { GEOLOGIC_MIN_MA, GEOLOGIC_MAX_MA, geologicPreview as inPreview, geologicMa } from './state.js';

export const DEFAULT_PREVIEW_MA = 66;

/** Ber adressen (location.search) om förhandsvisningen? */
export const geologicPreview = inPreview;

/** Tiden i förhandsvisningen ur adressen (&ma=252), annars DEFAULT_PREVIEW_MA; alltid ett tal inom domänen. */
export function previewMa(search) {
  const raw = new URLSearchParams(String(search ?? '')).get('ma');
  const n = raw == null || raw.trim() === '' ? NaN : Number(raw);
  return Number.isFinite(n) ? Math.max(GEOLOGIC_MIN_MA, Math.min(GEOLOGIC_MAX_MA, n)) : DEFAULT_PREVIEW_MA;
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
export async function mountGeologicPreview({ store, host, masthead = document.querySelector('.masthead'), onSwitch, body = document.body, search = '', load = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); }) }) {
  const [geologi, kartsteg] = await Promise.all([load('data/geologi.json'), load('data/forntida-kartsteg.json')]);
  const scale = buildGeologicScale(geologi, kartsteg);
  const root = document.createElement('section');
  root.id = 'geo-slider';
  host.prepend(root);
  // Förhandsvisningen startar i människans läge (#1517); lägesväxlaren byter. Bara en länk med &ma= eller #d=geologic startar i jordens.
  if (store.state.domain !== 'geologic' && startsInGeologic(search)) store.setDomain('geologic', { ma: previewMa(search) });
  else if (store.state.domain === 'geologic' && geologicMa(store.state.ma) == null) store.setDomain('geologic', { ma: previewMa(search) });
  const player = new GeologicPlayer(scale, store);
  const slider = new GeologicSlider(root, player, store, { bigHost: masthead });
  const modeSwitch = masthead ? mountModeSwitch({ store, host: masthead, startMa: previewMa(search), onSwitch }) : null;
  const show = () => { const on = store.state.domain === 'geologic'; body.classList.toggle('geo-preview', on); root.hidden = !on; if (!on) player.pause(); };
  store.subscribe(({ type }) => { if (type === 'domain') show(); });
  show();
  return { scale, player, slider, root, modeSwitch };
}
