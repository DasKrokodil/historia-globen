// Quizet "Vad hände samtidigt som …?" (#65, Rikards beslut 2026-11-06): frågorna byggs ur befintliga fun facts,
// och inga nya fakta skrivs. Filen har inga importer från webbläsaren och testas i node (tests/quiz.test.mjs).
//
// En fråga: händelse A ur en fun fact, och tre svar. Rätt svar är en annan händelse B i samma fun fact.
// De två felaktiga svaren hämtas ur datan med regler som gör dem säkert fel:
// - händelsen syns (isVisible), har precision ≥ 7 (århundrade eller bättre) och ett spann på högst 50 år;
// - både start och slut ligger minst 200 år från både A:s och B:s spann;
// - den hör inte till samma fun fact och inte till samma krig (partOf) som A eller B.
// Finns inte två sådana händelser hoppas fun facten över.
//
// A och B måste pågå minst ett gemensamt år, enligt definitionen av "samtidigt" i js/samtidighet.js (#1311,
// docs/beslut/2026-11-13-definition-av-samtidigt.md). Förut godtogs par upp till 50 år isär. Fun facts som är
// "nära i tid" eller jämför avstånd (Kleopatra levde närmare månlandningen än pyramidbygget) blir inga sådana frågor.
// MIN_GAP är något annat: en marginal för osäkra årtal, så att ett felsvar aldrig kan råka vara samtidigt.
//
// Svårare felsvar (#1314, steg 1): av de säkert felaktiga svaren väljs de som liknar frågan mest, så att rätt svar inte går
// att gissa på namnet. Likhet = samma världsdel och samma kategori som A eller B; bland de likaste väljs de som ligger
// närmast i tid (men aldrig närmare än MIN_GAP). De två felsvaren dras bland de HARD_POOL närmaste, så att samma fråga
// inte alltid får samma svar. Världsdelen ges av anroparen (regionOf, region() i js/model.js) så att filen förblir utan importer.
import { gapBetween, together, isApprox, roundGap } from './samtidighet.js';

export const MIN_GAP = 200;
export const MAX_SPAN = 50;
export const MIN_PRECISION = 7;
export const HARD_POOL = 6;      // felsvaren dras bland så här många av de mest lika
export const NEAR_BUCKET = 300;  // år: avstånd i tid inom samma steg räknas som lika nära

/** Avståndet i år från year till spannet [start, end] (0 när året ligger inom spannet). */
export const distance = (year, e) => (year < e.start ? e.start - year : year > e.end ? year - e.end : 0);

export { gapBetween, isApprox, roundGap };

/** Paren [A, B] ur fun factens synliga händelser som pågår minst ett gemensamt år (samtidigt). */
export function closePairs(funfact, byId, isVisible) {
  const own = (funfact.events ?? []).map(id => byId[id]).filter(e => e && isVisible(e.review));
  const pairs = [];
  for (const a of own) for (const b of own) if (a !== b && together([a, b])) pairs.push([a, b]);
  return pairs;
}

/**
 * Datan utan händelserna i exclude (fältet i data/quiz.json, #4981): de blir varken fråga, rätt svar eller felsvar, och en
 * missuppfattning som hör till en sådan händelse blir ingen Sant eller myt-fråga. Reglerna nedan får bara den här datan.
 */
export function quizPool({ events, byId, misconceptions }, exclude = []) {
  const ute = new Set(exclude);
  if (!ute.size) return { events, byId, misconceptions };
  return {
    events: events.filter(e => !ute.has(e.id)),
    byId: Object.fromEntries(Object.entries(byId).filter(([id]) => !ute.has(id))),
    misconceptions: misconceptions?.filter(m => !m.events?.some(id => ute.has(id))),
  };
}

/** Kriget som händelsen hör till, eller händelsen själv om den är ett krig. */
const warOf = e => e.partOf ?? (e.kind === 'war' ? e.id : null);

/** Är händelsen e ett säkert felaktigt svar när frågan gäller A och rätt svar är B? */
export function isSafelyWrong(e, a, b, funfact, isVisible) {
  if (!e || !isVisible(e.review)) return false;
  if (!(e.precision >= MIN_PRECISION) || e.end - e.start > MAX_SPAN) return false;
  if (funfact.events.includes(e.id)) return false;
  const wars = new Set([warOf(a), warOf(b)].filter(Boolean));
  if (warOf(e) && wars.has(warOf(e))) return false;
  return [a, b].every(x => distance(e.start, x) >= MIN_GAP && distance(e.end, x) >= MIN_GAP);
}

/** Alla säkert felaktiga svar för frågan om A med rätt svar B. */
export const wrongAnswers = (events, a, b, funfact, isVisible) => events.filter(e => isSafelyWrong(e, a, b, funfact, isVisible));

/**
 * Hur svårt ett felsvar e är för frågan om A med rätt svar B: större är svårare. Poäng för samma världsdel och samma
 * kategori som A eller B (regionOf(e) ger världsdelen eller null), och mindre avstånd i tid ger högre poäng.
 */
export function hardness(e, a, b, regionOf = () => null) {
  const re = regionOf(e);
  const sameRegion = re != null && [a, b].some(x => regionOf(x) === re);
  const sameCategory = e.category != null && [a, b].some(x => x.category === e.category);
  const near = Math.min(distance(e.start, a), distance(e.end, a), distance(e.start, b), distance(e.end, b));
  return { likeness: (sameRegion ? 1 : 0) + (sameCategory ? 1 : 0), bucket: Math.floor(near / NEAR_BUCKET), sameRegion, sameCategory };
}

/**
 * Två felsvar bland de säkert felaktiga. Likheten går först: den högsta likhet som minst två svar har avgör vilka som
 * kommer ifråga. Bland dem ligger de som är närmast i tid först, och de HARD_POOL närmaste blandas så att samma fråga
 * inte alltid får samma svar. Färre än två säkert felaktiga ger färre än två.
 */
export function pickWrong(candidates, a, b, regionOf = () => null, rnd = Math.random) {
  const scored = shuffle(candidates, rnd).map(e => ({ e, h: hardness(e, a, b, regionOf) }));
  let level = 2;
  while (level > 0 && scored.filter(x => x.h.likeness >= level).length < 2) level -= 1;
  const pool = scored.filter(x => x.h.likeness >= level);
  pool.sort((x, y) => x.h.bucket - y.h.bucket); // stabil: lika nära behåller den blandade ordningen
  return shuffle(pool.slice(0, HARD_POOL).map(x => x.e), rnd).slice(0, 2);
}

/**
 * Fun facts som kan bli frågor: synliga och med minst ett par synliga händelser som ligger nära i tid.
 * byId: händelserna efter id.
 */
export function quizFunfacts(funfacts, byId, isVisible) {
  return funfacts.filter(f => isVisible(f.review) && closePairs(f, byId, isVisible).length > 0);
}

/** Blandar en kopia av listan (Fisher–Yates) med slumpfunktionen rnd (0 ≤ rnd() < 1). */
export function shuffle(list, rnd = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * En fråga ur fun facten, eller null när den inte har två synliga händelser nära i tid eller två säkert felaktiga svar.
 * Ger { funfact, a, answer, options } där options är tre händelser i blandad ordning (answer är en av dem).
 */
export function makeQuestion(funfact, byId, events, isVisible, rnd = Math.random, regionOf = () => null) {
  const pairs = closePairs(funfact, byId, isVisible);
  if (!pairs.length) return null;
  const [a, answer] = pairs[Math.floor(rnd() * pairs.length)];
  const wrong = pickWrong(wrongAnswers(events, a, answer, funfact, isVisible), a, answer, regionOf, rnd);
  if (wrong.length < 2) return null;
  return { funfact, a, answer, options: shuffle([answer, ...wrong], rnd) };
}

/**
 * Nästa fråga: fun facterna i blandad ordning, utan att upprepa de redan ställda (asked, en mängd med id)
 * förrän alla har kommit. Ger null när ingen fun fact kan bli en fråga.
 */
export function nextQuestion(funfacts, byId, events, isVisible, asked = new Set(), rnd = Math.random, regionOf = () => null) {
  const pool = quizFunfacts(funfacts, byId, isVisible);
  const fresh = pool.filter(f => !asked.has(f.id));
  for (const f of [...shuffle(fresh, rnd), ...shuffle(pool, rnd)]) {
    const q = makeQuestion(f, byId, events, isVisible, rnd, regionOf);
    if (q) return q;
  }
  return null;
}

// Sant eller myt? (#846, beslut 2026-11-12): påståenden ur data/missuppfattningar.json (#838). Besökaren gissar först,
// sant eller myt, och får sedan vad källorna säger, varifrån missuppfattningen kommer och källorna. Inga nya fakta
// skrivs. Alla poster är missuppfattningar, så rätt svar är alltid "myt"; därför räknas de inte i poängen
// (annars skulle mönstret ge poäng utan kunskap). Var tredje fråga är en sådan, när det finns några (turnKind).

/** Missuppfattningar som kan bli frågor: synliga och med påstående och svar. */
export const quizMyths = (myths, isVisible) => (myths ?? []).filter(m => isVisible(m.review) && m.claim && m.truth);

/**
 * Vilken sorts fråga är nummer n (0, 1, 2 …)? Samtidighet, Sant eller myt, tid och "Ordna i tid" (#3539) turas om i en
 * period om sex: var tredje fråga är Sant eller myt (#846), och samtidighet kommer två gånger. Saknas frågor av en sort
 * blir det en samtidighetsfråga i stället (js/ui/quiz.js).
 */
export const turnKind = n => ['together', 'myth', 'time', 'together', 'order', 'myth'][n % 6];
/** Är fråga nummer n en Sant eller myt-fråga? */
export const isMythTurn = n => turnKind(n) === 'myth';

/** Nästa missuppfattning i blandad ordning, utan att upprepa de redan ställda förrän alla har kommit; annars null. */
export function nextMyth(myths, isVisible, asked = new Set(), rnd = Math.random) {
  const pool = quizMyths(myths, isVisible);
  if (!pool.length) return null;
  const fresh = pool.filter(m => !asked.has(m.id));
  return shuffle(fresh.length ? fresh : pool, rnd)[0];
}

// Sanna påståenden i Sant eller myt? (#3540, steg ur #1314, beslut 2026-12-13): hälften av frågorna är sanna. Ett sant
// påstående är en missuppfattnings `trueClaim`: samma uppgift som `truth`, formulerad som ett påstående, så att källorna
// och granskningen är desamma och inga nya fakta skrivs. Eftersom svaret nu varierar räknas frågorna i poängen, men bara
// när det finns minst ett sant påstående (annars är rätt svar alltid myt, som förut).

/** Missuppfattningar som har ett sant påstående, bland de synliga som kan bli frågor. */
export const quizTrueClaims = (myths, isVisible) => quizMyths(myths, isVisible).filter(m => m.trueClaim && Object.keys(m.trueClaim).length);

/** Är Sant eller myt-fråga nummer k (0, 1, 2 …) en med sant påstående? Varannan, och den första är en myt. */
export const isTrueClaimTurn = k => k % 2 === 1;

/**
 * Nästa Sant eller myt-fråga: { myth, isTrue, counted }. isTrue: påståendet är det sanna (myth.trueClaim), annars myten
 * (myth.claim). counted: frågan räknas i poängen (det finns sanna påståenden, så rätt svar varierar). Turen k avgör om
 * ett sant påstående önskas; finns inget faller det tillbaka på en myt. Redan ställda (asked) upprepas inte förrän alla har kommit.
 */
export function nextMythQuestion(myths, isVisible, asked = new Set(), k = 0, rnd = Math.random) {
  const trues = quizTrueClaims(myths, isVisible);
  const counted = trues.length > 0;
  if (counted && isTrueClaimTurn(k)) {
    const fresh = trues.filter(m => !asked.has(m.id));
    return { myth: shuffle(fresh.length ? fresh : trues, rnd)[0], isTrue: true, counted };
  }
  const myth = nextMyth(myths, isVisible, asked, rnd);
  return myth ? { myth, isTrue: false, counted } : null;
}

// Tid och samtidighet (#846, beslut 2026-11-12): frågor ur data/quiz.json. En fråga pekar bara på händelser med id;
// svaret och avståndet räknas fram ur händelsernas årtal, så att siffrorna går att räkna fram (Källpolicy punkt 5).

export const MIN_ORDER_GAP = 50;   // år mellan starterna i "Vad kom först?"
// En post får ange ett kortare avstånd med minGap (heltal 2–49, #3541: kalla kriget rymmer bara 41 år). Då får inga händelser i frågan ha
// ungefärligt årtal, eftersom ett osäkert årtal inte bär en ordning på några få år.
export const MIN_POST_GAP = 2;
export const gapOf = post => (Number.isInteger(post?.minGap) && post.minGap >= MIN_POST_GAP && post.minGap < MIN_ORDER_GAP ? post.minGap : MIN_ORDER_GAP);
const tooUncertain = (post, approx) => approx && gapOf(post) < MIN_ORDER_GAP;
export const MIN_CLOSER_DIFF = 100; // år mellan avstånden i "Vad låg närmast?"

/**
 * En fråga ur en post i data/quiz.json, eller null när händelserna saknas, inte syns eller inte ger ett tydligt svar.
 * kind 'first': { kind, options: [a, b], answer, gap, approx } där answer började först och gap är år mellan starterna.
 * kind 'closer': { kind, subject, options: [b, c], answer, gaps: { [id]: år }, approx } där answer ligger närmast subject.
 */
export function timeQuestion(post, byId, isVisible) {
  const es = (post.events ?? []).map(id => byId[id]);
  if (!es.length || es.some(e => !e || !isVisible(e.review))) return null;
  const approx = es.some(isApprox);
  if (post.kind === 'first' && es.length === 2) {
    const [a, b] = es;
    const gap = Math.abs(a.start - b.start);
    if (gap < gapOf(post) || tooUncertain(post, approx)) return null;
    return { post, kind: 'first', options: [a, b], answer: a.start < b.start ? a : b, gap, approx };
  }
  if (post.kind === 'closer' && es.length === 3) {
    const [subject, b, c] = es;
    const gb = gapBetween(subject, b), gc = gapBetween(subject, c);
    if (Math.abs(gb - gc) < MIN_CLOSER_DIFF) return null;
    return { post, kind: 'closer', subject, options: [b, c], answer: gb < gc ? b : c, gaps: { [b.id]: gb, [c.id]: gc }, approx };
  }
  return null;
}

/** Fun facten som handlar om just frågans händelser (alla dess händelser finns i fun facten), eller null. */
export const funfactFor = (q, funfacts, isVisible) => (funfacts ?? []).find(f => isVisible(f.review)
  && (q.post.events ?? []).every(id => f.events?.includes(id))) ?? null;

/** Nästa tidsfråga i blandad ordning, utan upprepning förrän alla har kommit; null när ingen post ger en fråga. */
export function nextTime(posts, byId, isVisible, asked = new Set(), rnd = Math.random) {
  const pool = (posts ?? []).map(p => timeQuestion(p, byId, isVisible)).filter(Boolean);
  if (!pool.length) return null;
  const fresh = pool.filter(q => !asked.has(q.post.id));
  const q = shuffle(fresh.length ? fresh : pool, rnd)[0];
  return { ...q, options: shuffle(q.options, rnd) };
}

// Ordna i tid (#3539, steg 2 i #1314): tre eller fyra händelser som ska läggas i tidsordning. Posten i data/quiz.json har
// kind 'order' och bara händelsernas id; ordningen räknas fram ur händelsernas starter, så att inga årtal skrivs två gånger.
// Mellan två grannar i ordningen måste det vara minst MIN_ORDER_GAP år (som i "Vad kom först?"), så att ordningen inte
// hänger på osäkra årtal. Idén kommer ur benchmarken Wikitrivia; vi lånar frågetypen, inte innehållet.

export const ORDER_SIZES = [3, 4];

/**
 * En fråga ur en post med kind 'order', eller null när händelser saknas, inte syns eller ligger för nära varandra.
 * Ger { post, kind: 'order', answer: händelserna äldst först, options: samma händelser i en annan ordning, approx }.
 */
export function orderQuestion(post, byId, isVisible, rnd = Math.random) {
  if (post.kind !== 'order' || !ORDER_SIZES.includes(post.events?.length)) return null;
  const es = post.events.map(id => byId[id]);
  if (es.some(e => !e || !isVisible(e.review))) return null;
  if (new Set(post.events).size !== es.length) return null;
  const answer = [...es].sort((a, b) => a.start - b.start);
  for (let i = 1; i < answer.length; i++) if (answer[i].start - answer[i - 1].start < gapOf(post)) return null;
  if (tooUncertain(post, answer.some(isApprox))) return null;
  let options = shuffle(answer, rnd);
  // Aldrig redan rätt från början: då skulle det räcka att trycka uppifrån och ned
  if (options.every((e, i) => e === answer[i])) options = [...answer.slice(1), answer[0]];
  return { post, kind: 'order', answer, options, approx: answer.some(isApprox) };
}

/** Är ordningen order (en lista händelse-id eller händelser) exakt rätt för frågan q? */
export const isOrderRight = (q, order) => order.length === q.answer.length
  && order.every((x, i) => (x?.id ?? x) === q.answer[i].id);

/** Nästa ordningsfråga i blandad ordning, utan upprepning förrän alla har kommit; null när ingen post ger en fråga. */
export function nextOrder(posts, byId, isVisible, asked = new Set(), rnd = Math.random) {
  const pool = (posts ?? []).map(p => orderQuestion(p, byId, isVisible, rnd)).filter(Boolean);
  if (!pool.length) return null;
  const fresh = pool.filter(q => !asked.has(q.post.id));
  return shuffle(fresh.length ? fresh : pool, rnd)[0];
}
