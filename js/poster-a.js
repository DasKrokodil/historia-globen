// Affisch A, "Vad hände samtidigt?" (#2582, del av #2555): urval, korttexter, källnummer och kartpunkter.
// Ren logik utan DOM, så att den kan provas i node (tests/affisch-a.test.mjs). Vyn som ritar bladet är
// js/affisch-a.js. Nuvarande affisch (js/ui/poster.js) är oförändrad tills prototypen är godkänd.
//
// Urvalsregel (dokumenterad i docs/beslut/2026-12-09-affisch-a-steg-2-2582.md):
//  1. Kandidater: händelser som pågår det valda året enligt appens urval (selectEventsForYear), med granskningsnivå
//     source-checked eller two-sources, utan delhändelser (partOf) som inte är top eller major, som i appen.
//  2. Har data/affisch-a.json ett godkänt blad för året (år 1000, DasKrokodil 2026-11-30, #2586) används det i
//     den ordningen, med de källor som öppnades vid urvalet.
//  3. Annars: viktiga först (top, major, significance 1, övriga), och inom samma nivå de med kortast spann först
//     (minst risk att det inte hände just det året). Därefter tas en per världsdel i taget (region() i model.js),
//     tills sex är valda eller kandidaterna tar slut. Samma indata ger alltid samma blad. Aldrig fler än kandidaterna.
import { region, REGIONS, t } from './model.js';
import { selectEventsForYear } from './date-events.js';

export const MAX_CARDS = 6;
export const MAX_SOURCES_PER_CARD = 2;
const REVIEWED = new Set(['source-checked', 'two-sources']);

/** Kandidaterna för ett år: pågår året, granskad källa, ingen underordnad delhändelse. */
export function candidatesForYear(year, events) {
  return selectEventsForYear(year, events)
    .filter(e => REVIEWED.has(e.review) && (!e.partOf || e.top || e.major));
}

const rank = e => (e.top ? 0 : e.major ? 1 : e.significance === 1 ? 2 : 3);
const regionOf = e => {
  const [lon, lat] = e.location?.coordinates ?? [];
  return Number.isFinite(lon) && Number.isFinite(lat) ? region(lat, lon) : null;
};

/** Spridning över världsdelar: en per världsdel i taget, bästa kandidat först. */
export function spreadPick(candidates, limit = MAX_CARDS) {
  const ordered = candidates.map((event, index) => ({ event, index }))
    .sort((a, b) => rank(a.event) - rank(b.event)
      || (a.event.end - a.event.start) - (b.event.end - b.event.start) || a.index - b.index)
    .map(({ event }) => event);
  const byRegion = new Map(REGIONS.map(r => [r, []]));
  const noRegion = [];
  for (const e of ordered) (byRegion.get(regionOf(e)) ?? noRegion).push(e);
  // Världsdelarna i den ordning deras bästa kandidat har, så att viktiga händelser inte väntar på en tom världsdel
  const queues = [...byRegion.values(), noRegion].filter(q => q.length)
    .sort((a, b) => ordered.indexOf(a[0]) - ordered.indexOf(b[0]));
  const picked = [];
  while (picked.length < limit && queues.some(q => q.length)) {
    for (const q of queues) if (q.length && picked.length < limit) picked.push(q.shift());
  }
  return picked;
}

/**
 * Bladet för ett år: { cards: [{ event, sourceIds }], total, rule }. rule är 'curated' (godkänt blad),
 * 'spread' (regeln ovan) eller 'none' (inga kandidater).
 */
export function selectPosterA({ year, events, curated = {}, limit = MAX_CARDS }) {
  const candidates = candidatesForYear(year, events);
  const byId = new Map(events.map(e => [e.id, e]));
  const sheet = curated?.sheets?.[String(year)];
  if (sheet?.events?.length) {
    const cards = sheet.events
      .map(item => ({ event: byId.get(item.id), sourceIds: item.sources }))
      .filter(c => c.event && REVIEWED.has(c.event.review))
      .slice(0, limit);
    if (cards.length) return { cards, total: candidates.length, rule: 'curated' };
  }
  const picked = spreadPick(candidates, limit);
  return { cards: picked.map(event => ({ event, sourceIds: null })), total: candidates.length, rule: picked.length ? 'spread' : 'none' };
}

// ---------- Korttexter ----------
// Ord som slutar med punkt men inte slutar meningen: f.Kr., e.Kr., ca, bl.a. … på de fem språken, och initialer (J.).
const ABBREVIATION = /^(?:\(?(?:f|e|v|n)\.(?:Kr|Chr)|ca|cf|bl\.a|t\.ex|d\.h|z\.B|u\.a|usw|dvs|osv|etc|vs|St|Dr|Mr|Mrs|Nr|nr|No|Jr|Sr|J\.-C|av\.\s?J\.-C|apr|a\.C|d\.C|\p{Lu})\.$/u;

/** Delar en text i meningar utan att bryta efter vanliga förkortningar och initialer, och på tyska inte efter ordningstal (11. Jahrhundert). */
export function sentences(text, { ordinals = false } = {}) {
  const parts = String(text ?? '').trim().split(/(?<=[.!?…])["”»’)]?\s+(?=[\p{Lu}\d«"“‘(¿¡])/u);
  const out = [];
  for (const part of parts) {
    const last = out[out.length - 1];
    const lastWord = last?.split(/\s+/).pop();
    if (last && (ABBREVIATION.test(lastWord) || (ordinals && /^\d+\.$/.test(lastWord)))) out[out.length - 1] += ` ${part}`;
    else out.push(part);
  }
  return out.filter(Boolean);
}

/**
 * Korttexten: första meningen i händelsens sammanfattning; är den kort läggs nästa mening till så länge
 * helheten ryms (max, som standard 230 tecken). Texten kortas bara vid meningsslut, aldrig mitt i en mening.
 */
export function shortText(text, { soft = 80, max = 230, ordinals = false } = {}) {
  const parts = sentences(text, { ordinals });
  if (!parts.length) return '';
  let out = parts[0];
  for (const next of parts.slice(1)) {
    if (out.length >= soft || out.length + 1 + next.length > max) break;
    out += ` ${next}`;
  }
  return out;
}

/** Noten som visas som osäkerhetsrad: bara dateringsnoter och noter om att källorna skiljer sig (data, inte text i koden). */
export function uncertaintyNote(event) {
  const note = event.note;
  if (!note || !['date', 'disagreement'].includes(note.kind) || !note.text) return null;
  return { kind: note.kind, title: note.title, text: note.text };
}

/** Har händelsen ett spann som är längre än ett år? Då får bladet inte låta det se ut som ett exakt år. */
export const hasSpan = event => event.end > event.start;

// ---------- Källor ----------
/**
 * Numrerar källorna i den ordning de första gången förekommer. Varje kort får högst MAX_SOURCES_PER_CARD källor:
 * de som bladet anger, annars de första i händelsens `sources` som finns i registret (Wikidata-länken räknas
 * inte som källa här, eftersom den inte är en text att läsa).
 * Ger { list: [{ n, id, title, url }], byCard: [[n, …], …] }.
 */
export function numberSources(cards, srcById) {
  const list = [];
  const numberOf = new Map();
  const byCard = cards.map(({ event, sourceIds }) => {
    const ids = (sourceIds ?? (event.sources ?? []).filter(id => id !== 'wikidata'))
      .filter(id => srcById[id]?.url).slice(0, MAX_SOURCES_PER_CARD);
    return ids.map(id => {
      if (!numberOf.has(id)) {
        numberOf.set(id, list.length + 1);
        list.push({ n: list.length + 1, id, title: srcById[id].title, url: srcById[id].url });
      }
      return numberOf.get(id);
    });
  });
  return { list, byCard };
}

// ---------- Kartan ----------
// data/land.json är ritad ekvirektangulärt i pixelrymden 4096 × 2048 (lon −180…180, lat 90…−90).
export const MAP_SIZE = { width: 4096, height: 2048 };
/** Utsnittet som visas: bort med de tomma polerna. Bredden är hela jorden. */
export const MAP_CROP = { x: 0, y: 136, width: 4096, height: 1550 }; // lat 78° N … 58° S
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function projectPoint(lon, lat) {
  return {
    x: ((lon + 180) / 360) * MAP_SIZE.width,
    y: clamp(((90 - lat) / 180) * MAP_SIZE.height, MAP_CROP.y + 90, MAP_CROP.y + MAP_CROP.height - 90),
  };
}

/**
 * Markörernas lägen i kartans enheter. Markörer som skulle hamna över varandra skjuts isär en bit (deterministiskt),
 * eftersom kartan bara ska orientera. Ger [{ n, x, y }].
 */
export function markerPositions(cards, radius = 95) {
  const points = cards.map(({ event }, i) => {
    const [lon, lat] = event.location?.coordinates ?? [0, 0];
    return { n: i + 1, ...projectPoint(lon, lat) };
  });
  for (let round = 0; round < 40; round++) {
    let moved = false;
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      const dx = points[j].x - points[i].x, dy = points[j].y - points[i].y;
      const d = Math.hypot(dx, dy);
      if (d >= radius * 2.3) continue;
      const push = (radius * 2.3 - d) / 2 + 1;
      const ux = d > 0.001 ? dx / d : 1, uy = d > 0.001 ? dy / d : 0;
      points[i].x -= ux * push; points[i].y -= uy * push;
      points[j].x += ux * push; points[j].y += uy * push;
      moved = true;
    }
    if (!moved) break;
  }
  return points;
}

/** Namnet på platsen och världsdelen för ett kort (ur datan och region()). */
export const placeText = event => t(event.place);
export const regionName = event => regionOf(event);
