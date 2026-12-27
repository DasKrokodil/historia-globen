import { starta, lage, LAGE, LUCKA, original } from './skiss.js';
// Platserna är berättarens, inte krigets: inlandet, långt från fronter och omstridda gränser (geografens förslag, inte källuppgifter).
const PLATS = { arkivet: { at: [-98, 39], vem: 'USA:s nationalarkiv' }, ryssland: { at: [60, 58], vem: 'I Ryssland' }, kina: { at: [104, 31], vem: 'I Kina, två synsätt' } };
starta(s => {
  let vald = 'kina'; const b = {}, grupp = { arkivet: ['arkivet'], ryssland: ['ryssland'], kina: ['kina-1937', 'kina-1931'] }, N = id => s.data.namn.find(n => n.id === id);
  for (const k in PLATS) b[k] = s.etikett(PLATS[k].at, '', 'bubbla');
  s.uppdatera = () => {
    for (const k in PLATS) { const ns = grupp[k].map(N), pa = ns.some(n => lage(n, s.ar) === 'pagar'); b[k].syns = !s.smal() || k === vald; b[k].el.classList.toggle('vantar', !pa); b[k].el.innerHTML = `<em>${PLATS[k].vem}:</em>${ns.map(n => `<strong>${n.namn.split(',')[0]}</strong><em class="siffra">${n.start}–${n.slut}, ${LAGE[lage(n, s.ar)]}</em>`).join('')}`; }
    s.kort.innerHTML = `<h1>Kriget har flera namn</h1><p class="liten">Tryck på ett namn, så vrids globen till den som berättar. Platsen visar berättaren, inte var kriget stod.</p>
      <ul class="lista">${s.data.namn.map(n => { const k = Object.keys(grupp).find(x => grupp[x].includes(n.id)); return `<li><button class="knapp" data-fokus="${n.id}" data-k="${k}" aria-pressed="${k === vald}">${n.namn.split(',')[0]}${n.original.length ? `<br>${original(n)}` : ''}<small>${n.kort}, <span class="siffra">${n.start}–${n.slut}</span> (${s.ar}: ${LAGE[lage(n, s.ar)]})</small></button></li>`; }).join('')}</ul>
      ${LUCKA}`;
  };
  s.valj = k => { vald = k; s.flyg(k === 'arkivet' ? PLATS.arkivet.at : s.smal() ? PLATS[k].at : [80, 45]); s.satt(s.ar); };
  s.kort.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) s.valj(k.dataset.k); });
}, { ar: 1938 });
