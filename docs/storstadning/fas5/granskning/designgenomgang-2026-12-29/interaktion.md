# Interaktions- och flödesgenomgång av Historia-globen (nya sidan)

Genomförd 2026-12-29 mot `dist/` (port 8132), Playwright/Chromium, språk sv-SE. Mobil 400×800 (touch, DPR 2), dator 1280×800. Ingenting skrivet i repot. Alla skärmbilder ligger i `/tmp/claude-0/s/497641744779/scratchpad/design/interaktion/` (filnamn anges per fynd). Skripten (`t1.js` … `t46.js`) ligger i samma katalog och kan köras om.

Redan inlagda fynd (#5272–#5284, #5325, #5327, #5328, #5233, #5171, #5078) är inte upprepade. Det som är nytt inom samma yta är märkt "nytt inom #…".

## 1. Täckta ytor och flöden

M = mobil 400 px, D = dator 1280 px. "ok" = inget fynd. Siffra = fynd i avsnitt 2.

| Yta / flöde | Storlek | Utfall |
|---|---|---|
| Startvyn, de första tre sekunderna (10 trycksaker synliga) | M, D | 1, 12, 22 |
| Visste du?-kortet (öppet, Nästa, Källor, bildkort, paus under uppspelning) | M, D | 1, 4 |
| Välj ett ämne (arket, kryss, chevron "Turer och teman", ▶) | M, D | 3, 4 |
| Ämne valt: Följ med Pausa/Fortsätt/Från början, auto-stegning, Esc | M, D | 4, 5, 12 |
| Sök: tom, Teman (22), "1066", "Sverige", "mammut", "krig", "Hastings", datum, inga träffar | M, D | 3, 7 |
| Hastings med källa (Sök → resultat → kort → Visa tid och plats → animation → Esc) | M, D | 8, ok (animationen) |
| Samtidigt (lista per världsdel) | M, D | 16 |
| Årtalspanelen (penna, Gå, f.Kr./e.Kr., epokknappar, felmeddelanden) | M, D | 6 |
| Meny: alla 12 poster, Kartor-undermeny (Glob, Platt karta, Gammal karta, Jämför två tider) | M, D | 9 |
| Hjälp | M | 3, 10 |
| Om projektet, Källor, Inställningar, Om dina uppgifter | M | 9, 10 |
| Språkväljaren (rullgardin) | M | ok |
| Större text | M | 9 (smått) |
| Skicka förslag (tomt formulär och feltillstånd) | M | 20 |
| För lärare, Starta som lektion (lektionsläge, tur-kort) | M, D | 6, ok |
| Tema med kapitel (Språk och skrift och 19 till): omslag, Öppna första kapitlet, Nästa/Föregående, Spola tiden, Om temat, Lämna Följ, Esc, Tillbaka | M, D | 2, 11 |
| Se språken (Språkens historia, vald språkpunkt) | M, D | 18 |
| Platt karta (zoom, Hela världen, Affisch, Esc) | M, D | 13 |
| Gammal karta (Upptäcktsresor) | M | 13 |
| Jämför två tider | M | ok |
| Jordens historia (flik, Fart, Tur-knappar, Esc, Tillbaka) | M, D | 11, 14 |
| Tidslinjen (tryck, drag, spela, paus) | D | 15 |
| Händelsekort via markör och klick på land, kluster | D | ok (klustret zoomar) |
| Felläge: datafiler blockerade (Försök igen) | M | ok |
| Tillbaka-knappen och adressen genom ett flöde | D | 11 |
| Quiz, Samtidighetsjakten, Turer, Kom igång, intro | M, D | Finns inte synliga (21) |
| Tidsresenär/uppdrag, Personer-ringar | – | Ej provade (se "Ej hunnet") |

## 2. Fynd i prioritetsordning

Allvar: **B** = blockerar förståelse/mål, **V** = viktigt, **Ö** = önskvärt. Svårighet: låg = under en dag, medel = några dagar, hög = kräver beslut av DasKrokodil.

### Grupp A. Första intrycket och ordning

**1. Visste du?-kortets fot går sönder på mobil (V, låg, M1/M5)**
- Var: startvyn 400×800, och efter "Nästa Visste du?".
- Händer: raden "Två källor stämmer", "Källor" och länken "Nästa Visste du?: …" läggs på tre rader med stora luckor; länkens text är 441 px bred i ett kort som är 368 px (mätt: `ff-foot` scrollWidth 455 mot clientWidth 368), så texten klipps ("…Cheopspy") och kortet kan skjutas i sidled. Första bilden vid start visar "Två kä|llor stämmer" ovanpå "Källor". Kortets brödtext klipps mitt i raden av foten, också på dator (1280: "De försvinner först runt 2000 f.Kr." halvklippt).
- Förväntar sig: en läsbar fot med en tydlig "nästa".
- Förslag: `min-width:0` och radbrytning/ellipsis på länken, lägg Källor och status på en rad, låt texten sluta på hel rad.
- Skärmbild: `01-start-m.png`, `32-raw-m.png`, `01-start-d.png`.

**2. Tema med kapitel: två paneler samtidigt som delar på framåt (B för M1/M5, medel, kräver DasKrokodils ok för vad som ska äga knapparna)** (DasKrokodils tillägg)
- Kontrollerat på 20 av 22 teman (mobil): Teknik och medicin, Språk och skrift, Litteratur, Personer, Kvinnors historia, Bildkonst, Byggnadsverk, Utbildning, Politisk historia, Filosofi, Himlen, Musik, Mytologi, Seder, Mat, Scenkonst och film (alla via `t46.js`), samt Spelens historia och Krigare och vapen (via `t12.js`). Förintelsen visar i stället en förvarning och öppnar inget kort. Människoarter, Transport och Miljö hann jag inte mäta.
- Alla har samma mönster. **Kapitelkortet** ("Kapitel 1 av 37", Innehåll, ×, bild) har **ingen** Nästa/Föregående; mätt: 0 knappar med "Nästa/Föregående" i kortet i alla mätta teman. **Följ-fältet** under har Spela, Föregående, Nästa, Spola tiden, Om temat och Lämna Följ, men på 400 px visas bara titel (klippt "Språk och skrift · 340…"), "Står still", Spela (klippt till "Sp"; scrollWidth 61–90 mot 58) och Mer. Nästa händelse ligger bakom Mer (`10-mer-m.png`), och då krymper kapitelkortet till en remsa och klotet till cirka 150 px (nytt inom #5327).
- Före första kapitlet är det ännu en tredje väg: omslagskortets "Öppna första kapitlet" (och "Se språken") samt Följ-fältets Spela. På dator saknas Föregående/Nästa i fältet tills ett kapitel öppnats (`35-spola-d.png` mot `09-kap1-d.png`).
- Besökaren förväntar sig: en panel som säger var jag är och ger "‹ Föregående · Nästa ›" där jag läser.
- Förslag (en enda väg framåt):
  1. **Kapitelkortet äger Föregående, Nästa och Spela.** Lägg en fast fot i kortet: `‹ Föregående   3 av 37   Nästa ›` och en liten Spela/Pausa. Det är det besökaren redan tittar på, och 44 px-ytor ryms.
  2. **Följ-fältet krymps till status** när ett kapitelkort är öppet: temats namn (ellipsis) och "Lämna". På mobil göms fältet helt medan kortet står (kortets kryss = "stäng kortet", inte "lämna temat"; "Lämna temat" flyttas in i kortets meny).
  3. "Spola tiden" och "Om temat" flyttas till en "⋯"-meny i kortets huvud (eller bort från mobil; Om temat = omslaget, som redan nås med Omslag).
  4. Ett ord: Kapitel (inte "händelse") i både kort och knappar.
- Skärmbilder: `08-sprak-m.png`, `09-kap1-m.png`, `10-mer-m.png`, `09-kap1-d.png`, `35-spola-d.png`.

**3. Tre ord för samma sak: ämne, tema, tur (B för M1, hög = beslut)**
- Var: Välj ett ämne, Sök → Teman (22), Hjälp.
- Händer: "Välj ett ämne" ger åtta ämnen plus **Personer** och **Kvinnors historia**, som egentligen är två av de 22 teman. Sök har en grupp **Teman (22)** (varje tema har raden "Ämne: Kultur och arkitektur · 37 händelser"). Chevronen vid varje ämne heter "Turer och teman: …" men öppnar en lista som heter "Turer i ämnet (4)". Hjälp säger "Teman … finns under Välj ett ämne", men 20 av 22 teman finns bara i Sök. Första raden i ämnesarket heter "Samtidigt: alla ämnen" och krockar med knappen **Samtidigt** uppe till höger (en pågående-lista), som i sin tur skiljer sig från Visste du?-kortets "Händer nära i tid".
- Förväntar sig: ett ställe att välja urval på, med ett ord.
- Förslag, i ordning efter kostnad:
  - **Låg:** döp om första raden till "Alla ämnen"; ändra Hjälp-raden så att den säger "Sök → Teman" (eller flytta temana, se nästa punkt).
  - **Medel/beslut:** lägg de 22 temana som underrader under sitt ämne i samma ark (data säger redan vilket ämne varje tema hör till) och ta bort gruppen Teman ur Sök (kombination A, V6). Personer och Kvinnors historia hör då till ämnena i stället för att ligga som två egna ▶-rader. Valet av ett ord (ämne/tema/tur) är ett beslut.
- Skärmbild: `02-amne-m.png`, `02-amne-d.png`, `06-chevron-kultur-m.png`, `07-sok-m.png`, `15-btn-help-m.png`.

**4. Ämnes-Följ (Makt och riken m.fl.): få och konkurrerande kontroller (V, medel, M1)**
- Steg: Välj ett ämne → Makt och riken → Spela från 2600 f.Kr.
- Faktiskt: fältet har bara **Pausa/Fortsätt** och **Från början**; inga Föregående/Nästa, ingen "Lämna Följ" (utgången är krysset "Visa alla ämnen" vid ämnesknappen, nära botten). Stegningen sker av sig själv (cirka 12 s per händelse, mätt: 1 av 12, 2 av 12, 3 av 12 vid 18 s, 30 s och 36 s). Efter Esc visar knappen "Fortsätt" men raden säger fortfarande "Spelar … · 3 av 12". Den stora ▶ längst ned (aria "Spela upp tiden") ändrar inte läge medan temat spelar, så det finns två spelknappar med olika betydelse; pausrutan under uppspelning ("Pausad vid ett nytt Visste du?-kort … Fortsätt") är en tredje.
- Dator, efter Esc: Visste du?-kortet öppnas igen och trycker upp ämnespillret ovanpå Följ-rutan så att de **överlappar** (`23-efter-esc-d.png`; pill y 238–280, ruta y 190–272). Siffran går också från 12 till 13 händelser.
- Förväntar sig: Spela, Föregående, Nästa på ett ställe; status som stämmer.
- Förslag: använd samma kontrollrad som temana (Spela/Pausa, ‹ ›, Lämna). Statusraden ska säga "Pausad" när den är pausad. Låt Visste du?-kortet vara stängt i Följ (eller flytta ämnespillret och Följ-rutan i samma kolumn). Gör den stora ▶ till Pausa medan en Följ-uppspelning pågår (eller göm den).
- Skärmbild: `04-folj1-m.png`, `04-folj1-d.png`, `03-makt-m.png`, `23-efter-esc-d.png`, `40-tl-spelar-d.png`.

### Grupp B. Paneler som krockar

**6. Ämnesknappen och Visste du?-kortet ligger ovanpå andra paneler (V, låg, M5)**
- a) Årtalspanelen (penna): mobil: "Välj ett ämne" ligger ovanpå panelen och täcker epokknappen "Idag" (`29-ar-oppen-m.png`). Dator 1280×800: panelens epoklista och "Välj ett tidsintervall" ligger **bakom** Visste du?-kortet; bara fältet och Gå syns (`30-ar-d-d.png`). Dessutom visar tideräkningsväljaren "e.Kr." markerad medan året är 2600 f.Kr.
- b) Tur och lektion: Samtidigt är nedtonad med förklaring, men "Välj ett ämne" fungerar. Ett ämne som väljs mitt i en tur startar Följ ovanpå turen: turkortet, ämnes-Följ och faktarutan står samtidigt (`39-tur-amne-d.png`); på mobil ligger knappen halvt under turkortet (`38-lektion-start-m.png`).
- Förslag: dölj eller nedtona (samma mekanism som Samtidigt) "Välj ett ämne" medan tur, lektion eller årtalspanel är öppen; sätt panelen i ett lager över Visste du?-kortet; standardera tideräkningsväljaren till det aktuella årets era.

**7. Sök: återvändsgränder för årtal och tomma träffar (V, låg–medel, M1)**
- "1914-07-28" → "0 resultat" och "Inget namn innehåller …" (tomt; inget nästa steg); "1066" ger 30 händelser men ingen rad "Gå till år 1066". Datum går att skriva i årtalspanelen, men Sök nämner det inte.
- Förväntar sig: att Sök förstår ett årtal/datum eller säger vart man går.
- Förslag: om texten tolkas som år/datum, visa som första rad "Gå till 1066" (samma funktion som pennan). Vid 0 träffar: ett par förslag ("Prova ett land, ett krig eller skriv ett år").
- Skärmbild: `18-sok-5-19140728-m.png`, `18-sok-0-1066-m.png`.

**8. Källan syns inte vid första blicken (V, låg, M2)**
- Hastings: Sök → "Hastings" → resultat öppnar kortet; på mobil står arket halvt (Visa tid och plats, datum, två meningar) och källraden ligger under fållen; på dator ligger "Om bilden och källan" och "Källor och osäkerhet" under bilden. Nåbart med ett handtagsdrag/rullning och ett tryck på raden. Kombination A:s K1 (källan under texten, noll tryck) är inte uppfylld. Efter "Visa tid och plats" visas däremot källorna direkt i animationens ruta (bra).
- Tryck till vanliga mål: Sök 1; Samtidigt 1; byta ämne 2 (ämnesknappen + valet, eller pillen + valet); spela ett ämne 3; Hastings med källa 3–4 tryck plus rullning (mobil 4: Sök, resultat, handtag, källrad).
- Förslag: visa en källrad ("Källor · 2 · källkontrollerad") under första stycket i kortets halvläge.
- Skärmbild: `19-hastings-m.png`, `19-hastings-d.png`.

### Grupp C. Meny, dialoger och återvändsvägar

**9. Menyn har 12 poster och några förvirrande drag (Ö, låg, M1/M7)**
- Posterna: För lärare, Kartor (4 undervyer), Hjälp, Jordens historia, Språk, Större text, Om projektet, Källor, Inställningar, Om dina uppgifter, Skicka förslag, Börja om från början.
- **Samma globikon** på Jordens historia och Språk (`13-meny-m.png`). "Börja om från början" ligger bakom en tonad fälla på 400×800 och kräver rullning. Om-dialogen säger att "Skicka förslag" finns "i menyn Meny, under Dela", men det finns ingen grupp Dela. Om, Källor och Om dina uppgifter är tre närliggande dialoger som länkar till varandra (Om → Om källorna, Om dina uppgifter, Skicka förslag): dubbla vägar. På dator ligger "Skicka förslag" ensam i tredje kolumnen. Större text lämnar menyn öppen men får raden Meny att brytas till en andra rad i huvudet vid 400 px (`15-menu-big-text-m.png`).
- Förslag: byt ikon för Jordens historia; rätta texten ("under Dela"); ge menyn tre grupper (Utforska, Information, Inställningar); låt Börja om vara synlig utan rullning.

**10. Stäng-mönstret och träffytor (Ö, låg, M5)**
- Hjälp, Om, Inställningar, För lärare har både × uppe och "Stäng" nere; Om källorna har bara texten "Stäng" uppe; språkmenyn och Jordens läge har ingen stängknapp (ytterklick, flik). Länkraden i Om projektet är 24 px hög (Ko-fi-länken 16 px) mot kravet 44 px.
- Förslag: ett mönster (× uppe och Esc), ta bort den nedre Stäng när innehållet är kort; höj länkraden.
- Skärmbild: `15-btn-about-m.png`, `15-btn-sources-m.png`.

**11. Tillbaka och Escape ger inte alltid det man väntar sig (V, medel, M1/M5)**
- Mätt på dator: Välja ämnet Krig lägger 2 poster i historiken; efter Hastings gav Tillbaka år -1504 (inte "kortet stängt"), Tillbaka igen gav år -2599 **med ämnet Krig kvar**. Ämnet lämnas bara med krysset. I temat Språk och skrift: efter Nästa-Nästa-Föregående gav Tillbaka rätt år men visade **omslaget** (TEMA) i stället för kapitlet. Escape ×2 i temat stänger kortet men lämnar inte Följ (05-ux, flöde 8, säger "först kortet, därefter temat"; fältet stod kvar efter 800 ms). Escape lämnar Platt karta (bra) men inte Jordens läge (Tillbaka gör det).
- Förslag: låt Escape lämna Följ efter att kortet stängts; låt Tillbaka återställa kortet och ämnet (eller sluta pusha en post per år). Länken `#f=theme:teknik` utan `y` ignoreras tyst (start på 1325 utan meddelande, bara handskriven länk; låg).

### Grupp D. Visuellt som stör förståelsen

**12. Mörk rektangulär sky och text ovanpå klotet på mobil (V, låg–medel, nytt inom #5328)**
- Över klotet ligger en mörk ruta med hård höger- och underkant bakom årtalet (cirka 358×150 px, `27-crop.png`), och i Följ ligger meningar som "Vi hoppade från 2600 f.Kr. till 3400 f.Kr.", "Figurerna är illustrationer · mer", "Tom yta är ofta källbrist" ovanpå klotets etiketter och markörer, så att de skär mot "Hieroglyferna växer fram i Egypten" (`08-sprak-m.png`, `03-makt-m.png`). Detta kan vara det som DasKrokodil kallade "ett stort mörkt fält på toppen". Dator har samma skugga bakom årtalet i animationen (`20-visatid-a-d.png`).
- Förslag: byt den hårda rutan mot en radiell/linjär tonad gradient som slutar mjukt; samla tillfälliga rader (hoppade från, Figurerna…, Tom yta…) i en rad under årtalet i stället för ovanpå klotet.

**13. Kartor: Platt och Gammal karta (Ö, låg, M1/M5)**
- Platt karta har en knapp med **globikon** som heter "Hela världen" (återställer zoom); ikonen tolkas som "tillbaka till Glob". Vägen tillbaka är Meny → Kartor → Glob (tre tryck på mobil) eller Esc (dator). Gammal karta visar en ruta med "Täckning i nuvarande kartunderlag för den gamla kartan: 3 %" och "Ingen kartpost gäller ännu för det här året. Filsidorna nedan gäller dekorationerna": jargong, ingen utgång i vyn.
- Förslag: ikon för zoom-återställning (hus/ram), en synlig "Tillbaka till globen" i Platt och Gammal karta (som "Lämna jämförelsen"), enklare text.
- Skärmbild: `28-btn-flat-m.png`, `28-btn-discovery-m.png`, `43-platt-d.png`, `28-btn-compare-m.png` (Jämför: ok).

**14. Jordens läge (Ö, låg)**
- Samtidigt och Sök är nedtonade (`aria-disabled`) utan förklaring; årtal och ämnesknapp är borta. Flikarna Människans historia | Jordens historia visas bara här, så ingången (Meny) och utgången (flik) ser olika ut.
- Förslag: nedtonade knappar får förklaring vid tryck ("Gäller bara människans historia") eller göms; visa fliken som ett val också utanför läget, eller lägg "Tillbaka till människans historia" som en knapp.
- Skärmbild: `44-jorden-d.png`, `15-btn-earth-history-m.png`.

### Grupp E. Smått

**15. Tidslinjen (Ö, låg, M5):** ett tryck på spåret hoppar inte till året (mätt på dator: musklick mitt på spåret ändrade inte adressen); drag fungerar, årtalspennan är alternativet. En besökare som aldrig sett sidan kan vänta sig att trycka. Ej mätt på touch.

**16. Samtidigt-listan på mobil (Ö, låg, M1):** arket öppnas kompakt med en enda rad (Indusskriften) och utan meningen "55 händelser pågår år 2600 f.Kr., 16 till inom ±150 år", som dator visar. Fliken "Asien 19 | I bild" förklarar inte "I bild". Skärmbild `17-samtidigt-m.png`, `17-samtidigt-d.png`.

**17. Visste du?-kortets knappar (Ö, låg):** "Nästa kort" (1 av 2, krigskort) och "Nästa Visste du?" står på samma kort; "Spela"-pausrutan visar "Fortsätter om 2 …" avklippt (`40-tl-spelar-d.png`). Dessutom visar kortets innehåll en klippt knapprad ("Taipingupproret bröt ut 1850. Samtidigt i världen då:" och sedan en avskuren pill).

**18. Språkvyn (Ö, låg, M7):** fungerar (sv, en, de, touch och mus); jag kunde **inte återskapa den svarta rutan** som DasKrokodil beskrev efter att ha valt språk. Sedan "Se språken" visas hela vyn utan laddningsindikator (första ramen efter 100 ms är fortfarande temakortet), så en långsam enhet kan se tomt. På mobil rullar rubrik och flikar (Första texterna/Släktingar/Möten/Ensamma) ut ur bild när en språkpunkt väljs; bara "Lämna" står kvar (`25-grekiska-m.png`). Förslag: en synlig laddningsrad ("Laddar språkvyn …"), fasta flikar.

**19. Startvyns omflyttning (Ö, låg):** första tryck var som helst (även på Meny) tar bort startläget: "Välj ett ämne" hoppar från y=372 till y=536 på mobil och Visste du?-kortet fälls ihop. Skyddet mot missade tryck finns (klick räknas först), men flytten syns. Skärmbild `15-menu-lang-m.png`.

**20. Skicka förslag på 400×800 (Ö, låg):** valideringen är bra (felruta med länkar), men knapprad och sista fältets hjälptext ("500 tecken") hamnar utanför dialogens ram (`45-fb-tom-m.png`).

**21. Funktioner som beskrivs men inte syns (anmärkning, låg):** Turer (`btn-tour`), Kom igång (`btn-intro`), Quiz och Samtidighetsjakten (i För lärare) är dolda i nya sidan (`display:none` respektive `hidden`). Det stämmer med kombination A, men `docs/produkt/05-ux-oversikt.md` (Mer-menyn, flöde 4, rum-tabellen) beskriver dem fortfarande som nåbara.

**22. Namn som förvirrar (Ö, låg):** "Spola tiden" bredvid "Spela"; "Från början" (början av ämnet eller av året?); "Nästa händelse" (Följ-fältet) mot "Kapitel" (kortet); "Hela världen" (Platt karta); "Samtidigt: alla ämnen". Förslag i fynd 2, 3 och 13.

## 3. Vad som fungerar bra (ok)

- Startvyn har ett tydligt första val: den guldfyllda knappen "Välj ett ämne" är den enda högkontrastiga kontrollen och meningen "Dra i tiden och se vad som hände samtidigt i världen." står på klotet (M1). Tio kontroller syns ändå vid start (årtal, Samtidigt, Sök, Meny, två bildkort, Källor, Nästa Visste du?, Välj ett ämne, Spela).
- Ämnesarket: tydliga rader med antal, färgprickar och beskrivning; 44 px-ytor.
- Hastings-animationen: "Stoppa ögonblicket", "Stäng", Esc och slutbilden "Visa igen" (efter cirka 30 s) fungerar, källor står i rutan, och Esc går tillbaka till kortet.
- Skicka förslag och årtalspanelen ger tydliga felmeddelanden ("Skriv ett år eller ett giltigt datum", "Välj ett år mellan 100 000 f.Kr. och 2026").
- Felläge vid saknade datafiler: begriplig text och "Försök igen".
- Jämför två tider: tydlig, med "Lämna jämförelsen".
- Tillbaka-raden "Från 2600 f.Kr. · Tillbaka" efter ett hopp.
- Alla gester har synligt alternativ: dra i klotet (pilar/zoom i Platt karta), dra i tidslinjen (penna och Gå, epokknappar), dra ark (handtagsknapp och kryss).

## 4. Dator mot mobil

- Följ i teman: dator visar hela kontrollraden (men Föregående/Nästa först efter ett öppnat kapitel); mobil döljer allt utom Spela/Mer (fynd 2).
- Visste du?-kortet: dator = fliken/kortet fälls ihop till en pill; mobil = remsa med handtag (konsekvent), men fotens layout skiljer och går sönder på mobil (fynd 1).
- Samtidigt: dator = beskrivning + flikar + lista; mobil = kompakt ark med en rad (fynd 16).
- Årtalspanelens överlapp är olika (mobil: ämnesknapp ovanpå; dator: kortet ovanpå) (fynd 6).

## 5. Ej hunnet eller inte kunnat öppna

- Tidsresenären/uppdrag (nås via tur-slut eller Fortsätt med uppdrag; ej genomgången), Personer-ringarna (#5325), Samtidighetsjakten och Quiz (dolda).
- Mobiltryck på tidslinjens spår; liggande telefon; tangentbordsgenomgång; surfplatta.
- Transport och kommunikation, Miljö och Människoarter bland temana med kapitel (18 av 22 mättes med skript; Spelens historia och Krigare och vapen via en tidigare körning; Förintelsen har förvarning).
- Svarta rutan efter språkval i Språkvyn gick inte att återskapa.
- Röst/skärmläsare, långsam laddning med riktig nedkoppling.

## 6. Vad som kan rättas på en dag mot vad som kräver beslut

**Under en dag (CSS/liten JS):** 1, 6 (dölja ämnesknappen/kortet under panel), 7 (rad "Gå till år"), 8 (källrad i halvläge), 9 (ikon, texten "under Dela"), 10, 12 (gradient), 13 (ikon och Tillbaka-knapp), 18 (laddningsrad), 19, 20, delen av 3 som bara byter ord ("Alla ämnen", Hjälptexten), 22.

**Kräver DasKrokodils beslut:** 2 (vilken panel äger Föregående/Nästa/Spela; ändrat utseende), 3 (ett ord för ämne/tema/tur och om de 22 temana ska bo under ämnena; kombination A:s V6), 4 (hur Följ ska se ut och om Visste du? ska vila i Följ), 11 (Tillbaka-modell: vad ett steg ska vara), 21 (dokumentation eller återinföring av dolda funktioner).

## 7. Mål

M1 (förstå på en minut): 2, 3, 4, 7, 12, 16. M2 (källor synliga): 8. M3 (skola): 6b (tur/lektion), 21. M5 (fungerar överallt): 1, 6, 10, 11, 15, 20. M7 (språk): 18, 9 (menytexter på sv rättas i alla fem språk). M8 (kul): 12, 4.
