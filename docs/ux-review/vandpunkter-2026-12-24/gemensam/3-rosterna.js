import { starta, esc, kalla, TITEL, STOD } from './skiss.js';
starta((t, id) => `<aside class="vp vp-rost" aria-labelledby="${id}"><h4 id="${id}">${TITEL}</h4><p class="vp-stod">${STOD} Återgivet med våra ord.</p>
  <ul>${t.roster.map(([n, s]) => `<li><strong>${esc(n)}</strong> <span>${esc(s)}</span></li>`).join('')}</ul>${kalla(t)}</aside>`);
