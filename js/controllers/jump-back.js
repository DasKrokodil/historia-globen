// En tillfällig väg tillbaka efter ett uttryckligt hopp i tid och kamera (#997).
import { formatYear } from '../model.js';
import { ui } from '../i18n.js';

/** Hur länge raden ligger kvar om ingen annan handling kommer: 20 s (WCAG 2.2.1, #1138; tidigare 8 s). */
export const JUMP_BACK_MS = 20000;

export function createJumpBack(app, { schedule = setTimeout, cancel = clearTimeout } = {}) {
  const { $, timeline, globe } = app;
  const row = $('jump-back'), text = $('jump-back-text'), button = $('jump-back-button');
  let previous = null, trigger = null, timer = null, changing = false, held = null, onBack = null, sticky = false;

  function clear() {
    if (timer != null) cancel(timer);
    timer = null;
    if (row.contains(document.activeElement)) {
      $('year-jump').focus({ preventScroll: true });
    }
    row.hidden = true;
    text.textContent = '';
    button.textContent = ui('jumpBack.back');
    previous = null;
    onBack = null;
    sticky = false;
  }

  /** Avslutar en rad som ligger kvar medan ett tema följs (#3647); en vanlig rad rörs inte. */
  function clearSticky() { if (sticky) clear(); }

  /**
   * Raden visas. Med to (året som hoppet gick till) säger raden hela hoppet, "Vi hoppade från 1325 till 763 f.Kr. · Tillbaka till 1325"
   * (ett tema som flyttar året, #3467); utan to som förut "Från 1325 · Tillbaka". back (valfri) anropas när Tillbaka trycks, före året och kameran
   * sätts tillbaka, till exempel för att avsluta ett tema vars spann inte rymmer året man kom från.
   * sticky (#3647): raden ligger kvar tills Tillbaka trycks eller clearSticky anropas (temat slutar); tiden, Spela, Escape och klick utanför
   * tar inte bort den och ingen timer går ut.
   */
  function show(before, source, { to = null, back = null, sticky: stays = false } = {}) {
    previous = before;
    sticky = stays;
    trigger = source;
    onBack = back;
    const from = formatYear(before.year);
    // Slutar året med f.Kr. blir förkortningens punkt också meningens punkt, inte två (som i platsens rad om intervallet)
    text.textContent = to == null ? ui('jumpBack.from', { year: from }) : ui('jumpBack.fromTo', { from, to: formatYear(to) }).replace(/\.\.$/, '.');
    button.textContent = to == null ? ui('jumpBack.back') : ui('jumpBack.backTo', { year: from });
    row.hidden = false;
    if (!stays) timer = schedule(clear, JUMP_BACK_MS);
  }

  /**
   * Spara utgångsläget och utför hoppet. Adressen får båda lägena även före nästa 700 ms-tick. opts.fromTo: raden säger hela hoppet, till året
   * som hoppet gick till; opts.back: se show().
   */
  function run(action, source = $('year-jump'), { fromTo = false, back = null } = {}) {
    clear();
    const before = { year: timeline.year, camera: { ...globe.view } };
    app.address?.flush();
    changing = true;
    try { action(); app.address?.flush(); } finally { changing = false; }
    show(before, source, { to: fromTo ? timeline.year : null, back });
  }

  /**
   * Erbjud vägen tillbaka till ett läge som besökaren lämnade utan att ha begärt det, till exempel när introduktionen har flyttat året (#3404, U-02)
   * eller ett tema har börjat vid sin första händelse (#3467). opts: se show().
   */
  function offer(before, source = $('year-jump'), opts = {}) {
    clear();
    show(before, source, opts);
  }

  button.addEventListener('click', () => {
    if (!previous) return;
    const saved = previous, back = onBack;
    clear();
    changing = true;
    try {
      back?.(saved);
      timeline.pause();
      timeline.year = saved.year;
      app.refresh();
      globe.flyTo(saved.camera.lat, saved.camera.lon, 300); // Globe respekterar Lugn rörelse
      globe.setZoom(saved.camera.zoom);
      app.address?.flush();
    } finally { changing = false; }
  });

  const dismiss = event => {
    if (previous && !sticky && !row.contains(event.target) && !trigger?.contains(event.target)) clear();
  };
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('wheel', dismiss, { capture: true, passive: true });
  document.addEventListener('keydown', event => {
    if (sticky) return;
    if (event.key === 'Escape') clear();
    else if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) dismiss(event);
  }, true);
  timeline.addEventListener('change', () => { if (!changing && !sticky) { held = null; clear(); } });
  timeline.addEventListener('playstate', () => { if (timeline.playing && !sticky) clear(); });
  // Bakåt i historiken rensar raden, utom när popstate är markeringen som js/controllers/back.js själv tog bort när en yta stängdes (#5074):
  // den lyssnaren körs efter denna, så frågan ställs först när alla popstate-lyssnare är klara.
  window.addEventListener('popstate', () => setTimeout(() => { if (!app.back?.ownPop) clear(); }, 0));
  return { run, offer, clear, clearSticky };
}
