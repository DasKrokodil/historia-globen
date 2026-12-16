// Dagens fråga (#2666): samma befintliga quizfråga för alla med samma kalenderdatum.
import { makeQuestion } from './quiz-rules.js';
import { dayNumber, quoteForDay } from './citat-rules.js';

const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

// Ett eget, stabilt slumptillstånd per fun fact. Varken språk eller besökshistorik ingår.
function randomFor(id) {
  let state = 2166136261;
  for (const c of id) state = Math.imul(state ^ c.codePointAt(0), 16777619) >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let n = Math.imul(state ^ state >>> 15, state | 1);
    n ^= n + Math.imul(n ^ n >>> 7, n | 61);
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}

/** En giltig samtidighetsfråga, med citatens befintliga växling mellan världsdelar och tider. */
export function dailyQuestion(funfacts, index, events, isVisible, date = new Date(), regionOf = () => null) {
  const sortedEvents = [...events].sort(byId);
  const candidates = [...funfacts].sort(byId).filter(f => isVisible(f.review)).flatMap(f => {
    const stable = { ...f, events: [...f.events].sort() };
    const question = makeQuestion(stable, index, sortedEvents, isVisible, randomFor(f.id), regionOf);
    return question ? [{ id: f.id, year: question.a.start, question }] : [];
  });
  return quoteForDay(candidates, dayNumber(date), c => regionOf(c.question.a))?.question ?? null;
}
