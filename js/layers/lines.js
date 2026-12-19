// Lagertyp "linje" med rörelse över tid (beslut 2, #38): vägar och resor ur data/routes/.
// Varje lager har samma gränssnitt: update(state) och drawOverlay(ctx, W, H).
//
// En resa (kind "voyage") består av etapper (legs) med tid (from, to i decimalår) och en väg (path,
// [lon, lat]). Etapper som är avslutade ritas hela, den pågående ritas fram till platsen som svarar mot
// året (räknat längs vägens längd mellan from och to) med ett skepp (en prick) där, och senare etapper
// ritas inte. Går flera etapper samtidigt får var och en ett skepp. När resan är slut syns den svagt lika länge som händelserna (timeline.windowYears), sedan
// försvinner den. En handelsväg (kind "trade") syns som en dämpad linje medan året ligger inom etappens
// from–to, plus fönstret efter slutet (windowBefore); före starten ritas den aldrig (#3463, beslut i #3460). Osäkra etapper
// (uncertain) ritas streckade.
//
// I upptäcktsvyn (#101, shipStyle = 'ship') ritas skeppen som små segelskepp i stället för prickar, vända
// åt det håll (väst eller öst) som etappen går just där. reached() ger de delar av alla vägar som har ritats
// fram till ett år, för dimman i upptäcktsvyn (layers/discovery.js).
//
// Resetecken (#1576, #2600, beslut 2026-12-18): där etappen har ett källbelagt färdsätt (mode, i dag bara "ship", #2598) ritas färdsättets
// tecken, en liten båt, i stället för pricken; utan mode ritas den neutrala pricken. Tecknet ligger på vägens framryckning och står alltså
// stilla när tiden står stilla och vid etappens slut; det rör sig bara med tidsreglaget, så Lugn rörelse och prefers-reduced-motion berörs inte.
//
// Allt ritas på den platta lagerbilden (beslut 1), så Platt vy visar samma sak. Långa sträckor följer
// storcirklar (punkter läggs in längs vägen), och linjer över datumlinjen ritas en bildbredd åt andra
// hållet också, så att de fortsätter på andra sidan bilden.
//
// Flödet (flödesmotorn, #399, beslut 2026-12-11): etapper med fältet flow (perioder med ett antal människor) och vägar med flowUnit
// (människor per prick) får prickar som rör sig längs etappen. Prickarna ritas inte på lagerbilden utan på flödesbilden, en egen
// liten ekvirektangulär bild (drawFlow, js/globe.js och js/ui/flatmap.js), så att bara den ritas om medan flödet rör sig. Antalet
// prickar kommer ur datan, aldrig ur koden. Flödet är av (flowOn) tills det slås på; i dag bara i provläget ?flodesprov=1
// (js/controllers/flow.js, docs/flodesmotor.md), eftersom det inte finns några källbelagda siffror än.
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
  loadRoutes().then(list => { layer.setRoutes(list); refresh(); });
  return {
    id: 'routes', name: ui('layer.routes'), group: 'movement', menu: { on: true, note: ui('layer.routesNote') }, layer, z: Z.routes,
    enabled: s => s.focus?.type === 'route' || s.layers.routes,
    // Ett tema som visar bara sina linjer (#3465): f.routeIds är temats linjer och f.linesOnly om de andra ska dämpas
    apply: s => { layer.shipStyle = s.on.discovery ? 'ship' : 'dot'; layer.onlyRoute = s.focusRoute?.id ?? null; layer.emphasis = s.focus?.linesOnly && s.focus.routeIds?.size ? s.focus.routeIds : null; },
    update: s => layer.update({ year: s.year, fine: s.fine, window: s.window, windowBefore: s.windowBefore, filters: s.filters }),
    coverage: s => ({ year: s.year, span: layer.coverage() }), // vägarna finns från första etappens början till sista slutet (#1960)
    marks: s => layer.marks(s),
    drawOverlay: (ctx, W, H) => layer.drawOverlay(ctx, W, H),
    // Flödesbilden (#399): prickarna längs etapperna med flöde, t = flödets klocka i sekunder (står still vid paus)
    drawFlow: (ctx, W, H, t) => layer.drawFlow(ctx, W, H, t),
    flowing: () => layer.flowCount() > 0,
    legend: () => layer.flowLegend(),
  };
}

const RAD = Math.PI / 180;
const STEP_DEG = 2;       // längre sträckor än så delas upp längs storcirkeln
const HIT_DEG = 1.5;      // klick så här nära en synlig linje (i grader) träffar den
const FADED = 0.4;        // genomskinlighet för en resa som är slut
const TRADE = 0.6;        // handelsvägarnas dämpade färg
const DIM = 0.28;         // en linje utanför betoningen (emphasis, #3465): ungefär en fjärdedel av sin vanliga styrka
const FLOW_DEG_PER_S = 4; // flödets fart längs etappen, i grader (storcirkel) per sekund medan uppspelningen går
const FLOW_JITTER = 2.2;  // prickarna sprids så här många bildpunkter (på en 1024-bild) åt sidan, så att flödet blir ett band och inte ett pärlband
const FLOW_DOT = 1.15;    // prickens radie i bildpunkter på en 1024-bild (#4124: en liten, skarp cirkel i stället för en fyrkant som flyter ihop med grannarna)
const FLOW_RIM = 0.4;     // tunn mörk kant runt pricken, samma enhet
const FLOW_DOT_ALPHA = 0.7; // genomskinlighet: täta band blir ljusare där prickar ligger över varandra, så att tätheten syns
const FLOW_BATCH = 1500;  // över så här många prickar ritas de i ett svep (utan genomskinlig ackumulering) för att hålla ritningstiden nere i mobil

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

/**
 * Färdsättets tecken (#2600) för en etapp med belagd sjöfärd: en båt (silhuetten "Båt B" ur förslagen i #2597), pergament med mörk kant, så att den syns
 * mot både hav och land. s = skalan (1 = 24 enheter bred). Ritas i samma färger som resten av lagret; inga bilder hämtas.
 */
let boat = null; // Path2D skapas första gången tecknet ritas (modulen läses också där Path2D saknas, till exempel i prov)
function drawBoatSign(ctx, x, y, s, ink, fill) {
  const BOAT = boat ??= new Path2D('M3 17h18l-3 4H6zm8-14v12H4zm2 0 7 12h-7z');
  ctx.save();
  ctx.translate(x - 12 * s, y - 12 * s); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineWidth = 3.8; ctx.strokeStyle = ink; ctx.fillStyle = ink;
  ctx.stroke(BOAT); ctx.fill(BOAT);
  ctx.fillStyle = fill; ctx.fill(BOAT);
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

/** Etappens väg för flödet (#399): punkterna utan hopp över datumlinjen och andelen av längden fram till varje punkt. */
function flowTrack(prep) {
  const pts = unwrap(prep.pts), len = prep.length || 1;
  return { lon: Float64Array.from(pts, p => p[0]), lat: Float64Array.from(pts, p => p[1]), at: Float64Array.from(prep.cum, c => c / len), length: prep.length };
}

/** Platsen [lon, lat] vid andelen f (0–1) av etappen, rakt mellan de två närmaste punkterna (de ligger högst STEP_DEG isär). */
function along(track, f) {
  const at = track.at;
  let lo = 0, hi = at.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at[mid] <= f) lo = mid; else hi = mid; }
  const seg = at[hi] - at[lo], g = seg > 0 ? (f - at[lo]) / seg : 0;
  return [track.lon[lo] + (track.lon[hi] - track.lon[lo]) * g, track.lat[lo] + (track.lat[hi] - track.lat[lo]) * g];
}

/** Ett fast tal mellan 0 och 1 för prick nummer i, så att prickarna ligger lite oregelbundet men lika varje bildruta. */
function hash(i) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export class LinesLayer {
  constructor(routes = []) {
    this.enabled = true;
    this.shipStyle = 'dot'; // 'ship' i upptäcktsvyn (#101)
    this.onlyRoute = null;  // resan i Fokus (#376)
    this.emphasis = null;   // Set med linje-id:n som ritas i full styrka medan övriga dämpas (#3465), eller null: alla i full styrka
    this.active = []; // [{ route, alpha, legs: [{ leg, pts, dashed }], ships: [[lon, lat, dir, mode], ...] }]
    this.flowOn = false; // flödet (#399) ritas bara när det är påslaget (i dag bara i provläget)
    this.flow = [];      // [{ route, track, count, unit }]: etapperna med prickar i året, från update
    this.setRoutes(routes);
  }

  /** Vägarna ur loadRoutes() i model.js. Etapper utan väg hoppas över. */
  setRoutes(routes) {
    this._routeList = routes;
    const over = this.flowOverlay?.routes ?? {};
    this.routes = routes.map(route => {
      const own = over[route.id];
      const legs = (route.legs ?? [])
        .map((leg, index) => ({ leg, index }))
        .filter(({ leg: l }) => Array.isArray(l.path) && l.path.length >= 2 && Number.isFinite(l.from) && Number.isFinite(l.to))
        .sort((a, b) => a.leg.from - b.leg.from)
        // Flödet (#399): etappens flow, eller provdatans perioder för etappen (nyckeln är etappens plats i legs, räknat från 0)
        .map(({ leg, index }) => ({ leg, prep: prepare(leg.path), flow: this.flowOverlay ? (own?.[index] ?? null) : (leg.flow ?? null) }));
      const flowUnit = own ? this.flowOverlay.perParticle : route.flowUnit;
      return { route, legs, flowUnit };
    }).filter(r => r.legs.length);
  }

  /**
   * Provdata för flödet (#399), som läggs ovanpå vägarna utan att ändra dem: { perParticle, routes: { <väg-id>: { <etappens index>:
   * [{ from, to, people }] } } }. Används bara i provläget (js/controllers/flow.js); datan står i docs/flodesmotor.md.
   */
  setFlowOverlay(overlay) {
    this.flowOverlay = overlay;
    if (this._routeList) this.setRoutes(this._routeList);
  }

  /** Vägarna (de som syns enligt granskningsstatus) som hör till händelsen via fältet event (#3463). */
  routesFor(eventId) {
    return this.routes.filter(({ route }) => route.event === eventId && isVisibleReview(route.review)).map(({ route }) => route);
  }

  /** Ritas vägen just nu (året, kategorin och lagret tillåter det)? */
  isActive(route) { return this.active.some(a => a.route === route); }

  /**
   * Linjens mitt (#3463): punkten halvvägs längs den del av vägen som ritas just nu (etapperna i tidsordning, den pågående etappen fram
   * till skeppet), så att namnet och kameran hamnar på det som syns. Ger { at: [lon, lat], leg } med etappen som mitten ligger på, eller
   * null om vägen inte ritas. En handelslinje ritas hel, så dess mitt beror bara på vägen; en resa får sin mitt flyttad medan den pågår.
   */
  midOf(route) {
    if (this._mids?.has(route)) return this._mids.get(route);
    const item = this.active.find(a => a.route === route);
    let mid = null;
    if (item) {
      const segs = [];
      let total = 0;
      for (const { leg, pts } of item.legs) for (let i = 1; i < pts.length; i++) {
        const a = toVec(pts[i - 1]), b = toVec(pts[i]), d = angle(a, b);
        segs.push({ leg, a, b, d }); total += d;
      }
      let left = total / 2;
      for (const { leg, a, b, d } of segs) {
        if (left <= d || leg === segs.at(-1).leg && left <= d + 1e-9) { mid = { at: toLonLat(slerp(a, b, d, d > 0 ? left / d : 0)), leg }; break; }
        left -= d;
      }
      mid ??= segs.length ? { at: toLonLat(segs.at(-1).b), leg: segs.at(-1).leg } : null;
    }
    (this._mids ??= new Map()).set(route, mid); // tömd i update(): mitten räknas om när året eller lagren ändras
    return mid;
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
  update({ year, fine = false, window = 0, windowBefore = window, filters = null }) {
    this.active = [];
    this._mids = null;
    this.flow = [];
    if (!this.enabled) return this.active;
    const now = fine ? year : Math.floor(year) + 0.999;
    for (const { route, legs } of this.routes) {
      if (this.onlyRoute && route.id !== this.onlyRoute) continue;
      if (!isVisibleReview(route.review) || (filters && !filters.has(route.category))) continue;
      if (route.kind === 'trade') {
        // Handelslinjer ritas aldrig före sin start (beslut i #3460, rad 8): fönstret framåt gäller händelser ("om 7 år"), inte linjer.
        // Efter slutet ligger linjen kvar lika länge som händelserna (windowBefore).
        const shown = legs.filter(({ leg }) => now >= leg.from && year <= leg.to + windowBefore)
          .map(({ leg, prep }) => ({ leg, pts: prep.pts, dashed: !!leg.uncertain }));
        if (shown.length) this.active.push({ route, alpha: this._dimmed(route) ? TRADE * DIM : TRADE, legs: shown, ships: [], trade: true, dim: this._dimmed(route) });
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
          if (leg.to === latest) docked.push([...prep.pts.at(-1), dirOf(prep.pts.at(-2), prep.pts.at(-1)), leg.mode]);
          continue;
        }
        const p = partial(prep, (now - leg.from) / (leg.to - leg.from));
        shown.push({ leg, pts: p.pts, dashed: !!leg.uncertain, current: true });
        moving.push([...p.at, dirOf(p.pts.at(-2) ?? p.at, p.at), leg.mode]);
      }
      const ended = now >= last;
      const dim = this._dimmed(route);
      this.active.push({ route, alpha: (ended ? FADED : 1) * (dim ? DIM : 1), legs: shown, ships: dim || ended ? [] : moving.length ? moving : docked, dim });
    }
    this._updateFlow(Math.floor(year));
    return this.active;
  }

  /** Dämpas linjen (#3465)? Bara när en betoning är satt och linjen inte ingår i den. */
  _dimmed(route) { return !!this.emphasis && !this.emphasis.has(route.id); }

  /**
   * Flödet i året (#399): för varje väg som syns, de etapper vars flow har en period som året ligger i. Antalet prickar är periodens
   * people delat med vägens flowUnit (människor per prick), avrundat. Är people ett spann [lägst, högst] räknas det lägsta värdet,
   * så att flödet aldrig visar mer än källorna säger säkert.
   */
  _updateFlow(year) {
    this.flow = [];
    if (!this.flowOn || !this.enabled) return;
    const shown = new Set(this.active.map(a => a.route));
    for (const { route, legs, flowUnit } of this.routes) {
      if (!shown.has(route) || !(flowUnit > 0)) continue;
      for (const l of legs) {
        const period = l.flow?.find(p => year >= p.from && year <= p.to);
        const people = Array.isArray(period?.people) ? period.people[0] : period?.people;
        const count = Math.round((Number(people) || 0) / flowUnit);
        // Källorna för teckenförklaringen (#3750): de som periodernas riktiga siffror bygger på. Provdatan har inga egna källor, så i provläget
        // visas källorna för etappens riktiga flöde, om det finns något, och teckenförklaringen säger öppet att siffrorna är påhittade.
        const sources = [...new Set((l.leg.flow ?? []).flatMap(p => p.sources ?? []))];
        if (count > 0) this.flow.push({ route, track: l.track ??= flowTrack(l.prep), count, unit: flowUnit, sources });
      }
    }
  }

  /** Antalet prickar i flödet just nu (0 när flödet är av eller inget flöde finns i året). */
  flowCount() { return this.flow.reduce((n, f) => n + f.count, 0); }

  /** Teckenförklaringens del för flödet: hur många människor en prick står för (per årtionde), källornas id och om siffrorna är provdata. */
  flowLegend() {
    if (!this.flow.length) return {};
    return { flow: { units: [...new Set(this.flow.map(f => f.unit))], sources: [...new Set(this.flow.flatMap(f => f.sources ?? []))], prov: !!this.flowOverlay?.provdata } };
  }

  /**
   * Ritar flödets prickar på flödesbilden (W × H, ekvirektangulär, beslut 1). t är flödets klocka i sekunder: prickarna flyttas
   * FLOW_DEG_PER_S grader per sekund längs etappen, i den ordning vägens punkter står. Varje prick är en liten cirkel med tunn mörk kant (#4124).
   * Returnerar antalet prickar.
   */
  drawFlow(ctx, W, H, t = 0) {
    const n = this.flowCount();
    if (!this.enabled || !n) return 0;
    const k = W / 1024, r = FLOW_DOT * k, jit = FLOW_JITTER * k;
    const xs = this._flowX?.length >= n ? this._flowX : (this._flowX = new Float32Array(n * 2));
    const ys = this._flowY?.length >= n ? this._flowY : (this._flowY = new Float32Array(n * 2));
    let m = 0;
    for (const { track, count } of this.flow) {
      const shift = (t * FLOW_DEG_PER_S * RAD / (track.length || 1)) % 1;
      for (let i = 0; i < count; i++) {
        const h = hash(i);
        let f = (i + 0.8 * h) / count + shift;
        f -= Math.floor(f);
        const [lon, lat] = along(track, f);
        let x = (lon + 180) / 360 * W;
        x -= Math.floor(x / W) * W;
        xs[m] = x + (hash(i + 7919) - 0.5) * 2 * jit;
        ys[m] = (90 - lat) / 180 * H + (h - 0.5) * 2 * jit;
        m++;
      }
    }
    // Varje prick är en liten skarp cirkel med tunn mörk kant och hög genomskinlighet (#4124): där många ligger tätt syns det som en
    // ljusare yta, och prickarna flyter inte ihop till ett vitt band. Över FLOW_BATCH prickar ritas de i ett svep, för ritningstiden.
    ctx.save();
    const alpha = ctx.globalAlpha;
    ctx.fillStyle = '#ecdfc2'; ctx.strokeStyle = '#0b1219'; ctx.lineWidth = FLOW_RIM * k;
    if (m > FLOW_BATCH) {
      ctx.beginPath();
      for (let i = 0; i < m; i++) { ctx.moveTo(xs[i] + r, ys[i]); ctx.arc(xs[i], ys[i], r, 0, 2 * Math.PI); }
      ctx.globalAlpha = alpha * FLOW_DOT_ALPHA; ctx.fill();
      ctx.globalAlpha = alpha * 0.6; ctx.stroke();
    } else {
      for (let i = 0; i < m; i++) {
        ctx.beginPath(); ctx.arc(xs[i], ys[i], r, 0, 2 * Math.PI);
        ctx.globalAlpha = alpha * FLOW_DOT_ALPHA; ctx.fill();
        ctx.globalAlpha = alpha * 0.6; ctx.stroke();
      }
    }
    ctx.restore();
    return m;
  }

  /**
   * De delar av alla vägar (resor, handelsvägar, kablar och järnvägar som visas, oavsett kategorifilter och om lagret är på)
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

  drawOverlay(ctx, W, H) {
    if (!this.enabled || !this.active.length) return;
    const k = W / 2048; // samma mått som krigsområdena och händelsernas sken
    const xy = ([lon, lat]) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // De dämpade linjerna (#3465) ritas först, så att en linje i full styrka aldrig hamnar under en dämpad
    const order = this.emphasis ? [...this.active].sort((a, b) => Number(!!b.dim) - Number(!!a.dim)) : this.active;
    for (const { route, alpha, legs, ships, trade } of order) {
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
        if (ship[3] === 'ship') { // belagd sjöfärd: båtens tecken (#2600), cirka 24 bildpunkter i 2048-bilden
          const r = 10 * k;
          for (const dx of x < r ? [0, W] : x > W - r ? [0, -W] : [0]) drawBoatSign(ctx, x + dx, y, 1.0 * k, '#0b1219', '#f1dfb4');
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
  }

  /**
   * Vägen under en punkt (lon, lat), inom HIT_DEG grader från en synlig linje: { route, leg } eller null. En dämpad linje (#3465) träffas
   * bara när ingen linje i full styrka ligger inom träffytan, så att temats egen linje går före en dämpad som ligger bredvid.
   */
  hitTest(lon, lat, tol = HIT_DEG) {
    let best = null, bestD = tol, dimBest = null, dimD = tol;
    for (const { route, legs, dim } of this.active) {
      for (const { leg, pts } of legs) {
        for (let i = 1; i < pts.length; i++) {
          const d = segDist([lon, lat], pts[i - 1], pts[i]);
          if (dim) { if (d <= dimD) { dimD = d; dimBest = { route, leg }; } }
          else if (d <= bestD) { bestD = d; best = { route, leg }; }
        }
      }
    }
    return best ?? dimBest;
  }
}
