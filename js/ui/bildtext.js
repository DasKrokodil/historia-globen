/**
 * Kort bildrad i händelsekortet (#4343, fynd T-17). Den hela bildtexten står alltid under "Om bilden och källan"; raden vid bilden
 * ska läsas som en hel text och får bryta över två rader. Därför kortas en lång bildtext vid en meningsgräns (hela meningar, utan "…"),
 * och bara om inte ens den första meningen ryms kortas den vid ett ord med "…". Illustrationer, rekonstruktioner och vanliga historiska
 * bilder (foton, målningar) har var sin rad (captionLine längre ned) som inte klipps med "…" för någon text i data (prov i tests/handelsekort-bild.test.mjs).
 */
// Ett punkttecken är inget meningsslut efter en enstaka bokstav ("Charles R.", "v. Chr.", "U.S."), ett tal på en eller två siffror (tyska "am 7. Juli", "4. Earl")
// eller en vanlig förkortning ("Dr.", "no.", "EE. UU."). Ett årtal ("1918.") kan sluta en mening.
const NOT_END = '(?<!(?:^|[\\s.(])(?:\\p{L}|\\d{1,2}|Chr|St|Dr|Co|No|no|al|fol|apr|EE|UU|Mr|Mrs|Prof|Nr|ca|cf|vs|Jr|Sr|Gen|Mt|Ft|Fig|Hr|Mme))';
const SENTENCE_END = new RegExp(`${NOT_END}[.!?](?=\\s|$)`, 'gu');
const MIN_SENTENCE = 12; // en första "mening" kortare än så är oftast en förkortning, inte en hel mening

/** Ingen parentes eller citat står öppen i inledningen: en rad får aldrig sluta mitt i ett citat eller en parentes. */
const balanced = text => text.split('(').length === text.split(')').length && (text.match(/["“”„«»]/g) ?? []).length % 2 === 0;

export function truncateCaption(text, length, sentenceSlack = 0) {
  const full = text.trim();
  const chars = Array.from(full);
  if (chars.length <= length) return full;
  // En hel mening får vara något längre än raden (sentenceSlack tecken), eftersom raden får bryta över två rader
  const fits = chars.slice(0, length + sentenceSlack).join('');
  let end = -1;
  for (const match of fits.matchAll(SENTENCE_END)) if (balanced(fits.slice(0, match.index + 1))) end = match.index + 1;
  if (end >= MIN_SENTENCE) return fits.slice(0, end).trimEnd();
  let short = chars.slice(0, Math.max(1, length - 1)).join('');
  const boundary = short.lastIndexOf(' ');
  if (boundary > short.length * 0.55) short = short.slice(0, boundary);
  return `${short.trimEnd()}…`;
}

/**
 * Bildraden vid en illustration eller rekonstruktion (#4343, #1571): märkningen ("Inte en historisk bild", "rekonstruktion") måste synas
 * på raden, och raden klipps inte mitt i en mening med "…". Den hela bildtexten står kvar under "Om bilden och källan".
 * Raden får bryta över högst tre rader (CAPTION_MARKED_TOTAL tecken i mono 14 px). Urvalet väljer bara var raden slutar, texten skrivs aldrig om.
 * Ordning, den första som ger en rad med märkningen vinner:
 *  1. den vanliga kortningen vid en meningsgräns (CAPTION_LINE_LENGTH plus slack);
 *  2. hela bildtexten, om den ryms på tre rader;
 *  3. den längsta inledningen som slutar vid ett skiljetecken (komma, semikolon, kolon, tankstreck, meningsslut), eller före "med" eller en parentes, och ryms på tre rader;
 *  4. annars märkningen som eget tillägg efter en inledning som slutar vid ett skiljetecken (eller före "med");
 *  Om inget ryms på tre rader prövas 2 till 4 en gång till med fyra rader (CAPTION_MARKED_MAX).
 *  5. bara om inget av det ryms: ett ordsnitt med "…" före märkningen.
 */
export const CAPTION_LINE_LENGTH = 80;
export const CAPTION_SENTENCE_SLACK = 10; // en hel mening på upp till 90 tecken ryms på två rader och kortas inte med "…" (#4343)
export const CAPTION_MARKED_TOTAL = 100; // en märkt rad får ta tre rader
export const CAPTION_MARKED_MAX = 140; // sista utväg före "…": fyra rader
// En vanlig historisk bild har ingen märkning att få plats med; mätt i faktarutan (14 px mono) ryms högst cirka 108 tecken på tre rader på dator (cirka 42 tecken per rad) och fyra på mobil.
export const CAPTION_PLAIN_MAX = 108;
const MIN_HEAD = 20; // en inledning kortare än så är oftast en förkortning eller ett enstaka ord
const MIN_SOFT_HEAD = 30;
const MIN_THREE_ROW_HEAD = 45; // en inledning på tre rader kortare än så prövas mot en längre på fyra rader (#4343)
const SOFT_GAIN = 20; // ett snitt före "med" eller en parentes väljs framför ett skiljetecken bara om raden då blir minst så många tecken längre
const RECONSTRUCTION = /rekonstruktion\p{L}*|reconstruction\p{L}*|reconstrucci[oó]n\p{L}*|reconstitution\p{L}*/iu;
const CLAUSE_END = new RegExp(`[,;:](?=\\s)|\\s[–—](?=\\s)|${NOT_END}[.!?](?=\\s|$)`, 'gu');
// "med" i de fem språken: en inledning får sluta före ett bisatsliknande tillägg ("… med geometriska ornament") om inget skiljetecken ryms.
// Bara de orden, eftersom ett snitt före "och" eller en preposition kan ändra betydelsen ("svartvit" blir "svart").
const WITH = /\s(?=(?:med|with|mit|con|avec)\s)/giu;
// Ett snitt före en parentes ("… John Steeple Davis (filsidans datum, 2018, …)") är också hela fraser; vanliga historiska bilder har ofta en parentes om källan (#4343)
const WITH_OR_PAREN = /\s(?=(?:med|with|mit|con|avec)\s|\()/giu;
// Sista utväg före "…" för en vanlig historisk bild vars första mening saknar skiljetecken inom fyra rader: ett snitt före en bisats eller
// en bestämning, så att raden slutar efter en hel fras ("… framför järnvägsvagnen" i stället för "… framför jär…"). Texten skrivs inte om, bara var raden slutar.
// Först konjunktioner (en ny sats börjar), sedan prepositioner; ett snitt före "efter" i "söker efter" skulle lämna verbet utan sitt led, därför prövas de sist.
const CONJUNCTIONS = [
  'och', 'samt', 'medan', 'där', 'som', 'men', 'trots', // sv
  'and', 'while', 'where', 'which', 'but', 'despite', // en
  'und', 'während', 'wo', 'wobei', 'aber', 'trotz', // de
  'y', 'mientras', 'donde', 'pero', 'aunque', // es
  'et', 'tandis', 'où', 'mais', 'malgré', // fr
];
const PREPOSITIONS = [
  'efter', 'under', 'vid', 'inför', 'mot', 'till', 'från', 'på', 'för', 'av', 'i', // sv
  'after', 'near', 'at', 'to', 'from', 'on', 'for', 'of', 'in', 'by', // en
  'nach', 'bei', 'zu', 'aus', 'auf', 'für', 'von', 'vor', 'an', 'unter', // de
  'después', 'junto', 'desde', 'por', 'para', 'de', 'en', 'a', 'bajo', // es
  'après', 'sous', 'depuis', 'par', 'pour', 'dans', 'sur', 'devant', 'à', // fr
];
const beforeWords = words => new RegExp(`\\s(?=(?:${words.join('|')})\\s)`, 'giu');
const BEFORE_CONJUNCTION = beforeWords(CONJUNCTIONS);
const BEFORE_PREPOSITION = beforeWords(PREPOSITIONS);
const MIN_CLAUSE_HEAD = 50; // en bisats som ger en kortare rad än så får ge plats åt ett snitt före en preposition

export function reconstructionMarker(caption) {
  const match = RECONSTRUCTION.exec(caption);
  if (!match) return '';
  const before = caption.slice(0, match.index).trim().split(/\s+/).slice(-4);
  const words = [...before, match[0]];
  while (words.length > 1 && words.join(' ').length > 44) words.shift();
  return words.join(' ');
}

const len = text => Array.from(text).length;
const mentions = (text, word) => text.toLowerCase().includes(word.toLowerCase());

/** Längsta inledning som slutar vid ett skiljetecken (komma tas bort, punkt behålls) och ryms på `room` tecken, annars ''. */
function clauseHead(text, room, pattern = CLAUSE_END, min = MIN_HEAD) {
  let head = '';
  for (const match of text.matchAll(pattern)) {
    const keep = /^[.!?]/.test(match[0]) ? 1 : 0; // meningens punkt hör till inledningen, ett komma gör det inte
    const candidate = text.slice(0, match.index + keep).trimEnd();
    if (candidate.endsWith('…')) continue; // en titel som slutar på "…" ("Azul…") skulle se klippt ut
    if (!balanced(candidate)) continue; // aldrig mitt i ett citat eller en parentes
    if (len(candidate) >= min && len(candidate) <= room) head = candidate;
  }
  return head;
}

/**
 * Bildraden vid en vanlig historisk bild (foto, målning, #4343): samma urval som för märkta rader, men utan märkning att få med.
 * Ordning, den första som ger en rad vinner: hela texten om den ryms på tre rader (CAPTION_MARKED_TOTAL); den längsta inledningen som slutar
 * vid ett skiljetecken (komma, semikolon, kolon, tankstreck, meningsslut) och ryms på tre rader; ett snitt före "med" eller en parentes;
 * samma steg upp till CAPTION_PLAIN_MAX tecken (tre rader på dator, fyra på mobil); ett snitt före en konjunktion eller preposition;
 * som sista utväg en inledning på upp till CAPTION_MARKED_MAX tecken (fyra rader även på dator); sist, bara om inget av det ryms, ordsnittet med "…" (`fallback`).
 * Texten skrivs aldrig om: raden är alltid en oförändrad början av bildtexten, och hela texten står under "Om bilden och källan".
 */
function unclippedLine(full, fallback) {
  // Första vändan (tre rader) kräver en inledning på minst MIN_THREE_ROW_HEAD tecken: en kortare, som "Nutida foto (2009) av El Castillo" ur en mening på 110 tecken,
  // får ge plats åt en längre inledning på fyra rader. Finns ingen längre gäller den korta ändå.
  for (const [total, min] of [[CAPTION_MARKED_TOTAL, MIN_THREE_ROW_HEAD], [CAPTION_PLAIN_MAX, MIN_HEAD]]) {
    if (len(full) <= total) return full;
    const head = clauseHead(full, total, CLAUSE_END, min);
    const soft = clauseHead(full, total, WITH_OR_PAREN, total === CAPTION_MARKED_TOTAL ? MIN_SOFT_HEAD : MIN_HEAD); // före "med" eller en parentes, men bara om det ger mycket mer text
    const best = soft && len(soft) >= len(head) + SOFT_GAIN ? soft : head || soft;
    if (best) return best;
  }
  return clauseHead(full, CAPTION_PLAIN_MAX, BEFORE_CONJUNCTION, MIN_CLAUSE_HEAD)
    || clauseHead(full, CAPTION_PLAIN_MAX, BEFORE_PREPOSITION, MIN_SOFT_HEAD)
    || clauseHead(full, CAPTION_MARKED_MAX, CLAUSE_END, MIN_HEAD) || clauseHead(full, CAPTION_MARKED_MAX, WITH_OR_PAREN, MIN_HEAD) // sista utväg: fyra rader även på dator
    || fallback;
}

/**
 * @param caption hela bildtexten på språket
 * @param kind bildens slag ('illustration' eller en historisk bild)
 * @param notHistorical märkningen "Inte en historisk bild" på språket
 * @returns {{short: string, marker: string}} texten på raden och märkningen efter den (tom när texten redan innehåller märkningen)
 */
export function captionLine(caption, kind, notHistorical) {
  const full = caption.trim();
  const plain = truncateCaption(full, CAPTION_LINE_LENGTH, CAPTION_SENTENCE_SLACK);
  let word = ''; // frasen eller ordet som måste synas på raden
  let marker = ''; // märkningen som läggs till om texten på raden saknar den
  if (kind === 'illustration') {
    word = notHistorical.split(/\s+/).slice(-2).join(' '); // "historisk bild": bildtexter på es och fr säger det med egna ord ("no una imagen histórica")
    marker = notHistorical;
  } else {
    const match = RECONSTRUCTION.exec(full);
    if (!match) return { short: plain.endsWith('…') ? unclippedLine(full, plain) : plain, marker: '' };
    word = match[0];
    marker = reconstructionMarker(full);
  }
  if (!plain.endsWith('…') && mentions(plain, word)) return { short: plain, marker: '' }; // 1
  for (const total of [CAPTION_MARKED_TOTAL, CAPTION_MARKED_MAX]) { // först tre rader, sedan fyra
    if (len(full) <= total && mentions(full, word)) return { short: full, marker: '' }; // 2
    const head = clauseHead(full, total); // 3
    if (head && mentions(head, word)) return { short: head, marker: '' };
    const soft = clauseHead(full, total, WITH_OR_PAREN, MIN_SOFT_HEAD); // före en parentes ("… Natural History (1921)") när inget skiljetecken ger en rad med märkningen
    if (soft && mentions(soft, word)) return { short: soft, marker: '' };
    const room = total - len(marker) - 3; // 4
    const clause = clauseHead(full, room) || clauseHead(full, room, WITH, MIN_SOFT_HEAD);
    if (clause) {
      const tail = marker.split(/\s+/);
      // Märkningen börjar ofta med de orden som inledningen redan slutar på ("Rancho La Brea Tar Pool · La Brea Tar Pool, rekonstruktion"): då räcker själva ordet
      const repeated = tail.slice(0, -1).some(w => Array.from(w).length >= 4 && mentions(clause, w.replace(/[^\p{L}]/gu, '')));
      const shown = repeated ? tail[tail.length - 1] : marker;
      return { short: clause, marker: /[.!?]$/.test(clause) && /^\p{Lu}/u.test(shown) ? shown : `· ${shown}` };
    }
  }
  return { short: truncateCaption(full, CAPTION_MARKED_TOTAL - len(marker) - 3), marker }; // 5
}

/**
 * Platsraden i händelsekortet (#4423): raden klipps aldrig med "…". En plats på högst PLACE_LINE_WHOLE tecken visas hel. En längre slutar
 * vid första semikolonet eller meningsslutet utanför parentes, när resten bara är en upplysning om punkten; säger resten att platsen är osäker
 * visas allt. Hela texten står alltid under "Källor och osäkerhet" (.detail-place-full). Texten skrivs aldrig om, bara var raden slutar.
 */
export const PLACE_LINE_WHOLE = 120;
const PLACE_END = new RegExp(`;(?=\\s)|${NOT_END}\\.(?=\\s)`, 'gu');
const UNSURE = /osäk|okänd|inte (?:exakt|säker|känd)|uncertain|unknown|not (?:exact|certain|known)|unsicher|unbekannt|nicht (?:genau|sicher|bekannt)|incert|desconoc|no se (?:conoce|sabe)|inconnu|pas (?:exact|connu|certain)/iu;

export function placeLine(place) {
  const full = String(place).trim();
  if (len(full) <= PLACE_LINE_WHOLE) return full;
  for (const match of full.matchAll(PLACE_END)) {
    const head = full.slice(0, match.index).trimEnd();
    if (len(head) >= MIN_HEAD && balanced(head)) return UNSURE.test(full.slice(match.index)) ? full : head;
  }
  return full;
}
