// Guidade turer (#47, Rikards beslut 2026-11-01): en tur är data i data/turer/<id>.json, och den här modulen
// spelar upp den. Turen är inget lager i registret och ritar inget eget; den styr det som redan finns:
// - året på tidslinjen (Timeline äger året, CLAUDE.md punkt 3) och pausen med Timeline.pause,
// - kameran på globen (flyTo och zoom) och samma mitt i Platt vy,
// - lagren via Lager (LayerMenu.set och onChange), så att state.js och lagerregistret räknar fram vad som syns,
// - faktarutan för en befintlig händelse (select).
// Fortsätt och spelknappen går till nästa steg. Ligger nästa steg nära i tiden spelas tiden fram dit och pausar;
// annars hoppar tidslinjen. Avsluta återställer besökarens lager, fokus och kamera och lämnar året där turen var.
import { reportFailure, clearFailure } from './data-fel.js';
import { setSpanText } from './nowrap.js';
import { t, isVisibleReview, formatYear, needDetails, loadSources } from '../model.js';
import { tourProblems, playedTour, LOW_WINDOW } from '../tour-format.js';
import { isProva } from '../prova.js';
import { teacherLink, gradeText } from './print-sheet.js';
import { ui } from '../i18n.js';
import { mytTurer } from '../amnen.js';

// Ett år som slutar med punkt ("2600 f.Kr.") före meningens punkt ger annars "f.Kr.." (#1862, som panel.js); tre punkter rörs inte
const oneStop = text => String(text).replace(/(?<!\.)\.\.(?!\.)/g, '.');
import { takeawaysHtml } from './panel.js';
import { fitAboveTimebar, fitAboveTourExit } from './timebar-room.js';

/** Längsta tid (sekunder) som uppspelningen får ta mellan två steg; längre avstånd blir ett hopp. */
const PLAY_SECONDS = 4;
/** Ett steg med mer text än så (tecken) får en ihopdragen bild (#1866): texten är det som ska rymmas, inte bilden. */
const TEXT_LONG = 300;
const TEXT_LONG_NARROW = 80; // smal skärm: en stor bild fyller kortet redan vid ett par rader text (#5620), så bara en mycket kort text får den

async function getJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Kunde inte läsa ${path} (${res.status})`);
  return res.json();
}

/** Hämtar turfilerna med id. En tur som inte går att läsa hoppas över; failed säger att minst en saknas. */
async function readTours(ids) {
  let failed = false;
  const tours = await Promise.all(ids.map(id => getJSON(`data/turer/${id}.json`).catch(err => {
    console.warn(`Turen ${id} kunde inte laddas`, err);
    failed = true;
    return null;
  })));
  return { tours: tours.filter(Boolean).map(tour => playedTour(tour, isProva)), failed };
}

/**
 * Registret data/turer/index.json (#4247). Vid start hämtas bara det: det bär en post per tur (meta: rubrik, grupp, krig eller rike,
 * sammanfattning, lärarfält, antal steg), så att menyn, krigskorten och För lärare kan ritas utan turfilerna. Själva turerna hämtas
 * först när de behövs (TourPlayer.load). Saknas en post för en tur i registret (ett register som inte är genererat med
 * node tools/tur_index.mjs) hämtas alla turer direkt, som före #4247.
 */
export async function loadTours() {
  try {
    const index = await getJSON('data/turer/index.json');
    const ids = index.tours ?? [], meta = index.meta ?? {};
    const data = { labels: index.labels ?? {}, ids, entries: [], tours: [], failed: false, index }; // index: jordens läge läser samma register (#5493)
    if (ids.every(id => meta[id])) data.entries = ids.map(id => ({ id, ...meta[id] }));
    else data.tours = (await readTours(ids)).tours;
    return data;
  } catch (err) {
    console.warn('Turerna kunde inte laddas', err);
    return { labels: {}, tours: [], entries: [], ids: [], failed: true };
  }
}

/** Sätter ihop meningar för uppläsning: en punkt emellan, men ingen dubbel när delen redan slutar med skiljetecken ("Texten.", "Frågan?"). */
const sentences = parts => parts.filter(Boolean).reduce((out, part) => (out ? `${out}${/[.!?…:]$/.test(out) ? ' ' : '. '}${part}` : part), '');

/** Resans framsteg (#2625, beslut 2026-12-11): egen nyckel hg-resa i localStorage, { v: 1, tours: { <tur-id>: { step, done: [steg-id] } } }.
 *  Allt går genom try/catch: nekad eller full lagring stoppar inte spelet. Inget annat än steg-id sparas (inga namn, svar, felförsök eller tider). */
export const TRIP_KEY = 'hg-resa';
export function readTrips() {
  try {
    const raw = localStorage.getItem(TRIP_KEY);
    if (!raw) return { ok: true, tours: {} };
    const doc = JSON.parse(raw);
    return { ok: true, tours: doc?.v === 1 && doc.tours && typeof doc.tours === 'object' && !Array.isArray(doc.tours) ? doc.tours : {} };
  } catch { return { ok: false, tours: {} }; }
}
export function writeTrips(tours) {
  try { localStorage.setItem(TRIP_KEY, JSON.stringify({ v: 1, tours })); return true; } catch { return false; }
}
/** Sparat framsteg som passar resan (alla steg-id finns), annars null. changed: true när något sparat finns men inte passar (resan har ändrats). */
export function tripProgress(tour, trips) {
  const saved = trips?.[tour.id];
  if (!saved || typeof saved !== 'object') return { saved: null, changed: false };
  const ids = new Set(tour.steps.map(x => x.id)), done = Array.isArray(saved.done) ? saved.done : null;
  if (typeof saved.step !== 'string' || !ids.has(saved.step) || !done || !done.every(id => typeof id === 'string' && ids.has(id))) return { saved: null, changed: true };
  return { saved: { step: saved.step, done }, changed: false };
}

const fill = (text, values) => Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), text);

/** Byter knappens text men lämnar ikonen framför den (#4262): den sista textnoden i knappen, eller en ny efter ikonen. */
function setButtonText(button, text) {
  const node = [...button.childNodes].reverse().find(n => n.nodeType === Node.TEXT_NODE);
  if (node) node.textContent = text; else button.append(text);
}

export class TourPlayer {
  /**
   * els: knappen, menyn, listan och kortets delar (index.html).
   * data: { labels, entries, ids, tours } från loadTours: entries är registrets poster, tours bara fyllt när turerna redan är hämtade.
   * app: det som turen styr, se main.js (timeline, globe, flatMap, layers, controlled, select, mark, focusKey,
   *      startFocus, endFocus, openSources, events, layerIds, narrow, root).
   */
  constructor(els, data, app) {
    Object.assign(this, els, { app, labels: data.labels ?? {} });
    // Medan turen styr tiden är turkortets Nästa den enda framåtknappen (#999). Låset ligger i lägeskontraktet (timeLock i js/state.js, #1322);
    // här finns bara förklaringen som visas som hovertext på de låsta stegknapparna (#1280).
    app.timeline.lockReason = t(this.labels.locked) || '';
    // Registrets poster (rubrik, grupp, lärarfält): menyn och krigskorten ritas ur dem. Bara turer som har passerat källkontrollen visas (draft visas aldrig, källpolicyn)
    this.data = data;
    this.entries = (data.entries ?? []).filter(x => isVisibleReview(x.review));
    this.tours = []; // de hämtade och kontrollerade turerna (load)
    this.loaded = false; this.loading = null;
    this.tour = null; this.index = 0; this.target = null; this.opener = null; this.huntHidden = false; this.stepVersion = 0; this.ending = false; this.finishing = false;
    this.doneTasks = new Set(); this.picked = null; // klara uppgifter i resan (steg-id) och valt svar i steget (#2625)
    if (data.tours?.length) this.adopt(data.tours); // turerna var redan hämtade (register utan poster)
    this.button.hidden = !this.entries.length;
    if (!this.entries.length) return;

    const label = key => t(this.labels[key]) || '';
    setButtonText(this.button, label('button') || ui('tour.button'));
    this.menuTitle.textContent = label('menuTitle');
    this.back.textContent = `← ${label('back')}`;
    this.closeBtn.setAttribute('aria-label', label('end'));
    this.closeBtn.title = label('end');
    // Avsluta bredvid Nästa i kortet och bredvid Fortsätt i pausraden, så att det syns hur man kommer ur turen
    if (this.endBtn) this.endBtn.textContent = label('end');
    this.read.textContent = label('read');
    this.srcBtn.textContent = label('sources');
    this.questionLabel.textContent = label('question') || ui('tour.question');
    this.buildMenu();

    this.button.addEventListener('click', () => (this.menu.hidden ? this.openMenu() : this.closeMenu()));
    document.addEventListener('pointerdown', e => {
      if (!this.menu.hidden && !this.menu.contains(e.target) && !this.button.contains(e.target)) this.closeMenu();
    });
    this.menu.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); this.closeMenu(); } });
    // På slutkortet (#1866) går Föregående till sista steget igen, Stäng lämnar turen och länken i foten startar om den
    this.back.addEventListener('click', () => this.go(this.ending ? this.index : this.index - 1));
    this.next.addEventListener('click', () => (this.ending ? this.end({ done: true }) : this.last ? this.finish() : this.go(this.index + 1)));
    this.closeBtn.addEventListener('click', () => this.end());
    this.endBtn?.addEventListener('click', () => (this.ending ? this.restart() : this.end()));
    this.setupMore();
    this.setupTask();
    this.setupResume();
    this.setupListen();
    this.read.addEventListener('click', () => {
      const s = this.step;
      if (s?.open) app.select(s.open, false);
      else if (s?.place) this.showPlace(s, true, true); // knappen är en uttrycklig handling: kortet får fokus (arket täcker annars knappen)
    });
    this.srcBtn.addEventListener('click', () => { const ids = this.step?.sources ?? []; app.openSources(ids); });
    // Escape i en lektion avslutar inte turen: utgången är "Visa hela globen" i bandet (#795)
    // Escape i en tur (#4209): det som ligger överst stängs först (stängregistret i js/surfaces.js tar tangenten före kortet). Ligger inget
    // ovanpå frågar kortet först ("Tryck Esc igen …", läses upp som status); ett andra Esc inom fem sekunder avslutar turen. Slutkortet avslutas direkt.
    this.card.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (app.lesson?.active) return;
      // Ligger ett händelsekort öppnat ur turen (Läs om händelsen) är det den översta ytan: Esc stänger det först (#4336), och turfrågan kommer först när inget kort ligger över (fynd A3 före v6.9.0).
      // Platskortet som ett steg visar hör till steget och räknas inte.
      const detail = document.getElementById('detail');
      if (detail && !detail.hidden && !detail.classList.contains('detail-place')) {
        app.select(null, false);
        this.read?.focus?.({ preventScroll: true });
        return;
      }
      this.escapeTour();
    });

    const { timeline } = app;
    // Fortsätt i pausraden och spelknappen: nästa steg. Är det nära i tiden spelas tiden fram dit (change nedan).
    timeline.addEventListener('beforeplay', e => {
      if (!this.tour || this.last) return;
      if (this.taskPending) { e.preventDefault(); return; } // ingen väg förbi en uppgift som inte är klar (#2625)
      const next = this.tour.steps[this.index + 1];
      const gap = next.at - timeline.year;
      if (gap > 0 && gap / timeline.yearsPerSecond <= PLAY_SECONDS) { this.target = this.index + 1; return; }
      e.preventDefault();
      this.go(this.index + 1);
    });
    timeline.addEventListener('change', () => {
      this.checkTask();
      if (!this.tour || this.target == null || !timeline.playing) return;
      if (timeline.year >= this.tour.steps[this.target].at) this.go(this.target);
    });
    // Ett tidigare steg eller fler pauser: spelknappen ska heta Fortsätt så länge turen har fler steg
    const hasMore = timeline.hasMore;
    timeline.hasMore = () => (this.tour && !this.last) || hasMore();
  }

  /**
   * Tar emot de hämtade turerna: bara hela turer som följer formatet och har passerat källkontrollen blir spelbara. Poster i registret
   * utan spelbar tur försvinner ur menyn (som en tur som inte gick att läsa före #4247).
   */
  adopt(tours, prune = true) {
    const { app } = this;
    const known = { events: new Set(Object.keys(app.events)), layers: app.layerIds, empires: app.empires };
    this.tours = tours.filter(tour => {
      const problems = tourProblems(tour, known);
      for (const p of problems) console.warn(p);
      return !problems.length && isVisibleReview(tour.review);
    });
    this.loaded = true;
    if (!this.data.entries?.length) this.entries = this.tours; // register utan poster: turerna själva är posterna
    if (!prune) return; // något gick inte att hämta: posten får stå kvar till nästa försök
    const before = this.entries.length;
    this.entries = this.entries.filter(x => this.tours.some(tour => tour.id === x.id));
    if (this.entries.length !== before && this.list) { this.buildMenu(); this.button.hidden = !this.entries.length; }
  }

  /**
   * Hämtar turfilerna när de behövs (#4247): när Turer-menyn öppnas, och när en tur eller lektion startar via länk eller knapp.
   * Går något inte att hämta försöker nästa anrop igen. Ger samma löfte medan hämtningen pågår.
   */
  load() {
    if (this.loaded) return Promise.resolve(this.tours);
    this.loading ??= readTours(this.data.ids ?? []).then(({ tours, failed }) => {
      this.adopt(tours, !failed);
      if (failed) this.loaded = false;
      this.loading = null;
      return this.tours;
    });
    return this.loading;
  }

  /** Startar turen id när turfilerna är hämtade (menyn, krigskorten); annars hämtas de först. Ger som start om turen började. */
  async open(id, opener = null, stepId = null) {
    if (!this.loaded) await this.load();
    // Går turfilen inte att läsa (offline) blir det ett synligt besked med Försök igen, inte en tur som tyst aldrig börjar (#5050, F-15)
    if (!this.tours.some(x => x.id === id) && this.data.ids?.includes(id)) {
      reportFailure('tur', ui('fel.tour'), () => this.open(id, opener, stepId));
      return false;
    }
    clearFailure('tur');
    return this.start(id, opener, stepId);
  }

  /** Turen som berättar om kriget med id (fältet war), eller null (#247). */
  forWar(id) { return this.entries?.find(x => x.war === id) ?? null; }
  /** Turen som följer rikets fall (fältet empire, #499), eller null. */
  forEmpire(id) { return this.entries?.find(x => x.empire === id) ?? null; }
  /** Knappens text i krigets första kort, ur data/turer/index.json (labels.story). */
  storyLabel(tour, key = 'story') { return fill(t(this.labels[key]) || '{title}', { title: t(tour.title), total: tour.stepCount ?? tour.steps.length }); }

  get step() { return this.tour?.steps[this.index] ?? null; }
  get last() { return !!this.tour && this.index >= this.tour.steps.length - 1; }
  get active() { return !!this.tour; }
  /** Pågår en resa (#2625)? Då är jakten och lektionsstart inte valbara (js/ui/teacher.js). */
  get onTrip() { return this.tour?.group === 'resa'; }

  /**
   * Menyn (#1573, ersätter gruppen "Hur föll det?" från #1280): turerna ligger under rubriker (Källkritik, Krig, Samtidigt i
   * världen, Hur föll det?, Resor genom tiden #2625), en tät rad per tur. Raden fälls ut med sammanfattningen och startknapparna. Gruppen kommer ur turens
   * fält group, annars ur war (krig) och empire (fall). Saknas rubrikerna i registret står alla turer i registrets ordning, utan grupp.
   */
  buildMenu() {
    const groupOf = tour => tour.group ?? (tour.empire ? 'fall' : tour.war ? 'krig' : null);
    const order = ['kallkritik', 'krig', 'tid', 'fall', 'resa'];
    const heading = id => t(this.labels[`group-${id}`]);
    const grouped = order.every(id => heading(id));
    const rows = [];
    if (!grouped) rows.push(...this.entries.map(tour => this.menuItem(tour)));
    else {
      for (const id of order) {
        const tours = this.entries.filter(tour => groupOf(tour) === id);
        if (!tours.length) continue;
        const group = document.createElement('li');
        group.setAttribute('role', 'presentation');
        group.className = 'tour-group';
        const title = document.createElement('p');
        title.className = 'layer-heading tour-group-title';
        title.textContent = heading(id);
        group.append(title);
        rows.push(group, ...tours.map(tour => this.menuItem(tour)));
      }
      // Turer utan grupp (ett nytt slag som ännu inte har fått rubrik) står sist, så att ingen tur försvinner ur menyn
      rows.push(...this.entries.filter(tour => !order.includes(groupOf(tour))).map(tour => this.menuItem(tour)));
    }
    this.list.replaceChildren(...rows);
  }

  /**
   * En rad i menyn (#1573): en hopfälld rad med turens rubrik, och under den sammanfattningen och knapparna Starta turen
   * (#1002) och, för en lektionstur, Starta som lektion (#889, årskurs och tid står bredvid; lektionsläget är detsamma som
   * länken m=lektion ger, #795). Det tar ett tryck extra att starta, men listan blir kort.
   */
  menuItem(tour) {
    const li = document.createElement('li');
    const row = document.createElement('details');
    row.className = 'tour-row'; row.dataset.tour = tour.id;
    // En utfälld rad rullas in i menyn (#3407, U-17): annars låg Starta turen under menyns eller skärmens nederkant utan att något visade att det fanns mer
    row.addEventListener('toggle', () => { if (row.open) row.scrollIntoView({ block: 'nearest' }); });
    const head = document.createElement('summary');
    head.className = 'tour-pick'; head.dataset.tour = tour.id;
    const name = document.createElement('span'); name.className = 'tour-pick-title'; setSpanText(name, t(tour.title));
    if (tour.lesson) { // årskurs och tid syns redan på den hopfällda raden (#3417), så att en lärare ser vilka turer som är lektioner utan att fälla ut
      const text = document.createElement('span'); text.className = 'tour-pick-text';
      const lesson = document.createElement('span'); lesson.className = 'tour-pick-lesson'; lesson.textContent = this.lessonMeta(tour);
      text.append(name, lesson);
      head.append(text);
    } else head.append(name);
    const body = document.createElement('div'); body.className = 'tour-row-body';
    if (tour.summary) {
      const meta = document.createElement('p'); meta.className = 'tour-pick-meta'; meta.textContent = t(tour.summary);
      body.append(meta);
    }
    if (tour.audience) {
      const audience = document.createElement('p'); audience.className = 'tour-pick-audience'; audience.textContent = t(tour.audience);
      body.append(audience);
    }
    const lessonRow = document.createElement('div'); lessonRow.className = 'tour-lesson-row';
    const info = document.createElement('span'); info.className = 'tour-lesson-meta';
    const actions = document.createElement('span'); actions.className = 'tour-actions';
    const play = document.createElement('button');
    play.type = 'button'; play.className = 'tour-start-btn'; play.dataset.tour = tour.id;
    play.textContent = ui('tour.start');
    play.setAttribute('aria-label', ui('tour.startLabel', { title: t(tour.title) }));
    play.addEventListener('click', () => { this.closeMenu(false); this.open(tour.id, this.button); });
    actions.append(play);
    if (tour.lesson) { // lektionsläget skapas efter spelaren, så bara lärarfältet avgör här (som canStart)
      info.textContent = this.lessonMeta(tour);
      const go = document.createElement('button');
      go.type = 'button'; go.className = 'tour-lesson-start'; go.dataset.tour = tour.id;
      go.textContent = ui('tour.lessonStart');
      go.setAttribute('aria-label', ui('tour.lessonStartLabel', { title: t(tour.title) }));
      go.addEventListener('click', () => { this.closeMenu(false); this.startAsLesson(tour.id); });
      actions.append(go);
    }
    lessonRow.append(info, actions);
    body.append(lessonRow);
    row.append(head, body);
    li.append(row);
    return li;
  }

  /** "Lektion · årskurs 7–9 · 30 min" ur turens lärarfält (Turer-menyn och För lärare, #1315). */
  lessonMeta(tour) {
    return ui('tour.lessonMeta', { grades: gradeText(tour.lesson.grades), n: tour.lesson.minutes });
  }

  /** Startar turen som lektion med lärarens verktyg (#885): den som väljer Starta som lektion är läraren. */
  async startAsLesson(id) {
    const { lesson } = this.app;
    if (!this.loaded) await this.load();
    lesson?.enter(id, { teacher: true });
    if (!this.start(id, this.button)) lesson?.leave();
  }

  openMenu() {
    const r = (this.button.closest('.top-actions') ?? this.button).getBoundingClientRect();
    this.menu.style.top = `${r.bottom + 8}px`;
    this.menu.style.maxHeight = `calc(100dvh - ${r.bottom + 24}px)`;
    for (const d of this.list.querySelectorAll('details.tour-row[open]')) d.open = false; // menyn börjar alltid hopfälld (#1573)
    this.menu.hidden = false;
    fitAboveTimebar(this.menu); // slutar ovanför tidsreglaget och rullar internt (#3418)
    fitAboveTourExit(this.menu); // och under en tur i smal skärm ovanför turkortets Lämna turen (#3522)
    this.button.setAttribute('aria-expanded', 'true');
    this.onOpen?.();
    this.load(); // turfilerna hämtas nu, medan besökaren väljer (#4247)
    this.menu.querySelector('.tour-pick')?.focus({ preventScroll: true });
  }

  closeMenu(refocus = true) {
    if (this.menu.hidden) return;
    const had = this.menu.contains(document.activeElement);
    this.menu.hidden = true;
    this.button.setAttribute('aria-expanded', 'false');
    if (had && refocus) this.button.focus({ preventScroll: true });
  }

  /** Var turen är: { id, step } (stegets id) eller null. Adressen skriver det som t och s (#736). */
  get position() { return this.tour ? { id: this.tour.id, step: this.step?.id ?? null } : null; }

  /** Stegets plats i turen (0 när id saknas eller inte finns). */
  stepIndex(stepId) { return Math.max(0, this.tour?.steps.findIndex(x => x.id === stepId) ?? 0); }

  /**
   * Kopierar lektionslänken med lärarens väg till bladen (#930), som Dela: urklipp, annars en ruta att kopiera ur.
   * Knappen står vid varje lektion i För lärare (#1583); note är raden som säger att länken är kopierad.
   */
  async copyTeacherLink(tour, note = null) {
    if (!tour?.lesson) return;
    const url = teacherLink(tour);
    const say = (text, ok) => { if (!note) return; note.textContent = text; note.classList.toggle('is-ok', ok); note.hidden = false; };
    try {
      await navigator.clipboard.writeText(url);
      say(ui('tour.teacherLinkCopied'), true);
    } catch {
      say(ui('share.manual'), false);
      window.prompt(ui('tour.teacherLinkPrompt'), url);
    }
  }

  /**
   * Startar turen med id, vid steget stepId om det finns (en länk med t och s, #736), annars vid första steget.
   * Besökarens lager, fokus och kamera sparas, så att Avsluta kan återställa dem. Ger false för en okänd tur.
   */
  start(id, opener = null, stepId = null, confirmed = false, warned = false) {
    const tour = this.tours.find(x => x.id === id);
    if (!tour) return false;
    const { app } = this;
    if (app.store?.state?.domain === 'geologic') return false; // turerna hör till människans år (#3779)
    // Förvarning (#4183): en tur med contentWarning frågar först (Fortsätt börjar turen, Tillbaka börjar ingen). Ger true: turen är på väg, inte avvisad,
    // så att en länk eller lektionsstart inte tolkar frågan som en trasig tur. Tillbaka lämnar en lektion som redan hunnit börja.
    if (tour.contentWarning && !warned && app.contentWarning?.needs(tour.contentWarning)) {
      app.contentWarning.ask(tour.contentWarning, {
        opener,
        onContinue: () => this.start(id, opener, stepId, confirmed, true),
        onBack: () => { if (app.lesson?.active && !this.tour) app.lesson.leave(); },
      });
      return true;
    }
    // En resa börjar inte tyst över en jakt eller lektion som pågår (#2625): två val, Avsluta det du gör och börja resan eller Tillbaka (Stäng)
    if (tour.group === 'resa' && !confirmed && (app.hunt?.active || app.lesson?.active) && app.linkNotice) {
      app.linkNotice.showText(ui('tour.trip.confirm'), {
        ms: 60000,
        action: { label: ui('tour.trip.endAndStart'), run: () => { if (app.lesson?.active) this.end(); app.hunt?.end(false); this.start(id, opener, stepId, true); } },
      });
      return false;
    }
    // Läget Tur börjar (#893): ögonblicksbilden tas bara när ingen tur pågår, och ett fokus slutar (MODE_RULES i js/state.js)
    const hadFocus = !!app.focusKey();
    if (app.store) app.store.enter('tur', this.tour ? null : app.snapshot());
    else if (hadFocus) app.endFocus(false);
    if (hadFocus && app.lesson?.active) app.lesson.applyLock(); // endFocus släpper tidslåset (#795)
    // Turen visar alla händelser i turens år (#1181). Spara vyn först ovan; end återställer urvalet efter lagren.
    app.layers.setTag(null);
    if (tour.group === 'resa') stepId = null; // s= i en delad länk ignoreras för en resa, så att en länk inte kan hoppa över uppgifter (#2625)
    if (this.tour?.id !== tour.id) this.doneTasks = new Set();
    this.tour = tour; this.opener = opener; this.target = null;
    setSpanText(this.name, t(tour.title));
    this.card.hidden = false;
    app.root.classList.add('touring');
    if (tour.group === 'resa') { this.index = 0; this.showResume(tour); return true; } // startkortet först (#2625)
    this.go(this.stepIndex(stepId));
    if (tour.group !== 'resa') requestAnimationFrame(() => this.next.focus({ preventScroll: true })); // en resa lägger fokus på rubriken (go)
    return true;
  }

  /** En enda lugn puls på Nästa i besökarens första tur (#5664). CSS-regeln stänger av den vid Lugn rörelse och reducerad rörelse. */
  pulseNext() {
    let pulse = false;
    if (this.index === 0 && this.tour.group !== 'resa') {
      try { pulse = !localStorage.getItem('hg-tour-puls'); localStorage.setItem('hg-tour-puls', '1'); } catch { /* utan lagring: ingen puls */ }
    }
    this.next.classList.toggle('tour-next-puls', pulse);
  }

  /** Visar steg i: året, kameran, lagren och faktarutan, och pausar tidslinjen med turens namn. */
  go(i) {
    if (!this.tour) return;
    this.huntHidden = false;
    this.card.hidden = false;
    this.app.root.classList.add('touring');
    this.hideEndCard();
    this.hideResume();
    this.stopListening();
    const stepVersion = this.stepVersion = (this.stepVersion ?? 0) + 1;
    const { app } = this, { timeline, globe, flatMap } = app;
    this.index = Math.max(0, Math.min(i, this.tour.steps.length - 1));
    this.target = null;
    this.card.scrollTop = 0; // nytt steg börjar överst: stegräknaren, rubriken och bilden syns (#1856)
    const step = this.step;
    timeline.pause();
    this.setLayers(app.lesson?.layers ?? step.layers); // en lektion kan låsa lagren för hela turen (#795)
    // En uppgift som inte är klar (#2625): goToYear låter året stå kvar tills barnet har tryckt, och openEvent öppnar inte faktarutan åt barnet
    const pending = !!step.task && !this.doneTasks.has(step.id);
    const holdYear = pending && step.task.kind === 'goToYear', holdOpen = pending && step.task.kind === 'openEvent';
    this.picked = null;
    this.card.classList.toggle('is-resa', this.tour.group === 'resa');
    this.saveTrip();
    if (!holdYear) timeline.year = step.at;
    // Faktarutan först (den flyttar kameran till händelsen), sedan stegets egen kamera
    // I smal skärm markeras händelsen bara på globen (krigets händelser syns annars inte utzoomat), och
    // faktarutan öppnas med "Läs om händelsen", så att arket inte täcker kortet
    app.places?.closeStep(); // platsens kontur från förra steget (#1163); omritningen nedan tar bort den
    // En markör med namn vid stegets plats (#1785): på kamerans mitt om steget inte anger en egen plats
    if (step.mark) app.places?.markStep({ lat: step.mark.lat ?? step.camera.lat, lon: step.mark.lon ?? step.camera.lon, label: t(step.mark.label), approx: !!step.mark.approx });
    // En linje på kartan (#1785): läses och ritas när filen har kommit, om turen fortfarande står kvar på steget
    if (step.line) app.places?.lineStep({ file: step.line.file, label: t(step.line.label), current: () => this.stepVersion === stepVersion });
    this.card.dataset.line = step.line ? step.line.file : '';
    this.card.dataset.mark = step.mark ? t(step.mark.label) : ''; // för webbläsartestet
    // Lektionsläget (#4180): bara stegkortet syns; händelsens och platsens kort ligger bakom knappen i stegkortet (Visa händelsen), som i smal skärm
    const inline = !app.narrow.matches && !app.landscape?.on && !app.lesson?.active; // liggande telefon (#4204): panelen till höger rymmer ett kort i taget, så faktarutan öppnas med Läs om händelsen
    if (step.open && inline && !holdOpen) app.select(step.open, false);
    else if (step.open) app.mark(step.open);
    else app.select(null, false);
    // Ett steg med en plats (#1163): konturen på kartan och, utom i smal skärm, platsens kort (inget Fokus, turen pågår)
    const placeShown = step.place ? this.showPlace(step, inline) : null;
    globe.flyTo(step.camera.lat, step.camera.lon);
    globe.setZoom(step.camera.zoom);
    flatMap.setView?.(step.camera.lat, step.camera.lon, step.camera.zoom);
    this.lift();

    const n = this.tour.steps.length;
    this.progress.textContent = fill(t(this.labels.step), { current: this.index + 1, total: n });
    this.showYearNote();
    this.drawMeter(n);
    this.fold?.setAttribute('aria-label', ui(this.card.classList.contains('is-folded') ? 'tour.unfold' : 'tour.fold'));
    this.title.textContent = t(step.title);
    this.title.hidden = !step.title;
    this.renderText(step);
    this.renderFigure(step);
    // Berättelseläget (#247): kapitlet ovanför rubriken och en fråga att fundera på under texten
    this.chapter.textContent = t(step.chapter);
    this.chapter.hidden = !step.chapter;
    this.questionText.textContent = t(step.question);
    this.question.hidden = !step.question;
    // Vad källorna säger om steget (#499), med samma ord som slutkortet (#500)
    this.status.textContent = step.status ? t(this.labels[`status-${step.status}`]) : '';
    this.status.className = `tour-status${step.status ? ` takeaway-${step.status}` : ''}`;
    this.status.hidden = !step.status;
    this.read.hidden = !step.open && !step.place;
    this.read.textContent = this.readLabel(step);
    this.back.hidden = this.index === 0;
    if (this.endBtn) { this.endBtn.hidden = this.last; this.endBtn.textContent = this.tour.group === 'resa' ? ui('tour.endTrip') : t(this.labels.end); } // sista steget: Klar öppnar slutkortet (#1866)
    this.next.textContent = this.last ? t(this.labels.done) : `${t(this.labels.next)} →`;
    this.pulseNext();
    // I en lektion står slutkortet (uppdragslänkarna) kvar efter sista steget och Klar avslutar lektionen (#1861, som Lämna lektionen i bandet)
    this.next.hidden = false;
    this.renderTask(step);
    app.lesson?.renderEnd(this.last);
    app.duk?.onStep(this.index); // duken (#4223) följer varje steg, också när adressen eller Bakåt flyttar det
    // Pausraden visar turen och läses upp; Fortsätt där går till nästa steg (beforeplay ovan)
    // Pausraden säger också varför tidsknapparna är låsta (#1280)
    const locked = t(this.labels.locked);
    const note = [fill(t(this.labels.paused), { title: t(this.tour.title) }), locked].filter(Boolean).join(' · ');
    const say = sentences([this.progress.textContent, t(step.chapter), t(step.title), this.status.hidden ? '' : this.status.textContent, t(step.text).replace(/\s*\n\n+\s*/g, ' '), t(step.question)]);
    // Slutkortet har ingen pausrad, men skärmläsaren ska höra steget och att det var det sista (#878)
    const end = !this.last ? '' : app.lesson?.active ? ui('lesson.endAnnounce', { done: t(this.labels.done), exit: ui('lesson.exit') }) : ui('tour.endAnnounce');
    // Kortet som steget öppnar på dator (en händelse eller en plats) säger sin rubrik när det öppnas (main.js, prioritet 2) och tog förut bort
    // stegets text. Nu sägs stegets text och kortets rubrik som en enda uppläsning ("Steg 2 av 3. Platsen. Plats: Grönland", #1464).
    // En händelses kort öppnas direkt, en plats laddas först (showPlace): uppläsningen väntar då tills kortet har öppnats.
    const cardOpens = inline && !!((step.open && !holdOpen) || step.place);
    const speak = heading => {
      const text = sentences([say, heading, end]);
      // Prioritet 3 för slutannonsen (#878): den ska inte tappas när slutstegets faktaruta, som har prioritet 2 i statusraden (#1419), öppnas samtidigt
      timeline.announce(text, this.last ? 3 : heading ? 2 : 0);
    };
    if (this.last) timeline.pause(); // ingen pausrad i sista steget
    else timeline.pause(note, true, cardOpens ? '' : say); // med ett kort sägs uppläsningen av speak nedan, inte här
    if (placeShown && cardOpens) placeShown.then(shown => { if (this.tour && this.stepVersion === stepVersion && !this.huntHidden && this.step === step) speak(shown ? this.cardHeading() : ''); });
    else if (step.open && cardOpens) speak(this.cardHeading());
    else if (this.last) speak('');
    this.updateMore();
    // En resa (#2625): fokus på rubriken vid stegbyte, när innehållet är ritat. Kortets namn är reserv när steget saknar rubrik (och det är dolt i smal skärm).
    if (this.tour.group === 'resa') requestAnimationFrame(() => {
      if (!this.tour || this.stepVersion !== stepVersion || this.ending) return;
      const target = !this.title.hidden ? this.title : this.name.offsetParent ? this.name : this.progress;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  /** Myturer (#5637): raden vid stegräknaren säger att året inte är berättelsens. Vilka turer det är står i data/amnen.json. */
  showYearNote() {
    const note = this.card.querySelector('#tour-yearnote');
    const set = () => { note.hidden = !this.myths?.has(this.tour?.id); };
    set();
    this.mythsLoading ??= fetch('data/amnen.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(doc => { this.myths = mytTurer(doc); set(); this.updateMore(); })
      .catch(e => { this.mythsLoading = null; console.warn('Turkortet: data/amnen.json kunde inte hämtas', e); });
  }

  /** Sparar var i resan barnet är (steg och klara uppgifter). done: slutkortet, då är resan klar och sista steget sparas. */
  saveTrip(complete = false) {
    if (!this.onTrip || this.starting) return;
    const trips = readTrips();
    const steps = this.tour.steps;
    trips.tours[this.tour.id] = { step: complete ? steps[steps.length - 1].id : this.step.id, done: steps.filter(x => this.doneTasks.has(x.id)).map(x => x.id) };
    this.tripSaved = writeTrips(trips.tours);
  }

  clearTrip(id) {
    const trips = readTrips();
    if (!(id in trips.tours)) return;
    delete trips.tours[id];
    writeTrips(trips.tours);
  }

  /** Startkortet (#2625): Res från början (förstaval, med bekräftelse när något är sparat) och Fortsätt där du var, eller bara Börja resan. */
  setupResume() {
    const $ = id => document.getElementById(id);
    const e = this.resumeEls = { box: $('tour-resume'), lead: $('tour-resume-lead'), note: $('tour-resume-note'), restart: $('tour-resume-restart'), cont: $('tour-resume-continue'), confirm: $('tour-resume-confirm'), confirmText: $('tour-resume-confirm-text'), yes: $('tour-resume-yes'), no: $('tour-resume-no') };
    if (!e.box) return;
    e.restart.addEventListener('click', () => {
      if (!this.resumeSaved) return this.beginTrip(false);
      e.confirmText.textContent = ui('tour.resume.confirm');
      e.confirm.hidden = false;
      e.yes.focus({ preventScroll: true });
    });
    e.yes.addEventListener('click', () => this.beginTrip(false));
    e.no.addEventListener('click', () => { e.confirm.hidden = true; e.restart.focus({ preventScroll: true }); });
    e.cont.addEventListener('click', () => this.beginTrip(true));
  }

  showResume(tour) {
    const e = this.resumeEls;
    this.starting = true;
    this.hideEndCard();
    const trips = readTrips();
    const { saved, changed } = tripProgress(tour, trips.tours);
    this.resumeSaved = saved;
    this.card.classList.add('is-starting', 'is-resa');
    this.card.dataset.starting = '1';
    this.progress.textContent = '';
    this.title.hidden = true;
    const complete = !!saved && tour.steps.filter(x => x.task).every(x => saved.done.includes(x.id));
    const canSave = trips.ok && writeTrips(trips.tours);
    e.lead.textContent = changed ? ui('tour.resume.changed') : saved ? ui(complete ? 'tour.resume.complete' : 'tour.resume.began') : (t(tour.summary) || t(tour.title));
    e.note.textContent = ui('tour.resume.notSaved');
    e.note.hidden = canSave;
    e.restart.textContent = saved ? ui('tour.resume.restart') : ui('tour.resume.begin');
    e.cont.textContent = ui('tour.resume.continue');
    e.yes.textContent = ui('tour.resume.yes'); e.no.textContent = ui('tour.resume.no');
    e.cont.hidden = !saved;
    e.confirm.hidden = true;
    e.box.hidden = false;
    this.next.hidden = true; this.back.hidden = true;
    if (this.endBtn) { this.endBtn.hidden = false; this.endBtn.textContent = ui('tour.endTrip'); }
    this.app.timeline.pause();
    this.app.globe.setViewLift(0);
    this.lift();
    this.app.timeline.announce([t(tour.title), e.lead.textContent].join('. '), 3);
    this.updateListen();
    requestAnimationFrame(() => { if (this.starting) e.restart.focus({ preventScroll: true }); });
  }

  hideResume() {
    this.starting = false;
    this.card.classList.remove('is-starting');
    delete this.card.dataset.starting;
    if (this.resumeEls?.box) this.resumeEls.box.hidden = true;
  }

  /** Från startkortet: fortsätt där barnet var (keep) eller res från början. */
  beginTrip(keep) {
    const tour = this.tour;
    if (!tour || !this.starting) return;
    const saved = keep ? this.resumeSaved : null;
    this.doneTasks = new Set(saved?.done ?? []);
    if (!keep) this.clearTrip(tour.id);
    this.go(saved ? this.stepIndex(saved.step) : 0);
  }

  /** Lyssna (#2625): webbläsarens talsyntes, inget beroende. Ingen automatisk start, Stoppa avbryter, och knappen finns bara när en röst på språket finns (texten står alltid kvar). */
  setupListen() {
    this.listenBtn = document.getElementById('tour-listen');
    if (!this.listenBtn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.listening = false;
    this.listenBtn.addEventListener('click', () => (this.listening ? this.stopListening() : this.startListening()));
    window.speechSynthesis.addEventListener?.('voiceschanged', () => this.updateListen());
  }

  get speechLang() { return { sv: 'sv-SE', en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR' }[document.documentElement.lang] ?? 'sv-SE'; }

  /** Visa Lyssna bara i en resa och bara när webbläsaren har en röst på språket. */
  updateListen() {
    const b = this.listenBtn;
    if (!b) return;
    let voice = false;
    try { const lang = this.speechLang.slice(0, 2).toLowerCase(); voice = window.speechSynthesis.getVoices().some(v => String(v.lang).toLowerCase().startsWith(lang)); } catch { voice = false; }
    b.hidden = !(this.onTrip && voice);
    b.textContent = ui(this.listening ? 'tour.listenStop' : 'tour.listen');
  }

  /** Texten som läses upp: vad som står på kortet just nu. */
  listenText() {
    const tour = this.tour, step = this.step;
    if (!tour) return '';
    if (this.starting) return sentences([t(tour.title), this.resumeEls.lead.textContent, this.resumeEls.note.hidden ? '' : this.resumeEls.note.textContent]);
    if (this.ending) return sentences([this.title.textContent, document.getElementById('tour-endcard-lead')?.textContent, document.querySelector('#tour-endcard-body .tour-badge:not([hidden])')?.textContent]);
    const task = step.task, done = this.doneTasks.has(step.id);
    const choices = task?.kind === 'answerFromChoices' ? (task.choices ?? []).map((c, i) => `${i + 1}. ${t(c.text)}`).join(' ') : '';
    return sentences([t(step.title), t(step.text).replace(/\s*\n\n+\s*/g, ' '), task ? t(task.prompt) : '', choices, done ? this.taskEls.feedback.textContent : '']);
  }

  startListening() {
    if (!this.listenBtn || !this.tour) return;
    const text = this.listenText();
    if (!text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.speechLang;
      u.onend = u.onerror = () => { this.listening = false; this.updateListen(); };
      this.listening = true;
      this.updateListen();
      window.speechSynthesis.speak(u);
    } catch { this.listening = false; this.updateListen(); }
  }

  stopListening() {
    if (!this.listenBtn) return;
    const was = this.listening;
    this.listening = false;
    try { window.speechSynthesis.cancel(); } catch { /* ingen talsyntes */ }
    this.updateListen();
  }

  /** Uppgiften i steget väntar på barnet (#2625): Fortsätt och spelknappen går inte vidare. */
  get taskPending() { const s = this.step; return !!s?.task && !this.doneTasks.has(s.id); }

  /** Knyter uppgiftens delar i kortet (index.html) till spelaren: årsknappen, svaren, ledtråden och faktarutan som kan göra en uppgift klar. */
  setupTask() {
    const $ = id => document.getElementById(id);
    this.taskEls = { box: $('tour-task'), prompt: $('tour-task-prompt'), year: $('tour-task-year'), choices: $('tour-task-choices'), hintBtn: $('tour-task-hint-btn'), hint: $('tour-task-hint'), feedback: $('tour-task-feedback') };
    const e = this.taskEls;
    if (!e.box) return;
    e.year.addEventListener('click', () => {
      const s = this.step;
      if (!this.taskPending || s.task.kind !== 'goToYear') return;
      this.app.timeline.year = s.at;
      this.checkTask();
    });
    e.hintBtn.addEventListener('click', () => {
      e.hint.hidden = false; e.hintBtn.hidden = true;
      e.hint.focus({ preventScroll: true });
    });
    // Faktarutan som öppnas (klick på markören eller Läs om händelsen) gör en openEvent-uppgift klar
    const detail = $('detail');
    if (detail && typeof MutationObserver === 'function') new MutationObserver(() => this.checkTask()).observe(detail, { attributes: true, attributeFilter: ['hidden', 'data-event-id'] });
  }

  /** Är uppgiften i steget klar nu? goToYear: tidslinjen visar stegets år. openEvent: faktarutan för stegets händelse är öppen. */
  checkTask() {
    if (!this.tour || !this.taskPending) return;
    const s = this.step, kind = s.task.kind;
    if (kind === 'goToYear' && Math.round(this.app.timeline.year) === Math.round(s.at)) this.completeTask(s);
    else if (kind === 'openEvent') {
      const d = document.getElementById('detail');
      if (d && !d.hidden && d.dataset.eventId === s.open) this.completeTask(s);
    }
  }

  completeTask(step) {
    if (this.doneTasks.has(step.id)) return;
    this.doneTasks.add(step.id);
    this.saveTrip();
    this.renderTask(step, true);
    if (step.task.kind !== 'answerFromChoices') requestAnimationFrame(() => { if (this.step === step && !this.next.hidden) this.next.focus({ preventScroll: true }); });
    this.updateMore();
  }

  /**
   * Ritar uppgiften i kortet (#2625). Fortsätt (Nästa/Klar) visas först när uppgiften är klar. Rätt svar avgörs av id (task.correct), aldrig
   * av ordning eller text. Valt svar märks med ordet Valt och en ram, rätt svar med Rätt. Återkopplingen läses upp (aria-live) och sparar ingenting.
   * live: true när uppgiften just blev klar (rätt svar eller gjord handling), så att återkopplingen sägs; annars ritas den tyst.
   */
  renderTask(step, live = false) {
    const e = this.taskEls, task = step.task;
    if (!e?.box) return;
    const done = this.doneTasks.has(step.id);
    e.box.hidden = !task;
    this.next.hidden = !!task && !done;
    if (!task) { e.feedback.textContent = ''; return; }
    e.prompt.textContent = t(task.prompt);
    e.year.hidden = task.kind !== 'goToYear';
    e.year.textContent = ui('tour.task.goYear', { year: formatYear(Math.round(step.at)) });
    e.year.setAttribute('aria-disabled', String(done));
    e.choices.hidden = task.kind !== 'answerFromChoices';
    if (task.kind === 'answerFromChoices') {
      const buttons = (task.choices ?? []).map(c => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tour-choice'; b.dataset.choice = c.id;
        const label = document.createElement('span'); label.className = 'tour-choice-text'; label.textContent = t(c.text);
        const mark = document.createElement('span'); mark.className = 'tour-choice-mark';
        b.append(label, mark);
        b.addEventListener('click', () => this.pick(step, c.id));
        return b;
      });
      e.choices.replaceChildren(...buttons);
      if (done) this.picked = task.correct;
      this.markChoices(step);
    } else e.choices.replaceChildren();
    e.hintBtn.hidden = !task.hint || done;
    e.hint.hidden = true; e.hint.textContent = task.hint ? t(task.hint) : '';
    const feedback = this.doneText(step);
    const put = () => { if (this.step === step) e.feedback.textContent = done ? feedback : ''; };
    if (live) requestAnimationFrame(put); else put();
  }

  /** Texten när uppgiften är klar: gjort-raden, och för ett svar förklaringen med källornas namn. */
  doneText(step) {
    const task = step.task;
    if (task.kind === 'goToYear') return oneStop(ui('tour.task.doneYear', { year: formatYear(Math.round(step.at)) }));
    if (task.kind === 'openEvent') return ui('tour.task.doneEvent');
    const src = (task.explain?.sources ?? []).map(id => this.app.srcById?.[id]).filter(Boolean).map(x => (typeof x.title === 'string' ? x.title : t(x.title)));
    return [ui('tour.task.right'), t(task.explain?.text), src.length ? `${ui('tour.task.sources')}: ${src.join('; ')}.` : '', ui('tour.task.goOn')].filter(Boolean).join(' ');
  }

  /** Ett tryck på ett svar. Fel svar är ingen straff: en vänlig rad, inget sparas, inga poäng. */
  pick(step, id) {
    if (!this.taskPending || this.step !== step) return;
    this.picked = id;
    this.markChoices(step);
    if (id === step.task.correct) this.completeTask(step);
    else this.taskEls.feedback.textContent = ui('tour.task.retry');
  }

  /** Markerar valt svar (ordet Valt, ram och aria-pressed) och, när uppgiften är klar, rätt svar (ordet Rätt). Aldrig bara med färg. */
  markChoices(step) {
    const done = this.doneTasks.has(step.id);
    for (const b of this.taskEls.choices.children) {
      const picked = b.dataset.choice === this.picked;
      b.setAttribute('aria-pressed', String(picked));
      b.setAttribute('aria-disabled', String(done));
      b.querySelector('.tour-choice-mark').textContent = picked ? (done ? ui('tour.task.correct') : ui('tour.task.chosen')) : '';
    }
  }

  /**
   * Slutkortet (#1866): Klar i sista steget öppnar det i turkortet i stället för att lämna turen. Det säger var man står, och visar det
   * viktigaste att ta med sig: för en krigstur krigets story.takeaways (#500, med källor), för en tur med egna takeaways (#1920) dem, annars stegens rubriker ur turen. Turen pågår
   * fortfarande, så Samtidigt-kortet väntar tills slutkortet stängs (klassen touring). Stäng lämnar turen, och Starta om turen börjar om.
   * Lektionen har sitt eget slut (#795): Klar i en lektion går till lektionens utgång (frågan till eleven, läraren lämnar direkt, #1861)
   * och slutkortet med uppdragslänkarna står kvar.
   */
  finish() {
    if (!this.tour || !this.last) return this.end();
    if (this.app.lesson?.active) return this.app.lesson.finish(this.next);
    const war = this.tour.war ? this.app.events?.[this.tour.war] : null;
    // krigets berättelse ligger i de långa fälten, som laddas först när de behövs; en tur med egna punkter behöver källregistret (srcById är tomt tills det laddats)
    const loading = war ? needDetails([war]) : this.tour.takeaways?.length ? loadSources() : null;
    if (!loading) return this.showEndCard(war);
    if (this.finishing) return;
    const version = this.stepVersion = (this.stepVersion ?? 0) + 1;
    this.finishing = true;
    loading.catch(err => console.warn('Krigets punkter kunde inte laddas till slutkortet', err)).then(() => {
      this.finishing = false;
      if (this.tour && this.last && this.stepVersion === version) this.showEndCard(war);
    });
  }

  showEndCard(war) {
    const { app } = this, tour = this.tour;
    this.stopListening();
    this.saveTrip(true);
    this.ending = true;
    this.card.classList.add('is-ending');
    this.card.dataset.ending = '1';
    this.setFolded(false); // slutkortet har det viktigaste att läsa (#5664)
    this.card.scrollTop = 0;
    const year = formatYear(Math.round(app.timeline.year));
    const lead = oneStop(ui('tour.left', { year }));
    // Krigsturen visar krigets punkter (#500); en annan tur kan ha egna (#1920); annars stegens rubriker
    const takeaways = takeawaysHtml(war ? war.story?.takeaways : tour.takeaways, app.srcById, false, 4) // rubrikerna ligger direkt under kortets titel (H3), den dolda rubriken är H4;
    this.title.textContent = takeaways ? ui('story.takeaways') : ui('tour.recap');
    this.title.hidden = false;
    document.getElementById('tour-endcard-lead').textContent = lead;
    const body = document.getElementById('tour-endcard-body');
    if (takeaways) { // punkterna ersätter stegens rubriker när de finns; en resa behåller passmärket (#2625) ovanför
      body.innerHTML = takeaways;
      if (!war && tour.group === 'resa') body.prepend(this.badge(tour));
    }
    else body.replaceChildren(...(tour.group === 'resa' ? [this.badge(tour)] : []), this.recapList(tour));
    document.getElementById('tour-endcard').hidden = false;
    this.back.hidden = false;
    this.next.hidden = false;
    this.next.textContent = ui('common.close');
    if (this.endBtn) { this.endBtn.hidden = false; this.endBtn.textContent = ui('tour.restart'); }
    app.timeline.announce(lead, 3); // rubriken läses av när den får fokus nedan
    this.title.focus({ preventScroll: true });
    this.lift();
    this.updateMore();
  }

  /** Passmärket (#2625): gränssnitt, inget datafält och ingen bild. Visas bara när alla uppgifter i resan är klara. */
  badge(tour) {
    const all = tour.steps.filter(x => x.task).every(x => this.doneTasks.has(x.id));
    const box = document.createElement('div');
    box.className = 'tour-badge'; box.hidden = !all;
    const icon = document.createElement('span'); icon.className = 'tour-badge-icon'; icon.setAttribute('aria-hidden', 'true'); icon.textContent = '★';
    const text = document.createElement('span');
    const title = document.createElement('span'); title.className = 'tour-badge-title'; title.textContent = ui('tour.badge', { title: t(tour.title) });
    const note = document.createElement('span'); note.className = 'tour-badge-note'; note.textContent = ui('tour.badgeNote');
    text.append(title, note);
    box.append(icon, text);
    return box;
  }

  /** Slutkortets lista: stegens rubriker i turens ordning, med stegets status (#499) som punkt när den finns. Inget annat än det turen redan säger. */
  recapList(tour) {
    const list = document.createElement('ol');
    list.className = 'tour-recap';
    for (const step of tour.steps) {
      const li = document.createElement('li');
      const text = t(step.title) || t(step.chapter);
      if (!text) continue;
      if (step.status) li.className = `tour-recap-${step.status}`;
      li.textContent = text;
      if (step.status) li.title = t(this.labels[`status-${step.status}`]);
      list.append(li);
    }
    return list;
  }

  /** Tillbaka till vanliga steg (go) eller ut ur turen (end): slutkortet göms och kortet får sina delar igen. */
  hideEndCard() {
    this.ending = false;
    this.card.classList.remove('is-ending');
    delete this.card.dataset.ending;
    const endcard = document.getElementById('tour-endcard');
    if (endcard) endcard.hidden = true;
  }

  /** Starta om turen från slutkortet: turen lämnas utan besked och börjar om vid första steget med samma öppnare. */
  restart() {
    const id = this.tour?.id, opener = this.opener;
    if (!id) return;
    if (this.onTrip) this.clearTrip(id); // Starta om från slutkortet börjar om utan frågor (#2625)
    this.end({ done: true });
    this.start(id, opener);
  }

  /** Hopfällningen på telefon (#5664): bara rubriken, stegräknaren och knapparna står kvar. Valet gäller tills turen är slut. */
  setFolded(on) {
    if (!this.fold) return;
    this.card.classList.toggle('is-folded', on);
    this.fold.setAttribute('aria-expanded', String(!on));
    this.fold.setAttribute('aria-label', ui(on ? 'tour.unfold' : 'tour.fold'));
    this.card.scrollTop = 0;
    this.updateMore();
    this.lift();
  }

  /**
   * Rullningssignalen (#1866): har kortet mer att rulla visas en tonad nederkant och raden Fortsätt läsa, som rullar en bit. Raden är en
   * knapp, så den går att nå med tangentbord och skärmläsare, och den försvinner när kortet är nedrullat.
   */
  setupMore() {
    this.fold = document.getElementById('tour-fold');
    this.fold?.addEventListener('click', () => this.setFolded(!this.card.classList.contains('is-folded')));
    const more = document.getElementById('tour-more');
    this.more = more;
    this.lowWindow = matchMedia(LOW_WINDOW); // samma gräns som i css/style.css (#2169)
    this.lowWindow.addEventListener('change', () => {
      if (this.tour && this.step) this.renderFigure(this.step);
      this.updateMore();
    });
    if (!more) return;
    more.addEventListener('click', () => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
      this.card.scrollBy({ top: Math.max(80, Math.round(this.card.clientHeight * 0.7)), behavior: calm ? 'auto' : 'smooth' });
    });
    this.card.addEventListener('scroll', () => this.updateMore(), { passive: true });
    // Tab till Nästa får webbläsaren att rulla kortet själv; scroll-händelsen kommer först en bildruta senare. Mät om direkt vid fokus och
    // en bildruta senare (när fokusrullningen är gjord), så att tonen inte ligger kvar över en knapp som just rullats fram (#2169).
    this.card.addEventListener('focusin', () => { this.updateMore(); requestAnimationFrame(() => this.updateMore()); });
    window.addEventListener('resize', () => this.updateMore());
    this.app.narrow.addEventListener?.('change', () => { if (this.tour && this.step) { this.renderFigure(this.step); this.updateMore(); } });
    // Bilden och texten kan växa efter att steget ritats (bilden laddas, kortet byter storlek): mät om då
    document.getElementById('tour-figure-img')?.addEventListener('load', () => this.updateMore());
    this.setupThumb();
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => this.updateMore());
      for (const el of [this.card, this.text, document.getElementById('tour-endcard-body')]) if (el) ro.observe(el);
    }
  }

  updateMore() {
    const more = this.more;
    if (!more) return;
    const c = this.card;
    const show = !this.lowWindow.matches && !!this.tour && !c.hidden && c.scrollHeight - c.clientHeight - c.scrollTop > 16; // några pixlar över är bara marginal, ingen text
    if (!show && !more.hidden && document.activeElement === more) this.next.focus({ preventScroll: true });
    more.hidden = !show;
    // Låg skärm (#2169): Fortsätt läsa är dold och foten rullar med texten. En tonad nederkant visar att mer finns. Foten (Nästa och
    // Lämna turen) kan sticka upp en bit i kortets nederkant; tonen lyfts då precis över den (--tour-mer-lyft), så att den aldrig
    // ligger över en knapp. När kortet är nedrullat (foten helt i bild) tas tonen bort.
    const bar = document.getElementById('tour-bar');
    // Den fastklistrade raden (Föregående, Nästa, Lämna turen och Fortsätt läsa ovanför) ligger över texten när kortet rullar. Kortets
    // scroll-padding är radens höjd (--tour-bar-h), så att fokus (Tab) och scrollIntoView lägger Läs om händelsen och Källor ovanför raden
    // i stället för under den (#3522). Rullar raden med texten (låg skärm, duken) behövs det inte. Liggande telefon är låg men har raden
    // fastklistrad i sidopanelen (#4204), så det är radens egen placering som avgör, inte skärmens höjd (#1861).
    const pinned = !!bar && getComputedStyle(bar).position === 'sticky';
    if (bar) c.style.setProperty('--tour-bar-h', `${pinned ? Math.ceil(bar.offsetHeight + (show ? more.offsetHeight : 0)) : 0}px`);
    const below = this.lowWindow.matches && !!this.tour && !c.hidden && !!bar && c.scrollHeight - c.clientHeight - c.scrollTop > 16;
    if (below) {
      const visibleBottom = c.getBoundingClientRect().top + c.clientTop + c.clientHeight;
      c.style.setProperty('--tour-mer-lyft', `${Math.max(0, Math.ceil(visibleBottom - bar.getBoundingClientRect().top))}px`);
    }
    c.classList.toggle('tour-mer-nedan', below);
  }

  /**
   * Tumnageln i smal skärm (#1981): ett tryck förstorar bilden i kortet (bildens hela bredd under rubriken) och ett tryck till gör den liten
   * igen, i stället för att lämna sidan. Länken bär rollen knapp medan den är tumnagel, så Mellanslag och Retur fungerar och läget läses upp.
   */
  setupThumb() {
    const link = document.getElementById('tour-figure-link');
    if (!link) return;
    link.addEventListener('click', e => {
      if (!link.classList.contains('tour-thumb')) return; // på dator och utan tumnagel öppnar länken bilden i full storlek som förut
      e.preventDefault();
      this.setThumbOpen(!link.classList.contains('is-open'));
    });
    link.addEventListener('keydown', e => {
      if (e.key !== ' ' || !link.classList.contains('tour-thumb')) return;
      e.preventDefault();
      this.setThumbOpen(!link.classList.contains('is-open'));
    });
  }

  /** Tumnageln förstorad eller liten: knappens läge och namn följer med (bildtexten först, så att alt och namn säger samma sak). */
  setThumbOpen(open) {
    const link = document.getElementById('tour-figure-link'), caption = document.getElementById('tour-figure-img').alt;
    link.classList.toggle('is-open', open);
    document.getElementById('tour-headrow')?.classList.toggle('has-open-thumb', open);
    link.setAttribute('aria-expanded', String(open));
    link.setAttribute('aria-label', `${caption}. ${ui(open ? 'tour.figureShrink' : 'tour.figureEnlarge')}`);
    this.updateMore();
  }

  /**
   * Bilden i steget (#1794): bildtexten är alt-texten, krediten och licensen står under, och bilden öppnas i full storlek med ett tryck.
   * Är stegets text lång (#1866; i smal skärm mer än ett par rader, #5620) dras bilden ihop så att texten får plats: i smal skärm blir den en tumnagel bredvid rubriken, annars en
   * lägre bild, och bildtexten flyttas under texten i stället för att stå mellan bilden och texten. Tumnageln förstoras i kortet (#1981).
   */
  renderFigure(step) {
    const fig = document.getElementById('tour-figure'), img = step.image;
    if (!fig) return;
    const link = document.getElementById('tour-figure-link'), cap = document.getElementById('tour-figure-cap');
    const head = document.getElementById('tour-headrow');
    // Allt tillbaka på sin plats först, så att nästa steg börjar rent
    link.classList.remove('tour-thumb', 'is-open');
    head?.classList.remove('has-open-thumb');
    link.removeAttribute('role'); link.removeAttribute('aria-expanded');
    this.text.before(fig); // återställ bildens plats efter ett byte från låg till hög skärm (#2147)
    fig.prepend(link); fig.append(cap);
    fig.hidden = !img;
    if (!img) return;
    const caption = t(img.caption);
    const grans = this.app.narrow.matches && !this.lowWindow.matches ? TEXT_LONG_NARROW : TEXT_LONG;
    const long = String(t(step.text) ?? '').length > grans;
    fig.classList.toggle('is-compact', long);
    const bild = document.getElementById('tour-figure-img');
    // Bilden flyger in när ett nytt steg visar den (#5556), men inte när kortet ritas om i samma steg. CSS håller den stilla vid minskad rörelse.
    if (this.figureVersion !== this.stepVersion) {
      this.figureVersion = this.stepVersion;
      bild.classList.remove('tour-bild-in');
      bild.addEventListener('load', () => bild.classList.add('tour-bild-in'), { once: true });
    } else bild.classList.remove('tour-bild-in'); // flyttad i kortet skulle animationen annars börja om
    bild.src = img.file;
    bild.alt = caption;
    link.href = img.file;
    link.setAttribute('aria-label', `${caption}. ${ui('tour.figureOpen')}`);
    document.getElementById('tour-figure-caption').textContent = caption; // en illustrations bildtext säger själv att det är en illustration (bildreglerna i CLAUDE.md)
    document.getElementById('tour-figure-credit').textContent = [t(img.credit), t(img.license)].filter(Boolean).join(' · ');
    // Låg skärm: texten kommer först, bilden och dess kredit går att rulla fram efteråt (#2147).
    if (this.lowWindow.matches) { this.text.after(fig); return; }
    if (!long) return;
    this.text.after(cap); // texten före bildtexten
    if (this.app.narrow.matches) { // tumnagel bredvid rubriken; figuren blir tom
      link.classList.add('tour-thumb');
      link.setAttribute('role', 'button');
      head.append(link);
      fig.hidden = true;
      this.setThumbOpen(false); // tumnageln förstoras med ett tryck i kortet (#1981)
    }
  }

  /**
   * Stegets text i stycken (#1793): en tom rad i texten (\n\n) börjar ett nytt stycke, och partLabels (nycklar i data/turer/index.json, labels,
   * som "Det sägs" och "Vad källorna säger") ger ett stycke en liten rubrik. Orden är desamma som förut; bara uppdelningen är ny.
   */
  renderText(step) {
    const parts = String(t(step.text) ?? '').split(/\n\n+/);
    const nodes = parts.flatMap((part, i) => {
      const key = step.partLabels?.[i], label = key ? t(this.labels[key]) : '';
      const para = document.createElement('p');
      para.textContent = part;
      if (i === 0) para.className = 'tour-lead';
      if (!label) return [para];
      const head = document.createElement('p');
      head.className = 'tour-part-label';
      head.textContent = label;
      return [head, para];
    });
    this.text.replaceChildren(...nodes);
  }

  /** Knappens text för steget: Läs om händelsen eller Läs om platsen (båda i data/turer/index.json, labels, #1464). Samma text i tur och lektion (#4364); i en lektion ligger kortet bakom knappen (#4180). */
  readLabel(step) {
    return t(this.labels[step.place ? 'readPlace' : 'read']);
  }

  /**
   * Rubriken som faktarutan eller platsens kort läses upp med (som main.js, "Plats: Grönland" eller "Om händelsen: …"), eller tomt när
   * inget kort är öppet.
   */
  cardHeading() {
    const detail = document.getElementById('detail');
    if (!detail || detail.hidden) return '';
    const title = detail.querySelector('h3')?.textContent.trim() ?? '';
    const kind = detail.classList.contains('detail-selection') ? detail.querySelector('.story-label')?.textContent.trim() : ui('detail.label');
    return title ? `${kind}: ${title}` : '';
  }

  /**
   * Steget öppnar en plats (#1163, controllers/places.js): konturen ritas och kortet öppnas om card är true. I smal skärm öppnas
   * kortet inte av sig självt, som för en händelse, eftersom arket skulle täcka turkortet; "Läs om platsen" öppnar det.
   * Platserna laddas först nu, så steget kan ha bytts när de kommer: då visas inget.
   */
  showPlace(step, card, focus = false) {
    const stepVersion = this.stepVersion;
    return Promise.resolve(this.app.places?.openStep(step.place, { card, focus, current: () => !!this.tour && this.stepVersion === stepVersion && !this.huntHidden && this.step === step })).then(Boolean, () => false); // en plats som inte gick att ladda: stegets text läses ändå
  }

  /** Stegindikatorn i kortet (#1280): ett streck per steg, de gjorda och det nuvarande fyllda. Bara en tillägg till
   *  "Steg n av N", så den är dold för skärmläsare. */
  drawMeter(n) {
    if (!this.meter) return;
    if (this.meter.children.length !== n) {
      this.meter.replaceChildren(...Array.from({ length: n }, () => document.createElement('span')));
    }
    [...this.meter.children].forEach((seg, i) => {
      seg.className = i < this.index ? 'is-done' : i === this.index ? 'is-current' : '';
    });
  }

  /** Smal skärm: kortet täcker globens nedre del, så klotet lyfts och stegets plats hamnar mitt i den fria ytan
   *  mellan raden överst och kortet (samma lyft som faktarutan som ark, main.js). */
  lift() {
    const { globe, narrow } = this.app;
    requestAnimationFrame(() => {
      if (!this.tour || this.card.hidden || !narrow.matches) return globe.setViewLift(0);
      const top = document.querySelector('.top-actions')?.getBoundingClientRect().bottom ?? 0;
      const cardTop = this.card.getBoundingClientRect().top;
      // Platsen vrids till klotets främsta punkt, som vid hög zoom ligger långt ovanför klotets mitt (#5565): räkna på den, och lyft nedåt
      // (negativt) när den annars hamnar vid raden överst. Steg med 3D-figur (#5485) lägger platsen strax ovanför kortet, så att figuren ryms.
      const y = this.step?.figur && !this.ending ? cardTop - 16 : (top + cardTop) / 2;
      globe.setViewLift(globe.frontY() - y);
    });
  }

  /** Lektionens slutkort lämnar plats åt jakten; lektionen och dess sparade vy fortsätter (#1709). */
  hideForHunt() {
    if (!this.last || !this.app.lesson?.active) return;
    this.huntHidden = true;
    this.stepVersion = (this.stepVersion ?? 0) + 1; // avbryt också platskort som fortfarande laddas
    this.card.hidden = true;
    this.app.root.classList.remove('touring'); // faktarutan ska också få jaktens vanliga plats när eleven öppnar en händelse
    this.target = null;
    this.app.places?.closeStep();
    this.app.select(null, false);
    this.app.globe.setViewLift(0);
  }

  /** Slutkortet visas igen när jakten slutar. Året står kvar, som vid andra utgångar ur jakten. */
  resumeAfterHunt() {
    if (!this.huntHidden || !this.tour) return null;
    this.huntHidden = false;
    this.card.hidden = false;
    this.app.root.classList.add('touring');
    this.app.select(null, false);
    this.lift();
    return this.card.querySelector('#tour-lesson-end-list button') ?? this.back;
  }

  /** Slår på stegets lager och av de andra som vyerna styr, genom Lager (samma väg som när besökaren väljer). */
  setLayers(wanted) {
    const { layers, controlled } = this.app;
    for (const id of controlled) {
      const on = wanted.includes(id);
      if (!!layers.on[id] === on) continue;
      layers.set(id, on);
      layers.onChange(id, on);
    }
  }

  /**
   * Avslutar turen, och lektionen med den (#795). Året står kvar där turen var. Vad som blir som innan avgör
   * lägeskontraktet (#893, exitRestore i js/state.js): efter en vanlig tur lagren, fokus och kameran; efter en lektion
   * lagren och kameran men inte fokus, eftersom fokuset flyttar året och utgången ska behålla lektionens år (#881).
   * takenBy: läget som avslutade turen (till exempel 'fokus'); det tar då över sina egna delar.
   */
  /** Esc i turens kort (#4209): första trycket frågar, ett andra inom ESC_WINDOW_MS avslutar. */
  escapeTour() {
    const hint = document.getElementById('tour-esc-hint');
    if (this.ending || !hint || this._escArmed) { this.disarmEscape(); this.end(); return; }
    this._escArmed = true;
    hint.textContent = ui('tour.escAgain');
    hint.hidden = false;
    this._escTimer = setTimeout(() => this.disarmEscape(), 5000);
  }

  disarmEscape() {
    clearTimeout(this._escTimer);
    this._escArmed = false;
    const hint = document.getElementById('tour-esc-hint');
    if (hint) { hint.hidden = true; hint.textContent = ''; }
  }

  end({ takenBy = null, done = false } = {}) {
    if (!this.tour) return;
    this.disarmEscape();
    const { app } = this;
    if (!takenBy) app.ff?.hold(); // före omritningen nedan, så att Visste du?-kortet aldrig blinkar till (#5664)
    const wasLesson = !!app.lesson?.active, tourId = this.tour.id;
    const before = app.store?.state?.modes?.find(x => (x.mode === 'tur' || x.mode === 'lektion') && x.snapshot)?.snapshot ?? null; // vyn före turen eller lektionen (#4208)
    const restore = app.store?.leave(['tur', 'lektion'], takenBy) ?? {};
    app.lesson?.leave(); // en tur som slutar tar lektionsläget med sig (#795)
    this.next.hidden = false;
    this.tour = null; this.target = null; this.huntHidden = false;
    this.stopListening();
    this.hideEndCard();
    this.hideResume();
    this.card.hidden = true;
    this.setFolded(false);
    app.root.classList.remove('touring');
    app.globe.setViewLift(0);
    app.timeline.pause();
    app.places?.closeStep(); // platsens kontur (#1163) tas bort av omritningen i select
    app.select(null, false);
    for (const [id, on] of Object.entries(restore.layers ?? {})) {
      if (!!app.layers.on[id] === on) continue;
      app.layers.set(id, on);
      app.layers.onChange(id, on);
    }
    // Vyns urval (Översikt) efter lagren: ett lagerbyte ovan lämnar vyn; turen och lektionen släppte urvalet vid start (#1139, #1181)
    if ('tag' in restore) app.layers.setTag(restore.tag);
    if (restore.focus) app.startFocus(restore.focus);
    if (restore.camera) { app.globe.flyTo(restore.camera.lat, restore.camera.lon); app.globe.setZoom(restore.camera.zoom); }
    // Fokus tillbaka till raden eller knappen man kom från (#4208, TG-16). Raden i Turer-menyn är borta när menyn har stängts: då knappen som öppnade menyn
    const opener = this.opener;
    const visible = el => el?.isConnected && el.offsetParent !== null;
    // Är knappen dold (Turer står i Mer i smal skärm och Mer är stängd) tas Mer-knappen, som förvarningen (js/ui/content-warning.js)
    const back = [opener, this.button, document.getElementById('more-toggle')].find(visible) ?? null;
    (back ?? app.fallbackFocus?.())?.focus({ preventScroll: true });
    // Besked efter utgången (#1572): turen är slut, vilket år man står på, och ett sätt att börja om. Inte när ett annat läge tog över.
    // Efter en lektion och när slutkortet (#1866) redan har sagt det och stängdes med Stäng visas bara vägen tillbaka, om året har flyttats.
    // Tillbaka till {året du stod på} (#4208, ID-06): turen och lektionen lämnar året där de slutade, och länken sätter tillbaka det
    const year = formatYear(Math.round(app.timeline.year));
    const was = before && Math.round(before.year) !== Math.round(app.timeline.year) ? Math.round(before.year) : null;
    // Lämnad tur säger det; har slutkortet stängts (done) är turen slut (#5637)
    const leftKey = wasLesson ? 'lesson.left' : done ? 'tour.left' : 'tour.quit';
    if (!takenBy && app.linkNotice && (was != null || (!wasLesson && !done))) {
      const returnTo = was == null ? null : {
        label: ui('tour.backToYear', { year: formatYear(was) }),
        run: () => { app.timeline.pause(); app.timeline.year = was; app.refresh?.(); app.address?.flush?.(); },
      };
      const again = !wasLesson && !done ? { label: ui('tour.restart'), run: () => this.start(tourId, back) } : null;
      app.linkNotice.showText(oneStop(ui(leftKey, { year })), { ms: 20000, onHide: () => app.ff?.release(), ...(again ? { action: again } : {}), ...(returnTo ? { back: returnTo } : {}) });
    } else app.ff?.release(1200); // inget besked (slutkortet har redan sagt det): kortet tonas in efter en kort paus
    this.opener = null;
  }
}
