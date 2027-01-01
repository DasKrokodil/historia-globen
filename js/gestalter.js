// Gudar och gestalter (#5598, docs/beslut/2026-12-31-gudar-och-gestalter-5598.md): korten att läsa i listan över mytologierna. Namnen ligger i
// data/prova-vasen.json (intros[].characters), så att listan och Sök har dem direkt; texterna i data/gestalter/<mytologi>.json hämtas när ett kort öppnas.
import { normalize } from './search-index.js';

/**
 * Alla gestalter i mytologiernas ordning: först de med 3D-figur (beings), sedan de som bara är text.
 * Ger { key, id, myt, name, who, being }. who är platsen för en gestalt med figur (den har ingen who-rad).
 * En rad med hidden: true (#5722) visas inte, men raden och kortets text ligger kvar i data.
 */
export function gestaltPoster(intros, beings) {
  const figur = new Map(beings.map(b => [b.id, b]));
  return intros.flatMap(i => [
    ...i.beings.filter(id => figur.has(id)).map(id => ({ key: `${i.id}/${id}`, id, myt: i.id, name: figur.get(id).name, who: figur.get(id).place, being: true })),
    ...(i.characters ?? []).filter(c => !c.hidden).map(c => ({ key: `${i.id}/${c.id}`, id: c.id, myt: i.id, name: c.name, who: c.who, being: false })),
  ]);
}

/** Gestalterna där varje ord i frågan finns i namnet eller i raden om vem det är, på något av språken. Träff i namnet står först. */
export function traffar(poster, fraga) {
  const ord = normalize(fraga).split(' ').filter(Boolean);
  if (!ord.length) return [];
  const text = v => ` ${normalize(Object.values(v).join(' '))}`;
  return poster.map((g, i) => {
    const namn = text(g.name), allt = namn + text(g.who);
    return { g, i, vikt: ord.every(o => namn.includes(` ${o}`)) ? 0 : ord.every(o => allt.includes(` ${o}`)) ? 1 : 2 };
  }).filter(o => o.vikt < 2).sort((a, b) => a.vikt - b.vikt || a.i - b.i).map(o => o.g);
}

const filer = new Map(); // mytologi → löfte om Map(id → kortets texter); en misslyckad hämtning sparas inte
export function lasGestalter(myt) {
  if (!filer.has(myt)) {
    filer.set(myt, fetch(`data/gestalter/${encodeURIComponent(myt)}.json`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(doc => new Map(doc.characters.map(c => [c.id, c])))
      .catch(err => { filer.delete(myt); throw err; }));
  }
  return filer.get(myt);
}
