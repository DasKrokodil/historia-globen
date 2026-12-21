// Återställ vyn (#3501, beslut D4 2026-12-12, docs/beslut/2026-12-12-en-gemensam-aterstallning.md): den enda återställningen. Den ersätter
// Börja om (#3415) och är samma funktion i Mer-menyn (#btn-restart) och i raden Just nu (#just-nu-reset, js/ui/justnu.js).
// Efteråt är läget detsamma som vid ett första besök utan sparade val:
//   år          startåret (data/vyer.json, startYear), genom jump-back (#997), så att "Från 1889 · Tillbaka" ger vägen tillbaka
//   kamera      startbilden (js/start-view.js); i Platt karta hela världen
//   fokus       det man följer och ett tidsintervall avslutas, uppspelningen stannar
//   lager       startförvalet i Lager (defaultView) och Mina lager som vid starten, och ett sparat förval tas bort (app.restoreStartPreset i main.js);
//               Upptäcktsresor är lagret discovery och slås därmed av
//   filter      alla kategorier
//   hastighet   standardfarten, och det sparade valet tas bort (timeline.resetSpeed)
//   kort, menyer  faktarutan, Samtidigt-listan, menyerna och popovrarna stängs
// Den lämnar språket, ytan (Glob eller Platt karta) och Inställningar (Lugn rörelse, Pausa vid). Knappen i raden Just nu frågar inte: Tillbaka finns. Knappen i Meny frågar först (L-05, #4261).
// Är reglaget låst av en tur eller en lektion görs ingenting; besked-raden förklarar varför (#1324), i stället för en halv återställning.
import { ui } from '../i18n.js';
import { startView, WIDE_QUERY } from '../start-view.js';
import { say } from '../ui/status.js';

export function createRestart(app, { jumpBack, startYear }) {
  const { $, timeline, globe, flatMap, surfaces, state } = app;
  const button = $('btn-restart');

  /** Återställningen. Anropas inuti jumpBack.run, så att årsbytet inte rensar Tillbaka-raden. */
  function reset() {
    app.range?.close(); // ett tidsintervall hör till året
    timeline.pause();
    if (state.focus) app.endFocus(false); // lämnar också platsens regionvy (js/controllers/region.js)
    app.restoreStartPreset?.(); // lagren och förvalet, före året, så att omritningen nedan sker med startlagren
    const { panel } = app;
    if (panel?.allCategories && panel.filters.size !== panel.allCategories.size) panel.setFilters(panel.allCategories);
    timeline.resetSpeed();
    if (Number.isFinite(startYear)) timeline.year = startYear;
    app.select(null); // stänger faktarutan (och ritar om)
    surfaces.closeAll(); // menyerna och Samtidigt-listan
    surfaces.closeGroup('popover'); // årshoppet och intervallformuläret
    const start = startView({ wide: matchMedia(WIDE_QUERY).matches });
    globe.flyTo(start.lat, start.lon, 600); // Globe respekterar Lugn rörelse
    globe.setZoom(start.zoom);
    if (!flatMap.hidden) $('flat-reset').click(); // Platt karta: hela världen igen; ytan (glob eller platt) är besökarens val och står kvar
    app.refresh();
  }

  /**
   * Återställ vyn, från vilken knapp som helst. source: knappen som trycktes (Tillbaka-raden lämnar fokus där när den försvinner).
   * Ger false när reglaget är låst och ingenting gjordes.
   */
  function run(source = button) {
    if (timeline.lock()) { app.linkNotice.showText(ui('restart.locked')); return false; }
    if (Math.floor(timeline.year) === startYear) reset(); // redan på startåret: ingen återgång att erbjuda
    else jumpBack.run(reset, source);
    say(ui('restart.done'), 'restart', { priority: 2, immediate: true }); // som faktarutans rubrik: svaret på knappen tystas inte av Visste du?-kortet som öppnas
    // Menyn som knappen låg i är stängd: tangentbordet ska inte hamna överst på sidan
    const active = document.activeElement;
    if (!active || active === document.body || !active.getClientRects().length) $('year-jump').focus({ preventScroll: true });
    return true;
  }

  // I Meny frågar Börja om först (L-05, #4261; js/ui/viewmenu.js visar frågan): Ja gör återställningen. Knappen i raden Just nu frågar inte, Tillbaka finns.
  $('restart-yes')?.addEventListener('click', () => run(button));
  return { reset, run };
}
