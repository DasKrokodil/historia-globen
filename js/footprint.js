// Händelsens yta (#3461, beslut 2026-12-12, docs/beslut/2026-12-12-footprint-pa-handelse.md): det valfria fältet `footprint`
// är en GeoJSON-`Polygon` ([longitud, latitud]) för en händelse vars verkliga utbredning är en yta, till exempel skuggbandet vid
// en total solförmörkelse. Händelselagret (js/layers/events.js) ritar ytan när händelsens markör syns och året ligger inom
// händelsen. Här finns de rena delarna, utan beroenden på webbläsaren (testas i tests/footprint.test.mjs): kontrollen av fältet
// (samma regler som footprint_problems i tools/dela_data.py och scripts/validate-site.py) och träffen för ett klick.

/** Minsta antal positioner i ringen: tre olika punkter och den första igen, som stänger ringen. */
export const MIN_POSITIONS = 4;

const isNum = v => typeof v === 'number' && Number.isFinite(v);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Korsar sträckorna p1–p2 och p3–p4 varandra (äkta korsning, inte en delad ändpunkt)? */
function crosses(p1, p2, p3, p4) {
  const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

/**
 * Vad som är fel med en `footprint` (tom lista = rätt). Bara `Polygon` med en enda ring (inga hål) stöds. Ringen är sluten (första
 * och sista positionen lika), har minst MIN_POSITIONS positioner och tre olika punkter, longitud −180–180 och latitud −90–90, korsar
 * inte sig själv och korsar inte datumgränsen: en sträcka som hoppar mer än 180 grader i longitud avvisas (en yta över ±180 delas
 * inte i den här versionen).
 */
export function footprintProblems(fp) {
  if (!fp || typeof fp !== 'object' || Array.isArray(fp)) return ['footprint ska vara ett objekt'];
  if (fp.type !== 'Polygon') return [`footprint: bara type "Polygon" stöds, inte ${JSON.stringify(fp.type)}`];
  const c = fp.coordinates;
  if (!Array.isArray(c) || c.length !== 1) return ['footprint: coordinates ska vara en lista med exakt en ring (hål stöds inte)'];
  const ring = c[0];
  if (!Array.isArray(ring)) return ['footprint: ringen ska vara en lista med positioner'];
  if (ring.length < MIN_POSITIONS) return [`footprint: ringen har ${ring.length} positioner, minst ${MIN_POSITIONS} krävs`];
  const bad = ring.findIndex(p => !Array.isArray(p) || p.length !== 2 || !isNum(p[0]) || !isNum(p[1]));
  if (bad >= 0) return [`footprint: position ${bad} ska vara [longitud, latitud] med två tal`];
  const out = [];
  ring.forEach(([lon, lat], i) => {
    if (lon < -180 || lon > 180) out.push(`footprint: position ${i} har longitud ${lon} utanför −180–180`);
    if (lat < -90 || lat > 90) out.push(`footprint: position ${i} har latitud ${lat} utanför −90–90`);
  });
  if (out.length) return out;
  if (!same(ring[0], ring.at(-1))) return ['footprint: ringen är inte sluten (första och sista positionen ska vara lika)'];
  if (new Set(ring.slice(0, -1).map(p => `${p[0]},${p[1]}`)).size < 3) return ['footprint: ringen behöver minst tre olika punkter'];
  for (let i = 1; i < ring.length; i++) {
    if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) return [`footprint: sträckan före position ${i} korsar datumgränsen (stöds inte)`];
  }
  const n = ring.length - 1;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue; // första och sista sträckan möts i startpunkten
      if (crosses(ring[i], ring[i + 1], ring[j], ring[j + 1])) return [`footprint: ringen korsar sig själv (sträckorna ${i} och ${j})`];
    }
  }
  return [];
}

/** Ringens ram [väst, syd, öst, nord], för en snabb kontroll före den fulla träffen. */
export function footprintBox(fp) {
  const ring = fp.coordinates[0];
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const [lon, lat] of ring) { w = Math.min(w, lon); e = Math.max(e, lon); s = Math.min(s, lat); n = Math.max(n, lat); }
  return [w, s, e, n];
}

/** Ligger punkten (lon, lat) i ytan? Jämn–udda-regeln i longitud och latitud; box = footprintBox(fp) om den redan är räknad. */
export function inFootprint(fp, lon, lat, box = footprintBox(fp)) {
  if (!(lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3])) return false;
  const ring = fp.coordinates[0];
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
