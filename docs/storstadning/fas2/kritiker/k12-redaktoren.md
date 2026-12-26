# k12-redaktoren: Redaktören, varje synligt ord

Del av Storstädningen (#4572), fas 2. Inget i repot är ändrat. Alla siffror är svenska ord om inget annat anges. Art: uppmätt (siffra/logg), sett (bild/kod), gissat.

## Helhetsutslag

Textmängden är inte svår men dubblerad och spridd. Det är inte tungt att läsa (LIX 30 i gränssnittet, 42 i händelser), startskärmen har bara cirka 35 ord, och Visste du?-korten är 29 ord. Bristen är upprepning och död vikt: 19 procent av UI-texten (2 629 av 13 785 ord) är provlägen som är av i produktion, statusen förklaras fyra gånger i en faktaruta, tre myttexter överlappar, bruksanvisningen står i 21 lektioner, och 61 procent av händelsetexten ligger i mening 2-3. Före/efter (sv-ord): UI 13 785 till cirka 9 100 med bara textändringar (minus 34 procent) och cirka 6 300 om provlägen, måne/arter/släkt/quiz, Jordens tidsreglage och lektionsmaterialet också tas bort (minus 55 procent, funktionsbeslut). Händelsekort: standardtext 190 037 till 73 700 ord med första meningen först (minus 61 procent, ingen datändring). Anteckningar 81 548 till cirka 59 500 (minus 27). Tursteg 17 154 till 11 600 (minus 32). Riksanteckningar 45 619 till 29 200 (minus 36). Att halvera går alltså för händelsekort och för UI med funktionsbeslut; med bara omskrivning landar det på 27 till 36 procent. Efter-siffror är antaganden (gissat) på uppmätta grundtal. Inga fakta eller källkrav ändras, och allt som kortas måste följas i fyra språk till (sammanfattningarna är 1 094 245 ord över fem språk).

## Fynd (värst först)

### k12-redaktoren-001 [allvar 1, uppmätt] Faktarutan förklarar och upprepar granskningsstatusen upp till fyra gånger, och blocket med stödtext är längre än själva händelsetexten
- Område: Faktaruta (Om uppgifterna)
- Vad: Raden "Källor och osäkerhet" (panel.js:1987) innehåller: rubriken med antal källor och status ("Händelsen: två källor stämmer"), raden "Källa:" med länkar, blocket "Hur vet vi det här?" med fyra frågor (Vem säger det? = samma länkar igen; Hur vet vi? = statusen igen; Finns det fler källor? = antalet står redan i rubriken; Är källorna överens? = noten ovan), statusmärket (samma status en tredje gång) med i-knapp och meningen "Kontrollen gäller källorna, inte om historien är säker." Mätt på UI-strängarna blir stödtexten cirka 62 ord per händelse, mot händelsens egen sammanfattning på 43,5 ord i snitt (median 43). I bilden syns statusen två gånger på samma skärm. Samma förklaring finns dessutom i review.help.*, review.subjectHelp.* (8 varianter), sourcesSummary.* och sources.policy2-3: 20 UI-strängar, 246 ord, förklarar statusnivåerna. Källpolicyn kräver att status och källor syns, inte att de förklaras fyra gånger.
- Förslag: Behåll: statusmärket (ett), källlänkarna (en rad) och noten när källorna skiljer sig. Ta bort blocket "Hur vet vi det här?" (how.q.* och how.agree/more/level, 12 nycklar), meningen review.explain, rubrikens upprepning av status och review.subjectHelp.* (8 varianter). Låt i-knappen öppna den enda förklaringen (sourcesSummary) i stället för att varje faktaruta bär den. Sparar cirka 45 ord per faktaruta och cirka 150 UI-ord, gånger fem språk. Källkrav och status är oförändrade. Länken till turen "Hur vet vi det här?" kan ligga kvar som en knapp.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-detalj-kallor.png, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m14.txt, arbetskopia av main 0aeb1e00/js/ui/panel.js:610-642, arbetskopia av main 0aeb1e00/js/ui/panel.js:1987-2000

### k12-redaktoren-002 [allvar 1, uppmätt] 19 procent av gränssnittstexten (2 629 ord, 458 nycklar) hör till provlägen som är avstängda i produktion
- Område: Gränssnittstexter (data/ui/*.json)
- Vad: prova.* (187 nycklar, 874 ord), resa.* (218 nycklar, 1 148 ord, spelet spel.html), animation.* (46 nycklar, 566 ord) och mapPrototype.* (7 nycklar, 41 ord) används bara av provlägen. js/prova-bygge.js sätter PROVLAGE = false i källträdet och produktionsbygget, och main.js:1102 skickar bara ?prova=resa till spelet. Texterna ligger ändå i alla fem språkfilerna och översätts (2 629 ord i sv, 13 145 ord över fem språk). Dessutom: moments.json har 126 bildtexter på 8 089 ord (64 ord i snitt, störst 101) som enligt grep bara js/animationer.js:303 läser, alltså också provläge (gissat att ingen annan väg läser dem).
- Förslag: Flytta texterna till en egen dev-fil (eller ta bort dem med provlägena om de inte ska fram) så att de inte översätts och inte räknas som innehåll. Sparar 2 629 ord per språk, 13 145 ord över alla fem. Ingen text som en besökare ser i produktion försvinner.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m24.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-ui-grupper.json, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m6.txt, arbetskopia av main 0aeb1e00/js/prova-bygge.js:3, arbetskopia av main 0aeb1e00/js/main.js:1102

### k12-redaktoren-003 [allvar 2, uppmätt] Händelsetexten visas i sin helhet, men 61 procent av den ligger i mening 2 och 3
- Område: Händelsekort (summary i data/handelser)
- Vad: 4 366 händelser, 190 037 ord, 43,5 ord i snitt (median 43, 538 över 55 ord, 129 över 70). Varje sammanfattning har 3,07 meningar; första meningen är 16,9 ord och resten 26,6 ord, alltså 61 procent. Första meningen är inget omskrivet titelstoff (57 procent av titelns ord finns i den) utan bär oftast vad, när och var. 85 procent av sammanfattningarna (3 031 av 3 572 med år efter 0) upprepar startåret som redan står i rubrikraden. Översättningen gör texten till 1 094 245 ord över fem språk bara för sammanfattningarna.
- Förslag: Visa första meningen och en knapp "Mer" som fäller ut resten. Standardtexten går då från 190 037 till cirka 73 700 ord (minus 61 procent) utan att en enda uppgift i data ändras, och ingen översättning behöver göras om. Risk (gissat): vissa uppgifter som källpolicyn vill ha synliga (till exempel "cirka") ligger i mening 2-3; kontrollera på ett urval innan.
- Tar bort två (om förslaget lägger till något): Raden detail.metre och detail.deepAges/deepAgesMore i faktarutan; Raden detail.yearsAgo (28 ord) som förklarar år sedan mot f.Kr.
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m3.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m13.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m21.txt

### k12-redaktoren-004 [allvar 2, uppmätt] Anteckningarna under händelser är 81 548 ord, varav 20 procent ligger över 40 ord per anteckning
- Område: Händelseanteckningar (note i data/handelser)
- Vad: 2 038 anteckningar (47 procent av händelserna), 40 ord i snitt. 285 är över 60 ord och rymmer 23 117 ord; 43 är över 100 ord (5 532 ord), störst 205. Rubriken "Källorna skiljer sig" står på 813 anteckningar (959 av typen disagreement) och är en fast text i datan. Typerna single-source och sources (162 anteckningar, 6 366 ord) säger i hög grad det som granskningsstatusen redan säger ("bara en källa", "inte jämförd med en andra"); 69 anteckningar (2 753 ord) har just formuleringen "har inte kunnat jämföras med en andra källa". Fackorden kalibrerade (122 träffar i 102 anteckningar), före nutid/BP (135 i 92), radiokol (85 i 76) och källnamnen Wikidata (591 träffar i 527) och Wikipedia (1 422 i 1 102) tar plats i de flesta.
- Förslag: Behåll varje oenighet mellan källor (källpolicy 4), men skriv dem i fast form: "Källorna skiljer sig: A anger X, B anger Y." högst 40 ord, resten på källsidan. Ta bort anteckningar som bara säger att en andra källa saknas (statusen gör det). Räknat: tak 40 ord sparar 16 460 ord, bortfall av de 162 statusanteckningarna 6 366 ord, minus cirka 800 ord för nya korta former: från 81 548 till cirka 59 500 (minus 27 procent). Kostnad: 2 038 anteckningar att skriva om och 8 152 översättningar; fakta får inte ändras, så detta är ett stort redaktionellt jobb.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m13.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m19.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m4.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m5.txt

### k12-redaktoren-005 [allvar 2, uppmätt] Tursteg är i snitt 55 ord och 108 av 312 är över 60 ord; "Hur föll X"-turerna ligger på 90-110 ord per steg
- Område: Turer (data/turer)
- Vad: 33 turer, 312 steg, 17 154 ord i stegtexterna (35 604 ord i turfilerna totalt). Median 49 ord, mest 129 (ming-fall, torka-1627). 108 steg över 60 ord och 46 över 80. Fall-turerna (ming-fall 110,5 ord per steg, mongolvaldet 105,9, mogulriket 99,4, abbasidkalifatet 90,0, osmanska 72,5) och "Det här har du hört" (112,5) är längst. Ord över 40 per steg: 5 516, 32 procent. I 212 steg står årtalet sist i rubriken och i 130 av dem upprepas samma år i texten. Det som visas under ett kort på 400 px blir cirka 14 rader vid 8 ord per rad (gissat radantal).
- Förslag: Tak på 40 ord per steg, överskjutande text till en fällbar rad "Mer". Stegtexterna går från 17 154 till cirka 11 600 ord (minus 32 procent). Skriv inte om fakta: dela hellre ett långt steg i två eller flytta detaljer till händelsens egen faktaruta, som turen redan länkar till ("Läs om händelsen"). Ta bort årtalet ur rubriken där texten har det.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m8.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-turer-rader.json, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m19.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-turer.png

### k12-redaktoren-006 [allvar 2, uppmätt] Lektionerna är 10 116 ord (28 procent av all turtext) och upprepar samma bruksanvisning 21 gånger
- Område: Lektioner (lesson i data/turer, teacher.* i data/ui)
- Vad: 21 av 33 turer har en lektion. Lärartexten är 4 787 ord, och 976 av dem (20 procent) är verktygsmeningar som återkommer i alla: "Öppna För lärare, välj Starta som lektion och välj turen…" (21 av 21), "Visa turen med knappen Presentationsläge eller låt eleverna gå igenom den två och två" (17), "Förslag på tid: 5 minuter start, 20 minuter tur…" (19). Facit (exitAnswer) 1 064 ord, curriculum 830 ord med 36 rader men bara 26 unika, glossary 1 481 ord. Läraridan i gränssnittet (teacher.*, lesson.*, print.*, posterA.*, poster.*) är 155 nycklar och 1 977 ord, 14 procent av UI-texten, och förklarar många av samma knappar. Sedda LIX-värden: lärartext 35,8, det vill säga lättläst; problemet är mängd och upprepning, inte svårighet.
- Förslag: A (textredigering): flytta bruksanvisningen till en enda UI-nyckel (sparar cirka 976 ord per språk), dela curriculum-rader, korta ned UI-delen med cirka 30 procent (593 ord). B (funktionsbeslut för DasKrokodil): behåll tre fyra lektioner och ta bort utskriftsbladen; då faller ytterligare cirka 1 400 UI-ord och mer än 6 000 ord i turfilerna.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m9.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m10.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m11.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m24.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m22.txt

### k12-redaktoren-007 [allvar 2, uppmätt] Samma myter berättas på tre ställen: två turer, faktarutan och quizet
- Område: Turer och missuppfattningar
- Vad: Alla 12 stegen i turerna "Hur vet vi det här? Sex saker många tror" (548 ord) och "Det här har du hört. Stämmer det?" (860 ord) motsvarar var sin post i missuppfattningar.json (12 av 20 poster, 2 640 ord) som visas i händelsens faktaruta under "Vanlig missuppfattning". Dessutom har quiz.* en myth-variant (quiz.mythTrue). Turens titel "Hur vet vi det här?" är samma ord som rubriken på blocket i faktarutan (how.title), så två olika saker heter likadant. De tre turerna om källkritik (hur-vet-vi-det-har, det-har-har-du-hort, vad-vet-vi-egentligen) är 2 197 ord.
- Förslag: Välj en kanal för mytfakta. Behåll faktarutans "Vanlig missuppfattning" (den finns där besökaren redan är) och slå ihop de två myttexterna till en kort tur, eller ta bort dem: minus cirka 1 400 ord per språk. Byt namn på den ena "Hur vet vi det här?".
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m8.txt, (arbetsmapp, ej incheckad) skript-k12-redaktoren/m8.py

### k12-redaktoren-008 [allvar 3, sett] Hjälpdialogen och tecken-förklaringen beskriver samma symboler två gånger, och hjälpen har 11 avsnitt varav 8 är hopfällda
- Område: Hjälp (help.*) och Tecken (legend.*)
- Vad: help.* är 41 nycklar och 460 ord, legend.* 688 ord, marks.* 56 ord (tillsammans 1 204 ord, 8,7 procent). help.m5 ("Klunga: siffran är antalet händelser…") och legend.symbols.cluster är samma mening (likhet 0,71), help.s6t och legend.symbols.faded likaså (0,52), help.m4 och legend.symbols.arc, help.m1 och legend.symbols.medal. I bilden är tre steg öppna och åtta avsnitt hopfällda; steg 3 heter "Följ en berättelse" men handlar om krig, riken och religioner, medan berättelserna heter Turer.
- Förslag: En enda plats för symbolerna (Tecken) och hjälpen med tre steg och en länk dit. Omskrivning av 15 av de längsta hjälpsträngarna ger 440 till 294 ord (minus 33 procent, se omskrivningar.json): till exempel help.s5t 39 till 24 ord, help.s4t 32 till 17, restart.title 23 till 13. Ihopslagning och omskrivning ger cirka 420 ord (35 procent).
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-hjalp.png, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m20.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m15.txt

### k12-redaktoren-009 [allvar 3, uppmätt] Samma sak har flera namn: Visste du?, fun fact, tidsintervall, tidsfönster, resa, tur, linje, berättelse
- Område: Terminologi i gränssnittet
- Vad: Uppmätt i sv.json (antal strängar): "Visste du?" 21 men "fun fact" 4 (sources.group.events heter "Händelser och fun facts", sources.funfact "Fun fact: {text}", sources.policy6); tidsintervall 9, tidsspann 2, tidsfönster 1, tidsperiod 1 för samma tidsspann, plus Samtidigt/Just nu; kartsymboler heter medalj (8), markör (15), prick (11), klunga (3), kamé (1), symbol (13); en färd längs en linje heter resa (15 + 16 + 6), linje (25), väg (8), färd (9) och tur heter tur (10 + 21 + 2); i sökrutan och i tecken-raden i tidsraden står "resa" ("Tecken ● händelse ◆ Visste du? ▌resa") för det som lagret heter "Linjer" och Tidsresenären också "resa". Val av vad som visas heter förval, tema, lager, vy och läge (6, 30, 21, 8, 1). "Berättelse" används både för krig, riken och turer. Detta kostar läsaren: man måste lära sig fem ord för tre saker.
- Förslag: En ordlista med ett ord per begrepp i docs/ordlista-oversattning.md och en genomsökning: Visste du?, Tidsintervall, Linje (karta) mot Tur (guidad), Lager, Tema. Ändrar bara ord, ingen funktion; översättningarna följer samma byten.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m15.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m7.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m1.txt

### k12-redaktoren-010 [allvar 3, uppmätt] Tidsintervall, tidsfönster, Samtidigt och Just nu har 62 nycklar och 427 ord med flera formuleringar av samma "x år före och y år efter"
- Område: Tid: fönster, intervall, Just nu
- Vad: Nycklarna range.*, justnu.*, time.window*, time.within*, time.follow*, focus.window* och panel.earlier/later/inside: 62 nycklar, 427 ord. Närlika par: focus.windowAsym och time.withinYearsAsym (likhet 0,75), time.windowYearsAsym (0,56), justnu.windowPlaceMap och time.followPlaceMap (0,78), compare.blocked.mode och range.blocked (0,53). Fas 0 räknar fyra vägar att välja vad som visas (22 lager, 8 förval, 22 teman, 33 turer) och fyra namn på tidsavsnitt.
- Förslag: En formulering per begrepp och en förklaring: 427 till cirka 255 ord (minus 40 procent, gissat). Slå ihop Just nu och Tidsintervall till ett namn.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m24.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m20.txt

### k12-redaktoren-011 [allvar 3, uppmätt] Temaintron: 22 intron på 1 320 ord, 15 börjar med samma förbehåll, och förbehållet står också i UI
- Område: Teman (data/teman.json)
- Vad: Snitt 60 ord, spann 40 till 110 (mat 110, transport-kommunikation 103, himlen 97, tre till är över 69). 9 intron börjar med "Ett handplockat urval, inte en heltäckande lista, av", 3 med "Ett urval, inte en heltäckande lista" och 3 med "Ett urval av"; 6 har dessutom "Följ dem i tidsordning och se …". Samma förbehåll finns i focus.note.themes och sources.urval.p1 och p4.
- Förslag: Förbehållet "urval, inte komplett" en gång i UI (theme.aboutButton) och intron på högst 40 ord: sparar 440 ord (minus 33 procent). Källor och förbehåll om osäkra årtal ligger kvar i temats egen faktaruta.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m12.txt

### k12-redaktoren-012 [allvar 3, uppmätt] Rikenas kartanteckningar är 45 619 ord (879 anteckningar), 282 är över 60 ord och förbehållet upprepas i hundratals
- Område: Riken (data/empires/index.json, mapNote)
- Vad: 879 mapNote-anteckningar, 33 ord i median, störst 466 (Baekje 149, Tidigare Shu 91). "Gränsen är Cliopatrias uppskattning." finns i 245 anteckningar, "Gränserna är Cliopatrias uppskattning och inga kända statsgränser" i 90, "Gränsen är forskarnas modellerade utbredning" i 28: sammanlagt 1 866 ord i förbehållsmeningar. Gränskällan står redan i UI (facts.mapNote: "Gränserna på kartan kommer från {source} (kartdata {span})"). Anteckningarna visas under raden Om kartan och mäter 40,5 i LIX, alltså inte svårt.
- Förslag: Ta bort de generiska förbehållsmeningarna (1 866 ord, inga fakta) och skriv bara det som avviker per rike ("kartan börjar 364 år senare än källorna"). Tak 60 ord ger 15 584 ord mindre. Från 45 619 till cirka 29 200 (minus 36 procent). Skillnader mellan källorna behålls, men som kort jämförelse.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m17.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m18.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m22.txt

### k12-redaktoren-013 [allvar 3, uppmätt] Integritet och förslag säger samma sak på 5 ställen (942 ord)
- Område: Integritet, förslag, glöm (privacy.*, feedback.*, forget.*, about.*)
- Vad: 104 nycklar, 942 ord. "Sparas bara i webbläsaren" finns i 4 strängar (about.saved.text, forget.note, feedback.about.email, privacy.easy.2) plus privacy.stored.text; "privat" ärende hos GitHub i 6 (feedback.privacy, privacy, about.where 56 ord, privacy.form.text 67 ord, privacy.easy.4, feedback.about.email); Cloudflare och IP-adress i 4 (feedback.about.where, privacy.calls.text, privacy.form.text, privacy.easy.3). Facktermer som läsaren måste klara: Cloudflare, Turnstile, localStorage, sessionStorage, issue, repo.
- Förslag: Ingen minskning av vad som sägs om personuppgifter (golv), men en enda sida (privacy) och en rad i formuläret som länkar dit i stället för tre egna stycken: sparar cirka 280 ord (30 procent, gissat). Byt facktermerna mot "i din webbläsare" och "ett ärende hos GitHub" där det går, och låt de exakta namnen stå kvar på sidan.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m7.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m14.txt

### k12-redaktoren-014 [allvar 4, uppmätt] Lästalet är inget problem: det är mängden och upprepningen som ska bort, inte svåra ord
- Område: Läsbarhet (alla textslag)
- Vad: LIX uppmätt: händelsesammanfattning 42,4 (8 procent av texterna över 55), anteckningar 41,8 (10 procent), tursteg 41,5, funfacts 41,2, temaintron 40,7, rikesanteckningar 40,5, lärartext 35,8, takeaways 32,4, gränssnittets långa strängar 30,3. Bara 3 UI-meningar är över 28 ord (teacher.prehist.p1 36, legend.spreadCoastModel 30, privacy.form.text 29). Visste du?-korten är magra: 106 kort, 28,8 ord i snitt, störst 49, 11 över 40 ord. Startskärmen på mobil är text-lätt: cirka 35 textord. Redaktörens slutsats: korta inte ned meningar, ta bort upprepningar och flytta det sekundära bakom "Mer".
- Förslag: Inget förslag om språket i sig. Låt varje mening vara kvar och styr mängden med fällning och borttagning av upprepningar.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m22.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-start.png, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m7.txt

### k12-redaktoren-015 [allvar 4, uppmätt] 53 gränssnittsnycklar (322 ord) har ingen träff i koden
- Område: Gränssnittstexter (död text)
- Vad: Skript m6 matchar varje nyckel i sv.json mot bokstavliga strängar i js/, index.html och datafiler samt mot dynamiska prefix. 1 733 har exakt träff, 364 träffas av ett dynamiskt prefix, 53 inte (13 search.*, 9 time.* som millionYears och ma.ago, 7 mapPrototype.*, 7 space.*, 5 klot.*, 4 layers.coverage*). Några kan vara pluralformer (.one/.other) som kod bygger; grep på search.*, mapPrototype., story.why, theme.scope.start och place.todayEmpires gav 0 träffar. 41 av orden ligger redan i provlägesgruppen.
- Förslag: Kontrollera de 53 en och en och ta bort de som är döda (cirka 280 ord per språk, utanför provlägena). Kostnad liten; det är bara städning.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m6.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-dead-keys.json

### k12-redaktoren-016 [allvar 5, uppmätt] Skärmläsartexterna på startskärmen är långa och motsäger bilden
- Område: Tillgänglighet och text (aria-label vid start)
- Vad: De 33 kontrollerna på mobilens startskärm har 161 ord i sina etiketter. Samtidigt-knappen lyder "Samtidigt, Här visas vad som pågick samtidigt, men Händelser är avstängda, så listan är tom." (15 ord) och Visste du?-kortet "Visste du?-kortet, stängt. Tryck för att visa mer, eller använd pil upp och ner." (14 ord). De tolv klungknapparna på tidslinjen lyder "4 × Visste du? · 2651 f.Kr.–2381 f.Kr." Det är en knapp som förklarar att den leder till en tom lista.
- Förslag: Korta etiketten på Samtidigt till "Samtidigt, listan är tom: Händelser är av" och Visste du?-kortet till "Visste du?, stängt" med hjälptexten i aria-description. Sparar cirka 15 ord vid start; bara en rad och ingen ny funktion.
- Tar bort två (om förslaget lägger till något): inget läggs till
- Bevis: (arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-start.png, (arbetsmapp fas 0, ej incheckad) m1-mobil-start.json

## Täckning

- data/ui/sv.json (2 151 nycklar, 13 336 ord i 2 101 strängar + 449 ord i listor): ord per nyckelprefix, dubbletter, nära likheter, långa meningar, döda nycklar, terminologi: ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m1.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m6.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m7.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m15.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m20.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m24.txt)
- Startskärm mobil (ord, aria-etiketter): ja, ur fas 0-bilden och m1-mobil-start.json (ej egen körning) ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-start.png)
- Faktaruta/Om uppgifterna (kod panel.js + bild): ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-detalj-kallor.png, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m14.txt)
- Om källorna (dialog) och status/granskning: ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-om-kallor.png, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m14.txt)
- Hjälp, Tecken, Meny-texter: ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-hjalp.png, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m20.txt)
- Turer (33 st, 312 steg, lektioner, takeaways): ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m8.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m9.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m10.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m11.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-bild-turer.png)
- Teman (22 intron, data/teman.json): ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m12.txt)
- Visste du?-kort (data/funfacts.json, 106): ja (ordantal och LIX, korten är korta) ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m22.txt)
- Händelser: titel, plats, summary, note (data/handelser, 4 366): ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m3.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m4.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m5.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m13.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m19.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m21.txt)
- Riken (data/empires/index.json): ja, mapNote och kapitalanteckningar; fakta-items inte läst rad för rad ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m16.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m17.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m18.txt)
- Övriga datatexter (platser, moments, bildlager, språk, citat, missuppfattningar, perioder, spridning, uppdrag, musik): bara ordmängd per fält, innehåll inte genomläst ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m2.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m16.txt)
- Lärarläge och utskriftsblad (teacher.*, print.*, posterA.*): ja, ur nycklarna; själva utskriftsvyn ej rendrad ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m24.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m11.txt)
- Integritet och förslagsformulär: ja, nycklarna; juridisk riktighet ej bedömd ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m14.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-m7.txt)
- Läsbarhet (LIX): ja ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m22.txt)
- Budget före/efter (UI, händelser, noter, turer, riken, teman): ja, efter-siffror är antaganden (gissat) på uppmätta grundtal ((arbetsmapp, ej incheckad) bevis/k12-redaktoren-m25.txt, (arbetsmapp, ej incheckad) bevis/k12-redaktoren-omskrivningar.json)

## Provat

- Ordräkning (mellanrumsavgränsade ord) över data/ui/sv.json per nyckelprefix och per yta (skript m1, m24)
- Ordmängd per datafil för alla fält med sv-text (m2, m16): 650 126 ord utanför events.json som är en samlad kopia, 380 104 ord i events.json
- Händelsernas summary, note, title, place: ordantal, mening/ord, LIX, återkommande n-gram (m3, m4, m5, m13, m19, m21, m22)
- Tursteg, lektioner, glossary, curriculum, lärartexter: ord, upprepade meningar (m8, m9, m10, m11)
- Teman, funfacts, riken (mapNote): ordantal, repeterade meningar, tak-simuleringar (m12, m17, m18)
- Döda nycklar mot js/, index.html och datafiler (m6), terminologiräkning (m15), nära dubbletter med Jaccard (m20)
- Detaljpanelens kod (panel.js:610-642 och 1987-2000) lästes för att fastställa vad som visas; fas 0-bilder öppnades (start, faktaruta, Om källorna, Hjälp, Turer)
- Före/efter på 15 omskrivna UI-strängar: 440 till 294 ord (m23), samt budget (m25)

## Ej provat

- Webbläsare: ingen egen körning; bilderna är från fas 0 (inte nya)
- Verklig radhöjd, antal rader per kort och scrolllängd på 400 px: inte mätt, "14 rader" i fynd 5 är gissat
- Rörelse, uppspelning och bildfrekvens: går inte att bedöma i programvaru-GL i molnet
- Översättningarna (en, de, es, fr) är inte lästa; bara att varje kortning ska följas upp i fem språk
- Fakta i data/ är inte bedömda och inga fakta är ändrade; förslagen ändrar visning och formulering, inte uppgifter
- Vilka av de 53 "döda" nycklarna som är pluralformer eller byggs dynamiskt: grep-kontrollerade bara ett fåtal
- Hur ofta besökare faktiskt öppnar Om uppgifterna, noter, lektioner: ingen användningsdata finns, så vikten av fynden är bedömd på ordmängd, inte på användning (gissat)
- Om första meningen i summary räcker som kortversion för alla 4 366 händelser: stickprov på sex, inte alla
- Juridisk riktighet i integritetstexterna
- Hela texten i data/platser.json, sprak.json, bildlager.json, moments.json: bara mängd
