// Färden (#2607, del av #565, beslut docs/beslut/2026-12-18-apollo-farden-2607.md): en schematisk bana jord–måne–landning–hemfärd i månvyns
// dialog (js/ui/moon.js), med stegen ur data/moments.json (journeys). Inget månklot och ingen ny renderingsväg: en liten SVG i dialogen.
// Banan är märkt "schematisk, inte skalenlig": jordens och månens storlek och avstånd är inte riktiga. Bara tiderna och texterna är fakta.
//
// Besökaren går mellan stegen med Föregående och Nästa (eller trycker på ett steg), och markören följer med. Spela färden stegar framåt
// av sig självt, men bara när besökaren trycker på knappen; med Lugn rörelse eller prefers-reduced-motion finns ingen sådan knapp, och
// markören hoppar direkt (css/style.css stänger av toningen). Ingenting startar av sig självt.
import { t } from '../model.js';
import { ui, LANG } from '../i18n.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NUM_LOCALE = LANG === 'en' ? 'en-GB' : LANG;
const STEP_MS = 3200;

/** Stegets plats i bilden (viewBox 400 × 190): jorden till vänster, månen till höger. Bara ritning, inga fakta. */
const AT = { launch: [76, 62], orbit: [314, 84], landing: [318, 104], surface: [318, 104], splashdown: [102, 126] };

/** Stegets tid som text, till exempel "16 juli 1969 · 13:32 UTC"; utan klockslag bara datumet. */
export function stageWhen(utc) {
  const hasTime = utc.length > 10;
  const d = new Date(hasTime ? utc : `${utc}T00:00:00Z`);
  const date = new Intl.DateTimeFormat(NUM_LOCALE, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
  if (!hasTime) return date;
  const time = new Intl.DateTimeFormat(NUM_LOCALE, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' }).format(d);
  return `${date} · ${time} UTC`;
}

const reduced = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** HTML för färden: schematisk bana, stegknappar, stegets text och noten om tiderna. srcs = färdens källor (poster ur källregistret). */
export function journeyHtml(journey, srcs = []) {
  const stages = journey.stages;
  const dots = stages.map((s, i) => { const [x, y] = AT[s.at] ?? AT.launch; return `<circle class="jn-dot" data-jn-dot="${i}" cx="${x}" cy="${y}" r="3.5"/>`; }).join('');
  const steps = stages.map((s, i) => `<li><button type="button" class="jn-step" data-jn-step="${i}" aria-label="${esc(ui('journey.stepLabel', { n: i + 1, title: t(s.title) }))}"><span class="jn-n" aria-hidden="true">${i + 1}</span><span class="jn-t">${esc(t(s.title))}</span></button></li>`).join('');
  const autoplay = reduced() ? '' : `<button type="button" class="chip-btn jn-play" data-jn-play>${esc(ui('journey.play'))}</button>`;
  const review = srcs.length ? `<p class="jn-src">${esc(ui('detail.source'))} ${srcs.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ')}</p>` : '';
  return `<section class="journey" data-journey aria-labelledby="jn-title">
    <h3 id="jn-title" class="journey-title">${esc(ui('journey.title'))}</h3>
    <figure class="jn-figure">
      <svg class="jn-svg" viewBox="0 0 400 190" role="img" aria-label="${esc(ui('journey.alt'))}" focusable="false">
        <circle class="jn-orbit" cx="330" cy="96" r="27"/>
        <path class="jn-path jn-out" d="M84 30 C150 -6 250 -2 308 70"/>
        <path class="jn-path jn-back" d="M322 124 C280 205 170 205 112 134"/>
        <circle class="jn-earth" cx="70" cy="96" r="38"/>
        <circle class="jn-moon" cx="330" cy="96" r="15"/>
        <text class="jn-label" x="70" y="156" text-anchor="middle">${esc(ui('journey.earth'))}</text>
        <text class="jn-label" x="330" y="154" text-anchor="middle">${esc(ui('journey.moon'))}</text>
        ${dots}
        <g class="jn-marker" data-jn-marker aria-hidden="true"><circle r="9" class="jn-ring"/><circle r="4" class="jn-core"/></g>
      </svg>
      <figcaption class="jn-caption">${esc(ui('journey.schematic'))}</figcaption>
    </figure>
    <ol class="jn-steps">${steps}</ol>
    <div class="jn-card" data-jn-card tabindex="-1">
      <p class="jn-when" data-jn-when></p>
      <p class="jn-text" data-jn-text></p>
    </div>
    <div class="jn-nav">
      <button type="button" class="chip-btn" data-jn-prev>${esc(ui('journey.prev'))}</button>
      <button type="button" class="chip-btn" data-jn-next>${esc(ui('journey.next'))}</button>
      ${autoplay}
    </div>
    <p class="jn-note">${esc(t(journey.note))}</p>
    ${review}
  </section>`;
}

/** Kopplar knapparna i färden under root. say(text) läser upp steget i dialogens aria-live-rad. Returnerar { stop } som stoppar uppspelningen. */
export function wireJourney(root, journey, say = () => {}) {
  const stages = journey.stages;
  let at = 0, timer = null;
  const q = sel => root.querySelector(sel);
  const marker = q('[data-jn-marker]');
  const play = q('[data-jn-play]');
  const stop = () => { if (timer) clearInterval(timer); timer = null; if (play) play.textContent = ui('journey.play'); };
  const show = (i, speak = true) => {
    at = Math.max(0, Math.min(stages.length - 1, i));
    const s = stages[at], [x, y] = AT[s.at] ?? AT.launch;
    marker.style.transform = `translate(${x}px, ${y}px)`;
    q('[data-jn-when]').textContent = `${at + 1} / ${stages.length} · ${t(s.title)} · ${stageWhen(s.utc)}`;
    q('[data-jn-text]').textContent = t(s.text);
    root.querySelectorAll('[data-jn-step]').forEach((b, k) => { b.classList.toggle('on', k === at); b.classList.toggle('done', k < at); if (k === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    root.querySelectorAll('[data-jn-dot]').forEach((d, k) => d.classList.toggle('on', k <= at));
    q('[data-jn-prev]').disabled = at === 0;
    q('[data-jn-next]').disabled = at === stages.length - 1;
    if (speak) say(`${t(s.title)}. ${stageWhen(s.utc)}. ${t(s.text)}`);
  };
  root.addEventListener('click', ev => {
    const step = ev.target.closest('[data-jn-step]');
    if (step) { stop(); show(Number(step.dataset.jnStep)); }
    else if (ev.target.closest('[data-jn-prev]')) { stop(); show(at - 1); }
    else if (ev.target.closest('[data-jn-next]')) { stop(); show(at + 1); }
    else if (ev.target.closest('[data-jn-play]')) {
      if (timer) return stop();
      if (at === stages.length - 1) show(0);
      play.textContent = ui('journey.pause');
      timer = setInterval(() => { if (at >= stages.length - 1) return stop(); show(at + 1); if (at >= stages.length - 1) stop(); }, STEP_MS);
    }
  });
  show(0, false);
  return { stop, show, get at() { return at; } };
}
