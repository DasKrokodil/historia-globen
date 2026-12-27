// Projektionen för övergången glob ↔ Platt karta (?prova=platt, #3817): en och samma formel för ytan, markörerna, etiketterna och
// bågarna, så att allt ligger kvar på sin plats medan klotet rullas ut. Ren matematik utan three.js och utan sidan, så att den kan
// provas i node. Egen matematik, ingen kod ur andra projekt (docs/granskningar/2026-12-17-kartovergang-3817.md).
// t = 0 är klotet (radie 1) och t = 1 planet, där x är längdgraden och y breddgraden i radianer. Längdgraden räknas från kartans mitt.

export const RAD = Math.PI / 180;
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
/** 0 före a, 1 efter b och mjukt däremellan. */
export const ramp = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
/** Grader till närmaste varv kring noll, −180 till 180. */
export const wrapDeg = d => d - 360 * Math.round(d / 360);

/** Platsen (lon, lat i radianer) på den blandade ytan. lift: höjd över klotet, som försvinner i planet. */
export function point(lon, lat, t, lift = 0) {
  const k = (1 - t) * (1 + lift);
  return [k * Math.cos(lat) * Math.sin(lon) + t * lon, k * Math.sin(lat) + t * lat, k * Math.cos(lat) * Math.cos(lon)];
}

/** Ytans normal i samma punkt (inte normerad): derivatan åt öster kryss derivatan åt norr. kx: öst–västskalan. */
function normal(lon, lat, t, kx) {
  const k = 1 - t, cl = Math.cos(lon), sl = Math.sin(lon), cb = Math.cos(lat), sb = Math.sin(lat);
  const e = [(k * cb * cl + t) * kx, 0, -k * cb * sl], n = [-k * sb * sl * kx, k * cb + t, -k * sb * cl];
  return [e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]];
}

/**
 * Punkten på skärmen: { x, y, depth, facing }. depth är avståndet från kameran längs siktlinjen, facing cosinus för vinkeln mellan ytan
 * och kameran (under 0: baksidan, som täcks av framsidan). view: { w, h, fov (grader), camY, camZ, offX, offY, tilt (radianer), kx },
 * samma värden som three.js-kameran får.
 */
export function project(lon, lat, t, view, lift = 0) {
  const turn = ([x, y, z]) => { const c = Math.cos(view.tilt), s = Math.sin(view.tilt); return [x, y * c - z * s, y * s + z * c]; };
  const [px, py, pz] = point(lon, lat, t, lift);
  const [x, y, z] = turn([px * view.kx, py, pz]);
  const [nx, ny, nz] = turn(normal(lon, lat, t, view.kx));
  const f = focal(view), depth = view.camZ - z;
  const vx = -x, vy = view.camY - y;
  const facing = (nx * vx + ny * vy + nz * depth) / ((Math.hypot(nx, ny, nz) || 1) * (Math.hypot(vx, vy, depth) || 1));
  return { x: view.w / 2 + x * f / depth - view.offX, y: view.h / 2 - (y - view.camY) * f / depth - view.offY, depth, facing };
}

/** Skärmpixlar per världsmått på avståndet 1. */
export const focal = view => view.h / (2 * Math.tan(view.fov * RAD / 2));

/**
 * En båge som n + 1 punkter { lon, lat, lift, flatLon, flatLat } i radianer, med längdgraden räknad från kartans mitt lon0.
 * lon och lat följer storcirkeln, som bågen på klotet (globe.js, _buildArcs). flatLon och flatLat följer den böjda linjen i Platt karta
 * (flatmap.js, _renderArcs); rise är hur långt linjens mitt lyfts där, i radianer på kartan. Längdgraderna är sammanhängande över
 * datumlinjen och kan gå utanför ±π.
 */
export function arcPoints([latA, lonA], [latB, lonB], lon0, rise, n = 96) {
  const vec = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
  const a = vec(latA, lonA), b = vec(latB, lonB);
  const ang = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), sin = Math.sin(ang);
  const from = wrapDeg(lonA - lon0) * RAD, by = wrapDeg(lonB - lonA) * RAD;
  const out = [];
  let prev = from;
  for (let i = 0; i <= n; i++) {
    const s = i / n, ka = sin < 1e-6 ? 1 - s : Math.sin((1 - s) * ang) / sin, kb = sin < 1e-6 ? s : Math.sin(s * ang) / sin;
    const v = a.map((c, j) => c * ka + b[j] * kb), len = Math.hypot(...v) || 1;
    const raw = Math.atan2(v[0], v[2]) - lon0 * RAD;
    const lon = raw + 2 * Math.PI * Math.round((prev - raw) / (2 * Math.PI)); // samma varv som förra punkten
    prev = lon;
    const q = 2 * s * (1 - s); // styrpunktens vikt i en kvadratisk kurva; den ligger mitt emellan ändarna, rise högre upp
    out.push({
      lon, lat: Math.asin(Math.min(1, Math.max(-1, v[1] / len))),
      lift: 0.006 + Math.sin(Math.PI * s) * Math.min(0.16, ang * 0.1),
      flatLon: from + by * s, flatLat: mix(latA, latB, s) * RAD + q * rise,
    });
  }
  return out;
}

/** Bågens punkt i läget t: { x, y, depth, facing, seen }. seen är falskt när punkten ligger utanför kartans kant eller bakom ytan. */
export function arcPoint(p, t, view, turn = 0) {
  const lon = mix(p.lon, p.flatLon, t) + turn * 2 * Math.PI, lat = mix(p.lat, p.flatLat, t);
  const s = project(lon, lat, t, view, p.lift);
  // En upplyft punkt syns en bit förbi klotets kant
  const over = (1 - t) * p.lift;
  return { ...s, seen: Math.abs(lon) <= Math.PI + 1e-9 && s.facing > -Math.sqrt(1 - 1 / (1 + over) ** 2) };
}
