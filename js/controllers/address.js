// Tillståndet i adressen (#501) och delbara länkar (#64). Formatet står i js/url-state.js och docs/arkitektur.md.
//
// - Vid start läses hashen: lagren, kategorierna, året, fokus och kameran ställs in i den ordningen
//   (fokus behåller året när det ligger inom spannet, och kameran sätts sist så att fokus inte flyttar den).
// - Därefter skrivs tillståndet i adressen med history.replaceState eller pushState. En ny post i historiken
//   (bakåt/framåt) blir det bara vid större steg: nytt fokus, ändrade lager eller kategorier, eller ett årshopp
//   som har stått still en stund. Uppspelning och vridning av globen ersätter den nuvarande posten.
// - Bakåt och framåt (popstate) läser hashen och ställer in vyn igen.
// - En guidad tur i länken (t och s, eller den äldre ?tur=<id>) startar turen vid rätt steg i stället för att
//   ställa in vyn (#736). Medan turen pågår skriver adressen turens id och steg, så att Dela ger en länk till
//   steget och Bakåt går till föregående steg. När turen avslutas försvinner t och s ur adressen.
// - Lektionsläget (m=lektion, #795) hör till en tur: en länk med t och m=lektion startar turen som lektion (js/ui/lesson.js).
//   Medan läget pågår skriver adressen m=lektion, så att omladdning, Dela och Bakåt/Framåt ger samma läge. Bakåt till en
//   adress utan m (eller utan tur) avslutar läget; Framåt startar det igen.
// - Ett tidsintervall (#755) står som y (från) och y2 (till). Det ställs in efter året och i stället för ett fokus, eftersom
//   intervallet och Fokus utesluter varandra; en adress utan y2 stänger ett intervall som är valt.
// - Felkanalen (#1324): vad i länken som inte gick att öppna (en tur, något att följa eller ett år) samlas i en lista med
//   { kind, why, value }. js/url-state.js (decodeProblems) lägger dit det som inte går att tolka; här läggs det till som bara
//   datan kan avgöra (turen eller kriget finns inte). Listan går till raden (js/controllers/link-notice.js). Länken öppnas
//   som förut och adressen skrivs inte om till något annat än förut.
// - Knappen Dela kopierar länken, eller öppnar telefonens delningsmeny där den finns.
// - Versionsräknaren (#865, #893): varje inställning av vyen (start, länk, Bakåt/Framåt) får ett nytt nummer, och bara
//   den senaste får skriva år och kamera efter en väntan. Medan den pågår skrivs inget i adressen. Bakåt och Framåt
//   lyssnas på redan innan startens egen inställning är klar, så att en vy som byts medan ett fokus laddas inte går
//   förlorad. Vilka lägen som får börja står i lägeskontraktet (MODE_RULES i js/state.js).

import { toJSON, geologicAllowed } from '../state.js';
import { FIRST } from './back.js';
import { encodeHash, decodeHash, decodeProblems, decodeTour, decodeMission, decodeMode, decodeRole, decodeDuk, isNewStep, decodeFlat, LESSON_MODE, FLAT_MODE, DUK_VIEW } from '../url-state.js';
import { ui } from '../i18n.js';
import { t, formatYear, formatMa } from '../model.js';
import { imageAliases } from '../layers/images.js';
import { utanProva } from '../prova.js';

const POLL_MS = 700;
/** En länk med d=geologic (#3779): jordens läge har varken tur, lektion, uppdrag eller jämförelse, så de fälten i hashen läses inte. */
const isGeoLink = hash => geologicAllowed() && new URLSearchParams(String(hash ?? '').replace(/^#/, '')).get('d') === 'geologic';

export function createAddress(app) {
  const { state, globe, timeline, layers, panel, data, views } = app;
  const allCategories = [...new Set(data.events.map(e => e.category))].sort();
  let written = null, writtenHash = '', seenHash = '';
  // Den äldre, korta formen ?c=lat,lon,zoom används bara vid första läsningen. När den har
  // översatts till den vanliga hashen tas c bort ur frågesträngen, så att Dela ger en enda
  // kanonisk adress.
  let legacyCameraInSearch = false;
  // version räknas upp för varje inställning av vyen; done är den senaste som är klar. Skiljer de sig pågår en
  // inställning, och då skrivs inget i adressen. En överspelad inställning skriver inte längre (#865, #893).
  let version = 0, done = 0;
  let holding = false; // step() pågår: ingenting skrivs förrän alla ändringar är gjorda
  let held = false; // hold(): språkvyns scen ligger överst (#5229)

  const current = () => toJSON(state, globe.view);
  const position = () => app.tour?.position ?? null;
  const mission = () => app.hunt?.missionId ?? null; // elevuppdraget som pågår (#741)
  // Platsens karta (regionvyn) är ingen egen yta i adressen: medan den är öppen står m kvar som det var före den
  const regionOn = () => ['region-view', 'globe-region-view'].some(c => app.$?.('app')?.classList.contains(c));
  const flatNow = () => (regionOn() ? decodeFlat(writtenHash) : !!app.viewMode?.flat);
  const mode = () => (app.lesson?.active ? LESSON_MODE : flatNow() ? FLAT_MODE : null); // lektionsläget (#795), annars ytan (#5722)
  // Adresser som sidan själv har skrivit för globen. En adress utan m går till globen bara när den är en av dem (Bakåt och Framåt); en
  // länk eller en ändrad adress utan m lämnar besökarens Platt karta kvar (#3501)
  const globeViews = new Set();
  const noteSurface = hash => { if (!flatNow()) globeViews.add(hash); };
  const surfaceFor = flat => (flat ? true : globeViews.has(location.hash) ? false : null);
  /** Byter till den yta som adressen anger (#5722); null lämnar ytan. Platsens karta sköter sin egen yta. */
  function applySurface(flat) {
    const vm = app.viewMode;
    if (flat === null || !vm || regionOn() || vm.flat === flat) return;
    const surface = flat ? 'flat' : 'globe';
    if (vm.pending && vm.animate) vm.animate(surface); else vm.setSurface(surface);
  }
  const compareNow = () => (app.compare?.active ? { year: app.compare.year, split: app.compare.split } : null); // jämförelsen (#3550)
  const view = () => (app.duk?.active ? DUK_VIEW : null); // duken (#4223) hör till lektionen
  const hashOf = (json, tour = null) => encodeHash(json, allCategories, tour, mission(), mode(), compareNow(), view());
  /** Sidans adress utan den äldre ?tur= (turen står i hashen när den väl har startat). */
  const search = () => {
    const q = new URLSearchParams(location.search);
    q.delete('tur');
    if (legacyCameraInSearch) q.delete('c');
    const t = q.toString();
    return t ? `?${t}` : '';
  };
  /** Den korta kameradressen från äldre länkar: behåll aktuellt år och vanliga lager. */
  function legacyCamera() {
    const c = new URLSearchParams(location.search).get('c');
    if (!c) return null;
    // decodeHash har redan samma validering och begränsning av latitud, longitud och zoom
    // som vanliga delningslänkar. Ett hash-år behövs bara för formatet och tas från startvyn.
    const view = decodeHash(`#y=${timeline.year}&c=${encodeURIComponent(c)}`);
    if (!view?.camera) return null;
    legacyCameraInSearch = true;
    return view;
  }
  /** Det som nu står i adressen räknas som skrivet, så att det inte skrivs en gång till. */
  function settle() { written = current(); writtenHash = seenHash = hashOf(written, position()); noteSurface(writtenHash); }

  /** Finns det man följer i datan? (en gammal länk kan peka på något som har bytt namn) */
  function focusExists(key) {
    const [type, id] = key.split(':');
    // Posten (js/focus/, #1327) kan svara direkt för krig och riken; det som laddas först vid fokus har ingen
    // exists(), och då avbryter startFocus själv om det saknas
    return app.focusTypes.get(type)?.exists?.(id) ?? true;
  }

  /**
   * Visar felkanalens problem för en länk (#1324): det som inte gick att tolka (decodeProblems) och det som `found` har
   * lagt till (det som saknas i datan). Ett problem per slag, och den som saknas i datan gäller före formen.
   */
  function announce(hash, search, found = []) {
    const all = [...found, ...decodeProblems(hash, search)];
    const order = ['tour', 'focus', 'mission', 'tag', 'year', 'compare'];
    app.linkNotice?.show(order.flatMap(kind => all.filter(p => p.kind === kind).slice(0, 1)));
  }

  /** Varför en tur i länken inte startade (#1324): 'fetch' när turerna inte gick att hämta, annars 'missing'. */
  const tourProblem = id => ({ kind: 'tour', why: app.lesson?.whyNot(id) === 'fetch' ? 'fetch' : 'missing', value: id });

  /** Ställer in vyn efter en läst hash (decodeHash). Ger det som saknas i datan (felkanalen, #1324), eller null när en nyare adress tog över. */
  async function apply(s) {
    const found = [];
    const focusId = s.focus?.split(':')[1] ?? ''; // namnet i raden är id:t, utan typen
    const mine = ++version;
    app.store.ticket('fokus'); // adressen är en nyare begäran om Fokus, också när den inte har något: ett äldre fokus som laddas börjar inte
    app.clearFocusNotice?.(); // beskedet "platsen är inte tillgänglig" hörde till den förra länken; startFocus visar det igen om den här också saknar något (#1162)
    try {
      if (s.layers) {
        // Äldre lager-id i en delad länk (l=images) pekar på lagrets nuvarande id (aliases i data/bildlager.json, #1325)
        const renamed = imageAliases(data.imageLayers);
        const want = new Set(s.layers.map(name => renamed[name] ?? name));
        for (const name of Object.keys(layers.on)) {
          const on = want.has(name);
          if (!!layers.on[name] !== on) { layers.set(name, on); layers.onChange(name, on); }
        }
      }
      // Urvalet hör till den förinställda vyn och måste sättas efter lagren: varje enskilt lagerval lämnar annars vyn.
      layers.setTag(views?.tags?.[s.tag] ? s.tag : null);
      if (s.tag && views?.tags && !views.tags[s.tag]) found.push({ kind: 'tag', why: 'missing', value: s.tag }); // urvalet i länken finns inte (#5108, F-39)
      if (s.filters) panel.setFilters(s.filters.filter(c => allCategories.includes(c)));
      timeline.pause();
      // Jordens läge (#3777, #3778): en länk med d=geologic sätter domänen och tiden (ma) och rör inget i människans läge; en länk i
      // människans läge när sidan står i jordens läge byter tillbaka först (domänbytet avslutar fokus, tur och intervall).
      if (s.domain === 'geologic') {
        app.store.setDomain('geologic', { ma: s.ma });
        applySurface(surfaceFor(s.flat));
        if (s.camera) { globe.flyTo(s.camera.lat, s.camera.lon, 600); globe.setZoom(s.camera.zoom); }
        app.refresh();
        return found;
      }
      if (state.domain === 'geologic') app.store.setDomain('human');
      // Tidsintervallet (#755): en adress med y2 och utan fokus väljer intervallet, annars stängs ett valt intervall
      const wantRange = s.yearEnd != null && !s.focus;
      // Jämförelsen (#3550) hör till en vy utan fokus och utan intervall; annars lämnas den
      const wantCompare = !s.focus && !wantRange ? s.compare ?? null : null;
      if (!wantCompare && app.compare?.active) app.compare.stop();
      if (!wantRange) app.range?.close({ redraw: false });
      // En vanlig vy lämnar fokuset före årsvalet. Annars klämmer tidsreglagets fokusspann
      // det nya året till den gamla gränsen när fokuset redan har laddats klart (#1251).
      if (!s.focus && state.focus) app.endFocus(false);
      timeline.year = s.year;
      if (wantRange && !app.range?.set(s.year, s.yearEnd, s.period ?? null)) app.range?.close({ redraw: false });
      const focusNow = state.focus ? `${state.focus.type}:${state.focus.id}` : null;
      if (s.focus !== focusNow) {
        if (s.focus && focusExists(s.focus)) {
          let started = false, crashed = false;
          try { started = await app.startFocus(s.focus, { fromAddress: true }); } catch (err) { crashed = true; console.warn('Fokus i länken kunde inte öppnas', err); }
          // Medan fokuset laddades kan en nyare adress ha tagit över, eller ett läge som krockar (en tur, en lektion) ha
          // börjat; då började fokuset inte (lägeskontraktet, #893). Den nya ägaren har året och kameran, och den gamla
          // adressen skriver inte över dem (#865)
          if (mine !== version) return null;
          if (!started) {
            // Typen sa nej utan att ett läge eller en nyare adress stod i vägen och utan eget besked (tema och plats har ett): id:t finns inte
            if (!crashed && app.store.canEnter('fokus') && app.$('focus-notice').hidden) found.push({ kind: 'focus', why: 'missing', value: focusId });
            return found;
          }
          timeline.year = s.year; // fokus kan ha flyttat året till sin start
        } else {
          if (s.focus) found.push({ kind: 'focus', why: 'missing', value: focusId }); // typen har sagt att id:t inte finns
          if (state.focus) app.endFocus();
        }
      }
      // En länk till ett stopp på en resa och Bakåt eller Framåt mellan stoppen visar stoppet i pausraden igen (#1380)
      if (state.focusRoute) app.playback.restoreStop();
      if (wantCompare && app.openCompare) {
        const why = await app.openCompare(wantCompare);
        if (mine !== version) return null;
        if (why) found.push({ kind: 'compare', why, value: '' }); // smal skärm, Platt vy eller ett läge som stoppar: vanlig vy och ett besked
      }
      applySurface(surfaceFor(s.flat));
      if (s.camera) { globe.flyTo(s.camera.lat, s.camera.lon, 600); globe.setZoom(s.camera.zoom); }
      app.refresh();
    } finally {
      // En nyare inställning har annars redan tagit över (done och settle är dess)
      if (mine === version) { done = mine; settle(); }
    }
    return mine === version ? found : null; // null: en nyare adress har tagit över, och den berättar själv
  }

  /**
   * Startar turen i en länk ({ id, step } från decodeTour), som lektion när länken har m=lektion och turen är en
   * lektionstur (#795). Läget börjar före turen, så att första steget redan ligger inom låset. Ger false när turen
   * inte finns. Utan m, eller för en tur som inte är en lektion, blir det en vanlig tur.
   */
  async function applyTour(tl, lessonWanted = false, teacher = false, duk = false) {
    const tour = app.tour, lesson = app.lesson;
    if (!tl || !tour) return false;
    await tour.load(); // turfilerna hämtas först nu, när en länk behöver dem (#4247)
    const asLesson = lessonWanted && !!lesson?.canStart(tl.id);
    if (lessonWanted && !asLesson) lesson?.explain(tl.id); // länken ville ha en lektion men blev en vanlig tur eller ingen alls (#877)
    if (tour.active && tour.position?.id === tl.id) {
      if (asLesson !== !!lesson?.active) { if (asLesson) lesson.enter(tl.id, { teacher, duk }); else lesson.leave(); }
      else if (asLesson) lesson.setDuk(duk); // Bakåt och Framåt mellan duken och bandet (#4223)
      tour.go(tour.stepIndex(tl.step));
      return true;
    }
    if (asLesson) lesson.enter(tl.id, { teacher, duk }); else if (lesson?.active) lesson.leave();
    const ok = tour.start(tl.id, null, tl.step);
    if (!ok && asLesson) lesson.leave();
    return ok;
  }

  /**
   * force: skriv nu, utan att vänta tills vyn står still (flush, #882). push: ändringen blir en egen post i historiken (resans stopp, #1380).
   * overMarker: ett nytt steg tar en öppen ytas markering i historiken i stället för att läggas ovanpå den (step, #5664).
   */
  function write(force = false, push = false, overMarker = false) {
    if (done !== version || holding || held) return; // en inställning av vyen, ett sammanhållet steg eller en scen som håller adressen pågår
    const cur = current(), pos = position();
    const hash = hashOf(cur, pos);
    if (hash === writtenHash) return;
    // Ett nytt steg i turen, eller att turen börjar eller slutar, blir en egen post (Bakåt går till steget innan)
    const tourStep = new URLSearchParams(writtenHash.slice(1)), newTour = (tourStep.get('t') ?? '') !== (pos?.id ?? '') || (tourStep.get('s') ?? '') !== (pos?.step ?? '')
      || (tourStep.get('u') ?? '') !== (mission() ?? '') // ett uppdrag som börjar eller slutar är också ett eget steg
      || (tourStep.get('m') ?? '') !== (mode() ?? '') // och lektionsläget
      || (written?.yearEnd ?? null) !== (cur.yearEnd ?? null) || (written?.period ?? null) !== (cur.period ?? null) // och ett tidsintervall som väljs eller stängs (#755)
      || tourStep.has('j') !== !!compareNow(); // och jämförelsen (#3550); att den andra tiden eller linjen flyttas ersätter bara posten
    // Vänta tills vyn står still, utom när ett läge eller turens steg har bytts: det skrivs direkt (#882, #893)
    if (!force && !newTour && !timeline.playing && hash !== seenHash) { seenHash = hash; return; }
    const url = `${location.pathname}${search()}${hash}`;
    const step = newTour || push || isNewStep(written, cur, { playing: timeline.playing });
    const overCard = step && app.back?.cardOnTop(); // ett öppet korts markering ersätts av vyn, så att den inte blir liggande mitt i historiken (#5346)
    if (overCard || (overMarker && step && app.back?.markerOnTop())) { history.replaceState(null, '', url); app.back.release(); }
    else if (step) history.pushState(null, '', url);
    else history.replaceState(history.state, '', url); // history.state kvar: Tillbaka-markeringen (js/controllers/back.js) skrivs inte över
    written = cur; writtenHash = seenHash = hash;
    noteSurface(hash);
    if (overCard) app.back.sync();
  }

  /**
   * Språkvyns scen (#5229, steg 2) ändrar året medan den ligger överst. Adressen står då stilla, så att Tillbaka bara stänger scenen och året står
   * kvar; efter stängningen skrivs det nya året som vanligt.
   */
  function hold(on) { held = on; }

  /**
   * Flera ändringar av vyn som ett enda steg i historiken (#5664: ett ämne och hoppet till dess närmaste händelse), så att ett Bakåt tar bort båda.
   * Det som står nu skrivs först, sedan körs action utan att något skrivs (också flush inifrån action väntar), och den nya vyn blir en post. Är
   * ämnesarket öppet tar posten arkets markeringsplats.
   */
  function step(action) {
    write(true, false, true);
    holding = true;
    try { action(); } finally { holding = false; }
    write(true, false, true);
  }

  /** Samma vy? Kameran räknas inte, och lagren bara när adressen har dem (en handskriven länk står kvar kort, utan l=). */
  function sameView(shown, address) {
    const a = new URLSearchParams(shown.slice(1)), b = new URLSearchParams(address.slice(1));
    for (const p of [a, b]) p.delete('c');
    if (!b.has('l')) a.delete('l');
    a.sort(); b.sort();
    return a.toString() === b.toString();
  }

  /**
   * Tillbaka har stängt ett kort (#5346): vyn står kvar. Visar posten vi landade på något annat läggs vyn överst igen, så att nästa Tillbaka går
   * till den föregående. Skiljer bara kameran ersätts posten, annars skulle nästa Tillbaka se ut att inte göra något.
   */
  function keepView() {
    const cur = current(), hash = hashOf(cur, position());
    if (hash !== location.hash) {
      const url = `${location.pathname}${search()}${hash}`;
      if (sameView(hash, location.hash)) history.replaceState(null, '', url);
      else history.pushState(null, '', url);
    }
    written = cur; writtenHash = seenHash = hash;
  }

  /**
   * Tillbaka-markeringen har tagits bort (js/controllers/back.js) när ett kort eller en yta stängdes. Det som skrevs medan den låg överst
   * står i den borttagna posten, så posten under får samma adress; annars pekar Dela, omladdning och proven på vyn från före ytan (#5580).
   */
  function restoreWritten() {
    if (writtenHash && location.hash !== writtenHash) history.replaceState(history.state, '', `${location.pathname}${search()}${writtenHash}`);
  }

  /** Läser adressen vid start. Ger true om en giltig länk ställde in vyn. */
  async function start({ read = true } = {}) {
    // Bakåt, Framåt och en ändrad hash lyssnas på före startens egen inställning: ett fokus i länken kan ta tid att
    // ladda, och en vy som byts under tiden ska gälla (fyndet från #888 i #893)
    addEventListener('popstate', async ev => {
      if (app.back?.consume(ev)) return; // Tillbaka stängde en yta (js/controllers/back.js, #5074): vyn läses inte in igen
      // Turen och lektionsläget först, sedan elevuppdraget: i en lektion (#795) avgör låset om jakten får börja, och
      // Bakåt ut ur lektionen ska kunna öppna jakten igen
      const followMission = () => {
        // Elevuppdraget följer adressen: Bakåt till innan jakten avslutar den, Framåt startar den igen (#741)
        const m = isGeoLink(location.hash) ? null : decodeMission(location.hash);
        if (m && m !== mission()) app.hunt?.start(m);
        else if (!m && app.hunt?.active) app.hunt.end(false);
      };
      const geo = isGeoLink(location.hash);
      const tl = geo ? null : decodeTour(location.hash), lessonWanted = !geo && !!decodeMode(location.hash);
      const found = [];
      if (tl) {
        const mine = ++version; // turen tar över från en inställning som pågår
        if (await applyTour(tl, lessonWanted, false, !geo && decodeDuk(location.hash))) { applySurface(surfaceFor(decodeFlat(location.hash))); followMission(); done = mine; settle(); return; }
        done = mine;
        if (!lessonWanted) found.push(tourProblem(tl.id)); // en lektionslänk förklaras av bandet (#877)
      }
      if (app.tour?.active) app.tour.end(); // tar lektionsläget med sig (js/ui/tour.js)
      followMission();
      let t = decodeHash(location.hash, { geologic: geologicAllowed() });
      // En vy utan k= har alla kategorier: utan det här stod förra ämnet kvar på knappen efter Tillbaka (#5346)
      if (t?.layers && !t.filters && t.domain !== 'geologic') t = { ...t, filters: allCategories };
      if (t) apply(t).then(more => { if (more) announce(location.hash, location.search, [...found, ...more]); });
      else { done = ++version; settle(); announce(location.hash, location.search, found); }
    });
    // Länken som den var när sidan öppnades: adressen skrivs om längre ner, och felkanalen ska läsa den ursprungliga
    const hash = location.hash, query = location.search;
    // En tur i länken går före en delad vy; finns turen inte läses resten av länken som vanligt
    // En länk med d=geologic (#3779) har varken tur, lektion, uppdrag eller jämförelse: de hör till människans år
    const geoLink = isGeoLink(hash);
    const tl = read && !geoLink ? decodeTour(hash, query) : null, lessonWanted = !geoLink && !!decodeMode(hash);
    const touring = read && await applyTour(tl, lessonWanted, !!decodeRole(location.hash), !geoLink && decodeDuk(hash));
    if (touring) applySurface(surfaceFor(decodeFlat(hash)));
    // Den vanliga hashen går före den korta, äldre ?c=-formen om båda finns i en länk.
    const s = read && !touring ? (decodeHash(location.hash, { geologic: geologicAllowed() }) ?? legacyCamera()) : null;
    const before = version;
    // Felkanalen (#1324): turen som inte startade (en lektionslänk förklaras av bandet, #877) och det apply() inte hittade
    const found = tl && !touring && !lessonWanted ? [tourProblem(tl.id)] : [];
    if (s) found.push(...(await apply(s) ?? []));
    setInterval(write, POLL_MS);
    // Har Bakåt eller en ändrad hash tagit över medan startens inställning pågick, äger den adressen nu
    if (version !== before + (s ? 1 : 0)) return touring || !!s;
    // Ett elevuppdrag i länken (u, #741) startar efter vyn, så att uppdragets år gäller
    const missionId = read && !geoLink ? decodeMission(location.hash) : null;
    const hunting = !!missionId && !!app.hunt?.start(missionId);
    if (missionId && !hunting && app.hunt?.missions && !app.hunt.missions.some(m => m.id === missionId)) found.push({ kind: 'mission', why: 'missing', value: missionId }); // uppdraget i länken finns inte (#5108, F-39)
    // Startläget får också en adress, så att Bakåt efter första steget kommer tillbaka hit
    settle();
    history.replaceState({ [FIRST]: 1 }, '', `${location.pathname}${search()}${writtenHash}`); // sidans första post (js/controllers/back.js)
    app.back?.release(); // skrevs en markering över (ett kort som öppnades av länken) läggs en ny vid nästa sync
    legacyCameraInSearch = false; // ?c= är nu borta ur adressen (#1141): flaggan hör till första läsningen och nollställs här, inte i settle(), som apply() anropar före den här raden
    // Raden om en trasig länk visas sist, så att ingenting som startade i länken stänger den. En tur i länken läser inte resten
    if (read && !touring) announce(hash, query, found);
    return touring || hunting || !!s;
  }

  /** Länken till vyn som den ser ut nu. ?prova= (#4458) följer inte med i det som delas. */
  function link() {
    return `${location.origin}${location.pathname}${utanProva(search())}${hashOf(current(), position())}`;
  }

  /**
   * Vart länken leder, som en kort rad (#4185): lektionen eller turen med steget, annars året och det man följer i Fokus. Raden följer
   * det som länken bär (encodeHash): en lektion eller tur med steg, annars året (jordens läge: tiden) och Fokus.
   */
  function opens() {
    const tour = app.tour?.tour, step = app.tour?.index ?? 0;
    if (tour && position()) {
      return ui(mode() ? 'share.opens.lesson' : 'share.opens.tour', { title: t(tour.title), n: step + 1, total: tour.steps.length });
    }
    const when = state.domain === 'geologic' ? formatMa(state.ma) : formatYear(Math.round(state.year));
    const f = state.focus?.short ?? state.focus?.title;
    return f ? ui('share.opens.focus', { when, what: String(f) }) : ui('share.opens.year', { when });
  }

  /** Länken till vyn nu och raden om vart den leder, för QR-rutan i lektionsläget (#4185). Skriver länken i adressen, som Dela. */
  function describe() {
    const url = link();
    history.replaceState(history.state, '', `${location.pathname}${search()}${hashOf(current(), position())}`); // adressraden behåller ?prova=, posten sitt tillstånd
    settle();
    return { url, opens: opens() };
  }

  /**
   * Knappen Dela (#64): delningsmenyn i telefonen, annars kopiera länken. status(text, slag, info) visar resultatet; slag är 'copied' eller
   * 'manual' och info är { url, opens } (länken och raden om vart den leder, #4185), så att bekräftelsen kan visa länken.
   */
  async function share(status) {
    const { url, opens: leads } = describe();
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: document.title, url }); return; } catch (err) { if (err?.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      status(ui('share.copied'), 'copied', { url, opens: leads });
    } catch {
      status(ui('share.manual'), 'manual', { url, opens: leads });
      window.prompt(ui('share.prompt'), url);
    }
  }

  /**
   * Skriver vyn i adressen nu. Språkbytet (js/i18n.js) laddar om sidan direkt och tar adressen som den står; utan flush
   * står steget före senaste Nästa kvar (adressen skrivs annars först när vyn har stått still, #882).
   * push: skriv som en egen post i historiken, så att Bakåt går tillbaka till föregående stopp på en resa (#1380).
   */
  function flush({ push = false } = {}) { write(true, push); }

  /**
   * Startvyn flyttades av koden efter att adressen skrevs (hemvyn sätter året och platsen, #5273): ersätt startposten med vyn som
   * står nu, i stället för att låta nästa skrivning lägga till en post. Annars gick första Tillbaka till ett fantomår (standardvyn).
   * Gör ingenting medan en annan inställning pågår, och efter att besökaren själv har lagt till en post (då är startposten redan hanterad).
   */
  function rebase() {
    if (done !== version || !written) return;
    settle();
    history.replaceState(history.state, '', `${location.pathname}${search()}${writtenHash}`);
  }

  return { start, link, share, describe, flush, step, rebase, keepView, hold, restoreWritten };
}
