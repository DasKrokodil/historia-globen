// Lagerregistret (#338): varje lager anmäler sig här i stället för att kopplas in för hand i main.js.
// Registret sköter det som är lika för alla lager: raden i Lager och dess standardläge, när lagret är på,
// uppdatering med det gemensamma tillståndet (state.js), ritordningen på lagerbilden (beslut 1), dämpning
// i fokusläget (#235), teckenförklaringen och 3D-markörer som följer lagret.
//
// Ett lager anmäler sig med ett objekt (en "post"). Bara id krävs; resten är valfritt:
//   id          unikt namn, samma som data-layer i Lager och nyckeln i state.layers och state.on
//   name        namnet på raden i Lager
//   group       gruppen i Lager (#357), ett id ur groups i data/vyer.json: people, power, movement, perspective
//               eller settings. Gruppernas namn och ordning och de förinställda vyerna står i data/vyer.json
//   menu        { on, note, aria, sub: { id, label } }: raden i Lager, on = standardläget, note = förklaringen
//               efter namnet, aria = egen aria-label, sub = en tom undermeny under raden (religionerna),
//               opacity = { value, label, aria, valueText(v), set(v) }: ett reglage för genomskinlighet (0–100 %) under raden,
//               synligt bara när lagret är på (bildlager med opacityControl, #2694)
//   layer       lagret självt (klassen i layers/), för det main.js gör med det utöver ritningen (klick, fokus)
//   enabled(s)  om lagret syns i tillståndet s; registret sätter layer.enabled och s.on[id]
//   domains     valfritt (#1513): vilka tidsdomäner lagret gäller i, en lista ur TIME_DOMAINS i state.js. Utan fältet gäller lagret
//               människans historia (standard), så inget befintligt lager ändras. I en annan domän är lagret av (state.on[id] är
//               falskt och layer.enabled falskt) i stället för att ritas fel; registret läser domänen ur state.domain, som tills
//               vidare saknas och då är standardvärdet (#1516 skriver den)
//   apply(s)    körs när valen ändras (Lager, fokus, Lugn rörelse), efter att alla lager fått enabled
//   update(s)   väljer vad som syns (beslut 2) och returnerar det; körs vid varje omritning
//   z           platsen i ritordningen (se Z nedan); drawOverlay(ctx, W, H) ritar lagret på lagerbilden.
//               passes = [{ z, draw(ctx, W, H) }] i stället, för ett lager som ritar på flera ställen i ordningen
//   region      sant om lagret också ritas i regionvyns skarpa karta i Platt vy (#1641). Där är bilden mycket större än
//               4096 × 2048, och ett lager som räknar sina mått i bildpunkter (linjer, sken, namn: W / 2048) skulle bli
//               grovt; bara lager som räknar i skärmpixlar anmäler sig. drawOverlay får då ett fjärde argument,
//               view = { region: true, unit }, där unit är bildpunkter per skärmpixel
//               I Platt kartas skarpa karta vid inzoomning (#2572) ritas alla lager, med view = { sharp: true, unit }; ett lager som
//               inte bryr sig om view ritas som på 4096-bilden, bara i högre upplösning
//   ground      sant för en kartbotten i platsens karta (kind "grund" i data/bildlager.json, #2702); controllers/ground.js ger den
//               platsens ruta när platsens karta öppnas och null när den stängs
//   fade        { name, own(focus) }: lagret dämpas i fokusläget när det inte hör till det man följer (#235)
//   legend(s)   del av teckenförklaringen, till exempel { items } eller { war }; delarna slås ihop
//   markers(s)  uppdaterar lagrets 3D-markörer när det är känt vilka lager som är dämpade
//   marks(s)    små, tillgängliga märken på tidslinjen efter lager och filter (#378)
//   frame(now, s) varje bildruta (3D-markörernas storlek och plats)
//   coverage(s) var lagrets data finns i tiden (#1960): { year, span } där span = spanOf(poster) ur js/layer-coverage.js, räknad ur
//               datans from/to, och year är året lagret ritas för (areaYear, eller year för lager som följer fönstret), eller
//               null när täckningen inte är känd (datan inte laddad) eller lagret inte har någon gräns i tiden. Registret frågar
//               bara lager som är påslagna i Lager (registry.coverage) och Lager visar en rad när året ligger utanför
//   covers()    id för händelser vars medalj lagrets egen 3D-markör täcker; händelsens medalj döljs då
//   animating() sant så länge lagerbilden behöver ritas om varje bildruta (rikenas övergångar, #78)
//   drawFlow(ctx, W, H, t)  valfritt (flödesmotorn, #399, beslut 2026-12-11): ritar lagrets flöde på flödesbilden, en egen liten
//               ekvirektangulär bild (1024 × 512, högst 2048 × 1024) som ligger ovanpå lagerbilden på klotet och i Platt vy. Bara den
//               ritas om medan flödet rör sig; lagerbilden ritas som förut bara vid refresh. t = flödets klocka i sekunder (står still
//               när uppspelningen är pausad och vid minskad rörelse). Returnerar antalet prickar. Lager utan fältet berörs inte
//   flowing()   sant när lagret har ett flöde att rita just nu (krävs tillsammans med drawFlow)
//   noCompare   (#3484) sant för ett lager som inte stöds i jämförelsen av två tider: det är av medan jämförelsen är på (registry.apply;
//               raden i Lager säger varför, registry.unsupported) och hoppas över för den andra tiden. Gäller lager som håller en
//               enda cachad bild eller en enda aktiv fil och därför skulle blanda de två åren: upptäcktsvyns dimma, bildlagren,
//               kartbottnarna, spridningens masker och grundkartan. Rikeslagret stöds (minnet per vy, AreaViews). Övriga lager
//               skriver om sina fält vid varje update och är utan minne om året; kontrollera det för ett nytt lager
//   solo        (#5229) sant för ett lager som har globen för sig själv medan det är på (språken): alla andra lager är av, får ett tillstånd
//               utan val (som ett lager utanför domänen) och ritas inte, utom de med `underSolo`
//   underSolo   sant för ett lager som fortsätter under ett solo-lager: grundkartan, som solo-lagret ligger ovanpå
//   (Jämförelsen anropar update och drawOverlay en gång till med en kopia av tillståndet för den andra tiden, s.view === 'compare',
//               där alla årsfält är den andra tiden, före huvudtidens anrop, så att huvudtiden uppdateras sist.)
// En post utan layer och update är bara en rad i Lager (till exempel Samtidigt-kortet och "Behåll mina lager").

import { outsideCoverage } from '../layer-coverage.js';
import { appliesIn, domainsProblem } from '../state.js';

/** Ritordningen nedifrån och upp. Luckorna gör att ett nytt lager kan läggas in mellan två andra. */
export const Z = {
  ground: -10,    // kartbotten i platsens karta (kind "grund" i data/bildlager.json, #2702): direkt på grundkartan, under alla lager
  paper: 0,       // upptäcktsvyns papperskarta (#101)
  images: 5,      // tidsstyrda rasterbilder, till exempel nattljus (#54)
  areas: 10,      // riken
  religions: 20,  // religioner
  borders: 30,    // dagens gränser
  places: 35,     // konturen av platsen man följer (#579)
  discovery: 40,  // upptäcktsvyns dimma, portolanlinjer och havsmonster (#101)
  spread: 45,     // människans spridning: antagna områden och vågor i förhistorien (#1094)
  orbits: 47,     // schematiska banor runt jorden (#3742)
  footprints: 48, // händelsernas ytor (footprint, #3461): skuggbandet 1919, under vägar, resor, krigsområden och markörer
  routes: 50,     // vägar och resor (#38)
  wars: 60,       // krigsområden (#27)
  events: 70,     // händelsernas sken
  moments: 80,    // ögonblick: ringen som spelas vid en händelse och den stilla markeringen efteråt (#2605)
  languages: 90,  // språkens mörka skikt och ljus (#5229): överst, eftersom lagret har globen för sig själv
};

/** Hur starkt ett dämpat lager ritas (#235): religionernas fyllning blir då cirka 18 procent, rikenas cirka 11. */
export const FADE = 0.35;
/** Valen som ett lager utanför domänen ser (#3779): inget lager är valt. Vilket namn som helst ger false. */
const NO_LAYERS = new Proxy(Object.freeze({}), { get: (_t, key) => (typeof key === 'symbol' ? undefined : false) });

/**
 * Reglaget för genomskinlighet under en rad i Lager (#2694): ett vanligt range-reglage (piltangenterna ändrar 5 %, Page Up och
 * Page Down mer, Home och End till ändarna), med en synlig etikett, ett namn som säger vilket lager det gäller och värdet i text
 * (aria-valuetext). Det ligger utanför radens <label>, så att ett klick på reglaget inte slår av lagret.
 */
function opacityRow(id, o) {
  const row = document.createElement('div');
  row.className = 'layer-opacity'; row.dataset.opacityFor = id; row.hidden = true;
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'range'; input.id = `layer-opacity-${id}`; input.min = '0'; input.max = '100'; input.step = '5';
  input.value = String(o.value);
  label.htmlFor = input.id; label.className = 'layer-opacity-label'; label.textContent = o.label;
  if (o.aria) input.setAttribute('aria-label', o.aria);
  const out = document.createElement('output');
  out.className = 'layer-opacity-value'; out.htmlFor = input.id; out.setAttribute('aria-hidden', 'true');
  const show = () => { const text = o.valueText(Number(input.value)); out.textContent = text; input.setAttribute('aria-valuetext', text); };
  input.addEventListener('input', () => { show(); o.set(Number(input.value)); });
  show();
  row.append(label, input, out);
  return row;
}

export class LayerRegistry {
  constructor() {
    this.entries = [];
    this.solos = [];
  }

  /** Är lagret av just nu för att ett annat lager har globen för sig själv (`solo`, #5229)? */
  blocked(entry, state) {
    const solo = this.solos.find(e => appliesIn(e, state.domain) && e.enabled?.(state));
    return !!solo && solo !== entry && !entry.underSolo;
  }

  /** Anmäler ett lager. Ordningen är radernas ordning i Lager och ordningen lagren uppdateras i. */
  add(entry) {
    if (!entry?.id || this.entries.some(e => e.id === entry.id)) throw new Error(`Lagret ${entry?.id} finns redan eller saknar id`);
    const problem = domainsProblem(entry);
    if (problem) throw new Error(`Lagret ${entry.id}: ${problem}`);
    this.entries.push(entry);
    if (entry.solo) this.solos.push(entry);
    return entry.layer;
  }

  /** Lagret (klassen) med ett visst id. */
  get(id) { return this.entries.find(e => e.id === id)?.layer ?? null; }

  /**
   * Bygger raderna i Lager, före det som redan står i menyn (kategorier, rörelse, pauser i index.html).
   * Görs innan LayerMenu skapas, som läser raderna och deras startläge.
   * groups (#357): [{ id, name }] ur data/vyer.json, i menyns ordning. Varje grupp får en rubrik och raderna för
   * lagren med samma group. Finns ett element med data-group="<id>" i menyn (Inställningar i index.html) läggs
   * rubriken och raderna först i det; annars skapas gruppen före det som redan står i menyn. Lager utan känd
   * grupp läggs utan rubrik, som förut.
   */
  buildMenu(menu, groups = []) {
    const first = menu.firstElementChild;
    const places = new Map();
    for (const g of groups) {
      let box = menu.querySelector(`[data-group="${g.id}"]`);
      const own = !box;
      if (own) { box = document.createElement('div'); box.dataset.group = g.id; }
      box.classList.add('layer-group');
      box.setAttribute('role', 'group');
      const head = document.createElement('div');
      head.className = 'layer-heading'; head.id = `layer-group-${g.id}`; head.textContent = g.name;
      box.setAttribute('aria-labelledby', head.id);
      const at = box.firstChild;
      box.insertBefore(head, at);
      places.set(g.id, { box, at });
      if (own) menu.insertBefore(box, first);
    }
    const put = (e, node) => {
      const p = places.get(e.group);
      if (p) p.box.insertBefore(node, p.at);
      else menu.insertBefore(node, first);
    };
    for (const e of this.entries) {
      if (!e.menu) continue;
      const label = document.createElement('label');
      label.className = 'layer-row';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.dataset.layer = e.id;
      input.checked = input.defaultChecked = !!e.menu.on;
      if (e.menu.aria) input.setAttribute('aria-label', e.menu.aria);
      label.append(input, ` ${e.name}${e.menu.note ? ' ' : ''}`);
      if (e.menu.note) {
        const note = document.createElement('span');
        note.className = 'layer-note';
        note.textContent = e.menu.note;
        label.append(note);
      }
      put(e, label);
      if (e.menu.sub) {
        const sub = document.createElement('div');
        sub.id = e.menu.sub.id; sub.className = 'layer-sub';
        sub.setAttribute('role', 'group'); sub.setAttribute('aria-label', e.menu.sub.label);
        sub.hidden = true;
        put(e, sub);
      }
      if (e.menu.opacity) put(e, (e.menu.opacity.row = opacityRow(e.id, e.menu.opacity)));
    }
  }

  /** Lagren som de förinställda vyerna styr (#357): rader i Lager vars grupp inte är en inställning. */
  viewLayers(groups = []) {
    const settings = new Set(groups.filter(g => g.settings).map(g => g.id));
    return this.entries.filter(e => e.menu && !settings.has(e.group)).map(e => e.id);
  }

  /** Valen har ändrats: vilka lager som syns, och det som hör till valen (fokus, Lugn rörelse). */
  apply(state) {
    for (const e of this.entries) {
      if (!e.enabled) continue;
      const on = appliesIn(e, state.domain) && !this.blocked(e, state) && !!e.enabled(state) && !(e.noCompare && state.compare); // lager som inte stöds är av i jämförelsen (#3484) // ett lager som inte gäller i domänen är av (#1513)
      state.on[e.id] = on;
      if (e.layer && 'enabled' in e.layer) e.layer.enabled = on;
      if (e.menu?.opacity?.row) e.menu.opacity.row.hidden = !on; // reglaget syns bara när lagret är på (#2694)
    }
    for (const e of this.entries) e.apply?.(state);
  }

  /**
   * Uppdaterar alla lager med tillståndet och räknar ut vilka som dämpas i fokusläget.
   * Returnerar det varje lager valde, per id (till exempel de synliga händelserna).
   */
  update(state) {
    const out = {};
    for (const e of this.entries) if (e.update && !(state.view === 'compare' && e.noCompare)) out[e.id] = e.update(this.stateFor(e, state));
    state.faded = new Set(state.layers.keep ? [] : this.fadable(state).map(e => e.id));
    return out;
  }

  /** Uppdaterar ett enda lager, utan att rita om resten: grundkartan när jordens tid (`ma`) ändras (#51). */
  updateOne(id, state) {
    const e = this.entries.find(x => x.id === id);
    return e?.update?.(this.stateFor(e, state));
  }

  /** Lager som dämpas (eller skulle dämpas, med "Behåll mina lager") medan man följer något (#235). */
  fadable(state) {
    if (!state.focus) return [];
    return this.entries.filter(e => e.fade && state.on[e.id] && !e.fade.own(state.focus));
  }

  /**
   * Lager som är påslagna i Lager men saknar data i sitt år (#1960): Map från lagrets id till { side, limit, approx }
   * (outsideCoverage i js/layer-coverage.js). Lager utan `coverage`, utan känd täckning eller med data i året tas inte med,
   * så raden i Lager syns bara när den hjälper. Lagret slås inte av och dämpas inte; raden är bara en förklaring.
   */
  coverage(state) {
    const out = new Map();
    for (const e of this.entries) {
      if (!e.coverage || !state.layers?.[e.id]) continue;
      const c = e.coverage(state);
      const gap = c && outsideCoverage(c.span, c.year);
      if (gap) out.set(e.id, gap);
    }
    return out;
  }

  /** Lager som är valda men av för att jämförelsen av två tider är på och inte stöder dem (noCompare, #3484): en mängd av id. */
  unsupported(state) {
    return new Set(state.compare ? this.entries.filter(e => e.noCompare && state.layers?.[e.id]).map(e => e.id) : []);
  }

  /**
   * Lagren i Lager som inte gäller i tidsdomänen (#3779, `domains` i lagrets post, #1513): reglaget står grått med en förklaring
   * ("Gäller inte jordens historia"). I människans läge, som är det enda som finns för besökare, är mängden alltid tom.
   */
  notInDomain(state) {
    return new Set(this.entries.filter(e => e.menu && !appliesIn(e, state.domain)).map(e => e.id));
  }

  /** Teckenförklaringens delar från lagren, ihopslagna till ett objekt. */
  legend(state) {
    return Object.assign({}, ...this.entries.map(e => e.legend?.(this.stateFor(e, state)) ?? {}));
  }

  /**
   * Tillståndet som lagret ser (#3779). Ett lager som gäller i domänen ser tillståndet som det är. Ett som inte gäller (alla lager utan
   * `domains` i jordens läge) ser ett tillstånd där inget lager är valt och inget följs, så att det tömmer sina markörer, sina urval och
   * sin ritning i stället för att visa människans år i jordens läge; `layer.enabled` räcker inte, eftersom flera lager läser valen i state.layers.
   */
  stateFor(entry, state) {
    if (appliesIn(entry, state.domain) && !this.blocked(entry, state)) return state;
    return { ...state, layers: NO_LAYERS, on: NO_LAYERS, focus: null, focusWar: null, focusRoute: null, highlight: new Set(), selectedId: null, compare: null, range: null };
  }

  /** 3D-markörerna, när det är känt vilka lager som är dämpade. */
  markers(state) { for (const e of this.entries) e.markers?.(this.stateFor(e, state)); }

  /** Tidslinjemärken från de lager som faktiskt är valda just nu. */
  marks(state) { return this.entries.flatMap(e => e.marks?.(this.stateFor(e, state)) ?? []); }

  /** Varje bildruta. */
  frame(now, state) { for (const e of this.entries) e.frame?.(now, this.stateFor(e, state)); }

  /** Har något 3D-lager en tidsstyrd bildruta även när kameran står still? */
  frameAnimating(state) { return this.entries.some(e => e.frameAnimating?.(this.stateFor(e, state))); }

  /** Händelser vars medalj täcks av ett lagers egen 3D-markör (religionens symbol där den uppstod, #271). */
  coveredEvents() {
    const ids = new Set();
    for (const e of this.entries) for (const id of e.covers?.() ?? []) ids.add(id);
    return ids;
  }

  /** Behöver lagerbilden ritas om nästa bildruta? */
  animating() { return this.entries.some(e => e.animating?.()); }

  /** Har något lager ett flöde att rita på flödesbilden (#399)? */
  flowing() { return this.entries.some(e => e.drawFlow && e.flowing?.()); }

  /**
   * Ritar lagrens flöden på flödesbilden (#399) i ordning efter z. Ett dämpat lager (#235) ritas med genomskinligheten FADE.
   * Returnerar antalet prickar som ritades.
   */
  drawFlow(ctx, W, H, state, t) {
    let n = 0;
    for (const e of this.entries.filter(x => x.drawFlow && x.flowing?.() && !this.blocked(x, state)).sort((a, b) => (a.z ?? 0) - (b.z ?? 0))) {
      ctx.save();
      if (state.faded?.has(e.id)) ctx.globalAlpha = FADE;
      n += e.drawFlow(ctx, W, H, t) || 0;
      ctx.restore();
    }
    return n;
  }

  /**
   * Ritar alla lager på lagerbilden i ordning efter z, nedifrån och upp. Dämpade lager ritas via
   * drawFaded(draw, alpha), som lägger dem genomskinligt på bilden (Globe.drawFaded).
   * view (#1641): { region: true, unit } i regionvyns skarpa karta; då ritas bara lagren med `region` i sin post, och de får
   * view som fjärde argument. I regionvyn på globen (#1644) är view { region: true } utan unit: lagret räknar då måttet själv ur
   * bildens storlek (placePx), eftersom globens 4096-bild och skarpa utsnitt ritas som vanligt.
   */
  draw(ctx, W, H, state, drawFaded, view = null) {
    const passes = this.entries.filter(e => (!view?.region || e.region) && !(state.view === 'compare' && e.noCompare) && appliesIn(e, state.domain) && !this.blocked(e, state))
      .flatMap(e => (e.passes ?? (e.drawOverlay ? [{ z: e.z, draw: e.drawOverlay }] : [])).map(p => ({ ...p, id: e.id })));
    passes.sort((a, b) => a.z - b.z);
    for (const p of passes) {
      if (state.faded.has(p.id)) drawFaded((c, w, h) => p.draw(c, w, h, view), FADE);
      else p.draw(ctx, W, H, view);
    }
  }
}
