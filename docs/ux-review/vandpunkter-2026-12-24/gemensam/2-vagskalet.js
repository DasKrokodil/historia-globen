import { starta, esc, kalla, vagskal, TITEL, STOD } from './skiss.js';
starta((t, id) => `<aside class="vp vp-vag" aria-labelledby="${id}"><div class="vp-hal">${vagskal}</div><h4 id="${id}">${TITEL}</h4><p class="vp-stod">${STOD}</p><p class="vp-text">${esc(t.text)}</p>${kalla(t)}</aside>`);
