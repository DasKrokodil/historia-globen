// Jämför två tider, steg 1 (#3484, del av #248, beslut 2026-12-12: docs/beslut/2026-12-12-jamfor-tva-tider-ritvag.md): en andra
// lagerbild på klotet, så att två år kan ritas var för sig utan att blandas. Det här steget är bara ritvägen, med prov och mätning, och
// är AV för besökare: inget reglage, ingen knapp och inget läge i lägeskontraktet (MODE_RULES kommer med steg 3, #3485, när det är
// bestämt hur jämförelsen förhåller sig till Fokus, turer och lektioner). Den slås bara på med provparametern ?jamfor=<år> i adressen,
// på dator; utan parametern, och på mobil, skapas ingenting: ingen bild, ingen sfär, ingen extra ritning.
//
// Med läget på ritas lagren två gånger i varje refresh: först för den andra tiden på den andra bilden (globe.compareCanvas), därefter för
// huvudtiden som vanligt på lagerbilden. Klotet delas av ett klippplan mitt på skärmen: vänster halva visar huvudtiden, höger den andra
// (provlösningen; reglaget i steg 3 ersätter den). Att huvudtiden uppdateras sist gör att lagrens val (synliga händelser, 3D-markörer,
// teckenförklaringen, tidslinjens märken) hör till huvudtiden. Den andra tiden är bara en bild: 3D-markörerna (händelser, rikenas
// medaljer) och klick hör till huvudtiden, och den skarpa detaljbilden är av medan läget är på (den har bara ett år).
// Lager med minne mellan omritningar lägger det per vy (rikeslagret, s.view), och upptäcktsvyns dimma stöds inte (noCompare) och slås av.
export const COMPARE_PARAM = 'jamfor';

/** Den andra tiden ur adressen (?jamfor=<år>), som ett heltal, eller null när parametern saknas eller inte är ett årtal. */
export function compareYear(search = location.search) {
  const v = new URLSearchParams(search).get(COMPARE_PARAM);
  if (v === null || !/^-?\d{1,6}$/.test(v.trim())) return null;
  return Number(v);
}

/**
 * Kopplar jämförelsen till klotet. Returnerar null utan provparametern eller på mobil (då görs ingenting alls), annars
 * { paint(state, view, areaView), stop() }; render.js anropar paint först i varje refresh, före lagrens vanliga update. areaView =
 * zoomnivån för rikenas namn (zoomView) som den är just nu; den andra tidens namn och medaljer placeras utan hänsyn till händelsernas
 * markörer, som hör till huvudtiden (därmed ritas den andra tiden lika oavsett vad huvudtiden visar, och inget släpar efter).
 */
export function createCompare(app, { search = location.search } = {}) {
  const year = compareYear(search);
  const { registry, globe, timeline, state } = app;
  if (year === null || globe.mobileTexture) return null;
  const canvas = globe.enableCompare();
  state.compare = { year };
  app.applyLayers(); // lager som inte stöds i jämförelsen (upptäcktsvyn) slås av
  let paintMs = 0, paints = 0;

  /** Tillståndet för den andra tiden: en kopia där alla tidsfält är den andra tiden och view är 'compare'. */
  function stateFor(s, areaView) {
    const span = timeline.windowSpan(year);
    return { ...s, view: 'compare', areaView, year, wholeYear: year, areaYear: year, fine: false, range: null, playing: false,
      window: Math.max(span.before, span.after), windowBefore: span.before, windowAfter: span.after, faded: new Set() };
  }

  function paint(s, view = null, areaView = null) {
    if (!globe.comparing) return; // läget stängdes
    if (globe.mobileTexture) { setTimeout(stop, 0); return; } // fönstret blev smalt och högt: klotet byter till mobilens halva bild, och läget är bara på dator
    if (globe._flatView) return; // Platt vy visar inte klotet: den andra bilden ritas om när klotet syns igen
    const t0 = performance.now();
    try {
      const b = stateFor(s, areaView), ctx = globe.compareContext();
      registry.update(b);
      registry.draw(ctx, canvas.width, canvas.height, b, (draw, alpha) => globe.drawFaded(draw, alpha, ctx), view);
      globe.commitCompare();
    } catch (err) { console.error('Jämförelsens andra tid kunde inte ritas', err); } // ett fel här ska inte stoppa huvudvyn
    paintMs += performance.now() - t0; paints++;
    // Renderingsstatus för proven och mätningen: den andra tiden, bildens storlek, antal ritningar och sammanlagd tid i ms
    globe.canvas.dataset.compare = `${year},${canvas.width}x${canvas.height},${paints},${paintMs.toFixed(1)}`;
  }

  /** Stänger jämförelsen och ger tillbaka minnet; klotet ritas som förut. */
  function stop() {
    state.compare = null;
    app.applyLayers();
    globe.disableCompare();
    delete globe.canvas.dataset.compare;
    app.refresh?.();
  }

  // Provets fäste: bara när provläget är på. Ger proven lagerbilderna och appen (aldrig utan ?jamfor=)
  window.__jamfor = { app, get a() { return globe.overlayCanvas; }, get b() { return globe.compareCanvas; }, year, stop };
  return { paint, stop, year };
}
