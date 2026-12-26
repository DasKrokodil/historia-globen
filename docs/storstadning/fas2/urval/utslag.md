# Utslaget (u7): A, B eller C per ämne, Storstädningen fas 2, urvalet

Skriven 2026-12-26. Ingen data är ändrad eller raderad; inget är rättat. Underlag: Måttstocken (`matt.md`), Nedskäraren (`u2-nedskararen.md`), Försvararen (`u3-forsvararen.md`), Historikern (`u4-historiker.md`), Förhistorikern (`u5-forhistoriker-antropolog.md`) och Geografen (`u6-geograf.md`), alla i samma mapp. Siffror ur `u7_siffror.json` (skript `f2/skript-u7-utslag/01_siffror.py`). **A** = allt visas som i dag, **B** = det viktigaste först och resten bakom "visa mer", **C** = bara det viktigaste kvar. **BERÄKNAT** = räknat ur datafilerna, **MODELLERAT** = räknat med appens regel och kontrollerat mot webbläsarmätning, **GISSAT** = inte belagt. Ingen webbläsare i rollen.

## 1. Utslag i korthet

1. **A i 20 av 21 ämnen, B i ett (turer), C i inget.** A gäller alla 15 kategorier (krig först), riken, lager, bildlager, Visste du?-kort och textmängd. Ingen händelse, rike, lager eller text tas bort eller döljs, och ingen tur raderas (turlistan delas i startrad och resten, se punkt 5). Det är ett utslag om att bevisbördan för att minska inte är uppfylld, inte ett bevis för att inget är för mycket (se Osäkerhet).
2. **Krig: A.** 661 händelser (15,1 % av datan) men bara 336 av 3 893 markörer på globen (8,6 %), eftersom 324 delhändelser och 148 personer redan döljs. Vid ett exakt år syns 0 krigsmarkörer i 70 % av åren, högst 17. En kärna på 50 krig skulle ge 336 till 101 markörer (-70 %), ta bort Oceanien helt (5 % till 0 %) och släppa Vietnamkriget, Qins enande och Chu-Han-kriget ur Lgr22/Vital-listan; krigskärnan saknar dessutom enhetsmodell (Förintelsen: 29 händelser utan paraply).
3. **Trängselmotivet håller inte.** Vid ett exakt år syns i median 49 markörer, högst 81 (år 1350), och högst 21 i någon enskild kategori (MODELLERAT, reproducerar webbläsarens 68 vid 1066 och 79 mot 80 vid 1325). Sajtens egen gräns är cirka 250. Nedskärarens bild (2 markörer i antiken mot 224 efter 1945) bygger på ett fast ±10-årsfönster som han själv märkte GISSAT.
4. **Kärnlistorna går inte att använda.** Måttstocken ger 0 poäng åt 2 369 av 3 893 markörer; ingen lista är granskad av historiker (och Historikern, Förhistorikern och Geografen hittar fel i de listor de prövade); alla tre mekaniska förslag (kärna, blandning, tak per tidsfönster) lämnar tomma celler (blandningen 56 av 456, tak per fönster 187) och bryter samtidigheten över världsdelar efter 1800.
5. **Turer: B, och bara för att listan är uppmätt för lång** (2 052 px mot 686 synliga, fas 0). Startraden väljs för hand av historiker, inte med Nedskärarens regel; ingen tur raderas.
6. **Ordning, inte urval:** där en rangordning behövs används det som redan finns: `significance` (123), `major`/`top` (508), unionen 590 händelser (BERÄKNAT; 41 ligger i båda). Kärnlistorna i `kernlistor/` finns kvar som underlag men används inte.

## 2. Så avgjordes det (en regel, fyra villkor)

B eller C kräver alla fyra villkor; faller ett faller utslaget tillbaka på A. Villkoren är måttstockens egna svagheter omsatta i krav, inte smak:

- V1 Uppmätt trängsel: finns en mätt olägenhet av för många synliga händelser i ämnet? (mått: markörer vid ett exakt år, modell kontrollerad mot två webbläsarmätningar 68/68 och 79/80; sajtens egen gräns är cirka 250)
- V2 Bär måttstocken ämnet: har minst hälften av händelserna något mått (poäng över 0) så att en kärna är mer än tie-break?
- V3 Balans: blir ingen världsdel eller cell tom och ingen epok skevare i kärnan än i datan?
- V4 Granskad: har en historiker (och geograf eller förhistoriker vid behov) granskat den exakta kärnlistan?

| Ämne | V1 Högst markörer vid ett år | V2 Andel med mått | V3 Balans i alternativet | V4 Granskad lista | Utslag |
|---|---:|---|---|---|:---:|
| Krig och konflikter | 17 | 55 % av krigen (156 av 283 enheter) | Oceanien 0, Vietnam/Qin/Chu-Han ut | nej | A |
| Civilisationer och riken | 19 | 50 % (456 av 908) | 6 tomma celler efter B50 (kategori x världsdel x epok; i de sex stora ämnena 56 av 203) | nej | A |
| Kultur och arkitektur | 21 | 36 % (280 av 772) | kultur och religion före 3000 f.Kr.: Amerika 8 av 8 och Oceanien 7 av 7 bort | nej | A |
| Vetenskap och uppfinningar | 13 | 35 % (118 av 333) | Oceanien 0 vid N=10 | nej | A |
| Ekonomi och handel | 12 | 33 % (101 av 304) | Oceanien 0 vid N=10 och 25 | nej | A |
| Religion | 13 | 42 % (125 av 298) | 17 tomma celler; Amerika 12 till 6 %, Oceanien 4 till 2 % | nej | A |
| Människans ursprung | 17 | 41 % (69 av 167) | Afrika 0 vid N=10 | nej | A |
| Natur och djur | 6 | 24 % (39 av 165) | djuptid och megafauna bort | nej | A |
| Hälsa och epidemier | 7 | 23 % (34 av 150) | kärnan är slump | nej | A |
| Katastrofer | 3 | 44 % (65 av 148) | Afrika 0 vid N=10 och 25 | nej | A |
| Upptäcktsresor | 8 | 42 % (55 av 131) | Asien 0 vid N=10 | nej | A |
| Sport | 3 | 26 % (32 av 122) | kärnan är slump | nej | A |
| Rymden | 5 | 41 % (46 av 112) | Afrika och Oceanien 0 vid N=10 | nej | A |
| Klimat | 5 | 26 % (21 av 80) | kärnan större än mängden med mått | nej | A |
| Barn och familjeliv | 1 | 29 % (4 av 14) | alla 14 faller vid tak per fönster | nej | A |

Totalt: högst 81 markörer vid ett år, median 49, p90 64 (BERÄKNAT/MODELLERAT, `u3-forsvararen-exakt_ar.json`). V1 är alltså inte uppfyllt i något ämne, V4 inte i något. Observera att nybörjarnas problem i fas 2 är motsatsen: globen börjar tom ("Händelser av" läses som status, k5-nykomlingar-a-004, k6-nykomlingar-b-005), och 15-åringen vid 1066 sa "inget händer, är det trasigt?".

## 3. Krig (prövat först)

| Fråga | Svar |
|---|---|
| Utslag | **A** |
| Omfång | 661 händelser: 66 paraplyer (`kind: war`), 378 delhändelser (`partOf`), 217 fristående; som enheter 283 krig, 156 av dem med något mått. På globen 336 markörer (31 / 32 / 15 / 17 / 5 % Europa / Asien / Afrika / Amerika / Oceanien), 8,6 % av 3 893 |
| Kärnlista | Ingen införs. Ordningslista: 202 krigshändelser (significance 31, major eller top 172; union) i `data/events.json`. Reserv, används inte: `kernlistor/krig-enheter.csv` (66 paraplyer; världsdelar Asien 29, Afrika 11, Europa 10, Amerika 10, Oceanien 6) och `kernlistor/krig.csv` (balanserad topp 25 och 50, mekanisk, ogranskad) |
| Vad som försvinner | Inget |
| Balans före | 336 markörer: 31 / 32 / 15 / 17 / 5 %. I hela datan (661): 28 / 34 / 13 / 17 / 7 % |
| Balans efter | Samma (336; 31 / 32 / 15 / 17 / 5 %) |
| Förkastat alternativ (B, 50 krig + fäst) | 336 till 101 markörer (-235, -70 %); 31 / 33 / 18 / 19 / **0** %. Utan fäst (rena kärna 50, alla 661): Europa 28 till 34 %, Oceanien 7 till 0 % |
| Vad alternativet tappar | Lgr22/Vital: Vietnamkriget, Qins enandekrig, Chu-Han-kriget (och vid kärna 25 också Alexanders fälttåg, Handynastin, arabiska erövringarna, Lindisfarne); Taipingupproret (nr 4 på dödstalslistan), Bangladeshs befrielsekrig, Sjuårskriget; 62 major/top, 61 i kuraterad yta och 12 i lektion. Ur Wikipedias 40 dödligaste krig finns 18 som enhet i datan och 13 i kärna 50 (Asien 7 av 18 i datan, 3 i kärnan) |
| Experter | Nedskäraren B(50); Försvararen A; Historikern A, B först efter handbyggd enhetstabell; Geografen A; Förhistorikern ej bedömt |
| Skäl (måttstock) | V1: 0 krigsmarkörer i 70 % av åren, högst 17 (uppmätt/modellerat). V2: 55 % av krigen har mått men Wikipedia-måttet gynnar Europa (median 42 språk mot 20 Asien, 6 Oceanien). V3: Oceanien 0; världsdel räknas ur en koordinat. V4: Förintelsen (29 händelser, 23 utan `partOf`) och Hundraårskriget är inga enheter, så kärnan väljer bland deras delar på måfå (Deportationerna från Thessaloníki, Jasenovac, men inte Treblinka, Wannseekonferensen) |
| Osäkerhet | Världsdel ur en koordinat (Hawaii = Oceanien i `region()`, USA i Natural Earth; Spanska inbördeskriget = Afrika via Tetouan). Att 217 fristående är riktiga enheter är fel i flera fall (Historikern). Hur 336 krigsmarkörer ser ut på 400 px är ej provat |
| Omprövas när | En historiker har byggt enhetstabellen (öppnad källa per ny paraply; världsdel per krig ur kriget) och golv finns per världsdel (Emukriget, Nya Zeelandkrigen eller Kamehamehas krig för Oceanien); därefter ny mätning i webbläsare |

## 4. Övriga kategorier (en rad per ämne)

Före = på globen i dag (3 893 markörer; personer och delhändelser är redan dolda). Efter = vad utslaget ger. Förkastat alternativ = kärna 50 + fäst (sex stora ämnen, Nedskärarens "blandning") respektive kärna 25 + fäst (nio små), så att förlusten som undviks syns. Världsdelar i procent: Europa / Asien / Afrika / Amerika / Oceanien.

| Ämne | Utslag | Kärnlista (antal, var) | Försvinner | Balans före (markörer; %) | Balans efter | Förkastat alternativ: kvar; % |
|---|:---:|---|---|---|---|---|
| Civilisationer och riken | A | ordning: 202 (`events.json`: significance 46, major/top 179); ingen kärna | inget | 845; 41 / 18 / 16 / 18 / 7 | oförändrat | kärna 50 + fäst: 117 kvar (-728, -86 %); 37 / 15 / 20 / 21 / 9 |
| Kultur och arkitektur | A | ordning: 47 (`events.json`: significance 8, major/top 45); ingen kärna | inget | 720; 37 / 28 / 16 / 13 / 6 | oförändrat | kärna 50 + fäst: 65 kvar (-655, -91 %); 37 / 28 / 14 / 17 / 5 |
| Vetenskap och uppfinningar | A | ordning: 16 (`events.json`: significance 7, major/top 10); ingen kärna | inget | 319; 30 / 30 / 17 / 15 / 8 | oförändrat | kärna 50 + fäst: 61 kvar (-258, -81 %); 36 / 21 / 18 / 16 / 8 |
| Ekonomi och handel | A | ordning: 16 (`events.json`: significance 6, major/top 10); ingen kärna | inget | 304; 37 / 25 / 16 / 14 / 7 | oförändrat | kärna 50 + fäst: 61 kvar (-243, -80 %); 38 / 23 / 23 / 13 / 3 |
| Religion | A | ordning: 43 (`events.json`: significance 11, major/top 38); ingen kärna | inget | 289; 33 / 34 / 17 / 12 / 4 | oförändrat | kärna 50 + fäst: 53 kvar (-236, -82 %); 40 / 28 / 25 / 6 / 2 |
| Människans ursprung | A | ordning: 30 (`events.json`: significance 1, major/top 30); ingen kärna | inget | 167; 29 / 20 / 22 / 20 / 8 | oförändrat | kärna 25 + fäst: 36 kvar (-131, -78 %); 25 / 25 / 17 / 28 / 6 |
| Natur och djur | A | ordning: 1 (`events.json`: significance 0, major/top 1); ingen kärna | inget | 164; 25 / 20 / 23 / 15 / 17 | oförändrat | kärna 25 + fäst: 28 kvar (-136, -83 %); 14 / 32 / 18 / 14 / 21 |
| Hälsa och epidemier | A | ordning: 11 (`events.json`: significance 5, major/top 6); ingen kärna | inget | 150; 24 / 25 / 19 / 23 / 9 | oförändrat | kärna 25 + fäst: 26 kvar (-124, -83 %); 31 / 31 / 12 / 19 / 8 |
| Katastrofer | A | ordning: 10 (`events.json`: significance 0, major/top 10); ingen kärna | inget | 148; 24 / 31 / 7 / 26 / 11 | oförändrat | kärna 25 + fäst: 26 kvar (-122, -82 %); 27 / 27 / 0 / 23 / 23 |
| Upptäcktsresor | A | ordning: 8 (`events.json`: significance 5, major/top 5); ingen kärna | inget | 124; 11 / 22 / 10 / 20 / 36 | oförändrat | kärna 25 + fäst: 32 kvar (-92, -74 %); 12 / 12 / 22 / 19 / 34 |
| Sport | A | ordning: 0 (`events.json`: significance 0, major/top 0); ingen kärna | inget | 122; 22 / 29 / 19 / 19 / 11 | oförändrat | kärna 25 + fäst: 25 kvar (-97, -80 %); 32 / 24 / 12 / 20 / 12 |
| Rymden | A | ordning: 2 (`events.json`: significance 2, major/top 1); ingen kärna | inget | 111; 17 / 33 / 9 / 35 / 5 | oförändrat | kärna 25 + fäst: 24 kvar (-87, -78 %); 25 / 33 / 8 / 21 / 12 |
| Klimat | A | ordning: 2 (`events.json`: significance 1, major/top 1); ingen kärna | inget | 80; 20 / 26 / 16 / 20 / 16 | oförändrat | kärna 25 + fäst: 25 kvar (-55, -69 %); 24 / 20 / 12 / 24 / 20 |
| Barn och familjeliv | A | ordning: 0 (`events.json`: significance 0, major/top 0); ingen kärna | inget | 14; 71 / 14 / 0 / 14 / 0 | oförändrat | kärna 25 + fäst: 14 kvar (-0, -0 %); 71 / 14 / 0 / 14 / 0 |

Summa ordningslista över alla 15 kategorier: 590 händelser (BERÄKNAT). I sport och barn är den 0, i natur 1: där finns ingen yttre rangordning alls, vilket är ett skäl till A.

### Vad experterna invände och vad som är osäkert, per kategori

| Ämne | Experter invände | Osäkerhet |
|---|---|---|
| Civilisationer och riken | Nedskäraren: B. Försvararen: A (kategorin har fel i sig: Kubakrisen, Bastiljen, personer, 38 delade Wikidata-id). Historikern: A tills K2-felen rättats; Kyros/Perserriket, Rom blir republik, Tangdynastin faller i B. Geografen: B bara som sortering, inget dolt (landskort lovar alla händelser inom gränsen). | Kategorigränsen är inte rättad (Kubakrisen, Bastiljen); K2 mäter landet i 38 fall, inte händelsen. Alternativets siffror vilar därför på ett skevt mått. |
| Kultur och arkitektur | Nedskäraren: B. Försvararen: A (18 av 50 i kärnan är personer som globen inte ritar). Förhistorikern: A före 500, B efter med granskad fäst (52 av 72 förhistoriska kultur- och religionshändelser faller i blandningen; Amerika 8 av 8 och Oceanien 7 av 7). Geografen: A. | Personer (18 av 50 i alternativet) ritas inte på globen; alternativets 65 är därför räknat på det globen ritar, men rangen vilar på Wikipedia-språk (28 % av händelserna har mått). |
| Vetenskap och uppfinningar | Nedskäraren: B. Försvararen: A (7 av 50 personer). Historikern: A, ev. handlista om 60 vändpunkter (ENIAC, transistorn, kärnklyvningen, Mendel, magnetkompassen, noll har poäng 0 och faller). Geografen: A. | 242 av 333 saknar wikidata; alternativet vilar på 35 % med mått. |
| Ekonomi och handel | Nedskäraren: B (gränsfall, 50 % av dem med mått). Försvararen: A (27 av 50 saknar lista och egen markering). Historikern: A (Nintendo, IKEA, Pilsner före första sedlarna, Potosí-silvret). Geografen: A (Oceanien 0 vid N=25). | Gränsfall: 50 % av dem med mått ryms i kärnan. En historiker har inte valt vändpunkterna. |
| Religion | Nedskäraren: B. Försvararen: A (17 tomma celler). Förhistorikern: A före 500, B efter med granskad fäst (kärna 25 saknar Hinduismen, förhistorisk ritual, kvinnor; dubbletter Luther/Jesus). Geografen: A (Amerika 12 till 6 %, Oceanien 4 till 2 %: sämre geografi). | Nyckelordsindelningen i religionsfrågan (kristendom 33 %, hinduism 4 %) är GISSAD och grov; Pew-sidan kunde inte öppnas. |
| Människans ursprung | Nedskäraren, Försvararen, Förhistorikern, Geografen: A (Historikern ej bedömt). Förhistorikern: måttstocken ser inte forskningsbaserade poster; ingen afrikansk hominidfossil utom Jebel Irhoud i kärna 50; Lucy rang 89 av 167. | Sahelanthropus och Naledi daterade till upptäcktsåret (2001, 2013), inte artens ålder: tidsplacering sviker poster som saknar Wikidata. 22 av 37 pleistocena saknar Wikipedia-källa. |
| Natur och djur | Nedskäraren, Försvararen, Förhistorikern, Geografen: A (Historikern ej bedömt). Förhistorikern: kärna 10 är 70 % efter 1900 mot 40 % i kategorin; megafaunans utdöende och mammutarna på Wrangelön faller. Nedskäraren: måttet slumpar (39 av 165 har mått). | Bara 39 av 165 har mått; kärnan vore slump. Alternativets 28 vilar på lektion, tur och kort, alltså på redaktionens egna val (cirkulärt). |
| Hälsa och epidemier | Nedskäraren, Försvararen, Geografen: A (övriga ej bedömt). Nedskäraren: bara 34 av 150 har mått. | Wikipedia-mått för 11 %; kärnan vore slump. |
| Katastrofer | Nedskäraren, Försvararen, Geografen: A (övriga ej bedömt). Afrika 0 i kärna 10 och 25. | 83 av 148 saknar mått. |
| Upptäcktsresor | Nedskäraren, Försvararen, Historikern, Geografen: A. Historikern: 5 av 9 europeiska kärnplatser är personkort som dubbletter (Columbus, Magellan, Vasco da Gama); Dias och Ibn Battuta faller. | Kategorin rymmer arkeologi (Tutankhamons grav, Laetoli); Oceanien 34 % av kategorin gör "Europa 11 %" till en egenhet av gränsdragningen. |
| Sport | Nedskäraren, Försvararen, Geografen: A (övriga ej bedömt). Nedskäraren: 70 utanför kärna 50 har poäng 0 och väljs av tie-break. | Mått för 16 % av händelserna (Wikipedia-språk); sport och nutid gynnas av måttet. |
| Rymden | Nedskäraren, Försvararen, Geografen: A (övriga ej bedömt). Afrika och Oceanien 0 i kärna 10; 92,5 % av åren utan en enda markör redan nu (Försvararen). | Vinsten på globen är liten (111 markörer, i de flesta år 0). |
| Klimat | Nedskäraren, Försvararen, Förhistorikern, Geografen: A (Historikern ej bedömt). Förhistorikern: tidstaket tar IPCC, Kyoto, Montreal, Rio 1992 (38 av 80 kvar). Kärna 25 vore större än mängden med mått. | 80 händelser; mätningen av alternativet (25 kvar) är mekanisk och ogranskad. |
| Barn och familjeliv | Nedskäraren, Försvararen, Geografen: A (kategorin undantas från varje mekanik; 14 händelser, 71 % Europa, ingen före 1800, ingen i Afrika eller Oceanien: lucka, inte urvalsfråga). | Inget mått att tala om (4 av 14 har poäng, 1 har Wikipedia-mått). |

## 5. Riken, lager, bildlager, turer, Visste du?, textmängd

| Ämne | Utslag | Kärnlista (antal, var) | Försvinner | Balans före / efter | Experter invände | Osäkerhet |
|---|:---:|---|---|---|---|---|
| Riken (data/empires) | **A** | ingen; regeln minst 200 år eller nämnd (327 av 742 kvar) prövad i u2 och förkastad | inget | 742 grupper efter huvudstad: Europa 124, Asien 312, Afrika 112, Amerika 47, Oceanien 15, okänd 132 (huvudstad saknas) / oförändrat | Nedskäraren: A. Försvararen: A. Historikern: A (regeln tar Akkad 199 år, Kushan 194, Ashanti 195 på tumbredd; alla 62 handmatchade Vital-4-riken finns). Geografen: A (regeln stryker Bolivia, Belgien, Kanada, nästan alla nya stater utanför Europa). Förhistorikern: ej bedömt. | Rikesmått saknas helt (ingen yttre rangordning). Världsdel efter huvudstad saknas för 132 grupper; geografens etikettpunkt ger andra siffror. Cliopatria-tröskeln (5000 km2, 50 år) kan förklara luckor (Oceanien före 1791): GISSAT. |
| Kartlager (22) | **A** | 8: förvalet slår redan på 8 lager (SETT); övriga ligger bakom "Fler val" (fas 0) | inget | ej tillämpligt (lager är inte händelser) / ej tillämpligt | Nedskäraren: A (kandidater för C kräver bild). Försvararen: A (hans fynd 014 vederlägger "0 hänvisningar"). Geografen: A (geografiskt balanserade; Upptäcktsvyn uttryckligen europeisk). Historikern, Förhistorikern: ej bedömt. | Om de 13 lagren tillför något går inte att bedöma utan bild: ej provat. Lagerkritikerns och grafikkritikerns utslag avgör, inte det här. |
| Bildlager (12, 619 skivor, 167 MB) | **A** | ingen | inget | skivor per världsdel i kartbottnarna: Europa 88, Afrika 55, Asien 50, Amerika 39, Oceanien 11 (u6); 42 av 45 europeiska landsplatser har terrängskiva mot 8 av 14 i Oceanien / oförändrat | Nedskäraren: A, skogsgrunden första C-kandidat. Försvararen: A (Istidens kust används). Geografen: A; om något ska bort är det bottnarnas dubblering, sist Skog förr; fyll hellre de 38 saknade länderna. Historikern, Förhistorikern: ej bedömt. | Att grundkartorna laddas per plats och inte vid start är GISSAT (filerna ligger per plats). Ortelius-passningens noggrannhet mättes inte. Vad lagren tillför visuellt är ej provat. Vikten för terrängbottnen skiljer: Nedskäraren 84,9 MB, Geografen 122 MB (ej avstämt). |
| Turer (33 i index, 38 turfiler, 21 med lektionsplan, 312 steg) | **B** | ca 9-12 (väljs för hand): finns inte än; skapas av historiker, ska täcka minst en tur per världsdel och minst en tur utanför Europa med lektionsplan (Han, Songhai, Aztek, Inka finns). Nedskärarens mekaniska startrad (u2_ovrigt.json) används inte: den lägger 10 av 38 turfiler om Asien, Afrika, Amerika och Stilla havet bakom "Fler turer" | inget (ingen tur raderas; 0 av 38 turfiler) | turstegens händelser: Europa 47 % mot 32 % i datan; 31 % krig mot 15 % / ej beräknad: förutsätter att raden är vald. Krav: ingen världsdel under 1 tur; Europa högst 4 av 9 (mål, GISSAT värde) | Nedskäraren: B med mekanisk startrad. Försvararen: bara ordning, inget döljs, och aldrig med hans regel. Geografen, Historikern, Förhistorikern: ej bedömda för turer. | Enda ämnet där utslaget är B, och det bärs inte av måttstocken utan av en uppmätt listlängd och en handplockad rad. Om befintligt "Fler val"-mönster kan återanvändas utan ny kod är ej provat (ingen webbläsare). Försvararen anser att inget ska döljas: öppet. |
| Visste du?-kort (106) | **A** | 106: data/funfacts.json (alla 106 är redan kärnan) | inget | 14 kort har alla händelser i en världsdel, 92 i minst två, 5 i minst tre; kort per kategori: civilisationer 46, kultur 35, vetenskap 24, religion 15, upptäckter 15, ekonomi 10, sport 8, natur 7, människan 6, rymden 5, hälsa 4, krig 3, katastrofer 3, klimat 2, barn 0 / oförändrat | Nedskäraren: A (luckor i krig, katastrofer, klimat, barn). Försvararen: A, tyngsta skälet: måttet ser inte det som gör korten värda att visa (samtidighet). Övriga: ej bedömda. | Luckor snarare än överskott: kort för krig (3), katastrofer (3), klimat (2) och barn (0) är datafrågor, inte urval. |
| Textmängd (sammanfattningar, källnoter, berättelser) | **A** | ingen | inget | 189 990 ord i svenska sammanfattningar, median 43 ord, p90 58, max 103 (en över 100); källnoter 87 224 ord i 2 037 händelser; berättelser 17 558 ord i 53 / oförändrat | Nedskäraren och Försvararen: A (problemet är antal, inte längd). Övriga: ej bedömda. | Att läsa allt = ca 16 timmar vid 200 ord per minut: tempot är GISSAT. Om källnoterna visas uppfällda eller hopfällda är ej provat. Språkgranskarna (k15, k16) bedömer ordens kvalitet, inte mängd. |

Förkastade alternativ i den här gruppen: riken: 200-årsregeln (327 kvar av 742, Afrika 112 till 29, Oceanien 15 till 2); lager: C för 13 lager utan hänvisning (fel mått); bildlager: C för skogsgrunden 69,7 MB (grafikkritikern avgör); turer: Nedskärarens mekaniska startrad; Visste du?: kärna 25 (38 av 106 kort hela); textmängd: kortade sammanfattningar (-38 % ord, ändrar fakta).

## 6. Vad experterna invände mot (samlat)

- Följt: Försvarare, Historiker och Geograf landar i A för alla sina ämnen och Förhistorikern i A utom religion och kultur efter 500; Nedskärarens slutförslag (B50 i sex ämnen, A i nio) förkastas alltså helt av tre och delvis av en. Han säger själv att C inte går att försvara (fynd 002) och att måttet inte bär de nio små (fynd 004).
- Följt: Nedskärarens "trängsel är störst i nya tider" (2 mot 224 per fönster) bygger på ett fast ±10-årsfönster som han själv märkte GISSAT; Försvararens exakta-år-modell (49 median, högst 81) reproducerar webbläsarens 68 och 80.
- Följt: Historikern, ingen kärna för krig före en handbyggd enhetstabell; ingen kärna före granskad golvlista; Geografen, bestäm "balans" från yttre bas (landyta, befolkning), inte från datans egen andel (bal() bevarar index Europa 3,3-4,3 mot 4,1 i dag).
- Inte följt: Förhistorikern föreslog B för religion och kultur efter 500 med granskad fäst per världsdel och epok. Här A: ingen sådan granskad fäst finns, trängsel saknas (högst 13 respektive 21 markörer vid ett år) och 34 filer kontrollerar synlighet (Försvarare fynd 011).
- Inte följt: Geografen ville ha civilisationer som "B bara som sortering". Sorteringen (top, major, övriga) finns redan; sortering utan döljning är A i den här definitionen.
- Inte följt: Nedskäraren (B för turer med mekanisk startrad). Följt i sak (B för turer), men med handplockad rad, enligt Försvararen, som annars ville ha bara ordning.

Historikerns, Förhistorikerns och Geografens egna krav som gäller om ett B någon gång prövas: handbyggd enhetstabell för krig (H), handlista om högst 60 vändpunkter för vetenskap (H), golv för kvinnor och icke-europeiska personer och personer utanför kärnan (H, G), ingen mekanik på människans ursprung, förhistoria, urfolk, seder och kvinnotema (F), golv per cell och per fornplats (G), balans bestäms mot yttre bas, inte datans egen (G).

## 7. Osäkerhet och ej provat

- Ingen webbläsare och ingen bild i den här rollen: hur 70-80 markörer (modell; sajtens egen fönsterkurva ger upp till 212 synliga med blekning) ser ut på globen, särskilt på 400 px och med 28 px stora markörer (k2-014), är ej provat. Utslaget A betyder att bevisbördan för att minska inte uppfylls, inte att trängsel är bevisat obefintlig.
- Rörelse och bildfrekvens går inte att bedöma i programvaru-GL i molnet.
- Måttstocken täcker bara 1 886 av 4 365 händelser (43 %); 2 369 av 3 893 markörer på globen har poäng 0. Alla alternativsiffror (blandning, tak, kärna) är räknade på detta skeva mått och är därför bara siffror om vad som skulle ha tappats, inte om vad som är viktigast.
- Världsdel räknas ur händelsens koordinat (region()); 142 av 4 364 händelser byter världsdel med Natural Earth, 118 av dem avsiktliga gränsfall (Ryssland, Turkiet, Cypern, Hawaii).
- 100 av 1 595 Wikidata-id kunde inte hämtas (429); kön, dödstal och religionsfördelning vilar delvis på heuristik eller sekundärkällor (Wikipedia-listor, Vital articles).
- Utslaget gäller händelsernas synlighet, inte kvaliteten: fel i data (Kubakrisen i civilisationer, personer och dubbletter, 38 delade Wikidata-id) och luckor (22 av 40 dödligaste krig utan enhet) kvarstår.

Ej provat: Utslag på bild (före och efter) på dator och 400 px; Rörelse och bildfrekvens; Sidvisningar, inkommande länkar, Google Trends, utländska läroplaner som alternativt mått (u1: ej provat); Granskad kärnlista av historiker, geograf och förhistoriker (ingen lista är granskad; de tre prövade de mekaniska listorna); Vad lager och bildlager tillför på bild; Om "Fler val"-mönstret kan återanvändas för "Fler turer" utan ny kod.

## 8. Vilka siffror som är beräknade och vilka som är uppskattade

**Beräknade eller modellerade (ur data):**

- Alla antal per kategori, på globen (3 893), världsdelsandelar före och efter alternativ, significance, major, top och unionen (590): räknade ur data/events.json och urval/u2_faller.csv med skripten f2/skript-u7-utslag/01_siffror.py (kontroll: summan 3 893 och 4 365 stämmer med u1, u2 och u3).
- Kvarvarande och bortfallna händelser i kärna 25 och 50, blandning, tidstak: ur u2_faller.csv (mekanisk, Nedskärarens kolumner).
- Markörer vid ett exakt år, median 49, p90 64, högst 81 (år 1350), högst per kategori: Försvararens modell (u3 02b_exakt_ar.py, 13_kategori_exakt.py), kontrollerad mot k2:s webbläsarmätning, 68 mot 68 och 79 mot 80.
- Krig 283 enheter (66 paraplyer, 217 fristående): u1/u2-skript; 66 paraplyer ur krig-enheter.csv.
- Europas andel 8 % av landytan och 9,7 % av befolkningen (Geografen, Natural Earth 1:50m).

**Uppskattade eller gissade:**

- Fönsterbredd ±10 år (Nedskärarens trängselmått): GISSAT, och vederlagt som bas.
- Läsetid 15,8 timmar (200 ord per minut): GISSAT tempo.
- Kön i personkärnor (Historiker: 35 % kvinnor via svensk text; Geograf: 36 % via Wikidata P21): heuristik respektive delvis hämtat.
- Religionsfördelning, Wikipedias dödstalslista och Vital articles-matchningen: sekundärkälla, handmatchat (Historikern), inte källa för appen.
- Mål för turernas startrad (ca 9-12 turer, Europa högst 4 av 9): mitt förslag, inte mätt.
- Att grundkartorna laddas per plats och inte vid start: GISSAT.

## 9. Villkor för omprövning och kostnadsregeln

- Ett A kan bli B först när V1-V4 alla uppfylls för ämnet: (1) en mätning i webbläsare visar att antalet synliga markörer är ett verkligt problem på 400 px och dator, (2) måttet täcker minst hälften eller ersätts av en handbyggd golvlista, (3) världsdel och cell hålls med golv per cell och inte med tak, (4) historiker och geograf har granskat exakt den lista som ska gälla.
- Krig: dessutom en handbyggd enhetstabell (Förintelsen, Hundraårskriget, Kinesiska inbördeskriget, Balkankrigen m.fl.), med öppnad källa per ny paraply och världsdel per krig ur kriget, inte en koordinat.
- Människans ursprung, förhistoria, urfolk, seder och kvinnotema: aldrig mekaniskt urval (Förhistorikern).

**Tar bort två saker:** Utslaget lägger inte till något: A rör ingenting. B för turer omordnar en befintlig lista och återanvänder, om det går, befintligt "Fler val"-mönster (ej provat), så ingen ny funktion tillkommer. Skulle det kräva ny kod gäller regeln: ta bort två saker (kandidater, inte avgjorda här: den ena av de två knapparna Samtidigt och Händelser, k2-interaktion-005, och ett av de tio namnen på Källor, k11-007) eller stanna på A.

## 10. Filer

- `(arbetsmapp, ej incheckad) urval/utslag.md`
- `(arbetsmapp, ej incheckad) urval/utslag.json`
- `(arbetsmapp, ej incheckad) urval/u7_siffror.json`
- `(arbetsmapp, ej incheckad) urval/u7_karna25_fast_per_kategori.json`
- `(arbetsmapp, ej incheckad) skript-u7-utslag/01_siffror.py`
- `(arbetsmapp, ej incheckad) skript-u7-utslag/02_skriv.py`
