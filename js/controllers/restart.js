// Börja om (#3415, U-30, beslut 2026-12-11): knappen i Mer som nollställer år, zoom, paneler och kort, för den som har tappat bort sig.
// Året går till startåret (data/vyer.json, startYear), kameran till startbilden (js/start-view.js), och öppna kort, listor, menyer och tidsintervall
// stängs. Ett pågående Fokus avslutas. Hoppet går genom jump-back (#997), så raden "Från 1889 · Tillbaka" ger vägen tillbaka till året och kameran.
// Är reglaget låst av en tur eller en lektion görs ingenting; raden förklarar varför (besked-raden, #1324), i stället för en halv nollställning.
import { ui } from '../i18n.js';
import { startView, WIDE_QUERY } from '../start-view.js';

export function createRestart(app, { jumpBack, startYear }) {
  const { $, timeline, globe, flatMap, surfaces, state } = app;
  const button = $('btn-restart');

  /** Nollställningen. Anropas inuti jumpBack.run, så att årsbytet inte rensar Tillbaka-raden. */
  function reset() {
    app.range?.close(); // ett tidsintervall hör till året
    timeline.pause();
    if (state.focus) app.endFocus(false);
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

  button.addEventListener('click', () => {
    if (timeline.lock()) { app.linkNotice.showText(ui('restart.locked')); return; }
    if (Math.floor(timeline.year) === startYear) reset(); // redan på startåret: ingen återgång att erbjuda
    else jumpBack.run(reset, button);
  });
  return { reset };
}
