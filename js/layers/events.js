// Lagertyp "punkt" (beslut 2): händelser som punkter på globen.
// Varje lager har samma gränssnitt: update(state) och drawOverlay(ctx, W, H).
import { THREE, latLonToVec3, R } from '../globe.js';
import { CAT, CAT_SHAPE, formatYear, isLongRunning, isVisibleReview, isPerson, t, eventTags, OVERVIEW_TAG } from '../model.js';
import { Z } from './registry.js';
import { ui } from '../i18n.js';
import { selectEventsForRange, markersToHide, DEFAULT_RANGE_MARKER_LIMIT } from '../date-events.js';
import { footprintBox, inFootprint } from '../footprint.js';

// Ikonfamiljen (#242): alla markörer är samma mässingsmedalj. Mörk botten, mässingsring och en inre
// cirkel i kategorins färg; bara symbolen i mitten (img/icons/, egna teckningar) skiljer. Händelser
// utan ikon får en prick i kategorins färg i mitten. Medaljen kodar också tre saker:
//   tid        – nedre bågen utanför ringen är en liten tidslinje: hela bågen lyser när händelsen pågår vid
//                året man står på, vänstra delen när den redan har hänt, högra delen när den kommer senare
//   betydelse  – en mässingspunkt uppe till höger för top och major
//   osäkerhet  – bågen är streckad när årtalet är osäkert (edtf med ~ eller ?, eller anteckningen är av typen disagreement, #613)
// Progressiv detalj: liten på skärmen (under cirka 30 px) ritas bara medaljen med symbol och punkt, större
// ritas hela medaljen med tidsbågen. Samma betydelse står i etikettens aria-label och title (describeMarker).
const BRASS = '#d6b06a', GROUND = '#10202c', INK = '#0b1219', GOLD = '#f1d98a', TRACK = 'rgba(214,176,106,0.35)';
const FULL_PX = 30;  // från den här storleken på skärmen ritas hela medaljen (ungefär från zoom 1,4 i datorn)
const MIN_PX = 16;   // minsta storlek på skärmen, även i mobilen (16–26 px beroende på hur aktuell händelsen är)
const MAX_PX = 48;   // största storlek: vid stark zoom växer markörerna inte längre (texturen är 128 px)

// Symbolerna laddas en gång per ikon, med lite kraftigare linjer än i Samtidigt-kortet så att de syns i 16 px
const glyphs = new Map(); // namn -> { img, ready, waiting: [textur] }
export function glyph(name) {
  if (glyphs.has(name)) return glyphs.get(name);
  const gl = { img: new Image(), ready: false, waiting: [] };
  glyphs.set(name, gl);
  fetch(`img/icons/${name}.svg`).then(r => r.text()).then(svg => {
    gl.img.onload = () => { gl.ready = true; for (const w of gl.waiting) w(); gl.waiting = []; };
    gl.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/stroke-width="[\d.]+"/, 'stroke-width="2.1"'));
  }).catch(err => console.warn(`Ikonen ${name} kunde inte laddas`, err));
  return gl;
}

// Flaggor är egna, bredare SVG:er. De laddas separat så att en flagga aldrig av misstag
// används som en händelseikon. Filerna är projektets förenklade teckningar av belagda flaggor.
const flags = new Map(); // namn -> { img, ready, waiting: [textur] }
export function flag(name) {
  if (flags.has(name)) return flags.get(name);
  const fl = { img: new Image(), ready: false, waiting: [] };
  flags.set(name, fl);
  fetch(`img/flags/${name}.svg`).then(r => r.text()).then(svg => {
    fl.img.onload = () => { fl.ready = true; for (const w of fl.waiting) w(); fl.waiting = []; };
    fl.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }).catch(err => console.warn(`Flaggan ${name} kunde inte laddas`, err));
  return fl;
}

// eventTags och OVERVIEW_TAG bor i model.js (#1141) och exporteras vidare här, så att panelen och lagret delar en definition
export { eventTags, OVERVIEW_TAG };

/** Om händelsen har taggen (#555), till exempel 'framsteg', eller hör till Översikt. Utan tagg (null) räknas alla händelser. */
export function hasTag(e, tag) {
  return !tag || eventTags(e).includes(tag);
}

/** Hur markören ska se ut: tidsläge (now, past, future), betydelse och osäkerhet. */
export function markerInfo(e, when = 'now') {
  const unsure = /[~?]/.test(e.edtf ?? '') || e.note?.kind === 'disagreement';
  // Personer (#3149, beslut 2026-12-10): en oval kamé i stället för den runda medaljen, så att formen och inte bara färgen säger att det är en person
  // shape (#1931): kategorins form i stället för pricken, bara när händelsen saknar egen ikon (ikonen skiljer redan)
  return { when, major: !!(e.top || e.major), unsure, person: e.kind === 'person', shape: e.icon ? null : (CAT_SHAPE[e.category] ?? null) };
}

/** Samma betydelse som medaljen, i ord (för aria-label och title). */
export function describeMarker(info) {
  const parts = [ui({ now: 'marker.now', past: 'marker.past', future: 'marker.future' }[info.when])];
  if (info.major) parts.push(ui('marker.major'));
  if (info.unsure) parts.push(ui('marker.unsure'));
  if (info.person) parts.push(ui('marker.person'));
  return parts.join(', ');
}

/**
 * Markörens storlek på skärmen och detaljnivå (#242), på globen och i Platt vy (#313). want är storleken
 * zoomen ger (px); markören är minst MIN_PX–MIN_PX + 6 px (mer för aktuella händelser och mer för vald eller
 * framhävd, big), högst MAX_PX, och ritas som hel medalj från FULL_PX.
 */
export function medalSize({ big, activity }, want) {
  const minPx = big ? MIN_PX + 10 : MIN_PX + 6 * activity;
  let px = Math.min(Math.max(want, minPx), big ? MAX_PX + 8 : MAX_PX);
  const full = px >= FULL_PX;
  if (full) px *= 55 / 46; // den hela medaljen har tidsbågen utanför ringen: ringen ska inte krympa
  return { px, full };
}

// Kategoriformerna (#1931): r är pricken radie; formerna är lite större så att de syns lika kraftigt som pricken
function shapePath(g, shape, cx, cy, r) {
  if (!shape) { g.arc(cx, cy, r, 0, Math.PI * 2); return; }
  const poly = pts => { pts.forEach(([x, y], i) => (i ? g.lineTo(cx + x, cy + y) : g.moveTo(cx + x, cy + y))); g.closePath(); };
  const k = r * 1.2;
  if (shape === 'square') poly([[-k * 0.85, -k * 0.85], [k * 0.85, -k * 0.85], [k * 0.85, k * 0.85], [-k * 0.85, k * 0.85]]);
  else if (shape === 'diamond') poly([[0, -k * 1.2], [k * 1.2, 0], [0, k * 1.2], [-k * 1.2, 0]]);
  else if (shape === 'triangle') poly([[0, -k * 1.15], [k * 1.15, k * 0.85], [-k * 1.15, k * 0.85]]);
  else if (shape === 'triangle-down') poly([[0, k * 1.15], [k * 1.15, -k * 0.85], [-k * 1.15, -k * 0.85]]);
  else if (shape === 'plus') { const a = k * 1.15, b = k * 0.4; poly([[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]]); }
  else g.arc(cx, cy, r, 0, Math.PI * 2);
}

const medalCache = new Map();
/** Kamén (#3149): ovalens bredd som andel av höjden. */
export const KAME_BREDD = 0.74;
export function medalTexture(icon, color, { when, major, unsure, person = false, shape = null }, full) {
  const key = [icon, color, full ? when : '', major, full && unsure, full, person, icon ? '' : shape].join('|');
  if (medalCache.has(key)) return medalCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  // Liten: medaljen fyller nästan hela bilden. Hel: plats för tidsbågen utanför ringen.
  const ring = full ? 46 : 55, ringW = full ? 7 : 9, inner = full ? 38 : 45, glyphSize = full ? 50 : 62;
  const draw = () => {
    g.clearRect(0, 0, 128, 128);
    if (full) {
      // Tidsbågen: nedre halvan (0 = höger, π = vänster). Spåret syns svagt, delen som gäller lyser.
      const AR = 58; // tidsbågens radie
      // Mörk kant under bågen, så att den syns mot både hav, land och krigsområden i samma färg
      g.lineCap = 'butt'; g.setLineDash([]);
      g.lineWidth = 12; g.strokeStyle = 'rgba(11,18,25,0.75)';
      g.beginPath(); g.arc(64, 64, AR, 0.06, Math.PI - 0.06); g.stroke();
      g.lineWidth = 7; g.strokeStyle = TRACK;
      g.beginPath(); g.arc(64, 64, AR, 0.1, Math.PI - 0.1); g.stroke();
      const [a0, a1] = when === 'now' ? [0.1, Math.PI - 0.1] : when === 'future' ? [0.1, 1.15] : [Math.PI - 1.15, Math.PI - 0.1];
      g.strokeStyle = color; g.lineWidth = 8;
      g.setLineDash(unsure ? [9, 6] : []);
      g.beginPath(); g.arc(64, 64, AR, a0, a1); g.stroke();
      g.setLineDash([]);
    }
    // Ring: rund medalj, eller för en person en stående oval kamé (#3149), lika hög men smalare
    const ringPath = r => (person ? g.ellipse(64, 64, r * KAME_BREDD, r, 0, 0, Math.PI * 2) : g.arc(64, 64, r, 0, Math.PI * 2));
    g.fillStyle = GROUND;
    g.beginPath(); ringPath(ring); g.fill();
    g.lineWidth = ringW; g.strokeStyle = BRASS;
    g.beginPath(); ringPath(ring); g.stroke();
    g.lineWidth = full ? 2.5 : 3.5; g.strokeStyle = color;
    g.beginPath(); ringPath(inner); g.stroke();
    if (!icon) {
      g.fillStyle = color;
      g.beginPath(); shapePath(g, shape, 64, 64, full ? 13 : 17); g.fill();
    } else {
      const gl = glyph(icon);
      const gs = person ? glyphSize * KAME_BREDD : glyphSize; // symbolen ryms i den smalare kamén
      if (gl.ready) g.drawImage(gl.img, 64 - gs / 2, 64 - gs / 2, gs, gs);
    }
    if (major) {
      const d = full ? 44 : 46, r = full ? 11 : 15;
      const x = 64 + d * Math.SQRT1_2, y = 64 - d * Math.SQRT1_2;
      g.fillStyle = GOLD; g.lineWidth = 5; g.strokeStyle = INK;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    tex.needsUpdate = true;
  };
  draw();
  if (icon && !glyph(icon).ready) glyph(icon).waiting.push(draw);
  medalCache.set(key, tex);
  return tex;
}

// Rikenas tecken (#462, #1570): ett litet heraldiskt tygmärke vars form säger vad tecknet är (beslut 2026-11-14,
// alternativ D): en flagga (kind flag) är en rektangel i flaggans egen 3:2-proportion, en symbol (kind symbol) är en
// sköld och en modern återgivning (kind reconstruction) är en sköld med streckad kant. Teckningarna ritas aldrig
// sträckta: rektangeln visar hela bilden, skölden beskär mot mitten, och de fyra teckningar som själva är sköldar
// behåller sin egen form. Silhuetten skiljer rikestecken från de runda händelsemedaljerna.
// Samma canvas används på klotet och i Platt vy, så att uttrycket är konsekvent i båda projektionerna.
const flagCache = new Map();

function flagSeed(name) {
  return [...name].reduce((n, ch) => (n * 33 + ch.charCodeAt(0)) >>> 0, 5381);
}

// Källfilerna är SVG utan egen bredd och höjd, och 9-argumentsformen av drawImage ger då fel källkoordinater. Varje bild
// ritas därför en gång på en bildpunktsbild i 3:2, där också teckningens avgränsning mäts (alfa), så att en teckning som
// själv är en sköld kan skiljas från en rektangulär flagga.
const RASTER_W = 900, RASTER_H = 600;
const rasters = new WeakMap();
function rasterOf(img) {
  if (rasters.has(img)) return rasters.get(img);
  const canvas = document.createElement('canvas');
  canvas.width = RASTER_W; canvas.height = RASTER_H;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, RASTER_W, RASTER_H);
  const data = g.getImageData(0, 0, RASTER_W, RASTER_H).data;
  let x0 = RASTER_W, y0 = RASTER_H, x1 = -1, y1 = -1;
  for (let y = 0; y < RASTER_H; y += 3) {
    for (let x = 0; x < RASTER_W; x += 3) {
      if (data[(y * RASTER_W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = RASTER_W - 1; y1 = RASTER_H - 1; }
  const box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  const own = box.w < RASTER_W * 0.9; // teckningen har en egen silhuett (en sköld) i stället för att fylla hela 3:2-rutan
  const r = { canvas, box, own, tints: new Map() };
  rasters.set(img, r);
  return r;
}

/** Teckningens silhuett i en enda färg, för kanten runt en teckning som själv är en sköld. */
function tintOf(r, color) {
  if (r.tints.has(color)) return r.tints.get(color);
  const c = document.createElement('canvas');
  c.width = r.box.w; c.height = r.box.h;
  const g = c.getContext('2d');
  g.drawImage(r.canvas, r.box.x, r.box.y, r.box.w, r.box.h, 0, 0, r.box.w, r.box.h);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color; g.fillRect(0, 0, r.box.w, r.box.h);
  r.tints.set(color, c);
  return c;
}

/** Varptrådar, ojämn färg och några blekta partier ger materialkänsla utan att ändra motivet. Ritas inom redan klippt yta. */
function weave(ctx, x, y, w, h, r, seed) {
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  for (let i = 0; i < 13; i++) {
    const yy = y + (i + 0.5) * h / 13;
    ctx.fillStyle = i % 2 ? 'rgba(255,244,210,0.17)' : 'rgba(38,28,18,0.13)';
    ctx.fillRect(x, yy, w, Math.max(0.65, r * 0.018));
  }
  const shade = ctx.createLinearGradient(x, y, x + w, y + h);
  shade.addColorStop(0, 'rgba(255,240,190,0.2)'); shade.addColorStop(0.5, 'rgba(255,255,255,0)'); shade.addColorStop(1, 'rgba(24,14,8,0.28)');
  ctx.fillStyle = shade; ctx.fillRect(x, y, w, h);
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) {
    const sx = x + ((seed >>> (i * 3)) & 31) / 31 * w;
    const sy = y + ((seed >>> (i * 2 + 4)) & 15) / 15 * h;
    ctx.fillStyle = 'rgba(246,231,196,0.13)'; ctx.fillRect(sx, sy, r * 0.035, r * 0.022);
  }
  ctx.restore();
}

/** En flagga: rektangel i 3:2 med tunn mässingsram, hela bilden utan sträckning. */
function flagBanner(ctx, cx, cy, r, img, seed) {
  const w = r * 1.6, h = w * 2 / 3, x = cx - w / 2, y = cy - h / 2, rad = r * 0.06;
  const rect = () => { ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); };
  ctx.save();
  rect(); ctx.fillStyle = GROUND; ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.13); ctx.strokeStyle = INK; ctx.stroke();
  rect(); ctx.lineWidth = Math.max(1, r * 0.047); ctx.strokeStyle = BRASS; ctx.stroke();
  rect(); ctx.save(); ctx.clip();
  // Bilden ritas direkt (inte via rasterOf): en flagga behöver ingen silhuett, och en cachad 900×600-canvas per flagga
  // som aldrig frigörs fyller iPhones canvasminne när man drar genom tiden, så att senare flaggor blev mörka rutor.
  if (img) ctx.drawImage(img, x, y, w, h);
  else { ctx.fillStyle = '#53452d'; ctx.fillRect(x, y, w, h); }
  weave(ctx, x, y, w, h, r, seed);
  ctx.restore();
  rect(); ctx.lineWidth = Math.max(1, r * 0.035); ctx.strokeStyle = 'rgba(67,45,24,0.76)'; ctx.stroke();
  ctx.restore();
}

/** En symbol eller modern återgivning: sköld. Teckningar som själva är sköldar behåller sin form. */
function flagShield(ctx, cx, cy, r, img, seed, dashed) {
  const left = cx - r * 0.68, right = cx + r * 0.68;
  const top = cy - r * 0.72, shoulder = cy - r * 0.42;
  const bottom = cy + r * 0.78;
  const shield = () => {
    ctx.beginPath();
    ctx.moveTo(left, top + r * 0.15);
    ctx.quadraticCurveTo(cx, top - r * 0.11, right, top + r * 0.15);
    ctx.lineTo(right, shoulder);
    ctx.bezierCurveTo(right, cy + r * 0.22, cx + r * 0.42, cy + r * 0.61, cx, bottom);
    ctx.bezierCurveTo(cx - r * 0.42, cy + r * 0.61, left, cy + r * 0.22, left, shoulder);
    ctx.closePath();
  };
  const ras = img ? rasterOf(img) : null;
  ctx.save();
  if (ras?.own) {
    // Teckningen är själv en sköld: den ritas hel (som mest 1,5r hög), med mörk kant och en tunn mässingslinje runt sin egen silhuett
    const { box } = ras, h = r * 1.5, w = h * box.w / box.h, x = cx - w / 2, y = cy - h / 2;
    const ring = (color, d) => { const t = tintOf(ras, color); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.drawImage(t, x + Math.cos(a) * d, y + Math.sin(a) * d, w, h); } };
    ring(INK, Math.max(1.6, r * 0.11)); ring(BRASS, Math.max(0.9, r * 0.05));
    ctx.drawImage(ras.canvas, box.x, box.y, box.w, box.h, x, y, w, h);
    ctx.save(); ctx.globalAlpha = 0.9; weaveClip(ctx, ras, x, y, w, h, r, seed); ctx.restore();
    ctx.restore();
    return;
  }
  shield();
  ctx.fillStyle = GROUND; ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.13); ctx.strokeStyle = INK; ctx.stroke();
  shield();
  ctx.lineWidth = Math.max(1, r * 0.047); ctx.strokeStyle = BRASS;
  if (dashed) ctx.setLineDash([r * 0.16, r * 0.1]);
  ctx.stroke();
  ctx.setLineDash([]);
  // Hela sköldens yta fylls av bilden: den beskärs mot mitten med sköldens proportioner, utan sträckning
  const w = right - left, h = bottom - top, x = left, y = top;
  shield(); ctx.save(); ctx.clip();
  if (ras) {
    const sw = Math.min(RASTER_W, RASTER_H * w / h), sx = (RASTER_W - sw) / 2;
    ctx.drawImage(ras.canvas, sx, 0, sw, RASTER_H, x, y, w, h);
  } else { ctx.fillStyle = '#53452d'; ctx.fillRect(x, y, w, h); }
  weave(ctx, x, y, w, h, r, seed);
  ctx.restore();
  shield();
  ctx.lineWidth = Math.max(1, r * 0.035); ctx.strokeStyle = 'rgba(67,45,24,0.76)';
  if (dashed) ctx.setLineDash([r * 0.16, r * 0.1]);
  ctx.stroke();
  ctx.restore();
}

/** Väven på en teckning som själv är en sköld: klipps till teckningens egen silhuett. */
function weaveClip(ctx, ras, x, y, w, h, r, seed) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  const g = c.getContext('2d');
  weave(g, 0, 0, c.width, c.height, r, seed);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(tintOf(ras, '#000'), 0, 0, c.width, c.height);
  ctx.drawImage(c, x, y);
}

/** Rikets tecken efter vad det är: flagga som rektangel, symbol och modern återgivning som sköld. */
function flagBadge(ctx, cx, cy, r, img, name, kind = 'flag') {
  const seed = flagSeed(name);
  if (kind === 'symbol') flagShield(ctx, cx, cy, r, img, seed, false);
  else if (kind === 'reconstruction') flagShield(ctx, cx, cy, r, img, seed, true);
  else flagBanner(ctx, cx, cy, r, img, seed);
}

export function flagTexture(name, kind = 'flag') {
  const key = `${kind}|${name}`;
  if (flagCache.has(key)) return flagCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    g.clearRect(0, 0, 128, 128);
    const fl = flag(name);
    flagBadge(g, 64, 64, 55, fl.ready ? fl.img : null, name, kind);
    tex.needsUpdate = true;
  };
  draw();
  if (!flag(name).ready) flag(name).waiting.push(draw);
  flagCache.set(key, tex);
  return tex;
}

/** Ritar samma heraldiska tygmärke på områdeslagrets canvas. */
export function drawFlag(ctx, x, y, r, img, name, kind = 'flag') {
  flagBadge(ctx, x, y, r, img, name, kind);
}

/**
 * Lagrets post i registret (#338): på som standard. Avslaget lager eller bortfiltrerad kategori visar ändå
 * händelserna i det öppna Samtidigt-kortet (highlight). update returnerar de synliga händelserna till listan.
 */
export function entry({ globe, data }) {
  const layer = new EventsLayer(globe, data.events);
  const none = new Set();
  // Ett tema i Fokus (#398) visar bara temats händelser, oavsett kategorier och vyns tagg; avslaget lager visar inget
  const themeOf = s => (s.focus?.eventIds && s.layers.events ? s.focus.eventIds : null);
  return {
    id: 'events', name: ui('layer.events'), group: 'people', menu: { on: true, note: ui('layer.eventsNote') }, layer, z: Z.events,
    enabled: s => s.layers.events,
    update: s => {
      layer.heat = heatStyle(s.labels?.flatPx, !!s.on?.areas);
      // Avslaget lager visar inget, men knappen Samtidigt säger ändå hur många som pågår (#5637)
      layer.offCount = s.layers.events || !s.filters ? 0 : layer.ongoing({ year: s.year, span: s.span, range: s.range, filters: s.filters,
        selectedId: s.selectedId, focusId: s.focusWar?.id, tag: s.tag, theme: s.focus?.eventIds ?? null });
      return layer.update({ year: s.year, window: s.window, windowBefore: s.windowBefore, windowAfter: s.windowAfter, filters: s.layers.events ? s.filters : none,
        selectedId: s.selectedId, highlight: s.highlight, focusId: s.focusWar?.id, span: s.span, tag: s.tag, range: s.range, theme: themeOf(s) });
    },
    marks: s => layer.marks({ ...s, theme: themeOf(s) }),
    frame: (now, s) => { layer.frame(now, s.selectedId); layer.frameRing(now, s.pauseRing, s.calm); },
    frameAnimating: s => !s.calm && (layer.hasSelected(s.selectedId) || layer.hasSelected(s.pauseRing)),
    // Två ritningar (#3461): händelsernas ytor (footprint) under vägarna, resorna och krigsområdena, och skenet på sin vanliga plats
    passes: [
      { z: Z.footprints, draw: (ctx, W, H, view) => layer.drawFootprints(ctx, W, H, view) },
      { z: Z.events, draw: (ctx, W, H, view) => layer.drawOverlay(ctx, W, H, view, layer.heat) },
    ],
  };
}

/** Skenets största radie i skärmpixlar i Platt karta (#2572): vid stark inzoomning blev skenet stora fläckar över flera länder. */
export const HEAT_FLAT_PX = 56;

/**
 * Hur händelsernas sken ritas (#2572): null på globen (som förut). I Platt karta (flatPx = skärmpixlar per bildpunkt i 4096-bilden)
 * har radien ett tak i skärmpixlar, och skenet dämpas när rikena syns (rikesfärgerna och gränserna ska gå att läsa) och när man
 * zoomar in från nivån Världsdel till Inzoomat (ui/zoomlevels.js). Returnerar { alpha, maxPx, pxPerImg }.
 */
export function heatStyle(flatPx, areasOn) {
  if (!(flatPx > 0)) return null;
  const close = Math.min(1, Math.max(0, (flatPx - 0.55) / (1.1 - 0.55)));
  return { alpha: (areasOn ? 0.6 : 1) * (1 - 0.45 * close), maxPx: HEAT_FLAT_PX, pxPerImg: flatPx };
}

/** Ringen runt platsen där Spela har stannat i Följ plats (#4181): en tjock mässingsring med mörk kant, större än medaljen. */
let pauseRingTex = null;
function pauseRingTexture() {
  if (pauseRingTex) return pauseRingTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2);
  g.lineWidth = 15; g.strokeStyle = INK; g.stroke();
  g.lineWidth = 8; g.strokeStyle = GOLD; g.stroke();
  pauseRingTex = new THREE.CanvasTexture(c);
  pauseRingTex.colorSpace = THREE.SRGBColorSpace;
  return pauseRingTex;
}

/** Hör händelsen till urvalet (kategorier, tagg, krigens urval eller ett tema)? Delas av update och ongoing, så att talen blir desamma. */
function selects(e, { filters, selectedId, focusId = null, tag = null, theme = null }) {
  // Händelser i ett krig: utzoomat syns bara den viktigaste (top). I fokusläge
  // syns krigets alla händelser. Valda händelser syns alltid.
  const onMap = !e.partOf || e.top || e.partOf === focusId || e.id === selectedId;
  // Ett tema (#398) väljer själv sina händelser: kategorierna, taggen och krigens urval gäller inte
  // Personer (#2644) syns bara i ett tema som väljer dem, eller när de är valda eller markerade
  return theme ? theme.has(e.id) && isVisibleReview(e.review) : onMap && !isPerson(e) && filters.has(e.category) && hasTag(e, tag) && isVisibleReview(e.review);
}

export class EventsLayer {
  constructor(globe, events) {
    this.globe = globe;
    this.events = events;
    this.pauseRing = new THREE.Sprite(new THREE.SpriteMaterial({ map: pauseRingTexture(), transparent: true, depthWrite: false }));
    this.pauseRing.visible = false;
    this.pauseRing.renderOrder = 1;
    globe.markerGroup.add(this.pauseRing);
    this.state = new Map(); // id -> { activity, inside, dist, when, fought, opacity }
    this.sprites = [];
    this.byId = new Map(); // händelse-id -> sprite
    // Markörgränsen i intervalläget (#756): en inställning, inte ett fast tal. Infinity stänger av den.
    this.rangeMarkerLimit = DEFAULT_RANGE_MARKER_LIMIT;
    this.capped = null; // { shown, total } när gränsen döljer markörer i intervallet, annars null
    // Händelser med en yta (#3461, fältet footprint): ramen räknas en gång, och ytans väg i bildpunkter sparas per bildstorlek
    this.footprints = events.filter(e => e.footprint).map(e => ({ e, box: footprintBox(e.footprint), paths: new Map() }));
    for (const e of events) {
      const [lon, lat] = e.location.coordinates;
      e._lat = lat; e._lon = lon;
      e._pos = latLonToVec3(lat, lon, R * 1.012);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
      s.position.copy(e._pos);
      s.scale.setScalar(0.034);
      s.userData.event = e;
      s.userData.color = CAT[e.category]?.color ?? '#ffffff';
      s.userData.full = false;
      s.visible = false;
      this.globe.markerGroup.add(s);
      this.sprites.push(s);
      this.byId.set(e.id, s);
    }
  }

  /** Den valda markören pulserar bara när den faktiskt är synlig. */
  hasSelected(id) { return !!id && !!this.byId.get(id)?.visible; }

  /** Märkena är samma granskade och filtrerade händelser som lagret kan visa.
   * Fokusets egna berättelse- och resemarkeringar läggs ovanpå dem av sina lager. */
  marks({ filters, on, tag = null, theme = null }) {
    if (!on.events) return [];
    return this.events
      .filter(e => isVisibleReview(e.review) && (theme ? theme.has(e.id) : !isPerson(e) && filters.has(e.category) && hasTag(e, tag) && (!e.partOf || e.top)))
      .map(e => ({ type: 'event', at: e.start, until: e.end, color: CAT[e.category]?.color ?? '#fff',
        label: `${t(e.title)} · ${e.start === e.end ? formatYear(e.start) : `${formatYear(e.start)}–${formatYear(e.end)}`}` }));
  }

  /**
   * Hur många händelser listan Samtidigt skulle räkna som pågående (#5637), utan att rita något: samma urval som update. Används när lagret
   * är av, så att knappen Samtidigt ändå kan säga hur mycket listan har.
   */
  ongoing({ year, span = e => [e.start, e.end], range = null, ...urval }) {
    const inRange = range ? new Set(selectEventsForRange(this.events, range.from, range.to).map(h => h.id)) : null;
    return this.events.filter(e => {
      if (!selects(e, urval)) return false;
      if (inRange) return inRange.has(e.id);
      const [s0, s1] = span(e);
      return year >= s0 && year <= s1;
    }).length;
  }

  /** Byter medaljens bild när tidsläget eller detaljnivån ändras (texturerna återanvänds ur medalCache). */
  _paint(s) {
    const { event: e, color, info, full } = s.userData;
    const map = medalTexture(e.icon, color, info, full);
    if (s.material.map !== map) { s.material.map = map; s.material.needsUpdate = true; }
  }

  /**
   * year: nuvarande år. window: hur många år före/efter som räknas som "samtidigt" (windowBefore och windowAfter när sidorna är olika långa, #1319).
   * span (valfritt): händelsens tid som [början, slut]. I fokusläget för korta krig är det datum ur edtf (#204).
   * range (valfritt): tidsintervallet { from, to } (#755). Då syns de händelser som selectEventsForRange väljer
   * (js/date-events.js, en enda regel för urvalet), och de som bara delvis ligger inom intervallet får partial och
   * ritas svagare. Inget tidsfönster runt året används.
   * Returnerar händelserna som syns, de pågående först.
   */
  update({ year, window, windowBefore = window, windowAfter = window, filters, selectedId, highlight, focusId = null, span = e => [e.start, e.end], tag = null, range = null, theme = null }) {
    const visible = [];
    const lit = []; // markörer som visas, för markörgränsen i intervallet (#756)
    const inRange = range ? new Map(selectEventsForRange(this.events, range.from, range.to).map(h => [h.id, h.partial])) : null;
    for (const s of this.sprites) {
      const e = s.userData.event;
      const okFilter = selects(e, { filters, selectedId, focusId, tag, theme });
      // Händelserna i Samtidigt-kortet syns alltid, så att kortets bågar har markörer i båda ändar,
      // också när lagret Händelser är avslaget eller kategorin filtrerad bort. De räknas inte i listan.
      const [s0, s1] = span(e);
      // I intervallet räknas bakgrunden från intervallets slut, som i selectEventsForRange
      const longRunning = range ? !inRange.has(e.id) && isLongRunning(e, range.to) && s0 <= range.to && s1 >= range.from : isLongRunning(e, year);
      const shown = (okFilter && !longRunning) || ((highlight.has(e.id) || e.id === selectedId) && isVisibleReview(e.review));
      const inside = range ? inRange.has(e.id) : year >= s0 && year <= s1;
      const partial = range ? !!inRange.get(e.id) : false;
      const dist = inside ? 0 : range ? Math.min(Math.abs(range.from - s1), Math.abs(s0 - range.to)) : Math.min(Math.abs(year - s0), Math.abs(year - s1));
      // Fönstret är inte alltid lika långt före och efter året (#1319): en händelse före året mäts mot den ena sidan, en efter mot den andra
      const reach = s1 < year ? windowBefore : windowAfter;
      const near = !range && dist <= reach;
      // I fokusläge ligger krigets redan utkämpade slag kvar, lite svagare
      const fought = e.partOf === focusId && s1 < year;
      // En händelse som bara delvis ligger inom intervallet ritas svagare (förstudien till #569, regel 2)
      const activity = !shown ? 0 : inside ? (partial ? 0.6 : 1) : near ? 1 - 0.6 * dist / Math.max(1, reach) : fought ? 0.45 : 0;
      const when = inside ? 'now' : s1 < (range ? range.from : year) ? 'past' : 'future';
      // Utanför Fokus gör det lägre tonläget tydligt att händelsen bara ligger i tidsfönstret.
      // Redan utkämpade slag i Fokus behåller sin tidigare svaga visning (#434).
      const opacity = inside || fought ? 0.45 + 0.55 * activity : Math.min(0.45, activity);
      this.state.set(e.id, { activity, inside, dist, when, fought, opacity, partial });
      s.userData.info = markerInfo(e, when);
      s.userData.big = e.id === selectedId || highlight.has(e.id);
      s.userData.activity = activity;
      s.visible = activity > 0;
      s.userData.active = activity > 0; // klustringen döljer markörer som ingår i ett kluster
      s.material.opacity = opacity;
      s.userData.opacity = opacity; // Platt karta ritar medaljen med samma täckning som klotet (ctx.globalAlpha i flatmap.js, #4752)
      s.userData.baseScale = (s.userData.big ? 0.078 : 0.045 + 0.018 * activity);
      if (activity > 0) { this._paint(s); lit.push({ id: e.id, s, top: !!e.top, major: !!e.major, reach: e.reach, partial, pinned: e.id === selectedId || highlight.has(e.id) }); }
      // Panelen räknar även gamla öppna spann, men markören ritas först när posten väljs.
      if ((activity > 0 || longRunning) && okFilter) visible.push({ e, activity, inside, dist, when, longRunning, partial });
    }
    // Markörgränsen (#756): i intervalläget visas högst rangeMarkerLimit markörer, de viktigaste först (valda och
    // markerade, top, major; lokala sist). De som döljs finns kvar i listan (visible) men får ingen markör eller sken på kartan.
    this.capped = null;
    if (range) {
      const hide = markersToHide(lit, this.rangeMarkerLimit);
      if (hide.size) {
        for (const { id, s } of lit) {
          if (!hide.has(id)) continue;
          s.visible = false; s.userData.active = false; s.userData.activity = 0;
          this.state.set(id, { ...this.state.get(id), activity: 0 });
        }
        this.capped = { shown: lit.length - hide.size, total: lit.length };
      }
    }
    visible.sort((a, b) => (b.inside - a.inside) || (a.dist - b.dist) || (a.e.start - b.e.start));
    return visible;
  }

  /**
   * Ritar ett mjukt sken per synlig händelse på den platta lagerbilden. heat = heatStyle() (#2572): i Platt karta ett tak för
   * radien i skärmpixlar och svagare sken; view.unit = bildpunkter per skärmpixel i Platt kartas skarpa karta.
   */
  drawOverlay(ctx, W, H, view = null, heat = null) {
    if (this.utanSken) return; // en stilla animation av en katastrof (#4739, js/animationer.js): inget färgat sken på platsen
    const k = W / 2048; // skenet blir lika stort oavsett bildens upplösning
    // Största radien i bildpunkter: skärmpixlar gånger bildpunkter per skärmpixel (i 4096-bilden 1 / pxPerImg, skalat till W)
    const rMax = heat ? heat.maxPx * (view?.unit ?? W / 4096 / heat.pxPerImg) : Infinity, a = heat?.alpha ?? 1;
    for (const e of this.events) {
      const st = this.state.get(e.id);
      if (!st || st.activity <= 0 || (!st.inside && !st.fought)) continue;
      const x = (e._lon + 180) / 360 * W, y = (90 - e._lat) / 180 * H;
      const r = Math.min(rMax, (26 + 18 * st.activity) * k);
      const col = CAT[e.category]?.color ?? '#ffffff';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, hexA(col, 0.55 * st.activity * a));
      g.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  /** Ytorna (#3461) som ritas just nu: händelsens markör syns och året (eller intervallet) ligger inom händelsen, som för skenet. */
  shownFootprints() {
    return this.footprints.filter(({ e }) => { const st = this.state.get(e.id); return st && st.activity > 0 && st.inside; });
  }

  /**
   * Händelsens yta (footprint, #3461, beslut 2026-12-12) på lagerbilden: fyllning och tunn kontur i kategorins färg, under markörerna.
   * Ritas bara när lagerbilden ritas om (refresh), inte varje bildruta; vägen i bildpunkter sparas per bildstorlek. Konturen är
   * cirka 1,5 skärmpixlar i de skarpa utsnitten (view.unit i Platt karta, view.px på globen) och skalas annars med bilden.
   */
  drawFootprints(ctx, W, H, view = null) {
    const shown = this.shownFootprints();
    if (!shown.length) return;
    const k = W / 2048, screen = view?.unit ?? view?.px;
    const line = screen ? 1.5 * screen : 1.6 * k;
    ctx.save();
    ctx.lineJoin = 'round';
    for (const f of shown) {
      const key = `${W}x${H}`;
      let path = f.paths.get(key);
      if (!path) {
        if (f.paths.size > 6) f.paths.clear();
        path = new Path2D();
        f.e.footprint.coordinates[0].forEach(([lon, lat], i) => {
          const x = (lon + 180) / 360 * W, y = (90 - lat) / 180 * H;
          if (i) path.lineTo(x, y); else path.moveTo(x, y);
        });
        path.closePath();
        f.paths.set(key, path);
      }
      const col = CAT[f.e.category]?.color ?? '#ffffff', a = this.state.get(f.e.id).opacity;
      ctx.fillStyle = hexA(col, FOOTPRINT_FILL * a); ctx.fill(path);
      // Mörk kant under konturen, så att den syns mot både pergamentet och havet
      ctx.strokeStyle = hexA('#0b1219', 0.55 * a); ctx.lineWidth = line * 2.2; ctx.stroke(path);
      ctx.strokeStyle = hexA(col, 0.9 * a); ctx.lineWidth = line; ctx.stroke(path);
    }
    ctx.restore();
  }

  /** Händelsen vars yta som ritas just nu ligger under punkten (lon, lat), eller null (#3461). Ytan tar klicket bara när ingen markör gör det. */
  footprintAt(lon, lat) {
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
    return this.shownFootprints().find(({ e, box }) => inFootprint(e.footprint, lon, lat, box))?.e ?? null;
  }

  /**
   * Varje bildruta: storlek på skärmen och detaljnivå (#242). Markören är minst MIN_PX–MIN_PX + 6 px stor (mer
   * för aktuella händelser), växer med zoomen upp till MAX_PX och ritas som hel medalj från FULL_PX. Vald händelse pulserar.
   */
  frame(t, selectedId) {
    const cam = this.globe.camera, h = this.globe.canvas.clientHeight || 1;
    // Världsenheter per pixel vid klotets framsida
    const perPx = 2 * Math.max(0.2, cam.position.z - R) * Math.tan(cam.fov / 2 * Math.PI / 180) / h;
    for (const s of this.sprites) {
      if (!s.visible) continue;
      const u = s.userData;
      const { px, full } = medalSize(u, u.baseScale / perPx);
      if (full !== u.full) { u.full = full; this._paint(s); }
      const pulse = u.event.id === selectedId ? 1 + 0.12 * Math.sin(t / 240) : 1;
      u.px = px; // storleken på skärmen, för etiketterna i main.js
      s.scale.setScalar(px * perPx * pulse);
    }
  }

  /** Ringen där Spela har stannat (#4181): ligger runt platsens medalj och pulserar bara utan Lugn rörelse (calm). */
  frameRing(t, id, calm) {
    const ring = this.pauseRing, s = id ? this.byId.get(id) : null;
    ring.visible = !!s?.visible;
    // Märken för proven (ritas om bara vid ändring): vilken händelse som ringas in och om ringen pulserar
    const cv = this.globe.canvas, mark = ring.visible ? `${id}:${calm ? 'stilla' : 'pulserar'}` : '';
    if (cv.dataset.pauseRing !== mark) { if (mark) cv.dataset.pauseRing = mark; else delete cv.dataset.pauseRing; }
    if (!ring.visible) return;
    ring.position.copy(s.position);
    ring.scale.setScalar(s.scale.x * (calm ? 2.1 : 2.1 + 0.14 * Math.sin(t / 300)));
  }
}

/** Ytans fyllning (#3461): måttlig, så att land, hav och riken syns igenom. */
export const FOOTPRINT_FILL = 0.3;

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}
