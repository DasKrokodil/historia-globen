// Platt vy (#292): världen som en platt karta för skärmar, med zoom och panorering.
// Kartan är samma ekvirektangulära bilder som läggs på klotet (beslut 1): grundkartan (baseCanvas)
// och lagren (overlayCanvas), 4096 × 2048. Här ritas bara den synliga delen av dem, i skärmens
// upplösning (devicePixelRatio), så att kartan blir skarp när man zoomar in. Lagren ritas inte om
// här; de ritas av main.js som förut, och kartan ritas om när året ändras (draw()).
//
// Ytan går från knapparna uppe till tidslinjens knappar nere, i hela bredden. Kartan fyller ytan
// (zoom 1 = ytan täcks, i höga och smala skärmar fylls höjden och man panorerar i sidled). Väst–öst
// går runt vid datumlinjen; nord–syd begränsas så att kartan alltid täcker ytan.
//
// Markörerna (#313): händelsernas medaljer, klungor, etiketter och Samtidigt-kortets bågar ligger som ett
// lager ovanpå kartan, som 3D-objekten på klotet; baseCanvas och overlayCanvas ändras inte (beslut 1).
// Medaljerna är samma bilder som på klotet (medalTexture i layers/events.js) och ritas på kartans canvas
// i skärmens upplösning; klungorna och etiketterna är knappar (samma .gcluster och .glabel som på globen).
// Allt ritas bara om när något ändras: året, lagren, zoom, panorering, hovring eller bågarna.
//
// Regionvyn (#1641): en liten plats (Skåne, Danmark; js/region-frame.js) ramas in mycket närmare än zoom 10. Där räcker
// 4096-bilden inte (den blir suddig och lagrens mått, som räknas i bildpunkter, blir grova), så kartan ritas skarpt för det
// som syns: grundkartan med den finare kusten (`base`, samma paintBase som globens utsnitt) och de lager som räknar i
// skärmpixlar (`setRegionLayers`, registry.draw med view.region). Bilden är fortfarande ekvirektangulär (beslut 1), men en
// grad i öst–väst ritas cos(mittbredden) gånger så bred (`kx`), så att platsen får sin form på marken. Den skarpa bilden
// ritas om när vyn har stått still en stund (SHARP_DELAY); under tiden flyttas och skalas den förra, och medan man drar ritas den
// inte om alls (#3354), grundkartan fyller kanten som den förra inte täcker.
//
// Skarp karta vid inzoomning (#2572): samma teknik som regionvyn används också i vanlig Platt karta så snart 4096-bilden skulle
// förstoras (SHARP_FROM enhetspixlar per bildpixel): grundkartan och alla lager ritas för det som syns, i skärmens upplösning
// (`setSharpLayers`, registry.draw med view.sharp). Lagren räknar då sina mått som på 4096-bilden (bara skarpare), utom rikenas
// gränser, namn och medaljer och händelsernas sken, som har tak i skärmpixlar (view.unit). Under tiden den skarpa kartan ritas
// om ligger 4096-bilden under, så att inget blir tomt när man panorerar.
//
// Regionvyns markörer (#1642): i stället för medaljerna får platsens händelser numrerade markörer (numret är raden i listan
// "Händelser på platsen"), brickan "Hela Skåne" och högar som fälls ut, och ortnamnen ritas för orientering (js/ui/region-marks.js).
import { regionFrame } from '../region-frame.js';
import { flatKx } from '../flat-kx.js';
import { tryckMarginal, stoppaEfterklick } from '../globe.js';
import { RegionMarks } from './region-marks.js';
import { medalTexture, medalSize, glyph } from '../layers/events.js';
import { cluster, clusterContents, clusterForTap, canSplit, placeLabels, dotBox } from './clusters.js';
import { markClusterMode } from './cluster-list.js';
import { empireBlocks } from './zoomlevels.js';
import { CAT, localLast, t } from '../model.js';
import { ui } from '../i18n.js';

const IMG_W = 4096, IMG_H = 2048;
const MAX_ZOOM = 10;
const STEP = 1.4; // zoom per knapptryck eller tangent
const WORLD = IMG_W / (2 * Math.PI); // bildpixlar per klotradie: markörernas storlek följer samma mått som på klotet
const SHARP_DELAY = 120; // ms efter sista rörelsen innan regionvyns skarpa karta ritas om (#1641)
// Hur långt man kan zooma ut och in i regionvyn, räknat från ramen. Längre in stämmer varken kantlinjen (platsens gräns i datan)
// eller 1:10m-kusten med varandra
const REGION_ZOOM_OUT = 2.5, REGION_ZOOM_IN = 3;
// Skarp karta i vanlig Platt karta (#2572) när en bildpixel i 4096-bilden blir minst så många enhetspixlar på skärmen
const SHARP_FROM = 1.05;
// Från så många skärmpixlar per bildpixel hämtas den finare kusten (1:10m, cirka 5 MB) för den skarpa kartan
const FINE_FROM = 2.5;

export class FlatMap {
  constructor({ root, box, canvas, labels, zoomIn, zoomOut, reset, sources, base, onToggle, onSelect, labelText, fillLabel }) {
    Object.assign(this, { root, box, canvas, labels, sources, base, onToggle, onSelect, labelText, fillLabel });
    this._zoomButtons = { zoomIn, zoomOut, reset }; // + och − blir inaktiva vid zoomens gränser, Återställ byter hjälptext i regionvyn (#3496)
    this.ctx = canvas.getContext('2d');
    this.zoom = 1;
    this.cx = IMG_W / 2; this.cy = IMG_H / 2; // kartans mitt i bildens koordinater
    this.w = 0; this.h = 0; this.dpr = 1;
    this._raf = 0;
    this._pointers = new Map();
    this._marks = { list: [], selectedId: null }; // händelserna som syns, från setMarkers()
    this._arcs = [];     // Samtidigt-kortets bågar, [[lat, lon], [lat, lon]]
    this._hits = [];     // medaljerna på skärmen senast det ritades, för klick och hovring
    this.hoverId = null;
    this.pauseRingId = null; // Följ plats (#4181): händelsen där Spela stannat
    this._labelPool = new Map();
    this._clusterPool = [];
    this._waitGlyph = new Set();
    this.obstacles = []; // rikesnamn och medaljer på kartbilden (AreasLayer.placedBoxes, #358): etiketterna hamnar inte på dem
    this.kx = 1;          // öst–västskalan: cos(mittbredden) i regionvyn (#1641), tonad cos(mittbredden) vid inzoomning (#2573), annars 1
    this._region = null;  // regionvyn: { id, bounds, free, fitScale, moved } (#1641); moved: man har panorerat eller zoomat själv
    this._regionLayers = null; // (ctx, W, H, drawFaded, unit) ritar lagren i regionvyns skarpa karta
    this._sharpLayers = null;  // (ctx, W, H, drawFaded, unit) ritar alla lager i den skarpa kartan vid inzoomning (#2572)
    this._sharp = null;   // regionvyns skarpa karta som den senast ritades: { canvas, X0, Y0, sx, sy, w, h, dpr, dirty }
    this._sharpTimer = 0;
    this.onRegion = null; // (id eller null, förra id, { quiet }) när regionvyn börjar eller slutar (controllers/region.js)
    this.onRegionReset = null; // Återställ i regionvyn: ramen är tillbaka (controllers/region.js säger det på statusraden)
    this._paints = 0;     // hur många gånger regionvyns skarpa karta har ritats (renderingsstatus för webbläsartestet)
    // Regionvyns markörer och ortnamn (#1642); regionCovers() ger rutorna som täcker kartan (kortet, fokusraden, rutan), i kartans pixlar
    this.regionMarks = new RegionMarks({ map: this, layer: labels, onSelect: id => this.onSelect?.(id) });
    this.regionCovers = null;

    zoomIn.addEventListener('click', () => this.zoomBy(STEP));
    zoomOut.addEventListener('click', () => this.zoomBy(1 / STEP));
    // Återställ: hela världen, men i regionvyn tillbaka till platsens ram (#1641); regionvyn lämnas bara med sina egna utgångar
    reset.addEventListener('click', () => {
      if (this._region) { this.fitRegion(); this.onRegionReset?.(); return; }
      this.zoom = 1; this.cx = IMG_W / 2; this.cy = IMG_H / 2; this.draw(); this.onZoom?.();
    });
    this.onZoom = null; // anropas när zoomen eller ytans storlek ändras: rikesnamnen beror på zoomnivån (#358, ui/zoomlevels.js)

    // Mushjul: zooma kring muspekaren
    // Styrplattans nypning kommer som wheel med ctrlKey (Chrome, Edge, Firefox) och får en större faktor.
    // Etiketterna tar emot samma händelse, annars zoomas hela sidan när pekaren står på en etikett.
    const onWheel = e => {
      e.preventDefault();
      const k = e.ctrlKey ? 0.01 : (e.deltaMode === 1 ? 0.05 : 0.0018);
      this.zoomBy(Math.exp(-e.deltaY * k), this._local(e));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    labels.addEventListener('wheel', onWheel, { passive: false });

    // Dra för att panorera, nyp med två fingrar för att zooma (pointer events)
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      const at = this._local(e);
      if (e.isPrimary) this._pointers.clear(); // ett finger vars släpp aldrig kom fram, som på globen (#4901)
      this._pointers.set(e.pointerId, at);
      // Ett klick är en tryckning med ett finger eller musen som inte flyttas längre än tryckMarginal (#5555)
      this._down = this._pointers.size === 1 ? { at, moved: 0 } : null;
      canvas.classList.add('dragging');
    });
    canvas.addEventListener('pointermove', e => {
      const prev = this._pointers.get(e.pointerId);
      if (!prev) { this._hover(e); return; }
      const pts = [...this._pointers.values()];
      const now = this._local(e);
      if (pts.length >= 2) {
        // Nyp: avståndet mellan fingrarna ger zoomen, mittpunkten flyttar kartan
        const other = [...this._pointers.entries()].find(([id]) => id !== e.pointerId)[1];
        const d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(now.x - other.x, now.y - other.y);
        const m0 = { x: (prev.x + other.x) / 2, y: (prev.y + other.y) / 2 };
        const m1 = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
        this._pan(m1.x - m0.x, m1.y - m0.y);
        if (d0 > 0) this.zoomBy(d1 / d0, m1, false);
      } else {
        if (this._down) this._down.moved = Math.max(this._down.moved, Math.hypot(now.x - this._down.at.x, now.y - this._down.at.y));
        this._pan(now.x - prev.x, now.y - prev.y);
      }
      this._pointers.set(e.pointerId, now);
      this.draw();
    });
    const up = e => {
      if (!this._pointers.has(e.pointerId)) return;
      this._pointers.delete(e.pointerId);
      if (!this._pointers.size) canvas.classList.remove('dragging');
      // Klick på en medalj öppnar faktarutan, som på globen
      const d = this._down; this._down = null;
      if (e.type === 'pointerup' && d && d.moved < tryckMarginal(e.pointerType) && !this._pointers.size) {
        const at = this._local(e);
        stoppaEfterklick(canvas, e.pointerType); // kortet kan öppnas under fingret (#5694)
        let hit = this._hitTest(at, e.pointerType);
        // En stat utan känd gräns (#2930) som ligger närmare trycket än medaljen vinner (main.js avgör), så att en medalj en bit bort
        // inte tar trycket med fingrets marginal
        if (hit && this.preferMapClick?.(this._lonLat(at), Math.hypot(hit.x - at.x, hit.y - at.y), e.pointerType)) hit = null;
        if (hit) this.onSelect?.(hit.id);
        // Regionvyn (#1642): ett tryck bredvid markörerna fäller ihop solfjädern och tar bort markeringen, och ett tryck på själva platsen
        // öppnar kortet igen (#1978; som på globens regionvy, main.js): därför går trycket vidare till onMapClick efteråt
        else if (this._region && this.regionMarks.active) { this.regionMarks.background(); this.onMapClick?.(this._lonLat(at), e.clientX, e.clientY, e.pointerType); }
        // Annars: platsen som klickades, till exempel för vägar och resor på lagerbilden (#38)
        else this.onMapClick?.(this._lonLat(at), e.clientX, e.clientY, e.pointerType);
      }
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', () => {
      this._setHover(null);
      canvas.classList.remove('on-place', 'on-empire');
      this.onEmpireHover?.(null);
      this.onRouteHover?.(null);
    });

    // Tangentbord när kartan har fokus: pilar panorerar, + och − zoomar, 0 återställer
    canvas.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const p = (e.shiftKey ? 0.3 : 0.12);
      let handled = true;
      if (e.key === 'ArrowLeft') this._pan(this.w * p, 0);
      else if (e.key === 'ArrowRight') this._pan(-this.w * p, 0);
      else if (e.key === 'ArrowUp') this._pan(0, this.h * p);
      else if (e.key === 'ArrowDown') this._pan(0, -this.h * p);
      else if (e.key === '+' || e.key === '=') this.zoomBy(STEP);
      else if (e.key === '-' || e.key === '_') this.zoomBy(1 / STEP);
      else if (e.key === '0') reset.click();
      else if (e.key === 'Enter' && this.onActivate) { this.onActivate(); } // tangentbordets tryck på platsen i mitten (#1161)
      else handled = false;
      if (!handled) return;
      e.preventDefault();
      this.draw();
    });

    // Ytan mäts om när fönstret, knapparna, rubrikytan eller tidslinjen ändrar storlek (#2696)
    const ro = new ResizeObserver(() => { if (!this.hidden) this._layout(); });
    for (const sel of ['#app', '.top-actions', '.masthead', '.timebar']) ro.observe(document.querySelector(sel));
    // Rutan blir bredare när hjälpraderna fälls ut och kan då möta en knapp på andra raden
    new ResizeObserver(() => { if (!this.hidden) this.clearTopButtons(); }).observe(document.getElementById('flat-region'));
  }

  get hidden() { return this.root.hidden; }

  /**
   * Händelserna som syns (anropas av refresh() i main.js efter EventsLayer.update): list är markörernas
   * userData ({ event, color, info, big, activity }), labeled de händelser som får klustras och etikett
   * (samma urval som listan Samtidigt), keep de som aldrig klustras (Samtidigt-kortets händelser).
   */
  setMarkers({ list, labeled, keep, selectedId, quiet = null, equal = false }) {
    this._marks = { list, labeled, keep, selectedId, quiet, equal };
    // Renderingsstatus: samma urval som faktiskt ritas, även när en medalj blir en klunga eller saknar etikett vid låg zoom.
    this.root.dataset.visibleEvents = list.filter(u => u.activity > 0).map(u => u.event.id).join(' ');
    this.draw();
  }

  /** Händelsen där Spela har stannat i Följ plats (#4181), eller null: ringas in på kartan. */
  setPauseRing(id) {
    this.pauseRingId = id ?? null;
    if (this.pauseRingId) this.root.dataset.pauseRing = this.pauseRingId; else delete this.root.dataset.pauseRing; // märke för proven
    this.draw();
  }

  /** Samtidigt-kortets bågar (ff.onArcs), samma par som globe.setArcs. */
  setArcs(pairs) {
    this._arcs = pairs;
    this.draw();
  }

  /** Flytta kartan så att platsen syns, om den ligger utanför ytan (när en händelse väljs). */
  reveal(lat, lon) {
    if (this.hidden) return;
    const p = this._toScreen(lat, lon), m = 40;
    if (p.x >= m && p.x <= this.w - m && p.y >= m && p.y <= this.h - m) return;
    this.cx = (lon + 180) / 360 * IMG_W; this.cy = (90 - lat) / 180 * IMG_H;
    this._clamp();
    this.draw();
  }

  /**
   * Flytta kartan så att platsen hamnar ovanför limitY (sidans skärmpixlar, till exempel faktarutans överkant), med lite luft, och
   * mitt i den fria ytan ovanför. Gör ingenting om platsen redan ligger fritt (#2982: kortet täckte romben för en stat på 400 px).
   * Ryms hela världen i höjd går kartan inte att flytta uppåt: då zoomas den in en bit kring platsen (högst fyra steg) tills den kan
   * flyttas. Sant om kartan ändrades.
   */
  revealAbove(lat, lon, limitY, margin = 28) {
    if (this.hidden || !this.h) return false;
    const free = limitY - this.canvas.getBoundingClientRect().top - margin; // fria ytans underkant i kartans skärmpixlar
    if (free < 80) return false;
    // Fritt = under knapparna uppe, ovanför arket och inte under zoomknapparna och Affisch till höger (cirka 96 px)
    const fits = () => { const p = this._toScreen(lat, lon); return p.y >= 40 && p.y <= free && p.x >= 40 && p.x <= this.w - 96; };
    if (fits()) return false;
    let changed = false;
    for (let i = 0; i < 5; i++) {
      const before = [this.cx, this.cy], p = this._toScreen(lat, lon);
      this.cy += (p.y - free / 2) / this.scale; // platsen till mitten av den fria ytan
      if (p.x < 40 || p.x > this.w - 96) this.cx += (p.x - (this.w - 56) / 2) / this.sx; // och i sidled, om den ligger under knapparna
      this._clamp();
      changed ||= this.cy !== before[1] || this.cx !== before[0];
      if (fits() || i === 4) break;
      const zoom = this.zoom;
      this.zoomBy(1.25, this._toScreen(lat, lon), false); // punkten under at ligger kvar medan kartan zoomas
      if (this.zoom === zoom) break;
      changed = true;
    }
    if (changed) this.draw();
    return changed;
  }

  /** Kartans mitt och zoom, till exempel ett steg i en guidad tur (#47). Globens zoom (0.8–3.2) används som den är,
   *  inom kartans gränser. Sparas också när Platt vy är stängd, så att kartan öppnas där. */
  setView(lat, lon, zoom = 1) {
    this.leaveRegion(); // en tur eller en adress ställer kartan: regionvyn lämnas
    this.cx = (lon + 180) / 360 * IMG_W; this.cy = (90 - lat) / 180 * IMG_H;
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, zoom));
    if (this.hidden || !this.w) return;
    this._clamp();
    this.draw();
    this.onZoom?.();
  }

  /** Kartans mitt och zoom som { lat, lon, zoom }, så att den kan ställas tillbaka med setView (regionvyn lämnar kartan som den var, #1864). */
  camera() {
    return { lat: 90 - this.cy / IMG_H * 180, lon: this.cx / IMG_W * 360 - 180, zoom: this.zoom };
  }

  /** Öppna eller stäng Platt vy. */
  setOpen(open) {
    if (open === !this.hidden) return;
    if (!open) this.leaveRegion(); // regionvyn hör till Platt vy (#1641)
    this.root.hidden = !open;
    if (open) this._layout();
    this.onToggle?.(open);
  }

  /**
   * Var kartans ruta hamnar på sidan ({ top, height } i skärmpixlar): mellan knapparna uppe och tidslinjens knappar nere. Går att
   * fråga också medan Platt vy är stängd, så att platskortet kan säga om regionvyn ryms innan knappen trycks (#1692).
   */
  layoutSpan() {
    const actions = document.querySelector('.top-actions');
    // Regionvyn i en låg liggande yta (#1952): knapparna uppe är dolda (css/style.css), så kartan börjar vid sidans överkant i stället
    // för 125 px ned, och regionvyn får en yta att rama in platsen i
    const free = getComputedStyle(actions).visibility === 'hidden' && !!actions.closest('.app.region-view');
    // I datorns platskarta når årtal och tidsrad ibland längre ned än knapparna (#2696).
    const headingBottom = this._region && innerWidth > 760 ? document.querySelector('.masthead').getBoundingClientRect().bottom : 0;
    // Platsens karta i telefonbredd börjar under knapparnas första rad, så att andra raden (#4261) inte tar 46 px av kartan;
    // det som står överst i kartan går undan för den (clearTopButtons).
    const buttonsBottom = (this._region && innerWidth <= 760 && firstButtonRowBottom()) || actions.getBoundingClientRect().bottom;
    let top = free ? 0 : Math.max(buttonsBottom, headingBottom) + 8;
    // I mobilens platskarta ligger rutan en bit under kartans överkant (css: .flat-region { top }). Den ska ligga minst en teckenstorlek under
    // tidsraden, så kartan flyttas bara ned så mycket som saknas, inte hela rubrikytan (#2720; hela rubrikytan bröt regionvyns ramning, #1713).
    if (this._region && !free && innerWidth <= 760) {
      const note = document.querySelector('#just-nu:not([hidden])') ?? document.getElementById('year-segment'), chip = document.getElementById('flat-region'); // raden Just nu ersätter underrubriken i Fokus (#3466)
      if (note && chip && !chip.hidden) top = Math.max(top, Math.ceil(note.getBoundingClientRect().bottom + parseFloat(getComputedStyle(note).fontSize) - (parseFloat(getComputedStyle(chip).top) || 0)));
    }
    // I jordens läge (#3779) är människans knappar gömda och kartan slutar ovanför jordens tidsreglage
    const below = document.body.dataset.domain === 'geologic' ? document.getElementById('geo-slider') : document.querySelector('.timebar .controls');
    // Tidsknapparna är gömda medan en panel står till höger i liggande telefon (#4204): då mäts från tidsraden
    const edge = below.getClientRects().length ? below : document.querySelector('.timebar');
    const bottom = edge.getBoundingClientRect().top - 8;
    return { top: Math.round(top), height: Math.max(120, Math.round(bottom - top)) };
  }

  /**
   * Platsens karta i telefonbredd: rutan och zoomknapparna flyttas ned under en knapp på andra raden (#4261) bara när de möts i
   * sidled. Annars står de kvar där css/style.css har dem.
   */
  clearTopButtons() {
    for (const el of [document.getElementById('flat-region'), this.box.querySelector('.flat-zoom')]) {
      el.style.top = '';
      if (!this._region || innerWidth > 760) continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const hit = topButtons().filter(b => b.left < r.right && b.right > r.left && b.bottom + 8 > r.top);
      if (hit.length) el.style.top = `${el.offsetTop + Math.ceil(Math.max(...hit.map(b => b.bottom)) + 8 - r.top)}px`;
    }
  }

  /** Mät ytan mellan knapparna uppe och tidslinjens knappar nere. Pausraden och fokusraden ligger
   *  ovanpå kartan, så att kartan inte hoppar när de visas. */
  _layout() {
    const { top, height } = this.layoutSpan();
    this._span = `${top},${height}`;
    this.box.style.top = `${top}px`;
    this.box.style.height = `${height}px`;
    this.clearTopButtons(); // före ramen: rutans och zoomknapparnas läge räknas bort från den fria ytan
    const r = this.box.getBoundingClientRect();
    const keep = this._region && this.w ? this.scale : 0; // regionvyns skala före, för en karta man har flyttat själv
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    // Regionvyn (#1641): ramas in igen i den nya ytan, men har man panorerat eller zoomat själv står kartan kvar i samma skala
    // (i mobil ändras ytan när adressfältet fälls ihop, och det får inte ta bort det man har gjort)
    if (this._region && !this._region.moved) this.fitRegion();
    else if (keep) this.zoom = keep / this._base();
    this._clamp(); // en mitt som sattes medan kartan var stängd (setView) hamnar inom ytan
    this.draw();
    this.onZoom?.();
  }

  /** Skärmpixlar per bildpixel vid zoom 1, då kartan täcker ytan. */
  _base() { return Math.max(this.w / IMG_W, this.h / IMG_H); }
  /** Skärmpixlar per bildpixel (i nord–syd). Zoom 1 täcker ytan. */
  get scale() { return this._base() * this.zoom; }
  /** Skärmpixlar per bildpixel i öst–väst: samma som scale utom i regionvyn (#1641). */
  get sx() { return this.scale * this.kx; }

  /** Grader per skärmpixel ({ lon, lat }), för träffytor som räknas i skärmpixlar, till exempel stater utan känd gräns (#2930). */
  degPerPx() { return { lon: 360 / (IMG_W * this.sx), lat: 180 / (IMG_H * this.scale) }; }

  /** Kartans mitt i ytan, som andelar av kartbilden (0–1), för det som ska ritas där inget täcker (#4739). */
  get center() { return { x: this.cx / IMG_W, y: this.cy / IMG_H }; }

  /** Markörens storlek på skärmen i Platt vy (px), som när den ritas (#616: huvudstädernas namn viker för den). */
  markerPx(u) { return medalSize(u, u.baseScale * WORLD * this.scale).px; }

  _local(e) { const r = this.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  _pan(dx, dy) {
    if (this._region) this._region.moved = true;
    this.cx -= dx / this.sx; this.cy -= dy / this.scale;
    this._clamp();
  }

  /** Zoomens gränser: hela världen till zoom 10, i regionvyn runt ramen (#1641). */
  _zoomLimits() {
    const r = this._region;
    return r ? [r.fitScale / REGION_ZOOM_OUT / this._base(), r.fitScale * REGION_ZOOM_IN / this._base()] : [1, MAX_ZOOM];
  }

  /**
   * Knapparna efter zoomen (#3496): "+" och "−" är aria-disabled (dämpade, men kvar i tabbordningen så att tangentbordet inte tappar
   * sin plats) vid zoomens gräns, och Återställ säger "Hela världen" i vanlig Platt karta men "Återställ kartan" i regionvyn, där
   * den ramar in platsen igen. Knappen har ett och samma namn (#3522): det tillgängliga namnet (aria-label) är detsamma som hjälptexten (title).
   */
  _syncZoomButtons() {
    const { zoomIn, zoomOut, reset } = this._zoomButtons;
    const [lo, hi] = this._zoomLimits();
    const set = (button, off) => { if (off !== (button.getAttribute('aria-disabled') === 'true')) { if (off) button.setAttribute('aria-disabled', 'true'); else button.removeAttribute('aria-disabled'); } };
    set(zoomIn, this.zoom >= hi - 1e-6);
    set(zoomOut, this.zoom <= lo + 1e-6);
    const help = ui(this._region ? 'flat.reset' : 'flat.world');
    if (reset.title !== help) reset.title = help;
    if (reset.getAttribute('aria-label') !== help) reset.setAttribute('aria-label', help);
  }

  /**
   * Hur mycket avstånden på kartan som mest kan växa av zoomen (#3551), { x, y }: kartans största zoom delat med nuvarande, 1 när den redan är
   * störst. Öst–väst växer mindre än nord–syd i vanlig Platt karta, eftersom öst–västskalan tonas vid inzoomning (#2573).
   */
  zoomGain() {
    const [, hi] = this._zoomLimits();
    const y = Math.max(1, hi / this.zoom);
    const lat = 90 - this.cy / IMG_H * 180;
    const x = this._region ? y : Math.max(1, y * flatKx(hi, lat) / this.kx);
    return { x, y };
  }

  /** Zooma med faktorn f kring punkten at (i kartans skärmkoordinater, standard mitten). */
  zoomBy(f, at = { x: this.w / 2, y: this.h / 2 }, redraw = true) {
    const [lo, hi] = this._zoomLimits();
    const z = Math.min(hi, Math.max(lo, this.zoom * f));
    if (z === this.zoom) { this._syncZoomButtons(); return; }
    if (this._region) this._region.moved = true;
    // Punkten under at ska ligga kvar under at
    const ix = this.cx + (at.x - this.w / 2) / this.sx, iy = this.cy + (at.y - this.h / 2) / this.scale;
    this.zoom = z;
    this._updateKx(); // nya zoomens öst–västskala före ankaret, så att punkten under pekaren ligger kvar
    this.cx = ix - (at.x - this.w / 2) / this.sx; this.cy = iy - (at.y - this.h / 2) / this.scale;
    this._clamp();
    if (redraw) this.draw();
    this._syncZoomButtons();
    this.onZoom?.();
  }

  /** Öst–västskalan vid inzoomning i vanlig Platt karta (#2573). Regionvyn har sin egen (fitRegion). */
  _updateKx() {
    if (this._region) return;
    this.kx = flatKx(this.zoom, 90 - this.cy / IMG_H * 180);
  }

  _clamp() {
    const s = this.scale, vh = this.h / s;
    this.cx = ((this.cx % IMG_W) + IMG_W) % IMG_W; // väst–öst går runt
    this.cy = vh >= IMG_H ? IMG_H / 2 : Math.min(IMG_H - vh / 2, Math.max(vh / 2, this.cy));
    this._updateKx();
  }

  /** Skärmposition (CSS-pixlar i kartans ruta) för en plats. Väst–öst: den kopia av jorden som ligger
   *  på ytan (med marginalen margin), annars den närmast till höger om ytans vänsterkant. */
  _toScreen(lat, lon, margin = 0) {
    const s = this.scale, sx = this.sx;
    const x0 = this.cx - this.w / 2 / sx, y0 = this.cy - this.h / 2 / s;
    let x = (((lon + 180) / 360 * IMG_W - x0) % IMG_W + IMG_W) % IMG_W * sx;
    if (x > this.w + margin && x - IMG_W * sx > -margin) x -= IMG_W * sx;
    return { x, y: ((90 - lat) / 180 * IMG_H - y0) * s };
  }

  /** Skärmposition (CSS-pixlar i kartans ruta) för en plats, för etiketter som följer kartan (linjens namn, #3463). */
  screenOf(lat, lon) { return this._toScreen(lat, lon); }

  /** Platsen { lon, lat } i kartans mitt, för tangentbordets tryck och uppläsning (#1161). */
  centre() { return this._lonLat({ x: this.w / 2, y: this.h / 2 }); }

  /**
   * Rama in en ruta { west, east, south, north } (longituder uppvikta kring mitten, som place-geo.js ger) med lite luft runt
   * (#1161). Zoomen väljs så att hela rutan ryms, inom kartans gränser. Anropas när kartan är öppen och har mått.
   */
  frame({ west, east, south, north }, fill = 0.78, padRight = 0) {
    if (!this.w || !this.h) return;
    this.leaveRegion();
    const base = Math.max(this.w / IMG_W, this.h / IMG_H), wide = Math.max((east - west) / 360 * IMG_W, 1), high = Math.max((north - south) / 180 * IMG_H, 1);
    const free = Math.max(this.w * 0.3, this.w - padRight); // ytan som inte täcks av ett kort till höger
    const zoom = Math.min(MAX_ZOOM, Math.max(1, Math.min(free * fill / wide, this.h * fill / high) / base));
    // Rutans mitt hamnar mitt i den fria ytan: kartans mitt flyttas åt öster (padRight / 2 skärmpixlar)
    const shift = (this.w - free) / 2 / (base * zoom) / IMG_W * 360;
    this.setView((north + south) / 2, (east + west) / 2 + shift, zoom);
  }

  // ---- regionvyn (#1641) -------------------------------------------------------------------------------------------
  /** Platsen som regionvyn visar (id), eller null. */
  get region() { return this._region?.id ?? null; }

  /** Lagren i regionvyns skarpa karta: (ctx, W, H, drawFaded, unit), unit = bildpunkter per skärmpixel (render.js). */
  setRegionLayers(fn) { this._regionLayers = fn; }

  /** Alla lager i den skarpa kartan vid inzoomning (#2572): (ctx, W, H, drawFaded, unit), samma anrop som setRegionLayers. */
  setSharpLayers(fn) { this._sharpLayers = fn; }

  /** Ritas kartan skarpt just nu: i regionvyn, och i vanlig Platt karta när 4096-bilden skulle förstoras (#2572). */
  get sharp() { return !!this._region || (!!this._sharpLayers && this.scale * this.dpr >= SHARP_FROM); }

  /** Lagren eller grundkartan har ändrats (nytt år, nya val, finare kust): den skarpa kartan ritas om när det blir stilla. */
  regionLayersChanged() {
    if (!this._sharp) return;
    this._sharp.dirty = true;
    this._scheduleSharp();
  }

  /**
   * Börja regionvyn för platsen id med gränsrutan bounds (placeBounds). free() ger den fria delen av kartans yta
   * ({ x, y, w, h } i kartans pixlar, region-frame.js freeArea): där hamnar platsen och fyller cirka 65 % av den.
   */
  /** Ytan mäts om när knapparna uppe har dolts eller kommit tillbaka med regionvyn (#1952); det ändrar inte deras storlek, så ResizeObserver märker det inte. */
  relayout() {
    if (!this.hidden && this._span !== (({ top, height }) => `${top},${height}`)(this.layoutSpan())) this._layout();
  }

  enterRegion(id, bounds, free) {
    // _region sätts före omräkningen så att överkanten (#2696) tar med rubrikytan redan vid första öppningen
    const before = this._region;
    this._region = { id, bounds, free, fitScale: 0, moved: false };
    this.relayout();
    this.clearTopButtons(); // också när ytan var densamma och inte mättes om
    if (!this.w || !this.h) { this._region = before; return; }
    this._sharp = null;
    this.fitRegion();
    this.root.dataset.region = id;
    this.onRegion?.(id);
    this.root.dispatchEvent(new CustomEvent('hg:region', { detail: { id, bounds } })); // kartbotten för platsen (controllers/ground.js, #2702)
  }

  /** Har man panorerat eller zoomat själv sedan regionvyn ramade in platsen? Då ramas den inte in igen av sig själv. */
  get regionMoved() { return !!this._region?.moved; }

  /** Den fria ytan som ramen räknas i ({ x, y, w, h }), eller null utanför regionvyn. */
  regionFree() {
    const r = this._region;
    return r ? (r.free?.() ?? { x: 0, y: 0, w: this.w, h: this.h }) : null;
  }

  /** Rama in regionvyns plats igen (arket i mobil har fällts ihop, ytan har ändrat storlek, Återställ). */
  fitRegion() {
    const r = this._region;
    if (!r || !this.w || !this.h) return;
    const view = { w: this.w, h: this.h };
    const f = regionFrame(r.bounds, view, r.free?.() ?? { x: 0, y: 0, ...view });
    this.kx = f.kx;
    r.fitScale = f.ppd / (IMG_H / 180); // skärmpixlar per grad → skärmpixlar per bildpixel
    r.moved = false;
    this.zoom = r.fitScale / this._base();
    this.cx = (f.lon + 180) / 360 * IMG_W; this.cy = (90 - f.lat) / 180 * IMG_H;
    this._clamp();
    this.draw();
    this.onZoom?.();
  }

  /**
   * Lämna regionvyn: kartan blir som vanligt (zoom högst 10, lika skala åt alla håll). onRegion får veta det; quiet: inget
   * besked på statusraden (kartan ställs om av något annat, till exempel en tur eller Återställ).
   */
  leaveRegion({ quiet = true } = {}) {
    if (!this._region) return;
    const id = this._region.id;
    this._region = null;
    this.kx = 1;
    this.zoom = Math.min(MAX_ZOOM, Math.max(1, this.zoom));
    clearTimeout(this._sharpTimer); this._sharpTimer = 0;
    this._sharp = null;
    this.regionMarks.clear();
    for (const key of ['region', 'regionBox', 'regionPpd', 'regionSharp', 'regionPaints']) delete this.root.dataset[key];
    this.root.dispatchEvent(new CustomEvent('hg:region', { detail: { id: null, previous: id } })); // kartbottnens bild släpps (#2702)
    this._clamp();
    this.draw();
    this.onZoom?.();
    this.onRegion?.(null, id, { quiet });
    this.relayout(); // klassen region-view är borta nu: kartan går tillbaka till sin vanliga yta (#1952)
    this.clearTopButtons(); // zoomknapparna tillbaka till sin vanliga plats
  }

  _scheduleSharp() {
    clearTimeout(this._sharpTimer);
    this._sharpTimer = setTimeout(() => this._paintSharp(), SHARP_DELAY);
  }

  /** Ritar den skarpa kartan för vyn just nu (regionvyn eller inzoomad Platt karta): grundkartan och lagren i skärmens upplösning. */
  _paintSharp() {
    this._sharpTimer = 0;
    if (!this.sharp || this.hidden || !this.w || !this.h) return;
    const t0 = performance.now(), region = !!this._region;
    const dpr = this.dpr, sx = this.sx, sy = this.scale;
    const X0 = this.cx - this.w / 2 / sx, Y0 = this.cy - this.h / 2 / sy;
    const c = this._sharp?.canvas ?? document.createElement('canvas');
    c.width = Math.round(this.w * dpr); c.height = Math.round(this.h * dpr);
    const g = c.getContext('2d');
    // Hela världen i den här skalan, i enhetspixlar: lagren och grundkartan ritar på den, och bara det som syns hamnar på bilden
    const W = IMG_W * sx * dpr, H = IMG_H * sy * dpr, top = -Y0 * sy * dpr;
    const drawFaded = (draw, alpha) => {
      const f = this._fade ??= document.createElement('canvas');
      f.width = c.width; f.height = c.height;
      const fc = f.getContext('2d');
      fc.setTransform(g.getTransform());
      draw(fc, W, H);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.drawImage(f, 0, 0); g.restore();
    };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    for (const k of [-1, 0, 1]) { // en kopia av jorden per varv som syns (vid datumlinjen två)
      const left = (k * IMG_W - X0) * sx * dpr;
      if (left >= c.width || left + W <= 0) continue;
      g.save();
      g.setTransform(1, 0, 0, 1, left, top);
      // Linjerna i grundkartan i skärmpixlar, som i globens skarpa utsnitt
      this.base?.(g, W, H, { grid: dpr, equator: 1.4 * dpr, coast: 1.3 * dpr, fine: region || sy >= FINE_FROM, region });
      (region ? this._regionLayers : this._sharpLayers)?.(g, W, H, drawFaded, dpr);
      g.restore();
    }
    this._sharp = { canvas: c, X0, Y0, sx, sy, w: this.w, h: this.h, dpr, dirty: false, region };
    const size = `${c.width}x${c.height}`;
    if (region) {
      this.root.dataset.regionSharp = size;
      this.root.dataset.regionPaints = String(++this._paints);
    } else {
      // Renderingsstatus (#2572): den skarpa kartans storlek och hur länge den tog att rita
      this.root.dataset.flatSharp = size;
      this.root.dataset.flatSharpMs = String(Math.round(performance.now() - t0));
    }
    this.draw();
  }

  /** Den skarpa kartan, flyttad och skalad till vyn om den ritades för en annan, och omritad när det blir stilla. under ritas först
   *  (4096-bilden i vanlig Platt karta), så att en kant som den förra skarpa kartan inte täcker inte blir tom. */
  _drawSharp(ctx, under) {
    const dpr = this.dpr, sx = this.sx, sy = this.scale;
    const X0 = this.cx - this.w / 2 / sx, Y0 = this.cy - this.h / 2 / sy;
    const r = this._sharp?.region === !!this._region ? this._sharp : null;
    if (!r || r.dirty || r.sx !== sx || r.sy !== sy || r.X0 !== X0 || r.Y0 !== Y0) under();
    if (r) {
      const dxImg = ((r.X0 - X0 + IMG_W / 2) % IMG_W + IMG_W) % IMG_W - IMG_W / 2; // närmaste varvet
      ctx.drawImage(r.canvas, dxImg * sx * dpr, (r.Y0 - Y0) * sy * dpr, r.canvas.width / r.sx * sx, r.canvas.height / r.sy * sy);
    }
    const same = r && !r.dirty && r.w === this.w && r.h === this.h && r.dpr === dpr && Math.abs(r.sx / sx - 1) < 1e-6 && Math.abs(r.sy / sy - 1) < 1e-6
      && Math.abs((r.X0 - X0) * sx) < 0.25 && Math.abs((r.Y0 - Y0) * sy) < 0.25;
    // Medan ett finger eller musen drar ritas den skarpa kartan inte om (#3354): omritningen av hela ytan i skärmens upplösning
    // tar långt mer än en bildruta, och förut kom den var 120:e ms mitt i draget. Den gamla skarpa kartan flyttas i stället, och
    // den nya ritas när draget har stannat (SHARP_DELAY efter sista rörelsen).
    if (!same && (!this._sharpTimer || this._pointers.size)) this._scheduleSharp();
  }

  /** Regionvyn: den skarpa kartan, flyttad och skalad till vyn om den ritades för en annan; annars ritas den om strax. */
  _renderRegion(ctx) {
    const sx = this.sx, sy = this.scale;
    // Grundkartan, uppförstorad, ritas under den skarpa kartan när den inte stämmer med vyn (eller inte finns än): medan man drar
    // ritas den skarpa kartan inte om (#3354), och kanten som den gamla inte täcker ska inte stå tom
    this._drawSharp(ctx, () => this._blit(ctx, this.sources().slice(0, 1)));
    // Renderingsstatus för webbläsartestet: platsens ruta på skärmen och skärmpixlar per grad
    const b = this._region.bounds, a = this._toScreen(b.north, b.west, this.w);
    const z = { x: a.x + (b.east - b.west) / 360 * IMG_W * sx, y: this._toScreen(b.south, b.west).y };
    this.root.dataset.regionBox = [a.x, a.y, z.x, z.y].map(v => v.toFixed(1)).join(',');
    this.root.dataset.regionPpd = (sy * IMG_H / 180).toFixed(1);
  }

  /** Platsen { lon, lat } under en punkt i kartans skärmkoordinater (omvändningen av _toScreen). */
  _lonLat(at) {
    const ix = this.cx + (at.x - this.w / 2) / this.sx, iy = this.cy + (at.y - this.h / 2) / this.scale;
    const lon = ((ix / IMG_W * 360) % 360 + 360) % 360 - 180;
    return { lon, lat: 90 - iy / IMG_H * 180 };
  }

  /** Medaljen under en punkt, de viktigaste först. Med finger räcker det att träffa nära (44 px tryckyta). */
  _hitTest(at, pointerType = 'mouse') {
    const touch = pointerType !== 'mouse';
    let best = null, bestD = Infinity;
    for (const h of this._hits) {
      const d = Math.hypot(h.x - at.x, h.y - at.y);
      if (d <= (touch ? Math.max(22, h.r + 8) : h.r) && d < bestD - 0.5) { best = h; bestD = d; }
    }
    return best;
  }

  _hover(e) {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const at = this._local(e), hit = this._hitTest(at);
    const ll = this._lonLat(at);
    this._setHover(hit?.id ?? null);
    // Handen över en plats med kort (#1161), när ingen markör ligger under pekaren
    const place = !hit && !this.stateAt?.(ll) && !!this.placeAt?.(ll); // romben går före landet (#4129)
    const empire = !hit && !place && !!this.empireAt?.(ll);
    this.canvas.classList.toggle('on-place', place);
    this.canvas.classList.toggle('on-empire', empire);
    this.onEmpireHover?.(empire ? { x: e.clientX, y: e.clientY } : null, ll); // ll: platsen under pekaren, för tipset om en stat (#2982)
    this.onRouteHover?.(hit ? null : ll); // linjen under pekaren får visa sitt namn (#3463)
  }

  _setHover(id) {
    this.canvas.classList.toggle('on-marker', !!id);
    if (id === this.hoverId) return;
    this.hoverId = id;
    this.draw(); // markören under musen får alltid sin etikett
  }

  /** Rita om kartan (vid nästa bildruta). Anropas när året eller lagren ändras. */
  draw() {
    if (this.hidden || this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._render(); });
  }

  _render() {
    const { ctx, canvas } = this;
    this._syncZoomButtons(); // zoomen kan ha ändrats av Återställ, en tur, regionvyn eller ytans storlek
    // Renderingsstatus: kartans mitt och zoom, så att webbläsartestet kan se vad som ramades in (#1161)
    this.root.dataset.view = `${(90 - this.cy / IMG_H * 180).toFixed(2)},${(this.cx / IMG_W * 360 - 180).toFixed(2)},${this.zoom.toFixed(2)}`;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (this._region) this._renderRegion(ctx);
    else if (this.sharp) this._drawSharp(ctx, () => this._blit(ctx, this.sources())); // inzoomat: skarpt (#2572)
    else {
      if (this._sharp) { clearTimeout(this._sharpTimer); this._sharpTimer = 0; this._sharp = null; } // utzoomat räcker 4096-bilden
      delete this.root.dataset.flatSharp;
      this._blit(ctx, this.sources());
    }
    // Markörerna ritas ovanpå, i CSS-pixlar (lagret ovanpå kartan, #313)
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._renderArcs(ctx);
    // Regionvyn med platsens händelser: numrerade markörer, bricka, högar och ortnamn (#1642) i stället för medaljerna
    if (this._region && this.regionMarks.active) { this._hideMarkers(); this.regionMarks.render(ctx); }
    else this._renderMarkers(ctx);
    if (this._flow) this.drawFlow(); // flödet följer kartans vy när man panorerar och zoomar (#399)
    this.onRender?.(); // etiketter som följer kartan (linjens namn, #3463) placeras om
  }

  /**
   * Flödesmotorn (#399): flödesbilden (globe.flowCanvas) visas på en egen genomskinlig canvas ovanpå kartan, under etiketterna, så
   * att bara den ritas om medan flödet rör sig och kartan, medaljerna och etiketterna står kvar. Skapas bara när ett flöde slås på.
   */
  enableFlow(source) {
    if (this._flow) return;
    const c = document.createElement('canvas');
    c.className = 'flat-flow'; c.setAttribute('aria-hidden', 'true');
    this.canvas.after(c);
    this._flow = { canvas: c, ctx: c.getContext('2d'), source, on: false };
  }

  /**
   * Ritar flödesbilden i kartans vy. on = om det finns ett flöde (annars töms ytan); utan argument som senast. Ytan har en bildpunkt
   * per CSS-pixel, inte skärmens upplösning, när flödesbilden är 1024 bred (mobil): fler bildpunkter blir inte skarpare men kostar
   * mer varje bildruta. Med den större flödesbilden (dator, js/controllers/flow.js) är det högst två per CSS-pixel.
   */
  drawFlow(on = this._flow?.on) {
    const f = this._flow;
    if (!f) return;
    f.on = !!on;
    if (this.hidden || !this.w) return;
    const { canvas: c, ctx } = f;
    const k = Math.min(1, (f.source.width > 1024 ? 2 : 1) / this.dpr), w = Math.round(this.canvas.width * k), h = Math.round(this.canvas.height * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!f.on) return;
    ctx.imageSmoothingEnabled = true;
    ctx.setTransform(w / this.canvas.width, 0, 0, h / this.canvas.height, 0, 0); // _blit räknar i kartans enhetspixlar
    this._blit(ctx, [f.source]);
  }

  /** Medaljerna, klungorna och etiketterna göms (regionvyn ritar sina egna markörer, #1642). */
  _hideMarkers() {
    this._hits = [];
    for (const el of this._clusterPool) el.hidden = true;
    for (const el of this._labelPool.values()) el.hidden = true;
  }

  /** Den synliga delen av 4096-bilderna, uppförstorad till skärmens upplösning (i regionvyn med öst–västskalan kx). */
  _blit(ctx, sources) {
    const Sx = this.sx * this.dpr, Sy = this.scale * this.dpr; // enhetspixlar per bildpixel
    const cw = this.canvas.width, ch = this.canvas.height;
    const x0 = this.cx - cw / 2 / Sx, y0 = this.cy - ch / 2 / Sy;
    const sy0 = Math.max(0, y0), sy1 = Math.min(IMG_H, y0 + ch / Sy);
    const dy0 = Math.round((sy0 - y0) * Sy), dy1 = Math.round((sy1 - y0) * Sy);
    // En kopia av bilden per varv runt jorden som syns (oftast en eller två)
    for (let k = Math.floor(x0 / IMG_W); k * IMG_W < x0 + cw / Sx; k++) {
      const sx0 = Math.max(0, x0 - k * IMG_W), sx1 = Math.min(IMG_W, x0 + cw / Sx - k * IMG_W);
      if (sx1 <= sx0) continue;
      const dx0 = Math.round((k * IMG_W + sx0 - x0) * Sx), dx1 = Math.round((k * IMG_W + sx1 - x0) * Sx);
      // k: bildens bredd mot 4096 (flödesbilden, #399, är mindre än grundkartan och lagerbilden; för dem är k = 1)
      for (const src of sources) { const k = src.width / IMG_W; ctx.drawImage(src, sx0 * k, sy0 * k, (sx1 - sx0) * k, (sy1 - sy0) * k, dx0, dy0, dx1 - dx0, dy1 - dy0); }
    }
  }

  /** Samtidigt-kortets bågar: en böjd linje mellan platserna, den kortaste vägen runt jorden. */
  _renderArcs(ctx) {
    if (!this._arcs.length) return;
    const s = this.scale;
    ctx.save();
    ctx.lineCap = 'round';
    for (const [[la, lo], [lb, lob], dashed] of this._arcs) {
      ctx.setLineDash(dashed ? [7, 8] : []);
      let dLon = lob - lo;
      if (dLon > 180) dLon -= 360; else if (dLon < -180) dLon += 360;
      const a = this._toScreen(la, lo, this.w);
      const b = { x: a.x + dLon / 360 * IMG_W * this.sx, y: a.y + (la - lb) / 180 * IMG_H * s };
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      // Mitten lyfts mot norr, som bågarna som reser sig över klotet
      const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - Math.min(140, len * 0.22) };
      // Bågen ritas en jord till vänster och höger också, om den hamnar på ytan där
      for (const k of [-1, 0, 1]) {
        const ox = k * IMG_W * this.sx;
        if (Math.max(a.x, b.x) + ox < 0 || Math.min(a.x, b.x) + ox > this.w) continue;
        for (const [w, style] of [[4, rgba(cssVar('--night'), 0.55)], [1.6, rgba(cssVar('--parchment'), 0.9)]]) {
          ctx.lineWidth = w; ctx.strokeStyle = style;
          ctx.beginPath(); ctx.moveTo(a.x + ox, a.y); ctx.quadraticCurveTo(c.x + ox, c.y, b.x + ox, b.y); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /** Medaljer, klungor och etiketter (#313), samma urval och regler som på globen (globe.onFrame i main.js). */
  _renderMarkers(ctx) {
    const { list, labeled, keep, selectedId, quiet, equal = false } = this._marks;
    // Markörerna växer med zoomen som förut, men i regionvyn inte mer än vid Platt vys största zoom (#1641)
    const s = Math.min(this.scale, Math.max(this.w / IMG_W, this.h / IMG_H) * MAX_ZOOM), hl = keep ?? new Set();
    const hoverId = this.hoverId;
    // Viktigast först: vald, under musen, i Samtidigt-kortet, mest aktuell
    const order = list.filter(u => u.activity > 0).sort((a, b) =>
      ((b.event.id === selectedId) - (a.event.id === selectedId)) || ((b.event.id === hoverId) - (a.event.id === hoverId)) ||
      (hl.has(b.event.id) - hl.has(a.event.id)) || (b.activity - a.activity));
    const M = 30; // markörer strax utanför kanten ritas också (de syns till hälften)
    const items = [];
    for (const u of order) {
      const e = u.event, p = this._toScreen(e._lat, e._lon, M);
      if (p.x < -M || p.x > this.w + M || p.y < -M || p.y > this.h + M) continue;
      // Samma storlek som på klotet: baseScale (klotradier) gånger bildpixlar per klotradie gånger zoomen
      const { px, full } = medalSize(u, u.baseScale * WORLD * s);
      // Vald händelse, Samtidigt-kortets händelser och de som inte står i listan klustras aldrig
      items.push({ e, u, p, px, full, keep: e.id === selectedId || hl.has(e.id) || !labeled?.has(e.id) });
    }
    // Klustra händelser som ligger nära varandra på skärmen (#26), som på globen
    const { singles: apart, clusters } = cluster(items);
    // Lokala händelser ritas underst och får etikett sist, som etiketterna på globen (#4437). Den valda, den under musen och de
    // framlyfta flyttas inte, och i fokus på en plats väger alla lika.
    const singles = localLast(apart, it => it.e, it => equal || it.e.id === selectedId || it.e.id === hoverId || hl.has(it.e.id));
    this._hits = [];
    for (let i = singles.length - 1; i >= 0; i--) { // de viktigaste ritas sist, alltså överst
      const { e, u, p, px, full } = singles[i];
      const tex = medalTexture(e.icon, u.color, u.info, full);
      if (e.icon && !glyph(e.icon).ready && !this._waitGlyph.has(e.icon)) {
        // Symbolen ritas in i medaljen när den har laddats, och då ritas kartan om
        this._waitGlyph.add(e.icon);
        glyph(e.icon).waiting.push(() => this.draw());
      }
      ctx.globalAlpha = u.opacity;
      if (e.id === this.pauseRingId) { // Spela har stannat här (#4181): en tjockare, större ring, stilla också utan Lugn rörelse
        ctx.lineWidth = 6; ctx.strokeStyle = rgba(cssVar('--night'), 0.9);
        ctx.beginPath(); ctx.arc(p.x, p.y, px / 2 + 11, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 3.5; ctx.strokeStyle = cssVar('--brass');
        ctx.beginPath(); ctx.arc(p.x, p.y, px / 2 + 11, 0, Math.PI * 2); ctx.stroke();
      }
      if (e.id === selectedId) { // vald händelse: en mässingsring runt medaljen (på klotet pulserar den)
        ctx.lineWidth = 2; ctx.strokeStyle = cssVar('--brass');
        ctx.beginPath(); ctx.arc(p.x, p.y, px / 2 + 3, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.drawImage(tex.image, p.x - px / 2, p.y - px / 2, px, px);
      this._hits.unshift({ id: e.id, x: p.x, y: p.y, r: px / 2, event: e, image: tex.image, opacity: ctx.globalAlpha }); // de tre sista för övergången (platt-prov.js)
    }
    ctx.globalAlpha = 1;

    // Klungorna: samma knapp som på globen (#243); klick zoomar in kartan mot klungan så att den delas upp, eller öppnar en lista när den inte kan delas (#3551)
    const gain = this.zoomGain();
    clusters.forEach((c, i) => {
      let el = this._clusterPool[i];
      if (!el) {
        el = document.createElement('button');
        el.type = 'button'; el.className = 'gcluster';
        // Träffytorna är 46 px (css): där två skär varandra tillhör trycket klustret med närmaste mitt (#3502)
        el.addEventListener('click', ev => {
          const hit = clusterForTap(ev, el, this._clusterPool);
          if (hit !== el) hit.click();
          else if (el._list) this.clusterList.toggle(el, el._members); // kan aldrig delas av att zooma: en lista (#3551)
          else this.zoomBy(2, { x: el._x, y: el._y });
        });
        this.labels.append(el); this._clusterPool[i] = el;
      }
      const key = c.members.map(m => m.e.id).join();
      if (el._key !== key) {
        el._key = key;
        el._members = c.members;
        const { text, ring } = clusterContents(c.members, CAT, t);
        el.textContent = String(c.members.length);
        el.style.setProperty('--ring', ring);
        el._contents = text;
        el.dataset.contents = text; // syns under klungan vid hovring och fokus (CSS)
        el.dataset.events = c.members.map(m => m.e.id).join(' '); // vilka händelser klungan samlar, för provet och felsökning (#3551)
        el.title = `${c.members.slice(0, 8).map(m => t(m.e.title)).join(', ')}${c.members.length > 8 ? ' …' : ''}`;
      }
      // Kan klungan inte delas säger knappen att den öppnar en lista i stället för att zooma (#3551)
      markClusterMode(el, !canSplit(c.members, gain));
      const label = ui(el._list ? 'cluster.listLabel' : 'flat.clusterLabel', { n: c.members.length, text: el._contents });
      if (el._label !== label) { el._label = label; el.setAttribute('aria-label', label); }
      el._x = c.x; el._y = c.y;
      el.style.transform = `translate(${c.x}px, ${c.y}px) translate(-50%, -50%)`;
      el.hidden = false;
    });
    for (let i = clusters.length; i < this._clusterPool.length; i++) this._clusterPool[i].hidden = true;
    this.clusterList?.sync();

    // Etiketter för de viktigaste händelserna, utan överlapp (samma regel som på globen, placeLabels)
    const pxOf = new Map(items.map(it => [it.e.id, it.px]));
    const markers = singles.map(it => ({ id: it.e.id, box: dotBox(it.p.x, it.p.y, Math.max(9, it.px / 2)) }));
    const badges = clusters.map(c => dotBox(c.x, c.y, 16));
    // Markörer strax utanför kanten får ingen etikett men räknas bland de 14: har något flyttats ner tas de bort, så att en lokal
    // händelse bara viker för sådant som syns (som på globen)
    const onScreen = ({ p }) => singles === apart || (p.x >= 0 && p.x <= this.w && p.y >= 0 && p.y <= this.h);
    const named = singles.filter(it => labeled?.has(it.e.id) && !quiet?.has(it.e.id) && onScreen(it));
    const seen = new Set();
    // Rikesnamnen ritas inte i regionvyn (#1641): där finns inget att vika för
    // Rutorna är i kartbildens grundmått; i öst–väst gäller kartans öst–västskala kx (#2573)
    const soft = this._region ? [] : empireBlocks(this.obstacles.map(b => ({ ...b, hw: b.hw * this.kx })), (lat, lon) => this._toScreen(lat, lon, this.w), 2 * s);
    // Pågående krig och den valda händelsen får lägga sin etikett över rikesnamn när inget annat ryms (#1022, #2733), som på globen
    const placed = placeLabels(named, { W: this.w, H: this.h, hoverId, markers, badges, soft, priority: it => it.e.id === selectedId || (it.e.kind === 'war' && it.u?.info?.when === 'now'), text: this.labelText, shortText: e => this.labelText(e, true), pxOf: e => pxOf.get(e.id) });
    for (const { e, text, x, y } of placed) {
      let el = this._labelPool.get(e.id);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button'; el.className = 'glabel';
        el.addEventListener('click', () => this.onSelect?.(e.id));
        el._event = e;
        this.labels.append(el); this._labelPool.set(e.id, el);
      }
      this.fillLabel(el, e, text);
      el.classList.toggle('glabel-hover', e.id === hoverId);
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      el.hidden = false;
      seen.add(e.id);
    }
    for (const [id, el] of this._labelPool) if (!seen.has(id)) el.hidden = true;
  }
}

/**
 * Rutorna för knapparna överst som syns. I telefonbredd står de på två rader (#4261): första raden bredvid årtalet, andra raden
 * (Meny, på några språk också Turer) längst till höger.
 */
export function topButtons() {
  return ['btn-lang', 'btn-panel', 'btn-events', 'btn-tour', 'more-toggle'].map(id => document.getElementById(id))
    .filter(el => el && getComputedStyle(el).visibility !== 'hidden')
    .map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
}
/** Underkanten på knapparnas första rad, eller 0 när ingen syns. */
function firstButtonRowBottom() {
  const rects = topButtons();
  const top = Math.min(...rects.map(r => r.top));
  return Math.max(0, ...rects.filter(r => r.top < top + r.height / 2).map(r => r.bottom));
}

// Färgerna hämtas ur CSS-variablerna i :root (en gång per namn)
const cssCache = new Map();
function cssVar(name) {
  if (!cssCache.has(name)) cssCache.set(name, getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  return cssCache.get(name);
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
