// Skissernas gemensamma del (#465). Faktarutan är appens egen HTML (kort.json, hamta.mjs) med appens css/style.css; bara vändpunktsrutan byts ut.
// Klotet bakom är en skärmbild. Texterna kommer ur texter.json (plocka.py). Knapparna i resten av faktarutan gör inget här.
const SKISSER = [['1-randnoten', 'Randnoten'], ['2-vagskalet', 'Vägskälet'], ['3-rosterna', 'Rösterna'], ['4-om-och-da', 'Om och då'], ['5-hopfalld', 'Hopfälld']];
const lugn = matchMedia('(prefers-reduced-motion: reduce)'), smal = matchMedia('(max-width: 760px)'), $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const TITEL = 'Vändpunkt enligt källan', STOD = 'Källans bedömning, inte en del av förloppet.';
export const kalla = t => `<p class="vp-kalla">Källa: ${t.kallor.map(k => `<a href="${esc(k.url)}" target="_blank" rel="noopener" lang="en">${esc(k.titel)}</a>`).join(', ')}</p>`;
/** Asterisken: sex blad runt en mittpunkt, som en not i marginalen. */
export const asterisk = `<svg class="vp-tecken" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><g fill="currentColor">${[0, 60, 120, 180, 240, 300].map(v => `<path transform="rotate(${v} 12 12)" d="M12 11.2C10.2 8 10.4 4 12 1.6c1.6 2.4 1.8 6.4 0 9.6z"/>`).join('')}</g></svg>`;
/** Vägskälet: två exakt lika grenar, aldrig märkta. */
export const vagskal = `<svg class="vp-tecken" viewBox="0 0 48 32" width="60" height="40" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M24 31V22.5M21.300 17.5C17 11.5 9 13 4 4M4 10V4H9.5M26.700 17.5C31 11.5 39 13 44 4M44 10V4H38.5"/><circle cx="24" cy="19" r="3"/></g></svg>`;
export async function starta(rita, { hopp = false } = {}) {
  const [kort, texter] = await Promise.all(['kort.json', 'texter.json'].map(f => fetch(new URL(f, import.meta.url)).then(r => r.json())));
  const har = location.pathname.split('/').pop().replace('.html', ''), q = new URLSearchParams(location.search);
  document.body.innerHTML = `<nav class="vp-val" aria-label="Skisser"><label>Skiss <select id="v-skiss">${SKISSER.map(([f, n], i) => `<option value="${f}" ${f === har ? 'selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select></label>
    <label>Händelse <select id="v-id">${Object.entries(texter).map(([i, t]) => `<option value="${i}">${esc(t.titel)}</option>`).join('')}<option value="alla">Alla fem rutorna</option></select></label></nav><main id="scen"></main>`;
  const scen = $('#scen'), val = $('#v-id');
  const ruta = (id, n = '') => rita(texter[id], `vp-rubrik${n}`);
  function visa(id) {
    val.value = id; scen.className = id === 'alla' ? 'vp-alla' : 'vp-scen'; scen.removeAttribute('style');
    if (id === 'alla') {
      scen.innerHTML = Object.keys(texter).map((i, n) => `<section class="${kort[i].klass}" data-style="${kort[i].stil}"><h3>${esc(texter[i].titel)}</h3>${ruta(i, n)}</section>`).join('');
      return;
    }
    const vy = smal.matches ? 'mobil' : 'dator', [x, y, b, h] = kort[id].ruta[vy];
    scen.style.backgroundImage = `url(${new URL(`bakgrund-${id}-${vy}.webp`, import.meta.url)})`;
    scen.innerHTML = `<section id="detail" class="${kort[id].klass}" aria-label="Om händelsen" data-sheet="half" data-style="${kort[id].stil}" style="left:${x}px;top:${y}px;width:${b}px;height:${h}px">${kort[id].html}</section>`;
    const d = $('#detail'); $('[data-turning-point]', d).outerHTML = ruta(id);
    if (hopp) {
      $('.place-row', d).insertAdjacentHTML('afterend', `<button type="button" class="vp-hopp">${asterisk}<span>${TITEL}</span><span class="vp-pil" aria-hidden="true"></span></button>`);
      $('.vp-hopp', d).onclick = () => { const r = $('.vp h4', d); d.scrollTo({ top: r.closest('.vp').offsetTop - 48, behavior: lugn.matches ? 'auto' : 'smooth' }); r.focus({ preventScroll: true }); };
    }
    d.scrollTop = 0;
  }
  $('#v-skiss').onchange = e => { location.href = new URL(`../${e.target.value}.html?h=${val.value}`, import.meta.url); };
  val.onchange = () => visa(val.value); smal.addEventListener('change', () => visa(val.value));
  visa(texter[q.get('h')] || q.get('h') === 'alla' ? q.get('h') : 'slaget-vid-waterloo');
  await document.fonts.ready;
  window.SKISS = { visa, tillRutan() { const d = $('#detail'), r = $('.vp', d); d.scrollTop = Math.max(0, r.offsetTop - Math.max(44, (d.clientHeight - r.offsetHeight) / 2)); } };
}
