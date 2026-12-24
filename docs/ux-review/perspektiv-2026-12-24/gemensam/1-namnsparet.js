import { starta, band, axel, lage, LAGE, TAL, LUCKA, original } from './skiss.js';
starta(s => {
  const k = s.data.handelser['andra-varldskriget']; let oppen = null, fran = null;
  const namn = [...s.data.namn].sort((a, b) => a.start - b.start);
  s.uppdatera = () => {
    const antal = namn.filter(n => lage(n, s.ar) === 'pagar').length;
    s.kort.innerHTML = `<h1>${k.titel}</h1><p class="ingress">${k.text.split('. ')[0]}.</p>
      <h2>Kriget har flera namn</h2><p class="liten">Namnen och räknesätten skiljer sig. Det som hände är detsamma, och kartan ändras inte.</p>
      <ol class="spar">${namn.map(n => { const l = lage(n, s.ar), o = oppen === n.id; return `<li><button class="rad" data-fokus="${n.id}" data-lage="${l}" data-id="${n.id}" aria-expanded="${o}">
        <span class="overst"><span class="titel">${n.namn.split(',')[0]}</span><span class="lage">${n.start}–${n.slut}</span></span>
        <span class="mer liten">${n.kort} · ${n.omfattar}<span class="sr">. ${s.ar} ${LAGE[l]}.</span></span>${band(n, s.ar)}</button>
        ${o ? `<div class="utfallt">${original(n)}<p class="liten">${n.not}</p>${s.kallor(n.kallor)}<div class="knappar"><button class="knapp" data-fokus="ga" data-ar="${n.start}">Gå till ${n.start}</button></div></div>` : ''}</li>`; }).join('')}</ol>${axel()}
      <p class="liten"><span class="siffra">${s.ar}</span>: ${s.ar > 1945 ? 'alla fyra namnen räknas som slut' : `${TAL[antal].toLowerCase()} av de fyra namnen räknar in året`}. Tryck på ett namn för originalskrift och källor.</p>
      ${fran !== null ? `<div class="knappar"><button class="knapp" data-fokus="ater" data-ar="${fran}" data-ater>Tillbaka till ${fran}</button></div>` : ''}${LUCKA}`;
  };
  s.kort.addEventListener('click', e => {
    const r = e.target.closest('[data-id]'), g = e.target.closest('[data-ar]');
    if (r) { oppen = oppen === r.dataset.id ? null : r.dataset.id; s.satt(s.ar); }
    if (g) { fran = 'ater' in g.dataset ? null : fran ?? s.ar; s.satt(g.dataset.ar); s.sag(`Året är ${s.ar}`); if (!s.kort.contains(document.activeElement)) s.kort.focus(); }
  });
  s.oppna = id => { oppen = id; s.satt(s.ar); };
}, { ar: 1938 });
