import { starta, lage, TAL } from './skiss.js';
starta(s => {
  s.kort.classList.add('pergament'); const namn = [...s.data.namn].sort((a, b) => a.start - b.start);
  s.uppdatera = () => {
    const ja = namn.filter(n => lage(n, s.ar) === 'pagar').length, slut = s.ar > 1945;
    s.kort.innerHTML = `<p class="ogon">Visste du?</p><p class="stor">Räknas ${s.ar} in i kriget?</p>
      <p>${slut ? 'Nej. Alla fyra namnen slutar 1945.' : ja === 0 ? 'Nej, inte enligt något av de fyra namnen.' : ja === 4 ? 'Ja, enligt alla fyra namnen.' : `Det beror på vem som räknar. ${TAL[ja]} av fyra namn säger ja.`}</p>
      <ul class="svar">${namn.map(n => { const j = lage(n, s.ar) === 'pagar'; return `<li><span class="jn ${j ? 'ja' : ''}">${j ? 'Ja' : 'Nej'}</span><span><strong>${n.namn.split(',')[0]}</strong><small>${n.kort}, <span class="siffra">${n.start}–${n.slut}</span></small></span></li>`; }).join('')}</ul>
      <p class="liten">Namnen och räknesätten skiljer sig. Det som hände är detsamma.</p>
      <div class="knappar"><button class="knapp" data-fokus="alla">Jämför namnen</button></div>`;
    s.sag(`${s.ar}: ${ja} av fyra`);
  };
  s.kort.addEventListener('click', e => { if (e.target.closest('[data-fokus=alla]')) location.href = new URL('../1-namnsparet.html', import.meta.url); });
}, { ar: 1938 });
