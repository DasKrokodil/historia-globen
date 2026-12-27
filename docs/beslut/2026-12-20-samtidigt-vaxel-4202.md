# Samtidigt delas i en växel och en lista (#4202)

> **Kan ändras 2026-12-21:** växeln kan byta namn till "Markörer" om nästa användartest bekräftar det; modellen ändras inte. Se [2026-12-21-rutor-menyer-ikoner.md](2026-12-21-rutor-menyer-ikoner.md), fråga 3 (#4356).

**Datum:** 2026-12-20

Ur designgranskningen 2026-12-20 (PR #4201, del av #4103), rekommendation 1 och **beslut 1: DasKrokodil sa ja** ("Ja till alla 10"). Fynd: ID-01, ID-02, ID-09, MD-05, MD-11, MD-16 och TG-13; användarnas S-01 (12 personer) och S-05. Bygger på [#4177](2026-12-20-samtidigt-slar-pa-handelser-4177.md), som bara slog på Händelser vid första trycket och aldrig stängde dem.

## Vald modell: två knappar i en pillerform
Knapparna står ihop som ett par (`#samtidigt-split`) med en tunn skiljelinje:

| Knapp | Gör | Utseende |
|---|---|---|
| **Samtidigt** (`#btn-panel`) | öppnar och stänger listan "Samtidigt i världen" | `aria-expanded`, fylld i mässing när listan är öppen (öppen-stilen, 2026-12-12) |
| **Händelser** (`#btn-events`, med siffran `#panel-count`) | tänder och släcker markörerna (lagret Händelser, samma som i Lager) | `aria-pressed`, fylld när den är på; av är den en vanlig knapp med "av" i en grå ram |

Ordet "Händelser" syns i bred skärm (över 1000 px). I mobil och på surfplatta står bara siffran, för att raden överst inte ryms med ett ord till; det tillgängliga namnet börjar ändå med ordet ("Händelser 18: markörerna på globen", WCAG 2.5.3). Paret flyttas ihop mellan gruppen Utforska (dator) och raden bredvid Meny (mobil) av `ViewMenu` (`keep` är nu paret).

### Varför två knappar och inte en delad kontroll
- Ett tryck har bara en betydelse. S-01: personerna läste "Samtidigt av" som påslaget, och en knapp som både öppnar en panel och tänder ett lager gör att man inte vet vad nästa tryck gör.
- Siffran är redan lagrets tillstånd (antal som pågår, eller "av"); den hör naturligt ihop med växeln och behöver inte förklaras av en etikett.
- Provkostnaden är liten: `#btn-panel` finns kvar med samma id, namn och `aria-expanded`, så alla prov som öppnar listan fungerar som förut.
- Valet står mot en delad kontroll med ett litet pilfält. Det har en trycka-yta på under 44 px i mobil och dålig läsbarhet för skärmläsare. Det valdes bort.

### Listan öppnas för sig, men öppnas aldrig tom
Samtidigt rör inte Händelser av sig själv, med ett undantag som behålls från #4177: är lagret av när listan öppnas tänds det, så att listan inte öppnas tom (12 av 19 personer). Knappen Händelser står då på, så det syns. Därefter kan Händelser släckas medan listan är öppen: listan står kvar och säger att lagret är av, med knappen Slå på Händelser (#3498). Stänger man listan ligger markörerna kvar tills man trycker på Händelser. Så kommer "av" tillbaka (ID-01).

## Beslut 2: Händelser är inte på från start
**Startvalet från 2026-12-10 gäller** (Händelser är av vid första besöket, märket säger "av"). `tests/start-view.test.mjs` är orört. Det prövas på nytt i nästa användartest.

## Mobil: kompakt ark (MD-05)
Panelen öppnas först som ett **kompakt ark**, `max(168px, 22dvh)`, högre om det behövs för att en hel rad ska synas (#4610, högst 60 procent): rubrik, världsdelsflikarna och en rad, så att globen syns. Kategorifiltret, undertexten och raden om flikarnas siffror döljs i kompakt läge (urvalsraden i Översikt står kvar). Ett **handtag** överst (`#panel-handle`) går att trycka på, dra uppåt eller nedåt, eller stega med pil upp och ner; det stora läget är som förut (högst 60 procent). Stängs och öppnas panelen börjar den kompakt igen. Handtaget syns inte i bred skärm. Stängregistret (`js/surfaces.js`) är oförändrat: panelen är fortfarande `panel` i gruppen `sidopanel`, och Händelser-knappen är ingen yta.

## iPad stående (MD-16)
Panelens höjd räknas nu från överkanten på stegknapparna (`.controls`), inte från en fast reserv på 150 px: den slutar alltid ovanför dem, också när knappraden är högre och när skärmen vänds (`resize`). Dator 1280 × 800 är oförändrad (reserven är fortfarande minst 150 px).

## Regionflikarna (ID-09, TG-13)
Förvalet (världsdelen med flest som pågår när listan öppnas) visas med en **tunn ram och etiketten "I bild"**, inte som en fylld knapp, så att det inte läses som ett filter. Först när besökaren själv väljer en flik fylls den, och en bock (✓) står före namnet så att valet inte bara syns i färg.

## Texter
Nya texter i alla fem språk: `top.events` (`data/ui/`), och i `data/vyer.json` (grupp `panel`): `eventsToggleLabel`, `eventsToggleTitle`, `eventsStatusOn`, `eventsStatusOff`, `inView`, `handleMore`, `handleLess`. Raden `panel.countNote` säger nu "knappen Händelser" i stället för Samtidigt, eftersom siffran flyttade. Artigt tilltal (Sie, usted, vous) i handtagets text.

## Avgränsning
- Händelser-knappen följer Samtidigt under en tur (inaktiv med samma förklaring) och i jordens läge (`data-human-only`).
- Ej gjort: Visste du?-kortet, årtalsväxling och tumzonen (MD-11 i övrigt) och mobilmenyerna ligger i #4203, #4232–#4236 och #4238.
- Aria-pressed-ramen för "valda lägen" (2026-12-12) gäller Glob, Platt karta och Upptäcktsresor; Händelser är ett lager och följer issuet: fylld.

## Berör
`index.html`, `css/style.css`, `js/ui/panel.js`, `js/ui/viewmenu.js`, `js/main.js`, `data/ui/` (fem språk), `data/vyer.json`, `data/oversattning.json`, `tests/webblasare.mjs`, `tests/teman-knapp.test.mjs`, `tests/samtidigt-vaxel-4202.test.mjs`, `docs/arkitektur.md`.
