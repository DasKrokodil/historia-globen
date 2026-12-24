import { starta, esc, kalla, TITEL, STOD } from './skiss.js';
// Uppställningen upprepar ord ur texten och är därför dold för skärmläsare; hela texten står alltid under.
starta((t, id) => `<aside class="vp vp-om" aria-labelledby="${id}"><h4 id="${id}">${TITEL}</h4><p class="vp-stod">${STOD}</p>
  ${t.villkor.length ? `<div class="vp-par" aria-hidden="true">${t.villkor.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>` : ''}<p class="vp-text">${esc(t.text)}</p>${kalla(t)}</aside>`);
