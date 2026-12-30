# Rutan "Länder och landskap här": utseendet rättas (#5408)

**Datum:** 2026-12-29. **Följer av:** [2026-12-29-raden-hopfalld-och-platsruta-for-alla-5409.md](2026-12-29-raden-hopfalld-och-platsruta-for-alla-5409.md) (DasKrokodils ja till #5409; utseenderättningarna gäller oavsett beslut, enligt granskningen av grafisk designer 2026-12-29).

## Ändringar
1. **Ingen överlapp med rubrikfältet.** Rutan ligger inte längre på en fast höjd: `js/ui/places-here.js` flyttar den under rubrikfältets uppmätta underkant (stilmallens höjd gäller som lägsta läge).
2. **Diskretare.** Ramen runt raden är borta. Hopfälld är raden en liten "spökknapp" med mässingskant (`--brass-deep`), cirka 32 px synlig yta och 44 px träffyta. Utfälld får raden en lugn bakgrund på cirka 60 %.
3. **Etiketten.** Etiketten "Länder och landskap här" är numera själva knappen (hopfälld rad, #5409), så ingen separat etikett tar plats. Gruppens namn för skärmläsare (`aria-labelledby`) är knappen. Ingen ny text, alltså ingen ny översättning.
4. **Högst en rad på mobil.** Utfälld är knapparna en sidoskrollbar rad (inte flera rader över kartan). Mätt 400×800 och 360×640.

## Berör
`js/ui/places-here.js`, `css/style.css`, `tests/webblasare.mjs`, `tests/jobb.json`, `tests/gamla-ytor.json`.
