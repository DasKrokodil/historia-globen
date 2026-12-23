// Utskrift av en lektionstur (#738): elevblad och lärarblad ur turens data (lärarfälten i lesson, #737), så att
// turen och papperen aldrig säger olika saker (beslut 2026-11-07). Bladen ritas som vanlig HTML i #print-sheet,
// som bara syns i utskrift (@media print i css/style.css). Inget nytt beroende och ingen PDF-generering.
//
// Elevbladet: turens titel, plats för namn, stegens frågor med plats för svar, exit ticket och källorna för
// stegen med frågor. Lärarbladet: årskurs, tid, förkunskaper, lärarinstruktion, kopplingen till läroplanen med
// källa, frågorna, exit ticket och länken till lektionen (#t=<id>&m=lektion, #795). Har lektionen Källdetektiven
// (lesson.sourceDetective, #742) skrivs dess frågor på ett eget elevblad mellan de två, och lärarbladet får dem också.
//
// Tillgänglighet och papper (#757): varje blad är en märkt sektion med en egen rubrik på nivå 1 ("Elevblad <titel>"
// och "Lärarblad <titel>", och "Källdetektiven <titel>" när lektionen har den), därefter nivå 2, så att läsordning och rubriker blir rätta när utskriften sparas som
// taggad PDF. Skrivrader och namnrad är dekoration och göms för hjälpmedel. Allt är svart på vitt, och ingenting
// beror på färg. Länkar står som text, eftersom papper inte går att klicka på.
//
// Svar och ord (#1316): har turen förväntade svar (step.answer, lesson.exitAnswer) får läraren ett eget blad "Svar" efter
// lärarbladet, med varje fråga, svaret och källorna det bygger på; en fråga utan svar står där med beskedet att källorna inte ger
// något facit. Svaren står på ett eget blad så att lärarbladet fortfarande ryms på ett A4. I en lektion för åk 4–6 (och F–3) heter
// exit ticket på elevbladet "Sista frågan", och lesson.glossary skrivs som ordförklaringar under den.
//
// Uppdraget (#3050, del av #1710): lektionens uppdrag (data/uppdrag.json, samma urval som slutkortet i js/ui/lesson.js, #1340)
// står som en rad på elevbladet och som en rad bland fakta på lärarbladet, med beskedet att det inte ryms i lektionens tid.
// Raderna är opersonliga och passar båda åldrarna; uppgiften med tilltal efter ålder står i uppdraget på globen.
import { t, loadSources, formatYear } from '../model.js';
import { TEACHER_ROLE } from '../url-state.js';
import { YOUNG_GRADES } from '../tour-format.js';
import { ui, LANG } from '../i18n.js';
import { reachesDeepTime, paperFacts, questionAnswer, longQuestionAnswer } from '../time-metaphor.js';
import { PREHISTORY_LAST } from '../time-scale.js';

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/** Tomma rader att skriva på. */
const lines = n => {
  const box = el('div', 'print-lines');
  box.setAttribute('aria-hidden', 'true'); // dekoration: papperet har rader, en PDF-läsare behöver inte höra dem
  for (let i = 0; i < n; i++) box.append(el('span', 'print-line'));
  return box;
};

/** Årskursen som den skrivs: 7–9, F–3 eller Gymnasiet. */
// Utanför Sverige förstås inte årskurserna: varje språk har egen text per årskurs (#4186), svenskan oförändrad, de andra med ålder.
export const gradeText = g => ui(`grades.${g}`)

/** Länken till turen, så att läraren kan öppna den direkt (#736). */
/** Länken som läraren delar: turen som lektion (#795). Bladen skrivs bara ut för turer med lärarfält. */
export const tourLink = tour => `${location.origin}${location.pathname}#t=${tour.id}&m=lektion`;
/** Lektionslänken med lärarens väg till bladen (#885, #930). Står aldrig på bladen (A4, #757) och skrivs aldrig i adressen. */
export const teacherLink = tour => `${tourLink(tour)}&r=${TEACHER_ROLE}`;

/** En källa som rad: titel och adress (utskrivet papper har inga klickbara länkar). */
function sourceItem(src, id) {
  const li = el('li');
  li.append(el('span', 'print-src-title', src?.title ?? id));
  if (src?.url) li.append(' ', el('span', 'print-src-url', src.url));
  return li;
}

/** Frågorna i turen, i stegens ordning: [{ step, n }] där n är stegets nummer. */
const questions = tour => tour.steps.map((step, i) => ({ step, n: i + 1 })).filter(x => x.step.question);

/** Källdetektiven (#742): [{ step, n, questions }] för de händelser i lesson.sourceDetective som ett steg öppnar. */
const detective = tour => (tour.lesson?.sourceDetective ?? []).map(d => {
  const i = tour.steps.findIndex(s => s.open === d.event);
  return i < 0 ? null : { step: tour.steps[i], n: i + 1, questions: d.questions ?? [] };
}).filter(Boolean);

/** Lektionen riktar sig till elever till och med 13 år (#1316): elevbladet får elevvänliga rubriker. */
const young = tour => YOUNG_GRADES.includes(tour.lesson?.grades);
/** Rubriken för exit ticket på elevbladet: "Sista frågan" för de yngre, annars "Exit ticket". */
const exitLabel = tour => ui(young(tour) ? 'print.exitYoung' : 'print.exit');
/** Har turen något förväntat svar (#1316)? Då skrivs svarsbladet ut. */
/** Exit ticket på lärarbladen: "Sista frågan (exit ticket)" för de yngre, så att läraren känner igen rubriken på elevbladet. */
const exitName = tour => (young(tour) ? `${ui('print.exitYoung')} (${ui('print.exit')})` : ui('print.exit'));
const hasAnswers = tour => !!tour.lesson?.exitAnswer || tour.steps.some(s => s.question && s.answer);

/** Stegets rubrik som rad: "Steg 9: Stalingrad, 2 februari 1943". */
const stepLabel = (step, n) => ui('print.step', { n, title: t(step.title) || '' }).replace(/:\s*$/, '');

function head(tour, kind, id, { summary = true } = {}) {
  const h = el('header', 'print-head');
  // Bladets sort och turens titel i samma rubrik, så att de två bladen inte har samma h1
  const title = el('h1', 'print-heading');
  title.id = id;
  title.append(el('span', 'print-kind', kind), ' ', el('span', 'print-title', t(tour.title)));
  h.append(title);
  if (summary && tour.summary) h.append(el('p', 'print-summary', t(tour.summary)));
  return h;
}

/** Raden om uppdraget på elevbladet (#3050), en per uppdrag (oftast ett). */
const missionLines = missions => missions.map(m => el('p', 'print-mission', ui('print.missionStudent', { title: t(m.title) })));

function studentSheet(tour, srcById, missions) {
  const page = el('section', 'print-page print-student');
  page.setAttribute('aria-labelledby', 'print-student-title');
  page.append(head(tour, ui('print.student'), 'print-student-title'));
  const name = el('p', 'print-name', `${ui('print.name')}: `);
  const blank = el('span', 'print-blank');
  blank.setAttribute('aria-hidden', 'true');
  name.append(blank);
  page.append(name);
  const list = el('ol', 'print-questions');
  for (const { step, n } of questions(tour)) {
    const li = el('li');
    li.append(el('p', 'print-step', stepLabel(step, n)));
    li.append(el('p', 'print-q', t(step.question)), lines(3));
    list.append(li);
  }
  page.append(list);
  const exit = el('div', 'print-exit');
  exit.append(el('h2', null, exitLabel(tour)), el('p', 'print-q', t(tour.lesson.exitTicket)), lines(3));
  page.append(exit, ...missionLines(missions));
  if (reachesDeepTime(tour)) page.append(timeQuestion());
  const words = glossary(tour);
  if (words) page.append(words);
  const sources = sourceBox(questions(tour), srcById);
  if (sources) page.append(sources);
  return page;
}

/** Ordförklaringarna (lesson.glossary, #1316) som ruta på elevbladet, eller null när lektionen inte har några. */
function glossary(tour) {
  const list = tour.lesson?.glossary ?? [];
  if (!list.length) return null;
  const box = el('div', 'print-glossary');
  box.append(el('h2', null, ui('print.glossary')));
  const dl = el('dl');
  for (const g of list) {
    const row = el('div'); // dt och dd i en grupp, så att ett ord och dess förklaring står i samma spalt
    row.append(el('dt', null, t(g.term)), el('dd', null, t(g.text)));
    dl.append(row);
  }
  box.append(dl);
  return box;
}

/** Källorna för stegen i listan, som ruta längst ned på ett elevblad (null när stegen saknar källor). */
function sourceBox(items, srcById) {
  const ids = [...new Set(items.flatMap(x => x.step.sources ?? []))];
  if (!ids.length) return null;
  const box = el('div', 'print-sources');
  box.append(el('h2', null, ui('print.sources')));
  const ul = el('ul');
  ul.append(...ids.map(id => sourceItem(srcById[id], id)));
  box.append(ul);
  return box;
}

/** Källdetektiven (#742): ett eget elevblad, så att elevbladet för turen får plats på ett A4 och uppdraget kan delas ut för sig. */
function detectiveSheet(tour, cases, srcById) {
  const page = el('section', 'print-page print-detective');
  page.setAttribute('aria-labelledby', 'print-detective-title');
  page.append(head(tour, ui('print.detective'), 'print-detective-title'));
  const name = el('p', 'print-name', `${ui('print.name')}: `);
  const blank = el('span', 'print-blank');
  blank.setAttribute('aria-hidden', 'true');
  name.append(blank);
  page.append(name, el('p', 'print-detective-intro', ui('print.detectiveIntro')));
  for (const { step, n, questions: qs } of cases) {
    const item = el('div', 'print-detective-case');
    item.append(el('h2', null, stepLabel(step, n)));
    for (const q of qs) item.append(el('p', 'print-q', t(q)), lines(3));
    page.append(item);
  }
  const sources = sourceBox(cases, srcById);
  if (sources) page.append(sources);
  return page;
}

const nf = n => new Intl.NumberFormat(LANG).format(n);

/** Mätfrågan på elevbladet (#1103, del 4): en räkneuppgift med meterremsans skala, bara i lektioner som når före 3000 f.Kr. Svaret står i lärarens Tidsbild. */
function timeQuestion() {
  const box = el('div', 'print-time-q print-exit');
  // Svaret är ett tal: raden ligger direkt efter frågan i stället för på en egen rad, så att två frågor får plats på elevbladet
  const row = text => { const p = el('p', 'print-q print-measure', `${text} `), blank = el('span', 'print-blank'); blank.setAttribute('aria-hidden', 'true'); p.append(blank); return p; };
  box.append(el('h2', null, ui('print.timeline')), row(ui('print.timeQuestion', { years: nf(questionAnswer().years) })), row(ui('print.timeQuestionLong', { years: nf(longQuestionAnswer().years) })));
  return box;
}

/**
 * Tidsbilden på lärarbladet (#1103, del 4, beslut 2026-12-18): bara när lektionen når före 3000 f.Kr. Papperets linje är 1 mm = 1 000 år
 * (cirka 102 mm, hela tidslinjen) med de sista cirka 5 mm markerade; linjen är dekoration (aria-hidden) och raderna står som text.
 * Talen räknas ur tidslinjens gränser (js/time-metaphor.js), aldrig hårdkodade.
 */
function timeBox(tour) {
  const f = paperFacts(tour), a = questionAnswer(), b = longQuestionAnswer();
  const box = el('div', 'print-block print-time');
  box.append(el('h2', null, ui('print.timeline')));
  box.append(el('p', null, ui('print.timelineIntro', { cm: nf(f.cm), recentCm: nf(f.recentCm), paperMm: nf(f.paperMm) })));
  const bar = el('div', 'print-time-bar');
  bar.setAttribute('aria-hidden', 'true');
  const recent = el('span');
  recent.style.width = `${(f.recentShare * 100).toFixed(2)}%`;
  bar.append(recent);
  box.append(bar);
  box.append(el('p', null, ui('print.timelineMarks', { split: formatYear(PREHISTORY_LAST + 1), before: nf(f.paperMm - f.paperRecentMm), mm: nf(f.paperMm) }).replace(/\.\.(?=\s|$)/g, '.'))); // årtalet slutar redan på punkt
  box.append(el('p', null, ui('print.timelineLesson', { from: nf(f.firstCm), to: nf(f.lastCm) })));
  box.append(el('p', null, ui('print.timelineAnswer', { years: nf(a.years), mm: nf(a.mm), cm: nf(a.cm) })));
  box.append(el('p', null, ui('print.timelineAnswerLong', { years: nf(b.years), mm: nf(b.mm), m: nf(b.m) })));
  return box;
}

function teacherSheet(tour, srcById, missions) {
  const { lesson } = tour;
  const page = el('section', 'print-page print-teacher');
  page.setAttribute('aria-labelledby', 'print-teacher-title');
  page.append(head(tour, ui('print.teacher'), 'print-teacher-title'));
  const facts = el('dl', 'print-facts');
  const fact = (label, value, cls = null) => { facts.append(el('dt', cls, label), el('dd', cls, value)); };
  fact(ui('print.gradesLabel'), gradeText(lesson.grades));
  fact(ui('print.time'), ui('print.minutes', { n: lesson.minutes }));
  // Uppdraget efter turen (#3050): tidsplanen räknar inte med det, så läraren får veta att det kan bli läxa eller nästa lektion
  for (const m of missions) fact(ui('print.mission'), ui('print.missionTeacher', { title: t(m.title) }), 'print-mission-fact');
  if (lesson.prerequisites) fact(ui('print.prereq'), t(lesson.prerequisites));
  const link = el('dd', 'print-link', tourLink(tour));
  facts.append(el('dt', null, ui('print.link')), link);
  page.append(facts);
  const how = el('div', 'print-block');
  how.append(el('h2', null, ui('print.instruction')), el('p', null, t(lesson.teacher)));
  page.append(how);
  // För gymnasiet (#3544): ett litet fält med frågor för äldre elever, med källor
  if (lesson.gymnasium) {
    const gy = el('div', 'print-block print-gymnasium');
    const gsrc = el('ul', 'print-sources-inline');
    gsrc.append(...lesson.gymnasium.sources.map(id => sourceItem(srcById[id], id)));
    gy.append(el('h2', null, ui('print.gymnasium')), el('p', null, t(lesson.gymnasium.text)), el('p', 'print-src-label', ui('print.sources')), gsrc);
    page.append(gy);
  }
  const cur = el('div', 'print-block');
  cur.append(el('h2', null, ui('print.curriculum')));
  const ul = el('ul', 'print-curriculum');
  ul.append(...lesson.curriculum.map(c => el('li', null, t(c.text))));
  // Källorna för kopplingarna en gång var, under listan (oftast samma kursplan för alla)
  const srcs = el('ul', 'print-sources-inline');
  srcs.append(...[...new Set(lesson.curriculum.flatMap(c => c.sources ?? []))].map(id => sourceItem(srcById[id], id)));
  cur.append(ul, el('p', 'print-src-label', ui('print.sources')), srcs);
  page.append(cur);
  const qs = el('div', 'print-block');
  qs.append(el('h2', null, ui('print.questions')));
  const ol = el('ol', 'print-questions-short');
  for (const { step, n } of questions(tour)) ol.append(el('li', null, `${ui('print.stepShort', { n })}: ${t(step.question)}`));
  ol.append(el('li', null, `${exitName(tour)}: ${t(lesson.exitTicket)}`));
  if (hasAnswers(tour)) ol.append(el('li', 'print-answers-note', ui('print.answersNote')));
  qs.append(ol);
  page.append(qs);
  if (reachesDeepTime(tour)) page.append(timeBox(tour));
  const cases = detective(tour);
  if (cases.length) {
    const det = el('div', 'print-block print-detective-teacher');
    det.append(el('h2', null, ui('print.detective')), el('p', null, ui('print.detectiveTeacher')));
    const dl = el('ol', 'print-questions-short');
    for (const { n, questions: dq } of cases) dl.append(el('li', null, `${ui('print.stepShort', { n })}: ${dq.map(q => t(q)).join(' ')}`));
    det.append(dl);
    page.append(det);
  }
  return page;
}

/** Svarsbladet (#1316): varje fråga i turen och exit ticket med förväntat svar och dess källor, eller beskedet att det saknas facit. */
function answersSheet(tour, srcById) {
  const page = el('section', 'print-page print-answers');
  page.setAttribute('aria-labelledby', 'print-answers-title');
  page.append(head(tour, ui('print.answers'), 'print-answers-title', { summary: false })); // sammanfattningen står redan på de andra bladen
  page.append(el('p', 'print-answers-intro', ui('print.answersIntro')));
  const item = (label, question, answer) => {
    const box = el('div', 'print-answer');
    box.append(el('h2', null, label), el('p', 'print-q', question));
    if (answer) {
      box.append(el('p', 'print-answer-text', t(answer.text)));
      const titles = (answer.sources ?? []).map(id => srcById[id]?.title ?? id);
      box.append(el('p', 'print-answer-src', `${ui('print.sources')}: ${titles.join(', ')}`));
    } else box.append(el('p', 'print-answer-none', ui('print.noAnswer')));
    return box;
  };
  for (const { step, n } of questions(tour)) page.append(item(stepLabel(step, n), t(step.question), step.answer));
  page.append(item(exitName(tour), t(tour.lesson.exitTicket), tour.lesson.exitAnswer));
  return page;
}

/**
 * Ritar elevbladet (och Källdetektiven) och lärarbladet för turen i root (#print-sheet) och öppnar webbläsarens utskrift.
 * Bladen tas bort efter utskriften. Ger false för en tur utan lärarfält och 'sources' när källregistret inte gick att
 * ladda: då skrivs inget ut, eftersom blad med källor utan titel och adress ser färdiga ut men inte går att använda (#879).
 * Ett nytt anrop försöker ladda registret igen. missions är lektionens uppdrag (missionsForLesson, #3050); utan dem står ingen
 * uppdragsrad på bladen.
 */
export async function printLesson(tour, root, { print = () => window.print(), missions = [] } = {}) {
  if (!tour?.lesson || !root) return false;
  let srcById;
  try { srcById = await loadSources(); } catch { return 'sources'; }
  const cases = detective(tour);
  const sheets = [studentSheet(tour, srcById, missions)];
  if (cases.length) sheets.push(detectiveSheet(tour, cases, srcById));
  sheets.push(teacherSheet(tour, srcById, missions));
  if (hasAnswers(tour)) sheets.push(answersSheet(tour, srcById));
  root.replaceChildren(...sheets);
  root.hidden = false;
  const done = () => { root.hidden = true; root.replaceChildren(); removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  print();
  return true;
}
