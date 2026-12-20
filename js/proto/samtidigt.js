// PROTOTYP (stora grepp: samtidigheten, 2026-12-20): Samtidigt-tråden.
// Sidans kärna, "vad hände samtidigt", görs till det man ser och leker med:
//   Tråden     – en fun fact som två (eller tre) platser på klotet med en tråd emellan, och dubbelspåret nedtill:
//                en tidsaxel med ett spår per händelse. Dra nålen: tråden spänns och lyser bara när båda pågår.
//   Gissa först – samma par, men den andra händelsens tid är dold. Besökaren gissar samtidigt, nära i tid eller långt isär,
//                och svaret glider på plats. Inga poäng; varje avslöjat par blir en tråd i "Din väv" på klotet.
//   Medan …    – välj en händelse; klotet visar bara det som pågick samtidigt eller nära i tid, längst bort först.
//                Knyt en egen tråd till vilken prick som helst.
// Allt innehåll läses ur data/ (händelser, fun facts, källor). Inga texter om historien skrivs här.
import { Globe, latLonToVec3 } from '../globe.js';
import { CAT } from '../model.js';
import {
  yearText, spanText, distanceKm, kmText, midpoint, axisFor, ticks, stateAt, stateText,
  RELATION_WORD, relationDefinition, gapText, spread, relation, nearLimit, gapBetween, isApprox, fmt,
} from './trad-regler.js';

const $ = id => document.getElementById(id);
const getJSON = async url => (await fetch(url)).json();
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sv = o => (o && (o.sv ?? Object.values(o)[0])) ?? '';
const SHAPE = { together: '●', near: '◆', apart: '▲' };
const LETTER = { together: 'A', near: 'B', apart: 'C' };
const VAV_KEY = 'hg-proto-vav';
const mobile = () => matchMedia('(max-width: 760px)').matches;
const params = new URLSearchParams(location.search);

// ---------- Data ----------
const [evDoc, ffDoc, land] = await Promise.all([
  getJSON('data/genererat/handelser.json'), getJSON('data/funfacts.json'), getJSON('data/land.json'),
]);
const EVENTS = evDoc.events.filter(e => e.review !== 'draft' && e.location?.type === 'Point');
const BY_ID = Object.fromEntries(EVENTS.map(e => [e.id, e]));
const LAST_YEAR = Math.max(...EVENTS.map(e => e.end)); // axeln går inte förbi den senaste händelsen i datan
const NEAR = ffDoc.near;
const PAIRS = ffDoc.funfacts
  .filter(f => f.review !== 'draft')
  .map(f => ({ ff: f, events: f.events.map(id => BY_ID[id]).filter(Boolean) }))
  .filter(p => p.events.length >= 2 && p.events.length === p.ff.events.length);
const GUESS = PAIRS.filter(p => p.events.length === 2);

// Detaljer (sammanfattning, bild, källor) hämtas per period när ett kort visas, som på sidan
const periodCache = {};
function periodOf(e) {
  let file = evDoc.periods[0].file;
  for (const p of evDoc.periods) if (p.from != null && e.start >= p.from) file = p.file;
  return file;
}
async function detail(e) {
  const f = periodOf(e);
  periodCache[f] ??= getJSON(f);
  return (await periodCache[f]).events?.[e.id] ?? {};
}
let SOURCES = null;
const sourcesReady = getJSON('data/sources.json').then(d => { SOURCES = Object.fromEntries(d.sources.map(s => [s.id, s])); });

// ---------- Tillstånd ----------
const S = {
  mode: 'trad',
  idx: Math.max(0, PAIRS.findIndex(p => p.ff.id === (params.get('ff') ?? 'mammut-pyramid'))),
  gOrder: shuffle(GUESS.map((_, i) => i), params.get('seed') ?? 'start'),
  gIdx: 0, guess: null,
  events: [], ff: null, year: 0, axis: { from: 0, to: 1 },
  anchor: null, partner: null, cands: [], window: null,
  vav: JSON.parse(localStorage.getItem(VAV_KEY) ?? '[]'),
  showVav: false,
};

function shuffle(arr, seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  // Första paret i Gissa först är alltid ett "together" med två kända namn, så att första avslöjandet överraskar
  const first = a.findIndex(i => GUESS[i].ff.id === 'nintendo-eiffel');
  if (first > 0) [a[0], a[first]] = [a[first], a[0]];
  return a;
}

// ---------- Globen ----------
const canvas = $('globe');
const globe = new Globe(canvas);
globe.drawBase(land);
globe.autoRotate = false;
const labelsEl = $('labels');
let labels = []; // { lat, lon, el, r }

function placeCanvas() {
  if (mobile()) {
    const top = document.querySelector('.st-head').getBoundingClientRect().bottom;
    const h = Math.max(220, Math.round(innerHeight * 0.40));
    Object.assign(canvas.style, { top: `${top}px`, height: `${h}px` });
    Object.assign(labelsEl.style, { top: `${top}px`, height: `${h}px` });
    globe.setViewShift(0);
    globe.setViewLift(0, 1);
  } else {
    Object.assign(canvas.style, { top: '0px', height: '100%' });
    Object.assign(labelsEl.style, { top: '0px', height: '100%' });
    globe.setViewShift(Math.round(Math.min(230, innerWidth * 0.17)));
    globe.setViewLift(Math.round(Math.min(60, innerHeight * 0.06)), 1);
  }
  layoutDock();
}
function layoutDock() {
  if (!mobile()) { document.body.style.removeProperty('--dock-top'); return; }
  const r = canvas.getBoundingClientRect();
  document.body.style.setProperty('--dock-top', `${Math.round(r.bottom)}px`);
  const t = document.getElementById('track');
  if (t) document.body.style.setProperty('--card-top', `${Math.round(r.bottom + t.offsetHeight)}px`);
}
addEventListener('resize', () => { placeCanvas(); renderTrack(); });

globe.onFrame(() => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const l of labels) {
    const p = globe.project(latLonToVec3(l.lat, l.lon, l.r ?? 1.02));
    const vis = p.facing > 0.12 && p.x > 0 && p.x < w && p.y > 0 && p.y < h;
    l.el.style.opacity = vis ? String(Math.min(1, (p.facing - 0.12) * 5)) : '0';
    l.el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
  }
});

function setLabels(list) {
  labelsEl.textContent = '';
  labels = list.map(l => {
    const el = document.createElement('div');
    el.className = `st-label ${l.cls ?? ''}`;
    el.innerHTML = l.html;
    labelsEl.append(el);
    return { ...l, el };
  });
  globe.invalidate();
}

const ll = e => ({ lat: e.location.coordinates[1], lon: e.location.coordinates[0] });

/** Ritar markörerna på klotets bild (ekvirektangulärt, beslut 4). */
function drawOverlay() {
  const ctx = globe.overlayContext();
  const W = ctx.canvas.width, H = ctx.canvas.height, k = W / 4096;
  const px = (lat, lon) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
  const ring = (e, r, fill, stroke, lw) => {
    const { lat, lon } = ll(e); const [x, y] = px(lat, lon);
    const rx = r * k / Math.max(0.25, Math.cos(lat * Math.PI / 180));
    ctx.beginPath(); ctx.ellipse(x, y, rx, r * k, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw * k; ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  if (S.mode === 'medan' && S.anchor) {
    for (const c of S.cands) {
      const col = CAT[c.e.category]?.color ?? '#ecdfc2';
      if (c.rel === 'together') ring(c.e, 9, col, '#0b1219', 3);
      else ring(c.e, 7, null, col, 3.5);
    }
  }
  for (const e of S.events) {
    if (S.mode === 'gissa' && !S.guess && e === S.events[1]) { ring(e, 20, null, '#ecdfc2', 4); continue; }
    const now = stateAt(e, S.year).state === 'now';
    const col = CAT[e.category]?.color ?? '#d6b06a';
    if (now) { ring(e, 34, 'rgba(214,176,106,0.28)'); ring(e, 16, col, '#0b1219', 4); }
    else ring(e, 15, 'rgba(11,18,25,0.55)', col, 4);
  }
  if (S.mode === 'medan' && S.anchor && !S.events.includes(S.anchor)) { ring(S.anchor, 30, 'rgba(214,176,106,0.25)'); ring(S.anchor, 16, '#d6b06a', '#0b1219', 4); }
  globe.commitOverlay();
}

let currentArcFrom = 0;
function setArcs() {
  const pairs = [];
  if (S.showVav) for (const [a, b] of S.vav) if (BY_ID[a] && BY_ID[b]) pairs.push([BY_ID[a], BY_ID[b]]);
  currentArcFrom = pairs.length;
  const hideCurrent = S.mode === 'gissa' && !S.guess;
  if (S.events.length >= 2 && !hideCurrent) for (const b of S.events.slice(1)) pairs.push([S.events[0], b]);
  globe.setArcs(pairs.map(([a, b]) => [[ll(a).lat, ll(a).lon], [ll(b).lat, ll(b).lon]]));
  styleArcs();
}
/** Tråden lyser i mässing bara när alla händelser pågår vid nålens år; annars är den slak och blek. */
function styleArcs() {
  const ch = globe.arcGroup.children;
  const tight = S.events.length >= 2 && S.events.every(e => stateAt(e, S.year).state === 'now');
  for (let i = 0; i < ch.length / 2; i++) {
    const edge = ch[2 * i].material, line = ch[2 * i + 1].material;
    if (i < currentArcFrom) { edge.opacity = 0.25; line.opacity = 0.35; line.color.set('#a9a08c'); continue; }
    edge.opacity = tight ? 0.6 : 0.35;
    line.opacity = tight ? 1 : 0.5;
    line.color.set(tight ? '#f3cf7f' : '#a9a08c');
  }
  globe.invalidate();
}

function frame(events, zoomHint) {
  const m = midpoint(events);
  const maxAng = Math.max(...events.slice(1).map(e => distanceKm(events[0], e))) / 6371 * 180 / Math.PI;
  globe.flyTo(m.lat, m.lon, 1300);
  const k = mobile() ? 1.15 : 0.86;
  globe.setZoom(k * (zoomHint ?? (maxAng < 12 ? 2 : maxAng < 30 ? 1.45 : maxAng < 70 ? 1 : 0.88)));
}

// ---------- Dubbelspåret ----------
const lanesEl = $('lanes'), needle = $('needle'), overlap = $('overlap');
const xOf = y => (y - S.axis.from) / (S.axis.to - S.axis.from) * 100;

function renderTrack() {
  for (const el of lanesEl.querySelectorAll('.st-lane')) el.remove();
  const hidden = S.mode === 'gissa' && !S.guess;
  const lens = S.mode === 'medan' && S.anchor && !S.partner;
  const evs = lens ? [S.anchor] : S.events;
  evs.forEach((e, i) => {
    const lane = document.createElement('div');
    lane.className = 'st-lane';
    lane.style.setProperty('--c', CAT[e.category]?.color ?? '#d6b06a');
    const point = e.start === e.end;
    const open = /^\.\./.test(e.edtf ?? '');
    const isHidden = hidden && i === 1;
    lane.innerHTML = `<div class="st-lane-head"><i class="st-dot"></i><span class="st-lane-t">${esc(sv(e.title))}</span>
      <span class="st-lane-when">${isHidden ? 'år: ?' : esc(spanText(e))}</span><span class="st-lane-state" data-i="${i}"></span></div>
      <div class="st-rail"><div class="st-bar ${point ? 'is-point' : ''} ${open ? 'is-open' : ''} ${isHidden ? 'is-hidden' : ''}"></div></div>`;
    lanesEl.insertBefore(lane, overlap);
    const bar = lane.querySelector('.st-bar');
    const place = () => {
      if (isHidden) { bar.style.left = '0%'; bar.style.width = '100%'; return; }
      if (point) { bar.style.left = `${xOf(e.start + 0.5)}%`; return; }
      const l = xOf(e.start), r = xOf(e.end + 1);
      bar.style.left = `${l}%`; bar.style.width = `${Math.max(0, r - l)}%`;
    };
    if (S._revealIdx === i) { // avslöjandet: baren glider från hela bredden till sin plats
      bar.style.left = '0%'; bar.style.width = '100%'; bar.classList.add('is-hidden');
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.classList.remove('is-hidden'); bar.classList.add('is-reveal'); place(); }));
      S._revealIdx = null;
    } else place();
  });
  if (lens) renderDensity();
  // Det gemensamma fältet (samtidigt) eller klammern (så här långt isär)
  const show = evs.length >= 2 && !hidden;
  overlap.hidden = !show;
  if (show) {
    const g = spread(evs);
    const lo = g === 0 ? Math.max(...evs.map(e => e.start)) : Math.min(...evs.map(e => e.end)) + 1;
    const hi = g === 0 ? Math.min(...evs.map(e => e.end)) + 1 : Math.max(...evs.map(e => e.start));
    overlap.className = `st-overlap ${g === 0 ? 'is-together' : 'is-gap'}`;
    overlap.style.left = `${xOf(lo)}%`;
    overlap.style.width = `${Math.max(0.6, xOf(hi) - xOf(lo))}%`;
    $('overlap-label').textContent = gapText(evs);
  }
  // Axeln
  const ax = $('axis');
  ax.innerHTML = ticks(S.axis, mobile() ? 4 : 7).filter(y => xOf(y) > 6 && xOf(y) < 94).map(y => `<span style="left:${xOf(y)}%">${esc(yearText(y))}</span>`).join('');
  lanesEl.setAttribute('aria-valuemin', String(S.axis.from));
  lanesEl.setAttribute('aria-valuemax', String(S.axis.to));
  updateNeedle();
  layoutDock();
}

/** Medan …: en täthetsremsa under ankarets spår, hur många händelser som pågår eller ligger nära, år för år. */
function renderDensity() {
  const lane = document.createElement('div');
  lane.className = 'st-lane st-density';
  const bins = 60, counts = new Array(bins).fill(0);
  const span = S.axis.to - S.axis.from;
  for (const c of S.cands) {
    const a = Math.max(0, Math.floor((c.e.start - S.axis.from) / span * bins));
    const b = Math.min(bins - 1, Math.floor((c.e.end - S.axis.from) / span * bins));
    for (let i = a; i <= b; i++) counts[i]++;
  }
  const max = Math.max(1, ...counts);
  lane.innerHTML = `<div class="st-lane-head"><span class="st-lane-t">Allt annat på klotet, samtidigt eller nära i tid</span>
    <span class="st-lane-when">${S.cands.length} händelser</span></div>
    <div class="st-rail st-bins">${counts.map(n => `<i style="height:${Math.round(n / max * 100)}%"></i>`).join('')}</div>`;
  lanesEl.insertBefore(lane, overlap);
}

function updateNeedle() {
  needle.style.left = `${xOf(S.year + 0.5)}%`;
  $('needle-year').textContent = yearText(S.year);
  $('year-big').textContent = yearText(S.year);
  lanesEl.setAttribute('aria-valuenow', String(Math.round(S.year)));
  lanesEl.setAttribute('aria-valuetext', `${yearText(S.year)}. ${statusText()}`);
  const evs = S.mode === 'medan' && S.anchor && !S.partner ? [S.anchor] : S.events;
  for (const el of lanesEl.querySelectorAll('.st-lane-state')) {
    const e = evs[+el.dataset.i];
    if (!e) continue;
    const hidden = S.mode === 'gissa' && !S.guess && +el.dataset.i === 1;
    el.textContent = hidden ? '' : stateText(e, S.year);
    el.classList.toggle('is-now', !hidden && stateAt(e, S.year).state === 'now');
  }
  $('track-status').innerHTML = statusText(true);
  document.body.classList.toggle('is-tight', S.events.length >= 2 && S.events.every(e => stateAt(e, S.year).state === 'now') && !(S.mode === 'gissa' && !S.guess));
  styleArcs();
  scheduleOverlay();
  updateFullLink();
}
function statusText(html = false) {
  const b = s => html ? `<b>${s}</b>` : s;
  if (S.mode === 'gissa' && !S.guess) return `${b('Gissa först.')} Var på spåret ligger den andra händelsen?`;
  if (S.mode === 'medan' && S.anchor && !S.partner) return `${b('Medan ' + esc(sv(S.anchor.title)).toLowerCase() + ' …')} Tryck på en prick på klotet eller i listan.`;
  if (S.events.length < 2) return '';
  const tight = S.events.every(e => stateAt(e, S.year).state === 'now');
  if (tight) return `${b('Tråden är spänd.')} Allt pågår samtidigt det här året.`;
  return spread(S.events) === 0
    ? `Inte samtidigt just här. ${b('Dra nålen in i det ljusa fältet.')}`
    : `De möts aldrig: ${b(gapText(S.events))}. Tråden förblir slak.`;
}
let overlayDue = false;
function scheduleOverlay() {
  if (overlayDue) return;
  overlayDue = true;
  requestAnimationFrame(() => { overlayDue = false; drawOverlay(); });
}

function setYear(y, { snap = false } = {}) {
  y = Math.round(Math.max(S.axis.from, Math.min(S.axis.to, y)));
  if (snap) {
    const tol = (S.axis.to - S.axis.from) * 0.018;
    const evs = S.mode === 'medan' && S.anchor && !S.partner ? [S.anchor] : S.events;
    const marks = evs.flatMap(e => [e.start, e.end]);
    const near = marks.reduce((best, m) => Math.abs(m - y) < Math.abs(best - y) ? m : best, Infinity);
    if (Math.abs(near - y) <= tol) y = near;
  }
  S.year = y;
  updateNeedle();
}
let tween = null;
function glideTo(y, ms = 900) {
  const from = S.year, t0 = performance.now();
  cancelAnimationFrame(tween);
  const step = t => {
    const s = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - s, 3);
    setYear(from + (y - from) * e);
    if (s < 1) tween = requestAnimationFrame(step);
  };
  tween = requestAnimationFrame(step);
}

function yearFromX(clientX) {
  const r = lanesEl.getBoundingClientRect();
  const f = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
  return S.axis.from + f * (S.axis.to - S.axis.from);
}
let dragging = false;
lanesEl.addEventListener('pointerdown', ev => {
  if (S.mode === 'gissa' && !S.guess) return;
  dragging = true; lanesEl.setPointerCapture(ev.pointerId); cancelAnimationFrame(tween);
  setYear(yearFromX(ev.clientX), { snap: true });
});
lanesEl.addEventListener('pointermove', ev => { if (dragging) setYear(yearFromX(ev.clientX), { snap: true }); });
lanesEl.addEventListener('pointerup', () => { dragging = false; });
lanesEl.addEventListener('keydown', ev => {
  const span = S.axis.to - S.axis.from, small = Math.max(1, Math.round(span / 100)), big = Math.max(1, Math.round(span / 10));
  const d = { ArrowRight: small, ArrowUp: small, ArrowLeft: -small, ArrowDown: -small, PageUp: big, PageDown: -big }[ev.key];
  if (d) { setYear(S.year + d); ev.preventDefault(); }
  if (ev.key === 'Home') { setYear(S.axis.from); ev.preventDefault(); }
  if (ev.key === 'End') { setYear(S.axis.to); ev.preventDefault(); }
});

/** Året där tråden först spänns (mitt i det gemensamma fältet), annars där den första händelsen slutar. */
function bestYear(evs) {
  const g = spread(evs);
  if (g === 0) {
    const lo = Math.max(...evs.map(e => e.start)), hi = Math.min(...evs.map(e => e.end));
    return Math.round((lo + hi) / 2);
  }
  return Math.min(...evs.map(e => e.end));
}

function updateFullLink() {
  const e = S.events[0] ?? S.anchor;
  if (!e) return;
  const { lat, lon } = ll(e);
  $('st-full').href = `index.html#y=${Math.round(S.year)}&c=${lat.toFixed(1)},${lon.toFixed(1)},1.4`;
}

// ---------- Korten ----------
const card = $('card');

function eventRow(e, d, { hideYear = false } = {}) {
  const img = d?.image?.file ? `<img src="${esc(d.image.file)}" alt="" loading="lazy">${d.image.kind === 'illustration' ? '<em>Illustration</em>' : ''}` : '<span class="st-noimg"></span>';
  return `<li class="st-ev" style="--c:${CAT[e.category]?.color ?? '#d6b06a'}">
    <div class="st-ev-img">${img}</div>
    <div class="st-ev-txt"><b>${esc(sv(e.title))}</b><span>${esc(sv(e.place))}</span>
    <span class="st-ev-when">${hideYear ? 'år: <b class="st-q">?</b>' : esc(spanText(e))}</span></div></li>`;
}

async function sourcesLine(evs) {
  await sourcesReady;
  const ids = [...new Set((await Promise.all(evs.map(detail))).flatMap(d => d.sources ?? []))];
  const list = ids.map(id => SOURCES?.[id]).filter(Boolean).slice(0, 4);
  return `<p class="st-src">Källor: ${list.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(' · ') || '–'}
    <span class="st-src-foot"><a href="index.html">Om källorna</a> · <a href="index.html">Rapportera fel</a> <i class="st-sketch-tag">skiss: leder till hela globen</i></span></p>`;
}

async function renderTradCard() {
  const p = PAIRS[S.idx];
  const evs = p.events;
  const ds = await Promise.all(evs.map(detail));
  const rel = p.ff.relation ?? relation(evs, NEAR);
  const km = Math.max(...evs.slice(1).map(e => distanceKm(evs[0], e)));
  card.innerHTML = `
    <p class="st-kicker"><span class="st-rel st-rel-${rel}">${SHAPE[rel]} ${RELATION_WORD[rel]}</span> · ${esc(kmText(km))} fågelvägen · ${esc(gapText(evs))}</p>
    <h2 class="st-fact">${esc(sv(p.ff.text))}</h2>
    <ul class="st-evs">${evs.map((e, i) => eventRow(e, ds[i])).join('')}</ul>
    <div class="st-actions">
      <button type="button" class="st-btn" data-act="prev" aria-label="Föregående tråd">←</button>
      <button type="button" class="st-btn st-primary" data-act="next">Nästa tråd →</button>
      ${flipBtn(evs)}
      <button type="button" class="st-btn" data-act="medan">Medan ${esc(lowerFirst(sv(firstAnchor(evs).title)))} …</button>
    </div>
    <p class="st-count">Tråd ${S.idx + 1} av ${PAIRS.length} · alla är fun facts ur datan</p>
    ${await sourcesLine(evs)}`;
}
// Bara inledande småord får liten bokstav efter "Medan" (namn behåller sin stora bokstav: "Medan Angkor Wat byggs")
/** På var sin sida av jorden: klotet kan bara visa den ena platsen åt gången, så en knapp vänder det. */
const flipBtn = evs => evs.length >= 2 && Math.max(...evs.slice(1).map(e => distanceKm(evs[0], e))) > 11000
  ? '<button type="button" class="st-btn" data-act="flip">Vänd klotet ↻</button>' : '';
const lowerFirst = s => /^(De|Den|Det|En|Ett)\s/.test(s ?? '') ? s[0].toLowerCase() + s.slice(1) : s;

async function renderGissaCard() {
  const p = GUESS[S.gOrder[S.gIdx]];
  const [a, b] = p.events;
  const ds = await Promise.all([a, b].map(detail));
  const limit = nearLimit(NEAR, Math.min(a.end, b.end));
  const rel = p.ff.relation ?? relation([a, b], NEAR);
  const opts = ['together', 'near', 'apart'].map(r => `
    <button type="button" class="st-guess st-rel-${r} ${S.guess === r ? 'is-picked' : ''} ${S.guess && r === rel ? 'is-right' : ''}" data-guess="${r}" ${S.guess ? 'disabled' : ''}>
      <span class="st-shape" aria-hidden="true">${SHAPE[r]}</span><span class="st-letter" aria-hidden="true">${LETTER[r]}</span>
      <b>${RELATION_WORD[r]}</b><small>${relationDefinition(r, limit)}</small></button>`).join('');
  const head = `<p class="st-kicker">Gissa först · par ${S.gIdx + 1} av ${GUESS.length} · ${esc(kmText(distanceKm(a, b)))} isär på klotet</p>`;
  if (!S.guess) {
    card.innerHTML = `${head}
      <h2 class="st-q-title">Hur låg de här två i tid?</h2>
      <div class="st-guesses" role="group" aria-label="Din gissning">${opts}</div>
      <ul class="st-evs">${eventRow(a, ds[0])}${eventRow(b, ds[1], { hideYear: true })}</ul>
      <p class="st-count">Inga poäng. Svaret visas på spåret och på klotet.</p>`;
    return;
  }
  const right = S.guess === rel;
  card.innerHTML = `${head}
    <p class="st-verdict ${right ? 'is-right' : 'is-surprise'}">${right ? 'Du anade rätt.' : 'Överraskning!'}
      Du gissade <b>${SHAPE[S.guess]} ${RELATION_WORD[S.guess]}</b>. Det var <b>${SHAPE[rel]} ${RELATION_WORD[rel]}</b>: ${esc(gapText([a, b]))}.</p>
    <h2 class="st-fact">${esc(sv(p.ff.text))}</h2>
    <ul class="st-evs">${eventRow(a, ds[0])}${eventRow(b, ds[1])}</ul>
    <div class="st-actions">
      <button type="button" class="st-btn st-primary" data-act="gnext">Nästa par →</button>
      ${flipBtn([a, b])}
      <button type="button" class="st-btn" data-act="medan">Medan ${esc(lowerFirst(sv(firstAnchor([a, b]).title)))} …</button>
    </div>
    <p class="st-count">Tråden ligger nu i din väv (${S.vav.length}). Dra nålen för att se när den spänns.</p>
    ${await sourcesLine([a, b])}`;
}

async function renderMedanCard() {
  const a = S.anchor;
  if (S.partner) {
    const b = S.partner;
    const ds = await Promise.all([a, b].map(detail));
    const rel = relation([a, b], NEAR);
    const ff = PAIRS.find(p => p.events.length === 2 && p.events.includes(a) && p.events.includes(b));
    card.innerHTML = `
      <p class="st-kicker"><span class="st-rel st-rel-${rel}">${SHAPE[rel]} ${RELATION_WORD[rel]}</span> · ${esc(kmText(distanceKm(a, b)))} fågelvägen · ${esc(gapText([a, b]))}</p>
      ${ff ? `<h2 class="st-fact">${esc(sv(ff.ff.text))}</h2>` : `<h2 class="st-q-title">Din egen tråd</h2>
        <p class="st-note">Ingen fun fact är skriven om det här paret än. Allt du ser är årtal och platser ur datan.</p>`}
      <ul class="st-evs">${eventRow(a, ds[0])}${eventRow(b, ds[1])}</ul>
      <div class="st-actions">
        <button type="button" class="st-btn st-primary" data-act="back">← Fler medan ${esc(lowerFirst(sv(a.title)))}</button>
        ${flipBtn([a, b])}
        <button type="button" class="st-btn" data-act="anchor-b">Medan ${esc(lowerFirst(sv(b.title)))} …</button>
        ${ff ? '' : '<button type="button" class="st-btn st-sketch" data-act="suggest" title="Skiss: skickar paret till förslagsformuläret">Föreslå som fun fact <i>skiss</i></button>'}
      </div>
      ${await sourcesLine([a, b])}`;
    return;
  }
  const tog = S.cands.filter(c => c.rel === 'together').length;
  const far = S.cands.slice().sort((x, y) => (y.rel === 'together') - (x.rel === 'together') || y.km - x.km).slice(0, mobile() ? 5 : 7);
  card.innerHTML = `
    <p class="st-kicker">Medan … · ${esc(spanText(a))} · ${esc(sv(a.place))}</p>
    <h2 class="st-q-title">Medan ${esc(lowerFirst(sv(a.title)))} …</h2>
    <p class="st-note"><span class="st-rel st-rel-together">● ${tog} pågår samtidigt</span> <span class="st-rel st-rel-near">◆ ${S.cands.length - tog} nära i tid</span>
      <small>Nära i tid = ${S.window.limit} år eller mindre ifrån (samma gräns som fun facts använder).</small>
      ${isOpen(a) ? '<small>Obs: början på den här händelsen är okänd. Startåret i datan är en gräns för visningen, så listan kan visa för mycket.</small>' : ''}</p>
    <p class="st-sub">Längst bort på klotet:</p>
    <ol class="st-far">${far.map(c => `<li><button type="button" data-pick="${esc(c.e.id)}" style="--c:${CAT[c.e.category]?.color}">
      <span class="st-shape">${SHAPE[c.rel]}</span><span class="st-far-t"><b>${esc(sv(c.e.title))}</b><small>${esc(sv(c.e.place))} · ${esc(spanText(c.e))}</small></span>
      <span class="st-far-km">${esc(kmText(c.km).replace('cirka ', ''))}</span></button></li>`).join('')}</ol>
    <div class="st-actions">
      <button type="button" class="st-btn" data-act="antipod">Visa andra sidan jorden</button>
      <button type="button" class="st-btn" data-act="trad">← Tillbaka till tråden</button>
    </div>`;
}

card.addEventListener('click', ev => {
  const t = ev.target.closest('button');
  if (!t) return;
  if (t.dataset.guess) return answer(t.dataset.guess);
  if (t.dataset.pick) return pickPartner(BY_ID[t.dataset.pick]);
  const act = t.dataset.act;
  if (act === 'next') { S.idx = (S.idx + 1) % PAIRS.length; showTrad(); }
  if (act === 'prev') { S.idx = (S.idx - 1 + PAIRS.length) % PAIRS.length; showTrad(); }
  if (act === 'gnext') { S.gIdx = (S.gIdx + 1) % GUESS.length; showGissa(); }
  if (act === 'medan') showMedan(firstAnchor(S.events));
  if (act === 'anchor-b') showMedan(S.partner);
  if (act === 'back') { S.partner = null; showMedan(S.anchor, { keepView: true }); }
  if (act === 'trad') setMode('trad');
  if (act === 'antipod') { const { lat, lon } = ll(S.anchor); globe.flyTo(-lat, lon > 0 ? lon - 180 : lon + 180, 1600); }
  if (act === 'flip') { S._flip = ((S._flip ?? 0) + 1) % S.events.length; const { lat, lon } = ll(S.events[S._flip]); globe.flyTo(lat, lon, 1400); }
  if (act === 'suggest') { t.textContent = 'Skiss: här skulle paret skickas till förslagsformuläret'; t.disabled = true; }
});

// ---------- Lägen ----------
const isOpen = e => /^\.\./.test(e.edtf ?? '');
/** Medan … utgår helst från en händelse med känd början (en öppen början är en visningsgräns, inte en källuppgift). */
const firstAnchor = evs => evs.find(e => !isOpen(e)) ?? evs[0];
function setMode(mode) {
  S.mode = mode;
  for (const b of document.querySelectorAll('.st-modes button')) b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  document.body.dataset.mode = mode;
  if (mode === 'trad') showTrad();
  if (mode === 'gissa') showGissa();
  if (mode === 'medan') showMedan(firstAnchor(S.events.length ? S.events : PAIRS[S.idx].events));
}
document.querySelector('.st-modes').addEventListener('click', ev => {
  const b = ev.target.closest('button[data-mode]');
  if (b) setMode(b.dataset.mode);
});

function showPair(evs) {
  S.events = evs;
  S.axis = axisFor(evs);
  S.axis.to = Math.min(S.axis.to, Math.max(LAST_YEAR, ...evs.map(e => e.end)));
  S.year = bestYear(evs);
  const dist = evs.length >= 2 ? Math.max(...evs.slice(1).map(e => distanceKm(evs[0], e))) : 0;
  const m = evs.length >= 2 ? midpoint(evs) : null;
  setLabels([
    ...evs.map((e, i) => ({ ...ll(e), html: `<span>${esc(sv(e.title))}</span>`, cls: `st-label-ev ${S.mode === 'gissa' && !S.guess && i === 1 ? 'is-hidden' : ''}` })),
    ...(m && !m.wide && !(S.mode === 'gissa' && !S.guess) && evs.length === 2 ? [{ lat: m.lat, lon: m.lon, r: 1.07, html: esc(kmText(dist)), cls: 'st-label-km' }] : []),
  ]);
  setArcs();
  renderTrack();
  frame(evs);
}

async function showTrad() {
  S.anchor = S.partner = null; S.cands = [];
  showPair(PAIRS[S.idx].events);
  S.ff = PAIRS[S.idx].ff;
  history.replaceState(null, '', `?ff=${S.ff.id}`);
  await renderTradCard();
}

async function showGissa() {
  S.guess = null; S.anchor = S.partner = null; S.cands = [];
  const p = GUESS[S.gOrder[S.gIdx]];
  S.ff = p.ff;
  showPair(p.events);
  // Axeln får inte avslöja svaret: före gissningen är den ett neutralt fönster kring den kända händelsen
  const a = p.events[0], w = Math.max(150, 3 * nearLimit(NEAR, a.end));
  S.axis = { from: a.start - w, to: Math.min(LAST_YEAR, a.end + w) };
  S.year = a.start;
  renderTrack();
  await renderGissaCard();
}

async function answer(g) {
  S.guess = g;
  const p = GUESS[S.gOrder[S.gIdx]];
  addToVav(p.events);
  S._revealIdx = 1;
  showPair(p.events);
  S.year = p.events[0].start;
  updateNeedle();
  glideTo(bestYear(p.events), 1100);
  await renderGissaCard();
}

function addToVav(evs) {
  const key = [evs[0].id, evs[1].id];
  if (!S.vav.some(([a, b]) => a === key[0] && b === key[1])) S.vav.push(key);
  localStorage.setItem(VAV_KEY, JSON.stringify(S.vav));
  $('vav-n').textContent = String(S.vav.length);
}

async function showMedan(anchor, { keepView = false } = {}) {
  S.mode = 'medan';
  document.body.dataset.mode = 'medan';
  for (const b of document.querySelectorAll('.st-modes button')) b.setAttribute('aria-pressed', String(b.dataset.mode === 'medan'));
  S.anchor = anchor; S.partner = null; S.events = []; S.ff = null;
  const limit = nearLimit(NEAR, anchor.end);
  S.window = { limit, from: anchor.start - limit, to: anchor.end + limit };
  S.cands = EVENTS.filter(e => e !== anchor && gapBetween(e, anchor) <= limit)
    .map(e => ({ e, rel: gapBetween(e, anchor) === 0 ? 'together' : 'near', km: distanceKm(anchor, e) }))
    .filter(c => c.km >= 50);
  // Långa händelser (riken, epoker) som täcker hela fönstret drar ut axeln: axeln är fönstret, inte händelserna
  S.axis = { from: S.window.from, to: S.window.to };
  S.year = Math.round((anchor.start + anchor.end) / 2);
  setLabels([{ ...ll(anchor), html: `<span>${esc(sv(anchor.title))}</span>`, cls: 'st-label-ev st-label-anchor' }]);
  setArcs();
  renderTrack();
  if (!keepView) { const { lat, lon } = ll(anchor); globe.flyTo(lat, lon, 1200); globe.setZoom(1); }
  await renderMedanCard();
}

async function pickPartner(b) {
  if (!b) return;
  S.partner = b;
  const a = S.anchor;
  showPair([a, b]);
  S.anchor = a; S.partner = b;
  await renderMedanCard();
}

// Ett tryck på en prick i Medan … knyter en tråd dit (inte efter ett drag)
let downAt = null;
canvas.addEventListener('pointerdown', ev => { downAt = [ev.clientX, ev.clientY]; });
canvas.addEventListener('click', ev => {
  if (S.mode !== 'medan' || !S.anchor || S.partner || !downAt) return;
  if (Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 6) return;
  const p = globe.pickLatLon(ev.clientX, ev.clientY);
  if (!p) return;
  let best = null, bd = Infinity;
  for (const c of S.cands) {
    const { lat, lon } = ll(c.e);
    const d = Math.hypot(lat - p.lat, (lon - p.lon) * Math.cos(p.lat * Math.PI / 180));
    if (d < bd) { bd = d; best = c; }
  }
  if (best && bd < 4 / globe.zoom) pickPartner(best.e);
});

// ---------- Väven och klassläget ----------
$('vav-n').textContent = String(S.vav.length);
$('btn-vav').addEventListener('click', ev => {
  S.showVav = !S.showVav;
  ev.currentTarget.setAttribute('aria-pressed', String(S.showVav));
  setArcs();
  if (S.showVav) { globe.setZoom(0.9); }
});
function setKlass(on) {
  document.body.classList.toggle('klass', on);
  $('btn-klass').setAttribute('aria-pressed', String(on));
  placeCanvas(); renderTrack();
}
$('btn-klass').addEventListener('click', () => setKlass(!document.body.classList.contains('klass')));

// ---------- Start ----------
placeCanvas();
if (params.get('klass')) setKlass(true);
if (params.get('vav')) { // provläge för skärmbilder: fyll väven med de första N paren
  for (const p of GUESS.slice(0, +params.get('vav'))) addToVav(p.events);
  S.showVav = true; $('btn-vav').setAttribute('aria-pressed', 'true');
}
const startMode = params.get('m') ?? 'trad';
document.body.dataset.mode = startMode;
if (startMode === 'medan') { S.mode = 'medan'; setMode('medan'); } else setMode(startMode);
if (params.get('guess') && startMode === 'gissa') answer(params.get('guess'));
if (params.get('pick') && startMode === 'medan') pickPartner(BY_ID[params.get('pick')]);
if (params.get('y')) setTimeout(() => setYear(+params.get('y')), 1500);
window.__st = S;
