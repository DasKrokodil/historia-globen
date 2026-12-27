# k16-en: språkgranskning engelska (UI)

Engelskan är genomgående brittisk, komplett (0 oöversatta) och mestadels naturlig, men har sex strukturella fel: stale "More"-hänvisningar, kvarlevande "Focus"/"Leave Follow", tre namn på jakten, "Meanwhile" som namn, "Common Era (BC)" och oförklarade svenska årskurser/rättsbegrepp. Inga blockerare; fynden 001-006 bör hanteras före en granskad engelsk status.

## Fynd (1 = värst)

### k16-en-001 (allvar 2, sett): Hänvisning till menyn "More" som inte finns (stale)
Yta: Menyn / hjälp / lärare

teacher.shareText (en.json rad 1580): "through Share under More" och play.pausesAt (rad 661): "Change it under More › Settings". Menyn heter Menu och har grupperna Map, Show, Help, About, Share (index.html rad 264-345); det finns ingen grupp "More". Samma stale hänvisning finns i svenskan ("Dela under Mer", "Mer › Inställningar"), så felet ligger i källan och följer med in i engelskan. En engelsk läsare letar efter något som inte finns; Inställningar ligger under About, Dela under Share.

Förslag: Rätta svenskan först, sedan en: "through Menu › Share" och "Change it under Menu › About › Settings". Kontrollera även andra Mer-hänvisningar (grep "Mer ›" i sv).
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump2.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt

### k16-en-002 (allvar 2, uppmätt): "Focus" kvar i engelska lineage-texterna (förbjudet ord)
Yta: Fokusläge / släktskap

lineage.followLabel (rad 1787): "Follow {name} in Focus"; lineage.legend (rad 1790): "can be followed in Focus". Ordlistan avsnitt 5 (beslut 2026-11-11): "Focus"/"focus mode" används inte i gränssnittet; läget heter Follow/following. Detta är en synlig knapp-/aria-text, inte filnamn. Bekräftar k15:s fynd.

Förslag: lineage.followLabel: "Follow {name}". lineage.legend: "... can be followed." (utan läge). Sök samma mönster i de, es, fr.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump4.txt

### k16-en-003 (allvar 3, sett): "Leave Follow" / "Choose Leave Follow": lägesnamn som verbobjekt
Yta: Följ-läget / jakt

focus.exit (rad 299) "Leave Follow"; theme.huntImpossible (458) "Choose Leave Follow if you want to carry on with the hunt."; place.huntImpossible (535) "To continue the hunt, choose Leave Follow." På engelska är "Follow" ett verb; "Leave Follow" läses som en kommandorad eller ett fel, och för barn i jakten (under 13) är det extra otydligt. Samma konstruktion som i svenskan ("Lämna Följ") men engelskan har ett naturligt verb.

Förslag: Knapp: "Stop following" (alternativt "Stop following {name}"). Jakttexterna: "Stop following the theme to carry on with the hunt."
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt

### k16-en-004 (allvar 3, uppmätt): Samtidighetsjakten har tre namn och stelt namn på engelska
Yta: Jakt / lärarmeny / humor

top.hunt (1185) "Same-time hunt"; humor.locked (1929) "Same-time Hunt" (versaler); range.blocked (1265) "Simultaneity hunt". Dessutom "hunt" ensamt i hunt.*. "Same-time hunt" är en direktöversättning av Samtidighets-; en engelsktalande hör inte vad det går ut på. Ordlistan har ingen rad för det.

Förslag: Välj ett namn och använd det överallt, t.ex. "Same-time hunt" i meningsfall med liten bokstav, eller beskrivande "Hunt for simultaneous events" (kortare: "Simultaneity hunt" är rimligt men tungt för barn). Lägg raden i ordlistan.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt

### k16-en-005 (allvar 3, sett): "Meanwhile" som knappnamn och rubrik: tvetydigt substantiv
Yta: Startvy / topprad

top.panel (186) "Meanwhile", panel.title "Meanwhile in the world", panel.waitsTour (276) "Meanwhile waits until the tour is over", help.samtidigtT "Meanwhile opens a list ...", help.s6t "The Meanwhile list". "Meanwhile" är ett bindeord (adverb) och fungerar inte som namn på en funktion; meningen "Meanwhile waits until the tour is over" läses som ett satsadverb följt av ett felaktigt verb. Ordlistan (avsnitt 5) har beslutat Meanwhile, så detta är ett förslag till omprövning. ANTAGANDE: knappbredden i mobil (400 px) tål en längre text; ej provat (ingen webbläsare).

Förslag: Byt till "At the same time" (knapp och rubrik; "the At the same time list" undviks med "the list of what happened at the same time") eller kortare "Same time". Provas i 400 px före beslut. Alternativ om bredden inte räcker: behåll "Meanwhile" men skriv hjälptexterna med citattecken och aldrig som subjekt.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump4.txt

### k16-en-006 (allvar 3, sett): Tooltip "Common Era (BC)" är motsägelsefull
Yta: Startvy / hoppa till år

jump.bceTitle (178): "The year is before the Common Era (BC)". Common Era = CE (motsvarar AD); BC är före. Resten av gränssnittet använder BC/AD (ordlistan), så uttrycket blandar två system och är sakligt fel i klartext.

Förslag: "The year is before year 1 (BC)" eller "The year is BC (before year 1)".
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-start60.txt, (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt

### k16-en-007 (allvar 3, sett): Åldersangivelser: "6–9 years", "Grades 4–6" och svenska åk 1–3 utan förklaring
Yta: Lektioner / lärare / resa

grades.* (rad 1150-1154) ger "6–9 years", "10–12 years" osv. som i tour.lessonMeta blir "Lesson · 10–12 years · 20 min" (kan läsas som en längd); print.gradesLabel är "Ages". resa.school.grades (2278) ger "Grades 4–6" (amerikanskt; i Storbritannien är motsvarande Years 5–7), och teacher.prehist.lgr säger "Swedish school years 1–3" och "years 4–6". Tre olika sätt att ange samma sak; en brittisk eller amerikansk lärare kan inte översätta svenska årskurser.

Förslag: Ange alltid ålder: "ages 6–9", "ages 10–12", "ages 13–15", "ages 16–19"; resa.school.grades: "Ages {ages}" (kräver att data ger åldrar, annars mappa i en). Behåll "Swedish years 4–6 (ages 10–12)" bara där Lgr22 nämns.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump2.txt

### k16-en-008 (allvar 3, sett): Juridiska och rättsliga formuleringar är svenska rester: "right of quotation", "protected works", "open source"
Yta: Källor / om projektet

quote.rights (1978): "Short quotation used under the right of quotation" (citaträtten är ett svenskt/EU-begrepp; i Storbritannien "fair dealing", i USA "fair use"). sources.about (838) och sources.topnote: "short quotations from protected works" (idiom: "copyright works" / "copyrighted works"). sources.urval.p3 (317): "documented in an open source" läses som öppen källkod (programvara); sv "öppen källa". ANTAGANDE: juridiken ska inte ändras utan ägarens ok; bara ordvalet och en förklaring.

Förslag: quote.rights: "Short quotation, used as permitted by Swedish copyright law. Not covered by CC BY 4.0." sources.about/topnote: "except short quotations from copyright works". urval.p3: "documented in an openly available source".
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump2.txt

### k16-en-009 (allvar 3, gissat): Dataskyddsmyndighet: bara svenska IMY, inget för brittiska/amerikanska läsare
Yta: Integritet

privacy.complain.text (1914): "You have the right to lodge a complaint with the Swedish Authority for Privacy Protection (IMY)". Läsare i Storbritannien (UK GDPR, ICO) och USA har inte sin myndighet här; texten kan uppfattas som att rätten bara gäller Sverige. ANTAGANDE (juridik, ej provat): Cloudflare/GitHub-behandlingen gör att utländska läsare omfattas av egna myndigheter. Beslut hör hemma hos DasKrokodil.

Förslag: Lägg till: "You can also complain to the data protection authority in your own country." Ändra inte länken.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt

### k16-en-010 (allvar 3, sett): "Categories chooses ..." och andra grammatikfel i hjälptexterna
Yta: Hjälp / startvy

help.samtidigtT (228): "Categories chooses the kinds of events" (plural subjekt, singular verb; knappnamn som subjekt). help.s6t: "The Meanwhile list shows how many years apart." (ofullständig). help.lagerS: "At the bottom, What do the symbols mean? explains ..." (frågeknapp utan citattecken som subjekt). Svensk ordföljd där knappnamn är subjekt har följt med rakt in.

Förslag: "Use Categories to choose the kinds of events, and tap a row to see the event." / "The Meanwhile list shows how many years apart they are." / "At the bottom, “What do the symbols mean?” explains ...".
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-dump4.txt

### k16-en-011 (allvar 4, sett): Svenska konstruktioner: "staying at the year", "Leave the journey", "Everything since 3000 BC is N years"
Yta: Turer / lektioner / lärarmeny

tour.left/lesson.left (1222/1224): "You are staying at the year {year}" (sv: Du står kvar på år). tour.endTrip (1766): "Leave the journey" medan teacher.tripLocked och tour.trip.endAndStart säger "End the journey". teacher.metre.p3 (1528): "Everything since 3000 BC is {recent} years" och "That is how long the time since 3000 BC is." är ordagranna. print.timelineAnswerLong (1184): "{m} metre" blir fel plural för värden över 1. quiz.firstQuestion/closerQuestion: "What do you think: which of these came first?".

Förslag: "You are still in {year}." / "End the journey" / "The time since 3000 BC is {recent} years." / "{m} metres" (eller "metre(s)"; testa m=1 och m=2) / "Which of these do you think came first?".
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump1.txt

### k16-en-012 (allvar 4, sett): "State" för Stat och "Vanished countries": missvisande för amerikanska läsare, två namn för samma sak
Yta: Fakta / sök / ordlista

facts.kind.empire (915), search.type.empire, help.glossary.state: "State" används för rike/stat; amerikanska läsare tänker på delstater (place.type.state "State" betyder dessutom delstat). focus.tab.vanished (393) "Vanished countries" men facts.kind.vanished (916) "Former country" och facts.placesNote; ordlistan säger bara Estado/État-problemet för es/fr. "Vanished" är dessutom dramatiskt.

Förslag: Låt "Former countries" gälla överallt. För Stat: "State (polity)" i ordlistan och glossary-rutan förklarar redan; överväg "Polity" i facts-etiketten. Beslut hör till ägaren eftersom ordlistan har ordet.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump2.txt

### k16-en-013 (allvar 4, uppmätt): "infobox" och "fact box" blandas i teckenförklaringen
Yta: Lager / teckenförklaring

legend.inheritedNote, legend.unsureArea, legend.missingReligion*, legend.laterReligion, legend.censusReligion (8 st) säger "infobox" (Wikipedias ruta), medan appens egen ruta heter "fact box" (27 st). Svenskan har "faktaruta" i båda fallen. En läsare kan tro att "the empire’s infobox" är appens ruta. ANTAGANDE: avsikten var Wikipedia-rutan.

Förslag: Skriv tydligt: "the empire’s Wikipedia infobox" överallt där det är Wikipedia, "fact box" där det är appens ruta.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt

### k16-en-014 (allvar 4, sett): Svenska utgångspunkter för en engelsk publik: Lgr22, "Swedish audience", regeringen.se
Yta: Om urvalet / lärare

sources.urval.p2 (316): omstridda gränser följer "the Swedish government" (regeringen.se). sources.urval.balance (319): "made for a Swedish audience" — en engelsk läsare undrar varför. teacher.prehist.lgr (prehist.lgr): Lgr22, "Social studies subjects in Swedish school years 1–3" (SO-ämnen finns inte i UK/USA; "humanities"/"social studies" matchar dåligt). resa.school.intro: "Nordic countries" utan förklaring. Det är öppet redovisat, men engelsktalande får inget sammanhang.

Förslag: Lägg en förklarande bisats ("Sweden’s official position; other governments, including the UK and the US, sometimes differ"). ANTAGANDE: UD:s linje avviker i vissa fall från UK/USA; kontrolleras av historikern. Kort nota "(Swedish national curriculum)" vid Lgr22 finns redan; behåll.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-dump2.txt, (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt

### k16-en-015 (allvar 4, sett): Engelskans granskningsstatus: unreviewed men auto-vald
Yta: Språkstatus

data/ui/sprak.json: en har review "unreviewed", reviewedBy null, translatedAt 2026-11-10, men auto true, dvs. en engelsk webbläsare får en ogranskad översättning som standard. en.json _om säger "ogranskad". Antalet oöversatta texter är 0 (data/oversattning.json baseline tom), så luckor är inte problemet; stilfelen ovan är.

Förslag: Sätt review till reviewed först efter att fynden i k16-en-001..017 är hanterade; annars ändra inget.
Bevis: arbetskopia av main 0aeb1e00/data/ui/en.json

### k16-en-016 (allvar 4, sett): Menyetiketter: "Compare two points in time" och "Start over from the beginning"
Yta: Meny

top.compare (190): 26 tecken mot 17 i svenskan i en meny som i mobil är smal; "points in time" är stelt, titeln säger själv "two years". restart.button/ask (337): "from the beginning" är redundant efter "Start over". ANTAGANDE: längden bryter inte 400 px-menyn; ej provat (ingen webbläsare).

Förslag: "Compare two years" (kortare, stämmer med titeln och compare.title) och "Start over".
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-start60.txt

### k16-en-017 (allvar 5, sett): Stela eller dåliga idiom i småtexter
Yta: Flera ytor

hunt.reflect "Something to think about:" mot tour.question "Think about:" (samma svenska "Att fundera på:"); focus.noMatch (418) "No name contains ..."; global.note "Concerns the whole Earth" (rad ~) bör vara "Applies to"; cat.ekonomi.count "event in the economy" (bör vara "economic event"); moment.play "Play moment"; resa.tick.miss "No part this time" (oklart; ANTAGANDE: del = maskindel); prova.platsruta.noEmpire "in this year"; privacy.contact.issue "Write an issue on GitHub" (bör vara "Open an issue"); privacy.easy.4 "saved privately at GitHub"; legend.flowNote "13 of every 100 people embarked" (barnnivå: "put on board"); sources.urval.p4 "evened out" OK; legend.symbolsNote "medallion" mot "medal" överallt annars.

Förslag: Se beskrivningen: "Applies to the whole Earth", "economic event", "Play this moment", "Open an issue on GitHub", "saved privately on GitHub", "put on board", "medal".
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-dump1.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump4.txt

### k16-en-018 (allvar 5, uppmätt): Typografi: raka och typografiska tecken blandas, "125–150 %" mot "10%", "10–4000"
Yta: Hela gränssnittet

Räknat i en.json: 15 värden med rak apostrof (t.ex. search.none, focus.noMatch, sources.urval.p5, review.subjectHelp.Landet) mot 63 med typografisk; 5 med raka dubbla citattecken (print.detectiveIntro m.fl.) mot 46 med “ ”; settings.bigTextNote "125–150 %" med mellanrum mot "{n}%" i scale.seg; feedback.hint.description "10–4000" utan tusentalsavgränsare medan resten har "4,000"-stil. Brittisk stavning är i övrigt konsekvent (colour, metre, licence, practise, civilisations, theatre; ingen amerikanska hittad i 2 231 värden).

Förslag: Normalisera till ’ och “ ”, "125–150%" och "10–4,000". Lägg en kontroll i tests/ liknande typografi-fr-es.test.mjs (kostnad liten).
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-keyrefs.txt

### k16-en-019 (allvar 5, sett): Tilltal och ton: inga fynd
Yta: Hela gränssnittet

Engelska har ingen artighetsform, "you" används genomgående (133 värden). Barntexterna (hunt.*, resa.tick.*, uppdrag) har rimlig ton ("Hi, I’m Tick!"). Ingen fråga om du/Sie-läckage i en. Inga fynd, redovisas för täckningen.

Förslag: Inget att göra.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-dump1.txt, (arbetsmapp, ej incheckad) bevis/k16-en-dump4.txt

### k16-en-020 (allvar 5, gissat): Progress-taggen kan upplevas som värderande (kulturellt)
Yta: Vyer / tagg

data/vyer.json tags/framsteg: "Progress" med förklaringen "Events that most people see as an improvement..." (bra) men en brittisk/amerikansk läsare i en post-koloniala debatt kan reagera på att t.ex. industrialisering, upptäcktsresor märks som progress. ANTAGANDE (ej belagt, bara läsarreaktion); förklaringen och regeln "bara det källorna själva kallar framsteg" mildrar. Historikern avgör.

Förslag: Behåll; överväg att visa källorna för märkningen. Ingen ändring i engelskan.
Bevis: (arbetsmapp, ej incheckad) bevis/k16-en-dump3.txt

## Täckning
- UI-startvy + Meny, de första 57 synliga nycklarna (topprad, Meny, hoppa-till-år, Just nu, Dagens citat, Börja om): bevis k16-en-start60.txt
- Hela data/ui/en.json (2 231 värden): sökning efter svenska tecken, svenska rester, amerikansk stavning, Focus, BCE, Fun fact, rak/typografisk citering, platshållare mot sv (0 avvikelser), siffror mot sv (9 förväntade avvikelser): bevis k16-en-keyrefs.txt
- Hjälp, Lager, Tidslinje, Spela, Panel, Teckenförklaring (legend.*): k16-en-dump3.txt, k16-en-dump4.txt
- Turer, lektioner, hoppa, citat, daglig fråga, jakt, quiz: k16-en-dump1.txt
- Källor, Om urvalet, Integritet, Lärare, Utskrift, Fakta, Platser: k16-en-dump2.txt
- 60 slumpade värden ur resa/prova/feedback/sources/print/poster/route/regionView (seed 16): lästa i skripten, fynd i k16-en-017
- data/vyer.json (en-delen: Lager-menyn, tidsåldrar, taggar, Förval) och data/intro.json (labels): lästa
- Filen k15-sprakprov.json: 1 en-post (lineage.legend), bekräftad (k16-en-002); övriga fynd i den filen gäller andra språk
- data/ui/sprak.json: en-status (k16-en-015)
- Antal oöversatta texter: data/oversattning.json baseline är tom; ingen ökning

## Provat
- Läst varje en-text som anges ovan mot svenska källan (sv.json) och mot ordlistan docs/ordlista-oversattning.md avsnitt 1-5
- Skript: skript-k16-en/start60.py (listar de synliga nycklarna i DOM-ordning), skript-k16-en/skriv.py (skriver resultatet); mönstersökningar utförda direkt mot en.json (stavning, citattecken, tusental, platshållare, siffror)
- Tilltal: you-form genomgående i en, ingen artighetsform enligt ordlistan

## Ej provat
- Textfit i 400 px och i toppraden: ingen webbläsare i min roll; längdangivelser är räknade tecken (UPPMÄTT) men om de bryter är GISSAT
- Uppläsning (Läs upp/TTS) och uttal av engelska namn: ingen ljudutrustning
- Fakta i innehållet (händelser, turer, riken): ingår inte; historikern kontrollerar. Inga möjliga sakfel hittade i gränssnittstexterna utöver jump.bceTitle (Common Era/BC), som är terminologi, inte historisk fakta
- Händelsernas, turernas och temana engelska texter i data/: bara 5 stickprov via grep ovan, ingen systematisk läsning
- Faktisk bildfrekvens och rörelse: ej bedömbart i programvaru-GL (ej relevant för språkrollen)