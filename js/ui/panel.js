// "Samtidigt i världen": lista över synliga händelser per världsdel, kategorifilter
// (i lagermenyn, #120, och som chips ovanför listan, #311) och faktarutan.
import { isProva } from '../prova.js';
import { buildAreaCurve } from './areacurve.js';
import { captionLine as captionLineFor, placeLine } from './bildtext.js';
import { CATEGORIES, CAT, CAT_SHAPE, CAT_ICON, REVIEW, REGIONS, region, styleFor, t, formatEventTime, formatOffset, rangeText, yearParts, edtfHasDays, formatYear, formatDate, localizeIsoDates, reviewLabel, REVIEW_SUBJECT_HELP, REVIEW_HELP, symbolImg, flagUrl, isVisibleReview, pluralUi, spaceKey, eventTags, isLocal, localDemotion, importanceOrder, needDetails, misconceptionsFor, roundWindow, groupDigits, tagViewNote } from '../model.js';
import { ui, LANG, langAttr } from '../i18n.js';
import { metrePosition } from '../time-metaphor.js';
import { themeIcon } from './thememenu.js';
import { speciesMark } from './species-mark.js';
import { say } from './status.js';
import { MIN_YEAR, MAX_YEAR } from '../state.js';
import { clampYear } from '../year-clamp.js';
import { eventCitation } from './citation.js';
import { splitParagraphs } from '../paragraphs.js';
import { watchLinks, checkedDate } from '../watch-links.js';
import { installImageViewer } from './bildvisare.js';
import { isGlobal } from '../global-events.js';
import { iconSvg } from './icons.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Reducerad rörelse i operativsystemet eller Lugn rörelse i Inställningar (klassen calm): rullningen hoppar direkt (#5664). */
const lugnRorelse = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Knappen i tillståndsraden i platskortet som hoppar till platsens nästa händelse (#4363, T-16): "Hoppa till cirka 1327" och händelsens namn under. */
function placeJumpHtml(jump) {
  return jump ? ` <button type="button" class="btn-tertiary place-jump" data-place-jump><span class="place-jump-label">${esc(ui('place.jumpTo', { time: jump.time }))}</span><span class="place-jump-title">${esc(jump.title)}</span></button>` : '';
}

/**
 * Texten och tillståndet för knappen Spela ögonblick (#2605) efter ögonblickets läge: 'idle' (Spela ögonblick), 'playing'
 * (Ögonblicket spelas, knappen är inte tryckbar men behåller fokus) och 'still' (Spela om ögonblicket när posten har replay,
 * annars Ögonblicket är spelat).
 */
export function momentView(e, { state = 'idle', replay = true, animation = false, tragedy = false, battle = false } = {}) {
  if (animation && state === 'playing') return { text: ui('animation.stop'), label: ui('animation.stop'), disabled: false }; // en animation (#4739) går att stoppa
  const disabled = state === 'playing' || (state === 'still' && !replay);
  if (battle && state === 'still' && replay) return { text: ui('moment.again'), label: ui('moment.againLabel', { title: t(e.title) }), disabled }; // ett slag som är slut (beslut 2026-12-25)
  // En animation över en händelse där många dog säger aldrig "Spela" (beslut 2026-12-24)
  if (tragedy) return { text: ui('moment.show'), label: ui('moment.showLabel', { title: t(e.title) }), disabled };
  const text = ui(state === 'playing' ? 'moment.playing' : state === 'still' ? (replay ? 'moment.replay' : 'moment.played') : 'moment.play');
  return { text, label: state === 'idle' ? ui('moment.playLabel', { title: t(e.title) }) : text, disabled };
}
/** Raden som säger vad den stilla ringen betyder och hur den försvinner; syns bara när ringen står kvar. */
function momentHint(m) {
  if (m.animation) return ''; // animationens egen ruta förklarar bilden (#4739)
  return `<p class="moment-hint scale-note" data-moment-hint${m.state === 'still' ? '' : ' hidden'}>${esc(ui('moment.hint'))}</p>`;
}
function momentButton(e, m) {
  const v = momentView(e, m);
  return `<button type="button" class="chip-btn moment-btn${m.animation ? ' is-animation' : ''}" data-moment data-state="${esc(m.state ?? 'idle')}" aria-label="${esc(v.label)}"${v.disabled ? ' aria-disabled="true"' : ''}><span class="moment-btn-icon" aria-hidden="true"></span><span class="moment-btn-text">${esc(v.text)}</span></button>`;
}
// Gränssnittets texter hämtas med ui() ur data/ui/<språk>.json (#670). Ett antal [en, flera] väljs med plural().
const plural = (key, n, vars = {}) => String(ui(key)[n === 1 ? 0 : 1]).replace(/\{(\w+)\}/g, (m, k) => (k === 'count' ? n : vars[k] ?? m));
/** Långa faktatexter i korta stycken (#1571): samma ord, bara radbrytning mellan meningar. tail (källhänvisningen) hamnar sist i sista stycket. */
const paras = (text, tail = '', attrs = '') => splitParagraphs(text).map((x, i, all) => `<p${attrs}>${esc(x)}${i === all.length - 1 ? tail : ''}</p>`).join('');
const loadingHtml = () => `<p class="detail-loading" role="status">${esc(ui('detail.loading'))}</p>`;
/** Världsdelens namn på valt språk; REGIONS i model.js är id:n (svenska). */
export const regionName = r => ui(`region.${r}`);
/** Anteckningen är av typen disagreement (källorna skiljer sig, #613). Typen avgör, inte rubrikens ordval. */
export const sourcesDisagree = e => e.note?.kind === 'disagreement';
/** #5350 e: en händelse vars källor skiljer sig men som har nivån "två källor stämmer" säger det i en enda rad ("Källorna skiljer sig"), inte båda sakerna bredvid varandra; vad som skiljer står i anteckningen. */
export const reviewDiffers = e => sourcesDisagree(e) && e.review === 'two-sources';
const eventReviewText = e => reviewDiffers(e) ? ui('amnen.skiljer') : reviewLabel(e.review, 'Händelsen');
/** Källraden. pending = källregistret eller händelsens källor laddas fortfarande (#337): då står ingen rad alls. */
const srcLine = (srcs, pending) => pending ? '' : `<div class="src">${esc(ui('detail.source'))} ${srcs.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ') || esc(ui('detail.sourceMissing'))}</div>`;
/**
 * Vanliga missuppfattningar som hör till händelsen (#838, beslut 2026-11-07): vad många tror, vad källorna säger,
 * var missuppfattningen kom ifrån (hopfälld) och källorna. Texterna ligger i data/missuppfattningar.json.
 * Tom text när händelsen saknar missuppfattningar eller när källregistret ännu inte har laddats (pending).
 * young (#1316): faktarutan visas i en lektion för åk 4–6, så posten använder sina enklare texter i du-form (fältet young)
 * där de finns; en del utan enklare text visas som vanligt.
 */
export function mythsHtml(list, srcById, pending = false, young = false) {
  if (pending) return '';
  return (list ?? []).map(m => {
    const txt = part => t((young && m.young?.[part]) || m[part]);
    const rv = REVIEW[m.review] ?? REVIEW.draft;
    const srcs = (m.sources ?? []).map(id => srcById?.[id]).filter(Boolean);
    return `<aside class="detail-note detail-myth" data-myth="${esc(m.id)}">
      <h4>${esc(ui('detail.myth.title'))}</h4>
      <p class="myth-claim"><b>${esc(ui('detail.myth.claim'))}</b> ${esc(txt('claim'))}</p>
      <p class="myth-truth"><b>${esc(ui('detail.myth.truth'))}</b> ${esc(txt('truth'))}</p>
      <details class="myth-origin"><summary>${esc(ui('detail.myth.origin'))}</summary><p>${esc(txt('origin'))}</p></details>
      <div class="src">${esc(ui('detail.source'))} ${srcs.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ') || esc(ui('detail.sourceMissing'))}</div>
      <p class="myth-review"><span class="review-badge ${rv.cls}">${esc(reviewLabel(m.review, 'Missuppfattningen'))}</span></p>
    </aside>`;
  }).join('');
}
/** Asterisken i randnoten: sex blad runt en mittpunkt, som en not i marginalen. Ren dekor, därför dold för skärmläsare. */
const asterisk = `<svg class="turning-mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><g fill="currentColor">${[0, 60, 120, 180, 240, 300].map(v => `<path transform="rotate(${v} 12 12)" d="M12 11.2C10.2 8 10.4 4 12 1.6c1.6 2.4 1.8 6.4 0 9.6z"/>`).join('')}</g></svg>`;
/**
 * Vändpunkt enligt källan (#465, #2612, beslut 2026-11-13 punkt 6): vad som stod på spel, som källan själv beskriver det.
 * Visas som en randnot (beslut 2026-12-24): asterisk, rubrik, raden om att det är källans bedömning, texten och källan direkt
 * under, skild från texten om vad som hände så att den aldrig förväxlas med förloppet.
 * Tom text när händelsen saknar fältet, när källregistret laddas (pending) eller i en lektion för åk 4–6 (young): vändpunkter
 * är aldrig skolinnehåll för den åldern (beslutets punkt 4).
 */
export function turningPointHtml(e, srcById, pending = false, young = false) {
  const tp = e?.turningPoint;
  if (pending || young || !tp?.text) return '';
  const srcs = (tp.sources ?? []).map(id => srcById?.[id]).filter(Boolean);
  return `<aside class="detail-turning" role="note" id="detail-turning-note" data-turning-point aria-labelledby="detail-turning-title">
      ${asterisk}<div>
      <h4 id="detail-turning-title" tabindex="-1" aria-describedby="detail-turning-basis">${esc(ui('detail.turningPoint.title'))}</h4>
      <p class="turning-basis" id="detail-turning-basis">${esc(ui('detail.turningPoint.basis'))}</p>
      <p class="turning-text"${langAttr(tp.text)}>${esc(t(tp.text))}</p>
      ${srcLine(srcs, false)}
      </div>
    </aside>`;
}
/** Knappen högt upp i faktarutan som leder till randnoten; bara när noten finns (note = turningPointHtml). */
export function turningJumpHtml(note) {
  return note ? `<button type="button" class="turning-jump" data-turning-jump aria-controls="detail-turning-note" aria-describedby="detail-turning-basis">${asterisk}<span>${esc(ui('detail.turningPoint.title'))}</span><span class="turning-arrow" aria-hidden="true"></span></button>` : '';
}
/**
 * Följder (#927, provläget ?prova=foljder): vad händelsen enligt källan ledde till, med en knapp till den senare händelsen och
 * källan under. Aldrig i en lektion för åk 4–6 (young), som vändpunkterna.
 */
export function ledToHtml(e, byId, srcById, pending = false, young = false) {
  if (pending || young || !e?.ledTo?.length) return '';
  const rows = e.ledTo.map(f => {
    const to = byId?.[f.event];
    if (!to) return '';
    const srcs = (f.sources ?? []).map(id => srcById?.[id]).filter(Boolean);
    return `<p${langAttr(f.text)}>${esc(t(f.text))}</p>
      <p class="war-link"><button type="button" class="link-btn" data-goto="${esc(to.id)}">${esc(t(to.title))}</button> <span class="meta">${esc(formatEventTime(to))}</span></p>
      ${srcLine(srcs, false)}`;
  }).join('');
  return rows ? `<aside class="detail-note detail-ledto" data-led-to><h4>${esc(ui('detail.ledTo.title'))}</h4>${rows}</aside>` : '';
}
/** Räknar sidan in året i kriget? before, during eller after. Saknas start eller slut är den änden öppen. */
export const nameState = (p, year) => Number.isFinite(p.start) && year < p.start ? 'before' : Number.isFinite(p.end) && year > p.end ? 'after' : 'during';
/**
 * Den gemensamma skalan för Namnspåret (#558): hela kalenderår från det första årtalet till och med det sista bland sidorna.
 * at(år, del) ger läget i procent; ticks är årtalen under banden, utan dem som skulle krocka. null när inget årtal finns.
 */
export function nameScale(list) {
  const years = list.flatMap(p => [p.start, p.end]).filter(Number.isFinite);
  if (!years.length) return null;
  const from = Math.min(...years), to = Math.max(...years), at = (year, part = 0) => (year + part - from) / (to + 1 - from) * 100;
  const ticks = [{ year: from, at: 0 }];
  for (const year of [...new Set(years)].sort((a, b) => a - b)) {
    const x = at(year, .5);
    if (year > from && year < to && x - ticks.at(-1).at >= 20 && x <= 80) ticks.push({ year, at: x });
  }
  if (to > from) ticks.push({ year: to, at: 100 });
  return { from, to, at, ticks };
}
/**
 * Namnspåret (#558, beslut 2026-12-24): alla namn på kriget samtidigt, vart och ett med ett tidsband på samma skala och egen källa.
 * Ordningen är startåret, aldrig en värdering. Bara namn och datum, aldrig anspråk eller förskjutna fakta (beslutet 2026-11-03 punkt 2);
 * kartan, listorna och tidslinjen rörs inte. Året som visas sätts av syncPerspectives utan att rutan ritas om.
 * Tom text när kriget saknar fältet, när källregistret laddas (pending) eller i en lektion för åk 4–6 (young): experimentet är
 * inte prövat för den åldern.
 */
export function perspectivesHtml(e, srcById, pending = false, young = false) {
  const list = e?.kind === 'war' ? e.perspectives : null;
  if (pending || young || !list?.length) return '';
  const scale = nameScale(list);
  const span = p => {
    const a = Number.isFinite(p.start), b = Number.isFinite(p.end);
    return a && b ? `${formatYear(p.start)}–${formatYear(p.end)}`
      : a ? ui('detail.perspectives.from', { start: formatYear(p.start) })
        : b ? ui('detail.perspectives.to', { end: formatYear(p.end) }) : '';
  };
  const rows = [...list].sort((a, b) => (a.start ?? -Infinity) - (b.start ?? -Infinity) || 0).map((p, i) => {
    const srcs = (p.sources ?? []).map(id => srcById?.[id]).filter(Boolean);
    const when = span(p), left = scale?.at(p.start ?? scale.from), right = scale?.at(p.end ?? scale.to, 1);
    return `<li class="perspective" data-perspective data-start="${p.start ?? ''}" data-end="${p.end ?? ''}"><details data-name="${i}">
        <summary><span class="perspective-name"${langAttr(p.title)}>${esc(t(p.title))}</span>
          <span class="perspective-side">${when ? `<span class="perspective-when">${esc(when)}</span> · ` : ''}<span${langAttr(p.side)}>${esc(t(p.side))}</span>${p.scope ? ` · <span${langAttr(p.scope)}>${esc(t(p.scope))}</span>` : ''} <span class="sr-only" data-name-state></span></span>
          ${when ? `<span class="perspective-band" aria-hidden="true"><i style="left:${left.toFixed(2)}%;width:${(right - left).toFixed(2)}%"></i><b data-name-year hidden></b></span>` : ''}</summary>
        ${p.original ? `<p class="perspective-original" lang="${esc(p.original.lang)}">${p.original.names.map(esc).join(' · ')}</p>` : ''}
        ${p.note ? `<p class="perspective-note"${langAttr(p.note)}>${esc(t(p.note))}</p>` : ''}
        ${srcLine(srcs, false)}
      </details></li>`;
  }).join('');
  return `<section class="detail-note detail-perspectives" data-perspectives${scale ? ` data-from="${scale.from}" data-to="${scale.to}"` : ''} aria-labelledby="perspectives-title-${esc(e.id)}">
      <h4 id="perspectives-title-${esc(e.id)}">${esc(ui('detail.perspectives.title'))} <span class="experiment-badge">${esc(ui('detail.perspectives.experiment'))}</span></h4>
      <p class="perspectives-intro">${esc(ui('detail.perspectives.intro'))}</p>
      <ol class="perspective-list">${rows}</ol>
      ${scale ? `<div class="perspective-axis" aria-hidden="true">${scale.ticks.map(k => `<span style="left:${k.at.toFixed(2)}%">${esc(formatYear(k.year))}</span>`).join('')}</div>` : ''}
      <p class="perspectives-foot"><span data-names-year></span> ${esc(ui('detail.perspectives.hint'))}</p>
      <p class="perspectives-foot">${esc(ui('detail.perspectives.gap'))}</p>
    </section>`;
}
/** Flyttar Namnspårets årsstreck och säger för varje namn om året räknas in. Ingen live-region: en uppspelning skulle annars läsas upp varje år. */
export function syncPerspectives(root, yearNow) {
  const box = root.querySelector?.('[data-perspectives]');
  if (!box || !Number.isFinite(yearNow)) return;
  const year = Math.floor(yearNow), label = formatYear(year), num = v => v === '' || v == null ? undefined : Number(v);
  const from = num(box.dataset.from), to = num(box.dataset.to), rows = [...box.querySelectorAll('[data-perspective]')];
  let n = 0;
  for (const row of rows) {
    const state = nameState({ start: num(row.dataset.start), end: num(row.dataset.end) }, year);
    if (state === 'during') n++;
    row.dataset.state = state;
    row.querySelector('[data-name-state]').textContent = `(${ui(`detail.perspectives.${state}`, { year: label })})`;
    const mark = row.querySelector('[data-name-year]');
    if (mark) { mark.hidden = !(year >= from && year <= to); mark.style.left = `${(year + .5 - from) / (to + 1 - from) * 100}%`; }
  }
  box.querySelector('[data-names-year]').textContent = ui('detail.perspectives.year', { year: label, n, total: rows.length });
}
/**
 * Filmtips (#2620, fältet watch från #2619): en vanlig länk i ny flik, ingen inbäddad spelare (inga externa skript eller kakor).
 * Märkt som tips från kanalen och inte som källa; kontrolldatumet står vid varje länk. Kanalens namn står i data/ui
 * (watch.channel.<id>), och en kanal utan namn visas inte. tools/filmlankar.py hittar filmer som tagits bort.
 */
/**
 * Ljudklipp (#2407, #2627, beslut 2026-12-19): en ruta per klipp med webbläsarens egen spelare (`preload="none"`, ingen
 * autouppspelning), texten och översättningen alltid synliga (textversionen), talare och licens (länk till filsidan) och ett
 * märke som skiljer en inspelning från ett rekonstruerat uttal ("ingen inspelning från tiden"). Tom text när händelsen saknar
 * klipp eller när källregistret laddas (pending), eftersom licensen står i källposten.
 */
export function audioHtml(e, srcById, pending = false) {
  const clips = e?.audio;
  if (pending || !clips?.length) return '';
  const link = (src, text) => `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(text)}<span class="sr-only"> ${esc(ui('common.opensNewTab'))}</span></a>`;
  const items = clips.map((c, i) => {
    const src = srcById?.[c.source];
    if (!src || !c.file) return '';
    const rec = c.reconstructed ? c.reconstruction : null;
    const recSrc = rec ? srcById?.[rec.source] : null;
    const marker = rec
      ? `${esc(ui('detail.audio.reconstructed', { basis: t(rec.text) }))}${recSrc ? ` (${link(recSrc, recSrc.title)})` : ''}`
      : esc(ui('detail.audio.recording'));
    const id = `audio-${esc(e.id)}-${i}`;
    const aboutSrcs = (c.about?.sources ?? []).map(sid => srcById?.[sid]).filter(Boolean);
    const about = c.about?.text && aboutSrcs.length
      ? `\n      <p class="audio-about"${langAttr(c.about.text)}><b>${esc(ui('detail.audio.about'))}</b> ${esc(t(c.about.text))} <span class="audio-about-src meta">${esc(ui('detail.source'))} ${aboutSrcs.map(s => link(s, s.title)).join(', ')}</span></p>` : '';
    return `<li class="audio-clip${rec ? ' is-reconstructed' : ''}" data-audio-clip>
      <p class="audio-marker" id="${id}-m">${marker}</p>
      <p class="audio-text"><span lang="${esc(c.lang)}">${esc(c.text)}</span>${c.translation ? ` <span class="audio-translation"${langAttr(c.translation)}>${esc(ui('detail.audio.means', { text: t(c.translation) }))}</span>` : ''}</p>
      <audio controls preload="none" src="${esc(c.file)}" aria-label="${esc(ui('detail.audio.play', { text: c.text }))}" aria-describedby="${id}-m"></audio>
      <p class="audio-credit meta">${esc(ui('detail.audio.speaker', { speaker: c.speaker }))} · ${link(src, src.license || ui('detail.audio.file'))}</p>${about}
    </li>`;
  }).join('');
  return items ? `<section class="detail-note detail-audio" aria-label="${esc(ui('detail.audio.label'))}"><h4>${esc(ui('detail.audio.label'))}</h4><ul class="audio-list">${items}</ul></section>` : '';
}

/** Högst ett ljudklipp spelar åt gången: startar ett klipp pausas alla andra i faktarutan (beslut 2026-12-19, punkt 3). */
export function bindAudioClips(root) {
  const players = [...(root?.querySelectorAll('.detail-audio audio') ?? [])];
  for (const a of players) a.addEventListener('play', () => { for (const o of players) if (o !== a) o.pause(); });
}

function watchHtml(e) {
  const links = watchLinks(e.watch, id => ui(`watch.channel.${id}`) !== `watch.channel.${id}`);
  if (!links.length) return '';
  return `<section class="detail-watch" aria-label="${esc(ui('watch.label'))}"><ul>${links.map(v => {
    const checked = checkedDate(v.checked, LANG);
    return `<li class="watch-item"><a class="watch-link" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer" data-watch-channel="${esc(v.channel)}">${esc(ui('watch.link'))}<span aria-hidden="true"> ↗</span><span class="sr-only">, ${esc(v.title)} ${esc(ui('common.opensNewTab'))}</span></a>
      <span class="watch-meta"><span class="watch-tip">${esc(ui('watch.tip', { channel: ui(`watch.channel.${v.channel}`) }))}</span> · <cite${v.lang ? ` lang="${esc(v.lang)}"` : ''}>${esc(v.title)}</cite></span>
      ${checked ? `<span class="watch-checked">${esc(ui('watch.checked', { date: checked }))}</span>` : ''}</li>`;
  }).join('')}</ul><p class="watch-note">${esc(ui('watch.notSource'))}</p></section>`;
}

const EVIDENCE_FIELDS = ['summary', 'date', 'location', 'image', 'uncertainty'];
// Det viktigaste att ta med sig (#500, Rikards beslut 2026-11-03): krigets story.takeaways, grupperade efter
// vad källorna säger. Rubrikerna är vanlig svenska, så att osäkerheten förklaras i ord och inte med en symbol.
const TAKEAWAY_GROUPS = ['belagt', 'omtvistat', 'okant'];
/** Punkterna under sina rubriker, var och en med sin egen källa. Tom text när kriget saknar punkter. */
export function takeawaysHtml(items, srcById, pending, groupLevel = 5) {
  if (!items?.length) return '';
  const groups = TAKEAWAY_GROUPS.map(status => {
    const title = ui(`story.takeaway.${status}`);
    const own = items.filter(x => x.status === status);
    if (!own.length) return '';
    return `<h${groupLevel} class="takeaway-head takeaway-${status}">${esc(title)}</h${groupLevel}><ul class="takeaways">${own.map(x => `<li>${esc(t(x.text))}${
      pending ? '' : `<span class="takeaway-src">${esc(ui('detail.source'))} ${(x.sources ?? []).map(id => srcById[id]).filter(Boolean)
        .map(src => `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title)}</a>`).join(', ')}</span>`}</li>`).join('')}</ul>`;
  }).join('');
  const head = esc(ui('story.takeaways'));
  return groups && `<section class="takeaway-box" aria-label="${head}"><h4>${head}</h4>${groups}</section>`;
}
const EVIDENCE_ROLES = ['date', 'text', 'map', 'image', 'uncertainty'];

/**
 * Källor per påstående (#383). Saknas evidence lämnas den vanliga källraden helt
 * oförändrad. Samma källa har samma siffra vid flera påståenden, men kan visas
 * under flera roller i den fullständiga listan.
 */
export function evidenceView(e, srcs) {
  const refs = e.evidence && typeof e.evidence === 'object' ? e.evidence : {};
  const fieldRefs = field => Array.isArray(refs[field]) ? refs[field] : [];
  const byId = new Map(srcs.map(s => [s.id, s]));
  const numbers = new Map();
  const grouped = new Map(EVIDENCE_ROLES.map(role => [role, []]));
  let next = 1;
  for (const field of EVIDENCE_FIELDS) for (const ref of fieldRefs(field)) {
    const source = byId.get(ref.source);
    if (!source || !grouped.has(ref.role)) continue;
    if (!numbers.has(ref.source)) numbers.set(ref.source, next++);
    const rows = grouped.get(ref.role);
    if (!rows.some(row => row.id === ref.source)) rows.push({ ...source, n: numbers.get(ref.source) });
  }
  if (!numbers.size) return { marker: () => '', sources: '' };
  const marker = field => fieldRefs(field).map(ref => numbers.has(ref.source)
    ? `<sup class="evidence-ref"><a href="#evidence-${numbers.get(ref.source)}" aria-label="${esc(ui('detail.evidence.ref', { n: numbers.get(ref.source) }))}">[${numbers.get(ref.source)}]</a></sup>` : '').join('');
  const assigned = new Set(numbers.keys());
  const printed = new Set();
  const sections = EVIDENCE_ROLES.map(role => {
    const rows = grouped.get(role);
    return rows.length ? `<section class="evidence-group"><h5>${esc(ui(`detail.evidence.${role}`))}</h5><ol>${rows.map(source => {
      const target = !printed.has(source.id); printed.add(source.id);
      return sourceLink(source, target);
    }).join('')}</ol></section>` : '';
  }).join('');
  const unassigned = srcs.filter(s => !assigned.has(s.id));
  const other = unassigned.length ? `<section class="evidence-group"><h5>${esc(ui('detail.evidence.other'))}</h5><ol>${unassigned.map(sourceLink).join('')}</ol></section>` : '';
  return { marker, sources: `<section class="src evidence-sources"><h4>${esc(ui('detail.evidence.all'))}</h4>${sections}${other}</section>` };
}

/** Källans namn och länk direkt under brödtexten (#5344, designgenomgången 2026-12-29); syns i smal skärm, där resten av källorna ligger hopfällda längre ned. */
function sourceLine(srcs) {
  const s = srcs.find(x => x.id !== 'wikidata' && x.url) ?? srcs.find(x => x.url);
  return s ? `<p class="detail-src-line"><span>${esc(ui('detail.srcLine'))}</span> <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></p>` : '';
}

function sourceLink(source, target = false) {
  target = target && source.n != null ? ` id="evidence-${source.n}"` : '';
  return `<li${target}><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.title)}</a></li>`;
}

const beforeHumanDomain = year => year < clampYear(year, { from: MIN_YEAR });

/** Fyndets position på en gemensam axel (#3724). En punkt får ingen påhittad varaktighet. */
export function speciesTimelineBand(start, end, { from, to }) {
  if (![start, end, from, to].every(Number.isFinite) || to <= from || end < start || end < from || start > to) return null;
  const left = Math.max(from, start), right = Math.min(to, end);
  return { left: (left - from) / (to - from) * 100, width: (right - left) / (to - from) * 100, point: start === end };
}

/**
 * Kroppskontur (#3725): en och samma schematiska människoform för alla, skalad rakt upp och ned efter längden i cm, så att formen inte
 * påstår något om proportioner. Bredvid står den nutida referensen (grå) på samma längdskala, 0–200 cm. Rent dekor: aria-hidden, tabellens text är alternativet.
 */
const BODY_PATH = 'M-13 -82H13L17 -50H13.5L11 -72L9.5 -48L8 0H1.5L0.8 -44H-0.8L-1.5 0H-8L-9.5 -48L-11 -72L-13.5 -50H-17Z';
export function bodyOutlineSvg(cm, referenceCm, color = 'currentColor') {
  if (!Number.isFinite(cm) || cm <= 0) return '';
  const base = 206, figure = (height, x, attrs) => `<g transform="translate(${x} ${base}) scale(${height / 100})"${attrs}><circle cx="0" cy="-93" r="7"/><path d="${BODY_PATH}"/></g>`;
  const ticks = [0, 50, 100, 150, 200].map(v => `<line x1="24" x2="126" y1="${base - v}" y2="${base - v}" class="species-shape-tick"/><text x="21" y="${base - v + 3.5}" text-anchor="end" class="species-shape-label">${v}</text>`).join('');
  const ref = Number.isFinite(referenceCm) && referenceCm > 0 ? figure(referenceCm, 50, ' class="species-shape-ref"') : '';
  return `<svg class="species-shape" viewBox="0 0 130 214" role="presentation" aria-hidden="true" focusable="false">${ticks}${ref}${figure(cm, 98, ` class="species-shape-fig" style="--shape-color:${esc(color)}"`)}</svg>`;
}

/** En arts bild i artkortet (#3728): fossil eller fyndplats (`image`) eller tolkningen av utseendet (`interpretation`), med bildtext, upphov och licens länkad till källan. `note` är färdig HTML direkt under bilden. */
export function speciesFigureHtml(img, srcById = {}, note = '') {
  return `<img class="species-img" src="${esc(img.file)}" alt="${esc(t(img.caption))}" width="${Number(img.width)}" height="${Number(img.height)}" loading="lazy" decoding="async">${note}
    <p class="species-img-caption"${langAttr(img.caption)}>${esc(t(img.caption))}</p><p class="meta">${imageCredit({ image: img }, srcById)}</p>`;
}

/** Teckenförklaringen till kroppskonturerna (#3725): ligger under tabellramen och inte i den, så att artnamnen i ramens övre kant ligger kvar när tabellen rullas. */
export function speciesShapeKeyHtml(reference, srcById = {}) {
  if (!reference) return '';
  const links = (reference.sources ?? []).map(id => srcById[id]).filter(Boolean).map(source => ` ${sourceLink(source)}`).join('');
  return `<div class="species-compare-shape-key"><p>${esc(ui('speciesCompare.shapeKey', { label: t(reference.label) }))}</p>
    <p class="species-size-scope"${langAttr(reference.scope)}>${esc(t(reference.scope))}${links}</p></div>`;
}

/** En kolumn per vald art, ett fält per rad. Längd och vikt (#3725) som text: spann, antal individer och "uppskattat", med en rad om vad måtten gäller; kroppskonturer (#3725) bara för arter med längd, aldrig rekonstruktioner. */
export function speciesComparisonHtml(rows, axis, srcById = {}, reference = null) {
  const chosen = [...rows].sort((a, b) => t(a.name).localeCompare(t(b.name), LANG));
  const missing = () => esc(ui('speciesCompare.missing'));
  const text = value => value ? `<span${langAttr(value)}>${esc(t(value))}</span>` : missing();
  const row = (key, render) => `<tr><th scope="row">${esc(ui(key))}</th>${chosen.map(s => `<td data-species-column="${esc(s.id)}">${render(s)}</td>`).join('')}</tr>`;
  const time = s => {
    const band = speciesTimelineBand(s.start, s.end, axis);
    return `<div class="species-compare-ticks" aria-hidden="true"><span>${esc(formatYear(axis.from))}</span><span>${esc(formatYear(axis.to))}</span></div>
      <div class="species-compare-track" aria-hidden="true">${band ? `<i class="species-compare-band${band.point ? ' species-compare-point' : ''}" style="left:${band.left}%;width:${band.width}%"></i>` : ''}</div>
      <span class="species-compare-span">${esc(s.span)}</span>`;
  };
  // Mått (#3725): spann med antal och "uppskattat", aldrig ett genomsnitt; arter utan mått får "ingen uppgift" i stället för en påhittad siffra
  const number = n => n.toLocaleString(LANG, { maximumFractionDigits: 2 });
  const size = (key, unit) => s => {
    const m = s.size?.[key];
    if (!m) return missing();
    const value = m.lo === m.hi ? ui('speciesCompare.sizeOne', { value: number(m.lo), unit })
      : ui(m.n === 1 ? 'speciesCompare.sizeSpanOne' : 'speciesCompare.sizeValue', { lo: number(m.lo), hi: number(m.hi), unit, n: m.n }); // ett skelett med flera uppskattningar (LB1) är inte n = 1 mätning
    return `<span class="species-size">${esc(value)}</span><p class="species-size-scope"${langAttr(s.size.scope)}>${esc(t(s.size.scope))}</p>`;
  };
  // Kroppskontur (#3725): schematisk, samma kroppsform för alla, skalad efter spannets mitt, bredvid nutida referens på samma längdskala. Bara för arter med längd.
  const shape = s => {
    const m = s.size?.height;
    if (!m) return missing();
    const cm = (m.lo + m.hi) / 2;
    return `${bodyOutlineSvg(cm, reference?.height?.drawn, s.color)}<p class="species-shape-interp">${esc(ui('speciesCompare.shapeInterp'))}</p><p class="species-size-scope">${esc(ui('speciesCompare.shapeCaption', { cm: number(cm) }))}</p>`;
  };
  const note = s => s.note ? `<div class="species-compare-note${s.note.kind === 'disagreement' ? ' species-compare-disagreement' : ''}"><strong${langAttr(s.note.title)}>${esc(t(s.note.title))}</strong><p${langAttr(s.note.text)}>${esc(t(s.note.text))}</p></div>` : missing();
  const sources = s => {
    const known = (s.sources ?? []).map(id => srcById[id]).filter(Boolean);
    return known.length ? `<ul class="species-compare-sources">${known.map(source => sourceLink(source)).join('')}</ul>` : missing();
  };
  return `<table class="species-compare-table" style="--species-columns:${chosen.length}">
    <caption id="species-compare-caption">${esc(ui('speciesCompare.caption'))}</caption>
    <thead><tr><th scope="col">${esc(ui('speciesCompare.field'))}</th>${chosen.map(s => `<th scope="col">${speciesMark(s.marker, s.color)}<span${langAttr(s.name)}>${esc(t(s.name))}</span></th>`).join('')}</tr></thead>
    <tbody>${row('speciesCompare.time', time)}${row('speciesCompare.height', size('height', 'cm'))}${row('speciesCompare.mass', size('mass', 'kg'))}${reference ? row('speciesCompare.shape', shape) : ''}${row('speciesCompare.find', s => text(s.find))}${row('speciesCompare.dating', s => text(s.dating))}${row('speciesCompare.place', s => text(s.place))}${row('speciesCompare.note', note)}${row('speciesCompare.sources', sources)}</tbody></table>`;
}

/** Börjar händelsen före tidslinjens första år (#942)? Reglaget kan då inte stå på dess första år. */
export const beforeTimelineStart = e => Number.isFinite(e?.start) && beforeHumanDomain(e.start);

/**
 * Raden i ett öppet kort när året har flyttats sedan kortet öppnades (#3413, U-03, beslut 2026-12-11): "Från 1324 · du står nu på 1889", så att
 * kortet inte ser ut att gälla "nu". Tom text när året står kvar där kortet öppnades, och när det ligger inom händelsens egen tid (ett krig som
 * pågår 1337–1453 gäller fortfarande 1400). Ren funktion: openedYear är året när kortet öppnades, nowYear året nu.
 */
export function detailYearNote(e, openedYear, nowYear) {
  if (!e || !Number.isFinite(openedYear) || !Number.isFinite(nowYear)) return '';
  const now = Math.floor(nowYear);
  if (now === Math.floor(openedYear)) return '';
  const from = Math.floor(e.start), to = Math.floor(e.end ?? e.start);
  if (Number.isFinite(from) && now >= from && now <= (Number.isFinite(to) ? to : from)) return '';
  return ui('detail.fromYear', { when: formatEventTime(e), now: formatYear(now) });
}

/** Förhistoria före 10 000 f.Kr.: texten räknar i år sedan medan årtalen står i f.Kr., så faktarutan förklarar skillnaden (#1384). */
const inDeepTime = e => Number.isFinite(e?.start) && e.start < -9999;

/** Källornas kontrollnivå och den historiska osäkerheten är olika saker (#364). */
export const uncertaintyRow = (e, copy = {}, evidence = '') => {
  const reasons = [];
  const edtf = e.edtf ?? '';
  if (edtf.includes('~')) reasons.push(t(copy.approximate));
  if (edtf.includes('?')) reasons.push(t(copy.uncertain));
  if (e.precision != null && e.precision < 9) reasons.push(t(copy.precision));
  if (e.locationPrecision) reasons.push(t(copy.place));
  if (sourcesDisagree(e)) reasons.push(t(copy.sourcesDisagree));
  return reasons.length ? `<p class="uncertainty-row" id="detail-uncertainty" tabindex="-1"><b>${esc(t(copy.label))}:</b> ${esc([...new Set(reasons)].join(' · '))}${evidence}</p>` : '';
};
/** Är händelsens datum osäkert (ungefärligt, osäkert, grov precision eller oense källor), med samma regler som uncertaintyRow? */
export const uncertainDate = e => {
  const edtf = e.edtf ?? '';
  return edtf.includes('~') || edtf.includes('?') || (e.precision != null && e.precision < 9) || sourcesDisagree(e);
};
/**
 * Kort markering (i) i datumraden (#606) efter det som är osäkert: datumet (ungefärligt, osäkert, grov precision eller
 * oense källor, samma regler som uncertaintyRow) eller platsen. Den leder till raden Historisk osäkerhet.
 */
const uncertaintyMark = (e, what, copy = {}) => {
  const date = uncertainDate(e);
  if (!(what === 'date' ? date : !!e.locationPrecision)) return '';
  // Ett (i) som granskningsstatusens (#1979): "cirka" i själva datumet och märket är osäkerheten en gång i raden; namnet säger vad knappen gör
  return ` <button type="button" class="review-info unc-mark" data-unc-mark aria-controls="detail-uncertainty" aria-label="${esc(t(copy.markTitle))}" title="${esc(t(copy.markTitle))}">i</button>`;
};

// Bildraden (#4343): märkt rad som aldrig klipps mitt i en mening, se js/ui/bildtext.js
const captionLine = (caption, kind) => captionLineFor(caption, kind, ui('sources.notHistorical'));

/**
 * Bild överst i faktarutan (#129): en riktig historisk bild med källa och licens, eller
 * en illustration i tidens bildtradition som alltid märks med en synlig bildtext.
 * Bilden finns bara i kortet, så den laddas först när kortet öppnas.
 */
/**
 * Liten symbol vid rubriken för en händelse utan bild (#4184, beslut 2026-12-20; ersätter den stora rutan från #3654):
 * händelsens egen ikon, annars kategorins, 22 px i kategorins färg. Märkningen (en symbol, inte en bild av händelsen)
 * står i aria-label och title: "Grafisk symbol, ingen bild ännu". Aldrig "Illustration" eller foto.
 */
export function symbolMark(e) {
  const icon = e.icon || CAT_ICON[e.category] || 'star', label = `${ui('ff.symbol')}, ${ui('detail.noImageYet')}`;
  return `<span class="detail-sym" role="img" aria-label="${esc(label)}" title="${esc(label)}" style="--sym-color:${esc(CAT[e.category]?.color || 'var(--brass)')}"><img src="img/icons/${esc(icon)}.svg" alt="" width="18" height="18"></span>`;
}

export function figure(e, srcById, evidence = '') {
  const img = e.image;
  if (!img) return '';
  const caption = t(img.caption);
  const { short, marker } = captionLine(caption, img.kind);
  const credit = imageCredit(e, srcById);
  const shortCredit = imageCredit(e, srcById, false);
  const src = img.source && srcById[img.source];
  const license = t(img.license ?? src?.license);
  const visibleCredit = credit && /\bCC BY(?:-SA)?\b/i.test(license);
  return `<figure class="detail-fig${img.placeholder ? ' is-placeholder' : ''}">
    ${img.placeholder ? `<span class="fig-badge">${esc(ui('image.placeholder'))}</span>` : ''}
    <img src="${esc(img.file)}" alt="${esc(caption)}" loading="lazy" width="800" height="600">
    <figcaption>
      <span class="fig-caption" title="${esc(caption)}"><span class="fig-caption-text">${esc(short)}</span>${marker ? `<span class="fig-caption-marker"> ${esc(marker)}</span>` : ''}</span>${evidence}
      ${visibleCredit ? `<span class="fig-credit">${esc(ui('detail.imageCredit'))} ${shortCredit}</span>` : ''}
      <details class="detail-image-about"><summary>${esc(ui('detail.imageAbout'))}</summary>
        <p class="fig-caption-full">${esc(caption)}</p>
        ${credit ? `<span class="fig-credit">${credit}</span>` : ''}
      </details>
    </figcaption>
  </figure>`;
}

/**
 * Kortets bild överst när händelsen har en 3D-figur (#5334): händelsens egen bild om den finns, annars en plats för figuren som stilla
 * bild ("Illustration"), som fylls i när den är ritad (showFigureStill) och annars förblir dold.
 */
export function figureTop(e, srcById, evidence = '') {
  if (e.image) return figure(e, srcById, evidence);
  return `<figure class="detail-fig detail-fig-figur" data-figur-still hidden><figcaption><span class="fig-caption" data-figur-caption></span></figcaption></figure>`;
}

/** Bildens kredit och licens som HTML; historiska bilder länkar licensen till filsidan i källregistret. */
export function imageCredit(e, srcById, linkLicense = true) {
  const img = e.image;
  if (!img) return '';
  const src = img.source && srcById[img.source];
  const licenseText = t(img.license ?? src?.license);
  const license = src && linkLicense ? `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(licenseText)}</a>` : esc(licenseText);
  return [esc(localizeIsoDates(t(img.credit))), license].filter(Boolean).join(' · ');
}

/**
 * En bild som inte gick att hämta (404 eller nätfel) ersätts av en kort rad, så att faktarutan inte står med en
 * tom bildyta som ser trasig ut (#884). Bildtexten och kreditraden står kvar. Anropas från error-händelsen, som inte bubblar.
 */
export function markBrokenImage(img) {
  const fig = img?.closest?.('.detail-fig');
  if (!fig || fig.classList.contains('is-missing')) return false;
  fig.classList.add('is-missing');
  img.hidden = true;
  const note = document.createElement('p');
  note.className = 'fig-missing';
  note.setAttribute('role', 'status');
  note.textContent = ui('image.missing');
  img.after(note);
  return true;
}

/** Diskret knapp "Rapportera faktafel" nedtill i faktarutan, bredvid granskningsstatusen. */
const reportBtn = ({ type, id, label }) => `<button type="button" class="link-btn report-btn" data-report-type="${esc(type)}" data-report-id="${esc(id)}" data-report-label="${esc(label)}" aria-haspopup="dialog" aria-controls="feedback">${esc(ui('detail.report'))}</button>`;

/**
 * Rapportera faktafel direkt under raden Källor (#3405, U-15): knappen låg längst ned inne i det hopfällda avsnittet och hittades
 * först efter flera handlingar. Raden står utanför avsnittet och syns därför också när det är hopfällt.
 */
/**
 * Faktarutans fot (#4211): raden "Källor · Rapportera faktafel" längst ned, där påståendet står. Källor öppnar källregistret (som Om källorna i
 * Mer), Rapportera faktafel öppnar förslagsformuläret. Raden är ett par knappar i kortet, inte en fast rad i ett hörn av globen.
 */
const reportRow = html => `<div class="detail-report-row"><button type="button" class="link-btn detail-foot-sources" data-foot-sources aria-haspopup="dialog" aria-controls="sources-dialog">${esc(ui('top.sources'))}</button><span class="detail-foot-sep" aria-hidden="true">·</span>${html}</div>`;

/**
 * Ett avsnitt i faktarutan som fälls ut (Källor, Hur vet vi det, Källor och karta) rullas in i bild (#3405, U-15): annars fälls listan ut
 * under kortets nedre kant och det ser ut som att inget händer. 'nearest' rör inte kortet om avsnittet redan syns.
 */
function bindSourceScroll(detail) {
  // Klicket på rubriken (mus, tryck och tangentbord ger alla ett klick), inte toggle-händelsen: den kommer också när ett kort ritas om med avsnittet öppet
  detail.addEventListener('click', ev => {
    const d = ev.target.closest?.('summary')?.parentElement;
    if (!d?.matches?.('details.detail-about, details.how-know, details.facts-section')) return;
    requestAnimationFrame(() => {
      if (d.open) d.scrollIntoView({ block: 'nearest', behavior: lugnRorelse() ? 'auto' : 'smooth' });
    });
  });
}

let speechBinding = null;

function stopReadAloud() {
  const binding = speechBinding;
  if (!binding) return;
  binding.synth.removeEventListener?.('voiceschanged', binding.update);
  if (binding.speaking) binding.synth.cancel();
  binding.reset();
  binding.status.textContent = '';
  speechBinding = null;
}

function speechVoice(synth) {
  return synth.getVoices().find(voice => voice.lang?.toLowerCase().split('-')[0] === LANG) ?? null;
}

function bindReadAloud(button, status, text) {
  stopReadAloud();
  if (!button || typeof window === 'undefined') return;
  const synth = window.speechSynthesis;
  if (!synth || typeof synth.getVoices !== 'function' || typeof window.SpeechSynthesisUtterance !== 'function') return;

  const binding = { synth, button, status, speaking: false, utterance: null };
  binding.reset = () => {
    binding.speaking = false;
    button.dataset.speaking = 'false'; // en signal räcker för skärmläsare: etiketten byter text, ingen aria-pressed (#2781)
    button.textContent = ui('detail.readAloud');
  };
  binding.update = () => {
    const available = !!speechVoice(synth);
    button.hidden = !available;
    if (!available && binding.speaking) {
      synth.cancel();
      binding.reset();
    }
  };
  speechBinding = binding;
  synth.addEventListener?.('voiceschanged', binding.update);
  binding.update();

  button.addEventListener('click', () => {
    if (binding.speaking) {
      synth.cancel();
      binding.reset();
      return;
    }
    const voice = speechVoice(synth);
    if (!voice) {
      button.hidden = true;
      return;
    }
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang || LANG;
    utterance.voice = voice;
    status.textContent = '';
    binding.utterance = utterance;
    binding.speaking = true;
    button.dataset.speaking = 'true';
    button.textContent = ui('detail.stopReading');
    const finish = () => {
      if (speechBinding === binding && binding.utterance === utterance) binding.reset();
    };
    utterance.onend = finish;
    utterance.onerror = event => {
      if (speechBinding !== binding || binding.utterance !== utterance) return;
      binding.reset();
      if (!['canceled', 'interrupted'].includes(event.error)) status.textContent = ui('detail.readAloudError');
    };
    synth.cancel();
    synth.speak(utterance);
  });
}

/**
 * Granskningsstatusen nedtill i faktarutan, med en liten (i)-knapp (#310) som fäller ut vad statusarna betyder
 * och en knapp till Om källorna. Förklaringen ligger sist i raden och tar en egen rad.
 * Under märket står en kort rad som skiljer kontrollen av källorna från hur säker historien är (#786), så att
 * "två källor stämmer" inte läses som "säker historia" bredvid raden Historisk osäkerhet.
 */
const reviewRow = (status, subj, differ = false) => {
  const rv = REVIEW[status] ?? REVIEW.draft;
  return `<span class="review-badge ${differ ? REVIEW['source-checked'].cls : rv.cls}" title="${esc(REVIEW_SUBJECT_HELP[subj] ?? ui(`review.subjectHelp.${subj}`))}">${esc(differ ? ui('amnen.skiljer') : reviewLabel(status, subj))}</span>
    <button type="button" class="review-info" data-review-info aria-expanded="false" aria-controls="review-help" aria-label="${esc(ui('review.info'))}" title="${esc(ui('review.info'))}">i</button>
    <p class="review-explain">${esc(ui('review.explain'))}</p>
    <div id="review-help" class="review-help" hidden>
      <ul>${REVIEW_HELP.map(h => `<li><b>${esc(REVIEW[h.status].label)}:</b> ${esc(h.text)}</li>`).join('')}</ul>
      <button type="button" class="link-btn" data-review-sources>${esc(ui('sources.title'))}</button>
    </div>`;
};

/**
 * "Hur vet vi det här?" (#937): en hopfälld rad under källistan med de fyra frågorna och svaret för just den här
 * uppgiften. Bara befintliga fält visas: källorna, granskningsnivån och anteckningen när den är av typen disagreement.
 * Samma uppbyggnad för händelse, rike och religion. tour = { id, label } länkar till turen om hur vi vet.
 */
export const howWeKnowRow = (srcs, status, disagree, tour = null) => {
  if (!srcs?.length && !status) return '';
  const rv = REVIEW[status] ?? REVIEW.draft;
  const level = status === 'draft' || !REVIEW[status] ? ui('how.level.draft') : `${rv.label}: ${ui(`review.help.${status}`)}`;
  const more = srcs.length > 1 ? ui('how.more.many', { n: srcs.length }) : ui('how.more.one');
  const agree = disagree ? ui('how.agree.differ') : status === 'two-sources' ? ui('how.agree.yes') : ui('how.agree.none');
  const links = srcs.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ') || esc(ui('detail.sourceMissing'));
  return `<details class="how-know${disagree ? ' is-differ' : ''}"><summary>${esc(ui('how.title'))}</summary>
    <dl>
      <dt>${esc(ui('how.q.who'))}</dt><dd>${links}</dd>
      <dt>${esc(ui('how.q.how'))}</dt><dd>${esc(level)}</dd>
      <dt>${esc(ui('how.q.more'))}</dt><dd>${esc(more)}</dd>
      <dt>${esc(ui('how.q.agree'))}</dt><dd>${esc(agree)}</dd>
    </dl>
    ${tour ? `<button type="button" class="link-btn how-tour" data-tour="${esc(tour.id)}">${esc(ui('how.tour', { title: tour.label }))}</button>` : ''}
  </details>`;
};

/**
 * Riken i kriget (#76): rikena i krigets empires, som knappar med rikets färg. Ett klick öppnar rikets faktaruta.
 * Slag och händelser i kriget visar sitt krigs riken (de ärver kopplingen via partOf).
 */
const empireList = groups => groups?.length ? `<div class="war-list empire-list"><h4>${esc(ui('detail.empiresInWar'))}</h4><ul>${groups.map(g =>
  `<li><button type="button" class="link-btn" data-empire="${esc(g.id)}"><span class="swatch" style="background:${esc(g.color)}"></span>${esc(t(g.name))}</button></li>`).join('')}</ul></div>` : '';

/** Besläktat (#5603): religionens dokumenterade samband med andra religioner (js/religion-card.js relationsFor). */
function relatedHtml(related) {
  return `<div class="war-list religion-related"><h4>${esc(ui('facts.related'))}</h4><ul>${related.map(x =>
    `<li data-related="${esc(x.id)}"><b>${esc(t(x.title))}</b>${x.status ? `<span class="meta">${esc(ui(`story.takeaway.${x.status}`))}</span>` : ''}<p>${esc(t(x.text))}</p>${x.others.length
      ? `<span class="religion-related-links">${x.others.map(r => `<button type="button" class="link-btn" data-related-religion="${esc(r.id)}" aria-label="${esc(ui('amne.religionReadName', { name: t(r.name) }))}">${esc(t(r.name))}</button>`).join('')}</span>` : ''}</li>`).join('')}</ul></div>`;
}

/**
 * Ett försvunnet lands årtal, föregångare och efterträdare (#72, vanished i empires/index.json), eller ett rikes
 * föregångare och efterföljare utan årtal (#1116, lineage). Ett land som finns
 * som rike blir en knapp (data-empire) som börjar följa det riket. Källornas oenighet står öppet under listan.
 */
function lineageHtml(v, canFollowPlace) {
  const names = list => list.map(x => {
    if (x.place && canFollowPlace) {
      const name = t(x.name);
      return `<button type="button" class="link-btn" data-follow-place="${esc(x.place)}" aria-label="${esc(ui('facts.followPlaceLabel', { name }))}">${esc(name)}</button>`;
    }
    const g = x.group && v.groups.find(y => y.id === x.group);
    return g ? `<button type="button" class="link-btn" data-empire="${esc(g.id)}" data-follow>${esc(t(x.name))}</button>` : esc(t(x.name));
  }).join(', ');
  const rv = REVIEW[v.review] ?? REVIEW.draft;
  return `<dl class="religion-facts lineage">
      ${Number.isFinite(v.founded) ? `<dt>${esc(ui('facts.lineage.span'))}</dt><dd>${esc(formatEventTime({ start: v.founded, end: v.dissolved, edtf: '' }))}</dd>` : ''}
      ${v.predecessors?.length ? `<dt>${esc(ui('facts.lineage.predecessors'))}</dt><dd>${names(v.predecessors)}</dd>` : ''}
      ${v.successors?.length ? `<dt>${esc(ui('facts.lineage.successors'))}</dt><dd>${names(v.successors)}</dd>` : ''}
    </dl>
    ${v.predecessors?.length || v.successors?.length ? `<p class="lineage-tree-row"><button type="button" class="chip-btn lineage-tree-btn" data-lineage-tree aria-haspopup="dialog">${esc(ui('lineage.open'))}</button></p>` : ''}
    ${v.note ? `<p class="lineage-note">${esc(t(v.note))}</p>` : ''}
    <p class="lineage-note"><span class="review-badge ${rv.cls}">${esc(reviewLabel(v.review, Number.isFinite(v.founded) ? 'Årtal och efterträdare' : 'Föregångare och efterföljare'))}</span></p>`;
}

/**
 * En stat utan känd gräns (#2930, capitalPoint i empires/index.json): årtalen och huvudstaden enligt källorna, i samma ram som
 * ett försvunnet lands årtal. span är årtalen som text (capitalPointSpan). Källornas oenighet (note) står öppet under, och
 * uppgifterna har en egen status.
 */
function capitalPointHtml(cp) {
  const rv = REVIEW[cp.review] ?? REVIEW.draft;
  return `<dl class="religion-facts lineage capital-point">
      <dt>${esc(ui('facts.capitalPoint.span'))}</dt><dd>${esc(cp.span)}</dd>
      ${cp.capital?.name ? `<dt>${esc(ui('facts.capitalPoint.capital'))}</dt><dd>${esc(t(cp.capital.name))}</dd>` : ''}
    </dl>
    ${cp.note ? `<p class="lineage-note">${esc(t(cp.note))}</p>` : ''}
    <p class="lineage-note"><span class="review-badge ${rv.cls}">${esc(reviewLabel(cp.review, 'Årtal och huvudstad'))}</span></p>`;
}

/**
 * Rikets huvudstäder (#3076, capitals i empires/index.json): "Huvudstad 1603–1868" och stadens namn, en rad per stad i
 * tidsordning. Källornas oenighet (note) står öppet under. capitalPoint (stat utan känd gräns) har en egen rad och används inte här.
 */
function capitalNowHtml(list) {
  const notes = [...new Set(list.map(c => c.note).filter(Boolean))];
  return `<dl class="religion-facts capital-now">${list.map(c => `<dt>${esc(ui('facts.capitalNow', { span: c.span }))}</dt><dd>${esc(c.name)}</dd>`).join('')}</dl>
    ${notes.map(n => `<p class="lineage-note">${esc(n)}</p>`).join('')}`;
}

/**
 * Huvudstad okänd (#3429, capitalUnknown i empires/index.json): källorna nämner flera städer men inga år, så kartan visar ingen
 * huvudstad. Kortet nämner städerna och säger kort varför.
 */
function capitalUnknownHtml(cu) {
  return `<dl class="religion-facts capital-now capital-unknown"><dt>${esc(ui('facts.capitalPoint.capital'))}</dt><dd>${esc(cu.names.join(', '))}</dd></dl>
    <p class="lineage-note">${esc(ui('facts.capitalUnknown'))}</p>`;
}

/**
 * Dagens huvudstad i platsens kort (#3182, capitals i data/platser.json): "Huvudstad i dag" och stadens namn, eller "Huvudstäder i dag"
 * och namnen när landet har flera (Sydafrika). Samma ruta som rikets huvudstäder (#3076); noten (Natural Earths uppgifter om Haag och
 * Sydafrikas tre huvudstäder) står öppet under. Huvudstaden är dagens, som konturen, och står därför oberoende av året.
 */
function placeCapitalHtml(list) {
  // Steg 2 av #3182: en post med to är en tidigare huvudstad och får en egen rad "Huvudstad 1914–1991" (samma text som rikenas, #3076),
  // efter dagens, i tidsordning. Dagens huvudstad (utan to) står först, oberoende av året.
  const today = list.filter(c => c.to == null), former = list.filter(c => c.to != null).sort((a, b) => (a.from ?? a.to) - (b.from ?? b.to));
  const notes = [...today, ...former].map(c => c.note).filter(n => n && t(n));
  const name = c => `<span${langAttr(c.name)}>${esc(t(c.name))}</span>`;
  const todayRow = today.length ? `<dt>${esc(ui(today.length > 1 ? 'place.capitals' : 'place.capital'))}</dt><dd>${today.map(name).join(', ')}</dd>` : '';
  const formerRows = former.map(c => `<dt>${esc(ui('facts.capitalNow', { span: formatEventTime({ start: c.from ?? c.to, end: c.to, edtf: '' }) }))}</dt><dd>${name(c)}</dd>`).join('');
  return `<dl class="religion-facts capital-now place-capital">${todayRow}${formerRows}</dl>
    ${notes.map(n => `<p class="lineage-note"${langAttr(n)}>${esc(t(n))}</p>`).join('')}`;
}

/** Krigarfigurerna (js/figurer.js, KRIGARE): en typ, inte en verklig person (#4695). */
const KRIGARTYPER = new Set(['viking', 'legionary', 'samurai', 'mamluk', 'jaguar-warrior', 'zulu-warrior', 'gurkha', 'janissary', 'flemish-militiaman', 'hide-hoop-warrior', 'white-shaft-spearman']);
/** Vad figuren på klotet är, i kortet (#5554): visas bara på telefon i nya sidan, där raden under årtalet är borta (css, .detail-figur-not).
 *  Utan egen bild säger figurbildens text redan att det är en illustration; porträtt är riktiga bilder. */
function figurNot(e) {
  if (!e.figure || e.figure === 'portrait') return '';
  const rader = [e.image && ui('detail.figStill'), KRIGARTYPER.has(e.figure) && ui('prova.figurer.warrior', { names: ui(`prova.figurer.type.${e.figure}`) }),
    e.figure === 'raised-thatched-shrine' && ui('prova.figurer.ise')].filter(Boolean); // Ise: källan beskriver dagens byggnad (#4981)
  return rader.map(r => `<p class="detail-figur-not">${esc(r)}</p>`).join('');
}

/** Raden "Figuren: …" (#5654, fältet figureNote): vad figuren bygger på och vad som är valt. Vanlig text, så att skärmläsare läser den. */
export function figureNoteHtml(e) {
  return e.figure && e.figureNote ? `<p class="detail-figure-note" data-figure-note><b>${esc(ui('detail.figureNote'))}</b> <span${langAttr(e.figureNote)}>${esc(t(e.figureNote))}</span></p>` : '';
}

/**
 * Märkningen av taggar i faktarutan (#555), till exempel "Framsteg". En liten ruta som fälls ut med förklaringen,
 * med Tab och Enter; texterna står i data/vyer.json (tags). Taggar utan texter visas inte.
 */
function tagMarks(e, tags) {
  const marks = (Array.isArray(e.tags) ? e.tags : []).filter(tag => tags?.[tag]?.label).map(tag => {
    const c = tags[tag];
    return `<details class="tag-mark" data-tag="${esc(tag)}"><summary aria-label="${esc(c.markLabel || c.label)}">${esc(c.label)}</summary><p>${esc(c.about ?? '')}</p></details>`;
  });
  return marks.length ? `<div class="tag-marks">${marks.join('')}</div>` : '';
}

/**
 * Varför listan är tom: 'filters' när alla kategorier är avstängda (#886), 'some' när några men inte alla är avstängda
 * (#1304; kräver total, antalet kategorier som finns) och annars 'year' (inget kring året).
 */
export function emptyCause({ visibleCount, filters, total = null }) {
  if (visibleCount > 0) return null;
  if (filters.size === 0) return 'filters';
  return total != null && filters.size < total ? 'some' : 'year';
}

/**
 * Meningen när listan är tom, som språkfilens nyckel: kategorifilter först, och annars att det inte finns något kring året. Före 3000 f.Kr.
 * säger den att det inte finns några fynd i vår data där (`prehistory`, #1958), inte att något saknas i världen.
 */
export const emptyTextKey = ({ cause, prehistory = false }) =>
  cause === 'filters' ? 'panel.filtersOff' : cause === 'some' ? 'panel.filtersSome' : prehistory ? 'panel.emptyPrehistory' : 'panel.empty';

/** Antalet i raden "Översikt: ett urval, cirka N händelser" (#1139): avrundat till tiotal, men exakt under tio. */
export const overviewCount = n => (n >= 10 ? Math.round(n / 10) * 10 : n);

/** Tre tidsgrupper (#1312). Urvalet och inside kommer från händelselagret; datumläget skiljer en daterad dag från ett datumspann. */
export function panelTimeGroup(v, { range = false, fine = false } = {}) {
  if (!range && !v.inside && !v.longRunning) return 'near';
  if (fine) {
    // edtfSpan slutar efter sista dagen: en dag har också positiv längd. Jämför de inkluderande datumen i stället.
    const dates = (v.e.edtf ?? '').replace(/[~?%]/g, '').split('/');
    return edtfHasDays(v.e.edtf) && dates[0] === dates.at(-1) ? 'happened' : 'inside';
  }
  return v.e.start === v.e.end ? 'happened' : 'inside';
}

/** Metern (#1103): var händelsen ligger på en tidslinje på en meter (1 mm = 100 år), för djup tid. Talen i språkets format; "cirka" står i texten. */
function metreRow(year) {
  const { fromStart, fromNow } = metrePosition(year);
  const nf = new Intl.NumberFormat(LANG).format;
  return ui('detail.metre', { from: nf(fromStart), now: nf(fromNow) });
}

/** Här står kapitelkortets Föregående, Spela och Nästa fast i kortets nederkant (#5617); samma gräns som i css/style.css. */
const BOOK_NAV_BOTTOM = '(max-width: 760px), (max-height: 480px) and (orientation: landscape)';
// Är kortet hopklämt (lägre än så här inuti, t.ex. liggande med pausraden framme) står knapparna kvar vid kapitelraden: fasta skulle de täcka all text
const BOOK_NAV_MIN_ROOM = 80;

export class Panel {
  constructor({ root, list, filters, chips, detail, sub, count, toggle, close, eventsToggle = null }, { events, byId, srcById, styles }, { empireLegend = {}, uncertainty = {}, panel = {}, tags = {} } = {}) {
    Object.assign(this, { root, list, filtersEl: filters, detail, sub, count, toggle, eventsToggle, byId, srcById, styles, empireLegend, uncertainty });
    installImageViewer(detail); // bilden hel och tryck för att se den stor (#5401)
    // Taggar (#555): texterna ur data/vyer.json, taggen som vyn visar och hur många synliga händelser som har varje tagg
    this.tags = tags ?? {};
    this.tag = null;
    // Urvalsmarkeringen överst (#1139): när vyn Översikt är på är listan ett urval, och raden säger det med en knapp till alla
    this.tagNote = root.querySelector?.('#panel-tag-note') ?? null;
    this.tagNoteText = root.querySelector?.('#panel-tag-text') ?? null;
    this.tagNoteAll = root.querySelector?.('#panel-tag-all') ?? null;
    this.onShowAllEvents = () => {}; // byter till vyn med alla händelser (samma åtgärd som Standard i Lager); main.js kopplar den
    this.tagNoteAll?.addEventListener('click', () => {
      this.onShowAllEvents();
      // Raden försvinner när urvalet slutar: fokus till filterknappen, som ligger kvar
      (this.filterToggle ?? this.root.querySelector('.filter[data-cat]') ?? this.toggle).focus({ preventScroll: true });
    });
    this.tagCounts = new Map();
    for (const e of events) for (const tag of (isVisibleReview(e.review) ? eventTags(e) : [])) this.tagCounts.set(tag, (this.tagCounts.get(tag) ?? 0) + 1);
    // Bilden i faktarutan som inte laddas (#884): error bubblar inte, så lyssnaren fångar på vägen ned
    detail.addEventListener('error', ev => { if (ev.target?.tagName === 'IMG') markBrokenImage(ev.target); }, true);
    bindSourceScroll(detail);
    this.phone = globalThis.matchMedia?.(BOOK_NAV_BOTTOM);
    this.phone?.addEventListener?.('change', () => this.placeBookNav()); // vriden telefon eller ändrat fönster (#5617)
    if (globalThis.ResizeObserver) new ResizeObserver(() => this.placeBookNav()).observe(detail); // kortets höjd ändras när pausraden kommer och går (#5617)
    this.onSelect = () => {};
    this.onFilter = () => {};
    this.onSources = () => {};
    this.onAboutSources = () => {};
    this.onFocus = () => {};
    this.onEmpire = () => {}; // (rikets id) => rikets faktaruta (#76)
    this.onPlaceEmpire = null; // ({ empire, from, to }) => följ riket från landskortet (#1448); kopplas i main.js
    this.onOpen = () => {};
    this.onDetailChange = () => {};
    this.onEnableEvents = () => {};
    this.onToggleEvents = null; // (på) => tänder eller släcker lagret Händelser (knappen Händelser bredvid Samtidigt, #4202); main.js kopplar den
    this.onYear = () => {};
    this.onTeacherPrehistory = null; // (knapp) => öppnar kortet om förhistorien under För lärare (#1102); knappen visas när canOpenTeacher() är sant
    this.canOpenTeacher = null;
    this.onReport = null; // (objekt, knapp) => öppnar formuläret "Rapportera faktafel" (js/ui/feedback.js)
    this.onShowPlace = null; // (händelse) => platsraden i mobil (#312): fäller ihop rutan och visar markören på globen
    this.routesFor = null;   // (händelse) => linjerna som hör till händelsen via route.event (#3463), för knappen Visa linjen på kartan
    this.onShowRoute = null; // (linje, knapp) => visar linjen på kartan (js/controllers/linjer.js)
    this.onEndTheme = () => {};
    this.onPlaceFlat = null; // (plats) => Visa i Platt karta (#1161): knappen i platsens kort visas bara när återanropet finns
    this.selectedId = null;
    this.yearNow = null; // året nu (setDetailYear) och året när det öppna händelsekortet öppnades: raden Från … märker kortet när de skiljer sig (#3413)
    this.detailYear0 = null;
    this.detailEvent = null;
    this.shown = null; // det faktarutan visar just nu; en rad som laddas klart ritar bara om samma ruta (#337)
    this.expandedRegions = new Set();
    this.copy = panel;
    // Filtret är ihopfällt som standard och listan har en flik per världsdel (beslut i #1782)
    this.chips = chips ?? null;
    this.filterToggle = root.querySelector?.('#panel-filter-toggle') ?? null;
    this.tabs = root.querySelector?.('#panel-tabs') ?? null;
    this.region = null; // världsdelen som flikarna visar; behålls mellan omritningar tills den blir tom
    this.regionChosen = false; // sant när besökaren själv har valt flik; annars är den valda fliken förvalet "I bild" (en tunn ram, inte en fylld knapp, #4202)
    this.followLead = false; // sant efter ett årshopp (#4267): nästa ritning väljer fliken där årets mest framträdande händelse finns
    this.lead = null; // den valda flikens mest framträdande händelse; globen vänder sig mot den (orientToPanelHighlight, #515, #4267)
    this.filterToggle?.addEventListener('click', () => this.setFiltersOpen(!!this.chips?.hidden));

    // Visa bara kategorier som har händelser, i den fasta ordningen. Samma chips finns på två ställen:
    // under Lager (#120) och ovanför listan i panelen (#311). Båda styr samma filter, så de följs åt.
    const used = new Set(events.map(e => e.category));
    this.allCategories = used;
    this.filters = new Set(used);
    const boxes = [filters, chips].filter(Boolean);
    for (const c of CATEGORIES.filter(c => used.has(c.id))) {
      for (const box of boxes) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'filter'; b.dataset.cat = c.id; b.setAttribute('aria-pressed', 'true');
        b.innerHTML = `<span class="dot"${CAT_SHAPE[c.id] ? ` data-shape="${CAT_SHAPE[c.id]}"` : ''} style="background:${c.color};--dot:${c.color}"></span>${esc(t(c.name))}`;
        b.addEventListener('click', () => {
          const on = this.filters.has(c.id);
          on ? this.filters.delete(c.id) : this.filters.add(c.id);
          for (const x of boxes) x.querySelector(`[data-cat="${c.id}"]`)?.setAttribute('aria-pressed', String(!on));
          this.syncFilterToggle();
          this.onFilter(this.filters);
        });
        box.append(b);
      }
    }

    this.syncFilterToggle();
    toggle.addEventListener('click', () => {
      if (this.waiting) { say(this.waitingText(), 'samtidigt', { priority: 1, immediate: true }); return; } // inaktiv under en tur (#1865)
      // Listan öppnas för sig (#4202): Samtidigt öppnar och stänger bara panelen. Är Händelser av när listan öppnas tänds de ändå, så att listan inte
      // öppnas tom (#4177, beslut 2026-12-20); knappen Händelser bredvid står då på. Startvyn är orörd: lagret är av vid start tills besökaren trycker.
      if (!root.classList.contains('open') && this.eventsOn === false) this.onEnableEvents();
      this.setOpen(!root.classList.contains('open'));
      if (root.classList.contains('open')) close?.focus({ preventScroll: true }); // fokus in i panelen (#246)
    });
    // Händelser är en växel (#4202, beslut 1 i designgranskningen 2026-12-20): fylld och aria-pressed="true" när markörerna syns, och "av" går att nå igen.
    eventsToggle?.addEventListener('click', () => {
      if (this.waiting) { say(this.waitingText(), 'samtidigt', { priority: 1, immediate: true }); return; } // en tur väntar: samma förklaring som Samtidigt
      const on = !(this.eventsOn !== false);
      this.onToggleEvents?.(on);
      say(t(this.copy[on ? 'eventsStatusOn' : 'eventsStatusOff']), 'samtidigt', { priority: 1, immediate: true });
    });
    this._initSheet();
    close?.addEventListener('click', () => this.setOpen(false));
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { this.setOpen(false); if (!detail.hidden) this.onSelect(null); } });
  }

  /** Kategorierna som syns, utifrån (en delad länk, #501). Båda raderna med chips följer med. */
  setFilters(ids) {
    this.filters = new Set(ids);
    for (const b of this.root.ownerDocument.querySelectorAll('.filter[data-cat]')) b.setAttribute('aria-pressed', String(this.filters.has(b.dataset.cat)));
    this.syncFilterToggle();
    this.onFilter(this.filters);
  }

  /** Knappen över kategorierna säger hur många som är på ("Kategorier: alla 14", "Kategorier: 11 av 14") och fäller ut chipsen. */
  syncFilterToggle() {
    if (!this.filterToggle) return;
    const total = this.allCategories.size, on = this.filters.size;
    const text = on === total ? ui('panel.filterAll', { total }) : ui('panel.filterSome', { on, total });
    this.filterToggle.innerHTML = `<span>${esc(text)}</span><span class="arrow" aria-hidden="true">▾</span>`;
  }

  setFiltersOpen(open) {
    if (!this.chips || !this.filterToggle) return;
    this.chips.hidden = !open;
    this.filterToggle.setAttribute('aria-expanded', String(open));
  }

  /** Förklaringen på knappen medan den väntar (#1865): hovertexten och knappens tillgängliga namn, som börjar med det synliga ordet. */
  waitingText() { return ui('panel.waitsTour'); }

  /**
   * Under en tur väntar Samtidigt (#1865): knappen är nedtonad och inaktiv med aria-disabled (den kan fortfarande få fokus, så att
   * förklaringen når tangentbord och skärmläsare). Hovertexten och det tillgängliga namnet säger varför, och ett tryck eller Enter
   * läser upp förklaringen i stället för att öppna listan. En öppen lista stängs: turen har valt vad kartan visar, och listan
   * skulle ligga över turkortet. Anropas av main.js när klassen touring ändras. Namnet är annars antalet träffar (accessibleName).
   */
  setWaiting(on) {
    on = !!on;
    if (this.waiting === on) return;
    this.waiting = on;
    const { toggle, eventsToggle } = this;
    toggle.classList?.toggle('is-waiting', on);
    if (eventsToggle) { // Händelser väntar med Samtidigt: en tur har valt vad kartan visar (#4202)
      eventsToggle.classList?.toggle('is-waiting', on);
      if (on) { eventsToggle.setAttribute('aria-disabled', 'true'); eventsToggle.setAttribute('title', this.waitingText()); eventsToggle.setAttribute('aria-label', this.waitingText()); }
      else { eventsToggle.removeAttribute('aria-disabled'); this.syncEventsToggle(this.eventsOn !== false, this.count?.textContent ?? ''); }
    }
    if (on) {
      toggle.setAttribute('aria-disabled', 'true');
      toggle.setAttribute('title', this.waitingText());
      toggle.setAttribute('aria-label', this.waitingText());
      if (this.root.classList?.contains('open')) this.setOpen(false);
    } else {
      toggle.removeAttribute('aria-disabled');
      toggle.removeAttribute('title');
      if (this.realLabel) toggle.setAttribute('aria-label', this.realLabel); // omritningen under turen lämnade väntetexten
    }
  }

  /**
   * Knappen Händelser (#4202): fylld och aria-pressed="true" när markörerna är på, vanlig knapp när de är av. Siffran (eller "av") står i knappen.
   * Det tillgängliga namnet börjar med det synliga ordet (WCAG 2.5.3): i datorn "Händelser 18", i mobil bara siffran, som namnet också innehåller.
   */
  syncEventsToggle(eventsOn, badge) {
    const b = this.eventsToggle;
    if (!b) return;
    b.setAttribute('aria-pressed', String(!!eventsOn));
    if (this.waiting) return; // väntetexten står kvar under en tur (setWaiting)
    // I smal skärm står ett kortare ord på knappen i några språk (#4452); då finns det också i namnet (WCAG 2.5.3)
    const short = ui('top.eventsShort'), label = (t(this.copy.eventsToggleLabel) || 'Händelser {badge}').replace('{badge}', badge);
    b.setAttribute('aria-label', short && short !== ui('top.events') ? `${label} · ${short}` : label);
    b.setAttribute('title', t(this.copy.eventsToggleTitle) || '');
  }

  /**
   * Smal skärm (#4202, MD-05): panelen öppnas först som ett kompakt ark (cirka 22 dvh: rubrik, världsdelsflikar och en rad) så att globen syns.
   * Handtaget överst (tryck, pil upp och ner, eller drag) byter mellan kompakt och stort (som förut, högst 60 procent). Läget står i data-size.
   * I datorbredd syns handtaget inte och panelen är oförändrad.
   */
  _initSheet() {
    const { root } = this;
    if (!root.insertBefore || typeof document === 'undefined' || !root.ownerDocument?.createElement) return;
    const h = this.handle = root.ownerDocument.createElement('button');
    h.type = 'button'; h.id = 'panel-handle'; h.className = 'panel-handle';
    h.setAttribute('aria-controls', root.id || 'panel');
    h.innerHTML = '<span class="panel-grip" aria-hidden="true"></span><span class="panel-chev" aria-hidden="true"></span>';
    root.prepend(h);
    root.dataset.size = 'compact';
    this.syncSheet();
    addEventListener('resize', () => this.fit()); // iPad vänds, tangentbordet fälls ut: höjden följer reglagens läge
    let drag = null;
    h.addEventListener('pointerdown', e => { h.setPointerCapture?.(e.pointerId); drag = { id: e.pointerId, y: e.clientY, moved: false }; });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      const dy = e.clientY - d.y;
      if (Math.abs(dy) < 24) return; // ett tryck hanteras av click
      this._dragged = true; // klicket som följer på ett drag ska inte också byta läge
      this.setSize(dy < 0 ? 'full' : 'compact');
    };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', () => { drag = null; });
    h.addEventListener('click', () => { if (this._dragged) { this._dragged = false; return; } this.setSize(root.dataset.size === 'full' ? 'compact' : 'full'); });
    h.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); this.setSize(e.key === 'ArrowUp' ? 'full' : 'compact'); }
    });
  }

  setSize(size) {
    this.root.dataset.size = size;
    this.syncSheet();
    this.fit();
  }

  syncSheet() {
    const h = this.handle;
    if (!h) return;
    const full = this.root.dataset.size === 'full';
    h.setAttribute('aria-expanded', String(full));
    h.setAttribute('aria-label', t(this.copy[full ? 'handleLess' : 'handleMore']) || (full ? 'Gör listan liten' : 'Visa mer av listan'));
  }

  /**
   * Panelens höjd. Den ligger under knappgruppen uppe till höger (som i smal skärm kan ha flera rader) och slutar ovanför reglagen:
   * i dator ovanför stegknapparna (#4202, MD-16: på iPad stående täckte den dem, eftersom 150 px reserv inte räckte), i mobil ett kompakt ark
   * (22 dvh, men minst så högt att rubrik, flikar och en hel rad ryms) eller stort (högst 60 procent). Anropas vid öppning, lägesbyte och storleksändring.
   */
  fit() {
    const { root } = this;
    if (!root.classList.contains('open')) return;
    const r = (this.toggle.closest('.top-actions') ?? this.toggle).getBoundingClientRect();
    root.style.top = `${r.bottom + 8}px`;
    const narrow = innerWidth <= 760;
    // Vid stor textzoom blir den effektiva höjden liten. Låt då listan använda nästan hela höjden och
    // rulla ovanpå tidslinjen, i stället för att dess innehåll försvinner bakom det reserverade utrymmet.
    // Samma sak i en bred men låg yta (liggande telefon, 800 × 360): med 150 px reserverade för tidsreglaget blev listan 93 px hög och
    // rymde bara rubriken (#1932). Den ligger då över tidsreglaget, som i smal skärm.
    if (innerHeight < 500) { root.style.maxHeight = `calc(100dvh - ${r.bottom + 16}px)`; return; }
    // Överkanten på stegknapparna (raden med spela upp): panelen får inte nå ner till den
    const controls = root.ownerDocument.querySelector('.controls')?.getBoundingClientRect();
    const reserve = Math.max(150, controls && controls.height > 0 ? Math.ceil(innerHeight - controls.top) + 10 : 0);
    if (!narrow) root.style.maxHeight = `calc(100dvh - ${r.bottom + reserve}px)`; // i dator går lådan ner till stegknapparna
    else if (root.dataset.size === 'full') root.style.maxHeight = `min(60vh, calc(100dvh - ${r.bottom + reserve}px))`;
    else {
      // Kompakt ark: minst en hel rad ska synas (#4610), men aldrig mer än 60 procent av skärmen
      const row = [...(this.list?.querySelectorAll('li.event-item') ?? [])].find(li => li.getClientRects().length);
      const need = row ? Math.ceil(row.getBoundingClientRect().bottom + this.list.scrollTop - root.getBoundingClientRect().top) + 2 : 0;
      root.style.maxHeight = `max(168px, 22dvh, min(${need}px, 60vh))`;
    }
  }

  /** Öppna eller stäng listan "Samtidigt i världen". */
  setOpen(open) {
    if (open && (this.waiting || this.blocked?.())) return; // väntar under en tur; blocked: en modal dialog är öppen (förslagsformuläret, #4336)
    if (open && !this.root.classList.contains('open') && this.handle) { this.root.dataset.size = 'compact'; this.syncSheet(); } // kompakt först (#4202)
    if (!open && this.root.contains(document.activeElement)) this.toggle.focus({ preventScroll: true }); // tillbaka till knappen (#246)
    this.root.classList.toggle('open', open);
    this.fit();
    this.root.parentElement.classList.toggle('panel-open', open);
    this.toggle.setAttribute('aria-expanded', String(open));
    if (open) this.onOpen();
  }

  /**
   * Raden överst när vyn Översikt (#1139) eller Framsteg (#1379) är på: vyn är ett urval, antalet räknas ur datan och en knapp
   * går till alla händelser. Framsteg säger att vyn bara visar det källan själv beskriver som framsteg, och hur få de är.
   */
  updateTagNote(eventsOn = true) {
    if (!this.tagNote) return;
    const count = this.tag ? this.tagCounts.get(this.tag) ?? 0 : 0;
    const text = this.tag === 'oversikt' ? ui('panel.overviewNote', { count: overviewCount(count) }) : tagViewNote(this.tag, count);
    const on = eventsOn && count > 0 && !!text;
    this.tagNote.hidden = !on;
    if (!on) return;
    this.tagNoteText.textContent = text;
    this.tagNoteAll.textContent = ui('panel.overviewAll');
    this.tagNoteAll.setAttribute('aria-label', ui('panel.overviewAllLabel'));
  }

  /**
   * Knappens tillgängliga namn börjar med den synliga texten ("Samtidigt, 10 träffar: …"), så att röststyrning som säger
   * knappens ord hittar den (WCAG 2.5.3, Label in Name, #1387). Det synliga ordet är första textnoden i knappen.
   */
  accessibleName(text) {
    const visible = [...this.toggle.childNodes].find(n => n.nodeType === 3 && n.textContent.trim())?.textContent.trim();
    this.realLabel = visible ? `${visible}, ${text}` : text; // återställs när turen är slut (setWaiting)
    return this.waiting ? this.waitingText() : this.realLabel;
  }

  /**
   * labels (valfritt): { at, bare, within } i stället för "år 1879", "1879" och "±10 år", till exempel i fokusläget för korta krig (#204).
   * labels.range (#755): listan gäller ett tidsintervall. Händelser som bara delvis ligger inom det märks "delvis inom
   * intervallet", och osäkra datum (samma regler som uncertaintyRow) märks "osäkert datum", så att mängden inte ser
   * mer exakt ut än den är (förstudien till #569).
   */
  /** Efter ett årshopp (#4267): fliken följer året, inte den världsdel som valdes för ett annat år. Gäller nästa ritning. */
  followYear() { this.followLead = true; this.regionChosen = false; }

  /**
   * Antalsmärket på knappen Samtidigt (#5637): samma tal som rubrikraden ("55 händelser pågår år …"), och det räknas också när Händelser
   * är av, så att startsidan säger hur mycket listan har. Bara nya sidan: i ?vy=dagens står talet redan på knappen Händelser bredvid.
   * Ger antalet som knappens namn ska säga, eller 0 när namnet ska vara som förut. Skriver i sidan bara när talet ändras.
   */
  syncNowBadge(visible, eventsOn = true) {
    const n = !isProva('amnen') ? 0 : eventsOn ? visible.filter(v => v.inside).length : this.offCount ?? 0;
    const badge = this.nowBadge ??= this.toggle.querySelector?.('.panel-badge') ?? null;
    if (badge && badge.textContent !== (n ? String(n) : '')) {
      badge.textContent = n ? String(n) : '';
      badge.hidden = !n;
    }
    return n;
  }

  render(visible, year, window, eventsOn = true, labels = null) {
    const follow = this.followLead; this.followLead = false;
    this.lead = null;
    this.eventsOn = eventsOn; // toggle-klicket slår på Händelser om lagret är av (#4177)
    this.updateTagNote(eventsOn);
    this.syncFilterToggle(); // texten följer språket
    if (this.tabs) this.tabs.hidden = true; // visas igen när listan har världsdelar att välja mellan
    const now = this.syncNowBadge(visible, eventsOn), nowName = now ? pluralUi('panel.nowCount', now) : '';
    if (!eventsOn) {
      // Märket säger "av" i stället för 0 (det läses som "här finns inget", #3404) eller ett streck (det förklarar inget, #3498, beslut D2 a):
      // en förstagångsbesökare ser utan att öppna panelen att lagret är av. Märket tonas ned (.is-off) så att det inte ser ut som ett antal.
      this.count.textContent = t(this.copy.badgeOff) || 'av';
      this.count.classList?.add('is-off');
      this.syncEventsToggle(false, this.count.textContent);
      // Stängd: ett tryck öppnar listan och slår på Händelser (#4177), så etiketten säger det i stället för att påstå att listan är tom (#5283)
      this.toggle.setAttribute('aria-label', this.accessibleName(nowName || (t(this.copy.eventsOffClosed) && !this.root.classList.contains('open') ? t(this.copy.eventsOffClosed) : t(this.copy.eventsOff))));
      this.sub.textContent = t(this.copy.eventsOff);
      // Den enda åtgärden i den tomma listan är en tydlig ifylld knapp (#3498). Samtidigt slår inte på Händelser själv: lager ändras bara av besökaren.
      const enable = document.createElement('button');
      enable.type = 'button';
      enable.className = 'panel-enable-events';
      enable.textContent = t(this.copy.enableEvents);
      enable.setAttribute('aria-label', t(this.copy.enableEventsLabel)); // börjar med den synliga texten (WCAG 2.5.3)
      enable.addEventListener('click', () => {
        this.onEnableEvents();
        // Knappen försvinner när listan ritas om. Fokus till den valda världsdelens flik (eller första raden) i den nya listan, så att
        // tangentbordet står där listan börjar och inte flyttas till Samtidigt-knappen utanför panelen (#3498, p8a); utan lista blir det knappen.
        const next = this.tabs?.hidden === false ? this.tabs.querySelector('[role="tab"][aria-selected="true"]') : this.list.querySelector('.event-btn');
        (next ?? this.toggle).focus({ preventScroll: true });
      });
      this.list.replaceChildren(enable);
      return;
    }
    const inside = visible.filter(v => v.inside).length;
    // I intervallet finns inget "nära" (#974): märket räknar samma händelser som intervallraden, och de som bara pågår sedan länge
    // ligger kvar i listan men räknas inte som "nära" med ±0 år.
    const range = !!labels?.range;
    const near = range ? 0 : visible.length - inside;
    const copy = key => t(this.copy[key]) || key;
    const summary = copy('summary');
    const summaryText = summary.replace('{count}', visible.length).replace('{inside}', inside).replace('{near}', near);
    // Märket räknar bara det som pågår (#1320, beslut 2026-11-13): det som bara ligger nära i tid står i raden och listan
    this.count.textContent = String(inside);
    this.count.classList?.remove('is-off');
    this.syncEventsToggle(true, this.count.textContent);
    this.toggle.setAttribute('aria-label', this.accessibleName(nowName || summaryText));
    // at = "år 1879" eller "den 3 maj 1940" (fokusläget för korta krig, #204); bare = samma tid utan "år"/"den"
    const at = labels?.at ?? ui('panel.atYear', { year: formatYear(year) }), bare = labels?.bare ?? formatYear(year);
    const within = labels?.within ?? plural('time.withinYears', roundWindow(window), { n: groupDigits(roundWindow(window)) }); // samma avrundade tal som raden under årtalet (#1191)
    const parts = [];
    parts.push(inside ? plural('panel.inside', inside, { at }) : ui('panel.noneAt', { at }));
    if (near) parts.push(ui('panel.near', { count: near, within }));
    const stop = text => text.endsWith('.') ? text : `${text}.`; // "f.Kr." slutar redan med punkt (#991)
    // En tid som slutar med punkt ("95 000 f.Kr.") före meningens punkt ger annars "f.Kr.." (#1862); tre punkter rörs inte
    const oneStop = text => String(text).replace(/(?<!\.)\.\.(?!\.)/g, '.');
    const partialCount = range ? visible.filter(v => v.partial).length : 0;
    if (partialCount) parts.push(plural('range.partialCount', partialCount, { count: partialCount }));
    // Knappen heter Detta år (#5664); gäller listan ett intervall heter den Perioden
    const namn = [...(this.toggle.childNodes ?? [])].find(n => n.nodeType === 3 && n.textContent.trim());
    if (namn) namn.textContent = `${ui(range ? 'top.panelRange' : 'top.panel')} `;
    // I intervallet finns inget "nära": raden säger hur många som pågår under intervallet och hur många som sticker ut
    if (range) this.toggle.setAttribute('aria-label', this.accessibleName(stop(parts.join(', '))));
    const cause = labels?.themeEmpty ? null : emptyCause({ visibleCount: visible.length, filters: this.filters, total: this.allCategories?.size });
    const filtersOff = cause === 'filters', filtersSome = cause === 'some';
    // Raden säger en gång vad som pågår och vad som är nära (beslut i #1782: inte "träffar" och inte samma sak två gånger)
    // Är listan tom av ett kategorifilter säger raden det, också i en vy med urval: det är filtret och inte urvalet som döljer (#1862)
    this.sub.textContent = oneStop(visible.length ? stop(parts.join(', '))
      : range && !filtersOff ? ui('range.empty', { range: bare })
      : ui(emptyTextKey({ cause, prehistory: !!labels?.prehistory }), { within, at: bare }));
    if (filtersOff || filtersSome) {
      // Alla kategorier av (#886): det är filtret som döljer händelserna, så dragning i tidslinjen hjälper inte.
      // Några av (#1304): filtret kan dölja dem, så raden säger det och knappen visar alla kategorier igen
      const help = document.createElement('p');
      help.className = 'empty-note';
      help.textContent = ui(filtersOff ? 'panel.filtersOffHelp' : 'panel.filtersSomeHelp');
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'link-btn panel-show-all-categories';
      reset.textContent = ui('panel.showAllCategories');
      reset.addEventListener('click', () => {
        this.setFilters(this.allCategories);
        // Knappen försvinner när listan ritas om: fokus till filterknappen, som ligger kvar
        (this.filterToggle ?? this.root.querySelector('.filter[data-cat]') ?? this.toggle).focus({ preventScroll: true });
      });
      this.list.replaceChildren(help, reset);
      return;
    }
    const tagCopy = this.tag && this.tags[this.tag];
    if (!visible.length && tagCopy) {
      // Vyn med tagg (#555): säg om ingen händelse har taggen ännu, eller om det bara är tomt kring året. Meningen står en
      // gång, i listan; raden under rubriken är tom i stället för att upprepa den (#1862)
      const note = document.createElement('p');
      note.className = 'empty-note tag-empty';
      note.textContent = oneStop(this.tagCounts.get(this.tag) ? (tagCopy.none ?? '').replace('{within}', within).replace('{at}', bare) : tagCopy.empty);
      this.sub.textContent = '';
      this.list.replaceChildren(note);
      return;
    }
    if (!visible.length && labels?.themeEmpty) {
      this.sub.textContent = ''; // meningen står en gång, i listan (#1862)
      this.list.innerHTML = `<p class="empty-note">${esc(labels.themeEmpty)}</p>`;
      return;
    }
    if (!visible.length) {
      this.list.innerHTML = `<p class="empty-note">${esc(ui('panel.emptyHelp'))}</p>`;
      return;
    }
    // Grupperat per världsdel, i fast ordning, så att man ser vad som händer på olika håll. Listan har en flik per världsdel (beslut i
    // #1782, alternativ C): den valda världsdelens händelser syns, med Hände, Pågick då och Strax före eller efter. De andra världsdelarna ligger
    // kvar i sidan men är dolda (hidden), så att de inte läses upp och så att listan går att söka igenom som förut.
    const groups = new Map(REGIONS.map(r => [r, []]));
    for (const v of visible) groups.get(v.e._region ??= region(v.e._lat, v.e._lon)).push(v);
    const rank = (a, b) => (localDemotion(a.e) - localDemotion(b.e)) || importanceOrder(a.e, b.e) || (b.inside - a.inside) || (Math.abs(a.e.start - year) - Math.abs(b.e.start - year)) || t(a.e.title).localeCompare(t(b.e.title), LANG);
    // I intervallet (#755): "delvis inom intervallet" och "osäkert datum" efter tiden och platsen
    const notes = (e, partial) => range ? [partial && ui('range.partial'), uncertainDate(e) && ui('range.uncertain')].filter(Boolean) : [];
    // Det som bara ligger nära året säger hur långt före eller efter det ligger (#995): "om 21 år", "34 år före"
    // Hela år räknas ur årtalen som listan visar (fokusläget för korta krig räknar dagar ur dist), så att siffran går att räkna efter
    const offset = ({ e, inside, longRunning, when, dist }) => {
      if (range || inside || longRunning || (when !== 'past' && when !== 'future')) return [];
      const fine = !!labels?.fine, whole = Math.floor(year);
      return [formatOffset(when, fine ? dist : when === 'past' ? whole - e.end : e.start - whole, fine)];
    };
    // Kategorin som text (#3409, U-27): färgpricken ensam når inte den som inte ser färgen. Namnet står i knappens namn (skärmläsare) och som liten text först i
    // metaraden på bred skärm (.cat, css döljer den i smal skärm, där raden är trång)
    const row = (v, name = '') => { const { e, inside, partial } = v; const cat = CAT[e.category] ? t(CAT[e.category].name) : ''; return `
          <li class="event-item${inside ? '' : ' is-near'}${partial ? ' is-partial' : ''}${e.id === this.selectedId ? ' is-selected' : ''}">
            <button type="button" class="event-btn" data-id="${esc(e.id)}" aria-label="${esc([...offset(v), `${formatEventTime(e)}, ${t(e.title)}${cat ? `, ${cat}` : ''}${name ? `, ${regionName(name)}` : ''}`, ...notes(e, partial), eventReviewText(e)].join(', '))}"${e.id === this.selectedId ? ' aria-current="true"' : ''}>
              <span class="dot"${CAT_SHAPE[e.category] ? ` data-shape="${CAT_SHAPE[e.category]}"` : ''} style="background:${CAT[e.category]?.color};--dot:${CAT[e.category]?.color}"></span><span class="ttl"${langAttr(e.title)}>${esc(t(e.title))}</span><span class="meta">${cat ? `<span class="cat">${esc(cat)} · </span>` : ''}${esc([...offset(v), formatEventTime(e), t(e.place), ...notes(e, partial)].join(' · '))}</span>
            </button>
          </li>`; };
    const present = [...groups].filter(([, vs]) => vs.length);
    const isInside = v => range || v.inside;
    // Årets mest framträdande händelse (#4267): det som pågår före det som bara ligger nära, sedan listans egen ordning (top, major, närmast i tid)
    const prominent = (a, b) => (isInside(b) - isInside(a)) || rank(a, b);
    const leadOf = vs => vs.reduce((best, v) => (!best || prominent(v, best) < 0 ? v : best), null);
    // Efter ett årshopp väljs fliken där årets mest framträdande händelse finns, inte den som valdes för förra året. Förvalet visas
    // fortfarande som "I bild": globen vänder sig dit (orientToPanelHighlight läser this.lead).
    // Fliken väljs bara efter de händelser som inte är lokala (#4315); finns inga sådana räknas alla
    const world = visible.filter(v => !isLocal(v.e)), voters = new Set(world.length ? world : visible);
    const votes = vs => vs.filter(v => voters.has(v));
    if (follow) this.region = leadOf([...voters]).e._region;
    // Världsdelen behålls när året ändras, tills den blir tom; då väljs den med flest som pågår. Väljs en händelse i en annan världsdel
    // (på globen) följer fliken med, en gång per val.
    if (!present.some(([name]) => name === this.region)) {
      this.region = present.length ? present.reduce((best, cur) => votes(cur[1]).filter(isInside).length > votes(best[1]).filter(isInside).length ? cur : best)[0] : null;
      this.regionChosen = false;
    }
    const picked = this.selectedId && present.find(([, vs]) => vs.some(v => v.e.id === this.selectedId));
    if (picked && this.pickedId !== this.selectedId) this.region = picked[0];
    this.pickedId = this.selectedId;
    const shownGroup = groups.get(this.region) ?? [];
    this.lead = (leadOf(votes(shownGroup)) ?? leadOf(shownGroup))?.e ?? null;
    const focusedTab = this.tabs?.contains(document.activeElement) ? document.activeElement.dataset.tab : null;
    const CAP = 6; // fler än så ligger bakom "Visa N till"
    // Före 10 000 f.Kr. är fönstret tusentals år, och "Strax" kan få en elev att tro att det hände samtidigt: över 1 000 år står talet i rubriken (#2158, beslut 2026-12-03)
    const wideNear = roundWindow(window) > 1000;
    const section = (name, kind, vs) => {
      const items = vs.filter(v => panelTimeGroup(v, { range, fine: !!labels?.fine }) === kind);
      if (!items.length) return '';
      const open = this.expandedRegions.has(`${name}|${kind}`), shown = open ? items : items.slice(0, CAP), rest = items.length - shown.length;
      const more = items.length > CAP ? `<button type="button" class="link-btn panel-more" data-region="${esc(name)}" data-kind="${kind}" aria-expanded="${open}" aria-label="${esc(open ? ui('panel.showLessIn', { label: copy('showLess'), region: regionName(name) }) : copy('showMore').replace('{count}', rest).replace('{region}', regionName(name)))}">${esc(open ? copy('showLess') : copy('showMore').replace('{count}', rest).replace('{region}', regionName(name)))}</button>` : '';
      return `<h3 class="panel-sec panel-sec-${kind}">${esc(ui(kind === 'happened' ? 'panel.groupHappened' : kind === 'inside' ? 'panel.groupInside' : wideNear ? 'panel.groupNearWide' : 'panel.groupNear', { at, n: groupDigits(roundWindow(window)) }))} <span class="region-count">${items.length}</span></h3>
        <ol>${shown.map(v => row(v, name)).join('')}</ol>${more}`;
    };
    const panes = present.map(([name, vs]) => {
      vs.sort(rank);
      const i = REGIONS.indexOf(name), on = name === this.region;
      return { on, html: `
      <section class="region-group" role="tabpanel" id="panel-sec-${i}" aria-labelledby="panel-tab-${i}" data-panel-region="${esc(name)}"${on ? '' : ' hidden'}>
        ${section(name, 'happened', vs)}${section(name, 'inside', vs)}${section(name, 'near', vs)}
      </section>` };
    }).sort((a, b) => b.on - a.on); // den valda världsdelen först i sidan
    this.list.innerHTML = panes.map(x => x.html).join('');
    if (this.tabs && present.length) {
      this.tabs.innerHTML = present.map(([name, vs]) => {
        const i = REGIONS.indexOf(name), on = name === this.region;
        // Förvalet (listan öppnades på världsdelen med flest som pågår) är en tunn ram med etiketten "I bild", inte en fylld knapp, så att det inte läses
        // som ett filter (ID-09, TG-13, #4202). Fyllningen kommer först när besökaren själv väljer en flik; då står också en bock före namnet (inte bara färg).
        const auto = on && !this.regionChosen, inView = t(this.copy.inView) || 'I bild';
        const label = plural('panel.tabLabel', vs.length, { region: regionName(name), count: vs.length });
        return `<button type="button" role="tab" class="panel-tab${auto ? ' is-auto' : ''}" id="panel-tab-${i}" data-tab="${esc(name)}" aria-selected="${on}" aria-controls="panel-sec-${i}" tabindex="${on ? 0 : -1}" aria-label="${esc(auto ? `${label}, ${inView}` : label)}"><span>${esc(regionName(name))}</span> <span class="region-count">${vs.length}</span>${auto ? `<span class="tab-note">${esc(inView)}</span>` : ''}</button>`;
      }).join('');
      this.tabs.hidden = false;
      const names = present.map(([name]) => name);
      const choose = name => {
        this.region = name;
        this.regionChosen = true;
        this.render(visible, year, window, eventsOn, labels);
        this.list.scrollTop = 0;
        const tab = this.tabs.querySelector(`[data-tab="${name}"]`);
        tab?.focus({ preventScroll: true });
        tab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      };
      for (const b of this.tabs.querySelectorAll('[data-tab]')) {
        b.addEventListener('click', () => choose(b.dataset.tab));
        b.addEventListener('keydown', ev => {
          let at = names.indexOf(b.dataset.tab);
          if (ev.key === 'ArrowRight') at = (at + 1) % names.length;
          else if (ev.key === 'ArrowLeft') at = (at - 1 + names.length) % names.length;
          else if (ev.key === 'Home') at = 0;
          else if (ev.key === 'End') at = names.length - 1;
          else return;
          ev.preventDefault();
          choose(names[at]);
        });
      }
      if (focusedTab) this.tabs.querySelector(`[data-tab="${focusedTab}"]`)?.focus({ preventScroll: true });
    }
    // Riktiga knappar: Enter och mellanslag fungerar av sig själva
    this.fit(); // det kompakta arkets höjd följer första radens höjd (#4610)
    for (const b of this.list.querySelectorAll('.event-btn')) b.addEventListener('click', () => this.onSelect(b.dataset.id));
    for (const b of this.list.querySelectorAll('[data-region]')) b.addEventListener('click', () => { const key = `${b.dataset.region}|${b.dataset.kind}`; this.expandedRegions.has(key) ? this.expandedRegions.delete(key) : this.expandedRegions.add(key); this.render(visible, year, window, eventsOn, labels); });
  }

  /**
   * Rutan ritas direkt med det som finns, och en gång till när det som saknades har laddats (#337): händelsernas
   * långa fält och källregistret laddas först när de behövs. Ritas något annat i rutan under tiden händer ingenting.
   */
  _whenLoaded(pending, redraw) {
    const token = this.shown = {};
    pending?.then(() => { if (this.shown === token && !this.detail.hidden) redraw(); }).catch(err => {
      console.error(err);
      // Misslyckades laddningen får rutan inte stå kvar på Laddar… (#5050, F-04): ett besked och Försök igen, som hämtar filen på nytt
      if (this.shown !== token || this.detail.hidden) return;
      const wait = this.detail.querySelector('.detail-loading');
      if (!wait) return;
      wait.innerHTML = `${esc(ui('detail.loadFailed'))} <button type="button" class="link-btn" data-load-retry>${esc(ui('common.retry'))}</button>`;
      wait.setAttribute('role', 'alert');
      wait.querySelector('[data-load-retry]').addEventListener('click', () => { wait.textContent = ui('detail.loading'); wait.setAttribute('role', 'status'); redraw(); });
    });
    return !!pending;
  }

  /**
   * Samma signal används av alla slags faktarutor: händelse, rike, religion och berättelse. Det öppna kortets namn för skärmläsare är Om händelsen (detail.label) om inget annat sägs: platsens
   * kort heter Om platsen (#1464). Varje öppning sätter namnet, så att ett kort inte ärver det förra kortets.
   */
  setDetailOpen(open, label = ui('detail.label')) {
    stopReadAloud();
    if (open) {
      // Namnet ägs härifrån: attributet för språkbytet (index.html) tas bort, så att applyStatic() aldrig sätter tillbaka Om händelsen på ett öppet kort
      this.detail.removeAttribute?.('data-i18n-aria-label');
      this.detail.setAttribute('aria-label', label);
    }
    delete this.detail.dataset?.facts; // vilket rikeskort som visas (#1955); showFacts sätter det igen efter öppningen
    this.detail.hidden = !open;
    this.onDetailChange(open);
  }

  /** En tom ruta med händelsens namn medan det som ska stå i den laddas. */
  _loading(e) {
    this.selectedId = e.id;
    this.detail.className = `detail detail-card frame-${styleFor(e, this.styles).frame}`;
    delete this.detail.dataset?.facts; // inget rikeskort längre: dess huvudstad syns inte (#3076)
    this.detail.innerHTML = `<button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <h3${langAttr(e.title)}>${esc(t(e.title))}</h3><div class="meta">${esc(formatEventTime(e))} · ${esc(isGlobal(e) ? ui('global.place') : t(e.place))}</div>${loadingHtml()}`;
    this.setDetailOpen(true);
    this.detail.querySelector('[data-close]').addEventListener('click', () => this.onSelect(null));
  }

  /**
   * Krigets berättelse i fokusläget (#122): före start orsak och parter, i slutet
   * hur kriget slutade och hur många som dog. Uppgifterna finns i krigets story.
   * Ett pågående krig (#223) visar i stället läget i dag, kontrollerat story.asOf.
   */
  showStory(war, mode) {
    const pending = this._whenLoaded(needDetails([war]), () => this.showStory(war, mode));
    if (!war.story) return this._loading(war); // berättelsen kommer med händelsens långa fält
    const s = war.story;
    this.selectedId = war.id;
    // Samma ram efter tidsålder som faktarutan (#129)
    this.detail.className = `detail detail-card frame-${styleFor(war, this.styles).frame}`;
    delete this.detail.dataset?.facts; // inget rikeskort längre: dess huvudstad syns inte (#3076)
    const srcs = (s.sources ?? []).map(id => this.srcById[id]).filter(Boolean);
    const body = mode === 'intro' ? `
      ${paras(t(s.intro))}
      <h4>${esc(ui('story.parties'))}</h4>
      <div class="parties">${s.parties.map(p => `<div><strong>${esc(t(p.name))}</strong><p>${esc(t(p.members))}</p></div>`).join('')}</div>
      ${empireList(war._empires)}
      <p class="story-hint">${esc(ui('story.hint'))}</p>${(() => { const tour = this.tourFor?.(war.id); return tour ? `<button type="button" class="story-tour" data-tour="${esc(tour.id)}">${esc(tour.label)}</button>` : ''; })()}` : war.ongoing ? `
      <h4>${esc(ui('story.today'))}</h4>${paras(t(s.outcome))}
      <h4>${esc(ui('story.deadSoFar'))}</h4><p>${esc(t(s.casualties))}</p>
      ${takeawaysHtml(s.takeaways, this.srcById, pending)}` : `
      <h4>${esc(ui('story.outcome'))}</h4>${paras(t(s.outcome))}
      <h4>${esc(ui('story.dead'))}</h4><p>${esc(t(s.casualties))}</p>
      ${takeawaysHtml(s.takeaways, this.srcById, pending)}
      ${empireList(war._empires)}`;
    const label = mode === 'intro' ? ui('story.labelIntro') : war.ongoing ? ui('story.labelToday', { date: formatDate(s.asOf) }) : ui('story.labelEnd');
    this.detail.innerHTML = `
      <button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <h3>${esc(t(war.title))}</h3>
      <div class="meta">${esc(formatEventTime(war))} · ${esc(t(war.place))}</div>
      <div class="story-label">${esc(label)}</div>
      <div class="story">${body}</div>
      ${perspectivesHtml(war, this.srcById, pending, !!this.youngReaders?.())}
      ${srcLine(srcs, pending)}
      <div class="detail-actions">
        ${reviewRow(war.review, 'Kriget')}
        ${this.onReport ? reportBtn({ type: 'war', id: war.id, label: t(war.title) }) : ''}
      </div>`;
    this.detail.scrollTop = 0;
    this.setDetailOpen(true);
    syncPerspectives(this.detail, this.yearNow);
    this.detail.querySelector('[data-close]').addEventListener('click', () => this.onSelect(null));
    this.bindReport(war.start);
    this.bindLinks();
    this.bindReviewInfo(); // statusraden med (i) som i händelsens faktaruta (#608)
    this.detail.querySelector('[data-tour]')?.addEventListener('click', ev => this.onTour?.(ev.currentTarget.dataset.tour, ev.currentTarget));
  }

  /**
   * Kortet för ett urval i Fokus (#1327): ett tema (#398) eller en plats (#579). Fokustypens post i js/focus/ ger
   * innehållet, och kortet är samma för alla urval:
   *   label    etiketten överst ("Tema", "Plats")
   *   name     namnet, text per språk
   *   lead     valfri rad under namnet (platsens typ)
   *   today    valfri fast rad om dagens land och rikena (#1260), i landskortets kartförklaring (#2557)
   *   state    tillståndsraden för året som visas (#1260), eller tom; panel.setPlaceState() ändrar den när året byts, och den är inte
   *            en live-region (en uppspelning skulle annars läsa upp den vid varje år)
   *   countryCard landskortet samlar kartförklaringen och börjar med hopfälld händelselista (#2557)
   *   mapNote  valfri rad om kartans nutida gräns, kust och ortnamn (#1956)
   *   emblems  valfria flaggor och vapen (#1160): egna SVG:er i img/flags/ med bildtext, kredit och licens;
   *            filsidorna läggs till bland källorna
   *   intro    inledningen, text per språk
   *   action   valfri knapp direkt efter inledningen, { text, label, run } (platsens Visa i Platt karta, #1161); label är knappens aria-label och ska börja med text
   *   notes    de fasta raderna under inledningen (att filtren inte gäller, att linjen är dagens gräns)
   *   exit     texten på knappen som lämnar urvalet; utan text finns ingen knapp (platsens kort i en turs steg, #1163, där inget Fokus pågår)
   *   eventPeriods  landskortets årsgränser från händelseindexet, i stigande ordning
   *   summary  rubriken för listan ("14 händelser")
   *   events   händelserna i tidsordning, som knappar som öppnar faktarutan. En händelse före tidslinjens
   *            början (#942) märks, eftersom reglaget inte når dit
   *   sources  källornas id
   *   scope    valfritt, bara temats kort (#3465): { text, start: { text }, lines: { text, note } | null, onStart, onToggleLines }, raderna
   *            "Det här ingår", Börja vid första händelsen och växeln för linjerna; setSelectionScope ritar om dem utan att kortet ritas om
   *   state, stateJump  tillståndsraden för året (#1260) och valfritt knappen som hoppar till platsens nästa händelse, { year, time, title, run } (#4363)
   *   banner   valfri rad direkt under namnet, synlig utan att rulla (att ett tidsintervall avslutades när platsen började följas, #1163)
   *   focus    false: kortet tar inte tangentbordsfokus (platsens kort i en turs steg, #1163: fokus ska ligga kvar på Nästa)
   *   ariaLabel kortets namn för skärmläsare; utan namn gäller Om händelsen (platsens kort heter Om platsen, #1464)
   */
  /**
   * Kortet för ett urval (tema eller plats). empires (#1448, bara platser med periods): { title, note, follow, rows }, där en rad är
   * { years, name, label, run } (run saknas i en tur: raden är då bara text) eller { gap } (en lucka, en läsbar rad).
   */
  showSelection({ label, name, icon, lead = '', state = '', stateJump = null, mapNote = '', emblems = [], intro, introNotes = null, history = null, action = null, notes = [], exit, empires = null, summary, events, sources = [], focus = true, banner = '', ariaLabel, aboutLabel = null, countryCard = false, eventPeriods = [], onGlossary = null, placeId = null, capitals = [], scope = null, currentId = null, eventPlaces = false, onEvent = null, species = null }) {
    this.selectedId = null;
    // Ingen tidsålderns ram (#1713, punkt 4): plats- och temakortet är en ruta för läsning, i samma neutrala mörka kort som rikes-, religions-
    // och krigskorten. Ramen efter första händelsens epok gav olika kort för Skåne (grotta, 3,46:1) och Grönland (papyrus) och ockra text under AA.
    this.detail.className = `detail detail-card detail-selection${aboutLabel ? ' detail-place' : ''}${countryCard ? ' detail-country' : ''}${scope?.book ? ' detail-theme-book' : ''}`;
    delete this.detail.dataset?.facts; // inget rikeskort längre: dess huvudstad syns inte (#3076)
    // detail-selection: main.js läser upp etiketten (Plats, Tema), också när inget Fokus pågår (#1163). detail-place: platskortet, som är
    // en egen yta i stängregistret (kort, #1865)
    const shown = (emblems ?? []).filter(em => flagUrl(em));
    const historyShown = history && history.review !== 'draft' && t(history);
    // Dagens huvudstad (#3182, capitals i data/platser.json): bara poster som får visas; källorna läggs till bland platsens källor
    const caps = (capitals ?? []).filter(c => isVisibleReview(c.review));
    const srcs = [...new Set([...(sources ?? []), ...(historyShown ? history.sources ?? [] : []), ...shown.map(em => em.source), ...caps.flatMap(c => c.sources ?? [])])].map(id => this.srcById[id]).filter(Boolean);
    // Platsens kort (aboutLabel, #1790, #1977): flaggan och vapnet är små (cirka 24 px) bredvid namnet. Bilder vars licens kräver
    // namnuppgift (CC BY, CC BY-SA) ligger sedan #2954 först bland krediterna i den hopfällda raden Om kartan och källor, inte före inledningen
    // (en källrad i första synfältet strider mot #1789); övriga krediter (public domain) står efter dem. Licensen läses ur varje emblem i data/platser.json, inte ur koden.
    const placeCard = !!aboutLabel, needsCredit = em => /CC BY/i.test(em.license ?? '');
    const emblemImg = em => `<img src="${esc(flagUrl(em))}" alt="${esc(t(em.caption))}">`;
    const emblemHtml = placeCard ? '' : shown.length ? `<div class="place-emblems">${shown.map(em => `<figure class="place-emblem place-emblem-${esc(em.kind)}">${emblemImg(em)}<figcaption>${esc(t(em.caption))}<span class="meta">${esc(em.credit)} · ${esc(em.license)}</span></figcaption></figure>`).join('')}</div>` : '';
    const headEmblems = placeCard && shown.length ? `<span class="place-emblems">${shown.map(em => `<figure class="place-emblem place-emblem-${esc(em.kind)}">${emblemImg(em)}</figure>`).join('')}</span>` : '';
    const emblemCredits = placeCard ? shown.filter(needsCredit).map(em => `<p class="place-emblem-credit meta">${esc(t(em.caption))}: ${esc(em.credit)} · ${esc(em.license)}</p>`).join('') : '';
    const open = matchMedia('(max-width: 760px)').matches ? '' : ' open';
    // Rikena i landskortet (#1448): riktiga knappar med hela namnet för skärmläsare ("Följ riket Sverige 1612–1721"), luckorna som rader
    // Namnet för skärmläsare har samma ordning som den synliga texten (WCAG 2.5.3): "1815–1904 Sverige-Norge, Följ riket".
    // Rikets egen rad Om kartan (mapNote, Kalmarunionen) står som en liten rad under knappen, inte i den, och beskriver knappen.
    const empireNote = (r, i) => r.mapNote ? `<p class="place-empire-note" id="place-empire-note-${i}"${langAttr(r.mapNote)}>${esc(t(r.mapNote))}</p>` : '';
    const empireItem = (r, i) => r.gap ? `<li class="place-empire-gap">${esc(r.gap)}</li>`
      : `<li>${r.run ? `<button type="button" class="theme-event" data-place-empire="${i}" aria-label="${esc(r.label)}"${r.mapNote ? ` aria-describedby="place-empire-note-${i}"` : ''}>` : '<span class="theme-event">'}<span class="theme-event-year">${esc(r.years)}</span> <span${langAttr(r.name)}>${esc(t(r.name))}</span>${r.status ? ` <span class="place-empire-status">(${esc(r.status)})</span>` : ''}${r.run ? ` <span class="theme-event-note" aria-hidden="true">${esc(empires.follow)}</span></button>` : '</span>'}${empireNote(r, i)}</li>`;
    // Förklaringen står under listan, så att raderna syns först i smal skärm (#1448)
    const empireHtml = empires?.rows?.length ? `<details class="theme-event-list place-empire-list"${open}>
        <summary>${esc(empires.title)}</summary>
        <ul class="theme-events place-empires">${empires.rows.map(empireItem).join('')}</ul>
        <p class="theme-filter-note place-empires-note">${esc(empires.note)}</p>
      </details>` : '';
    // Raderna är knappar med data-theme-event i händelsernas ordning. Regionvyn (js/controllers/region.js, #1642) läser dem: den sätter
    // markörernas nummer först på raderna och en ram på den markerade raden, och följer kortet med en MutationObserver. Ändras
    // markupen här ändras regionvyn också (provet i tests/regionvy-markorer.test.mjs fallerar då)
    const eventItem = e => `<li><button type="button" class="theme-event" data-theme-event="${esc(e.id)}"${e.id === currentId ? ' aria-current="true"' : ''}><span class="theme-event-year">${esc(formatEventTime(e))}</span> <span${langAttr(e.title)}>${esc(t(e.title))}</span>${eventPlaces ? ` <span class="theme-event-place"${langAttr(e.place)}>${esc(isGlobal(e) ? ui('global.place') : t(e.place))}</span>` : ''}${beforeHumanDomain(e.start) ? ` <span class="theme-event-note">${esc(ui('theme.beforeScale'))}</span>` : ''}</button></li>`;
    // Temats Innehåll (#3651) är en numrerad lista; platsens lista är som förut
    const eventList = rows => scope ? `<ol class="theme-events theme-events-numbered">${rows.map(eventItem).join('')}</ol>` : `<ul class="theme-events">${rows.map(eventItem).join('')}</ul>`;
    // Landskortens årsgränser kommer från händelseindexet. En händelse hör till perioden där den börjar.
    const lists = eventPeriods.length > 1 ? eventPeriods.map(({ from }, i) => {
      const next = eventPeriods[i + 1]?.from ?? Infinity;
      const rows = events.filter(e => e.start >= from && e.start < next);
      if (!rows.length) return '';
      const heading = !Number.isFinite(from) ? ui('place.eventsBefore', { year: yearParts(next).filter(Boolean).join(' ') })
        : !Number.isFinite(next) ? ui('place.eventsFrom', { year: formatYear(from) })
        : rangeText(from, next - 1);
      return `<h3 class="place-event-period">${esc(heading)}</h3>${eventList(rows)}`;
    }).join('') : eventList(events);
    const actionHtml = action ? `<button type="button" class="chip-btn theme-exit place-flat" data-selection-action aria-label="${esc(action.label ?? action.text)}">${esc(action.text)}</button>` : '';
    const notesHtml = notes.map(note => `<p class="theme-filter-note">${esc(note)}</p>`).join('\n      ');
    // Platsens kort: Sluta följa platsen är en textlänk sist (Avsluta lät som att kortet stängs), temats kort har sin knapp som förut
    const exitHtml = exit ? (placeCard ? `<button type="button" class="link-btn place-exit" data-end-theme>${esc(exit)}</button>` : `<button type="button" class="chip-btn theme-exit" data-end-theme>${esc(exit)}</button>`) : '';
    // Nya platser börjar hopfällda. Besökarens val sparas per plats i den här sidans session (#2552),
    // även när kortet ritas om efter ett språkbyte eller öppnas igen efter en händelse.
    const eventsOpen = placeCard ? (this._placeEventsOpen?.get(placeId) ?? false) : scope ? true : !!open; // temats Innehåll är öppet (#3651)
    // Artstemat (#3722): artbrickor i stället för händelselistan; kortet under dem fylls i när en bricka trycks (setSpeciesCard)
    const speciesHtml = species ? `<div class="species-block">
        <div data-species-list>
        <h4 class="species-title" id="species-title">${esc(ui('theme.species.list'))}</h4>
        <button type="button" class="chip-btn species-compare-open" data-species-compare-open aria-expanded="false" aria-controls="species-compare">${esc(ui('speciesCompare.open'))}</button>
        <ul class="species-chips" role="group" aria-labelledby="species-title">${species.rows.map(r => `<li><button type="button" class="species-chip" data-species="${esc(r.id)}" aria-pressed="false" aria-controls="species-card">${speciesMark(r.marker, r.color)}<span class="species-chip-text"><span class="species-chip-name"${langAttr(r.name)}>${esc(t(r.name))}</span><span class="species-chip-span">${esc(r.span)}</span></span></button></li>`).join('')}</ul>
        <div class="species-card" id="species-card" data-species-card role="region" aria-live="polite" hidden></div>
        </div>
        <section id="species-compare" class="species-compare" data-species-compare hidden></section>
      </div>` : '';
    const eventsHtml = species ? speciesHtml : `<details class="theme-event-list${placeCard ? ' place-event-list' : ''}"${eventsOpen ? ' open' : ''}>
        <summary${placeCard ? ` aria-expanded="${eventsOpen}"` : ''}>${esc(summary)}</summary>
        ${lists}
      </details>`;
    // Om kartan och källor (#1790): flaggans källa, kartanteckningarna och källorna, hopfällt längst ned i platsens kort
    const credits = shown.filter(em => !needsCredit(em)).map(em => `<p class="place-credit">${esc(t(em.caption))}: ${esc(em.credit)} · ${esc(em.license)}</p>`).join('');
    // Kartanteckningarna om landets rikesperioder och kontur (#2353) står först i Om kartan och källor, inte i inledningen: knappen Visa på kartan ska synas i kortets första skärm
    const introNotesHtml = placeCard && introNotes ? `<p class="theme-filter-note place-intro-notes"${langAttr(introNotes)}>${esc(t(introNotes))}</p>` : '';
    const mapNoteHtml = mapNote ? `<p class="place-map-note">${esc(mapNote)}</p>` : '';
    const introHtml = `<p class="place-intro">${esc(t(intro))}</p>`;
    // Temats kort (#3465): vad som ingår, var man börjar och vilka linjer som syns; står före inledningen så att knapparna syns i en halvhög ruta i mobil
    // Temats kort (#3651, ändrar #3465 och beslutet 2026-12-12): raden om vad som ingår står under namnet, sedan inledningen och Börja vid första
    // händelsen (högst upp, så att listan och inledningen inte skjuter ned knappen), sedan det numrerade Innehållet efter inledningen. Verktygen (linjeväxeln och noten om lagret) ligger i den hopfällda raden Kartlager efter listan.
    const scopeMeta = scope ? `<p class="theme-scope-text" data-scope-text>${esc(scope.text)}</p>` : '';
    if (scope?.book) { this.shown = null; this.detail.dataset.bookPage = scope.book.page; delete this.detail.dataset.eventId; } else delete this.detail.dataset?.bookPage;
    const scopeStart = scope ? `<div class="theme-scope-actions"><button type="button" class="chip-btn" data-scope-start>${esc(scope.start.text)}</button></div>` : '';
    const bookSwitch = scope?.book ? `<button type="button" class="link-btn theme-book-switch" data-book-switch>${esc(ui(scope.book.page === 'cover' ? 'theme.book.contents' : 'theme.book.cover'))}</button>` : '';
    const layersHtml = scope ? `<details class="theme-event-list theme-layers" data-scope-layers${scope.lines ? '' : ' hidden'}>
        <summary>${esc(ui('theme.layers.title'))}</summary>
        <div class="theme-scope-actions"><button type="button" class="chip-btn" data-scope-lines>${esc(scope.lines?.text ?? '')}</button></div>
        <p class="theme-scope-note" data-scope-note role="status">${esc(scope.lines?.note ?? '')}</p>
      </details>` : '';
    // Landets historia i korthet (#2557): fast text om landet, oberoende av året på tidslinjen. Rubriken är en h4 under namnet (h3), källorna står under Om kartan och källor.
    const historyHtml = placeCard && countryCard && historyShown ? `<div class="place-history"><h4 class="place-history-title">${esc(ui('place.history'))}</h4><p class="place-history-text"${langAttr(history)}>${esc(t(history))}</p></div>` : '';
    // Ett land utan händelser (beslut 2026-12-11) har ingen att följa: kortet säger det i stället för inledningen om att följa landet
    const bareCountry = placeCard && countryCard && !events.length;
    const countryIntro = countryCard
      ? (bareCountry ? `<p class="place-intro place-card-intro">${esc(ui('place.noEvents'))}</p>`
        : `<p class="place-intro place-card-intro"${langAttr(intro)}>${esc(t(intro))}</p><p class="theme-filter-note place-sample">${esc(ui('place.sample'))}</p>`)
      : '';

    const aboutHtml = placeCard ? `<details class="theme-event-list place-about">
        <summary>${esc(aboutLabel)}</summary>
        ${onGlossary ? `<button type="button" class="link-btn" data-place-glossary aria-controls="help">${esc(ui('help.glossary.title'))}</button>` : ''}
        ${countryCard ? mapNoteHtml : ''}${introNotesHtml}${emblemCredits}${credits}${notesHtml}${srcs.length ? srcLine(srcs, false) : ''}
      </details>` : '';
    const body = placeCard ? [countryCard ? '' : actionHtml, bareCountry ? '' : eventsHtml, empireHtml, aboutHtml, exitHtml]
      : scope ? [actionHtml, eventsHtml, layersHtml, notesHtml, empireHtml, exitHtml] : [actionHtml, notesHtml, exitHtml, empireHtml, eventsHtml];
    const selectionBody = body.filter(Boolean).join('\n      ');
    const bookBody = scope?.book ? `<div class="theme-book-pages"${scope.book.page === 'cover' ? ' hidden' : ''}>${selectionBody}</div>` : selectionBody;
    this.detail.innerHTML = `
      <button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <div class="story-label">${esc(label)}</div>
      ${placeCard ? `<div class="place-head"><h3 tabindex="-1">${esc(t(name))}</h3>${headEmblems}${countryCard ? actionHtml : ''}</div>` : `<h3>${themeIcon(icon)}${esc(t(name))}</h3>`}
      ${banner ? `<p class="theme-filter-note place-banner">${esc(banner)}</p>` : ''}
      ${!placeCard && (srcs.length || species) ? srcLine(srcs, false) : ''}
      <div class="story">${lead ? `<p class="place-type">${esc(lead)}</p>` : ''}
      ${placeCard && caps.length ? placeCapitalHtml(caps) : ''}
      ${placeCard ? `<p class="place-state" data-place-state${state || stateJump ? '' : ' hidden'}>${esc(state)}${placeJumpHtml(stateJump)}</p>` : ''}
      ${countryCard ? '' : mapNoteHtml}
      ${emblemHtml}
      ${scopeMeta}${scopeStart}${bookSwitch}${countryCard ? countryIntro : introHtml}${historyHtml}
      ${bookBody}</div>`;
    this.detail.scrollTop = 0;
    this.setDetailOpen(true, ariaLabel);
    this.detail.querySelector('[data-close]').addEventListener('click', () => this.onSelect(null));
    this.detail.querySelector('[data-end-theme]')?.addEventListener('click', () => this.onEndTheme());
    const stateRow = this.detail.querySelector('[data-place-state]');
    if (stateRow) {
      stateRow._stateKey = `${state}|${stateJump ? `${stateJump.year}|${stateJump.time}|${stateJump.title}` : ''}`; // samma nyckel som setPlaceState, så att knappen inte byts vid första bildrutan
      stateRow.addEventListener('click', ev => { if (ev.target.closest('[data-place-jump]')) this.placeJump?.run(); });
    }
    const glossaryButton = this.detail.querySelector('[data-place-glossary]');
    glossaryButton?.addEventListener('click', () => onGlossary(glossaryButton));
    this.detail.querySelector('[data-selection-action]')?.addEventListener('click', () => action.run());
    this.detail.querySelector('[data-scope-start]')?.addEventListener('click', () => scope.onStart());
    this.detail.querySelector('[data-book-switch]')?.addEventListener('click', () => scope.book.onSwitch());
    this.detail.querySelector('[data-scope-lines]')?.addEventListener('click', () => scope.onToggleLines());
    for (const b of this.detail.querySelectorAll('[data-species]')) b.addEventListener('click', () => this.pickSpecies(species, b));
    this.detail.querySelector('[data-species-compare-open]')?.addEventListener('click', e => this.openSpeciesCompare(species, e.currentTarget));
    const placeEvents = this.detail.querySelector('.place-event-list');
    placeEvents?.addEventListener('toggle', () => {
      placeEvents.querySelector('summary').setAttribute('aria-expanded', String(placeEvents.open));
      if (placeId) (this._placeEventsOpen ??= new Map()).set(placeId, placeEvents.open);
    });
    for (const b of this.detail.querySelectorAll('[data-theme-event]')) b.addEventListener('click', () => scope?.book ? scope.book.onEvent(b.dataset.themeEvent) : onEvent ? onEvent(b.dataset.themeEvent) : this.onThemeEvent?.(b.dataset.themeEvent));
    for (const b of this.detail.querySelectorAll('[data-place-empire]')) b.addEventListener('click', () => empires.rows[+b.dataset.placeEmpire].run());
    // Platskortet tar fokus på rubriken (#1260): skärmläsaren läser namnet, och Tab går vidare till Stäng och knapparna.
    // Övriga kort har fokus på Stäng som förut (#246)
    if (focus) (placeCard ? this.detail.querySelector('h3') : this.detail.querySelector('[data-close]')).focus({ preventScroll: true });
  }

  /**
   * En artbricka i artstemat (#3722) trycks: brickan blir intryckt (aria-pressed, en i taget), och kortet under visar arten; trycks samma
   * bricka igen döljs kortet. Kortet är ett första steg (namn, fyndets tid och plats, och en knapp till fyndets år); artkortet med fynd,
   * datering och källor kom i #3723; jämförelsetabellen kommer i #3724.
   */
  pickSpecies(species, button) {
    const box = this.detail.querySelector('[data-species-card]');
    if (!box) return;
    const on = button.getAttribute('aria-pressed') !== 'true';
    for (const b of this.detail.querySelectorAll('[data-species]')) b.setAttribute('aria-pressed', String(b === button && on));
    box.hidden = !on;
    if (!on) { box.textContent = ''; return; }
    const r = species.rows.find(x => x.id === button.dataset.species);
    const srcs = (r.sources ?? []).map(id => this.srcById?.[id]).filter(Boolean);
    const note = r.note ? `<aside class="species-note"><strong${langAttr(r.note.title)}>${esc(t(r.note.title))}</strong> <span${langAttr(r.note.text)}>${esc(t(r.note.text))}</span></aside>` : '';
    const interpId = `species-interp-${r.id}`;
    // Standardtexten står direkt under tolkningen, före bildtexten (beslut 2026-12-15)
    const standard = `<p class="species-interp-caption">${esc(ui('theme.species.interpStandard'))}</p>`;
    // Artkortet (#3723): fossilbild först (platshållare tills en riktig bild finns), sedan fyndplats, fynd och datering, källor, och
    // sist tolkningen av utseendet bakom en knapp (beslut 2026-12-15, punkt 5): etikett, streckad ram och standardtexten direkt under bilden.
    box.innerHTML = `<h4 class="species-card-name"${langAttr(r.name)}>${esc(t(r.name))}</h4>
      <figure class="species-fossil">${r.image?.file ? speciesFigureHtml(r.image, this.srcById) : `<div class="species-fossil-empty">${speciesMark(r.marker, r.color, 28)}<span>${esc(ui('theme.species.fossilEmpty'))}</span></div>`}</figure>
      <p class="species-card-when">${esc(ui('theme.species.when', { span: r.span }))}${r.before ? `<br><span class="scale-note">${esc(ui('theme.beforeScale'))}</span>` : ''}</p>
      <p class="species-card-place"${langAttr(r.place)}>${esc(t(r.place))}</p>
      <dl class="species-facts"><dt>${esc(ui('theme.species.find'))}</dt><dd${langAttr(r.find)}>${esc(t(r.find))}</dd>
        <dt>${esc(ui('theme.species.dating'))}</dt><dd${langAttr(r.dating)}>${esc(t(r.dating))}</dd></dl>
      ${note}
      ${srcLine(srcs, false)}
      <button type="button" class="chip-btn species-interp-btn" data-species-interp aria-expanded="false" aria-controls="${esc(interpId)}">${esc(ui('theme.species.showInterp'))}</button>
      <div class="species-interp" id="${esc(interpId)}" hidden>
        <div class="species-interp-frame"><span class="species-interp-label">${esc(ui('theme.species.interpLabel'))}</span>${r.interpretation?.file ? speciesFigureHtml(r.interpretation, this.srcById, standard) : `<p>${esc(ui('theme.species.interpEmpty'))}</p>${standard}`}</div>
      </div>
      <button type="button" class="chip-btn species-go" data-species-year>${esc(ui(r.before ? 'theme.species.goStart' : 'theme.species.goYear', { year: formatYear(r.year) }))}</button>`;
    const interpBtn = box.querySelector('[data-species-interp]'), interp = box.querySelector('.species-interp');
    interpBtn.addEventListener('click', () => {
      const open = interp.hidden;
      interp.hidden = !open;
      interpBtn.setAttribute('aria-expanded', String(open));
      interpBtn.textContent = ui(open ? 'theme.species.hideInterp' : 'theme.species.showInterp');
    });
    box.querySelector('[data-species-year]').addEventListener('click', () => species.onYear(r));
  }

  /** Arttabellen är en undervy i samma temakort. Valen lever så länge kortets DOM finns. */
  openSpeciesCompare(species, opener) {
    const box = this.detail.querySelector('[data-species-compare]');
    const list = this.detail.querySelector('[data-species-list]');
    if (!box || !list || !species.axis) return;
    if (!box.hasChildNodes()) {
      species.compareIds = new Set(species.rows.slice(0, 2).map(s => s.id));
      box.innerHTML = `<button type="button" class="link-btn species-compare-back" data-species-compare-back>${esc(ui('speciesCompare.back'))}</button>
        <h4 class="species-title">${esc(ui('theme.species.list'))}</h4>
        <p id="species-compare-hint">${esc(ui('speciesCompare.hint'))}</p>
        <div class="species-compare-choices" role="group" aria-describedby="species-compare-hint" aria-label="${esc(ui('speciesCompare.choose'))}">${species.rows.map(s => `<button type="button" class="species-compare-choice" data-species-choice="${esc(s.id)}" aria-pressed="false" aria-controls="species-compare-scroll">${speciesMark(s.marker, s.color)}<span${langAttr(s.name)}>${esc(t(s.name))}</span></button>`).join('')}</div>
        <p class="species-compare-status" data-species-compare-status role="status" aria-live="polite"></p>
        <p class="species-compare-axis">${esc(ui('speciesCompare.axis', { from: formatYear(species.axis.from), to: formatYear(species.axis.to) }))}</p>
        <p class="species-compare-scroll-hint">${esc(ui('speciesCompare.scroll'))}</p>
        <div id="species-compare-scroll" class="species-compare-scroll" data-species-compare-scroll tabindex="0" role="region" aria-labelledby="species-compare-caption"></div>
        <div data-species-compare-key></div>`;
      box.querySelector('[data-species-compare-back]').addEventListener('click', () => {
        box.hidden = true; list.hidden = false;
        opener.setAttribute('aria-expanded', 'false');
        opener.focus();
      });
      for (const button of box.querySelectorAll('[data-species-choice]')) button.addEventListener('click', () => {
        const ids = species.compareIds, id = button.dataset.speciesChoice;
        if ((ids.has(id) && ids.size === 2) || (!ids.has(id) && ids.size === 4)) {
          box.querySelector('[data-species-compare-status]').textContent = ui('speciesCompare.hint');
          return;
        }
        if (ids.has(id)) ids.delete(id); else ids.add(id);
        this.updateSpeciesCompare(species, box);
      });
    }
    list.hidden = true; box.hidden = false;
    opener.setAttribute('aria-expanded', 'true');
    this.updateSpeciesCompare(species, box);
    box.querySelector('[data-species-compare-back]').focus();
  }

  updateSpeciesCompare(species, box) {
    const ids = species.compareIds;
    for (const button of box.querySelectorAll('[data-species-choice]')) {
      const on = ids.has(button.dataset.speciesChoice);
      button.setAttribute('aria-pressed', String(on));
      // aria-disabled behåller knappen i tabbordningen och fokus efter en ändring vid gränsen.
      button.setAttribute('aria-disabled', String(on ? ids.size === 2 : ids.size === 4));
    }
    box.querySelector('[data-species-compare-status]').textContent = ui('speciesCompare.selected', { n: ids.size });
    box.querySelector('[data-species-compare-scroll]').innerHTML = speciesComparisonHtml(species.rows.filter(s => ids.has(s.id)), species.axis, this.srcById, species.reference ?? null);
    box.querySelector('[data-species-compare-key]').innerHTML = speciesShapeKeyHtml(species.reference ?? null, this.srcById);
  }

  /** Raderna "Det här ingår" i temakortet (#3465) ritas om efter ett val (växeln för linjerna eller lagret), utan att kortet ritas om och utan att fokus flyttas. */
  setSelectionScope({ text, start, lines }) {
    const box = this.detail;
    if (!box.querySelector('[data-scope-text]')) return;
    const set = (sel, value) => { const el = box.querySelector(sel); if (el && el.textContent !== value) el.textContent = value; };
    set('[data-scope-text]', text);
    set('[data-scope-start]', start.text);
    const layers = box.querySelector('[data-scope-layers]');
    if (layers) layers.hidden = !lines;
    if (lines) { set('[data-scope-lines]', lines.text); set('[data-scope-note]', lines.note); }
  }

  /**
   * Tillståndsraden i platskortet (#1260): året som visas ändras, och raden följer med utan att kortet ritas om. Texten sparas också på
   * panelen, så att ett kort som öppnas senare börjar med raden för det aktuella året. Tom text döljer raden.
   */
  setPlaceState(text, jump = null) {
    this.placeState = text || '';
    this.placeJump = jump;
    const el = this.detail.querySelector('[data-place-state]');
    if (!el) return;
    // Knappen Hoppa till (#4363, T-16) hör till raden och byts bara när målet ändras, så att fokus på den inte tappas vid varje bildruta under uppspelning
    const key = `${this.placeState}|${jump ? `${jump.year}|${jump.time}|${jump.title}` : ''}`;
    if (el._stateKey !== key) {
      el.innerHTML = `${esc(this.placeState)}${placeJumpHtml(jump)}`;
      el._stateKey = key;
    }
    el.hidden = !this.placeState && !jump;
  }

  /** Knappen "Rapportera faktafel" skickar bara objektets typ och id till formuläret. */
  bindReport(year) {
    this.detail.querySelector('[data-foot-sources]')?.addEventListener('click', ev => this.onAboutSources(ev.currentTarget));
    this.detail.querySelector('[data-report-type]')?.addEventListener('click', ev => {
      const b = ev.currentTarget;
      this.onReport?.({ type: b.dataset.reportType, id: b.dataset.reportId, label: b.dataset.reportLabel, year }, b);
    });
  }

  /** Länkarna mellan krig och riken (#76): ett rike öppnar rikets faktaruta (med data-follow, #72: börjar följa riket), ett krig följs i fokusläget. */
  bindLinks() {
    for (const b of this.detail.querySelectorAll('[data-empire]')) b.addEventListener('click', () => this.onEmpire(b.dataset.empire, 'follow' in b.dataset));
    for (const b of this.detail.querySelectorAll('[data-follow-war]')) b.addEventListener('click', () => this.onFocus(b.dataset.followWar));
  }

  /**
   * Faktaruta om en religion (#90): vad det är, när och var den uppstod, grundare,
   * helig skrift och antal troende, med nyckelår som hoppar i tiden. Allt står i
   * religionens facts i religions.json. origin är händelsen där religionen uppstod,
   * som också är punkten på globen.
   */
  showReligion(r, origin, report = null, year = null, { related = [], onReligion = null } = {}) {
    this.showFacts({ kind: 'religion', name: t(r.name), color: r.color, symbol: symbolImg(r, 'rel-sym rel-sym-h'), facts: r.facts, origin,
      milestonesTitle: t(r.facts.milestonesTitle) || ui('facts.stateReligion'), report, year, related, onReligion });
  }

  /** Minimalt kort för ett kartlagt rike utan faktaruta: bara namn, kartans år och källförklaring. */
  showEmpireBoundaryCard(opts) {
    const { name, color, span, focus = false, capitalNow = [], capitalUnknown = null } = opts;
    const hadFocus = this.detail.contains(document.activeElement);
    // Huvudstäderna (#3436): ett rike utan faktaruta kan ha huvudstäder eller "huvudstad okänd"; källorna står under dem
    const capSrcIds = [...new Set([...capitalNow.flatMap(c => c.sources), ...(capitalUnknown?.sources ?? [])])];
    this.selectedId = null;
    this.shown = null;
    const pending = capSrcIds.length ? this._whenLoaded(needDetails([]), () => this.showEmpireBoundaryCard({ ...opts, focus: false })) : false;
    const capSrcs = capSrcIds.map(id => this.srcById?.[id]).filter(Boolean);
    const caps = `${capitalNow.length ? capitalNowHtml(capitalNow) : ''}${capitalUnknown ? capitalUnknownHtml(capitalUnknown) : ''}`;
    this.curve = this.curveArgs = null;
    delete this.detail.dataset.eventId;
    delete this.detail.dataset.facts;
    delete this.detail.dataset.style;
    this.detail.className = 'detail detail-card';
    this.detail.innerHTML = `<button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <div class="story-label"><span class="swatch" style="background:${esc(color)}"></span>${esc(ui('facts.kind.empire'))}</div>
      <h3>${esc(name)}</h3>
      <p class="facts-year">${esc(ui('empire.mapData', { span }))}</p>
      <p class="detail-note">${esc(ui('empire.approxBoundary'))}</p>
      ${caps ? `${caps}${srcLine(capSrcs, pending)}` : ''}
      <button type="button" class="link-btn empire-about-sources">${esc(ui('empire.aboutSources'))}</button>`;
    this.setDetailOpen(true);
    this.detail.scrollTop = 0;
    const close = this.detail.querySelector('[data-close]');
    close.addEventListener('click', () => this.onSelect(null));
    this.detail.querySelector('.empire-about-sources').addEventListener('click', e => this.onAboutSources(e.currentTarget));
    if (hadFocus || focus) close.focus({ preventScroll: true });
  }

  /**
   * Faktaruta med samma format för religioner (#90) och riken (#170): sammanfattning,
   * rader med rubrik och text, nyckelår som hoppar i tiden, källor och granskningsstatus.
   * origin = händelsen där religionen uppstod (länkas i rutan). place = { start, _lat, _lon }
   * som bestämmer rutans ram efter tidsålder, om det inte finns någon origin.
   * mapNote = förklaring om var kartans gränser kommer ifrån (riken: Cliopatria).
   * lineage = ett försvunnet lands vanished (#72) och groups (alla riken): när det bildades och upplöstes,
   * föregångare och vad det blev. Efterträdare som finns som riken är knappar som börjar följa det riket.
   */
  showFacts(opts) {
    const { kind, kindWord = null, name, color, symbol = '', symbolKind = null, facts: f, origin = null, place = origin, milestonesTitle = ui('facts.milestones'), mapNote = '', curveId = '', wars = [], lineage = null, capitalPoint = null, capitalNow = [], capitalUnknown = null, empireMap = false, empireId = null, year = null, places = [], factsKey = '', focusCard = false, related = [], onReligion = null } = opts;
    const fall = empireId ? this.empireTourFor?.(empireId) : null; // rikets fall som tur (#499)
    // Rikets krig (#76): krig som anger riket i empires, i tidsordning; bara de som syns enligt granskningsstatusen
    const shownWars = wars.filter(w => isVisibleReview(w.review));
    // Ritas rutan om när källorna har kommit, ritas ytkurvan (#77) in igen om den hann komma före
    const pending = this._whenLoaded(needDetails([]), () => {
      const c = this.curveArgs;
      this.showFacts(opts);
      if (c && c[0] === curveId) this.setCurve(...c);
    });
    this.curveArgs = null;
    // kind: 'empire', 'vanished' (försvunnet land), 'area' (område som inte är en stat, #1300), 'capitalPoint' (stat utan känd
    // gräns, #2930) eller 'religion'; namnet som visas står i facts.kind.<kind>, för ett område följt av typordet (kindWord)
    const subj = kind === 'empire' ? 'Riket' : kind === 'vanished' ? 'Landet' : kind === 'area' ? 'Området' : kind === 'capitalPoint' ? 'Staten' : 'Religionen';
    const srcs = [...new Set([...(f.sources ?? []), ...(f.milestones ?? []).flatMap(m => m.sources ?? []), ...(lineage?.sources ?? []), ...(capitalPoint?.sources ?? []), ...capitalNow.flatMap(c => c.sources), ...(capitalUnknown?.sources ?? []), ...related.flatMap(x => x.sources)])]
      .map(id => this.srcById[id]).filter(Boolean);
    // Riken har ofta mer fördjupning än ryms i det mobila arket. Sammanfattningen
    // står därför alltid först, medan utveckling och kartans underlag öppnas vid behov (#359).
    const isEmpire = kind === 'empire' || kind === 'vanished' || kind === 'area' || kind === 'capitalPoint';
    // Dagens länder (#1955): länder vars kort nämner riket, med årtalen ur landskortet; knappen följer landet, utom i lektionsläget
    const placesHtml = places.length ? `<div class="war-list empire-places" id="empire-places"><h4 tabindex="-1">${esc(ui('facts.places'))}</h4><ul>${places.map(p =>
      `<li>${this.onFollowPlace && !this.followLocked?.() ? `<button type="button" class="link-btn" data-follow-place="${esc(p.id)}" aria-label="${esc(ui('facts.followPlaceLabel', { name: p.name }))}">${iconSvg('play')}${esc(p.name)}</button>` : esc(p.name)} <span class="meta">${esc(p.years)}</span></li>`).join('')}</ul><p class="meta empire-places-note">${esc(ui('facts.placesNote'))}</p></div>` : '';
    const overview = `${lineage ? lineageHtml(lineage, this.onFollowPlace && !this.followLocked?.()) : ''}${capitalPoint ? capitalPointHtml(capitalPoint) : ''}${capitalNow.length ? capitalNowHtml(capitalNow) : ''}${capitalUnknown ? capitalUnknownHtml(capitalUnknown) : ''}
      <dl class="religion-facts">${(f.items ?? []).map(it => `<dt>${esc(t(it.label))}</dt><dd>${esc(t(it.text))}</dd>`).join('')}</dl>${placesHtml}`;
    // Ett land med bara gräns och en not (kartan före fakta, #644) har inget att visa under Kortfattat
    const hasOverview = !!(lineage || capitalPoint || capitalNow.length || capitalUnknown || f.items?.length || places.length);
    const development = `${curveId ? `<figure class="area-curve" data-curve="${esc(curveId)}" hidden></figure>` : ''}
      ${f.milestones?.length ? `<div class="war-list"><h4>${esc(milestonesTitle)}</h4><ol>${f.milestones.map(m =>
        `<li><button type="button" class="link-btn" data-year="${Number(m.year)}">${esc(t(m.label) || formatYear(m.year))}</button> ${m.title ? `<b>${esc(t(m.title))}.</b> ` : ''}${esc(t(m.text))}${m.mapNote ? ` <span class="ms-map">${esc(ui('facts.aboutMapInline'))} ${esc(t(m.mapNote))}</span>` : ''}</li>`).join('')}</ol></div>` : ''}
      ${shownWars.length ? `<div class="war-list empire-wars"><h4>${esc(ui('facts.wars'))}</h4><ol>${shownWars.map(w =>
        `<li><span class="meta">${esc(formatEventTime(w))}</span> <button type="button" class="link-btn" data-follow-war="${esc(w.id)}" title="${esc(ui('facts.followWar'))}">${iconSvg('play')}${esc(t(w.title))}</button></li>`).join('')}</ol></div>` : ''}`;
    const empireMapKey = empireMap ? [this.empireLegend.softEdge, this.empireLegend.influence].filter(Boolean).map(text => `<p class="map-key">${esc(text)}</p>`).join('') : '';
    const report = opts.report ?? null;
    const sourcesAndMap = `${mapNote ? `<aside class="detail-note"><h4>${esc(ui('facts.aboutMap'))}</h4><p>${esc(mapNote)}</p>${empireMapKey}</aside>` : ''}
      ${srcLine(srcs, pending)}
      ${pending ? '' : howWeKnowRow(srcs, f.review, f.note?.kind === 'disagreement', this.howTour?.())}
      <div class="detail-actions">${reviewRow(f.review, subj)}${this.onReport && report && !isEmpire ? reportBtn(report) : ''}</div>`;
    // Ett riks Källor och karta är ett hopfällt avsnitt: Rapportera faktafel står under det, som i händelsekortet (#3405)
    const reportBelow = isEmpire && this.onReport && report ? reportRow(reportBtn(report)) : '';
    const body = isEmpire ? `
      ${hasOverview ? `<details class="facts-section" open><summary>${esc(ui('facts.overview'))}</summary>${overview}</details>` : ''}
      ${development ? `<details class="facts-section"><summary>${esc(ui('facts.development'))}</summary>${development}</details>` : ''}
      <details class="facts-section"${hasOverview ? '' : ' open'}><summary>${esc(ui('facts.sourcesMap'))}</summary>${sourcesAndMap}</details>${reportBelow}` : `
      ${overview}
      ${related.length ? relatedHtml(related) : ''}
      ${origin ? `<p class="war-link">${symbol ? ui('facts.originSymbol', { symbol: symbol.replace('rel-sym-h', 'rel-sym-in') }) : esc(ui('facts.origin'))} <button type="button" class="link-btn" data-goto="${esc(origin.id)}">${esc(t(origin.title))}</button> <span class="meta">${esc(formatEventTime(origin))} · ${esc(t(origin.place))}</span></p>` : ''}
      ${development}
      ${sourcesAndMap}`;
    this.selectedId = origin?.id ?? null;
    this.curve = null;
    this.detail.className = `detail detail-card${place ? ` frame-${styleFor(place, this.styles).frame}` : ''}${f.image ? ' facts-image' : ''}`;
    delete this.detail.dataset.style;
    // Ritas rutan om (källorna kom, #1448) medan tangentbordsfokus låg i den, hamnar fokus på krysset igen i stället för på body
    const hadFocus = typeof document !== 'undefined' && this.detail.contains(document.activeElement);
    this.detail.innerHTML = `
      <button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      <div class="story-label"><span class="swatch${kind === 'capitalPoint' ? ' swatch-rhombus' : ''}" style="background:${esc(color)}"></span>${esc([ui(`facts.kind.${kind}`), kindWord].filter(Boolean).join(' · '))}</div>
      <h3>${symbol}${esc(name)}</h3>
      ${f.image ? figure({ image: f.image }, this.srcById) : '' /* religionens bild överst (#5615), valfri */}
      ${Number.isFinite(year) ? `<p class="facts-year">${esc(ui('facts.yearAt', { year: formatYear(year) }))}</p>` : ''}
      ${symbol && symbolKind && symbolKind !== 'symbol' ? `<p class="symbol-kind" data-symbol-kind="${esc(symbolKind)}">${esc(ui(`facts.symbolKind.${symbolKind}`))}</p>` : ''}
      ${capitalPoint ? `<p class="capital-point-noborder" data-no-border style="--state:${esc(color)}">${esc(ui('facts.capitalPoint.noBorder'))}</p>` : ''}
      ${paras(t(f.summary))}
      ${fall ? `<button type="button" class="story-tour" data-tour="${esc(fall.id)}">${esc(fall.label)}</button>` : ''}
      ${isEmpire && places.length ? `<p class="places-jump"><button type="button" class="link-btn" data-jump-places aria-controls="empire-places">${esc(ui('facts.placesJump', { n: places.length }))} <span aria-hidden="true">↓</span></button></p>` : ''}
      ${body}`;
    this.setDetailOpen(true);
    if (factsKey) this.detail.dataset.facts = factsKey; else delete this.detail.dataset.facts;
    this.detail.scrollTop = 0; // efter hidden, annars behåller kortet förra läget
    this.detail.querySelector('[data-close]').addEventListener('click', () => this.onSelect(null));
    // Besläktat (#5603): knappen öppnar den andra religionens faktaruta, och fokus följer med till dess kryss
    for (const b of this.detail.querySelectorAll('[data-related-religion]')) b.addEventListener('click', () => { if (onReligion?.(b.dataset.relatedReligion)) this.detail.querySelector('[data-close]')?.focus(); });
    // Pilot (#2770, ur #2158): raden högst upp hoppar till Dagens länder, som annars ligger flera skärmhöjder ner. Avsnittet fälls ut om det är hopfällt.
    this.detail.querySelector('[data-jump-places]')?.addEventListener('click', () => {
      const box = this.detail.querySelector('#empire-places');
      box?.closest('details')?.setAttribute('open', '');
      box?.scrollIntoView({ block: 'start', behavior: lugnRorelse() ? 'auto' : 'smooth' });
      box?.querySelector('h4')?.focus({ preventScroll: true });
    });
    for (const b of this.detail.querySelectorAll('[data-follow-place]')) b.addEventListener('click', () => this.onFollowPlace?.(b.dataset.followPlace));
    // Släktträdet (#3782, beslut 2026-12-15-slaktrad-alternativ-b): ett eget ark; knappen finns bara när riket har föregångare eller efterföljare
    this.detail.querySelector('[data-lineage-tree]')?.addEventListener('click', ev => this.onLineageTree?.({ name, group: empireId, lineage, opener: ev.currentTarget }));
    for (const b of this.detail.querySelectorAll('[data-goto]')) b.addEventListener('click', () => this.onSelect(b.dataset.goto));
    for (const b of this.detail.querySelectorAll('[data-year]')) b.addEventListener('click', () => this.onYear(Number(b.dataset.year)));
    this.bindLinks();
    this.bindReviewInfo();
    if (report) this.bindReport(report.year);
    this.detail.querySelector('[data-tour]')?.addEventListener('click', ev => this.onTour?.(ev.currentTarget.dataset.tour, ev.currentTarget));
    if (hadFocus || focusCard) this.detail.querySelector('[data-close]').focus({ preventScroll: true });
  }

  /**
   * Rikets yta över tid (#77), när rikets fil har laddats. Fylls i rutan om den fortfarande visar samma rike.
   * Markören följer året via setCurveYear().
   */
  setCurve(id, polities, { from, to, color }, year) {
    this.curveArgs = [id, polities, { from, to, color }, year];
    const fig = this.detail.querySelector(`.area-curve[data-curve="${CSS.escape(id)}"]`);
    const curve = fig && buildAreaCurve(polities, { from, to, color });
    if (!curve) return;
    fig.innerHTML = curve.html; fig.hidden = false;
    this.curve = { fig, curve };
    this.setCurveYear(year);
  }
  setCurveYear(year) {
    if (this.curve?.fig.isConnected) this.curve.curve.setYear(this.curve.fig, year);
  }

  /** Året nu (anropas av refresh() i js/controllers/render.js): märker ett öppet händelsekort som inte längre hör till året (#3413). */
  setDetailYear(year) {
    this.yearNow = year;
    this.syncYearNote();
    syncPerspectives(this.detail, year);
  }
  syncYearNote() {
    const note = this.detail.querySelector?.('[data-year-note]'), e = this.detailEvent;
    if (!note || !e || this.detail.dataset?.eventId !== e.id) return; // ett annat slags kort (rike, religion) har ingen rad
    const text = detailYearNote(e, this.detailYear0, this.yearNow);
    if (note.textContent !== text) note.textContent = text;
    note.hidden = !text;
  }

  /**
   * (i)-knappen vid granskningsstatusen (#310): fäller ut och in förklaringen. Escape stänger först förklaringen
   * och lämnar fokus på knappen; faktarutan stängs först vid nästa Escape.
   */
  bindReviewInfo() {
    const btn = this.detail.querySelector('[data-review-info]'), box = this.detail.querySelector('#review-help');
    if (!btn || !box) return;
    const set = open => { box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(box.hidden));
    box.querySelector('[data-review-sources]').addEventListener('click', () => { set(false); this.onSources(btn); }); // (i) är knappen som öppnade Källor (#3522)
    this.detail.querySelector('.detail-actions').addEventListener('keydown', ev => {
      if (ev.key !== 'Escape' || box.hidden) return;
      ev.preventDefault(); ev.stopPropagation();
      set(false); btn.focus({ preventScroll: true });
    });
  }

  /** Knappen Spela ögonblick följer ögonblickets läge (#2605) utan att faktarutan ritas om och utan att fokus flyttas. */
  refreshMoment(e, m) {
    const b = this.detail.querySelector('[data-moment]');
    if (!b || this.detail.dataset.eventId !== e.id) return;
    const v = momentView(e, m);
    b.dataset.state = m.state;
    b.setAttribute('aria-label', v.label);
    if (v.disabled) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
    b.querySelector('.moment-btn-text').textContent = v.text;
    const hint = this.detail.querySelector('[data-moment-hint]');
    if (hint) hint.hidden = m.state !== 'still';
  }

  /**
   * Knappen Visa linjen på kartan (#3463) för varje linje som hör till händelsen via route.event. Linjerna laddas efter starten,
   * så main.js anropar den här igen när de har kommit; kortet ritas då inte om. Ingen linje ger en tom rad som göms i CSS.
   */
  fillRoutes(e = this.detailEvent) {
    const box = this.detail.querySelector('[data-routes]');
    if (!box || !e || this.detail.hidden || this.detail.dataset.eventId !== e.id) return;
    const list = this.routesFor?.(e) ?? [];
    box.innerHTML = list.map(route => `<button type="button" class="chip-btn route-btn" data-show-route="${esc(route.id)}" aria-label="${esc(ui('detail.showRouteLabel', { title: t(route.title) }))}"><span class="route-btn-icon" aria-hidden="true"></span>${esc(ui('detail.showRoute'))}</button>`).join('');
    for (const b of box.querySelectorAll('[data-show-route]')) b.addEventListener('click', () => this.onShowRoute?.(list.find(r => r.id === b.dataset.showRoute), b));
  }

  /** Spela-knappen i kapitelkortet (#5332) får ikon, text och läge (Spela, Pausa, Fortsätt, Spela igen) från Följ-fältets knapp, som äger uppspelningen. */
  syncBookNav() {
    const play = this.detail.querySelector('[data-book-nav="play"]'), source = document.getElementById('focus-action');
    if (!play || !source) return;
    play.innerHTML = source.innerHTML;
    play.dataset.action = source.dataset.action ?? 'play';
    play.setAttribute('aria-label', source.getAttribute('aria-label') ?? source.textContent.trim());
  }

  /** Kapitelkortets Föregående, Spela och Nästa (#5617): på telefon sist i kortet, där css/style.css håller fast dem i nederkanten,
      annars under kapitelraden. Raden flyttas i DOM, så att tangentbords- och läsordningen följer det som syns. */
  placeBookNav() {
    const nav = this.detail.querySelector('.theme-book-nav'), chapterRow = this.detail.querySelector('.theme-book-chapter');
    if (!nav || !chapterRow) return;
    let pin = !!this.phone?.matches;
    if (pin && this.detail.clientHeight) {
      const pad = getComputedStyle(this.detail);
      pin = this.detail.clientHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom) >= BOOK_NAV_MIN_ROOM;
    }
    nav.classList.toggle('is-pinned', pin);
    if (pin ? this.detail.lastElementChild === nav : chapterRow.nextElementSibling === nav) return;
    const focused = nav.contains(document.activeElement) ? document.activeElement : null;
    if (pin) this.detail.append(nav);
    else chapterRow.after(nav);
    focused?.focus({ preventScroll: true });
  }

  /** Faktarutan är ett eget kort (#112). show = false markerar händelsen utan att visa kortet. */
  /** Figuren som stilla bild i kortet (#5334): miniatyr vid rubriken, och som kortets bild när händelsen saknar egen. Hoppar över om kortet hunnit byta. */
  showFigureStill(e) {
    const box = this.detail, mark = this._figureStill = {};
    import('./figurbild.js').then(m => m.figurBild(e)).then(url => {
      if (!url || this._figureStill !== mark || !box.isConnected) return;
      const thumb = box.querySelector('[data-figur-thumb]'), still = box.querySelector('[data-figur-still]');
      if (thumb) {
        thumb.innerHTML = `<img src="${url}" alt="${esc(ui('detail.figThumbAlt', { title: t(e.title) }))}" width="40" height="30">`;
        thumb.hidden = false;
        box.querySelector('.detail-sym')?.remove();
      }
      if (still) {
        const img = Object.assign(document.createElement('img'), { src: url, alt: ui('detail.figStillAlt', { title: t(e.title) }), width: 800, height: 600 });
        still.prepend(img);
        still.querySelector('[data-figur-caption]').textContent = ui('detail.figStill');
        still.hidden = false;
      }
    });
  }

  showDetail(e, show = true) {
    this.selectedId = e?.id ?? null;
    if (!e || !show) { stopReadAloud(); this.shown = null; delete this.detail.dataset.eventId; this.setDetailOpen(false); return; }
    const chapter = this.themeChapterFor?.(e);
    const chapterLabel = chapter ? ui('theme.book.chapter', { n: chapter.n, total: chapter.total }) : '';
    const pending = this._whenLoaded(needDetails([e], { misconceptions: true }), () => this.showDetail(e, show)), loading = pending && !e._full;
    // Wikidata länkas till händelsens egen post
    const srcs = (e.sources ?? []).map(id => id === 'wikidata' && e.wikidata
      ? { id, title: `Wikidata ${e.wikidata}`, url: `https://www.wikidata.org/wiki/${e.wikidata}` }
      : this.srcById[id] && { ...this.srcById[id], id }).filter(Boolean);
    const evidence = evidenceView(e, srcs);
    // Kortets ram följer händelsens tidsålder, med eller utan bild (#129)
    const st = styleFor(e, this.styles);
    // En omritning för samma händelse (när detaljfilen har laddats) behåller öppna märkningar
    const same = this.detail.dataset.eventId === e.id;
    const keepChapterFocus = chapter && same && document.activeElement === this.detail.querySelector('h3');
    const keepBookNav = chapter ? document.activeElement?.closest?.('[data-book-nav]')?.dataset.bookNav : null; // Föregående, Spela och Nästa i kortet behåller tangentbordsfokus när kortet ritas om
    const keepOpen = same ? [...this.detail.querySelectorAll('details.tag-mark[open]')].map(d => d.dataset.tag) : [];
    const keepNames = same ? [...this.detail.querySelectorAll('[data-name][open]')].map(d => d.dataset.name) : []; // Namnspåret (#558)
    const focusName = same ? document.activeElement?.closest?.('[data-name]')?.dataset.name : undefined;
    // Noten och Om uppgifterna (#1571) står kvar öppna när samma händelse ritas om
    const noteOpen = same && !!this.detail.querySelector('details.detail-note[open]');
    const aboutOpen = same && !!this.detail.querySelector('details.detail-about[open]');
    if (!same) this.detailYear0 = this.yearNow; // en omritning av samma händelse (språk, laddad detaljfil) behåller året kortet öppnades vid (#3413)
    this.detailEvent = e;
    this.detail.dataset.eventId = e.id;
    this.detail.className = `detail detail-card frame-${st.frame}${chapter ? ' detail-theme-book' : ''}`;
    delete this.detail.dataset?.facts; // inget rikeskort längre: dess huvudstad syns inte (#3076)
    this.detail.dataset.style = st.variant?.id ?? st.style.id;
    if (chapter) this.detail.dataset.bookPage = 'chapter'; else delete this.detail.dataset.bookPage;
    // Rubrik och datumrad först, sedan bilden (#605), så att man ser vad händelsen heter utan att rulla.
    // Platsen står en gång, i datumraden; mobilens knapp "Visa på globen" har platsen i sitt namn (#607).
    // Datumraden får en kort markering när händelsen har raden Historisk osäkerhet (#606).
    const unc = uncertaintyRow(e, this.uncertainty, evidence.marker('uncertainty'));
    // Datumraden i två rader (#1792): rad 1 är datumet med en enda markering för det osäkra (och hur länge sedan, för djup tid), rad 2 platsen
    // (kort, klippt till två rader i CSS) och kategorin. Hela platstexten, skalnoten och Historisk osäkerhet ligger i raden Källor och osäkerhet.
    // "≈ 42 000 år sedan" räknas ur årtalet (i dag minus årtalet, avrundat till tusental), som reglagets text. Förklaringen av f.Kr. mot år sedan står som vanlig text i Källor och osäkerhet, inte som eget (i) (#2772, skiss A i #2158)
    // Med öppen start (edtf "../", som neandertalarna) är startåret bara tidslinjens kant och inte källans: då räknas
    // "år sedan" ur slutåret, samma år som datumraden visar ("till cirka 37 000 f.Kr."), #2156
    const agoYear = (e.edtf ?? '').startsWith('../') ? e.end : e.start;
    const agoN = inDeepTime({ start: agoYear }) ? groupDigits(Math.round((MAX_YEAR - agoYear) / 1000) * 1000) : '';
    const ago = agoN ? ui('detail.yearsAgoShort', { n: agoN }) : '';
    // En global händelse (#3386) har ingen plats: datumraden säger Hela jorden, och knappen Visa på globen finns inte
    const global = isGlobal(e), placeText = global ? ui('global.place') : t(e.place), placeLong = placeText.length > 70;
    const summaryText = t(e.summary);
    // Delarna slutar ofta på punkt ("f.Kr.", "cirka 2600 f.Kr."): ta bort den före skiljetecknet så att rösten inte läser "f.Kr.. Giza" (#2781)
    const speechText = [t(e.title), formatEventTime(e), placeText, summaryText].filter(Boolean).map(x => String(x).trim().replace(/(?<!\.)\.$/, '')).join('. ') + '.';
    const mark = unc ? (uncertaintyMark(e, 'date', this.uncertainty) || uncertaintyMark(e, 'place', this.uncertainty)) : '';
    const turning = loading ? '' : turningPointHtml(e, this.srcById, pending, !!this.youngReaders?.());
    this.detail.innerHTML = `
      <button type="button" class="detail-close" data-close aria-label="${esc(ui('common.close'))}">×</button>
      ${e.figure ? figureTop(e, this.srcById, evidence.marker('image')) : ''}
      ${chapter ? `<div class="theme-book-chapter"><span data-book-chapter>${esc(chapterLabel)}</span><button type="button" class="link-btn" data-book-contents>${esc(ui('theme.book.contents'))}</button></div>` : ''}
      ${chapter ? `<div class="theme-book-nav" role="group" aria-label="${esc(ui('theme.book.nav'))}">
        <button type="button" class="chip-btn" data-book-nav="prev" aria-label="${esc(ui('theme.book.prevLabel'))}"${chapter.n <= 1 ? ' aria-disabled="true"' : ''}>${esc(ui('focus.prevShort'))}</button>
        <button type="button" class="chip-btn focus-action" data-book-nav="play"></button>
        <button type="button" class="chip-btn" data-book-nav="next" aria-label="${esc(ui('theme.book.nextLabel'))}"${chapter.n >= chapter.total ? ' aria-disabled="true"' : ''}>${esc(ui('focus.nextShort'))}</button>
      </div>` : ''}
      <h3${chapter ? ' tabindex="-1"' : ''}${langAttr(e.title)}>${e.image ? '' : symbolMark(e)}${e.figure ? `<span class="detail-figthumb" data-figur-thumb hidden></span>` : ''}${esc(t(e.title))}</h3>
      <p class="detail-year-note" data-year-note hidden></p>
      <div class="meta meta-when">${esc(formatEventTime(e))}${evidence.marker('date')}${mark}${ago ? ` · <span class="meta-ago">${esc(ago)}</span>` : ''}</div>
      ${loading ? '' : `<button type="button" class="link-btn detail-source-row" data-source-row>${esc(String(ui('detail.aboutData')[srcs.length === 1 ? 0 : 1]).replace('{n}', srcs.length))} · ${esc(eventReviewText(e))}</button>`}
      <div class="meta meta-where"><span class="meta-place"><svg class="icon meta-pin" aria-hidden="true" focusable="false"><use href="#i-lander"/></svg>${esc(placeLine(placeText))}</span>${evidence.marker('location')}<span class="sr-only"> · </span><span class="meta-cat">${esc(t(CAT[e.category]?.name))}</span></div>
      ${figurNot(e)}
      ${tagMarks(e, this.tags)}
      ${this.onShowPlace && !global ? `<button type="button" class="place-row" data-show-place aria-label="${esc(ui('detail.showPlaceLabel', { place: t(e.place) }))}"><span class="place-pin" aria-hidden="true"></span><span class="place-go">${esc(ui('detail.showPlace'))}</span></button>` : ''}
      ${turningJumpHtml(turning)}
      ${(() => {
        // Spela ögonblick (#2605) och Visa på månen (#1527) delar en rad, högt i kortet så att den syns utan rullning (UX-granskningen, #2605), och så att de två knapparna aldrig ligger över varandra (apollo-11 har båda)
        const moment = this.momentFor?.(e) ? momentButton(e, this.momentFor(e)) : '', spaceItem = this.moonFor?.(e), body = spaceItem?.body, // månen eller Mars (#3738): knappens text följer himlakroppen
          moon = spaceItem
            ? `<button type="button" class="chip-btn moon-btn" data-moon aria-label="${esc(ui(spaceKey('space.showLabel', body), { title: t(e.title) }))}"><span class="moon-btn-icon" aria-hidden="true"></span>${esc(ui(spaceKey('space.show', body)))}</button>` : '';
        return moment || moon ? `<div class="detail-chips">${moment}${moon}</div>${moment ? momentHint(this.momentFor(e)) : ''}` : '';
      })()}
      <div class="detail-chips detail-routes" data-routes></div>
      ${e.figure ? '' : figure(e, this.srcById, evidence.marker('image'))}
      ${loading ? loadingHtml() : paras(summaryText, evidence.marker('summary'), langAttr(e.summary))}
      ${loading ? '' : sourceLine(srcs)}
      ${loading ? '' : figureNoteHtml(e)}
      ${loading ? '' : `<button type="button" class="chip-btn detail-speech" data-read-aloud data-speaking="false" hidden>${esc(ui('detail.readAloud'))}</button>`}
      ${loading ? '' : '<span class="detail-speech-status" data-read-aloud-status role="status" aria-live="polite"></span>'}
      ${loading ? '' : (this.humorFor?.(e) ?? '')}
      ${loading ? '' : perspectivesHtml(e, this.srcById, pending, !!this.youngReaders?.())}
      ${e.note ? `<details class="detail-note"${noteOpen ? ' open' : ''}><summary>${esc(t(e.note.title))}</summary><p>${esc(t(e.note.text))}</p></details>` : ''}
      ${turning}
      ${loading || !isProva('foljder') ? '' : ledToHtml(e, this.byId, this.srcById, pending, !!this.youngReaders?.())}
      ${loading ? '' : mythsHtml(misconceptionsFor(e.id), this.srcById, pending, !!this.youngReaders?.())}
      ${loading ? '' : (this.musicFor?.(e) ?? '')}
      ${loading ? '' : audioHtml(e, this.srcById, pending)}
      ${loading ? '' : watchHtml(e)}
      ${e._war ? `<p class="war-link">${esc(ui('detail.partOf'))} <button type="button" class="link-btn" data-goto="${esc(e._war.id)}">${esc(t(e._war.title))}</button></p>` : ''}
      ${e.kind === 'war' ? `<button type="button" class="chip-btn focus-btn" data-focus="${esc(e.id)}">${iconSvg('play')}${esc(ui('detail.followWar'))}</button>` : ''}
      ${e._battles?.length ? `<div class="war-list"><h4>${esc(ui('detail.battles'))}</h4><ol>${e._battles.map(b =>
        `<li><button type="button" class="link-btn" data-goto="${esc(b.id)}">${esc(t(b.title))}</button> <span class="meta">${esc(formatEventTime(b))}</span></li>`).join('')}</ol></div>` : ''}
      ${empireList(e._empires ?? e._war?._empires)}
      ${(() => { const h = this.huntFor?.(e); return h ? `<button type="button" class="chip-btn hunt-add" data-hunt${h.disabled ? ' disabled' : ''}>${esc(h.label)}</button>` : ''; })()}
      ${loading ? '' : `<details class="detail-about"${aboutOpen ? ' open' : ''}><summary>${esc(String(ui('detail.aboutData')[srcs.length === 1 ? 0 : 1]).replace('{n}', srcs.length))} · ${esc(eventReviewText(e))}</summary>
        ${unc}
        ${placeLong ? `<p class="detail-place-full"><b>${esc(ui('place.label'))}:</b> ${esc(placeText)}</p>` : ''}
        ${ago ? `<p class="scale-note ago-explain" id="detail-ago-help">${esc(ui('detail.yearsAgo', { year: formatYear(agoYear), n: agoN }))}</p>` : ''}
        ${ago ? `<p class="scale-note" data-metre-row>${esc(metreRow(agoYear))}</p>` : ''}
        ${ago ? `<p class="scale-note" data-deep-ages>${esc(ui('detail.deepAges'))}</p>${this.canOpenTeacher?.() ? `<button type="button" class="link-btn" data-deep-ages-more aria-controls="teacher">${esc(ui('detail.deepAgesMore'))}</button>` : ''}` : ''}
        ${beforeTimelineStart(e) ? `<p class="scale-note">${esc(ui('detail.beforeScale', { year: formatYear(MIN_YEAR) }))}</p>` : ''}
        ${evidence.sources || srcLine(srcs, pending)}
        ${pending ? '' : howWeKnowRow(srcs, e.review, sourcesDisagree(e), this.howTour?.())}
        <div class="detail-actions">
          ${reviewRow(e.review, 'Händelsen', reviewDiffers(e))}
          ${loading ? '' : `<button type="button" class="link-btn" data-citation>${esc(ui('citation.copy'))}</button><span data-citation-status role="status" aria-live="polite"></span>`}
        </div>
      </details>`}
      ${this.onReport ? reportRow(reportBtn({ type: 'event', id: e.id, label: t(e.title) })) : ''}`;
    if (e.figure) this.showFigureStill(e);
    this.placeBookNav();
    // Källraden direkt under datumet (#5074, fas 2 nr 5): samma ord och samma status som raden Källor och osäkerhet längre ned, som öppnas och rullas fram (ingen DOM flyttas)
    this.detail.querySelector('[data-source-row]')?.addEventListener('click', () => {
      const about = this.detail.querySelector('details.detail-about');
      if (!about) return;
      about.setAttribute('open', '');
      about.scrollIntoView?.({ block: 'nearest' });
      about.querySelector('summary')?.focus({ preventScroll: true });
    });
    // En källhänvisning [n] i texten pekar på en rad i Om uppgifterna: öppna avsnittet först, så att länken har något att hoppa till
    for (const a of this.detail.querySelectorAll('.evidence-ref a')) a.addEventListener('click', () => { this.detail.querySelector('details.detail-about')?.setAttribute('open', ''); });
    for (const name of keepNames) this.detail.querySelector(`[data-name="${name}"]`)?.setAttribute('open', '');
    const refocusName = () => { if (focusName !== undefined) this.detail.querySelector(`[data-name="${focusName}"] > summary`)?.focus({ preventScroll: true }); };
    for (const tag of keepOpen) this.detail.querySelector(`details.tag-mark[data-tag="${CSS.escape(tag)}"]`)?.setAttribute('open', '');
    this.detail.scrollTop = 0;
    this.setDetailOpen(true);
    this.syncYearNote();
    syncPerspectives(this.detail, this.yearNow);
    refocusName();
    this.detail.querySelector('[data-book-contents]')?.addEventListener('click', () => chapter.contents());
    // Kapitelkortet äger Föregående, Spela och Nästa (#5332): knapparna anropar Följ-fältets egna (dolda medan kortet står), så att det bara finns en uppspelning
    for (const b of this.detail.querySelectorAll('[data-book-nav]')) b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') !== 'true') this.onBookNav?.(b.dataset.bookNav); });
    this.syncBookNav();
    if (chapter && !same) say(`${chapterLabel}: ${t(e.title)}, ${formatEventTime(e)}`, 'faktaruta', { priority: 2, immediate: true });
    bindReadAloud(this.detail.querySelector('[data-read-aloud]'), this.detail.querySelector('[data-read-aloud-status]'), speechText);
    bindAudioClips(this.detail);
    this.detail.querySelector('[data-close]').addEventListener('click', () => this.onSelect(null));
    for (const b of this.detail.querySelectorAll('[data-goto]')) b.addEventListener('click', () => this.onSelect(b.dataset.goto));
    this.detail.querySelector('[data-focus]')?.addEventListener('click', ev => this.onFocus(ev.currentTarget.dataset.focus));
    this.detail.querySelector('[data-show-place]')?.addEventListener('click', () => this.onShowPlace(e));
    this.fillRoutes(e);
    // Visa på månen (#1527): bara händelser med en post i data/rymd.json har knappen (moonFor, main.js); månvyn är en dialog
    this.detail.querySelector('[data-moon]')?.addEventListener('click', ev => this.onMoon?.(e, ev.currentTarget));
    // Spela ögonblick (#2605): startar ringen på kartan; main.js (onMoment) spelar den och håller knappen i takt med läget
    this.detail.querySelector('[data-moment]')?.addEventListener('click', ev => { if (ev.currentTarget.getAttribute('aria-disabled') !== 'true') this.onMoment?.(e); });
    // Samtidighetsjakten (#741): lägg händelsen i jakten; knappen visar resultatet
    this.detail.querySelector('[data-hunt]')?.addEventListener('click', ev => {
      this.onHunt?.(e);
      const h = this.huntFor?.(e);
      if (h) { ev.currentTarget.textContent = h.label; ev.currentTarget.disabled = h.disabled; }
    });
    // Knappen Vändpunkt enligt källan (#465) rullar kortet till randnoten och flyttar fokus till dess rubrik
    this.detail.querySelector('[data-turning-jump]')?.addEventListener('click', () => {
      const note = this.detail.querySelector('[data-turning-point]');
      if (!note) return;
      // Bara kortet rullas (inte scrollIntoView, som även kan flytta sidan bakom); 44 px lämnas för stängknappen
      const top = note.getBoundingClientRect().top - this.detail.getBoundingClientRect().top + this.detail.scrollTop - 44;
      this.detail.scrollTo({ top, behavior: lugnRorelse() ? 'auto' : 'smooth' });
      note.querySelector('h4').focus({ preventScroll: true });
    });
    // Markeringen i datumraden visar förklaringen och flyttar fokus dit (#606)
    this.detail.querySelector('[data-unc-mark]')?.addEventListener('click', () => {
      this.detail.querySelector('details.detail-about')?.setAttribute('open', ''); // raden ligger i Källor och osäkerhet (#1792)
      const row = this.detail.querySelector('#detail-uncertainty');
      row?.scrollIntoView({ block: 'center', behavior: lugnRorelse() ? 'auto' : 'smooth' });
      row?.focus({ preventScroll: true });
    });
    this.detail.querySelector('[data-tour]')?.addEventListener('click', ev => this.onTour?.(ev.currentTarget.dataset.tour, ev.currentTarget));
    this.detail.querySelector('[data-deep-ages-more]')?.addEventListener('click', ev => this.onTeacherPrehistory?.(ev.currentTarget));
    this.detail.querySelector('[data-citation]')?.addEventListener('click', async () => {
      const status = this.detail.querySelector('[data-citation-status]');
      const citation = eventCitation(e, srcs);
      try {
        await navigator.clipboard.writeText(citation);
        if (status) status.textContent = ui('citation.copied');
      } catch {
        if (status) status.textContent = ui('citation.manual');
        window.prompt(ui('citation.prompt'), citation);
      }
    });
    if (keepChapterFocus) this.detail.querySelector('h3')?.focus({ preventScroll: true });
    if (keepBookNav) this.detail.querySelector(`[data-book-nav="${keepBookNav}"]`)?.focus({ preventScroll: true });
    this.bindReport(e.start);
    this.bindLinks();
    this.bindReviewInfo();
  }
}
