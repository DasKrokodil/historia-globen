// Äldre fynd (#3726): en väg till befintliga poster före människans tidsreglage, utan att flytta dess gräns.
import { MIN_YEAR } from '../state.js';
import { isVisibleReview, formatYear } from '../model.js';
import { ui } from '../i18n.js';

export function olderFinds(events, before = MIN_YEAR) {
  return events.filter(e => isVisibleReview(e.review) && Number.isFinite(e.end) && e.end < before)
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
}

export function createOlderFinds(app) {
  const { timeline, panel, data, state, $ } = app;
  const finds = olderFinds([...data.events, ...(data.globalEvents ?? [])]);
  const button = document.createElement('button');
  button.id = 'older-finds';
  button.type = 'button';
  button.className = 'chip-btn older-finds';
  button.setAttribute('aria-controls', 'detail');
  button.textContent = ui('olderFinds.button', { n: finds.length });
  $('scale-switch').prepend(button);
  const listShown = () => !panel.detail.hidden && panel.detail.classList.contains('older-finds-list');
  const sync = () => {
    button.hidden = !finds.length || timeline.scale.from !== MIN_YEAR || timeline.locked || !!timeline.focus || !!state.focus || !!state.range || !!app.compare?.active;
    button.setAttribute('aria-expanded', String(listShown()));
  };
  button.addEventListener('click', () => {
    if (button.hidden) return;
    if (listShown()) { app.select(null, false); return; }
    timeline.pause();
    app.store.setSelected(null);
    panel.shown = null; // ett tidigare korts sena detaljladdning får inte ersätta listan
    panel.showSelection({ label: ui('olderFinds.title'), name: ui('olderFinds.title'),
      intro: ui('olderFinds.note', { year: formatYear(MIN_YEAR) }), summary: ui('olderFinds.count', { n: finds.length }),
      events: finds, eventPlaces: true, ariaLabel: ui('olderFinds.title'),
      onEvent: id => {
        if (timeline.locked || timeline.focus) return;
        timeline.year = MIN_YEAR;
        app.select(id, false);
      } });
    panel.detail.querySelector('.theme-event-list').open = true;
    panel.detail.classList.add('older-finds-list');
    sync();
  });
  const previous = panel.onDetailChange;
  panel.onDetailChange = open => {
    const active = document.activeElement;
    const returnFocus = !open && panel.detail.classList.contains('older-finds-list') && (panel.detail.contains(active) || active === document.body);
    previous?.(open);
    sync();
    if (returnFocus && !button.hidden) button.focus({ preventScroll: true });
  };
  for (const name of ['change', 'lockchange', 'focuschange']) timeline.addEventListener(name, sync);
  app.store.subscribe(sync);
  sync();
}
