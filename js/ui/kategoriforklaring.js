// Teckenförklaring för kategorierna (#4362, docs/beslut/2026-12-22-teckenforklaring-4362.md): ett rutnät i Hjälp, under Markörer, klungor
// och religioner, med varje kategori som en färgprick (eller dess form, CAT_SHAPE), symbolen (CAT_ICON) och namnet.
// Rutnätet byggs ur CATEGORIES, CAT_ICON och CAT_SHAPE i js/model.js och har ingen egen data: en kategori som läggs till eller tas bort
// syns eller försvinner här utan att något annat ändras. En kategori som saknar symbol visar bara pricken eller formen och namnet.
import { CATEGORIES, CAT_ICON, CAT_SHAPE, t } from '../model.js';

/** Raderna i teckenförklaringen, i kategoriernas fasta ordning. `icon` och `shape` är null när kategorin saknar symbol eller form. */
export function legendRows(categories = CATEGORIES, icons = CAT_ICON, shapes = CAT_SHAPE) {
  return categories.map(c => ({ id: c.id, name: t(c.name), color: c.color, icon: icons[c.id] ?? null, shape: shapes[c.id] ?? null }));
}

/**
 * Fyller `list` (en ul) med en ruta per kategori. Namnet är texten som skärmläsaren läser; pricken, formen och symbolen är dekor (aria-hidden),
 * så att inget bärs av bara färg eller bild. Rutan för en kategori utan symbol har en tom plats i symbolkolumnen, så att namnen står i rad.
 */
export function renderCategoryLegend(list, rows = legendRows()) {
  const doc = list.ownerDocument;
  list.replaceChildren(...rows.map(r => {
    const li = doc.createElement('li');
    li.dataset.legendCat = r.id;
    const dot = doc.createElement('span');
    dot.className = 'dot'; dot.setAttribute('aria-hidden', 'true');
    if (r.shape) dot.dataset.shape = r.shape;
    dot.style.setProperty('--dot', r.color); dot.style.background = r.color;
    const sym = doc.createElement('span');
    sym.className = 'cat-sym'; sym.setAttribute('aria-hidden', 'true');
    if (r.icon) {
      const img = doc.createElement('img');
      img.src = `img/icons/${r.icon}.svg`; img.alt = ''; img.width = img.height = 14;
      sym.append(img);
    } else sym.dataset.none = '';
    const name = doc.createElement('span');
    name.className = 'cat-name'; name.textContent = r.name;
    li.append(dot, sym, name);
    return li;
  }));
  return list;
}
