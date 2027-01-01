// Månen och Mars som små klot i rymddialogen (#4685, #4692, #3743, #59, #83; beslut 2026-12-24-manen-och-mars-som-klot-4685.md). Klotet är en egen
// liten three.js-scen: kartan i data/rymd.json (ekvirektangulär) läggs som bild på en sfär, landningsplatserna är 3D-prickar ovanpå, och ett tryck
// öppnar händelsen om landningen. Jordens klot, dess bilder och lager rörs inte. Ett klot åt gången: det skapas när dialogen öppnas och allt frigörs,
// även WebGL-kontexten, när den stängs. Jordklotet ritas inte medan dialogen är öppen.
// Bilden ritas bara när något ändras. Lugn rörelse och prefers-reduced-motion: klotet hoppar till en plats i stället för att vridas dit.
// Kan klotet inte visas står landningarna i listan ändå, och den platta kartan finns kvar.
import { THREE, latLonToVec3, tryckMarginal } from './globe.js';
import { t, formatYear, pluralUi, spaceKey, loadSources, loadSpace, isVisibleReview } from './model.js';
import { ui } from './i18n.js';
import { formatCoord } from './ui/moon.js';

export const KROPPAR = ['moon', 'mars'];
const FOV = 35, MAX_TILT = 85 * Math.PI / 180, MAX_ZOOM = 4;
const AVSTAND = 1.1 / Math.sin(FOV / 2 * Math.PI / 180); // hela klotet ryms med lite luft
const PRICK_PX = 6, TRYCK_PX = 26;
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Landningarna på en himlakropp, äldst först: [{ item, event }]. Poster utan känd händelse hoppas över. */
export function landningar(space, byId, body) {
  return (space?.items ?? []).filter(i => i.body === body && isVisibleReview(i.review) && byId[i.eventId])
    .map(item => ({ item, event: byId[item.eventId] })).sort((a, b) => a.event.start - b.event.start || (a.event.edtf ?? '').localeCompare(b.event.edtf ?? ''));
}

/** Ett klot i rutan `ram`. platser: [{ item, event }], vald: id för posten i mitten. onVal(plats) när en prick trycks. */
class Klot {
  constructor({ ram, canvas, skyltar, bild, vald, lugn, onVal }) {
    Object.assign(this, { ram, canvas, skyltar, vald, lugn, onVal, platser: [], zoom: 1, flyg: null, bildruta: 0, ritade: 0 });
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
    this.camera.position.z = AVSTAND;
    this.scene.add(new THREE.AmbientLight(0xffffff, 2.4));
    const sol = new THREE.DirectionalLight(0xffffff, 2.4);
    sol.position.set(-2, 2, 3);
    this.scene.add(sol);
    this.grupp = new THREE.Group();
    this.scene.add(this.grupp);
    this.karta = new THREE.Texture(bild);
    this.karta.colorSpace = THREE.SRGBColorSpace;
    this.karta.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.karta.needsUpdate = true;
    this.grupp.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), new THREE.MeshLambertMaterial({ map: this.karta })));
    this.kula = new THREE.SphereGeometry(1, 16, 12);
    this.stopp = new AbortController();
    this.styrning();
    this.matt = new ResizeObserver(() => this.storlek());
    this.matt.observe(ram);
    this.storlek();
  }

  /** Bildpunkter per klotradie mitt i bilden. */
  get pxPerR() { return this.h / 2 * this.zoom / (Math.tan(FOV / 2 * Math.PI / 180) * (AVSTAND - 1)); }

  storlek() {
    const { clientWidth: w, clientHeight: h } = this.ram;
    if (!w || !h) return;
    Object.assign(this, { w, h });
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.rita();
  }

  setPlatser(platser, ar) {
    for (const p of this.platser) { p.prick.removeFromParent(); for (const m of p.prick.children) m.material.dispose(); p.skylt.remove(); }
    this.platser = platser.map(({ item, event }) => {
      const prick = new THREE.Group(), vald = item.id === this.vald;
      const lager = [[1.7, 0x0b1219, 0.8], [1, event.start > ar ? 0x9aa7b0 : 0xffd98a, 1]];
      if (vald) lager.unshift([2.5, 0xffd98a, 1]);
      lager.forEach(([skala, color, opacity], i) => {
        const m = new THREE.Mesh(this.kula, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false }));
        m.scale.setScalar(skala); m.renderOrder = i + 1;
        prick.add(m);
      });
      prick.position.copy(latLonToVec3(item.coord[1], item.coord[0], 1.005));
      this.grupp.add(prick);
      const skylt = document.createElement('span');
      skylt.className = 'klot-skylt'; skylt.dataset.plats = item.id;
      const b = document.createElement('b'), namn = document.createElement('span');
      b.textContent = formatYear(event.start); namn.textContent = t(item.name);
      skylt.append(b, namn);
      this.skyltar.append(skylt);
      return { item, event, prick, skylt, vald };
    }).sort((a, b) => b.vald - a.vald); // den valda skylten får plats först
    this.rita();
  }

  /** Vrid så att platsen ligger mitt i bilden. */
  visa(item, direkt = false) {
    const tx = Math.max(-MAX_TILT, Math.min(MAX_TILT, item.coord[1] * Math.PI / 180));
    const r = this.grupp.rotation, ty = r.y + wrapPi(-(item.coord[0] + 90) * Math.PI / 180 - r.y);
    if (direkt || this.lugn()) { this.flyg = null; r.x = tx; r.y = ty; } else this.flyg = { t0: performance.now(), fx: r.x, fy: r.y, tx, ty };
    this.rita();
  }

  vrid(dx, dy) {
    this.flyg = null;
    const r = this.grupp.rotation;
    r.y += dx / this.pxPerR;
    r.x = Math.max(-MAX_TILT, Math.min(MAX_TILT, r.x + dy / this.pxPerR));
    this.rita();
  }

  zooma(z) {
    this.zoom = this.camera.zoom = Math.max(1, Math.min(MAX_ZOOM, z));
    this.camera.updateProjectionMatrix();
    this.rita();
  }

  styrning() {
    const c = this.canvas, signal = this.stopp.signal, fingrar = new Map();
    // flyttat: största avståndet från där fingret sattes ner, inte summan av rörelsen: ett finger som darrar gör annars ett tryck till ett drag (#5566)
    let flyttat = 0, start = null, nyp = 0, zoom0 = 1;
    const avst = () => { const [a, b] = [...fingrar.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    c.addEventListener('pointerdown', e => {
      c.setPointerCapture(e.pointerId);
      if (!fingrar.size) { flyttat = 0; start = { x: e.clientX, y: e.clientY }; }
      fingrar.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingrar.size === 2) { nyp = avst(); zoom0 = this.zoom; }
    }, { signal });
    c.addEventListener('pointermove', e => {
      const f = fingrar.get(e.pointerId);
      if (!f) return;
      const dx = e.clientX - f.x, dy = e.clientY - f.y;
      fingrar.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingrar.size === 2) { flyttat = Infinity; this.zooma(zoom0 * avst() / nyp); return; }
      flyttat = Math.max(flyttat, Math.hypot(e.clientX - start.x, e.clientY - start.y));
      this.vrid(dx, dy);
    }, { signal });
    const slut = e => {
      if (!fingrar.delete(e.pointerId) || fingrar.size || e.type !== 'pointerup' || flyttat >= tryckMarginal(e.pointerType)) return;
      const ruta = c.getBoundingClientRect(), x = e.clientX - ruta.left, y = e.clientY - ruta.top;
      const traff = this.platser.map(p => ({ p, d: p.syns ? Math.hypot(p.x - x, p.y - y) : Infinity })).sort((a, b) => a.d - b.d)[0];
      if (traff?.d <= TRYCK_PX) this.onVal(traff.p);
    };
    c.addEventListener('pointerup', slut, { signal });
    c.addEventListener('pointercancel', slut, { signal });
    // Styrplattans nypning kommer som wheel med ctrlKey. Vanlig rullning rullar dialogen.
    c.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); this.zooma(this.zoom * Math.exp(-e.deltaY * 0.01)); } }, { passive: false, signal });
    c.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const s = e.shiftKey ? 80 : 30, steg = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
      if (steg) this.vrid(...steg);
      else if (e.key === '+' || e.key === '=') this.zooma(this.zoom * 1.3);
      else if (e.key === '-' || e.key === '_') this.zooma(this.zoom / 1.3);
      else return;
      e.preventDefault();
    }, { signal });
  }

  rita() { this.bildruta ||= requestAnimationFrame(() => { this.bildruta = 0; this.bild(); }); }

  bild() {
    const f = this.flyg, r = this.grupp.rotation;
    if (f) {
      const s = Math.min(1, (performance.now() - f.t0) / 700), e = 1 - (1 - s) ** 3;
      r.x = f.fx + (f.tx - f.fx) * e; r.y = f.fy + (f.ty - f.fy) * e;
      if (s >= 1) this.flyg = null; else this.rita();
    }
    this.grupp.updateMatrixWorld();
    const kam = this.camera.position, lagda = [];
    for (const p of this.platser) this.projicera(p, kam);
    for (const p of this.platser) {
      const b = p.bredd ||= p.skylt.offsetWidth, x = Math.min(Math.max(p.x, b / 2 + 4), this.w - b / 2 - 4), y = p.y - (p.vald ? 20 : 14);
      const ryms = p.syns && y > 26 && p.y < this.h && !lagda.some(l => Math.abs(l.x - x) < (l.b + b) / 2 + 4 && Math.abs(l.y - y) < 28)
        && !this.platser.some(q => q !== p && q.syns && Math.abs(q.x - x) < b / 2 + 8 && q.y > y - 34 && q.y < y + 8); // täck ingen annan prick
      p.skylt.style.visibility = ryms ? '' : 'hidden';
      p.skylt.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (ryms) lagda.push({ x, y, b });
    }
    this.renderer.render(this.scene, this.camera);
    this.ram.dataset.klot = String(++this.ritade); // för proven: antal ritade bilder
  }

  /** Var pricken ligger i rutan, och om den är vänd hitåt. */
  projicera(p, kam) {
    const v = p.prick.position.clone().applyMatrix4(this.grupp.matrixWorld);
    p.syns = p.prick.visible = v.clone().normalize().dot(kam.clone().sub(v).normalize()) > 0.05;
    p.prick.scale.setScalar(PRICK_PX / this.pxPerR);
    v.project(this.camera);
    p.x = (v.x + 1) / 2 * this.w; p.y = (1 - v.y) / 2 * this.h;
  }

  /** Frigör allt, även WebGL-kontexten (telefoner tillåter få). */
  slang() {
    cancelAnimationFrame(this.bildruta);
    this.bildruta = 1; // inga fler bilder
    this.stopp.abort();
    this.matt.disconnect();
    this.scene.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); });
    this.karta.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

const el = (tag, klass, text) => { const n = document.createElement(tag); if (klass) n.className = klass; if (text !== undefined) n.textContent = text; return n; };
const knapp = (klass, text) => { const b = el('button', klass, text); b.type = 'button'; return b; };

/** Kopplar klotet till rymddialogen (js/ui/moon.js) och lägger en knapp per himlakropp i Lager. */
export function createHimlaklot(app, moon) {
  const { data, globe, timeline, layers, $ } = app;
  const lugn = () => layers.calm || reducerad.matches;
  let klot = null, omgang = 0;

  function stang() {
    omgang++;
    klot?.slang();
    klot = null;
    globe.setPaused(false);
  }

  function valj(event) {
    if (moon.eventId === event.id) { moon.close(true); return; } // faktarutan om landningen ligger redan bakom dialogen
    moon.close(false);
    const ar = Math.floor(timeline.year);
    if (ar < event.start || ar > (event.end ?? event.start)) timeline.year = event.start;
    app.select(event.id, false);
    // Faktarutan ritas om när händelsens detaljer har laddats, och då tappas fokus: sätt det igen de första sekunderna
    const ruta = $('detail');
    const fokus = () => { if (document.activeElement === document.body && ruta.dataset.eventId === event.id) (ruta.querySelector('[data-moon]') ?? ruta.querySelector('[data-close]'))?.focus({ preventScroll: true }); };
    const vakt = new MutationObserver(fokus);
    vakt.observe(ruta, { childList: true, subtree: true });
    setTimeout(() => vakt.disconnect(), 5000);
    fokus();
  }

  /** Klotet, listan och valen i dialogens innehåll. item: händelsens egen plats, eller null när dialogen öppnas från Lager. */
  function bygg({ body, map, year, item = null }) {
    stang();
    const min = omgang, k = bas => spaceKey(bas, body), ar = Math.floor(year);
    const alla = landningar(data.space, data.byId, body);
    const senare = alla.some(p => p.event.start > ar), nagon = alla.some(p => p.event.start <= ar);

    const figur = el('figure', 'moon-map himlaklot'), ram = el('div', 'klot-ram'), canvas = el('canvas'), skyltar = el('div', 'klot-skyltar');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'region');
    canvas.setAttribute('aria-roledescription', ui('klot.role'));
    canvas.setAttribute('aria-label', ui(k('klot.canvas')));
    skyltar.setAttribute('aria-hidden', 'true'); // samma platser står i listan
    const zoom = el('div', 'klot-zoom');
    for (const [tecken, namn, f] of [['+', 'klot.zoomIn', 1.5], ['−', 'klot.zoomOut', 1 / 1.5]]) {
      const b = knapp('chip-btn', tecken);
      b.setAttribute('aria-label', ui(namn));
      b.addEventListener('click', () => klot?.zooma(klot.zoom * f));
      zoom.append(b);
    }
    ram.append(canvas, skyltar, zoom);
    const laddar = el('p', 'moon-loading', ui('klot.loading')), saknas = el('p', 'moon-missing', ui('klot.missing'));
    saknas.hidden = true;
    figur.append(ram, laddar, saknas, el('figcaption', '', ui(k('klot.caption'))));

    const del = el('section', 'klot-lista'), tom = el('p', 'moon-note', ui('klot.none', { year: formatYear(ar) })), ul = el('ul', 'moon-places');
    del.append(el('h3', 'moon-places-title', ui(k('klot.places'))));
    // Klotet följer jordens år: senare landningar är ett val. På från början när inget annat skulle synas, och på månen (#4685: alla sex Apollo)
    const val = el('label', 'klot-val'), ruta = el('input');
    ruta.type = 'checkbox';
    ruta.checked = body === 'moon' || !nagon;
    val.append(ruta, ui('klot.later', { year: formatYear(ar) }));
    if (senare) del.append(val);
    del.append(tom, ul);

    const visade = () => alla.filter(p => p.event.start <= ar || ruta.checked || p.item === item);
    function lista() {
      const nu = visade();
      tom.hidden = nu.length > 0;
      ul.replaceChildren(...nu.map(p => {
        const li = el('li'), b = knapp('moon-place');
        b.dataset.klotPlats = p.item.id;
        if (p.item === item) b.setAttribute('aria-current', 'true');
        b.append(el('span', 'moon-place-name', t(p.event.title)), el('span', 'moon-place-meta', `${formatYear(p.event.start)} · ${t(p.item.name)} · ${formatCoord(p.item.coord)}`));
        b.addEventListener('focus', () => { if (b.matches(':focus-visible')) klot?.visa(p.item); }); // tangentbordet vrider klotet till platsen
        b.addEventListener('click', () => valj(p.event));
        li.append(b);
        return li;
      }));
      klot?.setPlatser(nu, ar);
    }
    ruta.addEventListener('change', lista);
    lista();

    const fel = err => {
      if (min !== omgang) return;
      console.warn('Klotet kunde inte visas', err);
      klot?.slang();
      klot = null;
      ram.hidden = laddar.hidden = true;
      figur.querySelector('figcaption').hidden = true;
      saknas.hidden = false;
      moon.say(ui('klot.missing'));
    };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (klot) fel(new Error('WebGL-kontexten försvann')); });
    const bild = new Image();
    bild.src = map.file;
    bild.decode().then(() => {
      if (min !== omgang) return; // dialogen stängdes medan kartan hämtades
      laddar.hidden = true;
      klot = new Klot({ ram, canvas, skyltar, bild, vald: item?.id ?? null, lugn, onVal: p => valj(p.event) });
      klot.setPlatser(visade(), ar);
      klot.visa((item ? { item } : alla[0]).item, true);
    }).catch(fel);
    globe.setPaused(true);
    return { figur, del };
  }

  // Visa på månen i en händelses faktaruta: klotet först, den platta kartan ett tryck bort
  moon.onOpen = ({ item, map, year }) => {
    if (!KROPPAR.includes(item.body)) return;
    const { figur, del } = bygg({ body: item.body, map, year, item });
    const byt = knapp('chip-btn klot-byt', ui('klot.flat'));
    byt.addEventListener('click', () => { byt.textContent = ui(moon.body.classList.toggle('klot-pa') ? 'klot.flat' : 'klot.globe'); });
    moon.body.classList.add('klot-pa');
    moon.body.querySelector('.moon-map').before(byt, figur);
    moon.body.querySelector('.moon-places-title').before(del);
  };
  moon.onClose = () => { moon.body.classList.remove('klot-pa'); stang(); };

  async function oversikt(body, opener) {
    await loadSpace().catch(err => console.warn(err));
    const map = data.space?.maps?.[body];
    if (!map) return;
    timeline.pause();
    await loadSources().catch(err => console.warn(err));
    moon.openPlain({ title: ui(spaceKey('klot.title', body)), band: ui(spaceKey('space.band', body)), opener });
    const year = timeline.year, { figur, del } = bygg({ body, map, year });
    const ids = [...new Set([map.source, ...landningar(data.space, data.byId, body).flatMap(p => p.item.sources)])].filter(id => data.srcById[id]);
    const kallor = el('details', 'detail-about'), src = el('div', 'src');
    ids.forEach((id, i) => {
      const a = el('a', '', data.srcById[id].title);
      Object.assign(a, { href: data.srcById[id].url, target: '_blank', rel: 'noopener' });
      src.append(i ? ', ' : '', a);
    });
    kallor.append(el('summary', '', pluralUi('space.aboutData', ids.length)), el('p', 'moon-credit', ui('space.mapCredit', { credit: map.credit, license: map.license })), src);
    const arRad = el('p', 'moon-year', ui('space.year', { year: formatYear(Math.floor(year)) }));
    arRad.id = 'moon-year';
    moon.body.classList.add('klot-pa');
    moon.body.replaceChildren(arRad, figur, del, kallor);
  }
  // Valen i Lager: klotet utan att först leta upp en landning
  const rad = el('div', 'klot-oppnare');
  for (const body of KROPPAR) {
    const b = knapp('link-btn', ui(spaceKey('klot.open', body)));
    b.dataset.klotOppna = body;
    // Lager-menyn stängs när dialogen öppnas. Knappen Lager ligger i Meny, så fokus går tillbaka till den av de två knapparna som syns
    b.addEventListener('click', () => oversikt(body, () => [$('btn-layers'), $('more-toggle')].find(e => e?.offsetParent)));
    rad.append(b);
  }
  const symboler = $('layer-symbols');
  if (symboler?.parentElement === $('layer-menu')) symboler.before(rad); else $('layer-menu').append(rad);
}
