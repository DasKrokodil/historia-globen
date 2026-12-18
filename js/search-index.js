// Sökningen i globens innehåll (#570): ett enkelt index över det som redan är publicerat, utan ny data.
// Händelser (titel och plats), riken (rikets namn, delrikenas namn och huvudstäderna), resor och övriga linjer
// (handelsvägar, kablar, järnvägar, skuggband; namnet och den kopplade händelsens ord, #3462) och teman (namnet och
// nyckelord ur temats egen inledning, #3462).
// Inga alias hittas på: det som går att hitta är det som står i datan, på valt språk och på svenska.
// Träffar på hela ord rankas före träffar på delar av ord (#3462). Poängen delas med fokusmenyn (js/ui/focusmenu.js).
// Filen har inga importer från webbläsaren och testas i node (tests/search.test.mjs).

/** Gemener utan accenter och skiljetecken, så att "Pompeji", "pompeji" och "Pompéji" blir samma sak. */
export function normalize(text) {
  return String(text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

// Alla språkversioner av en text ({ sv, en }), så att en svensk sökning hittar även när sidan visas på engelska
const allLangs = v => (v == null ? [] : typeof v === 'string' ? [v] : Object.values(v).filter(x => typeof x === 'string'));

/** Ord ur texter som nyckelord: unika, med gemener (men med sina accenter, så att de går att visa) och minst min tecken långa (kortare ord är mest fyllnad). */
export function keywordWords(texts, min = 4) {
  const words = new Set();
  for (const text of texts) for (const w of String(text ?? '').toLocaleLowerCase('sv').split(/[^\p{L}\p{N}]+/u)) if (w.length >= min) words.add(w);
  return [...words];
}

/**
 * Nyckelord för teman (#3462), ur temats egen inledning på alla språk, utan ny data. Ord som många teman delar
 * ("urval", "följ", "händelser") säger inget om just det temat och tas bort: ett ord får finnas i högst max teman
 * (standard en femtedel av temana, lägst två). Ger en Map: temats id → orden, som keywordWords ger dem.
 */
export function themeKeywords(themes, max = Math.max(2, Math.ceil(themes.filter(th => !th.species).length / 5))) { // artstemat (#3722) räknas inte: gränsen är satt för händelseteman
  const own = new Map(themes.map(th => [th.id, keywordWords(allLangs(th.intro))]));
  const count = new Map();
  for (const words of own.values()) for (const w of words) count.set(w, (count.get(w) ?? 0) + 1);
  return new Map([...own].map(([id, words]) => [id, words.filter(w => count.get(w) <= max)]));
}

/**
 * Bygger indexet. t(text) väljer text på sidans språk (model.js). visible(review) säger om en uppgift får visas.
 * eventById(id) ger händelsen som en linje (route.event) eller ett tema pekar på; utan den används events.
 * Varje post: { type: 'event' | 'war' | 'empire' | 'theme' | 'route' | 'line', id, title, place, start, end, ref, names, places, keywords }.
 * route är en resa (kind voyage), line övriga linjer (handelsvägar, kablar, järnvägar, skuggband). keywords är
 * normaliserade ord som träffar svagare än namnet: temats nyckelord och orden i den kopplade händelsens titel och plats.
 * Fokusmenyn (js/ui/focusmenu.js) får samma ord med accenter ur keywordWords och themeKeywords och normaliserar dem själv.
 */
export function buildIndex({ events = [], empireGroups = [], routes = [], themes = [] }, { t = x => x?.sv ?? x, visible = () => true, eventById = null } = {}) {
  const out = [];
  const byId = new Map(events.map(e => [e.id, e]));
  const lookup = id => (eventById ? eventById(id) : null) ?? byId.get(id);
  for (const e of events) {
    if (!visible(e.review)) continue;
    out.push({ type: e.kind === 'war' ? 'war' : 'event', id: e.id, title: t(e.title), place: t(e.place), start: e.start, end: e.end, ref: e,
      names: allLangs(e.title).map(normalize), places: allLangs(e.place).map(normalize), keywords: [] });
  }
  for (const g of empireGroups) {
    const polities = (g.polities ?? []).flatMap(p => allLangs(p.name));
    // Huvudstäderna (#474) och huvudstaden för en stat utan känd gräns (#2930, capitalPoint.capital) går att söka som platser
    const capitals = [...(g.capitals ?? []).flatMap(c => allLangs(c.name)), ...allLangs(g.capitalPoint?.capital?.name)];
    out.push({ type: 'empire', id: g.id, title: t(g.name), place: '', start: g.from, end: g.to, ref: g,
      names: [...allLangs(g.name), ...polities].map(normalize), places: capitals.map(normalize), keywords: [] });
  }
  for (const r of routes) {
    if (!visible(r.review)) continue;
    // Den kopplade händelsens ord (route.event, #3462): bara om händelsen själv får visas, så att ett utkast inte läcker ut här
    const ev = r.event ? lookup(r.event) : null;
    const words = ev && visible(ev.review) ? keywordWords([...allLangs(ev.title), ...allLangs(ev.place)]) : [];
    out.push({ type: r.kind === 'voyage' ? 'route' : 'line', id: r.id, title: t(r.title), place: '', start: r.start, end: r.end, ref: r,
      names: allLangs(r.title).map(normalize), places: [], keywords: words.map(normalize) });
  }
  const themeWords = themeKeywords(themes);
  for (const th of themes) {
    const evs = (th.events ?? []).map(lookup).filter(e => e && visible(e.review));
    if (!evs.length) continue; // ett tema utan synliga händelser börjar inte (js/focus/theme.js)
    out.push({ type: 'theme', id: th.id, title: t(th.name), place: '', start: Math.min(...evs.map(e => e.start)), end: Math.max(...evs.map(e => e.end ?? e.start)),
      ref: th, names: allLangs(th.name).map(normalize), places: [], keywords: (themeWords.get(th.id) ?? []).map(normalize) });
  }
  return out;
}

/**
 * Poäng för ett ord i en text (0–6), i den här ordningen: texten är ordet (6) > texten börjar med ordet som helt ord (5) >
 * ordet finns som helt ord längre fram (4) > texten börjar med ordet (3) > ett ord i texten börjar med det (2) > ordet
 * finns någonstans inne i ett ord (1). Hela ord går alltså före delar av ord ("tema" före "Guatemala").
 */
export function wordScore(word, texts) {
  let best = 0;
  for (const s of texts) {
    if (s === word) return 6;
    let n = 0;
    if (s.startsWith(`${word} `)) n = 5;
    else if (s.includes(` ${word} `) || s.endsWith(` ${word}`)) n = 4;
    else if (s.startsWith(word)) n = 3;
    else if (s.includes(` ${word}`)) n = 2;
    else if (s.includes(word)) n = 1;
    if (n > best) best = n;
  }
  return best;
}

// Ett ord inne i ett nyckelord (svenska sammansättningar: "förmörkelse" i "solförmörkelse") räknas bara för ord på minst så här många tecken,
// så att "tema" inte träffar "matematik" och "systemet"
const INNER_MIN = 5;

/** Poäng för ett ord mot nyckelord (0–3): samma ord (3), ett nyckelord som börjar med det (2), ordet inne i ett nyckelord (1). */
export function keywordScore(word, keywords) {
  let best = 0;
  for (const k of keywords) {
    if (k === word) return 3;
    if (k.startsWith(word)) best = Math.max(best, 2);
    else if (word.length >= INNER_MIN && k.includes(word)) best = Math.max(best, 1);
  }
  return best;
}

/**
 * Poängen för en post mot orden i frågan (normaliserade), eller -1 när något ord inte finns. Namnet väger tyngst
 * (20 + ordpoängen), sedan nyckelorden (10 + poängen), sist platsen. Orden i frågan summeras.
 */
export function scoreWords(words, { names = [], places = [], keywords = [] }) {
  let score = 0;
  for (const w of words) {
    const n = wordScore(w, names);
    if (n) { score += 20 + n; continue; }
    const k = keywordScore(w, keywords);
    if (k) { score += 10 + k; continue; }
    const p = wordScore(w, places);
    if (!p) return -1;
    score += p;
  }
  return score;
}

/**
 * Är frågan namnet på en grupp ("tema" och "teman" för Teman, "linj" för Linjer)? Varje ord i frågan ska vara
 * början på ett ord i namnet och minst tre tecken långt. Då visas hela gruppen i stället för bara träffar i namnen.
 */
export function isGroupQuery(query, groupName) {
  const words = normalize(query).split(' ').filter(Boolean);
  const name = normalize(groupName).split(' ');
  return words.length > 0 && words.every(w => w.length >= 3 && name.some(n => n.startsWith(w)));
}

/**
 * Söker i indexet. Alla ord i frågan ska finnas i namnet, nyckelorden eller platsen. Namnträffar går före nyckelord och
 * platsträffar, hela ord före delar av ord, och vid lika poäng kommer krig, riken och teman före linjer och enskilda händelser
 * och sedan det äldsta först. Ger högst limit träffar.
 */
export function search(index, query, limit = 30) {
  const words = normalize(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const TYPE = { war: 0, empire: 1, theme: 1, route: 2, line: 2, event: 3 };
  const hits = [];
  for (const item of index) {
    const score = scoreWords(words, item);
    if (score > 0) hits.push({ item, score });
  }
  hits.sort((a, b) => b.score - a.score || TYPE[a.item.type] - TYPE[b.item.type] || a.item.start - b.item.start);
  return hits.slice(0, limit).map(h => h.item);
}
