// Provläget Relief (#4966, ?prova=relief): dagens skuggade relief som en svag ton över landet i grundkartan. Bilden är samma som i
// lagret "Terräng i dag" (#3020, Natural Earth, public domain). Den ritas bara i människans läge och bara på dagens karta: för
// miljoner år sedan vore dagens berg fel. Platsens karta har egna terrängskivor och berörs inte. Ingen 3D-relief.
import { setLandDecor } from './globe.js';
import { SMALL_GLOBE_TEXTURE } from './texture-size.js';
import { ui } from './i18n.js';
import { provaRad } from './prova.js';

const BILD = 'images/lager/terrang-2026.webp';
const LITEN = 'images/lager/terrang-2026-2048.webp';

/** Får reliefen ritas? Människans läge och dagens karta; båda villkoren, eftersom jordens läge kan börja på dagens kust. */
export function visaRelief(domain, baseIsToday) {
  return domain !== 'geologic' && baseIsToday !== false;
}

/** Bilden för enheten: telefoner och svaga enheter (den mindre globtexturen) får den lilla. */
export function reliefBild(textureWidth) {
  return textureWidth <= SMALL_GLOBE_TEXTURE ? LITEN : BILD;
}

export async function createRelief(app) {
  const { globe, store, state, flatMap } = app;
  const bild = new Image();
  bild.src = reliefBild(globe.baseCanvas.width);
  await bild.decode();

  let pa = true;
  setLandDecor((ctx, W, H, land, widths) => {
    if (pa && !widths.region && visaRelief(state.domain, globe.baseIsToday)) ctx.drawImage(bild, 0, 0, W, H);
  });
  /** Grundkartan ritas om: hela bilden, det skarpa utsnittet och Platt karta. */
  const ritaOm = () => {
    globe.drawBase(globe._land);
    globe.detail?.reset();
    flatMap.regionLayersChanged();
    app.refresh?.();
  };

  // Jämför utan att ladda om: en knapp i raden "Provläge: relief"
  const knapp = document.createElement('button');
  knapp.type = 'button';
  knapp.id = 'prova-relief';
  knapp.className = 'link-btn';
  const mark = () => {
    knapp.textContent = ui(pa ? 'prova.relief.on' : 'prova.relief.off');
    knapp.hidden = state.domain === 'geologic';
  };
  knapp.addEventListener('click', () => { pa = !pa; mark(); ritaOm(); });
  const varning = document.createElement('span');
  varning.className = 'prova-relief-warn';
  varning.textContent = ` ${ui('prova.relief.warn')}`;
  provaRad()?.append(knapp, varning);
  const visa = () => { varning.hidden = state.domain === 'geologic'; };
  store.subscribe(({ type }) => { if (type === 'domain') visa(); });
  visa();

  // Domänbytet ritar om även när grundkartan är densamma (jordens läge kan stå kvar på dagens kust)
  store.subscribe(({ type }) => { if (type === 'domain') { mark(); ritaOm(); } });
  mark();
  ritaOm();
}
