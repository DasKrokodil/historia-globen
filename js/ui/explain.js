// "Vad är det här?" (#4360, T-13): högst en rad förklaring syns i en ruta från början, och resten ligger bakom en fällbar rad. Raden är en riktig knapp
// med aria-expanded och aria-controls (inte details/summary, så att samma markup går att bygga både i index.html och i de rutor som ritas om, till exempel
// Sök), och förklaringen är en vanlig löptext som skärmläsare läser när den fälls ut.
//
// Raden är ingen ruta och ingår inte i stängregistret (js/surfaces.js): den fäller bara ut text i en ruta som redan är öppen, och rutans stängning tar
// den med sig. Valet (utfälld eller ihopfälld) minns i sessionen per id, så att en ruta som ritas om (Sök vid varje tecken) inte fäller ihop raden.
//
// Markup (samma i index.html och här):
//   <div class="explain"><button class="explain-btn btn-tertiary" aria-expanded="false" aria-controls="ID">Vad är det här?</button>
//     <div id="ID" class="explain-body" hidden>…</div></div>
// En enda lyssnare på dokumentet sköter alla rader; modulen sätter den när den laddas.
import { ui } from '../i18n.js';

const opened = new Set();

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Markup för en fällbar rad. bodyHtml är redan avskiljd text (anroparen escapar). label: knappens text, standard "Vad är det här?". */
export function explainHtml(id, bodyHtml, label = ui('explain.button')) {
  const open = opened.has(id);
  return `<div class="explain"><button type="button" class="explain-btn btn-tertiary" aria-expanded="${open}" aria-controls="${esc(id)}">${esc(label)}</button>`
    + `<div id="${esc(id)}" class="explain-body"${open ? '' : ' hidden'}>${bodyHtml}</div></div>`;
}

/** Samma rad som DOM-noder (Dagens citat). body är noder eller text. */
export function explainEl(id, body, label = ui('explain.button')) {
  const root = document.createElement('div');
  root.className = 'explain';
  const open = opened.has(id);
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'explain-btn btn-tertiary';
  button.setAttribute('aria-expanded', String(open)); button.setAttribute('aria-controls', id);
  button.textContent = label;
  const box = document.createElement('div');
  box.id = id; box.className = 'explain-body'; box.hidden = !open;
  box.append(...[].concat(body));
  root.append(button, box);
  return root;
}

/** Fäller ut eller ihop raden som knappen hör till. Ger det nya läget. */
export function toggleExplain(button, force = null) {
  const id = button.getAttribute('aria-controls');
  const box = id && document.getElementById(id);
  if (!box) return false;
  const open = force ?? button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(open));
  box.hidden = !open;
  if (open) opened.add(id); else opened.delete(id);
  return open;
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', ev => {
    const button = ev.target instanceof Element ? ev.target.closest('.explain-btn') : null;
    if (button) toggleExplain(button);
  });
}
