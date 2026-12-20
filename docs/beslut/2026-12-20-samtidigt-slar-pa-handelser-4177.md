# Samtidigt slår på Händelser direkt (#4177)

**Datum:** 2026-12-20

Ur den stora användargranskningen (PR #4176, fynd S-01, avsnitt D beslut 1). **DasKrokodil sa ja 2026-12-20.** Detta ersätter alternativ a i [beslutet 2026-12-12 (#3498)](2026-12-12-samtidigt-forsta-gangen-3498.md), där Samtidigt inte fick slå på något själv.

## Beslut
1. Ett tryck på Samtidigt när panelen är stängd och lagret Händelser är av slår på Händelser (`onEnableEvents`) och öppnar panelen med listan. 12 av 19 personor mötte en tom lista.
2. **Startvyn är orörd.** Händelser är fortfarande av vid start (startvalet 2026-12-10); lagret slås bara på när besökaren trycker på Samtidigt.
3. Märket "av" är grått (`--parchment-dim`, ram och text), aldrig mässing.
4. Stänger besökaren av Händelser medan panelen är öppen står panelen kvar med knappen Slå på Händelser. Texten säger nu vad panelen visar: "Här visas vad som pågick samtidigt, men Händelser är avstängda, så listan är tom." (`panel.eventsOff`, fem språk).

## Berör
`js/ui/panel.js`, `css/style.css`, `data/vyer.json`, `data/oversattning.json`, `tests/webblasare.mjs`, `docs/arkitektur.md`. Samtidigt-märket i övrigt (#3641) är orört.
