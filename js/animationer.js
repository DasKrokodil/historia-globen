// Animationerna på globen (#4739, bara ?prova=animationer): spelaren för ögonblick med typen animation i data/moments.json. Hur man bygger en ny
// står i docs/animationer.md. Rörelsen, texterna och källorna står i datan; scenen i js/animationer/ ritar 3D-objekt ovanpå klotet
// (arkitekturbeslut 4), och lagerbilden ritas inte om medan den spelas.
// Inget startar av sig självt. Knappen i provmärkningen går till året, öppnar händelsen och spelar (#4772). Knappen i faktarutan och i spelarens ruta spelar, stoppar och spelar om; Stäng tar bort allt. Stoppa och Escape
// visar slutbilden. Lugn rörelse, prefers-reduced-motion och Platt karta: slutbilden direkt. Byter man år, händelse eller läge stängs animationen.
import { skyltlage, utanKrock } from './animationer/skyltlage.js';
import { THREE, R, latLonToVec3 } from './globe.js';
import { loadMoments, loadSources, loadTrack, isVisibleReview, formatYear, t } from './model.js';
import { ui } from './i18n.js';
import { provaRad } from './prova.js';
import { omradeVal } from './ui/omrade-val.js';
import { freeArea, globeFrame } from './region-frame.js';
import { say } from './ui/status.js';
import { kl, mjuk, stegVid } from './animationer/bana.js';
import { RORLIGA } from './figurer-vulkan-och-vag.js';

/** Scenerna, efter fältet scene i data/moments.json. */
const SCENER = {
  manskugga: () => import('./animationer/manskugga.js'),
  skugga: () => import('./animationer/skugga.js'),
  vag: () => import('./animationer/vag.js'),
  omraden: () => import('./animationer/omraden.js'),
  rutt: () => import('./animationer/rutt.js'),
  komet: () => import('./animationer/komet.js'),
  meteor: () => import('./animationer/meteor.js'),
  stjarnfall: () => import('./animationer/stjarnfall.js'),
  askmoln: () => import('./animationer/askmoln.js'),
  nedfall: () => import('./animationer/nedfall.js'),
  spridning: () => import('./animationer/spridning.js'),
  slagfalt: () => import('./animationer/slagfalt.js'),
  signal: () => import('./animationer/signal.js'),
  minne: () => import('./animationer/minne.js'),
  raket: () => import('./animationer/raket.js'),
  uppfart: () => import('./animationer/uppfart.js'),
  flygningar: () => import('./animationer/flygningar.js'),
  manfard: () => import('./animationer/manfard.js'),
  satellit: () => import('./animationer/satellit.js'),
  sjoslag: () => import('./animationer/sjoslag.js'),
  balte: () => import('./animationer/balte.js'),
  serie: () => import('./animationer/serie.js'),
  samtidighet: () => import('./animationer/samtidighet.js'),
};
const LAGEN = '.touring, .focusing, .lesson, .comparing, .duk, .region-view'; // lägen med egen kamera eller egna kort: ingen knapp där
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
const smalt = matchMedia('(max-width: 760px)'), utanKort = matchMedia('(max-width: 1200px)'); // utanKort: faktarutan är dold bakom, som i css/style.css

const provyta = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
/** En CSS-variabel ur css/style.css som färg i three.js (webbläsaren räknar ut color-mix). */
function farg(namn) {
  const el = document.createElement('i');
  el.style.color = `var(${namn})`;
  document.body.append(el);
  provyta.fillStyle = getComputedStyle(el).color;
  provyta.fillRect(0, 0, 1, 1);
  el.remove();
  const [r, g, b] = provyta.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

export async function createAnimationer(app) {
  const { $, data, globe, layers, panel, registry, state, store, timeline, surfaces } = app;
  const ogonblick = registry.get('moments');
  const doc = await loadMoments();
  const poster = doc.moments.filter(m => m.type === 'animation' && SCENER[m.scene] && isVisibleReview(m.review));
  if (!poster.length) return;
  const lugn = () => state.calm || reducerad.matches || !$('flat-view').hidden;
  // Ett slag fyller skärmen på en mobil, stående och liggande: sidhuvudet och tidslinjen göms medan det visas (#4925)
  const mobil = window.matchMedia('(max-width: 760px), (max-height: 500px) and (orientation: landscape)'), liggande = window.matchMedia('(max-height: 500px) and (orientation: landscape)');
  const slagvy = () => !!nu?.scen?.helskarm && mobil.matches && $('flat-view').hidden;
  const kortknapp = () => $('detail').querySelector('[data-moment]');

  // ---------- Rutan med klockan, texten och knapparna ----------
  const ruta = document.createElement('section');
  ruta.id = 'animation'; ruta.setAttribute('role', 'dialog'); ruta.className = 'animation-ruta'; ruta.hidden = true;
  const rad = (typ, klass) => { const el = document.createElement(typ); el.className = klass; return el; };
  const klocka = rad('p', 'animation-klocka'), rubrik = rad('p', 'animation-text'), om = rad('p', 'animation-om'), knappar = rad('div', 'animation-knappar');
  const spela = rad('button', 'chip-btn animation-spela'), pausa = rad('button', 'chip-btn animation-pausa'), stang = rad('button', 'chip-btn');
  spela.type = pausa.type = stang.type = 'button'; pausa.hidden = true; spela.id = 'animation-spela'; pausa.id = 'animation-pausa'; stang.id = 'animation-stang';
  stang.textContent = ui('animation.close');
  knappar.append(spela, pausa, stang);
  const stegen = rad('ol', 'animation-steg'), stegDet = rad('details', 'animation-forlopp sr-only'), stegSum = document.createElement('summary');
  stegDet.append(stegSum, stegen); stegDet.open = true; // dold lista för skärmläsare, eller synlig lista när rörelsen är av eller animationen är klar (#4996)
  let slut = false;
  /** Alla steg som läsbar lista när rörelsen är avstängd, i Platt karta och efter Stoppa eller slutet: annars får man bara veta hur det gick (#4996, #4828). */
  function synkaSteg() {
    const syns = !!nu && (lugn() || slut) && !nu.scen?.stilla && !slagvy() && nu.post.steps.length > 1;
    stegDet.classList.toggle('sr-only', !syns); stegDet.classList.toggle('animation-steg-syns', syns);
    stegSum.tabIndex = syns ? 0 : -1; // dold lista: Tab ska inte landa på något osynligt (#5447)
    stegSum.textContent = ui('animation.stepsTitle');
    stegDet.open = !syns || !smalt.matches; // på mobil ligger listan bakom en knapp, så att den inte täcker klotet (#5461, #5479, #5483)
  }
  const sidrad = rad('p', 'animation-sidor'), norr = rad('p', 'animation-norr'); // bara i slagvyn: sidornas namn, och att skissen är schematisk, står fast
  ruta.append(klocka, sidrad, norr, rubrik, stegDet, om, knappar);
  $('detail').before(ruta);
  const etiketter = document.createElement('div');
  etiketter.id = 'animation-etiketter'; etiketter.setAttribute('aria-hidden', 'true'); // platserna och tiderna står också i texten
  $('labels').after(etiketter);

  let nu = null; // { post, grupp, scen, lappar, matt, start, forraVy, ar }

  /** En prick på platsen [lon, lat] med namn och ungefärligt klockslag (tid null: inget klockslag, rymd: en punkt ovanför klotet, som scenen flyttar); tand(true) när animationen har nått dit. */
  function etikett(at, namn, tid, { dx = 12, dy = -14, mitt = false, ungefar = true, overst = false, rymd = false, punkt = null, marke = null } = {}) {
    const el = rad('div', 'animation-etikett'), b = document.createElement('b'), span = document.createElement('span');
    b.textContent = namn; span.textContent = tid ? (ungefar ? ui('animation.about', { time: tid }) : tid) : ''; span.hidden = true;
    el.append(...(marke ? [marke] : []), b, span); etiketter.append(el); // marke: ett litet tecken före namnet, till exempel sidans fana (#4925)
    if (!namn) el.style.display = 'none'; // bara en prick
    const kula = (farg, side) => new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: farg, side, transparent: overst })); // overst: ovanpå scenens genomskinliga ytor
    const prick = kula(farg('--parchment'), THREE.FrontSide), kant = kula(farg('--night'), THREE.FrontSide);
    // Ringen är en större sfär som ritas först och inte skriver djup: som baksida syntes bara en hårfin kant, resten låg under klotets yta (#4869)
    kant.material.depthWrite = false; kant.renderOrder = 4; prick.renderOrder = 5;
    for (const m of [kant, prick]) { m.position.copy(punkt ?? latLonToVec3(at[1], at[0], R * 1.005)); nu.grupp.add(m); }
    const lapp = { el, prick, kant, dx, dy, mitt, rymd, tand: false, dold: false, tackt: false };
    nu.lappar.push(lapp);
    return { matt: () => [el.offsetWidth, el.offsetHeight], visa(pa) { lapp.dold = !pa; }, skylt(pa) { el.style.display = pa && namn ? '' : 'none'; }, tack(pa) { lapp.tackt = pa; }, flytta(v) { prick.position.copy(v); kant.position.copy(v); }, tand(pa) { if (pa === lapp.tand) return; lapp.tand = pa; span.hidden = !pa || !tid; el.classList.toggle('tand', pa); prick.material.color = farg(pa ? '--lamp' : '--parchment'); } };
  }
  function placeraLappar() {
    etiketter.hidden = !$('flat-view').hidden; // skyltarna följer jordgloben, i Platt karta skulle de stå på fel plats
    if (etiketter.hidden) return;
    const vy = globe.camera, bredd = globe.canvas.clientWidth, varld = new THREE.Vector3();
    // En pixel vid prickens avstånd, inte vid klotets mitt: annars växer prickarna när kameran går nära (1,3 håller storleken i den vanliga vyn)
    const pixel = p => 1.3 * globe._pxWorld() * p.getWorldPosition(varld).distanceTo(vy.position) / vy.position.z;
    if (nu.scen.figurer) globe.canvas.dataset.figurer = nu.scen.figurer().map(v => globe.project(v)).map(p => `${Math.round(p.x)},${Math.round(p.y)}`).join(' '); // var figurerna syns, för proven
    const kort = $('detail').hidden || utanKort.matches || nu.scen.utanKort ? null : $('detail').getBoundingClientRect(), duk = kort && globe.canvas.getBoundingClientRect();
    const lagda = nu.scen.skiljSkyltar ? [] : null; // serierna: skyltar som redan ligger i bilden (skyltlage.js)
    const tagna = []; // glesa: rutor som ingen skylt får täcka: figurerna, spelarens ruta och skyltarna som redan har fått sin plats (den senast nådda först)
    const prickar = nu.scen.glesa ? nu.lappar.filter(l => !l.dold).map(l => ({ l, ...globe.project(l.prick.position) })).filter(p => p.facing > 0.12) : [];
    const pjaser = nu.scen.glesa ? nu.scen.rutor() : [];
    if (nu.scen.glesa) {
      for (const p of pjaser) tagna.push(p.ruta);
      const s = ruta.getBoundingClientRect(), d = globe.canvas.getBoundingClientRect();
      tagna.push({ x: s.left - d.left, y: s.top - d.top, b: s.width, h: s.height });
    }
    // En hög figur framför pricken: skylten får stå intill den. Den platsens namn väljs först, så att det inte trängs undan av grannarnas
    const tacker = (p, { bredvid, ruta: o }) => bredvid && p.x > o.x - 8 && p.x < o.x + o.b + 8 && p.y > o.y - 8 && p.y < o.y + o.h + 8;
    const bakom = new Map(prickar.map(p => [p.l, Number(pjaser.some(q => tacker(p, q)))]));
    for (const l of nu.scen.glesa ? [...nu.lappar].sort((a, b) => b.tand - a.tand || (bakom.get(b) ?? 0) - (bakom.get(a) ?? 0) || (a.tand ? nu.lappar.indexOf(b) - nu.lappar.indexOf(a) : 0)) : nu.lappar) {
      const px = pixel(l.prick), r = (l.tand ? 5 : 3.5) * px, p = globe.project(l.prick.position), fram = !l.dold && $('flat-view').hidden && (l.rymd || p.facing > 0.12) && p.x > 0 && p.x < bredd && (!nu.fri || (p.y > nu.fri[0] - 60 && p.y < nu.fri[1] + 60)); // en prick utanför den fria ytan (bakom rutan eller sidhuvudet) har ingen skylt (#4803)
      l.prick.scale.setScalar(r); l.kant.scale.setScalar(r + 2 * px);
      l.prick.visible = l.kant.visible = !l.dold && !l.tackt; // täckt: en figur står på platsen, och skylten räcker
      l.el.style.visibility = fram ? '' : 'hidden';
      if (!fram) continue;
      const b = l.el.offsetWidth, h = l.el.offsetHeight;
      const hoger = kort && p.x < kort.left - duk.left && p.y + l.dy + 14 > kort.top - duk.top ? kort.left - duk.left : bredd; // en skylt går inte in under faktarutan
      const plats = ([dx, dy]) => ({ x: Math.round(kl(l.mitt ? p.x - b / 2 : dx < 0 ? p.x + dx - b : p.x + dx, 8, hoger - b - 8)), y: Math.round(nu.fri ? kl(p.y + dy - 14, nu.fri[0], nu.fri[1] - h) : p.y + dy - 14) });
      let val = plats([l.dx, l.dy]);
      if (lagda && !l.mitt) {
        const [x, y] = utanKrock(skyltlage({ x: p.x, y: p.y, b, h, dx: l.dx, dy: l.dy, hoger }), b, h, lagda);
        lagda.push([x, y, b, h]); val = { x: Math.round(x), y: Math.round(nu.fri ? kl(y, nu.fri[0], nu.fri[1] - h) : y) };
      }
      if (nu.scen.glesa && b) { // skyltarna läggs aldrig på varandra eller på en figur: annan sida eller höjd, och får en ingen plats står bara pricken kvar (#4901)
        // Skylten hör till den prick den står närmast: den egna ska vara både nära och närmast, annars pekar namnet på fel plats
        const till = (v, q) => Math.hypot(Math.max(v.x - q.x, 0, q.x - v.x - b), Math.max(v.y - q.y, 0, q.y - v.y - h));
        // Går en hög figur framför pricken får skylten stå intill figuren: i höjd med pricken, strax över den, under figuren eller ovanför huvudet
        const framfor = pjaser.filter(q => tacker(p, q)), tackare = framfor[0], o = tackare?.ruta, under = Math.max(...framfor.map(q => q.ruta.y + q.ruta.h)) + 5; // under: nedanför båda när två figurer möts // två figurer som möts täcker båda pricken
        const intill = o ? [[o.x + o.b + 5, p.y - h / 2], [o.x - b - 5, p.y - h / 2], [o.x + o.b + 5, p.y - h], [o.x - b - 5, p.y - h], [p.x - b / 2, under], [o.x + o.b / 2 - b / 2, o.y - h - 5]].map(([x, y]) => ({ x: Math.round(kl(x, 8, hoger - b - 8)), y: Math.round(nu.fri ? kl(y, nu.fri[0], nu.fri[1] - h) : y) })) : [];
        const egen = v => { const a = till(v, p); return a <= (o ? 60 : 40) && prickar.every(q => q.l === l || till(v, q) > a + 4) && pjaser.every(q => tacker(p, q) || Math.hypot(q.x - p.x, q.y - p.y) < 20 || till(v, q) > a + 8); }; // en figur på en annan plats drar också till sig namnet
        l.el.dataset.prick = `${Math.round(p.x)},${Math.round(p.y)}`; // för proven
        const lagen = [[l.dx, l.dy], [-l.dx, l.dy], [l.dx, -l.dy], [-l.dx, -l.dy]].map(plats).concat(intill), ledig = v => egen(v) && !tagna.some(o => v.x < o.x + o.b + 4 && o.x < v.x + b + 4 && v.y < o.y + o.h + 4 && o.y < v.y + h + 4);
        const i = [framfor.length > 1 ? 8 : l.lage ?? (o ? 8 : 0), ...(o ? [8, 4, 5, 6, 7, 9] : []), 0, 1, 2, 3].find(i => lagen[i] && ledig(lagen[i])); // står kvar där den stod, så att den inte hoppar medan klotet vrids
        l.lage = i;
        if (i === undefined) { l.el.style.visibility = 'hidden'; continue; }
        val = lagen[i];
        tagna.push({ ...val, b, h });
      }
      l.el.style.transform = `translate(${val.x}px, ${val.y}px)`;
    }
  }

  // ---------- Förloppet: allt är en funktion av tiden (ms), så att slutbilden är exakt den sista bildrutan ----------
  function rita(ms) {
    const tid = nu.scen.rita(ms), text = nu.scen.stilla && lugn() && !kortText() ? nu.post.steps.map(s => t(s.text)).join(' ') : t(stegVid(nu.post.steps, ms).text); // en stilla scen utan förlopp visar hela texten, annars syns bara det sista steget (på en mobil kan den täcka platsen, se kortText)
    if (klocka.dataset.tid !== tid) { klocka.dataset.tid = tid; klocka.textContent = nu.scen.egenKlocka ? tid : ui('animation.clock', { time: tid }); klocka.classList.toggle('lang', !!nu.scen.langKlocka || klocka.textContent.length > 18); }
    if (rubrik.textContent !== text) rubrik.textContent = text;
    if (!$('flat-view').hidden) return;
    const k = nu.scen.kamera(ms);
    if (k.ram) { visaRam(k); return; }
    globe.foljFinger = k.inne > 0;
    // Den som själv vrider på klotet tar över kameran; animationen fortsätter, fäst vid klotet
    if (globe.lastUserInput > nu.start) {
      // Är kameran inne på nära håll (inne) går den ut som planerat, bara vridningen är besökarens. Var den ute går den aldrig in
      if (k.inne === undefined || nu.slappt) return;
      nu.egenZoom ||= !!k.egenZoom && Math.abs(globe.zoom - nu.zoom) > 1e-3; // egenZoom: den som själv har zoomat behåller sin zoom
      if (!nu.varInne) nu.scen.stannaUte(); else if (!nu.egenZoom) globe.setZoom(k.zoom, k.max, k.min);
      nu.zoom = globe.zoom;
      if (k.egenZoom) globe.markerGroup.visible = !k.utanMarkorer;
      if (!k.inne) nu.slappt = true;
      return;
    }
    nu.varInne = !!k.inne;
    const del = mjuk(0, 1200, ms), { lat, lon } = nu.fran; // glider dit från där klotet stod
    globe.turnTo(lat + (k.lat - lat) * del, lon + ((k.lon - lon + 540) % 360 - 180) * del);
    const zoom = nu.fran.zoom + (k.zoom - nu.fran.zoom) * del;
    const hopp = Math.abs(zoom / globe.zoom - 1) > 0.1; // slutbilden direkt (lugn rörelse): figurernas storlek räknas om för den nya zoomen
    if (Math.abs(zoom - globe.zoom) > 1e-3) { globe.setZoom(zoom, k.max, k.min); nu.nara = !!k.skiss; nu.axel = !!k.axel; if (nu.nara || nu.axel || nu.scen.stilla) lyft(); } // en stilla scen står på sin plats innan punkten tänds, så att slutbilden inte flyttar något
    nu.zoom = globe.zoom;
    if (hopp) nu.scen.rita(ms);
    globe.markerGroup.visible = !k.utanMarkorer; // så nära skulle händelsernas märken täcka rörelsen
  }
  // ---------- Ett litet område (scenens kamera ger ram och ruta): globen flyger dit med regionvyns smala synfält (Globe.setRegion) ----------
  let framme = 0; // när inflygningen till området är klar
  let ram = null; // funktionen som räknar ramen, så länge spelaren har globens regionvy
  const harRam = () => !!ram && globe.region?.frame === ram;
  /** Den del av globen som inget täcker. */
  function friYta() {
    const yta = globe.canvas.getBoundingClientRect(), rutor = [ruta, utanKort.matches ? null : $('detail'), document.querySelector('.timebar'), document.querySelector('.masthead'), document.querySelector('.top-actions')]
      .map(el => el?.getBoundingClientRect()).filter(r => r?.width && r.height).map(r => ({ x0: r.left - yta.left - 8, y0: r.top - yta.top - 8, x1: r.right - yta.left + 8, y1: r.bottom - yta.top + 8 }));
    return freeArea({ w: yta.width, h: yta.height }, rutor);
  }
  /**
   * Samma sak i Platt karta, som andelar av kartbilden (left, top, width, height) och hur stor en skärmpixel är där (px, py). Räknas en gång per
   * visning, så att en skiss som ritas där ligger still på kartan när man drar i den.
   */
  function friKarta(former) {
    const f = app.flatMap;
    if (f.hidden || f.region || !f.w || ruta.hidden) return null;
    if (nu.karta?.for !== innerWidth * 1e4 + innerHeight) {
      const yta = f.canvas.getBoundingClientRect(), rutor = [ruta, utanKort.matches ? null : $('detail'), ...document.querySelectorAll('.timebar, .masthead, .top-actions, .flat-zoom')]
        .map(el => el?.getBoundingClientRect()).filter(r => r?.width && r.height).map(r => ({ x0: r.left - yta.left - 8, y0: r.top - yta.top - 8, x1: r.right - yta.left + 8, y1: r.bottom - yta.top + 8 }));
      const a = freeArea({ w: f.w, h: f.h }, rutor, former), grad = f.degPerPx(), px = grad.lon / 360, py = grad.lat / 180, mitt = f.center;
      nu.karta = { for: innerWidth * 1e4 + innerHeight, px, py, left: mitt.x + (a.x - f.w / 2) * px, top: mitt.y + (a.y - f.h / 2) * py, width: a.w * px, height: a.h * py };
    }
    return nu.karta;
  }
  /**
   * Platt karta: kartan flyttas och zoomas så att scenens platser (plattRam, annars händelsens plats med omgivning) ligger i den fria ytan,
   * som varken rutan, faktarutan, sidhuvudet eller tidslinjen täcker (#4816, #4951). Kartans läge före sparas och ställs tillbaka när rutan stängs.
   */
  function anpassaKarta() {
    const f = app.flatMap;
    if (!nu || f.hidden || f.region || !f.w || ruta.hidden) return;
    const at = data.byId[nu.post.event]?.location?.coordinates;
    const ram = nu.scen.plattRam?.() ?? (at && { west: at[0] - 12, east: at[0] + 12, south: Math.max(-85, at[1] - 8), north: Math.min(85, at[1] + 8) });
    if (!ram) return;
    nu.platsKamera ??= f.camera();
    const yta = f.canvas.getBoundingClientRect(), rect = el => { const r = el?.getBoundingClientRect(); return r?.width && r.height ? r : null; };
    const mobilvy = innerWidth <= 760, rr = rect(ruta), tid = rect(document.querySelector('.timebar'));
    let topp = Math.max(0, ...['.masthead', '.top-actions'].map(s => rect(document.querySelector(s))?.bottom ?? 0)) - yta.top + 10;
    const botten = Math.min(f.h, (mobilvy ? rr?.top : tid?.top) - yta.top - 10 || f.h);
    let vanster = mobilvy ? 10 : Math.max(10, (rr ? rr.right : 0) - yta.left + 14), hoger = f.w - (mobilvy ? 10 : 96); // zoomknapparna och Affisch ligger längs högerkanten (på mobil högt upp, över rutan)
    const kt = utanKort.matches ? null : rect($('detail')); // faktarutan ligger till höger (eller vänster) om kartans fria del
    if (kt && !mobilvy) { if (kt.left - yta.left > f.w / 2) hoger = Math.min(hoger, kt.left - yta.left - 14); else vanster = Math.max(vanster, kt.right - yta.left + 14); }
    if (botten - topp < 60) topp = 10; // den gamla ytans sidhuvud är högt och genomskinligt: kartan syns under det
    if (botten - topp < 60 || hoger - vanster < 80) return;
    const mittLon = (ram.west + ram.east) / 2, mittLat = (ram.south + ram.north) / 2;
    let z = 1;
    for (let i = 0; i < 4; i++) {
      f.setView(mittLat, mittLon, z);
      const a = f.screenOf(ram.north, ram.west), b = f.screenOf(ram.south, ram.east), bredd = Math.abs(b.x - a.x) || 1, hojd = Math.abs(b.y - a.y) || 1;
      const nytt = Math.min(f.zoom * Math.min((hoger - vanster) * 0.88 / bredd, (botten - topp) * 0.88 / hojd), 40);
      if (Math.abs(nytt - z) < 0.01) break;
      z = nytt;
    }
    // Ramens mitt flyttas till mitten av den fria ytan. Kartan kan inte flyttas ned eller upp på den lägsta zoomen: ligger ramen då fortfarande under rutan zoomas den in ett steg i taget
    for (let i = 0; i < 8; i++) {
      f.setView(mittLat, mittLon, z);
      const c = f.screenOf(mittLat, mittLon);
      f.cx += (c.x - (vanster + hoger) / 2) / f.sx; f.cy += (c.y - (topp + botten) / 2) / f.scale;
      f._clamp();
      const a = f.screenOf(ram.north, ram.west), b = f.screenOf(ram.south, ram.east), bredd = Math.abs(b.x - a.x), hojd = Math.abs(b.y - a.y), under = Math.max(a.y, b.y) > botten + 2, over = Math.min(a.y, b.y) < topp - 2;
      if (!(under || over) || bredd * 1.2 > hoger - vanster || hojd * 1.2 > botten - topp || z >= 40) break;
      z *= 1.2;
    }
    f.draw(); f.onZoom?.();
    const h1 = f.screenOf(ram.north, ram.west), h2 = f.screenOf(ram.south, ram.east); // för proven: ramens hörn i sidans pixlar
    f.canvas.dataset.animationRam = [h1.x + yta.left, h1.y + yta.top, h2.x + yta.left, h2.y + yta.top].map(Math.round).join(',');
  }
  function aterstallKarta() {
    const k = nu?.platsKamera; if (!k) return;
    nu.platsKamera = null; delete app.flatMap.canvas.dataset.animationRam;
    if (!app.flatMap.hidden && !app.flatMap.region) app.flatMap.setView(k.lat, k.lon, k.zoom);
  }
  function visaRam(k) {
    globe.markerGroup.visible = globe.arcGroup.visible = false; // så nära skulle de täcka rörelsen
    if (harRam()) return;
    ram = () => globeFrame(k.ram, k.ruta, friYta(), { fill: 0.96, fov: 2 }); // 2 grader: kameran står utanför skenet runt klotet också när bilden är några mil bred
    framme = performance.now() + 2400;
    globe.setRegion(ram, 2400);
    app.animationNara = true; app.refresh(); // rikenas ytor skulle dölja landet och askan
  }
  function lamnaRam() {
    if (!ram) return;
    if (harRam()) globe.setRegion(null);
    ram = null;
    globe.arcGroup.visible = true;
    app.animationNara = false; app.refresh();
  }
  function synkaKnappar() {
    const spelar = ogonblick.state === 'playing';
    spela.textContent = ui(spelar ? 'animation.stop' : nu?.post.scene === 'slagfalt' ? 'moment.again' : nu?.post.tragedy ? 'moment.show' : 'moment.replay');
    spela.dataset.state = ogonblick.state;
    const fokus = spela === document.activeElement;
    spela.hidden = !spelar && (lugn() || !!nu?.scen.stilla); // en stilla scen visas en gång, utan Spela om
    // Pausa och Fortsätt (#5400): bara medan det spelas. Etiketten byts, så att skärmläsaren hör vad knappen gör nu
    const pausad = spelar && ogonblick.paused, hadeFokus = pausa === document.activeElement;
    pausa.hidden = !spelar; pausa.textContent = ui(pausad ? 'animation.resume' : 'animation.pause'); pausa.dataset.state = pausad ? 'paused' : 'playing';
    if (spela.hidden && fokus) stang.focus({ preventScroll: true });
    if (pausa.hidden && hadeFokus) (spela.hidden ? stang : spela).focus({ preventScroll: true });
  }
  /** Händelsernas färgade sken på kartan släcks för en scen som vill det (utanSken), och tänds igen efteråt. */
  function slack(pa) {
    const handelser = registry.get('events');
    if (!!handelser.utanSken === pa) return;
    handelser.utanSken = pa;
    requestAnimationFrame(() => app.refresh()); // efter den pågående uppdateringen, som kan vara den som stänger animationen
  }
  /** Rutan slutar under sidhuvudet, och på smal skärm under byggnaden i ett stilla minne. Är texten längre rullar den, så att inget hamnar utanför skärmen (#4904). */
  function begransa() {
    if (!nu || ruta.hidden) return;
    if (slagvy()) { ruta.style.maxHeight = ''; return; } // höjden står i stilmallen
    const plats = !smalt.matches ? 4 : nu.scen?.kartbild ? Math.min(160, innerHeight / 5) : nu.scen?.figurText ? (innerHeight < 720 ? 110 : 200) : Math.min(200, innerHeight / 4); // på mobil får klotet eller skissen alltid plats över rutan (#5461, #5479)
    const under = document.querySelector('.masthead').getBoundingClientRect().bottom + plats;
    ruta.style.maxHeight = `${Math.max(170, Math.round(ruta.getBoundingClientRect().bottom - under))}px`;
  }
  /** Klotet lyfts så att det ligger i den fria ytan ovanför rutan (smal skärm). */
  function lyft() {
    begransa();
    if (nu && harRam() && !globe.regionMoved) globe.resetRegion(Math.max(300, framme - performance.now())); // en inflygning som pågår får ta sin tid
    if (!nu || !(smalt.matches || slagvy())) return;
    // Sidhuvudet är högre än knapparna när provmärkningen visas: annars går skuggan under det (#4772)
    const fyller = slagvy(), topp = fyller ? (liggande.matches ? 0 : stang.getBoundingClientRect().bottom) : Math.max(...['.top-actions', '.masthead'].map(s => document.querySelector(s).getBoundingClientRect().bottom));
    const botten = fyller && liggande.matches ? innerHeight : ruta.getBoundingClientRect().top;
    if (fyller) ruta.style.setProperty('--ruta-hojd', `${Math.round(innerHeight - botten)}px`);
    nu.fri = [topp + 4, botten - 4]; // skyltarna hålls här, så att de syns även på en låg skärm
    // Nära en skiss är det skissens mitt på klotets yta som ska dit, inte klotets mitt: kameran står lite under mitten, så de skiljer sig
    globe.camera.updateMatrixWorld();
    // axel: scenen har själv vridit klotet så att platsen ligger mitt i kamerans bild, och lyftet är då lika stort från start till slut
    const mitt = nu.axel ? globe.canvas.clientHeight / 2 : nu.nara ? (1 - new THREE.Vector3(0, 0, R * 1.03).project(globe.camera).y) / 2 * globe.canvas.clientHeight + globe.viewLiftPx : globe.centerY();
    // Seriens världskarta är låg och hamnar ovanför den fria ytans mitt: då sänks klotet i stället för att lyftas (#5461)
    const lyftPx = mitt - (topp + botten) / 2;
    globe.setViewLift(nu.nara && nu.scen.kartbild ? lyftPx : Math.max(0, lyftPx));
  }
  // Sidhuvudets notiser försvinner först efter starten och rutan växer när klockan fylls i: mät om, annars hamnar skyltarna fel
  const matare = new ResizeObserver(() => { lyft(); if (nu && !$('flat-view').hidden) { nu.karta = null; anpassaKarta(); app.refresh(); } }); // rutan växer när texten byts: kartan får en ny fri yta
  for (const el of [ruta, document.querySelector('.masthead')]) matare.observe(el);
  /** Slagvyn slås på och av: vid start och stängning, när mobilen vrids och när Platt karta öppnas. */
  function synkaSlagvy() {
    const pa = slagvy(); $('app').classList.toggle('slagvy', pa);
    if (!pa) return;
    sidrad.replaceChildren(...nu.scen.sidor().flatMap(([tecken, namn], i) => { const s = document.createElement('span'); s.append(tecken, namn); return i ? [' ', s] : [s]; }));
    norr.textContent = ui('animation.schematic');
  }
  function stada() {
    if (!nu) return;
    aterstallKarta();
    nu.grupp.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    nu.grupp.removeFromParent();
    nu.scen?.slut?.();
    globe.foljFinger = false;
    globe.markerGroup.visible = true;
    delete globe.canvas.dataset.figurer; delete globe.canvas.dataset.ruttfigur;
    etiketter.replaceChildren();
    nu = null;
  }
  /** Utan rörelse visas alla stegens text, men på en låg mobil, och i ett minne med en figur och flera steg, skulle den skymma kartan: där står bara det sista framme och resten under Mer fakta och källor. */
  const kortText = () => smalt.matches && (innerHeight < 720 || (!!nu.scen.figurText && nu.post.steps.length > 2));
  function visaOm(post) {
    synkaSteg();
    const mark = document.createElement('strong');
    mark.textContent = ui('animation.illustration');
    // På en låg mobil, och i Platt karta i mobil, skulle bildtexten och källorna täcka kartan: där fälls de ihop, märkningen syns alltid. En stilla scen som visar hela texten direkt fäller också ihop dem.
    // Ett minne med en byggnad har en rad till, och då skulle rutan nå upp över provmärkningen på en vanlig dator när hela texten visas, och skjuta upp byggnaden under sidhuvudet på en vanlig mobil.
    // En arts utbredning (#4965) har lång bildtext och många källor, en vägg av länkar bredvid kartan också på en dator.
    // En serie visar en hel karta och har längre bildtext, så där gäller det även vanliga mobiler
    const lagt = liggande.matches && !slagvy(); // låg liggande skärm: märkningen och knapparna på samma rad (#5447)
    const lag = lagt || nu?.scen?.art || slagvy() || smalt.matches && (nu?.scen?.kortRuta || innerHeight < (post.events ? 900 : 720) || !$('flat-view').hidden || (!!nu?.scen?.stilla && lugn())) || (!!nu?.scen?.figurText && innerHeight < 900 && (lugn() || smalt.matches || innerHeight < 500)), resten = document.createElement(lag ? 'details' : 'span');
    if (lag) { const s = document.createElement('summary'); s.textContent = ui(nu?.scen?.stilla ? 'animation.facts' : 'detail.imageAbout'); resten.append(s); }
    om.classList.toggle('kort', lag && (!!nu?.scen?.kortRuta || lagt)); // märkningen och Om bilden på samma rad (#4901)
    // Vad en figur är står först och alltid framme, utom på en låg mobil: annars står den oförklarad på kartan. Figuren finns bara på jordgloben.
    const figur = nu?.scen?.figurText && $('flat-view').hidden ? `${nu.scen.figurText} ` : '', framme = !lagt && !(smalt.matches && innerHeight < 720);
    om.replaceChildren(mark, ' ', framme ? figur : '', resten);
    if (nu?.scen?.stilla && lugn() && kortText()) resten.append(`${post.steps.slice(0, -1).map(s => t(s.text)).join(' ')} `);
    if (!framme) resten.append(figur);
    if (slagvy()) resten.append(`${post.steps.map(s => t(s.text)).join(' ')} `); // den som stoppar tidigt kan läsa hela förloppet
    resten.append(`${t(post.caption)} `);
    for (const li of stegen.querySelectorAll('[data-figur]')) li.hidden = !$('flat-view').hidden;
    if (!$('flat-view').hidden) resten.append(`${nu?.scen?.stilla ? '' : `${ui('animation.flat')} `}${nu?.scen?.platser ? `${nu.scen.platser.replace(/\.$/, '')}. ` : ''}`);
    else if (lugn()) resten.append(`${ui('animation.calm')} `); // annars ser det ut som att inget händer (#4772)
    resten.append(`${ui('detail.source')} `);
    const antal = {};
    const kallor = post.sources.map(id => data.srcById?.[id]).filter(Boolean);
    kallor.forEach((k, i) => {
      const a = document.createElement('a');
      a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = kortKalla(k); a.title = k.title; // hela titeln står i faktarutans källor
      a.setAttribute('aria-label', `${a.textContent}: ${k.title}`); // två länkar till samma webbplats går att skilja åt
      const nr = antal[a.textContent] = (antal[a.textContent] ?? 0) + 1;
      if (nr > 1) a.textContent += ` (${nr})`;
      const del = document.createElement('span'); del.className = 'animation-kalla'; // länken och kommat bryts inte isär (#5349)
      del.append(a, i < kallor.length - 1 ? ',' : '');
      resten.append(i ? ' ' : '', del);
    });
  }

  /** Ett kort källnamn ur titeln: utgivaren efter tankstrecket, författare och år före kolon, annars titelns början; webbplatsen om titeln saknas (#5007). */
  function kortKalla(k) {
    const titel = String(k.title ?? '').trim(), klipp = x => (x.length > 38 ? `${x.slice(0, 37).replace(/\s+\S*$/, '')}…` : x);
    const dash = titel.split(/\s[–—]\s/);
    if (dash.length > 1) return klipp(dash[dash.length - 1].replace(/\s*\(.*$/, '').trim());
    const forf = titel.match(/^(.{2,40}?\s\d{4}):/) || titel.match(/^([^:]{2,30}):/);
    if (forf) return forf[1];
    return klipp(titel) || new URL(k.url).hostname.replace(/^www\./, '');
  }

  let hamtar = false;
  async function starta(e) {
    const rad = ogonblick.momentFor(e.id);
    if (hamtar || rad?.type !== 'animation') return;
    hamtar = true;
    const [modul, track, , figur] = await Promise.all([SCENER[rad.scene](), rad.track && loadTrack(rad.track), loadSources(), RORLIGA.has(e.figure) && import('./animationer/figur.js')]).catch(err => { console.error('Animationen kunde inte laddas', err); return []; });
    hamtar = false;
    if (!modul || $('detail').hidden || $('detail').dataset.eventId !== e.id) return; // faktarutan bytte medan scenen hämtades
    const post = { ...rad, track };
    if (timeline.playing) timeline.pause();
    const forraVy = nu?.forraVy ?? globe.view, forstaGang = ruta.hidden, fokusIKort = kortknapp() === document.activeElement;
    stada();
    globe.setVanligKamY(true); // före fran och scenen: båda läser kamerans läge (#5497)
    nu = { post, grupp: new THREE.Group(), lappar: [], matt: 1, start: performance.now(), fran: globe.view, forraVy, ar: timeline.year, zoom: globe.zoom };
    globe.group.add(nu.grupp);
    const arg = { globe, grupp: nu.grupp, post, data, farg, etikett, smal: () => smalt.matches, fri: () => nu?.fri, friKarta, slagvy, liggande: () => liggande.matches };
    nu.scen = figur ? figur.medFigur(modul.skapa, arg) : modul.skapa(arg); // händelsens 3D-figur ovanpå scenen (#4904)
    slack(!!nu.scen.utanSken);
    synkaSlagvy();
    ruta.setAttribute('aria-label', ui('animation.label', { title: t(e.title) }));
    visaOm(post);
    ruta.hidden = false;
    // Alla steg som lista för skärmläsare, och texten får plats för det längsta steget så att rutan inte hoppar
    stegen.replaceChildren(...post.steps.map(s => { const li = document.createElement('li'); li.textContent = t(s.text); return li; }));
    if (nu.scen.platser) { const li = document.createElement('li'); li.textContent = nu.scen.platser; li.dataset.extra = ''; stegen.append(li); }
    if (nu.scen.figurText) { const li = document.createElement('li'); li.textContent = nu.scen.figurText; li.dataset.figur = ''; li.dataset.extra = ''; li.hidden = !$('flat-view').hidden; stegen.append(li); }
    slut = false; synkaSteg();
    rubrik.style.minHeight = '';
    const hojder = post.steps.map(s => { rubrik.textContent = t(s.text); return rubrik.offsetHeight; });
    // Tar rutan mer än två femtedelar av en mobil räknas inte sluttexten: rutan växer hellre när rörelsen är klar än täcker kartan hela tiden
    if (!nu.scen.stilla && !slagvy() && smalt.matches && ruta.offsetHeight > innerHeight * 0.4) hojder.pop(); // en stilla scen har ingen rörelse att skymma: där ska kartan stå still
    rubrik.style.minHeight = `${Math.max(...hojder)}px`;
    $('app').classList.add('animerar');
    $('app').classList.toggle('utan-kort', !!nu.scen.utanKort); // faktarutans bild döljs så länge en scen vill vara ensam
    ogonblick.play(e.id, { calm: lugn() });
    if (ogonblick.state === 'playing') rita(0); // klockan och texten fylls i redan nu: annars växer rutan efter första bilden och figuren ändrar storlek (#4936)
    lyft();
    if (!$('flat-view').hidden) { nu.karta = null; anpassaKarta(); app.refresh(); } // nu har rutan sin höjd, och skissen ritas där inget täcker
    // Faktarutan är dold bakom, eller knappen i provmärkningen försvann vid starten: fokus får inte falla till sidan
    if (forstaGang && (document.activeElement === document.body || document.activeElement.matches('.animation-oppna') || (fokusIKort && (utanKort.matches || nu.scen.utanKort)))) (spela.hidden ? stang : spela).focus({ preventScroll: true });
  }
  /** Slutbilden, efter Stoppa, Escape eller när tiden är ute. */
  // Stoppa under närbilden (#4936): kameran glider ut i stället för att hoppa. Förloppet spolas fram två gånger så fort tills kameran är ute, och sedan står slutbilden
  const SPOLA = 2;
  const stoppa = () => {
    if (ogonblick.state !== 'playing') return;
    const far = nu && !lugn() && $('flat-view').hidden && globe.lastUserInput <= nu.start;
    if (far && nu.varInne) nu.spola = { ms: ogonblick.progress() * nu.post.duration, t0: performance.now() };
    // Kometen har ingen inne: kameran glider i stället från där den står till slutbilden
    else if (far && nu.scen.kamera(ogonblick.progress() * nu.post.duration).glid) nu.glida = { fran: { ...globe.view }, t0: performance.now() };
    ogonblick.finish();
  };
  const GLID = 700; // ms
  /** Ett steg i glidningen till slutbilden; kameran släpps om besökaren tar över. */
  function glid() {
    const g = nu.glida, del = mjuk(0, GLID, performance.now() - g.t0), { fran, till } = g;
    if (globe.lastUserInput > nu.start) { nu.glida = null; return; }
    globe.turnTo(fran.lat + (till.lat - fran.lat) * del, fran.lon + ((till.lon - fran.lon + 540) % 360 - 180) * del);
    globe.setZoom(fran.zoom * (till.zoom / fran.zoom) ** del, 9);
    if (del >= 1) nu.glida = null;
  }
  /** Tiden som visas medan Stoppa spolar fram till slutbilden; null när slutbilden står. */
  function spolMs() {
    const s = nu.spola, ms = s && s.ms + (performance.now() - s.t0) * SPOLA;
    if (!s || globe.lastUserInput > nu.start || ms >= nu.post.duration || !nu.scen.kamera(ms).inne) { nu.spola = null; return nu.post.duration; }
    return ms;
  }
  /** Tar bort allt: globen, zoomen och faktarutan blir som före animationen. */
  function stangAllt() {
    const fokus = ruta.contains(document.activeElement);
    $('app').classList.remove('slagvy'); // ramen är framme innan fokus går tillbaka dit
    ogonblick.reset();
    if (!fokus) return;
    const knapp = kortknapp();
    knapp?.focus({ preventScroll: true });
    // Den som har dragit i klotet har fällt ihop arket (#4936): knappen är då dold och kan inte ta fokus, så det går till arkets handtag i samma kort
    if (document.activeElement !== knapp) $('detail-handle')?.focus({ preventScroll: true });
  }

  /** Stäng och Escape: klotet vrids också tillbaka dit där det stod. Ett nytt år, en tur eller ett annat läge styr klotet själv. */
  function stangOchVrid() {
    const vy = nu?.forraVy;
    stangAllt();
    if (vy) globe.flyTo(vy.lat, vy.lon, 700, { force: true });
  }
  // Arket under rutan fälls ihop när man rör klotet, och då mäts lyftet om: klotet ska stå kvar ovanför rutan (#4901). En inflygning till ett område sköter sin egen ram
  app.liftAnimation = () => { if (!nu || !smalt.matches) return false; if (!harRam()) lyft(); return true; };

  // ---------- Kopplingen till ögonblicken: knappen i faktarutan, läget och Platt karta ----------
  const forutMoment = panel.momentFor, forutTryck = panel.onMoment, forutLage = ogonblick.onChange;
  const arAnimation = id => ogonblick.items.get(id)?.type === 'animation';
  panel.momentFor = e => {
    if (!arAnimation(e.id)) return forutMoment(e);
    const m = $('app').matches(LAGEN) ? null : ogonblick.momentFor(e.id);
    return m && { state: ogonblick.eventId === e.id ? ogonblick.state : 'idle', replay: !lugn(), animation: true, tragedy: !!ogonblick.items.get(e.id).tragedy, battle: ogonblick.items.get(e.id).scene === 'slagfalt' };
  };
  panel.onMoment = e => {
    if (!arAnimation(e.id)) return forutTryck(e);
    if (ogonblick.state === 'playing') stoppa(); else starta(e);
  };
  ogonblick.onChange = lage => {
    const id = ogonblick.eventId;
    if (!nu && !arAnimation(id)) return forutLage(lage);
    const e = data.byId[$('detail').dataset.eventId];
    if (e && arAnimation(e.id)) panel.refreshMoment(e, { state: lage, replay: !lugn(), animation: true, tragedy: !!ogonblick.items.get(e.id).tragedy, battle: ogonblick.items.get(e.id).scene === 'slagfalt' });
    globe.canvas.dataset.animation = lage === 'idle' ? '' : `${nu.post.scene}:${lage}`; // för proven
    synkaKnappar();
    if (lage === 'playing') say(ui('animation.sayStart', { title: t(data.byId[id].title), text: nu.post.steps.map(s => t(s.text)).join(' ') }), 'ogonblick', { priority: 1, immediate: true }); // hela förloppet läses direkt, så att skärmläsaren inte släpar efter bilden (#4810)
    if (lage === 'playing' || lage === 'still') { slut = lage === 'still'; synkaSteg(); }
    if (lage === 'still') {
      rita(nu.spola ? spolMs() : nu.post.duration);
      lyft();
      if (!nu.spola && (nu.nara || nu.scen.narbild)) rita(nu.post.duration); // knappen Spela om och sluttexten kan göra rutan högre, och då blir skissen mindre
      if (nu.glida) { nu.glida.till = { ...globe.view }; glid(); } // tillbaka till utgångsläget, sedan glider den
      say(ui('animation.sayDone', { text: nu.post.steps.map(s => t(s.text)).join(' ') }), 'ogonblick', { priority: 1, immediate: true });
    }
    if (lage === 'idle') {
      if (Math.abs(globe.zoom - nu.forraVy.zoom) > 1e-3) globe.setZoom(nu.forraVy.zoom); // också när besökaren har rört klotet: animationens zoom kan ligga utanför de vanliga gränserna (#4901)
      lamnaRam();
      stada();
      globe.setVanligKamY(false);
      slack(false);
      ruta.hidden = true;
      $('app').classList.remove('animerar', 'utan-kort', 'slagvy');
      app.relift?.();
      globe.onPoseEnd = () => app.relift?.(); // lyftet mäts om när kameran har glidit ut ur området: mitt i glidningen ligger klotets mitt fel (#4909)
      app.refresh?.();
    }
    globe.invalidate();
  };
  ogonblick.drawAnimation = (ctx, W, H, u) => { if (nu && !$('flat-view').hidden) nu.scen.platt?.(ctx, W, H, u); };
  globe.onFrame(() => {
    if (!nu) return;
    if (ogonblick.state === 'playing') {
      const p = ogonblick.progress();
      if (p >= 1) stoppa(); else rita(p * nu.post.duration);
      globe.group.updateMatrixWorld();
    } else if (nu.glida) { glid(); globe.group.updateMatrixWorld();
    } else if (nu.spola) { rita(spolMs()); globe.group.updateMatrixWorld(); if (!nu.spola) { lyft(); if (nu.nara || nu.scen.narbild) rita(nu.post.duration); } // slutbilden när kameran är ute
    } else if (harRam() && Math.abs(globe.pxPerR() / nu.matt - 1) > 0.02) { nu.matt = globe.pxPerR(); rita(nu.post.duration); } // slutbilden: globen flyger fortfarande in, eller zoomas
    if (nu) { nu.scen.bild?.(); placeraLappar(); }
  }, () => !!nu && (ogonblick.state === 'playing' || !!nu.spola || !!nu.glida));

  pausa.addEventListener('click', () => { if (ogonblick.paused) ogonblick.resume(); else ogonblick.pause(); });
  ogonblick.onPause = () => synkaKnappar();
  spela.addEventListener('click', () => { if (ogonblick.state === 'playing') stoppa(); else starta(data.byId[ogonblick.eventId]); });
  stang.addEventListener('click', stangOchVrid);
  // Escape stoppar först och stänger sedan; en öppnad dialog eller ett annat läge stoppar också
  surfaces.register('animation', 'uppdrag', () => { if (ogonblick.state === 'playing') stoppa(); else stangOchVrid(); }, { isOpen: () => !ruta.hidden });
  timeline.addEventListener('change', () => { if (nu && timeline.year !== nu.ar) stangAllt(); });
  store.subscribe(() => { if (nu && (store.state.domain === 'geologic' || store.state.range)) stangAllt(); });
  new MutationObserver(() => { if (nu && $('app').matches(LAGEN)) stangAllt(); else if ($('app').matches('.dialog-open')) stoppa(); }).observe($('app'), { attributes: true, attributeFilter: ['class'] });
  // Platt karta har inga 3D-objekt: slutbilden visas där, och lagerbilden ritas om när vyn byts
  new MutationObserver(() => { if (!nu) return; nu.karta = null; synkaSlagvy(); stoppa(); visaOm(nu.post); synkaKnappar(); if ($('flat-view').hidden) aterstallKarta(); else requestAnimationFrame(() => { anpassaKarta(); app.refresh(); }); app.refresh(); }).observe($('flat-view'), { attributes: true, attributeFilter: ['hidden'] });
  for (const andring of [reducerad, $('settings')]) andring.addEventListener('change', () => { if (!nu) return; if (lugn()) stoppa(); visaOm(nu.post); synkaKnappar(); });
  window.addEventListener('resize', lyft);
  window.addEventListener('resize', () => { if (nu && !$('flat-view').hidden) { nu.karta = null; requestAnimationFrame(() => { anpassaKarta(); app.refresh(); }); } }); // vrids telefonen får kartan en ny fri yta
  for (const m of [mobil, liggande]) m.addEventListener('change', () => { if (!nu?.scen?.helskarm) return; synkaSlagvy(); visaOm(nu.post); lyft(); if (ogonblick.state === 'still') rita(nu.post.duration); });

  const val = omradeVal(app, 'animationer', pa => { stoppa(); ogonblick.animationer = pa; ogonblick.load(doc); const e = data.byId[$('detail').dataset.eventId]; if (e && !$('detail').hidden && panel.selectedId === e.id) panel.showDetail(e); synkaOppna(); }); // raden i Lager (#5140)
  ogonblick.animationer = val.pa();
  ogonblick.load(doc);
  ogonblick.onToggle(); // en faktaruta som redan är öppen får knappen
  // Direktlänk i provläget: ?prova=animationer&visa=<händelsens id> går till året och öppnar händelsens kort med spelknappen
  const visa = new URLSearchParams(location.search).get('visa');
  // Året sätts här: app.select byter bara år när händelsen ligger mer än 400 år bort
  if (poster.some(p => p.event === visa) && data.byId[visa]) { timeline.year = data.byId[visa].start; app.refresh(); app.select(visa); }

  // ---------- Knappen i provmärkningen (#4772): utan den måste man veta vilken händelse som har en animation, och i startvyn är
  // lagret Händelser av, så att året inte ens har en markör att trycka på ----------
  const oppna = rad('button', 'chip-btn animation-oppna');
  oppna.type = 'button'; oppna.id = 'animation-oppna';
  const spelbara = poster.filter(m => data.byId[m.event]);
  if (!spelbara.length) return;
  /** Animationen som ligger närmast året på tidslinjen. */
  const narmaste = () => spelbara.reduce((a, b) => (Math.abs(data.byId[b.event].start - timeline.year) < Math.abs(data.byId[a.event].start - timeline.year) ? b : a));
  const synkaOppna = () => {
    oppna.hidden = store.state.domain === 'geologic'; // jordens läge har inga människoår
    if (oppna.hidden) return;
    const post = narmaste(), e = data.byId[post.event], text = ui(post.tragedy ? 'animation.openShow' : 'animation.open', { year: formatYear(e.start) });
    if (oppna.dataset.event === e.id) return;
    oppna.dataset.event = e.id; oppna.textContent = text;
    oppna.setAttribute('aria-label', `${text}, ${t(e.title)}`);
  };
  oppna.addEventListener('click', () => {
    const e = data.byId[oppna.dataset.event];
    timeline.pause();
    for (const namn of ['events', 'moments']) if (!layers.on[namn]) { layers.set(namn, true); layers.onChange(namn, true); }
    app.jumpBack.run(() => { timeline.year = e.start; app.refresh(); app.select(e.id); }, oppna);
    starta(e);
  });
  timeline.addEventListener('change', synkaOppna);
  store.subscribe(synkaOppna);
  synkaOppna();
  provaRad()?.append(oppna); // raden under årtalet; utan provläge utan text (uppflyttat område, #5127)
}
