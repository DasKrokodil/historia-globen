// Lagertyp "linje" med rörelse över tid (beslut 2, #38): vägar och resor ur data/routes/.
// Varje lager har samma gränssnitt: update(state) och drawOverlay(ctx, W, H).
//
// En resa (kind "voyage") består av etapper (legs) med tid (from, to i decimalår) och en väg (path,
// [lon, lat]). Etapper som är avslutade ritas hela, den pågående ritas fram till platsen som svarar mot
// året (räknat längs vägens längd mellan from och to) med ett skepp (en prick) där, och senare etapper
// ritas inte. Går flera etapper samtidigt får var och en ett skepp. När resan är slut syns den svagt lika länge som händelserna (timeline.windowYears), sedan
// försvinner den. En handelsväg (kind "trade") syns som en dämpad linje medan året ligger inom etappens
// from–to, plus samma fönster. Osäkra etapper (uncertain) ritas streckade.
//
// I upptäcktsvyn (#101, shipStyle = 'ship') ritas skeppen som små segelskepp i stället för prickar, vända
// åt det håll (väst eller öst) som etappen går just där. reached() ger de delar av alla vägar som har ritats
// fram till ett år, för dimman i upptäcktsvyn (layers/discovery.js).
//
// Allt ritas på den platta lagerbilden (beslut 1), så Platt vy visar samma sak. Långa sträckor följer
// storcirklar (punkter läggs in längs vägen), och linjer över datumlinjen ritas en bildbredd åt andra
// hållet också, så att de fortsätter på andra sidan bilden.
import { CAT, edtfHasDays, edtfSpan, isVisibleReview, loadRoutes, stopDate, t } from '../model.js';
import { Z } from './registry.js';
import { ui } from '../i18n.js';
import { spanOf } from '../layer-coverage.js';

/**
 * Lagrets post i registret (#338). Vägarnas filer laddas efter starten, och lagret ritas om när de har kommit.
 * I upptäcktsvyn (#101) ritas skeppen som segelskepp i stället för prickar.
 */
export function entry({ refresh }) {
  const layer = new LinesLayer();
  // PROV (#2604): ?flow=N slår på N partiklar längs slavhandelns vägar; globalThis.__flow styr provet från mätskriptet
  const n = Number(new URLSearchParams(globalThis.location?.search ?? '').get('flow'));
  layer.flow.count = Number.isFinite(n) ? n : 0;
  globalThis.__flow = { layer, refresh };
  loadRoutes().then(list => { layer.setRoutes(list); refresh(); });
  return {
    id: 'routes', name: ui('layer.routes'), group: 'movement', menu: { on: true, note: ui('layer.routesNote') }, layer, z: Z.routes,
    enabled: s => s.focus?.type === 'route' || s.layers.routes,
    apply: s => { layer.shipStyle = s.on.discovery ? 'ship' : 'dot'; layer.onlyRoute = s.focusRoute?.id ?? null; },
    animating: () => layer.flowAnimating(), // PROV (#2604): partiklar kräver ny lagerbild varje bildruta
    update: s => layer.update({ year: s.year, fine: s.fine, window: s.window, windowBefore: s.windowBefore, windowAfter: s.windowAfter, filters: s.filters }),
    coverage: s => ({ year: s.year, span: layer.coverage() }), // vägarna finns från första etappens början till sista slutet (#1960)
    marks: s => layer.marks(s),
    drawOverlay: (ctx, W, H) => layer.drawOverlay(ctx, W, H),
  };
}

const RAD = Math.PI / 180;
const STEP_DEG = 2;       // längre sträckor än så delas upp längs storcirkeln
const HIT_DEG = 1.5;      // klick så här nära en synlig linje (i grader) träffar den
const FADED = 0.4;        // genomskinlighet för en resa som är slut
const TRADE = 0.6;        // handelsvägarnas dämpade färg

/** De redan källbelagda stoppen används både av Fokus-pauser och tidslinjemärken (#376, #378). */
export function routeStops(route) {
  return route.legs.flatMap(leg => (leg.places ?? []).filter(place => place.stop).map(place => {
    const iso = place.date ?? place.edtf ?? '';
    const day = /^-?\d{4}-\d{2}-\d{2}$/.test(iso);
    let at = day ? edtfSpan({ edtf: iso, start: route.start, end: route.end })[0]
      : /^-?\d{4}$/.test(iso) ? Number(iso) : leg.from;
    if (!edtfHasDays(route.edtf)) at = Math.floor(at);
    const date = stopDate(place);
    return { place, at, day, date, key: `${route.id}:${iso}:${t(place.name)}` };
  })).sort((a, b) => a.at - b.at);
}

const toVec = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const toLonLat = ([x, y, z]) => [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));

/** Punkt på storcirkeln mellan a och b (vektorer), andelen f. */
function slerp(a, b, d, f) {
  if (d < 1e-9) return a;
  const s = Math.sin(d), ka = Math.sin((1 - f) * d) / s, kb = Math.sin(f * d) / s;
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
}

/**
 * Förbereder en etapps väg: punkter längs storcirklar (högst STEP_DEG mellan två punkter) och
 * sträckans längd fram till varje punkt (i radianer), så att en andel av etappen kan ritas.
 */
function prepare(path) {
  const pts = [path[0]], cum = [0];
  for (let i = 1; i < path.length; i++) {
    const a = toVec(path[i - 1]), b = toVec(path[i]), d = angle(a, b);
    const n = Math.max(1, Math.ceil(d / RAD / STEP_DEG));
    for (let j = 1; j <= n; j++) {
      pts.push(j === n ? path[i] : toLonLat(slerp(a, b, d, j / n)));
      cum.push(cum.at(-1) + d / n);
    }
  }
  return { pts, cum, length: cum.at(-1) };
}

/** Vägen fram till andelen f av etappens längd: punkterna och platsen där den slutar. */
function partial(prep, f) {
  if (f >= 1) return { pts: prep.pts, at: prep.pts.at(-1) };
  const target = Math.max(0, f) * prep.length;
  let i = 1;
  while (i < prep.cum.length - 1 && prep.cum[i] < target) i++;
  const a = prep.pts[i - 1], b = prep.pts[i], seg = prep.cum[i] - prep.cum[i - 1];
  const g = seg > 0 ? (target - prep.cum[i - 1]) / seg : 1;
  const va = toVec(a), vb = toVec(b);
  const at = toLonLat(slerp(va, vb, angle(va, vb), g));
  return { pts: [...prep.pts.slice(0, i), at], at };
}

/** Longituder utan hopp över datumlinjen: varje punkt hamnar inom 180 grader från den förra. */
function unwrap(pts) {
  const out = [];
  let prev = null;
  for (const [lon, lat] of pts) {
    const l = prev === null ? lon : lon - 360 * Math.round((lon - prev) / 360);
    out.push([l, lat]); prev = l;
  }
  return out;
}

/** Väst (-1) eller öst (1): hållet från punkten a till b, räknat den kortaste vägen runt jorden. */
function dirOf(a, b) {
  const d = b[0] - a[0];
  return d - 360 * Math.round(d / 360) < 0 ? -1 : 1;
}

/**
 * Ritar en linje (punkter i [lon, lat]) på en platt bild W × H med draw(ctx) för varje kopia: linjer över
 * datumlinjen ritas en bildbredd åt andra hållet också, så att de fortsätter på andra sidan bilden.
 */
export function traceWrapped(ctx, pts, W, H, draw) {
  const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
  const line = unwrap(pts).map(xy);
  const xs = line.map(([x]) => x), shifts = [0];
  if (Math.min(...xs) < 0) shifts.push(W);
  if (Math.max(...xs) > W) shifts.push(-W);
  for (const dx of shifts) {
    ctx.beginPath();
    line.forEach(([x, y], i) => i ? ctx.lineTo(x + dx, y) : ctx.moveTo(x + dx, y));
    draw(ctx);
  }
}

/**
 * Ett litet segelskepp sett från sidan (#101), en egen enkel siluett: skrov i kategorins färg, två master
 * med råsegel i pergament och en vimpel. s = skalan (cirka 1 = 24 px brett), dir = -1 vänd mot väst.
 */
function drawShip(ctx, x, y, s, dir, col, ink, sail) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir * s, s);
  ctx.lineJoin = 'round'; ctx.lineWidth = 1.6; ctx.strokeStyle = ink;
  // Skrovet: hög akter till vänster, för till höger (vänds med dir)
  ctx.beginPath();
  ctx.moveTo(-12, -3); ctx.lineTo(-9, 5); ctx.quadraticCurveTo(0, 8, 9, 5); ctx.lineTo(13, -1); ctx.lineTo(4, 0); ctx.lineTo(-6, 0); ctx.lineTo(-7, -3);
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  // Master
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-2, -19); ctx.moveTo(6, 0); ctx.lineTo(6, -14); ctx.stroke();
  // Råsegel, lätt bukiga
  ctx.fillStyle = sail;
  for (const [mx, top, h, w] of [[-2, -18, 14, 6.5], [6, -13, 10, 5]]) {
    ctx.beginPath();
    ctx.moveTo(mx - w, top); ctx.lineTo(mx + w, top);
    ctx.quadraticCurveTo(mx + w + 2, top + h / 2, mx + w, top + h);
    ctx.lineTo(mx - w, top + h);
    ctx.quadraticCurveTo(mx - w + 2, top + h / 2, mx - w, top);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Vimpel i kategorins färg
  ctx.beginPath(); ctx.moveTo(-2, -19); ctx.lineTo(5, -21); ctx.lineTo(-2, -23); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

/** Avstånd i grader (longitud skalad med cos(lat)) från punkten p till sträckan a–b, nära p. */
export function segDist(p, a, b) {
  const near = q => [q[0] - 360 * Math.round((q[0] - p[0]) / 360), q[1]];
  const k = Math.cos(p[1] * RAD);
  const [ax, ay] = near(a), bx0 = near(b);
  const bx = bx0[0] - 360 * Math.round((bx0[0] - ax) / 360), by = bx0[1];
  const px = p[0] * k, py = p[1], x1 = ax * k, x2 = bx * k;
  const dx = x2 - x1, dy = by - ay, len = dx * dx + dy * dy;
  const t = len > 0 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - (x1 + t * dx), py - (ay + t * dy));
}

export class LinesLayer {
  constructor(routes = []) {
    this.enabled = true;
    this.shipStyle = 'dot'; // 'ship' i upptäcktsvyn (#101)
    this.onlyRoute = null;  // resan i Fokus (#376)
    this.flow = { count: 0, force: false, seed: 1, period: 14, size: 6, built: null, frames: 0, ms: 0 }; // PROV (#2604)
    this.active = []; // [{ route, alpha, legs: [{ leg, pts, dashed }], ships: [[lon, lat, dir], ...] }]
    this.setRoutes(routes);
  }

  /** Vägarna ur loadRoutes() i model.js. Etapper utan väg hoppas över. */
  setRoutes(routes) {
    this.routes = routes.map(route => {
      const legs = (route.legs ?? [])
        .filter(l => Array.isArray(l.path) && l.path.length >= 2 && Number.isFinite(l.from) && Number.isFinite(l.to))
        .sort((a, b) => a.from - b.from)
        .map(leg => ({ leg, prep: prepare(leg.path) }));
      return { route, legs };
    }).filter(r => r.legs.length);
  }

  /** Var vägarna finns i tiden: etappernas tidigaste from till senaste to bland vägarna som syns (spanOf, #1960). Null innan de har laddats. */
  coverage() {
    return spanOf(this.routes.filter(({ route }) => isVisibleReview(route.review)).flatMap(({ legs }) => legs.map(({ leg }) => ({ from: leg.from, to: leg.to }))));
  }

  /** Resor får streck vid start/slut; i resefokus blir källbelagda stopp prickar. */
  marks({ filters, focusRoute, focus }) {
    const colorOf = route => CAT[route.category]?.color ?? '#fff';
    if (focus?.type === 'route' && focusRoute) return routeStops(focusRoute).map(stop => ({
      type: 'route-stop', at: stop.at, color: colorOf(focusRoute),
      label: `${t(focusRoute.title)} · ${t(stop.place.name)} · ${stop.date}`,
    }));
    if (focus || !this.enabled) return [];
    return this.routes.flatMap(({ route }) => route.kind === 'voyage' && isVisibleReview(route.review) && filters.has(route.category) ? [
      { type: 'route', at: route.start, color: colorOf(route), label: `${t(route.title)} börjar` },
      { type: 'route', at: route.end, color: colorOf(route), label: `${t(route.title)} slutar` },
    ] : []);
  }

  /**
   * state: year (i fokusläget för korta krig ett decimaltal), fine (true när året är ett decimaltal),
   * window (timeline.windowYears), filters (kategorierna som syns). Utanför fokusläget är året ett heltal;
   * vägarna ritas då som de låg vid årets slut, så att en resa som började under året syns samma år.
   */
  update({ year, fine = false, window = 0, windowBefore = window, windowAfter = window, filters = null }) {
    this.active = [];
    if (!this.enabled) return this.active;
    const now = fine ? year : Math.floor(year) + 0.999;
    for (const { route, legs } of this.routes) {
      if (this.onlyRoute && route.id !== this.onlyRoute) continue;
      if (!isVisibleReview(route.review) || (filters && !filters.has(route.category))) continue;
      if (route.kind === 'trade') {
        const shown = legs.filter(({ leg }) => now >= leg.from - windowAfter && year <= leg.to + windowBefore)
          .map(({ leg, prep }) => ({ leg, pts: prep.pts, dashed: !!leg.uncertain }));
        if (shown.length) this.active.push({ route, alpha: TRADE, legs: shown, ships: [], trade: true });
        continue;
      }
      const first = legs[0].leg.from, last = Math.max(...legs.map(l => l.leg.to));
      if (now < first || year > last + windowBefore) continue;
      // Etapper kan gå samtidigt (till exempel när en flotta delas): varje pågående etapp får ett skepp.
      // Pågår ingen etapp (resan ligger i hamn mellan två etapper) står skeppet där den senaste etappen slutade.
      const shown = [], moving = [];
      let latest = -Infinity, docked = [];
      for (const { leg, prep } of legs) {
        if (leg.from > now) break;
        if (leg.to <= now) {
          shown.push({ leg, pts: prep.pts, dashed: !!leg.uncertain });
          if (leg.to > latest) { latest = leg.to; docked = []; }
          if (leg.to === latest) docked.push([...prep.pts.at(-1), dirOf(prep.pts.at(-2), prep.pts.at(-1))]);
          continue;
        }
        const p = partial(prep, (now - leg.from) / (leg.to - leg.from));
        shown.push({ leg, pts: p.pts, dashed: !!leg.uncertain, current: true });
        moving.push([...p.at, dirOf(p.pts.at(-2) ?? p.at, p.at)]);
      }
      const ended = now >= last;
      this.active.push({ route, alpha: ended ? FADED : 1, legs: shown, ships: ended ? [] : moving.length ? moving : docked });
    }
    return this.active;
  }

  /**
   * De delar av alla vägar (resor och handelsvägar som visas, oavsett kategorifilter och om lagret är på)
   * som har ritats fram till året: listor med punkter [lon, lat]. Det som en gång har ritats ingår även när
   * resan har bleknat bort. Används av dimman i upptäcktsvyn (#101).
   */
  reached({ year, fine = false }) {
    const now = fine ? year : Math.floor(year) + 0.999, out = [];
    for (const { route, legs } of this.routes) {
      if (!isVisibleReview(route.review)) continue;
      for (const { leg, prep } of legs) {
        if (leg.from > now) continue;
        out.push(route.kind === 'trade' || leg.to <= now ? prep.pts : partial(prep, (now - leg.from) / (leg.to - leg.from)).pts);
      }
    }
    return out;
  }

  // ---------- PROV (#2604): partiklar längs slavhandelns vägar, ritade på lagerbilden ----------
  /** Ritas bara för vägar vars id börjar på "slavhandel" och som syns just nu. Tabell per etapp: 512 punkter i bildens enhetsmått. */
  _flowTables() {
    const key = this.active.map(a => a.route.id).join('|');
    if (this.flow.built?.key === key) return this.flow.built;
    const tables = [];
    for (const { route, legs } of this.active) {
      if (!route.id.startsWith('slavhandel')) continue;
      for (const { pts } of legs) {
        const line = unwrap(pts).map(([lon, lat]) => [(lon + 180) / 360, (90 - lat) / 180]);
        const cum = [0];
        for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
        const len = cum.at(-1), N = 512, xs = new Float32Array(N), ys = new Float32Array(N);
        let j = 1;
        for (let i = 0; i < N; i++) {
          const d = len * i / (N - 1);
          while (j < cum.length - 1 && cum[j] < d) j++;
          const f = cum[j] > cum[j - 1] ? (d - cum[j - 1]) / (cum[j] - cum[j - 1]) : 1;
          xs[i] = line[j - 1][0] + (line[j][0] - line[j - 1][0]) * f; ys[i] = line[j - 1][1] + (line[j][1] - line[j - 1][1]) * f;
        }
        tables.push({ xs, ys, len });
      }
    }
    const total = tables.reduce((a, t) => a + t.len, 0) || 1;
    this.flow.built = { key, tables, total };
    return this.flow.built;
  }

  flowAnimating() { return (this.flow.count > 0 || this.flow.force) && this.enabled && this.active.some(a => a.route.id.startsWith('slavhandel')); }

  _drawFlow(ctx, W, H) {
    const f = this.flow, t0 = performance.now(), { tables, total } = this._flowTables();
    if (!tables.length || f.count <= 0) { f.frames++; return; }
    const k = W / 2048, size = f.size * k, now = t0 / 1000;
    ctx.save();
    ctx.globalAlpha = 0.95; ctx.fillStyle = '#ffc857';
    let seed = f.seed >>> 0;
    const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let x = seed; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
    ctx.beginPath();
    for (const tb of tables) {
      const n = Math.round(f.count * tb.len / total);
      for (let i = 0; i < n; i++) {
        const u = (rnd() + now / f.period * (0.7 + 0.6 * rnd())) % 1, idx = (u * 511) | 0;
        let x = tb.xs[idx] * W; const y = tb.ys[idx] * H;
        x = ((x % W) + W) % W;
        ctx.rect(x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.fill();
    ctx.restore();
    f.frames++; f.ms += performance.now() - t0;
  }

  drawOverlay(ctx, W, H) {
    if (!this.enabled || !this.active.length) return;
    const k = W / 2048; // samma mått som krigsområdena och händelsernas sken
    const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const { route, alpha, legs, ships, trade } of this.active) {
      const col = CAT[route.category]?.color ?? '#f1dfb4';
      for (const { pts, dashed } of legs) {
        const line = unwrap(pts).map(xy);
        const xs = line.map(([x]) => x), shifts = [0];
        if (Math.min(...xs) < 0) shifts.push(W);
        if (Math.max(...xs) > W) shifts.push(-W);
        for (const dx of shifts) {
          ctx.beginPath();
          line.forEach(([x, y], i) => i ? ctx.lineTo(x + dx, y) : ctx.moveTo(x + dx, y));
          // Mörk kant under linjen, så att den syns mot både land och hav
          ctx.setLineDash(dashed ? [9 * k, 6 * k] : []);
          ctx.globalAlpha = alpha * 0.7; ctx.strokeStyle = '#0b1219'; ctx.lineWidth = (trade ? 4 : 5.6) * k; ctx.stroke();
          ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = (trade ? 2 : 3) * k; ctx.stroke();
        }
      }
      // Skeppet: en prick i kategorins färg med mässingsring där resan är just nu, eller ett segelskepp i upptäcktsvyn
      for (const ship of ships) {
        const [x, y] = xy(ship);
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        if (this.shipStyle === 'ship') {
          const r = 16 * k;
          for (const dx of x < r ? [0, W] : x > W - r ? [0, -W] : [0]) drawShip(ctx, x + dx, y - 2 * k, 1.15 * k, ship[2] ?? 1, col, '#0b1219', '#f1dfb4');
          continue;
        }
        for (const dx of x < 8 * k ? [0, W] : x > W - 8 * k ? [0, -W] : [0]) {
          ctx.beginPath(); ctx.arc(x + dx, y, 6 * k, 0, Math.PI * 2);
          ctx.fillStyle = col; ctx.fill();
          ctx.lineWidth = 2 * k; ctx.strokeStyle = '#d6b06a'; ctx.stroke();
          ctx.beginPath(); ctx.arc(x + dx, y, 8 * k, 0, Math.PI * 2);
          ctx.lineWidth = 1.2 * k; ctx.strokeStyle = '#0b1219'; ctx.stroke();
        }
      }
    }
    ctx.restore();
    this._drawFlow(ctx, W, H);
  }

  /** Vägen under en punkt (lon, lat), inom HIT_DEG grader från en synlig linje: { route, leg } eller null. */
  hitTest(lon, lat, tol = HIT_DEG) {
    let best = null, bestD = tol;
    for (const { route, legs } of this.active) {
      for (const { leg, pts } of legs) {
        for (let i = 1; i < pts.length; i++) {
          const d = segDist([lon, lat], pts[i - 1], pts[i]);
          if (d <= bestD) { bestD = d; best = { route, leg }; }
        }
      }
    }
    return best;
  }
}
