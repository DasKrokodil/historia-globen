/**
 * Kort bildrad i händelsekortet (#4343, fynd T-17). Den hela bildtexten står alltid under "Om bilden och källan"; raden vid bilden
 * ska läsas som en hel text och får bryta över två rader. Därför kortas en lång bildtext vid en meningsgräns (hela meningar, utan "…"),
 * och bara om inte ens den första meningen ryms kortas den vid ett ord med "…". Illustrationer och rekonstruktioner har en egen, märkt
 * rad (captionLine längre ned) som inte klipps med "…" för någon text i data (prov i tests/handelsekort-bild.test.mjs).
 */
const SENTENCE_END = /(?<!(?:^|\s)\p{Lu})[.!?](?=\s|$)/gu; // en initial ("Charles R.") är inte ett meningsslut
const MIN_SENTENCE = 12; // en första "mening" kortare än så är oftast en förkortning, inte en hel mening

export function truncateCaption(text, length, sentenceSlack = 0) {
  const full = text.trim();
  const chars = Array.from(full);
  if (chars.length <= length) return full;
  // En hel mening får vara något längre än raden (sentenceSlack tecken), eftersom raden får bryta över två rader
  const fits = chars.slice(0, length + sentenceSlack).join('');
  let end = -1;
  for (const match of fits.matchAll(SENTENCE_END)) end = match.index + 1;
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
 *  3. den längsta inledningen som slutar vid ett skiljetecken (komma, semikolon, kolon, tankstreck, meningsslut) och ryms på tre rader;
 *  4. annars märkningen som eget tillägg efter en inledning som slutar vid ett skiljetecken (eller före "med");
 *  Om inget ryms på tre rader prövas 2 till 4 en gång till med fyra rader (CAPTION_MARKED_MAX).
 *  5. bara om inget av det ryms: ett ordsnitt med "…" före märkningen.
 */
export const CAPTION_LINE_LENGTH = 80;
export const CAPTION_SENTENCE_SLACK = 10; // en hel mening på upp till 90 tecken ryms på två rader och kortas inte med "…" (#4343)
export const CAPTION_MARKED_TOTAL = 100; // en märkt rad får ta tre rader
export const CAPTION_MARKED_MAX = 140; // sista utväg före "…": fyra rader
const MIN_HEAD = 20; // en inledning kortare än så är oftast en förkortning eller ett enstaka ord
const MIN_SOFT_HEAD = 30;
const RECONSTRUCTION = /rekonstruktion\p{L}*|reconstruction\p{L}*|reconstrucci[oó]n\p{L}*|reconstitution\p{L}*/iu;
const CLAUSE_END = /[,;:](?=\s)|\s[–—](?=\s)|[.!?](?=\s|$)/g;
// "med" i de fem språken: en inledning får sluta före ett bisatsliknande tillägg ("… med geometriska ornament") om inget skiljetecken ryms.
// Bara de orden, eftersom ett snitt före "och" eller en preposition kan ändra betydelsen ("svartvit" blir "svart").
const WITH = /\s(?=(?:med|with|mit|con|avec)\s)/giu;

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
    if (len(candidate) >= min && len(candidate) <= room) head = candidate;
  }
  return head;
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
    if (!match) return { short: plain, marker: '' };
    word = match[0];
    marker = reconstructionMarker(full);
  }
  if (!plain.endsWith('…') && mentions(plain, word)) return { short: plain, marker: '' }; // 1
  for (const total of [CAPTION_MARKED_TOTAL, CAPTION_MARKED_MAX]) { // först tre rader, sedan fyra
    if (len(full) <= total && mentions(full, word)) return { short: full, marker: '' }; // 2
    const head = clauseHead(full, total); // 3
    if (head && mentions(head, word)) return { short: head, marker: '' };
    const room = total - len(marker) - 3; // 4
    const clause = clauseHead(full, room) || clauseHead(full, room, WITH, MIN_SOFT_HEAD);
    if (clause) return { short: clause, marker: /[.!?]$/.test(clause) && /^\p{Lu}/u.test(marker) ? marker : `· ${marker}` };
  }
  return { short: truncateCaption(full, CAPTION_MARKED_TOTAL - len(marker) - 3), marker }; // 5
}
