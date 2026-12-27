// Skissernas gemensamma del (#558). Klotet är sajtens egen klass (js/globe.js), oförändrad. Alla uppgifter kommer ur data.json (plocka.py).
import { Globe, THREE, R, latLonToVec3 } from '../../../../js/globe.js';
export const FORST = 1931, SIST = 1945, AR = SIST - FORST + 1;
const SKISSER = [['1-namnsparet', 'Namnspåret'], ['2-aret-fragar', 'Året frågar'], ['3-berattelsen', 'Berättelsen'], ['4-sida-vid-sida', 'Sida vid sida'], ['5-namnen-pa-globen', 'Namnen på globen']];
export const lage = (n, ar) => ar < n.start ? 'vantar' : ar > n.slut ? 'slut' : 'pagar';
export const LAGE = { vantar: 'räknas inte än', pagar: 'räknas in', slut: 'räknas som slut' };
export const TAL = ['Inget', 'Ett', 'Två', 'Tre', 'Alla'];
export const LUCKA = '<p class="liten">Vi har hittills källor för tre länder. Namnen i andra länder är inte kontrollerade än.</p>';
export const original = n => n.original.length ? `<span class="original" lang="${n.sprak}">${n.original.join(' · ')}</span>` : '';
/** Bandet: hela kalenderår, som i datan. En lodrät tråd för globens år. */
export const band = (n, ar, full) => `<span class="band${full ? ' full' : ''}" aria-hidden="true"><i style="left:${(n.start - FORST) / AR * 100}%;width:${(n.slut + 1 - n.start) / AR * 100}%"></i>${ar >= FORST && ar <= SIST ? `<b style="left:${(ar + .5 - FORST) / AR * 100}%"></b>` : ''}</span>`;
export const axel = () => `<div class="axel" aria-hidden="true">${[1931, 1937, 1941, 1945].map(a => `<span style="left:${a === FORST ? 0 : a === SIST ? 100 : (a + .5 - FORST) / AR * 100}%">${a}</span>`).join('')}</div>`;

export async function starta(rita, { ar = 1938, mitt = [80, 45], bred = false } = {}) {
  const [data, land] = await Promise.all([fetch(new URL('data.json', import.meta.url)).then(r => r.json()), fetch('data/land.json').then(r => r.json())]);
  const har = location.pathname.split('/').pop().replace('.html', '');
  document.body.classList.toggle('bred', bred);
  document.body.insertAdjacentHTML('beforeend', `<canvas id="glob" tabindex="0" role="img" aria-label="Jordglob. Piltangenterna vrider, plus och minus zoomar."></canvas>
    <header class="topp"><div class="namn">Historia-globen</div><div class="ar" id="ar"></div></header>
    <nav class="val" aria-label="Skisser"><label for="skiss">Skiss</label><select id="skiss">${SKISSER.map(([f, n], i) => `<option value="${f}" ${f === har ? 'selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select></nav>
    <main class="kort" id="kort" tabindex="-1"></main>
    <div class="tid"><label for="reglage">Tidsreglaget (i skissen 1930–1946)</label><input id="reglage" type="range" min="1930" max="1946" step="1"></div><p class="sr" id="upplast" role="status"></p>`);
  document.getElementById('skiss').onchange = e => { location.href = new URL(`../${e.target.value}.html`, import.meta.url); };
  const globe = new Globe(document.getElementById('glob')), smal = matchMedia('(max-width: 760px)'), kort = document.getElementById('kort'), reglage = document.getElementById('reglage'), etiketter = [];
  globe.setCalm(matchMedia('(prefers-reduced-motion: reduce)').matches); globe.autoRotate = false; globe.drawBase(land);
  const s = {
    data, globe, kort, ar, smal: () => smal.matches,
    kallor: ids => `<ul class="kallor">${ids.map(k => `<li><a href="${data.kallor[k].url}">${data.kallor[k].titel}</a></li>`).join('')}</ul>`,
    sag(t) { document.getElementById('upplast').textContent = t; },
    flyg([lon, lat], ms = 1100) { globe.flyTo(lat, lon, ms); },
    satt(nytt) { s.ar = +nytt; reglage.value = s.ar; document.getElementById('ar').textContent = s.ar; const f = document.activeElement?.dataset?.fokus, r = kort.scrollTop; s.uppdatera?.(); kort.scrollTop = r; if (f) kort.querySelector(`[data-fokus="${f}"]`)?.focus({ preventScroll: true }); globe.invalidate(); },
    etikett(at, html, klass = '') {
      const el = document.createElement('div'); el.className = `etikett ${klass}`; el.innerHTML = html; document.body.append(el);
      const prick = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ecdfc2' })); prick.position.copy(latLonToVec3(at[1], at[0], R * 1.005)); globe.group.add(prick);
      const e = { el, prick, pos: prick.position.clone(), syns: true, bort() { el.remove(); globe.group.remove(prick); etiketter.splice(etiketter.indexOf(e), 1); } }; etiketter.push(e); return e;
    },
  };
  reglage.oninput = () => s.satt(reglage.value);
  const placera = () => { globe._lift = null; globe.viewLiftPx = 0; globe.setViewShift(smal.matches ? 0 : bred ? 320 : 200); globe.camera.updateMatrixWorld(); const m = globe.centerY(); globe._lift = null; globe.viewLiftPx = Math.round(m - (smal.matches ? innerHeight * .2 : innerHeight * .47)); globe._applyView(); globe.setZoom(smal.matches ? .8 : .92); globe.invalidate(); };
  addEventListener('resize', placera);
  globe.onFrame(() => { for (const e of etiketter) {
    const p = globe.project(e.pos), fram = e.syns && p.facing > .1; e.prick.visible = fram; e.prick.scale.setScalar(4 * globe._pxWorld()); e.el.hidden = !fram;
    if (fram) { const b = e.el.offsetWidth, h = e.el.offsetHeight, max = smal.matches ? innerWidth : innerWidth - document.getElementById('kort').offsetWidth - 16; e.el.style.transform = `translate(${Math.round(Math.max(8, Math.min(max - b - 8, p.x - b / 2)))}px, ${Math.round(Math.max(smal.matches ? 60 : 8, p.y - h - 10))}px)`; }
  } });
  await rita(s); await document.fonts.ready; placera(); s.flyg(mitt, 1); s.satt(ar); s.klar = true; window.SKISS = s;
}
