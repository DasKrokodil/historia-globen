// Jordens skalpost (#3778, del 2 av #1516 och av #397; beslut docs/beslut/2026-12-18-jordens-skalpost-3778.md).
//
// Människans tid har två reglage som poster i js/time-scale.js. Det här är motsvarande post för jordens läge (domänen geologic):
// segment, upplösning, steg och uppspelningsfart, byggda på den geologiska tidsskalan (data/geologi.json, ICS 2026-06) och
// kartstegen i data/forntida-kartsteg.json (PaleoMAP PaleoCoastlines, källans egna steg). Allt här är rena funktioner utan
// beroenden till modell, språk eller DOM, och ingenting ritas: filen läses inte av gränssnittet förrän jordens läge slås på
// (GEOLOGIC_ENABLED i js/state.js). Tiden är miljoner år före nutid (Ma) och går framåt från gammalt till nytt: läge 0 i
// reglaget är äldst (GEOLOGIC_MAX_MA) och läge 1 är i dag (0 Ma). Skalan stannar vid period (epoker saknas i datan i dag; de kan
// läggas till senare utan formatändring, eftersom varje enhet har `level` och `parent`).
//
// Siffrorna för segmentens bredd, upplösning och uppspelningsfart är FÖRSLAG som ska prövas i den dolda länken innan något
// bestäms (frågan om uppspelningsfart i #3778). Åldrarna däremot kommer ur tabellen och följer den när versionen byts.
import { GEOLOGIC_MIN_MA, GEOLOGIC_MAX_MA, geologicMa } from './state.js';

// De sex segmenten: tre eoner för tiden före fanerozoikum och tre eror för fanerozoikum, där händelserna och kartorna finns. Andelen
// är segmentets del av reglagets längd (summan är 1). Hadeikum börjar vid domänens gräns (4600), inte vid tabellens 4567.
export const SEGMENT_UNITS = [
  { id: 'hadean', share: 0.05 },
  { id: 'archean', share: 0.12 },
  { id: 'proterozoic', share: 0.2 },
  { id: 'paleozoic', share: 0.22 },
  { id: 'mesozoic', share: 0.22 },
  { id: 'cenozoic', share: 0.19 },
];

// Förslag: fart i miljoner år per sekund, per nivå på det man står i (finaste nivån som finns för tiden), och förvald fart.
const SPEEDS = { eon: [50, 100, 250, 500], era: [10, 25, 50, 100], period: [1, 5, 10, 25] };
const DEFAULT_SPEED = { eon: 100, era: 25, period: 5 };
// Förslag: stegknapparna, i miljoner år (alltid positiva; riktningen väljs av knappen).
const STEPS = [100, 10, 1, 0.1];

const ma = unit => unit.youngest.ma;

/**
 * Bygger skalposten ur tabellen (innehållet i data/geologi.json) och kartstegen (innehållet i data/forntida-kartsteg.json).
 * Kastar ett fel om en enhet som skalan behöver saknas, så att en trasig tabell inte ger en tyst felaktig skala.
 */
export function buildGeologicScale(geologi, kartsteg) {
  const units = geologi?.units;
  if (!Array.isArray(units) || !units.length) throw new Error('jordens skala: tabellen saknar enheter');
  const byId = new Map(units.map(u => [u.id, u]));
  const get = id => {
    const u = byId.get(id);
    if (!u) throw new Error(`jordens skala: tabellen saknar enheten ${id}`);
    return u;
  };
  let at = 0;
  const segments = SEGMENT_UNITS.map(({ id, share }) => {
    const u = get(id);
    const oldest = id === 'hadean' ? GEOLOGIC_MAX_MA : u.oldest.ma;
    const seg = { id, level: u.level, oldest, youngest: ma(u), a: at, b: at + share };
    at += share;
    return seg;
  });
  for (let i = 0; i < segments.length - 1; i++) {
    if (segments[i].youngest !== segments[i + 1].oldest) throw new Error(`jordens skala: ${segments[i].id} och ${segments[i + 1].id} ansluter inte`);
  }
  if (segments.at(-1).youngest !== GEOLOGIC_MIN_MA) throw new Error('jordens skala: sista segmentet slutar inte i dag');
  segments.at(-1).b = 1; // flyttalssumman ska sluta exakt på 1
  const steps = kartsteg?.steps;
  if (!Array.isArray(steps) || !steps.length || steps.some((x, i) => typeof x !== 'number' || (i && x <= steps[i - 1]))) {
    throw new Error('jordens skala: kartstegen saknas eller står inte i stigande ordning');
  }
  return {
    id: 'geologic',
    unit: 'Ma',
    oldest: GEOLOGIC_MAX_MA,
    youngest: GEOLOGIC_MIN_MA,
    segments,
    // Upplösning: stegets storlek för tider som är minst `atLeast` Ma gamla; första raden som passar gäller (äldst först). Gränserna är
    // tabellens egna (fanerozoikums, kvartärs och kenozoikums bas), inte egna tal, så de följer tabellen.
    resolution: [
      { atLeast: 1000, step: 100 },
      { atLeast: get('phanerozoic').oldest.ma, step: 50 },
      { atLeast: get('cenozoic').oldest.ma, step: 5 },
      { atLeast: get('quaternary').oldest.ma, step: 1 },
      { atLeast: GEOLOGIC_MIN_MA, step: 0.1 },
    ],
    steps: STEPS,
    speeds: SPEEDS,
    defaultSpeed: DEFAULT_SPEED,
    mapSteps: steps,
    units,
  };
}

/** Stegets storlek vid en tid (Ma): raden i upplösningen som passar. */
export function stepAt(scale, value) {
  const v = geologicMa(value);
  if (v == null) return null;
  return scale.resolution.find(r => v >= r.atLeast).step;
}

/** Avrundar en tid till stegets storlek vid tiden och tar bort flyttalsbrus. Ogiltigt värde ger null. */
export function roundMa(scale, value) {
  const v = geologicMa(value);
  if (v == null) return null;
  const step = stepAt(scale, v);
  const decimals = (String(step).split('.')[1] || '').length;
  const r = Number((Math.round(v / step) * step).toFixed(decimals));
  return geologicMa(r);
}

/** Läget i reglaget (0 = äldst, 1 = i dag) för en tid; en tid utanför domänen klampas. */
export function maToPos(scale, value) {
  const v = geologicMa(value);
  if (v == null) return null;
  const s = scale.segments.find(x => v >= x.youngest) ?? scale.segments.at(-1);
  return s.a + ((s.oldest - Math.min(v, s.oldest)) / (s.oldest - s.youngest)) * (s.b - s.a);
}

/** Tiden (Ma) vid ett läge i reglaget; omvänt mot maToPos. Läget klampas till 0–1. */
export function posToMa(scale, pos) {
  if (typeof pos !== 'number' || !Number.isFinite(pos)) return null;
  const p = Math.max(0, Math.min(1, pos));
  const s = scale.segments.find(x => p <= x.b) ?? scale.segments.at(-1);
  return s.oldest - ((p - s.a) / (s.b - s.a)) * (s.oldest - s.youngest);
}

/**
 * Enheterna en tid ligger i, från eon till finaste nivå som finns: [eon, era?, period?]. En gräns hör till den yngre enheten (tiden
 * 66 Ma är i paleogen, inte i krita), och 0 hör till den yngsta. Äldre än tabellens äldsta ålder ger Hadeikum, som för domänens gräns.
 */
export function unitsAt(scale, value) {
  const v = geologicMa(value);
  if (v == null) return [];
  const chain = [];
  let parent = null;
  for (const level of ['eon', 'era', 'period']) {
    const list = scale.units.filter(u => u.level === level && (u.parent ?? null) === parent);
    let found = list.find(u => (v > ma(u) || (v === 0 && ma(u) === 0)) && v <= u.oldest.ma);
    if (!found && level === 'eon') {
      // äldre än tabellens äldsta ålder (domänens gräns är 4600, tabellens äldsta 4567): äldsta eonen
      const oldest = list.reduce((a, b) => (b.oldest.ma > a.oldest.ma ? b : a));
      if (v > oldest.oldest.ma) found = oldest;
    }
    if (!found) break;
    chain.push(found);
    parent = found.id;
  }
  return chain;
}

/** Nivån (eon, era eller period) som är finast för tiden; styr uppspelningsfarten. */
export function levelAt(scale, value) {
  return unitsAt(scale, value).at(-1)?.level ?? null;
}

/** Fartnivåerna (Ma per sekund) och den förvalda farten för tiden. */
export function speedsAt(scale, value) {
  const level = levelAt(scale, value);
  return level ? { level, speeds: scale.speeds[level], defaultSpeed: scale.defaultSpeed[level] } : null;
}

// Kartan finns för 0–535 Ma. Äldre än sista steget plus det här gäller ingen karta (grundkartan står kvar på dagens eller visar inget).
export const MAP_OLDER_LIMIT_MA = 5;

/**
 * Kartsteget som gäller för en tid: det närmaste steget i källans egna steg, och vid lika avstånd det yngre. Ingen mjukning mellan
 * stegen (beslut 10 i designbeslutet). En tid äldre än sista steget plus MAP_OLDER_LIMIT_MA har ingen karta (null). Svaret säger
 * också avståndet, så att visningen kan säga "närmaste karta: N Ma" när tiden ligger mellan två steg (luckorna är 5–15 Ma).
 */
export function mapStepAt(scale, value) {
  const v = geologicMa(value);
  if (v == null) return null;
  const steps = scale.mapSteps;
  if (v > steps.at(-1) + MAP_OLDER_LIMIT_MA) return null;
  let best = steps[0];
  for (const s of steps) if (Math.abs(s - v) < Math.abs(best - v)) best = s; // stigande lista: vid lika avstånd stannar det yngre
  return { ma: best, distance: Math.abs(best - v) };
}

// ---------- nivåer (#1517) ----------
// Reglaget visar en nivå i taget: hela jorden (segmenten ovan) eller en enhet (en eon, era eller period) med sina barn som segment.
// En vy är då { id, level, oldest, youngest, children, speedLevel }; id är null för hela jorden. Barnens bredd är deras längd i tid
// (hela jorden har skalpostens egna andelar). En enhet utan barn (en period, eller en era före fanerozoikum, där tabellen saknar
// perioder) visas som ett enda segment. Farten följer nivån på segmenten som visas, inte det finaste som finns för tiden.
const LEVELS = ['eon', 'era', 'period'];

/** Djupet i brödsmulan för en nivå: eon 0, era 1, period 2. */
export const levelDepth = level => LEVELS.indexOf(level);

/** Vyn för en enhet (id) eller hela jorden (null). Okänt id ger null (hela jorden). */
export function viewOf(scale, id) {
  const unit = id == null ? null : scale.units.find(u => u.id === id);
  if (!unit) return { id: null, level: null, oldest: scale.oldest, youngest: scale.youngest, children: scale.segments, speedLevel: 'eon' };
  const oldest = unit.level === 'eon' && unit.oldest.ma < scale.oldest && !scale.units.some(u => u.level === 'eon' && u.oldest.ma > unit.oldest.ma) ? scale.oldest : unit.oldest.ma;
  const youngest = unit.youngest.ma;
  const kids = scale.units.filter(u => u.parent === unit.id).sort((a, b) => b.oldest.ma - a.oldest.ma);
  const span = oldest - youngest;
  let at = 0;
  const children = (kids.length ? kids : [unit]).map((k, i, all) => {
    const o = i === 0 ? oldest : k.oldest.ma, y = i === all.length - 1 ? youngest : k.youngest.ma;
    const seg = { id: k.id, level: k.level, oldest: o, youngest: y, a: at, b: at + (o - y) / span };
    at = seg.b;
    return seg;
  });
  children.at(-1).b = 1;
  return { id: unit.id, level: unit.level, oldest, youngest, children, speedLevel: children[0].level };
}

/** Läget i vyn (0 = äldst i vyn, 1 = yngst) för en tid. Hela jorden följer skalpostens egna andelar, en enhet är linjär. */
export function viewPos(scale, view, value) {
  if (view.id == null) return maToPos(scale, value);
  const v = Math.max(view.youngest, Math.min(view.oldest, value));
  const s = view.children.find(c => v >= c.youngest) ?? view.children.at(-1);
  return s.a + ((s.oldest - Math.min(v, s.oldest)) / (s.oldest - s.youngest)) * (s.b - s.a);
}

/** Tiden (Ma) vid ett läge i vyn; omvänt mot viewPos. */
export function viewMa(scale, view, pos) {
  if (view.id == null) return posToMa(scale, pos);
  if (typeof pos !== 'number' || !Number.isFinite(pos)) return null;
  const p = Math.max(0, Math.min(1, pos));
  const s = view.children.find(c => p <= c.b) ?? view.children.at(-1);
  return s.oldest - ((p - s.a) / (s.b - s.a)) * (s.oldest - s.youngest);
}

/** Ligger tiden i vyn (gränserna inräknade)? Hela jorden rymmer allt. */
export const inView = (view, value) => view.id == null || (value <= view.oldest && value >= view.youngest);

/**
 * Vyns id (null = hela jorden) efter att tiden flyttats: ligger tiden kvar i vyn står den kvar; annars väljs enheten på samma djup
 * som vyn, den som tiden ligger i (eller den finaste som finns). Ett steg över en gräns byter alltså till grannen på samma nivå.
 */
export function keepView(scale, viewId, value) {
  if (viewId == null) return null;
  const view = viewOf(scale, viewId);
  if (view.id == null || inView(view, value)) return view.id;
  const chain = unitsAt(scale, value);
  const depth = Math.min(levelDepth(view.level), chain.length - 1);
  return chain[depth]?.id ?? null;
}

/**
 * Namnens lägen (vänsterkant i bildpunkter) i raden över skalan, eller null för ett namn som utelämnas (#4677). Ett namn står mitt över
 * sitt segment och knuffas i sidled när grannen behöver platsen, men ska alltid nå sitt eget segment. Ryms inte alla utelämnas namnet
 * på det smalaste segmentet, i stället för att något kapas.
 */
export function placeLabels(children, widths, total, gap = 6) {
  const out = children.map(() => null);
  const keep = children.map((_, i) => i);
  while (keep.length) {
    const left = [];
    keep.forEach((i, k) => {
      const want = ((children[i].a + children[i].b) / 2) * total - widths[i] / 2;
      left[k] = Math.max(want, k ? left[k - 1] + widths[keep[k - 1]] + gap : 0);
    });
    for (let k = keep.length - 1, edge = total; k >= 0; k--) {
      left[k] = Math.min(left[k], edge - widths[keep[k]]);
      edge = left[k] - gap;
    }
    if (left[0] >= 0 && keep.every((i, k) => left[k] < children[i].b * total && left[k] + widths[i] > children[i].a * total)) {
      keep.forEach((i, k) => { out[i] = left[k]; });
      return out;
    }
    const span = i => children[i].b - children[i].a;
    keep.splice(keep.reduce((min, i, k) => (span(i) < span(keep[min]) ? k : min), 0), 1);
  }
  return out;
}
