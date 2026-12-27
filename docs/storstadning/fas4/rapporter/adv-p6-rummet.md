# Djävulens advokat: p6-rummet (Rummet, fysisk glob med vred)

Nyckel: adv-p6-rummet. Port 8867 (stoppad). Art: UPPMÄTT = skript/DOM/nätverk, SETT = skärmbild, GISSAT = ingen mätning.

## Utslag: **SLÅ UT** (som ersättare för sajten); rädda idéerna nedan

Som ersättare för sajten tappar Rummet för mycket (skolspår, språk, bilder, årtal, figurer och animationer) för det den vinner (4 kontroller i stället för 34). Det vinner inte på tryck i alla uppgifter, och ratten är sämre än en lista för den som vet vad den söker. Golvet brister: tangentbord (Sök, skroll), 320 px, liggande, skärmläsare. Källpolicyn bryts inte, men den ärligaste informationen ligger under vecket. Hårdvaran är spekulativ. Idéerna är däremot värda att rädda: se rader_att_radda.

## Uppmätt (mina egna körningar, 400x800)

| Mått | Mitt | Konceptets | Stämmer |
|---|---|---|---|
| Synliga kontroller vid start | 4 (5 tabbstopp) | 4 | ja |
| Tryck Hastings | 3 (2 om man inte trycker Källa); 9 vridsteg, 3 vridtag | 3 | ja |
| Tryck samtidighet | 0 från start; 1 från Hastings | 0 / 3 | ja |
| Tryck tema | 2 (Enter + Mellanslag), 6 steg med cirkelkunskap, 20 utan | 2 | ja |
| Fri yta (1 - reglagepanelen) | 83 %; själva innehållskortet 34 % av höjden | 83 % | ja, men missvisande |
| MB start / Hastings / hela temat | 6,87 / 7,55 / 9,51 | 6,9 / 7,55 / 9,49 | ja |
| Tid till klar vid 1,6 Mbit/s | 34,8 s, tomt kort | ej mätt | nytt |

## Brott (sabotage)

**1. Tangentbord: Enter/Mellanslag på Sök-knappen och på sökträffarna styr ratten i stället** (allvar 4)
- Steg: Tab till Sök, tryck Enter (läget byter från Tema till Tid, sökrutan öppnas inte). Mellanslag på Sök startar Spela. Öppna sök med /, skriv "hastings", Tab till träffen, Enter: läget byter, träffen väljs inte.
- Skärm: mobil 400x800, start
- Art: UPPMÄTT (tillstånd före/efter i skript)
- Bevis: bevis/adv-p6-rummet-brott-sok-enter-mobil.png, bevis/adv-p6-rummet-sok-hastings-mobil.png

**2. Piltangenter, PageUp/Down, Mellanslag och mushjul kapar skrollningen av händelsekortet** (allvar 4)
- Steg: Fokusera kortet, tryck ArrowDown, PageDown, Mellanslag: temat byts och Spela startar på Idéer (772 händelser); kortet skrollar inte. Mushjul över kortet: tre vridsteg, scrollTop förblir 0. Pekskroll fungerar (105 px för 120 px drag).
- Skärm: mobil 400x800 (kortet 271 px högt)
- Art: UPPMÄTT. På 400x800 kräver 2 140 av 4 365 kort (49 %) skroll; 361 har sammanfattningen avkapad. På dator 1280x800 kräver 3 kort skroll.
- Bevis: bevis/adv-p6-rummet-start-mobil.png

**3. "Källorna skiljer sig" och andra källnotiser ligger under vecket på mobil** (allvar 4)
- Steg: Gå igenom alla 4 365 händelser på 400x800: 2 037 har notis; 850 har rubriken "Källorna skiljer sig". Av dem är 178 helt dolda under vecket och 545 har rubriken synlig men texten avkapad. Under Spela (Mat och grödor) står raden "Källa: ... källkontrollerad" synlig hela tiden medan notisen är kapad. Kortets enda visade statusrad blir därmed säkrare än källorna.
- Skärm: mobil 400x800
- Art: UPPMÄTT (DOM-rutor per händelse)
- Bevis: bevis/adv-p6-rummet-tema-mat-mobil.png, bevis/adv-p6-rummet-hastings-kalla-forintelsen-samlad.png

**4. Mammutarna visas som "ca 3000-2000 f.Kr." på startskärmen; noten som säger att startåret inte är en källuppgift ligger 592 px ned** (allvar 4)
- Steg: Start, Enter, Enter, ArrowRight till De sista ullhårsmammutarna. Datan (fkr.json) säger att 2999 f.Kr. "är ingen källuppgift utan en nedre gräns för visningen"; EDTF är "../-1999~" (öppen start). Prototypen plattar ut det till ett spann i Hem-listan. Noten börjar 592 px ned i ett 271 px högt kort.
- Skärm: mobil 400x800, startskärmen (flaggskeppet)
- Art: UPPMÄTT (notisTop 592, kortH 271) + SETT
- Bevis: bevis/adv-p6-rummet-start-mobil.png, bevis/adv-p6-rummet-mammut-start-note-mobil.png

**5. Liggande telefon och 400 % zoom: innehållskortet krymper till 16 px** (allvar 4)
- Steg: Vrid telefonen (800x360 eller 667x375) eller zooma 400 % på dator (320x256). Globen + reglagepanelen tar allt, kortet blir 16 px högt: händelsetexten går inte att läsa. Ingen sidskroll finns.
- Skärm: 800x360, 667x375, 320x256
- Art: UPPMÄTT (kortH 16) + SETT
- Bevis: bevis/adv-p6-rummet-brott-liggande-800x360.png, bevis/adv-p6-rummet-brott-liggande-667x375.png, bevis/adv-p6-rummet-brott-320x256-zoom400.png

**6. Skärmläsare: ratten har bara namnet "Ratt"; läge och position är dolda; aktivering via klick gör inget** (allvar 4)
- Steg: Tillgänglighetsträdet visar button "Ratt" utan läge eller värde; lägeslamporna och raden "3/19" är aria-hidden; .click() på ratten ändrar inget (pekarhändelser och tangenttryck hanteras, click gör bara preventDefault). Vridning finns bara som piltangenter (i browse-läge tar skärmläsaren pilarna). Hjälptexten är 1x1 px. Live-regionen säger rubrik och år men inte källa eller position.
- Skärm: alla
- Art: UPPMÄTT för träd och klick; hur NVDA/VoiceOver beter sig är GISSAT, ej provat
- Bevis: ingen bild (mätvärden i text)

**7. 320 px: Källa och Samtidigt klipps vid skärmkanterna** (allvar 3)
- Steg: Visa startsidan i 320x568, 320x480 eller 320x256. Knapprad 18 px mellanrum + 104 + 112 + 115 px passar inte; body har overflow:hidden så det går inte att skrolla. Texten "Samtidigt" når kanten.
- Skärm: 320x568, 320x480
- Art: UPPMÄTT (bounding box) + SETT
- Bevis: bevis/adv-p6-rummet-brott-320x568.png, bevis/adv-p6-rummet-brott-320x480.png, bevis/adv-p6-rummet-brott-320-och-liggande-samlad.png

**8. Webbläsarens textstorlek ignoreras** (allvar 3)
- Steg: All text är satt i px (0 träffar på rem i rummet.css); minsta text 12 px (lägeslamporna, ratten), löptext 14-15 px. "Stor text" i webbläsaren ändrar ingenting. Pensionär och synsvag kan bara zooma hela sidan, och då slår 16 px-kortet in.
- Skärm: alla
- Art: UPPMÄTT (grep, computed style)
- Bevis: ingen bild (mätvärden i text)

**9. Död läge-fälla: ett tryck på ratten i Hem ger läget Tid där vridning inte gör något** (allvar 3)
- Steg: På startskärmen: tryck på ratten (eller Enter), vrid. Ratten roterar visuellt (75 grader för 5 steg), men inget byts (vrid() hoppar över Hem i Tid-läge). Ingen återkoppling.
- Skärm: mobil, touch och tangentbord
- Art: UPPMÄTT (tillståndet oförändrat efter 60 ArrowRight)
- Bevis: ingen bild (mätvärden i text)

**10. Innehållsvarningen för Förintelsen visas aldrig** (allvar 3)
- Steg: Krig och fred, Enter, vrid till Kapitel: Förintelsen (Shoah), Enter eller Mellanslag (Spela 35 händelser). Varningstexten WARN finns i koden men kopplas till rummet (t.warn), inte till kapitlet (kap.warn). Dagens sajt har content-warning.js. Elev på 11 år som trycker Spela får ingen varning.
- Skärm: mobil
- Art: UPPMÄTT (ingen träff på "varning" i DOM)
- Bevis: bevis/adv-p6-rummet-forintelsen-utan-varning-mobil.png

**11. Tillbaka lämnar sajten, omladdning nollställer, ingen adress för läget** (allvar 3)
- Steg: Gå till Hastings, tryck Tillbaka: sidan blir about:blank (history.length 2, aldrig pushState). Omladdning på 3/7 i Krig och fred: tillbaka på Hem. Konceptets text "tillståndet kan skrivas i en adress" är inte byggt. Går inte att dela eller länka ett ögonblick.
- Skärm: mobil
- Art: UPPMÄTT
- Bevis: ingen bild (mätvärden i text)

**12. Laddning och fel: tomt kort i 35 s, tom skärm utan felmeddelande** (allvar 3)
- Steg: 1,6 Mbit/s (CDP-strypning): kortet är tomt i minst 3 s och appen klar efter 34,8 s, utan laddindikator. Blockera sources.json: skal med knappar men tomt kort, bara data-fel i DOM. Offline mitt i: raden fastnar på 1/50 efter två vridsteg, 4 ohanterade "Failed to fetch", inget meddelande.
- Skärm: mobil
- Art: UPPMÄTT
- Bevis: bevis/adv-p6-rummet-laddar-3s-mobil.png, bevis/adv-p6-rummet-brott-sources-saknas-mobil.png, bevis/adv-p6-rummet-brott-offline-mitt-i-mobil.png

**13. Källadresser är text, inte länkar; andra källans adress är Wikidatas startsida** (allvar 3)
- Steg: Hastings: Källa visar https://en.wikipedia.org/wiki/Battle_of_Hastings som ren text (span.url) och Wikidata som https://www.wikidata.org/ (roten, inte postens). Påståendet "två oberoende källor jämförda" går därför inte att kontrollera med ett tryck, och Wikipedia/Wikidata är inte självklart oberoende.
- Skärm: mobil, Källa-kortet
- Art: SETT + kod; oberoende-frågan är GISSAT (formuleringen är ärvd från dagens sajt)
- Bevis: bevis/adv-p6-rummet-hastings-kalla-mobil.png

**14. Hur ratten används syns inte på första skärmen** (allvar 3)
- Steg: Hjälptexten (.hjalp) är 1x1 px och klippt. Startskärmen visar en ring märkt TEMA och tre lampor; texten "Vrid för att byta tema" syns först efter ett vridsteg. Mus: ingen cursor-ledtråd förutom cursor:grab.
- Skärm: mobil, start
- Art: SETT + UPPMÄTT
- Bevis: bevis/adv-p6-rummet-start-mobil.png

**15. Spela går vidare medan texten är avkapad; vänletiden räknas bara på sammanfattningen** (allvar 3)
- Steg: Mat och grödor, Spela: 27 av 31 steg har text under vecket på 400x800 (7-192 px). Väntetiden är max(5,5 s, 1,8 s + 60 ms per tecken i summary): notisen räknas inte. Skrollar man tas man tillbaka till toppen vid nästa händelse (kort.scrollTop = 0).
- Skärm: mobil
- Art: UPPMÄTT + kod
- Bevis: bevis/adv-p6-rummet-tema-mat-mobil.png

**16. Projektor 1920x1080: sidoskärmen är en 440 px bred kolumn med 14-15 px text** (allvar 3)
- Steg: På 1920x1080 ligger texten i en kolumn längst till höger, glob och knappar får resten. Lärare vid projektor har inget sätt att göra texten större (inga rem, ingen zoom i appen) utom webbläsarzoom.
- Skärm: 1920x1080, 1024x768
- Art: SETT + UPPMÄTT (rutor)
- Bevis: bevis/adv-p6-rummet-start-dator-1920x1080.png, bevis/adv-p6-rummet-start-projektor-1024x768.png

**17. QR-rutan är ett slumpmönster som ser ut som en QR-kod men inte går att skanna** (allvar 2)
- Steg: Öppna Källa: 29x29-ruta räknad ur en hash. Märkt "modell" i liten text 14 px. Den som skannar får ingenting.
- Skärm: mobil, Källa-kortet
- Art: SETT + kod
- Bevis: bevis/adv-p6-rummet-hastings-kalla-mobil.png

**18. Ratten är ineffektiv för dem som inte vet vägen: 20 steg i stället för 6 för Mat och grödor, 43 varv för Idéer** (allvar 2)
- Steg: Från start utan kunskap om att ratten går runt: 5 steg till Människan, 15 till Kapitel: Mat = 20 steg. Det korta (4 vänster + 2 vänster) kräver att man vet att listan är cirkulär. Idéer, konst och språk: 772 poster x 20 grader per steg = 43 varv för hela listan.
- Skärm: mobil
- Art: UPPMÄTT (steg räknade) + beräknat
- Bevis: bevis/adv-p6-rummet-tema-kapitel-mobil.png

**19. Enkeltecken-genvägar K, S och / går inte att stänga av** (allvar 2)
- Steg: Tangenterna k, s och / utlöser Källa, Samtidigt och Sök utan modifierare och utan inställning (WCAG 2.1.4). Röststyrning och ordbehandlare-liknande inmatning slår av misstag.
- Skärm: dator
- Art: UPPMÄTT (kod)
- Bevis: ingen bild (mätvärden i text)

## Källpolicyn (skeptikerns granskning)

- UPPMÄTT: ingen händelse saknar källa (alla 4 365 kort har en källrad; 0 utan "Källa:" i Mat och grödor). Utkast (1) visas inte. Källraden är synlig utan tryck.
- Faran: det som är ärligast (notisen "Källorna skiljer sig", 850 händelser; "Om tidsspannet") är det som hamnar under vecket på mobil. På 400x800 är 178 helt dolda och 545 avkapade; skärmen visar då bara "källkontrollerad" eller "två källor jämförda". Detta är "ser säkrare ut än källan är".
- Mammutarna: Hem-listan visar "ca 3000-2000 f.Kr." trots att startåret 2999 f.Kr. enligt datan är en visningsgräns, inte en källuppgift, och EDTF är "../-1999~". Prototypen plattar ut det.
- Källraden "två källor jämförda" står vid den valda händelsen medan Hem-rutan påstår något om två händelser; funfacten har egen review (two-sources) men visas utan egen status, bara källtitlar utan licens.
- Wikidata-källans adress är https://www.wikidata.org/ (roten), adresser är text, inte länkar; "oberoende" är en ärvd formulering som inte håller för Wikipedia + Wikidata (GISSAT).
- QR-rutan ser äkta ut men är ett hashmönster (märkt "modell", liten text).
- Samtidigt-urvalet (9 av 59/87) är en egen heuristik, men visas öppet som "9 av 87". Bra.
- Rumsindelningen (8 rum, KAT/KAP) är en klassificering ingen historiker har granskat, och "Krig och fred" / "Människan" slår ihop mycket olika saker (Människan: mat, sport, barn, ursprung).

## Åtta besökare

- **11-aring**: klarar sig delvis. Ratten är leksaksliknande och Hem-skärmen är bra (pyramiden + mammutarna). Men: ett tryck ger död Tid-läge i Hem, hur man använder ratten syns inte, texten ligger ofta under vecket på mobil, och Spela i Förintelsen-kapitlet går utan varning (ingen du-form-hänsyn är kontrollerad, texten är datans).
- **tonaring**: klarar sig. Drag på ratten och Sök fungerar. Förlust: går inte att dela eller länka (ingen adress, Tillbaka lämnar sajten), inga bilder. Klarar sig, men sajten tappar sitt skäl att visa upp.
- **forald_mobil**: klarar sig delvis. Ensam tumme fungerar (touch uppmätt med CDP, ej riktigt finger). Hälften av korten är avkapade på 400x800; 35 s tomt kort på 1,6 Mbit/s och 6,9 MB mobildata utan förvarning.
- **pensionar**: klarar sig inte. Textstorleken är låst i px (14-15 px, 12 px på lamporna) och webbläsarens textinställning verkar inte. Ratten kräver cirkelrörelse eller dold kunskap (Mellanslag/håll in). Inget synligt hur man börjar. Riktig användare är ej testad: GISSAT.
- **larare_projektor**: klarar sig inte. Inga lektioner, quiz, För lärare, Hoppa till år eller jämför två tider (bara 14 epoker). Text 14-15 px i en 440 px kolumn på projektor. Ingen länk att dela till klassen. Samtidigt-startskärmen är dock en riktig fördel.
- **skeptiker**: klarar sig delvis. Källraden under varje text är bäst i klassen. Men: "Källorna skiljer sig" är dold eller avkapad på mobil för 723 av 850 händelser, startåret 3000 f.Kr. för mammutarna är ingen källuppgift, Wikidata-källans adress är roten, adresser är ingen länk, QR är en modell. Den som läser noga hittar fel; den som skummar tror det är säkrare än det är.
- **icke_svensktalande**: klarar sig inte. Bara svenska (lang="sv", allt via .sv). Datan har en, de, es, fr men ingen språkväljare. Dagens sajt har fem språk. Klarar sig inte.
- **skarmlasare**: klarar sig inte. Ratten heter "Ratt", läge och position aria-hidden, klick gör inget, vridning bara via piltangenter som skärmläsare normalt fångar, Sök-knappen och träffarna fungerar inte med Enter, skrollning av kortet kapas. Själva källraden och live-regionen läses. Ej provat med riktig skärmläsare.

## Vad man förlorar mot dagens sajt

- **Tidsreglage: årtalsruta, Hoppa till år, +-1/10/100, intervall, jämför två tider**: Den som vet årtalet får 14 epoker. Lärare och forskare förlorar det exakta greppet. Tid blir en grov axel (konceptet erkänner det). (drabbar: lärare, skeptiker, historieintresserade)
- **Lektionsläge, 21 lektioner, Quiz, Dagens fråga, Samtidighetsjakten, För lärare**: Hela skolspåret försvinner utan ersättning (konceptet: "Lärare får ingenting"). (drabbar: lärare, elever 9-15)
- **Fem språk (sv, en, de, es, fr)**: Prototypen är bara svensk; ~76 000 textobjekt i översättning blir skuld, inte tillgång. Besökare utan svenska klarar sig inte. (drabbar: icke-svensktalande)
- **Bilder (1 609 händelsebilder, 12 bildlager)**: Stämning och riktiga bilder från Commons försvinner ur gränssnittet. (drabbar: alla, särskilt barn)
- **De 22 lagren, 8 förvalen och kategorifiltren**: Man kan inte längre blanda (krig + klimat). Det är avsikten, men kraftanvändare förlorar kontroll. (drabbar: kraftanvändare)
- **Platt vy, Gammal karta, regionvyn, fritt drag/zoom/pinch**: Inga kartor att utforska fritt; klotet rör sig bara av händelsen. Nära 3D-känslan försvinner. (drabbar: alla som vill utforska)
- **Riken, gränser, religioner och krigsområden som kartlager**: Det mest "historiska" kartinnehållet (vem styrde var) försvinner; bara punkter återstår. (drabbar: alla)
- **33 turer med stegknappar, Kom igång, Börja här**: Berättade vägar ersätts av Spela på ett kapitel (4 källkritikturerna är inte med). (drabbar: nybörjare, lärare)
- **Figurer (3D) och 126 animationer, Jordens läge, Spel, Affisch, 26 provlägen**: DasKrokodil har uttryckligen bett om att behålla figurer och animationer om det går. Rummet tar bort dem och nämner dem inte. (drabbar: DasKrokodil, barn)
- **Personer och Kvinnors historia som egna teman**: Blir ett filter i Sök som inte är byggt. (drabbar: särskilda läsare)
- **Innehållsvarningar, Fokusläget för korta krig, Menyn Om/Dela**: Förintelsevarningen försvinner i praktiken; Dela/Om (licenser, Om källorna) har ingen plats. (drabbar: känsliga läsare, källnyfikna)
- **Adress till läget, Tillbaka, delning**: Dagens sajt har adresshantering (controllers/address.js); Rummet har ingen. (drabbar: alla som delar)

## Värsta fallet
Om Rummet byggs som ersättare för sajten: skolspåret (21 lektioner, quiz), fem språk, bilder, riken som kartlager, figurer och animationer och exakta årtal raderas på en gång. Kvar blir en tung (6,9 MB), grov (14 epoker) tidsresa vars bästa idé är en fysisk glob som inte finns, med en tangentbordsbrutten och skärmläsarfientlig sidoskärm. Samtidigt visas ofta att "Källorna skiljer sig" under vecket och mammutarnas startår (en visningsgräns, ingen källuppgift) som ett spann. Och det raderade är sådant DasKrokodil bett att få behålla. 12-18 dagars bygge plus hårdvara som ligger utanför kod, ej provad med riktiga människor.

## Rader att rädda

- Hem som startbild: den kuraterade samtidigheten (pyramiden + mammutarna) i stället för tom glob; 0 tryck till flaggskeppet.
- Källraden under varje text med titel, licens, kontrolldatum och status, alltid synlig utan tryck, med ett Källa-kort för alla källor (men flytta notisen "Källorna skiljer sig" in i raden).
- De åtta rummen som gruppering av de 15 kategorierna: täcker 4 365 av 4 365 (jag räknade in alla i loopen), och dagens 22 teman som kapitel inom rum.
- Spela: temat från första till sista händelsen med "slut på temat" och avbrott vid första vridning (men med notisen i väntetiden och varning för Förintelsen).
- Knappen Samtidigt: nio händelser från alla rum, minst 1 500 km isär, "9 av 87" synligt. På Hastings gav den en bra lista (Nizamiyya, Minsk, Marrakech, Krabbnebulosan).
- Sök som en enda ruta på översta nivån (med tangentbordsfixen).
- ?apparat=1: ingen sökning, ingen text på klotet, texten på en sidoskärm, för projektion och fysisk glob.
- QR-till-källa-idén på en fysisk enhet (med en riktig QR-kod).
- Lägeslamporna Tema/Tid/Händelse plus rubrikraden ("Krig och fred > 1000-1200 > 3/19") som "var är jag"-indikator.
- Ratten som ett extra tangentbords-/drag-sätt bredvid vanliga reglage, inte i stället för dem.
- Ljuset som byter ton med tiden (blått i djup tid, bärnsten i nutid): kostar nästan inget.
- Principen "inget ovanpå globen, text bredvid": rätt för alla små skärmar och projektion.

## Ej provat

- Riktig skärmläsare (NVDA/VoiceOver/TalkBack): bara tillgänglighetsträd och klick
- Safari och Firefox
- Riktig telefon och riktiga fingrar (CDP-touch)
- Dagens sajts kontroller och MB mätta av mig (jag mätte bara Rummet)
- Riktiga människor och språk andra än svenska
- Bildfrekvens (programvaru-GL)
- Läsbarhet av Spela-tempot för barn
