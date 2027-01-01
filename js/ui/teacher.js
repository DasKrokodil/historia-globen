// "För lärare" (#1315): en samlad ingång under Mer till det som finns för lektioner: lektionerna (turer med lärarfält,
// #737), utskriften av elev- och lärarblad (#738), quizet (#65), Samtidighetsjakten (#741) och presentationsläget (#488).
// Inga elevkonton behövs och inget sparas om eleverna. Kortet är samma slags kort som Hjälp (js/ui/help.js), och
// anmäler sig som dialog i stängregistret (js/surfaces.js). Texterna står i index.html; bara lektionslistan byggs här,
// ur turerna, så att den aldrig säger något annat än turernas data.
import { setSpanText } from './nowrap.js';
import { t } from '../model.js';
import { ui, LANG } from '../i18n.js';
import { Help } from './help.js';
import { gradeText } from './print-sheet.js';
import { metreFacts } from '../time-metaphor.js';

/** Årskurserna i den ordning lektionerna listas (värdena i lesson.grades i data/turer). */
const GRADE_ORDER = ['4-6', '7-9', 'F-3'];

export class TeacherGuide extends Help {
  /**
   * els: root, button, close, list, empty, linkStatus, quizBtn, quizRow, dailyBtn, dailyRow, huntBtn, huntRow, presentationBtn, presentationRow, artBtn.
   * app: { tour, quiz, artQuiz, hunt, presentation, narrow, lesson } från main.js (alla finns när kortet skapas). narrow: matchMedia för smal skärm.
   */
  constructor(els, app) {
    super({ root: els.root, button: els.button, close: els.close });
    const { list, empty, linkStatus, quizBtn, quizRow, dailyBtn, dailyRow, huntBtn, huntRow, presentationBtn, presentationRow, artBtn } = els; // inte close: det är metoden i Help
    Object.assign(this, { list, empty, linkStatus, quizBtn, quizRow, dailyBtn, dailyRow, huntBtn, huntRow, presentationBtn, presentationRow, artBtn, app });
    this.quizBtn.addEventListener('click', () => { this.close(false); this.app.quiz.open(this.button); });
    this.dailyBtn.addEventListener('click', () => { this.close(false); this.app.quiz.openDaily(this.button); });
    this.artBtn.addEventListener('click', () => { this.close(false); this.app.artQuiz.open(this.button); });
    this.huntBtn.addEventListener('click', () => { this.close(false); this.app.hunt.start(null, this.button); });
    this.presentationBtn.addEventListener('click', () => {
      this.close(false);
      // Avsluta är det första att nå med tangentbordet. Raden visas inte i smal skärm; slår fönstret ihop medan kortet är öppet ger set false
      if (this.app.presentation.set(true)) document.getElementById('presentation-exit')?.focus({ preventScroll: true });
    });
  }

  /** Lektionerna är turerna med lärarfält. Listan byggs om varje gång kortet öppnas, så att språk och laddning stämmer. */
  build() {
    const { tour, quiz, hunt } = this.app;
    // Årskurs 4–6 först (#5275), därefter 7–9 och F–3; samma årskurs behåller turernas ordning (stabil sortering). Okänd årskurs sist.
    const rank = x => { const i = GRADE_ORDER.indexOf(x.lesson.grades); return i < 0 ? GRADE_ORDER.length : i; };
    const lessons = (tour?.entries ?? []).filter(x => x.lesson).sort((a, b) => rank(a) - rank(b));
    this.list.replaceChildren(...this.groups(lessons));
    this.list.hidden = !lessons.length;
    if (this.linkStatus) this.linkStatus.hidden = true;
    this.empty.hidden = !!lessons.length; // aldrig ett tomt kort utan förklaring (blind-spots: data saknas)
    this.fillMetre();
    this.quizRow.hidden = !quiz?.ready;
    this.dailyRow.hidden = !quiz?.ready;
    this.huntRow.hidden = !hunt?.ready;
    // Under en resa (#2625) är jakten och lektionsstart inte valbara, och knappen säger kort varför. Resan har inte lektioner och ett läge i taget är lugnare.
    const trip = !!tour?.onTrip;
    this.huntBtn.disabled = trip;
    const huntText = this.huntBtn.querySelector('.teacher-item-text');
    huntText.textContent = trip ? ui('teacher.tripLocked') : ui('teacher.huntText');
    // Presentationsläget är till för projektor och storskärm: i smal skärm ändrar det bara toppraden, och Avsluta täcker årtalet
    this.presentationRow.hidden = !!this.app.narrow?.matches || !!this.app.presentation?.active; // inget att slå på när läget redan är på
  }

  /** Metern (#1103): texterna med tal, räknade ur tidslinjens gränser och skrivna med språkets talformat. Raden "Äldre fynd" nämns vid namn. */
  fillMetre() {
    const box = this.root.querySelector('#teacher-metre');
    if (!box) return;
    const f = metreFacts();
    const nf = new Intl.NumberFormat(LANG).format;
    const p = { years: nf(f.years), mm: nf(f.mm), cm: nf(f.cm), recent: nf(f.recentYears), recentCm: nf(f.recentCm), older: ui('olderFinds.title') };
    const set = (key, text) => { box.querySelector(`[data-metre="${key}"]`).textContent = text; };
    set('p2', ui('teacher.metre.p2', p));
    set('p3', ui('teacher.metre.p3', p));
    set('p4', ui('teacher.metre.p4', p));
    set('p5', ui('teacher.metre.p5', p));
    set('p6', ui('teacher.metre.p6', p));
    set('start', `${nf(0)}\u00a0cm`);
    set('end', `${nf(f.cm)}\u00a0cm`);
    box.querySelector('.metre-recent').style.flexBasis = `${(f.recentShare * 100).toFixed(2)}%`;
  }

  /** En underrubrik och en lista per årskurs (#5637), i den ordning lessons redan har. */
  groups(lessons) {
    const out = [];
    let grades, list;
    for (const x of lessons) {
      if (!list || x.lesson.grades !== grades) {
        grades = x.lesson.grades;
        const h = document.createElement('h4');
        h.className = 'teacher-grade'; h.id = `teacher-grade-${grades}`;
        h.textContent = grades === 'gy' ? gradeText(grades) : ui('teacher.gradeHeading', { grades: gradeText(grades) });
        list = document.createElement('ul'); list.className = 'teacher-grade-list'; list.setAttribute('aria-labelledby', h.id);
        out.push(h, list);
      }
      list.append(this.row(x));
    }
    return out;
  }

  row(tourData) {
    const li = document.createElement('li');
    li.className = 'teacher-lesson';
    const name = document.createElement('span'); name.className = 'teacher-lesson-title'; setSpanText(name, t(tourData.title));
    const meta = document.createElement('span'); meta.className = 'teacher-lesson-meta'; setSpanText(meta, this.app.tour.lessonMeta(tourData));
    const go = document.createElement('button');
    go.type = 'button'; go.className = 'tour-lesson-start teacher-lesson-start'; go.dataset.tour = tourData.id;
    go.textContent = ui('tour.lessonStart');
    go.setAttribute('aria-label', ui('tour.lessonStartLabel', { title: t(tourData.title) }));
    go.addEventListener('click', () => { this.close(false); this.app.tour.startAsLesson(tourData.id); });
    // Kopiera lärarlänk (#930, #1583): lektionslänken med r=lararen, som ger knappen för elev- och lärarblad i bandet
    const copy = document.createElement('button');
    copy.type = 'button'; copy.className = 'link-btn teacher-lesson-copy';
    copy.textContent = ui('tour.teacherLinkCopy');
    copy.setAttribute('aria-label', ui('teacher.copyLabel', { title: t(tourData.title) }));
    copy.addEventListener('click', () => this.app.tour.copyTeacherLink(tourData, this.linkStatus));
    if (this.app.tour?.onTrip) { // inte valbar under en resa (#2625): knappen är avstängd och raden säger varför
      go.disabled = true;
      meta.textContent = ui('teacher.tripLocked');
    }
    li.append(name, meta, go, copy);
    return li;
  }

  open(fromButton, opener) {
    // I en lektion är kortet dolt: en elev som öppnat elevlänken ska inte kunna starta en annan lektion som lärare (#885)
    if (this.app.lesson?.active) return;
    this.build();
    super.open(fromButton, opener);
  }
}
