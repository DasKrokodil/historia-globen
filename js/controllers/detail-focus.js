// Fokus när faktarutan öppnas och stängs (#1323, #1436, del av #389).
//
// Faktarutan (#detail) ersätter Samtidigt-kortet och döljs med `hidden` när den stängs. Fokus ska då inte hamna på body (WCAG 2.4.3):
//  - öppnades rutan från en kortknapp, ett kort eller en rad i Samtidigt-listan går fokus först till Stäng och sedan tillbaka dit;
//  - valdes den i menyn Sök och följ (ett tema, en plats, ett krig, ett rike) går fokus tillbaka till den knappen (#1696), eller till
//    knappen Meny i smal skärm där Sök och följ ligger i en stängd meny;
//  - öppnades den från en numrerad markör i regionvyn (#1713) går fokus först till Stäng och sedan tillbaka till markören (har markören
//    inte ritats igen än, som i mobil där kartan ramas om när arket fälls ihop, går fokus till Samtidigt och sedan till markören så
//    snart den har ritats, om fokus står kvar där, #2965);
//  - öppnades den på annat sätt (markör, etikett, turens steg, datumresultat) går fokus till knappen Samtidigt, men bara om
//    fokus låg kvar inne i rutan eller på body: ett fokus som besökaren redan har flyttat, eller som ligger kvar på turens Nästa, rörs aldrig.
//
// Fokus flyttas i en mikrotask, inte i nästa bildruta (#1436). select() stänger rutan och ritar sedan om listan (app.refresh) i samma
// synkrona anrop; mikrotasken går efter det, så raden hittas i den nya listan. En webbläsare som drar ut på bildrutan (Firefox lät det
// dolda Stäng-elementet vara aktivt i cirka 1,7 s) lämnade fokus på ett dolt element. Ett andra försök i nästa bildruta är kvar som
// säkerhetsnät om fokus fortfarande ligger i rutan eller på body. Schemaläggarna kan bytas, så att modulen går att pröva utan webbläsare.

/** Så länge fokus får vänta på Samtidigt på att markören ritas igen efter Stäng (#2965). */
const MARK_WAIT_MS = 5000;

export function createDetailFocus({ $, doc, esc, defer = queueMicrotask, later = cb => requestAnimationFrame(cb), now = () => performance.now() }) {
  const document_ = () => doc ?? globalThis.document;
  const escape = esc ?? (s => globalThis.CSS?.escape?.(s) ?? s);
  let cardFocus = null, listFocus = null, markFocus = null, menuPick = false, menuFocus = false, pickOpener = null;
  // Sök och följ ligger i menyn Meny i smal skärm och syns inte där: fokus går då till menyknappen i stället för att tappas
  const MENU_BUTTONS = ['btn-focus', 'more-toggle', 'btn-more'];

  const visible = el => !!el && !el.hidden && el.getClientRects().length > 0;

  /** Har besökaren redan flyttat fokus till något utanför rutan? Då rörs det inte. */
  function moved(detail) {
    const now = document_().activeElement;
    return !!now && now !== document_().body && !detail.contains(now);
  }

  function restore(back, id, fallback, viaMenu, mark) {
    const detail = $('detail');
    if (!detail.hidden) return false; // rutan har öppnats igen under tiden (till exempel ett byte mellan två steg)
    if (moved(detail)) return true;
    let targets;
    if (back) {
      const own = back.chip ? $('ff-events').querySelector(`.ff-chip[data-id="${escape(back.chip)}"]`) : back.id && $(back.id);
      targets = [own, $('ff-next'), $('ff-handle')];
    } else if (id) {
      targets = [$('event-list').querySelector(`.event-btn[data-id="${escape(id)}"]`), $('btn-panel')];
    } else if (mark) {
      // Markören kan ha ritats om (samma händelse som markör eller i en utfälld hög): hitta den på händelsens id
      targets = [...marksOf(mark), $('btn-panel')];
    } else if (viaMenu) {
      targets = [...(typeof viaMenu === 'string' ? [viaMenu] : []), ...MENU_BUTTONS].map($); // knappen som öppnade menyn först (Teman, #3465), annars Sök och följ
    } else if (fallback) {
      targets = [$('btn-panel')];
    } else return true;
    targets.find(visible)?.focus({ preventScroll: true });
    return moved(detail);
  }

  const marksOf = mark => [...document_().querySelectorAll?.(`.region-marks .rmark[data-event="${escape(mark)}"]`) ?? []];

  /**
   * Efter reserven (#2965): vänta bildruta för bildruta tills markören har ritats igen och lägg fokus på den. Bara så länge fokus står
   * kvar på Samtidigt och rutan är stängd, och högst MARK_WAIT_MS (regionvyn lämnad: markören kommer aldrig tillbaka).
   */
  function backToMark(mark, until) {
    if (!$('detail').hidden || document_().activeElement !== $('btn-panel')) return;
    const el = marksOf(mark).find(visible);
    if (el) el.focus({ preventScroll: true });
    else if (now() < until) later(() => backToMark(mark, until));
  }

  return {
    /**
     * Rutan öppnas eller byts. Kommer fokus från Samtidigt-kortet eller en rad i listan kommer öppnaren ihåg (den första vinner),
     * och svaret är sant: då ska fokus flyttas till Stäng.
     */
    open(active) {
      if (!cardFocus && $('funfact').contains(active)) cardFocus = active.dataset?.id ? { chip: active.dataset.id } : { id: active.id };
      if (!cardFocus && !listFocus && $('panel').contains(active) && active.dataset?.id) listFocus = active.dataset.id;
      // En numrerad markör i regionvyn (#1713): fokus går till Stäng, och tillbaka till markören när rutan stängs
      if (!cardFocus && !listFocus && !markFocus && active?.dataset?.event && active.closest?.('.region-marks')) markFocus = active.dataset.event;
      if (menuPick && !cardFocus && !listFocus && !markFocus) menuFocus = pickOpener ?? true; // valt i Sök och följ (#1696); fokus flyttas inte dit, det gör kortet själv
      return !!(cardFocus || listFocus || markFocus);
    },

    /**
     * Ett val i menyn Sök och följ pågår (#1696): ett kort som öppnas medan det pågår hör till menyknappen. Anropas med `true` före
     * valet och `false` när startFocus har svarat, så att ett kort som öppnas på annat sätt senare inte får samma öppnare.
     */
    pickFromMenu(on, opener = null) { menuPick = !!on; pickOpener = on ? opener : null; }, // opener (valfritt): id på knappen som öppnade menyn, när det inte är Sök och följ (Teman, #3465)

    /** Rutan har stängts (hidden är redan satt). `active` är elementet som hade fokus när stängningen började. */
    close(active) {
      const detail = $('detail'), doc = document_();
      const back = cardFocus, id = listFocus, mark = markFocus, viaMenu = menuFocus;
      cardFocus = null; listFocus = null; markFocus = null; menuFocus = false;
      const inDetail = !!active && active !== doc.body && detail.contains(active);
      const wasInDetail = !active || active === doc.body || inDetail;
      // Utan öppnare: bara när fokus låg på ett element i rutan (till exempel Stäng), aldrig på body eller utanför
      const fallback = !back && !id && !mark && inDetail;
      if (!wasInDetail || (!back && !id && !mark && !fallback)) return;
      const run = () => {
        if (restore(back, id, fallback, viaMenu, mark)) {
          // Markören kan saknas i mikrotasken (#2965): i mobil ramas kartan om för den lilla ytan ovanför arket medan kortet är öppet, så
          // markören kan ligga i en hög utan egen knapp. Kartan ramas in igen när arket har stannat (controllers/region.js, ResizeObserver
          // och 200 ms), och först då ritas markören. Fokus har gått till reserven Samtidigt; står det kvar där flyttas det till markören
          if (mark && doc.activeElement === $('btn-panel')) { const until = now() + MARK_WAIT_MS; later(() => backToMark(mark, until)); }
          return;
        }
        later(() => restore(back, id, fallback, viaMenu, mark)); // säkerhetsnät: omritningen eller webbläsaren var sen
      };
      defer(run);
    },
  };
}
