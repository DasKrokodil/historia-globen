// Upptäcktsvyn (#101): ett bildlager (beslut 2) med gammal kartstil, som slås på i Lager.
//
// 1. Papperskartan (drawPaper): en åldrad karta som täcker grundkartan medan vyn är på. Haven i blekt
//    pergament, landet i mörkare pergament med bläckkust och vattenlinjer längs kusten, papperskorn, fläckar och
//    mörkare kanter. Den ritas en gång på en egen bild (i lagerbildens storlek) och läggs sedan bara på.
//    Grundkartan (baseCanvas) ändras inte. main.js lägger den underst, under riken och religioner.
// 2. Dimman: ett i princip ogenomskinligt "okänt"-lager i pergamentton över hela kartan, med papperskorn och
//    texten "Terra incognita" på några stora ytor. Kring varje etapp i data/routes som har börjat lyfts dimman i
//    en korridor med mjuk kant längs den del som linjelagret har ritat (LinesLayer.reached), och dimmans kant
//    skrafferas med bläck som på gamla kartor. Det som har lyfts förblir lyft senare år. Dimman visar alltså
//    vad som var känt sett från Europa (se hemriken nedan) och vad resorna och vägarna i datan har nått, inte vad
//    världen kände till; det säger raden i datafilen.
//    Händelsernas markörer ligger som 3D-objekt ovanpå och syns även i dimman.
//    Riken (#377, regel A): när en lyft korridor har nått ett rikes område (någon gång i rikets karta, före
//    eller under rikets tid) lyfts dimman över hela riket, för varje period som har börjat. Kom resan fram innan
//    riket fanns, lyfts dimman när riket uppstår. Det som har lyfts förblir lyft, som korridorerna.
//    Hemriken (home i datafilen): vyn ser världen från Europa, så dimman är lyft över de europeiska rikena i
//    datan (Rom, Makedonien och senare de europeiska staterna och kolonialväldena) för varje period som har
//    börjat. Deras grannar lyfts också: ett rike vars område någon gång låg högst home.neighborDeg grader från ett
//    hemrikes område under samma år lyfts från det året, för varje period som har börjat. Grannarnas grannar
//    räknas inte, så att dimman inte sprider sig av sig själv.
// 3. Portolanlinjer: tunna bläcklinjer i alla riktningar ut från varje kompassros, ovanpå dimman.
// 4. Dekorationer: havsmonster och kompassrosor ur gamla kartor (public domain) mitt i öppna hav. Monster med
//    fade tonas bort när en lyft korridor kommer nära (inom bildens radie), så att utsmyckningen tunnas ut när
//    haven blir kända.
//
// Allt kommer ur data/upptackt.json (texter, platser, storlekar, styrkor och korridorens bredd) och färgerna ur
// CSS-variablerna --discovery-*. Allt ritas på den platta lagerbilden (beslut 1), så att Platt vy visar samma sak.
// Papperskartan ritas en gång. Dimman ritas på en egen bild i halv upplösning som bara görs om när året (eller
// vägarna) ändras; att lyfta den görs med destination-out.
import { t, loadSources, sourcesReady, loadEmpire, isVisibleReview } from '../model.js';
import { traceWrapped, segDist } from './lines.js';
import { tracePath, strokeEdge } from './area-style.js';
import { Z } from './registry.js';
import { ui } from '../i18n.js';

/**
 * Lagrets post i registret (#338): av som standard. Papperskartan ritas underst och dimman, portolanlinjerna och
 * havsmonstren över gränserna (två platser i ritordningen). Vägarnas lager (routes) lyfter dimman. Teckenförklaringen
 * får perspektivet och krediten för kartbilderna, med länk till filsidorna. Bilderna laddas när vyn slås på.
 */
/** Kartkällor för just året, tillsammans med de oförändrade dekorationskällorna. */
export function discoverySourcesForYear(doc, year) {
  const active = Number.isFinite(year) ? (doc?.knowledge ?? []).filter(k => k.from <= year && (k.to ?? Infinity) >= year) : [];
  return { knowledgeCount: active.length, ids: [...new Set([
    ...(doc?.decorations ?? []).map(d => d.source),
    ...active.flatMap(k => k.sources ?? []),
  ].filter(Boolean))] };
}

export function entry({ data, refresh, registry }) {
  const layer = new DiscoveryLayer(data.discovery, data.land);
  let raf = 0;
  const scheduleRefresh = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => refresh()); };
  layer.onImage = scheduleRefresh;
  // Mätaren läser den färdiga dimbilden. En ny omritning visar dess avrundade andel i förklaringen.
  layer.onCoverage = scheduleRefresh;
  // Rikenas gränser (#377) laddas när vyn är på och riket har börjat; filerna delas med rikeslagret
  const loads = new Set();
  // Hundratals rikesfiler kan komma efter varandra vid ett hopp (Kom igång, ett tema). Varje fil som kom gjorde att hela dimbilden byggdes om
  // vid nästa omritning, och sidan låstes i 20-60 s (#5050, F-01). Medan filer väntar bygger lagret därför om dimman högst en gång per sekund
  // (DiscoveryLayer.update), och en sista gång när den sista filen har kommit.
  let waiting = 0;
  const ensureEmpires = year => {
    for (const g of data.empireGroups ?? []) {
      if (!g.file || loads.has(g.id) || year < g.from) continue;
      loads.add(g.id);
      waiting++; layer.loadingEmpires = true;
      loadEmpire(g).then(ps => { layer.addEmpire(g.id, ps); layer.loadingEmpires = --waiting > 0; layer.onImage(); })
        .catch(err => { console.error(err); loads.delete(g.id); layer.loadingEmpires = --waiting > 0; });
    }
  };
  // Kartbildernas källor kommer ur källregistret, som laddas när vyn slås på (#337)
  // Kartkunskap har egna källor: den får inte se ut som om den kom från en
  // rutt eller ett rike i appens urval (#1072).
  let currentYear = -Infinity;
  const note = () => {
    if (!data.discovery) return null;
    const { ids, knowledgeCount } = discoverySourcesForYear(data.discovery, currentYear);
    return { title: t(data.discovery.title), perspective: t(data.discovery.perspective), credit: t(data.discovery.credit),
      sources: ids.map(id => data.srcById[id]).filter(Boolean), knowledgeCount };
  };
  return {
    id: 'discovery', name: ui('layer.discovery'), group: 'perspective', layer, noCompare: true, // en enda cachad dimbild (#3484)
    menu: { on: false, note: ui('layer.discoveryNote') },
    enabled: s => s.layers.discovery && !!data.discovery,
    apply: s => { if (s.on.discovery && !sourcesReady()) loadSources().then(() => refresh()).catch(err => console.error(err)); },
    update: s => { currentYear = s.fine ? Math.floor(s.year / FINE_STEP) * FINE_STEP : Math.floor(s.year); if (layer.enabled) ensureEmpires(s.wholeYear ?? Math.floor(s.year)); layer.update({ year: s.year, fine: s.fine, lines: registry.get('routes') }); },
    legend: () => ({ discovery: layer.enabled ? { ...note(), coverage: layer.coverage, partial: layer.partialLevels.size > 0 } : null }),
    passes: [
      { z: Z.paper, draw: (ctx, W, H) => layer.drawPaper(ctx, W, H) },
      { z: Z.discovery, draw: (ctx, W, H) => layer.drawOverlay(ctx, W, H) },
    ],
  };
}

const SCALE = 0.5;           // dimbildens upplösning i förhållande till lagerbilden
const COVERAGE_DELAY_MS = 400; // dimman ska ha stått stilla så här länge innan täckningen mäts
const FOG_REBUILD_MS = 3000; // medan rikesfiler laddas byggs dimman om högst så ofta, eller sex gånger så sällan som en ombyggnad tar, högst FOG_REBUILD_MAX_MS (#5050)
const FOG_REBUILD_MAX_MS = 10000;
const FINE_STEP = 0.01;      // i fokusläget för korta krig görs dimman om högst var hundradels år
const cssVar = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const clamp01 = v => Math.max(0, Math.min(1, v));
const CLEAR = 'rgba(255,255,255,0)'; // genomskinligt vitt: gör ingenting med multiply

/** Ligger punkten [lon, lat] i polygonen (yttre ring och hål, jämn-udda-regeln)? */
function inRings([x, y], rings) {
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/**
 * Ligger två rikesområden (listor med { rings, box }) högst d grader från varandra? En punkt i det ena ligger inne i
 * det andra eller nära dess kant. Lådorna sållar bort det mesta först.
 */
function near(as, bs, d) {
  for (const a of as) {
    for (const b of bs) {
      const k = Math.max(0.05, Math.cos(Math.max(Math.abs(a.box[1]), Math.abs(a.box[3]), Math.abs(b.box[1]), Math.abs(b.box[3])) * Math.PI / 180));
      const dx = d / k;
      if (a.box[2] < b.box[0] - dx || b.box[2] < a.box[0] - dx || a.box[3] < b.box[1] - d || b.box[3] < a.box[1] - d) continue;
      for (const pt of a.rings[0]) {
        if (pt[0] < b.box[0] - dx || pt[0] > b.box[2] + dx || pt[1] < b.box[1] - d || pt[1] > b.box[3] + d) continue;
        if (inRings(pt, b.rings)) return true;
        if (b.rings.some(ring => ring.some((q, i) => i && segDist(pt, ring[i - 1], q) <= d))) return true;
      }
      if (b.rings[0].some(pt => inRings(pt, a.rings))) return true;
    }
  }
  return false;
}

/** Slumptal med frö (mulberry32), så att korn och fläckar hamnar på samma ställe varje gång. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Papperskorn: en bricka med brus i gråskala som går att upprepa utan skarvar (varje bildpunkt för sig). */
function grainTile(size, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size), r = rng(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 255 - Math.round(Math.pow(r(), 3) * 120);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Skraffering: tunna diagonala bläckstreck på en bricka som upprepas. */
function hatchTile(size, ink) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.strokeStyle = ink; g.lineWidth = Math.max(1, size / 6);
  for (const o of [-size, 0, size]) { g.beginPath(); g.moveTo(o, size); g.lineTo(o + size, 0); g.stroke(); }
  return c;
}

export class DiscoveryLayer {
  constructor(doc = null, land = null) {
    this.enabled = false;
    this.doc = doc;
    this.land = land;         // grundkartans land (data/land.json), ritas om i papperskartans färger
    this.images = new Map();  // fil → Image, laddas första gången lagret slås på
    this.onImage = () => {};  // en bild har laddats klart: lagret behöver ritas om
    this.fogKey = null;
    this.fonts = false;       // typsnittet för "Terra incognita" har laddats (annars ritas texten om när det kommer)
    this.regions = [];        // hemregioner som alltid är lyfta (home.regions, #872): [{ id, geometry }], laddas första gången lagret slås på
    this._regionsLoading = false;
    this.empires = new Map(); // rikets grupp-id → { polys: [{ rings, box }], periods: [{ start, end, geometry, polys }] } (#377)
    this.partialLevels = new Map(); // index i lifted → andel dimma som lyfts (#3786)
    this.coverage = null;     // heltal: dimfri del av jordytan, mätt ur samma bild som visas (#575)
    this.onCoverage = () => {};
  }

  /** Ett rikes gränser har laddats (polities ur data/empires/<grupp>.json): dimman räknas om. */
  addEmpire(id, polities) {
    const periods = [], polys = [];
    for (const p of polities) {
      if (!isVisibleReview(p.review)) continue;
      for (const q of p.periods) {
        const own = [];
        for (const rings of q.geometry.type === 'Polygon' ? [q.geometry.coordinates] : q.geometry.coordinates) {
          const box = [180, 90, -180, -90];
          for (const [x, y] of rings[0]) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
          own.push({ rings, box });
        }
        periods.push({ start: q.start, end: q.end ?? Infinity, geometry: q.geometry, polys: own });
        polys.push(...own);
      }
    }
    const home = new Set(this.doc?.home?.empires ?? []);
    const e = { polys, periods, contact: Infinity, none: -Infinity, home: home.has(id), neighbor: Infinity };
    // Grannar till hemrikena: räknas en gång när riket (eller ett nytt hemrike) har laddats
    for (const [oid, o] of this.empires) {
      if (oid === id) continue;
      if (e.home && !o.home) o.neighbor = Math.min(o.neighbor, this._neighbor(e, o));
      else if (!e.home && o.home) e.neighbor = Math.min(e.neighbor, this._neighbor(o, e));
    }
    this.empires.set(id, e);
    this.empiresDirty = true; // dimman byggs om vid nästa update, högst en gång per FOG_REBUILD_MS medan fler riken laddas (#5050)
  }

  /**
   * Första året då hemriket h och riket o låg högst home.neighborDeg grader från varandra (en period ur var och en
   * som gällde samma år), eller Infinity om de aldrig var grannar.
   */
  _neighbor(h, o) {
    const d = this.doc?.home?.neighborDeg ?? 3.5;
    let best = Infinity;
    for (const a of h.periods) {
      for (const b of o.periods) {
        const year = Math.max(a.start, b.start);
        if (year >= best || year > Math.min(a.end, b.end)) continue;
        if (near(a.polys, b.polys, d)) best = year;
      }
    }
    return best;
  }

  /** Har någon lyft korridor nått rikets område (någon period)? Svaret minns, eftersom det lyfta bara växer med tiden. */
  _contact(e, now, reached) {
    if (now >= e.contact) return true;
    if (now <= e.none) return false;
    const half = (this.doc.fog?.corridorDeg ?? 7) / 2;
    const hit = reached.some(pts => pts.some(pt => e.polys.some(({ rings, box }) => {
      if (pt[1] < box[1] - half || pt[1] > box[3] + half) return false;
      const k = Math.max(0.05, Math.cos(pt[1] * Math.PI / 180)), dx = half / k;
      if (pt[0] < box[0] - dx || pt[0] > box[2] + dx) return false;
      if (inRings(pt, rings)) return true;
      return rings.some(ring => ring.some((a, i) => i && segDist(pt, ring[i - 1], a) <= half));
    })));
    if (hit) e.contact = now; else e.none = now;
    return hit;
  }

  _loadImages() {
    for (const d of this.doc?.decorations ?? []) {
      if (this.images.has(d.file)) continue;
      const img = new Image();
      img.onload = () => this.onImage();
      img.onerror = () => console.warn(`Upptäcktsvyn: bilden ${d.file} kunde inte laddas`);
      img.src = d.file;
      this.images.set(d.file, img);
    }
    if (!this.fonts && document.fonts) {
      document.fonts.load('40px "IM Fell English"').then(() => { this.fonts = true; this.fogKey = null; this.onImage(); }).catch(() => {});
    }
  }

  /** Hemregionerna (#872): Europa är känt från vyns början. Filen laddas första gången och dimman räknas om då. */
  _loadRegions() {
    if (this._regionsLoading) return;
    this._regionsLoading = true;
    for (const r of this.doc?.home?.regions ?? []) {
      fetch(r.file).then(res => res.json()).then(doc => {
        this.regions.push({ id: r.id, geometry: doc.geometry });
        this.fogKey = null; this.onImage();
      }).catch(err => console.warn(`Upptäcktsvyn: regionen ${r.id} kunde inte laddas`, err));
    }
  }

  /** state: year och fine som för LinesLayer, lines = linjelagret (vars vägar lyfter dimman). */
  update({ year, fine = false, lines }) {
    if (!this.enabled || !this.doc) return;
    this._loadImages();
    this._loadRegions();
    if (this.empiresDirty) {
      const wait = this.loadingEmpires ? (this.lastFogBuild ?? 0) + Math.min(FOG_REBUILD_MAX_MS, Math.max(FOG_REBUILD_MS, 6 * (this.fogMs ?? 0))) - performance.now() : 0;
      if (wait <= 0) { this.empiresDirty = false; this.fogKey = null; }
      else if (!this._fogTrailing) this._fogTrailing = setTimeout(() => { this._fogTrailing = 0; this.onImage(); }, wait);
    }
    const now = fine ? Math.floor(year / FINE_STEP) * FINE_STEP : Math.floor(year);
    const key = `${now}|${fine}|${lines?.routes.length ?? 0}|${this.fonts}`;
    if (key !== this.fogKey) {
      this.fogKey = key;
      this.reached = lines ? lines.reached({ year: now, fine }) : [];
      // Riken som en resa har nått (#377): alla perioder som har börjat lyfts. Kommer vägarna efter rikena
      // gäller inte det som minns om kontakt längre.
      const nRoutes = lines?.routes.length ?? 0;
      if (nRoutes !== this.nRoutes) { this.nRoutes = nRoutes; for (const e of this.empires.values()) { e.contact = Infinity; e.none = -Infinity; } }
      this.lifted = this.regions.map(r => r.geometry); // hemregionen är känd från början, före alla riken och resor
      // Källbelagd kartkunskap är ett eget lager. Till skillnad från riken
      // beskriver den vad en samtida karta faktiskt återgav, inte vem som
      // styrde området eller vilka av våra rutter som råkar finnas i datan.
      this.partialLevels.clear();
      for (const k of this.doc.knowledge ?? []) {
        if (k.from > now || (k.to ?? Infinity) < now) continue;
        if (k.level < 1) this.partialLevels.set(this.lifted.length, k.level);
        this.lifted.push(k.geometry);
      }
      for (const e of this.empires.values()) {
        if (!e.periods.some(q => q.start <= now)) continue;
        if (!e.home && now < e.neighbor && !this._contact(e, now, this.reached)) continue;
        for (const q of e.periods) if (q.start <= now) this.lifted.push(q.geometry);
      }
      this.fades = new Map((this.doc.decorations ?? []).filter(d => d.fade).map(d => [d.id, this._fade(d)]));
      // Dimman byggs bara om när det den visar har ändrats (#5117): ett årsbyte som varken lyfter ett nytt område eller flyttar
      // en resas spets ger samma bild, och ombyggnaden är det dyra (flera sekunder med Gammal karta på)
      const sig = this._fogSignature();
      if (sig !== this.fogSig || !this.fogCanvas) { this.fogSig = sig; this.fogDirty = true; }
    }
  }

  /** Det dimman ritas av: vilka områden som är lyfta (och hur mycket), resornas spetsar och om typsnittet är laddat. */
  _fogSignature() {
    this.geomIds ??= new WeakMap();
    const id = g => { if (!this.geomIds.has(g)) this.geomIds.set(g, (this.geomIdN = (this.geomIdN ?? 0) + 1)); return this.geomIds.get(g); };
    const lifted = this.lifted.map((g, i) => `${id(g)}:${this.partialLevels.get(i) ?? 1}`).join(',');
    const reached = JSON.stringify(this.reached);
    return `${this.fonts}|${lifted}|${reached}`;
  }

  /** Papperskornen som mönster; brickan görs en gång. */
  _grain(c) {
    if (!this.grainCanvas) this.grainCanvas = grainTile(256, this.doc.paper?.seed ?? 1539);
    return c.createPattern(this.grainCanvas, 'repeat');
  }

  /** Ritar den åldrade papperskartan (W × H är lagerbildens storlek) på den egna bilden. Görs en gång per storlek. */
  _drawPaperCanvas(W, H) {
    const p = this.doc.paper ?? {};
    if (!this.paperCanvas) this.paperCanvas = document.createElement('canvas');
    const pc = this.paperCanvas;
    pc.width = W; pc.height = H;
    const c = pc.getContext('2d');
    const deg = W / 360, ink = cssVar('--discovery-ink', '#5b4626');
    const land = this.land?.path ? new Path2D(this.land.path) : null;
    const kx = land ? W / this.land.width : 1, ky = land ? H / this.land.height : 1;
    // Haven i blekt pergament
    c.fillStyle = cssVar('--discovery-sea', '#d3cba6');
    c.fillRect(0, 0, W, H);
    if (land) {
      c.save();
      c.scale(kx, ky);
      // Vattenlinjer längs kusten: allt smalare och mörkare band i bläck, som på gravyrernas kuster
      const wl = p.waterLines ?? {};
      const n = wl.count ?? 3, wDeg = wl.widthDeg ?? 1.2;
      c.strokeStyle = ink; c.lineJoin = 'round';
      for (let i = 0; i < n; i++) {
        c.globalAlpha = clamp01(wl.opacity ?? 0.1) * (i + 1) / n;
        c.lineWidth = wDeg * deg * (n - i) / n / kx;
        c.stroke(land);
      }
      c.globalAlpha = 1;
      c.fillStyle = cssVar('--discovery-land', '#c8a66a');
      c.fill(land);
      c.restore();
    }
    // Fläckar i pappret, med frö så att de alltid hamnar på samma ställe
    const r = rng(p.seed ?? 1539);
    const stain = cssVar('--discovery-stain', '#a07a44');
    c.globalCompositeOperation = 'multiply';
    for (let i = 0; i < (p.stains ?? 0); i++) {
      const x = r() * W, y = H * (0.1 + r() * 0.8), rad = (6 + r() * 26) * deg;
      const g = c.createRadialGradient(x, y, rad * 0.1, x, y, rad);
      g.addColorStop(0, stain); g.addColorStop(0.6, stain); g.addColorStop(1, CLEAR);
      c.globalAlpha = clamp01(p.stainStrength ?? 0.1) * (0.4 + r() * 0.6);
      c.fillStyle = g;
      for (const dx of [-W, 0, W]) {
        if (x + dx + rad < 0 || x + dx - rad > W) continue;
        c.save(); c.translate(dx, 0); c.fillRect(x - rad, y - rad, rad * 2, rad * 2); c.restore();
      }
    }
    // Papperskorn
    c.globalAlpha = clamp01(p.grain ?? 0.2);
    c.fillStyle = this._grain(c);
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    // Bläckkusten, skarp ovanpå kornen
    if (land) {
      c.save();
      c.scale(kx, ky);
      c.globalAlpha = 0.85; c.strokeStyle = ink; c.lineJoin = 'round';
      c.lineWidth = (p.coastPx ?? 2.2) / kx;
      c.stroke(land);
      c.restore();
    }
    // Mörkare kanter: mot polerna och (svagare) mot datumlinjen, där kartan slutar i Platt vy
    const v = clamp01(p.vignette ?? 0.3), edge = cssVar('--discovery-edge', '#6b4a22');
    if (v > 0) {
      c.globalCompositeOperation = 'multiply';
      const gy = c.createLinearGradient(0, 0, 0, H);
      gy.addColorStop(0, edge); gy.addColorStop(0.18, CLEAR); gy.addColorStop(0.82, CLEAR); gy.addColorStop(1, edge);
      c.globalAlpha = v; c.fillStyle = gy; c.fillRect(0, 0, W, H);
      const gx = c.createLinearGradient(0, 0, W, 0);
      gx.addColorStop(0, edge); gx.addColorStop(0.07, CLEAR); gx.addColorStop(0.93, CLEAR); gx.addColorStop(1, edge);
      c.globalAlpha = v * clamp01(p.vignetteSides ?? 0.5); c.fillStyle = gx; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
    }
    c.globalAlpha = 1;
  }

  /** Den åldrade papperskartan, underst på lagerbilden (main.js anropar den före riken och religioner). */
  drawPaper(ctx, W, H) {
    if (!this.enabled || !this.doc) return;
    if (!this.paperCanvas || this.paperCanvas.width !== W || this.paperCanvas.height !== H) this._drawPaperCanvas(W, H);
    ctx.drawImage(this.paperCanvas, 0, 0);
  }

  /** Ritar dimman (W × H är lagerbildens storlek) på den egna bilden. */
  _drawFog(W, H) {
    const fog = this.doc.fog ?? {};
    const w = Math.round(W * SCALE), h = Math.round(H * SCALE);
    if (!this.fogCanvas || this.fogCanvas.width !== w || this.fogCanvas.height !== h) {
      this.fogCanvas = document.createElement('canvas');
      this.fogCanvas.width = w; this.fogCanvas.height = h;
    }
    const c = this.fogCanvas.getContext('2d');
    const ink = cssVar('--discovery-ink', '#5b4626'), deg = w / 360;
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.clearRect(0, 0, w, h);
    c.fillStyle = cssVar('--discovery-fog', '#d4cfbd');
    c.fillRect(0, 0, w, h);
    // Papperskorn i dimman
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = clamp01(fog.grain ?? 0.2);
    c.fillStyle = this._grain(c);
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
    // Terra incognita, i bläck på dimman
    c.globalAlpha = 0.82;
    c.fillStyle = ink;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const l of fog.labels ?? []) {
      const [lon, lat] = l.at;
      c.font = `italic ${Math.round((l.size ?? 4) * deg)}px "IM Fell English", Georgia, serif`;
      c.fillText(t(l.text), (lon + 180) * deg, (90 - lat) / 180 * h);
    }
    const reached = this.reached ?? [], lifted = this.lifted ?? [];
    const X = lon => (lon + 180) * deg, Y = lat => (90 - lat) / 180 * h;
    const drawLifted = (ctx, edge) => {
      const alpha = ctx.globalAlpha;
      for (const [i, g] of lifted.entries()) {
        ctx.globalAlpha = alpha * (this.partialLevels.get(i) ?? 1);
        tracePath(ctx, g, X, Y);
        if (edge) strokeEdge(ctx, g, X, Y);
        else ctx.fill('evenodd');
      }
      ctx.globalAlpha = alpha;
    };
    const areas = ctx => drawLifted(ctx, false);
    const edges = ctx => drawLifted(ctx, true);
    const each = () => { for (const pts of reached) traceWrapped(c, pts.length > 1 ? pts : [pts[0], pts[0]], w, h, ctx => ctx.stroke()); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    const width = (fog.corridorDeg ?? 7) * deg, soft = fog.soften ?? 0.6;
    // Skrafferad kant: bläckstreck i ett band utanför korridoren, som dimmans kant på gamla kartor
    const hatch = clamp01(fog.hatch ?? 0);
    if (hatch > 0 && (reached.length || lifted.length)) {
      c.globalAlpha = hatch;
      c.strokeStyle = c.createPattern(hatchTile(Math.max(4, Math.round((fog.hatchSpacingDeg ?? 0.6) * deg)), ink), 'repeat');
      c.lineWidth = width * (1 + soft) + 2 * (fog.hatchDeg ?? 1.2) * deg;
      each();
      // Rikenas skrafferade kant: ett band lika brett som korridorens utanför gränsen (#377)
      c.lineWidth = 2 * (fog.hatchDeg ?? 1.2) * deg;
      edges(c);
    }
    // Korridorerna: mjuk kant i flera steg (bredare och svagare) och sedan själva korridoren
    c.globalCompositeOperation = 'destination-out';
    c.strokeStyle = '#000';
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      c.lineWidth = width * (1 + soft * (1 - i / steps));
      c.globalAlpha = i === steps ? 1 : 0.25;
      each();
    }
    // Rikena: hela området, med en smal mjuk kant (#377)
    if (lifted.length) {
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.25; c.lineWidth = (3 - i) * 0.6 * deg; edges(c); }
      c.globalAlpha = 1;
      areas(c);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    this._scheduleCoverage();
    this.fogDirty = false;
  }

  /**
   * Mätaren läser tillbaka dimbilden, och en tillbakaläsning tvingar fram hela ritningen och stoppar tråden (mätt:
   * över en sekund per år i en webbläsare utan grafikkort). Under uppspelning och vridning kom den för varje år och
   * gjorde att globen laggade. Den görs därför först när dimman har stått stilla en kort stund.
   */
  _scheduleCoverage() {
    clearTimeout(this._coverageTimer);
    this._coverageTimer = setTimeout(() => {
      if (!this.enabled || !this.fogCanvas) return;
      const coverage = this._coverage();
      if (coverage !== this.coverage) { this.coverage = coverage; this.onCoverage(); }
    }, COVERAGE_DELAY_MS);
  }

  /**
   * Andel av jordytan där den synliga dimman har lyfts. Vi samplar den färdiga dimbilden, inte en separat geometri,
   * så att rutter, riken och de mjuka korridorkanterna räknas precis som de ritas. Raderna får cosinusviktning:
   * en pixel nära polen representerar mindre yta än en pixel vid ekvatorn.
   */
  _coverage() {
    const c = this.fogCanvas;
    if (!c) return null;
    const { width: w, height: h } = c;
    const pixels = c.getContext('2d').getImageData(0, 0, w, h).data;
    const sx = Math.max(1, Math.ceil(w / 360)), sy = Math.max(1, Math.ceil(h / 180));
    let clear = 0, total = 0;
    for (let y = 0; y < h; y += sy) {
      const lat = 90 - (y + sy / 2) / h * 180;
      const weight = Math.cos(lat * Math.PI / 180);
      for (let x = 0; x < w; x += sx) {
        const alpha = pixels[(y * w + x) * 4 + 3] / 255;
        clear += (1 - alpha) * weight;
        total += weight;
      }
    }
    return Math.round(clear / total * 100);
  }

  /**
   * Hur synlig en dekoration med fade är, 0 till 1: den tonas bort när den närmaste lyfta korridorens kant kommer
   * innanför bildens radie och är borta när korridoren går genom bildens inre tredjedel.
   */
  _fade(d) {
    const r = d.width / 2, half = (this.doc.fog?.corridorDeg ?? 7) / 2;
    let near = Infinity;
    for (const pts of this.reached ?? []) {
      for (let i = 1; i < pts.length; i++) near = Math.min(near, segDist(d.at, pts[i - 1], pts[i]));
      if (pts.length === 1) near = Math.min(near, segDist(d.at, pts[0], pts[0]));
    }
    return clamp01((near - half - r / 3) / (r * 2 / 3));
  }

  /**
   * Portolanlinjer ut från varje kompassros (dekoration med rhumb: true): de åtta huvudvindarna i bläck,
   * halvvindarna i grönt och kvartsvindarna i rött, som på 1500-talets sjökort.
   */
  _drawRhumbs(ctx, W, H) {
    const rh = this.doc.paper?.rhumb;
    if (!rh) return;
    const n = Math.max(8, Math.round((rh.directions ?? 32) / 8) * 8), deg = W / 360, len = (rh.lengthDeg ?? 70) * deg;
    const cols = [cssVar('--discovery-ink', '#5b4626'), cssVar('--discovery-rhumb-half', '#4d6b3c'), cssVar('--discovery-rhumb-quarter', '#9a3b2b')];
    const step = n / 8;
    ctx.lineWidth = rh.widthPx ?? 1.6;
    for (const d of this.doc.decorations ?? []) {
      if (!d.rhumb) continue;
      const x0 = (d.at[0] + 180) * deg, y0 = (90 - d.at[1]) / 180 * H;
      for (let i = 0; i < n; i++) {
        const rank = i % step === 0 ? 0 : (i % (step / 2) === 0 ? 1 : 2);
        const a = i / n * Math.PI * 2;
        ctx.strokeStyle = cols[rank];
        ctx.globalAlpha = clamp01(rh.opacity ?? 0.45) * (rank === 0 ? 1 : 0.8);
        const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
        for (const dx of [-W, 0, W]) {
          if (Math.max(x0, x1) + dx < 0 || Math.min(x0, x1) + dx > W) continue;
          ctx.beginPath(); ctx.moveTo(x0 + dx, y0); ctx.lineTo(x1 + dx, y1); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  drawOverlay(ctx, W, H) {
    if (!this.enabled || !this.doc) return;
    if (this.fogDirty || !this.fogCanvas) {
      const t0 = performance.now();
      this._drawFog(W, H);
      this.lastFogBuild = performance.now(); this.fogMs = this.lastFogBuild - t0; // mäts för hur ofta dimman får byggas om under laddning (#5050)
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = clamp01(this.doc.fog?.opacity ?? 0.95);
    ctx.drawImage(this.fogCanvas, 0, 0, W, H);
    ctx.globalAlpha = 1;
    this._drawRhumbs(ctx, W, H);
    const deg = W / 360;
    for (const d of this.doc.decorations ?? []) {
      const img = this.images.get(d.file);
      if (!img?.complete || !img.naturalWidth) continue;
      const alpha = d.fade ? this.fades?.get(d.id) ?? 1 : 1;
      if (alpha <= 0.02) continue;
      const w = d.width * deg, h = w * img.naturalHeight / img.naturalWidth;
      const x = (d.at[0] + 180) * deg - w / 2, y = (90 - d.at[1]) / 180 * H - h / 2;
      ctx.globalAlpha = 0.92 * alpha;
      ctx.drawImage(img, x, y, w, h);
      if (x < 0) ctx.drawImage(img, x + W, y, w, h);
      if (x + w > W) ctx.drawImage(img, x - W, y, w, h);
    }
    ctx.restore();
  }
}
