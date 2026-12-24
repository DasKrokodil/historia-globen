import { starta, esc, kalla, asterisk, TITEL, STOD } from './skiss.js';
// Källan ligger utanför <details>, så att den syns även när rutan är stängd. Ingen h4 i <summary>: skärmläsare läser det olika.
starta((t, id) => `<aside class="vp vp-fall" aria-labelledby="${id}"><details><summary>${asterisk}<span><span class="vp-h" id="${id}">${TITEL}</span>${t.vem ? `<span class="vp-vem">${esc(t.vem)}</span>` : ''}</span></summary><p class="vp-stod">${STOD}</p><p class="vp-text">${esc(t.text)}</p></details>${kalla(t)}</aside>`);
