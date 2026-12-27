import { starta, original } from './skiss.js';
starta(s => {
  const val = ['ryssland', 'kina-1937'], N = id => s.data.namn.find(n => n.id === id);
  s.uppdatera = () => {
    const [a, b] = val.map(N), dom = f => `<span class="dom">${a[f] === b[f] ? 'Samma' : 'Skiljer sig'}</span>`;
    const valj = i => `<select id="v${i}" data-fokus="v${i}" data-i="${i}" aria-label="${i ? 'Högra' : 'Vänstra'} namnet">${s.data.namn.map(n => `<option value="${n.id}" ${n.id === val[i] ? 'selected' : ''} ${n.id === val[1 - i] ? 'disabled' : ''}>${n.kort}</option>`).join('')}</select>`;
    const rad = (t, f, v) => `<tr><th scope="row">${t}${dom(f)}</th><td>${v(a)}</td><td>${v(b)}</td></tr>`;
    s.kort.innerHTML = `<h1>Två namn, sida vid sida</h1><table class="jamfor"><caption class="sr">Jämförelse av två namn på kriget</caption><thead><tr><td></td><th scope="col">${valj(0)}</th><th scope="col">${valj(1)}</th></tr></thead><tbody>
      ${rad('Namn', 'namn', n => `<span class="stort">${n.namn}</span><br>${original(n)}`)}${rad('Räknas från', 'fran', n => `<span class="siffra">${n.fran}</span><br><span class="liten">${s.data.handelser[n.borjar].titel}</span>`)}
      ${rad('Räknas till', 'till', n => `<span class="siffra">${n.till}</span>`)}${rad('Omfattar', 'omfattar', n => n.omfattar)}
      <tr><th scope="row">Källor</th><td>${s.kallor(a.kallor)}</td><td>${s.kallor(b.kallor)}</td></tr></tbody></table>
      <div class="fast"><h2>Det här ändras inte</h2><p class="liten">Det som hände, var det hände och hur många som dog är detsamma vilket namn man än använder.</p></div>`;
  };
  s.kort.addEventListener('change', e => { if (e.target.dataset.i) { val[+e.target.dataset.i] = e.target.value; s.satt(s.ar); } });
}, { ar: 1941, bred: true });
