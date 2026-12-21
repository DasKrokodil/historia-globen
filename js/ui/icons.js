// Delade spelikoner (#4346, fynd I-11): spela, pausa och spela igen som SVG. Samma banor används av Spela-knappen i tidsraden
// (js/timeline.js) och av alla knappar som tidigare hade textteckenet U+25B6 i texten. Det kan visas som en färgad emoji
// på iOS och följer inte textfärgen, så inget textmärke för spela/pausa får finnas i gränssnittet (prov: tests/spelikoner.test.mjs).
// Ikonen är ren dekor (aria-hidden) och ärver textfärgen; namnet bredvid står kvar i texten och är det som läses upp.

/** Banor i en ruta på 16 × 16. Spela-knappens egen ikon i index.html (#play-icon) har samma bana som play. */
export const ICON_PATHS = Object.freeze({
  play: 'M4 2.5v11l9-5.5z',
  pause: 'M4 2.5h3v11H4zM9 2.5h3v11H9z',
  again: 'M8 2.5V0L4.2 3.6 8 7.2V4.5a3.5 3.5 0 1 1-3.5 3.5h-2A5.5 5.5 0 1 0 8 2.5z',
});

/** SVG-text för en ikon (play, pause, again) i textstorlek; end: ikonen står efter texten (marginalen byter sida). */
export function iconSvg(name, { end = false } = {}) {
  const d = ICON_PATHS[name];
  if (!d) return '';
  return `<svg class="btn-ico${end ? ' btn-ico-end' : ''}" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="${d}" fill="currentColor"/></svg>`;
}

function iconNode(name, opts) {
  const tpl = document.createElement('template');
  tpl.innerHTML = iconSvg(name, opts);
  return tpl.content.firstElementChild;
}

/** Sätter in ikonerna i knappar som har data-icon="play" (före texten) eller data-icon-end="play" (efter texten) i index.html. */
export function applyIcons(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) {
    if (el.querySelector(':scope > .btn-ico')) continue;
    const node = iconNode(el.dataset.icon);
    if (node) el.prepend(node);
  }
  for (const el of root.querySelectorAll('[data-icon-end]')) {
    if (el.querySelector(':scope > .btn-ico-end')) continue;
    const node = iconNode(el.dataset.iconEnd, { end: true });
    if (node) el.append(node);
  }
}

/** Byter hela innehållet i en knapp mot ikon + text (ikonen först, eller sist med end: true). Texten sätts som text, aldrig som HTML. */
export function setIconLabel(el, name, label, { end = false } = {}) {
  const node = iconNode(name, { end });
  const text = document.createTextNode(label);
  el.replaceChildren(...(end ? [text, node] : [node, text]).filter(Boolean));
}
