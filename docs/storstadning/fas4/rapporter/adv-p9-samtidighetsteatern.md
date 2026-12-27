# Djävulens advokat: p9-samtidighetsteatern (Samtidighetsteatern)

Skriven 2026-12-26. Inget i repot rättat. Webbläsare: Playwright/Chromium, egen server på port 8870 (stoppad). Skript: `adv-p9-skript/`, bevis: `bevis/adv-p9-samtidighetsteatern-*.png`. UPPMÄTT, SETT och GISSAT är skilda; det som inte provats står sist.

## Utslag: **SLÅ UT** (som helhet)

Som helhet ska konceptet inte vidare. (1) Det svarar nej på huvudfrågan i praktiken: ett tema kan inte vara det enda valet, för att tid och sök försvinner och de 22 temana och regissören når 25 % av händelserna; konceptet bygger tillbaka ett tema-val och sedan en sök-ruta, men tar bort tid. (2) Det bryter källpolicyn där den är känsligast: oenighets- och uppskattningsnoterna visas aldrig (20 % av rutorna i hemvyn), osäkra årtal tappar 'cirka' (42 %) och rubrikens årtal är ett visningsfönster. Att visa noterna är lätt att laga i en framtida variant, men konceptet har det inte. (3) Det bryter golvet för synskadade: 200 % zoom lämnar 6 px scen, liggande ger 70 px höga rutor. (4) Hela gränssnittet är bara svenska. (5) 'Samtidigt' märker automatiskt parade händelser upp till 7 000 år isär (apart) eller 300 år isär (urval) och klipper förbehållsraden på mobil. De goda delarna (5 kontroller, 3 tryck till Hastings med källa, källark per ruta, scenen med två till fyra rutor, återanvändning av appens egen Globe för animationer och figurer) är värda att behålla, men som detaljvy för 'Visste du?'-sambanden inuti en produkt som behåller tid, plats och hela datamängden, inte som enda produkt. Mina siffror stämmer med konceptets (5 / 3 / 1 / 69 % / 11,4 MB), så min kritik gäller det siffrorna inte mäter.

## 1. Mina egna mått mot konceptets

| Mått | Min mätning | Konceptets siffra | Stämmer |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 5 (dator 5) | 5 (dagens 33) | ja |
| Tryck Hastings med källa | 3 | 3 (dagens 9) | ja |
| Tryck samtidighet (pyramid/mammut) | 0 för att se, 1 för källa, men bara första besöket; efter att man lämnat startscenen 3 tryck (Sök 'mammut', träff, Källor) | 1 (0 för att se) | ja på första besöket, vinklat annars |
| Tryck tema (Mat och grödor) | 3 (Tema, tema, Källor); temat spelas av sig självt, Spela pausar | 4 | nej (3, och beskrivningen av flödet är fel) |
| Fri yta, mobil | rutan 69,06 %, bildytor 50,5 %; figurerna SETT 1-3 % | 69,1 % | ja, men det är rutan; 200 % zoom 15 % och scenen 6 px |
| Fri yta dator | 72,0 % (bildytor 60,3 %); projektor 70,6 % | 72,0 % | ja |
| Överförda MB | 11,36 mobil, 16,27 dator; 97-98 anrop; efter Hastings +5,7; efter tema +5,7; gzip cirka 2,9 (GISSAT); 63 s på 1,6 Mbit/s | 11,5 / 16,4 | ja |
| Minsta text | 12 px | 12 px | ja |
| Reglaget på mobil | 30 px hög | 30 px | ja (under 44) |

Stämmer med konceptets egna siffror: **ja, utom temats 4 tryck**. Konceptets siffror mäter det som fungerar; mina fynd rör det de inte mäter.

## 2. Brott (allvar 1 = värst, 5 = smärre)

**1. Vid 200 % zoom försvinner scenen helt (6 px hög)** (allvar 1; UPPMÄTT + SETT)
- Steg: Öppna sidan i 200x400 css-px (motsvarar 200 % webbläsarzoom på en 400 px bred telefon, eller 'stor text'/zoom hos en synskadad).
- Skärm: Rubrikremsan tar 212 px, kontrollraden 137 px; #scen är 6 px hög. Kvar att titta på: årtalet på fyra rader och fyra knappar. Samma kollaps i liggande: 800x360 ger rutor på 379x70 px (18,4 % av ytan), 667x320 rutor på 321x70 px. 320x568: rutor 147x157 (26,3 %).
- Bevis: `adv-p9-samtidighetsteatern-storlek-zoom200-200x400.png`, `adv-p9-samtidighetsteatern-storlek-liggande-800x360.png`, `adv-p9-samtidighetsteatern-storlek-liggande-667x320.png`, `adv-p9-samtidighetsteatern-storlek-320.png`, `adv-p9-samtidighetsteatern-storlekar-montage.png`

**2. 'Källorna skiljer sig' och 'En uppskattning' visas aldrig (källpolicy 4 och 6)** (allvar 1; UPPMÄTT (DOM + dataräkning) + SETT)
- Steg: Välj scenen terrakotta-eratosthenes (eller Mat och grödor scen 7, Taj Mahal, Borobudur, Lejonmänniskan) och tryck Källor.
- Skärm: Terrakottaarméns datapost har en disagreement-note (Wikipedia 246 f.Kr. mot Wikidata 248 f.Kr., spann 246-208). Teatern visar '246 f.Kr. till 209 f.Kr.' och 'Källkontrollerad' och ingenting om oenigheten; teater.js läser aldrig fältet note. Potatisen: note 'En uppskattning, källan som Wikipedia bygger på gick inte att öppna' visas inte, bara '8000 f.Kr. till 5000 f.Kr.'. I hemvyns 149 rutor har 30 (20 %) en oenighetsnot och 45 (30 %) någon not; över alla 22 teman 22 av 61 rutor i Mat och 15 av 52 i Teknik. 35 händelser som visas som 'Två oberoende källor' har dessutom en disagreement-not.
- Bevis: `adv-p9-samtidighetsteatern-terrakotta-scen-mobil.png`, `adv-p9-samtidighetsteatern-terrakotta-kalla-mobil.png`, `adv-p9-samtidighetsteatern-mat-scen1-mobil.png`

**3. Osäkra årtal visas som exakta (cirka, spann och edtf tappas)** (allvar 2; UPPMÄTT)
- Steg: Startscenen: ruta B 'Cheopspyramiden byggs'. Datan har edtf -2599~ och sammanfattningen 'cirka 26 år ... mellan 2620 och 2484 f.Kr.'.
- Skärm: Rutetiketten säger 'B · 2600 f.Kr.' utan 'cirka'; sammanfattningens osäkerhet klipps bort av 3-radsgränsen ('Den blir färdig runt 2600 f.' och stopp). spann() i teater.js använder bara formatYear. Hemvyn: 62 av 149 rutor har ~ eller ? i edtf. Rubrikens årtal '2651 f.Kr. till 2451 f.Kr.' är kuratorns visningsfönster (show), inte en datering, men står som scenens stora årtal.
- Bevis: `adv-p9-samtidighetsteatern-start-mobil-adv.png`

**4. 'Samtidighet' för saker som inte är samtida: 'apart' och automatiska scener** (allvar 2; UPPMÄTT + SETT)
- Steg: Tema > Mat och grödor, scen 1. Eller Krigare och vapen scen 1.
- Skärm: Scen 1 i Mat och grödor har årtalet '1492 till 1493' överst, men ruta A är potatisens tämjning (8000-5000 f.Kr.): fun factens relation är 'apart' (6 000 år isär, en ordhistoria om 'potato'). 10 av 70 scener i hemvyn är 'apart'. Kakao (1900-1500 f.Kr.) står under '1519 till 1521'. 434 av 475 temascener (91 %) är automatiska; 154 av 434 har händelser mer än 30 år isär, 64 mer än 100, 27 mer än 300 (längsta 7 051 år). Krigare scen 1: Maling 342 f.Kr. + Marius 107 f.Kr. ('inom 235 år'). Förklaringsraden 'Urvalet är automatiskt ... och räknas bara ur årtalen i' klipps mitt i meningen på 400 px.
- Bevis: `adv-p9-samtidighetsteatern-mat-scen1-mobil.png`, `adv-p9-samtidighetsteatern-mat-scen7-mobil.png`, `adv-p9-samtidighetsteatern-offline-krigare-mobil.png`, `adv-p9-samtidighetsteatern-hastings-scen-mobil.png`

**5. Tid som axel är borta: 75 % av händelserna går inte att nå annat än med exakt titel** (allvar 1; UPPMÄTT)
- Steg: Sök '1348', 'Svarta döden', 'Hastings 1066'. Räkna händelser som någon scen kan visa.
- Skärm: '1348' och 'Hastings 1066' ger 'Ingen träff bland händelserna med källa.' (sökningen matchar bara titeln, högst 8 träffar utan 'visa fler'; 'slaget' och 'Rom' ger exakt 8). Via hemvyn och alla teman når man 1105 av 4364 synliga händelser (25,3 %). Den som vill se 'vad hände 1348' eller 'vad hände i Kina' har ingen väg. Kritikens villkor (H: tid är egen axel) bryts, och appens kärnidé 'man drar i tiden' finns inte längre.
- Bevis: `adv-p9-samtidighetsteatern-hastings-sok-mobil.png`

**6. Tomt tema kraschar tyst: Människoarter** (allvar 2; UPPMÄTT)
- Steg: Tema > Människoarter.
- Skärm: TypeError: Cannot read properties of undefined (reading 'events'). Temaknappen säger 'Människoarter', scenen är tom (0 rutor), rubriken kvar på mammutscenen och Källor-arket visar mammutarnas källor under ett tomt tema. Samma rad för 'aktrad' ('Samtidigt: utvalda · scen 7 av 70') ligger kvar.
- Bevis: `adv-p9-samtidighetsteatern-tomt-tema-manniskoarter-mobil.png`, `adv-p9-samtidighetsteatern-tomt-tema-kalla-mobil.png`

**7. Källarket byter innehåll medan man läser det** (allvar 2; UPPMÄTT (skript, ingen bild))
- Steg: Välj Mat och grödor (spelar automatiskt), tryck Källor, vänta.
- Skärm: Efter 30 s byts scenen bakom arket och arket skrivs om: rubriken går från 'A · Potatisen tämjs i Anderna' till 'A · Riset börjar förändras vid Huxi'. Spelaren pausas inte när ett ark öppnas. Den som läser en källa för att kontrollera ett påstående får en annan scens källor. Pil höger medan Tema-arket är öppet byter också scen bakom (scen 8 till 9).

**8. Uppspelningen är snabbare än man hinner läsa, och texten klipps** (allvar 2; UPPMÄTT)
- Steg: Starta ett tema och titta. Mät på 400x800.
- Skärm: Scener avancerar efter 14-31 s (scen 1: 31 s, 2: 21 s, 3: 14 s). 26 av 70 scentexter (37 %) klipps vid fyra rader (max-height 4.2em), och 129 av 149 rutbeskrivningar (87 %) klipps vid tre rader; exempel: fun factens poäng 'Columbus ... mer än 6 000 år efter att potatisen tämjdes' syns inte, och scentexten finns inte i källarket (där finns bara händelsernas sammanfattningar). Skärmläsare får hela texten, seende inte.
- Bevis: `adv-p9-samtidighetsteatern-mat-scen1-mobil.png`, `adv-p9-samtidighetsteatern-hastings-scen-mobil.png`

**9. Ingen adress, Tillbaka lämnar sidan, omladdning börjar om** (allvar 2; UPPMÄTT)
- Steg: Sök Hastings, tryck Tillbaka. Eller: Mat och grödor scen 9, ladda om.
- Skärm: URL är alltid ...?lang=sv. Tillbaka med öppet källark går till föregående sida (about:blank i provet). Omladdning efter Hastings eller scen 9 i Mat går tillbaka till scen 7 av 70 (mammut-pyramid). Det finns inget Dela och inget sätt att länka en scen (deep links ?tema= och ?akt= finns för prov men skrivs aldrig). Läraren kan inte skicka 'scen 12'.

**10. Hela gränssnittet är svenska: en besökare på engelska kan inte styra** (allvar 2; UPPMÄTT + SETT)
- Steg: ?lang=en.
- Skärm: Knapparna är 'Tema', 'Sök', 'Paus', 'Källor', raden 'Samtidigt: utvalda · scen 7 av 70' och 'Källor för scenen' är svenska medan scentext och rutor blir engelska ('3000 BC till 2000 BC'). html lang står kvar på sv (skärmläsare uttalar engelskan med svensk röst). Bryter regeln 'ny gränssnittstext i alla fem språk'.
- Bevis: `adv-p9-samtidighetsteatern-sprak-en-mobil.png`

**11. Fokusfälla saknas i arken; Esc och fokus tillbaka fungerar** (allvar 3; UPPMÄTT)
- Steg: Dator. Öppna Tema (Enter) och tryck Tab 30 gånger.
- Skärm: Fokus lämnar arket 6 av 30 gånger (till sidans BODY, Tema, Sök). Arken har ingen role=dialog och ingen inertering av sidan. Esc stänger och fokus går tillbaka till knappen (fungerar), '/' öppnar Sök med fokus i fältet (fungerar), Tab från fältet går till första träffen (fungerar). Enkla tangenter t, k, / och pilar utan modifierare, ingen avstängning (WCAG 2.1.4).

**12. Laddning: 63 s tom skärm på långsamt nät, 11,4 MB innan första bilden** (allvar 3; UPPMÄTT (tid, MB) + GISSAT (gzip))
- Steg: Strypt 1,6 Mbit/s och 150 ms, första besök.
- Skärm: 63 s till första scen med texten 'Läser in scenen...' (ingen förloppsvisning). 97 anrop, 11,36 MB. Hämtar även riken.json och bildlager.json som inte används. Efter Hastings tillkommer 5,7 MB (animationens kartor och moduler), efter ett tema 5,7 MB till. Med gzip cirka 2,9 MB (GISSAT, kräver server med komprimering). Konceptet säger själv 'ingen besparing mot dagens'.
- Bevis: `adv-p9-samtidighetsteatern-laddar-strypt-mobil.png`

**13. Figurerna är liten del av bilden och en tredjedel av rutorna är bara en ring på kartan** (allvar 2; UPPMÄTT (antal) + SETT (andel av skärmen, uppskattad))
- Steg: Startscenen och Hastings. Räkna rutor.
- Skärm: Pyramiden och mammuten är SETT cirka 1-3 % av skärmen vardera. Bara 590 av 4 364 händelser (13,5 %) har figur eller animation. 51 av 149 rutor i hemvyn (34 %) är 'Plats' (ring på karta); i temat Personer 148 av 159, i Politisk historia 147 av 172. Kleopatra och Andra världskriget blir en gul ring. Hastings slagsimulering ligger i en ruta som är 190 px hög; flaggskyltarna 'Harolds här' och 'Vilhelms här' överlappar varandra, och 'Wrangelön till ca 4 000 år' klipps mot rutans kant.
- Bevis: `adv-p9-samtidighetsteatern-start-mobil-adv.png`, `adv-p9-samtidighetsteatern-hastings-scen-mobil.png`, `adv-p9-samtidighetsteatern-sok-Kleopatra-mobil.png`, `adv-p9-samtidighetsteatern-sok-Andravrldskriget-mobil.png`

**14. Etikett och rubrik: Hastings står under '1059 till 1079'** (allvar 4; SETT)
- Steg: Sök Hastings.
- Skärm: Det stora årtalet är '1059 till 1079' (spannet mellan pagoden, slaget och Jalali-kalendern), inte 1066. Den som söker Hastings och tittar på rubriken ser fel årtal; 1066 står i rutans lilla etikett.
- Bevis: `adv-p9-samtidighetsteatern-hastings-scen-mobil.png`

**15. Offline efter laddning: halv scen utan felmeddelande** (allvar 4; UPPMÄTT + SETT)
- Steg: Ladda sidan, gå offline, byt till Krigare och vapen.
- Skärm: 3 anrop misslyckas tyst; Terrakottarutan visar en tom skiva med 'Illustration' och ingen figur, ingen felrad. Ingen service worker, så första besöket offline ger bara 'Läser in scenen...'.
- Bevis: `adv-p9-samtidighetsteatern-offline-krigare-mobil.png`

**16. Prestanda på riktig telefon är oprövad: 4-5 WebGL-kontexter** (allvar 3; UPPMÄTT (fel/varningar) + ej provat (frekvens))
- Steg: Läst i teater.js: en Globe per ruta (egen 4096x2048-karta) plus stödglob. Mätt: 3 canvas på startscenen, 4 i scener med tre rutor.
- Skärm: Bildfrekvens bedöms inte (programvaru-GL). Konsolvarning 'GPU stall due to ReadPixels' dyker upp på startscenen. 40 snabba pilar och 6 snabba temabyten gav inga fel och inga 'Too many WebGL contexts' (UPPMÄTT), så läckan av kontexter är hanterad. Värme, batteri och minne på äldre telefoner: ej provat med skäl att molnet saknar riktig GPU.
- Bevis: `adv-p9-samtidighetsteatern-snabba-tryck-dator.png`

### Det som höll

- 400 px: ingen sidoscroll (400, 320 och 200 px: scrollWidth lika med bredden).
- 5 kontroller vid start, alla utom reglaget 44 px; Tab går exakt genom dem.
- Hastings med tangentbord: '/', skriv, Tab, Enter, 'k' fungerar; Esc och fokus tillbaka fungerar.
- 40 snabba pilar och 6 snabba temabyten utan fel (sista valet vinner).
- Reducerad rörelse: scenen startar i slutläge med knappen 'Spela om' och spelar bara på tryck (UPPMÄTT).
- Inga externa anrop (0), inga konsolfel utom GPU-varningen.
- Källarket visar per ruta titel, år, plats, granskningsnivå, fulltext och länkar med licens och kontrolldatum, även animationens egna källor, inom ett tryck (Hastings: första Wikipedia-länken syns utan scroll).

## 3. Skeptikerns granskning av källpolicyn

- BRA (U): varje ruta har sina källor ett tryck bort (Källor), med licens och kontrolldatum; animationens källor står separat; 'bilden är en illustration, inte ett foto eller en rekonstruktion' står i arket; rutorna märks 'Illustration' eller 'Plats'; slagsimuleringen 'Schematisk skiss · N ↑'. Inget är hittat på: all text kommer ur data/ (jag har inte öppnat källsidorna, det är inte teaterns fråga).
- BRYTER MOT 4 och 6 (U): 'Källorna skiljer sig' och 'En uppskattning'/'Om kalendern' visas aldrig. Hemvyn: 30 av 149 rutor har oenighetsnot och 45 någon not. 35 händelser som arket kallar 'Två oberoende källor' har en oenighetsnot. Osäkra årtal (~/?) tappar 'cirka': 62 av 149.
- SER SÄKRARE UT ÄN KÄLLAN (S/U): (a) rubrikens årtal är kuratorns visningsfönster ('1492 till 1493' över en ruta med 8000 f.Kr.); (b) 'Samtidigt' över automatiskt parade händelser (Isandlwana och kakaoplantering, Maling och Marius), även om raden 'räknas bara ur årtalen' finns, och den klipps på mobil; (c) 3D-modeller av mammut, pyramid och pagod ser ut som rekonstruktioner trots märket 'Illustration', som är litet och i hörnet, medan förbehållet 'inte en rekonstruktion' bara står i arket.
- PÅSTÅENDE UTAN KÄLLA I ARKET (U): fun factens egna källor (4 av 106 fun facts har ett eget sources-fält) visas inte. Kakao: etymologin 'kakaw(a)... omstritt bland språkforskare' står i scentexten, men Cocoa bean-artikeln (wp-cocoa-bean) listas inte; samma för kanot (wp-canoe) och siffra (wp-cipher). Potatis täcks av att wp-potato också är händelsens källa. Scentexten som helhet har ingen egen rad i arket; arket säger bara 'källorna är händelsernas egna'.
- KLIPPT PÅ MOBIL (U): 26 av 70 scentexter och 129 av 149 rutbeskrivningar. Den klippta delen är oftast poängen eller förbehållet.
- INTE BEDÖMT: om animationernas påståenden stämmer med deras källor (inte teaterns ansvar, och jag öppnade inga källsidor); om Hastings-skissens truppstorlekar bygger på källan.
- SJÄLVMOTSÄGELSE I DATAN som teatern ärver: händelser med 'two-sources' och samtidigt en oenighetsnot (35 st). Det är inte teaterns fel men teatern döljer det.

## 4. Åtta besökare

- **elvaaring: delvis.** Startscenen med mammut och pyramid fångar (S), och Spela/Paus är begripligt. Men text 12-13 px med tre rader klippta, scener byts var 14-31 s, 'Tema' har 22 abstrakta ord (Seder och ritualer, Miljö), sökning bara på titel (men 'dinosaurie', 'vikingar', 'Titanic' ger träff), inget att snurra på, du-form inte provad. Klarar de första fem minuterna, tappar när något egenhändigt ska hittas.
- **tonaring: delvis.** Snabbt och rent (5 knappar), men kan inte dela en scen (ingen adress, inget Dela) och inget att utforska fritt. Autoplay utan paus-som-standard känns som en video man inte styr.
- **forald_pa_mobil: delvis.** Bottenrad med tumvänliga knappar (bra). Men 11,4 MB innan första bilden, 63 s tom skärm på långsamt nät, Tillbaka lämnar sidan, omladdning tappar läget, 4-5 WebGL-kontexter (värme och batteri ej provat). På pengar och data är det dagens kostnad, inte en förbättring.
- **pensionar: NEJ.** Text 12-13 px och mono, alla storlekar i px så webbläsarens textstorlek påverkar inget, 200 % zoom lämnar 6 px scen (U), reglaget 30 px, scenerna går fortare än man läser och texten klipps. Sök 'Svarta döden' eller '1348' ger ingenting.
- **larare_pa_projektor: delvis.** 1920x1080: scenen 70,6 %, minsta text 12 px (U), vilket syns inte i klassrummet. Kan pausa och gå scen för scen med pilar (bra) och visa källor. Men lektionsläget och turerna är borta (slaktlistan 4-5), ingen länk att dela med eleverna, och scenordningen 'tema = tur' är automatisk och osäker historiskt (434 av 475 scener auto). Lärare som vill styra på årtal har ingen väg.
- **skeptiker: delvis.** Källor inom ett tryck med licens och datum är bättre än mycket annat (U). Men den som jämför med källsidan hittar att oenighetsnoterna saknas (30 av 149 rutor), att 'cirka' har försvunnit och att rubrikens årtal är ett visningsfönster. Skeptikern ser att 'Samtidigt' är automatiskt parat (raden finns men klipps). Förtroendet går åt det hållet: ju mer som ser polerat ut, desto mer lägger skeptikern märke till det som tigs om.
- **ej_svenskl: NEJ.** Knappar och rader är svenska ('Tema', 'Sök', 'Paus', 'Källor', 'Källor för scenen', 'Två oberoende källor'). Texten i rutorna följer lang men resten inte; html lang=sv. Sökning på tyska titlar: ej provat.
- **skarmlasare: troligen delvis, ej provat med riktig skärmläsare.** Trädet (U, ariaSnapshot) har banner, grupper per ruta med etikett, rubriker, navigation 'Styrning' och reglage med namn: bra. Men: klockan är aria-live polite medan scenerna byts automatiskt var 14-31 s (konstant uppläsning), canvas är aria-hidden så animationerna ger inget (texten finns), knappen 'Paus [pressed]' dubbelt negativ, arken saknar dialogroll och fokusfälla (6 av 30 Tab ut), pil höger byter scen bakom ett öppet ark. Riktig skärmläsare: ej provat (inget i molnet).

## 5. Vad förlorar man, och värsta fallet

- **Tid som axel: årtalsruta, tidslinje med ca 4 000 markörer, tidssteg, spela tid, Jämför två år, tidsintervall:** Appens kärnidé ('man drar i tiden och ser vad som hände samtidigt') ersätts av 'tiden är något man tittar på'. '1348' ger noll träffar. 75 % av händelserna når man bara med exakt titel (1105 av 4 364 når man via scener). Hög.
- **Globen som huvudvy med dra, zooma, vrid:** Globen blir 84-120 px stödkarta. Produkten heter Historia-globen och kan inte längre snurras. Hög för namnet och för den fysiska globen (där 'tid' måste bäras av skärmen).
- **22 lager, riken, religion, krigsområden, bildlager, Gammal karta, Platt vy, Fokusläge:** All kartdata som inte är en animation försvinner ur synlighet (riken.json 0,73 MB och bildlager.json 0,69 MB hämtas men används inte). Allt som inte har en figur (86,5 % av händelserna) blir en ring på kartan.
- **Händelsemarkörer, kluster och Samtidigt-bågar på globen:** Överblicken över var och när försvinner: man ser två till fyra händelser åt gången i stället för tusentals. Medel till hög.
- **33 turer och lektionsläget:** 'Temats scener i ordning är turen' är en automatisk lista; kuraterade berättelser (och 21 lektioner, 4 källkritikturer enligt fas 2) saknar ersättare i konceptet. Läraren förlorar mest. Hög för skolan.
- **Faktarutan som panel och kontextrutor (Om, Hjälp, Lärare, Inställningar, Integritet, Citat, Dela, Förslag):** Huvudmenyn med 19 poster är 'inte designad'. Utan Integritet och Om dina uppgifter bryter man mot det som lovas besökaren; utan Förslag stängs besökarnas väg till rättelser. Utan Dela går inget att skicka. Medel till hög.
- **8 förval, 22 teman som lista, ca 30 kategoriknappar:** Kategorin är den enda totala indelningen (kritik H): 22 teman har 20,8 % av händelserna. I teatern fyller regissören ut, men ordningen blir slumpmässig (Isandlwana intill kakao). Låg till medel.
- **Sökflikarna (11) blir ett fält:** Sök på plats, rike, krig, år finns inte. Titelsökning med max 8 träffar. Medel.
- **Provlägesbegreppet (figurer/animationer är standard):** En vinst för DasKrokodil, men det gör 126 animationer och 483 figurformer till produkt innan någon historiker granskat dem. Ingen förlust, ett åtagande.

**Värsta fallet om det byggs:** Det byggs på riktigt (15-25 arbetsdagar enligt konceptet, plus 3-5 dagar för att ta bort lager-, förvals-, tur- och tidslinjekoden) och därmed tar man bort tiden och globen som man drar i, 75 % av händelserna går inte att nå utom med exakt titel, och oenighetsnoterna ('Källorna skiljer sig', 'En uppskattning') som DasKrokodil är mest mån om visas inte på en enda skärm. Samtidigt ser hela sajten mer polerad ut (mammut och pyramid), så ingen märker det: skeptikern hittar det först. En synskadad besökare vid 200 % zoom ser inget alls av scenen. Prestandaantagandet (4-5 WebGL-kontexter) provas först på riktiga telefoner efter bygget. Och när de andra besluten är fattade går det inte att backa, eftersom lager- och tidslinjekoden redan är borttagen.

## 6. Utslag och det som är värt att rädda

**SLÅ UT** som enda produkt. Rädda:

- Samtidighetsscenen som enhet: två till fyra rutor med bokstav och färg (färgen är aldrig ensam bärare) plus en liten stödglob med färgade prickar, som detaljvy för ett 'Visste du?'-samband (35 'together' och 25 'near' i hemvyn är den naturliga kärnan).
- Mammut-pyramid som flaggskeppsscen, med den kurerade fun factens egen text: den bästa enskilda bilden av projektets idé. Behåll som första 'Samtidigt'-kort.
- Källark per ruta ett tryck bort med licens, kontrolldatum och animationens egna källor separat, och meningen 'bilden är en illustration, inte ett foto eller en rekonstruktion' (men lägg till note-fältet och fun factens egna källor, och flytta förbehållet ut på rutan).
- Märkningen per ruta ('Illustration', 'Plats', 'Schematisk skiss · N ↑') och regeln i klartext i varje automatisk scen ('Händelserna börjar inom N år ... räknas bara ur årtalen'): öppenheten om att urvalet är automatiskt är rätt princip, om raden får plats.
- En ruta = en Globe-instans som kör appens egen animationsscen eller en FORMER-figur, utan ändrad kod: visar att de 126 animationerna och figurerna kan bli standard och inte provläge, och att det går att visa flera samtidigt.
- Bottenraden med fem tumvänliga kontroller (44 px) och tangentbordsgenvägarna '/' (Sök), 'k' (Källor), 't' (Tema), Esc och piltangenter, som fungerar och är bra, om de görs avstängningsbara och arket får fokusfälla.
- Teman som föreställning: 'Spela tema' som valfri uppspelning (men med paus som standard efter första scenen, scenbyte först när besökaren trycker, och inte medan ett källark är öppet).
- Reducerad rörelse som slutläge med 'Spela om' (fungerar), och reducerad rörelse i stödgloben.
- Ett skydd mot tomma teman (Människoarter) i stället för kraschen, och 'Samtidigt: utvalda' som en hemvy med startscen vald av en människa, inte av en regel.
- Hastings-tryck: Sök > träff > Källor = 3 (dagens 9) med källan synlig på första skärmen i arket: värt att använda som mål för vilken ny sök-väg som helst.

## Vad jag inte provade

- Riktig telefon och bildfrekvens (programvaru-GL i molnet): ej provat.
- Riktig skärmläsare (VoiceOver, TalkBack, NVDA): ej provat; bara ariaSnapshot och DOM-läsning.
- Dagens sajts egna siffror (9/4/4 och 33 kontroller) räknades inte om; de är tagna ur uppdraget.
- Om animationernas påståenden stämmer med deras källor: inte teaterns fråga, ej granskat.
- Andra språk än sv och en (en provad bara i grov omfattning); du/Sie-tilltal ej provat.
- Dubbelklick, flerfingergester, orientering som byts under uppspelning, brusig nätkvalitet utöver en strypning: ej provat.
- Webbläsarens verkliga textstorleksinställning (default font size): emulerades inte. Jag kan bara säga att alla font-size är i px (grep), så inställningen ger ingen effekt (GISSAT utan egen körning).
