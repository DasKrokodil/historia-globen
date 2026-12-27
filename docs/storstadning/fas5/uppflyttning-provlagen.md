# Uppflyttning av fem provlägen: kartläggning (#5127, del av #4572)

Datum: 2026-12-27. Status: kartläggning, ingen kodändring. DasKrokodil 2026-12-27 (#4572): "5 jag vill ha med alla dessa". Målet är att figurer, animationer, väsen, musik och relief blir en del av den ombyggda sidan (k1 "med scener") i stället för provlägen. Releasen efter 31 december gör DasKrokodil själv.

## 1. Hur provlägen grindas i dag

| Del | Vad den gör |
|---|---|
| `js/prova-bygge.js` | En rad: `PROVLAGE = false` i källträdet. |
| `scripts/provlage.py skriv` | Skriver `true` i `dist/js/prova-bygge.js` när `CF_PAGES_BRANCH=main` eller `INKLUDERA_PROVLAGE=1`, aldrig när grenen är `production`. |
| `scripts/provlage.py kontrollera` | Anropas av `validate-site.py` (avsnitt 2c). Underkänner ett bygge där `PROVLAGE = true` men bygget inte är för dev, eller där filen har fler kodrader än en. |
| `js/prova.js` | `isProva(namn)`: sant om namnet står i `?prova=` (bara när `PROVLAGE`) eller i `PA_PA_DEV` (dev utan parameter; i dag `overraska, gissa, svarar, medaljer`). `?prova=av` stänger allt. |
| `scripts/build-site.sh` | Kopierar alla `js/*.js` (modulerna följer alltså med i produktion men körs inte). Data för de fem områdena kopieras redan villkorslöst, utom väsen: `data/prova-vasen.json` och `images/vasen/` kopieras bara i dev-bygget (rad efter `provlage.py skriv`). |

Slutsats: i produktion är `isProva(...)` alltid falskt, så de fem områdena är avstängda trots att koden finns i `dist/`.

## 2. De fem områdena

| Område | Grind i `js/main.js` | Ingång när det är på | Filer och tyngd |
|---|---|---|---|
| Figurer (#4494, #4904) | `isProva('figurer')` (också `musik`, som bara tar musikens figurer) | Figurerna står som 3D-objekt på klotet vid händelser; knappen Följ skeppet / Spela resan; texten "Figurerna är illustrationer". Ingen egen Lager-rad ännu. | `js/figurer*.js`, 60 moduler, `js/jordens-figurer.js`. Dev med `?prova=figurer`: +1,4 MB JS vid start (laddas med `await import`). |
| Animationer (#4739) | `isProva('animationer')` | Spela-knapp på händelsekortet (ögonblick, `data/moments.json`), scenerna i `js/animationer/`. | `js/animationer.js` (37 kB) är redan lat i praktiken: mätvärden i `data/animationer/*.json` (772 kB) hämtas först när en animation spelas. Start: +0,1 MB. |
| Väsen (#5019) | `isProva('vasen')` | I dag knappen "Visa listan över väsen" på raden Provläge. När det är standard behövs en riktig ingång (Lager-rad eller Mer-menyn) och ingen provrad. | `js/vasen.js`, `js/figurer-vasen*.js`, `data/prova-vasen.json`, `images/vasen/*.webp` (1,2 MB, bara när kort öppnas, `loading="lazy"`). Start: +0,15 MB. |
| Musik (#4723) | `isProva('musik')` | Spelare i faktarutan och på personkortet; not eller flygel på globen. | `js/musik.js` (3,6 kB), `data/musik.json`, `audio/musik/` 8,1 MB (hämtas först vid tryck). Start: knappt någon skillnad. |
| Relief (#4966) | `isProva('relief')` | Raden "Dagens berg: på/av" (nycklarna `prova.relief.*`). | `js/prov-relief.js`, `images/lager/terrang-2026.webp`; bilden hämtas vid sidan om starten. Start: +0,44 MB bild. |

## 3. Laddningsvikt (mätt)

Mätt 2026-12-27 med Playwright mot `dist/` byggd med `INKLUDERA_PROVLAGE=1`, `waitUntil: networkidle` plus 1,5 s, okomprimerade bytes (Cloudflare komprimerar). Dator 1280 × 800; mobil 400 × 800 gav samma siffror utom att relief och figurer hämtar en mindre bild.

| Läge | Förfrågningar | Totalt | JS | Data | Bild |
|---|---|---|---|---|---|
| Som produktion (`?prova=av`) | 249 | 12,0 MB | 2,9 MB | 8,1 MB | 0,24 MB |
| Dev utan parameter | 255 | 12,0 MB | 2,9 MB | 8,1 MB | 0,24 MB |
| `?prova=figurer` | 305 | 13,6 MB | 4,3 MB | 8,1 MB | 0,37 MB |
| `?prova=animationer` | 254 | 12,1 MB | 3,0 MB | 8,1 MB | 0,24 MB |
| `?prova=vasen` | 258 | 12,2 MB | 3,0 MB | 8,1 MB | 0,24 MB |
| `?prova=musik` | 243 | 11,8 MB | 2,9 MB | 8,1 MB | 0,01 MB |
| `?prova=relief` | 251 | 12,5 MB | 2,9 MB | 8,1 MB | 0,68 MB |
| Alla fem | 317 | 17,6 MB | 4,4 MB | 11,6 MB | 0,81 MB |

Läsning: figurer är det tunga området (+1,6 MB, +56 förfrågningar). "Alla fem" lägger dessutom 3,5 MB data på starten, mest `data/moments.json`, `data/musik.json` och `data/prova-vasen.json`, som hämtas direkt. Förslag att göra lata, i den här ordningen:
1. **Figurer:** ladda formfilerna (`figurer-*.js`) först när en händelse med figur är synlig eller klotet zoomas in på en plats med figur, inte vid start.
2. **Musik och väsen:** hämta `data/musik.json` och `data/prova-vasen.json` först när kortet respektive listan öppnas.
3. **Relief:** bilden hämtas redan vid sidan om starten; ingen ändring före mätning efter uppflyttning.
Mål: startmängden för alla fem ska ligga högst 0,5 MB över dagens sajt. Mäts om efter varje uppflyttnings-PR och siffrorna skrivs i PR:en.

## 4. Flagga och produktionsbygge

Förslag (kräver ingen ny arkitektur, bara en konstant):
- `js/prova.js` får en lista `UPPFLYTTADE = ['figurer','animationer','vasen','musik','relief']` och en konstant `UPPFLYTTADE_I_PRODUKTION = false`.
- I dev (`PROVLAGE = true`) är namnen på utan parameter, precis som `PA_PA_DEV` i dag (alltså inget behov av `?prova=`). `?prova=av` stänger dem fortfarande för jämförelse.
- I produktion är de av tills DasKrokodil sätter `UPPFLYTTADE_I_PRODUKTION = true`, en rad i en separat PR vid releasen. Då svarar `isProva(namn)` sant för dem även utan `PROVLAGE`.
- `validate-site.py` / `provlage.py kontrollera` ändras så att de fortsätter underkänna `PROVLAGE = true` i produktion och dessutom underkänner `UPPFLYTTADE_I_PRODUKTION = true` när bygget inte har fått ett uttryckligt `INKLUDERA_UPPFLYTTAT=1` (så att ett misstag i en vanlig PR aldrig släpper ut dem). DasKrokodil gör flippen och sätter variabeln i samma release.
- `build-site.sh` kopierar `data/prova-vasen.json` och `images/vasen/` villkorslöst (de ligger i dist även i produktion, men läses inte), så att en flip inte kräver ett nytt byggsteg.

## 5. Ingångar som ska finnas när de är standard

- **Figurer:** egen rad i Lager ("Figurer", på som standard, av med valet) och stängd med Lugn rörelse (figurerna står stilla). Texten "illustrationer, inte skalenliga" följer med.
- **Animationer:** Spela-knappen på händelsekortet och i Spela ämne i ämnesvyn (ögonblick är de scener som spelas där); en rad i Lager för att stänga av.
- **Väsen:** egen rad i Lager (lista och markörer), ingen knapp på provraden.
- **Musik:** spelaren i faktarutan; ingen särskild ingång utöver kortet.
- **Relief:** raden "Terräng i dag" i Lager får vara den enda reliefknappen; raden "Dagens berg" i provläget tas bort när relief är standard (beslutet 2026-12-25 lämnade öppet om den ska ersätta raden).
- **Provraden** ("Provläge: … · Stäng av") ska inte visas för de uppflyttade namnen; den visas bara när någon skriver ett namn själv i adressen (`valda` i `js/prova.js`).

## 6. Mobil (400 px) och tillgänglighet

- Alla fem måste klara 400 px utan sidoscroll: kontrolleras med de befintliga 400-px-kontrollerna (animationer, figurer och musik har egna).
- Lugn rörelse och `prefers-reduced-motion` stänger redan av rörelse i animationer (slutbilden direkt, `js/animationer.js` `lugn()`) och figurer (`js/figurer.js`: skeppen står stilla, ingen resa). Väsen och musik har ingen egen rörelse; musiken startar aldrig av sig själv. Relief har ingen rörelse. En ny kontroll ska bevisa att ingen av dem rör sig med Lugn rörelse på (en per område).
- Dialogen för väsen och bokbilderna (`loading="lazy"`, alt-text på alla språk) följer stängreglerna (`app.surfaces`).

## 7. Tester som ändras

- 20 kontroller i `tests/webblasare.mjs` öppnar sidan med `?prova=animationer|figurer|musik`. De fortsätter fungera (parametern är kvar), men nya kontroller bör öppna utan parameter för att bevisa att områdena är på som standard i dev. Nya kontroller med `(#nnnn)` i namnet utesluts ur jobben dator och mobil i `tests/jobb.json` (`node scripts/kontrolltackning.mjs`).
- Enhetstester (`tests/figurer-*.test.mjs`, `animation-*.test.mjs`, `musik.test.mjs`, `vasen.test.mjs`, `prov-relief.test.mjs`) rörs inte; ett nytt `tests/prova.test.mjs`-fall bevisar att `isProva` är sant för de uppflyttade namnen i dev och falskt i produktion, och att `?prova=av` stänger dem.
- `scripts/provlage.py kontrollera` får fall för den nya konstanten (prov i `tests/`).

## 8. Plan och spärr

Ordning, en liten PR per område: animationer, figurer (hänger ihop), väsen, musik, relief. Varje PR: flagga på i dev, ny text på fem språk, beslutsfil i `docs/beslut/` med DasKrokodils ord, mätning före och efter.
**Spärr:** uppflyttnings-PR:erna slås inte ihop före licensrevisionen (#5125) och faktagranskningen (#5126) är klara utan blockerande fynd. De lämnas gröna och tillsynen slår ihop. Bara den här kartläggningen slås ihop av byggsessionen.
