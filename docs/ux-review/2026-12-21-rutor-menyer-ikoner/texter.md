# Textgranskning: rutor och menyer (agent `texter`, 2026-12-21)

> Del av [rutor, menyer och ikoner 2026-12-21](../2026-12-21-rutor-menyer-ikoner.md). Granskat på `main` 9899e3033 av en agent. Fynden är hypoteser tills riktiga användare bekräftar dem. Skärmbilderna ligger på grenen `skarmbilder` i `textgranskning-2026-12-21/`.


Granskat: dator 1280x800, mobil 400x800, plus stickprov på de/es/fr/en. Skärmbilderna (bild 01–12) finns längst ned. Namn som slutar på `.png` är granskarens arbetsbilder och togs inte med. Svenska texter kommer ur `data/ui/sv.json` och sidan som den renderas. Fynd som hör till redan beslutade issues är märkta (#4210 panelmall och tre knapptyper, #4261 meny, #4262 stora knappar, #4204 liggande telefon).

Kort slutsats: svenskan är i stort sett ren och saknar den jargong man fruktade (EDTF, "source-checked" och "precision" syns inte; statusen heter "Källkontrollerad" och "Två källor stämmer"). Det som är sämst är (1) att avslutsknappar heter fem olika saker, (2) att "Händelser", "Samtidigt", "Lager" och "Följ" används i flera betydelser, (3) att förklarande brödtext står i monospace och på flera ställen är för lång, (4) att tre-fyra tekniska rester syns för besökaren (filsökväg, "fun fact", ISO-datum, "repo/issue"), och (5) att betatexten i andra språk täcker rutor och bryter menyraden.

## A. Ord som betyder flera saker, eller flera ord för samma sak

**T-01 Avslutsknapparna har fem olika verb** (alla ytor, dator och mobil). Allvar 3, kostnad liten.
Vad jag ser: "Lämna Följ" (platskort och rikskort, visas två gånger samtidigt: i fältet nere och i kortet, bild 08 ([08-platskort.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-08-platskort.webp))), "Lämna jämförelsen", "Lämna lektionen", "Lämna turen", "Lämna resan", "Avsluta jakten", "Avsluta presentationsläge", "Avsluta turen eller lektionen först", "Tillbaka till ett år", "Tillbaka till globen", "Stäng X" (bara på Källor, annars ett ×), "Dölj" (Visste du?-kortet), "Avbryt" (formuläret).
Problem: man vet inte om något sparas, om man hamnar där man var, eller om kortet bara göms. "Lämna" används också om att "lämna förslag" (skicka in), så ordet har två helt olika betydelser.
Förslag: ett ord per handling. "Stäng" = kortet försvinner (alla ×). "Avsluta" = ett läge tar slut (tur, lektion, jämförelse, jakt, resa, följning). "Tillbaka till …" bara när man faktiskt flyttas. "Dölj" bara för sådant som går att visa igen (Visste du?-kortet, med en synlig "Visa"). Byt "Lämna förslag" till "Skicka förslag" överallt (knappen i formuläret heter redan så).

**T-02 "Följ" är ett substantiv som inte låter som svenska** (platskort, rikskort, fältet "Följer"). Allvar 2, kostnad liten.
"Lämna Följ", "Det här följer du", "Sök och följ", "Följ fallet: …", "Följ Mali genom tiden". Ordet "Följ" som läge är bara begripligt för den som byggt det.
Förslag: "Sluta följa Mali" (eller "Avsluta följning"). Fältet "FÖLJER Mali · 10 000 f.Kr.–2013 e.Kr." är bra som det är.

**T-03 "Händelser" betyder fyra saker** (bild 02 ([02-samtidigt-av.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-02-samtidigt-av.webp)), 03). Allvar 3, kostnad medel.
Knappen "Händelser" (tänd/släck markörer), listan under Samtidigt, kategorin "Händelser" i Sök och följ, och lagret "Händelser" i Lager. Hjälpen måste förklara skillnaden i två stycken ("Knappen Händelser bredvid tänder och släcker markörerna…").
Förslag: knappen heter "Markörer" (med på/av), listan heter "Samtidigt" (som knappen och rubriken), kategorin heter "Enskilda händelser". Då slipper hjälptexten förklara.

**T-04 Märket "av" på knappen Händelser/Samtidigt** (dator bild 01 ([01-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-01-start.webp)), mobil mb_0). Allvar 2, kostnad liten.
Märket "av" står i en pillerform bredvid "Händelser" (dator) och bredvid "Samtidigt" (mobil, där etiketten Händelser saknas). Det läses som en del av namnet ("Händelser av" = "händelser av vad?"). Skärmläsaretiketten är "Händelser av: markörerna på globen". På es/fr står "off" på engelska i märket (de har "aus", en "off"), ett litet översättningsfel: `play.off` finns men märket använder ett annat fält (panel.js `badgeOff`) som saknas i es/fr.
Förslag: "Händelser: av" som tydligt läge, eller en prick/strecköverstruken ikon; på mobil en egen etikett. Översätt märket.

**T-05 Samtidigt-panelen när Händelser är av** (bild 02). Allvar 2, kostnad liten.
Texterna "Här visas vad som pågick samtidigt, men Händelser är avstängda, så listan är tom." och "Listan visar bara lagret Händelser, som är av. Markeringarna från Visste du?-kortet hör inte hit." Det andra stycket är en förklaring av ett internt undantag. "lagret" är intern term.
Förslag: "Listan är tom eftersom markörerna är av." + knapp "Slå på markörer". Stryk stycket om Visste du?-markeringarna.

**T-06 Tre namn för samma sak: stat, rike, område, "Stater och områden", "Rike", "Land", "Mongolväldet" vs "Mongolriket"** (bild 07 ([07-rikskort.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-07-rikskort.webp))). Allvar 2, kostnad liten.
Sök-filtret säger "Stater och områden", kortet säger "RIKE", knappen "Följ fallet: Hur föll Mongolväldet?" men riket heter "Mongolriket och dess khanat". Dessutom "Länder och landskap" + "Vad betyder land, stat och rike?" som ett eget förklaringsavsnitt: behovet av en ordlista visar att orden är för många.
Förslag: samma ord i kortrubrik och filter ("Rike" eller "Stat"), och "Mongolriket" överallt.

**T-07 "Visste du?" vs "fun fact"** (Inställningar, Källor, Lärarpanel). Allvar 1, kostnad liten.
"fun facts och annat som hände samtidigt" (Inställningar), "Händelser och fun facts" (Källor), "Fun fact: Medan Cheopspyramiden byggs…" (Källor, tre gånger per rad), "ur sidans fun facts" (För lärare). Ett engelskt lånord som inte syns någon annanstans.
Förslag: "Visste du?-kort" överallt.

**T-08 "Lager" betyder både panelen och kategorierna i den, och panelen heter något annat** (bild 05 ([05-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-05-lager.webp))). Allvar 2, kostnad liten.
Knappen heter "Lager", panelens rubrik är "FÖRVAL: VAD VILL DU SE PÅ KARTAN?" ("Förval" är ett datorord). Sedan "Fler val", "Stäng av alla", "Återställ" (till vad? Svaret står bara i hjälpen: "startförvalet").
Förslag: rubrik "Lager" med underrad "Välj vad kartan ska visa". "Fler val" till "Välj lager själv". "Återställ" till "Tillbaka till startval".

**T-09 Samma knapp, olika namn: "Mer" (dator) och "Meny" (mobil), "Hjälp" och "Så använder du globen", "Kom igång" och "Börja om från början"** (bild 06 ([06-mer-jamfor.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-06-mer-jamfor.webp)), mobil mb_meny). Allvar 2, kostnad liten (hör ihop med #4261).
Menyn har avsnittet "Hjälp och guide" som innehåller en knapp "Hjälp"; "Hjälp" öppnar panelen "Så använder du globen"; "Kom igång" öppnar en tredelad dialog; "Börja om från början" (överst) låter som "Kom igång". Avsnittet "För skolan" har en enda knapp ("För lärare"). "Läs mer" har Källor, Om projektet och Dagens citat. "Om dina uppgifter" finns inte i menyn alls (bara en länk långt ner i förslagsformuläret).
Förslag: en rad "Hjälp" (panelrubrik "Hjälp"), en rad "Visa mig runt" (dialogen), "Börja om" bytt till "Börja om från början" i grupp med Inställningar, "För lärare" utan egen gruppetikett, och en rad "Integritet" eller "Om dina uppgifter".

**T-10 "Nästa" betyder tre saker** (Visste du?-kortet, Kom igång, turer). Allvar 1, kostnad liten.
I Visste du?-kortet är "Nästa" nästa kort, och bredvid står "Visste du? → 491 f.Kr." som är nästa år med kort. De två raderna är svåra att skilja.
Förslag: "Nästa kort" och "Hoppa till 491 f.Kr.".

**T-11 "Hoppa över" vs "Stäng" vs "Dölj"** i Kom igång-dialogen (bild saknas, `m_komigang.png`). Allvar 1, kostnad liten. Dialogen har ×, "Hoppa över" och "Nästa". × och "Hoppa över" gör samma sak. Ta bort ena.

## B. Text i rutorna: svårt, för långt, ingen nytta

**T-12 Brödtext står i monospace i panelerna Teman, Sök och följ, Inställningar, Källor, Förslag** (bilder 04, `d_btn-themes.png`, `i_bottom.png`). Allvar 3, kostnad liten (hör till #4210).
IBM Plex Mono är beslutad för årtal och metadata, men här används den för hela förklaringsstycken: "Följ ett tema: ett urval av händelser…", "Det som pågår inom ±200 år från 1325, närmast först…", "ingen automatisk snurr, globen hoppar i stället för att flyga, inga övergångar · följer webbläsarens inställning…". Monospace läses långsamt och bryts fult i smala paneler. Samtidigt-panelen och händelsekortet har serif/sans, så tonen är olik mellan ytorna (bild 03 ([03-samtidigt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-03-samtidigt.webp)) mot 04).
Förslag: monospace bara för årtal, räknare och små rubriker. Brödtext i Instrument Sans.

**T-13 Förklaringstext som ska läsas före man kan göra något** (Teman, Sök och följ, Turer). Allvar 2, kostnad liten.
Teman: två stycken (46 + 14 ord) innan första temat. Sök och följ: "Det som pågår inom ±200 år från 1325, närmast först. Vi visar händelser från ett bredare tidsfönster än det som syns på globen." + "Teman, urval av händelser som hör ihop, finns under knappen Teman." (hänvisar till en annan knapp, upprepas även i Hjälp steg 3). Turer: "En tur bläddrar du i själv. En lektion är samma tur i klassrummet: menyerna döljs, tiden stannar inom lektionens år och läraren kan skriva ut elev- och lärarblad." Skärmen i Teman visar bara fem teman utan scroll.
Förslag: en rad per panel, högst cirka 12 ord ("Ett urval händelser som hör ihop."). Resten bakom "Vad är det här?". Stryk stycket i Sök och följ om att Teman finns på en annan knapp (filtret "Teman" finns ju redan där).

**T-14 Samtidigt-panelens förklaringsrad** (bild 03). Allvar 2, kostnad liten.
"Flikarnas siffror räknar det som pågår och det som ligger nära i tid. Talet på knappen Händelser räknar bara det som pågår." Tre siffror (64 på knappen, 53 på Europa, "95 till inom ±50 år" i rubriken) som inte stämmer med varandra, och förklaringen är en dag lång text som alltid syns.
Förslag: lägg siffrorna så att de är lätta att räkna ut (alltid samma sak) eller flytta förklaringen till en liten "?"-knapp.

**T-15 Chips-raden i fokusläget** (bild 08, 07). Allvar 2, kostnad liten.
"JUST NU  [Plats: Mali ×] [Visste du?] [Visar 360 år före och efter] [Alla kategorier] [Börja om från början]". Fem chips utan tydlig skillnad mellan filter, knappar och status. "Visar 360 år före och efter" är oförklarat (360 år vad? runt 1325?). Dessutom "Tecken ● händelse ◆ Visste du? ▌resa // ny skala" i nederkanten, där "ny skala" är obegripligt.
Förslag: "Plats: Mali ×" och "Visar ±360 år runt 1325" (läsbart), "Börja om från början" hör hemma i Mer. Byt "ny skala" till "tidsskalan ändras här".

**T-16 Platskort: ordningen på texten** (bild 08). Allvar 1, kostnad liten.
Överst "Inga händelser på platsen det här året. Nästa: cirka 1327 · Djinguereber-moskén i Timbuktu." i en kursiv streckad ruta, sedan två stycken om hur man spelar ("Följ Mali genom tiden… Tryck på Spela, eller dra i tidslinjen.") och ett grått stycke "Du ser ett urval av händelser inom dagens gränser, även från tiden innan staten fanns." Bra att "Nästa:" finns men det borde vara en knapp som hoppar dit. Hoppet saknas.
Förslag: gör "Nästa: cirka 1327 …" till en knapp ("Hoppa till 1327"), korta de två instruktionsraderna till en.

**T-17 Händelsekortet: bildtext avklippt och upprepad** (bild `e_event.png`/`ev_bottom.png`). Allvar 2, kostnad liten.
"En fantasiteckning av Ibn Battuta ur en bo…" klipps med "…", och hela texten står sedan under "Om bilden och källan". Rubriken "Ibn Battuta" får en stor röd drop-cap "I" som skiljs från "bn" (läses "I bn Battuta"). På vikingatidens tur: "Illustration i stil … Inte en historisk bild" klipps också, och "Bild: AI-genererad med ChatGPT, 2026-10-29 · CC BY 4.0" har ISO-datum.
Förslag: bildtexten får bryta över två rader i stället för att klippas; ta bort drop-cap eller ha den bara på rubriker som börjar med en bokstav som fungerar; skriv "29 oktober 2026".

**T-18 "Källor och osäkerhet · 3 källor · Händelsen: två källor stämmer"** (händelsekortets fot). Allvar 2, kostnad liten.
Tre uppgifter i en rad, och "Händelsen: två källor stämmer" är en systemstatus. Intern logik ("Statusen gäller just den här händelsen. Visste du?-kortet och fun facten har en egen status").
Förslag: "3 källor · årtal och plats stämmer i två av dem" (eller bara "Kontrollerad mot två källor").

**T-19 Källor-dialogen visar en filsökväg och internt språk** (bild 10 ([10-kallor.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-10-kallor.webp)) och `k_low.png`). Allvar 3, kostnad liten.
Första källraden: "Historical Conflict Event Dataset … dataset 1415 – utkast i data/utkast/hced.json". "(se fältet wikidata)" i en annan rad. Listan trunkeras med "…" mitt i "Fun fact: Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på…" tre gånger per källa. "Listan visar 5 av 11986 rader." står två gånger. "Visa även utkast (för den som kontrollerar källor)". "Version 6.8.1-dev · utvecklingsversion · releaser". "1 är utkast." (ofullständig mening).
Förslag: ta bort filsökvägar och fältnamn ur källtitlarna, skriv "1 uppgift är ett utkast", lägg "Version" i sidfoten av dialogen, visa antal ("5 av 11 986") en gång och med tusentalsavstånd (tal skrivs annars med mellanrum i resten av sidan: "10 000 f.Kr.").

**T-20 Sidans värde "5063 uppgifter har kontrollerad källa, och för 910 av dem stämmer också en andra källa"** (Källor). Allvar 1, kostnad liten. Sex siffror och fyra mått ("källor", "uppgifter", "bilder", "källkontrollerade"). Skulle gå att sammanfatta i en rad plus ett diagram. Ej akut.

**T-21 Dagens citat: engelsk original utan etikett, rubriken trycks mot texten** (`m_citat.png`). Allvar 2, kostnad liten.
Ingen etikett på originalet ("Original:") men "Översättning (Historia-globens egen):" har etikett. Rubriken "Dagens citat" sitter direkt över texten utan luft. Den nedre knappen klipps av panelen vid 800 px höjd. Texten "Den engelska texten är Tagores egen prosaöversättning från bengali enligt titelbladet. Årtalet är inledningen, som är daterad september 1912. […] markerar utelämnade rader." är källnoteringar som borde vara bakom en "Om citatet"-rad.
Förslag: etikett "Originalet (engelska)", luft under rubriken, källnoter bakom en fällbar rad.

**T-22 Inställningar: tekniska rubriker och formuleringar** (`i_bottom.png`). Allvar 2, kostnad liten.
"PAUSA UPPSPELNINGEN VID" följs av nio krysslistor med blandad ton: "Visste du?-kortet", "När ett krig bryter ut", "Stora händelser när man följer ett krig", "Nyckelår när man följer ett rike", "Stopp när man följer en resa", "Händelser när man följer en plats eller ett tema". Stödtexterna är lådstil ("nedräkning efter textens längd; av = står still tills du trycker Fortsätt", "platser med datum i resans data", "de viktiga först; finns inga, alla") och avslutas utan punkt. Hela bortförklaringen "Humorläge: Visa tydligt märkt satir bredvid faktatexten" är obegriplig för den som inte vet vad läget gör. "Stor text (projektor)" säger "125–150 %" men vad händer på en telefon? ("Gäller skärmar från 900 px bredd" sägs.) Ingen språkinställning (språk finns uppe till vänster), ingen länk till "Om dina uppgifter" trots rubriken "SPARAT I WEBBLÄSAREN".
Förslag: rubrik "Pausa uppspelningen när …" med fem korta alternativ som meningar ("… ett krig bryter ut"). Skriv stödtexter som hela meningar. "Humorläge" till "Visa skämtbilder (märkta som satir)", eller bort från standardpanelen. Länka "Om dina uppgifter" under "Sparat i webbläsaren".

**T-23 Förslagsformuläret** (bild 09 ([09-forslag.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-09-forslag.webp))). Allvar 2, kostnad liten.
Två integritetsstycken före första fältet ("Vi sparar bara det du skriver här … Förslaget lagras privat och publiceras aldrig automatiskt …" + "Historia-globen är ett ideellt projekt. Alla förslag läses, men vi kan inte lova att svara.") gör att första fältet hamnar sist i rutan; själva rutan ligger över Visste du?-kortet och bilden/texten under skiner igenom. "Välj …" i rullgardinen utan förklaring av vilka val som finns. Knappar: "Avbryt" + "Skicka förslag" men rutans titel "Lämna förslag" och menyn "Lämna förslag". Tre ord för samma sak (se T-01).
Förslag: ett stycke först ("Det du skriver sparas privat. E-post är frivilligt."), länk "Om dina uppgifter" under knappen; stäng Visste du?-kortet bakom rutan eller flytta rutan till mitten.

**T-24 "Om dina uppgifter" och feedback-texterna använder utvecklarord** (privacy.* och feedback.about.*). Allvar 2, kostnad liten.
"repo", "issue", "Cloudflare Turnstile", "localStorage och sessionStorage", "driftar sidan", "behandlar din IP-adress". Rättsligt rätt men svårt för en 12-åring (sidan riktar sig till skolan).
Förslag: en lättläst version överst ("Inga cookies. Inget skickas om dig. Förslag lagras privat"), den juridiska texten under en rad "Läs mer".

**T-25 "Om projektet": långt och försvarande** (bild `m_om.png`). Allvar 1, kostnad liten.
Fem stycken, varav fyra om "urvalet", och ett om var man klickar för att rapportera fel ("Använd Rapportera faktafel i faktarutan eller Lämna förslag i Hjälp"). "Lämna förslag" finns i Mer, inte i Hjälp (bild 06 mot `m_hjalp.png`), så hänvisningen leder fel. "följer kartan den svenska regeringens officiella hållning, som den står på regeringen.se (Utrikesdepartementet)" är en sakuppgift som sannolikt ska vara kvar men bör stå sist.
Förslag: rätta hänvisningen, gör "Om urvalet" till en fällbar rad.

## C. Layout- och teckenfel i text

**T-26 Visste du?-kortet klipps nedtill vid första visning** (bild 01). Allvar 2, kostnad liten.
Den nedersta listraden ("Mansa Musa i Kairo 1324") är halv och dold av en tonad kant. Kortets rubrik "VISSTE DU? · NÄRA I TID: CIRKA 1 ÅR ISÄR" bryts över två rader i mono med versaler och blir tung, och räknaren "1 AV 4" står ihop med "Dölj". Bild- och textrutor ("Mansa Musa i Kairo", "Ibn Battuta ger sig av", "ILLUSTRATION") är vitt på ljus bild med dålig kontrast.
Förslag: Rubrik "Visste du?" och på nästa rad "Nära i tid: cirka 1 år isär" med normala gemener; textskugga på bildtexterna.

**T-27 Versaler i monospace som rubriker** (bild 03, 04, 05, 07, 08). Allvar 1, kostnad liten.
"HÄNDE ÅR 1325", "PÅGICK DÅ", "FÖRVAL: VAD VILL DU SE PÅ KARTAN?", "VAD BETYDER SYMBOLERNA?", "LÄGET JUST NU", "KÄLLREGISTER", "STEG 1 AV 3". Hela meningar i versaler (en fråga!) läses dåligt och ger "skrikig" ton.
Förslag: versaler bara för korta etiketter (högst tre ord); frågor och meningar i vanlig skrift.

**T-28 Skiljetecken: "·", "|" och "–" blandas** (alla kort). Allvar 1, kostnad liten.
"Upptäcktsresor · 14 juni 1325 · Tanger, Marocko", "Afrika 29 | I bild" (fliken som är aktiv visar "| I bild", betydelsen oklar), "3000 f.Kr.–i dag", "Lektion · årskurs 7–9 · 30 min". Avdelaren `|` med texten "I bild" är den enda av sitt slag.
Förslag: "I bild" som tydlig markering (t.ex. en prick med förklaring) i stället för staplat tecken.

**T-29 Timelinjens tips "Dra, eller tryck på året för att hoppa"** (alla skärmar). Allvar 1, kostnad liten.
Raden ligger kvar över årsaxeln på alla bilder, även efter att man dragit; den påstår "Dra" men skriver inte vad (tidslinjen? året?). Hör ihop med #4262 (Börja här!).
Förslag: "Dra i tidslinjen eller tryck på årtalet för att hoppa" och dölj efter första draget.

**T-30 Duken (lektion): kontrolltexter** (bild 12 ([12-duk.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-12-duk.webp))). Allvar 2, kostnad liten.
"Lämna lektionen", "Vanlig lektionsvy", "Visa QR-kod", "Steg 1 av 9" (mitten) och en liten fotrad "Byt steg med PageDown och PageUp, eller med pilarna. S visar ett möjligt svar. Esc frågar om du vill lämna lektionen." som är för liten och lågkontrast för en projektor. "Vanlig lektionsvy" kallas "Visa på duken" i lektionsläget (motsatt riktning, olika ord). Tur-kortet har "Läs om händelsen", lektionskortet "Visa händelsen". Fotraden är tekniskt formulerad.
Förslag: "Tillbaka till lektionen" och "Visa på duken" (par), "Läs om händelsen" överallt, fotraden som två tydliga tangenttips i större stil.

## D. Språk (stickprov)

**T-31 En (engelska) är rent, men betatexten stör i de, es och fr** (bild 11 ([11-tyska-beta.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-11-tyska-beta.webp))). Allvar 2, kostnad liten.
Hela gränssnittet och Visste du?-kortet är översatt i alla fyra språk, och jag hittade ingen svensk text som låg kvar i startvyn, panelerna Samtidigt, Teman, Sök och följ, Turer, Lager och Mer-menyn (en/de/es/fr). Nycklarna är lika många som i svenskan (0 saknas). Problem: ett betameddelande ("Översättningen är i arbete … vereinzelt auf Schwedisch") ligger som en ruta ovanpå panelernas rubriker och stänger inte när en panel öppnas (bild 11 döljer "Gleichzeitig" och "Lager" i es). I de/es/fr bryts raden Utforska/Entdecken/Explorar i två rader med "Vergleichen/Comparar/Comparer" ensam på rad två och en ram som inte följer med. Fransk "Visites" vs "Tours" är bara ett exempel på varierande ordval. Märket "off" i es/fr är på engelska (T-04).
Förslag: lägg betatexten som ett litet "Beta"-märke på språkknappen (med förklaring vid hover/tryck) i stället för en ruta; låt knappraden bryta snyggt (gruppramen ska omfatta båda raderna) eller korta de tyska och spanska etiketterna.

## E. Tom eller intetsägande text (stickprov)

**T-32 "Stäng tipset" (aria) och × på tipsraden**: se T-29.
**T-33 Meny-sektionen "För skolan" har en enda knapp** (T-09).
**T-34 Dela-knappen**: visar ingen synlig bekräftelse i min skärmbild 1,8 s efter klick (`m_dela.png`); texten "Kopiera länken / Länken öppnar 1325" finns bara som skärmläsartext. Allvar 1, kostnad liten. Ge en synlig "Länken är kopierad" i tre sekunder (kontrollera själv, jag kan ha missat en kort toast).

## 10 sämsta texterna med förslag

| # | Nu | Var | Förslag |
|---|---|---|---|
| 1 | "Lämna Följ" | platskort, rikskort | "Sluta följa Mali" |
| 2 | "Händelser" + märke "av" | knapp uppe | "Markörer: av" (och på mobil en etikett) |
| 3 | "Förval: vad vill du se på kartan?" | Lager | "Lager. Välj vad kartan ska visa." |
| 4 | "Visar 360 år före och efter" | chips i fokusläge | "Visar ±360 år runt 1325" |
| 5 | "Historical Conflict Event Dataset … – utkast i data/utkast/hced.json" | Källor | ta bort filsökvägen: "… (utkast)" |
| 6 | "Källor och osäkerhet · 3 källor · Händelsen: två källor stämmer" | händelsekort | "3 källor · kontrollerad mot två" |
| 7 | "Flikarnas siffror räknar det som pågår och det som ligger nära i tid. Talet på knappen Händelser räknar bara det som pågår." | Samtidigt | "Siffran på knappen är det som pågår. Flikarna räknar även det som ligger nära i tid." (eller en ?-knapp) |
| 8 | "Humorläge: Visa tydligt märkt satir bredvid faktatexten." | Inställningar | "Skämtbilder: visa satir bredvid fakta (märks alltid som satir)" |
| 9 | "Fortsätt själv efter Visste du?-kortet / nedräkning efter textens längd; av = står still tills du trycker Fortsätt" | Inställningar | "Fortsätt automatiskt när du läst kortet. Av: uppspelningen väntar tills du trycker Fortsätt." |
| 10 | "Vanlig lektionsvy" | duken | "Tillbaka till lektionen" |

## Topp 5

1. **T-01** Avsluta/Lämna/Stäng/Tillbaka/Dölj: ett ord per handling, och "Lämna Följ" bort (allvar 3, liten).
2. **T-03/T-04** "Händelser" och märket "av" betyder flera saker; byt till "Markörer" och synlig på/av (allvar 3, medel).
3. **T-12** Förklaringsbrödtext i monospace och olika ton mellan ljus och mörk panel; bör gå in i #4210 (allvar 3, liten).
4. **T-19** Källor-dialogen visar en filsökväg, "fun fact", avklippta titlar och "1 är utkast." (allvar 3, liten).
5. **T-09** Mer-menyn: "Hjälp" i "Hjälp och guide", "Om dina uppgifter" saknas, "Mer" vs "Meny"; gör ihop med #4261 (allvar 2, liten).

## Skärmbilder

![texter 01-start.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-01-start.webp)

![texter 02-samtidigt-av.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-02-samtidigt-av.webp)

![texter 03-samtidigt.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-03-samtidigt.webp)

![texter 04-sok.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-04-sok.webp)

![texter 05-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-05-lager.webp)

![texter 06-mer-jamfor.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-06-mer-jamfor.webp)

![texter 07-rikskort.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-07-rikskort.webp)

![texter 08-platskort.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-08-platskort.webp)

![texter 09-forslag.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-09-forslag.webp)

![texter 10-kallor.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-10-kallor.webp)

![texter 11-tyska-beta.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-11-tyska-beta.webp)

![texter 12-duk.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/texter-12-duk.webp)
