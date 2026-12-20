# Fyndkatalog: stor användargranskning 2026-12-20

Datum: 2026-12-20. Testad version: `main` 8cfe675. Huvudrapport: [2026-12-20-stor-anvandargranskning.md](2026-12-20-stor-anvandargranskning.md). Förra omgången: [fyndkatalogen 2026-12-11](2026-12-11-persona-test-fyndkatalog-3394.md) (fynd U-01 till U-30).

Underlag: 25 blinda körningar med 19 olika personor. Loggarna ligger i [persona-omgang-2026-12-20/loggar/](persona-omgang-2026-12-20/loggar/) och instrumentets mätningar i [persona-omgang-2026-12-20/matning/](persona-omgang-2026-12-20/matning/). Personakorten finns i [personer/](personer/).

## Så läser du katalogen

- **Körning** skrivs som `p4-liggande st 5`: persona, enhet och stegnumret i loggen.
- **Bevisnivå** följer förstudien (avsnitt 3 punkt 8):
  - **uppmätt** betyder att instrumentet mätte det (`matning/*.json`).
  - **bekräftat** betyder uppmätt, eller sett av minst två olika personor. Samma persona på flera enheter räknas som en: p1 ×2, p2 ×2, p4 ×2, p6a ×2 och p12 ×3.
  - **hypotes** betyder att bara en persona såg det.
  - **kod** betyder att jag har läst koden och sett att mekanismen finns. Det höjer inte nivån.
- **Irritation** är personornas egen skala 1–5. Jag anger spannet de gav.
- **Kostnad:** liten = under en timme och en fil, medel = några timmar och flera filer, stor = dagar eller design.
- **Beslut:** ja betyder att DasKrokodil måste säga ja, eftersom det ändrar utseende, funktion eller ett tidigare beslut. Ny gränssnittstext ska alltid in i alla fem språkfilerna.
- **Issue:** jag har sökt med `gh api search/issues` på nyckelord. "Inget hittat" betyder att sökningen inte gav något, inte att det säkert saknas.
- **Instrumentet** mäter bara sidans sista läge i varje körning (`sista_mått`). Döda klick och konsolfel räknas över hela körningen.
- **Fakta** bedömer personorna aldrig. Deras frågor om fakta står bara i avsnitt H.

---

## A. Topp 30

### S-01 Samtidigt är tom vid start, och "av" ser påslaget ut
- **Problem:** Första trycket på Samtidigt ger "Händelser är avstängda, så listan är tom". Man måste först trycka "Slå på Händelser". Märket "av" är guldfärgat och ser påslaget ut. Den som nyss har läst en händelse förstår inte varför händelserna är "avstängda".
- **Var:** alla enheter och alla språk.
- **Bevis:** 12 personor:
  - p1-iphone st 4
  - p3 st 2
  - p5 st 5–6 (panelen kom först efter nästa tryck)
  - p6c st 7
  - p8a st 12–15
  - p8b uppg 2
  - p8c st 1 ("ser ut som en påslagen gul knapp")
  - p10a st 5, p10b st 11, p10c st 5 (alla tre: "jag hade nyss läst en händelse")
  - p12-android st 3, p12-ipad st 1, p12-iphone st 3
  - Bara i p1-dator slogs Samtidigt på av sig självt, när en sökträff öppnades (st 8).
- **Bevisnivå:** bekräftat. **Irritation:** 3–4.
- **Förslag:** Låt ett tryck på Samtidigt slå på Händelser direkt. Gör märket "av" grått, inte guld. Utan att något beteende ändras: byt panelens text till "Här visas vad som pågick samtidigt. Tryck för att visa händelserna."
- **Kostnad:** liten. **Beslut:** ja för att slå på automatiskt (det rör startvalet från 2026-12-10), nej för färg och text.
- **Issue:** #3404 (stängt, gällde märket "0"), #3641 (öppet, Samtidigt-märket).

### S-02 Rutan Dagens citat stör på startsidan
- **Problem:** Ett citat från 1893 visas vid 1325, och även vid 793 och 40 000 f.Kr. På iPad ligger rutan halvt under Visste du?-kortet och är avklippt. Den tar tangentbordsfokus före menyerna. Krysset är litet.
- **Var:** alla enheter, mest iPad och dator.
- **Bevis:** 11 personor:
  - p2-projektor st 0
  - p2-ipad st 0 och 8 (irritation 4)
  - p3 st 1 (4) och st 8
  - p5 st 0
  - p6b st 0 (4)
  - p7 st 1
  - p8a st 1–10 (citatet ligger före menyn i Tab-ordningen, 11 Tab till menyn)
  - p9 st 3
  - p10a st 0
  - p11 st 0
  - p12-ipad st 0 och 7
  - p6c förstod inte "Dagens citat ▾".
  - **Uppmätt:** I p2-ipad-liggande överlappar sidhuvudet Visste du?-kortet med 51 716 px², och citatets länkar "Källa" och "Visa originalet" ligger under kortets bildtexter. Krysset är 28×28 px i p2-ipad, p6c, p12-iphone och p13.
- **Bevisnivå:** bekräftat och uppmätt. **Irritation:** 2–4.
- **Förslag:** Låt citatet börja hopfällt som en rad, "Dagens citat ▾". Visa årtalet tydligt ("Citat från 1893"). Krysset ska vara minst 44 px. Lägg rutan efter menyerna i Tab-ordningen.
- **Kostnad:** liten till medel. **Beslut:** ja (ändrar startvyn).
- **Issue:** #566 (öppet, funktionen Dagens citat).

### S-03 Översättningsnotisen täcker kortet, och krysset stänger kortet också
- **Problem:** Efter språkbyte lägger sig notisen "Übersetzung in Arbeit" över detaljkortets rubrik och kryss. När man stänger notisen försvinner även kortet man läste. På mobil täcker notisen årtal och rubrik vid varje språkbyte.
- **Var:** dator 1440, iPhone och Android i de, es och fr.
- **Bevis:**
  - p10a st 3–4 och p10c st 3–4: två personor, samma tryck på krysset (1403,202), båda tappade kortet.
  - p10b st 3
  - p12-android st 12–14 och 23
  - p12-iphone st 13 och 29
- **Bevisnivå:** bekräftat. Orsaken är inte utredd. **Irritation:** 3–4.
- **Förslag:** Krysset ska bara stänga notisen (felrättning). Lägg notisen i språkmenyn eller längst ned, inte över kort. Låt den försvinna av sig själv efter några sekunder.
- **Kostnad:** liten. **Beslut:** nej för felrättningen, ja om notisen flyttas.
- **Issue:** #3411 (öppet, översättningspass) gäller texterna, inte detta.

### S-04 "Fortsätt läsa ↓" ligger över texten i tur- och lektionskort
- **Problem:** Brödtexten klipps under en tonad rad med "Fortsätt läsa ↓". Nästa-knappen ligger längre ned i rullningen. På Android förväxlas "Weiter" och "Weiterlesen", som står bredvid varandra.
- **Var:** iPhone stående och liggande, Android, dator.
- **Bevis:** 5 personor:
  - p4-iphone st 2, 8–9 och 33
  - p4-liggande st 2–5 (irritation 4–5)
  - p10b st 17–18
  - p10c st 10–11
  - p12-android st 19 och 26–28 (tre tryck på Weiter gav ett steg)
  - p12-iphone st 10, 36, 43 och 46
  - **Uppmätt:** I p10b överlappar tur-raden ("Seguir leyendo ↓") etiketterna på kartan med 5 414 px².
- **Bevisnivå:** bekräftat. **Irritation:** 2–5.
- **Förslag:** Gör "Fortsätt läsa" till en rad under texten, inte över den. Lås Nästa i kortets fot så att den alltid syns. Byt "Weiterlesen" till "Mehr lesen".
- **Kostnad:** liten till medel. **Beslut:** nej.
- **Issue:** inget hittat.

### S-05 Samtidigt-panelens siffror går inte ihop
- **Problem:**
  - Knappen, rubriken och flikarna visar olika tal, till exempel 64, 95 och 53+33+29+24+20. "Hände år 1325 1" läses som ett årtal.
  - Flikraden klipps vid högerkanten, och man ser inte att den går att svepa.
  - En förvald flik (Afrika) förklaras inte.
  - Siffran på knappen ändras av sig själv.
- **Var:** alla enheter.
- **Bevis:**
  - Siffror: p1-iphone st 5, p5 st 7, p6a-iphone st 3, p6a-android st 3, p8b uppg 2, p8c st 2, p10b st 12, p10c st 6, p12-android st 4, p12-ipad st 21, p12-iphone st 17–19 (där ändrades inte fliktalen när året gick från 1428 till 1431).
  - Avklippt flikrad: p1-iphone st 5, p6a ×2, p10b st 12, p12-android st 4. Kategoriraden i p8c st 8–9 gick inte att svepa.
  - Förvald Afrika: p3 st 3, p8a st 12–15, p8b, p12-android st 4.
  - Siffran ändrades själv: p2-ipad st 6, p3 st 12, p6b st 8, p9 st 9 och 11.
  - Sammanlagt 11 personor.
- **Bevisnivå:** bekräftat. Att fliktalen inte uppdateras är en hypotes (bara p12). **Irritation:** 2–4.
- **Förslag:**
  - Tona ut flikraden mot kanten så att man ser att den fortsätter.
  - Lägg en rad "Visar Afrika, där mest pågår just nu".
  - Låt märket visa samma tal som listans rubrik.
  - Skilj tal från rubrik med kolon ("Hände år 1325: 1").
- **Kostnad:** liten till medel. **Beslut:** nej.
- **Issue:** #3641 (öppet). U-07 kvarstår.

### S-06 Ingen förstår symbolerna och siffercirklarna på kartan
- **Problem:** Kronor, kors, trianglar och ringar med siffror förstås inte. Teckenförklaringen finns i Lager ("Vad betyder symbolerna?"), men ingen persona öppnade den.
- **Var:** alla enheter.
- **Bevis:** 11 personor:
  - p1-dator (orden hon inte förstod) och p1-iphone
  - p2-projektor st 3 (irritation 4)
  - p2-ipad st 3
  - p4-liggande ("räknarbubblor", 3)
  - p6b st 8
  - p8a
  - p9 st 12
  - p10a st 6 och 10
  - p11
  - p12-iphone st 5
  - p13
  - p12-ipad såg länken i Lager (st 5) men öppnade den inte.
- **Bevisnivå:** bekräftat. **Irritation:** 2–4.
- **Förslag:** Lägg en "?"-länk till teckenförklaringen i tidslinjens teckenrad och i Hjälpens första vy. Ge klusterringen texten "N händelser här" i stället för bara en siffra.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** #3416 (stängt: förklaringen finns men hittas inte). U-19 kvarstår.

### S-07 Liten text finns kvar på dator, projektor och iPad
- **Problem:** Instrumentet mätte text under 12 px i ytor som har tillkommit eller ändrats sedan förra rättningen.
- **Var:** dator, projektor, iPad liggande.
- **Bevis:**
  - **Uppmätt:**
    - Turkortets huvud: 11 px för steget, 11,5 px för namnet och 11 px för kapitlet (p8b, p10a, p10c).
    - Krigsfokus: kapitelnamnen 9,5 px, "Pauser:" 11 px (p1-dator, p1-iphone).
    - Visste du?-årtalet `ff-year` 11 px (p2-projektor, p2-ipad-liggande).
    - Teckenförklaringen för riken: "Kolonialvälden" 10,5 px och "Läs om religionerna" 11 px (p11).
  - Personor: p2-projektor (irritation 3: "för små/svaga på projektor"), p2-ipad, p3, p4, p6a, p8c, p13, p1-dator.
- **Bevisnivå:** uppmätt och bekräftat. **Irritation:** 2–3.
- **Förslag:** Sätt minst 12 px på `.tour-progress`, `.tour-name`, `.tour-chapter`, `.chap-label`, `.wp-label`, `.ff-year` och `.el-heading`.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** #3408 och #3608 (stängda). Det här är nya ytor.

### S-08 Teckenraden under tidslinjen är för liten och obegriplig
- **Problem:** Raden "Tecken ● händelse ◆ Visste du? ▌resa // ny skala" ligger mot skärmens nederkant, halvt avklippt. Orden "ny skala", "Maßstabswechsel" och "autre échelle" förstås inte.
- **Var:** alla enheter.
- **Bevis:**
  - 8 personor: p1-dator st 4, p3 st 11, p4-liggande st 17, p6a-android st 4e, p8b uppg 6, p10a st 9, p10b st 17, p10c st 10. Också p12-android.
  - **Uppmätt:** knappen "Tecken" är 49×14 px (p1-iphone, p4-iphone, p6a-iphone, p8b) och "Zeichen" eller "Légende" 56×14 px (p10a, p10c).
- **Bevisnivå:** uppmätt och bekräftat. **Irritation:** 2–3.
- **Förslag:** Minst 12 px text och 44 px träffyta. Byt "ny skala" till "skalan byts här". Raden ska ha luft till nederkanten.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** #3407 (stängt, bottenremsan). Överlappet från U-11 sågs inte nu, men teckenraden är ny.

### S-09 Menyn på mobil är lång, klipps nedtill och öppnas där man lämnade den
- **Problem:** Hjälp, Kom igång och "För skolan" ligger under skärmkanten, och inget visar att menyn går att rulla. Menyn minns var man rullade, så Vy hamnar utom synhåll. Mushjulet rullar den inte, men svep fungerar.
- **Var:** iPhone, Android, liggande.
- **Bevis:** 6 personor:
  - p1-iphone st 12–13 och 21–22 (irritation 3)
  - p4-liggande st 8–10 och 21–26 (4)
  - p6a-iphone st 6, p6a-android st 4a
  - p10b st 5–6 och 14
  - p12-android st 2 och 15–17
  - p12-iphone st 2, 26–28 och 37–41 (4)
  - p13 st 2 och 15
- **Bevisnivå:** bekräftat. **Irritation:** 2–4.
- **Förslag:** Öppna menyn överst varje gång. Lägg en skugga nedtill som visar att den fortsätter. Hjälp och Kom igång bör ligga högre upp.
- **Kostnad:** liten. **Beslut:** nej för skuggan och toppläget, ja för ny ordning i menyn.
- **Issue:** inget hittat.

### S-10 Uppspelningen: korten pausar, pausen kommer sent och listan ändras medan man läser
- **Problem:**
  - Uppspelningen stannar vid ett nytt Visste du?-kort med texten "Fortsätter om 12 …", som klipps.
  - Paus stoppar inte direkt.
  - Under en öppen panel fortsätter tiden, så listan byter innehåll medan man läser.
  - Ett Visste du?-kort dyker upp mitt i krigsuppspelningen.
  - ▶ gav en gång ingen synlig reaktion.
- **Var:** iPhone, Android, iPad, dator 125 %.
- **Bevis:** 6 personor:
  - p6a-iphone st 2 och 4 (irritation 4)
  - p6b st 4–7 (året gick 1348 → 1366 → 1428 efter paus)
  - p9 st 1 och 11 (pausen stoppade cirka 17 000 år för sent)
  - p12-android st 7–8
  - p12-iphone st 15–16 ("Continúa en 14 …")
  - p1-iphone efter st 18 (4)
  - p6c st 2 (▶ dött)
- **Bevisnivå:** bekräftat. Fördröjningen kan bero på testmiljön, eftersom en skärmbild tar flera sekunder vid hög hastighet (som i gnällpass 2026-12-14, fynd 14). Den bör mätas innan något görs. **Irritation:** 2–4.
- **Förslag:** Pausa uppspelningen när en panel öppnas. Skriv nedräkningen hel ("Fortsätter om 12 s"). Inga Visste du?-kort under krigsuppspelning. Mät pausfördröjningen på en riktig enhet.
- **Kostnad:** liten till medel. **Beslut:** nej.
- **Issue:** inget hittat. U-23 kvarstår.

### S-11 Ingen hittar en väg hem, och "Återställ vyn" nollställer inte allt
- **Problem:** Personorna letade efter Hem, Början eller Börja om och hittade det inte. "Återställ vyn" finns längst ned i Mer. Den fungerar (p9), men ingen letar där. Den behåller Platt karta och har ingen ångra.
- **Var:** alla.
- **Bevis:** 6 personor:
  - p6a-android st 4–5 och p6a-iphone st 6–14 (Nora hittade bara början genom att svepa tidslinjen)
  - p4-iphone st 23–27 (irritation 4)
  - p12-android st 32 och 49
  - p12-ipad st 29 (behöll Platt karta)
  - p9 st 17 (räddade, men utan fråga och utan ångra)
  - p6b ("Börja här"-knapp)
- **Bevisnivå:** bekräftat. **Irritation:** 2–4.
- **Förslag:** Byt namnet till "Börja om från början". Låt den nollställa Platt karta också (felrättning). Visa "Ångra" i 5 sekunder.
- **Kostnad:** liten. **Beslut:** nej för namn och felrättning, ja för att flytta den överst i Mer (beslut 6).
- **Issue:** #3415 (stängt). U-04 och U-30 löstes delvis.

### S-12 När man öppnar Mer eller en annan panel stängs kortet man läste
- **Problem:** Mer-menyn stänger det öppna händelsekortet. Bildrutan i lektionen försvinner när man öppnar Mer.
- **Var:** dator, iPad.
- **Bevis:** 6 personor:
  - p1-dator st 23
  - p7 st 10 och 14 (irritation 3)
  - p9 st 16
  - p12-ipad st 14 och 26
  - p8a st 22
  - p2-ipad st 6 och p2-projektor st 6 (bildrutan stängdes av sig själv)
- **Bevisnivå:** bekräftat. **Irritation:** 2–3.
- **Förslag:** Mer är en meny och inte en panel, så låt den lägga sig över kortet utan att stänga det. Behåll regeln att paneler ersätter varandra (behåll-listan).
- **Kostnad:** liten till medel. **Beslut:** nej.
- **Issue:** inget hittat.

### S-13 Knappen (i) vid "två källor stämmer" ger inget synligt
- **Problem:** Personorna trycker på (i) för att förstå "två källor stämmer" och ser ingen förändring.
- **Var:** dator.
- **Bevis:** 4 personor:
  - p1-dator st 22 (irritation 3)
  - p7 st 9 (4)
  - p11 st 19 (kortet hoppade)
  - p5 ("öppnade inte")
  - Kod: `js/ui/panel.js` rad 559 fäller ut rutan `#review-help` under raden. Den hamnar troligen utanför synfältet. Det är inte uppmätt.
- **Bevisnivå:** bekräftat. **Irritation:** 3–4.
- **Förslag:** Rulla in rutan när den öppnas, som källistan gör sedan #3405.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** inget hittat.

### S-14 Bildtexter och etiketter klipps med "…" eller vid kanten
- **Problem:** Bildtexter i kort klipps ("so…", "Goldklumpen in …", "av Joh…"). Etiketten ILLUSTRATION ligger över bildtexten. Etiketter på globen klipps vid högerkanten.
- **Var:** alla.
- **Bevis:** 8 personor:
  - p1-dator st 16, p1-iphone st 3
  - p2-ipad st 3
  - p3 st 8 och 11
  - p10a st 3 och 9–10
  - p10b st 9
  - p10c st 3
  - p11 st 6
  - p12-ipad st 13 och 17
  - Etiketter vid kanten: p6a-iphone st 14, p12-android st 14, 32 och 36, p12-iphone st 12.
- **Bevisnivå:** bekräftat. **Irritation:** 2–3.
- **Förslag:** Låt bildtexten radbrytas i stället för att klippas. Lägg ILLUSTRATION ovanför bildtexten. Etiketter nära kanten ska flyttas inåt.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** inget hittat.

### S-15 Etiketter på globen hamnar under menyknapparna och årtalet
- **Problem:** Etiketter och klusterringar ligger under Samtidigt, Teman och årtalet, eller under rutan "Länder och landskap här".
- **Var:** iPad, dator, iPhone.
- **Bevis:**
  - p3 st 12 ("Polos…" bakom Samtidigt)
  - p10a st 10 ("Das Wassergrab von Levánluhta" bakom Themen)
  - p9 st 12 (etikett över Samtidigt)
  - p6b st 8 (kortets rubrik skärs av av Mehr och kaffeknappen)
  - **Uppmätt:**
    - I p11 täcks ett kluster av knappen Teman.
    - I p6a-iphone täcks ett kluster av årtalet "98 000" och en etikett av "Länder och landskap här".
    - I p10a och p8b täcks ett kluster av tidsraden.
- **Bevisnivå:** uppmätt och bekräftat. **Irritation:** 3–4.
- **Förslag:** Låt etiketterna undvika en marginal kring sidhuvudet och tidsraden, på samma sätt som de redan undviker skärmkanten.
- **Kostnad:** medel. **Beslut:** nej.
- **Issue:** inget hittat.

### S-16 iPad: Visste du?-kortet och citatet täcker halva globen vid start
- **Problem:** På mobil börjar kortet numera hopfällt (#3412). På iPad är det fortfarande stort, och citatrutan ligger bakom det.
- **Var:** iPad stående och liggande.
- **Bevis:**
  - p2-ipad st 0, 1 och 8 (irritation 3–4)
  - p3 st 1 och 9 (4)
  - p9 vid start
  - p12-ipad st 0 och 7
  - **Uppmätt:** I p2-ipad-liggande är bara 29 % av globen fri och kortet överlappar sidhuvudet med 51 716 px². I p3 mättes fyra överlapp mellan etiketter och kortet.
- **Bevisnivå:** uppmätt och bekräftat. **Irritation:** 3–4.
- **Förslag:** Börja hopfällt även på iPad, alltså upp till en viss bredd.
- **Kostnad:** liten. **Beslut:** ja (utvidgar beslutet i #3412).
- **Issue:** #3412 (stängt, gällde bara mobil).

### S-17 Lektions- och turläget är rörigt
- **Problem:**
  - Ett händelsekort öppnas av sig självt bredvid stegkortet och säger nästan samma sak.
  - Etiketter som inte hör till lektionen dyker upp ("Titanic sjunker", "Island blir ett suveränt kungarike").
  - Saker försvinner av sig själva.
  - Hjälpen hamnar under lektionskortet.
- **Var:** projektor, iPad, iPhone, dator.
- **Bevis:** 5 personor:
  - p2-projektor st 3 och 6 (irritation 4: "ostadigt framför klass")
  - p2-ipad st 3 och 6
  - p4-iphone st 6 (4)
  - p12-ipad st 10, 11, 13 och 17
  - p10a st 9–10
  - p3 st 11
  - **Uppmätt:**
    - "Titanic sjunker" överlappar lektionsbandet med 4 712 px² (p4-liggande).
    - Händelsekortet överlappar tidsraden med 9 485 px² (p8b, p10a).
- **Bevisnivå:** uppmätt och bekräftat. **Irritation:** 2–4.
- **Förslag:** Visa bara stegkortet i lektionsläge och lägg händelsekortet bakom en knapp. Dölj etiketterna "nära i tid" under en lektion.
- **Kostnad:** medel. **Beslut:** ja (ändrar lektionsläget).
- **Issue:** inget hittat.

### S-18 Länken "Visste du? → 491 f.Kr." förstås inte
- **Problem:** Länken leder till ett helt annat år och förklaras inte. Den visas även vid 1431 och 1950.
- **Var:** alla.
- **Bevis:** 6 personor:
  - p1-dator vid start ("pyttesmå")
  - p2-projektor (orden han inte förstod)
  - p6a-iphone (samma)
  - p9 (samma)
  - p11 (bryts över två rader)
  - p12-iphone st 19 och p12-ipad st 29
- **Bevisnivå:** bekräftat. **Irritation:** 2.
- **Förslag:** Skriv "Nästa Visste du?: 491 f.Kr." eller "Hoppa till nästa: 491 f.Kr.".
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** inget hittat.

### S-19 Tur eller lektion: raden fälls ut i stället för att starta, och de två knapparna förklaras inte
- **Problem:** Ett tryck på turens namn fäller bara ut raden. "Starta turen" och "Starta som lektion" står bredvid varandra utan förklaring. Förklaringen finns bara i den långa introtexten.
- **Var:** alla.
- **Bevis:** 8 personor:
  - p2-projektor st 2, p2-ipad st 2
  - p3 st 10 (irritation 3)
  - p4-iphone st 26, p4-liggande st 30
  - p12-ipad st 9
  - p10a st 8
  - p10b st 16
  - p8b uppg 6 (rubrikerna i Turer är stycken, inte rubriker)
- **Bevisnivå:** bekräftat. **Irritation:** 1–3.
- **Förslag:** Lägg en rad under knapparna: "Tur: du bläddrar själv. Lektion: för klassrummet, menyerna döljs." Ge rubrikerna i Turer rubrikroll.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** #3417 (stängt).

### S-20 Översättningen: rester, skolsystem och svensk text för skärmläsare
- **Problem:**
  - "off" står på engelska i es och fr.
  - Varningen i språkmenyn finns bara på svenska.
  - "bêta/Beta/beta" stavas på tre sätt.
  - "Historia-globen" är inte översatt.
  - "årskurs 7–9" har blivit "Klassen 7-9", "cursos 7-9" och "classes 7-9", vilket är svenskt skolsystem.
  - Turtexterna blandar du och Sie.
  - Datum står i ISO-form i tysk text.
  - Klustrens namn för skärmläsare är svenska i de och es.
- **Var:** de, es, fr.
- **Bevis:**
  - p10a st 1, 7, 8–9 och 10
  - p10b st 2, 4 och 13–15
  - p10c st 1, 2 och 7
  - p12-ipad st 11–12, p12-iphone st 11 (stavningen av beta)
  - **Uppmätt:** Klusternamnen börjar med "N händelser nära varandra" på svenska i p6b, p10a, p12-android (de) och i p10b, p12-iphone (es). "pågår vid år" står på svenska i p12-android.
  - **Kod:** Texterna är hårdkodade i `js/controllers/labels.js` rad 134 och `js/layers/events.js` rad 69, medan `cluster.listLabel` är översatt. Märket "off" kommer från `data/vyer.json` rad 20 (`badgeOff`: es "off", fr "off").
- **Bevisnivå:** uppmätt och bekräftat (+ kod). **Irritation:** 1–3.
- **Förslag:** Ett översättningspass. Flytta de två hårdkodade strängarna till `data/ui/*.json`. Skriv beta lika i alla språk. Visa varningen på det valda språket.
- **Kostnad:** liten. **Beslut:** nej för resterna, ja för skolnivån (se beslut 10).
- **Issue:** #3411 (öppet). U-21 kvarstår.

### S-21 Träffytorna är fortfarande små (uppmätt)
- **Problem:** Många mål är mindre än 44 px på pekskärm.
- **Var:** mobil och iPad, plus tidslinjen överallt.
- **Bevis:**
  - **Uppmätt:**
    - Klusterringar 28×28 px: 16 st i p12-iphone, 11 i p4-liggande och 10 i p3. Dessutom p1-iphone och p10b.
    - Rikssymboler 26×26 px: 9 st i p4-liggande.
    - Tidslinjens punkter 6×6 px och spann 2–4 px höga: 119 och 41 st i p5, 67 i p12-android.
    - Resebågar 3×16 px: 44 st i p9.
    - Dagens citat-krysset 28×28 px.
    - Låsta tidsknappar 41×34 px (p4-iphone, p10b) och tidsknappar 37×44 px på Android (p6a, p12).
    - Tidslinjen har 74 markeringar, de minsta 13×13 px.
  - Personor: p9 (barnet missade), p8c (ikonerna "ca 12 px").
- **Bevisnivå:** uppmätt. **Irritation:** 2–4.
- **Förslag:** Ge klusterringar och kryss en osynlig träffyta på 44 px, och låsta tidsknappar 44 px höjd.
- **Kostnad:** liten till medel. **Beslut:** nej.
- **Issue:** #3408 (stängt), #3603 (öppet, Firefox).

### S-22 Första intrycket: ingen rad säger vad sidan är
- **Problem:** Startsidan förklarar inte vad det är eller vem den är till för. Lucía fick svaret först i Om projektet, och Marc fick det inte alls på franska.
- **Var:** alla.
- **Bevis:** 6 personor:
  - p2-ipad st 0 (irritation 3)
  - p3 st 1 (4)
  - p10b st 1–7
  - p10c uppg 2
  - p6b ("Börja här")
  - p1-dator (önskade ett välkomstkort)
  - p11 såg ingen avsändare på startsidan (st 0)
- **Bevisnivå:** bekräftat. **Irritation:** 2–4.
- **Förslag:** En rad under titeln: "Se vad som hände samtidigt i världen. Dra i tiden." På alla fem språk.
- **Kostnad:** liten. **Beslut:** ja (startvyn).
- **Issue:** inget hittat. U-18 kvarstår.

### S-23 Kort och ark är för låga: 1–3 rader i liggande läge, zoom 200 och på liten mobil
- **Problem:**
  - Detaljarket visar bara rubriken eller tre rader, och bilden kommer före texten.
  - Lektionskortet i liggande läge är två rader högt.
  - Ett ark krymper till en remsa på en rad.
- **Var:** iPhone stående och liggande, zoom 200 %.
- **Bevis:**
  - p4-iphone st 13–14 (arket cirka 150 px, irritation 4)
  - p4-liggande st 1–5, 14 och 18 (5)
  - p8c st 4–6 (4)
  - p6a-android st 2
  - **Uppmätt:** Fri glob är 13 % i p4-liggande, med 20 täckta och 32 små mål. Fri glob är 11 % i p8c, och Samtidigt-panelen överlappar tidsraden med 72 352 px².
- **Bevisnivå:** uppmätt och bekräftat. **Irritation:** 3–5.
- **Förslag:** Öppna arket halvhögt med brödtexten först och bilden under. Dölj tidsknapparna i lektionsläge när skärmen ligger ned.
- **Kostnad:** medel. **Beslut:** nej.
- **Issue:** #3407 (stängt, bildhöjd). U-16 och U-22 kvarstår.

### S-24 Spela i Följ plats stannar direkt och står still
- **Problem:**
  - Spela stannar vid första händelsen och står still tills man trycker Fortsätt. Texten som säger det är liten.
  - Fortsätt hoppar 3 300 år på en sekund.
  - Kartan visar inte var pausen hände.
  - Fem olika knappar tar en ut, och de betyder olika saker.
- **Var:** iPhone 14 Pro, iPad, iPhone liggande.
- **Bevis:**
  - p13 st 7, 14, 15 och 24 (irritation 4)
  - p12-ipad st 5 ("Spela gjorde inget")
  - p4-liggande st 17 ("står still")
  - I krig fungerade det bra: p1-dator st 15–20, "känns som ett spel".
- **Bevisnivå:** bekräftat. **Irritation:** 3–4.
- **Förslag:** Skriv före start "Spelar fram till varje händelse och stannar där". Låt Spela rulla i tempo fram till första pausen. Ringa in pausens plats. Ha en enda "Sluta följa", samma ord överallt.
- **Kostnad:** medel. **Beslut:** ja. Gnällpasset 2026-12-14 ville ha just "står still tills du trycker", så det här krockar med det.
- **Issue:** #3557 (stängt), #1474 (öppet, pausraden).

### S-25 Sök: det gamla sökordet ligger kvar, och Enter hoppar utan träfflista
- **Problem:** Det gamla ordet ligger kvar i fältet, till exempel "pyramid" i kombination med Krig, eller "Sverigeslaveri". Enter hoppar till första träffen utan att visa listan.
- **Var:** dator, iPhone.
- **Bevis:** 4 personor:
  - p1-dator st 9–10 (irritation 3)
  - p11 st 14, 17 och 18 (3)
  - p13 st 8–9 och 18–23
  - p6b st 7–8: inga träffar syntes medan han skrev på tyska, Enter hoppade.
  - p9 st 13 tyckte däremot att det var bra att ordet fanns kvar.
- **Bevisnivå:** bekräftat. **Irritation:** 1–4.
- **Förslag:** Markera det gamla ordet när panelen öppnas, så att ny text ersätter det men det går att behålla. Visa listan vid Enter.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** inget hittat. U-24 kvarstår.

### S-26 Dela: bekräftelsen syns nu, men inte länken
- **Problem:** Rutan "Länken är kopierad" syns, men man ser inte länken eller vart den leder (år, krig, lektionssteg). Det finns ingen QR-kod för klassen. Rutan täcker tur- och följraden.
- **Var:** dator, iPhone, projektor, iPad.
- **Bevis:** 3 personor:
  - p1-dator st 24, p1-iphone st 25–27
  - p2-projektor st 7 (irritation 3), p2-ipad st 7
  - p5 st 10
- **Bevisnivå:** bekräftat. **Irritation:** 2–3.
- **Förslag:** Visa länken och en rad i rutan, till exempel "Öppnar 449 f.Kr., Perserkriget". QR i lektionsläget är ett beslut (se beslut 9).
- **Kostnad:** liten (rad), medel (QR). **Beslut:** nej för raden, ja för QR.
- **Issue:** #3406 (stängt). U-05 är löst.

### S-27 "GRAFISK SYMBOL" står där bilden borde vara
- **Problem:** En stor färgad ruta med en ikon och texten GRAFISK SYMBOL står i stället för en bild. Det gäller mammutarna, Berlinblockaden och Mackenzie. Barnet trycker på den och inget händer.
- **Var:** iPad, zoom 200, dator.
- **Bevis:** 4 personor:
  - p9 st 9 och 14–15 (irritation 3)
  - p8c st 5–6
  - p11 st 24
  - p12-ipad st 10
- **Bevisnivå:** bekräftat. **Irritation:** 3.
- **Förslag:** Gör symbolen liten bredvid rubriken i stället för en bildruta, eller dölj den. Ett ord som går att förstå, till exempel "Ingen bild ännu", är bättre än GRAFISK SYMBOL.
- **Kostnad:** liten. **Beslut:** ja (rör bildreglerna, #129).
- **Issue:** inget hittat.

### S-28 Förintelsen ligger ett tryck bort för ett barn, utan förvarning
- **Problem:** Temat ligger mitt i Teman-listan. Ett tryck öppnar text om mord, utan förvarning. Ida (11 år) reagerade också på det i turlistan.
- **Var:** iPad.
- **Bevis:**
  - p9 st 18–19 (irritation 5)
  - p3 st 9 ("läskigt, inget varnade")
  - Räddningen fungerade: "Tillbaka till hela tiden" (p9 st 20).
- **Bevisnivå:** bekräftat. **Irritation:** 3–5.
- **Förslag:** En kort förvarning före temat och turen, till exempel "Handlar om folkmord. Passar från cirka 13 år", med knapparna Fortsätt och Tillbaka.
- **Kostnad:** liten till medel. **Beslut:** ja.
- **Issue:** inget hittat.

### S-29 Hjälpen säger inget om lektion, utskrift eller delning
- **Problem:** Hjälpen handlar bara om globen. Den som är i en lektion får inget svar.
- **Var:** iPad, iPhone.
- **Bevis:**
  - p2-ipad st 9 (irritation 3)
  - p4-iphone st 6 (3)
  - p12-ipad st 15
  - Däremot kallas Hjälpen "kort och tydlig" (p1-dator st 25–26, p12 ×3).
- **Bevisnivå:** bekräftat. **Irritation:** 2–3.
- **Förslag:** Ett hopfällt avsnitt "Lektioner, utskrift och delning" i Hjälpen. Visa det överst när man befinner sig i en lektion.
- **Kostnad:** liten. **Beslut:** nej.
- **Issue:** inget hittat.

### S-30 Halvgenomskinliga paneler gör texten svårläst
- **Problem:** Turkortet syns genom språklistan, hjälpen och menyn. Kartan syns genom turkortet.
- **Var:** iPhone, Android, iPad, dator.
- **Bevis:** 3 personor:
  - p12-android st 22 och 43–44
  - p12-iphone st 11, 37–38 och 43–44 (irritation 3)
  - p3 st 9 ("syns igenom, stör läsningen")
  - p7 st 15 (kortet skymtar bakom formuläret)
- **Bevisnivå:** bekräftat. **Irritation:** 2–3.
- **Förslag:** Täckande bakgrund på språklista, meny, hjälp och turkort. Visa före och efter för DasKrokodil, eftersom det rör stilen.
- **Kostnad:** liten. **Beslut:** nej (läsbarhet), men visa honom.
- **Issue:** inget hittat.

### Utanför topp 30 (en persona, hypoteser)

- **Platt karta (p12, p13):** Zoomknapparna ligger bakom rutan "Just nu" och årtalet (p12-ipad st 4 och 28, irritation 4). Kartans globknapp gjorde inget synligt (p12-iphone st 22). "Affisch" förstås inte (p12-ipad, p13, och 5 av 6 i gnällpasset 2026-12-12).
- **Halvritad glob eller mörk rektangel på iPhone (p1-iphone st 2, p6a-iphone st 12, p12-iphone st 23–25):** Det kan vara ett fel i den emulerade grafiken (som U-06). Det måste ses på en riktig iPhone.
- **Språkbyte avbröt en tur tyst (p12-iphone st 12, irritation 5).** På Android och iPad behölls turen (p12-android st 23, p12-ipad st 12).
- **Lektion:** "Lämna lektionen" frågar ibland och ibland inte (p4-iphone st 22 och 28). "Klar" på sista steget ger ingen sammanfattning (p4-iphone st 22). Inget quiz (p4 ×2). Knappen "Skriv ut" försvann efter byte till engelska (p12-ipad st 12).
- **Följ plats:** Land och landskap beter sig olika. Kazakstan ger ett ark, Småland ger en karta (p13 st 13). "Länder och landskap här / Följ X" förstås inte (p6a ×2, p12-ipad st 28).
- **Skärmläsare (p8b, simulering):**
  - Ungefär 75 knappar "Visste du? · år" i reglaget bildar en mur.
  - Reglaget har inget läsbart värde, och årsbyte meddelas inte i statusraden.
  - Globens markörer kommer före rubriken.
  - Panelen Turer är en grupp utan rubriker.
- **Tangentbord (p8a):** 11 Tab till menyn, via citatet. Escape från kortet lämnar fokus på Samtidigt, inte på raden man kom från (i p8b gick fokus däremot rätt tillbaka efter Stäng). Osynliga knappar ligger kvar i Tab-ordningen efter en tur. Piltangenterna fungerar inte i Mer.
- **Förslagsformuläret (p7):** Textrutan är hopklämd och rubriken krockar med texten. Formuläret minns gammal text och kategori. Ingen kvittens. Cloudflare-rutan i testmiljön visade fel. Länken "Licens och öppen källkod" i Om källorna leder till källpolicyn (p7 st 12).
- **Skeptikern (p11):** Ingen namngiven ansvarig och ingen kontaktväg utom formuläret. Teckenförklaringarna för religioner och för stater ligger ovanpå varandra (uppmätt överlapp 81 240 px², st 21). Jämför visar inte vilken halva som är vilken (st 22–23).
- **Kopiera källhänvisning** visar inte vad som kopierades (p5 st 3).
- **Jämför:** Efter "Lämna jämförelsen" står man på ett annat år än innan (p12-android st 42).

---

## B. Jämförelse med 2026-12-11

Status: **löst** = personorna såg inte längre problemet, eller berömde lösningen. **Delvis** = förbättrat men inte borta. **Kvar** = samma problem. **Värre** = större eller nytt i samma yta. Issues inom parentes är de som stängdes efter förra omgången.

| U | Fynd 2026-12-11 | Status | Vad loggarna visar nu |
|---|---|---|---|
| U-01 | "Samtidigt 0" | Kvar i ny form (#3404) | Märket säger "av" och panelen "listan är tom": 12 personor (S-01). |
| U-02 | Kom igång byter år | Delvis (#3404) | Nora överraskades fortfarande av hoppet till 1889 (p6a-iphone st 8). Länken "Tillbaka" finns men gick till 2005 f.Kr. i stället för hennes år (st 12). |
| U-03 | Öppet kort med fel år | **Löst** (#3413) | "Från 14 juni 1325 · du står nu på 1425" berömdes (p12 ×3, p1-dator st 18, p9 st 10). |
| U-04 | Skalbytet och Hem | Delvis (#3404, #3415) | Texten "Här går tiden snabbare: varje steg är längre" hjälpte Nora (p6a-android). Ingen hittade Hem (S-11). |
| U-05 | Dela utan bekräftelse | **Löst** (#3406) | "Länken är kopierad" syns för fyra personor. Kvar: länken och QR (S-26). |
| U-06 | Visste du? täcker globen | Delvis (#3412) | Hopfällt vid start på mobil. Fortfarande stort på iPad (S-16). Den mörka rektangeln sågs igen (utanför topp 30). |
| U-07 | Samtidigt-listan svårläst | Kvar | Siffror, avklippt flikrad och förvald flik (S-05). |
| U-08 | Text under 12 px | Delvis (#3408, #3608) | De gamla ytorna mättes inte som små. Nya ytor är 9,5–11,5 px (S-07). |
| U-09 | Lärarvägen | **Löst** (#3417) | Johan hittade lektionen med 1 tryck, både på projektor och iPad. Kvar: skillnaden mellan tur och lektion (S-19). |
| U-10 | Tomma rubriker i lektion | **Löst** (#3407) | Sågs inte. |
| U-11 | Bottenremsan krockar | Delvis (#3407) | Inget överlapp rapporterades, men teckenraden är för liten (S-08). |
| U-12 | Små träffytor | Kvar (#3408) | Uppmätt: kluster 28 px, punkter 6 px och resebågar 3 px (S-21). |
| U-13 | Licens och avsändare gömda | **Löst** (#3405, #3414) | Kalle hittade licensen i Om projektet. Maria, Lucía och skeptikern läste "hobbyprojekt av en person". Kvar: licenslänken hamnar fel och det finns ingen namngiven kontakt (hypotes). |
| U-14 | Paneler täcker tidsreglaget | Delvis (#3418) | Inget överlapp på dator. Uppmätt i zoom 200: panelen över tidsraden med 72 352 px² (S-23). p12-ipad st 21 såg det också. |
| U-15 | Källexpansion under kanten | **Löst** (#3405) | Källistan rullas in (p5 st 2). Men (i)-rutan syns inte (S-13). |
| U-16 | Bild döljer text | Kvar (#3407) | På liten skärm kommer bilden fortfarande före texten (S-23). |
| U-17 | "Starta turen" under kanten | **Löst** (#3407) | Alla som ville starta en tur hittade knappen. |
| U-18 | Första intrycket | Kvar | S-22. |
| U-19 | Symboler utan förklaring | Kvar (#3416) | Förklaringen finns i Lager men öppnades av ingen (S-06). |
| U-20 | Språkbyte återställer vyn | Delvis (#3410) | Hos Ove försvann globen vid språkbyte ("Globus wird geladen", p6b st 2). Hos p12-iphone avbröts en tur (st 12). Omladdning glömde Platt karta (p12-android st 30–31). |
| U-21 | Översättningar | Kvar (#3411 öppet) | S-20. Nytt: svensk text för skärmläsare i de och es (uppmätt). |
| U-22 | Lektion i liggande läge | Kvar | Två rader, irritation 5 (S-23). |
| U-23 | Visste du?-pausen | Kvar | S-10. |
| U-24 | Enter i Sök | Kvar | S-25. |
| U-25 | Skärmläsare: 75 "Visste du?" | Delvis (#3409) | Namnen har nu årtal ("Visste du? · 1324–1337"), men ungefär 75 knappar finns kvar. Reglaget saknar värde enligt p8b (simulering). |
| U-26 | Tangentbord: fokus hoppar | Kvar i ny form | Efter "Slå på Händelser" hamnar fokus på fliken Afrika. Escape tappar platsen (p8a). |
| U-27 | Kategori bara som färg | Delvis (#3409) | Former och text finns nu i chips och kort. p8c fann fem lika cirklar. |
| U-28 | Bakåt inkonsekvent | Kvar | Bakåt ångrar temat men inte Platt karta. Återställ vyn behåller Platt karta (p12-ipad st 6 och 29). |
| U-29 | Upptäcktsresor, "Täckning" | Kvar | "Täckning 15 %" och "Coverage 76 % · file pages" förstås inte (p9 st 21, p12-ipad st 27). #3641 är öppet. |
| U-30 | Börja om för barn | Delvis (#3415) | "Återställ vyn" räddade p9 med ett tryck, men utan ångra (S-11). |

**Värre eller nytt sedan 2026-12-11:**
- Dagens citat på startsidan (S-02, 11 personor).
- Översättningsnotisen som tar med sig kortet när den stängs (S-03).
- "Fortsätt läsa ↓" över texten (S-04).
- Spela i Följ plats som står still (S-24).
- GRAFISK SYMBOL (S-27).
- Svensk skärmläsartext i de och es (S-20).

Sammanfattning: 7 fynd är lösta, 10 delvis och 13 kvar.

---

## C. Snabba vinster (inga beslut behövs)

Små kostnader, varje punkt kan bli ett eget issue:

1. S-03: Krysset på översättningsnotisen ska bara stänga notisen.
2. S-04: "Fortsätt läsa" som rad under texten, Nästa fast i foten.
3. S-07: 12 px på sju CSS-klasser.
4. S-08: Teckenraden i 12 px med 44 px träffyta, och "skalan byts här".
5. S-09: Menyn öppnas överst och får en skugga nedtill.
6. S-13: Rulla in (i)-rutan.
7. S-14: Bildtexter radbryts i stället för att klippas, och ILLUSTRATION flyttas.
8. S-18: "Nästa Visste du?: 491 f.Kr."
9. S-05: Tonad flikkant, raden "Visar Afrika, där mest pågår just nu" och kolon efter rubriken.
10. S-01: Märket "av" i grått och en tydligare panelrad.
11. S-11: "Återställ vyn" ska nollställa Platt karta också. Byt namnet och visa Ångra.
12. S-20: Flytta de två hårdkodade svenska skärmläsartexterna till `data/ui/`, stava beta lika och översätta varningen.
13. S-19: En förklarande rad under tur- och lektionsknapparna.
14. S-29: Ett hjälpavsnitt om lektion, utskrift och delning.
15. S-25: Markera det gamla sökordet och visa listan vid Enter.
16. S-26: Visa länken och vart den leder i Dela-rutan.
17. S-21: 44 px träffyta på kluster och kryss.
18. S-30: Täckande bakgrund. Visa före och efter.

---

## D. Beslut åt DasKrokodil (tio stycken)

**DasKrokodil sa ja till alla tio 2026-12-20.** Issues #4177–#4186. Se [beslutsfilen](../beslut/2026-12-20-anvandargranskning-tio-beslut.md).

1. **Samtidigt vid första trycket.** Fråga: ska ett tryck på Samtidigt slå på Händelser direkt? Startvyn ändras inte. **Rekommendation: ja.** Kärnfunktionen är tom för 12 av 19 personor. Gäller S-01.
2. **Dagens citat på startsidan.** Fråga: ska citatet börja hopfällt som en rad? **Rekommendation: ja.** Det stör 11 personor och skymmer globen på iPad. Gäller S-02.
3. **Visste du? på iPad.** Fråga: ska kortet börja hopfällt även på iPad, som på mobil? **Rekommendation: ja.** Gäller S-16.
4. **Lektionsläget.** Fråga: ska lektionen bara visa stegkortet, med händelsekortet bakom en knapp och utan etiketterna "nära i tid"? **Rekommendation: ja.** Läraren kallade det "ostadigt framför klass". Gäller S-17.
5. **Spela i Följ plats.** Fråga: ska Spela rulla fram till första händelsen och säga i förväg att den stannar där? Himlen-temat behåller sitt beteende. **Rekommendation: ja.** Gäller S-24.
6. **Första besöket.** Fråga: ska det finnas en rad under titeln som säger vad sidan är, och ska "Börja om från början" ligga överst i Mer? **Rekommendation: ja till båda.** Gäller S-22 och S-11.
7. **Förvarning före Förintelsen.** Fråga: ska tema och tur om Förintelsen få en kort förvarning med Fortsätt och Tillbaka? **Rekommendation: ja.** Gäller S-28.
8. **GRAFISK SYMBOL.** Fråga: ska den stora symbolrutan ersättas av en liten symbol vid rubriken när bild saknas? **Rekommendation: ja.** Gäller S-27.
9. **Dela till klassen.** Fråga: ska lektionsläget få en QR-kod och en länk som öppnar samma steg? **Rekommendation: ja, som eget issue efter snabba vinsterna.** Johan har frågat i båda omgångarna. Gäller S-26.
10. **Skolnivå på andra språk.** Fråga: ska "årskurs 7–9" bytas mot ålder ("13–15 år", "13–15 Jahre") i de, es och fr? **Rekommendation: ja.** Det svenska skolsystemet förstås inte av Anna, Lucía och Marc. Gäller S-20.

---

## E. Per enhet

- **iPhone 13 (390×664)**, körningar p1, p4, p6a, p6c, p10b och p12.
  - Sämst:
    - Menyn klipps (S-09).
    - "Fortsätt läsa" över texten (S-04).
    - Samtidigt-panelen täcker allt. Uppmätt överlapp med sidhuvudet 19 399 px² i p6c.
    - Halvritad glob (hypotes, riktig enhet).
    - Fri glob 24–60 % i sista läget.
  - Bäst: Visste du? är hopfällt vid start. Omladdning behåller tur, steg och språk.
- **iPhone 13 liggande (750×342)**, p4.
  - Sämst: Fri glob 13 %. Lektionskortet är två rader högt, och 32 mål är små.
- **iPhone 14 Pro (393×660)**, p13.
  - Sämst: Spela står still, och det finns fem sätt att sluta. Fri glob 67 %.
- **Android (360×740)**, p6a och p12.
  - Sämst: 67 tidslinjepunkter på 6×6 px, tidsknappar 37 px breda, avklippt flikrad och halvgenomskinliga paneler.
- **iPad stående (810×1080)**, p3, p9 och p12.
  - Sämst:
    - Kortet och citatet täcker vid start.
    - 44 resebågar på 3×16 px (p9).
    - Tio kluster på 28 px (p3).
    - Förintelsen ett tryck bort.
  - Bäst: Hjälpen och lektionsbekräftelsen.
- **iPad liggande (1080×810)**, p2.
  - Sämst: Fri glob 29 % och sidhuvudet överlappar kortet med 51 716 px².
- **Dator 1440×900**, p1, p7, p8a, p8b, p10a, p10c och p11.
  - Sämst: Översättningsnotisen tar med sig kortet (S-03). Turens huvud har 11 px text. Teckenförklaringarna överlappar (81 240 px², p11).
  - Bäst: 0 horisontell scroll. Fri glob 34–74 %.
- **Dator 1366**, p5.
  - Sämst: 119 tidslinjepunkter på 6×6 px. 177 täckta mål, mest tidslinjespann som ligger under varandra.
- **Dator 125 % (1024×640)**, p6b.
  - Sämst: Globen försvann vid språkbyte. Paus stoppade inte.
- **Projektor 1920×1080**, p2.
  - Sämst: Små och svaga texter, bland annat `ff-year` 11 px. Lektionsläget är rörigt.
  - Bäst: Fri glob 74 % och stegkortet är läsbart på avstånd.
- **Zoom 200 % (640×400)**, p8c.
  - Sämst:
    - Fri glob 11 %.
    - Panelen överlappar tidsraden med 72 352 px².
    - Listan har plats för ungefär en rad.
    - Kategoriraden går inte att svepa.

---

## F. Per persona (en rad per körning)

| Körning | Resultat per uppgift | Handlingar |
|---|---|---|
| p1 Maria, dator | Titta runt: klar. Pyramiderna: klar (via sökning). Krig: klar (Perserkriget med Spela). Källor: delvis, (i) gav inget. Dela: klar. | 28 av 40 |
| p1 Maria, iPhone | Alla fem klara. Svårast var Samtidigt (tom) och den långa listan. Hon litar "måttligt" på källorna. | 28 av 40 |
| p2 Johan, projektor | Vad är det: klar. Lektion: klar (1 tryck). Starta: klar. Skriva ut: gav upp (testartefakt). Dela: delvis. Lämna: klar. Skulle inte våga använda det nästa vecka. | 9 av 45 |
| p2 Johan, iPad liggande | Vad är det: delvis. Lektion: klar. Starta: klar. Skriva ut: gav upp (testartefakt). Dela: klar. Lämna: klar. "Kanske, med reservation." | 11 av 45 |
| p3 Ida, iPad | Börja: delvis. Tre saker samma år: delvis till klar (Afrika, Amerika, Europa med spann). Något häftigt: klar (Mansa Musa). Turen: klar. | 13 av 40 |
| p4 Elias, iPhone | Vad är det: klar. Lektionen: klar (14 steg). Varför kriget började: delvis. Quiz: gav upp. Hitta tillbaka: klar via Turer. | ca 35 av 40 |
| p4 Elias, iPhone liggande | Vad är det: klar. Lektionen: delvis (steg 2 av 14). Varför: klar via arket. Quiz: gav upp. Tillbaka: klar (6 handlingar). | 31 av 40 |
| p5 Sofia, dator 1366 | Samtidigt: klar. Osäkerhet: delvis. Källan: delvis (länken syntes inte öppnas). Citera: delvis. Spara: delvis. Sök: klar. | 14 |
| p6a Nora, Android | Intryck: klar (10–15 s). Samtidigt: klar. Början: delvis. Gå vidare: ja, kanske. | 10 av 30 |
| p6a Nora, iPhone | Intryck: klar (8 s). Impuls: klar. Samtidigt: klar. Början: delvis (svepte till 98 000 f.Kr.). Gå vidare: ja, med förbehåll. | 14 av 30 |
| p6b Ove, dator 125 % | Vad är det: klar. Något roligt: klar. Tyska: klar. Vikingar: klar via Enter. Komma tillbaka: "ja, nog". | 9 av 35 |
| p6c Tuva, iPhone | Förstå: klar (8–10 s). ▶: dött klick. Tre till: klara, men Samtidigt var tom. Hade gått efter 10–20 s. | 6 av 6 |
| p7 Kalle, dator | Öppna händelse: klar. Rapportera: klar (inte skickat). Vad händer sedan: delvis. Källor: klar. Licens: klar (5 handlingar). Bidra: klar. | ca 20 av 35 |
| p8a tangentbord, dator | Orientera: klar (11 Tab). Samtidigt: klar (+3 steg). Meny: klar. Tur: klar. Byt år: klar. Ingen fokusfälla. | 60 |
| p8b skärmläsare, dator | Vad är det: klar. Samtidigt: klar. Öppna: klar. Stäng: klar. Byt år: delvis (meddelas inte). Tur: klar. | 9 av 50 |
| p8c lågsyn/färgblind, zoom 200 | Intryck: klar. Samtidigt och öppna: klar. Kategorifärger: delvis. Avklippt: ja. Text: delvis. | 17 av 40 |
| p9 förälder och barn, iPad | Barnet trycker runt: klar. Ta sig ur: klar. Mammutar: delvis (ingen bild). Lämpligt: delvis (Förintelsen). 10 minuter ihop: nej. | 22 av 50 |
| p10a Anna, de, dator | Byta språk: klar. Förstå: delvis. Händelse: klar. Samtidigt: klar. Tur: klar. | 10 av 45 |
| p10b Lucía, es, iPhone | Byta språk: klar. Förstå: delvis till klar (via Om projektet). Händelse: klar. Samtidigt: klar. Tur: klar. | ca 22 av 45 |
| p10c Marc, fr, dator | Byta språk: klar. Förstå: delvis. Händelse: klar. Samtidigt: klar. Tur: klar. | ca 11 av 45 |
| p11 skeptikern, dator | Vem bakom: delvis. Belagd: klar. Urval: klar. Gränser: delvis. Källor oense: klar ("här är sidan som bäst"). Citera: som vägvisare, inte som källa. | ca 31 av 40 |
| p12 rastlös, Android | Alla stresspunkter gjorda. Ingen hängning. Delvis: jämförelse, hjälp och vägen hem. | ca 49 av 60 |
| p12 rastlös, iPad | Alla 8 punkter. Delvis: Spela och panel, Återställ vyn (behöll Platt karta). | ca 45 av 60 |
| p12 rastlös, iPhone | Klar utom två delvis: språkbyte avbröt turen, och nedräkningen var oklar. | ca 48 av 60 |
| p13 Jonas, iPhone 14 Pro | Småland: klar men Spela stod still. Kazakstan: klar (ark i stället för karta). Meny under spel: klar. Ta sig ut: klar (fem vägar). Avklippt: listad. | 25 av 45 |

---

## G. Behåll-lista (får inte gå sönder)

- **Krig med Spela:** paus vid stora slag, slutrutan "Hur kriget slutade" med "omstritt" och "Döda: ingen samlad uppskattning" (p1 ×2: "känns som ett spel").
- **Turerna:**
  - "Steg X av N", Nästa, Föregående och Lämna (p2, p3, p4, p8a, p10a, p10b, p10c).
  - "Att fundera på" och "Det sägs / Vad källorna säger" (p4, p10c).
  - Tur-stegen läses upp för skärmläsare ("bäst på hela sidan", p8b).
- **Lektionsläget:** stor "Steg 1 av 14" och Nästa som syns på projektor. Bekräftelsen "Lämna lektionen?" med förklaring (p2, p4, p12-ipad). Turlistan med "årskurs 7–9 · 30 min" (p2 ×2).
- **Raden "Från 14 juni 1325 · du står nu på 1425"** i ett öppet kort (p12 ×3, p1-dator, p9).
- **Dela-bekräftelsen** "Länken är kopierad. Klistra in den i ett meddelande." (p1 ×2, p2 ×2, p5).
- **Sök med träffar medan man skriver:** "pyramid", "Songhai", "mammut", "Småland" (p1, p5, p9, p13).
- **Källtransparensen** (p7, p11, p1-iphone, p5):
  - "Kontrollen gäller källorna, inte om historien är säker".
  - "Källorna skiljer sig" med konkreta datum.
  - "Stater utan känd gräns".
  - Gränsprincipen i klartext.
  - "Du ser ett urval … även från tiden innan staten fanns".
  - Om källorna med siffror, och Kopiera källhänvisning.
- **Om projektet:** hobbyprojekt av en person, licenserna, avsnittet om urvalet (p7, p10b, p11).
- **Rapportera faktafel:** förifyllt formulär och "Om dina uppgifter" med 12 månader (p7).
- **Ärlig märkning av AI-bilder och illustrationer**, även i alt-texten (p1-dator, p3, p8b).
- **Språkväljaren:** ett tryck. Tilltalet Sie, usted och vous är rätt nästan överallt. Fransk typografi med « » och mellanrum (p6b, p10a, p10b, p10c).
- **Hjälpen:** kort, med tre numrerade steg (p1-dator, p12 ×3).
- **Introduktionen** med Nintendo och Eiffeltornet (p6a-iphone: "det här är coolt").
- **Räddningar:** "Tillbaka till hela tiden" och "Återställ vyn" tar en ur ett läge med ett tryck (p9).
- **Omladdning** behåller tur, steg och språk. **Bakåt** följer turens steg (p12 ×3).
- **Tangentbord och fokus:** gul fokusring, fokus flyttas in i paneler och Escape stänger (p8a). Fokus går tillbaka till listraden efter Stäng (p8b).
- **Kategoriformerna** (romb, triangel, kvadrat) och kategorinamnet som text (p8c).
- **Paneler ersätter varandra** och menyn stänger sig själv när en panel öppnas (p12 ×3). Men se S-12 om Mer.
- **Uppmätt:** 0 horisontell scroll i alla 25 körningar. Konsolfel finns bara i p7 (17 st, från Turnstile i förslagsformuläret).

---

## H. Att kolla (frågor om fakta till `historiker`, inte avgjorda)

Personorna bedömer inte fakta. Det här är frågor de ställde, utan att något är avgjort. Historikern tar dem i batch.

- **Dagens citat:** Rösträttspetitionen från 1893. Vilken "koloni" avses? Är versalerna i början ("ATT", "DASS", "QUE", "THAT") trogna originalet? (p1, p2, p7, p8a, p10a, p10c, p11, p12-ipad.)
- **Visste du? om 1324–1325:** Mansa Musa i Kairo "juli 1324", Ibn Battuta "14 juni 1325", "samma år grundas Tenochtitlan", Templo Mayor "cirka 1325" (p2-ipad, p3, p7, p8c, p10a, p10b, p12-ipad).
- **Antiken:**
  - Cheopspyramiden "byggs under cirka 26 år … färdig runt 2600 f.Kr." (p1-dator).
  - Etiketten "Akropolis byggnader uppförs under Perikles" vid 497 f.Kr. (p1-dator).
  - Plataiai 479 f.Kr. (p1-dator).
  - Konfucius omkring 479 och Sokrates "ett decennium senare" (p1-iphone).
- **Första världskriget:**
  - "började vid Belgrad" i arket mot Sarajevo i lektionen (p4-liggande).
  - 15–22 miljoner döda (p4-liggande).
  - Qingdao "krigets enda stora landslag i Asien" (p4-iphone).
  - Jylland: "14 brittiska och 11 tyska fartyg" (p4-iphone).
  - Storbritannien och Belgien (p4).
  - Versailles 28 juni 1919 (p4-iphone).
- **Runt 1914:**
  - "Island blir ett suveränt kungarike om 4 år (1918)" (p2-projektor).
  - Etiketten "Det tredje saudiska riket" vid 1914 (p2-projektor).
  - Sarajevo-teckningen av Achille Beltrame (p2-ipad).
  - Panamakanalen och Porjus 1914 (p2-ipad).
- **1325-läget:**
  - Ise-helgedomen "cirka 690–2013" (p3).
  - Avignon "i kungariket Arles inom Tysk-romerska riket" (p10c).
  - "Oceanien 20" händelser vid 1325 (p10c).
  - Songo Mnara "cirka 1301–1600" (p8c).
  - Boukar Djillakh Faye "1300–1399" (p8a).
  - Rapa Nui "cirka 1250–1500" och Henderson/Pitcairn (p8a).
  - Jokkmokks vintermarknad som etikett vid 1325 (p11).
- **Afrika:** Songhairiket 1463 i rubriken mot 1430-tal eller 1464 i texten. Tarikh al-Sudan "cirka 1655" (p5).
- **Förhistoria:**
  - Tsunamier i Aceh och rökta mumier vid 3000 f.Kr. (p6a).
  - Flatruet "cirka 3000–2000 f.Kr." (p6a).
  - Ğgantija "3600–2500 f.Kr." (p6a).
  - "Omstridda tidiga fynd av Homo sapiens" vid 98 000 f.Kr. (p6a).
  - Ljuba "cirka 40 000 f.Kr. (≈ 42 000 år sedan)" (p9).
  - Yuka "cirka 39 000 år sedan, enligt Wikipedia" i själva texten (p9).
  - "de sista cirka 5 cm" på en meter (p9).
- **Turen om myter:** Washingtons tänder och "en enda tand kvar" (p10c). Stukeley 1754 och Kinesiska muren sedd "från månen", där turens år 1754 inte tycks höra ihop med innehållet (p10c, p12-android).
- **Etiketter mot år:**
  - "FN-stadgan … 7 år efter" visad vid 1938 (p12-iphone).
  - "COVID-19 … 3 år före (2023)" vid 2026 (p12-ipad).
  - Konstantinopel 1453 i texten mot 1452 på kortet (p12-android).
  - Etiketten "Franc… Spain" vid 1950 (p12-ipad).
  - Berlinblockaden "(11 eller 12 maj)" (p12-ipad).
- **Följ plats (p13):**
  - "Astana" vid 3700 och 400 f.Kr.
  - "Växjö blir biskopssäte (1170)".
  - Kazakstan "3700 f.Kr.–2007" mot kartdata "1992–2024".
- **Övrigt:**
  - Saint-Domingue 29 augusti 1793 som huvuddatum (sidan redovisar själv 1792 och 1794, p11).
  - Mackenzie 20 och 22 juli (p11).
  - Mansa Musa i kategorin Religion (p11).
  - Ordet "präglar" i "Sockret präglar Madeira" (p12-iphone, språkfråga).
- **Siffror i Källor:** "5062 uppgifter kontrollerade, 910 med två källor" mot "5698 källor · 3619 uppgifter" i en grupp (p1-iphone, p7, p11). Det kan vara en fråga om ordval och inte om fakta.
