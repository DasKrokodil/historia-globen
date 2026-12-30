// Turformatet (#47, Rikards beslut 2026-11-01): en guidad tur är en datafil i data/turer/<id>.json.
// Den här filen kontrollerar en tur utan att röra sidan, så att samma regler gäller i webbläsaren
// (js/ui/tour.js) och i testerna (tests/tour.test.mjs). Inga importer: filen ska gå att läsa i node.
//
// En tur:  { schema, version, id, title, summary?, war?, review, steps: [steg, ...] }
//   war     valfritt: kriget (händelse-id) som turen berättar om; krigets första kort får då "Följ berättelsen" (#247)
//   empire  valfritt: riket (grupp-id i data/empires/index.json) vars fall turen följer; rikets faktaruta får då en knapp (#499)
//   group   valfritt: gruppen i Turer-menyn (#1573): kallkritik, krig, tid eller fall. Saknas fältet följer gruppen av war (krig) och empire (fall)
//   contentWarning  valfritt (#4183): nyckel till en förvarning (warning.<nyckel> i data/ui/<språk>.json) som visas med Fortsätt och Tillbaka innan turen börjar
//   lesson  valfritt: lärarfält för en lektionstur (skolpiloten, #737):
//           { grades, minutes, curriculum: [{ text, sources }], prerequisites?, teacher, exitTicket }
//           grades     årskurs: F-3, 4-6, 7-9 eller gy
//           minutes    lektionens längd i minuter (heltal 10–120)
//           curriculum kopplingen till läroplanen, text per språk med källa (Skolverket); skrivs
//                      "kopplad till Lgr22", aldrig "godkänd av Skolverket"
//           prerequisites, teacher, exitTicket  förkunskaper, lärarinstruktion och exit ticket, text per språk
//           sourceDetective valfritt: elevuppdraget Källdetektiven (#742), [{ event, questions: [text, ...] }]
//                      med 1–2 händelser som har en anteckning om källorna (note.kind, #613) och som ett
//                      steg i turen öppnar (open); 1–4 frågor per händelse, som bara frågar efter det
//                      anteckningen säger
//           exitAnswer valfritt (#1316): förväntat svar på exit ticket för lärarbladet, { text, sources }; källorna är
//                      källor som turens steg anger, och svaret säger bara det som de källorna säger
//           glossary   valfritt (#1316): ordförklaringar på elevbladet, 1–8 poster { term, text, sources } (term och
//                      text per språk); källorna är källor som turens steg anger
//           gymnasium  valfritt (#3544): ett litet fält "För gymnasiet" på lärarbladet, { text, sources }; text per språk och
//                      minst en källa som finns i data/sources.json (Skolverkets ämnesplan för gymnasiet eller turens egna källor)
//           lock       valfritt: lektionsläget (#795, länken #t=<id>&m=lektion): { years?, layers?, escape? }
//                      years   [från, till]: tidslinjen stannar i intervallet (alla steg ligger inom det och det har
//                              händelser från minst två världsdelar)
//                      layers  lager-id som är på hela lektionen; saknas fältet används stegens lager
//                      escape  false döljer "Visa hela globen" (standard true)
// Ett steg: { id, at, camera: { lat, lon, zoom }, title?, chapter?, question?, text, layers: [lager-id], open?, place?, sources: [käll-id] }
//   chapter valfritt kapitelnamn per språk, visas ovanför rubriken (berättelseläget, #247)
//   question valfri fråga att fundera på, per språk; den påstår inget som stegets källor inte säger
//   answer  valfritt (#1316), bara med question: förväntat svar för lärarbladet, { text: text per språk, sources: [käll-id] }.
//           Källorna är några av stegets egna (sources), och svaret säger bara det som de säger. Går ett svar inte att belägga skrivs det inte.
//   status  valfritt: vad källorna säger om steget, samma ord som slutkortet (#500): belagt, omtvistat eller okant (#499)
//   at      år med astronomisk årsräkning; decimaltal är tillåtet (delar av år, #204), men utanför
//           fokusläget för korta krig visar tidslinjen hela år
//   camera  globens kameraläge; zoom som globen (0.8–3.2). Platt vy använder samma mitt.
//   layers  lagren som är på i steget (id i lagerregistret); de andra lagren som vyerna styr slås av
//   open    valfri händelse vars faktaruta öppnas
//   place   valfri plats (id i data/platser.json, #1163) vars kort öppnas, med platsens kontur på kartan. Ett steg öppnar
//           antingen en händelse (open) eller en plats (place), inte båda. Kortet följer stegets kamera och år: turen startar
//           inget Fokus (det skulle avsluta turen), och knappen Visa i Platt karta finns inte i en tur
//   image   valfritt (#1794): en bild i stegets kort: { file: images/turer/<namn>.webp, kind: photo|illustration, caption: text per språk, credit,
//           license, source: id i data/sources.json (filsidan på Wikimedia Commons) }. Bara en riktig bild vars licens har kontrollerats på filsidan
//           (public domain, CC0, CC BY, CC BY-SA); en illustration märks i bildtexten. Bildtexten är alt-texten.
//   partLabels valfritt (#1793): rubrik över varje stycke i texten (en tom rad, \n\n, börjar ett nytt stycke), som nycklar i data/turer/index.json
//           (labels, till exempel said och sourcesSay) eller null utan rubrik; en post per stycke. Alla språk har lika många stycken som svenskan.
//   mark    valfritt (#1785): en markör med namn på kartan vid stegets plats, för steg som handlar om en plats utan att öppna en händelse
//           eller en plats: { label: text per språk, lat?, lon?, approx? }. Utan lat och lon står markören på kamerans mitt (camera).
//           approx: true ritar ringen streckad ("ungefärlig plats"), för något som är långt eller som markören bara pekar ut en punkt på
//   line    valfritt (#1785): linjer på kartan i stegets stil, som en mur: { file: data/turer/linjer/<namn>.json, label: text per språk, namnet som ritas under linjens mittersta punkt, source: id i data/sources.json }. Filen har lines (lista av linjer med [lon, lat]) och source.
//   figur   valfritt (#5485, beslut 2026-12-30): id för ett väsen i data/prova-vasen.json vars 3D-figur står vid stegets markör medan steget
//           visas (js/vasen.js). Kräver mark, så att figuren aldrig står på en påhittad plats. Aldrig för en levande religion.
//   task    valfritt (#2625, beslut 2026-12-11): en uppgift som barnet gör innan turen går vidare (resespelet). { kind, prompt, hint?, choices?, correct?, explain? }
//           kind    goToYear (tryck på biljettens år; målet är stegets at), openEvent (öppna händelsen; målet är stegets open) eller answerFromChoices
//           prompt  uppmaningen, text på alla fem språk, du-form
//           hint    valfri ledtråd, text på alla fem språk; avslöjar inte svaret
//           choices bara answerFromChoices: 2–3 svar { id, text }, unika id; correct är ett av dem (avgörs av id, aldrig av ordning eller text)
//           explain bara answerFromChoices (krävs): { text, sources }, text på alla fem språk; källorna är några av stegets egna
//           Ett steg med task har inte question eller answer. En tur med task är en resa: group är då "resa" (och bara då), utan lesson, war och empire.
//   prova   valfritt (#4135): steget finns bara med ?prova=<namn>. storyStatus: status som visas i berättelseläget (tour.story)
//   sources källorna för stegets text (id i data/sources.json)

export const TOUR_VERSION = 1;
/**
 * Turen som den spelas (#4135). Fältet story { prova, layers } är ett berättelseläge bakom ?prova=<namn>: stegen får då
 * berättelsens lager och sin storyStatus. Steg märkta med prova finns bara när det provet är på. Utan provet är turen oförändrad.
 */
export function playedTour(tour, isOn) {
  if (!tour?.story && !tour?.steps?.some(s => s?.prova)) return tour;
  const steps = tour.steps.filter(s => !s.prova || isOn(s.prova));
  if (!tour.story || !isOn(tour.story.prova)) return { ...tour, steps };
  return { ...tour, steps: steps.map(s => ({ ...s, layers: tour.story.layers, ...(s.storyStatus ? { status: s.storyStatus } : {}) })) };
}
export const TOUR_REVIEW = ['draft', 'source-checked', 'two-sources'];
// Låg fönsterhöjd (#2147, #2169): foten rullar med texten och Fortsätt läsa är dold. 600 px, men 700 px i bred layout.
// Samma gräns står i css/style.css (@media med "Låga fönster (#2147, #2169)"); tests/lagt-turkort-2169.test.mjs håller dem lika.
export const LOW_WINDOW = '(max-height: 600px), (min-width: 761px) and (max-height: 700px)';
export const STEP_STATUS = ['belagt', 'omtvistat', 'okant'];
export const TOUR_GROUPS = ['kallkritik', 'krig', 'tid', 'fall', 'resa'];
export const TASK_KINDS = ['goToYear', 'openEvent', 'answerFromChoices'];
export const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
export const LESSON_GRADES = ['F-3', '4-6', '7-9', 'gy'];
// Årskurserna för elever till och med 13 år (beslut 2026-11-08 om tilltal): elevbladet och faktarutan väljer då de enklare texterna (#1316)
export const YOUNG_GRADES = ['F-3', '4-6'];
const ID = /^[a-z0-9-]+$/;
const ID_KEY = /^[A-Za-z][A-Za-z0-9-]*$/;

const isText = v => !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.sv === 'string' && v.sv.trim() !== '';
const isNum = v => typeof v === 'number' && Number.isFinite(v);

/**
 * Kontrollerar en tur. Returnerar en lista med problem på svenska (tom när turen är hel).
 * known = { events, layers, sources, empires, places, regionsIn }: mängder (Set) med kända id. En mängd som saknas kontrolleras inte,
 * till exempel källorna i webbläsaren, där källregistret inte alltid är laddat.
 */
export function tourProblems(tour, known = {}) {
  const out = [];
  if (!tour || typeof tour !== 'object' || Array.isArray(tour)) return ['Turen är inte ett objekt.'];
  const name = typeof tour.id === 'string' ? tour.id : '?';
  const say = msg => out.push(`Turen ${name}: ${msg}`);
  if (tour.version !== TOUR_VERSION) say(`okänd version ${tour.version}.`);
  if (typeof tour.id !== 'string' || !ID.test(tour.id)) say('id saknas eller har fel tecken.');
  if (!isText(tour.title)) say('titeln saknas (title.sv).');
  if (tour.audience != null && !isText(tour.audience)) say('målgruppen ska vara text per språk.');
  if (!TOUR_REVIEW.includes(tour.review)) say(`okänd granskningsstatus ${tour.review}.`);
  if (tour.war != null && (typeof tour.war !== 'string' || (known.events && !known.events.has(tour.war)))) say(`kriget ${tour.war} finns inte.`);
  if (tour.empire != null && (typeof tour.empire !== 'string' || (known.empires && !known.empires.has(tour.empire)))) say(`riket ${tour.empire} finns inte.`);
  if (tour.group != null && !TOUR_GROUPS.includes(tour.group)) say(`okänd grupp ${tour.group} (${TOUR_GROUPS.join(', ')}).`);
  if (tour.contentWarning != null && !/^[a-z0-9-]+$/.test(String(tour.contentWarning))) say('contentWarning ska vara en nyckel av gemener, siffror och bindestreck.');
  if (tour.lesson != null) lessonProblems(tour.lesson, known, tour).forEach(say);
  if (tour.takeaways != null) takeawayProblems(tour, known).forEach(say);
  if (tour.story != null) {
    const st = tour.story;
    if (!st || typeof st.prova !== 'string' || !ID.test(st.prova) || !Array.isArray(st.layers) || !st.layers.length) say('story ska ha prova (namn) och layers (lista med lager-id).');
    else for (const l of st.layers) if (known.layers && !known.layers.has(l)) say(`story: lagret ${l} finns inte.`);
  }
  if (!Array.isArray(tour.steps) || !tour.steps.length) { say('har inga steg.'); return out; }
  const hasTask = tour.steps.some(s => s && typeof s === 'object' && s.task != null);
  if (hasTask && tour.group !== 'resa') say('har uppgifter (task) men group är inte "resa".');
  if (!hasTask && tour.group === 'resa') say('group "resa" kräver minst ett steg med uppgift (task).');
  if (tour.group === 'resa') for (const key of ['lesson', 'war', 'empire']) if (tour[key] != null) say(`en resa har inte ${key}.`);
  const ids = new Set();
  tour.steps.forEach((s, i) => {
    const where = `steg ${i + 1}${s?.id ? ` (${s.id})` : ''}`;
    if (!s || typeof s !== 'object') { say(`${where} är inte ett objekt.`); return; }
    if (typeof s.id !== 'string' || !ID.test(s.id)) say(`${where}: id saknas eller har fel tecken.`);
    else if (ids.has(s.id)) say(`${where}: id finns redan i turen.`);
    ids.add(s.id);
    if (!isNum(s.at)) say(`${where}: året (at) ska vara ett tal.`);
    const c = s.camera;
    if (!c || !isNum(c.lat) || !isNum(c.lon) || !isNum(c.zoom)) say(`${where}: kameran ska ha lat, lon och zoom som tal.`);
    else if (Math.abs(c.lat) > 90 || Math.abs(c.lon) > 180 || c.zoom < 0.8 || c.zoom > 3.2) say(`${where}: kameran ligger utanför jorden eller zoomen (0.8–3.2).`);
    if (!isText(s.text)) say(`${where}: texten saknas (text.sv).`);
    if (s.title != null && !isText(s.title)) say(`${where}: titeln ska vara text per språk.`);
    if (s.chapter != null && !isText(s.chapter)) say(`${where}: kapitlet ska vara text per språk.`);
    if (s.question != null && !isText(s.question)) say(`${where}: frågan ska vara text per språk.`);
    if (s.answer != null) answerProblems(s.answer, new Set(Array.isArray(s.sources) ? s.sources : []), s.question == null).forEach(msg => say(`${where}: ${msg}`));
    if (s.task != null) taskProblems(s, known).forEach(msg => say(`${where}: ${msg}`));
    if (s.storyStatus != null && !STEP_STATUS.includes(s.storyStatus)) say(`${where}: okänd storyStatus ${s.storyStatus}.`);
    if (s.prova != null && (typeof s.prova !== 'string' || !ID.test(s.prova))) say(`${where}: prova ska vara namnet på ett provläge.`);
    if (s.status != null && !STEP_STATUS.includes(s.status)) say(`${where}: okänd status ${s.status}.`);
    if (!Array.isArray(s.layers)) say(`${where}: layers ska vara en lista med lager-id.`);
    else for (const l of s.layers) if (known.layers && !known.layers.has(l)) say(`${where}: lagret ${l} finns inte.`);
    if (s.open != null && (typeof s.open !== 'string' || (known.events && !known.events.has(s.open)))) say(`${where}: händelsen ${s.open} finns inte.`);
    if (s.place != null) {
      if (typeof s.place !== 'string' || !ID.test(s.place) || (known.places && !known.places.has(s.place))) say(`${where}: platsen ${s.place} finns inte.`);
      if (s.open != null) say(`${where}: ett steg öppnar antingen en händelse (open) eller en plats (place), inte båda.`);
    }
    if (s.mark != null) markProblems(s.mark).forEach(msg => say(`${where}: ${msg}`));
    if (s.figur != null) {
      if (typeof s.figur !== 'string' || !ID.test(s.figur)) say(`${where}: figur ska vara id för ett väsen.`);
      if (s.mark == null) say(`${where}: figur kräver mark (platsen där figuren står).`);
    }
    if (s.line != null) lineProblems(s.line, known).forEach(msg => say(`${where}: ${msg}`));
    if (s.image != null) imageProblems(s.image, known).forEach(msg => say(`${where}: ${msg}`));
    if (isText(s.text)) partsProblems(s).forEach(msg => say(`${where}: ${msg}`));
    if (!Array.isArray(s.sources) || !s.sources.length) say(`${where}: källor saknas (sources).`);
    else for (const id of s.sources) if (known.sources && !known.sources.has(id)) say(`${where}: källan ${id} finns inte.`);
  });
  return out;
}

/** Text med alla fem språk (uppgifterna i en resa ska finnas på sv, en, de, es och fr, beslut 2026-12-11). */
const isFullText = v => !!v && typeof v === 'object' && !Array.isArray(v) && LANGS.every(l => typeof v[l] === 'string' && v[l].trim() !== '');

/** Uppgiften i ett steg (task, #2625). Returnerar problemen utan stegets namn. */
function taskProblems(s, known) {
  const t = s.task;
  if (!t || typeof t !== 'object' || Array.isArray(t)) return ['uppgiften (task) ska vara ett objekt.'];
  const out = [];
  if (!TASK_KINDS.includes(t.kind)) out.push(`task: okänd sort ${t.kind} (${TASK_KINDS.join(', ')}).`);
  if (!isFullText(t.prompt)) out.push('task: uppmaningen (prompt) ska finnas på alla fem språk.');
  if (t.hint != null && !isFullText(t.hint)) out.push('task: ledtråden (hint) ska finnas på alla fem språk.');
  if (s.question != null || s.answer != null) out.push('task: ett steg med uppgift har inte question eller answer.');
  if (t.kind !== 'answerFromChoices') {
    for (const key of ['choices', 'correct', 'explain']) if (t[key] != null) out.push(`task: ${key} hör bara till answerFromChoices.`);
  }
  if (t.kind === 'openEvent' && typeof s.open !== 'string') out.push('task: openEvent kräver att steget har open (händelsen).');
  if (t.kind === 'goToYear' && !isNum(s.at)) out.push('task: goToYear kräver att steget har ett år (at).');
  if (t.kind === 'answerFromChoices') {
    const ch = t.choices;
    if (!Array.isArray(ch) || ch.length < 2 || ch.length > 3) out.push('task: choices ska vara 2–3 svar.');
    else {
      const seen = new Set();
      ch.forEach((c, i) => {
        if (!c || typeof c.id !== 'string' || !ID.test(c.id)) out.push(`task: svar ${i + 1} har inget giltigt id.`);
        else if (seen.has(c.id)) out.push(`task: svaret ${c.id} finns två gånger.`);
        else seen.add(c.id);
        if (!c || !isFullText(c.text)) out.push(`task: svar ${i + 1} ska ha text på alla fem språk.`);
      });
      if (typeof t.correct !== 'string' || !seen.has(t.correct)) out.push(`task: correct (${t.correct}) är inte ett av svaren.`);
    }
    const own = new Set(Array.isArray(s.sources) ? s.sources : []);
    const e = t.explain;
    if (!e || typeof e !== 'object' || Array.isArray(e)) out.push('task: förklaringen (explain) krävs för answerFromChoices.');
    else {
      if (!isFullText(e.text)) out.push('task: förklaringen (explain.text) ska finnas på alla fem språk.');
      if (!Array.isArray(e.sources) || !e.sources.length) out.push('task: förklaringen saknar källor (explain.sources).');
      else for (const id of e.sources) if (!own.has(id)) out.push(`task: förklaringens källa ${id} är inte en av stegets källor.`);
    }
  }
  return out;
}

/**
 * Ett förväntat svar (step.answer och lesson.exitAnswer, #1316): text per språk och källor, som alla ska finnas bland own
 * (stegets källor, eller turens för exit ticket). noQuestion: steget har ingen fråga att svara på.
 */
function answerProblems(a, own, noQuestion = false, label = 'svaret (answer)') {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return [`${label} ska vara ett objekt.`];
  const out = [];
  if (noQuestion) out.push(`${label} finns men steget har ingen fråga.`);
  if (!isText(a.text)) out.push(`${label} saknar text (text.sv).`);
  if (!Array.isArray(a.sources) || !a.sources.length) out.push(`${label} saknar källor (sources).`);
  else for (const id of a.sources) if (!own.has(id)) out.push(`${label}: källan ${id} är inte en av källorna för det som svaret bygger på.`);
  return out;
}

/** Bilden i ett steg (image, #1794): fil, slag, bildtext per språk, kredit, licens och källa. Returnerar problemen utan stegets namn. */
/** Linjen på kartan (line, #1785): filen, namnet och källan (som ska vara samma som filens). Returnerar problemen utan stegets namn. */
function lineProblems(line, known) {
  if (!line || typeof line !== 'object' || Array.isArray(line)) return ['linjen (line) ska vara ett objekt.'];
  const out = [];
  if (typeof line.file !== 'string' || !/^data\/turer\/linjer\/[a-z0-9-]+\.json$/.test(line.file)) out.push('linjens fil ska heta data/turer/linjer/<namn>.json.');
  if (!isText(line.label)) out.push('linjens namn saknas (line.label.sv).');
  if (typeof line.source !== 'string' || (known.sources && !known.sources.has(line.source))) out.push(`linjens källa ${line.source} finns inte i källregistret.`);
  return out;
}

function imageText(value) {
  const valid = text => typeof text === 'string' && text.trim().length > 0;
  return valid(value) || ['sv', 'en', 'de', 'es', 'fr'].every(lang => valid(value?.[lang]));
}

function imageProblems(img, known) {
  if (!img || typeof img !== 'object' || Array.isArray(img)) return ['bilden (image) ska vara ett objekt.'];
  const out = [];
  if (typeof img.file !== 'string' || !/^images\/turer\/[a-z0-9-]+\.webp$/.test(img.file)) out.push('bildfilen ska heta images/turer/<namn>.webp.');
  if (!['photo', 'illustration'].includes(img.kind)) out.push('bildens slag (kind) ska vara photo eller illustration.');
  if (!isText(img.caption)) out.push('bildtexten saknas (image.caption.sv).');
  else if (img.kind === 'illustration' && !/illustration/i.test(img.caption.sv)) out.push('en illustrations bildtext ska säga att den är en illustration.');
  if (!imageText(img.credit)) out.push('bildens kredit saknas (image.credit).');
  if (!imageText(img.license)) out.push('bildens licens saknas (image.license).');
  if (typeof img.source !== 'string' || (known.sources && !known.sources.has(img.source))) out.push(`bildens källa ${img.source} finns inte i källregistret.`);
  return out;
}

/** Styckena i ett stegs text (#1793): lika många i alla språk, och partLabels med en post per stycke. */
function partsProblems(s) {
  const count = txt => String(txt ?? '').split(/\n\n+/).length;
  const n = count(s.text.sv), out = [];
  for (const [lang, txt] of Object.entries(s.text)) if (typeof txt === 'string' && txt.trim() && count(txt) !== n) out.push(`texten på ${lang} har ${count(txt)} stycken, svenskan ${n}.`);
  if (s.partLabels != null) {
    if (!Array.isArray(s.partLabels) || s.partLabels.length !== n) out.push(`partLabels ska vara en lista med ett värde per stycke (${n}).`);
    else if (!s.partLabels.every(k => k === null || (typeof k === 'string' && ID_KEY.test(k)))) out.push('partLabels ska vara nycklar eller null.');
  }
  return out;
}

/** Markören på kartan (mark, #1785): namn per språk, valfri plats och valfritt ungefärlig. Returnerar problemen utan stegets namn. */
function markProblems(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return ['markören (mark) ska vara ett objekt.'];
  const out = [];
  if (!isText(m.label)) out.push('markörens namn saknas (mark.label.sv).');
  if ((m.lat != null) !== (m.lon != null)) out.push('markören ska ha både lat och lon, eller ingen av dem.');
  else if (m.lat != null && (!isNum(m.lat) || !isNum(m.lon) || Math.abs(m.lat) > 90 || Math.abs(m.lon) > 180)) out.push('markörens plats (lat och lon) ligger utanför jorden.');
  if (m.approx != null && typeof m.approx !== 'boolean') out.push('mark.approx ska vara true eller false.');
  return out;
}

/** Kontrollerar lärarfälten (lesson, #737). Returnerar problemen utan turens namn. */
function lessonProblems(l, known, tour) {
  if (!l || typeof l !== 'object' || Array.isArray(l)) return ['lärarfälten (lesson) ska vara ett objekt.'];
  const out = [];
  if (!LESSON_GRADES.includes(l.grades)) out.push(`lesson: okänd årskurs ${l.grades} (${LESSON_GRADES.join(', ')}).`);
  if (!Number.isInteger(l.minutes) || l.minutes < 10 || l.minutes > 120) out.push('lesson: minutes ska vara ett heltal 10–120.');
  if (!Array.isArray(l.curriculum) || !l.curriculum.length) out.push('lesson: kopplingen till läroplanen saknas (curriculum).');
  else l.curriculum.forEach((c, i) => {
    const where = `lesson: läroplanskoppling ${i + 1}`;
    if (!c || !isText(c.text)) out.push(`${where}: texten saknas (text.sv).`);
    if (!Array.isArray(c?.sources) || !c.sources.length) out.push(`${where}: källor saknas (sources).`);
    else for (const id of c.sources) if (known.sources && !known.sources.has(id)) out.push(`${where}: källan ${id} finns inte.`);
  });
  if (!isText(l.teacher)) out.push('lesson: lärarinstruktionen saknas (teacher.sv).');
  if (!isText(l.exitTicket)) out.push('lesson: exit ticket saknas (exitTicket.sv).');
  if (l.prerequisites != null && !isText(l.prerequisites)) out.push('lesson: förkunskaperna ska vara text per språk.');
  const tourSources = new Set((Array.isArray(tour.steps) ? tour.steps : []).flatMap(s => (Array.isArray(s?.sources) ? s.sources : [])));
  if (l.exitAnswer != null) answerProblems(l.exitAnswer, tourSources, false, 'svaret på exit ticket (exitAnswer)').forEach(p => out.push(`lesson: ${p}`));
  if (l.glossary != null) glossaryProblems(l.glossary, tourSources).forEach(p => out.push(p));
  if (l.sourceDetective != null) detectiveProblems(l.sourceDetective, tour.steps, known).forEach(p => out.push(p));
  if (l.gymnasium != null) gymnasiumProblems(l.gymnasium, known).forEach(p => out.push(p));
  if (l.lock != null) lockProblems(l.lock, known, tour).forEach(p => out.push(p));
  return out;
}

/** Fältet "För gymnasiet" (lesson.gymnasium, #3544): text per språk och minst en källa som finns i källregistret. */
function gymnasiumProblems(g, known) {
  if (!g || typeof g !== 'object' || Array.isArray(g)) return ['lesson: "För gymnasiet" (gymnasium) ska vara ett objekt.'];
  const out = [];
  if (!isText(g.text)) out.push('lesson: "För gymnasiet" saknar text (gymnasium.text.sv).');
  if (!Array.isArray(g.sources) || !g.sources.length) out.push('lesson: "För gymnasiet" saknar källor (gymnasium.sources).');
  else for (const id of g.sources) if (known.sources && !known.sources.has(id)) out.push(`lesson: "För gymnasiet": källan ${id} finns inte.`);
  return out;
}

/** Ordförklaringarna på elevbladet (lesson.glossary, #1316): 1–8 ord med förklaring per språk och källor ur turens steg. */
function glossaryProblems(list, tourSources) {
  if (!Array.isArray(list) || !list.length || list.length > 8) return ['lesson: ordförklaringarna (glossary) ska vara en lista med 1–8 ord.'];
  const out = [];
  list.forEach((g, i) => {
    const where = `lesson: ordförklaring ${i + 1}`;
    if (!g || !isText(g.term)) out.push(`${where}: ordet saknas (term.sv).`);
    if (!g || !isText(g.text)) out.push(`${where}: förklaringen saknas (text.sv).`);
    if (!Array.isArray(g?.sources) || !g.sources.length) out.push(`${where}: källor saknas (sources).`);
    else for (const id of g.sources) if (!tourSources.has(id)) out.push(`${where}: källan ${id} anges inte av något steg i turen.`);
  });
  return out;
}

const TAKEAWAY_STATUS = ['belagt', 'omtvistat', 'okant'];
/** Turens egna punkter att ta med sig (#1920): samma form som krigets story.takeaways (#500), med källa per punkt. Inte på krigsturer. */
function takeawayProblems(tour, known) {
  const out = [];
  if (!Array.isArray(tour.takeaways) || !tour.takeaways.length) return ['takeaways ska vara en lista med minst en punkt.'];
  if (tour.war != null) out.push('en krigstur visar krigets punkter, inte egna takeaways.');
  tour.takeaways.forEach((x, i) => {
    const where = `takeaways[${i + 1}]`;
    if (!x || typeof x !== 'object' || Array.isArray(x)) { out.push(`${where}: ska vara ett objekt.`); return; }
    if (!TAKEAWAY_STATUS.includes(x.status)) out.push(`${where}: okänd status ${x.status} (${TAKEAWAY_STATUS.join(', ')}).`);
    if (!isText(x.text)) out.push(`${where}: texten saknas (text.sv).`);
    if (!Array.isArray(x.sources) || !x.sources.length) out.push(`${where}: källor saknas (sources).`);
    else for (const id of x.sources) if (typeof id !== 'string' || (known.sources && !known.sources.has(id))) out.push(`${where}: källan ${id} finns inte.`);
  });
  return out;
}

/** Källdetektiven (#742): 1–2 händelser som turens steg öppnar, med 1–4 frågor per språk vardera. */
function detectiveProblems(list, steps, known) {
  if (!Array.isArray(list) || !list.length || list.length > 2) return ['lesson: källdetektiven (sourceDetective) ska vara en lista med 1–2 händelser.'];
  const opened = new Set((Array.isArray(steps) ? steps : []).map(s => s?.open).filter(Boolean));
  const out = [];
  list.forEach((d, i) => {
    const where = `lesson: källdetektiven ${i + 1}`;
    if (!d || typeof d.event !== 'string') { out.push(`${where}: händelsen saknas (event).`); return; }
    if (known.events && !known.events.has(d.event)) out.push(`${where}: händelsen ${d.event} finns inte.`);
    else if (!opened.has(d.event)) out.push(`${where}: händelsen ${d.event} öppnas inte i något steg (open).`);
    if (!Array.isArray(d.questions) || !d.questions.length || d.questions.length > 4) out.push(`${where}: frågorna ska vara en lista med 1–4 frågor.`);
    else if (!d.questions.every(isText)) out.push(`${where}: frågorna ska vara text per språk.`);
  });
  return out;
}

/**
 * Kontrollerar lektionsläget (lesson.lock, #795). Reglerna ska hindra tomma lägen: alla stegens år ligger i
 * intervallet, lagren finns, och intervallet har händelser från minst två världsdelar (sidans poäng är
 * samtidighet). Det sista kontrolleras när known.regionsIn(från, till) finns: en funktion som ger antalet
 * världsdelar med synliga händelser i intervallet. Bara tests/tour.test.mjs ger den (regionsIn där räknar händelser
 * som överlappar intervallet, inte bara de som börjar i det). scripts/validate-site.py gör inte kontrollen, för
 * världsdelen räknas ur koordinaterna med region() i js/model.js och en kopia i Python skulle glida isär; en ny
 * lektionstur med tomt intervall fångas därför av node --test 'tests/*.test.mjs', inte av valideringen av sidan.
 */
function lockProblems(k, known, tour) {
  if (!k || typeof k !== 'object' || Array.isArray(k)) return ['lesson.lock ska vara ett objekt.'];
  const out = [];
  if (k.years != null) {
    const y = k.years;
    if (!Array.isArray(y) || y.length !== 2 || !y.every(Number.isInteger) || y[0] >= y[1]) out.push('lesson.lock: years ska vara [från, till], hela år (astronomisk årsräkning) med från före till.');
    else {
      for (const s of tour?.steps ?? []) if (isNum(s?.at) && (s.at < y[0] || s.at > y[1])) out.push(`lesson.lock: steget ${s.id} (${s.at}) ligger utanför years.`);
      if (known.regionsIn) {
        const n = known.regionsIn(y[0], y[1]);
        if (n < 2) out.push(`lesson.lock: intervallet ${y[0]}–${y[1]} har händelser från ${n} världsdelar, minst två krävs.`);
      }
    }
  }
  if (k.layers != null) {
    if (!Array.isArray(k.layers) || !k.layers.length) out.push('lesson.lock: layers ska vara en lista med lager-id.');
    else for (const id of k.layers) if (typeof id !== 'string' || (known.layers && !known.layers.has(id))) out.push(`lesson.lock: lagret ${id} finns inte.`);
  }
  if (k.escape != null && typeof k.escape !== 'boolean') out.push('lesson.lock: escape ska vara true eller false.');
  return out;
}
