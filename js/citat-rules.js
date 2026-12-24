// Dagens citat (#2617, del av #566): vilket citat som visas en viss dag. Rena funktioner utan DOM, så att
// urvalet går att pröva i tests/citat-rules.test.mjs.
//
// Regeln (uttrycklig, beslutad i #2617):
// 1. Citaten delas i grupper efter världsdel. Världsdelen tas från citatets händelse (fältet event och händelsens plats).
//    Ett citat utan händelse hamnar i en egen grupp, "utan plats".
// 2. Inom en grupp tas citaten växelvis från början och slutet av tidsordningen: äldst, nyast, näst äldst, näst nyast …
//    Så hoppar urvalet i tiden även när samma världsdel kommer tillbaka.
// 3. Grupperna sprids jämnt över hela varvet: citat nummer i (från 0) av k i en grupp får läget (i + ½) / k, och citaten
//    ordnas efter läget (lika läge: gruppen som kommer först i QUOTE_GROUPS). Två citat ur samma grupp hamnar aldrig
//    bredvid varandra så länge ett citat ur en annan grupp kan flyttas in mellan dem.
// 4. Dag n (dagar sedan 1970-01-01 i besökarens kalender) visar citat nummer n modulo antalet i den ordningen.
//    Alla som har samma datum får samma citat, och två dagar i rad ger aldrig samma citat när det finns minst två.

export const QUOTE_GROUPS = ['Afrika', 'Amerika', 'Asien', 'Europa', 'Oceanien', ''];

/** Dagnumret för ett datum i besökarens egen kalender (lokal tid): samma datum ger samma nummer. */
export function dayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/** Växelvis äldst och nyast ur en tidsordnad lista (regel 2). */
function alternate(sorted) {
  const out = [];
  for (let lo = 0, hi = sorted.length - 1; lo <= hi; lo++, hi--) {
    out.push(sorted[lo]);
    if (hi !== lo) out.push(sorted[hi]);
  }
  return out;
}

/**
 * Hela ordningen som dagarna går igenom (regel 1–3). groupOf(citat) ger världsdelen ('Afrika' …) eller null.
 * Resultatet beror bara på citaten och deras världsdelar, inte på datum eller i vilken ordning filen listar dem.
 */
export function quoteOrder(quotes, groupOf) {
  const byYear = [...quotes].sort((a, b) => a.year - b.year || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const groups = new Map(QUOTE_GROUPS.map(g => [g, []]));
  for (const q of byYear) {
    const g = groupOf(q);
    groups.get(QUOTE_GROUPS.includes(g) ? g : '').push(q);
  }
  const placed = [];
  QUOTE_GROUPS.forEach((g, rank) => alternate(groups.get(g)).forEach((quote, i, all) => placed.push({ g, rank, at: (i + 0.5) / all.length, quote })));
  placed.sort((a, b) => a.at - b.at || a.rank - b.rank);
  // Två ur samma grupp i rad: flytta fram det närmaste senare citatet ur en annan grupp
  for (let i = 1; i < placed.length; i++) {
    if (placed[i].g !== placed[i - 1].g) continue;
    const j = placed.findIndex((x, k) => k > i && x.g !== placed[i - 1].g);
    if (j > i) placed.splice(i, 0, ...placed.splice(j, 1));
  }
  return placed.map(x => x.quote);
}

/** Dagens citat för dagnumret day, eller null om det inte finns några citat (regel 4). */
export function quoteForDay(quotes, day, groupOf) {
  const order = quoteOrder(quotes, groupOf);
  if (!order.length) return null;
  const n = order.length;
  return order[((day % n) + n) % n];
}

// Korta citat ur skyddade verk (rights: short-quote, beslut 2026-12-24). Samma gränser som QUOTE_* i scripts/validate-site.py.
export const SHORT_QUOTE_MAX = 300;
export const SONG_QUOTE_MAX = 100;
export const SONG_QUOTE_LINES = 2;

/** Är citatet ett kort citat enligt citaträtten? Det omfattas då inte av CC BY 4.0, och kortet säger det. */
export const isShortQuote = q => q.rights === 'short-quote';

/** Följer citatet reglerna för korta citat: längd, lägre gräns för låttexter och en rad om sammanhanget? */
export function shortQuoteOk(q) {
  if (!isShortQuote(q)) return true;
  const text = q.original.text;
  const lengthOk = q.song
    ? text.length <= SONG_QUOTE_MAX && text.trim().split('\n').length <= SONG_QUOTE_LINES
    : text.length <= SHORT_QUOTE_MAX;
  return lengthOk && !!q.context?.sv;
}
