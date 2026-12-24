import { starta, band, axel, original } from './skiss.js';
const N = id => s => s.data.namn.find(n => n.id === id);
// Texterna är skrivna ur radernas noter; högst två meningar per steg.
const STEG = [
  { n: 'kina-1931', text: 'Den 18 september 1931 invaderar Japan Manchuriet. Enligt Wikipedia räknar Kinas kommunistparti sedan 2017 kriget härifrån, och kallar åren fram till 1937 det ”partiella” kriget.' },
  { n: 'kina-1937', text: 'Den 7 juli 1937 kommer incidenten vid Marco Polo-bron. Den traditionella synen i Kina räknar kriget härifrån, och ett av namnen är just ”åttaårskriget”.' },
  { n: 'arkivet', text: 'Den 1 september 1939 anfaller Tyskland Polen. Härifrån räknar USA:s nationalarkiv, precis som globen, fast USA självt förklarar krig först den 8 december 1941.' },
  { n: 'ryssland', text: 'Den 22 juni 1941 börjar kriget mellan Sovjetunionen och Nazityskland. I Ryssland har östfronten ett eget namn, som inte omfattar kriget mot Japan 1945.' },
  { slut: true },
];
starta(s => {
  let i = 0, svar = false, lapp;
  const ga = (nytt, fokus = true) => {
    i = nytt; svar = false; const st = STEG[i], n = st.n && N(st.n)(s), h = s.data.handelser[n ? n.borjar : 'japans-kapitulation'];
    lapp?.bort(); lapp = s.etikett(h.at, h.titel); s.flyg(h.at); s.satt(n ? n.start : 1945); s.kort.scrollTop = 0; if (fokus) s.kort.querySelector('h1').focus({ preventScroll: true });
  };
  s.uppdatera = () => {
    const st = STEG[i], n = st.n && N(st.n)(s), hittills = STEG.slice(0, i + 1).filter(x => x.n).map(x => N(x.n)(s));
    s.kort.innerHTML = `<p class="liten siffra" style="margin:0">Kriget har flera namn · steg ${i + 1} av ${STEG.length}</p>
      ${n ? `<h1 tabindex="-1">${n.namn}</h1>${original(n)}<p class="liten">${n.sida} · <span class="siffra">${n.start}–${n.slut}</span></p><p>${st.text}</p>`
        : `<h1 tabindex="-1">1945: olika sista dagar</h1><p>Det ryska namnet slutar den 9 maj 1945 (en av källorna säger 8 maj). De tre andra räknar till Japans kapitulation den 2 september.</p>`}
      <div class="knappar"><button class="knapp" data-fokus="bak" data-ga="-1" ${i ? '' : 'disabled'}>Föregående</button>${n ? `<button class="knapp fylld" data-fokus="fram" data-ga="1">Nästa</button>` : `<button class="knapp fylld" data-fokus="om" data-ga="0">Börja om</button>`}</div>
      <ol class="spar">${hittills.map(x => `<li><div class="rad tat" data-lage="pagar"><span class="overst"><span>${x.namn.split(',')[0]}</span><span class="lage">${x.start}–${x.slut}</span></span>${band(x, s.ar)}</div></li>`).join('')}</ol>${axel()}
      ${n ? `${s.kallor(n.kallor)}` : `<div class="fraga"><strong>Titta på år 1938. Pågick kriget?</strong> Svara enligt vart och ett av de fyra namnen.${svar ? '<p>Ja enligt de båda kinesiska sätten att räkna, från 1937 och 1931. Nej enligt de andra två, som börjar 1939 och 1941. Det som hände är detsamma; det som skiljer är vad man räknar in.</p>' : '<div class="knappar"><button class="knapp" data-fokus="svar" data-svar>Visa svar</button></div>'}</div>`}`;
  };
  s.kort.addEventListener('click', e => { const g = e.target.closest('[data-ga]'); if (g) ga(g.dataset.ga === '0' ? 0 : i + +g.dataset.ga); if (e.target.closest('[data-svar]')) { svar = true; s.satt(s.ar); s.kort.focus(); } });
  s.ga = ga; ga(0, false);
}, { ar: 1931, mitt: [123.466, 41.8346] });
