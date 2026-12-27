# k15 Språkgranskaren (Storstädningen fas 2)

**Helhetsutslag:** Texterna är i stort sett läsbara och hänger ihop, och stickproven fann få fel (2 fel och 20 tveksamma av 150). Det stora problemet är inte enskilda ord utan att fyra översatta språk, 2 231 gränssnittstexter och 76 400 textobjekt per språk i data/, hålls vid liv av AI utan någon mänsklig granskning (k15-001) och att översättningarna är 17-21 procent längre än svenskan, så att texter klipps (k15-007). De värsta konkreta bristerna: ord som betyder tre saker i es/en/fr (Stat/Delstat/Status), blandat tilltal i turer, och för svåra ord i texter märkta F-3 (och i hjälpen). Inget av det hindrar att globen kan användas, men det är ytterligare skäl att skära ner antalet språk och korta texterna innan fler läggs till.

## Fynd (värst först)

### k15-001 (allvar 2, uppmätt): Tre av fem språk är AI-översatta och bara AI-granskade; engelskan, som är reservspråk för allt som saknas, är inte granskad alls
*Område:* Språk (sv, en, de, es, fr)

data/ui/sprak.json: en = "unreviewed", de/es/fr = "reviewed" av Codex (en AI), alla "translatedBy: Claude Code, Codex". Ingen människa som kan språket har läst något. Bördan: 2 231 gränssnittstexter per språk och 76 400 flerspråkiga textobjekt per språk i data/ (sv 104 253, en 76 507, de 76 439, es 76 434, fr 76 437), plus regler per språk och ålder (Sie/usted/vous mot du/tú/tu), ordlista, tre språktester och ett översättningspass före varje release. Stickproven (30 per språk) fann få fel i de/es/fr (1 fel, 2 tveksamma i es; 1 fel i de), så kvaliteten är rimlig, men det går inte att säga att den är granskad. En användare som läser tyska får ändå engelska där texter saknas (prova-vasen, humor, 33 citat).

*Förslag:* Behåll sv och en (en = webben och skolan utomlands) och dölj de, es och fr i språkväljaren tills en människa som kan språket har läst dem; arkivera filerna i stället för att underhålla dem. Eller behåll dem men märk dem öppet "maskinöversatt, ogranskad". Besluta före nästa innehållsrunda, annars fortsätter bördan att växa med varje ny text.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt, (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, arbetskopia av main 0aeb1e00/data/ui/sprak.json

### k15-002 (allvar 3, uppmätt): Samma ord betyder tre saker i engelska, spanska och franska: Stat, Delstat och Status
*Område:* Översättningar (en, es, fr)

sv skiljer Stat, Delstat och Status. es använder "Estado" för alla tre (help.glossary.state, place.type.state, facts.card.status, sourcesSummary.filter) på samma skärm; en använder "State" för både Stat och Delstat; fr "État" för Stat och Delstat. En spansk användare som ser filtret "Estado" i Källor tror att det gäller stater, inte granskningsnivå. Stickprov es17 hittade det; räkning i hela filen bekräftar att orden är identiska.

*Förslag:* es: Status = "Estado de revisión" eller "Nivel"; Delstat = "Estado federado"; Stat = "Estado" (eller "Estado político"). en: Delstat = "US-style state/province" eller "region". fr: Delstat = "État fédéré". Lägg orden i ordlistan så att de inte kolliderar igen.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt, (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json

### k15-003 (allvar 3, uppmätt): Tilltalet blandas i flera turer och i en knapptext trots beslutet om tilltal efter ålder
*Område:* Tilltal (de, es, fr)

UPPMÄTT med mönstersökning och läst efter: (a) spanska mongolvaldet-fall använder "tú" ("definirías tú", "te fijarías") där tyskan har Sie och franskan vous; (b) tyska och franska ming-fall och abbasidkalifatet-fall slutfrågan är du/tu ("würdest du", "choisirais-tu") medan övriga rikes-fall-turer (hanrikets-fall, inkariket-fall, songhairikets-fall) har Sie/vous; (c) tyska top.huntTitle "Finden Sie ..." för Samtidighetsjakten, som enligt beslutet 2026-11-08 ska ha du-form (es "Encuentra", fr "Trouve"). Du-form är däremot rätt och konsekvent i mammuten-och-pyramiden, hur-vet-vi-det-har, lektion 2 (åk 4-6), uppdragen och hunt.*; mönsterträffar i övrigt var oftast falska larm (spanska "abre" som beskrivning).

*Förslag:* Rätta de fyra frågorna och knapptexten så att en tur har ett tilltal i alla språk. Ett test som läser tursteg per språk mot turens målgrupp skulle hitta det automatiskt (ersätter, inte lägger till, en av de manuella granskningarna).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur.txt, (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur-exempel.json, (arbetsmapp, ej incheckad) bevis/k15-tilltal-ui-du.txt

### k15-004 (allvar 3, uppmätt): Texter märkta för förskoleklass till åk 3 använder ord som är för svåra
*Område:* Turer och lektioner (F-3)

manniskans-vandring och stenaldern-i-norden är märkta lektion F-3 (åk 1-3 i läroplansfältet). Frågan i steget Blombos: "Varför tror forskarna att de ristade ockrabitarna och pärlorna visar att människorna tänkte symboliskt?" (LIX 57); Chauvetgrottan: "figurativa grottmålningar ... 259 radiokoldateringar" (LIX 58); sammanfattningen "Från ett fisknät i Antrea till Egtvedflickan ... hur gammalt är det?" LIX 53. Medianen för turerna märkta F-3 är LIX 37 (inte svårt) men topparna är åk 7-9-nivå. Mammuten-och-pyramiden (från 9 år) ligger på median 36,6 med en topp på 58. Jämförelse: uppdragen 28,5 och Resan 20,8. LIX är bara en grov mätare; ingen elev har läst texterna.

*Förslag:* Skriv om de ca 10 stegtexter som överstiger LIX 50 i turer märkta F-3 och åk 4-6, eller höj åldersmärkningen. Ta bort märket F-3 från turerna om de inte skrivs om.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt, (arbetsmapp, ej incheckad) bevis/k15-urval-nycklar.json

### k15-005 (allvar 3, uppmätt): Tur och resa är samma funktion med två namn, och "resa" betyder fyra olika saker
*Område:* Turer, Resan, Linjer (alla språk)

I nycklarna ui:tour.* står sv "turen" 6 gånger och "resan" 9; en "tour" 10 och "journey" 9; de "Tour" 10 och "Reise" 10; es "recorrido" 10 och "viaje" 10; fr "visite" 11 och "voyage" 10. Orsaken: en tur med uppgifter (mammuten-och-pyramiden, grupp resa) heter resa, övriga heter tur. Dessutom heter lagret Linjer även "resor", tidsresenärsspelet "Resan" (218 nycklar) och enskilda resor (Columbus) "resa". Menyn säger "Turer"; knappen "Avsluta turen" (tour.close) står bredvid "Lämna resan" (tour.endTrip).

*Förslag:* Ett ord per sak: "tur" för allt som spelas i Turer (även den med uppgifter), "resa" bara för en verklig resa (Columbus). Byt "Lämna resan" och "Avsluta turen" mot samma verb.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt

### k15-006 (allvar 3, uppmätt): Förbjudna ordet "Fokus" finns kvar i alla fem språk, och lägesnamnet Följ blir till otydliga verbfraser
*Område:* Följ-läget (alla språk)

Beslut 2026-11-11 (ordval 1140) säger att "Fokus", "Focus", "Enfoque" inte får finnas i gränssnittet. ui:lineage.followLabel och ui:lineage.legend har det ändå: sv "Följ {name} i Fokus", en "Follow {name} in Focus", de "im Fokus verfolgen", es "Seguir {name} en Enfoque", fr "Suivre {name} en Focus"; ui:speciesCompare.scroll använder "fokusera/Fokussieren Sie" (tangentbordsfokus). Utgångsknappen heter "Lämna Följ" / "Leave Follow" / "Quitter Suivre" / "Salir de Seguir" (ui:focus.exit): ett lägesnamn som objekt till ett verb, och det står i barntexten theme.huntImpossible ("Lämna Följ om du vill fortsätta jakten"). Verben för att gå ur läggs ut blandat: Avsluta, Lämna, Stäng, Börja om, Starta om.

*Förslag:* Byt lineage-texterna mot "Följ {name}". Låt alla lägen sluta med samma verb ("Avsluta jakten", "Avsluta turen", "Avsluta Följ" eller helst "Sluta följa").

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt

### k15-007 (allvar 3, uppmätt): Roten till de avklippta texterna (F-30..F-34): översättningarna är längre än svenskan och ingen text är skriven för 400 px
*Område:* Alla språk, korta etiketter och noter

UPPMÄTT (teckenantal; pixelbredd ej mätt, ingen webbläsare): korta UI-etiketter (5-40 tecken) är i median 1,04 x svenskan på engelska, 1,17 på tyska, 1,18 på spanska och 1,21 på franska; 6 % (en), 12 % (de), 18 % (es) och 20 % (fr) av dem är minst 1,5 gånger längre än svenskan. Exempel som stämmer med fas 1: fokusradens etikett "Följer" 6 tecken mot "Sie folgen" 10 och "Vous suivez" 11 (F-30); platshållaren focus.placeholder sv 47, es 54 tecken (F-34, fas 1 såg avklippning i sv, de, fr); skalnoten time.metreFirst sv 62, es 83, de 69 (F-33); notisen time.windowYearsAsym sv 44, en/de 52 (F-31); sökhjälpen search.hint de 87 mot sv 62. Temanamnen är upp till 28 tecken (sv) och 32 (de: "Bildende Kunst und Kunsthandwerk") och är det som klipps i fokusraden (F-30).

*Förslag:* Sätt en längdgräns per etikett i alla språk (till exempel 1,3 x svenskan, 28 tecken för teman i fokusraden) och korta de 271 etikett-och-språk-par som överskrider 1,7 x (hela listan i k15-langa-etiketter-1.7x.txt). Läs fas 1:s F-30..34 som en språkfråga, inte fem CSS-fel.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt, (arbetsmapp, ej incheckad) bevis/k15-kontroll-tilltal-ident-langd.txt, (arbetsmapp, ej incheckad) bevis/k15-langa-etiketter-1.7x.txt

### k15-008 (allvar 3, uppmätt): Texter som är för långa för rutan de står i: teman-intron, kartnoter och lärartexter
*Område:* Teman, Lager och Följ, lärarpanelen

UPPMÄTT: temaintron 22 st, median 342 tecken, upp till 672 (transport-kommunikation), 655 (mat), 640 (himlen), 601 (krigare-och-vapen) på svenska; 15 av 22 börjar med samma formel "Ett handplockat urval, inte en heltäckande lista" och slutar med "Många årtal är osäkra". Kartnoten ui:focus.note.empires är 444 tecken på svenska och 481-545 på övriga språk, och nämner Cliopatria, lydriken och vasaller utan förklaring. 14 gränssnittstexter är över 300 tecken på svenska, 24 på franska. En tur med 400 px bred skärm visar dessa som textväggar.

*Förslag:* Max 220 tecken i temaintron (ett skäl att välja temat, resten bort), en mening om urvalet i stället för formeln, och kartnoten delad i rubrik plus "Läs mer".

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-kontroll-tilltal-ident-langd.txt, (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json

### k15-009 (allvar 3, uppmätt): Texter saknar översättning i data: prova-vasen, humor och 33 citat visas på reservspråk
*Område:* Data (de, es, fr, en)

UPPMÄTT: data/prova-vasen.json 94 av 94 texter saknar de/es/fr, data/humor/humor.json 5 av 5, data/citat.json saknar en för 33 av 321, es 7, fr 4, de 2. En tysk användare får då engelska (och svenska för prova-vasen om en saknas), markerat med lang-attribut men ändå ett språkbyte mitt i en sida. Regeln i CLAUDE.md ("antalet oöversatta får aldrig öka") täcker inte dessa filer.

*Förslag:* Antingen översätt, eller visa texterna bara i språk där de finns. De 94 prova-vasen-posterna hör till ett provläge: dölj läget för språk utan översättning.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt

### k15-010 (allvar 4, uppmätt): Samma funktion har fyra namn: Fun fact, Visste du?, Anecdote och Fait insolite
*Område:* Visste du?-kortet (alla språk)

Ordlistan fastslår kortets namn: Visste du?, Did you know?, Wussten Sie?, ¿Sabía que…?, Le saviez-vous ?. Men källfliken skriver "Fun fact: {text}" på svenska (ui:sources.funfact) och statusraden "Fun facten" (review.subject), engelska "Fun fact", tyska "Wissenswertes", spanska "Curiosidad", franska två olika ord i två nycklar: "Fait insolite" (sources.funfact) och "Anecdote" (review.subject.Fun facten).

*Förslag:* Ett ord per språk för ett kort: sv "Visste du?-kort", en "Did you know? card" osv.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt

### k15-011 (allvar 4, sett): Ord som ett barn i åk 4-6 inte känner: Tonade markörer, klunga, förval, reglage, kolonialvälde, Cliopatria
*Område:* Hjälp, teckenförklaring, kartnoter (sv och översättningar)

SETT (läst) och GISSAT (åldersbedömning, inga elever har testat). Hjälpen kräver att man lär sig minst nio egna ord (Samtidigt, Händelser, Lager, Förval, Reglage, Tonade markörer, Klunga, Markörer, Kategorierna) och skiljer "Samtidigt", "Händelser", "Just nu" och "Visste du?" som fyra närliggande etiketter (help.samtidigt + help.samtidigtE förklarar dem på två rader). "Cliopatria" nämns i 7 UI-texter utan förklaring. Stickprov sv18 och sv19 är de tydligaste.

*Förslag:* Slå ihop Händelser och Samtidigt till ett begrepp i hjälpen och byt "Tonade markörer" mot "Blekta markörer (hände nära året)". Ta bort namnet Cliopatria ur texten och låt det stå i källistan.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt

### k15-012 (allvar 4, sett): Språkfel i stickproven: "stadsstäder" (sv) och "wurde" (de)
*Område:* Språkfel (sv, de)

SETT: ui:area.kind.city-states heter "stadsstäder" på svenska, ska vara "stadsstater" (förekommer i area.kind.city-states och legend.areaKinds). Tyska temaintrot för Utbildning: "wo gleichzeitig ... Bücher gesammelt und unterrichtet wurde" ska vara "wurden". 2 språkfel av 150 stickprov, alltså GISSAT cirka 1 av 75 texter, men stickprovet är litet och fanns i texter som bytts de senaste veckorna.

*Förslag:* Rätta de två och kör en stavnings- och grammatikkontroll på de fyra språken (kan göras av AI men ska då märkas som sådan, se k15-001).

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json

### k15-013 (allvar 4, sett): Hårdkodade tal i löpande text blir fel när datan ändras ("Femtiotre avlidna kvinnor")
*Område:* Teman (alla språk)

SETT: temaintro för Kvinnor säger "Femtiotre avlidna kvinnor ur temat Personer ingår" (fr "Cinquante-trois", motsvarande i en/de/es). Texten ligger i data/teman.json, inte beräknad, och policyn säger att siffror i texten ska gå att räkna fram. Antalet är inte kontrollerat mot datan i den här genomgången (GISSAT att det kan avvika).

*Förslag:* Byt mot en platshållare ({n}) som fylls i ur datan eller ta bort siffran.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json

### k15-014 (allvar 5, sett): Franska och spanska teman/noter använder "aires/Zone/Zona" för samma sak, olika ord i olika nycklar
*Område:* Översättningar (es, fr)

fr: "Afficher les États et aires" (ff.startEmpires), "Zone" (review.subject.Området); es: "Estados y áreas", "Zona". Stickprov fr04 och fr14.

*Förslag:* Välj ett ord per språk för "område" och skriv in det i ordlistan.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json

### k15-015 (allvar 5, uppmätt): Typografin är inte enhetlig: raka och krulliga citattecken och apostrofer blandas
*Område:* Typografi (en, sv, de, fr)

UPPMÄTT: engelskan har 15 UI-texter med rak apostrof och 63 med krullig; franska 8 mot 531; svenskan har raka " i teacher.prehist.p2, focus.noMatch, print.detectiveIntro m.fl. men ” i 89 texter; tyska har rak apostrof i "Kolumbus' Fahrt". Det finns ett test för mellanrum i franska och spanska men inget för citattecken.

*Förslag:* Utvidga det befintliga typografitestet med en rad om citattecken i stället för ett nytt test.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt

### k15-016 (allvar 5, sett): Läraryta i alla språk bär svensk kursplanejargong som ingen utanför Sverige kan använda
*Område:* Lektioner (365 texter per språk)

SETT: curriculum-raderna ("Kopplad till Lgr22, historia i årskurs 4-6, Maktförhållanden och levnadsvillkor i Norden ...") översätts till en, de, es och fr, där fr till och med skriver "numérotation suédoise". Det finns 365 lektionstextobjekt (curriculum, glossary, exitTicket, prerequisites m.fl.). LIX för curriculum-raderna är 62-77, vilket är normalt för lärartext. GISSAT att ingen utländsk lärare använder dem.

*Förslag:* Visa curriculum-raderna bara på svenska (kopplingen finns bara för Sverige), översätt inte.

*Bevis:* (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt

### k15-017 (allvar 5, sett): Dödsträngar: spanska och franska felmeddelandet om snedstreck visas aldrig sedan #4612
*Område:* Datumfält (es, fr)

js/model.js rad 447 SLASH_DATE_LANGS = [fr, es] och rad 477: felet ui:time.error.slashDate visas bara när språket inte är fr eller es. Texterna i es.json och fr.json ("Escriba la fecha como 14/07/1789") är därför aldrig synliga. Svenskan och engelskan har ett annat exempel (1776-07-04) än tyskan (14.07.1789).

*Förslag:* Ta bort de två strängarna i es och fr.

*Bevis:* arbetskopia av main 0aeb1e00/js/model.js

## Täckning

- **Gränssnittstexter sv, en, de, es, fr (data/ui/*.json, 2 231 nycklar per språk)**: 150 stickprov (30 per språk) lästa mot svenskan, plus automatiska kontroller över alla nycklar: platshållare, identiska texter, dubbla mellanrum, längd, förbjudna ord, enheter. Bevis: (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt, (arbetsmapp, ej incheckad) bevis/k15-kontroll-tilltal-ident-langd.txt
- **Hjälptexter (help.*, 41 nycklar) och teckenförklaring (legend.*)**: 20 stickprov plus läst i sin helhet för sv; jargong, begrepp. Bevis: (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json
- **Teman (data/teman.json, 22 teman)**: 15 stickprov (3 per språk), längd för alla 22 intron, formel, hårdkodade tal. Bevis: (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-kontroll-tilltal-ident-langd.txt
- **Tursteg (data/turer/*, 33 turer, cirka 1 165 stegtext-objekt)**: 15 stickprov, tilltal per tur i de/es/fr mot turens målgrupp, LIX per målgrupp. Bevis: (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur.txt, (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur-exempel.json, (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt
- **Lektioner (lesson-fält i 26 turer, 365 textobjekt)**: 10 stickprov, LIX för curriculum och elevtexter, åldersmärkning F-3/4-6/7-9. Bevis: (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt
- **Uppdrag och Samtidighetsjakten (uppdrag.json, hunt.*)**: 5 stickprov, du-form kontrollerad, LIX 28,5. Bevis: (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt, (arbetsmapp, ej incheckad) bevis/k15-tilltal-ui-du.txt
- **Tilltal du/Sie/usted/vous mot beslutet 2026-11-08**: Mönstersökning över alla UI-nycklar och alla tursteg i de/es/fr; träffar lästa för hand; falska larm sorterade bort. Bevis: (arbetsmapp, ej incheckad) bevis/k15-tilltal-ui-du.txt, (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur.txt, (arbetsmapp, ej incheckad) bevis/k15-tilltal-tur-exempel.json
- **Ordlistans termer (Fokus, Fun fact, tur/resa, Stat/Delstat/Status)**: Sökning efter förbjudna ord och räkning av termer per språk. Bevis: (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt, (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt
- **Saknade översättningar i data**: Räkning per område och språk. Bevis: (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt
- **Text som inte får plats (F-30..F-34, F-45)**: Teckenantal per språk för de aktuella nycklarna och för alla korta etiketter (kvot mot sv); pixelbredd ej mätt. Bevis: (arbetsmapp, ej incheckad) bevis/k15-kontroll-termer-platshallare-langd.txt
- **Läsbarhet för åk 4-6 (LIX per målgrupp)**: LIX och längsta mening för sv-texter i turer per åldersmärkning, uppdrag, Resan, UI. Bevis: (arbetsmapp, ej incheckad) bevis/k15-lix-sv.txt
- **Missuppfattningar, ord/perspektiv, humor, prova-vasen, citat**: 5 + 3 stickprov och räkning av saknade språk. Bevis: (arbetsmapp, ej incheckad) bevis/k15-stickprov-150.json, (arbetsmapp, ej incheckad) bevis/k15-saknade-versioner-och-termer.txt

## Provat

- Läst 150 stickprov (30 per språk, fast serie random.Random(20261226 + 101*språkindex), 66 olika områden), varje text mot svenskan, med bedömning ok/tveksam/fel (23/7/0 sv, 25/5/0 en, 28/1/1 de, 27/2/1 es, 25/5/0 fr).
- Mönstersökning efter fel tilltal i alla UI-nycklar och alla tursteg på de, es och fr, träffarna lästa för hand (de flesta träffar var falska larm, till exempel spanska "abre").
- Räknat platshållare ({n} osv) mot svenskan i alla nycklar: 0 avvikelser. Räknat engelska med amerikansk stavning: 0. Räknat franska utan hårt mellanrum före ?:;!: 0 (testet i repot fungerar).
- Sökning efter förbjudna ord (Fokus, Focus, Enfoque, Fun fact) och räkning av tur/resa, Stat/Delstat/Status i alla språk.
- LIX och längsta mening för sv-texter per målgrupp (F-3, 4-6, 7-9, Gymnasiet, Vuxna, Cirka 12-13 år, Från 9 år), uppdragen, Resan och UI.
- Räknat saknade språkversioner per område i data och längd per etikett mot svenskan i alla språk.
- De 40 mest tveksamma texterna med problem skrivna i k15-sprakprov.json.

## Ej provat

- Pixelbredd och faktisk avklippning: ingen webbläsare i den här rollen. Längdkvoter i tecken är uppmätta, men om en text klipps vid 400 px går inte att avgöra utan renderad bredd i Instrument Sans.
- Uppläsning med skärmläsare och ljud (resa-ljud.json, aria-live-texter): ej provat, ingen skärmläsare och ingen webbläsare.
- Om texterna fungerar för riktiga elever i åk 4-6: ingen testperson. LIX är en grov mätare som inte ser ordens svårighet; åldersbedömningar av ord (Tonade markörer, klunga) är GISSAT.
- Fakta i översättningarna: inte min roll. Jag har inte jämfört årtal eller namn mellan språken, bara språk, ordval och tilltal. Rättningar av fakta lämnas till historikerna.
- Händelsetexter i data/handelser/ och funfacts.json (104 253 textobjekt totalt i data/ men bara UI, teman, turer, uppdrag, citat, missuppfattningar, ord, perspektiv, intro, nytt, humor och prova-vasen ingår i min textsamling): ej lästa. quiz.json och resa.json har andra strukturer som mitt skript inte läser, så frågorna i Quiz är ej granskade.
- Spanska och franska lärartexter (teacher.*) och integritetstexterna (privacy.*) lästes bara automatiskt (längd, tilltal), inte rad för rad.
- Native-språklig finkänsla i de, es och fr: jag är en AI och kan missa det som en människa som kan språket hör, se k15-001.