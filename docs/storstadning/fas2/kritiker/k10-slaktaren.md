# K10 Slaktaren: ta bort hälften och försvara det

Storstädningen (#4572), fas 2. Underlag: ren kopia av `main` (0aeb1e00), fas 0 och fas 1. Inget är rättat eller byggt. Ingen webbläsare kördes; allt nedan är räknat ur kod, data, serverlogg och ett bygge i scratchpad. **UPPMÄTT** = siffra ur skript eller logg, **SETT** = läst i kod eller fas 0/1, **GISSAT** = min bedömning.

## Utslag

Hälften går att ta bort utan att källor, 400 px, tangentbord eller läsbar text offras.

- JS: **178 av 302 filer och 33 147 av 60 850 rader (54,5 %)**.
- Bygget (`dist/`, UPPMÄTT med `scripts/build-site.sh`): **5 107 filer och 509,7 MB blir cirka 2 990 filer och 283 MB (minus 41 % och minus 44 %)**.
- Mobil vid start: **33 synliga kontroller blir 9** (dator 82 och 102 blir 9).
- Gränssnittsnycklar: 2 151 blir 1 204 (minus 44 %).
- Största posten är sådant besökaren aldrig ser: **24 205 rader (40 %) levereras men hämtas aldrig i produktion** (provlägen ignoreras där, jordens läge är avstängt, men bygget kopierar all kod ändå).

Värst kostnad för besökaren (ärligt): lärare och elever (fynd 8), version 8 Jordens historia (fynd 14), tre av fem språk (fynd 20) och ett mer europeiskt tururval (fynd 11).

## Före och efter

| Mått | Före | Efter (förslag) | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 (14 under 44 px) | 9 (1 under 44 px) | uppmätt/räknat |
| Samma, dator 1280x800 / 1920x1080 | 82 / 102 | 9 / 9 | uppmätt/räknat |
| Poster i Meny (plus 5 grupprubriker) | 19 (24 tryckytor) | 6 | sett |
| Val av "vad ska jag se" (lager 22, förval 8, teman 22, turer 33) | 85 poster i 4 menyer | 12 teman, 17 turer som berättelse inne i temat | uppmätt |
| Lagermoduler (`LAYERS`) | 15 | 9 | sett |
| Lager som besökaren väljer | 22 | 0 (delar av teman) | uppmätt |
| Bildlager | 12 | 1 (Terräng som grund) | uppmätt |
| Förval | 8 | 0 | uppmätt |
| Teman | 22 (20 utan källa) | 12 | uppmätt |
| Turer / lektioner | 33 / 21 | 17 / 0 som läge | uppmätt |
| Provlägen | 26 namn | 3 standard, 1 parkerad, 22 bort | uppmätt |
| Quiz-sorter (Quiz, Jakt, Dagens fråga) | 3 + lärarverktyg | 1 (Gissa först) | uppmätt |
| Animationer / 3D-figurformer / spel | 126 / 483 / 16 småspel + Tidsresenär | 0 / 0 / 0 | uppmätt |
| JS-filer / rader | 302 / 60 850 | 124 / 27 703 | uppmätt |
| CSS (rader) | 6 726 | cirka 5 250 | gissat |
| Första besök: förfrågningar / MB | 235-238 / 10,8-14,5 | cirka 172 / cirka 8,0 (minus 45 %) | uppmätt + räknat |
| `dist/` filer / MB | 5 107 / 509,7 | cirka 2 990 / cirka 283 | uppmätt + räknat |
| Gränssnittsnycklar (x5 språk) | 2 151 (10 755) | 1 204 (6 020) | uppmätt |
| Tester som hör till borttagna ytor | | 93 filer, 7 221 rader | uppmätt |

Skillnaden mellan 10,8 MB (m1, uppmätt i fas 0) och 14,5 MB (min summa av filstorlekar i serverloggen) är inte utredd; jag redovisar båda.

## Slaktlistan per ytområde

Formatet: bort, vad det kostar besökaren, vad det sparar. Fynd-id i parentes.

### Start och menyer (1, 4, 13, 17, 18)
- **Bort:** Händelser-växeln (går upp i Samtidigt), Turer- och Språk-knapp i toppraden, startkortet Börja här, Tecken, skalvalet (två knappar), steg om 10 och 100 år, hastighetsknappen, alla Visste du?-romber och klungor, Meny-grupperna, Kom igång, Dagens citat.
- **Kostar:** språk ett tryck djupare, ingen översikt över var korten ligger på tidslinjen, ingen guidad start.
- **Sparar:** 24 kontroller på mobil, 73 till 93 på dator, 4 menyknappar bort, 372 + 299 + 377 rader, 12 + 29 nycklar.

### Lager, förval, teman, turer (3, 10, 11)
- **Bort:** Lager-panelen (457 rader) och de 8 förvalen; 10 teman slås ihop (22 till 12); 16 turer (33 till 17).
- **Kostar:** fri blandning av lager; smalare ingångar; mindre balans mellan världsdelar i turerna (historiker måste pröva, fynd 11).
- **Sparar:** 85 poster blir 29; 20 av 22 teman saknar idag källa (F-05), så källskulden halveras; fynden F-05, F-21, F-30, F-31, F-32, F-35, F-36, F-37, F-38, F-46 krymper.

### Bildlager (7)
- **Bort:** 9 valbara bildlager plus grunderna Skog och Forntida kust; `images/lager` och `images/karta/skog-*` (78,6 MB, 307 filer).
- **Kostar:** Nattljus, odlad mark, klimatzoner och pollen-vegetation som bakgrund.
- **Sparar:** 15 % av bygget, `bildlager.json` (0,69 MB vid start), F-14 och en del av F-40.

### Provlägen (2, 9, 26)
- **Bort:** 22 av 26 (animationer, dittar, figurer, foljder, humor, jorden, kallkritik, lander, latin, missforstand, musik, par, platsruta, platt, relief, resa, sprakbord, sprakhistoria, svarar, tryck, vasen, namn). Standard: gissa och overraska (samma modul) samt teman. Parkerad: medaljer.
- **Kostar:** DasKrokodils senaste experiment (3D-figurer, animationer, väsen) läggs i en arkivgren.
- **Sparar:** besökaren märker ingenting (de når inte produktion). Utvecklaren: 130 filer och 24 205 rader levereras idag för ingenting; 583 gränssnittsnycklar; F-20.

### Spel och Tidsresenären (2)
- **Bort:** `spel.html`, `js/spel.js`, `ui/resa*.js` (2 133 rader), 218 nycklar, `audio/resa`, `images/resa`.
- **Kostar:** ingenting för besökaren (bara dev).

### Quiz, jakt, lärare, lektion (8)
- **Bort:** Quiz (38 frågor), Samtidighetsjakten (12 uppdrag), Dagens fråga, lärarruta, lektionsläge, utskrift, QR, presentationsläge: 13 filer, 2 358 rader (alla hämtas vid start), 192 nycklar. Kvar: Gissa först.
- **Kostar (verkligt):** lärare förlorar utskriftsblad, QR och lektionsläget. Plan B: behåll bara lektionsläget (259 rader).
- **Sparar:** 123 KB JS vid start, F-43.

### Animationer och 3D-figurer (2, 19)
- **Bort:** `js/figurer*.js` (58 filer, 13 220 rader), `js/animationer*` (37 filer, 4 362 rader), Ögonblick (`moments.json` 0,75 MB vid start), 126 animationsfiler.
- **Kostar:** ringen vid Spela ögonblick; figurerna har aldrig visats i produktion. Rörelse och bildfrekvens bedömer jag inte (programvaru-GL).

### Kartor: Gammal karta, Jämför, Platt karta, rymd, jordens läge (6, 14, 15, 16)
- **Bort:** Gammal karta (574 rader, F-01 krasch 50-60 s), Jämför två tider (407 rader), Platt karta och affisch (1 551 rader), rymdvisualiseringar (1 004 rader, F-10, F-42), jordens läge (2 462 rader, 7,39 MB data, 5 förhandsturer).
- **Kostar:** den gamla kartan, två-år-jämförelsen, hela världen i ett plan, rymden som bild, version 8.
- **Sparar:** 6 083 rader, två menyposter, tre ritvägar blir två (glob, platsens karta).

### Data, bilder, språk, tester (5, 12, 20, 21, 22-24)
- **Bort:** 1 037 händelsebilder utanför teman/kort/turer (91,5 MB), 148 vapen-SVG (30,7 MB), hela citat-, quiz-, uppdrags-, upptäckts- och affischdata; `sources.json` (3,45 MB) och `routes` hämtas först vid behov.
- **Valfritt och riskabelt:** de, es och fr som språk (13,9 MB, två tredjedelar av översättningsarbetet).
- **Sparar:** start 14,5 till 8,0 MB; 1 037 licensrader att hålla rätt; 4 735 strängar; 93 testfiler.

## Det heliga bevaras

- **Källor:** knappen Källor i Meny och på varje kort, `sources.json` (hämtas lazy; delas helst per period så att "inom ett tryck" inte blir en väntan), "Källor och osäkerhet" i faktarutan. Inga ytor som visar uppgifter utan källa läggs till. Temana måste få källor innan de visas (F-05 är ett faktafel).
- **400 px, tangentbord, läsbar text:** efter-läget har 1 kontroll under 44 px (mot 14); Inställningar (Lugn rörelse, textstorlek) och Sök bevaras; Förintelsens innehållsvarning (`content-warning.js`) bevaras.
- **Personuppgifter och licenser:** Om dina uppgifter bevaras; 1 037 bilder och 148 vapen mindre betyder färre licensrader att få rätt.
- **Inte rört:** Samtidigt-panelen (`panel.js`, 2 065 rader), tidslinjen, Visste du?-korten, händelserna, riken, religion, krig, resor, Sök, platsens karta.

## Golvfel som slakten inte löser (fynd 27)

F-02 (Hoppa till år 431 px hög i liggande telefon), F-03 (evig laddning), F-04 (källkontrollerad med 0 källor), F-16 (ingen fokusfälla i Om källorna), F-18 (Skicka förslag blir 67 px remsa). De ligger i kärnan och måste rättas i alla koncept.

## Ej provat

Ingen webbläsare; inga bilder av efter-läget. Rörelse och bildfrekvens ej bedömda. Hur mycket `main.js` och delade filer måste ändras när ytorna tas bort ("netto" blir lägre än raderna ovan; ett nytt Tema-val kräver gissat 300-500 nya rader). Riktigt nät och telefon. Turmatchningen i fynd 12 är approximativ, CSS-fördelningen är nyckelordsbaserad. Världsdels- och könsbalans i 12 teman och 17 turer prövar historiker. Inga användarmätningar finns: kostnaden för besökaren är min bedömning där den inte framgår ur koden.

## Bevis och skript

Bevis: `(arbetsmapp, ej incheckad) bevis/k10-slaktaren-*.txt`. Skript: `(arbetsmapp, ej incheckad) skript-k10-slaktaren/` (`grafer.py`, `prod.py`, `slakt.py`, `slakt2.py`, `startvikt.py`, `strings.py`, `bilder.py`, `css.py`, `skriv_json.py`). `slakt2.py` kräver ett bygge i `f2/tmp-dist/prod` (`DIST_DIR=… bash scripts/build-site.sh`; mappen är raderad efter mätningen, 509 MB). Maskinläsbart resultat: `k10-slaktaren.json` (27 fynd, rangordnade efter allvar).
