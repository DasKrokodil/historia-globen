# Raden "Just nu" ersätter underrubriken i Fokus (#3466)

> **Delvis ersatt 2026-12-13 av [Följ en plats och tryck Spela](2026-12-13-folj-plats-spela-3557.md) (#3563):** på telefon (högst 760 px) är raden en enda rad som rullar i sidled i alla Följ-lägen, och för en plats i platsens karta döljs den. Resten gäller.

**Datum:** 2026-12-12

## Beslut
DasKrokodil beslutade i #3460 (rad 5 i tabellen) att en "Just nu"-rad ersätter underrubriken. Etapp 2 i #3466 gör den så här:

- **När:** raden syns medan man följer något (tema, plats, krig, rike, religion, resa), och ersätter då underrubriken "Följer Himlen · visar 83 år före och efter". Utan fokus är raden dold och underrubriken ("1300-talet · även 50 år före och efter") står kvar som förut: den förklarar tidsfönstret i vanligt läge och finns inte bland de saker raden samlar. I en tur döljs båda (som förut), och i regionvyn i en låg liggande yta döljs raden och underrubriken är kvar för skärmläsare.
- **Märken:** det man följer ("Tema: Himlen"), vyn i Lager med sitt vanliga namn (eller "Anpassad"), tidsfönstret i klartext ("Visar 83 år före och efter", med en förklaring som `title` och som dold text för skärmläsare) och kategorierna ("Alla kategorier" eller "13 av 14 kategorier"). Sist knappen Återställ vyn. Raden heter "Just nu" (grupp med namn), märkena är en lista, och × och Återställ vyn är knappar med namn som "Ta bort Tema: Himlen (tillbaka till hela tiden)" (namnet innehåller märkets synliga text).
- **Inget nytt tillstånd:** × gör det kontrollerna redan gör. × på det man följer klickar knappen Tillbaka till hela tiden i fokusraden. × på vyn gör som Återställ i Lager (startvyn i `data/vyer.json`). × på kategorierna gör som Visa alla kategorier i Samtidigt. Återställ vyn gör de tre i den ordningen och låter året stå kvar (den är inte Börja om, som också flyttar året och kameran).
- **Märken utan ×:** ett märke som redan står i grundläget (startvyn, alla kategorier) har inget att ta bort, och tidsfönstret har ingen egen kontroll (det följer det man följer). Ett × som inte gör något, eller en ny kontroll för fönstret, vore sämre än inget ×. Temat och platsen visar alla sina händelser oavsett kategorival; kategorimärket säger det i sin förklaring i stället för att se verksamt ut.
- **Låg liggande yta (höjd högst 480 px):** detaljkortet ligger då till höger om rubriken och fokusfältet strax under, så raden kan inte växa i höjd eller bredd. Den blir en enda rad som rullar i sidled inuti sig själv (inte sidan), slutar före kortet och tonas ut i högerkanten. Alla märken nås med svep eller Tab. Utan det täckte kortet Återställ vyn (träffyteprovet #1932 fångade det).
- **Namnen:** vynamnen och orden i märkena är de som redan finns ("Resor och handel", "Anpassad"). Ingen ny term för vyerna införs; namnbyten hör till #3468.

## Varför
Underrubriken sade bara en av sakerna som styr kartan, och på ett sätt som var svårt att förstå (fönstret förklarades inte). UX-genomgången (#3460) såg att besökare inte hittar vad som är påslaget och inte kan ta bort det. Raden samlar det på ett ställe, med vägen tillbaka bredvid.

## Berör
#3460, #3466, #3465 (temaknappen och temakortet, görs parallellt), #3467 (återställning vid temats start, görs senare; raden rör inte `MODE_RULES`), #3468 (namnbyten), `js/ui/justnu.js`, `js/just-nu-rules.js`, `js/controllers/render.js` (ett anrop), `index.html`, `css/style.css`.
