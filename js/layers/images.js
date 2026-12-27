// Bildlager (#54, format 2 i #1325): färdiga, ekvirektangulära rasterbilder som väljs efter år och ritas på
// lagerbilden. Varje rad i data/bildlager.json med kind "lager" blir en egen rad i Lager, med radens id som lager-id.
// Samma overlayCanvas används av Platt vy, affischen och det skarpa utsnittet (registry.draw), så ingen särskild
// kartkod behövs där: ritningen följer bara W och H.
//
// Byggt: raster över hela världen eller ett utsnitt (bounds), flera rader samtidigt, och rensning av bilder som
// inte visas. En skiva med caveat (till exempel istidens kust, #1096) står i teckenförklaringen med sin rubrik, osäkerheten
// i text och sina källor, så att en tolkning aldrig bara syns som färg (#1095). Inte byggt: format "vektor"; det hoppas över.
//
// Regionala skivor för platsens karta (#2702, del av #1420): en rad med kind "grund" är en annan kartbotten (terräng, en karta från
// tiden) för ett utsnitt av jorden. Den ritas bara i platsens karta i Platt vy (regionvyn, #1641), som den första bilden ovanpå
// grundkartan och under alla lager, och bara skivor med bounds läses: en världsbild räcker inte i landskapsskala (förstudien #2556).
// Skivan väljs efter året och efter platsen: den skiva vars ruta täcker mest av platsens ruta (groundSliceFor). Raden är en egen rad
// i Lager, avslagen från början (en karta från tiden är aldrig förval), och dess label står alltid i platsens ruta tillsammans med
// källorna och licensen (js/controllers/ground.js). Bilden laddas först när platsens karta är öppen och släpps när den stängs, när
// året lämnar skivans period och när raden slås av (#1421, #1521). Växlingen av hela grundkartan på globen (#1420, #397) läser vektorskivor utan
// bounds i js/base-map.js och js/layers/basemap.js; en grund-skiva utan bounds hoppas över här.
//
// Historisk karta (#2694, först Ortelius 1570): en skiva med fixed följer inte tidsreglaget utan visas vid alla år, och from är
// kartans eget år. Raden i Lager säger "Kartans år: 1570. Den följer inte tidsreglaget." och har ingen rad om data som saknas.
// Raden kan ha ett reglage för genomskinlighet (opacityControl), som registret bygger under raden (menu.opacity); reglaget
// ändrar bara hur starkt bilden ritas på lagerbilden. En skiva med small har en mindre bild som laddas i smal skärm, och
// credit står som kreditrad i teckenförklaringen tillsammans med caveat (inramningen) och kartans år.
import { Z } from './registry.js';
import { t, loadSources, sourcesReady, formatYear } from '../model.js';
import { spanOf } from '../layer-coverage.js';
import { ui } from '../i18n.js';
import { reportFailure, clearFailure } from '../ui/data-fel.js';

/** Smal skärm, samma gräns som resten av sidan: där laddas skivans mindre bild (small, #2694). */
const narrowScreen = () => typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;

/** Raderna som sidan visar: kind "lager" med minst en rasterskiva som inte är utkast. */
export function imageRows(doc) {
  return (doc?.layers ?? [])
    .filter(row => row.kind === 'lager')
    .map(row => ({ ...row, slices: (row.slices ?? []).filter(x => x.format === 'raster' && x.review !== 'draft') }))
    .filter(row => row.slices.length);
}

/** Kartbottnarna för platsens karta (#2702): kind "grund" med minst en rasterskiva som har giltiga bounds och inte är utkast. */
export function groundRows(doc) {
  return (doc?.layers ?? [])
    .filter(row => row.kind === 'grund' && row.label)
    .map(row => ({ ...row, slices: (row.slices ?? []).filter(x => x.format === 'raster' && x.review !== 'draft' && validBounds(x.bounds)) }))
    .filter(row => row.slices.length);
}

/**
 * Är bounds en giltig ruta [väst, syd, öst, nord] i grader? Fyra ändliga tal, väst < öst inom ±180 och syd < nord inom ±90.
 * En ruta över datumlinjen (väst > öst) är inte giltig än; den delas i två skivor. Samma regel står i scripts/validate-site.py.
 */
export function validBounds(b) {
  if (!Array.isArray(b) || b.length !== 4 || !b.every(v => typeof v === 'number' && Number.isFinite(v))) return false;
  const [west, south, east, north] = b;
  return west >= -180 && east <= 180 && west < east && south >= -90 && north <= 90 && south < north;
}

/** Hur stor del (0–1) av platsens ruta { west, south, east, north } som skivans bounds täcker. */
export function boundsCover(bounds, place) {
  if (!validBounds(bounds) || !place) return 0;
  const [west, south, east, north] = bounds;
  const w = place.east - place.west, h = place.north - place.south;
  if (!(w > 0 && h > 0)) return 0;
  // Platsens ruta kan gå förbi ±180 (placeBounds räknar längden runt platsens mitt): pröva också ett varv åt varje håll
  let best = 0;
  for (const k of [-360, 0, 360]) {
    const x = Math.min(east, place.east + k) - Math.max(west, place.west + k), y = Math.min(north, place.north) - Math.max(south, place.south);
    if (x > 0 && y > 0) best = Math.max(best, (x * y) / (w * h));
  }
  return best;
}

/** Avståndet (i grader, östvästligt som nordsydligt) mellan skivans mitt och platsens mitt; platsens ruta kan gå förbi ±180. */
function centerDistance(bounds, place) {
  const cx = (bounds[0] + bounds[2]) / 2, cy = (bounds[1] + bounds[3]) / 2;
  const px = (place.west + place.east) / 2, py = (place.south + place.north) / 2;
  let dx = Infinity;
  for (const k of [-360, 0, 360]) dx = Math.min(dx, Math.abs(cx - (px + k)));
  return Math.hypot(dx, cy - py);
}

/**
 * Skivan för året och platsen (#2702): bland skivorna som gäller året den som täcker mest av platsens ruta, och vid lika täckning den
 * vars mitt ligger närmast platsens mitt (#3342; förut den minsta rutan). Skivan som gjordes för platsen ligger mitt på den, så den väljs
 * också när en granne råkar täcka hela rutan (Litauens skiva täcker hela Lettlands ruta) och när rutorna är nästlade (Öland inom Polen).
 * En skiva som inte når platsen alls väljs aldrig. Utan plats (platsens karta är stängd) ingen skiva.
 */
export function groundSliceFor(slices, year, place) {
  if (!place || year == null) return null;
  let best = null, bestCover = 0, bestDist = Infinity;
  for (const x of slices) {
    if (!(year >= x.from && (x.to == null || year <= x.to))) continue;
    const cover = boundsCover(x.bounds, place);
    if (cover <= 0) continue;
    const dist = centerDistance(x.bounds, place);
    if (cover > bestCover + 1e-9 || (Math.abs(cover - bestCover) <= 1e-9 && dist < bestDist)) { best = x; bestCover = cover; bestDist = dist; }
  }
  return best;
}

/** Äldre lager-id → radens id (aliases), för delade länkar som skrevs före formatet (l=images). */
export function imageAliases(doc) {
  const out = {};
  for (const row of imageRows(doc)) for (const old of row.aliases ?? []) out[old] = row.id;
  return out;
}

/** Skivan som gäller året; to saknas när skivan gäller tills vidare. En fast skiva (fixed, #2694) gäller alla år. */
export function sliceAt(slices, year) {
  return slices.find(x => x.fixed || (year >= x.from && (x.to == null || year <= x.to))) ?? null;
}

/**
 * Var radens skivor finns i tiden (#1960): från tidigaste `from` till senaste `to` (spanOf), som sliceAt läser dem.
 * En skiva med caveat är en tolkning med ungefärliga gränser (modellsteg), och då blir gränsen "cirka"; en skiva med `approx: false`
 * (#3802, klimatzonernas fyra mätperioder) har exakta gränser trots caveat, så raden säger "data från 1901" och inte "cirka 2000".
 * En rad med en fast skiva (#2694) har ingen gräns i tiden: null, så Lager visar aldrig raden om data som saknas.
 */
export function sliceCoverage(slices) {
  if (slices.some(x => x.fixed)) return null;
  return spanOf(slices.map(x => ({ from: x.from, to: x.to, approxFrom: x.approx ?? !!x.caveat, approxTo: x.approx ?? !!x.caveat })));
}

/** Filen som ska laddas för skivan: den mindre bilden (small) i smal skärm när skivan har en, annars file (#2694). */
export function sliceFile(x, narrow = false) {
  return narrow && x?.small?.file ? x.small.file : x?.file;
}

/** Raden om kartans år för en fast skiva (#2694): "Kartans år: 1570. Den följer inte tidsreglaget." Annars tom. */
export function fixedYearText(x) {
  return x?.fixed ? ui('layers.fixedYear', { year: formatYear(x.from) }) : '';
}

/** Rutan på en ekvirektangulär bild W × H för bounds = [väst, syd, öst, nord]; utan bounds hela bilden. */
export function boundsRect(bounds, W, H) {
  if (!bounds) return { x: 0, y: 0, w: W, h: H };
  const [west, south, east, north] = bounds;
  return { x: (west + 180) / 360 * W, y: (90 - north) / 180 * H, w: (east - west) / 360 * W, h: (north - south) / 180 * H };
}

/**
 * Teckenförklaringen för bildlagren: en post per rad som syns och vars skiva har caveat, med skivans rubrik
 * (annars radens namn), osäkerheten i text och källorna (titel och adress ur källregistret, när det är laddat).
 * En fast skiva (#2694) har också raden om kartans år (fixed) och kreditraden (credit); annars är de tomma.
 */
export function imageNotes(built, srcById = {}) {
  return built.filter(b => b.layer.active?.caveat).map(({ row, layer: { active: x } }) => ({
    id: row.id, title: t(x.title ?? row.name), text: t(x.caveat),
    ...(x.fixed ? { fixed: fixedYearText(x) } : {}), ...(x.credit ? { credit: t(x.credit) } : {}),
    // Radens tecken (#1564): en rad per ytstil i bilden, till exempel torrlagt land och inlandsis
    keys: (row.keys ?? []).map(k => ({ swatch: k.swatch, text: t(k.text) })),
    sources: (x.sources ?? []).map(id => srcById[id]).filter(Boolean).map(src => ({ title: src.title, url: src.url })),
  }));
}

/**
 * En post i lagerregistret per rad. Raderna ritas i filens ordning, alla på bildlagrens plats (Z.images). Kartbottnarna för
 * platsens karta (kind "grund", #2702) kommer sist, en post per rad (groundEntries).
 */
export function entries(env) {
  return [...imageEntries(env), ...groundEntries(env)];
}

function imageEntries({ data, refreshSoon }) {
  const built = [];
  // Alla rader ger samma lista till teckenförklaringen (registry.legend slår ihop delarna), så den blir hel oavsett ordning
  const legend = () => { const notes = imageNotes(built, data.srcById); return { images: notes.length ? notes : null }; };
  return imageRows(data.imageLayers).map(row => {
    const layer = new ImageLayer(row.slices, undefined, narrowScreen);
    layer.onLoad = refreshSoon;
    // En bild som inte går att läsa ger ett synligt besked med Försök igen, i stället för ett lager som står som påslaget men inte visar något (#5050, F-14)
    layer.onFail = (file, retry) => reportFailure(`bild:${row.id}`, ui('fel.layerImage', { name: t(row.name) }), retry);
    layer.onOk = () => clearFailure(`bild:${row.id}`);
    built.push({ row, layer });
    // En fast skiva (#2694) säger i raden att kartan har ett eget år och inte följer tidsreglaget
    const fixed = fixedYearText(row.slices.find(x => x.fixed));
    const menu = { on: false, note: [row.note ? t(row.note) : '', fixed].filter(Boolean).join(' · ') };
    if (row.opacityControl) menu.opacity = opacityControl(row, layer, refreshSoon);
    return {
      id: row.id, name: t(row.name), group: row.group ?? 'perspective', layer,
      menu, z: Z.images, noCompare: true, // en enda aktiv bild per lager (#3484)
      enabled: s => s.layers[row.id],
      // En bild är ett tillstånd, som rikena: i ett tidsintervall visas slutåret (#756)
      update: s => layer.update(s.areaYear),
      coverage: s => ({ year: s.areaYear ?? s.wholeYear, span: sliceCoverage(row.slices) }),
      // Källornas namn i teckenförklaringen: källregistret laddas första gången en skiva med caveat syns
      apply: s => { if (s.on?.[row.id] && row.slices.some(x => x.caveat) && !sourcesReady()) loadSources().then(refreshSoon).catch(err => console.error(err)); },
      legend,
      drawOverlay: (ctx, W, H) => layer.drawOverlay(ctx, W, H),
    };
  });
}

/**
 * Reglaget för genomskinlighet i Lager (#2694): registret bygger reglaget under raden (menu.opacity i registry.buildMenu).
 * Värdet är genomskinligheten i procent (0 = täckande, 100 = osynlig) och börjar på skivans opacity (0,6 ger 40 %).
 */
export function opacityControl(row, layer, refreshSoon = () => {}) {
  const start = row.slices.find(x => x.opacity != null)?.opacity ?? 1;
  const name = t(row.name);
  return {
    value: Math.round((1 - start) * 100),
    label: ui('layers.opacity'),
    aria: ui('layers.opacityLabel', { name }),
    valueText: v => ui('layers.opacityValue', { n: v }),
    set: v => { layer.opacity = 1 - Math.min(100, Math.max(0, v)) / 100; refreshSoon(); },
  };
}

/**
 * En post per kartbotten (kind "grund", #2702). Posten är en rad i Lager (avslagen från början) och ritas på Z.ground, under alla
 * lager, men bara i platsens karta i Platt vy: där ger registret view = { region: true, unit } (controllers/render.js). Platsen sätts av
 * js/controllers/ground.js (layer.setPlace) när platsens karta öppnas och stängs; utan plats laddas ingen bild.
 */
export function groundEntries({ data, refreshSoon }) {
  return groundRows(data.imageLayers).map(row => {
    const layer = new GroundLayer(row.slices, undefined, narrowScreen);
    layer.onLoad = refreshSoon;
    layer.row = row;
    return {
      id: row.id, name: t(row.name), group: row.group ?? 'perspective', layer, ground: true, noCompare: true,
      menu: { on: false, note: row.note ? t(row.note) : '' }, z: Z.ground,
      enabled: s => s.layers[row.id],
      update: s => layer.update(s.areaYear),
      coverage: s => ({ year: s.areaYear ?? s.wholeYear, span: sliceCoverage(row.slices) }),
      // Ritas i regionvyns skarpa karta (#1641); utanför den ritar lagret inget (GroundLayer.drawOverlay)
      region: true,
      drawOverlay: (ctx, W, H, view) => layer.drawOverlay(ctx, W, H, view),
    };
  });
}

export class ImageLayer {
  /**
   * makeImage skapar bildobjektet; byts ut i testerna, där Image inte finns. narrow() säger om skärmen är smal, så att skivans
   * mindre bild (small) laddas i stället (#2694). opacity är reglagets värde (0–1) när raden har ett reglage, annars null.
   */
  constructor(slices = [], makeImage = () => new Image(), narrow = () => false) {
    this.slices = slices; this.enabled = false; this.active = null; this.images = new Map();
    this.onLoad = () => {}; this.onFail = () => {}; this.onOk = () => {}; this.makeImage = makeImage; this.narrow = narrow; this.file = null; this.opacity = null;
  }
  update(year) {
    this.active = this.enabled ? sliceAt(this.slices, year) : null;
    // Bara en storlek hålls i minnet: byter skärmen bredd släpps den andra bilden (#2694)
    this.file = this.active ? sliceFile(this.active, this.narrow()) : null;
    this._purge(this.file);
    if (this.active) this._load(this.file);
    return this.active;
  }
  /** Släpper bilder som inte visas: ett avstängt lager och en skiva vars period är över håller inget minne. */
  _purge(keep) {
    for (const [file, image] of this.images) {
      if (file === keep) continue;
      image.onload = image.onerror = null;
      image.src = '';
      this.images.delete(file);
    }
  }
  _load(file) {
    if (this.images.has(file)) return;
    const image = this.makeImage();
    image.onload = () => { this.onOk(file); this.onLoad(); };
    image.onerror = () => { console.warn(`Bildlagret kunde inte läsa ${file}`); this.onFail(file, () => { this.images.delete(file); this._load(file); }); };
    image.src = file;
    this.images.set(file, image);
  }
  drawOverlay(ctx, W, H) {
    const item = this.active, image = item && this.images.get(this.file ?? item.file);
    if (!image?.complete || !image.naturalWidth) return;
    const r = boundsRect(item.bounds, W, H);
    ctx.save(); ctx.globalAlpha = this.opacity ?? item.opacity ?? 1; ctx.drawImage(image, r.x, r.y, r.w, r.h); ctx.restore();
  }
}

/**
 * Kartbotten för platsens karta (#2702): samma laddning och rensning som ImageLayer, men skivan väljs efter året och platsens ruta,
 * och den ritas bara i platsens karta i Platt vy (view.region med unit). onActive(skiva eller null) säger till när skivan byts, så
 * att platsens ruta kan visa märkningen.
 */
export class GroundLayer extends ImageLayer {
  constructor(slices = [], makeImage, narrow = () => false) {
    super(slices, makeImage, narrow);
    this.place = null; this.year = null; this.onActive = () => {};
  }
  /** Platsens ruta { west, south, east, north } när platsens karta är öppen, annars null (då släpps bilden direkt). */
  setPlace(place) {
    this.place = place ?? null;
    return this.update(this.year);
  }
  update(year) {
    this.year = year ?? null;
    const before = this.active;
    this.active = this.enabled ? groundSliceFor(this.slices, this.year, this.place) : null;
    // Smal skärm: skivans mindre bild (small, #2694, #2703); bara en storlek hålls i minnet
    this.file = this.active ? sliceFile(this.active, this.narrow()) : null;
    this._purge(this.file);
    if (this.active) this._load(this.file);
    if (this.active !== before) this.onActive(this.active);
    return this.active;
  }
  /** Antalet bilder som lagret håller i minnet (renderingsstatus för testerna). */
  get held() { return this.images.size; }
  drawOverlay(ctx, W, H, view = null) {
    if (!view?.region || view.unit == null) return; // bara platsens karta i Platt vy: en regional skiva är för liten för 4096-bilden
    super.drawOverlay(ctx, W, H);
  }
}
