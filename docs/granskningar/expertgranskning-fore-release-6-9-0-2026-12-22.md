# Expertgranskning före release v6.9.0 (2026-12-22)

Beslutet 2026-11-23: fakta, data och källor granskas i batch före release. Den här omgången täcker de 406 commits som tillkom efter förra granskningen ([2026-12-20](expertgranskning-fore-release-2026-12-20.md), fram till `daa84b0b2`), alltså `daa84b0b2..699cfe4b1`. DasKrokodil sa ja till omgången 2026-12-22. Experterna körde read-only: `historiker`, `geograf`, `ux-tillganglighet` och översättarna `sprak-en`, `sprak-de`, `sprak-es`, `sprak-fr`. Rapporten är en sammanställning av deras svar. Inget är rättat än; det som står under "Rättat" kommer i en egen pull request efter DasKrokodils besked.

## 1. Fakta (historiker)

Felfrekvens: 3–4 fel av cirka 105 nya händelser som kontrollerades mot öppnad källa (under spärrgränsen, fler än ett fel per tio). 182 händelser höjdes till `two-sources`; 107 av dem jämfördes mot Wikidata (SPARQL), 102 stämde, fem skiljer av kulturella skäl (århundrade eller upptäcktsår), inga fel. Alla 152 omskrivna svenska summary-fält lästes: ingen ändrad uppgift.

### A, rätta före release
1. `forsta-boplatserna-i-chuuk` (`data/handelser/fkr.json`): svenskan "100- och 200-talen f.Kr." är fel. Källan (Chuuk Lagoon) säger första och andra århundradet f.Kr.; start -199 och slut 0 stämmer, och en, de, es och fr är rätt. Förslag: "under de två sista århundradena f.Kr.".
2. `jordugnar-vid-laura-pa-majuro`: svenskan "omkring 100-talet" är fel; källan (History of the Marshall Islands) säger första århundradet e.Kr., och alla fyra översättningarna är rätta. Förslag: "omkring första århundradet e.Kr.".
3. `maasai-stammer-kolonialstyret-1913` (`1900-1945.json`): "med Parsaloi Ole Gilisho i spetsen". Källan (The Elephant) säger att huvudkärande var Murket Ole Nchoko; Gilisho ledde motståndet men var själv svarande. Förslag: "fyra purko-maasai, bland dem Ole Gilisho, som ledde motståndet, och huvudkäranden Murket Ole Nchoko".
4. `mae-jemison-sts-47-1992` (`1980-.json`): "127 gånger"; Mae Jemison-sidan säger 127 banvarv, STS-47-sidan 126. Båda står som källor och oenigheten syns inte. Förslag: "cirka 126–127" eller en `note` ("Källorna skiljer sig"). STS-47 beskriver Spacelab-J som ett samarbete NASA och NASDA, texten säger "japanska laboratoriet".
5. Tur `over-stilla-havet`, steget `sallskapsoarna`: spannet 1025–1120 saknar stöd i stegets enda källa (Society Islands: "around 1000 AD"). Det kommer från Wilmshurst m.fl., PNAS 2011, som historikern bara såg via sökning. Förslag: lägg studien i `sources.json` och på steget (öppna artikeln först) och skriv "en studie från 2011".
6. Från förra rapporten, fortfarande rättade ej: `osmanska-riket-fall` ("I november 1914"), `abbasidkalifatet-fall` ("offentligt avrättades"), `kalambofallen-tra-konstruktion-476000-ar` ("med hjälp av eld").

### B, förbättringar (urval)
`stallingskeramiken` (ön var obebodd när den äldsta keramiken dök upp), `aotearoa` mot `stockholm-hansan-och-varlden` (1250–1350 mot 1320–1350), `san-malningar-vid-thune-daterade` (källorna skiljer), `somapura-mahavihara` (tibetanska källor), `al-fazari-namner-ghana` (huvudstadsidentifieringen ifrågasätts), `adulis` ("första till sjunde århundradet" stöds inte av Wikipedia-sidan), `etiopiska-kyrkan-grundas-1892` ("i Pretoria" saknar stöd i källan), `quechua-officiellt-sprak-1975` (3,7 eller 3,8 miljoner).

### C, luckor
Mätt med `tools/tackning.py` (3 660 händelser): Europa 1 275, Asien 920, Afrika 589, Amerika 565, Oceanien 311. Krig i antiken: Afrika 3, Amerika 0, Oceanien 0. Krig i medeltiden: Afrika 3, Amerika 3, mot Asien 33. Sport i antiken: Oceanien 0. 1000-talet: Amerika 5. 1500-talet: Oceanien 4. Rikesgränser: Oceanien 0 i alla perioder. Inga enskilda saknade händelser är belagda ur öppnade källor; föreslagen nästa körning: Cliopatria och UNESCO-listor för de tomma cellerna.

### Inte granskat
Cirka 36 nya händelser lästes men öppnades inte mot källa. Fyra källor gick inte att öppna (PNAS-artikeln om Anaweka, USGS 1707, Swan 1870, Emmons 1911). Ändrade place/location/image/sources gick till geografen. Tursteg: cirka 32 av cirka 45 påståenden kontrollerades.

## 2. Geografi (geograf)

Koordinater: 0 fel av 206 (alla 141 nya och alla 65 ändrade). Rikena: bara namn och apostrofer ändrade, ingen geometri eller tidsspann. Alla 299 gränsfiler konsekventa; `thin`-märkningarna stämmer (119 mot 119).

### A, rätta före release
1. `slaget-vid-maling-342-fkr`: platstexten säger "Shen härad, Henan", men Shen härad (Dazhangjia) ligger i Shandong (zh.wikipedia). Platsen är omstridd mellan källorna. Förslag: Shandong på alla fem språk och en `note` om att platsen är omstridd.
2. Tonga: Haʻapai saknas i gränsen (`data/platser/gransen/tonga.json`), så landskortet visar 7 av 13 Tonga-händelser. Sex saknas: `lapitafolket-i-haapai`, `tongas-fria-kyrka-grundas-1885`, `duvfangstkullar-pa-uoleva`, `polynesisk-kultur-i-tonga`, `tongas-forfattning-1875`, `utbrottet-i-hunga-tonga-2022`. Förslag: lägg dem i `boundary.includeEvents` för tonga, kör `python3 tools/dela_data.py`, och kontrollera därefter om `thin` ska bort.
3. Franska "Kiev" kvar mot beslutet 2026-12-07 ("Kyiv"): `data/platser.json` (platsen kiev, Ukrainas history.fr), `data/ortnamn/kiev.json` och `ryssland.json`, `data/empires/index.json` (sex ställen). "Rus’ de Kiev" behålls.

### B
`dzungariska-khanatet-1634` ("Övre Emil" stämmer inte med punktens läge), `guadalupeberattelsen-pa-nahuatl-1649` (punkten för hela Mexico City), `tidig-keramik-i-bosumpragrottan` (grov punkt), Calcutta/Kolkata inkonsekvent mellan språk, ortnamn med olika namn per språk, Eswatini på spanska (se punkt 4), Cliopatria v0.2.1 har en nyare version.

### C, luckor
Niue saknar landskort. Oceanien och Nordamerika norr om Mexiko har 100 % utan källgräns 1500.

## 3. Gränssnitt (ux-tillganglighet)

Testat med Playwright (Chromium) i dator, mobil 400, liggande telefon (fem storlekar), iPad, och språken de, fr, es och en. Inga konsolfel, ingen horisontell scroll, menyn i två nivåer fungerar, regeln för öppna rutor följs, bildtexten klipps inte, fokusring och kontrast är ok. Skärmbilder (133 filer) ligger i scratchpad och checkas inte in.

### A, rätta före release
1. Menyn i liggande telefon (800×360, 852×340, 915×412) lägger grupperna i kolumner som scrollar i sidled; bara Karta syns och Hjälp, Om, Källor, Inställningar och Dela ligger utanför skärmen utan scrollhint. Förslag: dragspelsmenyn även när höjden är under cirka 450 px.
2. "Fortsätt läsa ↓" i turkortet täcker uppgiftsknappen (var A2 förra gången): mobil "Åk till år 2600 f.Kr.", dator "Visa en ledtråd" och svarsalternativ. Förslag: lägg knappen i flödet eller kortets fot och visa den bara när något är dolt.
3. Escape med ett händelsekort öppnat inifrån en tur stänger inte kortet först, utan turfrågan; fel yta svarar (beslutet #4336: "Esc stänger senast öppnade").
4. Dubbel punkt "f.Kr.." i `tour.task.doneYear` och `tour.left` (`data/ui/*.json`), eftersom `{year}` redan slutar på punkt.
5. `img/delningsbild.png` visar den gamla menyn (Utforska, Vy, Stil, Mer). **Kräver DasKrokodils ja** (designfråga).

### B (urval)
Stängmätningen (`tools/anvandartest/stangmatning.mjs`) når bara 18 av 39 ytor på mobil, eftersom recepten inte känner Meny i två nivåer; bildtext mot ljusa bilder i Visste du?-kortet; "Läs kortet nedanför" i Börja här stämmer inte när kortet är hopfällt; träffytor under 44 px (Sök, Samtidigt-listan, Hjälp, Om, händelsekortets "i"); text under 12 px; fokus går till `body` efter val i Samtidigt-listan på dator; genomskinliga dialoger visar ytor bakom; "Händelser" visas bara som "av" på mobil (**kräver DasKrokodils ja**); årtalet klipps i sidhuvudet vid `#y=-9999`; duken på mobil klipper årtalet.

### Inte granskat
Firefox, WebKit, riktig Safari, skärmläsare. Följ, banor, terränglagret, Apollo 11, Metern, QR-dialogen, quiz, jakten, lärarbladet, ljudklipp och Jordens läge.

## 4. Översättning (en, de, es, fr)

Inga oöversatta eller inaktuella texter (`python3 tools/oversattning.py`: inga). Tilltalet är rätt, utom där det står nedan.

### A, rätta före release
1. Århundradena i Chuuk och Laura: alla fyra språk säger rätt, svenskan är fel (se 1.1 och 1.2).
2. **Tilltal i Samtidighetsjakten (es):** `place.huntImpossible` och `theme.huntImpossible` har "elija" (usted); texten visas för elever och ska ha "elige".
3. **`help.samtidigtE` (es och fr):** «off» ska vara «no» respektive « non », som märket på knappen (`panel.badgeOff`).
4. **Eswatini på spanska:** "Suazilandia" i `platser.json` och händelserna, "Esuatini" i `empires/index.json`. Välj en form (Fundéu rekommenderar "Esuatini", **kräver kontroll och DasKrokodils val**).
5. **Calcutta (es, de, fr):** svenskan har "Calcutta (i dag Kolkata)", övriga språk följer inte (18 fält). Förslag: "Calcuta (hoy Kolkata)", "Kalkutta (heute Kolkata)".
6. **Tyska tusental:** tio texter har mellanrum i stället för punkt (`olonkho-unesco-2005`, `maasaiolympiaden-2012`, `santalernas-uppror-hul-1855`, `xinguparken-1961`, `west-african-pilot-1937`, `kvinnokriget-i-aba-1929`, `tag-kanaler-och-emigranter` tre steg, `vasa-och-varlden` steget agra, `routes/qhapaq-nan`). Franska: "1000 exemplaires", "1300 délégués", "2300 élèves", "8000 tonnes" saknar hårt mellanrum, och "6402 km²" i Gashaka Gumti.
7. **Tyska:** landskortet för Saint Vincent och Grenadinerna ska ha "den Grenadinen" (dativ plural).
8. **Franska:** `mogulriket-fall` "populiste" ska vara "populaire"; `stenaldern-i-norden` "de la Fionie"; `mongolvaldet-fall` "Sans alliés".
9. **Turernas målgrupp** (`data/turer/index.json`, `audience`): "Årskurs 7–9" och "Gymnasiet" betyder annat i de, en, es och fr; gränssnittet visar redan åldrar. Förslag: "13–15 år" och "16–19 år (svenskt gymnasium)" på alla språk.
10. **Möjliga tillägg mot svenskan (historikern avgör):** `flykt-och-migration`, steget `ungern-sverige-1956`: svenskans "biståndsminister" har blivit "aid and immigration" på alla fyra språk; `empires/index.json` grupp [722] (spansk etikett); `maasai-stammer-kolonialstyret-1913` (fr: vilka som fördrevs); `comaneci-forsta-tian-1976` (fr "six autres 10"); `lomekwi-selam` (es "una niña").
11. **Min release-text (`data/nytt.json`, 6.9.0)** hade fyra fel som spanska och franska granskarna fann: knappnamn (Simultáneo/Simultané i stället för Al mismo tiempo/Au même moment), tusentalsformat, årskurser i stället för ålder och "hechos" i stället för "acontecimientos". **Rättat** i #4445.

### B (urval)
"Mouvement apaisé" ska vara "mouvement calme"; "Ibn Battûta" mot "Ibn Battuta" (55 mot cirka 300); "chah" mot "shah"; "Folgen verlassen" (tyska) läses som substantivet; engelska: "Indigenous" och "Black" med versal genomgående, "Same-time Hunt" mot "Same-time hunt", "125–150 %" mot "125–150%"; "Scandinavia" för Norden i `stockholm-hansan-och-varlden`; turlärartexter: "exit ticket" oöversatt i spanska; "Cuzco" mot "Cusco".

## 5. Sammanfattning för DasKrokodil

- Faktafelen är få och rena texträttningar (Chuuk, Laura, Maasai, Maling), plus en källoenighet (Mae Jemison) och en källa som ska öppnas (Stilla havet-turen).
- Geografin är god i koordinaterna; Tonga-kortet och franska "Kyiv" bör rättas.
- Gränssnittet har fem A-fynd; tre är rena rättningar (liggande meny, "Fortsätt läsa", "f.Kr.."), ett är ett beteende (Escape i tur), ett kräver ditt ja (delningsbilden).
- Översättningarna är i gott skick; A-listan är mest tilltal, knappnamn och talformat.
- **Beslut som kräver DasKrokodil:** ny delningsbild, "Händelser" som bara visas som "av" på mobil, vilken stavning av Eswatini på spanska, och om rättningarna ovan ska göras före releasen eller få vänta.
