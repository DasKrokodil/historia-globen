# Byggnadsverk: förslag på urval och bildlicenser (#2646, del av #162)

**Status:** GODKÄNT 2026-12-10 enligt rekommendationerna i frågeavsnittet (beslut: [2026-12-10-teman-urval-godkanda](../../beslut/2026-12-10-teman-urval-godkanda.md)). Ursprungligen FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Gjord av Claude Code 2026-12-10.

## Kort sammanfattning

- **27 byggnadsverk** från fem världsdelar, med äldre byggnader först. 22 av dem är byggda före 1800. Sex finns redan som händelser och återanvänds.
- Varje rad bygger på **Wikidata-posten, som jag öppnade 2026-12-10** (`Special:EntityData/<Q>.json`, CC0). Årtal, precision och koordinat står som posten anger dem. Jag har inte öppnat någon andra källa än, så ingen rad är mer än underlag. Wikidata räknas inte som andra källa när dess årtal kommer från Wikipedia (beslut 2026-12-07, #2977).
- **Bildlicensen är läst på Commons filsida** (filens wikitext) för den bild som Wikidata anger (P18). 25 av 29 filer gick att läsa. Fyra gav 429 och står som "ej kontrollerad".
- **Kandidatlistan (#2584) behöver sållas.** Av de 59 poster jag öppnade var bara ungefär hälften byggnadsverk. Resten är städer, regioner och nationalparker (till exempel Rabat, Jaipur, Kyoto prefektur, Yellowstone, Tongariro) som kommit med som världsarv. De står inte i urvalet.
- **Oceanien är nästan tomt.** Den enda byggnaden därifrån i listan före 1900 är Melbourne Cricket Ground, och dess Wikidata-post motsäger sig själv (se tabellen). Det är en lucka i Wikidata, inte i historien. Det behövs en annan källa, se fråga 3.

## Hur tabellen ska läsas

- **År** står som astronomiskt år (0 = 1 f.Kr., −278 = 279 f.Kr.). Wikidatas JSON saknar år 0, så 1 är tillagt på alla år före vår tideräkning.
- **Byggtid** är Wikidatas `P571` (grundad eller påbörjad) och, där den finns, `P1619` (invigd eller öppnad). Wikidata har sällan ett slutår för själva bygget. Där bara ett år finns skrivs spannet inte ut. Det behöver en andra källa innan EDTF-spannet kan sättas.
- **Precision:** 9 = år, 8 = årtionde, 7 = århundrade. Vid precision 7 säger Wikidatas värde inte entydigt vilket sekel som avses (konventionen varierar). Sådana rader ska läsas på källsidan innan de blir ett årtal.
- **Bild** är den fil Wikidata anger (P18), med licensen enligt filsidans mall. Tillåtet enligt `docs/referens/bilder.md`: PD, CC0, CC BY och CC BY-SA. **Filer med bara GFDL är inte tillåtna**, och för dem behövs en annan fil.
- "Finns som händelse" betyder att posten redan finns i `data/handelser/` och återanvänds. Det gäller med sitt nuvarande årtal och sin nuvarande granskningsnivå.

## Urvalet (27)

### Afrika (6)

| Nr | Byggnadsverk | Wikidata | Byggtid enligt Wikidata | Prec. | Koordinat [lon, lat] | Bild (P18) och licens | Anmärkning |
|---:|---|---|---|---|---|---|---|
| 1 | Cheopspyramiden | Q37200 | P571: −2559 | 9 | [31.134, 29.979] | *Great Pyramid of Giza - Pyramid of Khufu.jpg*: inte läst | **Finns som händelse** (`cheopspyramiden`, −2599~, `two-sources`). **Källorna skiljer sig**: Wikidata −2559 mot händelsens −2599. Det kan vara byggstart mot färdigställande, men det är inte kontrollerat. Ska stå öppet. |
| 2 | Fyrtornet på Faros | Q43244 | P571: −278; P576 (upphörd): 1480 | 9 | [29.885, 31.214] | *Lighthouse - Thiersch.png*: PD-old-70-1923 (rekonstruktionsteckning) | Bilden är en teckning från tidigt 1900-tal, inte ett foto, och märks som rekonstruktion. |
| 3 | Amfiteatern i El Jem | Q2914326 | P571: 238 | 9 | [10.707, 35.296] | *Anfiteatro, El Jem, Túnez, 2016-09-04, DD 55-66 HDR PAN.jpg*: CC BY-SA 4.0 | |
| 4 | Klippkyrkorna i Lalibela | Q642979 | P571: 1300 | 7 | [39.04, 12.029] | *Lalibela, san giorgio, esterno 07.jpg*: CC BY 3.0 | **Wikidata skiljer sig internt.** Komplexet har värdet 1300 och Sankt Georgs kyrka (Q7971367) värdet 1200, båda med sekelprecision. Föreslås som *en* händelse (komplexet), med båda värdena i noten. |
| 5 | Kushkungarnas pyramider i Nuri | Q2119839 | inte hämtad nu | – | – | – | **Finns som händelse** (`kungapyramiderna-i-nuri`, −669~/−309~, `source-checked`). |
| 6 | Askias grav, Gao | Q503823 | P571: 1495 | 9 | [−0.044, 16.29] | *Askia.jpg*: **bara GFDL**, inte tillåten | Behöver en annan fil eller ingen bild. |

Reserver i Afrika: Fort Jesus, Mombasa (Q379080, P571 1593, precision 11; filen *Fort JesusMombasa.jpg* har **bara GFDL**). Katedralen i La Laguna (Q34562, P571 1515, CC BY-SA 4.0) ligger på Kanarieöarna, som räknas som Afrika geografiskt men tillhör Spanien. Den räknas inte som afrikansk i balansen, se fråga 2.

### Asien (6)

| Nr | Byggnadsverk | Wikidata | Byggtid enligt Wikidata | Prec. | Koordinat | Bild och licens | Anmärkning |
|---:|---|---|---|---|---|---|---|
| 7 | Persepolis | Q129072 | P571: −509; P576: −329 | 8 | [52.89, 29.935] | *Gate of All Nations, Persepolis.jpg*: CC BY-SA 3.0 | Årtiondesprecision, så det blir "cirka". |
| 8 | Ajantagrottorna | Q184427 | P571: −199 | 7 | [75.7, 20.553] | *Ajanta cave no. 9 2010.jpg*: **inte kontrollerad (429)** | Sekelprecision. |
| 9 | Klippdomen, Jerusalem | Q172077 | P571: 691 | 9 | [35.235, 31.778] | *16-04-04-Felsendom-…-RalfR-WAT 6385.jpg*: **bara GFDL 1.2**, inte tillåten | Behöver en annan fil. Platsen är omstridd politiskt; beskrivningen bör vara saklig och utan landsetikett. |
| 10 | Al-Aqsamoskén | Q12192963 | P571: 710 | 9 | [35.236, 31.776] | *Jerusalem-2013-Temple Mount-Al-Aqsa Mosque (NE exposure).jpg*: CC BY-SA 4.0 | Samma anmärkning om platsen. Klippdomen och Al-Aqsa ligger ungefär 200 m isär; en av dem kan räcka. |
| 11 | Taj Mahal | Q9141 | P571: 1631; P1619 (invigd): 1653 | 9 | [78.042, 27.175] | *Taj Mahal (Edited).jpeg*: CC BY-SA (alla versioner) och GFDL, alltså tillåten via CC BY-SA | **Finns som händelse** (`taj-mahal`, 1632/1653, `source-checked`). **Källorna skiljer sig om startåret**: Wikidata 1631 mot händelsens 1632. Ska stå öppet. |
| 12 | Järnpelaren i Delhi | – | – | – | – | – | **Finns som händelse** (`jarnpelaren-i-delhi`, 375~/415~). Den är inget byggnadsverk i strikt mening, men den kan visas i temat som ett verk. Den är också med i teknikförslaget (#2663). |

### Europa (7)

| Nr | Byggnadsverk | Wikidata | Byggtid enligt Wikidata | Prec. | Koordinat | Bild och licens | Anmärkning |
|---:|---|---|---|---|---|---|---|
| 13 | Stonehenge | Q39671 | P571: två värden, −2999 och −1847; P576: −1399 | 7 | [−1.826, 51.179] | *Stonehenge Total.jpg*: GFDL och CC BY-SA 3.0/2.5/2.0/1.0, tillåten | **Wikidata har två startvärden.** Det passar ett byggspann i flera skeden, men ska kontrolleras mot en andra källa. |
| 14 | Akropolis, Aten | Q131013 | P571: −499 | 7 | [23.726, 37.972] | *Attica 06-13 Athens 50 View from Philopappos - Acropolis Hill.jpg*: CC BY-SA 3.0–1.0 | Sekelprecision. Parthenon har en egen post och kan vara bättre som enskilt byggnadsverk (inte hämtad). |
| 15 | Colosseum | Q10285 | P571: 82; P1619 (invigd): 81 | 9 | [12.492, 41.89] | *Colosseo 2020.jpg*: CC BY-SA 4.0 | **Wikidata motsäger sig själv**: invigd (81) före grundad (82). Det behöver en andra källa, och tills dess står det öppet. |
| 16 | Hadrianus mur | Q57357 | P571: 122 | 9 | [−2.292, 55.024] | *Section of Hadrian's Wall 1.jpg*: CC BY 2.0 (Flickr-granskad) | |
| 17 | Towern, London | Q62378 | P571: 1066 | 9 | [−0.076, 51.508] | *Tower of London viewed from the River Thames.jpg*: CC BY-SA 3.0 | |
| 18 | Kölnerdomen | Q4176 | P571: 1248; P1619 (invigd): 1880 | 9 / 11 | [6.958, 50.941] | *Kölner Dom von Osten.jpg*: CC BY-SA 3.0 DE, med krav på namnet i krediten | Det längsta byggspannet i urvalet och bra för samtidighet. |
| 19 | Slottet i Versailles | Q2946 | P571: 1661 | 9 | [2.12, 48.805] | *Vue aérienne du domaine de Versailles par ToucanWings…083.jpg*: CC BY-SA 3.0 | |

Reserv i Europa: Sagrada Família (Q48435, P571 1882; *SF maig 2026.jpg*, CC BY-SA 4.0). Den står sist eftersom äldre byggnader går först och bygget pågår fortfarande. Om bilder av moderna delar av bygget är fria ska prövas i bildsteget. Det är inte gjort.

### Amerika (7)

| Nr | Byggnadsverk | Wikidata | Byggtid enligt Wikidata | Prec. | Koordinat | Bild och licens | Anmärkning |
|---:|---|---|---|---|---|---|---|
| 20 | Nascalinjerna | Q2620036 | P571: −199 | 9 | [−75.135, −14.697] | *Líneas de Nazca, Nazca, Perú, 2015-07-29, DD 58.JPG*: CC BY-SA 4.0 | Linjer i marken snarare än en byggnad. Fråga 1 gäller om sådant räknas. |
| 21 | Palenque | Q181427 | P571: −225 | 9 | [−92.046, 17.484] | *055 Palenque Pakal Maji (29).JPG*: GFDL och CC BY-SA 3.0, tillåten | En stad med tempel. Ett enskilt tempel (Inskriftstemplet) vore mer precist, men det är inte hämtat. |
| 22 | Solpyramiden, Teotihuacan | Q29238 / staden Q172613 | staden: P571 −179, P576 750 | 9 | [−98.844, 19.692] (staden) | *ZA77 Teotihuacán edo de mex Herberto de la rosa.jpg*: CC BY-SA 4.0 | **Finns som händelse** (`teotihuacan-solpyramiden`, 200~). Stadens värden gäller inte pyramiden. |
| 23 | Copán | Q214827 | P571: 427 | 9 | [−89.142, 14.838] | *Copán Stela B.jpg*: CC0 | En stad. Bilden visar en stele, inte en byggnad. |
| 24 | Chichén Itzá | Q5859 | P571: 455; P576: 1178 | 9 | [−88.569, 20.683] | *Chichen Itza 3.jpg*: CC BY-SA 4.0 | En stad. El Castillo vore mer precist (inte hämtat). |
| 25 | Machu Picchu | Q676203 | P571: 1450; P576: 1572 | 9 | [−72.546, −13.163] | *80 - Machu Picchu - Juin 2009 - edit.jpg*: CC BY-SA 3.0 | **Finns som händelse** (`machu-picchu`, 1450~/1470~, `two-sources`). |
| 26 | Frihetsgudinnan | Q9202 | P571: 1886 | 9 | [−74.044, 40.689] | *Statue of Liberty and a sightseeing boat…jpg*: **inte kontrollerad (429)** | Bildens upphovsrättsliga status (skulptur, panoramafrihet) ska prövas på filsidan i bildsteget. |

### Oceanien (1, svag)

| Nr | Byggnadsverk | Wikidata | Byggtid enligt Wikidata | Prec. | Koordinat | Bild och licens | Anmärkning |
|---:|---|---|---|---|---|---|---|
| 27 | Melbourne Cricket Ground | Q330136 | P571: 1885; P1619 (öppnad): 1853 | 9 | [144.983, −37.82] | *2017 AFL Grand Final panorama…jpg*: **inte kontrollerad (429)** | **Wikidata motsäger sig själv** (öppnad 32 år före grundad). Dagens arena är modern. Föreslås inte utan en andra källa, se fråga 3. |

### Utanför äldre-först-regeln

Eiffeltornet (Q243): P571 1887 och P1619 1889 (två likadana påståenden), precision 11. **Finns som händelse** (`eiffeltornet`, 1889-03, `two-sources`). Bildlicensen är **inte kontrollerad (429)**. Fransk panoramafrihet ska prövas på filsidan i bildsteget (#1126 nämner att Frankrike saknar den).

## Fördelning

| Världsdel | Antal | Före 1500 | Finns redan |
|---|---:|---:|---:|
| Afrika | 6 | 5 | 2 |
| Asien | 6 | 5 | 2 |
| Europa | 7 | 6 | 0 |
| Amerika | 7 | 6 | 2 |
| Oceanien | 1 (föreslås inte) | 0 | 0 |
| **Summa** | **27** | **22** | **6** |

## Samtidighet (exempel som går att räkna fram)

Siffrorna bygger på Wikidatas värden i tabellen och ska räknas om när årtalen har en andra källa.

- **Kölnerdomen och Taj Mahal:** bygget av Kölnerdomen började 1248 och invigningen kom 1880. Taj Mahal byggdes 1631–1653. När Taj Mahal påbörjades hade Kölnerdomen byggts i 1631 − 1248 = **383 år**, och den blev klar 1880 − 1653 = **227 år** efter Taj Mahal.
- **Kölnerdomen och Machu Picchu:** Machu Picchu grundades 1450, när Kölnerdomen redan hade byggts i 1450 − 1248 = **202 år**.
- **Colosseum och Teotihuacan:** Colosseum invigdes år 81 (eller 82, källorna skiljer sig). Teotihuacan hade då varit bebott i cirka 81 − (−179) = **260 år** enligt Wikidata.

## Begränsningar

- Wikidatas `wbgetentities` gav 429 hela körningen, och SPARQL begränsades till 1 anrop i minuten. Posterna är därför hämtade en och en via `Special:EntityData`. Det tog tre omgångar med paus, och jag gjorde inga fler försök. En post (Rabat, en stad) hann inte med i första omgången.
- **Ingen andra källa är öppnad.** UNESCO:s lista ger fortfarande 403 och Britannica ger 403. Engelska Wikipedia går att läsa som råtext (`index.php?action=raw`) och är den rimligaste andra källan i nästa steg.
- Fyra filer på Commons gav 429 (Ajanta, Frihetsgudinnan, MCG, Eiffeltornet). Commons API (`api.php`) gav 429 hela tiden. Filernas wikitext gick att läsa via `index.php?action=raw`.
- Byggspannen (EDTF) är inte satta. Wikidata har nästan aldrig ett slutår för bygget.

## Frågor till DasKrokodil

1. **Räknas städer och anläggningar (Nascalinjerna, Palenque, Copán, Chichén Itzá) som byggnadsverk, eller bara enskilda byggnader?** *Rekommendation:* bara enskilda byggnader eller sammanhängande anläggningar. Byt städerna mot ett namngivet tempel eller en namngiven pyramid i nästa steg (kräver att posterna öppnas). Det ger tydligare byggtider.
2. **Ska Kanarieöarna räknas som Afrika i balansen?** *Rekommendation:* nej. Räkna dem som Afrika på kartan (det gör `region()` redan), men inte i balansen för temat, eftersom katedralen hör till spansk byggtradition. Välj i stället Fort Jesus eller Askias grav och hitta tillåtna bildfiler.
3. **Oceanien:** godta luckan nu, eller låt en agent söka en byggnad före 1900 i en annan källa? *Rekommendation:* godta luckan i första batchen och skriv den öppet. Skapa en separat sökning efter till exempel en maorisk eller polynesisk anläggning med öppnad källa, eftersom Wikidata inte ger någon.
4. **Bilder som bara har GFDL (Askias grav, Fort Jesus, Klippdomen):** leta en annan fil eller ingen bild? *Rekommendation:* leta en annan fil på Commons i bildsteget, och lägg ingen bild tills en tillåten fil finns.
5. **Nästa steg:** godkänner du urvalet (nr 1–26) kan första batchen byggas, med Wikidata plus engelska Wikipedia som två källor per rad, högst 20 per pull request. *Rekommendation:* ja, och börja med de 20 som har tillåten bild.
