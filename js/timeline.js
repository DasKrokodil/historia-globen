// Tidsreglaget äger det nuvarande året (arkitekturprincip 3).
// Beslut 4: segmenterad skala där nutiden får mer plats än forntiden.
import { formatYear, groupDigits, formatDate, isBCE, bce, BCE_TXT, parseYear, parseYearInput, yearParts, edtfSpan, dayParts, formatDay, monthStarts, roundDay, MONTHS_SHORT, CE_TXT, isVisibleReview, t, roundToStep, stepAt, formatDecimal, pluralUi } from './model.js';
import { selectEventsForDate } from './date-events.js';
import { say, clearStatus } from './ui/status.js';
import { ICON_PATHS, setIconLabel } from './ui/icons.js';
import { LANG, ui } from './i18n.js';
import { clampYear } from './year-clamp.js';
import { MIN_YEAR, MAX_YEAR } from './state.js'; // gränserna bor i state.js (#1141), så att url-state.js inte behöver importera hela tidsreglaget
export { MIN_YEAR, MAX_YEAR };

import { warpPos, warpYear } from './focus-warp.js';
import { metreFacts } from './time-metaphor.js';
import { HUMAN_SCALE, HUMAN_SCALES, scaleForYear, scaleEntryYear, nominal } from './time-scale.js';
export { HUMAN_SCALE, HUMAN_SCALES, scaleForYear };
// Alla delar och skarvar i tidsordning, över båda reglagen (människans reglage är "Före 3000 f.Kr." och "3000 f.Kr.–i dag", #1958)
export const SEGMENTS = HUMAN_SCALES.flatMap(s => s.segments);

const TICK_CHAR_PX = 6.3; // årtalens typsnitt (IBM Plex Mono, 10,5 px) är 0,6 em bredare per tecken
// Gränsen mellan två segment är ett runt årtal: -500 (astronomiskt) är 501 f.Kr., men segmentet heter 500 f.Kr. (nominal, js/time-scale.js, #1088).
/** Skalnamnet för ett segment, bara årtal på valt språk: "3000–500 f.Kr.", "500 f.Kr.–1000", "sedan 1800". */
export function segmentLabel(s, scale = HUMAN_SCALE) {
  const from = nominal(s.from), to = nominal(s.to);
  if (s.to === scale.to) return ui('time.since', { start: formatYear(from) });
  if (isBCE(from) && isBCE(to)) return `${groupDigits(bce(from))}–${groupDigits(bce(to))} ${BCE_TXT}`;
  return `${formatYear(from)}–${formatYear(to)}`;
}
// Utan skala: reglaget som året hör till (scaleForYear). Gränsåret mellan två delar hör till delen som slutar där.
const segFor = (y, scale = scaleForYear(y)) => scale.segments.find(s => y <= s.to) ?? scale.segments.at(-1);
/** Segmentet som ett år ligger i (den synliga skalan, #1313). */
export const segmentAt = (y, scale = scaleForYear(y)) => segFor(clampYear(y, scale), scale);

/**
 * Skalan i ett segment (#1313): hur många år en tiondel av tidslinjen rymmer där, räknat ur segmentets egna fält
 * ((to - from) år på (b - a) av tidslinjen), avrundat till två gällande siffror ("cirka 370 år", inte "369,2"). Inga tal skrivs för hand:
 * ändras SEGMENTS ändras texterna med.
 */
export function yearsPerTenth(s) {
  const exact = (s.to - s.from) / (s.b - s.a) / 10;
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(exact)) - 1);
  return Math.round(exact / unit) * unit;
}
/** Skarvarna: lägena på tidslinjen där ett segment slutar och nästa börjar, med skalan på var sida. */
export const SEAMS = HUMAN_SCALES.flatMap(s => s.seams);
const fmtScale = s => groupDigits(yearsPerTenth(s));
/**
 * Skalbytet i vardagsord (#3499): när besökaren flyttar året över en skarv säger skalraden om tiden nu går snabbare ("varje steg är längre")
 * eller långsammare, i stället för det gamla "en tiondel ≈ 370 år" som ingen förstod. Riktningen räknas ur samma tal som förut
 * (`yearsPerTenth`, ur segmentens egna fält); inget tal visas. Är skillnaden liten (skarven mellan reglagen, 1400 mot 1250 år, och bara cirka 12 %)
 * märks den inte på reglaget och inget sägs. Ingen mening finns utan ett byte: skalraden är inte längre en ständig rad.
 */
export const SCALE_NOTE_MIN_RATIO = 1.25;
export function scaleText(y, from = null, scale = scaleForYear(y)) {
  const s = segmentAt(y, scale);
  if (!from || from === s) return '';
  const ratio = yearsPerTenth(s) / yearsPerTenth(from);
  if (ratio >= SCALE_NOTE_MIN_RATIO) return ui('scale.faster');
  if (ratio <= 1 / SCALE_NOTE_MIN_RATIO) return ui('scale.slower');
  return '';
}
const segForPos = (p, scale) => scale.segments.find(s => p <= s.b) ?? scale.segments.at(-1);

/**
 * Steget mellan årtalen på fokusskalan (#1321): det minsta jämna steget (1, 2, 5, 10, 20, 25, 50 … 100 000 år och
 * vidare) där spannet ger högst `fit` årtal. Förut slutade listan vid 1000 och föll till 2000, så ett spann på
 * 60 000 år gav trettio årtal där fyra till elva får plats.
 */
export function focusTickStep(span, fit) {
  for (let base = 1; ; base *= 10) {
    for (const m of [1, 2, 5]) {
      const step = base * m;
      if (span / step <= fit) return step;
      // 25, 250, 2500 … ligger mellan 20 och 50 i de små stegen (som förut)
      if (m === 2 && span / (base * 2.5) <= fit && base >= 10) return base * 2.5;
    }
  }
}

export function yearToPos(y, scale = scaleForYear(y)) {
  y = clampYear(y, scale);
  const s = segFor(y, scale);
  return s.a + (y - s.from) / (s.to - s.from) * (s.b - s.a);
}
/** Året vid ett läge på ett reglage; reglaget måste anges, eftersom ett läge inte säger vilket reglage det gäller. */
export function posToYear(p, scale) {
  p = Math.max(0, Math.min(1, p));
  const s = segForPos(p, scale);
  return Math.round(s.from + (p - s.a) / (s.b - s.a) * (s.to - s.from));
}
/**
 * Hör ett spann (från och med första till och med sista året) till ett reglage? Ja om något av dess år gör det, gränsåren inräknade (#1958).
 * Ett spann som slutar -2999 (3000 f.Kr.) hör alltså till båda reglagen: i det första ritas det ända till kanten, och i det historiska som en
 * punkt vid början. Ett spann som slutar -3000 hör bara till det första, och ett som börjar -2999 bara till det historiska.
 */
export const spanInScale = (from, to, scale) => !(to < scale.from || from > scale.to);
/** Hur många år som ryms i en viss andel av reglaget vid ett givet år. */
export function yearsAcross(y, fraction, scale = scaleForYear(y)) {
  const s = segFor(clampYear(y, scale), scale);
  return (s.to - s.from) / (s.b - s.a) * fraction;
}
// Året vid ett läge på reglaget, utan avrundning (samma räkning som posToYear).
function yearAtPos(p, scale) {
  const s = segForPos(p, scale);
  return s.from + (p - s.a) / (s.b - s.a) * (s.to - s.from);
}
/**
 * Samtidigt-fönstret räknat i reglagets läge (#1319, beslut 2026-11-13): kanterna är läget minus och plus `fraction` av
 * reglaget, och varje kant översätts till år för sig. Fönstret kan därför bli olika långt före och efter året vid en
 * segmentgräns inom ett reglage: vid år 1000 är det cirka 95 år bakåt, i det glesare segmentet, men bara cirka 50 år framåt, där
 * segmentet efter 1000 är tätare. Fönstret räknas på reglaget som året hör till (#1958). Inom ett segment är de två lika långa (samma som yearsAcross).
 * Vid reglagets ändar finns bara en kant; den används åt båda hållen (1,2 % av reglaget går inte att mäta bortom slutet).
 * Reglagets post kan ange ett minsta fönster (`windowMin`): före 10 000 f.Kr. är det 10 000 år åt varje håll, avtagande de sista 10 000 åren
 * fram till 10 000 f.Kr. (#1958).
 */
export function windowEdges(y, fraction, scale = scaleForYear(y)) {
  y = clampYear(y, scale);
  const p = yearToPos(y, scale);
  const lo = p - fraction >= 0 ? y - yearAtPos(p - fraction, scale) : null;
  const hi = p + fraction <= 1 ? yearAtPos(p + fraction, scale) - y : null;
  // Minsta fönster (#1958): i förhistoriens glesaste del är ett fönster på ett par tusen år ofta tomt, så reglagets post kan ange ett golv.
  // Golvet avtar mot slutet av delen det gäller (`to`), så att fönstret aldrig når långt in i delen efter, där fynden är tätare:
  // ett golv på 10 000 år vid 10 001 f.Kr. skulle fånga hundratals händelser vid 10 000 f.Kr. men 19 vid 9999 f.Kr. (docs/beslut/2026-11-19-tva-reglage-1958.md).
  const rule = scale.windowMin?.find(m => y <= m.to);
  const min = rule ? Math.min(rule.years, rule.to - y) : 0;
  return { before: Math.max(lo ?? hi, min), after: Math.max(hi ?? lo, min) };
}

// Under 10 år/s visas en decimal, annars heltal, så att knappen blir kort (till exempel "17 år/s" i stället för "17,17 år/s")
const fmtNum = r => r < 10 ? formatDecimal(r) : groupDigits(Math.round(r)); // "25 000 år/s" i förhistorien (#1320); decimaltecknet följer språket (#1101)
const fmtRate = r => ui('time.rateYears', { rate: fmtNum(r) });
// I fokusläget för korta krig (#204) räknas farten och stegen i dagar
const DAYS_PER_YEAR = 365.25;
const dayUnit = n => ui('time.dayNames')[n === '1' ? 0 : 1];
// Spelknappens ikoner: spela, pausa och spela igen (pil runt, #232); banorna delas med alla spelknappar (js/ui/icons.js, #4346)
const ICON_PLAY = ICON_PATHS.play;
const ICON_PAUSE = ICON_PATHS.pause;
const ICON_AGAIN = ICON_PATHS.again;
const fmtDays = r => { const n = fmtNum(r * DAYS_PER_YEAR); return ui('time.rateDays', { rate: n, unit: dayUnit(n) }); };

const SCALE_NOTE_MS = 3000; // så länge skalraden står kvar efter sista flytten (#1313; tre sekunder, #5345)
const MARK_NOTE_MS = 4000; // så länge markeringsnoten står kvar efter ett tryck på en markering (#3407, U-11)
/** Avståndet (andel av reglaget) från varje plats till närmaste annan plats av samma slag; Infinity om den är ensam. Samma plats räknas en gång (#3464). */
export function nearestGaps(positions) {
  const xs = [...new Set(positions)].sort((p, q) => p - q);
  return new Map(xs.map((x, i) => [x, Math.min(i ? x - xs[i - 1] : Infinity, i < xs.length - 1 ? xs[i + 1] - x : Infinity)]));
}
/**
 * Närmast pekpunkten (#4348): av punkter `{ x, y, ... }` den som ligger närmast (px, py), eller null när listan är tom. Vid lika avstånd vinner den första.
 * Används när träffytor under märkena överlappar, så att trycket går till märket närmast fingret och inte till det som råkar ligga överst.
 */
export function nearestPoint(px, py, points) {
  let best = null, bestD = Infinity;
  for (const p of points) {
    const d = Math.hypot(px - p.x, py - p.y);
    if (d < bestD) { best = p; bestD = d; }
  }
  return best;
}
/** Smal skärm (#4409): där slås Visste du?-romber närmare än CLUSTER_PX ihop till ett märke med antalet. */
const NARROW_QUERY = '(max-width: 760px)';
export const CLUSTER_PX = 20;
const DRAG_PX = 8; // så långt får fingret röra sig och trycket på en klunga ändå öppna listan
/**
 * Klungor (#4409): av punkterna `items` (med `x` i pixlar) slås de två närmaste grupperna ihop, om och om igen, så länge deras mitt
 * ligger närmare än `min`. Kvar blir grupper `{ x, items }` i ordning från vänster, minst `min` isär. x är medlemmarnas medelvärde.
 * Jämfört med att kedja ihop varje granne med nästa blir inte ett helt tätt block en enda jätteklunga.
 */
export function clusterByDistance(items, min = CLUSTER_PX) {
  const groups = [...items].sort((a, b) => a.x - b.x).map(item => ({ x: item.x, items: [item] }));
  for (;;) {
    let best = -1;
    for (let i = 0; i + 1 < groups.length; i++) {
      const d = groups[i + 1].x - groups[i].x;
      if (d < min && (best < 0 || d < groups[best + 1].x - groups[best].x)) best = i;
    }
    if (best < 0) return groups;
    const [a, b] = [groups[best], groups[best + 1]];
    const all = [...a.items, ...b.items];
    groups.splice(best, 2, { x: all.reduce((sum, m) => sum + m.x, 0) / all.length, items: all });
  }
}
const DENSITY_LIMIT = 80; // fler händelsemärken än så blir ett täthetsband i översikten (#1000)

/**
 * Skalorna ges som andra argument, en post eller en lista poster i tidsordning; utan argument används människans två reglage (#1511, #1958).
 * Reglaget som visas räknas ur året (`scale`): ingen annan del av tillståndet säger vilket det är, så `y=` och gamla länkar fungerar som förut.
 */
export class Timeline extends EventTarget {
  constructor({ track, thumb, segs, ticks, zones, dots, ffMarks, chapters, warMarks, markNote, scaleNote, playBtn, playIcon, stepBtns, speedBtn, pauseNote, pauseText, pauseGo, status }, scales = HUMAN_SCALES) {
    super();
    this.scales = Array.isArray(scales) ? scales : [scales];
    this._year = this.clampYear(1325);
    // Stegknapparnas tal kommer ur skalposten; index.html har samma tal som reserv, och tests/skalpost.test.mjs kontrollerar att de stämmer
    Array.from(stepBtns).forEach((button, i) => { button.dataset.step = String(this.scale.steps[i]); });
    Object.assign(this, { track, thumb, playBtn, playIcon, speedBtn, pauseNote, pauseText, pauseGo, status, stepBtns, segsEl: segs, ticksEl: ticks });
    this.playing = false;
    this._resume = false; // automatisk paus: knappen heter "Fortsätt"
    // Finns det mer att visa när tiden står i slutet? Den som lyssnar sätter den, till exempel
    // när ett krigs slutkort ännu inte har visats (#232). Annars blir knappen "Spela igen".
    this.hasMore = () => false;
    this.playEnd = null; // valfritt slutår för uppspelningen; reglagets spann ändras inte
    this.focus = null; // { from, to, fine }: tidslinjen inzoomad på ett spann (fokusläge, #109)
    this.range = null; // tidsintervallet { from, to } (#755), eller null
    this.focusLocked = false; // lektionsläget (#795) låser spannet: ett datum i årshoppet släpper det inte
    // Tidslåset (#1322): en funktion som ger { locked: true }, { locked: false, from, to } eller null (js/state.js, timeLock).
    // Den läses vid varje drag, klick, tangent och stegknapp; det som koden själv sätter (timeline.year = …) påverkas inte.
    this.lock = () => null;
    this.lockReason = ''; // hovertexten på de låsta stegknapparna
    // fine: ett kort krig (#204). Då är året ett decimaltal avrundat till hela dagar, och skalan,
    // stegen och farten räknas i dagar och månader.
    // Hastighet i år per sekund (#164). Det gamla sparade värdet ('hg-speed', ×-faktor) ignoreras.
    this.speed = this.scale.defaultSpeed;
    try { const v = Number(localStorage.getItem('hg-speed-ars')); if (this.scale.speeds.includes(v)) this.speed = v; } catch { /* utan lagring */ }
    this.zonesEl = zones ?? null; // osynliga träffytor under märkena (#3464); utan skiktet ritas inga
    this.dotsEl = dots; this.ffEl = ffMarks; this.chaptersEl = chapters; this.warEl = warMarks; this.markNote = markNote; this.scaleNoteEl = scaleNote; this._scaleTimer = 0; this._markTimer = 0;
    this._story = null; // kapitel och markeringar när man följer ett krig (#244)
    this._drawScale();
    addEventListener('resize', () => { if (this.focus) { this._drawScale(); this._drawStory(); } else this._hideOverlaps(); }); // antal årtal beror på bredden
    // Klungorna (#4409) räknas i pixlar: de ritas om när reglagets bredd ändras och när skärmen går över gränsen för smal skärm
    this._narrow = typeof matchMedia === 'function' ? matchMedia(NARROW_QUERY) : null;
    const redrawMarks = () => { if (this._marks) this.setMarks(...this._marks); };
    this._narrow?.addEventListener('change', redrawMarks);
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => { this._trackW = track.clientWidth; if (this._narrow?.matches) redrawMarks(); }).observe(track);

    speedBtn.addEventListener('click', () => {
      this.speed = this.scale.speeds[(this.scale.speeds.indexOf(this.speed) + 1) % this.scale.speeds.length];
      try { localStorage.setItem('hg-speed-ars', String(this.speed)); } catch { /* utan lagring */ }
      this._labelSpeed();
    });
    pauseGo?.addEventListener('click', () => this.play({ byUser: true }));
    this._labelPlay();
    this._labelSpeed();

    // Dra i reglaget
    const setFromX = x => {
      const r = track.getBoundingClientRect();
      this.setByUser(this.toYear((x - r.left) / r.width));
    };
    // Ett tryck på en klunga (#4409) flyttar inte året utan öppnar listan när fingret släpps; dras det i stället mer än DRAG_PX blir det ett vanligt drag
    track.addEventListener('pointerdown', e => {
      const press = this._press;
      this._press = null;
      if (this.locked) return;
      track.setPointerCapture(e.pointerId); this._held = true; this.pause();
      if (press) this._press = { ...press, id: e.pointerId, x: e.clientX, y: e.clientY };
      else setFromX(e.clientX);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) track.addEventListener(ev, e => {
      this._held = false;
      const press = this._press;
      if (!press || press.id !== e.pointerId) return;
      this._press = null;
      if (ev === 'pointerup') this._openCluster(press.mark);
    });
    track.addEventListener('pointermove', e => {
      if (!track.hasPointerCapture(e.pointerId)) return;
      if (this._press && Math.hypot(e.clientX - this._press.x, e.clientY - this._press.y) <= DRAG_PX) return;
      this._press = null;
      setFromX(e.clientX);
    });
    track.addEventListener('keydown', e => {
      if (this.locked) return;
      const big = e.shiftKey ? 10 : 1;
      // PageUp/PageDown är ett större steg (#1089): hundra år i historisk tid, men tio steg där upplösningen är grövre, så att
      // ett tryck i förhistorien blir 10 000 eller 1000 år och inte hoppar över hela tidslinjen
      const page = !this.focus && stepAt(this._year, this.scale) > 1 ? 10 : 100;
      const map = { ArrowLeft: -big, ArrowRight: big, ArrowDown: -big, ArrowUp: big, PageDown: -page, PageUp: page };
      if (e.key in map) { this.setByUser(this.stepFrom(this.year, map[e.key])); e.preventDefault(); }
      // Home och End går till ändarna av reglaget som syns (#1958); en pil, PageUp/PageDown, en stegknapp eller uppspelningen tar en över kanten
      // I Fokus är ändarna fokusspannets, också när spannet går över gränsen mellan reglagen (#1986)
      if (e.key === 'Home') { this.setByUser(this.focus ? this.focus.from : this.scale.from); e.preventDefault(); }
      if (e.key === 'End') { this.setByUser(this.focus ? this.focus.to : this.scale.to); e.preventDefault(); }
    });
    for (const b of stepBtns) b.addEventListener('click', () => { if (this.locked) return; this.pause(); this.setByUser(this.stepFrom(this.year, Number(b.dataset.step))); });
    playBtn.addEventListener('click', () => { if (this.locked) return; this.playing ? this.pause() : this.play({ byUser: true }); });
  }

  /** Allt som går att välja, över alla reglage: { from, to }. */
  get domain() { return { from: this.scales[0].from, to: this.scales.at(-1).to }; }
  /** Reglaget som visas, räknat ur året: det första reglaget vars sista år inte ligger före året (js/time-scale.js). */
  get scale() { return scaleForYear(this._year, this.scales); }
  scaleAt(y) { return scaleForYear(y, this.scales); }
  /** Året inom allt som går att välja (alla reglage), inte bara det som syns. */
  clampYear(y) { return clampYear(y, this.domain); }

  /** Är reglaget låst för besökaren (tidslåset, #1322)? */
  get locked() { return this.lock()?.locked === true; }

  /** Besökarens drag, klick, tangent eller stegknapp: ett lås gäller, och i en lektion stannar året inom lektionens år (#1322). */
  setByUser(y) {
    const l = this.lock();
    if (l?.locked) return;
    const before = this.focus ? null : stepAt(this._year, this.scale);
    const segBefore = this.focus || this.range ? null : segFor(this._year, this.scale);
    const scaleBefore = this.scale;
    this.year = l?.from != null ? clampYear(y, l) : y;
    this._showScale(this.scale === scaleBefore ? segBefore : null); // byter reglage säger växlaren och statusraden det (#1959); skalraden gäller skarvarna inom ett reglage
    // Ny upplösning efter ett drag, en tangent eller en stegknapp (#1089): skärmläsaren får veta hur långt ett steg nu är.
    // Beskedet läses i statusraden tillsammans med året (takeStepNote, js/controllers/render.js), så att det inte skrivs över.
    if (before != null && stepAt(this._year, this.scale) !== before) this._stepNote = pluralUi('time.stepNow', stepAt(this._year, this.scale), { n: groupDigits(stepAt(this._year, this.scale)) }); // "1 år", "100 år" (#1101)
    // Ny skala efter ett drag över en skarv (#1313): sägs också för skärmläsaren, i samma rad som året
    // Byter reglaget säger meddelandet "Tidslinjen visar nu …" redan att skalan är en annan: då hoppar vi över meningen om skalan (en rad, inte tre, #1958)
    if (segBefore && this.scale === scaleBefore && segFor(this._year, this.scale) !== segBefore) this._stepNote = [scaleText(this._year, segBefore, this.scale), this._stepNote].filter(Boolean).join(' ');
  }
  /**
   * Skalraden (#1313, omgjord i #3499): en rad under tidslinjen, i samma lucka som teckenförklaringen (som tonas ned medan raden syns), som
   * säger i vardagsord att tiden går snabbare eller långsammare när besökaren flyttar året över en skarv ("Här går tiden snabbare: varje steg
   * är längre."). Den är inte längre en ständig rad med "en tiondel ≈ N år" som visades vid varje drag: den syns bara vid ett byte och
   * försvinner efter en stund, men inte medan fingret ligger kvar. Den visas när besökaren flyttar året över en skarv (drag, tangent,
   * stegknapp, hopp) och när uppspelningen passerar en. Visas aldrig i fokusläge eller intervall, som har egna skalor. Raden är dold för
   * skärmläsare (aria-hidden): de får samma mening i statusraden (takeStepNote).
   */
  _showScale(segBefore) {
    const el = this.scaleNoteEl;
    if (!el) return;
    if (this.focus || this.range) { this._hideScale(); return; }
    const now = segFor(this._year, this.scale);
    // Efter en skarv står meningen kvar medan raden syns, även om draget fortsätter i det nya segmentet
    if (segBefore && segBefore !== now) this._scaleFrom = segBefore;
    else if (el.hidden) this._scaleFrom = null;
    const text = this._scaleFrom ? scaleText(this._year, this._scaleFrom, this.scale) : '';
    if (!text) { if (!this._metreShown) this._hideScale(); return; } // raden om metern (#1103) står kvar sin tid
    el.textContent = text;
    el.hidden = false;
    clearTimeout(this._scaleTimer);
    this._scaleTimer = setTimeout(() => (this._held ? this._showScale(segFor(this._year, this.scale)) : this._hideScale()), SCALE_NOTE_MS); // ligger fingret kvar står raden kvar
  }
  _hideScale() { clearTimeout(this._scaleTimer); this._scaleFrom = null; this._metreShown = false; if (this.scaleNoteEl) this.scaleNoteEl.hidden = true; }
  /** Beskedet sedan senast om byte av reglage (#1958), ny skala och ny upplösning, eller tom text. Läses en gång. */
  takeStepNote() { const n = [this._trackNote, this._stepNote].filter(Boolean).join(' '); this._trackNote = this._stepNote = ''; return n; }
  /**
   * Det som skärmläsaren läser för reglaget (#1089): årtalet, och före 10 000 f.Kr. också hur länge sedan det var, avrundat till
   * tusental ("50 000 f.Kr., för cirka 52 000 år sedan"), enligt ordlistan för förhistorien (docs/ordlista-oversattning.md, 13.2).
   */
  valueText(y) {
    const text = this.format(y);
    if (this.focus || stepAt(y, this.scale) < 1000) return text;
    const ago = Math.round((this.domain.to - y) / 1000) * 1000; // från i dag, inte från reglagets slut
    return `${text}, ${ui('time.yearsAgo', { n: groupDigits(ago) })}`;
  }

  /**
   * Visar låset (#1322): stegknapparna och spelknappen tonas ned och går inte att nå medan reglaget är låst, och reglaget får
   * aria-disabled. Anropas när ett läge börjar eller slutar (js/main.js). Förklaringen (lockReason) står som hovertext på stegknapparna.
   */
  syncLock() {
    const on = this.locked;
    for (const b of [...this.stepBtns, this.playBtn]) {
      b.disabled = on;
      b.classList.toggle('time-locked', on);
      // Spelknappens text styrs av _labelPlay och playback.js, så bara stegknapparna får förklaringen
      if (b === this.playBtn) continue;
      if (on && this.lockReason) {
        if (b.dataset.beforeLock == null) b.dataset.beforeLock = b.getAttribute('title') ?? '';
        b.title = this.lockReason;
      } else if (b.dataset.beforeLock != null) {
        if (b.dataset.beforeLock) b.title = b.dataset.beforeLock; else b.removeAttribute('title');
        delete b.dataset.beforeLock;
      }
    }
    this.track.classList.toggle('time-locked', on);
    if (on) this.track.setAttribute('aria-disabled', 'true'); else this.track.removeAttribute('aria-disabled');
    this.dispatchEvent(new CustomEvent('lockchange', { detail: { locked: on } })); // årshoppet följer med (setupYearJump)
  }

  /** Position (0–1) på reglaget för ett år, och tvärtom. I fokusläge är skalan linjär över spannet. */
  toPos(y) {
    if (!this.focus) return yearToPos(y, this.scale);
    const { from, to, warp } = this.focus;
    if (warp) return warpPos(warp, y); // täthetsvägd skala för en plats (#3024)
    return Math.max(0, Math.min(1, (y - from) / (to - from)));
  }
  toYear(p) {
    // Reglagets upplösning (#1320): tusental eller hundratal i förhistorien. Ett drag byter aldrig reglage (#1958): avrundningen kan landa
    // på nästa reglages första år (-3000 avrundas till -2999), så resultatet klipps vid det synliga reglagets kanter.
    if (!this.focus) { const sc = this.scale; return clampYear(roundToStep(posToYear(p, sc), sc), sc); }
    const { from, to, warp } = this.focus;
    const y = warp ? warpYear(warp, p) : from + Math.max(0, Math.min(1, p)) * (to - from);
    return this.focus.fine ? y : Math.round(y);
  }
  /**
   * Ett steg (knapparna och piltangenterna): en dag i fokusläget för korta krig, ett år i Fokus, och annars reglagets
   * upplösning vid året (#1320): tusen år före 10 000 f.Kr., hundra år till 3000 f.Kr. och sedan ett år.
   */
  get stepUnit() { return this.focus?.fine ? 1 / DAYS_PER_YEAR : this.focus ? 1 : stepAt(this._year, this.scale); }
  /** Ett steg på n enheter från året, landat på upplösningen (#1320). Bakåt över en gräns räknas med den grövre upplösningen. */
  stepFrom(y, n) {
    if (this.focus) return y + n * this.stepUnit;
    // Ett steg över gränsen mellan reglagen landar på gränsens andra sida: från första reglagets sista år (-3000) till det andra reglagets första
    // (-2999) och tillbaka, så att inget år hoppas över (3000–2902 f.Kr.) och -3000 och -2999 inte blir samma uppläsning (#1958)
    const seam = this.scales.slice(0, -1).map((s, i) => [s.to, this.scales[i + 1].from]).find(([last, first]) => (n === 1 && y === last) || (n === -1 && y === first));
    if (seam) return n > 0 ? seam[1] : seam[0];
    const unit = n < 0 ? stepAt(y - 1, this.scaleAt(y - 1)) : stepAt(y, this.scaleAt(y));
    const to = y + n * unit; // ett steg kan landa i nästa reglage; reglaget byts då av sig självt (året styr, #1958)
    return roundToStep(to, this.scaleAt(to));
  }
  /** Händelsens tid på reglaget: hela år, eller datum ur edtf i fokusläget för korta krig. */
  spanOf(e) { return this.focus?.fine ? edtfSpan(e) : [e.start, e.end]; }
  // Avrundning för visning får inte flytta ett valt år till nästa reglage (#2152).
  // I Fokus räknas steget i hela år (stepUnit), så året visas exakt: klockan, knappen och raden om hoppet ska säga samma år som händelsen
  // börjar på (7051 f.Kr., inte 7100 f.Kr. som reglagets grova steg i djup tid, #3639).
  displayYear(y) {
    if (this.focus) return Math.round(y);
    const scale = this.scaleAt(y), rounded = roundToStep(y, scale);
    return rounded > scale.to ? y : rounded;
  }
  /** Året som text och som [stort, litet] för huvudet: "1879", eller "22 jan 1879" för korta krig. */
  format(y) { return this.focus?.fine ? formatDay(this._lastDay(y)) : formatYear(this.displayYear(y)); }
  formatParts(y) { return this.focus?.fine ? dayParts(this._lastDay(y)) : yearParts(this.displayYear(y)); }
  // Spannets slut är början av dagen efter krigets sista dag; där visas den sista dagen
  _lastDay(y) { return clampYear(y, { to: this.focus.to - 0.5 / DAYS_PER_YEAR }); }
  /**
   * Hur många år före och efter som räknas som "samtidigt" (#1319): { before, after }. Utanför Fokus är det 1,2 % av reglaget
   * åt varje håll, så att längden kan skilja sig vid en segmentgräns. I Fokus är det lika långt åt båda hållen.
   */
  windowSpan(y) {
    if (this.focus?.fine) { const d = (this.focus.to - this.focus.from) * 0.03; return { before: d, after: d }; } // några dagar
    if (this.focus) { const d = Math.max(1, (this.focus.to - this.focus.from) * 0.03); return { before: d, after: d }; }
    return windowEdges(y, 0.012, this.scaleAt(y));
  }
  /** Den längre av de två sidorna, för det som bara behöver ett tal (till exempel Fokus-menyns avstånd). */
  windowYears(y) {
    const { before, after } = this.windowSpan(y);
    return Math.max(before, after);
  }

  /**
   * Tidsintervallet (#755): ett band på reglaget från from till to, eller null. Handtaget står på from (året), så reglaget är
   * det som startåret hör till (#1958). Bandet följer reglagets skala; ett intervall som fortsätter förbi reglagets kant klipps
   * där och får en pil (clip-start, clip-end). Riken och religioner följer slutåret (areaYear) och påverkas inte.
   * Intervallet och Fokus utesluter varandra (lägeskontraktet i js/state.js).
   */
  setRange(range) {
    this.range = range;
    if (!this._rangeBand) {
      this._rangeBand = document.createElement('div');
      this._rangeBand.className = 'range-band';
      this._rangeBand.setAttribute('aria-hidden', 'true');
      this.track.prepend(this._rangeBand);
    }
    this._placeRange();
    this._render();
  }
  _placeRange() {
    const band = this._rangeBand, range = this.range;
    if (!band) return;
    band.hidden = !range;
    if (!range) return;
    const sc = this.scale;
    const a = this.toPos(range.from), b = this.toPos(range.to);
    band.style.left = `${a * 100}%`;
    band.style.width = `${Math.max(0.4, (b - a) * 100)}%`;
    band.classList.toggle('clip-start', range.from < sc.from);
    band.classList.toggle('clip-end', range.to > sc.to);
  }

  /** Farten som vid ett första besök (Återställ vyn, #3501): standardfarten, och det sparade valet tas bort. */
  resetSpeed() {
    this.speed = this.scale.defaultSpeed;
    try { localStorage.removeItem('hg-speed-ars'); } catch { /* utan lagring */ }
    this._labelSpeed();
  }

  /** Fokusläge: zooma in tidslinjen på ett spann, eller null för hela tiden. */
  setFocus(range) {
    this.pause();
    this.focus = range;
    if (range) this._hideScale(); // fokusläget har egen skala (#1313)
    if (!range) this._story = null; // kapitel och markeringar hör till det man följer
    if (!range?.fine) this._year = Math.floor(this._year); // utanför korta krig är året ett heltal
    this._labelSpeed();
    this._labelSteps();
    this._drawScale();
    // Samma märken får en annan plats på den inzoomade skalan, även om deras data är oförändrad.
    this._marksKey = null;
    if (this._marks) this.setMarks(...this._marks);
    this._drawStory();
    if (range && (this._year < range.from || this._year > range.to)) this.year = range.from;
    else this._render();
    this.dispatchEvent(new CustomEvent('focuschange', { detail: { focus: range } })); // växlaren stängs av i Fokus (#1959)
  }

  _drawScale() {
    this.segsEl.replaceChildren(); this.ticksEl.replaceChildren();
    this._labelTrack(); // också i Fokus: namnet följer året, inte skalan som ritas (#1986)
    if (this.focus?.fine) { this._drawMonths(); return; }
    if (this.focus) {
      const { from, to } = this.focus, span = to - from;
      // Så många årtal som får plats utan att överlappa, på jämna år. Före vår
      // tideräkning räknas jämnheten på det visade året (700 f.Kr. = -699).
      // Årtalen ska inte ligga över varandra: ett långt årtal ("100 000 av. J.-C.", 17 tecken) behöver mer plats än 90 px (#1101)
      const slot = Math.max(90, Math.max(formatYear(from).length, formatYear(to).length) * TICK_CHAR_PX + 8);
      const fit = Math.max(3, Math.floor(this.track.clientWidth / slot));
      const step = focusTickStep(span, fit);
      if (this.focus.warp) { this._drawWarpTicks(from, to, slot); return; }
      for (let v = Math.ceil(from / step) * step; v <= to + step; v += step) {
        const y = v < 0 ? v + 1 : v;
        if (v === 0 || y < from || y > to) continue;
        const d = document.createElement('div');
        d.className = 'tick lvl1' + (y === from ? ' first' : '');
        d.style.left = `${this.toPos(y) * 100}%`;
        d.textContent = formatYear(y);
        this.ticksEl.append(d);
      }
      this._keepTicksInView(true);
      requestAnimationFrame(() => this._keepTicksInView(true)); // en gång till när typsnitten och layouten är klara
      const d = document.createElement('div');
      d.className = 'seg'; d.style.width = '100%';
      this.segsEl.append(d);
      return;
    }
    for (const s of this.scale.segments) {
      const d = document.createElement('div');
      d.className = 'seg'; d.style.width = `${(s.b - s.a) * 100}%`; d.title = ui('scale.seg', { label: segmentLabel(s, this.domain), n: fmtScale(s) });
      this.segsEl.append(d);
    }
    // Skarvarna (#1313): där skalan byter. Ett tecken som ett avbrott i en axel, bara för ögat (reglaget är tabbstoppet)
    for (const seam of this.scale.seams) {
      const d = document.createElement('i'); // i, inte div: .seg:last-of-type och :nth-of-type(even) räknar bara segmenten
      d.className = 'seam'; d.style.left = `${seam.at * 100}%`; d.setAttribute('aria-hidden', 'true');
      this.segsEl.append(d);
    }
    for (const [y, level] of this.scale.ticks) {
      const d = document.createElement('div');
      d.className = `tick lvl${level}` + (y === this.scale.from ? ' first' : '') + (y === this.scale.to ? ' last' : '');
      d.style.left = `${yearToPos(y, this.scale) * 100}%`;
      d.textContent = y === 1 ? ui('time.year1') : formatYear(nominal(y)); // reglagets sista år, -3000, skrivs som 3000 f.Kr.
      d.dataset.level = level;
      this.ticksEl.append(d);
    }
    this._hideOverlaps();
    requestAnimationFrame(() => this._hideOverlaps()); // en gång till när typsnitten och layouten är klara
  }

  /**
   * Döljer årtal på skalan som skulle krocka med ett viktigare årtal (#63, #1101). Bredden beror på språket:
   * "100 000 av. J.-C." och "1 apr. J.-C." är mycket längre än "100 000 f.Kr." och "1 e.Kr.", och i 400 px ryms inte alla fem
   * årtalen i nivå 1 på franska. Företräde har skalans första årtal (hur långt bakåt skalan går), sedan det senare före det
   * tidigare inom samma nivå (modern tid före 1 e.Kr.), och nivå 1 före 2 och 3. Ett årtal som krockar med ett som redan behållits
   * döljs (visibility), det tar fortfarande plats så att de andra inte flyttar sig.
   */
  _hideOverlaps() {
    const ticks = [...this.ticksEl.querySelectorAll('.tick[data-level]')];
    for (const d of ticks) d.classList.remove('tick-hidden');
    this._keepTicksInView();
    const left = d => d.getBoundingClientRect().left;
    const kept = [];
    for (const level of ['1', '2', '3']) {
      const group = ticks.filter(t => t.dataset.level === level);
      if (level === '1') group.sort((a, b) => (b.classList.contains('first') - a.classList.contains('first')) || left(b) - left(a));
      for (const d of group) {
        const r = d.getBoundingClientRect();
        if (!r.width) continue; // dold av bredden (lvl2 och lvl3 i smal skärm)
        if (kept.some(k => r.left < k.right + 6 && r.right > k.left - 6)) { d.classList.add('tick-hidden'); continue; }
        kept.push(r);
      }
    }
  }

  /**
   * Ett årtal som är centrerat över en punkt nära en kant (skalans första årtal när det inte är markerat som första, till exempel
   * "60 000 f.Kr." i ett landkort på 400 px, #2473) klipps av skärmkanten. Lägg det mot kanten i stället, som .first och .last.
   */
  _keepTicksInView(hideOverlap = false) {
    const ticks = [...this.ticksEl.querySelectorAll('.tick')];
    for (const d of ticks) d.classList.remove('tick-edge-start', 'tick-edge-end');
    if (hideOverlap) for (const d of ticks) d.classList.remove('tick-hidden');
    const box = this.ticksEl.getBoundingClientRect(), view = document.documentElement.clientWidth;
    const minX = Math.max(box.left, 0) + 2, maxX = Math.min(box.right, view) - 2;
    for (const d of ticks) {
      if (d.classList.contains('first') || d.classList.contains('last')) continue;
      const r = d.getBoundingClientRect();
      if (!r.width) continue;
      if (r.left < minX) d.classList.add('tick-edge-start');
      else if (r.right > maxX) d.classList.add('tick-edge-end');
    }
    // Skalan i Fokus (utan nivåer): ett årtal som nu ligger över nästa döljs, så att inget överlappar
    if (hideOverlap) {
      let prev = null;
      for (const d of ticks) {
        const r = d.getBoundingClientRect();
        if (!r.width) continue;
        if (prev && r.left < prev.right + 6) { d.classList.add('tick-hidden'); continue; }
        prev = r;
      }
    }
  }

  /**
   * Årtalen på en täthetsvägd skala (#3024): jämna år från de grövsta stegen till de finaste, där ett årtal tas med bara om det
   * ligger minst en etikettplats från de som redan står. Det första årtalet är alltid spannets början.
   */
  _drawWarpTicks(from, to, slot) {
    const width = Math.max(1, this.track.clientWidth), gap = slot / width;
    const placed = [];
    const add = (y, first) => {
      const p = this.toPos(y);
      if (placed.some(q => Math.abs(q - p) < gap)) return;
      placed.push(p);
      const d = document.createElement('div');
      d.className = 'tick lvl1' + (first ? ' first' : '');
      d.style.left = `${p * 100}%`;
      d.textContent = formatYear(y);
      this.ticksEl.append(d);
    };
    add(from, true);
    for (let step = 10 ** Math.ceil(Math.log10(to - from)); step >= 1; step /= 10) {
      for (const m of [1, 5, 2.5, 2]) {
        const st = step * m;
        if (st < 1 || (to - from) / st > 4000) continue;
        for (let v = Math.ceil(from / st) * st; v <= to; v += st) {
          const y = v < 0 ? v + 1 : v;
          if (v === 0 || y <= from || y > to) continue;
          add(Math.round(y), false);
        }
      }
    }
    this._keepTicksInView(true);
    requestAnimationFrame(() => this._keepTicksInView(true));
    const d = document.createElement('div');
    d.className = 'seg'; d.style.width = '100%';
    this.segsEl.append(d);
  }

  /** Skalan för korta krig (#204): månader, så många som får plats, med året vid den första och vid januari. */
  _drawMonths() {
    const { from, to } = this.focus;
    const months = monthStarts(from, to);
    const fit = Math.max(3, Math.floor(this.track.clientWidth / 70));
    const step = [1, 2, 3, 6, 12].find(s => Math.ceil(months.length / s) <= fit) ?? 12;
    const tick = (y, text, first) => {
      const d = document.createElement('div');
      d.className = 'tick lvl1' + (first ? ' first' : '');
      d.style.left = `${this.toPos(y) * 100}%`;
      d.textContent = text;
      this.ticksEl.append(d);
    };
    // Ryms kriget inom en månad blir det bara startdatumet
    if (!months.length) tick(from, formatDay(from), true);
    months.forEach(({ t, y, m }, i) => {
      if (i % step) return;
      tick(t, i === 0 || m === 0 ? `${MONTHS_SHORT[m]} ${formatYear(y)}` : MONTHS_SHORT[m], false);
    });
    const d = document.createElement('div');
    d.className = 'seg'; d.style.width = '100%';
    this.segsEl.append(d);
  }

  get year() { return this._year; }
  set year(y) {
    // Hela år, eller hela dagar i fokusläget för korta krig, så att allt ritas om en gång per dag (#204)
    y = this.clampYear(this.focus?.fine ? roundDay(y) : Math.round(y));
    if (this.focus) y = clampYear(y, this.focus); // stanna inom fokusspannet
    if (y === this._year) return;
    const before = this.scale;
    const stepChanged = !this.focus && stepAt(y, this.scaleAt(y)) !== stepAt(this._year, before);
    const segBefore = this.playing && !this.focus && !this.range ? segFor(this._year, before) : null;
    this._year = y;
    if (this.scale !== before) this._swapScale(before); // året gick över gränsen mellan två reglage (#1958)
    if (segBefore && segFor(y, this.scale) !== segBefore) this._showScale(segBefore); // uppspelningen passerar en skarv (#1313)
    if (stepChanged) { this._labelSpeed(); this._labelSteps(); } // ny upplösning: stegen och farten byter tal (#1320)
    this._render();
    this.dispatchEvent(new CustomEvent('change', { detail: { year: y } }));
  }

  /**
   * Året har gått över gränsen mellan två reglage (#1958): reglagets delar, årtal, märken och intervallband ritas för det nya reglaget,
   * det tonas in en kort stund (aldrig med reducerad rörelse), och besökaren får veta det en gång. Bytet är ett vanligt årsbyte och går
   * alltså genom year, så uppspelning, steg, hopp, Tillbaka och tidslåset (setByUser) gäller det på samma sätt. I Fokus ritas
   * den egna skalan (fokusspannet), så där ritas och tonas ingenting om, men namnet för skärmläsare och meddelandet följer ändå
   * året (#1986): reglaget heter det reglage året hör till, och den som följer ett fokus över gränsen får veta det en gång, när
   * det händer. När Fokus slutar ritas reglaget för året (setFocus) utan nytt meddelande, eftersom bytet redan är sagt.
   * aria-valuemin och aria-valuemax är fokusspannet i Fokus (_render) och berörs inte av bytet.
   */
  _swapScale(from) {
    let metre = '';
    if (this.focus) this._labelTrack();
    else {
      this._drawScale();
      this._marksKey = null;
      if (this._marks) this.setMarks(...this._marks);
      this._placeRange();
      this._hideScale();
      metre = this._metreNote(this.scale); // metern (#1103): en rad som säger hur stor del av en meter reglaget är
      if (metre && this.scaleNoteEl) { this.scaleNoteEl.textContent = metre; this.scaleNoteEl.hidden = false; this._metreShown = true; clearTimeout(this._scaleTimer); this._scaleTimer = setTimeout(() => this._hideScale(), SCALE_NOTE_MS); }
      if (!(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        this.track.classList.remove('scale-swap');
        void this.track.offsetWidth; // starta om övertoningen om ett nytt byte kommer medan den spelar
        this.track.classList.add('scale-swap');
        this.track.addEventListener('animationend', () => this.track.classList.remove('scale-swap'), { once: true });
      }
    }
    // Skärmläsaren får beskedet en gång: med året i statusraden vid ett drag, ett steg eller en tangent (takeStepNote), och direkt när
    // uppspelningen passerar gränsen, eftersom året inte läses upp medan det spelar
    // Namnet slutar ofta på "f.Kr." och meddelandet får ändå bara en punkt; mallen i språkfilen har ingen slutpunkt
    const sentence = ui('time.trackNow', { name: this._trackName(this.scale) });
    const note = [/[.!?]$/.test(sentence) ? sentence : `${sentence}.`, metre].filter(Boolean).join(' ');
    if (this.playing) this._announce(note); else this._trackNote = note;
    this.dispatchEvent(new CustomEvent('scalechange', { detail: { from, to: this.scale } }));
  }
  /** Metern (#1103): "På en tidslinje på en meter är det här de första 97 cm." Tom text när det bara finns ett reglage. */
  _metreNote(sc) {
    if (this.scales.length !== 2) return '';
    const m = metreFacts();
    // Smal skärm (#5108, F-33): raden är en enda rad och den långa meningen klipptes; då används en kortare med samma innehåll
    const short = typeof matchMedia === 'function' && matchMedia('(max-width: 520px)').matches ? 'Short' : '';
    return sc === this.scales[0] ? ui(`time.metreFirst${short}`, { n: m.beforeCm }) : ui(`time.metreLast${short}`, { n: m.recentCm });
  }
  /** Reglagets namn efter tid: "före 3000 f.Kr." och "3000 f.Kr.–i dag" (språkfilens text med årtalet från skalposten, #1958). */
  _trackName(sc) {
    if (this.scales.length === 1) return '';
    return sc === this.scales[0] ? ui('time.trackFirst', { to: formatYear(nominal(sc.to)) }) : ui('time.trackLast', { from: formatYear(nominal(sc.from)) });
  }
  /** Reglagets synliga namn på växlaren (#1959): samma ord som i meningarna ("före 3000 f.Kr.") med stor bokstav, så "Före 3000 f.Kr." och "3000 f.Kr.–i dag". */
  scaleName(sc) { const n = this._trackName(sc); return n ? n[0].toLocaleUpperCase(LANG) + n.slice(1) : ''; }
  /**
   * Växlaren (#1959): går till ett annat reglage. Året landar på kanten av det nya reglaget som ligger närmast det man står på, alltså
   * det första året ("3000 f.Kr.", -2999) när reglaget ligger längre fram i tiden och det sista ("3001 f.Kr.", -3000) när det ligger
   * före. Det är samma år som ett steg över gränsen når (`stepFrom`), så ett byte via växlaren och via stegknappen är ett och samma byte.
   * Bytet är ett vanligt årsbyte för besökaren (`setByUser`): tidslåset gäller (ligger ingångsåret utanför lektionens år händer ingenting), och ett tidsintervall avslutas som vid ett drag.
   */
  goToScale(sc) {
    const year = this.scaleEntry(sc);
    if (year == null) return null;
    this.pause();
    this.setByUser(year);
    return this._year;
  }
  /** Året en dörr till reglaget `sc` landar på, eller null när den inte byter reglage (samma reglage, okänt reglage, tiden låst, Fokus, eller ingångsåret utanför lektionens år). */
  scaleEntry(sc) {
    if (this.locked || this.focus || sc === this.scale || !this.scales.includes(sc)) return null;
    const year = scaleEntryYear(sc, this.scale), l = this.lock();
    if (l && (year < l.from || year > l.to)) return null; // en lektion klipper året: en dörr som inte byter reglage gör ingenting alls
    return year;
  }
  /** Reglagets namn för skärmläsare ("År, före 3000 f.Kr."); utan namn (en enda skala) står "År" kvar ur index.html. */
  _trackLabel() { const name = this._trackName(this.scale); return name ? ui('time.trackLabel', { name }) : null; }
  /** Sätter reglagets namn för skärmläsare efter året, också i Fokus (#1986). */
  _labelTrack() { const label = this._trackLabel(); if (label) this.track.setAttribute('aria-label', label); }

  /** Märken från lagerregistret (#378): cirkel = händelse, romb = Samtidigt, streck = resa. */
  setMarks(all = [], { curated = false } = {}) {
    // Bara märken som ligger i det synliga reglagets år ritas (#1958); ett spann som går förbi kanten klipps där (toPos). Ett spann hör
    // till reglaget om något av dess år gör det, gränsåren inräknade: ett spann som slutar -2999 ritas alltså som en punkt vid det
    // historiska reglagets början och som ett streck ända till kanten i det första reglaget.
    const sc = this.scale;
    const marks = this.focus ? all : all.filter(m => spanInScale(m.at, m.until ?? m.at, sc));
    // curated: vyn visar redan ett litet, valt urval (Översikt, Framsteg), och då får alla märken vara enskilda (#868, #1000)
    const band = !curated && !this.focus && !this.range && marks.filter(m => m.type === 'event').length > DENSITY_LIMIT;
    // Smal skärm (#4409): klungorna beror på reglagets bredd i pixlar, som därför hör till nyckeln
    const clusterW = this._narrow?.matches ? (this._trackW ||= this.track.clientWidth) : 0;
    const key = this.scale.id + '\u001c' + clusterW + '\u001c' + band + '\u001d' + marks.map(mark => [mark.type, mark.at, mark.until ?? '', mark.color ?? '', mark.label ?? ''].join('\u001f')).join('\u001e');
    if (key === this._marksKey) return;
    this._marksKey = key;
    this._marks = [all, { curated }]; // alla märken, så att ett byte av reglage eller Fokus kan välja om
    this.dotsEl.replaceChildren();
    this.ffEl.replaceChildren();
    this.zonesEl?.replaceChildren();
    const zones = []; // { kind: 'dot' | 'ff', at: plats 0–1, mark } för märkena som får en osynlig träffyta (#3464)
    const show = mark => {
      if (!this.markNote) return;
      this.markNote.textContent = mark.label;
      this.markNote.hidden = false;
      // Noten står kvar bara en stund (#3407, U-11): annars låg en gammal rad kvar i bottenremsan för alltid och krockade med skalraden och tipset
      clearTimeout(this._markTimer);
      this._markTimer = setTimeout(() => { this.markNote.hidden = true; this.markNote.textContent = ''; }, MARK_NOTE_MS);
    };
    // Översikten (#1000): många händelser blir ett lugnt täthetsband i stället för hundratals knappar.
    // Romberna (samband) ligger kvar; resornas streck döljs i bandet. Fokus, tur, tema, intervall och
    // smala filter har färre märken och visar dem som förut.
    if (band) this._drawDensity(marks.filter(m => m.type === 'event'));
    for (const mark of clusterW ? this._clusterFunfacts(marks, clusterW) : marks) {
      if (band && (mark.type === 'event' || mark.type === 'route')) continue;
      const [s0, s1] = mark.until == null ? [mark.at, mark.at] : this.spanOf({ start: mark.at, end: mark.until, edtf: '' });
      if (this.focus && (s1 < this.focus.from || s0 > this.focus.to)) continue;
      const a = this.toPos(s0), b = this.focus?.fine && s1 - s0 <= 1.5 / DAYS_PER_YEAR ? a : this.toPos(s1);
      const d = document.createElement('button');
      d.type = 'button'; d.className = mark.type === 'funfact' ? 'tff' : mark.type === 'route' ? 'troute' : 'tdot';
      if (mark.cluster) { d.classList.add('tff-cluster'); d.textContent = String(mark.cluster.length); d.setAttribute('aria-haspopup', 'dialog'); }
      d.setAttribute('aria-label', mark.label); d.title = mark.label;
      d.tabIndex = -1; // reglaget (#track) är tabbstoppet; markeringarna nås med mus och finger, och Samtidigt i världen är textalternativet (#1003)
      if (mark.type === 'route-stop') d.classList.add('route-stop');
      if (mark.until != null && b - a > 0.004) {
        d.className = 'tspan';
        d.style.left = `${a * 100}%`; d.style.width = `${(b - a) * 100}%`;
      } else {
        d.style.left = `${a * 100}%`;
      }
      if (mark.color) d.style.background = mark.color;
      // Märkena täcker en stor del av reglagets höjd (tff, tdot och tspan, 4–6 px höga men med tryckyta, och på pekskärm träffar fingret
      // dem lätt), så ett tryck på dem får inte sluta i ingenting: noten visas och trycket går vidare till reglaget, som hoppar till året
      // vid fingret och låter en drag fortsätta. Noten visas redan vid trycket, eftersom reglaget fångar pekaren och click då inte når märket.
      if (mark.cluster) {
        d.addEventListener('pointerdown', () => { this._press = { mark }; });
        d.addEventListener('focus', () => show(mark));
        // Utan pekare (skärmläsarens aktivering, tangentbordet) kommer bara click; pekartrycket öppnar i reglagets pointerup
        d.addEventListener('click', e => { e.stopPropagation(); if (!e.detail) this._openCluster(mark); });
      } else {
        d.addEventListener('pointerdown', () => show(mark));
        d.addEventListener('focus', () => show(mark));
        d.addEventListener('click', e => { e.stopPropagation(); show(mark); });
      }
      (mark.type === 'funfact' ? this.ffEl : this.dotsEl).append(d);
      if (d.classList.contains('tdot')) zones.push({ kind: 'dot', at: a, mark, btn: d });
      else if (d.classList.contains('tff')) zones.push({ kind: 'ff', at: a, mark, btn: d });
      else if (d.classList.contains('troute')) zones.push({ kind: 'dot', at: a, mark, btn: d }); // resemarkören (3 × 16 px) får samma osynliga träffyta som temamärket (#5345)
    }
    this._drawZones(zones, show);
  }

  /** Smal skärm (#4409): Visste du?-märken närmare än CLUSTER_PX blir ett märke med antalet. Övriga märken rörs inte. */
  _clusterFunfacts(marks, width) {
    const facts = marks.filter(m => m.type === 'funfact');
    const groups = clusterByDistance(facts.map(mark => ({ x: this.toPos(mark.at) * width, mark })));
    return [...marks.filter(m => m.type !== 'funfact'), ...groups.map(g => {
      if (g.items.length === 1) return g.items[0].mark;
      const members = g.items.map(i => i.mark).sort((a, b) => a.at - b.at);
      const from = formatYear(Math.min(...members.map(m => m.from))), to = formatYear(Math.max(...members.map(m => m.to)));
      return { type: 'funfact', at: this.toYear(g.x / width), cluster: members,
        label: ui('tlegend.funfactCluster', { count: members.length, when: from === to ? from : `${from}–${to}` }) };
    })];
  }

  /** Säger till att klungans lista ska öppnas (#4409). Inte när tiden är låst (en tur): listan kunde ändå inte flytta året. */
  _openCluster(mark) {
    if (this.locked) return;
    this.dispatchEvent(new CustomEvent('cluster', { detail: { label: mark.label, marks: mark.cluster } }));
  }

  /**
   * Osynliga träffytor under märkena (#3464, #4348): temamärkena (tdot, 6 × 6 px) och Visste du?-märkena (tff, cirka 13 × 13 px) är för små att träffa,
   * så varje märke får en yta av minst 24 × 24 px (WCAG 2.5.8) och upp till 44 px bred där grannen ligger längre bort; på pekskärm och i smal skärm
   * är Visste du?-ytan 44 × 44 px (css, `.tz-ff`). Ytorna ligger i ett eget skikt UNDER märkena, inte som ::after på dem: då kan en yta aldrig täcka ett
   * grannmärke, och märkena, spannen, kapitelbanden och reglaget behåller sina egna tryckytor. Ett tryck på en yta gör det märket gör (visar noten)
   * och går vidare till reglaget, som hoppar till året vid fingret. Bredden räknas som andel av reglaget (--g, avstånd till närmaste granne av samma slag),
   * så den följer med när fönstret ändrar storlek.
   * Där ytor överlappar (märkena ligger tätt) vinner det märke som ligger närmast pekpunkten, inte det som ritades sist (#4348): ett tryck rakt över
   * ett märke ger alltså alltid just det märket, hur många grannar ytan än täcker.
   */
  _drawZones(zones, show) {
    if (!this.zonesEl) return;
    const made = []; // { el, z } för alla ytor, så att trycket kan avgöras mellan dem
    const nearest = (e, own) => {
      const hit = [];
      for (const c of made) {
        const r = c.el.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue; // bara ytor som träffas av trycket
        const b = c.z.btn.getBoundingClientRect();
        hit.push({ x: b.left + b.width / 2, y: b.top + b.height / 2, z: c.z });
      }
      return nearestPoint(e.clientX, e.clientY, hit)?.z ?? own;
    };
    for (const kind of ['dot', 'ff']) {
      const mine = zones.filter(z => z.kind === kind);
      const gap = nearestGaps(mine.map(z => z.at));
      for (const z of mine) {
        const el = document.createElement('span');
        el.className = `tz tz-${kind}${z.mark.cluster ? ' tz-cluster' : ''}`;
        el.style.left = `${z.at * 100}%`;
        const g = gap.get(z.at);
        if (Number.isFinite(g)) el.style.setProperty('--g', g.toFixed(5));
        el.addEventListener('pointerdown', e => {
          const { mark } = nearest(e, z);
          if (mark.cluster) this._press = { mark };
          else show(mark);
        });
        made.push({ el, z });
        this.zonesEl.append(el);
      }
    }
  }

  /** Täthetsbandet (#1000): mörkare där det finns många händelser, räknat per del av tidslinjen. */
  _drawDensity(events) {
    const N = 120, bins = new Array(N).fill(0);
    for (const m of events) {
      const [s0, s1] = m.until == null ? [m.at, m.at] : this.spanOf({ start: m.at, end: m.until, edtf: '' });
      const a = Math.min(N - 1, Math.max(0, Math.floor(this.toPos(s0) * N)));
      const b = Math.min(N - 1, Math.max(a, Math.floor(this.toPos(s1) * N)));
      for (let i = a; i <= Math.min(b, a + 3); i++) bins[i]++; // långa spann ger inte hela bandet
    }
    const max = Math.max(1, ...bins);
    const stops = bins.map((n, i) => `rgba(201,162,75,${(n ? .15 + .75 * Math.sqrt(n / max) : 0).toFixed(2)}) ${(i / N * 100).toFixed(2)}% ${((i + 1) / N * 100).toFixed(2)}%`);
    const d = document.createElement('div');
    d.className = 'tdensity';
    d.setAttribute('aria-hidden', 'true');
    d.style.background = `linear-gradient(to right, ${stops.join(',')})`;
    this.dotsEl.append(d);
  }

  /**
   * Kapitel och markeringar när man följer ett krig (#244). bands: [{ from, to, label, title, data }]
   * ritas som band över reglaget, med namnet ovanför (data: kapitel ur story.chapters, annars neutrala
   * band mellan krigets stora händelser). marks: [{ at, until, major, unsure, end, label }] ritas på
   * linjen: större för stora händelser, ett kryss för osäkert datum och en ring för slutkortet.
   * Texterna kommer ur datan; den här klassen placerar dem bara. null tar bort allt.
   */
  setStory(story) { this._story = story; this._drawStory(); }
  _drawStory() {
    if (!this.chaptersEl) return;
    this.chaptersEl.replaceChildren(); this.warEl.replaceChildren();
    const st = this.focus && this._story;
    this.track.classList.toggle('storied', !!st?.bands.length);
    this.track.classList.toggle('war-marked', !!st);
    if (!st) return;
    const pct = v => `${v * 100}%`;
    let n = 0; // banden växlar färg i den ordning de ritas
    for (const c of st.bands) {
      const a = this.toPos(c.from), b = this.toPos(c.to);
      if (b - a < 0.01) continue; // för smalt för att synas
      const band = document.createElement('div');
      band.className = `chap ${c.data ? `chap-data chap-${n % 4}` : `chap-auto chap-${n % 2}`}`;
      n++;
      band.style.left = pct(a); band.style.width = pct(b - a);
      band.title = c.title;
      // På mobil döljs de övriga namnen visuellt, men varje band behåller sin fulla
      // beskrivning för skärmläsare och som tooltip (#446).
      band.setAttribute('role', 'img');
      band.setAttribute('aria-label', c.title);
      band.dataset.center = String((a + b) / 2);
      const label = document.createElement('span');
      label.className = 'chap-label';
      label.textContent = c.label;
      // Namnet visas bara när bandet är brett nog för några tecken
      if ((b - a) * this.track.clientWidth < 44) label.hidden = true;
      band.append(label);
      this.chaptersEl.append(band);
    }
    for (const m of st.marks) {
      const d = document.createElement('div');
      d.className = 'wmark' + (m.major ? ' major' : '') + (m.unsure ? ' unsure' : '') + (m.end ? ' end' : '');
      d.style.left = pct(this.toPos(m.at));
      d.setAttribute('role', 'img');
      d.setAttribute('aria-label', m.label);
      d.title = m.label;
      // Ett slag som pågick länge får ett streck till sitt slut
      if (m.until != null && this.toPos(m.until) - this.toPos(m.at) > 0.004) {
        const line = document.createElement('div');
        line.className = 'wspan';
        line.style.left = pct(this.toPos(m.at)); line.style.width = pct(this.toPos(m.until) - this.toPos(m.at));
        this.warEl.append(line);
      }
      this.warEl.append(d);
    }
    this._showNearestStoryLabel();
  }

  /** I en smal tidslinje får bara bandet närmast reglaget ett synligt namn (#446). */
  _showNearestStoryLabel() {
    const bands = [...this.chaptersEl.querySelectorAll('.chap')];
    if (!bands.length) return;
    const at = this.toPos(this._year);
    let nearest = bands[0];
    for (const band of bands.slice(1)) {
      if (Math.abs(Number(band.dataset.center) - at) < Math.abs(Number(nearest.dataset.center) - at)) nearest = band;
    }
    for (const band of bands) {
      const current = band === nearest;
      band.querySelector('.chap-label')?.classList.toggle('chap-label-current', current);
      band.classList.toggle('chap-label-flip', current && Number(band.dataset.center) > 0.5);
    }
  }

  /** År per sekund just nu. I fokusläge ungefär en tiondel av nivån, och längre spann
   *  (till exempel en religion) skalas upp så att de tar högst cirka en och en halv minut (#164). */
  get yearsPerSecond() {
    if (!this.focus) return this.speed * stepAt(this._year, this.scale); // i förhistorien hundra eller tusen gånger fortare (#1320)
    const span = this.focus.to - this.focus.from;
    // Korta krig (#204): hela kriget på cirka en minut vid standardnivån (25)
    if (this.focus.fine) return (this.speed / 25) * span / 60;
    return (this.speed / 10) * Math.max(1, span / 90);
  }
  _labelSpeed() {
    const r = this.yearsPerSecond, fine = this.focus?.fine, t = fine ? fmtDays(r) : fmtRate(r);
    this.speedBtn.textContent = t;
    // År: i smal skärm står bara "/s" efter talet (CSS), så att knappen får plats. Förut gällde det bara tusentals år per sekund i
    // förhistorien (#1320), men "25 ans/s" och "25 años/s" är bredare än knappen på 400 px också i modern tid (#1101).
    if (!fine) {
      const num = fmtNum(r), unit = t.slice(t.indexOf(num) + num.length); // enheten som språkfilen skriver den, med sitt mellanrum
      this.speedBtn.classList.toggle('long', r >= 1000);
      this.speedBtn.replaceChildren(num, ...[['unit-long', unit], ['unit-short', '/s']].map(([cls, text]) => Object.assign(document.createElement('span'), { className: cls, textContent: text })));
    }
    // Dagar: i smal skärm står bara "d/s" (CSS), så att knappen får plats
    if (fine) {
      const n = fmtNum(r * DAYS_PER_YEAR);
      this.speedBtn.innerHTML = `${n} <span class="unit-long">${dayUnit(n)}</span><span class="unit-short">${ui('time.dayShort')}</span>/s`;
    }
    this.speedBtn.setAttribute('aria-label', ui('time.speedLabel', { rate: t }));
    this.speedBtn.title = ui('time.speedHelp', { rate: t, unit: ui(fine ? 'time.dayNames' : 'time.yearNames')[1] });
  }
  /** Stegknapparnas namn: år, eller dagar i fokusläget för korta krig. */
  _labelSteps() {
    const scale = this.focus ? 1 : stepAt(this._year, this.scale); // reglagets upplösning (#1320): −1 är tusen år före 10 000 f.Kr.
    this.stepBtns[0]?.parentElement?.classList.toggle('prehistory', scale > 1); // smal skärm: färre och bredare knappar (CSS)
    for (const b of this.stepBtns) {
      const n = Number(b.dataset.step), a = Math.abs(n) * scale;
      const unit = ui(this.focus?.fine ? 'time.dayNames' : 'time.yearNames')[a === 1 ? 0 : 1];
      b.textContent = `${n < 0 ? '\u2212' : '+'}${groupDigits(a)}`;
      b.setAttribute('aria-label', ui('time.step', { n: groupDigits(a), unit, direction: ui(n < 0 ? 'time.backward' : 'time.forward') }));
      b.title = b.getAttribute('aria-label');
      if (this.locked && this.lockReason) b.title = this.lockReason; // låset visar sin förklaring (#1322)
    }
  }
  /** Slutåret för uppspelningen kan vara tidigare än fokusets hela spann. */
  get playbackEnd() {
    const end = this.playEnd?.();
    return Number.isFinite(end) ? clampYear(end, this.focus ?? this.domain) : this.focus ? this.focus.to : this.domain.to;
  }
  /** I slutet och utan något kvar att visa börjar nästa uppspelning om. */
  get atEnd() { return !this.playing && this._year >= this.playbackEnd && !this.hasMore(); } // slutet av allt, inte av reglaget som syns (#1958)
  /** Sant efter en automatisk paus, när nästa uppspelning fortsätter där tiden stannade. */
  get resumable() { return this._resume; }
  /** Spelknappens ikon och namn: "Pausa", "Fortsätt" (efter automatisk paus), "Spela igen" (i slutet, #232)
   *  eller "Spela upp tiden". Knappen i pausraden byter text på samma sätt. */
  _labelPlay() {
    const again = this.atEnd;
    const t = ui(this.playing ? 'time.pause' : again ? 'time.replay' : this._resume ? 'time.resume' : 'time.play');
    this.playIcon.setAttribute('d', this.playing ? ICON_PAUSE : again ? ICON_AGAIN : ICON_PLAY);
    this.playBtn.setAttribute('aria-label', t);
    this.playBtn.title = t;
    if (this.pauseGo) setIconLabel(this.pauseGo, again ? 'again' : 'play', ui(again ? 'time.replay' : 'time.resume'));
    this.dispatchEvent(new CustomEvent('playstate'));
  }
  /** Läs om knappens läge, till exempel när slutkortet har visats utan att året ändrades. */
  refreshPlayLabel() { this._labelPlay(); }

  /**
   * Starta uppspelningen. `byUser` är sant när besökaren själv trycker på Spela, Fortsätt eller Spela igen (#1867): då skickas
   * 'userplay' när uppspelningen har startat, med `resumed` (sant när den fortsätter efter en automatisk paus). Programmatiska
   * starter (nedräkningen som fortsätter själv, Spela klart) anropar play() utan det och skickar ingen 'userplay'.
   */
  play({ byUser = false } = {}) {
    // Den som lyssnar kan ta över (preventDefault), till exempel för att visa nästa stopp i ett krig (#217)
    if (!this.dispatchEvent(new CustomEvent('beforeplay', { cancelable: true, detail: { byUser } }))) return;
    const resumed = this._resume;
    const end = this.playbackEnd; // uppspelningen går över gränsen mellan reglagen utan att stanna (#1958)
    // Börja om bara från slutet, och då har knappen hetat "Spela igen" (#232); från början av reglaget som syns
    if (this._year >= end) this.year = this.focus ? this.focus.from : this.scale.from;
    this.playing = true;
    this._resume = false;
    this._showNote(null);
    const run = this._run = (this._run ?? 0) + 1; // bara en uppspelning åt gången
    this.playBtn.setAttribute('aria-pressed', 'true');
    this._labelPlay();
    if (byUser) this.dispatchEvent(new CustomEvent('userplay', { detail: { resumed } }));
    let last = performance.now();
    let yf = this._year; // året som decimaltal, så att långsamma nivåer räknas upp jämnt
    let shown = this._year;
    const step = now => {
      if (!this.playing || run !== this._run) return;
      // Aldrig bakåt: bildrutans tidsstämpel kan ligga före performance.now() ovan, och då hoppade året tillbaka till avresedagen (#5245)
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      if (this._year !== shown) yf = this._year; // året flyttades utifrån (till exempel hopp vid krig)
      yf = this._advance(yf, dt);
      if (!this.playing) return; // pausad av den som lyssnar på change (till exempel vid krigets slut), med sin paustext
      shown = this._year;
      if (this._year >= end) { this.pause(); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  /**
   * Spela en kort övergång till ett år utan att anropa beforeplay igen. Används av platsfokusets händelseföljd.
   * Med reducerad rörelse blir övergången ett direkt hopp.
   */
  playTo(target, { duration = 0, byUser = false } = {}) {
    const resumed = this._resume;
    const from = this._year;
    const to = clampYear(target, this.focus ?? this.domain);
    const milliseconds = Number.isFinite(duration) ? Math.max(0, duration) : 0;
    this.playing = true;
    this._resume = false;
    this._showNote(null);
    const run = this._run = (this._run ?? 0) + 1;
    this.playBtn.setAttribute('aria-pressed', 'true');
    this._labelPlay();
    if (byUser) this.dispatchEvent(new CustomEvent('userplay', { detail: { resumed } }));
    const started = performance.now();
    const step = now => {
      if (!this.playing || run !== this._run) return;
      const progress = milliseconds ? Math.min(1, (now - started) / milliseconds) : 1;
      this.year = from + (to - from) * progress;
      if (!this.playing || run !== this._run) return;
      if (progress < 1) requestAnimationFrame(step);
      else this.pause();
    };
    step(started);
  }
  /**
   * Ett bildrutesteg i uppspelningen: flyttar året yf fram dt sekunder och sätter året. I förhistorien är året hela tusental eller hundratal
   * (#1320). Året går aldrig bakåt under uppspelning (#1958): avrundningen av ett yf strax före 3000 f.Kr. (-3000) ger -2999, och nästa bildruta
   * (yf mindre än -2999, med hela år som steg) avrundades då tillbaka till -3000 och reglaget byttes fram och tillbaka. Ligger året redan före
   * yf:s avrundning står året kvar och yf hämtas ikapp. Ger det nya yf.
   */
  _advance(yf, dt) {
    yf += dt * (this.pace?.() ?? this.yearsPerSecond); // pace: provläget 3D-figurer (#4679) saktar ner skeppsetapper
    if (this.focus) { this.year = yf; return yf; }
    const next = roundToStep(yf, this.scaleAt(yf));
    this.year = Math.max(this._year, next);
    return next < this._year ? this._year : yf;
  }

  /** Pausar. Med `reason` (text) är det en automatisk paus: knappen blir "Fortsätt" och raden vid knappen visar varför.
   *  `always` visar raden även om uppspelningen redan stod still (nästa stopp i ett krig, #217).
   *  `more` ({ title, text }) är en fällbar rad i pausraden, till exempel resans not om att källorna skiljer sig (#647).
   */
  pause(reason, always = false, announcement = reason, more = null) {
    const wasPlaying = this.playing;
    this.playing = false;
    this.playBtn.setAttribute('aria-pressed', 'false');
    const auto = !!reason && (wasPlaying || always);
    this._resume = auto;
    this._labelPlay();
    this._showNote(auto ? reason : null, auto ? announcement : null, auto ? more : null);
  }
  _showNote(text, announcement = text, more = null) {
    if (!this.pauseNote) return;
    this.pauseNote.hidden = !text;
    if (text) this.pauseText.textContent = text;
    const box = this.pauseNote.querySelector('#pause-more');
    if (box) {
      box.hidden = !more;
      box.open = false;
      box.querySelector('#pause-more-title').textContent = more ? more.title : '';
      box.querySelector('#pause-more-text').textContent = more ? more.text : '';
    }
    if (announcement) this._announce(announcement);
    else clearStatus('pausnotis');
    // Den som äger något i pausraden (resans stegknappar, #1380) vet då när raden har bytt text eller försvunnit
    this.dispatchEvent(new CustomEvent('pausenote', { detail: { text: text || null } }));
  }
  /** Den här raden finns alltid i DOM:en, så att skärmläsaren säkert får ändringen. */
  /** Läser upp text för skärmläsare utan att visa en pausrad (till exempel turens slutkort, #878). */
  announce(text, priority = 0) { this._announce(text, priority); }
  _announce(text, priority = 0) {
    say(text, 'pausnotis', { priority }); // via statusraden (js/ui/status.js, #1419)
  }

  _render() {
    const p = this.toPos(this._year);
    this.thumb.style.left = `${p * 100}%`;
    this._showNearestStoryLabel();
    // Gränserna följer det man kan välja: fokusspannet (lektionens år, ett krig) eller hela skalan (#883)
    this.track.setAttribute('aria-valuemin', String(this.focus ? this.focus.from : this.scale.from));
    this.track.setAttribute('aria-valuemax', String(this.focus ? this.focus.to : this.scale.to));
    this.track.setAttribute('aria-valuenow', String(this._year));
    // Med ett intervall (#755) läser skärmläsaren hela intervallet, inte bara handtagets år
    this.track.setAttribute('aria-valuetext', this.range ? `${this.format(this.range.from)}–${this.format(this.range.to)}` : this.valueText(this._year));
    this._labelPlay(); // i slutet heter knappen "Spela igen"
  }
  init(y) { this._year = this.clampYear(y); this._drawScale(); this._labelSpeed(); this._labelSteps(); this._render(); this.dispatchEvent(new CustomEvent('change', { detail: { year: this._year } })); }
}

// Människans reglage som reserv för den som bygger en Timeline utan konstruktorn (tests/address.test.mjs); konstruktorn sätter sina egna
Timeline.prototype.scales = HUMAN_SCALES;

/** "Hoppa till år": tryck på årtalet, skriv ett år (med f.Kr./e.Kr.) eller ett datum (#140, #551).
 *  Raderna i datumresultatet är knappar som stänger årshoppet och öppnar händelsen (`onSelect(id)`, #590). */
/**
 * Rutan står kvar där den öppnades (#5236): sidhuvudet kan växa eller krympa efteråt (noter som laddas sent), och rutan ligger under det.
 * Anropas när rutan just visats; ett storleksbyte räknar om platsen.
 */
export function hallPlats(pop) {
  const satt = () => {
    if (pop.hidden) return;
    pop.style.top = '';
    pop.style.top = `${pop.offsetTop - (parseFloat(getComputedStyle(pop).marginTop) || 0)}px`;
  };
  satt();
  if (!pop.hallerPlats) { pop.hallerPlats = true; window.addEventListener('resize', satt); }
}

export function setupYearJump(primaryTimeline, { button: primaryButton, pop, input, msg, epochs, events = [], onJump, onSelect, onOpen }) {
  // Rutan kan också öppnas för ett andra årtal (jämförelsen av två tider, #3485): attach(knapp, tid) låter en annan knapp använda
  // samma ruta, och då är det den andra tiden (som har samma gränssnitt som Timeline: year, pause, format, domain, scales, locked …)
  // som rutan läser och skriver. Utan attach är det bara huvudtiden och allt är som förut.
  let timeline = primaryTimeline, button = primaryButton;
  const result = pop.querySelector('#jump-date-result');
  const summary = pop.querySelector('#jump-date-summary');
  const list = pop.querySelector('#jump-date-events');
  const clearResult = () => {
    if (result) { result.setAttribute('hidden', 'hidden'); result.hidden = true; }
    summary && (summary.textContent = ''); list && list.replaceChildren();
    pop.classList.remove('has-date-result');
  };
  // Felet står i msg (role=alert) och fältet får aria-invalid så länge det står kvar (#1138)
  const showError = text => {
    msg.textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (text && note) note.textContent = '';
  };
  // Hur ett minustecken eller år 0 tolkades (#4265): en statusrad under fältet, och rutan står kvar öppen så att tolkningen syns
  const note = pop.querySelector('#jump-note');
  const showNote = text => { if (note) note.textContent = text; };
  let era = 'ce';
  const setEra = e => {
    era = e;
    for (const b of pop.querySelectorAll('.jump-era-btn')) b.setAttribute('aria-pressed', String(b.dataset.era === era));
  };
  const close = () => { clearResult(); showNote(''); pop.hidden = true; button.setAttribute('aria-expanded', 'false'); };
  pop.querySelector('.jump-x')?.addEventListener('click', () => { close(); button.focus(); }); // kryss (#5341, stängregeln #3495)
  const open = () => {
    setEra(isBCE(Math.floor(timeline.year)) ? 'bce' : 'ce'); input.value = ''; showError(''); clearResult(); // eran följer aktuellt år (#5343)
    pop.hidden = false; button.setAttribute('aria-expanded', 'true');
    onOpen?.();
    hallPlats(pop);
    input.focus();
  };
  const jump = (y, told = '') => {
    timeline.pause();
    timeline.year = y;
    // I fokusläget för korta krig hamnar ett år inom kriget på krigets första dag det året (#204)
    if (Math.floor(timeline.year) !== y) { // fokusläget håller året inom spannet
      showError(ui('jump.outsideFocus', { from: timeline.format(timeline.focus.from), to: timeline.format(timeline.focus.to) }));
      return;
    }
    // Ett tolkat år (#4265) lämnar rutan öppen med tolkningen, som ett datumresultat; annars stängs den
    if (told) showNote(told); else { close(); button.focus(); }
    onJump?.(y, timeline); // bara hopp, inte uppspelning eller stegknappar (#165)
  };
  const showDateResult = (date, year, found) => {
    if (!result || !summary || !list) return;
    const resultKey = (date ? 'jump.dateResult' : 'jump.yearResult') + (found.length === 1 ? '.one' : ''); // singular vid en träff
    summary.textContent = ui(resultKey, {
      date: date ? formatDate(date) : '', year: formatYear(year), count: found.length,
    });
    list.replaceChildren(...found.slice(0, 5).map(event => {
      const item = document.createElement('li');
      if (!onSelect) { item.textContent = t(event.title); return item; }
      // Varje rad öppnar händelsens faktaruta, på samma sätt som en rad i Samtidigt (#590)
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'jump-date-event'; b.dataset.id = event.id;
      b.textContent = t(event.title);
      b.addEventListener('click', () => { close(); onSelect(event.id); });
      item.append(b);
      return item;
    }));
    if (!found.length) {
      const item = document.createElement('li');
      item.textContent = ui('jump.empty');
      list.append(item);
    } else if (found.length > 5) {
      const item = document.createElement('li');
      item.textContent = ui('jump.more', { count: 5 });
      list.append(item);
    }
    result.hidden = false;
    result.removeAttribute('hidden');
    pop.classList.add('has-date-result'); // i mobilen döljs snabbhoppen, så att resultatet tar mindre plats (#590)
  };
  const chip = (label, y, showYear = true) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'jump-epoch';
    const [num, e] = yearParts(y);
    b.innerHTML = `<span class="jump-epoch-name"></span><span class="jump-epoch-year"></span>`;
    b.firstChild.textContent = label; b.lastChild.textContent = `${num} ${e || CE_TXT}`.trim();
    if (!showYear) b.lastChild.remove(); // segmentets namn är redan årtalen
    b.addEventListener('click', () => jump(y));
    epochs.append(b);
  };
  // Gränsåret mellan två delar hör till delen före, så varje del utom reglagets första börjar året efter. Reglagets första del börjar vid
  // reglagets första år (-3000 är sista året i det första reglaget och -2999 det första i det andra, #1958).
  timeline.scales.forEach(sc => sc.segments.forEach((s, i) => chip(segmentLabel(s, timeline.domain), i ? s.from + 1 : sc.from, false)));
  chip(ui('jump.today'), MAX_YEAR);

  // Tidslåset (#1322): i en tur går året inte att byta med årshoppet heller
  primaryTimeline.addEventListener('lockchange', e => {
    primaryButton.classList.toggle('time-locked', e.detail.locked);
    if (e.detail.locked) { primaryButton.setAttribute('aria-disabled', 'true'); if (button === primaryButton) close(); } else primaryButton.removeAttribute('aria-disabled');
  });
  const toggleFor = (btn, tl) => {
    if (tl.locked) return;
    if (button !== btn) { close(); timeline = tl; button = btn; } // rutan flyttar till den andra knappens årtal
    if (!pop.hidden && result && !result.hidden) {
      input.focus();
      return;
    }
    (pop.hidden ? open() : close());
  };
  primaryButton.addEventListener('click', () => toggleFor(primaryButton, primaryTimeline));
  for (const b of pop.querySelectorAll('.jump-era-btn')) b.addEventListener('click', () => { setEra(b.dataset.era); clearResult(); showError(''); showNote(''); input.focus(); });
  pop.addEventListener('submit', ev => {
    ev.preventDefault();
    showNote('');
    const parsed = parseYearInput(input.value, era === 'bce' ? 'bce' : 'ce');
    if (parsed.type === 'invalid') { clearResult(); showError(parsed.error); return; }
    const y = parsed.year;
    // Tolkningen i klartext (#4265): "Tolkat som 2500 f.Kr.", och för 0 och −0 att det inte finns något år 0
    // (en punkt, inte två, när årtalet slutar med "f.Kr.": samma regel som oneStop i js/ui/panel.js)
    const told = (parsed.read === 'minus' ? ui('jump.interpreted', { year: formatYear(y) }) : parsed.read === 'zero' ? ui('jump.noYearZero', { year: formatYear(y) }) : '')
      .replace(/(?<!\.)\.\.(?!\.)/g, '.');
    // Ett minus före människans tidslinje (miljoner år, jordens historia) säger både tolkningen och gränserna
    if (y < MIN_YEAR || y > MAX_YEAR) { clearResult(); showError([told, ui('jump.outsideBounds', { from: formatYear(MIN_YEAR), to: formatYear(MAX_YEAR) })].filter(Boolean).join(' ')); return; }
    // Datum och en era i texten bestämmer året; knapparna speglar samma tolkning.
    setEra(isBCE(y) ? 'bce' : 'ce');
    if (parsed.type === 'year') input.value = String(isBCE(y) ? bce(y) : y);
    if (parsed.type === 'date') {
      // Under en lektion (#795) gäller låset även datum: ett datum utanför intervallet avvisas som ett år gör
      const f = timeline.focus;
      if (timeline.focusLocked && f && (y < f.from || y > f.to)) {
        clearResult();
        showError(ui('jump.outsideFocus', { from: timeline.format(f.from), to: timeline.format(f.to) }));
        return;
      }
      const visible = events.filter(event => isVisibleReview(event.review));
      const found = selectEventsForDate(parsed.date, visible);
      timeline.pause();
      if (!timeline.focusLocked) timeline.setFocus(null);
      timeline.year = y;
      showDateResult(parsed.date, y, found);
      onJump?.(y, timeline);
      if (Math.floor(timeline.year) !== y) {
        showError(ui('jump.outsideFocus', { from: timeline.format(timeline.focus.from), to: timeline.format(timeline.focus.to) }));
        return;
      }
      return;
    }
    jump(y, told);
  });
  input.addEventListener('input', () => { showError(''); showNote(''); clearResult(); });
  pop.addEventListener('keydown', ev => { if (ev.key === 'Escape') { close(); button.focus(); } });
  document.addEventListener('pointerdown', ev => { if (!pop.hidden && !pop.contains(ev.target) && !button.contains(ev.target)) close(); });
  return {
    close,
    /** Låter en andra knapp öppna rutan för en annan tid (jämförelsens andra årtal, #3485). */
    attach: (btn, tl) => btn.addEventListener('click', () => toggleFor(btn, tl)),
  };
}
