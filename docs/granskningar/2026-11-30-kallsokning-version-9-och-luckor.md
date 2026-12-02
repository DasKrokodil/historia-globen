# Källsökning för sex behov utan källa (#2585, 2026-11-30)

**Datum:** 2026-11-30 · **Gjord av:** Claude Code (Sonnet; issuet föreslår Opus för källbunden bedömning, så granska licensutfallet extra) · **Status:** underlag. Ingen data, ingen kod och ingen källpost är ändrad. Följer av beslutet i [#2580](https://github.com/DasKrokodil/historia-globen/issues/2580), punkt 5 ([beslutsfilen](../beslut/2026-11-30-faktapipeline.md)) och av avsnittet "Källuckor" i [kartläggningen](2026-11-30-faktabehov-per-milstolpe.md).

**Regel som gäller:** bara data med licens som går ihop med CC BY 4.0 (CC0, CC BY, public domain, och GPL för gränsdata). Inte CC BY-NC, inte "all rights reserved", inte oklara villkor. NC-källor får bara länkas för att kontrollera uppgifter (beslut 2026-10-29). Varje licens nedan är läst på en sida jag öppnade 2026-11-30. **Det som står som "ej verifierad" fick jag inte fram, och används inte.** Inget är skrivet ur minnet.

## Rättelser och uppföljning 2026-12-02

**Rättelse #55 (klimatzoner).** Rapporten nedan bygger på den äldre Köppen-Geiger-datamängden (Beck m.fl. 2018, 1980–2016 och en prognos). En nyare finns: [figshare 21789074 v2](https://api.figshare.com/v2/articles/21789074), CC BY 4.0, utgiven 2026-01-14, med kartor för 30-årsperioderna **1901–1930, 1931–1960, 1961–1990 och 1991–2020** samt scenarier för 2041–2070 och 2071–2100 (filförteckningen läst ur zip-filens katalog; varje 0,5°-fil cirka 21 kB). Påståendet längre ned att det "inte finns något historiskt klimat" gäller därför bara 2018-versionen. **Före 1901 finns fortfarande inget.** Den andra rapporten ([sex-kalluckor](2026-11-30-sex-kalluckor.md)) hade rätt version.

**Rättelse #2345 (krig i Oceanien före 1500).** Avsnittet nedan säger att inga händelser fanns och att kandidaterna bara fanns i Wikipedia. Det stämde inte på `main`: en parallell körning tog issuet 2026-11-30 och lade in `samoier-driver-ut-tui-tonga` och `niutao-slar-tillbaka-krigare-fran-tonga` (båda märkta "muntlig tradition", `source-checked`, med noten "Bara en källa", [#2563](https://github.com/DasKrokodil/historia-globen/pull/2563)), och Lapaha-fortet (radiokoldaterat till cirka 1300–1400, Parton m.fl. 2018, CC BY 4.0) nämns i `tui-tonga-riket` ([#2569](https://github.com/DasKrokodil/historia-globen/pull/2569)). DasKrokodil bad 2026-12-02 om "2–3 händelser, tydligt märkta". Det är redan gjort, så inga nya händelser skrevs.

**Expertgranskning 2026-12-02** (på DasKrokodils begäran; fullständiga svar i kommentarerna i respektive issue). Granskarna öppnade i huvudsak inte datamängderna själva och bygger delvis på de två källrapporterna.

| Issue | Läraren | UI/UX | Historikern | Geografen | Antropologen | Min sammanfattning |
|---|---|---|---|---|---|---|
| [#55](https://github.com/DasKrokodil/historia-globen/issues/55) Klimatzoner | **Stryk** | **Bygg smalare** | – | – | – | Oeniga. Alla vill ha fem huvudgrupper, märkning "nutid" och inte i huvudflödet. Jag föreslår att parkera |
| [#8](https://github.com/DasKrokodil/historia-globen/issues/8) Naturresurser | **Bygg smalare** | – | **Bygg smalare** | – | – | Bara odlingsmark och bete (HYDE), märkt "modellerad uppskattning", grova steg. Stryk mineralen |
| [#249](https://github.com/DasKrokodil/historia-globen/issues/249) Historisk karta | **Bygg smalare** | – | **Bygg smalare** | **Bygg smalare** | – | En karta, Ortelius 1570, georefererad i förväg, fast tidsskiva, mätt fel redovisat |
| [#2544](https://github.com/DasKrokodil/historia-globen/issues/2544) Urfolksområden | – | – | **Stryk** TIGER-lagret | **Bygg smalare** | **Bygg smalare** | Inget TIGER-lager nu. Länkpost per nation och avtalshändelser. Inga historiska polygoner |

## Sammanfattning

| Issue | Behov | Utfall | Kan byggas? |
|---|---|---|---|
| [#55](https://github.com/DasKrokodil/historia-globen/issues/55) | Klimatzoner | **Källa hittad:** Köppen-Geiger-kartor (Beck m.fl. 2018), CC BY 4.0. Bara nutid (1980–2016) och en framtidsprognos (2071–2100). *Se rättelsen ovan: en nyare version har 1901–2020* | Ja, som nutidslager. Följer inte tidsreglaget |
| [#8](https://github.com/DasKrokodil/historia-globen/issues/8) | Naturresurser | **Delvis:** odlingsmark och bete över tid ur HYDE 3.2 (CC0 på dataposten), mineralfyndigheter ur USGS MRDS (US Public Domain, ej uppdaterad sedan 2011). **Olja och gas: ingen verifierad licens** | Odlingsmark ja (följer tidsreglaget). Mineral ja, statiskt. Olja och gas nej |
| [#58](https://github.com/DasKrokodil/historia-globen/issues/58) | Sjöfart | **Ingen verifierad källa.** IMF PortWatch är uteslutet (bara personligt, icke-kommersiellt bruk). Övriga kandidater: licensen inte läst | Nej, inte nu |
| [#249](https://github.com/DasKrokodil/historia-globen/issues/249) | Historisk världskarta | **Källa hittad:** Library of Congress, Waldseemüllers världskarta 1507 ("free to use and reuse", ingen Rights Advisory). Allmaps georeferensdata är CC0 | Ja i princip. Georefereringen av en karta från 1507 är det svåra, se nedan |
| [#2544](https://github.com/DasKrokodil/historia-globen/issues/2544) | Urfolksområden i USA | **Källa hittad men begränsad:** Census TIGER/Line AIANNH (inte upphovsrättsskyddad). Visar *nuvarande* reservat och statistiska områden, inte historiska territorier. Native Land Digital är uteslutet (icke-kommersiellt) | Bara som nutida lager, med öppen förklaring. Historiska områden: ingen källa |
| [#2345](https://github.com/DasKrokodil/historia-globen/issues/2345) | Krig i Oceanien före 1500 | **Källgräns i den öppna litteraturen** jag sökte i. Två muntliga traditioner finns som kandidater i Wikipedia (sekundärkälla) | Inget bygge. Möjligt litet urval efter en riktad primärkällsökning |

**Effekt på planen:** version 9 ("Atlas och jämförelse") har tre av sina fyra issues i den här listan. #55 och #249 går att bygga. #8 går delvis. Version 9 behöver därför inte tas bort, men innehållet blir **nutida klimatzoner, odlingsmark över tid och en eller flera märkta historiska kartor**, inte en komplett skolatlas. Naturresurser som olja och gas ligger kvar i Idébanken tills en licens är verifierad.

## #55 Klimatzoner

**Källa:** Beck, H.E., Zimmermann, N.E., McVicar, T.R., Vergopolan, N., Berg, A., Wood, E.F. (2018). *Present and future Köppen-Geiger climate classification maps at 1-km resolution*. Datamängd på figshare, [doi:10.6084/m9.figshare.6396959](https://doi.org/10.6084/m9.figshare.6396959), version 2, publicerad 2018-07-16. Artikel: *Scientific Data* 5:180214, [PMC6207062](https://europepmc.org/article/PMC/PMC6207062).

| Vad jag öppnade | Resultat |
|---|---|
| figshares API för posten | Licensfältet: **CC BY 4.0** |
| Europe PMC, artikeln | Licens **cc by**. Artikeltexten säger också att den är licensierad under Creative Commons Attribution 4.0 |
| Zip-filens innehåll (läst ur filens katalog utan att ladda ner de 71 MB) | 14 filer: nutid (`present`) och framtid (`future`) i tre upplösningar, **0,5° (cirka 32 kB), 0,083° (cirka 0,5 MB) och 0,0083° (cirka 23 MB)**, samt konfidenskartor och `legend.txt` |

**Vad datan visar:** nutida klimatzoner för perioden **1980–2016**, och en prognos för **2071–2100** under scenariot RCP8.5 (ensemble av 32 klimatmodeller). Artikeln varnar för att framtidskartan inte ska likställas med biom. Kartorna är i WGS 84, och passar därför den ekvirektangulära canvasen. 0,5°- eller 0,083°-versionen räcker för en jordglob.

**Begränsningar som DasKrokodil behöver känna till:**
- *(Gäller 2018-versionen, se rättelsen överst.)* Det finns **inget historiskt klimat** i datan. Lagret kan inte följa tidsreglaget, eftersom bara "nutid" och "scenario 2071–2100" finns. Arkitekturregeln "ett år styr allt" (CLAUDE.md, punkt 3) måste därför tolkas för ett lager som inte beror på året. Det är ett beslut för DasKrokodil.
- Framtidskartan är en prognos. Om den visas ska den märkas som scenario, inte som fakta.
- Klimatzoner för äldre tider (till exempel för Jordens historia) ingår inte och har inte undersökts här.

## #8 Naturresurser

### Odlingsmark och bete över tid: HYDE 3.2

**Källa:** Klein Goldewijk, C.G.M. (2017). *Anthropogenic land-use estimates for the Holocene; HYDE 3.2*. DANS Data Station Archaeology, [doi:10.17026/DANS-25G-GEZ3](https://doi.org/10.17026/DANS-25G-GEZ3), version 2.0. Artikel: *Earth System Science Data* 9:927, [doi:10.5194/essd-9-927-2017](https://doi.org/10.5194/essd-9-927-2017).

| Vad jag öppnade | Resultat |
|---|---|
| DANS-posten | Licens/Data Use Agreement: **CC0-1.0**, med uppmaning att citera. Nyckelord: historisk befolkning, markanvändning, åkermark, bete |
| Crossrefs post för artikeln | Licens **CC BY 3.0**. Datan har alltså en friare licens än artikeln. Citera enligt den strängare (CC BY), som vi gjorde för Paleobiology Database (#1510) |

**Vad datan visar:** modellerade uppskattningar av odlad mark, bete och befolkning. Tidssteg enligt DANS-posten: 10 000 f.Kr.–1 e.Kr. var 1 000:e år, 1–1700 var 100:e år, 1700–2000 var 10:e år och 2000–2015 varje år. "Lower" och "Upper"-scenarier finns bara på förfrågan per e-post till författaren.

**Passar:** ja, bättre än något annat i den här sökningen, eftersom det **följer tidsreglaget** och passar projektets "samtidighet". **Men** äldre tidssteg är grova modellerade uppskattningar. De måste märkas som uppskattning, med osäkerheten öppen (källpolicyn, punkt 6). **Praktiskt:** uppackad är datamängden **77,8 GB** (enligt DANS-posten). Den måste bearbetas av skript till ett grovt rutnät i förväg, som #1515 gör för kartskivorna. Datan hämtades inte.

**Inte undersökt:** om en nyare HYDE-version (till exempel 3.3) finns och vilken licens den i så fall har.

### Mineralfyndigheter: USGS Mineral Resources Data System (MRDS)

| Vad jag öppnade | Resultat |
|---|---|
| mrdata.usgs.gov/mrds/ | Samling rapporter om metalliska och icke-metalliska fyndigheter i världen (namn, plats, råvara, geologi). **"As of 2011, USGS has ceased systematic updates to MRDS."** Utanför USA är MRDS ändå den bästa samling USGS har. Poster graderade A–E efter hur mycket information de har |
| USGS "Copyrights and Credits" | "USGS-authored or produced data and information are considered to be in the **U.S. Public Domain**", men inte alla bilder och illustrationer på sajten |

**Passar:** som en **statisk** punktkarta över kända fyndigheter, inte som aktuella reserver och inte över tid. Själva datafilen och dess egen licensruta hämtades inte, bara sidan och USGS allmänna villkor.

### Olja, gas och kol: ingen verifierad licens

- **Global Energy Monitor** (sidorna för olje- och gasfält och kolgruvor öppnades, svarade 200). **Ingen licens syntes** på de sidor jag fick tillbaka (nedladdningsformuläret laddas med JavaScript), och sidorna `terms-of-use` och `frequently-asked-questions` finns inte. **Licensen är alltså inte verifierad och datan får inte användas.**
- **ESA WorldCover** (för markanvändning): `worldcover2021.esa.int` svarade inte (kod 000) och är **inte öppnad**.

## #58 Sjöfart

| Källa | Vad jag öppnade | Utfall |
|---|---|---|
| **IMF PortWatch** (portwatch.imf.org) | Sajten är en JavaScript-app. Dess dataposter i ArcGIS pekar på [IMF Copyright and Usage](https://www.imf.org/en/About/copyright-and-terms) | **Uteslutet.** IMF:s villkor tillåter "free non-systematic downloading and/or printing of Content for personal, noncommercial usage only … without any right to resell, redistribute, compile, or create derivative works". Det är inte förenligt med CC BY 4.0. Får bara länkas |
| **NOAA/BOEM Marine Cadastre**, AIS Vessel Transit Counts och AIS Broadcast Points | Beskrivningen på NOAA:s Digital Coast: täckning "National", 2009 till 2026, CSV, GeoPackage och GeoTIFF, från Kustbevakningens AIS | **Licens ej verifierad:** ingen licens står på den öppnade sidan, och `marinecadastre.gov` är en JavaScript-sida utan text. Uppslaget i `catalog.data.gov` svarade 404. Täckningen är dessutom USA |
| **Global Fishing Watch** | API-sidan | **Ej verifierad.** Kräver konto, API-nyckel och godkännande av användarvillkor. Villkoren öppnades inte |
| **EMODnet** (vessel density, Europa) | Startsidan | **Ej verifierad.** Sidan "Terms of Use" svarade 403 |
| **Danska sjöfartsverket**, AIS-data | Sidan på dma.dk | **Ej verifierad.** Ingen licens i sidans text. `web.ais.dk` svarade inte |

**Historisk sjöfart:** OWTRAD och CLIWOC prövades 2026-10-30 och är inte tillåtna (se [kallor.md](../kallor.md)). `www.ciolek.com` gick inte att nå nu heller.

**Utfall:** ingen källa med verifierad förenlig licens. #58 ligger kvar som **källa saknas**. **Närmaste steg** om DasKrokodil vill ha sjöfart: öppna NOAA/BOEM:s metadatapost för AIS Vessel Transit Counts (till exempel via ArcGIS Hub) och läs dess licens. Det gäller då bara USA:s vatten.

## #249 Historisk världskarta

**Källa:** Library of Congress, Geography and Map Division. *Universalis cosmographia secundum Ptholomaei traditionem et Americi Vespucii aliorumque lustrationes* (Waldseemüllers världskarta), [1507](https://www.loc.gov/item/2003626426/), signum G3200 1507 .W3.

| Vad jag öppnade | Resultat |
|---|---|
| LoC:s post (JSON) | "The content of the Library of Congress Geography and Map Division digitized collections is **free to use and reuse unless a Rights Advisory statement is present** that indicates otherwise." Ingen Rights Advisory finns på posten. Kreditrad: "Library of Congress, Geography and Map Division". Anteckning: bilden är en sammansättning av kartans tolv blad |
| Allmaps README (raw.githubusercontent.com/allmaps/allmaps) | Verktyget för georeferering. **Georeferensdata** som publiceras via Allmaps har licensen **CC0**. Kod och bibliotek har MIT, appar GPL-3.0. Själva värdtjänsterna styrs av "Allmaps Terms & Usage", som jag **inte läste** |

**Svårigheten (ej en licensfråga):** en världskarta från 1507 är inte ritad i en modern projektion, så den kan inte läggas på globen med några få punkter utan att kustlinjerna avviker. Georeferering kräver många kontrollpunkter och ger en uppskattning. Bilden måste därför märkas tydligt ("hur man såg på världen 1507, inte en exakt karta"), som beslutet om bildlager kräver. **Inte undersökt:** om någon georeferering av just den här kartan redan finns hos Allmaps. Deras API svarade 403 på uppslaget, och det kan bero på att jag saknade nyckel eller på att posten saknas. **Commons** svarade 429 under hela passet, så Commons kartor är inte undersökta.

**Obs:** David Rumsey Map Collection, som issuet nämner som inspiration, är **inte undersökt**. Sidan `davidrumsey.com/rights` gav 404, och inga villkor är lästa. Den får inte användas förrän en licens har setts på källsidan.

## #2544 Urfolksområden i USA

### Census TIGER/Line, American Indian/Alaska Native/Native Hawaiian Areas (AIANNH)

**Källa:** U.S. Census Bureau, TIGER/Line Shapefiles 2024, [`tl_2024_us_aiannh.zip`](https://www2.census.gov/geo/tiger/TIGER2024/AIANNH/) (9,1 MB, 864 poster, metadata daterad 2025-06-02). Census sidan säger att nyare filer finns (2026, utgivna 2026-10-14). Jag öppnade 2024-filen, så en nyare version bör kontrolleras om den används.

| Vad jag öppnade | Resultat |
|---|---|
| Filens egen metadata (ISO-XML, `useConstraints`) | "The TIGER/Line Shapefile products are **not copyrighted** however TIGER/Line and Census TIGER are registered trademarks of the U.S. Census Bureau. These products are **free to use** in a product or publication, however **acknowledgement must be given to the U.S. Census Bureau** as the source." Åtkomstvillkor: "None" |
| Samma metadata, om vad gränserna är | "The boundary information in the TIGER/Line Shapefiles are **for statistical data collection and tabulation purposes only**; their depiction and designation for statistical purposes **does not constitute a determination of jurisdictional authority or rights of ownership or entitlement and they are not legal land descriptions**." |
| Attributkatalogen | Poster är **nuvarande** ("Current ..."). Typerna: federalt erkända reservat och off-reservation trust land, delstatligt erkända reservat, Hawaiian home lands (HHL), **statistiska** områden (Alaska Native village statistical areas, Oklahoma tribal statistical areas, tribal designated och state designated statistical areas) och gemensamma användningsområden. `FUNCSTAT` skiljer "Active federally recognized entity", "Nonfunctioning legal entity" och "Statistical entity" |

**Licensen räcker, men innehållet svarar inte på frågan i issuet.** Filen visar **dagens** reservat och statistiska områden, inte historiska territorier, avtalsområden eller nationernas egna anspråk. Exempel ur filen: *Navajo Nation* finns som reservat (federalt erkänt), men *Cherokee* i Oklahoma finns som **statistiskt** område (typen Oklahoma tribal statistical area), inte som en rättslig gräns. Att rita sådana områden på ett landskort kan därför ge fel intryck av suveränitet. Det måste förklaras öppet på kortet (källpolicyn, punkt 4 och 6), och frågor om omtvistade områden avgörs inte av en agent.

**Kvar från issuets punkt 3 (hur det visas):** som `area`-lager eller som ny platstyp (ändrar datamodellen och kräver DasKrokodils ok). Det avgörs inte här.

### Native Land Digital: uteslutet som data

| Vad jag öppnade | Resultat |
|---|---|
| native-land.ca/about/faq | "You may print or use our maps for **educational, research, or non-commercial purposes** as long as you [give attribution and a link] … **Do not use our maps for monetary gain or commercial purposes.**" |
| Startsidan och API-dokumentationen | "NLD maps are not official sources." Kartan "does not represent or intend to represent official or legal boundaries". API:t kräver konto och API-nyckel |

**Utfall:** de icke-kommersiella villkoren är inte förenliga med CC BY 4.0 (beslut 2026-10-29). **Bara länkad källa**, ingen data kopieras. Organisationens egna villkor för "Data Sovereignty" öppnades inte.

### Nationernas egna källor (issuets punkt 2)

- **Cherokee Nation** (cherokee.org) och **Haudenosaunee Confederacy** (haudenosauneeconfederacy.com): startsidorna gick att öppna. **Jag hittade ingen nedladdningsbar gränsdata eller licens** på de sidor jag läste, och jag gick inte djupare.
- **Navajo Nation** (navajo-nsn.gov): svarade inte (kod 000), **ej öppnad**.
- **Kanada, Australien och Aotearoa:** inte undersökta här. De är samma fråga och skulle behöva en egen sökning.

## #2345 Krig och konflikter i Oceanien före 1500

**Tidigare utfall (öppnat 2026-11-27, från issuet):** Wikidata ger **0** daterade strider före 1500 i Oceanien. Jag körde inte om det i dag eftersom Wikidata är begränsat just nu.

**Sökning i Europe PMC (öppen litteratur, endast poster med CC-licens, 2026-11-30):** åtta frågor om krig, befästningar och våld i Polynesien, Hawaii, Rapa Nui, Aotearoa, Fiji, Tonga, Samoa, Vanuatu, Melanesien, Mikronesien och Australien, kombinerade med arkeologi, radiokol och skelettfynd. **Ingen träff beskriver en daterad strid eller ett daterat krig före 1500 i Oceanien.** Träffarna handlar i stället om bosättning och samhällsutveckling. Närmast kom *Collective action problems led to the cultural transformation of Sāmoa 800 years ago* (PMC11189243, CC BY): stenmurar byggda för cirka 900–600 år sedan i Falefa-dalen, tolkade som svar på ojämn jordbruksmark, **inte** som krigsbefästningar. De sista frågorna (aboriginsk konst och skelettfynd) gav mest brus. Sökningarna var breda, så de bevisar inte att uppgifter saknas, bara att jag inte hittade dem här.

**Kandidater i Wikipedia (sekundärkälla, öppnad 2026-11-30):** sidan *Tuʻi Tonga Empire* återger muntliga traditioner:
- "In the **13th or 14th centuries**, the Samoans had expelled the Tongans from their lands after Tuʻi Tonga Talakaifaiki was defeated in battle by the brothers Tuna, Fata, and Sa[…]" (meningen klipptes av i min utskrift).
- Muntlig tradition från Niutao: tongansk invasion och nederlag på revet **på 1400-talet**, med ytterligare försök under 1500-talet. Och tonganska invasioner av Wallis och Futuna på 1400- och 1500-talen.

Det är **muntliga traditioner med osäker datering**, inte dateringar från arkeologi. Wikipedia svarade därefter med 429, så jag kunde inte öppna fotnoterna eller sidans revisionsnummer. **Jag har inte öppnat någon primärkälla.** Inget är därför `source-checked`, och datumen får inte skrivas in som exakta.

**Utfall:** svaret på issuets fråga är "troligen en källgräns". Jag föreslår att det skrivs i täckningsrapporten och i "Om urvalet", och att en riktad litteratursökning (till exempel de forskningsöversikter issuet nämner) görs i ett eget issue om DasKrokodil vill ha två eller tre händelser. De skulle bli `source-checked` först när någon har öppnat forskningen bakom de muntliga traditionerna, märkas "cirka" och "muntlig tradition", och inte höja Oceaniens krigsandel utan källa.

## Inte öppnat eller ej verifierat (samlat)

- Global Energy Monitor: licens syntes inte på de öppnade sidorna.
- ESA WorldCover, Navajo Nation, ciolek.com, web.ais.dk och EMODnet:s villkor: nåddes inte (kod 000 eller 403).
- NOAA/BOEM Marine Cadastre, Global Fishing Watch, danska sjöfartsverket: licens inte läst.
- David Rumsey, Wikimedia Commons (429) och Allmaps värdtjänsters villkor: inte läst.
- Wikipedia: fotnoter och revisionsnummer inte läst (429).
- HYDE: nyare version än 3.2 inte undersökt. Själva datafilerna och USGS MRDS:s datafiler hämtades inte.
- Kanada, Australien och Aotearoa för urfolksområden, och paleoklimat för Jordens historia.

## Förslag till DasKrokodil

1. **#55:** bygg klimatzonerna som ett **nutidslager** i version 9 med Beck-kartorna (0,5° eller 0,083°). Besluta först hur ett lager som inte följer tidsreglaget ska märkas och placeras.
2. **#8:** bygg **odlingsmark och bete över tid** ur HYDE 3.2 (CC0, citera enligt CC BY) som en egen uppgift, och **mineralfyndigheter** ur USGS MRDS som ett statiskt lager i ett senare steg. Ta bort olja och gas ur issuet tills en licens är verifierad.
3. **#58:** låt det ligga kvar som "källa saknas". Vill du ha sjöfart: ge ett litet uppdrag att öppna NOAA/BOEM:s metadata och läsa licensen. Det gäller bara USA.
4. **#249:** gå vidare med LoC:s karta från 1507 som **ett** märkt exempel, när bildlager v2 (#1325) finns. Georeferering och märkning ("hur man såg på världen då") behöver en förstudie.
5. **#2544:** TIGER/Line går att använda som **nutida** lager med öppen förklaring, men det svarar inte på frågan om historiska territorier. Avgör om ett nutida lager alls är värt att bygga, och hur det visas (lager eller ny platstyp). Native Land är uteslutet som data.
6. **#2345:** skriv "källgräns" i täckningsrapporten och Om urvalet. Gör en riktad litteratursökning bara om du vill ha de två tre händelserna.
