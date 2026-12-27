# k1-grafik: Grafikkritiken (Storstädningen #4572, fas 2)

Skriven 2026-12-26. Inget i repot är ändrat, inga issues eller pull requests. Allt är mätt i en kopia av `main` (0aeb1e00) med Chromium i programvaru-GL. Rörelse och bildfrekvens går inte att bedöma här. Uppmätt = siffra ur DOM/CSS/kod, sett = bild, gissat = ingen (inget är gissat).

## Helhetsutslag

Grafiken är tekniskt ren (inga verkliga kontrastbrott i den mätbara delen, enhetlig UI-ikonsprite, tre typsnittsfamiljer) men spretar i formspråket: faktarutan har 16 skinn med bland annat en randig luftpostram, två ytspråk (ljus/mörk) utan regel, över hälften av texten är 12 px IBM Plex Mono, 75-78 olika knappar, 32 hörnradier, 127 färgvariabler, fem olika kartstilar och bildstilar från arkivfoto till AI-genererad fantasyillustration. Leksaksutseende finns mest i slagfältsanimationerna (miniatyrkrigsspel), kortskinnen, klusterringarna och Börja här-bubblan; 3D-figurerna syns knappt. Tyngdpunkten ligger i att det finns för många sätt att göra samma sak, inte i att något är fult.

## De tre värsta

- k1-grafik-001: Faktarutan byter utseende per tidsålder: minst sex olika kortskinn och en randig luftpostram
- k1-grafik-002: IBM Plex Mono står för över hälften av all synlig text, även löpande brödtext, i 12 px
- k1-grafik-003: Två ytspråk utan regel: pergamentkort och mörka kort blandas i samma flöde

## Siffror (uppmätta)

| Mått | Mobil 400x800 | Dator 1280x800 | Projektor 1920x1080 |
|---|---|---|---|
| Text-noder (19 vyer sammanlagt; projektor 4 vyer) | 1 082 | 1 390 | 319 |
| Renderade textstorlekar (olika) | 14 | 19 | 18 |
| Andel 12 px | 67 % | 57 % (799/1 390) | 18 % (56/319) |
| Andel under 14 px | 73 % | 67 % | 28 % (14 px eller mindre) |
| IBM Plex Mono / Instrument Sans / IM Fell | 673 / 345 / 64 | 794 / 475 / 121 | ej räknat |
| Olika textfärger / bakgrunder / hörnradier | 19 / 34 / 12 | 21 / 33 / 11 | ej räknat |
| Olika knappstilar (12 vyer) | 75 | 78 | ej räknat |
| Kontrastbrott AA i mätbar del | 0 verkliga (17 träffar, alla deaktiverade/dekorativa av 430 mätbara noder) | 0 verkliga (16 av 609) | 0 verkliga (1 träff av 319 undersökt som dekorativ, ej verifierad) |
| Text på osäker bakgrund (ej bedömd) | 652 | 781 | ej räknat |

Statiskt i `css/style.css` (579 KB): 75 font-size-deklarationer (19 px-värden 12–54), 32 border-radius-varianter, 127 färgvariabler med hex, 234 hex-literaler, 45 rgb(a), 56 box-shadow, 24 @keyframes, 16 `frame-*`-klasser (faktarutans skinn).

Kategorifärgerna (15): kontrast mot natt 5,1–13,4, mot pergament 1,06–2,78, mot land 1,02–1,81. Närmaste par ΔE76: vetenskap/klimat 15,6, ekonomi/hälsa 18,1, natur/ekonomi 21,2, civilisationer/sport 22,3, kultur/barn 23,2, krig/sport 25,0.

Räknarna för mobil och dator är summor över 19 vyer (samma text kan förekomma i flera vyer): de säger fördelning, inte antal unika element.

## Rangordnade fynd

### k1-grafik-001 [allvar 1, sett] Faktarutan byter utseende per tidsålder: minst sex olika kortskinn och en randig luftpostram

Område: Faktaruta / kort

Samma komponent (faktarutan) har 16 CSS-klasser frame-* (frame-forntid, -egypten, -antik, -medeltid, -renassans, -barock, -1800-tal, -rymdalder, -affisch, -akan, -yoruba, -kina-brons med flera) och färgpaletter per skinn (--clay, --papyrus, --tile-*, --vellum, --engraving, --oil, --newsprint, --deco-*, 127 färgvariabler totalt). I åtta provade år syns: krämfärgat pergament (1066, 1500, 2011), svart "sten" med guldram (1789 Bastiljen, Stonehenge), marinblått med guldram (1929 Monaco), marinblått med turkos ram (1969), och för 451 f.Kr. en röd-vit-blå randig luftpostram (Sokrates) som ser ut som ett pappersbrev, inte som en källa. Tre olika brödtextfärger och två rubrikfärger (röd mono mot ljus, vit mot mörk) följer med. Besökaren får tolka varje kort på nytt och korten ser inte ut att höra till samma verk. Det är det tydligaste sprickan i formspråket och det värsta leksaksintrycket i appens huvudyta.

Förslag: Ett enda kort (en pergamentyta eller en mörk, inte båda). Tidsåldern uttrycks som en liten tonad remsa eller ett årtalsmärke, inte som ny ram. Ta bort alla frame-klasser och tidsåldersskinnen.

Tar bort (två eller fler): de 16 frame-*-klasserna och deras paletter (clay, papyrus, tile, vellum, engraving, oil, newsprint, deco); den randiga luftpostramen och guldramarna

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-faktaruta-skinn-eror.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-tur-lindisfarne.png

### k1-grafik-002 [allvar 1, uppmätt] IBM Plex Mono står för över hälften av all synlig text, även löpande brödtext, i 12 px

Område: Typografi och hierarki

UPPMÄTT i DOM (text-noder i 19 vyer, 400 px: 1 082 träffar, 1 280 px: 1 390): IBM Plex Mono 673/1 082 (62 %) på mobil och 794/1 390 (57 %) på dator, Instrument Sans 345 respektive 475, IM Fell English 64 respektive 121. Mono används inte bara för årtal och metadata (som CLAUDE.md anger) utan också för förklarande löptext: temakortets "Det här ingår: 39 händelser. Lagren Händelser slogs på så att temat syns.", Samtidigt-listans metarader, faktarutans platsrad (röd mono), "Vi hoppade från 1325 till 1971 f.Kr.", sökgruppernas rubriker och hela legenden "Tecken ● händelse ◆ Visste du?". Resultatet är att brödtext och etikett inte går att skilja åt på hierarkin, och att tät 12-pixels mono över hela gränssnittet läser som en terminal, inte som ett observatorium med Fell-rubriker.

Förslag: Mono bara för siffror (år, räknare). All löptext och alla etiketter i Instrument Sans, rubriker i Fell. Då försvinner en av tre familjer ur tre fjärdedelar av ytorna.

Tar bort (två eller fler): IBM Plex Mono för löptext och metarader; versaletiketter i mono (tecken-rad, grupprubriker)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-temakort.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-analys.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json

### k1-grafik-003 [allvar 2, sett] Två ytspråk utan regel: pergamentkort och mörka kort blandas i samma flöde

Område: Ytor, kort och paneler

Faktarutan, Rike-kortet och Visste du?-kortet är ljust pergament; temakortet, krigsfokusets bakgrundskort, Samtidigt-panelen, Lager, Teman, Sök, Hjälp och menyerna är mörka; Om källorna är ett helskärmsark med egen ton. Krigsfokusets kort (Sexdagarskriget) är mörkt med orange ram, medan Rike-kortet för Rom (samma slags fokus) är ljust. Två kort kan ligga ovanpå varandra (faktaruta över turkort) i olika ytspråk. Ingen regel säger varför ett kort är ljust eller mörkt; det följer av vem som byggde det.

Förslag: Välj en regel: allt läsbart innehåll (kort) på en ljus yta, allt styrande (menyer, paneler) på mörk, och håll den. Eller allt mörkt. Dokumentera i tokens, inte i enskilda klasser.

Tar bort (två eller fler): ett av de två korttyperna (pergament eller mörk) för innehållskort; de separata rubrik- och metaradsstilarna per korttyp

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-krig-i-fokus.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-rike.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-temakort.png

### k1-grafik-004 [allvar 2, uppmätt] Två tredjedelar av all text är 12 px och tre fjärdedelar är under 14 px på mobil

Område: Typografi / läsbarhet

UPPMÄTT (19 vyer × mobil 400x800): av 1 082 synliga text-noder är 725 (67 %) 12,0 px och 785 (73 %) under 14 px; 14 olika renderade storlekar (9,5; 12; 12,5; 13; 13,5; 14; 16; 17; 18; 19; 20; 22; 24; 28 px). Dator 1280: 935 av 1 390 (67 %) under 14 px, 19 storlekar upp till 76 px (årtalet). Projektor 1920x1080 (4 vyer): 89 av 319 (28 %) är 14 px eller mindre och brödtexten är 15 px; 12 px-etiketter blir 15 px. Typskalan i :root är "fem steg" (--fs-1..5 = 12/14/16/20/28 px) men CSS-filen har 75 olika font-size-deklarationer (19 olika px-värden mellan 12 och 54 px) och calc(Npx * var(--ui-scale)) i varianter. 12 px "bara för korta versaletiketter" (kommentaren i style.css) stämmer inte mot mätningen. Golvet "läsbar text" är därmed formellt hållet (inget under 12 px utom en 9,5-pixels kapitelrubrik) men det hålls med marginalen noll.

Förslag: En skala med fyra steg (14, 16, 20, 32) för all text; inga 12 px utom versaletiketter under 10 tecken. På projektor ska grundstorleken vara 18 px (duk-läget som standardval vid bredd över 1600 px).

Tar bort (två eller fler): alla storlekar utom skalans fyra steg; calc(Npx * var(--ui-scale))-varianterna

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-analys.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-projektor.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-knappar.json

### k1-grafik-005 [allvar 2, sett] Text ligger ovanpå text: tidsaxelns etikett över teckenraden, och två rutor som täcker varandra i övre vänstra hörnet

Område: Layout / luft

(a) Produktionsbygget: på mobil i temafokus ligger axeletiketten "1000 f.Kr." över förklaringsraden "Tecken ● händelse ◆ Visste du? | resa" så att "händelse" delvis täcks (inzoomad bild visar överlappet). (b) Dev-bygget med provläge: "Provläge: väsen Stäng av / Visa listan över Väsen" ligger under rutan "Länder och landskap här / Följ Tyskland" så att båda raderna skymtar genom varandra (mobil 400 px, och på dator under ett figurprov med "Figurerna är illustrationer…"). (c) Animationsprovet: "Följ Israel"-knappen ligger över "Visa tid och plats: 1187"-knappen. (a) är SETT i produktionsvyn; (b) och (c) bara med provläge och är därför mindre allvarliga, men visar att nya ytor placeras utan gemensamt rutsystem.

Förslag: Låt tidsaxelns etiketter och teckenraden dela en rad: teckenraden bort från axeln (till Hjälp). Alla flytande rutor i övre vänstra hörnet byggs i en kolumn med fast ordning.

Tar bort (två eller fler): teckenraden ("Tecken ● händelse ◆ …") under tidsaxeln; provnotisen som egen flytande ruta

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-tidslinje-krock-och-arsiffra.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-vasen-text-krock.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-figur-text-krock.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-animation-dator-bildserie.png

### k1-grafik-006 [allvar 2, uppmätt] 15 kategorifärger är för många för att skiljas åt: sex par ligger under ΔE 26 och alla försvinner mot pergament

Område: Färg / kategorier

UPPMÄTT ur CATEGORIES i js/model.js: kontrast mot --night #0b1219 är 5,1–13,4:1 (alla klarar 4,5:1), men mot pergamentkortets #ecdfc2 bara 1,06–2,78:1 och mot landet #c8b48a 1,02–1,81:1, så färgen kan inte bära information på någon ljus yta (faktarutan skriver kategorin som text). Närmaste par (CIE ΔE76): vetenskap/klimat 15,6, ekonomi/hälsa 18,1, natur/ekonomi 21,2, civilisationer/sport 22,3, kultur/barn 23,2, krig/sport 25,0. Därför kodas varje kategori tre gånger (färg, form: cirkel/romb/triangel/kvadrat/kors/vänd triangel, och ett 20 px-piktogram) och hjälpen behöver en hel sektion ("Kategorierna") för att förklara 15 × 3 koder. Biomlagret har dessutom en egen färgblindsäker Okabe-Ito-palett (8 färger) och lagren klimatzoner, skog, odling ytterligare 11 färger: fyra paletter byggda efter olika principer.

Förslag: Högst 8 kategorier (slå ihop till exempel vetenskap+klimat+natur, ekonomi+hälsa, kultur+religion) med en gemensam palett som också täcker lagrens skalor.

Tar bort (två eller fler): sju av de femton kategorierna (via sammanslagning); den separata Okabe-Ito-paletten för bioms (använd huvudpaletten)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-katfarger.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-kategorilegend-dator.png

### k1-grafik-007 [allvar 2, uppmätt] Gränssnittets byggstenar: 75–78 olika knappar, 32 olika hörnradier, 127 färgvariabler och 56 skuggor

Område: Komponenter / tokens

UPPMÄTT i DOM (12 vyer per skärm; signatur = radie, kantbredd, bakgrund, typsnitt, storlek, höjd): 75 olika synliga knappstilar på mobil och 78 på dator. Renderade hörnradier: 8 px (277 element), 999 px (209), 1 px (187), 2 px (130), 50 % (107), 4 px (73), 10 px (55), 12 px (26), 16 px (15), 3 px, 6 px, 14 px; CSS-filen har 32 olika border-radius-deklarationer. Den enda stilfilen är 579 KB med 127 färgvariabler, 234 hex-literaler, 45 rgb(a)-uttryck, 56 olika box-shadow och 24 @keyframes. Sidhuvudets fem kontroller har fyra former: rund globknapp, en hopbyggd halvpill "Samtidigt|Händelser" med skiljelinje och räknare i egen pill, och två fristående pillar (Turer, Meny). Plus: 3 miniatyrernas bildtexter i Visste du?-kortet är en <button> utan typsnitt satt i webbläsarens Arial 13,33 px (UPPMÄTT; fjärde familjen, syns som annan sans på fotona).

Förslag: Sex tokens: tre radier (0, 8, 999), tre knappvarianter (primär, sekundär, ikon), fyra ytfärger, två skuggor. Allt övrigt bort. Visste du?-bildtexterna får Instrument Sans.

Tar bort (två eller fler): alla radier utom 8 px och 999 px; knappstilar utöver tre

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-knappar.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-analys.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-start.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-start.png

### k1-grafik-008 [allvar 2, sett] Leksak: slagfältsanimationerna ser ut som miniatyrkrigsspel med leksakssoldater och leksaksstridsvagnar

Område: Animationer / figurer (leksaksutseende)

SETT (Cannae -216, El Alamein 1942; provläge animationer, dator 1280x800, bildserie 3/6/10/15 s): hundratals likadana grå fotsoldater i täta klumpar, små gröna träd och buskar, leksaksstridsvagnar i enhetlig gråskala på ett sandfärgat bord, tilt-shift-suddig kant runt scenen och etiketterna "Aufidus", "Minfält" som skyltar på ett spelbräde. Texten säger "Schematisk skiss", men utseendet är ett tabletop-diorama. Detta är rörelsegranskarens domän vad gäller flyt (inte bedömt här: programvaru-GL i molnet), men stillbilden räcker för att se att ämnet (ett slag med 70 000 döda) framställs som en lek. 24 av 126 animationer är slagfält; 36 filer och 4 362 rader scenkod.

Förslag: Slag visas som karta med pilar, fronter och tidsstämplar i det vanliga kartspråket (platta färgfält, inga figurer). Behåll de abstrakta scenerna (vågor, skuggor, spridning).

Tar bort (två eller fler): slagfalt-scenen och trupp/figur-koden för 24 slagfältsanimationer; tilt-shift-suddigheten och skalenliga träd/buskar

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-animation-slagfalt-diorama.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-animation-dator-bildserie.png

### k1-grafik-009 [allvar 2, sett] Kartans utseende spretar mellan minst fem lägen: glob, Platt karta, regionvy, krigs-/rikesfokus och zoomad politisk karta

Område: Karta

SETT: (1) Globen vid start: platt guldbeige land på djupblått hav, ingen relief, inga gränser; (2) Platt karta: samma färger men annan glans och egen knappkolumn (+, −, Affisch); (3) regionvy (Gotland): pergament med streckad gräns och Fell-versaler för havsnamn; (4) krigsfokus (Sexdagarskriget): ålderdomligt kartutseende med Fell-/frakturstil "Kungariket Libyen", "Förenade arabrepubliken" och rödskuggad yta; (5) rikesfokus (Rom 117): röd hatchad polygon på mörkt hav; (6) inzoomad politisk karta (provläge, 1656/793/1816): tjocka orange, turkosa och rosa konturer med vit streckad linje, ger intryck av ett grovt skolkartblock; (7) Gammal karta (fas 0-bild, kräver 40–60 s att öppna och provades därför inte själv): åldrad papperskarta med kompassros. Samma data ritas alltså i sju olika grafiska språk, och globens grundstil är den allra enklaste. Typsnittsstilen i kartetiketterna (Fell-versaler med ljus kant) följer inte gränssnittets Instrument Sans.

Förslag: Ett kartspråk: globens landfärg och hav oförändrade, gränser som tunn linje, fokus som tonad yta med samma färgsystem. Ta bort Gammal karta som eget läge och regionvyns avvikande pergamentbotten.

Tar bort (två eller fler): Gammal karta som eget kartläge (och dess 4 filsidor); regionvyns egna pergamentstil; tjocka konturlinjer med streckad vit linje

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-platt.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-krig-i-fokus.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-rike.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-figur-text-krock.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-platt.png

### k1-grafik-010 [allvar 3, sett] Årtalet har tre olika siffer- och typsnittsbehandlingar

Område: Typografi / årtal

Det stora årtalet i sidhuvudet är IBM Plex Mono med raka siffror (76 px på dator), men samma uppgift skrivs som "1971 f.Kr." där "1971" är Fell med gamla (oldstyle) siffror och "f.Kr." i kursiv Fell liten, och i krigsfokus som "7 jun" i mono med "1967" i 12 px Fell-oldstyle under. Faktarutans datumrad är röd mono, Visste du?-kortet har Fell-siffror, tidsaxeln mono. Siffror som hör ihop (år) möter besökaren i minst fyra former.

Förslag: Ett siffersnitt för alla år (tabulära raka siffror i en familj), epok och f.Kr./e.Kr. i samma storlek som resten av raden.

Tar bort (två eller fler): Fell-oldstyle-siffror för årtal; kursiv "f.Kr." som egen typografisk behandling

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-tidslinje-krock-och-arsiffra.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-krig-i-fokus.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-temakort.png

### k1-grafik-011 [allvar 3, uppmätt] Temalistan: 9 av 22 teman har ikon, 13 saknar

Område: Ikoner

UPPMÄTT i data/teman.json: bara 9 av 22 teman har fältet icon (Människoarter, Teknik och medicin, Språk och skrift, Byggnadsverk, Utbildning, Politisk historia med flera) medan Litteratur, Förintelsen, Personer, Kvinnors historia, Bildkonst, Filosofi, Musik, Mytologi, Seder och ritualer, Mat, Scenkonst och film, Spel och Krigare och vapen saknar. I listan (Meny > Teman) ser det ut som att ikonerna är ett slumpmässigt urval; raderna får olika vänsterkant. UI-ikonerna i spriten (26 st, 24-rutnät, linjer) är i sig enhetliga, men temaikonerna, de 15 kategoripiktogrammen i hjälpen och markörernas vita piktogram är tre ytterligare ikonfamiljer med egen linjetjocklek.

Förslag: Antingen ikon på alla teman i samma stil eller på inga. Rekommendation: inga ikoner i listan (namnet räcker), behåll bara kategoripiktogrammen.

Tar bort (två eller fler): de nio temaikonerna; en av de tre ikonfamiljerna (markörpiktogram och kategoripiktogram slås ihop)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-temakort.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-kategorilegend-dator.png

### k1-grafik-012 [allvar 3, sett] 3D-figurerna (483 former, 58 filer, 13 220 rader) syns som 20–30 px mörka siluetter inuti medaljer

Område: Figurer (leksaksutseende)

SETT i provläget figurer (9 händelser × dator 1280x800, zoom 7, plus mobil): av nio provade figurer (pyramid, mammut, terrakottaarmén, viking, legionär, jaguarkrigare, pestdoktor, zuluvapnare, vikingaskepp) syntes bara pestdoktorn som en figur (cirka 25 px hög, mörk siluett i markörens ring, ganska tillbakahållen och inte dockig) och jaguarkrigaren som vitt piktogram i medaljen; övriga syntes inte alls vid vald zoom eller ersätts av medaljen. Eftersom figurerna står i en markör och är så små bär de varken fakta eller stämning; kostnaden är 58 filer (figurer*.js) och 13 220 rader kod. Leksaksintrycket är alltså här lågt men det visuella utbytet också. Provläget är inte standard (dev-bygget), så besökaren ser det inte i dag.

Förslag: Prova figurerna bara på medaljen (ikon) eller ta bort dem. Om de behålls: bara de 30–40 viktigaste, i samma stil som medaljikonerna (platt siluett), aldrig skalade 3D-former.

Tar bort (två eller fler): figurer*.js (58 filer, 13 220 rader) utom 30 figurer; de 126 animationerna utom de abstrakta scenerna

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-figur-pestdoktor-medalj.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-figur-text-krock.png

### k1-grafik-013 [allvar 3, sett] Bildstilen spretar: arkivfoto, tuschteckning, bildbrodyr och AI-genererad fantasyillustration i guldram i samma ruta

Område: Bilder / illustrationer

SETT: Visste du?-kortet har tre ruter med olika tekniker (kartminiatyr/mynt, svartvit teckning, ett dämpat foto); faktarutan för Hastings visar Bayeuxtapeten (foto av broderi), faktarutan för Lindisfarne en ljus, mättad "illustration i stil med tidigmedeltida illuminerad handskrift" med texten "Bild: AI-genererad med ChatGPT, 29 oktober 2026 · CC BY 4.0" i guldram. Källor-sidan räknar 1 609 bilder varav 1 576 historiska och 33 illustrationer. Den AI-genererade bilden har helt annan färgmättnad, detaljnivå och kontrast än övriga och ser ut som ett spelomslag mot ett seriöst observatorium. Märkningen är hederlig och licensen anges; det handlar om stil, inte om lov.

Förslag: Bara riktiga bilder (foto, tryck, handskrift) i ett fast bildförhållande med en enda ram; inga genererade illustrationer. Platshållare utan bild får vara en grå yta med typsymbol.

Tar bort (två eller fler): de 33 illustrationerna (AI-genererade) och deras guldram; den separata ramen per bildtyp

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-tur-lindisfarne.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-start.png

### k1-grafik-014 [allvar 3, uppmätt] Globen är mindre än sidopanelerna och sitter off-center på dator; stora tomma mörka ytor

Område: Hierarki / luft

UPPMÄTT i fas 0 (läst, inte omkört): globens diameter 495 px av 800 på 1280x800 (19 % av skärmen), 668 px på 1920x1080 (17 %); SETT i egen bildvägg: panelerna (Visste du?-kortet, Samtidigt, menyer) är 400 px breda och högre än globen är bred i flera vyer; över och under globen ligger stora tomma mörka ytor medan hela informationen trängs i 400 px-kolumner till vänster och höger. På mobil är globen full bredd men skymd till 47–71 % av menyer och kort (fas 0). Appens huvudobjekt har alltså lägst visuell vikt på dator.

Förslag: Globen i mitten med minst 80 % av höjden på dator; paneler överlagrade som skikt i kanten, inte som kolumner.

Tar bort (två eller fler): den fasta kolumnbredden --panel-w 400 px; Visste du?-kortet som permanent kort på dator

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-start.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-projektor-start.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-start.png

### k1-grafik-015 [allvar 3, sett] Klusterringarna ser ut som spelmarker: flerfärgade donuter med svart sifferskiva och mässingsring

Område: Markörer (leksaksutseende)

SETT (1066 mobil och dator, 68 händelser): kluster ritas som en ring i upp till fyra kategorifärger (orange, rosa, lila, blått) med svart skiva och siffra (2, 3, 4, 5, 10), med en mässings- och en färgring ovanpå samt halos för "pågående". Ingen annan beröringsyta i appen har fyra ringar. Tillsammans med en romb-/pärlrad på tidslinjen (cirka 97 rombmarkörer på dator vid start enligt fas 0) ger det intryck av ett spelbräde. Siffran läses (stor), men ringens betydelse (kategorimix) kräver förklaring i Hjälp.

Förslag: En enfärgad klusterskiva med bara siffra; kategorimix visas i panelen, inte i ringen.

Tar bort (två eller fler): de flerfärgade klusterringarna; rombmarkörerna för Visste du? på tidslinjen (visas i panelen)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-faktaruta-skinn-eror.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-tur-lindisfarne.png

### k1-grafik-016 [allvar 3, sett] "Börja här!"-pratbubblan: gul talbubbla med pil över globen första gången

Område: Introduktion (leksaksutseende)

SETT (mobil start 400x800, dator): en mässingsgul pratbubbla med pil, "Börja här! Tryck på kortet nedanför. Kom igång" och ett stängkryss, täcker cirka 12 % av höjden precis ovanför Visste du?-kortet på mobil, och står som sticker på dator. Tonen (färg och form) liknar en spelapps tutorial och bryter mot det mörka observatorietemat. Bubblan är dessutom en tredje accentyta bredvid aktiva knappar (mässing) och Visste du?-kortet.

Förslag: Ta bort bubblan; ett enda diskret "Kom igång" i Meny och ett tomt-läge-förslag i Visste du?-kortet.

Tar bort (två eller fler): Börja här-bubblan; Kom igång-länken i bubblan (finns i Meny)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-start.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-start.png

### k1-grafik-017 [allvar 3, sett] Hjälpen och ikonerna: kategorilegenden kräver 45 symboler för att läsa kartan

Område: Legend / hjälp

SETT: Hjälp > "Markörer, klungor och religioner" och "Kategorierna" förklarar medaljen (mässingsring), streckad båge (osäker uppgift), klusterringen, 15 kategorier med färgad form + piktogram, och länken "Vad betyder symbolerna?" öppnar ytterligare en lista. 15 kategorier × (färg + form + piktogram) = 45 grafiska koder, plus religioner och rikens teckenförklaringar. Legenden är rörig för den som bara vill veta vad en prick betyder.

Förslag: Högst 8 symboler: en form per kategori, ingen separat färg + piktogram.

Tar bort (två eller fler): piktogrammen i kategorierna (behåll färg eller form); sektionen "Kategorierna" i Hjälp

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-kategorilegend-dator.png

### k1-grafik-018 [allvar 4, sett] Systemets egna kontroller i Källor och Samtidigt: ostylad <select> och kryssruta

Område: Formulär / kontroller

SETT: "Kategorier: alla 15" i Samtidigt-panelen och "Status: Alla" i Om källorna är webbläsarens egna <select> med systempil och systemfärg, och "show-drafts" är en systemkryssruta (Arial 13,33 px, UPPMÄTT), medan övriga kontroller är egna pillar. På mobil och dator ser kontrollerna olika ut och byter utseende per webbläsare.

Förslag: Egen filterrad med pillar (som i Sök) eller en enda stil för alla val.

Tar bort (två eller fler): <select>-fälten; systemkryssrutan

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json

### k1-grafik-019 [allvar 4, uppmätt] Aktiva och inaktiva lägen: avstängda knappar ser trasiga ut och en pill får oläsbar text

Område: Tillstånd / kontrast

UPPMÄTT: under en pågående tur (och Resa) är tidsstegknapparna −100…+100 (12 px) #5e605d på #121c26 = 2,72:1 och "Händelser"-ordet i den fyllda pillen #a9a08c på #d6b06a = 1,27:1 (båda deaktiverade, alltså undantagna ur WCAG men visuellt oläsliga); plattkartans "−" 3,35:1. Kontrollerat i DOM: stegknapparna är disabled=true med opacity 0,35, Samtidigt och Händelser har aria-disabled=true under turen, plattkartans zoom-ut har aria-disabled=true med opacity 0,42. Samtliga kontrastträffar (17 mobil, 16 dator; 5 respektive 4 unika element utöver dekorativa "·") är alltså deaktiverade eller dekorativa kontroller. Inget är fel i princip, men Händelser-pillen ser mer trasig ut än avstängd.

Förslag: Deaktiverat = tydligt grått utan mässingsfyllning. Ingen pill ska behålla fyllning i deaktiverat läge.

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-tur-lindisfarne.png

### k1-grafik-020 [allvar 4, sett] Lager-arket på mobil: stängknappen ligger över texten när listan rullats

Område: Mobil / Lager

SETT (mobil 400x800, Meny > Visa > Lager > Fler val, rullad till botten): rundens "×" ligger ovanpå raden "ett kort sken på kartan vid vissa händelser, som" så att ordet "som" täcks. Arket är ett undre ark med fast stängknapp i ena hörnet; texten har ingen marginal för den.

Förslag: Stängknappen i en fast sidhuvudsrad som innehållet rullar under, inte ovanpå.

Tar bort (två eller fler): den flytande stängknappen i rullade ark; Fler val-nivån (en lista räcker)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-lager-fler-stang-over-text.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-lager.png

### k1-grafik-021 [allvar 4, uppmätt] Projektorn: gränssnittet skalas bara till 15 px brödtext vid 1920x1080 och globen blir 17 % av skärmen

Område: Projektor (1920x1080)

UPPMÄTT (4 vyer, 319 text-noder): 28 % av texterna är 14 px eller mindre; brödtext 15 px (slutsats: 12 px × skalfaktor 1,25 enligt kommentaren i :root), etiketter 12–13 px, årtalet 95 px. Det finns ett eget duk-läge (v=duk) för klassrum men det är inte standard vid bred skärm. På en projektor ser menyer och paneler (400 px × skalfaktor) små ut mot den stora tomma natthimlen (se bildväggen).

Förslag: Duk-skalan som standard från 1600 px bredd (grundstorlek 18 px).

Tar bort (två eller fler): ui-scale-stegen 1,25 och 1,5 (ersätts av duk-skalan)

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-projektor-start.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-projektor.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-projektor.png

### k1-grafik-022 [allvar 5, uppmätt] Kontrast: inga verkliga WCAG-brott i den mätbara delen, men 60 % av texten ligger på osäker bakgrund

Område: Kontrast (mätning)

UPPMÄTT (19 vyer, mobil 1 082 och dator 1 390 text-noder; kontrast beräknad mot sammanblandade bakgrunder uppåt i DOM): 0 verkliga brott av AA-kravet (4,5:1 / 3:1 stor text) bland de 430 (mobil) respektive 609 (dator) noder vars bakgrund var ogenomskinlig. Träffarna (17/16) är deaktiverade knappar och ett dekorativt "·". 652 (mobil) och 781 (dator) noder ligger på halvtransparent eller bildbakgrund (text över glob eller karta, gradienter) och kunde inte beräknas i DOM: ej bedömt. De viktigaste färgparen är hög kontrast: #ecdfc2 på #121c26 (cirka 13:1), #a9a08c på #121c26 (cirka 7:1), #d6b06a på #0b1219 (cirka 9:1). Golvet "läsbar text" hålls alltså, men inte med stor marginal i storlek (se k1-grafik-004).

Förslag: Inget att rätta för kontrast. Håll nuvarande färgpar vid en omdesign och mät om.

Bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-analys.json

## Leksaksutseende, sammanfattat

1. Slagfältsanimationerna (24 av 126 animationer): miniatyrkrigsspel, grå leksakssoldater och stridsvagnar, tilt-shift (k1-grafik-008). Värst.
2. Faktarutans skinn, särskilt luftpostramen och guldramarna (k1-grafik-001).
3. Klusterringarna som spelmarker och "Börja här!"-bubblan (k1-grafik-015, -016).
4. AI-genererade illustrationer i guldram bland arkivfoton (k1-grafik-013).
5. 3D-figurerna: sedda bara som 25 px-siluetter, inte dockiga men heller inte bärande (k1-grafik-012). Rörelsen hos figurer och animationer är inte bedömd.

## Täckning

- Start (mobil 400x800, dator 1280x800, projektor 1920x1080): sidhuvud, årtal, kontroller, Visste du?-kort, tidslinje, Börja här-bubbla, globens komposition (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-mobil.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-projektor.png)
- Meny öppen (3 storlekar): gruppindelning, ikoner, knappformer (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png)
- Lager (3 storlekar + Fler val mobil): vychips, kategorilista, stängknapp (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-lager.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-lager-fler-stang-over-text.png)
- Teman och temakort (3 storlekar): lista, ikoner (9/22), kortets typografi (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-temakort.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-temakort.png)
- Tur (Resor/Mammuten på alla tre storlekar; vanlig tur Vikingatiden på alla tre): turlista, turkort, deaktiverade tillstånd (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-tur-lindisfarne.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png)
- Faktaruta (8 årtal, mobil; Hastings/Lindisfarne dator): kortskinn, bildstil, rubriker, platsrad (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-faktaruta-skinn-eror.png)
- Samtidigt (3 storlekar): panel, flikar, select, metarader (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png)
- Visste du? (mobil, dator, projektor): bildrad, bildtexter (Arial), Fell-text (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-start.png)
- Sök, Källor, Hjälp (3 storlekar): fält, grupper, select, legend (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-kategorilegend-dator.png)
- Platt karta (3 storlekar): kartstil, knappkolumn (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-platt.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-platt.png)
- Regionvy (Gotland, 3 storlekar): pergamentstil, kartetiketter (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-bildvagg-dator.png)
- Krig i fokus (Sexdagarskriget, 3 storlekar): kort, kartstil, årtalsformat (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-krig-i-fokus.png)
- Rike (Rom 117, 3 storlekar): kort, rödskuggad yta (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-rike.png)
- Kategorifärger (15): kontrast mot natt, pergament, land; ΔE-par (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-katfarger.json)
- Typografi, storlekar, färger, radier, knappar (DOM): 19 vyer mobil+dator, 4 vyer projektor; 12 vyer knappar (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-analys.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-projektor.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-knappar.json)
- Kontrast (WCAG): text-noder med säker bakgrund (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-mobil.json, (arbetsmapp, ej incheckad) bevis/k1-grafik-audit-dator.json)
- Slagfältsanimationer (Cannae, El Alamein; dator): stillbilder i diorama-utseende (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-animation-slagfalt-diorama.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-animation-dator-bildserie.png)
- 3D-figurer (9 händelser dator, 2 mobil, provläge): synlighet och utseende (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-figur-pestdoktor-medalj.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-figur-text-krock.png)
- Väsen, Medaljer (provlägen, mobil): kartstil, textkrock (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-mobil-vasen-text-krock.png)
- Ikoner (UI-sprite 26 st; tema- och kategoriikoner): enhetlighet, täckning (bevis: (arbetsmapp, ej incheckad) bevis/k1-grafik-kategorilegend-dator.png, (arbetsmapp, ej incheckad) bevis/k1-grafik-dator-temakort.png)
- Gammal karta: endast fas 0-bild (egen körning hänger i 40-60 s, F-01) (bevis: (arbetsmapp fas 0, ej incheckad) bevis/m1-mobil-start-m-karta-gammal.png)

## Prövat

- 19 vyer × 3 skärmar (mobil 400x800 med touch, dator 1280x800, projektor 1920x1080): start, Meny, Lager, Lager Fler val, Teman, temakort, tur (lista och startad: Mammuten och pyramiden, Vikingatiden), faktaruta, Samtidigt, Visste du?, Sök, Källor, Hjälp, Platt karta, krig i fokus, rike, regionvy
- Typsnitt, storlekar, vikter, färger, bakgrunder, radier och knappsignaturer mätta i DOM (getComputedStyle) i 19 vyer på mobil och dator, 4 på projektor
- WCAG-kontrast beräknad för varje text-nod med ogenomskinlig bakgrund
- CSS-filen räknad statiskt: font-size-deklarationer, border-radius, hex, rgb(a), box-shadow, frame-klasser
- Kategorifärgernas kontrast mot fyra ytor och parvis ΔE76
- Faktarutan i åtta årtal (-2600, -450, 1066, 1500, 1789, 1929, 1969, 2011) på mobil
- Provlägen via en route-ersättning av js/prova-bygge.js (bara i webbläsarsessionen, ingen fil ändrad): figurer (9 händelser), animationer (Cannae, El Alamein, Hattin, Krakatau), väsen, medaljer

## Ej provat

- Rörelse, bildfrekvens och animationernas flyt: kan inte bedömas i programvaru-GL i molnet. Endast stillbilder.
- Riktig telefon, riktig projektor, riktig färgåtergivning och typrendering: ej provat (bara Chromium med SwiftShader).
- Kontrast för text på halvtransparent eller bildbakgrund (652 mobil, 781 dator av noderna): ej beräkningsbar i DOM, ej bedömt.
- Gammal karta: egen körning hänger 40-60 s (fas 1 F-01); bedömd bara från fas 0-bild.
- Jordens historia (?geologi=1), jämför två tider, lektion/duk-läge, quiz, spel.html, affisch-a.html, Jämför, Språkens historia: inte med i uppdragslistan, ej provade grafiskt.
- Andra språk (en, de, es, fr): textlängder och brytning ej bedömda här (språkkritikern).
- Skärmläsare och tangentbord: ej mitt uppdrag (interaktionskritikern).
- Figurernas lägen vid andra zoomnivåer än 4 och 7: ej provat; endast 9 av 545 figurhändelser sedda.
