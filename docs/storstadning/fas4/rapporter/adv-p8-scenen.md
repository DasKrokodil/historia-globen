# Djävulens advokat: p8-scenen (Scenen)

Skriven 2026-12-26. Inget i repot rättat. Webbläsare: Playwright/Chromium, egen server på port 8869 (stoppad). Skript: `adv-p8-skript/`, bevis: `bevis/adv-p8-scenen-*.png`. UPPMÄTT, SETT och GISSAT är skilda; det som inte provats står sist.

## Utslag: **SLÅ UT** (som helhet)

Som helhet ('ett tema är en föreställning, ingen tid, ingen glob') ska konceptet inte vidare. Det besvarar huvudfrågan med en annan fråga: ett tema i taget fungerar i det 13,5 % av datan som har scen, och faller ihop på resten. Tre brott mot det heliga: (1) 86,5 % av händelserna kraschar tyst och lämnar källa under fel bild, (2) 253 av 294 noter om osäkerhet, bland dem 119 'källorna skiljer sig', visas inte, (3) förbehållen om illustrationer klipps bort i Samtidigt på mobil. 400 px-golvet och tangentbordet håller (inga sidoscroll, 5 kontroller, 48 px, dialog med fokusfälla), men 200 % zoom, liggande mobil och projektor gör det inte. Konceptets egna siffror (5/3/3/2, 69 %, 11,84 MB) stämmer, men de mäter bara det som fungerar. Dess verkliga värde är något annat, och DasKrokodil vill ha det: figurerna och animationerna som faktiskt går att köra (60 slumpade scenbyten utan fel, Hastings, Terrakottaarmén, Lindisfarne, Isandlwana, mammut-pyramid provade). De ska med, men som detaljvyn för en händelse inuti en produkt som behåller tid, plats och hela datamängden, inte som ensam produkt.

## 1. Mina egna mått mot konceptets

| Mått | Min mätning | Konceptets siffra | Stämmer |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 5 (dagens 34 med samma väljare) | 5 (dagens 33) | ja |
| Tryck Hastings med källa | 3 | 3 | ja |
| Tryck samtidighet pyramiderna/mammutarna | 3 till jämförelsen, 4 till båda scenernas källor | 3 | ja, men källorna kräver ett till |
| Tryck ett tema | 2 | 2 | ja (men temat är 13 av 44 händelser) |
| Fri yta | 69,0 % scenens ruta; ren bildyta 48,6 % efter rubrik och bildtext; 73,4 % dator | 69 % / 73,4 % | ja, men vinklat |
| Överförda MB | 11,86 start; 17,17 efter Hastings; cirka 18,9 efter ett tema; dagens start 10,86; cirka 3 MB med gzip (GISSAT) | 11,84 | ja, men det blir inte lättare |

- Stämmer: 5 kontroller (konceptet 5), 3/3/2 tryck (konceptet 3/3/2), fri yta 69 % mobil och 73,4 % dator, 11,86 MB (konceptet 11,84), 94 anrop, inga fel eller externa anrop vid start.
- Stämmer men är vinklat: 'fri yta 69 %' är scenens ruta. Efter rubrikremsan (76 px) och bildtexten (95 px) är ren bildyta 48,6 % av skärmen.
- Stämmer men är vinklat: samtidighet är 3 tryck till jämförelsen men 4 tryck innan båda scenernas källor syns; dagens 4 är därför ungefär samma sak.
- Stämmer men är vinklat: laddvikten är oförändrad (dagens 10,86 MB, p8 11,86 MB) och växer med 5-7 MB per uppgift; med gzip cirka 3 MB (GISSAT, egen gzip-uppskattning av svaren).
- Stämmer inte: 'resten visas som en tom scen med namnskylt och en ärlig rad'. Alla fyra händelser utan scen jag sökte på kraschar (TypeError baseDist) och skärmen står kvar på föregående scen.
- Ej mätt av mig: dagens tryck (9/4/4), användes som givna. Min egen räkning av dagens kontroller vid start med samma väljare gav 34 (givet 33).

## 2. Brott (allvar 1 = värst, 5 = smärre)

**1. Alla händelser utan scen (86,5 % av datan) kraschar tyst** (allvar 1)
- Steg: Välj tema, skriv Kleopatra (eller Djingis khan, Tutankhamon, Andra världskriget, Gravhögen vid Sagaholm), tryck på träffen (märkt 'ingen scen ännu'). Fyra av fyra gav samma fel.
- Skärm: Valrutan stängs, skärmen står kvar på Halleys komet, ingen rad om 'ingen scen ännu'. Konsolen: TypeError: Cannot read properties of undefined (reading 'baseDist'). Orsak (läst i spelare.js): tomScen().kamera() använder this.globe men this är scenobjektet, inte Scen. Därefter står S.aid på Kleopatra: Källor-arket visar Kleopatras källor under bilden av Halleys komet, och Samtidigt parar Kleopatra med Gundestrupkitteln medan övre scenen fortfarande visar kometen.
- Bevis: adv-p8-scenen-tom-scen-krasch-mobil.png, adv-p8-scenen-krasch-kalla-mobil.png, adv-p8-scenen-tom-scen-mobil.png

**2. Källorna för 119 av 146 källskiljer-noter visas aldrig** (allvar 1)
- Steg: Öppna ?e=slaget-vid-cannae eller ?e=terrakottaarmen, tryck Källor.
- Skärm: Sheet och skärm saknar notens text (Cannae: Polybios 70 000 mot Livius 48 200; Terrakottaarmén: Wikipedia 246 f.Kr. mot Wikidata 248 f.Kr.). Prototypen läser aldrig fältet note. Räknat ur data: 294 av 590 synliga scenhändelser har note (146 'disagreement', 79 'date', 21 'place', 36 'other'); 253 av 294 saknar notens text i det som visas (4-ordsmatch mot summary, bildtext och steg, alltså en uppskattning). Dagens panel har kod för det (panel.js sourcesDisagree).
- Bevis: adv-p8-scenen-cannae-kalla-mobil.png

**3. Pausa startar om scenen under slutbildens vila i stället för att pausa** (allvar 2)
- Steg: Starta temat Krigare och vapen (eller vilket tema som helst), vänta tills akt 1 är klar (cirka 6,5 s), tryck Pausa.
- Skärm: Knappen står kvar som 'Pausa' (aria-pressed true) men scenen spelas om från början (klar blir falsk) och föreställningen fortsätter. Mätt på dator: efter tryck auto=true, klar=false; 9 s senare klar=true igen, samma akt. Man kan bara pausa under rörelsen, aldrig under de 4,5 s man har tid att läsa. WCAG 2.2.2.
- Bevis: adv-p8-skript/s2.js (mätlogg i md-filen)

**4. Offline eller laddfel mitt i: skärmen visar en händelse, texten och källorna en annan** (allvar 2)
- Steg: Ladda sidan, gå offline, tryck Välj tema, Cheops, träffen, sedan Samtidigt.
- Skärm: Inget byte sker, inget felmeddelande (TypeError: Failed to fetch, ohanterat). Övre scenen visar Halleys komet, nedre scenen är en tom glob, och raden under säger 'Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar'. Samma läge kan uppstå på ett dåligt mobilnät.
- Bevis: adv-p8-scenen-offline-mobil.png, adv-p8-scenen-offline-omladdning-mobil.png

**5. Samtidigt på mobil klipper bort 'Illustration'-raden** (allvar 2)
- Steg: ?e=cheopspyramiden&sam=1 på 360x640, 375x667, 390x844, 400x800 och 412x915.
- Skärm: Elementet #markning ligger utanför berättelsens ruta i alla fem storlekarna (400x800: nederkant 788 mot klippgräns 738). Det är raden som säger 'Illustration: figuren är en förenklad bild, ingen rekonstruktion'. För figurscener finns den raden inte heller i Källor-arket (Om bilden hämtas bara ur animationens post). Pyramiden är ritad större än Egypten och står utan förbehåll.
- Bevis: adv-p8-scenen-samtidigt-mobil.png, adv-p8-scenen-sam-360x640.png

**6. Källor-arket byts ut under läsaren under uppspelning** (allvar 2)
- Steg: Starta ett tema, tryck Källor, läs.
- Skärm: Efter cirka 11 s går föreställningen till nästa akt och arket byggs om (Terrakottaarmén blir Legionen i Aquincum) och rullas tillbaka till toppen. Den som läser källor måste först trycka Pausa (och Pausa har buggen ovan).
- Bevis: adv-p8-skript/s4.js, avsnitt H (mätlogg)

**7. 200 % zoom och 400 % zoom: knappar utanför skärmen, scen på 37 px** (allvar 2)
- Steg: Viewport 200x400 (200 % zoom på 400 px mobil): Samtidigt och Källor ligger utanför skärmen, knappar ner till 16 px breda, Välj tema klipps. Viewport 320x256 (400 % zoom på 1280 px dator): scenen är 304x37 px.
- Skärm: Ingen sidoscroll finns (overflow-x dolt), så det som ligger utanför går inte att nå utom med tangentbord, och då flyttas hela sidan åt sidan. WCAG 1.4.4 och 1.4.10 ej uppfyllda vid 200 %.
- Bevis: adv-p8-scenen-samkalla-zoom200-200x400.png, adv-p8-scenen-sam-reflow400-320x256.png

**8. Liggande mobil: scenen blir en 72 px hög remsa i Samtidigt** (allvar 2)
- Steg: 667x320 liggande, ?e=cheopspyramiden&sam=1. 844x390 ger 195 px per scen.
- Skärm: Två scener på 651x72 px: pyramiden syns inte alls, mammuten delvis, texten klipps. En enda scen är 120 px hög (36,6 % av skärmen).
- Bevis: adv-p8-scenen-sam-liggande-667x320.png, adv-p8-scenen-sam-liggande-844x390.png

**9. Webbläsarens Tillbaka lämnar sidan** (allvar 3)
- Steg: Öppna sidan, sök Hastings, tryck träffen, tryck Tillbaka.
- Skärm: Landar på föregående sida (about:blank i mitt prov); allt val är borta. Konceptet erkänner det men har inte löst det. Omladdning mitt i fungerar (samma akt, men pausat läge glöms).
- Bevis: adv-p8-skript/s3.js, avsnitt A

**10. Språk: innehållet följer webbläsaren, allt annat är svenska och det finns inget språkval** (allvar 3)
- Steg: Locale de-DE, en-GB eller fr-FR, ?e=slaget-vid-hastings, tryck Källor.
- Skärm: Titel, text och bildtext är på tyska/engelska/franska, men knapparna (Välj tema, Pausa, Nästa, Samtidigt, Källor), underrubriken, statusraden 'Årtal och plats är jämförda…' och 'Licens… Kontrollerad…' är svenska. html lang står kvar på sv medan texten är tysk (skärmläsaren läser fel). Språkväljaren fanns i menyn som är borttagen.
- Bevis: adv-p8-scenen-sprak-de-mobil.png

**11. Laddning: tom ruta och döda knappar** (allvar 3)
- Steg: Strypt nät (1,6 Mbit/s, 150 ms), mobil, ladda sidan.
- Skärm: Efter 5 s: en tom mörk ruta och fem knappar som inte svarar (modulen med top-level await är inte klar). 59 s till första scen, okomprimerat. Ingen laddtext.
- Bevis: adv-p8-scenen-strypt-5s-mobil.png, adv-p8-scenen-strypt-klar-mobil.png

**12. Sökningen hittar inte det folk skriver** (allvar 3)
- Steg: 20 vardagliga sökningar i valrutan.
- Skärm: 7 av 20 utan träff: svarta döden, månlandning, franska revolutionen, 1066 (årtal söks inte), Hastigs (stavfel), dinosaurier, Black Death. Av de 13 med träff hade 5 en första träff utan scen (och som kraschar, se ovan). Högst 8 träffar utan 'visa fler'. Dagens sök är inte provat av mig.
- Bevis: adv-p8-skript/s9.js (mätlogg i md-filen)

**13. Texturer läcker: 2 till 95 efter 60 scenbyten** (allvar 3)
- Steg: Hoppa mellan 60 slumpade scener med window.__ga(id).
- Skärm: renderer.info.memory.textures: 2, 21, 45, 70, 95 efter 0, 15, 30, 45, 60 byten. stada() gör dispose på geometri och material men inte på materialens texturer. JS-heap 25 till 94-141 MB. Konceptet föreslår en föreställning som kör 'i ett museum eller klassrum'. Vad det gör på en riktig telefon är GISSAT (ingen riktig GPU).
- Bevis: adv-p8-skript/s13.js

**14. Projektor och stora skärmar: text fast på 14-16 px, sidan stannar vid 1280 px** (allvar 3)
- Steg: 1920x1080 och 1024x768.
- Skärm: Brödtext 14 px, scentext 16 px, bildtext 13 px oavsett skärm; sidan är högst 1280 px bred, ren scenyta 53,3 % på 1080p med svarta kanter. Läsbart på dator, inte i en klassrumsbak. Alla teckenstorlekar är px i CSS så webbläsarens teckenstorleksinställning har ingen effekt.
- Bevis: adv-p8-scenen-projektor-1920x1080.png, adv-p8-scenen-projektor-1024x768.png

**15. Starten visar Mexiko under rubriken 'Halleys komet syns över England'** (allvar 4)
- Steg: Öppna sidan och titta i 10 s.
- Skärm: Första 10 s är kameran på Mexikanska golfen och Nordamerika (animationen följer kometen), England syns först efter cirka 10 s. Första intrycket av sidan är en rubrik som inte stämmer med bilden. Det är animationens egen regi (SETT, inte bevisat som fel), men en nybörjare kan inte veta det.
- Bevis: adv-p8-scenen-start-tidsforlopp-mobil.png

**16. Knappen Pausa är en växlingsknapp med växlande etikett** (allvar 4)
- Steg: ariaSnapshot av sidan.
- Skärm: button 'Pausa' [pressed] medan scenen spelas: skärmläsare säger 'Pausa, nedtryckt' vilket läses som att den är pausad.
- Bevis: adv-p8-skript/s8.js

**17. Källor-arket ligger före knapparna i tabbordningen och får inte fokus** (allvar 4)
- Steg: Tangentbord, tryck k, Tab.
- Skärm: Fokus flyttas inte till arket, arket har ingen role eller aria-live; Tab från Källor-knappen går ut ur sidan och först efter ett varv till arkets länkar (de ligger före Välj tema i DOM). Esc stänger. Valrutan (<dialog>) är däremot korrekt: fokus i sökfältet, Esc stänger.
- Bevis: adv-p8-scenen-dator-tangentbord.png

**18. Temats slut: ingen avslutning, 'Slut'-knappen ser aktiv ut, Pausa-etiketten fel** (allvar 5)
- Steg: Spela Krigare och vapen till sista akten (Isandlwana, 261 s).
- Skärm: Ingen slutbild, ingen 'välj nästa tema', Nästa heter Slut men gör inget, Pausa står kvar fast inget spelas. Temat är dessutom 13 scener av 44 (Hastings, Varusslaget, Legnica m.fl. saknas).
- Bevis: adv-p8-scenen-tema-slut-mobil.png, adv-p8-scenen-tema-montage-mobil.png

**19. Dubbel punkt i reservparets rad** (allvar 5)
- Steg: Samtidigt på Kleopatra.
- Skärm: 'Gundestrupkitteln tillverkas, cirka 150–1 f.Kr..' (kalenderformatet slutar på punkt och mallen lägger till en).
- Bevis: adv-p8-scenen-krasch-kalla-mobil.png

## 3. Källpolicyn (skeptikerns granskning)

- BRA, MÄTT: alla 590 scenhändelser har minst en källa i sources, bara source-checked och two-sources (454 + 136), inget draft har en scen (1 draft totalt, utan scen), inga externa anrop, texterna är datans egna. Inget visas utan källa efter ett tryck, så länge scenen och arket hör ihop.
- BROTT (R4, källorna oense ska skrivas öppet): 253 av 294 noter om osäkerhet visas inte, 119 av 146 'Källorna skiljer sig'. På huvudskärmen står bara 'Illustration, inte skalenlig'; det oense-förbehåll som finns (Hastings, Thera) ligger i animationens bildtext i arket, ett tryck bort och bara för de scener som har en animation.
- SER SÄKRARE UT ÄN KÄLLAN: 100 av 136 two-sources-scener har Wikidata som andra källa, och länken i arket går till www.wikidata.org (startsidan), inte till posten. Statusraden 'jämförda med en andra, oberoende källa' är prototypens egen formulering. En skeptiker kan inte kontrollera den med ett tryck. (Datavalet finns redan i dagens sources.json.)
- SER SÄKRARE UT ÄN KÄLLAN: 3D-figurerna (A-pose, skulpterad rustning) och slagfältens hundratals soldater ser ut som rekonstruktioner. Pyramiden är större än Egypten. Förbehållet sitter på en 13 px blek rad som klipps bort i Samtidigt-läget på mobil och som inte finns i arket för figurscener.
- SAMTIDIGHET ÄR 91 % BERÄKNAD: bara 45 av 590 scenhändelser har en redaktionell fun fact med två led och källor. För de övriga 539 väljer koden en partner ur datans årtal (±25 år, minst 2 500 km, bonus 20 år för animation). Raden säger 'enligt årtalen i datan (±25 år)', vilket är ärligt, men det ser ut som en jämförelse. Min omräkning av logiken i Python på samma data: median 3 års skillnad i startår, 27 % över 10 år, p90 74 år, maxvärde över 62 000 år (långa spann). Regel 5 (fun facts med källa för alla led) gäller inte beräknade par, men den som tittar skiljer inte på dem.
- BILD OCH KÄLLA SÄGER OLIKA: efter krasch (86,5 % av händelserna) eller laddfel visar Källor-arket och Samtidigt-raden händelse X över bilden av händelse Y (Kleopatra under Halleys komet).
- LATENT, KOD OCH INTE PROVAT: gaTill() och startvägen ?e= kontrollerar inte review. Idag finns inget draft med scen, men en direktlänk till ett draft skulle visas. Vid omladdning med &tema= filtreras inte heller på synlig (startTema gör det).
- 'Illustration, inte skalenlig' sitter även på scener som inte är illustrationer (Babyn Jar är en prick på en karta): märkningen blir tom och inte uppmärksammad.
- TON OCH URVAL, EJ KÄLLFRÅGA MEN REDAKTIONELLT: Förintelsen (Shoah) är en 'föreställning' med automatisk uppspelning och Samtidigt-par som Auschwitz bredvid Hiroshima (beräknat, ±25 år). Inget tillstånd eller förvarning. Det är ett beslut för DasKrokodil och historikern.

## 4. Åtta besökare

- **elvaaring**: klarar sig delvis. Figurer och animationer drar, 2-3 tryck till en scen, 48 px knappar. Men temalistan är 22 poster (4 gråa), titlar som 'Seder, ritualer och högtider' och 'Politisk historia och rätt' säger inget, Förintelsen och 9/11-liknande scener spelas upp utan förvarning, och Pausa-buggen gör att man inte kan stanna och läsa. Kan inte be om 'när jag föddes'.
- **tonaring**: klarar sig ja, med missnöje. Tre tryck, delbara ?e=-länkar, fräsch känsla. Slagfältens miniatyrer och manekänger ('leksak') och att sökningen inte hittar svarta döden, månlandning eller 1066 gör att intresset sjunker. Ser inte tiden.
- **forald_pa_mobil**: klarar sig ja på stående, nej på liggande och vid kraftig zoom. Fem stora knappar och 69 % scen är bra. 11,9 MB okomprimerat (cirka 3 MB med gzip, GISSAT) kostar på mobildata, 59 s på långsamt nät med tom ruta. Liggande ger 72-120 px scen.
- **pensionar**: klarar sig delvis. Stora knappar bra. Men brödtext 14 px och 13 px förbehåll, summering klipps efter tre rader mitt i meningen, akt byts efter 11 s (för kort för långsam läsning), Pausa startar om under vilan, Tillbaka stänger sidan. Webbläsarens teckenstorlek har ingen effekt (px).
- **larare_pa_projektor**: klarar sig nej. 21 lektioner, lektionsläge och elevlänkar borta (konceptet erkänner). Text fast på 14-16 px, sidan stannar vid 1280 px på 1080p, föreställningen går vidare var 11:e sekund och Pausa fungerar inte under vilan, det går inte att visa 'jämför två år', temat täcker 13 av 44 händelser och Hastings finns i inget tema. Bildspelet är dock ett starkt klassrumsverktyg om det byggs om.
- **skeptiker**: klarar sig nej, inte säkert. Källan syns på ett tryck för det som visas, men 119 'källorna skiljer sig'-noter döljs, Wikidata-länken är en startsida, reservparen ser ut som jämförelser, figurernas förbehåll klipps i Samtidigt, och efter krasch/laddfel står fel källa under fel bild.
- **besokare_som_inte_laser_svenska**: klarar sig delvis. Innehållet följer webbläsarens språk (de, en och fr provade), men Pausa/Nästa/Samtidigt/Källor, statusraderna och lang-attributet är svenska, och språkvalet är borta. En engelsk läsare hittar inte 'Källor'.
- **skarmlasare**: klarar sig delvis, ej provat med riktig skärmläsare. Trädet är rimligt (h1, h2, region per scen, nav, aria-live på scentext och berättelse, native dialog). Men Pausa-nedtryckt är förvirrande, Källor-arket får inte fokus eller utropas, krasch- och laddfelsvägarna är tysta, bilden själv beskrivs bara av steg-texterna, lang=sv på tysk text.

## 5. Vad förlorar man mot dagens sajt?

- **Tid som egen axel: reglage, årtalsruta, Hoppa till år, intervall, Jämför två tider**: Frågor som 'vad hände 1066?' går inte att ställa (sökning på 1066 ger 0 träffar). Det är kritikens k11 och konceptets egen största risk. Kostnad: hög.
- **Globen som utforskning (snurra, zooma, Platt vy, regionvy, markörer, kluster)**: Frågor om plats ('vad hände i Kina 1200?') går inte. Produktens namn och idé är borta. Kostnad: hög.
- **86,5 % av händelserna (3 776 av 4 366) som egna ställen att besöka**: I prototypen kraschar de; om de lagas blir det en prick och en rad. Bara 590 (13,5 %) har scen, 9 av 22 teman har under 5 scener, 4 har 0. Kostnad: mycket hög.
- **Teman som helhet och urvalsreservation**: Temat spelar 176 av 906 temahändelser (19 %), Hastings och mammutarna finns i inget tema, temaintrot och 'handplockat urval' visas inte. Kostnad: hög.
- **Lektionsläget och 21 lektioner, uppdrag, elevlänkar**: Appens starkaste delar enligt k7 och k14 försvinner. Kostnad: hög för lärare.
- **Kartlager: riken, religion, gränser, Gammal karta, Upptäcktsresor (22 lager)**: Frågan 'vilka riken fanns då' går inte. Kostnad: medel (kritikerna ville ändå ha färre lager).
- **Fun facts som 106 Visste du?-kort, Överraska mig, Dagens fråga**: Ersätts av 45 redaktionella par plus 539 beräknade. Kostnad: medel, och det ersatta är sämre.
- **Spel, Quiz, Gissa, Tidsresenär**: Engagemang för unga, kostnad: medel.
- **Menyn: Hjälp, Inställningar, språkval, Om källorna, Om dina uppgifter, förslagsformulär**: Språkvalet och sidan om källor och uppgifter har ingen väg in (följer av slaktlistan, inte provat i dagens). Kostnad: hög för språk och förtroende.
- **Tillgänglighetsinställningar: Lugn rörelse, Stor text**: Lugn rörelse ersätts av prefers-reduced-motion (fungerar), men teckenstorlek i px och 200 % zoom bryter. Kostnad: medel.
- **Dagens sökflikar (elva) och kategorifilter (30)**: Ersätts av ett sökfält som missar 7 av 20 vardagssökningar och inte söker år, plats eller kategori. Kostnad: medel.

**Värsta fallet om det byggs.** Det byggs som beslutat: tid, glob, lektioner, menyn och språkvalet tas bort, och det som finns kvar är en sökning som kraschar tyst för 86,5 % av händelserna så att Källor-arket visar Kleopatra under en bild av Halleys komet. En lärare, en skeptiker och en engelsk besökare tappar sin väg in, hela produktens identitet vilar på figurer som konceptet självt kallar manekänger (8-15 dagars konstarbete utöver 20-25 dagars kod), Förintelsen spelas som en automatisk föreställning med beräknade par, och GPU-minnet växer med cirka 1,6 texturer per scen i ett läge som konceptet rekommenderar för museum och klassrum. Beslutet går inte att rätta tillbaka utan att bygga om från grunden.

## 6. Rader att rädda även om helheten slås ut

- Scenmotorn: animationerna och figurerna som den bild man får när man öppnar en händelse (valfri vinnare). Provat utan fel: Hastings, Terrakottaarmén, Lindisfarne, Isandlwana, Codex Mendoza, Babyn Jar/Auschwitz, mammut-pyramid och 60 slumpade scenbyten.
- Samtidigt som två scener bredvid varandra med appens egen fun fact (mammut-pyramid: 3 tryck från start). Märk redaktionella par och beräknade par olika.
- Valrutan som ett riktigt <dialog> med sökfältet i samma ruta: fokus direkt i fältet, Enter väljer första träffen, Esc stänger, fokusfälla (löser kritikens plats 3 och 8). Kräver sök på år, stavfel och synonymer.
- Hastings med källa på 3 tryck: sök, träff, Källor.
- Källor-knappen: alltid synlig, ett tryck, tangent k, hela texten, statusrad, licens, kontrolldatum och 'Om bilden'. Kräver: visa notens text, direktlänk till Wikidata-posten, ingen ombyggnad under läsaren, fokus in i arket.
- Förbehållsraden 'Illustration: figuren är en förenklad bild, ingen rekonstruktion' (och 'Schematisk skiss · N' på slagfälten): rätt idé, men den måste alltid synas, även i Samtidigt.
- Platsnålen: en liten glob på 64 px som visar var. Fungerar som platsangivelse i en tidsbaserad produkt.
- Redan-fungerande golv: 5 knappar à 48 px, minst 13 px text, inget sidoscroll vid 320 px stående, prefers-reduced-motion visar slutbild direkt, inga externa anrop.
- Direktlänkar ?e=…&tema=… som överlever omladdning (byt replaceState mot pushState så att Tillbaka går en akt bakåt).
- Ärlig märkning 'ingen scen ännu' i träfflistan: rätt idé, men träffen måste leda till något.
- Temarad 'en akt i taget' som lugnt läge för klassrum eller museum, efter att Pausa-buggen, texturläckan, slutet och temaintrot är rättade.

## Ej provat

- Riktig telefon och riktig GPU (programvaru-GL): bildfrekvens och minnespåverkan av texturläckan är ej bedömda.
- Riktig skärmläsare (ARIA-trädet läst, inget uppläst), Safari, Firefox, systemets teckenstorlek (bara webbläsarzoom).
- Dagens tryck 9/4/4 och dagens sökning: ej mätta av mig, använda som givna eller markerade ej provade.
- Alla 126 animationer och alla 464 figurer: ej omkörda, bara 60 slumpade scener utan fel plus ett tiotal sedda. Konceptets 126/126 och 464/464 är därför varken bekräftade eller motbevisade.
- Brister 2 och 10 (noter och reservpar) är beräknade ur datan med en egen omräkning (4-ordsmatch, logikkopia i Python), inte klickade för alla scener; stickprov Cannae, Terrakottaarmén, Göbekli Tepe bekräftar att noten inte visas, Thera och kilskriften visar den via bildtexten.
- Inget användartest; de åtta besökarna är mitt resonemang ur mätningarna, inte försökspersoner.
