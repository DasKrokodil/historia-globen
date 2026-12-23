// Listan för en klunga av Visste du?-märken på tidslinjen i smal skärm (#4409). Tidsreglaget (js/timeline.js) slår ihop märken som
// ligger tätt och säger till med händelsen `cluster`; här visas de ingående korten, och ett val går till kortets år och öppnar det.
// Rutan är en popover i stängregistret (js/surfaces.js): Escape, en annan ruta och ett tryck utanför stänger den.
import { formatYear } from '../model.js';

const narrow = matchMedia('(max-width: 760px)');

export function createFfCluster({ root, title, list, close, track, timeline, surfaces, onPick }) {
  const hide = (refocus = false) => {
    if (root.hidden) return;
    root.hidden = true;
    if (refocus) track.focus({ preventScroll: true });
  };
  const show = ({ label, marks }) => {
    title.textContent = label;
    list.replaceChildren(...marks.map(mark => {
      const item = document.createElement('li'), button = document.createElement('button'), year = document.createElement('span'), text = document.createElement('span');
      button.type = 'button'; button.dataset.id = mark.id;
      year.className = 'ff-cluster-year';
      year.textContent = mark.from === mark.to ? formatYear(mark.from) : `${formatYear(mark.from)}–${formatYear(mark.to)}`;
      text.className = 'ff-cluster-text'; text.textContent = mark.text;
      button.append(year, text);
      button.addEventListener('click', () => { hide(); onPick(mark); });
      item.append(button);
      return item;
    }));
    // Rutan står strax ovanför tidsraden, hur hög den än är
    root.style.bottom = `${Math.round(innerHeight - (track.closest('.timebar') ?? track).getBoundingClientRect().top + 8)}px`;
    root.hidden = false;
    list.scrollTop = 0;
    close.focus({ preventScroll: true });
  };
  close.addEventListener('click', () => hide(true));
  document.addEventListener('pointerdown', e => { if (!root.hidden && !root.contains(e.target)) hide(); });
  timeline.addEventListener('cluster', e => show(e.detail));
  timeline.addEventListener('lockchange', () => hide());
  timeline.addEventListener('focuschange', () => hide());
  narrow.addEventListener('change', () => hide());
  surfaces.watch('ff-cluster', root, 'popover', hide, { opener: track });
  return { hide };
}
