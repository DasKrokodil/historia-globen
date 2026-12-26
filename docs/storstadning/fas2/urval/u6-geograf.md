# Geografen (u6): urvalet, Storstädningen fas 2

Skriven 2026-12-26. Inga repo-filer är ändrade; inget är rättat. Siffror räknade med skripten i `f2/skript-u6-geograf/` (kopior i `f2/urval/skript-u6/`) ur datan i `wt/`, Nedskärarens `u2_faller.csv` och öppna källor (Natural Earth 1:50m, Wikidata, Cliopatria-artikeln). **UPPMÄTT** = siffra ur skript, **SETT** = läst i kod, data eller källa, **GISSAT** = antagande. Ingen webbläsare i rollen.

## 1. Utslag

Geografen: A för platser, riken, bildlager och kartlager; ingen av de tre modellerna (kärna per kategori, blandning, tak per tidsfönster) rättar Europa-slagsidan (Europa 32,5 % av markörerna mot 8 % av landytan, index 3,3-4,3 efter förslag mot 4,1 i dag), och regeln som kallas balans bevarar den. Blandningen (B50 i sex ämnen) är minst dålig men tömmer 19 landskort, 56 celler (Oceanien 26 av 84) och gör Asiens stora fornplatser värst (58 % utan händelse mot 27 i dag); tak per tidsfönster tömmer 41 landskort (21 i Afrika). 200-årsregeln för riken stryker 45 av 50 afrikanska, alla 12 amerikanska och 12 av 13 oceaniska stater efter 1945. Det som globen har i dag, 194 av 195 stater och 456 av 456 celler fyllda, är dess starkaste geografiska egenskap. Luckor: 64 av 299 stora fornplatser saknar händelse; rikeslagret har inga polities i Oceanien före 1791.

## 2. Rangordnade fynd (värst först)

### u6-geograf-001 (allvar 1, uppmätt): Ingen av förslagen rättar Europa-slagsidan, och balansregeln bevarar den med avsikt

- **Område:** Världsdelsbalans, kärnlistor
- **Beskrivning:** Basen: Europa har 32,5 % av globens 3 892 synliga markörer, mot 8 % av landytan (Natural Earth 1:50m, mätt av tools/tackning.py och av mitt eget rutnät: 8,1 %) och 9,7 % av befolkningen (Natural Earth POP_EST summerad per CONTINENT; ANTAGANDE: dagens folkmängd är en rimlig bas för geografisk balans, för äldre epoker säger den inget). Asien har 25,8 % av markörerna mot 59,5 % av befolkningen och 32 % av landytan. Index Europa (andel händelser delat med andel landyta): 4,1 i dag; 3,3 i Nedskärarens blandning (B50 i sex ämnen, A i nio); 4,0 med tak per tidsfönster; 4,3 med kärna 25 plus fäst; 3,7 med kärna 25 utan fäst. Andelen Europa efter förslag: 26,7 % (blandning), 31,7 % (tak), 34,2 % (kärna 25 med fäst). Orsaken är regeln i bal(): tak = ceil(max(0,30; delens andel av kategorin) x N) (skript-u1/02_matt.py rad 144, kommentaren där säger "kärnan förstärker aldrig en skevhet som redan finns i datan"), alltså kan en världsdel som redan är överrepresenterad behålla hela överrepresentationen. Slagsidan är inte ett mätfel i region(): med Natural Earth CONTINENT i stället blir Europa 32,8 % (mot 32,3 %); 142 av 4 364 händelser byter världsdel, 118 av dem avsiktliga gränsfall (Ryssland öster om Ural 46, Turkiet 15, Cypern 19, Hawaii och Påskön 32, Egyptens Sinai 6). Slagsidan beror inte på urvalet utan på datan, men ett urval som kallas balanserat och ändå ger index 3,3-4,3 bör inte kallas så.
- **Förslag:** Bestäm i förväg vad "balans" betyder. Antingen A (behåll, och säg öppet i Om källorna att Europa är 4 gånger överrepresenterat mot landytan), eller om B väljs: sätt taket per världsdel från en yttre bas (till exempel landyta och befolkning blandade), inte från datans egen andel, och godkänn en måltavla för index Europa (till exempel högst 2,0). Rapportera index per världsdel för varje förslag innan DasKrokodil väljer.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-karnor-region.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-region-mot-ne.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-ovrigt.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-tackning.md`
- **Tar bort (två):** cap-regeln max(30 %, datans andel) i bal() (skript-u1/02_matt.py); Nedskärarens tak per tidsfönster T=10 (u2-nedskararen fynd 001)

### u6-geograf-002 (allvar 1, uppmätt): Riken: 200-årsregeln stryker nästan alla nya stater utanför Europa (och Belgien, Bolivia, Kanada)

- **Område:** Riken (data/empires/index.json)
- **Beskrivning:** Nedskärarens och Försvararens regel ("minst 200 år eller nämnd i händelse, tur, quiz, kort, ögonblick, tema") räknar from till to i stället för landets historia. Jag omräknade med världsdel ur gränsens etikettpunkt (inte huvudstad, som saknas för 132 riken; 7 riken saknar etikett): kvarhållning Europa 52 %, Amerika 51 %, Asien 46 %, Afrika 28 %, Oceanien 13 %. Riken som börjar efter 1945: kvar Europa 5 av 21, Asien 12 av 35, Afrika 5 av 50, Amerika 0 av 12, Oceanien 1 av 13. Faller bland annat Indonesien (1946-2024), Algeriet, Sudan, Libyen, Tchad, Kazakstan, Taiwan, Nya Zeeland, Kanada (1932-2024 i datan), Sydafrika (1932-), Belgien (1830-2024, 194 år), Bolivia och Ecuador, samt 12 av 13 oceaniska stater efter 1945 (och Kungariket Hawaii). 87 av 121 afrikanska riken faller, 45 av dem moderna stater. Riken efter 1945 är inte "korta riken" utan de äldsta formerna av dagens stater. Regeln gör alltså att Amerikas stater efter 1945 och Oceaniens försvinner, medan Europas gamla stater (Frankrike, England) stannar.
- **Förslag:** Behåll rikena (A). Räknas ett urval ändå: använd inte varaktighet. Sortera på "har facts eller nämns" och sätt golv per världsdel och epok. Laddningen är redan lat (filerna hämtas när året närmar sig, js/layers/areas.js:55-65, SETT av Försvararen), så vinsten är liten.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-riken.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-003 (allvar 2, uppmätt): Platser: B eller tak ger tomma landskort och tomma landskap; i dag har varje land och varje plats minst tre händelser

- **Område:** Platser (data/platser.json, 197 landsplatser och 113 delplatser)
- **Beskrivning:** Av 195 suveräna stater i Natural Earth har 194 minst en synlig händelse i dag (Vatikanstaten 0); landsplatserna har 0 tomma och 23 med högst 3. Efter blandningen (B50 + fäst): 19 landsplatser helt tomma (Afghanistan, Armenien, Azerbajdzjan, Bahrain, Oman, Qatar, Bhutan, Benin, Malawi, Surinam, Belize, Kiribati, Malta, Andorra, Liechtenstein, San Marino, Antigua och Barbuda, Saint Kitts och Nevis, Saint Lucia) och 118 av 197 med högst 3. Med tak per tidsfönster: 41 tomma, 21 av dem i Afrika (Liberia, Burundi, Gabon, Zambia, Mozambique, Madagaskar, Togo m.fl.). Med kärna 50 utan fäst: 73 tomma. Afghanistan är ett centralt exempel: 15 händelser i dag (Kriget i Afghanistan 2001-2021, USA och Storbritannien invaderar 2001, Buddhastatyerna i Bamiyan, Rabatakinskriften); alla synliga faller i blandningen. Delplatserna: 41 av 113 får högst 2 händelser (i dag ingen med färre än 3), av de 25 svenska landskapen 18 (Värmland och Hälsingland 0). Landskortens intro lovar "händelserna på globen som ligger inom dagens gräns" (data/genererat/platser.json), så ett urval gör löftet falskt om inte sidan visar allt.
- **Förslag:** Platser: A. Landskorten ska ha tillgång till alla händelser inom gränsen även om globen visar färre ("visa mer" på kortet). Flytta inte händelser bort ur platslistan (eventIds i data/genererat/platser.json) av urvalsskäl.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-platser.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-lander.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-celler.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-004 (allvar 2, uppmätt): Sverige är 5,6 % av globens markörer och 22 % av delplatserna; fäst i turer och lektioner höjer andelen

- **Område:** Platser, regional täckning
- **Beskrivning:** 219 av 3 892 synliga markörer ligger i Sverige (5,6 %) mot 0,13 % av världens befolkning (10,3 miljoner av 7,68 miljarder, Natural Earth POP_EST). Det är fler än Kina (168) och Indien (139) var för sig och nästan lika många som USA (253). Andelen i förslagen: 3,8 % (kärna 50), 4,4 % (blandning), 5,0 % (tak), 6,9 % (kärna 25 + fäst; fästet är turer, lektioner och Visste du?, där Vasa, Stockholm och Norden är vanliga). 25 av 113 delplatser är svenska landskap (22 %); Europa har 57 av 113 delplatser, Afrika 10 (varav 5 egyptiska guvernement). Sverige kan vara avsiktligt (svensk målgrupp, Lgr22): det är ett ANTAGANDE att det är en medveten prioritering, ingen beslutshandling lästes här.
- **Förslag:** Behandla Sverige-innehåll som eget ämne i urvalet, inte som "Europa", så att det syns när det vägs mot andra världsdelar. Lägg inga fler landskap eller Europa-delplatser innan det finns delplatser i Asien och Afrika (en ny sak kräver att två tas bort).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-sverige.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-platser.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-ovrigt.json`
- **Tar bort (två):** inget nytt tillkommer i förslaget (regeln är en inskränkning)

### u6-geograf-005 (allvar 2, uppmätt): Kvinnor: kärnlistorna väljer bort kvinnorna; tak per tidsfönster tar 89 % av de icke-personer som ingår i temat Kvinnors historia

- **Område:** Urval, personer och tema
- **Beskrivning:** Wikidata P21 för de 148 personhändelserna: 53 kvinnor och 95 män (36 % kvinnor). Kvinnor i kärnorna: 4 av 27 personer (15 %) i kärna 25, 7 av 44 (16 %) i kärna 50, 10 av 43 (23 %) i blandningen. Orsaken är troligen K2 (antal Wikipedia-språk; ANTAGANDE att språkantalet gynnar män, u1 matt.md säger bara att det gynnar personer, sport och nutid). Personer ritas inte på globen men finns i temat Personer (148) och Kvinnors historia (90 händelser, 53 av dem personer, 37 övriga, varav 14 rösträttshändelser, resten bland annat drottningar, idrott och politik). De 37 icke-personerna: kvar 4 av 37 (11 %) med tak per tidsfönster mot 38 % för alla globens händelser; kärna 25: 4 (11 %) mot 9,6 %; kärna 50: 7 (19 %) mot 18,2 %; blandning 17 (46 %) mot 39,5 %. Rösträttshändelserna får poäng 2-4 och faller i blandningen var för sig (Brasilien 1932, Egypten 1956, Iran 1963, Mexiko 1953, Saudiarabien 2015, Japan 1946, Schweiz 1971). Kön i icke-personhändelser (till exempel Marie Curies Nobelpris) är inte mätt.
- **Förslag:** Utesluta personer ur kärnan (de visas ändå inte på globen) och räkna temana Personer och Kvinnors historia som fäst. Välj inte tak per tidsfönster. Mät kön i icke-personhändelser innan en kärna används (ej provat).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-kon.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-tema-kvinnor.json`
- **Tar bort (två):** inget nytt tillkommer

### u6-geograf-006 (allvar 2, uppmätt): Celler: B50 tömmer 56 av 456 celler (kategori x världsdel x epok), Oceanien 26 av 84; tak per tidsfönster 187

- **Område:** Regional täckning, urval
- **Beskrivning:** Alla 15 kategorier x 5 världsdelar x 7 epoker: i dag har alla 456 möjliga celler minst en synlig händelse (Europa 96, Asien 92, Afrika 91, Amerika 93, Oceanien 84). Efter blandningen är 400 kvar: Europa 93/96, Asien 85/92, Afrika 84/91, Amerika 80/93, Oceanien 58/84. Tak per tidsfönster: 269 kvar (Oceanien 38/84, Afrika 49/91, Amerika 56/93). Kärna 50 utan fäst: 297. Min räkning (alla kategorier och epoker) ger samma 56 som Försvarare fynd 8 (där 203 celler i sex ämnen).
- **Förslag:** Golv per cell (minst en händelse i varje icke-tom kategori x världsdel x epok), vald ur cellens egen rangordning. Att globen i dag har 456 av 456 celler fyllda är sajtens starkaste geografiska egenskap och ett skäl till A.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-celler.json`
- **Tar bort (två):** Nedskärarens tak per världsdel och epok i bal (ersätts av golvet)

### u6-geograf-007 (allvar 2, uppmätt): Krig: en krigsenhets världsdel är startmarkören, så världskrigen, korstågen och Napoleonkrigen räknas som Europa och Oceanien får 0

- **Område:** Krig, världsdelsbalans
- **Beskrivning:** Nedskärarens krigskärna räknar krig som enheter och ger enheten världsdel efter paraplyhändelsens markör. Första världskriget (Belgrad), andra världskriget (Gdańsk, "Hela världen: Europa, Asien, Afrika, Stilla havet och Atlanten"), korstågen (Clermont, "Levanten, Egypten och Konstantinopel") och Napoleonkrigen (London) hamnar därför i Europa, medan Pearl Harbor (rang 1 av krig i den råa listan, poäng 13, markör Hawaii = Oceanien enligt region()) är delhändelse och försvinner med andra världskriget. Spanska inbördeskriget har markören i Tetouan (Spanska Marocko; place-texten förklarar det) och räknas som Afrika. Resultat i bal50 krig: Europa 17, Asien 15, Amerika 9, Afrika 9, Oceanien 0 av 50. Europa går från 28 % till 34 % av krigen och Oceanien från 7 % till 0 (u2-nedskararen tabell avsnitt 2). Natural Earth räknar Hawaii som USA (Nordamerika), så "Oceanien i krig" beror på definitionen. Det är en räkneregel, inte ett fel i markörens läge. Pearl Harbor är i bal() inte en egen enhet utan en del av andra världskriget.
- **Förslag:** Krig: A. Om B väljs: räkna världsdel för krig ur krigets yta (till exempel antalet världsdelar i delhändelserna) eller räkna delhändelserna per världsdel, och ge Oceanien golv (Nya Zeelandkrigen, Bougainvillekonflikten, Muskotkrigen, Australiska gränskrigen finns som enheter i krig-enheter.csv).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-karnor-region.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-ovrigt.json`; `(arbetsmapp, ej incheckad) urval/kernlistor/krig.csv`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-008 (allvar 3, uppmätt): Wikidata-kontrollen: ett urval som rangordnar på Wikipedia-språk tömmer störst andel av Asiens, Afrikas och Amerikas stora fornplatser

- **Område:** Regional täckning, centrala exempel
- **Beskrivning:** Underlag: Wikidata (CC0), 299 arkeologiska platser, antika städer och grottor med minst 40 Wikipedia-språk och koordinat (Europa 70, Asien 146, Afrika 55, Amerika 27, Oceanien 1; urvalet av klasser är mitt och Oceanien är därför knappt representerat). Andel utan någon synlig händelse inom 30 km: i dag Europa 20 %, Asien 27 %, Afrika 22 %, Amerika 15 %; blandningen Europa 37 %, Asien 58 %, Afrika 44 %, Amerika 41 %; tak per tidsfönster Europa 27 %, Asien 37 %, Afrika 27 %, Amerika 22 %. Platser vars alla händelser faller i blandningen: Abu Simbel (94 språk), Baalbek, Ur, Bamiyan, Bagan, Susa, Ellora, Cyrene, Taxila, Nalanda, Pergamon, Merv, Hattusa, Masada, Hampi, Tassili n’Ajjer, Tiwanaku, Nazcalinjerna, Meroë, Chan Chan, Monte Albán, Karakorum (Sparta 109 språk har bara Mystras-händelsen inom 30 km). Skälet är att de flesta händelser i Asien, Afrika och Amerika har poäng 0-2 och avgörs av tie-break. En plats utan en enda händelse är ett hål i kartan, oavsett vilken händelse som är störst.
- **Förslag:** Om B väljs: golv per fornplats (behåll en händelse per plats med minst N Wikipedia-språk), vald ur platsens egen rangordning.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-wd-platser.json`
- **Tar bort (två):** inget nytt tillkommer

### u6-geograf-009 (allvar 3, uppmätt): Moderniteten består i alla förslag: 45 % av händelserna efter 1800, 69 gånger tätare efter 1945 än i antiken

- **Område:** Epokbalans
- **Beskrivning:** 45,2 % av globens händelser ligger efter år 1800 (1 761 av 3 893) och 45,0 % av blandningens. Per år: antiken 0,15 händelser per år (533 på 3 500 år), efter 1945 10,3 per år (827 på 80 år), kvot 69; i blandningen 74. Förhistorien ökar från 9,8 % till 15,8 % av markörerna (de nio små ämnena behålls). Ingen av tre modellerna minskar moderniteten. Det är inget fel i sig (ANTAGANDE: det finns mer källmaterial för nyare tid), men urvalet löser inte problemet och bör inte presenteras som att det gör det.
- **Förslag:** Säg öppet i förslaget att urvalet inte ändrar tidsbalansen; vill DasKrokodil ändra den behövs ett tak per decennium för 1900-talet och framåt, räknat per världsdel (inte per kategori).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-ovrigt.json`
- **Tar bort (två):** inget nytt tillkommer

### u6-geograf-010 (allvar 3, uppmätt): Bildlager: skog-forr är det enda lagret med uttalad Europa- och Nordamerikagräns; kartbottnarna saknar de stora länderna och Oceanien

- **Område:** Bildlager (12) och kartlager
- **Beskrivning:** Alla bildlager ligger i data/bildlager.json och är små utom kartbottnarna: terrang 122 MB och skog 70 MB (243 skivor var, per plats, laddas per plats), övriga tio lager tillsammans cirka 14 MB. De globala lagren (Nattljus, Istidens kust, Odlad mark, Klimatzoner, Terräng i dag, Skog i dag, Forntida kustlinjer, Ortelius) täcker hela jorden. Två är regionala: Skog förr (25 skivor, 0,3 MB) har bounds -165 till 60 Ö och 10 till 80 N, vilket täcker 99,6 % av Europas, 58 % av Amerikas, 15 % av Asiens, 47 % av Afrikas (bildens bounds; att Afrika och Asien ändå är nästan tomma är ett ANTAGANDE ur noten "bara Europa och Nordamerika") och 0,7 % av Oceaniens landyta; och BIOME 6000 där andelen av bildens punkter delad med andelen av landytan är Europa 2,7, Asien 0,8, Amerika 1,2, Oceanien 0,6, Afrika 0,37 (bildpunktsräkning, beroende av prickstorlek; noten säger "glest utanför Europa och Nordamerika"). Båda är ärligt märkta i datan. Kartbottnarna: 42 av 45 europeiska landsplatser har terrängskiva (93 %), Afrika 46 av 54 (85 %), Asien 37 av 49 (76 %), Amerika 26 av 35 (74 %), Oceanien 8 av 14 (57 %); de 38 som saknas är mest stora länder (Kina, USA, Brasilien, Ryssland, Kanada, Japan, Indonesien, Mexiko, Argentina). Skivorna per världsdel: Europa 88, Afrika 55, Asien 50, Amerika 39, Oceanien 11. Ortelius 1570 är passad i ekvirektangulär projektion med en förskjutning (4096 x 2048, kvot 2,0, tools/ortelius_georeferera.py); noggrannheten mättes inte (ej provat).
- **Förslag:** Bildlagren: A. Om något ska bort av geografiska skäl är det inget av de globala lagren utan i första hand kartbottnarnas dubblering (terräng och skog är separata 243-skivor; Nedskäraren pekar på Skog) och, sist, Skog förr. Fyll hellre bottnarna för de 38 saknade länderna än att ta bort fler.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-bildlager.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-011 (allvar 3, sett): Kategorier: B ändrar bara världsdelsbalansen i civilisationer; i krig och religion blir den sämre

- **Område:** Kategorier, världsdelsbalans
- **Beskrivning:** Från Nedskärarens tabell (u2-nedskararen.md avsnitt 2, Europa före till efter i B50 med fäst): krig 28 till 34 %, civilisationer 39 till 26 %, kultur 39 till 40 %, vetenskap 32 till 32 %, ekonomi 37 till 38 %, religion 33 till 34 % (Amerika 12 till 6 %, Oceanien 4 till 2 %). Av de sex ämnena är det alltså bara civilisationer där urvalet minskar Europa. Barn och familjeliv: 14 händelser, 71 % Europa, ingen före år 1800, ingen i Afrika eller Oceanien (tools/tackning.py, tabellen "Per period, världsdel och kategori"); kategorin finns i A-utslaget men är också en lucka.
- **Förslag:** Utslag per ämne enligt avsnitt 3 i md-filen. Barn: behåll och fyll (lucka, blockerar inget).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-tackning.md`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-karnor-region.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-012 (allvar 3, uppmätt): Luckor (saknas): 64 av 299 stora platser har ingen händelse alls inom 30 km (Asien 36, Europa 12, Afrika 12, Amerika 4)

- **Område:** Täckning, Luckor (saknas)
- **Beskrivning:** Wikidata-platser (se fynd 8) utan någon händelse, synlig eller dold, inom 30 km, störst språkantal först: Sidon (92), Mycenae (91), Delphi (88), Anuradhapura (81), Ujjain (81), Minaret of Jam (76), Asyut (75), Pasargadae (67), Uxmal (64), Hatra (64), Bosra (63), Nemrut (62), Bhimbetka (59), Ani (59), Sabratha (58), Ebla (57), Djemila (56), Calakmul (53), Volubilis (53), Tsodilo (53). Sökning i datans titlar: Mykene, Delfi, Samarra, Sidon, Pasargadae, Uxmal, Calakmul, Volubilis och Ebla nämns inte som egen händelse. Stora delar av det "självklara" finns däremot (Stora Zimbabwe, Kilwa, Mapungubwe, Cahokia, Machu Picchu, Lalibela, Aksum, Nok, Ife, Djenné, Timbuktu, Tenochtitlan, Angkor). Antal händelser per land i dag: lägst Antigua och Barbuda, Belize, Saint Kitts och Nevis, San Marino (2 var), därefter 19 länder med 3. Luckor blockerar inte releasen och kontrollerades inte mot källa per plats (platsens betydelse är Wikipedia-språk som mått).
- **Förslag:** Lägg som kandidatlista för historiker och geograf, inte som uppgift. Varje ny händelse kräver öppnad källa och två borttagna (arbetsregel). Börja med Asien (36 av 64).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-wd-luckor-alla-handelser.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-wd-platser.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-platser.json`
- **Tar bort (två):** inget nytt tillkommer i detta förslag (listan är underlag)

### u6-geograf-013 (allvar 4, sett): Luckor: rikeslagret har inga polities i Oceanien före 1791 och inga urfolksriken i Amerika efter 1571

- **Område:** Riken, Luckor (saknas)
- **Beskrivning:** I data/empires/index.json: Oceanien 15 grupper, första Kungariket Hawaii 1791, övriga stater efter 1945 (tools/tackning.py: 0 riken i antiken och medeltid, 1 i tidigmodern tid). Amerika före 1946: 42 grupper, de sista urfolkriken Inkariket 1294-1571 och Mayakulturen till 1546; sedan USA 1776 (och Grönland 1734). Cliopatria v0.2.1 är källan (Seshat, CC BY 4.0). Cliopatria-artikeln (Scientific Data 2025, PMC11822181, öppnad 2026-12-26) anger: "polities occupy at least 5000 km2 and have a duration of at least 50 years", med "rare exceptions". Tuʻi Tonga-riket (950-1865 enligt infoboxen i Wikipedia, öppnad 2026-12-26) finns i datan som händelse (tui-tonga-riket, 950) men inte som rike; om det beror på tröskeln är ett ANTAGANDE. Kanada visas från 1932, Sydafrika 1932, Australien 1905, Nya Zeeland 1948 (index.json), före det ingår de troligen i det brittiska imperiet i Cliopatria (ANTAGANDE, ej kontrollerat mot filen).
- **Förslag:** Behåll och märk luckan i rikeslagrets förklaring ("Cliopatria tar bara med riken över 5 000 km2 och 50 år"). Fråga historikern om fler riken i Oceanien och Amerika kan läggas till ur annan öppen källa.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-riken.json`; `(arbetsmapp, ej incheckad) bevis/u6-geograf-tackning.md`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-014 (allvar 4, sett): Antarktis saknas som världsdel: en händelse på kontinenten, räknad som Amerika

- **Område:** Rendering, världsdelsindelning
- **Beskrivning:** region() i js/model.js (spegel i tools/tackningsrapport.py rad 76-117) har fem världsdelar och ingen för Antarktis; ozonhålet över Antarktis (markör vid -75,57, -25,47) blir Amerika, Antarktisfördraget är placerat i Washington. Antarktis är 1 av 4 364 händelser och påverkar inte siffrorna, men en kontinent saknas helt i indelningen.
- **Förslag:** Önskvärt: skriv i täckningsrapporten att Antarktis ingår i Amerika respektive saknas; ingen kodändring behövs för urvalet.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-region-mot-ne.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-015 (allvar 5, sett): Platsnamn: "Universitetet i Roma grundas" avser Roma i Lesotho

- **Område:** Platsnamn
- **Beskrivning:** Händelsen lesothos-nationella-universitet (data/handelser/1900-1945.json rad 685; 1945, koordinat -29,45 S, 27,72 Ö, place "Roma, Lesotho", two-sources) heter på svenska "Universitetet i Roma grundas" och på alla fem språk liknar titeln universitetet i Rom. Sammanfattningen och platsraden klargör, men titeln i en lista gör det inte.
- **Förslag:** Titeln bör säga Lesotho (till exempel "Lesothos nationella universitet i Roma grundas"). Ändra inget före alla faser är klara.
- **Bevis:** `arbetskopia av main 0aeb1e00/data/handelser/1900-1945.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

### u6-geograf-016 (allvar 5, uppmätt): Koordinaterna: ingen händelse ligger fel i land; 25 ligger över 100 km från Natural Earth-kust men alla är små öar eller havsplatser

- **Område:** Koordinater
- **Beskrivning:** Natural Earth 1:50m (point-in-polygon, 4 364 händelser): 142 byter världsdel mot region(); 118 av dem är avsiktliga gränsfall (Ryssland öster om Ural 46, Turkiet 15, Cypern 19, Hawaii och Påskön 32, Sinai 6) och 24 är små öar i hav, franska utomeuropeiska områden, spanska exklaver och Antarktis. 25 händelser ligger över 100 km från närmaste land; sju är sjöslag eller havsfenomen (Doggerland, Storeggaskredet, Sundaschelfen, Slaget vid Jylland, Challengerdjupet, Newfoundlandsbankarna, Bass sund) och resten små öar som 50m-kusten saknar (Ha’apai, Taumako, Mangareva, Moruroa, Bikini, Fais, Aldabra). Inget fel hittades; testet fångar inte fel inom ett land.
- **Förslag:** Ingen åtgärd.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u6-geograf-region-mot-ne.json`
- **Tar bort (två):** inget (förslaget lägger inte till något)

## 3. Utslag per ämne (geografens, A = allt som i dag, B = kärna först, C = bara kärnan)

| Ämne | Utslag | Skäl |
|---|---|---|
| krig | A | B50 höjer Europa från 28 till 34 % och sänker Oceanien till 0 (krigsenhetens världsdel = startmarkören); delhändelser följer redan Fokus |
| civilisationer | B (som sortering, inget döljs) | enda ämne där B minskar Europa (39 till 26 %); men landskort och rikessidor lovar alla händelser inom gränsen |
| kultur | A | Europa 39 till 40 %; kärnan fylld av personer som globen inte ritar |
| vetenskap | A | Europa 32 till 32 %; Oceanien 0 vid N=10 |
| ekonomi | A | Europa 37 till 38 %; Oceanien 0 vid N=25 |
| religion | A | Amerika 12 till 6 %, Oceanien 4 till 2 %: sämre geografi |
| manniskan | A | förhistoria; Afrika (22 %) saknas vid N=10 |
| natur | A | måttet bär inte (u2); Oceanien 17 % av kategorin |
| halsa | A | måttet bär inte |
| katastrofer | A | Afrika 0 vid N=10 och 25 |
| upptackter | A | Oceanien 34 % av kategorin (polynesiska bosättningar); Asien 0 vid N=10 |
| sport | A | måttet bär inte |
| rymden | A | Afrika och Oceanien 0 vid N=10 |
| klimat | A | kärnan större än mängden med mått |
| barn | A (och lucka) | 14 händelser, 71 % Europa, inget före 1800, inget i Afrika eller Oceanien |
| riken | A | regeln minst 200 år stryker nya stater utanför Europa (se fynd 2); filerna laddas ändå lätt |
| lager | A | geografiskt balanserade; Upptäcktsvyn är uttryckligen europeisk och märkt |
| bildlager | A | globala lager små; skog-forr regionalt men märkt; kartbottnarna (192 MB) saknar 38 länder |
| platser | A | 19 tomma landskort i blandningen; 118 av 197 med högst 3 |
| turer | A (ordning för hand) | instämmer med Försvararen; ej mätt geografiskt här (ej provat utöver rutter) |
| visstedu | A | korten korsar världsdelar (u2: 92 av 106); inte geografiskt granskade här |
| textmangd | A | ingen geografisk invändning |

Ingen C i något ämne: ingen av de tre modellerna går att försvara geografiskt (se fynd 1, 3, 6, 8).

## 4. Luckor (saknas)

Blockerar inte releasen. Underlag: Wikidata, Natural Earth, Cliopatria-artikeln, `tools/tackning.py`; aldrig minnet.

- Fornplatser med minst 40 Wikipedia-språk utan någon händelse inom 30 km: 64 av 299 (Asien 36 av 146, Europa 12 av 70, Afrika 12 av 55, Amerika 4 av 27). De största: Sidon, Mycenae, Delphi, Anuradhapura, Ujjain, Minaret of Jam, Asyut, Pasargadae, Uxmal, Hatra, Bosra, Nemrut, Bhimbetka, Ani (fynd 12, `bevis/u6-geograf-wd-luckor-alla-handelser.json`).
- Riken: Oceanien utan rike före 1791, Amerika utan urfolksrike 1572-1775 (fynd 13).
- Barn och familjeliv: 14 händelser, inget före 1800, inget i Afrika eller Oceanien.
- Antarktis: 1 händelse, ingen världsdel i indelningen (fynd 14).
- De största cellerna enligt `tools/tackning.py`: förhistoria x Amerika (54 mot väntade 526), förhistoria x Afrika (66 mot 375), förhistoria x Asien (115 mot 540), antiken x Amerika (91 mot 372) (`bevis/u6-geograf-tackning.md`, sist).
- Länder med färst händelser i dag: Antigua och Barbuda, Belize, Saint Kitts och Nevis, San Marino (2 var), därefter 19 länder med 3.

## 5. Frågor (från minnet eller antaganden, inte fakta)

- Ska Hawaii räknas som Oceanien (region(), som ger Pearl Harbor i Oceanien) eller Nordamerika (Natural Earth, USA)? Det avgör om Oceanien har krig i kärnan (historiker, DasKrokodil).
- Varför visas Kanada som rike först från 1932 och Australien från 1905 i index.json? Antagande: Cliopatria räknar dem som delar av det brittiska imperiet före det; fråga historikern.
- Finns Tuʻi Tonga-riket (950-1865 enligt Wikipedia) i Cliopatria v0.2.1, och i så fall varför ingår det inte i rikeslagret?
- Är 5,6 % Sverige (219 händelser) en medveten prioritering? Ingen beslutshandling lästes.
- Gynnar Wikipedia-språkantalet män i personhändelser? Antagande, inte belagt här.

## 6. Vad som prövades

- python3 tools/tackning.py --root wt --ut - (alla tabeller läste och sparade): bevis/u6-geograf-tackning.md
- region() mot Natural Earth 1:50m CONTINENT för 4 364 händelser (egen punkt-i-polygon i numpy, hämtad från github.com/nvkelso/natural-earth-vector, filen ne_50m_admin_0_countries.geojson 3,1 MB)
- Basmått: landyta (tackning.py och eget rutnät 0,5 grader, båda 8/32/22/31/7 %), befolkning (Natural Earth POP_EST per CONTINENT)
- Varje förslag (kärna 10/25/50, kärna 25 + fäst, blandning, tak per tidsfönster) per världsdel, epok, land, cell och plats, från Nedskärarens u2_faller.csv (4 365 händelser)
- Nedskärarens riksregel omräknad med världsdel ur etikettpunkt, epok och varaktighet (742 grupper)
- Kön för 148 personhändelser via Wikidata P21 (bara Q-nummer skickades), och temat Kvinnors historia (90 händelser)
- Wikidata-platser (arkeologiska platser, antika städer, grottor, minst 40 språk): 299 mot alla händelsers koordinater, 30 km
- Bildlager: bounds, bildpunktstäthet i biome6000 och landytetäckning för skog-forr, terrängskivor per världsdel, filstorlekar per lager
- Rutter: 14 filer, punkter per världsdel (bara summering, inte rimlighet över hav eller land)
- Källa för Cliopatria-tröskeln: PMC11822181 (WebFetch 2026-12-26); källa för Tuʻi Tonga-riket: Wikipedia (WebFetch 2026-12-26)

## 7. Ej provat

- Webbläsare och rendering (ingen i rollen): inget om datumgränsen vid 180 grader, polarområden eller ytor som korsar meridianen, inga bilder av globen före och efter, ingen bildfrekvens (programvaru-GL i molnet kan ändå inte mäta rörelse)
- Rimligheten i vägarnas geometri (sjövägar över hav, landvägar över land): bara fördelningen per världsdel räknades, inte linjernas läge
- Ortelius 1570: passningens noggrannhet mättes inte; bara bildformatet (4096 x 2048, kvot 2,0)
- Cliopatria-filen v0.2.1 öppnades inte: om Tuʻi Tonga och andra småriken finns i den, och varför Kanada börjar 1932, är antaganden
- Unesco:s världsarvslista (whc.unesco.org) gav 403 från Cloudflare i molnet; Wikidata P757 var för brusigt och används inte till slutsatser
- Befolkningens fördelning för äldre epoker: bara dagens folkmängd (Natural Earth POP_EST); historiska befolkningstal hämtades inte (HYDE finns i repot men användes inte)
- Kön i icke-personhändelser och i texterna; "manligt" mäts bara via de 148 personhändelserna
- Om utlandsk läroplan eller annan yttre lista (IB, CAPS, Gaokao) ger en annan syn på "självklart": inte hämtat
- Källkontroll av enskilda platser i luckorna: de är kandidater, inga uppgifter

## 8. Täckning (ytor och funktioner bedömda)

| Yta | Bedömning | Bevis |
|---|---|---|
| Världsdelsbalans, alla kärnlistor och fem förslag (kärna 10/25/50, kärna 25 + fäst, blandning, tak per tidsfönster) | Europa 32,5 %, index mot land 3,3-4,3; Asien underrepresenterad mot befolkning; ingen rättning | `u6-geograf-karnor-region.json`; `u6-geograf-ovrigt.json` |
| Region-indelningen region() mot Natural Earth CONTINENT, 4 364 händelser | Europa 32,3 mot 32,8 %: resultatet är robust; 142 gränsfall, alla avsiktliga utom Antarktis | `u6-geograf-region-mot-ne.json` |
| Platser: 197 landsplatser och 113 delplatser, händelser per plats i dag och efter förslag | A; 19 länder tomma i blandningen, 41 av 113 delplatser högst 2 | `u6-geograf-platser.json`; `u6-geograf-lander.json` |
| Länder: 195 suveräna stater (Natural Earth) mot händelser | 194 med händelse i dag; nya nollor med Natural Earths länder 19 (blandning), 39 (tak), 74 (kärna 50); med landsplatserna 19, 41, 73 | `u6-geograf-lander.json` |
| Sverige och delplatser (25 landskap) | 5,6 % av markörerna, 22 % av delplatserna | `u6-geograf-sverige.json`; `u6-geograf-platser.json`; `u6-geograf-ovrigt.json` |
| Riken: 742 grupper, region ur etikettpunkt, 200-årsregeln | A; regeln snedvrider mot Europa och gamla stater | `u6-geograf-riken.json` |
| Rikenas källbegränsning (Cliopatria-trösklar) och Oceanien/Amerika-luckor | lucka, märkt som fråga | `u6-geograf-riken.json`; `u6-geograf-tackning.md` |
| Regional täckning: tools/tackning.py (alla tabeller, de tio största luckorna) | största luckor förhistoria x Amerika/Afrika/Asien; barn tomt; körd mot wt | `u6-geograf-tackning.md` |
| Celler kategori x världsdel x epok (456) | 456/456 i dag; blandning 400; tak 269 | `u6-geograf-celler.json` |
| Bildlager (12 lager, 619 skivor): geografisk täckning, storlek, Skog förr, BIOME 6000, kartbottnar, Ortelius | A; skog-forr och biome6000 regionala och märkta; kartbottnar saknar 38 länder | `u6-geograf-bildlager.json` |
| Kartlager (22 rader i Lager; borders, areas, religions, routes, wars, spread, discovery, orbits, places, moments): geografisk omfattning | A; routes 14 filer rimligt fördelade över världsdelar; Upptäcktsvyn är uttryckligen sedd från Europa (js/layers/discovery.js, data/upptackt.json); inte öppnade i webbläsare | `discovery.js`; `index.json` |
| Kön i personhändelser och temat Kvinnors historia | 36 % kvinnor av 148 personer; kärnor 15-23 %; tak per tidsfönster tar 89 % av temats icke-personer | `u6-geograf-kon.json`; `u6-geograf-tema-kvinnor.json` |
| Epokbalans (modernitet) | 45 % efter 1800 i dag och i blandningen; 69/74 gånger tätare efter 1945 | `u6-geograf-ovrigt.json` |
| Centrala exempel per världsdel (Lgr22 + Vital articles, 123 händelser; poäng 6 eller mer, 209) | Blandningen behåller alla 123 (fäst); kärna 25 tappar 29, tak 10 tappar 5 (FN, Vietnamkriget, Folkrepubliken Kina, Afrikas år, Kommunistiska manifestet) | `u6-geograf-centrala.json` |
| Wikidata-platser (299) mot händelser: luckor och bortfall | 64 saknar händelse; blandningen gör Asien värst | `u6-geograf-wd-platser.json`; `u6-geograf-wd-luckor-alla-handelser.json` |
| Unesco-världsarv via Wikidata P757 (5 896 poster inkl. delobjekt) | ingen slutsats (för brusigt: delobjekt och Europa 56 %) | `u6-geograf-varldsarv.json` |
| Krig som enheter, världsdel per markör | världskrig, korståg och Napoleonkrig räknas Europa; Oceanien 0 | `krig.csv` |
| Antarktis i indelningen | 1 händelse, räknas Amerika | `u6-geograf-region-mot-ne.json` |
| Koordinater mot Natural Earth-kust | 25 över 100 km, alla förklarade; inget fel | `u6-geograf-region-mot-ne.json` |

Bevisfilerna ligger i `(arbetsmapp, ej incheckad) bevis/` med prefixet `u6-geograf-`.
