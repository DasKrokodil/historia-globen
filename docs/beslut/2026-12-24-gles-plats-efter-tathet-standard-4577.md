# Följ plats: gles efter täthet är standard (#4577)

**Datum:** 2026-12-24

**Beslut:** DasKrokodil har provat `?prova=gles` och sagt ja: ”4577: glesa länder är ok”. Regeln är nu standard, också i nästa release: en plats räknas som gles (Föregående och Nästa händelse, stopp vid varje händelse) om den har färre än tolv händelser **eller** högst tjugo och färre än en per århundrade mellan den första och den sista. Provläget `gles` är borttaget.

**Varför:** länder ska inte tappa stegknapparna bara för att datan växer.

**Ersätter:** provläget i [2026-12-23-gles-plats-efter-tathet-4577.md](2026-12-23-gles-plats-efter-tathet-4577.md).

**Berör:** `js/theme-stops.js`, `js/controllers/playback.js`.
