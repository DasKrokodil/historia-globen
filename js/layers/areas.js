// Lagertyp "område" (beslut 2): riken vars utbredning ändras över tid.
// Varje rike har perioder (start–end) med en GeoJSON-polygon. Lagret väljer
// den period som gäller för nuvarande år och ritar den på den platta lagerbilden.
// Riken med symbol (#301) får en mässingsmedalj med symbolen på label-punkten, som religionernas ursprung (#271).
// Utzoomat på globen syns bara medaljen; vid nära zoom och i Platt vy står namnet under den. Medaljen på lagerbilden
// täcks på globen av en klickbar 3D-markör (empiremarks.js).
// Mindre trängsel (#358): vilka riken som får namn och medalj beror på zoomnivån (ui/zoomlevels.js) och rikets yta
// det året (areaKm2), och namn och medaljer som skulle täcka varandra eller de viktigaste händelserna flyttas undan
// eller döljs (_layout). Riket man följer i Fokus visas alltid.
import { t, isVisibleReview, loadEmpire } from '../model.js';
import { glyph, flag, drawFlag } from './events.js';
import { drawMedal, ORIGIN_R } from './religions.js';
import { softEdge, influenceAt, drawInfluence, traceRing, strokeEdge, covers, areaFirst, areaPattern, splitSmallParts, drawAreaDot } from './area-style.js';
import { AreaTransition, AreaViews } from './area-transition.js';
import { EmpireMarkers } from './empiremarks.js';
import { Z } from './registry.js';
import { ZOOM_LEVELS } from '../ui/zoomlevels.js';
import { ui } from '../i18n.js';
import { reportFailure, clearFailure } from '../ui/data-fel.js';
import { spanOf } from '../layer-coverage.js';
import { groupsToPrefetch } from '../area-prefetch.js';
import { isCapitalPointGroup, activeCapitalPoints, capitalPointSpan, drawRhombus, STATE_R, STATE_FLAT_MIN_PX, STATE_MIN_PX_TOUCH } from '../capital-point.js';

/**
 * Lagrets post i registret (#338): på som standard. I fokusläget syns riket man följer även om lagret är av, bara
 * det riket visas, och lagret dämpas när man följer ett krig eller en religion (#235). Rikena laddas när året närmar
 * sig deras tid (en fil per rike, R1). Rikenas symboler (#301) är klickbara 3D-medaljer (empiremarks.js) som öppnar
 * faktarutan. Med Lugn rörelse (#246) stängs övergångarna (#78) av.
 */
export function entry({ globe, data, labelsEl, refreshSoon, showEmpireFacts }) {
  const layer = new AreasLayer();
  layer.setPoints(data.empireGroups); // försvunna länder utan gräns, som en punkt (#72)
  layer.setCapitals(data.empireGroups); // huvudstäder med årsspann (#474), syns när man följer ett rike
  layer.setStatePoints(data.empireGroups); // stater utan känd gräns, som en romb på huvudstaden (#2930)
  // Flagga som gäller året i empires/index.json går före rikets symbol. Saknas belagd flagga används symbolen,
  // även för ett rike i gruppen med egen faktaruta (Bysantinska riket).
  const empireById = new Map(data.empireGroups.map(g => [g.id, g]));
  // Nutida stat (modernState, #1193): flaggan bara vid nära zoom (near) eller när man följer landet; annars namnet som
  // för riken utan symbol. Faktarutan och Fokus läser flaggorna själva och visar dem alltid.
  // Område som inte är en stat (#1300): eget mönster under rikena och ingen medalj, flagga eller huvudstad
  layer.areaKindOf = polity => empireById.get(polity.group)?.areaKind ?? null;
  layer.markOf = (polity, year, near = true) => {
    const g = empireById.get(polity.group);
    if (g?.areaKind) return null; // ingen medalj eller flagga för ett område som inte är en stat (punkt 5)
    const own = g?.polityFacts?.[polity.id];
    if (g?.modernState && !near && layer.onlyGroup !== g.id) return null;
    const currentFlag = (own?.flags ?? g?.flags ?? []).find(f => year >= f.from && year <= f.to);
    // flagKind (#1148): flagga, symbol eller modern återgivning; utan fältet är det en flagga
    if (currentFlag) return { symbol: currentFlag.file, kind: 'flag', flagKind: currentFlag.kind ?? 'flag', color: polity.color, name: t(polity.name), group: g.id, own: !!own?.facts };
    const symbol = own?.symbol ?? g?.symbol;
    return symbol ? { symbol, kind: 'symbol', color: polity.color, name: t(polity.name), group: g.id, own: !!own?.facts } : null;
  };
  layer.onGlyph = refreshSoon;
  const marks = new EmpireMarkers(globe, labelsEl);
  marks.onPick = m => showEmpireFacts(m.group, m.own ? m.polity : null);
  // Rikena laddas när året närmar sig deras tid. När filen har kommit ritas allt om, men högst en gång per
  // bildruta: vid ett långt hopp (till exempel till andra världskriget) kommer över hundra filer nästan samtidigt,
  // och en hel omritning per fil låste sidan i över 20 sekunder utan grafikkort (#692).
  const loads = new Set();
  // Förhämtningens marginal (#4246): runt året hämtas bara rikesgrupper vars tid ligger inom PREFETCH_PAD år (js/area-prefetch.js), så att ett hopp (en
  // lektion, ett tema, en sökträff) inte hämtar hundratals filer på en gång (Andra världskriget: 274 filer med ±100 år, 156 med ±25).
  // Under uppspelning är marginalen längre, PLAY_PAD (högsta hastighet 100 år/s), så att filerna hinner komma före året: de hämtas
  // då steg för steg med tiden, bara de som året närmar sig.
  // Ett rike som inte går att läsa in försöks inte om av sig självt vid varje omritning (det gav femton felrader i konsolen, #5050, F-13):
  // besökaren får ett synligt besked med Försök igen, och raden försvinner när riket har kommit
  const loadGroup = g => loadEmpire(g).then(ps => { clearFailure(`rike:${g.id}`); layer.add(ps); refreshSoon(); }).catch(err => {
    console.error(err);
    reportFailure(`rike:${g.id}`, ui('fel.empire', { name: t(g.name) }), () => loadGroup(g));
  });
  const ensure = (year, playing = false) => {
    if (!layer.enabled) return;
    for (const g of groupsToPrefetch(data.empireGroups, year, playing)) {
      if (loads.has(g.id)) continue;
      loads.add(g.id);
      loadGroup(g);
    }
  };
  // Minnet mellan omritningar (förra året, förra listan, övergången #78) ligger per vy (#3484): vanliga vyn och den andra tiden i
  // jämförelsen får inte blandas (area-transition.js, AreaViews). Utan jämförelse finns bara vanliga vyn.
  const views = new AreaViews(layer.transition);
  return {
    id: 'areas', name: ui('layer.areas'), group: 'power', menu: { on: true }, layer, z: Z.areas,
    fade: { own: focus => focus.type === 'empire' },
    // Rikenas kartnyckel behövs när man följer ett rike, inte på startsidan där Riken är på som standard (#427).
    // Själva listan öppnas på begäran från Lager (#437), så den täcker aldrig startskärmen.
    legend: s => ({ areas: s.focus?.type === 'empire', empires: s.layers.areas ? layer.legendItems(data.empireGroups) : [] }),
    enabled: s => s.focus?.type === 'empire' || s.layers.areas,
    apply: s => {
      layer.onlyGroup = s.focus?.type === 'empire' ? s.focus.id : null;
      layer.transition.calm = s.calm;
    },
    update: s => {
      layer.labelScale = marks.scale = s.labels.scale;
      layer.labelAlpha = s.labels.alpha;
      layer.showNames = s.labels.empireNames;
      layer.modernFlags = s.labels.modernFlags ?? true;
      layer.factsGroup = s.factsGroup ?? null; // rikets faktaruta är öppen (#3076): dess huvudstad visas
      ensure(s.areaYear, s.playing); // i ett tidsintervall slutåret (#756)
      if (s.areaView) layer.setView(s.areaView); // den andra tiden i jämförelsen (#3484): zoomnivån nu, utan huvudtidens händelser; huvudtiden sätter sin vy i render.js efter sin update
      const out = views.update(layer, s.view, { year: s.areaYear, playing: s.playing });
      // layer.transition och layer.active är nu vyns egna tills nästa update: den andra tiden ritas direkt efter sin update (render.js)
      // och huvudtiden uppdateras sist, så att den ritar och ger animating()
      return out;
    },
    // Rikena finns från det tidigaste rikets början till det senaste slutet i empires/index.json (#1960)
    coverage: s => ({ year: s.areaYear ?? s.wholeYear, span: spanOf(data.empireGroups) }),
    markers: s => marks.update(layer.marks(), layer.enabled && !s.faded.has('areas')),
    frame: () => marks.frame(),
    animating: () => layer.animating,
    drawOverlay: (ctx, W, H, view) => layer.drawOverlay(ctx, W, H, view),
  };
}

// Platt karta (#2572): namnen och medaljerna räknas i skärmpixlar i stället för att växa med kartan.
/** Medaljens (och stjärnans, huvudstadens) största radie i skärmpixlar i Platt karta. */
const FLAT_MEDAL_PX = 14;
/** Rikesnamnens storlek i skärmpixlar i Platt karta: efter rikets yta det året (areaKm2), från NAME_MIN_PX till NAME_MAX_PX. */
const NAME_MIN_PX = 10, NAME_MAX_PX = 20;
/** Gränslinjernas största tjocklek i Platt kartas skarpa karta, i skärmpixlar per grundmåttsenhet (gränsen blir högst cirka 2,6 px). */
const FLAT_LINE = 1.6;
/** Den mjuka kantens bredd i skärmpixlar per grundmåttsenhet (#3027): yttersta bandet (14 enheter) blir högst cirka 7 px, varav hälften syns inåt. */
const SOFT_EDGE_PX = 0.5;

/** Namnets storlek i skärmpixlar för ett rike med ytan area (km²) i Platt karta: 11 px vid 10 000 km², +3 px per tiopotens. */
export function flatNamePx(area) {
  const px = 11 + 3 * Math.log10(Math.max(1, area) / 1e4);
  return Math.round(Math.min(NAME_MAX_PX, Math.max(NAME_MIN_PX + 1, px)) * 2) / 2;
}

export class AreasLayer {
  constructor(polities = []) {
    this.polities = polities;
    this.enabled = true;
    this.active = []; // [{ polity, period }]
    this.highlight = null; // grupp-id från rikesförklaringen (#437)
    this.labelAlpha = 1; // och hur synliga de är (tonas ut vid kraftig zoom)
    this.labelScale = 1; // namnens storlek relativt grundstorleken (1 = som på platta bilden)
    this.markOf = () => null; // rikets markör: (polity, year) → { symbol, kind, color, name, group } eller null
    this.year = 0;
    this.showNames = true; // namnen under symbolerna (false utzoomat på globen, #301)
    this.modernFlags = true; // nutida staters flaggor (false utzoomat, #1193)
    this.onGlyph = () => {}; // anropas när en symbol har laddats, så att lagerbilden ritas om
    this.transition = new AreaTransition(); // mjuk övergång när ett område byter period (#78)
    // Zoomnivån och platserna som ska hållas fria (#358), sätts med setView(). Utan setView gäller nivån
    // "hela världen", till exempel för en fysisk glob.
    this.view = { level: 0, pxPerImg: 0.3, minMedalPx: 0, keepouts: [] };
    this._rev = 0; this._lay = null;
  }

  /**
   * Zoomnivån och det som ska hållas fritt (#358): level = nivå i ZOOM_LEVELS, pxPerImg = skärmpixlar per bildpunkt
   * (4096 i bredd), minMedalPx = 3D-medaljens minsta storlek på skärmen (på globen, 0 i Platt vy) och
   * keepouts = händelser som alltid har företräde, med plats för etiketten (eventKeepouts i ui/zoomlevels.js), och
   * markers = alla händelsemarkörer som syns ({ lon, lat, r } med r i skärmpixlar), som huvudstädernas namn viker för (#616).
   */
  setView(view) {
    this.view = { ...this.view, ...view };
    this._rev++;
  }

  /** Pågår en övergång? Då behöver lagerbilden ritas om varje bildruta tills den är klar. */
  get animating() { return this.transition.running; }

  /** Symbolens bild (img/icons/<symbol>.svg) när den har laddats, annars null. */
  _glyph(name) {
    if (!/^[\w-]+$/.test(name ?? '')) return null;
    const gl = glyph(name);
    if (!gl.ready && !gl._areas) { gl._areas = true; gl.waiting.push(() => this.onGlyph()); }
    return gl.ready ? gl.img : null;
  }

  _flag(name) {
    if (!/^[\w-]+$/.test(name ?? '')) return null;
    const fl = flag(name);
    if (!fl.ready && !fl._areas) { fl._areas = true; fl.waiting.push(() => this.onGlyph()); }
    return fl.ready ? fl.img : null;
  }

  /**
   * Symbolerna som syns det här året (#301), en per rike med symbol, på rikets label-punkt:
   * [{ key, symbol, color, name, lon, lat, group, polity }] (för 3D-markörerna).
   */
  marks() {
    const out = [], L = this._layout();
    for (const { polity, period } of this.active) {
      const d = L.get(akey(polity, period));
      // På label-punkten, eller strax bredvid om den platsen var upptagen (_layout)
      if (d?.medal) out.push({ key: polity.id, ...d.medal, polity, area: period.areaKm2 ?? 0, lon: d.px / 2048 * 360 - 180, lat: 90 - d.py / 1024 * 180 });
    }
    // Stater utan känd gräns (#2930): en klickbar romb på huvudstaden. Den går före medaljerna när två markörer möts på skärmen
    // (area: Infinity), eftersom den inte kan flyttas och staten inte syns på något annat sätt
    for (const { g } of this._lay.states ?? []) {
      const [lon, lat] = g.capitalPoint.point.coordinates;
      out.push({ key: 'cp:' + g.id, kind: 'state', symbol: '', color: g.color, name: t(g.name), span: capitalPointSpan(g.capitalPoint),
        group: g.id, polity: null, own: false, area: Infinity, lon, lat });
    }
    return out;
  }

  /** Rikesnamnen och medaljerna som syns, som { lon, lat, hw, hh } (mitt och halv storlek i grundmått, 2048 i
   *  bredd), så att händelseetiketterna kan hålla sig borta från dem (empireBlocks i ui/zoomlevels.js, #358). */
  placedBoxes() {
    this._layout();
    return this._lay.placed.map(b => ({ lon: (b.x0 + b.x1) / 2 / 2048 * 360 - 180, lat: 90 - (b.y0 + b.y1) / 2 / 1024 * 180,
      hw: (b.x1 - b.x0) / 2, hh: (b.y1 - b.y0) / 2 }));
  }

  /**
   * Var namn, medaljer och stjärnor står det här året (#358), i bildens grundmått (2048 × 1024, k = 1).
   * Rikena går i tur och ordning efter prioritet: riket man följer i Fokus först, sedan efter yta (areaKm2, störst
   * först). Nivån bestämmer hur många som får plats (ZOOM_LEVELS[level].names). Ett namn eller en medalj som
   * skulle täcka något som redan står där (ett större rike, de viktigaste händelsernas markörer, eller den valda
   * händelsen och Samtidigt-kortets händelser med sina etiketter, view.keepouts) flyttas uppåt eller nedåt med ett streck, eller döljs. Övriga händelseetiketter
   * viker i stället för rikena (placedBoxes). Samma princip som etiketterna (placeLabels i ui/clusters.js):
   * en gemensam lista med upptagna rutor. Returnerar Map från akey (och 'pt:' + grupp för försvunna länder, 'sp:' + rike för små stater som punkt, #722) till
   * { px, py, medal, star, name, x, y, lead }. Räknas om bara när året, nivån eller storleken har ändrats.
   */
  _layout() {
    const v = this.view;
    const key = `${this._rev}|${this.labelScale}|${this.showNames}|${this.modernFlags}|${this.onlyGroup}`; // view ändras bara med _rev
    if (this._lay?.key === key) return this._lay.map;
    const map = new Map();
    const X = lon => (lon + 180) / 360 * 2048, Y = lat => (90 - lat) / 180 * 1024;
    const unit = Math.max(0.05, 2 * v.pxPerImg); // skärmpixlar per grundmåttsenhet
    // Platt karta (#2572): medaljerna inte större än FLAT_MEDAL_PX på skärmen, namnen efter rikets yta i skärmpixlar, och en
    // grundmåttsenhet i öst–väst är kx gånger så bred som i nord–syd (#2573). På globen är allt som förut.
    const flat = !!v.flat, kx = flat ? (v.kx || 1) : 1;
    const sc = flat ? Math.min(this.labelScale, FLAT_MEDAL_PX / (ORIGIN_R * unit)) : this.labelScale, size = 16 * sc, R = ORIGIN_R * sc;
    const mw = (text, f) => measure(text, f) / kx; // textens bredd i grundmått
    const Rm = Math.max(R * 1.15, (v.minMedalPx || 0) / 2 / unit); // medaljen som den syns (3D-medaljen kan vara större)
    const font = `italic ${size}px "IM Fell English", Georgia, serif`;
    const used = [], placed = [];
    const free = b => !used.some(u => overlaps(u, b));
    const take = b => { used.push(b); placed.push(b); };
    // Händelserna som har företräde, med etikett när w > 0 (skärmpixlar räknas om till grundmått)
    for (const o of v.keepouts ?? []) {
      const x = X(o.lon), y = Y(o.lat), r = o.r / unit, off = Math.max(14, o.r + 3) / unit;
      used.push(sq(x, y, r));
      if (o.w) used.push({ x0: x - o.w / 2 / unit, x1: x + o.w / 2 / unit, y0: y - off - o.h / unit, y1: y - off });
    }
    const keep = !!this.onlyGroup; // fokusläge för ett rike: allt som syns hör till riket och visas alltid
    // Små stater (#722, polity.point): punkten står alltid på label-punkten och tas först, så att namnen viker för den
    const DOT = 3.5 * sc;
    const dots = this.active.filter(a => a.polity.point && a.period.label).map(({ polity, period }) => {
      const x = X(period.label[0]), y = Y(period.label[1]);
      take(sq(x, y, DOT * 1.6));
      return { polity, x, y };
    });
    // Stater utan känd gräns (#2930, capitalPoint): romben står alltid på huvudstaden och tas före alla namn, så att den aldrig
    // döljs av ett rikesnamn eller flyttas bort från staden. Namnet kommer efter rikenas namn (nedan), när det finns plats
    // I Platt karta har romben ett golv i skärmpixlar (STATE_FLAT_MIN_PX), så att den syns på hela världen
    const RH = flat ? Math.max(STATE_R * sc, STATE_FLAT_MIN_PX / unit) : STATE_R * sc;
    const states = (this.activeStates ?? []).map(g => {
      const [lon, lat] = g.capitalPoint.point.coordinates;
      const x = X(lon), y = Y(lat);
      take({ x0: x - RH / kx, x1: x + RH / kx, y0: y - RH, y1: y + RH });
      return { g, x, y, r: RH, named: false, left: false };
    });
    // label: null (#1189): ingen medalj och inget namn de åren, bara området
    // Riken får namnplats före områden som inte är en stat (#1300)
    const isArea = a => (this.areaKindOf?.(a.polity) ? 1 : 0);
    const cands = this.active.filter(a => !a.polity.point && a.period.label).map(a => ({ ...a, area: a.period.areaKm2 ?? 0 }))
      .sort((a, b) => isArea(a) - isArea(b) || b.area - a.area);
    const limit = keep ? Infinity : (ZOOM_LEVELS[v.level] ?? ZOOM_LEVELS[0]).names;
    const offsets = [-1.05, 1.15, -2.2, 2.3, -3.35, 3.45];
    cands.forEach(({ polity, period }, rank) => {
      if (rank >= limit) return; // för litet för den här zoomnivån: bara området syns
      const px = X(period.label[0]), py = Y(period.label[1]);
      const name = t(polity.name);
      let w = mw(name, font), nsize = size;
      if (flat) {
        // Platt karta (#2572): namnets storlek efter rikets yta, i skärmpixlar. Är namnet bredare än riket blir det mindre, ner till
        // NAME_MIN_PX; ryms det ändå inte syns bara medaljen eller området (i Fokus står namnet alltid)
        const b = bbox(period), bw = (X(b.maxLon) - X(b.minLon)) * unit * kx;
        let fs = flatNamePx(period.areaKm2 ?? 0), tw = measure(name, nameFont(fs));
        if (tw > bw * 0.95) { fs = Math.max(NAME_MIN_PX, Math.floor(fs * bw * 0.95 / tw * 2) / 2); tw = measure(name, nameFont(fs)); }
        nsize = fs / unit; w = tw / (unit * kx);
        if (tw > bw * 0.95 && !keep) w = Infinity;
      }
      const sym = this.markOf(polity, this.year, this.modernFlags);
      const d = { px, py, medal: null, star: false, name: null, x: px, y: py, lead: null, fs: nsize };
      if (sym) {
        // Medaljen står på label-punkten. Är platsen upptagen flyttas den lite inom området (rutan runt det); ryms den
        // inte alls syns bara området. Namnet står under medaljen (eller ovanför); ryms det inte syns bara medaljen.
        // På globen har 3D-medaljen samma storlek överallt, men bilden pressas ihop mot polerna: rutan blir bredare där.
        const rx = v.minMedalPx ? Rm / Math.max(0.3, Math.cos(period.label[1] * Math.PI / 180)) : Rm / kx;
        // En flyttad medalj ska stå på rikets egen yta, inte bara inom ytterrutan: Danmark–Norges ruta spänner över Grönland, Island
        // och Norge, och en flagga i havet väster om Norge såg ut att höra till England som har sitt namn där (covers).
        const b = bbox(period);
        const spot = [[0, 0], [0, -2.2], [0, 2.2], [-2.2, 0], [2.2, 0], [-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2],
          [-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6], [0, -3.3], [0, 3.3], [-3.3, 0], [3.3, 0]] // de sista prövas när ytan är smal
          .map(([dx, dy]) => [px + dx * rx, py + dy * Rm])
          .find(([x, y], i) => (keep && i === 0) || (free({ x0: x - rx, x1: x + rx, y0: y - Rm, y1: y + Rm }) &&
            (i === 0 || (x > X(b.minLon) + rx && x < X(b.maxLon) - rx && y > Y(b.maxLat) + Rm && y < Y(b.minLat) - Rm
              && covers(period.geometry, x / 2048 * 360 - 180, 90 - y / 1024 * 180)))));
        if (!spot) return;
        const [mx, my] = spot;
        take({ x0: mx - rx, x1: mx + rx, y0: my - Rm, y1: my + Rm });
        Object.assign(d, { px: mx, py: my, x: mx, medal: sym });
        if (this.showNames && w < Infinity) {
          // Namnet under medaljen, eller ovanför om det är upptaget under
          const gap = Math.max(R * 1.25, Rm) + nsize * 0.6;
          const ny = [my + gap, my - gap].find((y, i) => (keep && i === 0) || free(box(mx, y, w, nsize)));
          if (ny != null) { take(box(mx, ny, w, nsize)); Object.assign(d, { name, y: ny }); }
        }
        map.set(akey(polity, period), d);
        return;
      }
      let y0 = py;
      if (w === Infinity && !period.homeland) return; // Platt karta: namnet är bredare än riket, bara området syns (#2572)
      if (period.homeland) {
        // Huvudland (#74): stjärnan i moderlandet och namnet strax ovanför eller under
        const sb = sq(px, py, 7 * sc);
        if (!keep && !free(sb)) return;
        take(sb); d.star = true;
      } else {
        // Ryms namnet inte i området skrivs det ovanför, med ett streck ner, så att området syns
        const b = bbox(period);
        const bw = X(b.maxLon) - X(b.minLon), bh = Y(b.minLat) - Y(b.maxLat);
        // I Platt karta (#2572) står namnet i stället i riket, eftersom det redan är så litet att det ryms i bredd
        if (!flat && (w > bw * 0.9 || bh < size * 2.5)) {
          const top = Y(b.maxLat);
          y0 = top - size * 1.6;
          d.lead = [px, top - 2, px, y0 + size * 0.6];
        }
        const nb = box(px, y0, w, nsize);
        if (keep || free(nb)) {
          take(nb); Object.assign(d, { name, y: y0 });
          map.set(akey(polity, period), d);
          return;
        }
        d.lead = null;
      }
      // Platsen är upptagen: namnet flyttas uppåt eller nedåt, med ett streck till label-punkten. I Platt karta (#2572) bara ett
      // steg, så att namnet inte hamnar över ett annat rike
      const dy = w < Infinity ? (flat ? offsets.slice(0, 2) : offsets).find(o => free(box(px, y0 + o * nsize, w, nsize))) : null;
      if (dy == null) { if (d.star) map.set(akey(polity, period), d); return; }
      const y = y0 + dy * nsize;
      take(box(px, y, w, nsize));
      if (Math.abs(dy) > 1.2 || !d.star) d.lead = [px, py + Math.sign(dy) * (d.star ? 8 * sc : 2), px, y - Math.sign(dy) * nsize * 0.55];
      Object.assign(d, { name, y });
      map.set(akey(polity, period), d);
    });
    // Försvunna länder utan gräns (#72) sist: de har ingen yta och syns när det finns plats
    for (const g of this.activePoints ?? []) {
      const [lon, lat] = g.vanished.point.coordinates;
      const x = X(lon), y = Y(lat), r = 5 * sc, w = mw(t(g.name), font);
      const b = { x0: x - r * 1.9 / kx, x1: x + r * 2.8 / kx + w, y0: y - size * 0.55, y1: y + size * 0.55 };
      if (!keep && (v.level < ZOOM_LEVELS.length - 1 || !free(b))) continue;
      take(b); map.set('pt:' + g.id, true);
    }
    // Små staters namn (#722) till höger om punkten, annars till vänster, från zoomnivån världsdel och när det finns
    // plats (alltid i Fokus). Namnet får inte gå över kartans kant vid 180° (Tuvalu), där bilden tar slut
    for (const { polity, x, y } of dots) {
      const w = mw(t(polity.name), font), g = DOT * 2.4 / kx;
      const right = { x0: x + g, x1: x + g + w, y0: y - size * 0.55, y1: y + size * 0.55 };
      const left = { x0: x - g - w, x1: x - g, y0: right.y0, y1: right.y1 };
      const fits = b => b.x0 >= 0 && b.x1 <= 2048;
      const nb = [right, left].filter(fits).find(b => keep || (v.level >= 1 && free(b)));
      if (nb) take(nb);
      map.set('sp:' + polity.id, { x, y, r: DOT, named: !!nb, left: nb === left });
    }
    // Staternas namn (#2930) som de små staternas: till höger om romben, annars till vänster, från zoomnivån Världsdel och när
    // det finns plats (alltid i Fokus). Utzoomat syns bara romben
    // På globen ligger 3D-romben (24–36 px) över lagerbildens, så namnet står minst en halv markör plus lite luft från mitten (#2982:
    // "Jolof" hamnade under markören). I Platt karta finns ingen 3D-markör
    const markGap = v.minMedalPx ? (STATE_MIN_PX_TOUCH / 2 + 4) / unit : 0;
    for (const st of states) {
      st.gap = Math.max(st.r * 1.6, markGap);
      const w = mw(t(st.g.name), font), g = st.gap / kx;
      const right = { x0: st.x + g, x1: st.x + g + w, y0: st.y - size * 0.55, y1: st.y + size * 0.55 };
      const left = { x0: st.x - g - w, x1: st.x - g, y0: right.y0, y1: right.y1 };
      const nb = [right, left].filter(b => b.x0 >= 0 && b.x1 <= 2048).find(b => keep || (v.level >= 1 && free(b)));
      if (nb) { take(nb); st.named = true; st.left = nb === left; }
    }
    // Huvudstäder (#474, #616): fyrkanten står alltid på stadens plats, och namnet står till höger om den. Ligger en
    // händelsemarkör, en etikett eller ett rikesnamn där flyttas namnet till vänster, ovanför eller under. Är alla
    // sidor upptagna står det till höger som förut. Markörerna (view.markers) är alla händelser som syns, med sin
    // storlek på skärmen, eftersom en huvudstad ofta har en händelse på samma plats.
    const capFont = `italic ${12 * sc}px "IM Fell English", Georgia, serif`, cs = 12 * sc, cr = 3.6 * sc;
    const marks = (v.markers ?? []).map(m => sq(X(m.lon), Y(m.lat), m.r / unit));
    const capFree = b => free(b) && !marks.some(u => overlaps(u, b));
    const caps = (this.activeCapitals ?? []).map(c => {
      const x = X(c.at[0]), y = Y(c.at[1]), name = t(c.name), w = mw(name, capFont);
      // Sidorna i tur och ordning (höger, vänster, ovanför, under), först tätt intill fyrkanten och sedan längre ut,
      // så att namnet hamnar strax bortom en markör som ligger på staden
      const at = g => [
        { align: 'left', x: x + cr * 2 + g, y, b: { x0: x + cr * 2 + g, x1: x + cr * 2 + g + w, y0: y - cs * 0.55, y1: y + cs * 0.55 } },
        { align: 'right', x: x - cr * 2 - g, y, b: { x0: x - cr * 2 - g - w, x1: x - cr * 2 - g, y0: y - cs * 0.55, y1: y + cs * 0.55 } },
        { align: 'center', x, y: y - cr - cs * 0.7 - g, b: box(x, y - cr - cs * 0.7 - g, w, cs) },
        { align: 'center', x, y: y + cr + cs * 0.7 + g, b: box(x, y + cr + cs * 0.7 + g, w, cs) },
      ];
      let side = null;
      for (let i = 0; i <= 8 && !side; i++) side = at(i * cs * 0.5).find(o => capFree(o.b));
      side ??= at(0)[0];
      take(sq(x, y, cr)); take(side.b);
      return { name, sq: [x, y], ...side };
    });
    this._lay = { key, map, placed, caps, sc, states };
    return map;
  }

  /** Rikena laddas ett i taget (en fil per rike) och läggs till när de har kommit. */
  add(polities) {
    for (const p of polities) if (!this.polities.includes(p)) this.polities.push(p);
  }

  /** Försvunna länder utan gräns i Cliopatria (#72), till exempel Neutrala Moresnet: grupper med vanished.point.
   *  De ritas som en punkt med namn under de år landet fanns enligt källorna (vanished.founded–dissolved). */
  setPoints(groups) {
    this.points = groups.filter(g => g.vanished?.point);
  }

  /** Stater utan känd gräns (#2930): grupper utan fil med capitalPoint. De ritas som en romb på huvudstaden under de år staten
   *  fanns enligt källorna (capitalPoint.founded–dissolved). */
  setStatePoints(groups) {
    this.statePoints = groups.filter(isCapitalPointGroup);
  }

  /** Huvudstäder (#474): capitals i varje grupp i empires/index.json, med årsspann (from/to, annars gruppens).
   *  De visas bara för riket man följer i Fokus (onlyGroup) eller vars faktaruta är öppen (factsGroup, #3076), så att kartan inte blir plottrig. */
  setCapitals(groups) {
    this.capitals = new Map(groups.filter(g => g.capitals?.length).map(g => [g.id, g]));
  }

  /** Aktiva rikesgrupper för teckenförklaringen (#437), med kolonialvälden först i UI:t. */
  legendItems(groups) {
    const activeIds = new Set(this.active.map(({ polity }) => polity.group));
    for (const group of this.activePoints ?? []) activeIds.add(group.id);
    for (const group of this.activeStates ?? []) activeIds.add(group.id); // stater utan känd gräns (#2930)
    return groups.filter(group => activeIds.has(group.id)).map(group => ({
      group,
      // Moderlandet är uttryckligt i den aktiva kartperioden (#74), inte en historisk gissning.
      colonial: this.active.some(({ polity, period }) => polity.group === group.id && !!period.homeland),
    }));
  }

  /** Returnerar de riken som finns just det här året. */
  update({ year, smooth = false, prev = this.active }) { // prev: förra listan i den här vyn (jämförelsen håller en per vy, #3484)
    this.year = year;
    this.active = [];
    this.activePoints = [];
    this.activeStates = [];
    this.influence = [];
    this._rev++;
    if (!this.enabled) { this.transition.track(prev, this.active, year, false); return this.active; }
    this.activePoints = (this.points ?? []).filter(g => (!this.onlyGroup || g.id === this.onlyGroup)
      && isVisibleReview(g.vanished.review) && year >= g.vanished.founded && year <= g.vanished.dissolved);
    // Stater utan känd gräns (#2930): de exakta åren founded–dissolved, utan mjuk övergång (det finns ingen gräns som ändras)
    this.activeStates = activeCapitalPoints(this.statePoints, year, this.onlyGroup);
    for (const polity of this.polities) {
      if (!isVisibleReview(polity.review)) continue;
      if (this.onlyGroup && polity.group !== this.onlyGroup) continue; // fokusläge för ett rike
      const period = polity.periods.find(p => year >= p.start && year <= p.end);
      if (period) this.active.push({ polity, period });
    }
    this.influence = influenceAt(this.active, year); // lydriken och vasaller (#75)
    // Huvudstaden det här året (#474): bara för riket man följer, och bara när en del av riket syns på kartan
    // (en huvudstad som hör till en viss del, polity, bara när den delen syns)
    // (#3076): också för riket vars faktaruta är öppen (factsGroup), när riket syns på kartan
    const capGroup = this.onlyGroup ?? this.factsGroup ?? null;
    const g = capGroup && this.capitals?.get(capGroup);
    const shown = new Set(this.active.filter(({ polity }) => polity.group === capGroup).map(({ polity }) => polity.id));
    this.activeCapitals = g && shown.size ? g.capitals.filter(c => isVisibleReview(c.review)
      && year >= (c.from ?? g.from) && year <= (c.to ?? g.to) && (!c.polity || shown.has(c.polity))) : [];
    this._rev++; // namnens platser räknas om (#358)
    this.transition.track(prev, this.active, year, smooth);
    return this.active;
  }

  /**
   * view.unit (#2572): Platt kartas skarpa karta, där W × H är hela världen i skärmens upplösning (unit = bildpunkter per
   * skärmpixel). Gränslinjerna får då ett tak i skärmpixlar (FLAT_LINE), och i öst–väst kan skalan vara en annan än i nord–syd (kx).
   */
  drawOverlay(ctx, W, H, view = null) {
    const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H;
    const k = W / 2048; // linjer och text ritas lika stora oavsett bildens upplösning
    const ky = H / 1024; // nord–syd: samma som k utom i Platt kartas skarpa karta vid inzoomning (#2573)
    const kl = view?.unit ? Math.min(k, FLAT_LINE * view.unit) : k; // linjernas och mönstrens skala
    // Mjuka kanter (osäker gräns, #3027) ska inte växa med zoomen: i det skarpa utsnittet på globen och i Platt kartas skarpa karta får de
    // en största bredd i skärmpixlar (bildpunkter per skärmpixel: view.px respektive view.unit)
    const klSoft = Math.min(kl, SOFT_EDGE_PX * (view?.px ?? view?.unit ?? Infinity));
    ctx.save();
    ctx.lineJoin = 'round';
    // Under en övergång (#78) ritas gamla och nya läget, var och en med sin alpha; annars är alpha 1
    // Områden som inte är en stat (#1300) först, så att rikena ritas ovanpå dem
    const items = areaFirst(this.transition.items(this.active), p => this.areaKindOf?.(p));
    for (const { polity, period, alpha: transitionAlpha } of items) {
      const alpha = transitionAlpha * (!this.highlight || polity.group === this.highlight ? 1 : 0.25);
      ctx.beginPath();
      // Område som inte är en stat: delar under cirka 1 000 km² ritas som punkter, resten som yta (#2994, punkt 8)
      const small = this.areaKindOf?.(polity) ? splitSmallParts(period.geometry) : null;
      const shape = small ? small.rest : period.geometry;
      if (shape) for (const rings of polygons(shape)) {
        for (const ring of rings) traceRing(ctx, ring, X, Y); // också över datumlinjen (#1097)
      }
      if (small) { // område som inte är en stat (#1300): svag fyllning, ringmönster och tunn kant
        if (shape) {
          ctx.fillStyle = hexA(polity.color, 0.12 * alpha);
          ctx.fill('evenodd');
          ctx.globalAlpha = alpha; ctx.fillStyle = areaPattern(ctx, polity.color, kl); ctx.fill('evenodd'); ctx.globalAlpha = 1;
          ctx.strokeStyle = hexA(polity.color, 0.7 * alpha);
          ctx.lineWidth = 1.1 * kl;
          strokeEdge(ctx, shape, X, Y);
        }
        ctx.globalAlpha = alpha;
        for (const [lon, lat] of small.dots) drawAreaDot(ctx, X(lon), Y(lat), 3.2 * kl, polity.color, kl);
        ctx.globalAlpha = 1;
        continue;
      }
      if (polity.uncertainBorder) { // osäker gräns: mjuk kant (#73)
        ctx.globalAlpha = alpha; softEdge(ctx, polity.color, klSoft, () => strokeEdge(ctx, period.geometry, X, Y)); ctx.globalAlpha = 1; continue;
      }
      ctx.fillStyle = hexA(polity.color, 0.32 * alpha);
      ctx.fill('evenodd');
      ctx.strokeStyle = hexA(polity.color, 0.95 * alpha);
      ctx.lineWidth = 1.6 * kl;
      strokeEdge(ctx, period.geometry, X, Y); // utan sömmen vid datumlinjen (#1227)
    }
    // Inflytandet (#75) ovanpå: glesa prickar, så att ett lydrike som själv är ett rike på kartan syns igenom
    const influence = this.influence ?? [];
    ctx.globalAlpha = this.highlight ? 0.25 : 1;
    drawInfluence(ctx, influence, X, Y, kl);
    // Den valda gruppens lydriken och vasaller ska vara lika tydliga som dess egna områden.
    if (this.highlight) {
      ctx.globalAlpha = 1;
      drawInfluence(ctx, influence.filter(({ polity }) => polity.group === this.highlight), X, Y, kl);
    }
    ctx.globalAlpha = 1;
    // Huvudlandet i ett utspritt välde (#74): samma färg men tätare fyllning och en kraftig kant
    // med mörk kontur, så att moderlandet syns bland kolonierna. Vilken del det är står i datan (period.homeland).
    for (const { polity, period, alpha: transitionAlpha } of items) {
      const alpha = transitionAlpha * (!this.highlight || polity.group === this.highlight ? 1 : 0.25);
      if (!period.homeland) continue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (const rings of polygons(period.homeland)) {
        for (const ring of rings) traceRing(ctx, ring, X, Y); // också över datumlinjen (#1097)
      }
      ctx.fillStyle = hexA(polity.color, 0.4);
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(16,22,30,0.85)';
      ctx.lineWidth = 5 * kl;
      strokeEdge(ctx, period.homeland, X, Y);
      ctx.strokeStyle = polity.color;
      ctx.lineWidth = 2.6 * kl;
      strokeEdge(ctx, period.homeland, X, Y);
    }
    ctx.globalAlpha = 1;
    // Namnen och medaljerna sist, så att de hamnar ovanpå alla områden. Vilka som syns och var namnen står
    // bestäms av _layout() (#358) i bildens grundmått (2048 i bredd) och skalas här med k.
    // Text och medaljer räknas i nord–sydskalan ky, så att de inte pressas ihop när öst–väst är smalare (#2573). I Platt karta är
    // namnens storlek olika för olika riken (d.fs, #2572) och medaljerna kan vara mindre än labelScale (sc från _layout)
    const L = this._layout();
    const sc = this._lay.sc ?? this.labelScale;
    const size = 16 * ky * sc;
    const font = px => { ctx.font = nameFont(px); };
    font(size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const R = ORIGIN_R * ky * sc;
    const lead = ([x1, y1, x2, y2], fs = size) => {
      ctx.strokeStyle = 'rgba(246,231,196,0.8)';
      ctx.lineWidth = 1.2 * fs / 16;
      ctx.beginPath(); ctx.moveTo(x1 * k, y1 * ky); ctx.lineTo(x2 * k, y2 * ky); ctx.stroke();
    };
    const write = (name, x, y, fs = size) => {
      ctx.lineWidth = 3.5 * fs / 16;
      ctx.strokeStyle = 'rgba(16,22,30,0.8)';
      ctx.strokeText(name, x * k, y * ky);
      ctx.fillStyle = '#f6e7c4';
      ctx.fillText(name, x * k, y * ky);
    };
    // Bara det läge (period) som gäller nu får namn; ett område som tonas ut (#78) visar bara gränsen
    for (const { polity, period, alpha: transitionAlpha } of items) {
      const alpha = transitionAlpha * (!this.highlight || polity.group === this.highlight ? 1 : 0.25);
      const d = L.get(akey(polity, period));
      if (!d) continue;
      ctx.globalAlpha = alpha;
      // Rike med symbol (#301): medaljen på label-punkten
      if (d.medal?.kind === 'flag') drawFlag(ctx, d.px * k, d.py * ky, R, this._flag(d.medal.symbol), d.medal.symbol, d.medal.flagKind);
      else if (d.medal) drawMedal(ctx, d.px * k, d.py * ky, R, polity.color, this._glyph(d.medal.symbol));
      // Huvudland (#74) utan symbol: mässingsstjärnan i moderlandet
      if (d.star) star(ctx, d.px * k, d.py * ky, 7 * ky * sc);
      ctx.globalAlpha = this.labelAlpha * alpha;
      if (!d.name) continue;
      const fs = (d.fs ?? 16 * sc) * ky;
      font(fs);
      if (d.lead) lead(d.lead, fs);
      write(d.name, d.x, d.y, fs);
    }
    font(size);
    ctx.globalAlpha = this.labelAlpha;
    // Huvudstäder (#474): en liten fyrkant i pergament med mörk kant och stadens namn, så att den inte förväxlas
    // med moderlandets stjärna (#74) eller ringen för försvunna länder utan gräns (#72)
    for (const c of this._lay?.caps ?? []) {
      const x = c.sq[0] * k, y = c.sq[1] * ky, r = 3.6 * ky * sc;
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f6e7c4';
      ctx.strokeStyle = 'rgba(16,22,30,0.9)';
      ctx.lineWidth = 1.6 * ky * sc;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.strokeRect(x - r, y - r, 2 * r, 2 * r);
      ctx.globalAlpha = this.labelAlpha;
      ctx.save();
      ctx.font = nameFont(12 * ky * sc);
      ctx.textAlign = c.align; // namnets sida bestäms av _layout() (#616)
      write(c.name, c.x, c.y);
      ctx.restore();
    }
    ctx.globalAlpha = this.labelAlpha;
    // Försvunna länder utan gräns (#72): en ring med prick i landets färg och namnet till höger. Området är för
    // litet för kartan (Neutrala Moresnet var 3,5 km²), så punkten visar bara var det låg.
    for (const g of this.activePoints ?? []) {
      if (!L.get('pt:' + g.id)) continue;
      const [lon, lat] = g.vanished.point.coordinates;
      const x = X(lon), y = Y(lat), r = 5 * ky * sc;
      ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
      ctx.lineWidth = 3 * ky * sc; ctx.strokeStyle = 'rgba(16,22,30,0.85)'; ctx.stroke();
      ctx.lineWidth = 1.6 * ky * sc; ctx.strokeStyle = g.color; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = g.color; ctx.fill();
      ctx.lineWidth = 1.2 * ky * sc; ctx.strokeStyle = 'rgba(16,22,30,0.85)'; ctx.stroke();
      ctx.textAlign = 'left';
      write(t(g.name), (x + r * 2.8) / k, y / ky);
      ctx.textAlign = 'center';
    }
    // Små stater (#722): en fylld punkt i landets färg med pergamentring och mörk kontur, så att den inte förväxlas med
    // ringen för försvunna länder (#72), huvudstadens fyrkant (#474) eller moderlandets stjärna (#74)
    for (const { polity, alpha: transitionAlpha } of items) {
      const d = polity.point && L.get('sp:' + polity.id);
      if (!d) continue;
      const alpha = transitionAlpha * (!this.highlight || polity.group === this.highlight ? 1 : 0.25);
      const x = d.x * k, y = d.y * ky, r = d.r * ky;
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = polity.color; ctx.fill();
      ctx.lineWidth = 3.2 * ky * sc; ctx.strokeStyle = 'rgba(16,22,30,0.85)'; ctx.stroke();
      ctx.lineWidth = 1.4 * ky * sc; ctx.strokeStyle = '#f6e7c4'; ctx.stroke();
      if (!d.named) continue;
      ctx.globalAlpha = this.labelAlpha * alpha;
      ctx.textAlign = d.left ? 'right' : 'left';
      write(t(polity.name), d.x + (d.left ? -1 : 1) * d.r * 2.4 * ky / k, d.y);
      ctx.textAlign = 'center';
    }
    // Stater utan känd gräns (#2930): en romb i statens färg med mörk kontur och en pergamentprick i mitten, på huvudstaden.
    // Formen skiljer den från de små staternas punkt (#722), ringen för försvunna länder (#72), huvudstadens fyrkant (#474) och
    // moderlandets stjärna (#74), inte bara färgen. Ingen ring eller yta runt den, som skulle läsas som statens storlek
    for (const st of this._lay?.states ?? []) {
      const alpha = !this.highlight || st.g.id === this.highlight ? 1 : 0.25;
      ctx.globalAlpha = alpha;
      drawRhombus(ctx, st.x * k, st.y * ky, st.r * ky, st.g.color, Math.max(sc * ky, st.r * ky / 6));
      if (!st.named) continue;
      ctx.globalAlpha = this.labelAlpha * alpha;
      ctx.textAlign = st.left ? 'right' : 'left';
      write(t(st.g.name), st.x + (st.left ? -1 : 1) * st.gap * ky / k, st.y);
      ctx.textAlign = 'center';
    }
    ctx.restore();
  }
}

const box = (x, y, w, h) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - h * 0.55, y1: y + h * 0.55 });
const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const sq = (x, y, r) => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
const akey = (polity, period) => polity.id + '|' + period.start;

/** Rikesnamnens typsnitt i storleken px. */
const nameFont = px => `italic ${px}px "IM Fell English", Georgia, serif`;

// Textens bredd utan att rita (en liten canvas för mätningen, #358)
let measureCtx = null;
function measure(text, font) {
  measureCtx ??= document.createElement('canvas').getContext('2d');
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

const polygons = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;

let brass = null; // --brass i css/style.css, läses första gången stjärnan ritas
const BRASS = () => (brass ??= getComputedStyle(document.documentElement).getPropertyValue('--brass').trim() || '#d6b06a');

/** En femuddig mässingsstjärna med mörk kant, märket för huvudlandet (#74). */
function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
    i ? ctx.lineTo(x + d * Math.cos(a), y + d * Math.sin(a)) : ctx.moveTo(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  ctx.closePath();
  ctx.lineWidth = r * 0.45;
  ctx.strokeStyle = 'rgba(16,22,30,0.85)';
  ctx.stroke();
  ctx.fillStyle = BRASS();
  ctx.fill();
}

/** Områdets yttre gränser i grader, räknas ut en gång per period. */
function bbox(period) {
  if (!period._bbox) {
    const b = { minLon: 180, maxLon: -180, minLat: 90, maxLat: -90 };
    for (const rings of polygons(period.geometry)) {
      for (const [lon, lat] of rings[0]) {
        b.minLon = Math.min(b.minLon, lon); b.maxLon = Math.max(b.maxLon, lon);
        b.minLat = Math.min(b.minLat, lat); b.maxLat = Math.max(b.maxLat, lat);
      }
    }
    period._bbox = b;
  }
  return period._bbox;
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}
