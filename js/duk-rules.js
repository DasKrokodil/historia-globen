// Duken (#4223): reglerna för klassrummets projektorläge. Ren modul utan DOM, så att den går att prova i node (tests/duk-rules.test.mjs).
// Duken är lektionsläget (#795) i ett lugnare skick: stort årtal och stor text, en sak i taget. Inget nytt innehåll och inget nytt datafält:
// stegen, frågorna och de möjliga svaren (step.question, step.answer, lesson.exitTicket, lesson.exitAnswer) kommer ur turerna i data/turer/.

export const PHASES = ['beratta', 'samtal', 'exit'];

/**
 * Lektionen som en rad ögonblick: för varje steg Berätta, och Samtal när steget har en fråga; sist den avslutande frågan
 * (lesson.exitTicket) när lektionen har en. { i: stegets index, phase }.
 */
export function moments(tour) {
  const out = [];
  (tour?.steps ?? []).forEach((s, i) => {
    out.push({ i, phase: 'beratta' });
    if (s.question) out.push({ i, phase: 'samtal' });
  });
  if (tour?.lesson?.exitTicket && out.length) out.push({ i: tour.steps.length - 1, phase: 'exit' });
  return out;
}

/** Första ögonblicket i steg i (Berätta), eller 0 när steget inte finns. */
export function firstMoment(ms, i) {
  const k = ms.findIndex(m => m.i === i && m.phase === 'beratta');
  return k < 0 ? 0 : k;
}

/** Nästa ögonblick åt d (+1 eller -1), kvar på samma plats vid kanten. */
export function stepMoment(ms, at, d) {
  return Math.max(0, Math.min(ms.length - 1, at + d));
}

/**
 * Tidsremsans prickar: stegens år som procent av lektionens spann (lock.years, annars första och sista stegets år), så att avståndet
 * i tid syns. Ett spann utan bredd ger lika avstånd.
 */
export function ribbonPercents(steps, years = null) {
  const ats = steps.map(s => s.at);
  const [a, b] = years && years.length === 2 ? years : [Math.min(...ats), Math.max(...ats)];
  const span = b - a;
  if (!(span > 0)) return ats.map((_, i) => (ats.length > 1 ? (i / (ats.length - 1)) * 100 : 50));
  return ats.map(y => Math.max(0, Math.min(100, ((y - a) / span) * 100)));
}

/**
 * Vad en tangent gör i duken: 'next', 'prev', 'answer', 'escape' eller null. Fjärrkontrollen (en presentationsklicker) skickar PageDown och
 * PageUp. Mellanslag ingår inte: det trycker på knappen som har fokus. Inget görs i fält, reglage eller med en modifierare.
 */
export function keyAction(e) {
  if (!e || e.ctrlKey || e.metaKey || e.altKey) return null;
  const el = e.target;
  const tag = String(el?.tagName ?? '').toLowerCase();
  if (['input', 'textarea', 'select'].includes(tag) || el?.isContentEditable || el?.getAttribute?.('role') === 'slider') return null;
  switch (e.key) {
    case 'PageDown': case 'ArrowRight': return 'next';
    case 'PageUp': case 'ArrowLeft': return 'prev';
    case 's': case 'S': return 'answer';
    case 'Escape': return 'escape';
    default: return null;
  }
}

/** Texten för ögonblicket: det som visas stort. Ger { label, text, answer } för Samtal och avslutande fråga, annars null. */
export function talkOf(tour, m, t) {
  if (!tour || !m) return null;
  if (m.phase === 'samtal') { const s = tour.steps[m.i]; return { kind: 'samtal', text: t(s.question), answer: s.answer?.text ? t(s.answer.text) : '' }; }
  if (m.phase === 'exit') return { kind: 'exit', text: t(tour.lesson.exitTicket), answer: tour.lesson.exitAnswer?.text ? t(tour.lesson.exitAnswer.text) : '' };
  return null;
}
