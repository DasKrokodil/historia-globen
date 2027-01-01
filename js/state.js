// Det gemensamma tillståndet (#338): det som lagren läser när de väljer vad som syns.
// main.js fyller i det vid varje omritning (refresh) och skickar det till lagrens update(state).
// Ett år styr allt (CLAUDE.md punkt 3): year kommer från tidslinjen, och i fokusläget för korta krig är det ett
// decimaltal med månader och dagar (fine, #204). Resten är val som besökaren har gjort (lager, kategorier, fokus).
//
// Det mesta av tillståndet går att spara, till exempel i en delbar länk (#64): snapshot() plockar ut de delarna
// som vanliga värden. Det som räknas ut vid varje omritning (window, span, labels m.m.) behöver inte sparas.

// Tidslinjens gränser (#1141): de bor här, och inte i timeline.js, så att adressformatet (js/url-state.js) och andra moduler
// kan läsa dem utan att dra med tidsreglaget, modellen och språkfilerna. timeline.js exporterar dem vidare.
// Människans läge går cirka 100 000 år bakåt (beslut 2026-11-10, #1088): 100 000 f.Kr. är astronomiskt år -99999
export const MIN_YEAR = -99999;
// Tidslinjen slutar i dag enligt datorns klocka, men aldrig före 2026 då datan senast kontrollerades (#229)
export const MAX_YEAR = Math.max(2026, new Date().getFullYear());

/** Ett nytt, tomt tillstånd. Fälten fylls i av main.js och controllerna, helst via createStore (#403). */
export function createState() {
  return {
    // Tiden
    year: 0,          // tidslinjens år, decimaltal i fokusläget för korta krig (#204)
    wholeYear: 0,     // hela året, som riken, religioner och fun facts använder
    // Tidsdomänen (#3777, del av #1516): 'human' (människans historia, standard) eller 'geologic' (jordens historia, version 8).
    // ma är jordens tid i miljoner år före nutid (decimaltal) och bara satt i 'geologic'; year behåller då människoåret som
    // gäller när besökaren går tillbaka. Domänen byts bara med store.setDomain, som avslutar lägena.
    domain: 'human',
    ma: null,
    areaYear: 0,      // året som riken och religioner ritas för: wholeYear, men i ett tidsintervall slutåret (#756)
    fine: false,      // fokusläget för ett kort krig: tiden räknas i dagar (#204)
    window: 0,        // hur många år runt året som räknas som "samtidigt" (tidslinjens fönster): den längre sidan
    windowBefore: 0,  // fönstret före året (#1319); vid en segmentgräns är det inte lika långt som efter
    windowAfter: 0,   // fönstret efter året
    // Tidsintervallet (#569, #755): { from, to } eller null. from är året (year), to är slutåret. Läget 'intervall' i
    // lägeskontraktet (MODE_RULES nedan); det utesluter Fokus och uppspelning.
    range: null,
    span: e => [e.start, e.end], // en händelses tid som [början, slut], i fokusläget för korta krig datum ur edtf
    playing: false,   // spelade tidslinjen när omritningen började
    // Jämför två tider (#3484, del av #248): { year } för den andra tiden när provläget ?jamfor=<år> är på (js/controllers/compare.js), annars null.
    // Provläget är bara för proven och mätningen; läget i MODE_RULES och reglaget kommer i steg 3 (#3485)
    compare: null,
    view: undefined,  // sätts bara på en kopia av tillståndet som ritar den andra tiden: 'compare'; på det riktiga tillståndet saknas den

    // Fokusläget (#109, #113, #376): { type: 'war' | 'empire' | 'religion' | 'route' | 'theme', id, from, to, fine, ... } eller null
    focus: null,
    focusWar: null,   // kriget man följer (händelsen), eller null
    focusRoute: null, // resan man följer, eller null
    // Språken på jordgloben (#5229, steg 3): { lage, vald } medan de visas (js/controllers/sprak-lager.js), annars null. Sparas inte i adressen.
    sprak: null,

    // Besökarens val
    layers: {},       // valen i Lager: { events: true, areas: true, religions: false, ... } (LayerMenu.on)
    on: {},           // lager som faktiskt visas: valda, eller det man följer i fokusläget (räknas av registret)
    pause: {},        // vad uppspelningen pausar vid (LayerMenu.pause)
    calm: false,      // Lugn rörelse (#246)
    filters: new Set(), // kategorierna som syns (Panel.filters)
    tag: null,        // vyn visar bara händelser med den här taggen, till exempel 'framsteg' (#555), eller null

    // Det som är valt eller markerat
    selectedId: null, // händelsen i faktarutan
    pauseRing: null,  // händelsen där Spela har stannat i Följ plats och som ringas in på kartan (#4181), eller null
    highlight: new Set(), // händelserna i det öppna Samtidigt-kortet
    factsGroup: null, // riket vars faktaruta är öppen: dess huvudstad syns (#3076), sätts vid varje omritning

    // Namn och symboler på lagerbilden (#154, #271, #301): storlek och om namnen syns, efter zoom och vy
    labels: { scale: 1, alpha: 1, religionNames: false, empireNames: true },

    // Lager som dämpas i fokusläget (#235), räknas av registret
    faded: new Set(),

    // Lägena som pågår ovanpå Utforska (#893), i den ordning de började: [{ mode, snapshot }]. Ändras bara med
    // store.enter och store.leave; reglerna står i MODE_RULES nedan.
    modes: [],
  };
}

/**
 * De delar av tillståndet som besökaren har valt, som vanliga värden (för delbara länkar, #64).
 * { year, focus: 'war:<id>' | null, layers: [...], filters: [...], tag, calm }
 */
export function snapshot(state) {
  return {
    year: state.year,
    focus: state.focus ? `${state.focus.type}:${state.focus.id}` : null,
    layers: Object.keys(state.layers).filter(k => state.layers[k]),
    filters: [...state.filters],
    calm: !!state.calm,
  };
}

// ---------------------------------------------------------------------------------------------------------
// Åtgärder, prenumeration och JSON (#403, del av #389)
//
// Tidslinjen äger året (CLAUDE.md punkt 3, Rikards val 2026-11-05 i #403): året ändras som förut via
// Timeline, och omritningen speglar det in i tillståndet med mirror(). Övriga val ändras med åtgärderna
// nedan, och den som vill veta om en ändring prenumererar. Adressen (delbara länkar, #64/#501) står i js/url-state.js.

/** Versionen av JSON-formatet. Höjs om fälten ändras på ett sätt som gamla länkar inte klarar. */
export const STATE_VERSION = 1;
/**
 * Reserverade namn i tillståndet (#397, beslut 2026-11-13): fält som en senare version ska använda och som ingen annan
 * del får ta. (`domain` och `ma` var reserverade här tills #3777 byggde dem; de skrivs nu av toJSON() i jordens läge.)
 * `body` är himlakroppen som visas (#1527, beslut 2026-11-14-rymden-forsta-steget.md): CELESTIAL_BODIES nedan, standard earth.
 * Namnet gäller fältet i tillståndet och har inget med DOM-elementet <body> att göra. `body` och `domain` är olika saker
 * (himlakropp mot tidsdomän). Ingen av dem byggs nu: toJSON() skriver dem inte, och fromJSON() hoppar över dem som andra
 * okända fält. Månvyn i etapp 1 är en dialog (js/ui/moon.js), inget tillstånd.
 */
export const RESERVED_STATE_KEYS = ['body'];
/** Himlakropparna som fältet body får ha (#1527). Den första är standard; ett okänt värde räknas som den (celestialBody). */
export const CELESTIAL_BODIES = ['earth', 'moon', 'mars'];
/** Himlakroppen för ett värde ur en länk eller ett sparat tillstånd: ett känt värde, annars jorden (#1527). */
export const celestialBody = value => (CELESTIAL_BODIES.includes(value) ? value : CELESTIAL_BODIES[0]);
/**
 * Tidsdomänerna (#1513, #397): vilken tidsskala globen visar. `human` är människans historia (standard, och det enda läget
 * som finns i dag), `geologic` är jordens historia (version 8). Värdena är slutgiltiga från #3777: `domain` skrivs i tillståndet
 * och `d` i adressen (js/url-state.js). Ett okänt värde räknas som standard (timeDomain), som för himlakropparna.
 */
export const TIME_DOMAINS = ['human', 'geologic'];
export const DEFAULT_DOMAIN = TIME_DOMAINS[0];
export const timeDomain = value => (TIME_DOMAINS.includes(value) ? value : DEFAULT_DOMAIN);
/**
 * Jordens läge för alla besökare (#4659, version 8; beslut 2026-12-28): adressen läser och skriver `d` och `ma` (decodeHash i
 * controllers/address.js), lägesväxlaren, tidsreglaget, kartskivorna och turerna monteras vid start (js/geologic-preview.js), och den
 * rekonstruerade kartan följer samma flagga (#5209 punkt 3). Sidan börjar fortfarande i människans läge. Var false (#3777) när vägen var
 * avstängd; tillståndet, adressformatet och domänbytet är provade i node (tests/state.test.mjs, tests/url-state.test.mjs).
 */
export const GEOLOGIC_ENABLED = true;
/** Genvägen `?geologi=1` (#3778, den dolda förhandsvisningen): fungerar som förut och behövs inte när GEOLOGIC_ENABLED är på. */
const PREVIEW_FLAG = /(?:^|[?&])geologi=1(?:&|$)/;
export const geologicPreview = search => PREVIEW_FLAG.test(String(search ?? ''));
/** Får adressen läsa och skriva jordens läge (`d` och `ma`)? Ja när det är slaget på för alla (GEOLOGIC_ENABLED, #4659) eller genvägen ?geologi=1 är begärd. */
export const geologicAllowed = (search = globalThis.location?.search) => GEOLOGIC_ENABLED || geologicPreview(search);
/** Jordens läge, tiden i miljoner år före nutid (`ma`): 0 är i dag. Övre gränsen är rund och generös; de riktiga gränserna kommer ur data/geologi.json i #3778. */
export const GEOLOGIC_MIN_MA = 0;
export const GEOLOGIC_MAX_MA = 4600;
/** Ett värde för `ma` ur en länk eller ett sparat tillstånd: ett tal inom gränserna, annars null. */
export const geologicMa = value => (typeof value === 'number' && Number.isFinite(value) ? Math.max(GEOLOGIC_MIN_MA, Math.min(GEOLOGIC_MAX_MA, value)) : null);
/**
 * Gäller en post (ett lager eller en fokustyp) i domänen? Fältet `domains` är valfritt: en post utan det gäller i människans
 * historia, så inget befintligt lager eller ingen befintlig typ ändras. Tillståndets `domain` (#3777) är standardvärdet tills
 * jordens läge slås på (GEOLOGIC_ENABLED).
 */
export const appliesIn = (post, domain = DEFAULT_DOMAIN) => (post?.domains ?? [DEFAULT_DOMAIN]).includes(timeDomain(domain));
/** Det som är fel med fältet `domains` på en post, som en mening, eller null (ett fält som saknas är inget fel). */
export function domainsProblem(post) {
  const d = post?.domains;
  if (d == null) return null;
  if (!Array.isArray(d) || !d.length || d.some(v => !TIME_DOMAINS.includes(v))) return `domains ska vara en lista med ${TIME_DOMAINS.join(' och/eller ')}.`;
  return null;
}
export const FOCUS_TYPES = ['war', 'empire', 'religion', 'route', 'theme', 'place']; // theme (#398) och place (#579): ett tema och en plats är fokus, inget eget läge; varje typ har en post i js/focus/ (#1327)

// ---------------------------------------------------------------------------------------------------------
// Lägeskontraktet (#893, beslut docs/beslut/2026-11-08-lagen.md)
//
// Besökaren är alltid i Utforska, och ovanpå det i noll eller flera lägen: Fokus, Tur, Lektion, Jakt, Intervall
// (tidsintervallet, #755, js/controllers/range.js) och Jämför (två tider, #3485, js/controllers/compare.js). Varje läge börjar med store.enter(läge, ögonblicksbild) och slutar med store.leave([...lägen]).
// Tabellen MODE_RULES nedan säger vad som händer när ett läge börjar medan ett annat pågår, och vad en utgång
// får återställa. Samma tabell står i docs/arkitektur.md och prövas i tests/state.test.mjs.
//
// Tre regler:
// 1. Ett läge som börjar avslutar eller stoppas av de lägen som tabellen säger; resten pågår samtidigt.
// 2. En utgång återställer bara ur ögonblicksbilder från de lägen som själva slutar (aldrig ur ett annat läge), och
//    bara de fält som alla lägen som slutar tillåter. Det läge som avslutade dem tar över sina egna fält.
// 3. Den som laddar något innan ett läge börjar (till exempel ett rike i Fokus) tar en biljett (ticket) och får bara
//    börja läget om biljetten fortfarande gäller (current): ingen nyare begäran om samma läge och inget läge som
//    krockar har börjat under tiden.

/** Lägena utöver Utforska, som alltid ligger underst. */
export const MODES = ['fokus', 'tur', 'lektion', 'jakt', 'intervall', 'jamfor'];

/**
 * Lägenas regler.
 * - when[annat läge]: vad som händer när läget börjar medan det andra pågår:
 *   'avslutar' (det andra slutar först), 'stoppas' (läget börjar inte), 'samtidigt' (båda pågår) eller
 *   'villkor' (beror på år eller tur och kontrolleras i lägets egen modul; förklaringen står i docs/arkitektur.md).
 * - restore: vad en utgång återställer ur ögonblicksbilden från när läget började. Året står alltid kvar.
 * - restoreFor (valfri): restore för en viss sort av läget (för Fokus fokustypen, #3467); saknas sorten gäller restore.
 * - takes: vad läget tar över när det avslutar ett annat läge; de fälten återställs då inte.
 */
export const MODE_RULES = {
  fokus: {
    when: { tur: 'avslutar', lektion: 'stoppas', jakt: 'samtidigt', intervall: 'avslutar', jamfor: 'avslutar' },
    restore: [], takes: ['focus', 'camera'],
    // Ett tema äger sina lager och sin kamera medan det pågår och återställer dem när det slutar, samma princip som turen (#3467,
    // beslut 2026-12-12-tema-forvarning-och-aterstallning.md; ersätter "lagren står kvar efteråt" från #398). Övriga fokustyper
    // (krig, rike, religion, resa, plats) återställer som förut inget. Fokustypen står i lägets post ({ mode, snapshot, kind }).
    restoreFor: { theme: ['layers', 'camera', 'tag'] },
  },
  tur: {
    when: { fokus: 'avslutar', lektion: 'samtidigt', jakt: 'samtidigt', intervall: 'avslutar', jamfor: 'avslutar' },
    // Turen släpper vyns urval efter ögonblicksbilden och återställer det när den slutar (#1181), som lektionen.
    restore: ['layers', 'focus', 'camera', 'tag'], takes: ['layers', 'focus', 'camera'],
    timeLock: 'låst', // turen styr tiden: reglaget går inte att dra, klicka eller flytta med tangenter eller stegknappar (#1322)
  },
  lektion: {
    // Lektionen börjar före sin tur (js/ui/lesson.js); en jakt utanför lektionens år avslutas.
    // Lektionen visar alltid alla händelser i lektionens år (#1139, beslut 2026-11-11): när den börjar släpps vyns urval
    // (tag, till exempel Översikt) och utgången återställer urvalet som det var, tillsammans med lagren.
    when: { fokus: 'avslutar', tur: 'samtidigt', jakt: 'villkor', intervall: 'avslutar', jamfor: 'avslutar' },
    restore: ['layers', 'camera', 'tag'], takes: ['layers', 'focus', 'camera'], // aldrig fokus: utgången behåller lektionens år (#881)
    timeLock: 'lektionsår', // reglaget stannar inom lektionens år (turens lock.years), och en tur i lektionen låser det helt (#1322)
  },
  jakt: {
    // I en lektion bara uppdrag inom lektionens år (#741, #795)
    when: { fokus: 'samtidigt', tur: 'samtidigt', lektion: 'villkor', intervall: 'avslutar', jamfor: 'avslutar' },
    restore: [], takes: [],
  },
  intervall: {
    // Uppspelning och dragning i tidslinjen stänger också intervallet (js/controllers/range.js); de är inga lägen
    when: { fokus: 'avslutar', tur: 'stoppas', lektion: 'stoppas', jakt: 'stoppas', jamfor: 'avslutar' },
    restore: [], takes: ['focus'],
  },
  jamfor: {
    // Jämför två tider (#3485, beslut 2026-12-13): två år på samma glob med ett reglage mellan. Jämförelsen äger tiden (två årtal, en
    // delning av klotet) och är därför exklusiv: den avslutar Fokus och intervallet (som också äger tidsfönstret), och stoppas av tur, lektion
    // och jakt, som styr tiden eller kräver ett år. Omvänt avslutas jämförelsen av allt av det som börjar. Inget återställs vid utgången:
    // huvudtidens år står kvar, och den andra tiden är bara en bild som släpps.
    when: { fokus: 'avslutar', tur: 'stoppas', lektion: 'stoppas', jakt: 'stoppas', intervall: 'avslutar' },
    restore: [], takes: ['focus'],
  },
};

/**
 * Tidslåset (#1322): vad besökaren får göra med reglaget medan lägena pågår (drag, klick, tangenter och stegknappar; det som
 * ett läge själv sätter, till exempel en turs steg, går alltid). Det strängaste läget gäller.
 * active: de pågående lägena ([{ mode }] eller lägesnamn), lessonYears: lektionens år [från, till] eller null.
 * Ger { locked: true } (reglaget är låst), { locked: false, from, to } (bara inom de åren) eller null (fritt).
 */
export function timeLock(active, lessonYears = null) {
  const rules = active.map(x => MODE_RULES[x.mode ?? x]?.timeLock).filter(Boolean);
  if (rules.includes('låst')) return { locked: true };
  if (rules.includes('lektionsår') && lessonYears) return { locked: false, from: lessonYears[0], to: lessonYears[1] };
  return null;
}

/** Vad som händer när läget mode börjar medan other pågår ('samtidigt' när tabellen inte säger något). */
export function modeRelation(mode, other) {
  return MODE_RULES[mode]?.when?.[other] ?? 'samtidigt';
}

/** Vad ett pågående läge ({ mode, kind }) får återställa: restoreFor för lägets sort när den finns (#3467), annars restore. */
export function restoreFields(x) {
  const rule = MODE_RULES[x?.mode];
  return (x?.kind != null ? rule?.restoreFor?.[x.kind] : null) ?? rule?.restore ?? [];
}

/**
 * Vad en utgång återställer (regel 2). active: de pågående lägena [{ mode, snapshot }] i den ordning de började;
 * leaving: lägena som slutar nu; takenBy: läget som avslutade dem, eller null när besökaren själv lämnade.
 * Ger ett objekt med de fält ur ögonblicksbilden som ska återställas (tomt när inget ska det).
 */
export function exitRestore(active, leaving, takenBy = null) {
  const going = active.filter(x => leaving.includes(x.mode) && x.snapshot);
  const outer = going[0]; // det läge som började först har bilden från före alla de andra
  if (!outer) return {};
  const taken = new Set(takenBy ? MODE_RULES[takenBy]?.takes ?? [] : []);
  // Det strängaste läget bestämmer: ett fält återställs bara när alla lägen som slutar (och har en bild) tillåter det
  const fields = restoreFields(outer)
    .filter(f => going.every(x => restoreFields(x).includes(f)) && !taken.has(f));
  return Object.fromEntries(fields.filter(f => outer.snapshot[f] !== undefined).map(f => [f, outer.snapshot[f]]));
}

/**
 * Ett lager med tillståndet och dess åtgärder. Varje åtgärd ändrar state och meddelar prenumeranterna
 * med { type, state }, där type är 'year', 'focus', 'selected', 'layers', 'filters', 'tag', 'calm', 'range' eller 'mode'.
 */
export function createStore(state = createState()) {
  const subscribers = new Set();
  const notify = type => { for (const fn of [...subscribers]) fn({ type, state }); };
  // Lägeskontraktet (#893): hur varje läge avslutas i gränssnittet, och räknare för biljetterna (regel 3)
  const exits = {};
  let epoch = 0;
  const seq = {}, enteredAt = {};
  const isActive = mode => state.modes.some(x => x.mode === mode);
  const bump = mode => { seq[mode] = (seq[mode] ?? 0) + 1; };
  return {
    state,
    /** Det översta läget som pågår, eller 'utforska'. */
    get mode() { return state.modes.at(-1)?.mode ?? 'utforska'; },
    /** Pågår läget? */
    active: isActive,
    /** fn(takenBy) avslutar läget i gränssnittet när ett annat läge som avslutar det börjar (MODE_RULES). */
    onExit(mode, fn) { exits[mode] = fn; },
    /** Får läget börja nu? Nej när ett läge som pågår stoppar det. */
    // Jordens läge stoppar alla lägen (#3779, genomgången i docs/forstudier/2026-12-17-jordens-lage-avstangningar.md): Fokus, Tur, Lektion, Jakt,
    // Intervall och Jämför hör till människans år. Då kan inget av dem startas av en länk, en knapp eller ett tangenttryck; Pangea-turen
    // (8.3, #1520) får en egen post här när den finns.
    canEnter(mode) { return state.domain !== 'geologic' && !state.modes.some(x => x.mode !== mode && modeRelation(mode, x.mode) === 'stoppas'); },
    /**
     * Läget börjar. snapshot är ögonblicksbilden från före läget (år, lager, fokus, kamera, kategorier), eller null; en funktion
     * anropas först när lägena som det avslutar har slutat (#3467), så att bilden inte får med ett avslutat lägets lager.
     * kind (valfri) är lägets sort, för Fokus fokustypen ('theme', 'place' …), som väljer restoreFor (#3467).
     * Lägen som det avslutar slutar först, genom sina onExit. Pågår läget redan behålls den första bilden (till
     * exempel Bakåt och Framåt i samma tur). Ger false när ett annat läge stoppar det.
     */
    enter(mode, snapshot = null, { kind = null } = {}) {
      if (!this.canEnter(mode)) return false;
      for (const x of [...state.modes]) {
        if (x.mode === mode || modeRelation(mode, x.mode) !== 'avslutar') continue;
        exits[x.mode]?.(mode);
        if (isActive(x.mode)) this.leave([x.mode], mode); // om gränssnittet inte lämnade läget själv
      }
      epoch++; enteredAt[mode] = epoch; bump(mode);
      if (!isActive(mode)) {
        const bild = typeof snapshot === 'function' ? snapshot() : snapshot;
        state.modes.push({ mode, snapshot: bild ?? null, ...(kind != null ? { kind } : {}) });
      }
      notify('mode');
      return true;
    },
    /**
     * Lägena slutar (de som inte pågår hoppas över). takenBy: läget som avslutade dem, eller null när besökaren
     * själv lämnade. Ger det som ska återställas ur ögonblicksbilden (exitRestore, regel 2).
     */
    leave(modes, takenBy = null) {
      const list = [].concat(modes);
      for (const m of list) bump(m); // en utgång är också en nyare begäran: en biljett från före den gäller inte
      if (!list.some(isActive)) return {};
      const restore = exitRestore(state.modes, list, takenBy);
      state.modes = state.modes.filter(x => !list.includes(x.mode));
      epoch++;
      notify('mode');
      return restore;
    },
    /** En biljett för att börja läget när det som behövs har laddats (regel 3). */
    ticket(mode) { bump(mode); return { mode, seq: seq[mode], epoch }; },
    /** Gäller biljetten? Nej när läget har begärts, börjat eller slutat igen, eller ett läge som krockar har börjat. */
    current(ticket) {
      if (seq[ticket.mode] !== ticket.seq) return false;
      return !MODES.some(m => m !== ticket.mode && modeRelation(ticket.mode, m) !== 'samtidigt' && (enteredAt[m] ?? 0) > ticket.epoch);
    },
    /** fn({ type, state }) anropas efter varje ändring. Returnerar en funktion som avslutar prenumerationen. */
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    /** Omritningens beräknade värden (år, fönster m.m.). Meddelar 'year' bara när året faktiskt ändrades. */
    mirror(values) {
      const before = state.year;
      Object.assign(state, values);
      if ('year' in values && values.year !== before) notify('year');
    },
    /** Det man följer i fokusläget: focus (eller null), och kriget eller resan när det är sådant fokus. */
    setFocus(focus, { war = null, route = null } = {}) {
      state.focus = focus ?? null;
      state.focusWar = focus ? war : null;
      state.focusRoute = focus ? route : null;
      notify('focus');
    },
    setSelected(id) {
      state.selectedId = id ?? null;
      notify('selected');
    },
    /** Språken på jordgloben (#5229): { lage, vald } eller null. */
    setSprak(sprak) {
      state.sprak = sprak ?? null;
      notify('sprak');
    },
    /** Valen i Lager, som { lager-id: true/false } (LayerMenu.on). */
    setLayers(on) {
      state.layers = on;
      notify('layers');
    },
    /** Kategorierna som syns. */
    setFilters(filters) {
      state.filters = filters;
      notify('filters');
    },
    /** Taggen som vyn visar (#555), till exempel 'framsteg', eller null för alla händelser. */
    setTag(tag) {
      state.tag = tag ?? null;
      notify('tag');
    },
    /** Platsen där Spela har stannat (#4181): ringas in på globen och i Platt vy tills uppspelningen går vidare. */
    setPauseRing(id) {
      state.pauseRing = id ?? null;
      notify('pauseRing');
    },
    setCalm(on) {
      state.calm = !!on;
      notify('calm');
    },
    /**
     * Byter tidsdomän (#3777): 'human' eller 'geologic' (ett okänt värde är människans). ma är jordens tid i miljoner år före
     * nutid och används bara i 'geologic'. Regeln i lägeskontraktet (docs/arkitektur.md): **ett domänbyte avslutar tur, lektion,
     * fokus, jakt, intervall och jämförelse** och släpper det valda objektet, eftersom ett läge hör till en tidsskala. Lägena
     * avslutas genom sina onExit (som får 'domain' som takenBy) och sedan leave; ett domänbyte återställer inget ur deras
     * ögonblicksbilder, eftersom bilden hör till den andra domänen. year behåller människoåret. Byter bara ma när domänen är
     * densamma. Ger true när domänen bytte.
     */
    setDomain(domain, { ma = null } = {}) {
      const next = timeDomain(domain);
      const nextMa = next === 'geologic' ? geologicMa(ma) : null;
      if (next === state.domain) {
        if (nextMa === state.ma) return false;
        state.ma = nextMa;
        notify('ma');
        return false;
      }
      for (const x of [...state.modes]) exits[x.mode]?.('domain');
      this.leave([...MODES], 'domain'); // de som onExit inte lämnade själva
      state.focus = null; state.focusWar = null; state.focusRoute = null;
      state.range = null; state.compare = null; state.selectedId = null;
      state.domain = next;
      state.ma = nextMa;
      notify('domain');
      return true;
    },
    /** Tidsintervallet (#755): { from, to } med from < to, eller null för ett enskilt år. */
    setRange(range) {
      state.range = range ? { from: Math.min(range.from, range.to), to: Math.max(range.from, range.to), ...(typeof range.period === 'string' && range.period ? { period: range.period } : {}) } : null;
      notify('range');
    },
  };
}

/**
 * Tillståndet som JSON-vänligt objekt: år, kamera, fokus, lager, kategorier och Lugn rörelse, och slutåret
 * (yearEnd) när ett tidsintervall är valt (#755). camera = { lat, lon, zoom } från globen (Globe.view), eller null.
 * yearEnd är ett valfritt tillägg: utan det är tillståndet ett år som förut, så STATE_VERSION är oförändrad.
 */
export function toJSON(state, camera = null) {
  const round = (x, n) => Math.round(x * 10 ** n) / 10 ** n;
  return {
    v: STATE_VERSION,
    year: round(state.year, 4),
    camera: camera ? { lat: round(camera.lat, 2), lon: round(camera.lon, 2), zoom: round(camera.zoom, 2) } : null,
    focus: state.focus ? `${state.focus.type}:${state.focus.id}` : null,
    layers: Object.keys(state.layers).filter(k => state.layers[k]).sort(),
    filters: [...state.filters].sort(),
    tag: state.tag ?? null,
    calm: !!state.calm,
    ...(state.range ? { yearEnd: Math.round(state.range.to), ...(state.range.period ? { period: state.range.period } : {}) } : {}),
    // Jordens läge (#3777): domain och ma skrivs bara där. I människans läge är JSON:en oförändrad, så gamla länkar och sparade tillstånd är orörda
    ...(timeDomain(state.domain) !== DEFAULT_DOMAIN ? { domain: timeDomain(state.domain), ...(geologicMa(state.ma) != null ? { ma: round(geologicMa(state.ma), 4) } : {}) } : {}),
  };
}

/** Det man följer som { type, id } ur `<typ>:<id>` i adressen (#1324), eller null när formen eller typen är okänd (FOCUS_TYPES). */
export function parseFocusKey(text) {
  const m = typeof text === 'string' && text.match(/^([a-z]+):([A-Za-z0-9_-]+)$/);
  return m && FOCUS_TYPES.includes(m[1]) ? { type: m[1], id: m[2] } : null;
}

/**
 * Läser tillståndet ur JSON (en sträng eller ett objekt från toJSON). Kontrollerar typerna, rättar
 * kameran inom jordens gränser och hoppar över okända fält. Ett fel kastas med en förklaring på svenska;
 * då ska den som anropar behålla det vanliga startläget.
 */
export function fromJSON(value) {
  const doc = typeof value === 'string' ? JSON.parse(value) : value;
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('Tillståndet är inte ett objekt.');
  if (doc.v !== STATE_VERSION) throw new Error(`Okänd version av tillståndet: ${doc.v}.`);
  if (typeof doc.year !== 'number' || !Number.isFinite(doc.year)) throw new Error('Året saknas eller är inte ett tal.');
  const words = (list, what) => {
    if (list == null) return [];
    if (!Array.isArray(list) || list.some(x => typeof x !== 'string' || !/^[a-z0-9-]+$/.test(x))) throw new Error(`${what} ska vara en lista med id.`);
    return [...new Set(list)].sort();
  };
  let focus = null;
  if (doc.focus != null) {
    const parsed = parseFocusKey(doc.focus);
    if (!parsed) throw new Error(`Okänt fokus: ${doc.focus}.`);
    focus = `${parsed.type}:${parsed.id}`;
  }
  let camera = null;
  if (doc.camera != null) {
    const { lat, lon, zoom } = doc.camera;
    if (![lat, lon, zoom].every(x => typeof x === 'number' && Number.isFinite(x))) throw new Error('Kameran ska ha lat, lon och zoom som tal.');
    const clean = x => Number(x.toFixed(6)); // utan flyttalsbrus från omräkningen
    camera = { lat: clean(Math.max(-90, Math.min(90, lat))), lon: clean(((((lon + 180) % 360) + 360) % 360) - 180), zoom: clean(Math.max(0.8, Math.min(3.2, zoom))) };
  }
  // Slutåret (#755) är valfritt: saknas det, är det inget tal eller inte efter året, öppnas tillståndet som ett år
  const yearEnd = typeof doc.yearEnd === 'number' && Number.isFinite(doc.yearEnd) && Math.round(doc.yearEnd) > doc.year ? Math.round(doc.yearEnd) : null;
  const tag = typeof doc.tag === 'string' && /^[a-z0-9-]+$/.test(doc.tag) ? doc.tag : null;
  // Jordens läge (#3777): domain och ma läses bara när domänen är en känd annan än människans; annars hoppas de över som okända fält
  const domain = timeDomain(doc.domain) !== DEFAULT_DOMAIN ? timeDomain(doc.domain) : null;
  return { v: STATE_VERSION, year: doc.year, camera, focus: domain != null ? null : focus, layers: words(doc.layers, 'Lagren'), filters: words(doc.filters, 'Kategorierna'), tag, calm: !!doc.calm,
    ...(yearEnd != null && domain == null ? { yearEnd } : {}), // intervallet hör till människans läge: ett domänbyte avslutar det
    ...(domain != null ? { domain, ma: geologicMa(doc.ma) } : {}),
    // Epokens id (#980) hör till intervallet och är bara en etikett; visningen kontrollerar att åren stämmer
    ...(yearEnd != null && domain == null && typeof doc.period === 'string' && /^[a-z0-9-]+$/.test(doc.period) ? { period: doc.period } : {}) };
}
