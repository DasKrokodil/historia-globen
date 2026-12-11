// En tillfällig väg tillbaka efter ett uttryckligt hopp i tid och kamera (#997).
import { formatYear } from '../model.js';
import { ui } from '../i18n.js';

/** Hur länge raden ligger kvar om ingen annan handling kommer: 20 s (WCAG 2.2.1, #1138; tidigare 8 s). */
export const JUMP_BACK_MS = 20000;

export function createJumpBack(app, { schedule = setTimeout, cancel = clearTimeout } = {}) {
  const { $, timeline, globe } = app;
  const row = $('jump-back'), text = $('jump-back-text'), button = $('jump-back-button');
  let previous = null, trigger = null, timer = null, changing = false, held = null;

  function clear() {
    if (timer != null) cancel(timer);
    timer = null;
    if (row.contains(document.activeElement)) {
      $('year-jump').focus({ preventScroll: true });
    }
    row.hidden = true;
    text.textContent = '';
    previous = null;
  }

  /** Spara utgångsläget och utför hoppet. Adressen får båda lägena även före nästa 700 ms-tick. */
  function run(action, source = $('year-jump')) {
    clear();
    const before = { year: timeline.year, camera: { ...globe.view } };
    app.address?.flush();
    changing = true;
    try { action(); app.address?.flush(); } finally { changing = false; }
    previous = before;
    trigger = source;
    text.textContent = ui('jumpBack.from', { year: formatYear(before.year) });
    row.hidden = false;
    timer = schedule(clear, JUMP_BACK_MS);
  }

  /**
   * Hoppet först, raden sedan (#3404): introduktionen flyttar året när den öppnas, men en "Från 1325 · Tillbaka"-rad mitt i dialogen
   * vore bara i vägen. Utgångsläget sparas när hoppet görs, och raden visas när `release()` anropas (när introduktionen stängs).
   * Står året då kvar där hoppet slutade visas raden; har det ändrats av något annat (timeline 'change' utanför hoppet) tappas utgångsläget,
   * som vid ett vanligt hopp. Escape och klick stänger inte det sparade läget, eftersom de används för att stänga introduktionen.
   */
  function defer(action) {
    clear();
    held = { year: timeline.year, camera: { ...globe.view } };
    app.address?.flush();
    changing = true;
    try { action(); app.address?.flush(); } finally { changing = false; }
  }
  function release(source = $('year-jump')) {
    const before = held;
    held = null;
    if (!before || before.year === timeline.year) return;
    previous = before;
    trigger = source;
    text.textContent = ui('jumpBack.from', { year: formatYear(before.year) });
    row.hidden = false;
    timer = schedule(clear, JUMP_BACK_MS);
  }

  button.addEventListener('click', () => {
    if (!previous) return;
    const saved = previous;
    clear();
    changing = true;
    try {
      timeline.pause();
      timeline.year = saved.year;
      app.refresh();
      globe.flyTo(saved.camera.lat, saved.camera.lon, 300); // Globe respekterar Lugn rörelse
      globe.setZoom(saved.camera.zoom);
      app.address?.flush();
    } finally { changing = false; }
  });

  const dismiss = event => {
    if (previous && !row.contains(event.target) && !trigger?.contains(event.target)) clear();
  };
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('wheel', dismiss, { capture: true, passive: true });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') clear();
    else if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) dismiss(event);
  }, true);
  timeline.addEventListener('change', () => { if (!changing) { held = null; clear(); } });
  timeline.addEventListener('playstate', () => { if (timeline.playing) clear(); });
  window.addEventListener('popstate', clear);
  return { run, clear, defer, release };
}
