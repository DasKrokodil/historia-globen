// Den växlande grundkartan (#1420, del av #397): vilken kartbotten globen ritar för ett år. Ren logik utan DOM, så att node-testerna
// kan läsa den (tests/base-map.test.mjs). Laddningen och bytet står i js/layers/basemap.js.
//
// En grundkarta är en rad med kind "grund" i data/bildlager.json vars skivor är vektorer (format "vektor", samma filform som
// data/land.json: width, height och en färdigprojicerad path i 4096 × 2048) och saknar bounds. Skivor med bounds är regionala
// och hör till platsens karta (groundRows i layers/images.js). Raden måste ha label (märkningen) och domains: en grundkarta
// byter bara kartan i de tidsdomäner som raden listar (beslut 2026-11-13: inte i människans historia, där används lager,
// #1096). Utan domains gäller raden aldrig, så en rad som glömt fältet kan inte byta kartan i människans läge av misstag.
import { appliesIn, DEFAULT_DOMAIN } from './state.js';
import { sliceAt } from './layers/images.js';
import { t } from './model.js';
import { MAP_OLDER_LIMIT_MA } from './jordens-skala.js';

/** Raderna som kan byta hela grundkartan: kind "grund" med label, domains och minst en vektorskiva utan bounds som inte är utkast. */
export function baseRows(doc) {
  return (doc?.layers ?? [])
    .filter(row => row.kind === 'grund' && row.label && Array.isArray(row.domains) && row.domains.length)
    .map(row => ({ ...row, slices: (row.slices ?? []).filter(x => x.format === 'vektor' && !x.bounds && x.review !== 'draft' && x.file) }))
    .filter(row => row.slices.length);
}

/**
 * Skivan för en tid i jordens läge (#51): den som ligger närmast i källans egna steg, och vid lika avstånd den yngre (samma regel som
 * mapStepAt i js/jordens-skala.js). Inget räknas fram mellan stegen; skivans rubrik säger vilket steg som visas. En tid äldre än
 * den äldsta skivan plus MAP_OLDER_LIMIT_MA har ingen karta (null).
 */
export function nearestSlice(slices, ma) {
  if (typeof ma !== 'number' || !Number.isFinite(ma)) return null;
  const end = x => x.to ?? x.from;
  const off = x => (ma < x.from ? x.from - ma : Math.max(0, ma - end(x)));
  if (ma > Math.max(...slices.map(end)) + MAP_OLDER_LIMIT_MA) return null;
  return slices.reduce((a, b) => (off(b) < off(a) || (off(b) === off(a) && b.from < a.from) ? b : a));
}

/**
 * Raden och skivan som gäller året i domänen, eller null när kartan är dagens. Den första raden i filens ordning vars skiva täcker
 * året vinner. I jordens läge är tiden miljoner år före nutid, och den närmaste skivan gäller (nearestSlice). Bara rader som listar domänen kommer ifråga (appliesIn läser row.domains).
 */
export function baseSliceAt(rows, year, domain = DEFAULT_DOMAIN) {
  for (const row of rows) {
    if (!appliesIn(row, domain)) continue;
    const slice = domain === 'geologic' ? nearestSlice(row.slices, year) : sliceAt(row.slices, year);
    if (slice) return { row, slice };
  }
  return null;
}

/**
 * Märkningen som alltid står i teckenförklaringen när grundkartan inte är dagens: radens label som rubrik, skivans rubrik och
 * osäkerhet (caveat) som text, källorna ur källregistret när det är laddat och licensen som kredit. Samma form som en bildnot
 * (imageNotes i layers/images.js), så teckenförklaringen och affischen ritar den som de ritar en bildnot.
 */
export function baseNote({ row, slice }, srcById = {}) {
  return {
    id: row.id,
    title: t(row.label),
    text: [slice.title ? t(slice.title) : '', slice.caveat ? t(slice.caveat) : ''].filter(Boolean).join(' · '),
    credit: slice.license,
    keys: (row.keys ?? []).map(k => ({ swatch: k.swatch, text: t(k.text) })),
    sources: (slice.sources ?? []).map(id => srcById[id]).filter(Boolean).map(src => ({ title: src.title, url: src.url })),
  };
}
