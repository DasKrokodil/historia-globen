// Lektionsläget (#795): en länk (#t=<tur>&m=lektion) startar en lektionstur med menyerna borta och ett smalt band
// överst med "Visa hela globen". Läget är lärarens val via länk; ingenting sparas om eleverna.
//
// Det som låses styrs av turens lesson.lock (js/tour-format.js):
// - years: tidslinjen stannar i intervallet (samma inzoomning som Fokus på ett krig, timeline.setFocus),
// - layers: lagren som är på hela lektionen (annars stegens egna lager, js/ui/tour.js),
// - escape: om "Visa hela globen" visas (standard ja).
// Saknas lock döljs bara menyerna och bandet visas. Menyerna döljs med CSS (.app.lesson, css/style.css); Fokus
// stoppas dessutom här, så att inget som ändå går att nå (till exempel en länk i en faktaruta) kan släppa låset.
//
// Läget börjar före turen (enter) så att första steget redan ligger inom låset, och slutar med leave. "Visa hela
// globen" avslutar läget och turen och behåller året.
import { setSpanText } from './nowrap.js';
import { t } from '../model.js';
import { ui } from '../i18n.js';
import { printLesson } from './print-sheet.js';
import { missionsForLesson, fitsLesson } from '../uppdrag-rules.js';
import { LOW_WINDOW, YOUNG_GRADES } from '../tour-format.js';

export class LessonMode {
  /**
   * els: bandet och dess delar i index.html (band, title, exit, endLinks, endList).
   * app: { root, timeline, tour, closeMenus, store, layers, snapshot } från main.js.
   */
  constructor(els, app) {
    Object.assign(this, els, { app });
    this.tour = null;
    this.teacher = false; // läraren har en knapp för elev- och lärarblad i bandet (#885); eleven i den vanliga länken har ingen
    // Eleven får en fråga innan lektionen lämnas; läraren lämnar direkt (#1572). Klar i sista steget gör detsamma (#1861).
    this.exit.addEventListener('click', () => this.finish(this.exit));
    this.confirmNo?.addEventListener('click', () => this.cancelExit());
    this.confirmYes?.addEventListener('click', () => { this.hideConfirm(); this.exitToGlobe(); });
    this.confirm?.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.cancelExit(); } });
    this.printBtn?.addEventListener('click', () => this.print());
    this.qrBtn?.addEventListener('click', () => this.app.showQr?.(this.qrBtn)); // QR-kod och länk till steget (#4185)
    this.dukBtn?.addEventListener('click', () => this.setDuk(true)); // klassrummets duk (#4223): samma lektion, lugnare och större
    // Adressen skrivs om till den vanliga vyn när länken inte blev en lektion, så länken sparas här (explain)
    this.retry?.addEventListener('click', () => { if (this.noticeUrl) history.replaceState(null, '', this.noticeUrl); location.reload(); });
    this.noticeClose?.addEventListener('click', () => this.hideNotice());
    // Uppdragslänken står i kortets fasta rad (#1861); i låg skärm tar den för mycket av det som går att läsa och står kvar i det som rullar
    this.low = window.matchMedia?.(LOW_WINDOW);
    this.low?.addEventListener?.('change', () => this.placeEnd());
  }

  /**
   * Flyttar uppdragsblocket (#tour-lesson-end) mellan kortets fasta rad (bredare och högre skärmar: länken syns alltid helt ovanför
   * knapparna, #1861) och texten som rullar (låg skärm, där den fasta raden annars tar nästan hela kortet).
   */
  placeEnd() {
    const bar = this.endLinks?.ownerDocument.getElementById('tour-bar');
    if (!bar) return;
    if (this.low?.matches) { if (this.endLinks.nextElementSibling !== bar) bar.before(this.endLinks); }
    else if (this.endLinks.parentElement !== bar) bar.querySelector('.tour-actions')?.before(this.endLinks);
  }

  /** Varför en lektionslänk inte kan startas (#877): 'fetch' (turen gick inte att hämta), 'noLesson' eller 'unknown'. */
  whyNot(id) {
    const info = this.app.toursData ?? {}, loaded = this.app.tour?.tours ?? [];
    if (loaded.find(x => x.id === id)) return 'noLesson';
    return info.failed || (info.ids ?? []).includes(id) ? 'fetch' : 'unknown';
  }

  /** Förklarar i bandet att länken inte blev en lektion, med Försök igen när det var ett hämtfel. */
  explain(id) {
    if (!this.notice) return;
    const why = this.whyNot(id);
    this.noticeText.textContent = ui(`lesson.notice${why === 'fetch' ? 'Fetch' : why === 'noLesson' ? 'NoLesson' : 'Unknown'}`);
    this.retry.hidden = why !== 'fetch';
    this.noticeUrl = location.href;
    this.notice.hidden = false;
    this.app.root.classList.add('lesson-notice');
  }

  /**
   * Slutet på lektionen, från Lämna lektionen i bandet eller Klar i kortets sista steg (#1861): läraren lämnar direkt, eleven får
   * frågan först. from är knappen som öppnade frågan, så att Stanna kvar kan ge fokus tillbaka dit.
   */
  finish(from = this.exit) {
    if (this.teacher || !this.confirm) return this.exitToGlobe();
    this.askExit(from);
  }

  /** Frågan "Lämna lektionen?" tar bandets plats, med fokus på Stanna kvar. Den säger också vad som händer med vyn (#1861). */
  askExit(from = this.exit) {
    this.askedFrom = from;
    this.band.hidden = true;
    this.confirm.hidden = false;
    this.app.root.classList.add('lesson-notice', 'lesson-confirming');
    // Frågan är längre än förklaringen (#1861) och kan ta tre rader i smal skärm: menyraden under den följer dess verkliga höjd (css, --lesson-confirm-h)
    const fit = () => this.app.root.style.setProperty('--lesson-confirm-h', `${this.confirm.offsetHeight}px`);
    fit();
    this.confirmWatch?.disconnect();
    if (typeof ResizeObserver === 'function') (this.confirmWatch = new ResizeObserver(fit)).observe(this.confirm);
    this.confirmNo.focus({ preventScroll: true });
  }

  /** Stanna kvar: bandet tillbaka och fokus på knappen som öppnade frågan. */
  cancelExit() {
    this.hideConfirm();
    const from = this.askedFrom;
    this.askedFrom = null;
    (from?.isConnected && from.getClientRects().length ? from : this.exit).focus({ preventScroll: true });
  }

  hideConfirm() {
    if (!this.confirm || this.confirm.hidden) return;
    this.confirm.hidden = true;
    this.band.hidden = !this.tour || !!this.app.duk?.active; // i duken (#4223) har bandet inget att komma tillbaka till
    this.app.root.classList.remove('lesson-notice', 'lesson-confirming');
    this.confirmWatch?.disconnect();
    this.app.root.style.removeProperty('--lesson-confirm-h');
  }

  hideNotice() {
    if (!this.notice || this.notice.hidden) return;
    this.notice.hidden = true;
    this.app.root.classList.remove('lesson-notice');
  }

  get active() { return !!this.tour; }
  get lock() { return this.tour?.lesson?.lock ?? null; }
  /** Lektionen riktar sig till elever till och med 13 år (F–3 och 4–6, beslut 2026-11-08): faktarutan väljer då enklare texter där de finns (#1316). */
  get young() { return YOUNG_GRADES.includes(this.tour?.lesson?.grades); }
  /** Lagren som är på hela lektionen (lock.layers), eller null när turens steg bestämmer. */
  get layers() { return this.lock?.layers ?? null; }

  /** Kan turen id köras som lektion? Bara turer med lärarfält (lesson) kan det. */
  canStart(id) { return !!this.app.tour?.entries.find(x => x.id === id)?.lesson; }

  /**
   * Duken (#4223) eller lektionsbandet: samma lektion i två skick. Duken är grunden för klassläget och bandet reserven; adressen bär valet
   * (v=duk, js/url-state.js). Duken kan inte slås på medan frågan "Lämna lektionen?" står uppe.
   */
  setDuk(on) {
    const duk = this.app.duk;
    if (!duk || !this.tour || !!on === duk.active) return;
    if (on) {
      if (this.confirm && !this.confirm.hidden) this.hideConfirm();
      duk.start(this.tour);
      this.band.hidden = true;
    } else {
      duk.stop();
      this.band.hidden = !!this.confirm && !this.confirm.hidden;
      this.dukBtn?.focus({ preventScroll: true });
    }
  }

  /** Knappen för elev- och lärarblad syns bara för läraren (#885). */
  showTeacherTools() {
    if (this.printBtn) { this.printBtn.hidden = !this.teacher; this.printBtn.textContent = ui('print.button'); }
    if (this.qrBtn) this.qrBtn.hidden = !this.teacher;
    this.app.duk?.showTeacherTools();
    if (this.printStatus) this.printStatus.hidden = true;
    this.app.root.classList.toggle('lesson-teacher', this.teacher); // bandet blir högre i smal skärm (css)
  }

  /** Skriver ut bladen ur steget läraren står i; lektionen, steget och året rörs inte. Går inte källorna att ladda skrivs inget ut (#879). */
  async print() {
    if (!this.tour || !this.teacher) return;
    if (this.printStatus) this.printStatus.hidden = true;
    // Samma uppdrag som slutkortet visar (#1340), så att bladen och lektionen aldrig säger olika saker (#3050)
    const missions = this.app.hunt ? missionsForLesson(this.app.hunt.missions, this.tour.id, this.lock?.years) : [];
    const result = await printLesson(this.tour, this.app.printRoot, { missions });
    if (result === 'sources' && this.printStatus) {
      this.printStatus.textContent = ui('print.sourcesFailed');
      this.printStatus.hidden = false;
    }
    this.printBtn?.focus({ preventScroll: true });
  }

  /** Börjar läget för turen id (före tour.start). Ger false när turen inte är en lektionstur. */
  enter(id, { teacher = false, duk = false } = {}) {
    const tour = this.app.tour?.tours.find(x => x.id === id);
    if (!tour?.lesson) return false;
    if (this.app.store?.state?.domain === 'geologic') return false; // lektionerna hör till människans år (#3779)
    if (this.tour && this.tour.id !== tour.id) this.leave();
    this.teacher = teacher || (this.tour?.id === tour.id && this.teacher); // Bakåt/Framåt i samma lektion behåller rollen
    // Läget Lektion börjar (#893) och avslutar ett fokus (MODE_RULES i js/state.js); bilden tas bara första gången
    this.app.store?.enter('lektion', this.tour ? null : this.app.snapshot?.() ?? null);
    this.tour = tour;
    // Lektionen visar alltid alla händelser i lektionens år (#1139): vyns urval (Översikt) släpps medan lektionen pågår
    // och återställs av utgången (MODE_RULES.lektion.restore i js/state.js)
    this.app.layers?.setTag(null);
    this.hideNotice();
    const { root, timeline } = this.app;
    root.classList.add('lesson');
    setSpanText(this.title, ui('lesson.band', { title: t(tour.title) }));
    this.band.hidden = false;
    this.exit.hidden = this.lock?.escape === false;
    this.showTeacherTools();
    this.applyLock();
    this.setDuk(duk);
    // En jakt som redan pågår och inte hör till lektionen (ett annat uppdrags lektion eller ett år utanför låset) avslutas, annars står rutan kvar för ett annat år
    const hunt = this.app.hunt;
    if (hunt?.active && !fitsLesson(hunt.mission, tour.id, this.lock?.years)) hunt.end(false);
    this.app.closeMenus?.(); // menyer som stod öppna när länken öppnades
    return true;
  }

  /**
   * Lägger tidslåset (lock.years). Anropas av enter, och igen av TourPlayer.start efter att ett fokus som var på har
   * släppts (endFocus nollställer annars tidslinjens spann). timeline.focusLocked hindrar årshoppets datum från
   * att släppa låset.
   */
  applyLock() {
    const years = this.lock?.years;
    if (!years) return;
    const { timeline } = this.app;
    timeline.focusLocked = true;
    const f = timeline.focus;
    if (!f || f.fine || f.from !== years[0] || f.to !== years[1]) timeline.setFocus({ from: years[0], to: years[1], fine: false });
  }

  /** Slutar läget utan att röra turen. Året står kvar. */
  leave() {
    if (!this.tour) return;
    const { root, timeline } = this.app;
    const hadYears = !!this.lock?.years;
    this.app.duk?.stop();
    this.app.store?.leave(['lektion']); // turen fortsätter; har den slutat har den redan lämnat lektionen (js/ui/tour.js)
    this.tour = null;
    this.teacher = false;
    this.showTeacherTools();
    root.classList.remove('lesson');
    this.hideConfirm();
    this.band.hidden = true;
    this.endLinks.hidden = true;
    timeline.focusLocked = false;
    if (hadYears) timeline.setFocus(null);
  }

  /**
   * Slutkortet efter turens sista steg: länkar till lektionens uppdrag. Än så länge Samtidighetsjakten (#741).
   * Uppdraget knyts till lektionen i data (fältet lesson i data/uppdrag.json, #1340); har lektionen inget eget uppdrag
   * visas uppdrag utan lektion vars år ligger i lektionens intervall, så att ett uppdrag aldrig flyttar eleven utanför
   * lektionen. Finns inget döljs raden. Quiz (#65) och Källdetektiven (#742) läggs till när de kan hämta frågor ur
   * intervallet.
   */
  renderEnd(last) {
    this.placeEnd();
    const hunt = this.app.hunt;
    const missions = last && this.tour && hunt ? missionsForLesson(hunt.missions, this.tour.id, this.lock?.years) : [];
    this.endLinks.hidden = !missions.length;
    this.endList.replaceChildren(...missions.map(m => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'link-btn';
      b.textContent = t(m.title); // titeln börjar redan med "Samtidighetsjakten:"
      b.addEventListener('click', () => hunt.start(m.id, b));
      return b;
    }));
  }

  /** "Visa hela globen": läget och turen slutar, året behålls och sidan blir den vanliga. */
  exitToGlobe() {
    if (!this.tour) return;
    // Turen och lektionen slutar tillsammans; lektionens regel återställer aldrig fokus, så utgången går till fri glob
    // med lektionens år och inte till ett gammalt fokus (#881, MODE_RULES i js/state.js)
    this.app.tour.end();
  }
}
