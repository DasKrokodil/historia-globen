# Kombinatören: fem hela produkter ur idéerna som överlevde

Storstädningen (#4572), fas 4 (Domstolen), nyckel kombinator. 2026-12-26. Inget i repot är rättat, inga issues eller pull requests skapade. Rangordnar inte: det gör Domstolen.

Underlag: adv-*, ark-* och his-* i f4/ för p0, p2, p4, p6 och p8 (varje rapport täcker två koncept) och alla tio konceptmappar i f3/. JSON med samma innehåll: `(arbetsmapp fas 4, ej incheckad) kombination.json`.

**Art:** UPPMÄTT = en siffra som någon mätt eller räknat i en körning eller ur datan (anges vem). LÄST = hämtat ur en annan rapport eller en beslutsfil utan att kombinatören kontrollerat det. GISSAT = kombinatörens egen bedömning. Kombinatören har ingen webbläsare och har inte sett någon prototyp: alla tryck, kontroller, MB och 'provat utan fel' är LÅNADE ur konceptfilerna, f3-översikten och fas 4-rapporterna och är märkta med vem som mätte. De enda siffror kombinatören räknat själv är räkningarna ur datafilerna (scener per tema, Visste du?-kort per tema), se kombination-uppmatning.json.

## Kort svar

- Inget av de tio koncepten visar att ETT tema kan vara det ENDA valet. Alla behåller Sök och en samtidighetsingång, och de som behåller globen behåller också tiden. Det som är visat är att ett tema kan ersätta de många sätten att VÄLJA URVAL (22 lager, 8 förval, 22 teman, ~30 kategoriknappar, temalistan, turlistan, de elva sökflikarna). Tid, Sök och Samtidigt består som egna axlar.
- Sju krav överlever alla attacker och är gemensamma för varje kombination: (1) åtta kategoriteman som täcker 4 365 av 4 365 händelser; (2) samtidighet med eget hem och Visste du?-kort som inte försvinner i temat (i p0 försvinner 69 av 106 kort under varje tema); (3) Sök som ett tryck och med årtal; (4) källan under texten och oenigheten öppen; (5) förvarning på alla ingångar; (6) adress som bär temat; (7) golvet (400 px, tangentbord, fokusfälla).
- Figurer och animationer täcker 590 av 4 366 händelser (13,5 %), från 2,6 % av Makt och riken till 26,5 % av Uppfinningar och hälsa (kombinatörens räkning). De är en förbättring av detaljvyn, samtidighetsrutan och facit, inte en väg in. De kan bo i varje koncept som behåller three.js-klotet och i inget som tar bort det (p1, p3, p7) utan en hybrid.
- Idéerna som bär mest kommer ur ett brett spann: golvet och sök från den försiktiga p0, startbilden och källraden från p6, kortet och noterna från p5 och p7, scenmotorn från p8, ögonblickskortet från p3, osäkerhetsremsan från p4. Det vildaste i varje koncept (ratten, gesterna, Lyssna, byten, poäng på dimman, autostart, automatisk regissör) överlever som genväg eller tillägg, eller inte alls.
- Ju mer en kombination tar bort tid och glob, desto fler egna regler måste den uppfinna för det känsligaste (samtidighet, region, urval), och desto fler av de historikerblockerande felen återkommer (konstruerade årtal, visningsgränser som spann, förlorade noter). A är den enda som inte behöver uppfinna något nytt om samtidighet.

De fem kombinationerna (avsnitt 4), utan inbördes ordning:

- **A. Rensad sajt med scener** (bas p0-forsiktig; nära dagens sajt; utforskar): Dagens glob och tidslinje med ett enda första val (åtta teman), en synlig sök-knapp, en hemvy som börjar med flaggskeppet mammut och pyramid, källan alltid under texten, och figurerna och animationerna ute ur provläget som 'Spela ögonblick' i faktarutan och en samtidighetsscen.
- **B. Föremålet på riktiga globen** (bas p6-rummet (med three.js-klotet, inte prototypens 2D-projektion); medel; vrider): Ett föremål: en glob, ett vred och två knappar; åtta rum, pyramiden och mammutarna som startbild, källan alltid på en sidoskärm, sidoskärmen spelar scenerna, och samma sida kan köras som apparat för projektor och en framtida fysisk glob.
- **C. Tidskriften med levande bilder** (bas p5-berattaren; medel till vild; läser): Ett tema läses som ett nummer med kapitel och slut; Visste du?-uppslaget visar samtidigheten som parallella remsor och två scener; scener spelas på tryck i en ruta; en liten glob visar var.
- **D. Ögonblicket** (bas p3-ingen-glob + p9-samtidighetsteatern; riktigt vild; tittar): Sajten är ett ögonblick i taget: ett kuraterat samtidigt-ögonblick som en scen med två till fyra rutor, fem rader per världsdel under, en skena att gå vidare med, och ett tema som bestämmer genom vilka ögonblick skenan går.
- **E. Gissa först, sedan se** (bas p4-allt-ar-spel (med three.js-klotet, inte prototypens 2D-glob); vild; gissar): Jorden ligger i dimma; varje tema är en bana där man gissar årtal och hur säker man är, och efter facit ser man scenen, källorna och samtidigheten; 'Läs hela banan' är ett lugnt alternativ för den som inte vill gissa.

D och E är sämre än sina delar, B och C delvis, och A mindre invändningsfritt än det ser ut; det står öppet i varje kombination under 'Sämre än delarna?'.

## 1. Idébanken: 44 idéer som överlever attackerna

Varje idé är en enskild byggsten, inte ett helt koncept. Status: **ja** = överlever utan större villkor, **villkor** = överlever om villkoren i texten uppfylls, **beslut** = ett ägarbeslut, **osäker** = ej bedömd eller ej provad. 'Ej särskilt granskad' betyder att varken arkitekten eller historikern sade något om just den idén; det betyder inte att den är godkänd.

| Id | Idé | Från | Status | Kostnad |
|---|---|---|---|---|
| V1 | Åtta kategoriteman som det första valet | p0, p3, p6, p7 | villkor | 1-2 d temadata + 2 d temaark med fem språk + 1 d historiker och översättning (p0-konceptets ... |
| V2 | Sök som synlig toppknapp, ruta med fokus i fältet | p0, p3, p4, p5, p7, p8 | villkor | 1 d (p0, Sök som toppknapp); 2-3 d för valruta med fokusfälla (ark-p8). |
| V3 | Stora temadörrar på startskärmen | p1 | villkor | GISSAT (kombinatören) 1-2 d ovanpå V1 (samma data, annan presentation). |
| V4 | Ett dagligt ögonblick som förslag på startskärmen | p4, p7, p6 | villkor | GISSAT (kombinatören) 1 d om urvalet bara görs ur funfacts med two-sources. |
| V5 | En mening om vad sajten är | p0, p8, p5 | ja | Under 1 d plus översättning (i p0 finns texten bara på svenska). |
| V6 | De 22 handplockade temana som underrader inom de åtta | p6, p3 | villkor | GISSAT (kombinatören) 2-3 d datamodell plus historikerpass. |
| S1 | Samtidigt som hemvy, med flaggskeppet som startbild | p6, p9, p5 | villkor | GISSAT (kombinatören) 2-3 d: hemvy = en kuraterad lista ur de 106 fun facts. |
| S2 | Visste du?-kortet syns när NÅGOT led ligger i temat, plus raden 'Samtidigt i andra teman' | p0 | ja | GISSAT (kombinatören) 1-2 d. Kombinatörens räkning ur datan: med regeln 'något led' syns ... |
| S3 | Samtidighetsremsor på en gemensam axel med markerat överlapp | p1, p3, p5 | villkor | GISSAT (kombinatören) 2-3 d inklusive edtf-hantering. |
| S4 | Samtidighet bara ur kuraterade fun facts, med relationens egna ord | p2, p4, p8, p9 | ja | Nästan 0 om js/samtidighet.js används oförändrad; kuraterade par finns redan (106 kort: 57 ... |
| S5 | Ögonblickskort: ett år, fem rader (en per världsdel) | p3 | villkor | GISSAT (kombinatören) 3-5 d, förutsatt granskat regionunderlag. |
| S6 | Långt tryck eller Enter för 'Samtidigt', med synlig knapp som alternativ | p2 | villkor | GISSAT (kombinatören) 1 d. |
| S7 | Lyssna på samtidigheten (ton per världsdel) | p3 | osäker | Okänd. Ingen har hört den (programmerad och körd, men ej provad med öra). |
| K1 | Källraden alltid synlig under texten, noll tryck | p1, p2, p5, p6, p7, p8, p9, p3, p4 | ja | Under 1 d per yta; flytten i p0 ingår i arkitektens 14-18 d. |
| K2 | 'Källorna skiljer sig' och alla andra noter öppet på kortet | p7, p5, p4, p6, p8 | ja | GISSAT (kombinatören) 1-2 d. |
| K3 | Ärliga fel: ingen händelse utan läst källa, 'Försök igen' i stället för tyst fel | p2, p3, p5 | ja | GISSAT (kombinatören) 2-3 d. |
| K4 | Källregistret i bitar, hämtat vid behov | p1, p3, p4, p7, p8 | ja | 4-7 d (ark-p4 och ark-p6). |
| K5 | Ärlig etikett för 'två källor' och Wikidata-länk via Q-id | p4 | beslut | GISSAT (kombinatören) 1-2 d. |
| K6 | Osäkerhetsremsa: källornas spann mot en markerad marginal | p4, p3 | villkor | GISSAT (kombinatören) 2-3 d. |
| K7 | Innehållsförvarning (Fortsätt/Tillbaka) på alla ingångar till känsligt innehåll | p6, p8, p4 | ja | GISSAT (kombinatören) 1-2 d per yta; datan finns. |
| L1 | Läsvy: ett tema som ett nummer med kapitel och slut | p5, p4 | villkor | GISSAT (kombinatören) 8-12 d som läge; p5 som helhet är 30-45 d. |
| L2 | Spela tema med synligt slut, läsfartstakt och paus; startar aldrig av sig självt | p1, p6, p7, p8 | villkor | GISSAT (kombinatören) 2-3 d. Hela temat Mat tar 8,6-10 minuter att spela (UPPMÄTT av ... |
| L3 | Skena eller spår som riktig reglage (role=slider) | p7, p3, p2 | villkor | GISSAT (kombinatören) 1-2 d. |
| L4 | Följ en resa eller gröda inom temat, med numrerade punkter och utan bågar | p1 | villkor | GISSAT (kombinatören) 2 d. |
| L5 | Adress per vy och händelse, så att Tillbaka och delning fungerar | p1, p2, p5, p8 | ja | GISSAT (kombinatören) 3-5 d inklusive länkadapter; Tillbaka-delen ingår i p0:s etapp 1. |
| L6 | 'Var är jag'-raden: Tema > period > 3/19 | p6 | ja | GISSAT (kombinatören) under 1 d. |
| L7 | 'Nästa station'-remsa: förhandsvisning av nästa händelse | p7 | ja | GISSAT (kombinatören) under 1 d. |
| F1 | Scenmotorn: animationer och figurer som bilden när man öppnar en händelse | p8 | villkor | Cirka 10-15 d för värd, lätt Globe och scenindex (ark-p8:s delposter). |
| F2 | Samtidighetsscen: två (högst fyra) scener bredvid varandra ur kuraterade par | p8, p9 | villkor | p8: Samtidigt 3-4 d. p9: rutvärd 5-6 d plus renderarbudget 3-8 d. |
| F3 | Platsnål: en liten glob som visar var | p5, p8, p9 | villkor | 2-3 d (ark-p8). |
| F4 | 'Ingen scen ännu' i träfflistan | p8 | ja | Under 1 d efter scenindex. |
| F5 | Förbehållsrad och bildtext alltid synliga; reducerad rörelse som slutbild med Spela om | p8, p9 | ja | Ingår i F1. |
| I1 | Tangentbordsgrammatik | p2, p6, p8, p9 | villkor | GISSAT (kombinatören) 1-2 d. |
| I2 | Gester och ratt som extra genvägar, aldrig som enda väg | p2, p6 | villkor | GISSAT (kombinatören) 3-5 d för gester; 4-6 d för ratt (ark-p6). |
| I3 | Ljuset byter ton med tiden | p6 | osäker | GISSAT (kombinatören) under 1 d. |
| P1 | Apparatläge: ingen text på klotet, text och källa på en sidoskärm | p6 | villkor | GISSAT (kombinatören) 2-4 d. |
| P2 | QR till källan | p6 | osäker | Okänd. |
| P3 | Ögonblickspost för en fysisk glob med fem lampor | p3 | osäker | Okänd. |
| T1 | 'Hur säker är du?' och kalibreringstabell som tillägg i Gissa först | p4 | villkor | GISSAT (kombinatören) 3-5 d i det befintliga spelet. |
| T2 | Dimman som frivillig framstegsbild | p4 | villkor | GISSAT (kombinatören) 3-4 d. |
| G1 | Golvpaketet | p0, p4, p5, p7, p8 | ja | GISSAT (kombinatören) 4-6 d; ingår i p0:s 14-18 d. |
| G2 | Regeln 'nytt tar bort minst två', med tabell | p1 | ja | 0. |
| G3 | Ett faktakort för alla tidsåldrar och ett textsnitt | p0 | beslut | Ingår i p0:s 14-18 d. |
| U1 | Ljust tryckt papper som läge | p5 | beslut | Okänd. En dragbar glob på ljus yta är inte provad. |

### Val och ingång

**V1. Åtta kategoriteman som det första valet**  (villkor)

- Från: p0 (även p3 'åtta grupper', p6 'åtta rum', p7 '15 linjer = 100 %')
- Vad: Ett ark med åtta teman byggda på de 15 kategorierna, tillsammans alla 4 365 visade händelser, med antal och kategoriprickar; 'Samtidigt: alla teman' överst; ett tema ersätter det förra.
- Advokaten: Räddas av p0, p3 och p6. Men rubrikerna lovar mer än datan ('Krig och fred' är kategorin krig, bara 19 av 661 har fred eller avtal i titeln); Sök innehåller kvar de 22 gamla temana; temaknappen kapas på 400 px för två av åtta; arkets 4 364 mot datans 4 365.
- Arkitekten: Temana ligger i JS och ska in i data; ordet 'tema' kolliderar med data/teman.json och fokustyp theme (beslutet 2026-11-08); visningsgruppering, ändrar inte datamodellen; beslutsfil krävs (ark-p0). Rum i p6 kräver data/rum.json.
- Historikern: Krav K5 (his-p0): neutrala, granskade namn (23 fredsslut ligger i Makt; 'Tro och berättelser'; 'vardag' har 14 händelser). p6: rumsindelningen ogranskad och kapitlen läcker (Människan = ursprung 167 + sport 122 + barn 14). p3: grupperingen kräver DasKrokodils ok.
- Kostnad: 1-2 d temadata + 2 d temaark med fem språk + 1 d historiker och översättning (p0-konceptets uppskattning); arkitektens helhet för p0 är 14-18 d.

**V2. Sök som synlig toppknapp, ruta med fokus i fältet**  (villkor)

- Från: p0, p3, p4, p5, p7, p8 (valruta som <dialog>)
- Vad: En knapp med ord och ikon på första skärmen öppnar en ruta: fokus i fältet, grupperade träffar, Enter väljer första träffen, Esc stänger och fokus går tillbaka till knappen.
- Advokaten: Räddas av sex advokater. Villkor: måste ta årtal (p5: '1066' gav 0 träffar), böjningsformer, e.Kr., engelska och flera ord (p3, p4, p8); under ett tema bryter Sök temat (p0: krigsmarkörer under 'Jorden och himlen') och måste följa temat eller lämna det tydligt.
- Arkitekten: Återanvänd search-index.js och focusmenu.js (ark-p0, ark-p8). Ingen arkitekturkonflikt.
- Historikern: Ingen invändning. Hastings ligger i inget av de 22 temana och nås bara via sök (his-p4), så sökens träffkvalitet är en faktafråga, inte bara bekvämlighet.
- Kostnad: 1 d (p0, Sök som toppknapp); 2-3 d för valruta med fokusfälla (ark-p8).

**V3. Stora temadörrar på startskärmen**  (villkor)

- Från: p1 (Hallen)
- Vad: Temana som stora knappar med ikon och en rad text i stället för ett ark; hela datan hämtas först efter valet (0,14 MB vid start, UPPMÄTT av f3-översikten).
- Advokaten: Räddas som startval i ett annat koncept, med ett tema per kategori och Sök som synlig sjätte kontroll. p1 som helhet slås ut (79 % av händelserna saknar dörr).
- Arkitekten: Liten komponent. Helheten p1 är 56-66 d och upphäver beslut 3, 4, 5 (ark-p0); dörrarna ensamma gör det inte.
- Historikern: K3 (his-p0): antingen en dörr per kategori (15) med global sökning, eller bygg inte; mät att varje källkontrollerad händelse når fram inom två tryck.
- Kostnad: GISSAT (kombinatören) 1-2 d ovanpå V1 (samma data, annan presentation).

**V4. Ett dagligt ögonblick som förslag på startskärmen**  (villkor)

- Från: p4 (Dagens bana), p7 (Dagens linje), p6 (startbilden)
- Vad: Startskärmen föreslår ett kuraterat ögonblick (ett Visste du?-kort med två källor) som besökaren själv startar.
- Advokaten: p7: 'Dagens linje som förslag, inte autostart'. p4: 'Dagens bana som ett enda knapptryck'.
- Arkitekten: Ej särskilt granskad som egen idé; dagens linje är data i teman, banindelning är Opus-arbete (ark-p4).
- Historikern: his-p6: redaktören måste lista vilka teman som får väljas; autoplay vid första besöket kräver DasKrokodils beslut; Förintelsen och tragedier får inte komma som dagens.
- Kostnad: GISSAT (kombinatören) 1 d om urvalet bara görs ur funfacts med two-sources.

**V5. En mening om vad sajten är**  (ja)

- Från: p0 (appens egen tagline vid första besöket), p8 (rad under namnet), p5 (omslaget)
- Vad: En mening vid första besöket: 'Dra i tiden och se vad som hände samtidigt i världen.' Den försvinner när man gör något.
- Advokaten: Räddas av p0. p2: 'ingen text säger vad sajten är' (fas 2 nr 16).
- Arkitekten: Ej särskilt granskad; ny UI-text som ska ligga i data/ui i fem språk.
- Historikern: Ej särskilt granskad.
- Kostnad: Under 1 d plus översättning (i p0 finns texten bara på svenska).

**V6. De 22 handplockade temana som underrader inom de åtta**  (villkor)

- Från: p6 (kapitel inom rum), p3 ('Smalare teman (21)')
- Vad: Mat och grödor, Seder och ritualer med flera ligger kvar som underrader i sitt kategoritema, inte som egen lista.
- Advokaten: p3 och p6 räddar den. Fas 1 F-05: 20 av 22 teman saknar källa i sources.json; skulden följer med.
- Arkitekten: Kräver en datafil (rum.json i p6) i stället för hårdkodat i JS (ark-p6).
- Historikern: Kapitlen läcker över gränserna (his-p6: Seder 43 av 55, Mytologi 26 av 33, Mat 17 av 30 kommer från andra rum; Personer 148 och Kvinnors historia 90 utan kapitel).
- Kostnad: GISSAT (kombinatören) 2-3 d datamodell plus historikerpass.

### Samtidighet

**S1. Samtidigt som hemvy, med flaggskeppet som startbild**  (villkor)

- Från: p6 (pyramiden och mammutarna är startbilden, 0 tryck), p9 (startvyn är den scenen), p5 (omslagets Visste du?-kort, 1 tryck)
- Vad: Första bilden är ett kuraterat samtidigt-ögonblick i stället för en tom glob.
- Advokaten: p6: 'Hem som startbild: 0 tryck till flaggskeppet' räddas. p0 brott 1: p0:s hemvy är en tom glob (noll markörer på 1066) och 'alla teman' visar mindre än något enskilt tema; konceptet har tagit bort Händelser-växeln.
- Arkitekten: p9:s 'Samtidigt: utvalda' som hemvy är i praktiken ett 23:e tema utan intro: nya teman kräver Rikards ok (ark-p8).
- Historikern: K1 (his-p0): samtidighet måste få ett eget hem jämställt med teman. Mammutarnas startår 2999 f.Kr. är en visningsgräns, inte en källuppgift (adv-p0 brist 2; his-p4): kortet måste säga 'cirka' och respektera notens text.
- Kostnad: GISSAT (kombinatören) 2-3 d: hemvy = en kuraterad lista ur de 106 fun facts.

**S2. Visste du?-kortet syns när NÅGOT led ligger i temat, plus raden 'Samtidigt i andra teman'**  (ja)

- Från: his-p0 K1 och fas 2 avsnitt H (k11-003); p0 brott 2
- Vad: Ett tema döljer inte längre sambanden: kortet visas om minst en av dess händelser ligger i temat och de andra leden visas som 'hände samtidigt i ett annat tema'.
- Advokaten: p0 brott 2 (UPPMÄTT): 69 av 106 kort (65 %) försvinner under varje tema; mammut och pyramid ligger i inget tema.
- Arkitekten: Små kodändringar (funfact.js rad 189 'every', render.js rad 192, enligt his-p0); berör testerna.
- Historikern: K1 blockerar att tema blir enda val. 'Mät efteråt hur många av de 106 korten som syns per tema.'
- Kostnad: GISSAT (kombinatören) 1-2 d. Kombinatörens räkning ur datan: med regeln 'något led' syns korten i 3 (Krig och fred) till 46 (Makt och riken) av 106 per tema; med dagens 'alla led' syns 37 i något tema.

**S3. Samtidighetsremsor på en gemensam axel med markerat överlapp**  (villkor)

- Från: p1 (två-tre remsor), p3 (diagram, fem rader), p5 (parallella staplar)
- Vad: Två eller flera förlopp ritas som remsor på samma tidsaxel; överlappet markeras; 'cirka' ritas som spann.
- Advokaten: p1: 'den tydligaste bilden av produktens idé i hela konceptet'. p5: om staplarna ritas ur datans kuraterade fönster (funfacts.show) med noten vid sidan. p3: 'ca' ritat som spann, inte punkt.
- Arkitekten: Liten komponent (SVG/CSS), ingen arkitekturkonflikt. p3:s egen världsdelsregel är ogranskad (ark-p2: region måste bli data).
- Historikern: Öppna och grova datum ritas som exakta (p1: geom() rad 427; mammutarna startar vid platshållaren -2999); visningsgränser får inte bli staplar (his-p4 krav 2).
- Kostnad: GISSAT (kombinatören) 2-3 d inklusive edtf-hantering.

**S4. Samtidighet bara ur kuraterade fun facts, med relationens egna ord**  (ja)

- Från: p2 ('Samtidigt · ±N år'), p4 ('beräknat'-märkning), p8/p9 (reservvägen som föll)
- Vad: together = samtidigt, near = nära i tid, apart = jämförelse av avstånd i tid. Allt annat visas som 'händelser med överlappande årtal i datan', märkt, med trösklar i data, aldrig som påstått samband.
- Advokaten: p8: märk redaktionella och beräknade par olika. p9 brott: automatiska par upp till 7 000 år isär. p2: 'påhittat mittvärde' i årsfönstret.
- Arkitekten: Bara kuraterade par ger samtidighetsscener (ark-p8: 28 par med scen i båda led och 71 med scen i minst ett led; kombinatörens egen räkning ger 25 kort där ALLA led har scen och 71 där minst ett har). Egna regler strider mot beslutet 2026-11-13: använd js/samtidighet.js oförändrad (ark-p2).
- Historikern: K5 (his-p8): reservvägen bort eller byggd om med exakta datum, trösklar i data och en historikergranskad lista över förbjudna par (tragedy mot icke-tragedy, folkmord mot annat). P2 (his-p8, p9): ta bort temaregissören. his-p2: använd #1311.
- Kostnad: Nästan 0 om js/samtidighet.js används oförändrad; kuraterade par finns redan (106 kort: 57 together, 37 near, 12 apart, UPPMÄTT ur data av kombinatören).

**S5. Ögonblickskort: ett år, fem rader (en per världsdel)**  (villkor)

- Från: p3
- Vad: Ett år, ett kort, en rad per världsdel; tom rad säger 'Inget i vår data inom ±N år' i stället för att tiga.
- Advokaten: p3 räddar kortet och den ärliga tomraden. p3 brott: kortets årtal var mitten av ett visningsintervall, inte någon händelses år.
- Arkitekten: p3 saknar region som data, samtidighetsregel och länkadapter (ark-p2: 12-18 d blir 26-38 d som ersättning).
- Historikern: Blockerar: 33 av 57 together-kort visar ett konstruerat år (Eiffeltornet 1889 som 1890; Mansa Musa 1324 som 1331); världsdelsregeln ur koordinater är ogranskad (Natural Earth, geograf); WWII syns bara i Europa-raden (his-p2).
- Kostnad: GISSAT (kombinatören) 3-5 d, förutsatt granskat regionunderlag.

**S6. Långt tryck eller Enter för 'Samtidigt', med synlig knapp som alternativ**  (villkor)

- Från: p2
- Vad: Håll kvar på en händelse (eller tryck Enter) och sambandet visas, bara på kort som fun facts pekar ut.
- Advokaten: p2 räddar den med etiketten 'Samtidigt · ±N år' som öppet visar fönstret. Fas 2 nr 17: samtidighet har i dag ingen egen gest.
- Arkitekten: Timeline är DOM-bunden (ark-p2); själva gesten är liten.
- Historikern: his-p2: fun facts hamnar under rubriken Samtidigt oavsett relation (69 near och 19 apart av 196 händelsers första fakta, 45 %); visa bara together under Samtidigt.
- Kostnad: GISSAT (kombinatören) 1 d.

**S7. Lyssna på samtidigheten (ton per världsdel)**  (osäker)

- Från: p3
- Vad: Varje världsdel har en tonhöjd; ögonblickets händelser blir ett ackord (7 s).
- Advokaten: Inte med på p3:s lista över vad som ska räddas. Knappen ligger överst i Källor-arket före någon källa och kan inte stoppas (adv-p3 brott 5).
- Arkitekten: Ej granskad.
- Historikern: Mappar världsdel till tonhöjd, inget sakpåstående, 'ska inte räknas som källbelagd framställning' (his-p2).
- Kostnad: Okänd. Ingen har hört den (programmerad och körd, men ej provad med öra).

### Källa och ärlighet

**K1. Källraden alltid synlig under texten, noll tryck**  (ja)

- Från: alla koncept: p1, p2, p5, p6, p7, p8, p9 under texten; p3 med första källan på kortet och resten i arket; p4 som källknappar på kortet
- Vad: Titel, licens, kontrolldatum och granskningsstatus står direkt under varje text.
- Advokaten: Räddas av alla. Villkor: i ett skrollbart blad, aldrig avklippt (p2); 'Källorna skiljer sig' in i raden (p6); länkar på 44 px (p1). p0: Visste du?-kortet visar status men ingen källa i stängt läge.
- Arkitekten: p0 flyttar källraden med JS (details:has); ändras markup slutar flytten fungera (ark-p0). Återanvänd appens källdata, inte en egen lista (ark-p8).
- Historikern: Formellt ja, men noter och 'cirka' tappas i p7 (1 079 av 4 365 händelser har en not som aldrig visas; 1 163 visas utan 'cirka'). Återanvänd formatEventTime.
- Kostnad: Under 1 d per yta; flytten i p0 ingår i arkitektens 14-18 d.

**K2. 'Källorna skiljer sig' och alla andra noter öppet på kortet**  (ja)

- Från: p7 (röd ruta), p5, p4 (facit), his-p6 och his-p8 som krav
- Vad: Noten visas på kortet som en synlig märkning i samma ögonkast som statusraden, med fulltext ett tryck bort; alla sex notetyper, inte bara oenighet.
- Advokaten: p7: räddas ('röd ruta öppet'). p2: noter avkortas till 3/2/1 rader (959 oenighetsnoter, median 253 tecken). p8: 253 av 294 noter visas inte. p9: aldrig.
- Arkitekten: Återanvänd js/kallkritik.js (klass, sourcesDisagree, uncertainDate), inte egen logik (his-p8 K1).
- Historikern: 958 av 4 365 händelser (22 %) har 'disagreement'. Dessutom har 35 two-sources-poster en oenighetsnot, vilket CLAUDE.md punkt 4 inte tillåter: historikern går igenom dem (his-p0 K4).
- Kostnad: GISSAT (kombinatören) 1-2 d.

**K3. Ärliga fel: ingen händelse utan läst källa, 'Försök igen' i stället för tyst fel**  (ja)

- Från: p2, p3, p5
- Vad: Misslyckas inläsningen av källor visas ingen granskningsstatus och inget 'kontrollerad'; det står vad som hände och ett Försök igen.
- Advokaten: p2: stäng hålet när hämtningen misslyckas. p3 har det mest genomarbetade felhanteringsprovet av alla (offline, aldrig 'kontrollerad' utan läst källa). Hänger ihop med fas 1 F-03, F-04, F-12 och F-15.
- Arkitekten: Ej särskilt granskad.
- Historikern: Ej särskilt granskad.
- Kostnad: GISSAT (kombinatören) 2-3 d.

**K4. Källregistret i bitar, hämtat vid behov**  (ja)

- Från: p1, p3, p4, p7, p8
- Vad: sources.json (3,45 MB) delas per period eller som litet index per händelse, så att första källan kostar under 100 kB.
- Advokaten: p4: under 100 kB. p7: 1,34 MB gz vid start mot 10,8 MB i dagens app, 'gäller oavsett koncept'. p0: Hastings-uppgiften går från 10,9 till 19,5 MB (UPPMÄTT av adv-p0: sources 3,45, religions 2,53, platser 1,56, handelser-fkr 0,69).
- Arkitekten: 'Måste delas som genererad skugga; 52 filer nämner den' (ark-p4); 5-7 d inklusive schema (ark-p6).
- Historikern: Ej särskilt granskad.
- Kostnad: 4-7 d (ark-p4 och ark-p6).

**K5. Ärlig etikett för 'två källor' och Wikidata-länk via Q-id**  (beslut)

- Från: p4 (varningen); his-p4
- Vad: Etiketten 'två källor' förklaras; Wikidata-länken pekar på händelsens post, inte på startsidan.
- Advokaten: p4: 'den ärliga varningen att två källor ofta är Wikipedia + Wikidata' (fas 2 nr 25).
- Arkitekten: Gäller data och generator.
- Historikern: 67 % av two-sources (695 av 1 034) är Wikipedia plus Wikidata; Wikidata-länken pekar på startsidan för 1 227 händelser, 1 147 har Q-id (his-p4). Projektets definition tillåter det: beslut för DasKrokodil.
- Kostnad: GISSAT (kombinatören) 1-2 d.

**K6. Osäkerhetsremsa: källornas spann mot en markerad marginal**  (villkor)

- Från: p4 (även p3: 'cirka' som spann)
- Vad: Ett streck visar källornas spann och den ruta där 'cirka' eller oenighet gäller.
- Advokaten: p4: räddas 'även utan poäng som sätt att visa cirka och oenighet'.
- Arkitekten: Ej särskilt granskad.
- Historikern: p4:s egen 'osäker'-motor är fel: den blandar källoenighet om dödstal med datumosäkerhet (142 säkra perioder stämplas osäkra, 220 med datumnot räknas säkra). Bygg på edtf, precision och note, inte på egen regel (his-p4).
- Kostnad: GISSAT (kombinatören) 2-3 d.

**K7. Innehållsförvarning (Fortsätt/Tillbaka) på alla ingångar till känsligt innehåll**  (ja)

- Från: beslut 2026-12-20 (#4183); krav i his-p6, his-p8, his-p4
- Vad: Fråga först, på varje väg in: lista, sök, direktlänk, kategori, dagens förslag.
- Advokaten: p4: Förintelsen och katastrofer får inte ge poäng. p5: innehållsvarning räddas.
- Arkitekten: Fältet contentWarning finns i data och kan återanvändas (ark-p4).
- Historikern: Blockerar i fyra koncept: p6 visar aldrig varningen (kodfel; temat ligger i tre rum), p7 saknar den, p8 ignorerar den, p5:s är svagare än appens. 35 Förintelsehändelser ligger i krig (25), civilisationer (8) och religion (2): spärren måste sitta på händelsenivå, inte på tema.
- Kostnad: GISSAT (kombinatören) 1-2 d per yta; datan finns.

### Läsa och spela

**L1. Läsvy: ett tema som ett nummer med kapitel och slut**  (villkor)

- Från: p5 (även p4:s 'Läs hela banan')
- Vad: Omslag, innehållslista, kort i tidsordning inom kapitel, källor under varje kort, en slutsida 'Slut på numret'.
- Advokaten: p5: 'som läge i appen, inte som enda ingång'. 42 skärmhöjder för 30 händelser; Hastings nås bara via sök; mammutstapeln överdriver spann.
- Arkitekten: Lätt tekniskt som sida; kapitlen är id-regex i JS och ska bli data (ark-p4).
- Historikern: p5 får 4/5, bäst. Krav: samtidighetsregeln granskad; kategorinummer inte via 'major' (Europa 48 % mot 34 % av alla); visningsgränser inte som staplar; inledningar utan klientredigering; innehållsvarning som i appen.
- Kostnad: GISSAT (kombinatören) 8-12 d som läge; p5 som helhet är 30-45 d.

**L2. Spela tema med synligt slut, läsfartstakt och paus; startar aldrig av sig självt**  (villkor)

- Från: p1 (5-22 s efter textlängd), p6, p7 (5 s + 55 ms per tecken, tak 22 s), p8
- Vad: Ett tema spelas i ordning med 'N av M' och slutkort; väntan följer textlängden; synlig paus.
- Advokaten: p1 räddar läsfartsuppspelningen; p7 'utan autostart och med paus vid fokus'; p6 'med notisen i väntetiden och varning för Förintelsen'. Fas 2 nr 10 (uppspelningen stannar, två Fortsätt).
- Arkitekten: Beslutet 2026-12-20 om Spela rullar (#4181) och beslutet 2026-12-24 punkt 4 ('Inget startar av sig självt') gäller.
- Historikern: Autoplay på krigs- och Förintelselinjer kräver förvarning och DasKrokodils beslut (his-p6); vid tragedy aldrig automatiskt vidare till nästa akt (his-p8 K4).
- Kostnad: GISSAT (kombinatören) 2-3 d. Hela temat Mat tar 8,6-10 minuter att spela (UPPMÄTT av f3-översikten).

**L3. Skena eller spår som riktig reglage (role=slider)**  (villkor)

- Från: p7 (spåret), p3 (skenan), p2 (remsan)
- Vad: Position i temat som reglage med aria-valuetext 'Station N av M: titel, år' och Home, End, PageUp, PageDown.
- Advokaten: p7 och p3 räddar den. p3 brott: End på skenan når inte sista kortet.
- Arkitekten: Ej särskilt granskad.
- Historikern: p7: jämna stationsavstånd tar bort tidsproportionen (djuptid och historia får samma stopp). Skenan ska vara ordning med synligt år, inte låtsas vara en tidsaxel.
- Kostnad: GISSAT (kombinatören) 1-2 d.

**L4. Följ en resa eller gröda inom temat, med numrerade punkter och utan bågar**  (villkor)

- Från: p1
- Vad: 'Följ kaffets resa': de händelser som hör till en gröda i ordning, utan ritade förbindelser.
- Advokaten: p1: räddas men utan bågar och med källa per steg.
- Arkitekten: Grödgrupperingen är ett reguljärt uttryck på händelse-id i p1 och ska bli data.
- Historikern: Blockerar som byggd: Mat-bågarna är påhittade (ris: Guam, Nigerdeltat och Japan, där två har samma år och ordningen blir slumpmässig, och datan kallar dessutom afrikanskt ris en egen art); krigsrutten ritar 52 krig som numrerad linje (WWII: 26 punkter, 18 487 km längsta led). Bara riktiga ruttposter (data/routes/ har egna källor).
- Kostnad: GISSAT (kombinatören) 2 d.

**L5. Adress per vy och händelse, så att Tillbaka och delning fungerar**  (ja)

- Från: p1, p2, p5, p8 (direktlänkar ?e=...&tema=...)
- Vad: Tema, vy och händelse bor i adressen; Tillbaka går ett steg inom sajten och lämnar den inte; delad länk bär temat.
- Advokaten: Räddas av fyra. p0 brott 3 och 4: temat finns inte i adressen, så Tillbaka och omladdning ljuger (knappen säger 'Tema: Krig och fred' medan globen är tom). Fas 2 nr 1.
- Arkitekten: Gamla länkar (#y=&l=...) och utskrivna QR-koder måste fortsätta fungera: länkadapter; ändrar beslutet 2026-11-05 om adress (ark-p0, ark-p6).
- Historikern: Ej särskilt granskad.
- Kostnad: GISSAT (kombinatören) 3-5 d inklusive länkadapter; Tillbaka-delen ingår i p0:s etapp 1.

**L6. 'Var är jag'-raden: Tema > period > 3/19**  (ja)

- Från: p6 (lägeslamporna)
- Vad: En rad som visar tema, period och position.
- Advokaten: p6 räddar den. p6 brott: lamporna är aria-hidden och positionen dold för skärmläsare.
- Arkitekten: Ej särskilt granskad.
- Historikern: Ej särskilt granskad.
- Kostnad: GISSAT (kombinatören) under 1 d.

**L7. 'Nästa station'-remsa: förhandsvisning av nästa händelse**  (ja)

- Från: p7
- Vad: Nästa händelse i temat syns i en remsa under kortet.
- Advokaten: p7 räddar den.
- Arkitekten: Ej särskilt granskad.
- Historikern: Ej särskilt granskad (p7:s byten, som skulle bära metaforen, ger brus och räddas inte).
- Kostnad: GISSAT (kombinatören) under 1 d.

### Figurer och animationer

**F1. Scenmotorn: animationer och figurer som bilden när man öppnar en händelse**  (villkor)

- Från: p8
- Vad: De 126 animationerna och 545 figurhändelserna (590 scener ur 4 366 händelser, 13,5 %) spelas där händelsens kort öppnas.
- Advokaten: p8: 'valfri vinnare'; provat utan fel: Hastings, Terrakottaarmén, Lindisfarne, Isandlwana, mammut och pyramid, 60 slumpade scenbyten. Men 86,5 % av händelserna saknar scen och kraschade tyst i prototypen.
- Arkitekten: Scenkärnan (107 filer, 21 088 rader) återanvänds oförändrad. Värd utdragen ur animationer.js 4-5 d, lätt Globe 2-3 d, scenindex 4-6 d (590 händelser, 1 720 källor = 444 KB av 3,51 MB). Provläge till standard är Rikards beslut (ark-p8).
- Historikern: K1 not synlig, K2 bildtext alltid synlig, K3 förvarning, K4 ingen autoplay utan DasKrokodils ja, K6 figurförbehåll, K7 historikerbatch av 126 animationer (56 tragedy, 24 slag, 17 katastrofer) och 464 stilla figurer. Sju minnen utan figur (Babyn Jar, Holodomor, herero och nama, Armenien, Rwanda m.fl.) förblir utan.
- Kostnad: Cirka 10-15 d för värd, lätt Globe och scenindex (ark-p8:s delposter).

**F2. Samtidighetsscen: två (högst fyra) scener bredvid varandra ur kuraterade par**  (villkor)

- Från: p8 (tvåscen), p9 (2-4 rutor), samt den befintliga scenen 'samtidighet' (beslut 2026-12-24)
- Vad: Två scener med fun factens egen text mellan sig och båda leds källor; en liten glob visar var.
- Advokaten: p9: 'samtidighetsscenen som enhet' är den naturliga kärnan (35 together och 25 near i hemvyn). p9 brott: rubrikens år var ett visningsfönster; 200 % zoom lämnar 6 px scen; liggande 70 px höga rutor; förbehållsraden klipps på mobil.
- Arkitekten: Flera samtidiga WebGL-renderare är 'störst risk i hela uppsättningen' (ark-p8): sannolikt tak på två rutor på mobil, ej provat på riktig telefon. Kuraterade par med scen i båda led: 28 (ark-p8) eller 25 (kombinatörens räkning).
- Historikern: P1 (his-p8): tid ur formatEventTime, aldrig show-fönstret; P4: inga par som blandar tragedy med icke-tragedy; near och apart får egna etiketter, inte 'samtidigt'.
- Kostnad: p8: Samtidigt 3-4 d. p9: rutvärd 5-6 d plus renderarbudget 3-8 d.

**F3. Platsnål: en liten glob som visar var**  (villkor)

- Från: p5 (frimärke 44/196 px, 2D), p8 (64 px), p9 (stödglob 84 px)
- Vad: En liten glob med färgade prickar som platsangivelse och scenens golv.
- Advokaten: p8: fungerar som platsangivelse i en tidsbaserad produkt.
- Arkitekten: Lätt Globe: ingen GlobeDetail, inga markörer, 2048-textur, paus utanför bild, dispose (2-3 d, ark-p8).
- Historikern: Platsen blir en textrad i p3 och p7, så slagsidan syns inte (his-p6). p9: region eller land ska ritas som ungefärlig plats, inte som exakt prick (hasExactPoint, locationPrecision).
- Kostnad: 2-3 d (ark-p8).

**F4. 'Ingen scen ännu' i träfflistan**  (ja)

- Från: p8
- Vad: Sökträffar och temarader säger öppet om en scen finns.
- Advokaten: p8 räddar den: 'rätt idé, men träffen måste leda till något'.
- Arkitekten: Kräver scenindex (ingår i F1).
- Historikern: Ej särskilt granskad.
- Kostnad: Under 1 d efter scenindex.

**F5. Förbehållsrad och bildtext alltid synliga; reducerad rörelse som slutbild med Spela om**  (ja)

- Från: p8, p9; beslutet 2026-12-24 punkt 5 och 6
- Vad: 'Illustration, inte skalenlig', animationens bildtext och 'Schematisk skiss' står i rutan hela tiden, även i Samtidigt och på mobil.
- Advokaten: p8 räddar den men förbehållen klipps bort i Samtidigt på mobil. p9 skriver aldrig ut animationens bildtext.
- Arkitekten: Ingår i scenvärden.
- Historikern: K2 och K6 (his-p8); riktlinjesökningen om zulu-, nahua- och nepalesisk avbildning (beslut 2026-12-25) görs före utgång ur provläge.
- Kostnad: Ingår i F1.

### Styrning

**I1. Tangentbordsgrammatik**  (villkor)

- Från: p2, p6, p8, p9
- Vad: / sök, k källor, t tema, s samtidigt, pil för steg, Skift för tio, Home och End, ? hjälp, Esc stänger.
- Advokaten: p2, p6, p8 räddar den; p9: 'fungerar och är bra, om de görs avstängningsbara och arket får fokusfälla'.
- Arkitekten: Ej särskilt granskad.
- Historikern: Ej särskilt granskad.
- Kostnad: GISSAT (kombinatören) 1-2 d.

**I2. Gester och ratt som extra genvägar, aldrig som enda väg**  (villkor)

- Från: p2 (svep, långt tryck, dubbeltryck, spöket), p6 (ratten)
- Vad: Svep byter tema, långt tryck ger samtidigt, ratten vrider; alla har en synlig knapp som alternativ.
- Advokaten: p2: 'när gesterna får synlig hjälp, sök och tillgänglig väg har konceptet blivit p0-forsiktig med gester ovanpå'; gestspöket räddas som engångsintro. p6: 'ratten som extra drag-sätt bredvid vanliga reglage, inte i stället'; 'ratten är sämre än en lista för den som vet vad den söker'.
- Arkitekten: Timeline är DOM-bunden (ark-p2). Ratt och tillståndsmaskin 4-6 d (ark-p6).
- Historikern: p6: tiden blir grov (14 epoker, ingen årtalssök).
- Kostnad: GISSAT (kombinatören) 3-5 d för gester; 4-6 d för ratt (ark-p6).

**I3. Ljuset byter ton med tiden**  (osäker)

- Från: p6
- Vad: Blått i djup tid, bärnsten i nutid.
- Advokaten: p6: 'kostar nästan inget'.
- Arkitekten: Ej särskilt granskad.
- Historikern: Ej särskilt granskad. Kontrasten är inte mätt.
- Kostnad: GISSAT (kombinatören) under 1 d.

### Fysiskt

**P1. Apparatläge: ingen text på klotet, text och källa på en sidoskärm**  (villkor)

- Från: p6 (?apparat=1)
- Vad: Klotet visas rent; all text och källraden ligger bredvid. För projektor och en framtida fysisk glob.
- Advokaten: p6 räddar det för projektion och fysisk glob; principen 'inget ovanpå globen, text bredvid' är rätt för små skärmar. Men 'hårdvaran är spekulativ'.
- Arkitekten: Beslut 4 stöder en fysisk glob; 3D-objekten (figurer, animationer) följer inte med på en fysisk glob (ark-p6).
- Historikern: En fysisk glob utan sidoskärm saknar källa i dag (his-p6).
- Kostnad: GISSAT (kombinatören) 2-4 d.

**P2. QR till källan**  (osäker)

- Från: p6
- Vad: En QR-ruta på sidoskärmen leder till händelsens källa.
- Advokaten: p6 räddar idén; prototypens ruta är en modell som inte går att skanna.
- Arkitekten: ark-p6: js/ui/qr.js finns, riktig QR i steg D.
- Historikern: his-p6: riktig QR kräver bibliotek (nytt beroende, DasKrokodils ok). Arkitekt och historiker är oense om vad som finns; kombinatören har inte kontrollerat koden.
- Kostnad: Okänd.

**P3. Ögonblickspost för en fysisk glob med fem lampor**  (osäker)

- Från: p3
- Vad: Ögonblicket (år, fönster, fem platser med färg) som gränssnitt mot en glob med fem lampor, en färg per världsdel.
- Advokaten: p3 räddar den som idé.
- Arkitekten: Ej granskad.
- Historikern: Beror på världsdelsregeln (se S5).
- Kostnad: Okänd.

### Spel

**T1. 'Hur säker är du?' och kalibreringstabell som tillägg i Gissa först**  (villkor)

- Från: p4
- Vad: Man väljer ett år och hur säker man är; en tabell visar vad man sa mot vad man träffade.
- Advokaten: p4: räddas som tillägg i det befintliga spelet Gissa först. p4 som helhet slås ut (Förintelse och folkmord spelbara med poäng).
- Arkitekten: Spelreglerna är nya antaganden utan speltest; Opus för poängregler (ark-p4).
- Historikern: Blockerar som byggd: 35 Förintelsehändelser och minst 16 andra folkmords- och massakerhändelser kan dras som poängkort via kategorierna; poängen bestraffar den som träffar den andra källan; år 0-fällan kvar (his-p4).
- Kostnad: GISSAT (kombinatören) 3-5 d i det befintliga spelet.

**T2. Dimman som frivillig framstegsbild**  (villkor)

- Från: p4
- Vad: En dimma över globen lättar där man har varit eller gissat rätt.
- Advokaten: p4: räddas som frivillig. p4:s globen ritas per pixel i 2D (okänd bildfrekvens på telefon).
- Arkitekten: Dimman kan bli ett lager på overlayCanvas (ark-p4); prototypens 2D-glob får inte skeppas.
- Historikern: Rött moln över platser för 'övermod' på krig och folkmord är en tonfråga (his-p4).
- Kostnad: GISSAT (kombinatören) 3-4 d.

### Golv, process och utseende

**G1. Golvpaketet**  (ja)

- Från: p0 (provat), p4, p5, p7 (0 av 30 Tab utanför), p8 (<dialog>)
- Vad: Tillbaka stänger översta ytan; fokusfälla och Esc i varje ruta; Hoppa till år ryms i liggande; alla tryckytor minst 44 px; text minst 13 px; ingen sidoscroll vid 320, 400 och 200 px.
- Advokaten: Fungerar på 400x800 i alla. Brister kvar: p0 på 320x256 (400 % zoom), p8 och p9 vid 200 % zoom och liggande, p5 på 200 % zoom. p0: efter Hastings stänger första Tillbaka kortet OCH backar året, andra gör inget synligt.
- Arkitekten: p0:s etapp 1 (Tillbaka, fokusfälla, popstate-ordning) är ett arkitekturbeslut: Opus eller Sonnet high; ändrar beslutet 2026-11-05 om adress.
- Historikern: Ej aktuellt.
- Kostnad: GISSAT (kombinatören) 4-6 d; ingår i p0:s 14-18 d.

**G2. Regeln 'nytt tar bort minst två', med tabell**  (ja)

- Från: p1
- Vad: Varje ny sak i produkten skrivs upp mot de två saker den tar bort.
- Advokaten: p1: räddas ('Regeln').
- Arkitekten: Processregel, ingen kod.
- Historikern: Ej aktuellt.
- Kostnad: 0.

**G3. Ett faktakort för alla tidsåldrar och ett textsnitt**  (beslut)

- Från: p0
- Vad: De 16 tidsåldersskinnen stängs av; en kant och en skugga; Instrument Sans för text, IBM Plex Mono bara för tal.
- Advokaten: Ej angripen som egen idé; p0: 'Större text' förstorar nästan ingenting (16 till 20 px, nio textnoder på 12 px).
- Arkitekten: Typsnittsregeln kräver DasKrokodils beslut (ark-p0 punkt 3); beslutet 2026-12-21 om Plex Mono för årtalet gäller.
- Historikern: Ej aktuellt.
- Kostnad: Ingår i p0:s 14-18 d.

### Utseende

**U1. Ljust tryckt papper som läge**  (beslut)

- Från: p5
- Vad: En ljus yta i stället för det mörka observatorietemat.
- Advokaten: adv-p5: 'det mörka temat byts, vilket är ett ägarbeslut'.
- Arkitekten: Kräver att DasKrokodil friger CLAUDE.md 'Utseende' (ark-p4).
- Historikern: Ej aktuellt.
- Kostnad: Okänd. En dragbar glob på ljus yta är inte provad.

### Föll i attackerna (ingår inte som byggstenar)

- **X-poang** Poäng och rött moln på krig, folkmord och epidemier (p4). his-p4: blockerar, 35 Förintelsehändelser och minst 16 andra kan dras som poängkort; ark-p4: tonfråga för 56 tragedy-animationer. Poäng på tragedier faller; 'hur säker är du' (T1) överlever.
- **X-byten** Byten: stationer där andra linjer 'har något på gång' (p7). his-p6: 'Samtidigt (N)' räknar kategorier och mättar (0 av 4 242 stationer saknar byte); 'byte' antyder samband; adv-p7: ger brus. S3 och S4 bär samtidigheten i stället.
- **X-regissor** Automatisk regissör som bygger scener ur data (p9). his-p8 P2: egna fönster och egna sambandspåståenden utan källa; ark-p8: går emot källpolicy 5. Bara kuraterade par (S4).
- **X-reservvag** Reservvägen 'enligt årtalen i datan' i Samtidigt (p8). his-p8: 91 % av paren är ett eget ogranskat samband; tragedier är partner i 29 % mot 9,5 % bas.
- **X-urval40** Mekaniskt urval om 40 ögonblick per tema (p3). his-p2: tappar Hastings, världskrigen och Napoleonkrigen men tar med Kauffmannavtalet; 78 % two-sources mot 24 % av alla; texten 'jämnt fördelat i tiden' är fel.
- **X-rutt** Krigsrutter och Mat-bågar som ritas mellan händelser (p1). his-p0: påhittade förbindelser, blockerar. L4 överlever utan bågar.
- **X-arter** Människoarter som artlager i en borrkärna (p1). his-p0: fyndets datering visas som artens livstid, blockerar; ska visas som fynd med spann.
- **X-autostart** Tåget eller föreställningen startar av sig själv (p7, p8). Strider mot beslutet 2026-12-24 punkt 4; his-p6 och his-p8: kräver DasKrokodils beslut och aldrig över förvarnat innehåll. L2 överlever utan autostart.
- **X-bara-gester** Gester eller ratt som enda ingång (p2, p6). adv-p2 och adv-p6: WCAG 2.5.7, ingen hjälp, ingen sök på pekskärm; som genvägar överlever de (I2).
- **X-ingen-tid** Tiden helt borta som axel i en produkt som heter Historia-globen (p7, p8, p9). adv-p7, adv-p8, adv-p9: platsen och tiden är produktens kärna; skenan (L3) ger ordning, inte tid.

## 2. Kompatibilitetsmatris

`+` går ihop, `~` går ihop med villkor, `x` kolliderar, `.` ingen känd koppling (betyder inte att paret fungerar: ingen har provat det). Bedömning på papper. 76 bedömda par: 42 `+`, 25 `~`, 9 `x`.

Matrisens poster är idéerna ovan (I2 = gester och ratt) plus sex strukturval som koncepten gör olika:

- **X1** Fri tid kvar: årtal, Hoppa till år, tidslinje (p0, p2, dagens sajt)
- **X2** Ingen fri tidsaxel: ordning, skroll, akt eller epok är tiden (p1, p3, p5, p6, p7, p8, p9)
- **X3** Dragbar glob som huvudvy (p0, p2, p4, p6 med three.js)
- **X4** Ingen glob alls, ingen three.js (p1, p3, p5 som byggd, p7)
- **X5** Jämför två tider (dagens funktion under Tid; p0 döljer den)
- **X6** Tåget eller föreställningen startar av sig själv (p7 Dagens linje, p8)

```
     V1  V2  S1  S2  S3  S4  K1  L1  L2  L3  L5  F1  F2  F3  I2  P1  T1  X1  X2  X3  X4  X5  X6  U1 
V1   -   ~   +   +   .   .   +   +   +   .   .   +   .   .   .   .   +   ~   +   .   .   .   .   .  
V2   ~   -   .   .   .   .   .   .   .   .   +   +   .   .   ~   ~   .   +   ~   .   .   .   .   .  
S1   +   .   -   +   .   +   .   .   .   .   .   .   +   .   .   .   .   ~   +   .   .   .   ~   .  
S2   +   .   +   -   .   +   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .  
S3   .   .   .   .   -   ~   .   .   .   .   .   .   ~   .   .   .   .   .   +   +   +   .   .   .  
S4   .   .   +   +   ~   -   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .  
K1   +   .   .   .   .   .   -   +   .   .   .   +   ~   .   .   ~   .   .   .   .   .   .   .   .  
L1   +   .   .   .   .   .   +   -   ~   +   +   ~   .   +   .   .   .   ~   .   ~   +   .   .   .  
L2   +   .   .   .   .   .   .   ~   -   +   +   ~   .   .   .   .   .   ~   .   .   .   .   x   .  
L3   .   .   .   .   .   .   .   +   +   -   .   .   .   .   .   .   .   ~   +   .   .   .   .   .  
L5   .   +   .   .   .   .   .   +   +   .   -   +   .   .   .   .   .   .   .   .   .   .   .   .  
F1   +   +   .   .   .   .   +   ~   ~   .   +   -   +   +   .   ~   ~   .   .   +   x   .   x   .  
F2   .   .   +   .   ~   .   ~   .   .   .   .   +   -   .   .   .   .   .   .   ~   .   .   x   .  
F3   .   .   .   .   .   .   .   +   .   .   .   +   .   -   .   .   .   .   .   ~   ~   .   .   .  
I2   .   ~   .   .   .   .   .   .   .   .   .   .   .   .   -   +   .   ~   +   +   .   .   .   .  
P1   .   ~   .   .   .   .   ~   .   .   .   .   ~   .   .   +   -   .   .   .   +   x   .   .   .  
T1   +   .   .   .   .   .   .   .   .   .   .   ~   .   .   .   .   -   .   .   .   .   .   .   .  
X1   ~   +   ~   .   .   .   .   ~   ~   ~   .   .   .   .   ~   .   .   -   x   +   .   +   .   .  
X2   +   ~   +   .   +   .   .   .   .   +   .   .   .   .   +   .   .   x   -   +   +   x   .   .  
X3   .   .   .   .   +   .   .   ~   .   .   .   +   ~   ~   +   +   .   +   +   -   x   +   .   ~  
X4   .   .   .   .   +   .   .   +   .   .   .   x   .   ~   .   x   .   .   +   x   -   x   .   +  
X5   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   +   x   +   x   -   .   .  
X6   .   .   ~   .   .   .   .   .   x   .   .   x   x   .   .   .   .   .   .   .   .   .   -   .  
U1   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .   ~   +   .   .   -  
```

### Kolliderar (x)

- **L2 x X6** (Spela tema med synligt slut, läsfartstakt och ... mot Tåget eller föreställningen startar av sig själv): Beslutet 2026-12-24 punkt 4: 'Inget startar av sig självt'. his-p6: autoplay vid första besöket kräver DasKrokodils beslut. Spela får finnas, men aldrig starta självt och aldrig gå vidare över tragedier.
- **F1 x X4** (Scenmotorn mot Ingen glob alls, ingen three.js): Utan three.js kan scenerna inte ritas: p1 15-25 d för en ny 2D-spelare (ark-p0), p3 8-12 d för 'Visa på globen' som dialog (ark-p2, gör konceptet till hybrid), p5 +6-10 d för en lat 3D-visare (ark-p4), p7 ingen väg alls (ark-p6).
- **F1 x X6** (Scenmotorn mot Tåget eller föreställningen startar av sig själv): 56 av 126 animationer är tragedy (knappen heter 'Visa tid och plats'); Förintelsetemat och tragedier får aldrig gå vidare automatiskt (his-p8 K4).
- **F2 x X6** (Samtidighetsscen mot Tåget eller föreställningen startar av sig själv): Automatiskt scenbyte; p9:s egna lösning är paus som utgångsläge och byte först vid tryck (adv-p9, his-p8).
- **P1 x X4** (Apparatläge mot Ingen glob alls, ingen three.js): 'Ingen text på klotet' kräver ett klot.
- **X1 x X2** (Fri tid kvar mot Ingen fri tidsaxel): Direkta motsatser: fri tid mot ordning som tid.
- **X2 x X5** (Ingen fri tidsaxel mot Jämför två tider): Jämför två tider kräver en tidsaxel att ställa två punkter på (kombinatörens exempel i uppdraget).
- **X3 x X4** (Dragbar glob som huvudvy mot Ingen glob alls, ingen three.js): Definitionen: det ena är en glob, det andra saknar den.
- **X4 x X5** (Ingen glob alls, ingen three.js mot Jämför två tider): Utan karta finns ingen 'samma plats, två tider'.

### Går ihop med villkor (~)

- **V1 ~ V2** (Åtta kategoriteman som det första valet, Sök som synlig toppknapp, ruta med fokus i ...): Sök bryter temat: under 'Jorden och himlen' gav Hastings krigsmarkörer medan knappen sa 'Tema: Jorden och himlen' (adv-p0 brott 6); Sök innehåller dessutom kvar de 22 gamla temana (brott 7). Sök måste följa temat eller tydligt lämna det.
- **V1 ~ X1** (Åtta kategoriteman som det första valet, Fri tid kvar): Temat får inte flytta tiden tyst (fas 2 avsnitt H, k2-004). p0 löser det med raden '17 händelser i temat nära det här året' och 'Gå till närmaste'.
- **S1 ~ X1** (Samtidigt som hemvy, med flaggskeppet som ..., Fri tid kvar): Hemvyn står på ett visst år (2550 f.Kr.); tiden flyttas dit med besked, inte tyst.
- **S1 ~ X6** (Samtidigt som hemvy, med flaggskeppet som ..., Tåget eller föreställningen startar av sig själv): Startbilden får vara en stillbild; om den börjar spela själv strider det mot beslutet 2026-12-24 punkt 4.
- **S3 ~ S4** (Samtidighetsremsor på en gemensam axel med ..., Samtidighet bara ur kuraterade fun facts, med ...): Remsorna måste ritas ur datans kuraterade fönster (funfacts.show) och edtf, inte ur egen regel; annars samma fel som i p1, p3 och p5 (his-p0, his-p2, his-p4).
- **S3 ~ F2** (Samtidighetsremsor på en gemensam axel med ..., Samtidighetsscen): Två sätt att visa samma samtidighet. På 400 px är en ruta ungefär 190 px bred (arkitektens p9-läsning): välj remsa under scenerna eller ersätt den, inte båda i första bilden.
- **K1 ~ F2** (Källraden alltid synlig under texten, noll tryck, Samtidighetsscen): Källor per ruta; på mobil klipps förbehållsraden bort i p8:s Samtidigt (adv-p8 brott 3). Raden måste få plats.
- **K1 ~ P1** (Källraden alltid synlig under texten, noll tryck, Apparatläge): Källan ligger på sidoskärmen; en fysisk glob utan sidoskärm saknar källa (his-p6).
- **L1 ~ L2** (Läsvy, Spela tema med synligt slut, läsfartstakt och ...): Två sätt att gå igenom ett tema. Ett nummer skrollas, Spela rullar; välj ett per yta.
- **L1 ~ F1** (Läsvy, Scenmotorn): Scenen kräver en WebGL-kontext: montera bara vid tryck, en i taget (ark-p8, ark-p4).
- **L1 ~ X1** (Läsvy, Fri tid kvar): 'Skrollen är tiden' är falskt när kapitlen nollställer tiden (adv-p5); fri tid saknas.
- **L1 ~ X3** (Läsvy, Dragbar glob som huvudvy): Läsvyn ersätter globen som huvudyta; den kan bara vara ett läge bredvid en dragbar glob (adv-p5: 'som läge, inte enda ingång').
- **L2 ~ F1** (Spela tema med synligt slut, läsfartstakt och ..., Scenmotorn): 24 animationer är över 40 s (ark-p8); 56 av 126 är tragedy (knapp 'Visa tid och plats', inget autoplay); scen finns för 2,6-26,5 % av ett tema.
- **L2 ~ X1** (Spela tema med synligt slut, läsfartstakt och ..., Fri tid kvar): Spela flyttar tiden; dagens Spela rullar (beslut 2026-12-20, #4181). Ett tema spelas i ordning, inte i år per sekund.
- **L3 ~ X1** (Skena eller spår som riktig reglage, Fri tid kvar): En skena (position i temat) och ett årsreglage är två olika tidssystem på samma yta; välj ett.
- **V2 ~ X2** (Sök som synlig toppknapp, ruta med fokus i ..., Ingen fri tidsaxel): Sök måste ta årtal: i p5 gav '1066' 0 träffar, och utan fri tid är Sök enda vägen till en given händelse.
- **V2 ~ P1** (Sök som synlig toppknapp, ruta med fokus i ..., Apparatläge): En fysisk glob har inget tangentbord och därmed ingen sök (p6): sök finns bara på skärmdubbeln.
- **V2 ~ I2** (Sök som synlig toppknapp, ruta med fokus i ..., Gester och ratt som extra genvägar, aldrig som ...): p2 har ingen sök på pekskärm; ratten tar Enter i sökrutan i stället för sökfältet (adv-p6 brott 1).
- **F1 ~ P1** (Scenmotorn, Apparatläge): 3D-objekten följer inte med till en fysisk glob (ark-p6); sidoskärmen kan spela dem men inte klotet.
- **F1 ~ T1** (Scenmotorn, 'Hur säker är du?' och kalibreringstabell som ...): Animation efter svaret, aldrig före (texterna avslöjar år; ark-p4); 56 tragedy-animationer: poäng och animation av en katastrof är en tonfråga.
- **F2 ~ X3** (Samtidighetsscen, Dragbar glob som huvudvy): Huvudglob plus 2-4 WebGL-kontexter är 'störst risk' (ark-p8): troligen tak på två rutor på mobil, ej provat på telefon.
- **F3 ~ X3** (Platsnål, Dragbar glob som huvudvy): Om en stor dragbar glob redan finns behövs ingen nål; två glober på en skärm förvirrar.
- **F3 ~ X4** (Platsnål, Ingen glob alls, ingen three.js): Ett 2D-frimärke går (p5), men en 3D-nål för scenerna kräver three.js.
- **I2 ~ X1** (Gester och ratt som extra genvägar, aldrig som ..., Fri tid kvar): Gester kräver enpekaralternativ (WCAG 2.5.7, adv-p2); ratten gör tiden grov (14 epoker, his-p6): behåll årsrutan bredvid.
- **U1 ~ X3** (Ljust tryckt papper som läge, Dragbar glob som huvudvy): Ljust papper mot mörkt hav och mässing; en glob på ljus yta är inte provad; CLAUDE.md 'Utseende' är ett ägarbeslut.

### Går ihop (+)

- **V1 + S1**: 'Samtidigt: alla teman' överst i arket ÄR hemvyn. Men p0:s hemvy var en tom glob (adv-p0 brott 1), så hemvyn måste visa det kuraterade ögonblicket.
- **V1 + S2**: Krävs: utan S2 försvinner 69 av 106 Visste du?-kort under varje tema (adv-p0 brott 2, his-p0 K1).
- **V1 + K1**: Temat är ett filter; varje händelse behåller sina källor, så källraden följer med oförändrad.
- **V1 + L1**: Åtta kategorier ger nummer och kapitel. Villkor: kategorinumren får inte byggas på 'major' (Europa 48 % mot 34 %, his-p4).
- **V1 + L2**: Ett tema är det som spelas; slutet är 'N av M'.
- **V1 + F1**: Med åtta kategoriteman når ett tema alla 590 scener (kombinatörens räkning); med de 22 gamla temana låg 414 av 590 utanför alla teman (ark-p8). Tätheten är dock ojämn: 2,6 % av Makt och riken har scen mot 26,5 % av Uppfinningar och hälsa.
- **V1 + X2**: p6 (rum plus 14 epoker) och p7 (15 linjer) visar att kategorier bär en ordning utan fri tid.
- **S1 + S2**: Samma problem från två håll: samtidighet måste ha ett hem och får inte försvinna i temat.
- **S1 + S4**: Flaggskeppet (mammut och pyramid) är en kuraterad two-sources-post.
- **S1 + F2**: Startbilden kan vara tvåscenen mammut och pyramid (p9:s startvy); p6 gör samma sak med klotet.
- **S1 + X2**: p6 och p9 visar att startbilden fungerar utan fri tid.
- **S2 + S4**: Visste du?-korten ÄR de kuraterade paren.
- **S3 + X2**: Remsorna bär tiden åt en produkt utan tidsaxel.
- **S3 + X3**: Globen visar var, remsan visar när.
- **S3 + X4**: Ren SVG eller CSS; p1, p3 och p5 har alla provat den utan three.js.
- **K1 + L1**: Källan under varje kort är p5:s kärna.
- **K1 + F1**: Källor-knapp ett tryck bort, tangent k, hela texten, licens, kontrolldatum och 'Om bilden' (p8).
- **L1 + L3**: Innehållslista eller skena som översikt: en remsa på cirka 40 skärmar saknar annars överblick (adv-p3).
- **L1 + F3**: p5:s globfrimärke finns redan som 2D (44 px på mobil).
- **L1 + X4**: p5 som byggd har ingen three.js och startar på 1,08 MB (UPPMÄTT i f3-översikten).
- **L2 + L3**: Spela och skena delar position 'N av M'.
- **L3 + X2**: Skenan är ordningen.
- **L5 + V2**: Sökträffen blir en adress.
- **L5 + L1**: Tillbaka lämnar läsvyn och inte sajten (adv-p5).
- **L5 + L2**: En historikpost per akt (ark-p8).
- **L5 + F1**: ?e=...&tema=... överlever omladdning (p8); replaceState byts mot pushState så att Tillbaka går en akt bakåt.
- **V2 + F1**: Träfflistan kan märka 'ingen scen ännu' (F4).
- **V2 + X1**: Sök kan ersätta Hoppa till år ('Hela världen år N', p3).
- **F1 + F2**: Samma motor; en ruta eller två.
- **F1 + F3**: Nålen är scenens golv (p8).
- **F1 + X3**: p0 (ark-p0): figurer och animationer är orörda och oberoende och ritas som 3D-objekt på den befintliga globen.
- **I2 + X2**: Gest och ratt passar en ordningsbaserad tid.
- **I2 + X3**: p2 gör hela produkten på klotet med tumme.
- **I2 + P1**: Ratten är apparatens styrning.
- **P1 + X3**: Apparatläget kräver ett klot att visa rent.
- **T1 + V1**: En bana är ett tema (p4: 15 plus 22 banor).
- **X1 + X3**: Dragbar tid och dragbar glob hör ihop.
- **X1 + X5**: Jämför två tider kräver två fria tider.
- **X2 + X3**: p6 är epoker plus glob.
- **X2 + X4**: p1, p3, p5 och p7 har ingen fri tid och ingen glob.
- **X3 + X5**: Jämför två tider är en kartfunktion: samma plats, två tider.
- **U1 + X4**: p5:s ljusa läsvy har ingen glob som ska stämma.

### Tre iakttagelser ur matrisen

- Strukturvalen avgör mest. X1 (fri tid) och X2 (ingen fri tid) kolliderar, X2 och X5 (Jämför två tider) kolliderar, X3 (dragbar glob) och X4 (ingen glob) kolliderar. Allt som ritar scener (F1) kolliderar med X4 och med X6 (autostart).
- Scenmotorn (F1) har två `x`: mot X4 (scener kräver three.js-klot, antingen huvudglob X3 eller en liten nål) och mot X6 (de får aldrig starta självt). Därför är det X4-koncepten (p1, p3, p7, p5 som byggd) som inte kan bära figurerna.
- Samtidighetsidéerna (S1, S2, S4) kolliderar med ingenting men S3 och F2 är två sätt att visa samma sak och får inte båda in i första bilden på 400 px.

## 3. Figurer och animationer som modul

DasKrokodil vill ha dem kvar om det går. Slutsats: Figurer och animationer kan bo i alla koncept som behåller three.js-klotet (p0, p2, p4, p6 med klotet, p8, p9) och i inget som tar bort det (p1, p3, p7) utan en hybrid. Eftersom bara 13,5 % av händelserna har en scen, och det är ojämnt fördelat, bör modulen vara en förbättring av detaljvyn, samtidighetsruta och facit, aldrig en väg in och aldrig hela produkten (därför överlever p8 och p9 här bara som delar). Det som är avgörande är inte var de bor utan tre beslut: provläge till standard (DasKrokodil), historikerbatch av 126 animationer och 464 figurer, och att autoplay inte införs.

### Modulen: Scenmodulen (SceneHost)

En enda modul som tar en händelse (och ibland en partner) och en behållare och monterar en lätt Globe med appens egna animationer och figurer. Alla koncept kan anropa den från olika platser. Den bor i js/ bredvid scenkärnan och ersätter inget.

Kontrakt och byggdelar:
- Indata: händelse-id (och valfritt partner-id), behållare, läge 'stilla' eller 'spela'. Utdata: en ruta med scen, förbehållsrad, bildtext och en Källor-knapp.
- Bygger på det befintliga animationskontraktet skapa({globe, grupp, post, ...}) (ark-p8) och på 'Spela ögonblick' i faktarutan; ny kod är värden och den lätta Globe, inte scenerna.
- Lätt Globe: ingen GlobeDetail, inga markörer, 2048-textur, paus utanför bild, dispose vid stängning (ark-p8 2-3 d).
- Scenindex: en genererad fil med de 590 scenhändelserna, deras 1 720 källor (444 KB av 3,51 MB) och moments, så att en scen inte drar hela sources.json; figurerna delas per familj med import() i stället för en statisk import av 66 filer, 1,62 MB (ark-p8 4-6 d).

Det modulen alltid ska hålla (invarianter):
- Inget startar av sig självt (beslutet 2026-12-24 punkt 4); besökaren trycker, kan stoppa, spela om och stänga med Esc.
- 'Illustration, inte skalenlig', animationens bildtext och eventuell 'Schematisk skiss' står i rutan hela tiden, även i samtidighetsruta och på mobil (beslut 2026-12-24 punkt 6; adv-p8 brott 3).
- Händelsens not (särskilt 'Källorna skiljer sig') visas vid scenen (his-p8 K1).
- Tragedy: knappen heter 'Visa tid och plats', aldrig automatiskt vidare, Förintelsetemat bakom förvarning (his-p8 K3 och K4).
- Lugn rörelse och Platt karta visar slutbilden med Spela om (beslut 2026-12-24 punkt 5).
- Saknas scen: 'ingen scen ännu', aldrig ett tomt fel (86,5 % av händelserna saknar scen).
- Inga nya påståenden: rörelse och bildtext ligger i data/animationer med egna källor.

### Täckning (UPPMÄTT av kombinatören ur datafilerna)

590 scener (126 animationer och 545 figurhändelser, överlapp 81) av 4365 synliga händelser (13,5 %); 56 animationer har tragedy. Per åtta kategoriteman:

| Tema | Händelser | Med scen | Andel |
|---|---:|---:|---:|
| Makt och riken | 908 | 24 | 2,6 % |
| Krig och fred | 661 | 37 | 5,6 % |
| Handel, resor och upptäckter | 435 | 55 | 12,6 % |
| Jorden och himlen | 505 | 66 | 13,1 % |
| Tro och berättelser | 298 | 43 | 14,4 % |
| Människan | 303 | 50 | 16,5 % |
| Idéer, konst och språk | 772 | 187 | 24,2 % |
| Uppfinningar och hälsa | 483 | 128 | 26,5 % |

Varje händelse ligger i exakt ett av de åtta temana, så alla 590 scener är nåbara via ett tema (med de 22 gamla temana låg 414 av 590 utanför alla teman, ark-p8). Men scen är en förbättring av en detaljvy, aldrig en väg in: den täcker 13,5 % och är mest utbyggd där figurer gjorts (kultur och vetenskap). Kombinatörens siffror är räkningar ur datafilerna; hur de ser ut i en webbläsare har kombinatören inte sett.

Visste du?-korten (106): 57 together, 37 near, 12 apart. 25 kort har scen i ALLA led och 71 har scen i minst ett led (arkitekten angav 28 för 'två eller flera led med scen'; skillnaden är definitionen). Med dagens regel 'alla led i temat' syns 37 kort i något tema; med regeln 'något led i temat' (S2) syns de per tema så här: Krig och fred 3, Människan 14, Tro och berättelser 15, Jorden och himlen 16, Handel, resor och upptäckter 25, Uppfinningar och hälsa 28, Idéer, konst och språk 35, Makt och riken 46.

### Var modulen kan bo

- **Plats 1, Faktarutan eller kortet.** Knappen 'Spela ögonblick' eller 'Visa tid och plats' och en stilla figur vid markören. Det är så de är tänkta i appen i dag (bakom ?prova=).
- **Plats 2, Ett tema, som akter.** 'Spela tema' spelar scen för de händelser som har en och visar övriga som text. Scen finns för 2,6 % (Makt och riken) till 26,5 % (Uppfinningar och hälsa) av ett kategoritema (kombinatörens räkning), så en föreställning blir ojämn.
- **Plats 3, Samtidighetsruta.** Två scener med fun factens text mellan sig och båda leds källor. Kuraterade par: 25 kort där alla led har scen, 71 där minst ett har (kombinatörens räkning). Den befintliga scenen 'samtidighet' (tre fönster, beslut 2026-12-24) är ett färdigt, källbelagt förstasteg.
- **Plats 4, Platsnål.** En liten glob (44-84 px) som platsangivelse och scenens golv i en produkt där klotet inte är huvudvy.
- **Plats 5, Sökträffen.** Träffen märks 'scen finns' eller 'ingen scen ännu' (p8).
- **Plats 6, Facit i ett spel.** Scenen visas efter svaret, aldrig före (ark-p4).

### Vilket koncept kan rymma den, och var

| Koncept | Kan rymma? | Platser | Kostnad | Skäl |
|---|---|---|---|---|
| p0-forsiktig | **ja** | 1, 2, 3 (befintliga scenen och en ruta), 5 | Orörda och oberoende (ark-p0): 0-3 d kod (GISSAT, kombinatören); scenindex 4-6 d om laddvikten ska ner; utgång ur provläge är DasKrokodils beslut plus historikerbatch av 126 animationer och 464 figurer. | Globen, three.js och 4096x2048-ritvägen finns kvar; animationer.js hänger redan på faktarutan. p0 rör dem inte, 'så p0 varken hjälper eller stör' (ark-p0). |
| p1-temat-egen-varld | **nej** | ingen | Ny 2D-spelare 15-25 d (ark-p0, GISSAT) eller släpp dem. | Figurer och animationer är three.js-objekt på globen (84 av 101 filer nämner three); utan glob 'oanvändbara'. Strider mot DasKrokodils önskemål (adv-p1). |
| p2-inga-knappar | **ja** | 1 (efter långt tryck), 2 (dubbeltryck 'film'), 3 ej designad | 5-8 d för tunt app-kontrakt och byte av 26 DOM-ankare (ark-p2); 36-52 d totalt med figurer. | Klotet och 3D-markörerna finns kvar; figurerna kan ligga kvar (ark-p2). Samtidighet via långt tryck med scener är inte designat: ej provat. |
| p3-ingen-glob | **nej** | ingen (2D-kartan 'Var?' i källarket) | 'Visa på globen' som <dialog> 8-12 d (ark-p2): gör p3 till en hybrid och stoppar raderingen av klotet. | 'Passar INTE' (ark-p2): inget klot att rita på; 94-95 filer, 17 582 rader skulle tas bort eller monteras på begäran. |
| p4-allt-ar-spel | **ja, med three.js-klotet** | 6 (facit), 3 (samtidighetsblock med streckad båge), 1 | 3-5 d adapter för de nio app-medlemmar animationer.js använder (ark-p4). | Klotet i three.js behålls (ark-p4). Prototypens 2D-per-pixel-glob får inte skeppas. 56 tragedy-animationer: poäng plus animation är en tonfråga; animationen får aldrig synas före svaret. |
| p5-berattaren | **nej som byggd; ja efter +6-10 d** | 1 (i kort-dialog), 4 (frimärke) | Lat 3D-visare +6-10 d (ark-p4). | p5 har ett 2D-frimärke och raderar 95 % av js; 126 animationer och 58 figurer 'utan scen' som byggd (ark-p4). |
| p6-rummet | **nej i prototypen; ja om three.js-globen behålls** | 1 (på sidoskärmen), 2 (Spela), 3 ej designad | 3-6 d för stilla 3D-figur och 'Spela ögonblick' från sidoskärmen; kräver beslut om en sjätte kontroll (ark-p6). | Prototypens egen 2D-per-pixel-projektion kan inte visa dem; ark-p6 rekommenderar att behålla js/globe.js. På en fysisk glob följer 3D-objekten inte med. |
| p7-utomstaende | **nej** | ingen | Ingen väg: 'figurer och animationer försvinner helt' (ark-p6). | Ingen glob, ingen three.js; slaktlistan punkt 9 tar bort dem uttryckligen. DasKrokodils önskemål uppfylls inte (adv-p7). |
| p8-scenen | **ja, är värden** | 1, 2, 3, 4, 5 | Värd 4-5 d, lätt Globe 2-3 d, scenindex 4-6 d, Samtidigt 3-4 d (ark-p8). | Scenkärnan återanvänds oförändrad. Men täckningen är 13,5 %, fyra av 22 teman har noll scener, och i prototypen kraschade 86,5 % av händelserna tyst. |
| p9-samtidighetsteatern | **ja, är värden** | 3 (kärnan), 4, 1, 2 | Rutvärd 5-6 d plus renderarbudget 3-8 d (ark-p8). | 2-4 samtidiga renderare på telefon är 'störst risk'; 200 % zoom lämnar 6 px scen (adv-p9). Mammut och pyramid som startscen är den bästa enskilda bilden av projektets idé (adv-p9). |

### Koncept som INTE kan rymma dem

- p1 (Fem världar): nej. Ingen glob, ingen three.js; 15-25 d för en ny 2D-spelare (GISSAT, arkitekten) eller släpp dem.
- p3 (Världsremsan): nej utan en hybrid ('Visa på globen' som dialog, 8-12 d), vilket stoppar raderingen av klotet.
- p7 (Historielinjen): nej. De försvinner helt.
- p5 (Berättaren): nej som byggd; ja först efter +6-10 d för en lat 3D-visare.
- p6 (Rummet) och p4 (Dimman) som PROTOTYPER: nej, båda ritar klotet per pixel i 2D. Med three.js-klotet kvar (arkitektens rekommendation för båda) ja.

### Vad modulen får i varje kombination

- **A. Rensad sajt med scener:** Plats 1 (faktarutan: Spela ögonblick, Visa tid och plats, stilla figur vid markören, exakt som de är tänkta i appen), Plats 2 (Spela tema där scen finns), Plats 3 (den befintliga scenen 'samtidighet' och en dialog med två scener, högst två på mobil), Plats 5 (träffar märkta). Globen finns redan: scenmodulen behöver ingen egen glob.
- **B. Föremålet på riktiga globen:** Plats 1 på sidoskärmen: stilla 3D-figur och 'Spela ögonblick' (3-6 d, ark-p6; kräver beslut om en sjätte kontroll). Plats 2: Spela spelar scenerna. Plats 3 är inte designad. På en fysisk glob utan skärm följer de inte med.
- **C. Tidskriften med levande bilder:** Plats 1 (kortet: 'Spela' öppnar en ruta med scenen), Plats 3 (uppslaget med två scener för kuraterade par), Plats 4 (globfrimärket blir den lätta Globen), Plats 5 (träffar märkta). 126 animationer och 58 figurer 'utan scen' i p5 som byggd; +6-10 d för att ge dem ett hem.
- **D. Ögonblicket:** Plats 3 är kärnan (två till fyra rutor med scen eller platskarta), Plats 4 (stödglob 84 px), Plats 1 (källark per ruta), Plats 2 (Spela tema = nästa ögonblick, aldrig automatiskt). Det enda konceptet där scenmodulen är produkten och inte ett tillägg.
- **E. Gissa först, sedan se:** Plats 6 (facit: scenen efter svaret, 3-5 d adapter enligt ark-p4), Plats 3 (Samtidigt!-blocket med två scener och en streckad båge på klotet), Plats 1 (kortet). Tragedy-animationer visas efter svaret utan poäng.

## 4. Fem kombinationer (hela produkter)

Rangordnas inte. Siffror för tryck, kontroller och MB är LÅNADE ur de koncept som kombinationen bygger på och gäller inte kombinationen: ingen är byggd eller mätt. Dagar är GISSAT.

Gemensamt för alla fem (de sju kraven ur avsnittet Kort svar): Temana täcker alla händelser (åtta kategoriteman, 4 365 av 4 365); Samtidighet har ett eget hem och korten försvinner inte i temat (S1, S2); Sök finns kvar som ett tryck och tar årtal; Källan står under texten och oenigheten syns öppet (K1, K2); Förvarning på alla ingångar till känsligt innehåll (K7); Adressen bär temat och Tillbaka lämnar inte sajten (L5); 400 px, tangentbord och fokusfälla (G1).

### A. Rensad sajt med scener

**Dagens glob och tidslinje med ett enda första val (åtta teman), en synlig sök-knapp, en hemvy som börjar med flaggskeppet mammut och pyramid, källan alltid under texten, och figurerna och animationerna ute ur provläget som 'Spela ögonblick' i faktarutan och en samtidighetsscen.** Bas: p0-forsiktig. Vildhet: nära dagens sajt. Besökaren utforskar.

- **Idéer:** V1 Åtta kategoriteman som det första valet; V2 Sök som synlig toppknapp, ruta med fokus i fältet; V5 En mening om vad sajten är; V6 De 22 handplockade temana som underrader inom de åtta; S1 Samtidigt som hemvy, med flaggskeppet som startbild; S2 Visste du?-kortet syns när NÅGOT led ligger i temat, plus ...; S4 Samtidighet bara ur kuraterade fun facts, med relationens ...; S6 Långt tryck eller Enter för 'Samtidigt', med synlig knapp ...; K1 Källraden alltid synlig under texten, noll tryck; K2 'Källorna skiljer sig' och alla andra noter öppet på kortet; K3 Ärliga fel; K4 Källregistret i bitar, hämtat vid behov; K5 Ärlig etikett för 'två källor' och Wikidata-länk via Q-id; K7 Innehållsförvarning; L2 Spela tema med synligt slut, läsfartstakt och paus; startar ...; L5 Adress per vy och händelse, så att Tillbaka och delning ...; L6 'Var är jag'-raden; F1 Scenmotorn; F2 Samtidighetsscen; F4 'Ingen scen ännu' i träfflistan; F5 Förbehållsrad och bildtext alltid synliga; reducerad ...; G1 Golvpaketet; G2 Regeln 'nytt tar bort minst två', med tabell; G3 Ett faktakort för alla tidsåldrar och ett textsnitt; I1 Tangentbordsgrammatik.
- **Strukturval:** X1 fri tid kvar; X3 dragbar glob; X5 Jämför två tider: dold, inte raderad (DasKrokodils val).
- **Tillagt mot basen:**
  - Hemvyn visar det kuraterade ögonblicket i stället för en tom glob (S1; adv-p0 brott 1)
  - Visste du?-kortet syns när något led ligger i temat, plus 'Samtidigt i andra teman' (S2; adv-p0 brott 2)
  - Tema och vy i adressen så att Tillbaka och omladdning inte ljuger (L5; adv-p0 brott 3 och 4)
  - Turerna och lärarmaterialet får en ingång: turer som underrader i temaarket, 'För lärare' som en meny-post (adv-p0: 'måste ha ett hem')
  - Källa och oenighetsnot på Visste du?-kortet och 'Källorna skiljer sig' intill statusraden (K1, K2; his-p0 K2 och K3)
  - Scenerna (F1, F2, F4, F5) ut ur provläget, efter DasKrokodils beslut och historikerbatch
- **Det som försvinner:**
  - Händelser-växeln (ersätts av att ett tema alltid visar sina händelser och att hemvyn visar händelser)
  - Lager-panelen med 22 lager och de 8 förvalen
  - De 22 teman som egen lista och de cirka 30 kategoriknapparna (de 22 blir underrader, V6)
  - Stegknapparna -100 till +100, hastighetsknappen, skalvalet och Tecken-raden
  - De 12 Visste du?-romberna på tidslinjen (sambandet nås i stället via hemvy, S2 och S6)
  - De elva Sök-flikarna, Börja här-lappen, Dagens citat, Kom igång, Bjud på en kaffe
  - Platt karta, Gammal karta och Jämför två tider som ingångar (dolda; borttagning är ett senare val)
  - Språkknappen i toppraden (blir en rad i Meny)
- **Löser av fas 2-kritikens 25 värsta:** nr 1 Tillbaka lämnar sidan (p0 provat; adressen kräver L5); nr 2 Hoppa till år i liggande (p0 provat); Skicka förslag-remsan (F-18) är inte rörd; nr 3 fokusfälla i Källor, Hjälp, Lager (p0 provat för Källor och Hjälp); nr 5 tio namn på Källor: ett ord och statusraden under datumet; nr 6 för många sätt att välja (22 lager, 8 förval, 22 teman, ~30 knappar blir ett temaark); nr 8 Sök gömd tre nivåer ned: synlig toppknapp; nr 9 globen börjar tom: bara med S1; nr 12 start med för många kontroller (33 blir 7); nr 15 menyn med 19 poster (8 poster); nr 16 sidan säger aldrig vad den är (V5); nr 17 samtidighet har ingen gest och korsar teman (S1, S2, S6); nr 19 levereras men visas aldrig (126 animationer och 3D-figurer ute ur provläget); nr 20 faktarutan med 16 skinn (G3).
- **Löser av fas 1:** F-02 Hoppa till år i liggande (löst i p0); F-16 och F-17 fokusfälla och Esc (löst i p0); F-03, F-04, F-12, F-15 tysta datafel: bara med K3; F-05 temakort utan källa (20 av 22): de åtta temana är en ny indelning utan egen källa, så skulden halveras men löses inte; F-01 Gammal karta fryser: göms men rättas inte.
- **Löser inte:**
  - Laddvikten: p0 mätte 10,77 MB (UPPMÄTT, adv-p0 10,88) och 19,5 MB för en Hastings-källa; bara K4 (4-7 d) och en senare radering (8-10 d till) sänker den
  - Nr 13 lärarmaterialet bara delvis (en ingång, inte ett lärarläge)
  - Nr 23 och 24 tilltal och AI-översatta språk; F-06 till F-09 hårdkodad svenska
- **Risker:**
  - p0:s sju villkor från advokaten och historikern (hemvy, samtidighet, adress, Sök, lärare, översättning, källa på Visste du?-kortet) är det som kostar; utan dem 'slå ut' (adv-p0).
  - Prototypens hakar (window.__koncept, setInterval 500 ms, MutationObserver) måste bli en riktig modul; testerna: 107-148 av 556 webbläsarkontroller skrivs om (ark-p0).
  - Temaindelningen är ogranskad och dess namn lovar för mycket ('Krig och fred', 'Tro och berättelser'); historiker och språkpass krävs (his-p0 K5).
  - Scenerna: provläge till standard är DasKrokodils beslut; 126 animationer (56 tragedy) och 464 figurer är inte batchgranskade (his-p8 K7).
  - Kontrollerna vid start: p0 mätte 7; en egen ingång till Samtidigt och till lärare kan göra dem 8-9 (GISSAT).
- **Figurer och animationer:** Plats 1 (faktarutan: Spela ögonblick, Visa tid och plats, stilla figur vid markören, exakt som de är tänkta i appen), Plats 2 (Spela tema där scen finns), Plats 3 (den befintliga scenen 'samtidighet' och en dialog med två scener, högst två på mobil), Plats 5 (träffar märkta). Globen finns redan: scenmodulen behöver ingen egen glob.
- **Svar på huvudfrågan:** Tema är det enda valet av URVAL; tid, Sök och Samtidigt kvar som egna ingångar. Det är vad p0 visade; advokaten (BEHÅLL MED ÄNDRING), arkitekten (betyg 4) och historikern (betyg 4) sade alla ja med villkor.
- **Lånade tal (inte kombinationens):** kontroller vid start: 7 (p0, UPPMÄTT av p0 och adv-p0: 8 med globens canvas). Tryck: Hastings 5, samtidighet 4 (0-1 med S1, GISSAT), tema 2 (p0, UPPMÄTT). Laddvikt: 10,77 MB start (p0, UPPMÄTT). Fri yta: 58,1 % (p0, UPPMÄTT).
- **Kostnad:** 28-42 d (GISSAT: p0 14-18 d enligt ark-p0 + källregister 4-7 + hemvy och S2 2-4 + notvisning och fel 3-5 + scenindex 4-6 + förvarning 1-2). Radering av död kod är 8-10 d ytterligare och inte med.
- **Sämre än delarna?** Nej som helhet, men en ärlig invändning: A tar tillbaka flera saker som p0 hade tagit bort (hemvy, samtidighetsregel, adress, turer, lärare, källa på kortet), och p0:s poäng var just att rensa. Varje sak som kommer tillbaka kostar en kontroll eller en yta. Och A löser inte laddvikten (10,77 MB oförändrad), som p0 inte angrep.
- **Bildarket bör visa:** Startskärm på 400 px med hemvyn (flaggskeppet), temaarket, ett kort med källrad och en scen i faktarutan; samma på 1280 px.
- **Beslut för DasKrokodil:** Ordet och indelningen för de åtta temana; Lärarmaterialets och turernas hem; Provläge till standard för scener, med historikerbatch; Om Jämför två tider och Gammal karta ska tas bort på riktigt.

### B. Föremålet på riktiga globen

**Ett föremål: en glob, ett vred och två knappar; åtta rum, pyramiden och mammutarna som startbild, källan alltid på en sidoskärm, sidoskärmen spelar scenerna, och samma sida kan köras som apparat för projektor och en framtida fysisk glob.** Bas: p6-rummet (med three.js-klotet, inte prototypens 2D-projektion). Vildhet: medel. Besökaren vrider.

- **Idéer:** V1 Åtta kategoriteman som det första valet; V6 De 22 handplockade temana som underrader inom de åtta; V2 Sök som synlig toppknapp, ruta med fokus i fältet; S1 Samtidigt som hemvy, med flaggskeppet som startbild; S4 Samtidighet bara ur kuraterade fun facts, med relationens ...; K1 Källraden alltid synlig under texten, noll tryck; K2 'Källorna skiljer sig' och alla andra noter öppet på kortet; K7 Innehållsförvarning; L2 Spela tema med synligt slut, läsfartstakt och paus; startar ...; L5 Adress per vy och händelse, så att Tillbaka och delning ...; L6 'Var är jag'-raden; F1 Scenmotorn; I1 Tangentbordsgrammatik; I2 Gester och ratt som extra genvägar, aldrig som enda väg; I3 Ljuset byter ton med tiden; P1 Apparatläge; P2 QR till källan; G1 Golvpaketet; K4 Källregistret i bitar, hämtat vid behov.
- **Strukturval:** X2 epoker och rum är tiden; X3 dragbar glob (three.js, enligt ark-p6); en liten årsruta bredvid epokerna (kombinatörens tillägg, X1 lätt).
- **Tillagt mot basen:**
  - Riktiga klotet (js/globe.js) i stället för per-pixel-projektion (ark-p6: 28 ms per ritning vid 380 px på molnets CPU)
  - Årsruta så att tiden inte blir enbart grov (his-p6: ingen årtalssök)
  - Förvarning och formatEventTime ur appen i stället för p6:s egna (his-p6: förvarningen visas aldrig; egen årsformatering felvisar öppna intervall)
  - Adress per rum och händelse (L5) och en länkadapter
- **Det som försvinner:**
  - Tidsreglaget och det stora årtalet (ersätts av 14 epoker plus en årsruta)
  - Menyn med dess 19 poster (Hjälp, Om, Integritet och Skicka förslag saknar hem; p6 designade dem inte)
  - Lager-panelen och de 8 förvalen; riken, religioner och krigsområden som egna lager
  - De 22 teman som lista (blir kapitel i rum); turerna; lektionerna och lärarverktygen
  - Platt karta, Gammal karta, Jämför två tider; de 12 bildlagren och händelsebilderna
  - Fritt drag, zoom och nyp på globen i prototypen
- **Löser av fas 2-kritikens 25 värsta:** nr 6 för många sätt att välja (ratten väljer rum, epok, händelse); nr 12 start med för många kontroller (33 blir 4 i p6; 5-6 med årsruta och Sök, GISSAT); nr 9 globen börjar tom (startbilden är mammutarna och pyramiden); nr 17 samtidighet (knappen Samtidigt och startbilden); nr 15 menyn (borta, men ersatt av ett hemlöst problem); nr 3 dialoger utan fokusfälla (nästan inga dialoger kvar); nr 19 scener ut ur provläget (3-6 d).
- **Löser av fas 1:** F-01 Gammal karta (borta); F-02 Hoppa till år (borta); F-16 och F-17 (dialogerna borta); F-05 temakort utan källa: rum utan egen källa, skulden kvarstår.
- **Löser inte:**
  - Nr 13 lärarmaterialet: faller helt
  - Nr 23 och 24 språk: prototypen är bara svenska
  - Nr 1 Tillbaka: bara med L5
  - Hårdvaran: 'spekulativ' (adv-p6); QR är en modell, och arkitekt och historiker är oense om huruvida riktig QR kräver ett nytt bibliotek
- **Risker:**
  - Bryter beslut 3 (ett tidsläge styr allt) i bokstaven; kräver beslutsfil och DasKrokodils ok (ark-p6).
  - Ratten är sämre än en lista för den som vet vad den söker: Hastings tog 9 vridsteg plus 2 tryck i f3-översikten (UPPMÄTT); Krig har 661 och Idéer 772 händelser.
  - Skärmläsare, tangentbord (Enter på Sök styr ratten), liggande och 320 px brister i p6 (adv-p6).
  - Rumsindelningen läcker (his-p6) och Samtidigt-regeln är egen (720 av 4 364 fönster krymper till mitten).
  - En fysisk glob visar inte 3D-figurer och animationer (ark-p6): scenerna lever bara på sidoskärmen.
- **Figurer och animationer:** Plats 1 på sidoskärmen: stilla 3D-figur och 'Spela ögonblick' (3-6 d, ark-p6; kräver beslut om en sjätte kontroll). Plats 2: Spela spelar scenerna. Plats 3 är inte designad. På en fysisk glob utan skärm följer de inte med.
- **Svar på huvudfrågan:** Tema (rum) är det enda valet av urval; Sök finns bara på skärmdubbeln, och tiden är grov epok plus en årsruta. 'Enda val' håller bara för den som inte söker och inte behöver ett visst år.
- **Lånade tal (inte kombinationens):** kontroller vid start: 4 (p6, UPPMÄTT i f3-översikten). Tryck: Hastings 2 tryck + 3 vridtag, samtidighet 0 från startbilden, tema 2 + håll in (p6, UPPMÄTT i f3-översikten). Laddvikt: 6,56 MB start (p6, f3-översikten; konceptets egen 6,9). Fri yta: 83 % (p6, konceptet).
- **Kostnad:** 32-48 d (GISSAT: p6 28-40 d enligt ark-p6 + scener 3-6 + årsruta 1-2).
- **Sämre än delarna?** Delvis. p6:s styrka var renheten: fyra kontroller. Årsruta, Sök och L5 gör att 'ett vred och två knappar' blir ett vred, två knappar, en sök och en årsruta. Och en framtida fysisk glob utan sidoskärm saknar både källa och figurer, så föremålet är sämre än sajten på precis det DasKrokodil bad om att få behålla.
- **Bildarket bör visa:** Rummet på 1280 px (glob, vred, sidoskärm med källrad) och apparatläget (?apparat=1) bredvid mobilvyn.
- **Beslut för DasKrokodil:** Bryta beslut 3 (tid) i bokstaven; Vad som händer med lärarläget, menyposterna och gamla länkar; Om fysisk glob är ett mål som styr designen; Rumsindelningen och namnen.

### C. Tidskriften med levande bilder

**Ett tema läses som ett nummer med kapitel och slut; Visste du?-uppslaget visar samtidigheten som parallella remsor och två scener; scener spelas på tryck i en ruta; en liten glob visar var.** Bas: p5-berattaren. Vildhet: medel till vild. Besökaren läser.

- **Idéer:** V1 Åtta kategoriteman som det första valet; V2 Sök som synlig toppknapp, ruta med fokus i fältet; V5 En mening om vad sajten är; S1 Samtidigt som hemvy, med flaggskeppet som startbild; S3 Samtidighetsremsor på en gemensam axel med markerat överlapp; S4 Samtidighet bara ur kuraterade fun facts, med relationens ...; K1 Källraden alltid synlig under texten, noll tryck; K2 'Källorna skiljer sig' och alla andra noter öppet på kortet; K7 Innehållsförvarning; L1 Läsvy; L3 Skena eller spår som riktig reglage; L5 Adress per vy och händelse, så att Tillbaka och delning ...; F1 Scenmotorn; F2 Samtidighetsscen; F3 Platsnål; F4 'Ingen scen ännu' i träfflistan; F5 Förbehållsrad och bildtext alltid synliga; reducerad ...; G1 Golvpaketet; K4 Källregistret i bitar, hämtat vid behov; U1 Ljust tryckt papper som läge.
- **Strukturval:** X2 ordning och kapitel är tiden; lat three.js bara när en scen spelas (ark-p4: +6-10 d); U1 ljust papper är ett ägarbeslut och kan väljas bort.
- **Tillagt mot basen:**
  - Åtta kategoriteman som nummer (p5 hade 22 handplockade och Hastings låg i inget)
  - Sök som tar årtal (p5: '1066' gav 0 träffar)
  - Samtidighetsremsor ur datans kuraterade fönster (S3), inte p5:s egen regel (76 % major, 45 % spann över 500 år, his-p4)
  - Scen på tryck (F1, F2) med lat 3D-visare
  - Innehållsförvarning som i appen och noter öppet (K7, K2)
- **Det som försvinner:**
  - Globen som kontrollyta (dra, zooma, markörer, bågar) och fri tid: årtalet i toppen blir en avläsning; Hoppa till år saknas
  - Tidsreglaget, uppspelningen, Lager-panelen, de 8 förvalen, de ~30 kategoriknapparna, menyn
  - Turer (blir kapitel), lektionerna, Platt karta, Gammal karta, Jämför två tider, bildlagren
  - Det mörka temat (om U1 väljs)
- **Löser av fas 2-kritikens 25 värsta:** nr 6 för många sätt att välja; nr 12 start (33 blir 4); nr 1 Tillbaka (varje vy har adress); nr 3 dialoger (nästan inga); nr 5 källor (en källrad under varje kort); nr 8 Sök (på omslaget); nr 16 sidan säger vad den är (omslaget); nr 17 samtidighet (uppslaget); nr 19 scener ut ur provläget.
- **Löser av fas 1:** F-01 Gammal karta (borta); F-02 Hoppa till år (borta); F-16 och F-17 (dialogerna borta); F-05 temaintroar utan källa: p5 visar dem inte; skulden kvarstår.
- **Löser inte:**
  - Nr 13 lärarmaterialet (lektioner 'hör inte hemma i en tidskrift')
  - Nr 23 och 24 språk (p5 är bara svenska)
  - Fri jämförelse av två tider och att dra i tiden
- **Risker:**
  - Ingen fri tid: 'skrollen är tiden' är falskt när kapitlen nollställer tiden (adv-p5); 69 % av händelserna nås bara via sök.
  - Cirka 42 skärmhöjder för 30 händelser; en remsa utan översikt (adv-p3).
  - Scenerna finns för 13,5 % av händelserna: de flesta kort saknar scen, så modulen syns sällan i läsvyn.
  - Ljust papper bryter det mörka observatorietemat (ägarbeslut).
  - Förintelsetemat: p5:s förvarning är svagare än appens, och samma händelser når läsaren via kategorin Krig utan varning (his-p4).
- **Figurer och animationer:** Plats 1 (kortet: 'Spela' öppnar en ruta med scenen), Plats 3 (uppslaget med två scener för kuraterade par), Plats 4 (globfrimärket blir den lätta Globen), Plats 5 (träffar märkta). 126 animationer och 58 figurer 'utan scen' i p5 som byggd; +6-10 d för att ge dem ett hem.
- **Svar på huvudfrågan:** Tema är det enda valet av urval OCH den enda vägen genom innehållet (ett nummer är ett tema), men Sök är en andra väg och Samtidigt en tredje. Tid och plats blir avläsningar.
- **Lånade tal (inte kombinationens):** kontroller vid start: 4 (p5, UPPMÄTT i f3-översikten). Tryck: Hastings 2 tryck + skrivning, samtidighet 1, tema 1 (p5, UPPMÄTT i f3-översikten; en scen lägger till 1). Laddvikt: 1,08 MB start, 9,09 MB värsta uppgiften (p5, f3-översikten). Fri yta: ej uppmätt för C.
- **Kostnad:** 38-58 d (GISSAT: p5 30-45 d enligt ark-p4 + lat 3D-visare 6-10 + remsor och ny temaindelning 2-3).
- **Sämre än delarna?** Delvis. p5 vann på att vara lätt (1,08 MB start, fyra kontroller, ett slut). Att lägga WebGL-scener och en 3D-nål i en läsvy gör den tyngre, och scenerna tillför lite i en lässida där 87 av 100 kort ändå saknar scen; i A:s faktaruta kostar samma scen mindre och syns på samma ställe som källan.
- **Bildarket bör visa:** Omslag (fyra kontroller), ett uppslag med två remsor och ett Visste du?-kort, och en scen i en ruta; en ljus och en mörk variant om U1 ska avgöras.
- **Beslut för DasKrokodil:** Ljust eller mörkt tema; Att tiden blir en avläsning och inte en axel; Lärarmaterialets hem; Provläge till standard för scener.

### D. Ögonblicket

**Sajten är ett ögonblick i taget: ett kuraterat samtidigt-ögonblick som en scen med två till fyra rutor, fem rader per världsdel under, en skena att gå vidare med, och ett tema som bestämmer genom vilka ögonblick skenan går.** Bas: p3-ingen-glob + p9-samtidighetsteatern. Vildhet: riktigt vild. Besökaren tittar.

- **Idéer:** S1 Samtidigt som hemvy, med flaggskeppet som startbild; S5 Ögonblickskort; S4 Samtidighet bara ur kuraterade fun facts, med relationens ...; S3 Samtidighetsremsor på en gemensam axel med markerat överlapp; F2 Samtidighetsscen; F3 Platsnål; F5 Förbehållsrad och bildtext alltid synliga; reducerad ...; K1 Källraden alltid synlig under texten, noll tryck; K2 'Källorna skiljer sig' och alla andra noter öppet på kortet; K6 Osäkerhetsremsa; K7 Innehållsförvarning; L3 Skena eller spår som riktig reglage; L2 Spela tema med synligt slut, läsfartstakt och paus; startar ...; V1 Åtta kategoriteman som det första valet; V2 Sök som synlig toppknapp, ruta med fokus i fältet; L5 Adress per vy och händelse, så att Tillbaka och delning ...; G1 Golvpaketet; K4 Källregistret i bitar, hämtat vid behov.
- **Strukturval:** X2 skenan är ordningen; en liten stödglob (84 px) i stället för huvudglob; S7 Lyssna är valfritt och ohört.
- **Tillagt mot basen:**
  - Ögonblickets årtal ur formatEventTime, aldrig ur show-fönstret (his-p2 blockerar, his-p8 P1)
  - Bara kuraterade par: ingen temaregissör (his-p8 P2)
  - Världsdelsrader ur ett granskat dataunderlag (his-p2)
  - Scen eller plats i varje ruta, märkt 'ingen scen ännu' i stället för tom
- **Det som försvinner:**
  - Globen som huvudvy, fri tid och Hoppa till år (Sök tar 'Hela världen år N')
  - Tidslinjen med cirka 4 000 markörer, tidsreglagen, uppspelningen
  - Lager, förval, riken som områden, religioner, bildlager, Platt karta, Gammal karta, Jämför två tider
  - Menyn (p9:s 'Mer' är inte designad), lektioner, de 22 teman som lista
- **Löser av fas 2-kritikens 25 värsta:** nr 17 samtidighet (ÄR produkten); nr 6 för många sätt att välja; nr 12 start (33 blir 5); nr 16 sidan säger vad den är (startbilden); nr 19 scener ut ur provläget (de är produkten); nr 5 källor (källark per ruta); nr 9 globen börjar tom.
- **Löser av fas 1:** F-01 Gammal karta (borta); F-02 Hoppa till år (borta); F-05 temaintroar (inga i p3: 'ingen temaintro utan källa').
- **Löser inte:**
  - Nr 8 Sök och Hastings: p3:s mekaniska urval tappar Hastings och hela krigsgenren; sök hittar inte 'pyramiderna'
  - Nr 2 och nr 18: vid 200 % zoom lämnar rutorna 6 px scen och liggande ger 70 px höga rutor (adv-p9)
  - Nr 13 lärarmaterialet, nr 23 och 24 språk (bara svenska i båda)
- **Risker:**
  - Konstruerade årtal: 33 av 57 samtidighetskort i p3 visade mitten av ett visningsintervall som år (his-p2 blockerar); p9 visade ett visningsfönster som scenens klocka (his-p8).
  - 2-4 WebGL-renderare på en telefon är 'störst risk i hela uppsättningen' (ark-p8); ingen bildfrekvens bedömd av någon (programvaru-GL).
  - Scen finns för 13,5 % av händelserna: de flesta ögonblick har ingen, och his-p8 P6 säger att en ruta utan scen inte ska vara huvudbilden om ett samband påstås.
  - Regionregeln, urvalet och fönsterregeln är egna ogranskade regler på just det känsligaste, samtidigheten.
  - Produkten byter namn och idé: tid och plats blir rader.
- **Figurer och animationer:** Plats 3 är kärnan (två till fyra rutor med scen eller platskarta), Plats 4 (stödglob 84 px), Plats 1 (källark per ruta), Plats 2 (Spela tema = nästa ögonblick, aldrig automatiskt). Det enda konceptet där scenmodulen är produkten och inte ett tillägg.
- **Svar på huvudfrågan:** Tema väljer vilka ögonblick skenan går genom (urval), men ögonblicket är det som visas och Sök är en andra väg. 'Ett tema som enda val' är inte prövat: Hastings nås bara via sök.
- **Lånade tal (inte kombinationens):** kontroller vid start: 5 (p9, UPPMÄTT i f4-rapporten och konceptet; p3 har 4). Tryck: p3: Hastings 3, samtidighet 2, tema 2; p9: Hastings 3, samtidighet 1 (0 för att se), tema 4 (UPPMÄTT av respektive koncept och f3-översikten). Laddvikt: p3 5,86 MB start (f3-översikten); p9 11,5 MB mobil och 16,4 MB dator (konceptet). Fri yta: p9: rutorna 69,1 % av 400x800 (konceptet).
- **Kostnad:** 55-80 d (GISSAT: p3 26-38 d som ersättning och p9 37-53 d enligt ark-p2 och ark-p8, minus ungefär 8-12 d överlapp i scenindex, region och språk).
- **Sämre än delarna?** Ja, i ett avseende. p3 hade bäst källredovisning (4/5) och p9 sämst (2/5). Kombinationen ärver p9:s renderrisk och p3:s urvalsproblem och lägger egna regler för region, fönster och par på det känsligaste. Idén att samtidighet är enheten är bättre än den produkt som blir av den; i A bär samma idé S1, S2 och en scenruta utan att tiden och globen går förlorade.
- **Bildarket bör visa:** Det kuraterade ögonblicket (mammut och pyramid) som två rutor plus fem världsdelsrader, och samma ögonblick vid 200 % zoom och liggande, eftersom det är där p9 föll.
- **Beslut för DasKrokodil:** Att tiden och globen tonas ner; Källpolicy för samtidighet (S4) och för 'cirka' i diagrammet; Region ur ett granskat underlag (geograf); Lärarläge, språk och 'Mer'-sidan.

### E. Gissa först, sedan se

**Jorden ligger i dimma; varje tema är en bana där man gissar årtal och hur säker man är, och efter facit ser man scenen, källorna och samtidigheten; 'Läs hela banan' är ett lugnt alternativ för den som inte vill gissa.** Bas: p4-allt-ar-spel (med three.js-klotet, inte prototypens 2D-glob). Vildhet: vild. Besökaren gissar.

- **Idéer:** V1 Åtta kategoriteman som det första valet; V2 Sök som synlig toppknapp, ruta med fokus i fältet; V4 Ett dagligt ögonblick som förslag på startskärmen; T1 'Hur säker är du?' och kalibreringstabell som tillägg i ...; T2 Dimman som frivillig framstegsbild; K1 Källraden alltid synlig under texten, noll tryck; K2 'Källorna skiljer sig' och alla andra noter öppet på kortet; K5 Ärlig etikett för 'två källor' och Wikidata-länk via Q-id; K6 Osäkerhetsremsa; K7 Innehållsförvarning; L1 Läsvy; F1 Scenmotorn; F2 Samtidighetsscen; S4 Samtidighet bara ur kuraterade fun facts, med relationens ...; G1 Golvpaketet; L5 Adress per vy och händelse, så att Tillbaka och delning ...; K4 Källregistret i bitar, hämtat vid behov.
- **Strukturval:** X3 three.js-klot (ark-p4); X2 ingen fri tid; spärr på händelsenivå: inga poäng på tragedier (his-p4).
- **Tillagt mot basen:**
  - Händelsenivå-spärr i data (contentWarning och tragedy) i stället för p4:s handlistade tema-spärr (his-p4 blockerar; ark-p4)
  - 'Osäker' ur edtf, precision och note i stället för p4:s egen motor
  - Scen efter facit, aldrig före (ark-p4: texterna avslöjar år)
  - Samtidigt!-block bara med kuraterade par (S4) och avståndskrav
  - Läs hela banan med globen kvar och navigering (adv-p4)
- **Det som försvinner:**
  - Tidsreglaget, årtalet i sidhuvudet, uppspelningen och Hoppa till år: 'dra i tiden och se' finns inte längre
  - Lager-panelen, de 8 förvalen, de elva Sök-flikarna, menyn, Platt karta, Gammal karta, Jämför två tider
  - Quiz, Dagens fråga, Gissa först och Samtidighetsjakten som skilda ytor (blir spelet)
  - Visste du?-romberna (samtidigheten flyttar till 'Samtidigt!' och till facit)
- **Löser av fas 2-kritikens 25 värsta:** nr 6 för många sätt att välja; nr 12 start (33 blir 5); nr 8 Sök (sökfält på startskärmen); nr 5 källor (en källdialog); nr 17 samtidighet (Samtidigt!-knappen); nr 19 scener ut ur provläget (som belöning); nr 1 Tillbaka (historik-shim, om den görs som stack); nr 10 uppspelningen (finns inte längre).
- **Löser av fas 1:** F-01 Gammal karta (borta); F-02 Hoppa till år (borta); F-16 och F-17 (en dialog med fokusfälla); F-05 temaintroar utan källa: p4 visar dem utan källa (adv-p4 brott 3).
- **Löser inte:**
  - Dra-i-tiden-gesten: borta, och den är den största förlusten (p4 slaktlista 1)
  - Nr 13 lärarmaterialet; nr 23 och 24 språk (bara svenska)
  - Banlistan är fortfarande 37 poster bredvid sök, dagens bana och Samtidigt! (adv-p4)
- **Risker:**
  - Spelet byter produkt från utforskande till frågesport; 56 av 126 animationer är tragedy, och poäng på krig, folkmord och epidemier är en tonfråga för DasKrokodil (ark-p4).
  - Spelreglerna är nya antaganden utan speltest; 'ödmjukhet belönas' är inte prövat på någon besökare.
  - p4:s egen 'osäker'-motor var fel (142 säkra perioder stämplades osäkra; his-p4): måste byggas om.
  - p4:s 2D-per-pixel-glob får inte skeppas (bryter beslut 4, bildfrekvens okänd på telefon).
  - Förintelsetemat och 16 andra händelser kunde dras som poängkort: spärren måste sitta på händelsen.
- **Figurer och animationer:** Plats 6 (facit: scenen efter svaret, 3-5 d adapter enligt ark-p4), Plats 3 (Samtidigt!-blocket med två scener och en streckad båge på klotet), Plats 1 (kortet). Tragedy-animationer visas efter svaret utan poäng.
- **Svar på huvudfrågan:** Tema (bana) är det enda valet av urval, men sök, dagens bana, Samtidigt! och en lista med 37 banor finns bredvid: konceptet visar 'ett tema i taget' som en lista, inte som ett enda val.
- **Lånade tal (inte kombinationens):** kontroller vid start: 5 (p4, UPPMÄTT i f3-översikten). Tryck: Hastings 3, samtidighet 2 (konceptet 3), tema 3 (p4, UPPMÄTT i f3-översikten). Laddvikt: 2,60 MB start, 8,12 MB värsta uppgiften (p4, f3-översikten; per-pixel-glob utan three.js, så siffran gäller inte E). Fri yta: ej uppmätt för E.
- **Kostnad:** 36-55 d (GISSAT: p4 34-50 d enligt ark-p4, varav figurerna 3-5 d, + händelsespärr, avståndskrav och 'osäker' ur edtf 2-5).
- **Sämre än delarna?** Ja. Det är den kombination där helheten har mest att förlora mot delarna: osäkerhetsremsan, 'läs hela banan', Samtidigt!-blocket och scenen efter facit är bättre som delar i A än som en spelram, och spelramen tar bort 'dra i tiden' och inför poängregler som historikern redan blockerade. Det som skulle behållas är T1 som tillägg i det befintliga spelet Gissa först (adv-p4).
- **Bildarket bör visa:** Banlistan, en gissning med säkerhetsval, facit med osäkerhetsremsa och scen, och dimman över globen efter en omgång.
- **Beslut för DasKrokodil:** Poäng, ton och spärr på tragedier; Att dra-i-tiden tas bort som huvudsak; Spelreglerna (Opus); Om quiz och lärarmaterial ska leva som egna ytor.

### Beslut som gäller flera kombinationer

- Indelningen och ordet för de åtta temana (visningsgruppering, inte kategoriändring) och historikerns granskning av namnen: gäller A, B, C, D, E.
- Provläge till standard för 126 animationer och 464 stilla figurer, med historikerbatch (56 tragedy; 7 minnen förblir utan figur): gäller A, C, D, E och B på sidoskärmen.
- Om autoplay får finnas (beslutet 2026-12-24 punkt 4 säger nej): ingen kombination här kräver det; L2 (Spela tema) är byggd utan autostart.
- Källpolicy för härledd samtidighet (S4): alla kombinationer förutsätter bara kuraterade par.
- Lärarmaterialets och turernas hem: A ger en ingång, B, C, D och E förlorar dem.
- Gamla länkar och utskrivna QR-koder: alla kombinationer kräver en länkadapter (L5).

## 5. Ej provat och gränser

- Ingen kombination är byggd, ritad eller mätt. Alla kombinationer är papper.
- Ingen webbläsare: kombinatören har inte sett eller kört någon prototyp. Allt 'provat utan fel', alla tryck, kontroller och MB är lånade.
- Bildfrekvens (programvaru-GL), riktig telefon, skärmläsare, andra webbläsare, användare och en riktig fysisk glob: ej provat av någon i underlaget.
- Dagar är GISSAT och summerade ur arkitekternas delposter; ingen arkitekt har räknat någon kombination som helhet.
- Kombinationernas inbördes passform (t.ex. S3 och F2 i samma bild på 400 px) är inte provad: matrisen är en bedömning.
- Ingen historiker har granskat någon kombination; temaindelningen, samtidighetsurvalet och regionregeln är ogranskade överallt.
- Arkitekt och historiker är oense om QR (js/ui/qr.js finns enligt ark-p6; riktig QR kräver ett bibliotek enligt his-p6): kombinatören har inte kontrollerat koden.
- Kombinatören har inte öppnat någon extern källsida och påstår inga historiska fakta; faktapåståenden i rapporten är de som advokaterna, arkitekterna och historikerna redan gjort.

## Filer

- `(arbetsmapp fas 4, ej incheckad) kombination.json` (samma innehåll som detta dokument, strukturerat)
- `(arbetsmapp fas 4, ej incheckad) kombination.md` (detta)
- `(arbetsmapp fas 4, ej incheckad) kombination-uppmatning.json` (kombinatörens räkning ur datan)
- `(arbetsmapp fas 4, ej incheckad) kombinator-skript/` (rakna_scener.py, data_*.py, bygg.py)
