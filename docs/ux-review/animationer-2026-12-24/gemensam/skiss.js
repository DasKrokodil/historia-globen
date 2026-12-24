// Skissernas gemensamma del (#4732). Klotet är sajtens egen klass (js/globe.js), oförändrad; animationerna ligger som 3D-objekt ovanpå.
// En skiss anropar starta({...}) och får sitt förlopp ritat av rita(t), t i sekunder. Allt är en funktion av t, så att slutbilden,
// draget i förloppet och skärmbilderna visar exakt samma sak som uppspelningen.
import { Globe, THREE, R, latLonToVec3 } from '../../../../js/globe.js';
import { CAT } from '../../../../js/model.js';
export { THREE, R, latLonToVec3 };

const $ = s => document.querySelector(s), DEG = Math.PI / 180;
export const JORDRADIE = 6371;
export const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mjuk = (a, b, v) => { const t = kl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const slump = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const tal = n => Math.round(n).toLocaleString('sv-SE');
const yta = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
/** En CSS-variabel ur css/style.css som färg i three.js (även color-mix räknas ut av webbläsaren). */
export function farg(namn) {
  const el = document.createElement('i'); el.style.color = `var(${namn})`; document.body.append(el);
  yta.clearRect(0, 0, 1, 1); yta.fillStyle = getComputedStyle(el).color; yta.fillRect(0, 0, 1, 1); el.remove();
  const [r, g, b] = yta.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}
/** Punkten f (0–1) på storcirkeln mellan två [lon, lat], på höjden h (klotradier). */
export function bage(a, b, h = 0.006) {
  const va = latLonToVec3(a[1], a[0]).normalize(), vb = latLonToVec3(b[1], b[0]).normalize(), v = va.angleTo(vb);
  return f => va.clone().multiplyScalar(Math.sin((1 - f) * v)).addScaledVector(vb, Math.sin(f * v)).divideScalar(Math.sin(v)).multiplyScalar(R + h);
}
/** Mjukt runt sken som alltid vänds mot betraktaren. */
export function sken(farg, styrka = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: farg, transparent: true, opacity: styrka, depthWrite: false, depthTest: false }));
  s.renderOrder = 6; return s;
}

const SKISSER = [['1-manskuggan', 'Månskuggan 1919'], ['2-atlantkabeln', 'Atlantkabeln 1858'], ['3-tjeljabinsk', 'Tjeljabinsk 2013'], ['4-krakatau', 'Krakatau 1883'], ['5-lindbergh', 'Lindbergh 1927']];

export async function starta({ id, dag, langd, vy, bygg, not, extraKallor = [] }) {
  const [data, land] = await Promise.all([fetch(new URL('handelser.json', import.meta.url)).then(r => r.json()), fetch('data/land.json').then(r => r.json())]);
  const h = data.handelser[id], har = location.pathname.split('/').pop().replace('.html', '');
  document.body.insertAdjacentHTML('beforeend', `
    <canvas id="glob" tabindex="0" role="img" aria-label="Jordglob. Piltangenterna vrider, plus och minus zoomar."></canvas>
    <header class="topp"><div class="namn">Historia-globen</div><div class="ar">${h.start}</div><div class="dag">${dag}</div></header>
    <nav class="val"><label for="skiss">Skiss</label><select id="skiss">${SKISSER.map(([f, n], i) => `<option value="${f}" ${f === har ? 'selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select></nav>
    <main class="kort"><h1>${h.title}</h1><p class="plats">${h.place}</p>
      <div class="knappar"><button class="spela" data-gor="spela">Spela ögonblick</button><button data-gor="lugn" aria-pressed="false">Lugn rörelse</button></div>
      <p>${h.summary}</p><p class="not">${not}</p>
      <ul class="kallor">${[...h.sources, ...extraKallor].map(k => `<li><a href="${data.kallor[k].url}">${data.kallor[k].title}</a></li>`).join('')}</ul></main>
    <section class="klocka" aria-label="Ögonblicket"><div class="tid"></div><p class="rad"></p><p class="illu"></p>
      <label class="drag">Dra i förloppet (bara i skissen)<input type="range" min="0" max="${langd}" step="0.01" value="0"></label>
      <div class="knappar"><button class="spela" data-gor="spela">Spela igen</button><button data-gor="text">Visa texten</button></div></section>
    <p id="upplast" role="status" style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;margin:0"></p>`);
  $('#skiss').onchange = e => { location.href = new URL(`../${e.target.value}.html`, import.meta.url); };

  const globe = new Globe($('#glob')), smal = matchMedia('(max-width: 760px)'), reducerad = matchMedia('(prefers-reduced-motion: reduce)');
  globe.setCalm(true); globe.autoRotate = false; globe.drawBase(land);
  const grupp = new THREE.Group(); globe.group.add(grupp);
  const etiketter = [];
  let t = 0, lage = 'vila', start = 0, lugn = reducerad.matches, egen = false;

  const s = {
    data, h, land, globe, grupp, THREE, get px() { return globe._pxWorld(); }, smal: () => smal.matches,
    katfarg: CAT[h.category]?.color ?? '#fff',
    /** Rör en etikett: { el, tand(på) }. Syns bara när platsen är på klotets framsida. */
    etikett(at, html, { hojd = 0, dx = 12, dy = -14 } = {}) {
      const el = document.createElement('div'); el.className = 'etikett'; el.innerHTML = html; document.body.append(el);
      const prick = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farg('--parchment') })), kant = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farg('--night'), side: THREE.BackSide }));
      prick.position.copy(latLonToVec3(at[1], at[0], R * 1.005)); kant.position.copy(prick.position); prick.renderOrder = kant.renderOrder = 5; grupp.add(kant, prick);
      const e = { el, prick, kant, pos: latLonToVec3(at[1], at[0], R + hojd), dx, dy, syns: true, tand(pa) { el.classList.toggle('tand', pa); prick.material.color = farg(pa ? '--lamp' : '--parchment'); e.stor = pa; }, text(x) { if (el.innerHTML !== x) el.innerHTML = x; } };
      etiketter.push(e); return e;
    },
    /** Kameran, så länge besökaren inte själv har vridit klotet. */
    kamera(lat, lon, zoom, { punkt, y } = {}) {
      if (egen) return;
      globe.group.rotation.set(lat * DEG, Math.PI / 2 - (lon + 180) * DEG, 0);
      if (zoom && Math.abs(zoom - globe.zoom) > 1e-3) globe.setZoom(zoom);
      // punkt: platsen ([lon, lat]) som ska ligga på höjden y (andel av den fria ytan ovanför arket)
      let lyft = smal.matches ? (lage === 'vila' ? 190 : 70) : 0;
      if (punkt) {
        globe.camera.clearViewOffset(); globe.camera.updateMatrixWorld(); globe.group.updateMatrixWorld();
        lyft = globe.project(latLonToVec3(punkt[1], punkt[0])).y - y * innerHeight * (smal.matches && lage === 'vila' ? 0.44 : smal.matches ? 0.7 : 1);
      }
      globe._lift = null; globe.viewLiftPx = Math.round(lyft); globe._applyView();
    },
    sag({ tid, rad, illu }) { $('.klocka .tid').textContent = tid; $('.klocka .rad').textContent = rad; if (illu) $('.klocka .illu').textContent = illu; },
  };
  const rita = await bygg(s);

  function placera() {
    // Klotets mitt flyttas dit det är fritt: vänster om kortet på dator. Höjden sätts av kamera().
    globe.setViewShift(smal.matches ? 0 : 150);
  }
  function visa(nyT) {
    t = kl(nyT, 0, langd); s.lage = lage;
    vy(s, t); rita(t); $('.klocka input').value = t; globe.invalidate();
  }
  function satt(nytt) { lage = nytt; document.body.dataset.lage = lage; placera(); const b = $('.kort .spela'); b.textContent = lage.startsWith('spelar') ? 'Stoppa' : lage === 'klar' ? 'Spela igen' : 'Spela ögonblick'; const m = $('.klocka .spela'); m.textContent = lage.startsWith('spelar') ? 'Stoppa' : 'Spela igen'; }
  function slut() { satt('klar'); visa(langd); $('#upplast').textContent = `${$('.klocka .tid').textContent}. ${$('.klocka .rad').textContent}`; }
  const gor = {
    spela() { if (lage === 'spelar') return slut(); egen = false; if (lugn) return slut(); satt('spelar'); start = performance.now(); $('#upplast').textContent = 'Ögonblicket spelas.'; visa(0); },
    lugn(b) { lugn = !lugn; b.setAttribute('aria-pressed', lugn); if (lage === 'spelar') slut(); },
    text() { satt('vila'); visa(langd); $('.kort .spela').focus(); },
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-gor]'); if (b) gor[b.dataset.gor](b); });
  $('[data-gor=lugn]').setAttribute('aria-pressed', lugn);
  $('.klocka input').oninput = e => { if (lage !== 'vila' || !smal.matches) satt('klar'); egen = false; visa(+e.target.value); };
  // Den som vrider själv tar över kameran; animationen fortsätter, fäst vid klotet
  for (const typ of ['pointerdown', 'keydown']) globe.canvas.addEventListener(typ, () => { egen = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && lage === 'spelar') slut(); });
  smal.addEventListener('change', () => { placera(); visa(t); });

  (function varv() {
    if (lage === 'spelar') { const nu = (performance.now() - start) / 1000; if (nu >= langd) slut(); else visa(nu); }
    requestAnimationFrame(varv);
  })();
  globe.onFrame(() => {
    for (const e of etiketter) {
      const p = globe.project(e.pos), fram = e.syns && p.facing > 0.12 && p.x > 0 && p.x < innerWidth, r = (e.stor ? 5 : 3.5) * s.px;
      e.prick.scale.setScalar(r); e.kant.scale.setScalar(r + 2 * s.px); e.prick.visible = e.kant.visible = e.syns;
      e.el.hidden = !fram;
      if (fram) { const b = e.el.offsetWidth, v = e.dx < 0 ? p.x + e.dx - b : p.x + e.dx; e.el.style.transform = `translate(${Math.round(kl(v, 8, innerWidth - b - 8))}px, ${Math.round(p.y + e.dy - 14)}px)`; }
    }
  });
  satt('vila'); await document.fonts.ready; visa(0);
  // För skärmbilderna: ett bestämt ögonblick
  window.SKISS = { langd, visa: (nyT, nyttLage = 'klar') => { satt(nyttLage); visa(nyT); } };
}
