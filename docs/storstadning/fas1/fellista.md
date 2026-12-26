# Storstädningen (#4572), fas 1: fellista

Syntesen av fem testpass (t1 till t5) mot grenen i `arbetskopia av main 0aeb1e00`. Inget i repot är ändrat och inget har skrivits till GitHub. Maskinläsbar lista: `fellista.json`.

Skärmbilderna i `bevis/` är nedskalade (högst 1000 px bred, 128 färger) och är bara första bilden per fynd; övriga bevis (skript, mätfiler, fler bilder, cirka 630 MB) ligger kvar i arbetsmappen och checkas inte in.

## Sammanfattning

- Rapporterade fynd från testarna: 49. Efter sammanslagning av dubbletter: **46** slutliga fynd (3 dubbletter slogs ihop: Gammal karta-frysningen, sökfältets platshållare, små tryckytor).
- Per allvar: krasch 1, stänger-ute 2, faktafel 2, stör 16, kosmetiskt 25.
- Allvar ändrades av Syntesen för två fynd: F-02 (Hoppa till år i liggande telefon) och F-03 (evig laddning) från stör till stänger-ute, och F-01 fick högsta allvar av de två ihopslagna (krasch).
- Stickprov: 12 fynd kontrollerades mot koden eller i egen webbläsare (port 8816), **11 återskapades**; ett (F-04, 0 källor/källkontrollerad vid misslyckad laddning) stöds av koden men återskapades inte i egen körning. Ingen testares uppgift visade sig fel.

### Antal per allvar och testområde (ihopslagna fynd räknas i varje område de kom från)

| Område | krasch | stänger-ute | faktafel | stör | kosmetiskt | Summa |
|---|---|---|---|---|---|---|
| Lager och förval | 1 | 0 | 0 | 2 | 3 | 6 |
| Teman och turer | 0 | 0 | 1 | 1 | 8 | 10 |
| Menyer och provlägen | 1 | 1 | 0 | 3 | 4 | 9 |
| Språk och skärm | 0 | 0 | 0 | 4 | 8 | 12 |
| Slumpklick, trasigt, tangentbord | 0 | 1 | 1 | 6 | 4 | 12 |

### Antal per orsaksgrupp

| Orsaksgrupp | Fynd | Värsta allvar | Id |
|---|---|---|---|
| Gammal karta / Upptäcktsresor | 1 | krasch | F-01 |
| Tysta datafel / inläsning | 8 | stänger-ute | F-03, F-04, F-12, F-13, F-14, F-15, F-22, F-23 |
| Liggande telefon / låg skärm | 3 | stänger-ute | F-02, F-18, F-19 |
| Teman: källor | 2 | faktafel | F-05, F-21 |
| Hårdkodad svenska i andra språk | 8 | stör | F-06, F-07, F-08, F-09, F-24, F-25, F-26, F-27 |
| Lager och förval | 5 | stör | F-10, F-11, F-40, F-41, F-42 |
| Tangentbord och fokus | 3 | stör | F-16, F-17, F-28 |
| Provlägen (bara dev-bygget) | 1 | stör | F-20 |
| Avklippt text på mobil | 6 | kosmetiskt | F-30, F-31, F-32, F-33, F-34, F-45 |
| Teman och turer: innehåll | 3 | kosmetiskt | F-35, F-36, F-37 |
| Tillgänglighet: kontrast och tryckytor | 3 | kosmetiskt | F-43, F-44, F-46 |
| Länkfel utan besked | 2 | kosmetiskt | F-38, F-39 |
| Tomma och avklippta tillstånd | 1 | kosmetiskt | F-29 |

## De 15 värsta fynden

### F-01 [krasch] Kom igång fryser sidan i 50-60 sekunder när kartläget Gammal karta är på

- Område: Meny > Hjälp > Kom igång, Gammal karta  
- Orsaksgrupp: Gammal karta / Upptäcktsresor  
- Källfynd: t3-menyer-provlagen-001, t1-lager-forval-001  
- Skärm: 1280x800 dator (samma sak vid 400x800 mobil: sidan svarar inte inom 4 s, två gånger)  
- Adress: http://localhost:8813/index.html (sedan Meny > Gammal karta)
- Steg:
  1. Öppna index.html på dator (1280x800), vänta tills globen visas
  2. Tryck Meny, välj Gammal karta (#btn-discovery), vänta 2,5 s
  3. Tryck Meny, tryck Kom igång (#btn-intro)
  4. Försök göra något på sidan (provat med att fråga sidan om tid var 5:e sekund)
- Förväntat: Kom igång-dialogen öppnas på ungefär en halv sekund, som i globläget (302 ms).
- Utfall: Huvudtråden är blockerad: sidan svarade först efter 51 s (körning 1) och 60 s (körning 2); globläget svarade efter 0,3 s. Profil (CDP, 1280x800): cirka 23 s canvas fill och 17,5 s drawImage, mest i layers/area-style.js rad 71 och 80 och inRings i layers/discovery.js rad 100. Mobil 400x800: två körningar hänger över 4 s var. Menyrundan hade samma klicktimeout för kom-igang i Gammal karta vid både 400x800 och 1280x800. Inga konsolfel. Skärmbild saknas eftersom skärmbilden själv hängde.
- Bild: bevis/t1-lager-forval-discovery-2000-400.png
- Övrigt bevis: (arbetsmapp, ej incheckad) bevis/t1-lager-forval-alla-1280x800.json; (arbetsmapp, ej incheckad) bevis/t1-lager-forval-alla-400x800.json; (bevisbild finns bara i arbetsmappen: t1-lager-forval-discovery-ensam-efter-spela-400.png); (arbetsmapp, ej incheckad) bevis/t1-lager-forval-tung-1280x800.json
- Stickprov: återskapad (egen körning: Kom igång i Gammal karta 41,8 s, dator 1280x800)
- Anmärkning: Sammanslaget från t3-001 (krasch) och t1-001 (stör): samma orsak, tung ritning av Gammal karta/Upptäcktsresor (layers/area-style.js, layers/discovery.js). Högsta allvar behålls. Rättas direkt enligt planen (krasch), men kräver prestandaarbete, inte en enradsändring.

### F-02 [stänger-ute] Hoppa till år-rutan är 431 px hög, går ut ur skärmen i liggande telefon och går inte att rulla

- Område: Hoppa till år (#year-jump > #jump-pop)  
- Orsaksgrupp: Liggande telefon / låg skärm  
- Källfynd: t3-menyer-provlagen-003  
- Skärm: 800x380, 740x360, 667x375, 568x320 (liggande telefon); 844x390 ingår i körningen  
- Adress: http://localhost:8813/index.html
- Steg:
  1. Öppna index.html med telefon i liggande läge (till exempel 740x360 med touch)
  2. Tryck på det stora årtalet
  3. Försök nå tidsintervallknapparna under "Välj ett tidsintervall"
- Förväntat: Rutan ryms i skärmen eller går att rulla så att alla knappar går att nå.
- Utfall: UPPMÄTT: rutan är [6, y, 386, 431] i alla storlekar och går ut under skärmens nederkant (till exempel 740x360: nederkant 516 mot 360); ingen rullningsyta inuti (rull=[]). De nedre intervallknapparna är avskurna. 2 körningar per storlek, samma resultat varje gång.
- Bild: bevis/t3-liggande-740x360-ar-hoppa-1.png
- Övrigt bevis: (arbetsmapp, ej incheckad) skript-t3-menyer-provlagen/kor-liggande.log; (arbetsmapp, ej incheckad) skript-t3-menyer-provlagen/ut-liggande.json
- Stickprov: återskapad (egen körning 740x360: rutan 431 px hög, y=85, ingen rullning)
- Anmärkning: Omklassad av Syntesen från stör: knapparna under "Välj ett tidsintervall" går inte att nå alls.

### F-03 [stänger-ute] Laddas three.js eller main.js inte står "Laddar globen…" för evigt, utan fel eller tidsgräns

- Område: Start / modulinläsning (index.html, js/main.js)  
- Orsaksgrupp: Tysta datafel / inläsning  
- Källfynd: t5-slump-trasigt-tangentbord-002  
- Skärm: mobil 400×800  
- Adress: http://localhost:8815/
- Steg:
  1. Blockera vendor/three/0.160.0/three.module.min.js (eller js/main.js) med route.abort
  2. Öppna / på 400×800
  3. Vänta 6 s
- Förväntat: Efter en rimlig tid ett meddelande med möjlighet att försöka igen. noscript-texten räcker inte här eftersom JavaScript är på.
- Utfall: "Laddar globen…" står kvar (vid 6 s, ingen ändring) och inget meddelande eller omladdningsknapp visas; bara en konsolrad "Failed to load resource: net::ERR_FAILED". Sidhuvud och tidslinjens knappar syns men gör ingenting. Uppmätt: loading-rutan synlig, 1 konsolfel, 1 nätfel, båda körningarna.
- Bild: bevis/t5-slump-trasigt-tangentbord-g4-three-avbruten-o1.png
- Stickprov: ej provad av Syntesen
- Anmärkning: Omklassad från stör: besökaren ser "Laddar globen…" för evigt utan besked eller väg ut. Orsaken är utanför appen (blockerat skript), så värdet är i ett tidsgräns-besked.

### F-04 [faktafel] Faktaruta som inte får sin text står kvar på "Laddar…" med "0 källor" men "källkontrollerad"

- Område: Faktarutan (detaljfil per period, js/model.js loadPeriod/loadEventDetails)  
- Orsaksgrupp: Tysta datafel / inläsning  
- Källfynd: t5-slump-trasigt-tangentbord-006  
- Skärm: mobil 400×800  
- Adress: http://localhost:8815/#y=1914
- Steg:
  1. Öppna / på 400×800, vänta tills sidan är inläst
  2. Sätt webbläsaren offline (eller blockera data/genererat/handelser-1900-1945.json)
  3. Gå till #y=1914, öppna Samtidigt och tryck på händelsen "Ett elektriskt kylskåp för hemmet börjar tillverkas"
  4. Vänta 2,5 s
- Förväntat: Ett felbesked i rutan, och ingen uppgift utan källa (källpolicyn: en uppgift utan källa inom ett tryck är ett faktafel).
- Utfall: Rutan visar titel, år 1914, plats Chicago och kategori men texten är "Laddar…" kvar (ingen tidsgräns), raden säger "Källor och osäkerhet · 0 källor · Händelsen: källkontrollerad" och en trasig bildikon står vid rubriken. Alltså en uppgift utan en enda källa med påståendet källkontrollerad. Verkar fel eftersom 0 källor och statusen källkontrollerad motsäger varandra; hur det ska se ut avgör ägaren. Uppmätt (alerts "detail-loading: Laddar…") i två körningar.
- Bild: bevis/t5-slump-trasigt-tangentbord-i1-offline-detalj.png
- Stickprov: kodgenomgång: fel loggas bara med console.warn (render.js:148); inte återskapad i egen körning
- Anmärkning: Påstår "källkontrollerad" med 0 källor medan texten laddas/misslyckas. Fakta i sig är inte fel, men uppgiften visas utan källa.

### F-05 [faktafel] Temakortet har ingen källa eller källknapp för 20 av 22 teman, fast inledningen innehåller sakpåståenden

- Område: Teman (kort, källpolicy)  
- Orsaksgrupp: Teman: källor  
- Källfynd: t2-teman-turer-001  
- Skärm: 400×800 och 1280×800  
- Adress: http://localhost:8812/index.html#y=-7999&f=theme:mat
- Steg:
  1. Öppna Meny > Visa > Teman (mobil) eller Teman (dator)
  2. Välj till exempel Mat och grödor eller Himlen
  3. Läs temakortet till slutet (rulla ned) och leta efter Källor/Källa
- Förväntat: Källpolicyn: en uppgift ska ha en källa inom ett tryck. Inledningen i temakortet ska ha en källknapp (koden stödjer det: panel.showSelection tar emot sources).
- Utfall: UPPMÄTT i data/teman.json: bara teknik (1 källa) och manniskoarter (via artraderna) har källor; de 20 övriga har inget sources-fält. Temakortet för t.ex. Mat nämner 'Tetteh Quarshies kakaoträd på Guldkusten 1879' och Himlen nämner 'NASA:s förmörkelsekataloger (Fred Espenak)' utan länk. Kortet slutar med 'Kartlager … Alla händelser i temat visas oavsett dina kategorival' och ingen källrad. SETT i kortets DOM (22 av 22 teman, mobil). Jag påstår inte att något är fel i texterna, bara att källan inte nås inom ett tryck; varje händelse i listan har egna källor ett tryck längre in.
- Bild: bevis/t2-dator-temakort-botten-himlen.png
- Övrigt bevis: (arbetsmapp, ej incheckad) skript-t2-teman-turer/ut/data-kontroll.json; (arbetsmapp, ej incheckad) skript-t2-teman-turer/ut/fokustitel-mobil.json
- Stickprov: återskapad (data/teman.json: 2 av 22 teman har sources)
- Anmärkning: Källpolicy: kräver att källor öppnas och läggs till, får inte skrivas ur minnet. Rättas därför INTE direkt; föreslås som eget issue med beslut-krävs. Siffran 20 av 22 stämmer.

### F-06 [stör] Svensk text i aria-label och title på globens händelseetiketter i en, de, es och fr

- Område: Språk / etiketter på globen  
- Orsaksgrupp: Hårdkodad svenska i andra språk  
- Källfynd: t4-sprak-skarm-001  
- Skärm: 400×800 och 1280×800 (768×1024 inte mätt separat; samma kod)  
- Adress: http://localhost:8814/index.html?lang=en#y=100 (och lang=de, es, fr)
- Steg:
  1. Öppna http://localhost:8814/index.html?lang=en#y=100 (samma med de, es, fr)
  2. Läs attributen aria-label och title på button.glabel (etiketterna vid markörerna på globen), även efter Samtidigt-panelen och i rike-, krig- och temafokus
  3. Mät samma sak på 400×800 och 1280×800
- Förväntat: Hela etiketten på valt språk, till exempel "The Thule people reach Greenland, c. 1200–1299: ongoing in the year you are at, major event, uncertain data"
- Utfall: Händelsens namn är översatt men svansen är svensk: "…: pågår vid året du står på, viktig händelse, osäker uppgift" / "har redan hänt" / "kommer senare". title visas som hovertext och aria-label läses av skärmläsare. Koden: js/layers/events.js rad 69 (hårdkodad svenska). Uppmätt i 4 språk × 2 skärmar över 13 flöden, återskapad i två separata körningar (probe5 och probe6).
- Bild: ingen bild (se övrigt bevis)
- Övrigt bevis: (arbetsmapp, ej incheckad) skript-t4-sprak-skarm/probe5-ut.json; (arbetsmapp, ej incheckad) skript-t4-sprak-skarm/probe6-ut.json
- Stickprov: återskapad (kod: js/layers/events.js:69 describeMarker)

### F-07 [stör] Svensk text i etiketterna på krigets tidslinje (stor händelse, osäkert datum, Slutkort, Läget i dag)

- Område: Språk / krigsfokus  
- Orsaksgrupp: Hårdkodad svenska i andra språk  
- Källfynd: t4-sprak-skarm-002  
- Skärm: 400×800 och 1280×800  
- Adress: http://localhost:8814/index.html?lang=en#y=100 (Sök > Krig)
- Steg:
  1. Öppna ?lang=en#y=100, Meny > Visa > Sök, flik Krig, välj Puniska krigen
  2. Läs aria-label och title på div.wmark i tidslinjen under
  3. Upprepa med de, es, fr och på 400×800 och 1280×800
- Förväntat: Etiketter som "The Battle of Zama, 202 BC, major event" på valt språk
- Utfall: "The Battle of Zama, 202 BC, stor händelse", "The Battle of Cannae, 216 BC, osäkert datum", "Carthage is destroyed, 146 BC, stor händelse · Slutkort: hur kriget slutade, 146 BC" (samma mönster i de, es, fr). Koden: js/controllers/story.js rad 48 och 54. Uppmätt, återskapad på två skärmar (probe6 på 400 och 1280).
- Bild: ingen bild (se övrigt bevis)
- Övrigt bevis: (arbetsmapp, ej incheckad) skript-t4-sprak-skarm/probe6-ut.json
- Stickprov: återskapad (kod: js/controllers/story.js:48 och 54)

### F-08 [stör] "Fram till" (svenska) står kvar som synligt prefix på krigets kapitelnamn i en, de, es och fr

- Område: Språk / krigsfokus  
- Orsaksgrupp: Hårdkodad svenska i andra språk  
- Källfynd: t4-sprak-skarm-003  
- Skärm: 1280×800 (samma text i DOM på 400×800)  
- Adress: http://localhost:8814/index.html?lang=de#y=100 (Sök > Krig)
- Steg:
  1. Öppna ?lang=de#y=100, Meny > Visa > Sök, flik Kriege, välj Die Punischen Kriege
  2. Titta på kapitelnamnen längs tidslinjens överkant
- Förväntat: Kapitelnamn på tyska, till exempel "Bis zur Schlacht bei Zama"
- Utfall: Synligt i bild: "Fram till Die Schlacht bei den Ägatische…", "Fram till Die Schlacht bei Zama", "Fram till Karthago wird zerstört". Samma i en ("Fram till The Battle of Zama"), es och fr. Koden: js/controllers/story.js rad 33 (label och title byggs med hårdkodad "Fram till"). Mätt i alla fyra språk (probe9) och i en andra körning (probe6).
- Bild: bevis/t4-sprak-skarm-de-1280-krig-fram-till.png
- Stickprov: återskapad (kod: js/controllers/story.js:33 "Fram till")

### F-09 [stör] Rikets ytkurva i faktarutan är på svenska i en, de, es och fr (rubrik, topptext, bildtext, aria-label)

- Område: Språk / faktaruta för stater och områden  
- Orsaksgrupp: Hårdkodad svenska i andra språk  
- Källfynd: t4-sprak-skarm-004  
- Skärm: 400×800 (bild) och 1280×800 (mätt)  
- Adress: http://localhost:8814/index.html?lang=en#y=100 (Sök > Stater och områden)
- Steg:
  1. Öppna ?lang=en#y=100, Meny > Visa > Sök, flik States and areas, välj första träffen (Anuradhapura Kingdom)
  2. Fäll ut "How the empire changed" i faktarutan
  3. Läs kurvans rubrik, toppnotering och bildtext; läs aria-label på svg.ac-svg
- Förväntat: Kurvan med rubrik, topptext och källnotering på valt språk, och tal formaterade efter språket
- Utfall: Rubrik "YTA ÖVER TID", topptext "Störst 74 000 km², från år 291 BC", bildtext "Ytan enligt kartdata (Cliopatria). Källornas siffror kan skilja sig, se faktarutan." och aria-label "Rikets yta över tid, störst 74 000 km² år 291 BC" i engelskan; samma på tyska ("Störst 40 000 km², från år 371"), spanska och franska ("Störst 75 000 km², från år 439"). Talen formateras alltid med sv-SE (mellanslag som tusentalsavgränsare, "milj. km²"). Koden: js/ui/areacurve.js rad 11-16, 68-76. Återskapad i probe4, probe6 (400 och 1280) och i bild.
- Bild: bevis/t4-sprak-skarm-en-400-rike-storst-fran-ar.png
- Stickprov: återskapad (kod: js/ui/areacurve.js:12-14, 68, 76)

### F-10 [stör] Rymdobjekt i rörelse syns när alla lager är avstängda, och 'Alla lager är avstängda.' stämmer inte

- Område: Lager: förvalet Bara kartan, knappen Stäng av alla, raden Rymdobjekt i rörelse (utanför de 23 lagerraderna)  
- Orsaksgrupp: Lager och förval  
- Källfynd: t1-lager-forval-002  
- Skärm: 400×800 och 1280×800  
- Adress: index.html#y=2000&l=
- Steg:
  1. Öppna index.html#y=2000&l= (inga lager)
  2. Meny > Visa > Lager > Fler val, tryck Bara kartan, sedan Stäng av alla
  3. Läs statusraden och titta på globen och på raden under årtalet
  4. Stäng sedan av rutan Rymdobjekt i rörelse längst ned i Lager, ladda om sidan och titta igen
- Förväntat: Bara kartan ('Bara kartan, utan lager') och Stäng av alla ('Alla lager är avstängda.') visar ingenting utom grundkartan.
- Utfall: UPPMÄTT (båda storlekarna): globens dataattribut rymdobjekt = 3 före och efter både Bara kartan och Stäng av alla, rutan Rymdobjekt i rörelse förblir ikryssad, tre banor med satelliter och raden 'Schematiska banor, inte verkliga positioner eller höjder' + 'Stanna banorna' syns, och statusraden säger 'Alla lager är avstängda.'. Även Ögonblick förblir på (adressen blir l=moments). Rutan har ingen koppling till förvalen: att stänga den ändrar inte vyn (Bara kartan fortsätter vara tryckt), ändras inte i adressen utan sparas i localStorage (hg-rymdobjekt) och gäller efter omladdning. Raden är den 24:e raden i Lager men saknar data-layer och finns inte i de 23.
- Bild: bevis/t1-lager-forval-rymd-barakartan-2000-1280.png
- Övrigt bevis: (arbetsmapp, ej incheckad) bevis/t1-lager-forval-rymd-1280x800.json; (arbetsmapp, ej incheckad) bevis/t1-lager-forval-rymd-400x800.json; (bevisbild finns bara i arbetsmappen: t1-lager-forval-rymd-barakartan-2000-400.png)
- Stickprov: återskapad (egen körning: Rymdobjekt kvar = 3 och ikryssad efter Bara kartan och Stäng av alla; status "Alla lager är avstängda.")

### F-11 [stör] Förvalet Människans spridning visar ingenting av spridningen vid startåret och förklarar det inte där man väljer

- Område: Lager > förvalet Människans spridning  
- Orsaksgrupp: Lager och förval  
- Källfynd: t1-lager-forval-003  
- Skärm: 400×800 och 1280×800  
- Adress: index.html#y=1066&l=
- Steg:
  1. Öppna index.html#y=1066&l=
  2. Meny > Visa > Lager, tryck förvalet Människans spridning
  3. Stäng Lager och titta på globen vid 1066 och vid 1500 och 3001 f.Kr.
- Förväntat: Förvalet visar människans spridning, eller säger tydligt i förvalsraden att datat bara finns före cirka 10 000 f.Kr.
- Utfall: UPPMÄTT/SETT: förvalet tänder Händelser (68) och Människans spridning, men spridningslagret ritar ingenting vid 1066, 1500 och 3001 f.Kr. (uppmätt när lagret tänds ensamt: skillnad mot baslinjen 0 px, förutom 530/622 px fokusring vid 1066). Bilden ser ut som vanliga händelser. Förklaringen 'Ingen data för året · data till cirka 10 000 f.Kr.' och 'Rörelser och handel: 2 av 2 på · 1 saknar data här' finns bara inne i den hopfällda Fler val, inte vid förvalsknappen, och förvalet flyttar inte året. Förvalets beskrivning säger bara 'Hur människan spreds över jorden (förhistoria).'
- Bild: bevis/t1-lager-forval-forval-spridning-1066-400.png
- Övrigt bevis: (arbetsmapp, ej incheckad) bevis/t1-lager-forval-forval-1280x800.json; (arbetsmapp, ej incheckad) bevis/t1-lager-forval-forval-400x800.json; (bevisbild finns bara i arbetsmappen: t1-lager-forval-forval-spridning-panel-1280.png)
- Stickprov: ej provad av Syntesen
- Anmärkning: Beteendet (inget syns vid startåret) kan vara avsiktligt täckningsbegränsning; kräver beslut om hur det ska förklaras.

### F-12 [stör] Fel i en grunddatafil visar rå teknisk text ("Failed to fetch"), oöversatt, utan väg vidare

- Område: Start / datainläsning (js/main.js:1556-1559, js/model.js:650-653)  
- Orsaksgrupp: Tysta datafel / inläsning  
- Källfynd: t5-slump-trasigt-tangentbord-001  
- Skärm: mobil 400×800  
- Adress: http://localhost:8815/
- Steg:
  1. Starta en webbläsare på 400×800 med sv-SE och blockera en grunddatafil med Playwright route (data/genererat/handelser.json, data/genererat/riken.json, data/funfacts.json, data/land.json eller data/styles.json)
  2. Öppna /
  3. Vänta 6 s och läs Laddar-rutan och skärmbilden
  4. Upprepa med svar 500 och med trasig JSON för handelser.json, samt med ?lang=en och ?lang=de
- Förväntat: Ett begripligt, översatt meddelande på sidans språk med en knapp Försök igen (eller omladdning), utan tekniska felord eller filvägar.
- Utfall: Mitt på den tomma skärmen står "Globen kunde inte starta: Failed to fetch". Meningen är hårdkodad på svenska och är exakt densamma på ?lang=en och ?lang=de (uppmätt), efterföljd av webbläsarens engelska felord. Vid svar 500 står "Kunde inte läsa data/genererat/handelser.json (500)" (filvägen visas) och vid trasig JSON "Expected property name or '}' in JSON at position 14 …". Sidhuvudet, åtgärdsknapparna och tidslinjen ritas som vanligt (13 knappar syns) så sidan ser levande ut men globen saknas och inget går att göra. Ingen omladdningsknapp. Uppmätt för alla fem filerna: handelser.json och funfacts.json i två körningar var, riken.json, land.json och styles.json i en körning vardera.
- Bild: bevis/t5-slump-trasigt-tangentbord-b1-handelser-avbruten-o1.png
- Stickprov: återskapad (kod: js/main.js:1556-1559 hårdkodad svenska + err.message)

### F-13 [stör] En rikesfil som inte laddas (Romarriket) lämnar riket tyst saknat på kartan, med 11–15 upprepade konsolfel

- Område: Lagret Stater och områden / data/empires/<rike>.json (js/model.js loadEmpire)  
- Orsaksgrupp: Tysta datafel / inläsning  
- Källfynd: t5-slump-trasigt-tangentbord-003  
- Skärm: mobil 400×800  
- Adress: http://localhost:8815/#y=100&c=41,12,3
- Steg:
  1. Blockera data/empires/romarriket.json med route.abort
  2. Öppna /#y=100&c=41,12,3 på 400×800
  3. Jämför med samma adress utan blockering
- Förväntat: Riket ritas, eller en synlig anmärkning att ett rike inte kunde läsas in; ett enda felmeddelande.
- Utfall: Romarrikets färgade yta och gräns över Medelhavet saknas helt jämfört med körningen utan blockering (sett i två jämförbara skärmbilder), och ingen text förklarar varför. Konsolen fylls med upprepade "TypeError: Failed to fetch at loadEmpire": 15, 14 och 11 fel i tre körningar, mot 0 utan blockering (uppmätt).
- Bild: bevis/t5-slump-trasigt-tangentbord-h3-bas-rike-ej-avbruten.png
- Övrigt bevis: (bevisbild finns bara i arbetsmappen: t5-slump-trasigt-tangentbord-h3-rike-avbruten-vy.png)
- Stickprov: ej provad av Syntesen

### F-14 [stör] Bildlager vars bild saknas (Nattljus) står som påslaget men visar inget och säger inget

- Område: Bildlager (js/layers/images.js)  
- Orsaksgrupp: Tysta datafel / inläsning  
- Källfynd: t5-slump-trasigt-tangentbord-004  
- Skärm: mobil 400×800  
- Adress: http://localhost:8815/#y=2016&l=events,nattljus
- Steg:
  1. Blockera images/lager/** med route.abort
  2. Öppna /#y=2016&l=events,nattljus på 400×800
  3. Vänta 6 s och titta på globen
- Förväntat: Ett synligt besked i lagermenyn eller som en rad att bilden inte kunde läsas, eller att lagret slås av.
- Utfall: Inget syns på globen (ingen nattbelysning) och ingen text visas för besökaren; enda spåret är konsolvarningen "Bildlagret kunde inte läsa images/lager/nattljus-2016.jpg" och ett nätfel. alerts-listan i sidan är tom (uppmätt, två körningar).
- Bild: bevis/t5-slump-trasigt-tangentbord-h1-lagerbild-avbruten-o1.png
- Stickprov: ej provad av Syntesen

### F-15 [stör] Offline: turstart och årshopp misslyckas tyst, 109 konsolfel och inget besked om nätet

- Område: Hela sidan utan nät (turer, årshopp, platt vy)  
- Orsaksgrupp: Tysta datafel / inläsning  
- Källfynd: t5-slump-trasigt-tangentbord-007  
- Skärm: mobil 400×800  
- Adress: http://localhost:8815/#y=1914
- Steg:
  1. Öppna / på 400×800, vänta tills allt är inläst
  2. Sätt context.setOffline(true)
  3. Gå till #y=1914, öppna Turer och tryck på första turen, byt till Platt karta
- Förväntat: Ett tydligt besked att nätet saknas (en rad) och att turen inte kunde öppnas.
- Utfall: Turen öppnas inte och inget besked visas (data/turer/hur-vet-vi-det-har.json misslyckas, tur-kortet uppstår aldrig); vid årshoppet till 1914 står skärmläsarmeddelandet "År 1914: 0 händelser" och listan fylls först när andra anrop svarar. Sammanlagt 109 konsolfel och 61 misslyckade anrop under de fem stegen, 0 synliga besked (alerts tom) i två körningar. Offlinestart (sidan helt utan nät) är inte provad eftersom ingen service worker finns (grep): webbläsarens egen felsida gäller.
- Bild: bevis/t5-slump-trasigt-tangentbord-i1-offline-tur.png
- Övrigt bevis: (arbetsmapp, ej incheckad) skript-t5-slump-trasigt-tangentbord/ut-trasigt2-h4-handelsebild-avbr-o1.json
- Stickprov: ej provad av Syntesen

## Vad som provades och inte provades per testare

### t1: Lager och förval

Provat:
- 23 lager (alla input[data-layer] i Lager) var för sig, ensamma (övriga släckta), via riktiga tryck i Lager > Fler val, 400×800 och 1280×800, språk sv, fem år (1066, 1500, 3001 f.Kr. (astronomiskt -3000), 1950, 2000): 230 mätpunkter med skärmbildsjämförelse mot en baslinje utan lager (två baslinjer för brus: 0 px vid 1066, 1500, 3001 f.Kr., 1950; 1 318 px vid 2000 på grund av rörliga satelliter), konsolfel, täckningsr …
- Släck igen för samtliga 23 lager på båda storlekarna (46 prov): kryssruta av och bilden åter lika baslinjen (enda skillnad 526/530 px respektive 622 px är fokusringen på Meny-knappen); tänd igen och ur på nytt 46 prov
- 23 lager med kameran över Gamla världen (c=30,45,1) vid 3001 f.Kr. och 1066, båda storlekarna: 92 mätpunkter (visar bland annat att Stater och områden bara ritar en liten etikett för Sumer vid 3001 f.Kr.)
- Särskilda år för lager med smal täckning (mobil, kamera Gamla världen): Nattljus 2016 och 2020, Istidens kust 10001 och 20001 f.Kr., Vegetation 6 000 år sedan 3999 f.Kr. och 5000 f.Kr., Människans spridning 12001 och 40001 f.Kr.; alla ritar inom täckningen och visar raden 'Ingen data för året' utanför
- Alla 8 förval (Visste du?, Översikt, Alla händelser, Bara kartan, Makt och gränser, Linjer och resor, Människans spridning, Framsteg) på 400×800 och 1280×800, tre år vardera (1066, 1500, 3001 f.Kr.): 48 skärmbilder, 16 kontroller att tända lager = data/vyer.json (alla stämmer), Anpassad-märket, statusrad för Framsteg, ingen horisontell scroll, inga konsolfel
- Allt på samtidigt: alla 23 lager tända via tryck, vid fyra år (1066, 1500, 3001 f.Kr., 1950), 400×800 och 1280×800: bildfrekvens (requestAnimationFrame per sekund över 5 s i vila: 58,6–60, ingen skillnad mot inga lager) och timer-lagg (högst 70 ms i vila), tryckbarhet för 9 kontroller plus steg- och skalknappar via elementFromPoint, att Lager går att öppna, konsolfel (en varning, se fynd 001). Första försöket hängde  …
- Uppdelning av tunga fallet (mobil 7 lägen: inga, alla, alla utom Upptäcktsresor, alla utom Upptäcktsresor och Ortelius, bara Upptäcktsresor, Händelser+Stater+Religioner, förvalet Alla händelser; dator 4 lägen): fyra årshopp och 5 s uppspelning per läge med mätning av tid till årtal, huvudtrådens svar, bildrutor per sekund och timer-lagg
- Lagerpanelen på 400×800 och 1280×800: sju hopfällbara grupper öppnade och stängda med klick och med Enter respektive Blanksteg (28 prov, alla ok), alla öppna samtidigt utan överflöd eller horisontell scroll, antalet 'n av m på' uppdaterat vid tändning av sex lager inklusive '1 saknar data här', 15 kategoriknappar av och på (Händelser-märket 54 till 0 och tillbaka, 'n av 15 på' följer; samtliga 15 är under 44 px och r …
- Lagerpanelens texter på fem språk (sv, en, de, es, fr) på 400×800: 97 textrader per språk, alla grupper öppna, ingen oöversatt text (bara 'Religion' och 'Sport', som är samma ord), ingen text som flödar ur rutan, ingen horisontell scroll, inga konsolfel
- Religionsrutans rullning (wheel, tangentbord, programmatiskt): rullar när flera hjulsteg ges (462 av 462 px), så inget fynd loggades; första försöken med ett enda hjulsteg gav 0 och avfärdades som provartefakt
- Hoppa till år med -3000 (tolkas som 3000 f.Kr., rutan stannar öppen med noten 'Tolkat som 3000 f.Kr.'): avsett beteende, inget fynd

Inte provat:
- Jordens läge (d=geologic, ?prova=jorden): provläget är avstängt i källträdet (PROVLAGE=false i js/prova-bygge.js) och kräver dev-bygget, och jag fick inte ändra repot; GISSAT ur kod (js/layers/registry.js:246-250): inget av de 23 lagren har domains, så alla ska vara gråa där
- Riktig grafikmaskin och riktig bildfrekvens: all körning är programvaru-GL i headless Chromium och delades med andra agenters processer, så absoluta tider (och särskilt fynd 001) bör jämföras relativt; bildfrekvensen i vila (58–60 per s) säger lite eftersom ritningen är på begäran
- Platt karta, regionvy och Gammal karta via Meny > Karta för varje lager; jämförelsen av två tider med lager; fokus, tur och lektion med varje lager (bara Fokus på ett krig med Behåll mina lager prövades)
- Religionernas 30+ underrader var för sig (bara att undermenyn bygger och att Religioner tänds)
- Tryck med riktig touch (bara musklick, plus ett syntetiskt svep i religionsrutan); ljud; skärmläsare
- Förvalen och lagerpanelen på andra språk än svenska (panelens texter prövades på fem språk, men inte förvalen med bild)
- Kategoriknapparnas mushovring och tangentbordsfokus (bara klick och aria-pressed provades)

### t2: Teman och turer

Provat:
- 22 teman × mobil 400×800 (sv): Meny > Visa > Teman > välj, mät år, lager, förval, fokusrad, kortets text, klippning, överlapp, 3× Nästa händelse, Lämna Följ (lager och förval återställs, adress rensas); 0 fel i den mätningen. Förintelsen: förvarning klickad. Skärmbild per tema.
- 22 teman × dator 1280×800 (sv): samma flöde via Meny > Visa > Teman, 0 fel; 22 teman × mobil (en): start och text mot data/teman.json (namn, inledning, fokusrad, menyrad, 0 svenska rester).
- Tid och startår: temats första händelse jämförd med data (22 av 22 stämmer, artstemat klipps till -99999 enligt avsikt); lager efter start: Händelser slås på, Resor vid linjer.
- 33 turer × mobil 400×800: startade via Turer-menyn, stegade ALLA spelade steg (307 steg; 5 steg märkta prova hoppas som i appen), per steg: stegräknare, adressens år mot data, kamera lat/lon/zoom mot data, text, rubrik, bild, Nästa nåbar, flödar/klipps, Klar > slutkort > Starta om > Lämna turen. Läs om händelsen tryckt i 222 steg och rätt händelse öppnades. 0 fel i de 33 turerna (resan Mammuten klarade alla tre uppgi …
- 21 lektioner × mobil via Starta som lektion (lärarvägen), 200 steg, 0 fel; 21 lektioner via elevlänk #t=…&m=lektion, 205 steg, Klar > bekräftelsefråga; 3 lektioner: Stanna kvar och Ja, lämna provade (3 av 3 rätt).
- Djuplänk #t=…&s=<id> till sista och mellersta steget i 32 turer (64 länkar): 60 stämmer; Förintelsen visar förvarningen först (väntat), Människans vandring är skriptartefakt (8 spelade steg, inte 13).
- Bakåtgång (Föregående) från sista till första steget i 4 turer (66 steg): räknare, år och kamera stämmer; webbläsarens Bakåt/Framåt i en tur, omladdning mitt i tur, tema → tur, tur → tema: alla rätt.
- Turer-menyn: 33 rader, 21 lektionsknappar, alla 33 rader fälldes ut och Starta nåddes (mobil och dator), inga klippta texter; Teman-menyn: 22 rader.
- Engelska: 3 turer (16 steg) rubrik, text och knappar på en; inga svenska rester. Data: 22 teman och 33 turer kontrollerade i alla fem språk, källor finns i sources.json, händelser finns i events.json (0 saknade, 0 utkast): inga fynd.
- Dator 1280×800: 4 turer (30 steg) och 2 lektioner stegade, 0 fel i turerna. Klick på Läs om händelsen tar cirka 4 s och bildfrekvensen är cirka 2,6 bilder/s (UPPMÄTT, programvaru-GL i den här miljön; inte representativt för riktiga enheter).
- Grov tid per tur (mobil, programvaru-GL): tryck på Starta till första steget 2,4–3,9 s (snitt 3,0 s), kameraflygning per steg 0,6–1,0 s i snitt (högst 1,4 s), hela turen 11–150 s inklusive mina avläsningar; tabell i (arbetsmapp, ej incheckad) skript-t2-teman-turer/ut/tider.json.
- Konsol: 0 fel och 0 varningar utom WebGL-meddelandet 'GPU stall due to ReadPixels' (miljön; filtrerat bort, 44 rader i tur- och temakörningarna, de flesta körningar 0–4).

Inte provat:
- 5 jordens-turer (data/turer/jordens/*): bara förhandsvisning bakom ?geologi=1/?prova=jorden, inte bland de 33; inte provade.
- Alla 33 turer × dator och alla 21 lektioner × dator: bara 4 respektive 2 gjordes fullt (tidsskäl; programvaru-GL gör dator cirka 10 s per steg). Ett första dator-försök gav falska fel pga. Playwright-timeouts och kasserades.
- Riktig bildfrekvens, laddtid över nät och minne på telefon: går inte att mäta här.
- Faktainnehåll i tursteg och temalistor: inte kontrollerat mot källor (utanför uppgiften); bara att källor finns och att år/plats i appen stämmer med datan.
- Lyssna-knappen (talsyntes), utskrift av elev- och lärarblad, Visa på duken (v=duk), QR i lektionsbandet: inte provade.
- Språken de, es, fr i tur- och temagränssnittet på skärm: bara datakontroll (inga luckor), inte visuellt.
- Liggande telefon (landscape), 600 px högt fönster och tangentbordsnavigering i turkortet: inte provade.

### t3: Menyer och provlägen

Provat:
- Menyer och undermenyer: 18 ytor x (öppna, Escape, kryss, fokus, fokusfälla Tab/Shift+Tab 14+14 för 3 modala dialoger) i 6 lägen (glob, platt karta, gammal karta, jämför, jordens läge, jordens läge platt) vid 400x800 och 1280x800 på svenska: inga konsol-, sid- eller nätverksfel, ingen horisontell scroll, fokus går tillbaka till öppnaren
- Menyrunda i jämförläget vid 400x800 och 1280x800 (rättad körning), iPad 820x1180 och liggande telefon 800x380; liggande telefon vidare vid 740x360, 667x375, 568x320 med 8 dialoger x 2 körningar
- 156 ordnade par av ytor (A öppen, sedan B) vid 400x800 glob: aldrig två ytor öppna på en gång, ingen överlappning; tryck på årtalet medan en annan yta är öppen kontrollerat 2 gånger vid 400 och 1280 (ingen avvikelse)
- Språkpass: 10 ytor x 4 språk (de, fr, es, en) vid 400x800 glob, inga fel, bara sökfältets platshållare avskuren
- Provlägen: 35 namn (27 lägen, av, kombinationer, ogiltiga namn) vid 400x800 och 1280x800: inga konsol-, sid- eller nätverksfel, ingen tom vy, ingen horisontell scroll; 25 lägen aktiverades på riktigt (prova2) vid 400 och 1280; noteringens placering mätt för 13 lägen vid 7 bredder (320 till 1280)
- URL-parametrar och hash-nycklar: cirka 230 fall vid 400x800 (y, y2, p, c, f, l, k, g, t, s, j, js, u, m, v, r, d, ma, lang, presentation, jamfor, kort, ar, visa, tur, skola, textur, spel.html, affisch-a.html, extremvärden och ogiltiga värden) och cirka 130 fall vid 1280x800; j och u verifierades separat med 8 s väntan (2 körningar vid 400 och 1280): återställs rätt
- c=NaN,1,1: en tidigare KRASCH-rad i loggen visade sig vara en avbruten körning; kontrollerat 2 gånger vid 400 och 1280, ingen krasch (kameran faller tillbaka till standard)
- Kom igång i Gammal karta mätt 4 gånger på dator (51 s, 60 s, plus två kortare mätserier) och 2 gånger på mobil, glob som kontroll (0,3 s)

Inte provat:
- Tillstånd som inte återställs efter Börja om (url.js --restart): inte provat, tiden räckte inte
- Webbläsarens bakåtknapp (history.back) med en meny öppen: inte provat
- Riktig pekskärm och skärmläsare: inte provat, bara Playwright med touch-emulering i headless Chromium med mjukvarurendering
- ?flodesprov=1 ger 404 på data/prov/flodesprov.json: inte räknat som fynd, filen kopieras in vid bygget (scripts/flodesprov.py) och finns inte i källträdet
- Provlägen i produktionsbygge: ?prova= gör ingenting utan dev-routen (kontroll gjord, 1 gång); provlägen testades därför med PROVLAGE=true via Playwright-route, inte genom ett riktigt dev-bygge
- ?prova=resa: bara kontrollerat att det går vidare till spel.html (laddar utan fel); spelet inuti är inte genomgånget
- Språkpass en/de/es/fr gjordes bara för 10 ytor i globläge vid 400x800 (meny, lager, teman, sök, hjälp, lärare, inställningar, förslag, turer, språk), inte alla ytor i alla lägen och inte vid dator
- Fakta på globen granskades inte (detta pass gäller menyer och provlägen); inget uppenbart faktafel sågs i det som visades, men det är inte en källkontroll
- Samtidigt-panelen på 1280 px kan ligga kvar öppen bredvid Hoppa till år-rutan: kontrollerat, ingen överlappning (0 px), ingen avvikelse
- Alla 25 provlägens inre flöden: spel i svarar, gissa, par, medaljer och överraska klickades med Playwright; några steg timeoutade för att kontrollen flyttar sig eller täcks av en inledande dialog (musklick fungerade för medaljer), inte bedömt som fel i appen

### t4: Språk och skärm

Provat:
- 5 språk (sv, en, de, es, fr) × 3 skärmar (400×800 pekskärm, 768×1024 pekskärm, 1280×800 mus) = 15 kombinationer; varje med 19 ytor (startvy, Visste-du-kortet, Meny, Lager, Teman, Turer, Sök, Källor, Hjälp, Om, faktaruta för första händelsen, Samtidigt-panelen, Språk, Kom igång, För lärare, Inställningar, Integritet, Förslag, Hoppa till år) = 285 ytmätningar
- Andra passet med alla <details> utfällda: 15 kombinationer × 16 ytor (inkl. faktaruta för år 1914 och 2560 f.Kr.) = 240 ytmätningar
- Rike- och krigsfokus (Sök > Stater och områden, Sök > Krig): 4 språk × 400 och 1280 samt sv 1280 = 9 körningar, plus DOM-bred svensksökning (även dolda element) över 13 flöden i 4 språk × 2 skärmar och textjämförelse mot svenskan över samma flöden i 5 språk på 1280
- Automatiska kontroller per yta: horisontell scroll (scrollWidth mot fönstret): 0 träffar; text som flödar ur sin ruta eller klipps (textrektanglar mot elementrutan och klippande föräldrar): 0 verkliga träffar (kvarvarande träffar var avsiktlig radklipp med "…" i Visste-du-texten och radbrytande inline-länkar); yta som går utanför skärmen: 0; platshållartext mot fältbredd (fynd 7); oöversatt: text, aria, title och pla …
- Statisk jämförelse av data/ui/{en,de,es,fr}.json mot sv.json: 2150 nycklar, 0 saknas, 0 variabelavvikelser, 0 svensk text enligt stoppord; 19-38 strängar per språk lika med svenskan, bedömda som namn eller ord som är lika (Europa, Bilder, Status, Länder) utom "Exit ticket"
- Konsolfel: 0 fel, 0 sidfel och 0 nätfel (4xx) i samtliga körningar
- Meta-taggar och html lang i 5 språk (html lang rätt i alla, title och description byts, og/twitter inte: fynd 10)
- Per språk (antal olika fynd av de 12): sv 4 (7, 9, 11, 12), en 10, de 10, es 10, fr 11. Fynd 1-7, 9, 10, 12 gäller alla fyra främmande språk, fynd 8 bara franskan. Layouten tål alla språk: ingen horisontell scroll och inga avklippta texter utom sökfältets platshållare. Radbrytning mätt som genomsnittlig stränglängd mot svenskan: en 1,09, de 1,22, es 1,24, fr 1,28; korta (högst 20 tecken) strängar som blir minst 1,5 g …

Inte provat:
- Riktiga telefoner, skärmläsare och hovertext i bild: bara attributens värden mätta, inte hur de låter eller ser ut
- Liggande mobil (800×400) och smalare än 400 px: inte provat
- Platt vy, Jämför två tider, Upptäcktsvyn, Jordens läge (geologi), regionvy och landskap per språk: inte provat
- Tur efter första steget, lektion och duk, quiz, utskrift och affisch per språk: inte systematiskt provat (turens andra steg gick inte att nå med min väljare på 1280)
- Faktaruta för fler än tre år (1325, 1914, 2560 f.Kr.), och bara första träffen per fokus: inte provat
- Översättningarnas innehållsliga kvalitet och sakriktighet (inga faktafel loggade; bara språkfel som syns mekaniskt)
- Bottenarkens svep och dragbeteende: inte provat

### t5: Slumpklick, trasigt, tangentbord

Provat:
- Slumpklickning, mobil 400×800 med touch (tap): 3 körningar, 800 (seed 20261226) + 700 (seed 4711) + 600 (seed 99, med 'djup'-läge som väljer kontroller i öppna menyer/dialoger i 70 % av klicken) = 2100 steg; fördelning ca 60 % tryck på synliga, ej övertäckta kontroller, 20 % tangenter (Escape, Tab, Shift+Tab, Enter, mellanslag, pilar, +, -, Home, End, PageUp/Down), 6 % globtryck, 6 % drag, 3 % hjul, 3 % Escape, text  …
- Slumpklickning, dator 1280×800 med mus: 3 körningar, 800 (seed 20261226) + 600 (seed 4711) + 500 (seed 99, djup-läge) = 1900 steg
- Fasta krav efter varje steg (4000 steg totalt): inga konsolfel/pageerror (GPU-brus filtrerat), ingen horisontell scroll (scrollWidth och body > bredd, scrollX), globe-canvas finns och har bredd, body.innerText >= 20 tecken, ingen sida utanför localhost, skärmbild var 10:e steg (tom sida = PNG < 6 kB, minsta uppmätt 117 268 byte), stängbarhet var 6:e steg när ett överlägg är öppet (Escape, därefter stäng-knapp, däreft …
- Täckning av slumpen (de tre senare körningarna med logg): 193 (mobil s4711), 228 (mobil djup s99) olika kontroller tryckta; öppnade överlägg: ff-cluster, detail, more-menu, tour-menu, lang-menu, cluster-list och sources-dialog
- Trasiga tillstånd (mobil 400×800, sv-SE, route/abort/status/fördröjning): 5 grunddatafiler avbrutna (handelser, riken, funfacts, land, styles), handelser även med 500 och trasig JSON och 12 s fördröjning, data/events.json (hämtas inte alls vid start: ingen följd), bildlager.json, ui/sv.json (avbruten och trasig), ui/sprak.json, three.js, js/main.js, css, fonts.css, alla bilder, images/events, images/lager (avbruten o …
- Återskapande: varje fynd är körd två gånger (skärmbilder med -o1/-o2)
- Tangentbord, dator 1280×800: Tab genom hela startvyn (34 stopp, 2 körningar; alla har markering mätt som stilskillnad med/utan fokus, alla synliga kontroller har namn, 0 av 130 synliga kontroller utan namn) och mobil 400×800 (23 stopp); 18 dialoger/menyer öppnade med Enter från tangentbordet (Hjälp, Om, Källor, Inställningar, Integritet, För lärare, Dagens citat, Skicka förslag, Kom igång, Lager, Teman, Sök och följ, …

Inte provat:
- Verklig skärmläsare (NVDA, VoiceOver, TalkBack): inte provat, saknas i miljön; bara DOM-namn (aria-label, label, text, alt, title) kontrollerat
- Alla dialoger på mobil med tangentbord: bara startvyn (23 stopp) provades på 400×800, dialogerna på dator
- Dialogerna Quiz, innehållsvarning (content-warning), Hunt, qr-dialog, lektionsläget och duken: inte provade med tangentbord (kräver längre vägar); de nåddes av slumpen bara i den mån de syns i loggarna
- Helt offline från första laddningen: inte provat; ingen service worker finns (grep) så webbläsarens egen felsida gäller
- Escape stänger inte alltid faktarutan: i den första mobilkörningen (800 steg) kvarstod #detail två gånger efter Escape men stängdes av stäng-knappen (så inget kravbrott); det upprepades inte i de senare körningarna och steglogg saknas för den körningen, så orsaken är inte utredd
- Riktig mobiltelefon, långsamt nät (3G-strypning) och låg minnesmängd: inte provat; bara avbrutna/fördröjda filer och offline simulerades
- Andra språk än sv-SE i slumpklickningen: inte provat (bara b1 på en och de); språkmenyn trycktes av slumpen och bytet kan ha påverkat följande steg i samma körning (lokal lagring behålls i körningen)
- data/events.json: hämtas inte vid start (bara genererade delfiler), så en blockering gav ingen följd

### Områden som provades tunt (Syntesens bedömning)

- Jordens läge (geologi, ?prova=jorden) och jordens turer: provades inte av någon (avstängt i källträdet).
- Platt karta, regionvy, Jämför två tider och Upptäcktsvyn med lager och per språk: nästan inte alls utom menyrundan i t3.
- Liggande telefon: bara t3 (menyer/dialoger); övrigt gränssnitt, turer och teman provades aldrig liggande.
- Språken de, es och fr i turer, teman, lektioner, quiz, utskrift och affisch: bara datakontroll, inte visuellt.
- Fakta- och källinnehåll: ingen testare kontrollerade påståenden mot källor (utanför uppdraget); faktafel hittades bara som saknad/missvisande källvisning.
- Tangentbord: dialoger på mobil, Quiz, innehållsvarning, Hunt, QR, lektionsläge och duk provades inte; skärmläsare och riktig pekskärm provades av ingen.
- Prestanda: allt kördes med programvaru-GL i delad maskin; absoluta tider (F-01) måste jämföras relativt, riktig enhet och långsamt nät är opåverkat.
- Slumpklickningen kördes bara på svenska; andra språk blandades bara in av en slump.
- Tillstånd efter Börja om, webbläsarens Bakåt med meny öppen och helt offline från start: inte provade.

## Krascher, faktafel och sådant som stänger ute en besökare (får rättas direkt enligt planen)

- **F-01 [krasch]** Kom igång fryser sidan i 50-60 sekunder när kartläget Gammal karta är på. Rättas direkt. Sammanslaget från t3-001 (krasch) och t1-001 (stör): samma orsak, tung ritning av Gammal karta/Upptäcktsresor (layers/area-style.js, layers/discovery.js). Högsta allvar behålls. Rättas direkt enligt planen (krasch), men kräver prestandaarbete, inte en enradsändring.
- **F-02 [stänger-ute]** Hoppa till år-rutan är 431 px hög, går ut ur skärmen i liggande telefon och går inte att rulla. Rättas direkt. Omklassad av Syntesen från stör: knapparna under "Välj ett tidsintervall" går inte att nå alls.
- **F-03 [stänger-ute]** Laddas three.js eller main.js inte står "Laddar globen…" för evigt, utan fel eller tidsgräns. Rättas direkt. Omklassad från stör: besökaren ser "Laddar globen…" för evigt utan besked eller väg ut. Orsaken är utanför appen (blockerat skript), så värdet är i ett tidsgräns-besked.
- **F-04 [faktafel]** Faktaruta som inte får sin text står kvar på "Laddar…" med "0 källor" men "källkontrollerad". Rättas direkt. Påstår "källkontrollerad" med 0 källor medan texten laddas/misslyckas. Fakta i sig är inte fel, men uppgiften visas utan källa.
- **F-05 [faktafel]** Temakortet har ingen källa eller källknapp för 20 av 22 teman, fast inledningen innehåller sakpåståenden. Rättas INTE direkt: se anmärkning. Källpolicy: kräver att källor öppnas och läggs till, får inte skrivas ur minnet. Rättas därför INTE direkt; föreslås som eget issue med beslut-krävs. Siffran 20 av 22 stämmer.

Sådant som inte får rättas direkt trots hög allvarsgrad: F-05 (källor till 20 teman kräver öppnade källor och beslut, källpolicyn).

## Alla fynd i rangordning

| Id | Allvar | Grupp | Titel | Rättas direkt | Stickprov |
|---|---|---|---|---|---|
| F-01 | krasch | Gammal karta / Upptäcktsresor | Kom igång fryser sidan i 50-60 sekunder när kartläget Gammal karta är på | ja | återskapad |
| F-02 | stänger-ute | Liggande telefon / låg skärm | Hoppa till år-rutan är 431 px hög, går ut ur skärmen i liggande telefon och går inte att rulla | ja | återskapad |
| F-03 | stänger-ute | Tysta datafel / inläsning | Laddas three.js eller main.js inte står "Laddar globen…" för evigt, utan fel eller tidsgräns | ja | nej |
| F-04 | faktafel | Tysta datafel / inläsning | Faktaruta som inte får sin text står kvar på "Laddar…" med "0 källor" men "källkontrollerad" | ja | kod |
| F-05 | faktafel | Teman: källor | Temakortet har ingen källa eller källknapp för 20 av 22 teman, fast inledningen innehåller sakpåståenden | nej | återskapad |
| F-06 | stör | Hårdkodad svenska i andra språk | Svensk text i aria-label och title på globens händelseetiketter i en, de, es och fr | nej | återskapad |
| F-07 | stör | Hårdkodad svenska i andra språk | Svensk text i etiketterna på krigets tidslinje (stor händelse, osäkert datum, Slutkort, Läget i dag) | nej | återskapad |
| F-08 | stör | Hårdkodad svenska i andra språk | "Fram till" (svenska) står kvar som synligt prefix på krigets kapitelnamn i en, de, es och fr | nej | återskapad |
| F-09 | stör | Hårdkodad svenska i andra språk | Rikets ytkurva i faktarutan är på svenska i en, de, es och fr (rubrik, topptext, bildtext, aria-label) | nej | återskapad |
| F-10 | stör | Lager och förval | Rymdobjekt i rörelse syns när alla lager är avstängda, och 'Alla lager är avstängda.' stämmer inte | nej | återskapad |
| F-11 | stör | Lager och förval | Förvalet Människans spridning visar ingenting av spridningen vid startåret och förklarar det inte där man väljer | nej | nej |
| F-12 | stör | Tysta datafel / inläsning | Fel i en grunddatafil visar rå teknisk text ("Failed to fetch"), oöversatt, utan väg vidare | nej | återskapad |
| F-13 | stör | Tysta datafel / inläsning | En rikesfil som inte laddas (Romarriket) lämnar riket tyst saknat på kartan, med 11–15 upprepade konsolfel | nej | nej |
| F-14 | stör | Tysta datafel / inläsning | Bildlager vars bild saknas (Nattljus) står som påslaget men visar inget och säger inget | nej | nej |
| F-15 | stör | Tysta datafel / inläsning | Offline: turstart och årshopp misslyckas tyst, 109 konsolfel och inget besked om nätet | nej | nej |
| F-16 | stör | Tangentbord och fokus | Dialogen Om källorna (aria-modal=true) har ingen fokusfälla: Tab lämnar dialogen och går ut i bakgrundssidan | nej | återskapad |
| F-17 | stör | Tangentbord och fokus | Escape i Teman-menyn efter Tab inne i menyn lämnar fokus på body i stället för på Meny | nej | återskapad |
| F-18 | stör | Liggande telefon / låg skärm | Skicka förslag-dialogen blir en 67 px hög remsa i liggande telefon (800x380) och formuläret går knappt att använda | nej | nej |
| F-19 | stör | Liggande telefon / låg skärm | Visste du?-kortets fot (Källor, Visa mer, Dela) ligger under kortets synliga del på vanliga bärbara skärmar | nej | nej |
| F-20 | stör | Provlägen (bara dev-bygget) | Provnoteringen (#prova-note) skymmer eller skymmes av andra kontroller och dess Stäng av går inte alltid att trycka | nej | nej |
| F-21 | stör | Teman: källor | Temakortets enda källa (Teknik: Sintashta) visas inte vid första visningen, bara efter att en händelse har öppnats | nej | nej |
| F-22 | kosmetiskt | Tysta datafel / inläsning | Faktakort och händelsebilder visar trasiga bildikoner när bilden inte laddas | nej | nej |
| F-23 | kosmetiskt | Tysta datafel / inläsning | Misslyckas data/ui/sv.json blir gränssnittet tyst engelskt och blandat med svenska | nej | nej |
| F-24 | kosmetiskt | Hårdkodad svenska i andra språk | Faktarutans bottenarks-handtag har svensk aria-label i en, de, es och fr | nej | nej |
| F-25 | kosmetiskt | Hårdkodad svenska i andra språk | Källregistrets titlar och licensrader är på svenska i alla språk (Källor och källistorna i faktarutor) | nej | nej |
| F-26 | kosmetiskt | Hårdkodad svenska i andra språk | Delningstaggar (og:title, og:description, twitter:title, og:locale) är svenska i alla språk | nej | nej |
| F-27 | kosmetiskt | Hårdkodad svenska i andra språk | Franska: "La carte … fermé" (genusfel) i Visste-du-handtagets aria-label | nej | nej |
| F-28 | kosmetiskt | Tangentbord och fokus | Tabbordningen hoppar: "← Före 3000 f.Kr." (längst till vänster) får fokus efter stegknapparna och hastighet (längst till höger) | nej | nej |
| F-29 | kosmetiskt | Tomma och avklippta tillstånd | Tom lista på mobil: texten hänvisar till kategorier "ovan" men det finns varken kategoriknappar eller Visa alla | nej | nej |
| F-30 | kosmetiskt | Avklippt text på mobil | Fokusradens titel (Följer …) klipps eller bryts mitt i ord för 14 av 22 teman på mobil | nej | nej |
| F-31 | kosmetiskt | Avklippt text på mobil | Årsnotisen under det stora årtalet ('1900-talet · 10 år före, 5 år efter') ligger under knapparna Turer och Meny under turer på mobil | nej | nej |
| F-32 | kosmetiskt | Avklippt text på mobil | Slutkortets punktlista ('Det här gick vi igenom') läcker ut vid fotraden för de två längsta turerna | nej | nej |
| F-33 | kosmetiskt | Avklippt text på mobil | Tidslinjens skalanmärkning är avklippt mitt i ordet i mobilbredd för år före cirka 10 000 f.Kr. | nej | nej |
| F-34 | kosmetiskt | Avklippt text på mobil | Sökfältets platshållartext är avskuren (sv, de, fr) | nej | nej |
| F-35 | kosmetiskt | Teman och turer: innehåll | Temat Människoarter säger 'Kartan visar Människans spridning.' två gånger i samma kort | nej | nej |
| F-36 | kosmetiskt | Teman och turer: innehåll | 13 av 22 teman saknar ikon i Teman-menyn och temakortet; 9 har | nej | nej |
| F-37 | kosmetiskt | Teman och turer: innehåll | Inget stegkort i någon tur visar en bild, och 81 av 307 steg har varken Läs om händelsen eller markör med namn | nej | nej |
| F-38 | kosmetiskt | Länkfel utan besked | Länk till tema utan år (#f=theme:teknik) ger det vanliga startläget utan något besked | nej | nej |
| F-39 | kosmetiskt | Länkfel utan besked | Okända id i länkar för tema, plats, uppdrag och tagg ger inget besked, medan krig, rike, religion, resa och tur gör det | nej | nej |
| F-40 | kosmetiskt | Lager och förval | Krigsområden, Terräng (modern relief) och Skog (modern, med relief) ger ingen synlig effekt när de tänds ensamma på globen | nej | nej |
| F-41 | kosmetiskt | Lager och förval | Dagens gränser är nästan osynliga på 400 px | nej | nej |
| F-42 | kosmetiskt | Lager och förval | Satellitnamnet Hubbleteleskopet skiner igenom panelen i Upptäcktsresor på mobil | nej | nej |
| F-43 | kosmetiskt | Tillgänglighet: kontrast och tryckytor | Avstängd Händelser-knapp i lektionsläge är nästan oläslig (ljusgrå text på guldbakgrund) | nej | nej |
| F-44 | kosmetiskt | Tillgänglighet: kontrast och tryckytor | Tidslinjens Visste-du-markörer (diamanter) är 13×13 px och överlappar varandra tätt på 768 och 1280 px | nej | nej |
| F-45 | kosmetiskt | Avklippt text på mobil | Pilen "↗" hamnar ensam på en egen rad i Om-dialogens länkrad (svenska, 768 px) | nej | nej |
| F-46 | kosmetiskt | Tillgänglighet: kontrast och tryckytor | Små tryckytor i turkortet och fokusraden (lågt värde, ej fel) | nej | nej |
