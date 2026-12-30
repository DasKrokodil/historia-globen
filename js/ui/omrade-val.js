// Valet i Lager för de uppflyttade områdena (#5127, #5140): figurer, animationer, väsen (och mytologi, #5485), musik och relief. På som standard (DasKrokodil
// 2026-12-27: "Alla standard"), av med kryssrutan, sparas till nästa besök. Samma form som raden Rymdobjekt i rörelse (js/rymden.js).
import { ui } from '../i18n.js';
import { arNyaSidan } from '../prova.js';
import { AV_VID_START_NYA_SIDAN } from '../prova-uppflyttat.js';

const nyckel = id => `hg-omrade-${id}`;

/**
 * Lägger raden i Lager och ger tillbaka { pa(), ruta }. vid(pa) anropas när valet ändras. Texterna ligger i data/ui:
 * layer.area.<id> och layer.area.<id>Note. En adress med tom lagerlista (`l=`) startar området av, utan att spara valet.
 */
export function omradeVal(app, id, vid = () => {}) {
  let pa = !(arNyaSidan && AV_VID_START_NYA_SIDAN.includes(id)); // nya sidan: väsen, mytologi, musik och relief är AV vid start
  try { const s = localStorage.getItem(nyckel(id)); if (s !== null) pa = s !== '0'; } catch { /* utan lagring */ }
  if (new URLSearchParams(location.hash.slice(1)).get('l') === '') pa = false;
  const rad = document.createElement('label');
  rad.className = `layer-row omrade-val omrade-val-${id}`;
  const ruta = document.createElement('input');
  ruta.type = 'checkbox'; ruta.id = `omrade-val-${id}`; ruta.checked = pa;
  const not = document.createElement('span');
  not.className = 'layer-note'; not.textContent = ui(`layer.area.${id}Note`);
  rad.append(ruta, ` ${ui(`layer.area.${id}`)} `, not);
  const meny = app.$('layer-menu'), symboler = app.$('layer-symbols');
  if (symboler?.parentElement === meny) symboler.before(rad); else meny?.append(rad);
  ruta.addEventListener('change', () => {
    pa = ruta.checked;
    try { localStorage.setItem(nyckel(id), pa ? '1' : '0'); } catch { /* utan lagring */ }
    vid(pa);
    app.refresh?.();
  });
  // Ett ämne kan tända området utan att valet sparas (#4572): satt(pa) ändrar bara för stunden, localStorage rörs inte
  const api = { pa: () => pa, ruta, satt: v => { if (v === pa) return; pa = v; ruta.checked = v; vid(v); app.refresh?.(); } };
  (app.omraden ??= new Map()).set(id, api);
  document.dispatchEvent(new CustomEvent('omrade-val-klar', { detail: id }));
  return api;
}
