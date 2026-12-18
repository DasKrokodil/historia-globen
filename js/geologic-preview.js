// Den dolda förhandsvisningen av jordens läge (#3778): ?geologi=1 (och valfritt &ma=252) i adressen monterar jordens tidsreglage i
// tidsraden, så att DasKrokodil kan prova segment, tidsrad, steg, uppspelning, fart och kartrad innan jordens läge slås på för
// besökare (GEOLOGIC_ENABLED i js/state.js, #3779). Utan ?geologi=1 händer ingenting här: människans läge är orört, och modulen
// hämtar inte ens tabellerna. Förhandsvisningen är medvetet inte kopplad till adressfältet (hashen skriver fortfarande människans
// vy); den delen byggs när flaggan slås på. Allt annat på sidan (globen, händelserna) är människans läge och ska inte tolkas som
// jordens historia: avstängningarna per funktion är #3779.
import { buildGeologicScale } from './jordens-skala.js';
import { GeologicPlayer } from './jordens-spelare.js';
import { GeologicSlider } from './ui/jordens-reglage.js';
import { GEOLOGIC_MIN_MA, GEOLOGIC_MAX_MA } from './state.js';

const FLAG = /(?:^|[?&])geologi=1(?:&|$)/;
export const DEFAULT_PREVIEW_MA = 66;

/** Ber adressen (location.search) om förhandsvisningen? */
export const geologicPreview = search => FLAG.test(String(search ?? ''));

/** Tiden i förhandsvisningen ur adressen (&ma=252), annars DEFAULT_PREVIEW_MA; alltid ett tal inom domänen. */
export function previewMa(search) {
  const raw = new URLSearchParams(String(search ?? '')).get('ma');
  const n = raw == null || raw.trim() === '' ? NaN : Number(raw);
  return Number.isFinite(n) ? Math.max(GEOLOGIC_MIN_MA, Math.min(GEOLOGIC_MAX_MA, n)) : DEFAULT_PREVIEW_MA;
}

/**
 * Monterar förhandsvisningen. host är tidsraden (footer.timebar), där reglaget hamnar överst och människans reglage döljs med
 * klassen geo-preview på body (css/style.css). load(url) ger JSON; den kan bytas i prov.
 */
export async function mountGeologicPreview({ store, host, body = document.body, search = '', load = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); }) }) {
  const [geologi, kartsteg] = await Promise.all([load('data/geologi.json'), load('data/forntida-kartsteg.json')]);
  const scale = buildGeologicScale(geologi, kartsteg);
  const root = document.createElement('section');
  root.id = 'geo-slider';
  host.prepend(root);
  store.setDomain('geologic', { ma: previewMa(search) });
  const player = new GeologicPlayer(scale, store);
  const slider = new GeologicSlider(root, player, store);
  body.classList.add('geo-preview');
  return { scale, player, slider, root };
}
