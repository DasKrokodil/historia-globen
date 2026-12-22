# Förstudie: Version 8, Jordens historia (#397)

**Datum:** 2026-12-15 · **Issue:** [#397](https://github.com/DasKrokodil/historia-globen/issues/397) (del av #1510, #51, #52, #53, #3206) · **Gjord av:** Claude Code (Opus) · **Beslut som gäller:** [2026-11-14-jordens-historia-design.md](../beslut/2026-11-14-jordens-historia-design.md), [2026-12-10-alla-lander-och-jordens-historia.md](../beslut/2026-12-10-alla-lander-och-jordens-historia.md)

Ingen app-kod är ändrad och ingen data som appen läser. Det enda som byggts är ett hämtläge i `tools/hamta_lokalt.py` (egen pull request [#3746](https://github.com/DasKrokodil/historia-globen/pull/3746), enligt [beslutet 2026-12-10](../beslut/2026-12-10-skript-for-stora-hamtningar.md)). Allt som står som "öppnat" nedan är öppnat 2026-12-15 om inget annat anges.

## Kort sammanfattning

- **Mer är byggt än issuelistan visar.** Alla fyra osynliga grundsteg är klara (skalan som post #1511, klampfunktionen #1512, `domains` #1513, växlande grundkarta #1420), liksom den geologiska skalan som data (#1514), verktygen för forntida kartskivor och roterade punkter (#1515) och första steget i hämtningen (#3206, med ett utkast till urval: 36 släkten och 19 händelser). **Inget av det syns för besökaren än.**
- **Det som återstår är det synliga:** `domain` i tillstånd och adress (#1516), själva skivorna (#51), växlare, tidslinje i nivåer och översiktsrad (#1517, #1519), märkningen (#1518), utdöenden (#53), fossilfynd (#52), turen (#1520) och mätningen på mobil (#1521). Två luckor har ingen issue: **dataformatet för händelser och fynd i Ma-spann**, och **vad som ska stängas av i jordens läge** (quiz, turer, sök, "Vad hände här?" och funktioner som tillkommit sedan 2026-11-14).
- **Licenserna håller.** Allt vi tänker använda är CC BY 4.0 eller CC0, öppnat och redovisat nedan. Tre saker går inte att slutföra: färgerna i ICS-tabellen (CCGM anger inga villkor för dem), artikeln Kocsis & Scotese 2021 (bakom ScienceDirect) och PALEOMAP-sajten (scotese.com är spärrad här). Ingen av dem hindrar bygget; egna färger används.
- **Nedladdning:** ett enda kommando återstår hemma (`--jordens-arter`, släktenas Wikipedia, Wikidata och bilder, cirka 10–20 MB), och det kräver att #3746 slås ihop först. Allt annat som saknas går att hämta i molnet.
- **Byggordning:** sju steg som går att släppa var för sig. Första versionen som syns för besökaren kommer efter steg 5 (karta och tidsskala för fanerozoikum), utdöenden, fynd och tur följer som egna släpp.
- **Föreslagna nya issues:** åtta (avsnitt 7), skapas först när du sagt ja. **Beslut som behövs:** sex (avsnitt 6).

## 1. Karta över milstolpen

### 1.1 Issuena

Storlek avser det som återstår: **S** = en dag eller mindre, **M** = några dagar, **L** = en vecka eller mer, delas helst. Modellnivå enligt CLAUDE.md.

| # | Titel | Läge 2026-12-15 | Kvar | Storlek | Modell | Beror på |
|---|---|---|---|---|---|---|
| 397 | Jordens historia som eget läge (grund) | öppet, `pågår` | allt nedan | – | – | – |
| 1511 | Tidsskalan som post | stängt 2026-11-19 | – | klart | – | – |
| 1512 | En gemensam klampfunktion | stängt 2026-11-27 | – | klart | – | – |
| 1513 | `domains` på lager och fokustyper | stängt 2026-12-11 ([#3385](https://github.com/DasKrokodil/historia-globen/pull/3385)) | – | klart | – | – |
| 1420 | Växlande grundkarta | stängt 2026-12-11 (#3385, [#3403](https://github.com/DasKrokodil/historia-globen/pull/3403)) | – | klart | – | – |
| 1514 | Geologisk tidsskala som data | stängt 2026-12-14 (#3403) | – | klart | – | – |
| 1515 | Verktyg för kartskivor och roterade punkter | stängt 2026-12-11 ([#3421](https://github.com/DasKrokodil/historia-globen/pull/3421)) | – | klart | – | – |
| 3206 | Skript för underlag om jordens historia | öppet; steg 1 klart ([#3207](https://github.com/DasKrokodil/historia-globen/pull/3207), hämtning 2026-12-11, urval [#3383](https://github.com/DasKrokodil/historia-globen/pull/3383)) | steg 2: `--jordens-arter` (#3746), hemmakörning | S | Sonnet | #3746 ihopslagen |
| 1510 | Återstående licens- och källkontroll | öppet | avsnitt 3 av den här studien tar nästan allt; kvar tre beslut (avsnitt 6) | S | Opus | – |
| 51 | Forntida kartor som bildlager | öppet; format, verktyg och grundkarta klara | 81 skivor in i `data/bildlager.json` (`domains: ["geologic"]`), källor, märkning på fem språk, prov | M | Opus | #1510 stängt, #1518 (texten) |
| 1516 | `domain` i tillstånd och adress, tid som år före nutid | öppet; namnen reserverade ([#1411](https://github.com/DasKrokodil/historia-globen/pull/1411)), `appliesIn` finns | allt: tillstånd, adress, tidsfält, jordens skalpost, 66 anrop av `formatYear` i 24 filer, CLAUDE.md punkt 3 | **L, delas (N2–N4)** | Opus | #1514 ✔, #1511 ✔ |
| 1517 | Lägesväxlaren och tidslinjen i nivåer | öppet; skiss finns | allt (gränssnitt, fem språk, 400 px) | L | Sonnet high | #1516 |
| 1518 | Osäkerhetens språk (Fynd, Rekonstruktion, Omstritt) | öppet | beslutsfil, texter på fem språk, "Om kartan", skiss med simulerad färgblindhet | M | Opus | #1420 ✔, #1517 |
| 1519 | Översiktsraden | öppet | allt (ärlig skala, textalternativ, fem språk) | M | Sonnet high | #1517 |
| 53 | Stora utdöenden som händelser | öppet; 19 händelser som utkast | källsökning, dataformat, händelser med källa | M–L | Opus | N1 (dataformat), #1516 |
| 52 | Fossilfynd från PBDB | öppet; fynd hämtade, 36 släkten som utkast | rotation med #1515:s verktyg, märkning "beräknat läge", visning | L | Opus | N1, #51, #1518, #3206 steg 2 |
| 1520 | Tur om Pangea | öppet | tur med källor och lärarfält, fem språk | M | Opus | #51, #53, #1517 |
| 1521 | Mätning på mobil | öppet | mätpunkt, mätning på riktig telefon, rapport | S–M | Sonnet medium | #51, #1420 ✔ |

### 1.2 Vad som är byggt

| Del | Var | Kommentar |
|---|---|---|
| Tidsskala som post | `js/time-scale.js`, `js/year-clamp.js` | `HUMAN_SCALE` och `HUMAN_SCALES`; jordens skala saknas |
| Domänens namn | `js/state.js`: `TIME_DOMAINS = ['human','geologic']`, `appliesIn`, `RESERVED_STATE_KEYS`; `js/url-state.js`: `RESERVED_HASH_FIELDS = {d:'domain'}` | `toJSON()` skriver inte `domain`; värdena är preliminära tills #1516 |
| `domains` på lager och fokustyper | `js/layers/registry.js`, `js/focus/registry.js`, `tests/domains.test.mjs` | utan fältet gäller människans läge |
| Växlande grundkarta | `js/base-map.js`, `js/layers/basemap.js`, `Globe.setBase`, `tests/base-map.test.mjs`, beslut [2026-12-11-vaxlande-grundkarta-1420.md](../beslut/2026-12-11-vaxlande-grundkarta-1420.md) | en rad med `kind: grund`, `label` och `domains`; **ingen sådan global rad finns än** (de två `grund`-raderna i `data/bildlager.json` är regionala: terräng och skog) |
| Geologisk tidsskala | `data/geologi.json`, `schemas/geologi.schema.json`, `tools/geologi_ics.py` | 4 eoner, 10 eror, 22 perioder, ICS 2026-06, felmarginal och `approx` följer med; appen läser den inte än; **epoker och åldrar saknas** |
| Skivor och rotation | `tools/forntida_kust.mjs`, `tools/forntida_rotation.py`, [docs/forntida-kartor.md](../forntida-kartor.md) | 81 skivor, 6,0 MB; rotation i ren Python; skivorna ligger inte i repot |
| Hämtning | `tools/hamta_lokalt.py --jordens-historia`, gren `inkommande/jordens-historia-1` (44 filer, 59 MB) | PBDB (tidsskala, fynd och släkten för sex grupper), 19 artiklar, 11 bilder |
| Utkast till urval | `data/utkast/jordens-historia/urval-arter.json` (36 släkten), `urval-handelser.json` (19 händelser), `tools/jordens_urval.py` | `review: draft`; läses inte av appen |
| Källposter | `data/sources.json`: `pbdb`, `ics-chart-2026-06`, `ics-chart-data`, `macrostrat-intervals`, `paleocoastlines-v7-3` | README:ns licensavsnitt har raderna |

### 1.3 Beroenden

```
Grund (klart): skala som post · klampning · domains · växlande grundkarta · geologi.json · skiv- och rotationsverktyg · hämtning steg 1

  #1510 + beslut ──► #51 skivorna in (osynligt) ─────────────────────┐
                                                                     ▼
  N1 dataformat ─┬─► #53 utdöenden ──────────────► #1520 Pangea     #1521 mätning
                 └─► N6 roterade fynd ─► #52 fynd ──────▲             ▲
                                                                      │
  N5 genomgång ─► N2 `domain` + adress ─► N3 jordens skala ─► N4 avstängningar ─► #1517 växlare ─► #1519 översiktsrad
                                                                         #1518 märkning ──────────┘
```

Pilarna betyder "måste vara klart före". #51 kan göras före allt synligt eftersom en rad med `domains: ["geologic"]` aldrig gäller i människans läge.

### 1.4 Det som ingen issue täcker (eller som har ändrats sedan underlaget)

1. **Dataformat för händelser och fynd i jordens historia.** `data/handelser/` har astronomiska heltalsår; utdöenden är spann i miljoner år. #53 säger bara "händelser med spann". Fynd behöver en forntida plats per kartsteg (helganalysens körning B: "förräknade i `tools/`"). Beslut saknas (N1).
2. **Utkastet bryter mot #1515:s beslut 7.** `urval-arter.json` visar fyndens `plats_forntida` ur PBDB:s egen modell (anmärkning 3 i filen), medan beslutet säger att fynd ska roteras med `forntida_rotation.py` (annars hamnar de på en annan karta än kustlinjerna; 78 % av 2 088 roterade dinosauriefynd hamnar på land i kartsteget mot 49 % med PBDB:s koordinater). Rätta innan något byggs på filen (N6).
3. **Vad som stängs av.** Underlaget säger själv att genomgången av quiz, turer, sök och "Vad hände här?" inte är gjord. Sedan 2026-11-14 har dessutom Jämför två tider (#3503), landskapsvyn, Följ en plats och odlad mark tillkommit; ingen är genomgången mot en andra tidsdomän (N5).
4. **Epoker och åldrar.** `geologi.json` stannar vid period. Exemplet i #1517 ("Jura") går, men "Tidig jura" eller en etage gör det inte. Se fråga 5 i avsnitt 6.
5. **Bilder.** 11 av de 19 händelserna saknar bild i Wikidata (P18); släktenas bilder är inte hämtade. Bildreglerna (riktig bild först, illustration märkt) gäller (N8).

## 2. Byggordning

Varje steg går att släppa för sig. **Steg 1–4 är osynliga eller bara nåbara via en länk**; stegen 2–3 kan göras parallellt. Modellnivå per issue står i avsnitt 7.

| Steg | Innehåll | Issues | Syns för besökaren? | Storlek | Kan släppas ensamt? |
|---|---|---|---|---|---|
| 0 | Klart: grund, skala, verktyg, hämtning | #1511–#1515, #3206 steg 1 | nej | – | ja (redan släppt eller i `main`) |
| 1 | Beslut och källor: stäng #1510, beslut om dataformat (N1), genomgången (N5), källsökning (N7), hemmakörningen `--jordens-arter` | #1510, N1, N5, N7, #3206 | nej | S–M | ja (bara dokument och utkast) |
| 2 | Skivorna in: 81 kustskivor som rad med `domains: ["geologic"]`, märkning och källor | #51 | nej (raden gäller aldrig i människans läge) | M | ja |
| 3 | `domain` i tillstånd och adress, eget tidsfält, jordens skalpost, "cirka N miljoner år sedan" | N2, N3 (ur #1516) | bara via länk (`d=…`); ingen växlare | L | ja, som dold länk |
| 4 | Avstängningar: allt som inte gäller i jordens läge är av med förklaring; `formatYear`-anropen | N4 (ur #1516) | bara via länk | M | ja, tillsammans med steg 3 |
| 4b | Mätning på mobil, före den synliga releasen | #1521 | nej | S–M | – |
| 5 | **Det synliga: växlare, tidslinje i nivåer, översiktsrad, märkning och "Om kartan"** | #1517, #1519, #1518 | **ja** | L + M + M | **ja: Version 8.0, karta och tidsskala för fanerozoikum** |
| 6 | Utdöenden som händelser | #53 | ja | M–L | ja (8.1) |
| 7 | Fossilfynd: roterade punkter, märkning "beräknat läge", urval med spridning över världsdelar | N6, #52 | ja | L | ja (8.2) |
| 8 | Tur om Pangea | #1520 | ja | M | ja (8.3) |

Skälet till ordningen: allt som ändrar arkitekturens punkt 3 (steg 3) ska vara klart och backbart innan något syns; kartan (steg 2) är data och kan ligga färdig länge; fynden kommer sist (beslut 12 i designbeslutet) eftersom de kräver både kartan, märkningen och dataformatet. Före steg 5 ska expertgranskningen i batch göras (`forhistoriker`, `geograf`, `ux-tillganglighet`, `larare`, översättningspass), som [beslutet 2026-11-23](../beslut/2026-11-23-farre-granskningar-sparar-tokens.md) säger.

## 3. Licens- och källkontroll (#1510, #51)

### 3.1 Licenstabell

"Öppnad" betyder att jag läste licenstexten på adressen som står i kolumnen, 2026-12-15. Kolumnen "Läge" är mitt förslag; besluten står i avsnitt 6.

| Källa | Licens | Version | Storlek och format | Öppnad (adress, citat) | Läge |
|---|---|---|---|---|---|
| **PaleoMAP PaleoCoastlines** (Kocsis & Scotese) | **CC BY 4.0** | 7.3 (Zenodo 2023-09-08; Readme säger "version 7.2", polygonerna oförändrade) | `paleocoastlines_v7_shapefiles.zip` 17 481 632 B: 81 tidssteg 0–535 Ma × 2 (`CS` kust, `CM` kontinentalsockel), shapefile + gpml | https://zenodo.org/records/7994000: `"license": {"id": "cc-by-4.0"}`; Readme: "Licence: CC-BY 4.0" | **använd** |
| Plattmodell v19o_r1c (samma post) | CC BY 4.0 (postens licens) | v19o_r1c | `paleomap_global_plate_model_v19o_r1c.zip` 418 233 B: `.rot` 82 kB (1 582 rader), plattpolygoner `.gpml` 5,3 MB | samma post. **Ingen licensrad finns i själva arkivet** (varken i `.rot`-huvudet eller i filerna; se 3.2) | **använd** (för rotation av fynd) |
| ICS Chronostratigraphic Chart (data) | **CC BY 4.0** | tabell 2026-06 (citeringsraden i filen säger "Modified 2024-12"; gränserna för eon, era och period är oförändrade, #1514) | `chart.ttl` 646 118 B (Turtle) i i-c-stratigraphy/chart; PDF 698 578 B | https://raw.githubusercontent.com/i-c-stratigraphy/chart/main/LICENSE ("Creative Commons Attribution 4.0 International"); `schema:license` i `chart.ttl`: "This Chart is available for use in accordance with the Creative Commons BY 4.0 license"; webbsidan https://stratigraphy.org/chart/ säger samma. **PDF:en 2026-06 har bara "(c) International Commission on Stratigraphy, June 2026", ingen CC-rad** (även 2024-12 saknar den) | **använd**; se 3.3 |
| ICS färger | **okänd** | – | – | tabellen: "Colouring follows the Commission for the Geological Map of the World (www.ccgm.org)". https://www.ccgm.org/ har bara ett *licensavtal för CCGM:s digitala kartor* (betalda, endast intern undervisning och forskning, "ne pas … distribuer … mettre en ligne"). Det gäller kartor, inte ICS färgkoder, men visar att CCGM inte ger fria villkor | **egna färger** (som i #1514) |
| Paleobiology Database | API: **CC0**; FAQ: **CC BY 4.0** | live | `occs`/`taxa`/`intervals` som JSON; hämtat: fynd 37 936 (dinosaurier), 31 MB (trilobiter), totalt 59 MB | https://paleobiodb.org/data1.2/occs/list.json?…&datainfo, 2026-12-15: `"data_license": "Creative Commons CC0"`, `"license_url": "https://creativecommons.org/publicdomain/zero/1.0/"`. FAQ https://paleobiodb.org/build/pages/faq.html: "licensed under a CC BY 4.0 International License" och "Complete attribution includes the Paleobiology Database as well as all references and authorizers supplying utilized records" | **använd**; vi hänvisar enligt den strängare (beslut 12, 2026-11-14) och anger PBDB och referenserna |
| Macrostrat | **CC BY 4.0** | API 2.6.0 | JSON | https://macrostrat.org/api/v2/meta: "All data are licensed under Creative Commons BY 4.0 International", hänvisning Peters m.fl. | **använd** som kontroll av gränser (som i #1514) |
| Marshall 2023, "Forty years later: The status of the 'Big Five' mass extinctions" (Cambridge Prisms: Extinction, doi 10.1017/ext.2022.4) | **CC BY 4.0** | – | 235 kB JATS-XML via Europe PMC (PMC11895713) | `<license>` i XML: https://creativecommons.org/licenses/by/4.0/. Genomläst: bara avsnittsrubrikerna (en metodgenomgång om hur utdöenden mäts); innehållet avgörs i #53 | **kan användas** som underlag |
| Burgess m.fl. 2017, Siberian Traps och utdöendet vid perm–trias (Nature Communications, doi 10.1038/s41467-017-00083-9) | **CC BY 4.0** | – | 58 kB JATS-XML (PMC5537227) | `<license>` i XML, "licensed under a Creative Commons Attribution 4.0 International License" | **kan användas** |
| Our World in Data, "There have been five mass extinctions…" (Ritchie 2022) | **CC BY** (artiklar, data), tredjepartsdata har egna villkor | arkiverad 2025-11-25 | HTML, 69 kB | https://ourworldindata.org/mass-extinctions: "completely open access under the Creative Commons BY license" | sekundärkälla, bara länk och kontroll |
| Chiarenza m.fl. 2020 | CC BY-NC-ND (enligt #53) | – | – | **inte öppnad igen idag** | **bara länk** |
| GPlates (programvara) | **GPL, endast version 2** | v2.5; pyGPlates 1.1.0 (2026-12-08) | – | https://raw.githubusercontent.com/GPlates/GPlates/master/COPYING: "the only valid and applicable version of the GPL … is _this_ particular version of the license (version 2, dated June 1991, not any later version)"; gplates.org: "licensed for distribution under the GNU General Public License (GPL), version 2". PyPI-fältet `license` är tomt | **används inte** (rotationen är egen, ren Python). Se 3.3: kopiera aldrig kod därifrån |
| GPlates Web Service | **okänd** | – | – | https://gwsdoc.gplates.org/: "Copyright © 2020-2026 The University of Sydney. All rights reserved." Inga användningsvillkor hittades | **används inte** |
| EarthByte allmänt | CC BY 3.0 (samlingsmening) | – | – | https://www.earthbyte.org/gplates-2-5-software-and-data-sets/: "Data by the EarthByte Group is licensed under a Creative Commons Attribution 3.0 Unported License"; exempeldata med undantag: https://www.earthbyte.org/webdav/ftp/earthbyte/GPlates/SampleData/LICENSE.txt | bara bakgrund |
| PALEOMAP PaleoDEM (Scotese & Wright 2018) | CC BY 4.0 (Zenodo-postens licens) | Zenodo 5460860 (2018-08-01) | 414 705 405 B, 6 filer | https://zenodo.org/api/records/5460860; kustlinjerna i PaleoCoastlines är justerade ur denna | **hämtas inte** (415 MB, behövs inte) |
| PALEOMAP PaleoAtlas v3 | CC BY 4.0 (Zenodo-postens licens) | v3, Zenodo 10251792 (2016-04-19) | 58 089 990 B, en zip | https://zenodo.org/api/records/10251792 | **hämtas inte** |
| Merdith m.fl. 2021, helplatte-modell 1 Ga–0 (ESR) | CC BY 4.0 (Zenodo-postens licens) | v1.2.4, Zenodo 13635864 | zip 8,5 MB | https://zenodo.org/api/records/13635864; innehållet i arkivet inte öppnat | **ej vald** (fanerozoikum först) |
| Müller m.fl. 2022, referensram 1 Ga–0 (Solid Earth) | CC BY 4.0 (Zenodo-postens licens) | v1.2.4, Zenodo 13636799 | zip 11,6 MB + animationer 44,7 MB | https://zenodo.org/api/records/13636799; innehållet inte öppnat | **ej vald** |
| Müller m.fl. 2019 (0–410 Ma) och Cao m.fl. 2024 | **inte funna** | – | – | Zenodo-sökningen gav inget träffande svar (ett anrop gav HTTP 500) | **ej kontrollerade** |
| Wikidata | CC0 | live | SPARQL/JSON | tidigare öppnad; `data/sources.json` har den | använd för pekare och id:n |
| Engelska Wikipedia | CC BY-SA 4.0 | – | JSON via API | – | **sekundärkälla; ingen text kopieras** |
| Wikimedia Commons | per fil | – | – | licensen kontrolleras per fil när en bild används | per fil |
| Natural Earth | public domain | 5.1.2 | – | redan i `data/sources.json` | redan använd |
| Blakey (deeptimemaps.com) | **får inte användas** | – | – | öppnad 2026-11-14: "Maps must be purchased to use in any application" (inte öppnad igen idag) | **uteslutet** |
| Hotham 2026, "Life on the Moving Map" (Zenodo 24136639) | CC BY 4.0 (text, figurer, härledd data); MIT (kod) | v2, 2026-11-11 | 10,8 MB, sju filer + kod 6,3 MB | https://zenodo.org/api/records/24136639. En fristående forskare placerar 409 895 PBDB-fynd av 24 djurgrupper med PALEOMAP-modellen via GPlates Web Service. Posten säger själv: "PALEOMAP's own reuse terms could not be verified" | **används inte som källa**; bara en jämförelse |

### 3.2 Resultat mot #1510:s "Gör"-lista

| Punkt i #1510 | Resultat |
|---|---|
| Villkoren för tabellens färger hos CCGM | **Inga fria villkor finns.** CCGM:s enda licenssida gäller digitala kartor mot betalning för intern undervisning och forskning. Ingen text om ICS färgkoder. Behåll egna färger. |
| Rotationsfilen och licensen inuti PaleoCoastlines-arkivet | Arkiven har **ingen licensfil** (zip med `CS/` och `CM/`: 162 shapefiler med `.dbf`, `.gpml`, `.prj`, `.shp`, `.shx` och `.xml` per tidssteg; zip med `.rot` och `.gpml`). `.rot`-huvudet säger "Scotese Standard Global Plate Model v1 061815" utan licens. **Licensen finns alltså bara i Zenodo-postens metadata och i Readme** (båda CC BY 4.0, deponerade av upphovspersonerna). Kontrollsummorna stämde (md5 `acf1a141…` och `990e3cbb…`, samma som i docs/forntida-kartor.md). |
| Artikeln Kocsis & Scotese 2021 | **Inte öppnad.** https://doi.org/10.1016/j.earscirev.2020.103463 leder till ScienceDirect (spärrat härifrån). Datamängden är CC BY 4.0 oavsett artikelns villkor; artikeln ska citeras. |
| GPlates-programvarans villkor (GPL v2) | **Bekräftat på licensfilen:** GPL endast version 2, copyright University of Sydney, Geological Survey of Norway och Caltech. Verktyget `tools/forntida_rotation.py` använder inte GPlates. Se 3.3. |
| Källorna i `data/sources.json` och README | `pbdb`, `ics-chart-2026-06`, `ics-chart-data`, `macrostrat-intervals` och `paleocoastlines-v7-3` finns redan. **Läggs till när de används** (#53): Marshall 2023, Burgess 2017, Our World in Data. |
| Redovisa som kommentar på #51 och #52 | Görs efter ditt svar på avsnitt 6 (en kommentar per issue med länk hit). |

### 3.3 Det som påverkar bygget

1. **GPL endast version 2 mot vår GPL-3.0.** GPL-2.0-only är inte förenlig med GPL-3.0 om kod kopieras in. Vår rotation är egen: `tools/forntida_rotation.py` är ren Python efter fyra uttalade regler (kvaternionsinterpolering, sammansättning uppåt, plattpolygoner) och importerar inget från GPlates. Verktyget och beslutet säger dock inte uttryckligen att ingen kod kopierats, så det ska bekräftas vid granskningen. **Regel för bygget:** kopiera aldrig kod, tester eller exempelfiler ur GPlates eller pyGPlates. Granskaren bör läsa `tools/forntida_rotation.py` med den frågan innan #51 stängs.
2. **ICS-licensen står inte på PDF:en.** Licensraden finns i datafilen, i den officiella GitHub-repon och på webbsidan, och citeringen där säger "Modified 2024-12" medan tabellen vi använder är 2026-06. Gränserna är oförändrade (#1514), så licensen bedöms gälla även 2026-06, men det är en slutsats, inte en uttalad licens för just den PDF:en. Angavs redan öppet i #1514 (tabellversionen står i `data/geologi.json`).
3. **PBDB:s krav på fullständig hänvisning.** "Complete attribution includes the Paleobiology Database as well as all references and authorizers supplying utilized records." Varje fynd i PBDB har referenser; visningen av fynd (#52) ska ange PBDB och att referenserna finns, annars är CC BY-kravet inte uppfyllt.
4. **"Maximal översvämning".** Datamängden säger att kustlinjerna är justerade till *maximum transgressive surfaces* utifrån PBDB:s fossilförekomster per etage. Det ska stå i märkningen (#1518), och förklarar varför 22 % av de roterade fynden ändå hamnar i havet.
5. **Version.** Readme säger 7.2, Zenodo-posten 7.3 (7.3 lade bara till areaberäkningar; polygonerna är oförändrade enligt Readme). Skivorna anges som v7.3 enligt posten.

### 3.4 Det som inte kunde öppnas

```
scotese.com        (PALEOMAP-projektets egen sida: spärrad i nätverksinställningen)
sciencedirect.com  (artikeln Kocsis & Scotese 2021; doi.org leder dit)
pmc.ncbi.nlm.nih.gov (reCAPTCHA för automatiska anrop; artiklarna lästes i stället ur Europe PMC)
biorxiv.org        (HTTP 429)
pnas.org           (HTTP 403)
```

Inget av detta är nödvändigt för bygget. Vill du ha PALEOMAP-sajtens egna villkor kan du öppna scotese.com i en webbläsare och klistra in texten.

## 4. Nedladdning

### 4.1 Redan hämtat

| Vad | Var | Storlek | Läge |
|---|---|---|---|
| PBDB: tidsskala, fynd och släkten för dinosaurier, flygödlor, fisködlor, svanödlor, mosasaurier, trilobiter | gren `inkommande/jordens-historia-1` | 59 MB, 44 filer (varav trilobit-fynden 31 MB, dinosaurie-fynden 22 MB) | klart 2026-12-11; **kör inte om `--jordens-historia`** (59 MB en gång till) |
| Wikipedia-inledningar för 19 händelser, Wikidata i en fråga, 11 Commons-bilder | samma gren | ingår ovan | klart |
| ICS-tabellen som data | `data/geologi.json` (läst ur `chart.ttl`) | 36 enheter | klart |

### 4.2 Hemma (Wikimedia stoppar molnet): ett kommando

Släktenas Wikipedia, Wikidata och Commons-bilder. Läget `--jordens-arter` är byggt i [#3746](https://github.com/DasKrokodil/historia-globen/pull/3746); **slå ihop den först**, annars finns kommandot inte. Sedan, hemma, i projektmappen:

```bash
git switch main && git pull
```

```bash
python3 tools/hamta_lokalt.py --namn jordens-historia-2 --jordens-arter --push
```

- **Hämtar:** en Wikidata-fråga för de 36 släktena (kontrollerat från molnet idag: träff för alla 36 och 70 bildnamn, 202 kB), 36 Wikipedia-inledningar och högst 70 Commons-bilder i 960 px.
- **Uppskattning:** cirka 110 filer, **10–20 MB**, **6–10 minuter** (tre sekunders paus mellan filerna). Stoppar Wikimedia med 429: vänta tio minuter och kör samma kommando igen, det som är hämtat hoppas över.
- **Vad som kan hända:** ett släkte vars engelska artikel har ett annat namn än i PBDB hamnar i `ej-hamtade.txt`. I provkörningen hade alla 36 en träff i Wikidata.
- Skriv sedan till Claude Code: "Grenen `inkommande/jordens-historia-2` finns".

### 4.3 I molnet (agenten kör själv, behövs inte hemma)

Beslutet 2026-12-10 säger att det som går i molnet körs i molnet. Zenodo, Europe PMC och Our World in Data svarade härifrån (hämtningen av de fyra Zenodo-filerna, cirka 18 MB, tog 77 sekunder). Kommandona nedan är för agenten när steg 2 (#51) och källsökningen (#53) startar; de står här så att listan är komplett.

| Vad | Behövs för | Storlek | Kommando (agent) |
|---|---|---|---|
| PaleoCoastlines kustskivor (md5 `acf1a1416a8026511d003220b646f904`) | #51 | 17,5 MB | se [docs/forntida-kartor.md](../forntida-kartor.md): `curl -L -o shp.zip "https://zenodo.org/api/records/7994000/files/paleocoastlines_v7_shapefiles.zip/content"` |
| Plattmodellen v19o_r1c (md5 `990e3cbb9d6941fee1c6dffc2d22b820`) | #51, N6 | 0,4 MB | `curl -L -o rot.zip "https://zenodo.org/api/records/7994000/files/paleomap_global_plate_model_v19o_r1c.zip/content"` |
| Readme och `areas.csv` (landareal per tidssteg) | #1518, fun facts | 2,5 kB och 39 kB | samma adress med `Readme.md` och `areas.csv` |
| Burgess 2017 och Marshall 2023 som fulltext | #53 | 58 kB och 236 kB | `curl -L "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC5537227/fullTextXML"` och `…/PMC11895713/fullTextXML` |
| Källor till de 14 händelser som inte är "de fem stora" | #53 | okänd | källsökning (N7); Wikipedia är sekundärkälla och duger inte som enda stöd för `source-checked` utan öppnad källa |

### 4.4 Hämtas inte (rekommendation)

| Vad | Storlek | Skäl |
|---|---|---|
| PaleoDEM (Zenodo 5460860) | 415 MB | kustlinjerna är redan gjorda ur den; ingen användning |
| PALEOMAP PaleoAtlas v3 (Zenodo 10251792) | 58 MB | rasterkartor, vi ritar vektor |
| `paleocoastlines_png_*.zip` | 8 MB och 52 MB | färdiga bilder, vi ritar egna skivor |
| Merdith 2021 och Müller 2022 | 8,5 MB och 11,6 MB | bara om omfånget senare ska gå före fanerozoikum (beslut 1) |

## 5. Risker

| Risk | Vad som händer | Motåtgärd |
|---|---|---|
| **Kartan läses som ett fotografi** | Två modeller placerar samma punkt olika (Stockholm för 300 miljoner år sedan på 13°, 19° eller 31° nordlig bredd, enligt underlaget 2026-11-14) | Märkningen i #1518 syns alltid; en modell, en version, osäkerheten i öst–väst sägs |
| **Kust som "ett visst år"** | Kustlinjerna är maximal översvämning under etagen, inte en kust vid en tidpunkt | Texten i märkningen; kartan byter i källans egna steg utan utjämning |
| **Fynd läses som utbredning** | 9 086 av 22 122 dinosaurieförekomster ligger i Nordamerika, 1 416 i Afrika (mätt 2026-11-14) | Aldrig "här levde", bara "här har fossil hittats"; urvalet sprids över världsdelar; ett uttryckligt "skev insamling" |
| **Fynd utan rätt rotation** | PBDB:s egna koordinater använder en annan modell; 49 % mot 78 % på land i närmaste kartsteg | Roteras med `forntida_rotation.py`; utkastet rättas (N6); punkter som inte kan roteras rapporteras och utelämnas |
| **Falsk exakthet i åldrar** | Gränser flyttas mellan tabellversioner; PBDB:s spann är släktets, inte fyndets | Spann, "cirka", felmarginal ur `geologi.json`, tabellversion angiven |
| **Tidsdomänen tar sönder något** | 66 anrop av `formatYear` i 24 filer; nya funktioner sedan november är inte genomgångna | N5 före N4; människans läge ska vara oförändrat (befintliga tester gröna) |
| **Minne och omritning på mobil** | 6,0 MB för alla skivor (10–217 kB per skiva) är mätt; omritningstid och minne på riktig telefon är **inte** mätt | #1521 före den synliga releasen |
| **Licens** | PBDB säger CC0 och CC BY 4.0; ICS-PDF utan licensrad; färger okända; GPL-2.0-only | Avsnitt 3: följ den strängare, egna färger, ingen GPlates-kod |
| **Utkastfilen är ur minnet i vissa led** | `urval-handelser.json` bygger på Wikipedia-inledningar och Wikidata; ingen post är högre än `draft` | Inget visas före källkontroll mot öppnad källa (#53); batchgranskning av `historiker` och `forhistoriker` före släpp |
| **Skevhet mot dinosaurier** | Jordens historia blir "dinosaurier och Pangea" | Utdöenden, geologisk skala och översiktsraden ger bredd; trilobiter och andra grupper finns redan i hämtningen |

## 6. Beslut som kräver DasKrokodil

Svara "ja" för att följa förslaget.

1. **Ska åtta nya underissues skapas enligt avsnitt 7** (med `beslut-krävs`, rätt milstolpe, utan `redo`)? *Förslag: ja.*
2. **Stängs #1510 efter dina svar på 3–4?** Det som återstår är tre saker som inte går att slutföra härifrån: färgerna, artikeln Kocsis & Scotese och PALEOMAP-sajten. *Förslag: ja, med egna färger, utan artikeln och utan PALEOMAP-sajten, eftersom datamängdens licens är CC BY 4.0 på Zenodo och i Readme, deponerad av upphovspersonerna.*
3. **Får ICS-tabellen 2026-06 användas på licensen i datafilen, repon och webbsidan,** trots att PDF:en saknar licensraden och citeringen säger "Modified 2024-12"? *Förslag: ja, med tabellversionen angiven, som i #1514.*
4. **Ska vi inte fråga CCGM om färgerna** utan fortsätta med egna färger? *Förslag: ja (samma ställningstagande som för PBDB:s licens 2026-11-14).*
5. **Ska skalan gå under period** (epoker, så att man kan stanna vid "Tidig jura") i första versionen, eller räcker eon › era › period? *Förslag: räcker (som i #1517); epoker kan läggas till senare utan formatändring (`level` och `parent`), men tidslinjens fart behöver då en nivå till.*
6. **Ska första släppet (Version 8.0) vara karta och tidsskala utan fynd och utdöenden?** Utdöenden, fynd och tur kommer som 8.1–8.3. *Förslag: ja.*

Övrigt som inte kräver beslut men som du bör veta: #3746 måste slås ihop innan hemmakommandot i 4.2 fungerar; `data/geologi.json` används inte av appen än; Hotham 2026 (Zenodo 24136639) används inte som källa.

## 7. Förslag till nya underissues

Skapas först när du sagt ja. Då som issues med `beslut-krävs`, milstolpen "Version 8: Jordens historia" och utan `redo`. "Steg" syftar på avsnitt 2.

| Ref | Titel | Steg | Beror på | Storlek | Modell | Etiketter |
|---|---|---|---|---|---|---|
| N1 | Beslut: dataformat för händelser och fynd i jordens historia (Ma-spann, fil och schema, forntida plats per kartsteg, `review`, märkning) | 1 | #1514 ✔, #1515 ✔ | S–M | Opus | `beslut-krävs`, `teknik`, `data` |
| N2 | `domain` i tillstånd och adress, eget tidsfält bredvid `d`, byte av domän avslutar tur, lektion, fokus och intervall (del 1 av #1516) | 3 | N1, N5 | L | Opus | `beslut-krävs`, `teknik` |
| N3 | Jordens skalpost: segment, steg och fart ur `data/geologi.json`, formatfunktion "cirka N miljoner år sedan" (del 2 av #1516) | 3 | N2 | M | Opus | `beslut-krävs`, `teknik` |
| N4 | Avstängningar i jordens läge: `formatYear`-anrop (66 i 24 filer) och funktioner som inte gäller, med förklaring i Lager (del 3 av #1516) | 4 | N2, N5 | M | Sonnet high, Opus granskar | `beslut-krävs`, `teknik` |
| N5 | Genomgång: vad som måste stängas av eller anpassas i jordens läge (quiz, turer, sök, "Vad hände här?", Jämför två tider, landskapsvy, Följ en plats, Platt vy, affisch, odlad mark) | 1 | – | S | Sonnet high | `beslut-krävs`, `teknik` |
| N6 | Roterade fynd per kartsteg: batchläge i `tools/forntida_rotation.py` med prov, och rättning av `urval-arter.json` (inga PBDB-koordinater) | 7 | N1, #3206 steg 2 | M | Opus | `beslut-krävs`, `teknik`, `data` |
| N7 | Källsökning för de 19 händelserna (öppna källor, två där det går; Marshall 2023 och Burgess 2017 för de fem stora, övriga saknar källa utöver Wikipedia) | 1 | – | M | Opus | `beslut-krävs`, `data`, `källkontroll` |
| N8 | Bilder till jordens historia: 11 av 19 händelser saknar bild i Wikidata; släktenas bilder efter `--jordens-arter`; riktig bild först, märkt illustration som reserv | 6–7 | #3206 steg 2 | S–M | Sonnet medium, Opus för licens | `beslut-krävs`, `data` |

Befintliga issues som får nya "Klar när"-rader om du säger ja: #51 (två steg: skivorna in osynligt, synligt via #1517), #1516 (blir en samlingsissue för N2–N4) och #1510 (stängs). #3206 stängs när `inkommande/jordens-historia-2` är inläst.

## 8. Vad som öppnades, vad som inte gick att kontrollera och vad som är antagande

**Öppnat 2026-12-15:** alla tolv issues i milstolpen och #1420, #1511–#1515 med kommentarer; designbeslutet och beslutet 2026-12-10; `data/geologi.json`; verktyg, tester och dokumentation för skivor, rotation och hämtning; grenen `inkommande/jordens-historia-1` (innehållsförteckning och `index.json`; alla 44 filer har status `ok`); Zenodo-posterna 7994000, 5460860, 10251792, 13635864, 13636799 och 24136639 (metadata och filförteckning); PaleoCoastlines-arkiven (hämtade, kontrollsumma stämde, uppackade och genomsökta efter licensfiler); EarthByte, GPlates, PyPI och GitHub-filen `COPYING`; ICS-PDF 2026-06 och 2024-12, `chart.ttl` och `LICENSE` i i-c-stratigraphy/chart, webbsidan via webbläsare; ccgm.org; PBDB:s API-svar och FAQ; Macrostrats `meta`; Europe PMC-XML för PMC5537227 och PMC11895713; Our World in Data.

**Inte kontrollerat:** se 3.4; innehållet i arkiven för Merdith 2021 och Müller 2022; Müller 2019 och Cao 2024 (inte funna); artikeltexten i Marshall 2023 utöver avsnittsrubriker; Chiarenza 2020 (bara via #53); Blakey (bara via #1510, 2026-11-14).

**Antaganden:** att Zenodo-postens licens gäller hela arkivet (ingen licensfil finns i det); att ICS-licensen i datafilen gäller tabellen 2026-06; att storlekarna i 4.2 (10–20 MB, 6–10 minuter) stämmer (70 bilder × 100–300 kB; inte mätt hemifrån); att "inte förenlig" mellan GPL-2.0-only och GPL-3.0 gäller vid kopiering av kod (vi kopierar ingen); att omritningstid och minne på mobil är acceptabla (inte mätt, #1521); att hela släktesurvalet har bilder med fri licens (bara bildnamnen är sedda, inte licenserna).
