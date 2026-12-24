import { starta, esc, kalla, asterisk, TITEL, STOD } from './skiss.js';
starta((t, id) => `<aside class="vp vp-rand" aria-labelledby="${id}">${asterisk}<div><h4 id="${id}" tabindex="-1">${TITEL}</h4><p class="vp-stod">${STOD}</p><p class="vp-text">${esc(t.text)}</p>${kalla(t)}</div></aside>`, { hopp: true });
