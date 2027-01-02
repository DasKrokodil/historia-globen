# Rättningar efter granskningen före release 3: gränssnittet, del 1 (#5722)

**Datum:** 2027-01-01

Tillsynen avgjorde vad som ingår: de rapporterade felen i gränssnittet som inte kräver DasKrokodils beslut. "ux" är granskningen av användbarhet och tillgänglighet, "int" interaktionsdesignern och "gra" den grafiska designern. Måtten är tagna i Chromium med Playwright.

## Gjort

| Punkt | Ändring | Före → efter |
|---|---|---|
| ux B1 (blockerade) | Meny i liggande telefon har en kolumn och rullar lodrätt, med en toning som visar att det finns mer. | 800×390: 1 028 px bred i en ruta på 520 px, fyra rader utanför → en kolumn på 340 px, alla rader nås |
| int 1 | Följ-kortet lyfts över raden med Spela klart och Nästa paus. | 1366×768: kortet 562–650 px täckte knapparna 628–654 → kortet 532–620 |
| int 3 | Fliken "Visste du? N" står kvar efter krysset, också på telefon. Texten om återkomst är rättad på fem språk. | kortet borta till omladdning → ett tryck på fliken |
| int 4 | "Ny här? Kom igång" ligger kvar tills man stänger den, använder Sök eller ett ämne, eller följer länken. | försvann vid första tryck |
| int 6 | "Figuren laddas" visas medan figuren ritas, och raden om tolkningen kommer först när figuren står där. | tom pergamentruta |
| int 9 | Knappen Glob i zoomkolumnen på Platt karta, och `m=platt` i adressen. Bakåt går tillbaka till globen. | ingen synlig väg, läget inte i adressen |
| int 10 | Jordens historia: inget antal på "Detta år", och brödsmulan radbryts. | 400 px: 298 px innehåll i 216 px → hela texten syns |
| ux V1 | Efter Avsluta i Följ krig, rike, religion och resa går fokus till Sök. | fokus på sidan (body) |
| ux V4 | Följ resa på telefon: "Nästa: …" får hela raden, och Fortsätt står en gång i liggande. | knappen 33 px bred → 189 px |
| ux V5 | Språkvyn har knappen "Första texterna: 3300 f.Kr." när inget språk går att läsa. Panelen i liggande är lägre. | 800×390: panelens överkant 142 px → 196 px |
| ux V6 | Raden "Visa listan över väsen" skapas i Meny också när väsen laddas sent. | raden fanns aldrig på stående telefon |
| ux V7 | Escape stänger platsens karta på dator när fokus inte står i platsens kort. | första Escape stängde bara kortet |
| ux V8, gra 9 | Turkortets länkar får 44 px i liggande. | tryckytan 34 px → 44 px |
| gra 1 | Krysset i Följ-kortet har ring i `--control-line` och står innanför hörnet. | 1,4:1 → 4,3:1 |
| gra 3 | Medan faktarutan är öppen på telefon göms "Just nu" och teckenförklaringen. | låg över klotet |
| gra 4 | "Just nu"-raden har hel bakgrund på telefon. | kartan syntes igenom |
| gra 5 | Kartans etiketter ritas inte över sidhuvudet på telefon. | låg över bland annat "Ny här?" |
| gra 6 | Liggande telefon: Visste du?-kortet är smalare och ligger vid högerkanten. | 800×390: 452 px bred (56 %) → 267 px (33 %) |

## Tolkningar och avvikelser

- **Pekmål (ux V8, gra 9).** Rapporten mätte knapparnas synliga rutor. De flesta av dem hade redan en osynlig tryckyta på 44 px, vilket uppdraget godkänner (mätt med `elementFromPoint`): Avsluta i liggande, Samtidigt-krysset och flikarna, "osäkert", "Rapportera faktafel", "Kopiera källhänvisning" och krigslänken. Bara turkortets länkar behövde ändras. De synliga rutorna är oförändrade.
- **`.amne-mer-pil` och minskad rörelse.** Ingen ändring: den allmänna regeln för `prefers-reduced-motion` stänger redan av övergången.
- **Första texterna** räknas ur datan. Den säger 3300 f.Kr.
- **"Just nu" och teckenförklaringen** syns på den nya sidan bara innan ämnesarket har laddats och i `?vy=dagens`. Rättningen gäller båda.

## Lämnat

Allt detta väntar på DasKrokodils beslut eller hör till del 2: ämnesraden och Följ-kortet i ett, vad × och Avsluta gör och heter, namnen på Spela-knapparna, arkets höjd vid Spela ögonblick, "Detta år" eller "Samtidigt" (ux V9), Följ plats "Spela från …", turens markör, Följ-kortet som kort på dator, figurernas stapling och animationskartans storlek.
