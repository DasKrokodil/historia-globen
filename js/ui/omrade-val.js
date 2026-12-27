// Valet i Lager för de fem uppflyttade områdena (#5127, #5140): figurer, animationer, väsen, musik och relief. På som standard (DasKrokodil
// 2026-12-27: "Alla standard"), av med kryssrutan, sparas till nästa besök. Samma form som raden Rymdobjekt i rörelse (js/rymden.js).
import { ui } from '../i18n.js';

const nyckel = id => `hg-omrade-${id}`;

/**
 * Lägger raden i Lager och ger tillbaka { pa(), ruta }. vid(pa) anropas när valet ändras. Texterna ligger i data/ui:
 * layer.area.<id> och layer.area.<id>Note. En adress med tom lagerlista (`l=`) startar området av, utan att spara valet.
 */
export function omradeVal(app, id, vid = () => {}) {
  let pa = true;
  try { pa = localStorage.getItem(nyckel(id)) !== '0'; } catch { /* utan lagring */ }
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
  return { pa: () => pa, ruta };
}
