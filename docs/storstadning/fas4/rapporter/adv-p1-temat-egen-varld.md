# Djävulens advokat: p1-temat-egen-varld (Fem världar)

Fas 4, Storstädningen (#4572). Skriven 2026-12-26. Inget i repot är ändrat; inga issues, pull requests eller kommentarer. Port 8862, tom cache, Chromium via Playwright, programvaru-GL (ingen bildfrekvens bedömd). UPPMÄTT = siffra ur körning, DOM, kod eller data; SETT = bild eller läsning; GISSAT = ingen mätning. Allvar: 1 = värst, 5 = smärre.

## Utslag: **SLÅ UT** (som produkt; rädda tio idéer, se sist)

Huvudfrågan var om ett tema i taget kan vara det enda valet. För de fem utvalda temana svarar prototypen ja: 5 dörrar i stället för 33 kontroller, 3/2/2 tryck och källan i kortet, vilket jag kunde återskapa. Men som det enda valet håller det inte: 79 % av händelserna får ingen dörr, den gemensamma tiden och globen försvinner, figurer och animationer får ingen scen (strider mot DasKrokodils önskemål), lärarmaterialet och språken faller bort, och fyra av de fem världarna visar saker som källorna inte säger (linjer, bågar, glyfer, borrkärnans block). De många fyndbristerna (bakåtknapp, fokus, offline, 200 % zoom) går att laga, men de två första skälen är inte buggar utan följden av konceptets idé. Konceptet säger själv: 'ett svar på hur det känns, inte om det räcker'. Idéer lever vidare, helheten bör inte.

## 1. Egna mätningar mot konceptets siffror

| Mått | Konceptet | Min mätning | Stämmer? |
|---|---|---|---|
| Kontroller vid start, mobil 400x800 | 5 | 5 synliga (+1 dold hoppa-länk vid Tab). Dagens app med samma väljare: 33 | ja |
| Tryck Hastings / samtidighet / tema | 3 / 2 / 2 | 3 / 2 / 2 utan rullning; Hastings är rad 33 av 90 (2 636 px), mammut/pyramid rad 10 av 106 (1 757 px) | ja, men svepen räknas inte (brott 9) |
| Fri yta, hall | 74 % | 69,8 % (rutnät 20 px); Krig 59,8, Mat 29,3, Himlen 82,5, Arter 76,5, Samtidigt 80,0 | ja (±4 punkter) |
| MB vid start | 0,14 | 0,141 (6 filer) | ja |
| MB Hastings / Samtidigt / Mat | 6,56 / 5,88 / 6,57 | 6,56 / 5,88 / 8,13 (Mat spelat till 30 av 30) | Mat stämmer bara för första kortet |
| Utan sidoscroll 400 px | ja | ja på 400 och 320; 160 px och 200 px läcker text ur rutor | ja |
| Källa utan rullning i kortet | ja | första källan ja; kortets innehåll 467 px mot 368 synliga | delvis |
| Alla pekytor 44 px | ja | knappar och fält ja; källänkar i kort 19 px höga | nej, för länkarna |
| Täckning | 21,0 % | 917 av 4 366 (21,0 %) | ja |

De tre uppgifterna gick att göra och alla visade uppgifter hade källa.

## 2. Det som gick sönder

| # | Allvar | Fynd | Art | Bevis |
|---|---|---|---|---|
| 1 | 1 | **Samtidighetsidén når bara 21 % av händelserna; Hastings har inget 'samtidigt'**. Räknade kategorier ur data/genererat/handelser.json och teman.json: Krig 661 + Mat 30 + Himlen 35 + de 106 Visste du?-korten ger 917 av 4 366 händelser. Hastings finns i 0 Visste du?-kort, så kortet saknar 'Se vad som hände samtidigt'. Det finns 70 händelser som pågår 1066 och 13 med start inom ±10 år (data), men ingen väg dit. (Skärm: Hastings-kort, Krig) | UPPMÄTT (ur data) | adv-p1-temat-egen-varld-hastings-3-kort.png |
| 2 | 2 | **Fälttågslinjen är en uppfunnen rutt**. Krig > 1900–1945 > Andra världskriget. Kartan ritar en streckad gul linje genom alla 26 delhändelser i tidsordning och kortet kallar det 'Fälttåget': 143 000 km totalt, längsta ben 18 487 km (Pearl Harbor/Nya Zeeland/Polen blandas); sifforna ligger i en hög över Europa och går inte att läsa. 52 krig får en sådan linje, 11 av dem har ben över 3 000 km. Ingen källa säger att det är en rutt, och konceptets lista över 'egna tolkningar' nämner inte linjerna. (Skärm: Krig, Andra världskriget (400x800)) | SETT + UPPMÄTT (avstånd ur data) | adv-p1-temat-egen-varld-krig-ww2-falttag.png |
| 3 | 2 | **Grödornas bågar påstår vandringar som källorna inte säger**. Mat > Kaffe > Följ kaffets resa. Bågarna går mellan händelserna i tidsordning: Jemen, Mecka, Java, Martinique, Brasilien, alltså även Java till Martinique och Mecka (ett förbud, ingen spridning). Ris: Guam, Nigers inlandsdelta, Japan (afrikanskt och asiatiskt ris förenas som en 'resa'). Det står inte i datan att växten fördes mellan just de platserna. (Skärm: Mat, Kaffe) | SETT + kod | adv-p1-temat-egen-varld-mat-kaffe-bagar.png |
| 4 | 2 | **'Källorna skiljer sig' ligger under vecket medan etiketten 'Källkontrollerad' syns först**. Mat > Spela hela temat, vänta till 'Majsen tämjs i Mexiko'. Kortets synliga höjd är 368 px; noten 'Källorna skiljer sig' börjar 673 px ned i kortet. Etiketten 'Källkontrollerad' ligger överst. 90 händelser i datan har en sådan not. Slutkortet (Quarshie) har samma not under vecket. I liggande läge (800x400) stannar Hastings-kortet vid rubriken 'KÄLLOR' och själva källorna kräver rullning. (Skärm: Mat, kort 8 av 30; Hastings liggande) | UPPMÄTT | adv-p1-temat-egen-varld-kort-med-skiljer-sig-under-vecket.png, adv-p1-temat-egen-varld-vp-liggande-hastings.png |
| 5 | 2 | **Zoom 200 % och 320 px bredd vid 400 % zoom: Krig är obrukbar**. Viewport 200x400 (400 px vid 200 % zoom): rubrik, tidsålder och sökfält fyller hela höjden, synlig yta för huvudinnehåll 11 px. Viewport 160x284 (320 px vid 400 % zoom): kartan är klistrad (sticky) och tar 220 av 284 px, raden Hastings hamnar bakom kartan och Playwright kunde inte klicka den (1 klick blockerat av kartan). Mat har 4 px, Krig 0 px fri yta. Även 'Dörrarna'-knappen och rubrik på Himlen flödar utanför (270 px på 160 px). (Skärm: Krig 200x400 och 160x284) | UPPMÄTT + SETT | adv-p1-temat-egen-varld-zoom-montage.png, adv-p1-temat-egen-varld-vp-zoom400-320-hastings-blockerad.png |
| 6 | 3 | **Tangentbord: 'Spela hela temat' tappar fokus**. Mat, Tab till 'Spela hela temat', Enter. Knappen göms (#mstart hidden) och document.activeElement blir BODY; kortet öppnas men får inget fokus (medvetet under uppspelning). Tab därefter hamnar på kortets × av en slump i läsordningen. Skärmläsare får uppläsning via aria-live men utan fokus. (Skärm: Mat, dator 1280) | UPPMÄTT | adv-p1-temat-egen-varld-kbd-mat-play-focus.png |
| 7 | 3 | **Spela och gå till Dörrarna: Mat-kortet blir kvar i hallen**. Mat?fart=0.02, klicka 'Spela hela temat' och byt direkt till hallen (hash tom). Efter 4 s ligger kortet 'Potatisen tämjs i Anderna' öppet i hallen med ◀ ▶ som styr en värld som inte finns längre (sheet=true, world=hall). (Skärm: Hallen) | UPPMÄTT | adv-p1-temat-egen-varld-race3-spela-bort.png |
| 8 | 3 | **Offline: återvändsgränd med rå engelsk text**. Ladda hallen, gå offline, tryck 'Krig'. Skärmen visar 'Kunde inte läsa data: Failed to fetch' utan Dörrarna-knapp, utan omförsök (0 fokuserbara element); bara webbläsarens Tillbaka tar ut. Öppnas ett kort offline händer ingenting alls, ingen text. Konceptet nämnde risken men åtgärdade den inte. (Skärm: Krig offline) | UPPMÄTT | adv-p1-temat-egen-varld-offline-krig.png, adv-p1-temat-egen-varld-offline-kort.png |
| 9 | 3 | **Läget sparas inte: omladdning och Framåt ger tom värld, inget kort går att länka**. Krig > tidsålder > Hastings, Tillbaka (till hallen, bra), Framåt: Krig utan vald tidsålder och utan kort. Omladdning med öppet kort: samma tomma Krig. Samtidighetskort öppnat ur listan ändrar inte adressen (#samtidigt), bara länken 'Se vad som hände samtidigt' ger #samtidigt/<id>. En lärare eller förälder kan inte skicka 'Hastings' eller 'mammut/pyramid' till någon annan. (Skärm: Krig, Samtidigt) | UPPMÄTT | adv-p1-temat-egen-varld-back-efter-hastings.png, adv-p1-temat-egen-varld-reload-efter-hastings.png |
| 10 | 3 | **'3 och 2 tryck' räknar inte bort rullning**. Hastings är rad 33 av 90 i '1–1499' (2 636 px ned, 82 px per rad), mammut/pyramid är rad 10 av 106 (1 757 px ned). Fas 3 definierade tryck som klick, tryck eller gest, så svepen borde räknas: Hastings blir 2 tryck plus ungefär 5 till 6 svep (GISSAT: 2 636 px delat med ca 450 px per svep), samtidighet 1 tryck plus 3 till 4 svep. De låga siffrorna gäller vägen via sökfältet (tryck på fält, skriv, tryck på träff). Sökningen matchar bara titel och plats: '1066' ger 0 träffar, 'Vilhelm' 0, och 'Hastings' i Samtidigt 0 utan förklaring. (Skärm: Krig 400x800, Samtidigt) | UPPMÄTT | adv-p1-temat-egen-varld-hastings-2-era.png, adv-p1-temat-egen-varld-samtid-1-lista.png |
| 11 | 3 | **Källänkar och kortknappar: 19 px höga, ◀ ▶ utan namn, rubrik 'samtidigt'**. Källänkarna i kortet är 188x19 px och 234x19 px på 400 px (konceptet: 'alla pekytor minst 44 px'; gäller inte länkarna i kortet). ◀ och ▶ har det tillgängliga namnet '◀'/'▶'. Samtidighetskortets rubrik (h3) är ordet 'samtidigt' med liten bokstav, inte händelserna. Dialogen saknar aria-modal och bakgrunden är inte inaktiv. Ej provat med riktig skärmläsare. (Skärm: Hastings- och samtidighetskort) | UPPMÄTT | adv-p1-temat-egen-varld-hastings-3-kort.png, adv-p1-temat-egen-varld-samtid-2-kort.png |
| 12 | 3 | **Himlen: 35 tabbstopp i rad, glyfer fel för 3 av 35, mörkläggning över knapparna**. Tab genom Himlens remsa ger 35 tabbstopp utan genväg. Glyfen väljs ur ordet i titeln: 'Natten då stjärnorna föll' (Leoniderna 1833) ritas som nova, 'Solen förmörkas när Ibrahim dör' (632) och 'Solen förmörkas under slaget vid Isandlwana' (1879) som vanlig stjärna. Vid solförmörkelse ligger ett 93 % svart lager (3,2 s) över Dörrarna och Spela natten, alltså över kontrollerna, 8 gånger under en uppspelning. Placeringen på himlen är slumpad (konceptet erkänner det). (Skärm: Himlen) | UPPMÄTT + kod mot data | adv-p1-temat-egen-varld-himlen-formorkelse-dim.png, adv-p1-temat-egen-varld-himlen-kort-mobil.png |
| 13 | 3 | **Borrkärnan gör enstaka fynd till 12 000-åriga block och lägger dem äldre än fyndet**. Math.max(bot, top+56) ger minst 56 px, alltså 12,2 tusen år vid 4,6 px per tusen år, åt varje fynd med ett enda datum (Homo sapiens 300, Homo luzonensis 67 tusen år). Blocket sträcker sig åt det äldre hållet, och etiketten 'cirka 300 000 år' säger något annat än blocket. Lagermetaforen antyder också att arter avlöser varandra. (Skärm: Människoarter) | UPPMÄTT ur kod och data | adv-p1-temat-egen-varld-arter-mobil.png |
| 14 | 4 | **Hallens ingress 'Välj en; de andra finns inte' och 'Dörrarna' som knapptext**. Meningen kan läsas som att fyra dörrar är trasiga. Tillbakaknappen heter '← Dörrarna' i stället för Start. Gissat: en 11-åring tolkar båda fel (ej provat med barn). (Skärm: Hallen) | SETT | adv-p1-temat-egen-varld-start-mobil-400.png |
| 15 | 5 | **Fönstertiteln blir kvar efter snabb retur**. Öppna Krig på långsamt nät (Chromium 3G-emulering), gå till hallen efter 100 ms: document.title är 'Krig – ett tema i taget' i hallen. Världen som laddas sent skriver över titeln när den är klar. Två snabba världsbyten (Krig, hall, Mat) gick däremot rätt. (Skärm: Hallen) | UPPMÄTT | adv-p1-temat-egen-varld-race1-krig-hall.png |
| 16 | 4 | **Skärmen på dator/projektor: bred lista, 640 px kort, kartan som remsa**. På 1280x720 är Krigs lista 1280 px bred med lite innehåll per rad, kartan en 220 px hög remsa och kortet 640 px brett i nederkant; kortets källor ligger delvis under kanten (sh 379 mot 331). Projektorbedömning (kontrast i dagsljus) är inte gjord. (Skärm: Krig, dator 1280x720) | SETT | adv-p1-temat-egen-varld-dator-hastings-1280x720.png, adv-p1-temat-egen-varld-dator-samtidigt-1280x720.png |
| 17 | 2 | **Bara svenska, trots att data finns på fem språk**. Koden läser alltid .sv och har ca 40 hårdkodade svenska gränssnittstexter (felrutan, kortrubriker, knappar, årsformat 'f.Kr.'/'år sedan'). Hastings i datan har title och summary på sv, en, de, es och fr; ingen av dem når en besökare. 'Antalet oöversatta texter får aldrig öka' (CLAUDE.md) bryts av ett bygge utan språkval. (Skärm: Alla) | UPPMÄTT (kod + data) | adv-p1-temat-egen-varld-start-mobil-400.png |

Bevis ligger i `(arbetsmapp fas 4, ej incheckad) bevis/`. Skript i `.../f4/skript/`.

## 3. Källpolicyn, skeptikerns granskning

- **Källan syns i kortet utan extra tryck.** Hållet. I Hastings (Krig), mammut/pyramid (Samtidigt), Mat-spelningen och Människoarter står titel, länk, licens och kontrolldatum under sammanfattningen. UPPMÄTT på tre uppgifter. Förbehåll: i liggande läge och för kort med två källor och not ligger delar under vecket (se brott).
- **Etiketten 'Två källor stämmer överens' sitter som en märkesruta överst i kortet.** Sedd ruta i kortets topp: Hastings = Wikipedia + Wikidata, där Wikidata-posten är länkad till wikidata.org som helhet ('en post per händelse'). Etiketten läses som oberoende bekräftelse men den andra källan är inte oberoende av den första; det är en brist i dagens policy (plats 25) och prototypen gör den mer synlig än dagens app, som visar nivån bara i detaljvyn. Att klargöra: en rad som säger vad som jämfördes.
- **Uppfunna linjer som ser ut som fakta.** Krig: streckad numrerad 'fälttåg'-linje (143 000 km för Andra världskriget). Mat: bågar som 'resa'. Båda ser ut som utsagor om rörelse men är en ritregel. Det finns inte i konceptets lista över egna tolkningar. Allvar 2.
- **Dramatisering som styrs av ordet i titeln, inte av data.** Himlen: 8 titlar med 'förmörkelse' (utom 'månförmörkelse') får svart skärm med korona; ingen datakolumn säger 'total'. Glyfen styrs av titelordet (3 av 35 fel, se brott). Konceptet erkänner att placeringen är dekor.
- **Källnot som motsäger etiketten ligger under vecket.** 'Källorna skiljer sig' syns inte på 368 px höjd (673 px ned i kortet) men etiketten 'Källkontrollerad' syns. Bryter inte mot regeln (noten visas) men dold information ser säkrare ut än källan är. Samma för noten 'Om kalendern' på Hastings.
- **Borrkärnan: blockhöjd är en layoutregel (minst 56 px) som förlänger fynd bakåt i tiden.** Etiketten är rätt men bilden säger något annat. Konceptet kallar 'lanes i borrkärnan' layout men nämner inte minimihöjden.
- **Inget visas utan källa i prototypen.** Koden hoppar över händelser utan källor och utkast; jag hittade inget kort utan källa i mina körningar (Hastings, Samtidigt-kortet, alla 30 Mat-kort, Himlen första kortet, Människoarter fynd 3). Inte provat: ett Himlen-kort efter kort.

## 4. Åtta besökare

- **11-aring** (delvis): Hallen med fem dörrar och ikoner räcker, Samtidigt och Mat är begripliga. Krig kräver att välja 'tidsålder' som '1–1499' och sedan rulla bland 90 rader; Himlen och Människoarter saknar ingång. 'Välj en; de andra finns inte' och 'Dörrarna' är ordbilder som kan misstolkas. GISSAT (ingen riktig 11-åring).
- **tonaring** (delvis): Hittar och förstår korten fort (3 tryck till Hastings via sök). Lämnar när ämnet saknas: 79 % av händelserna har ingen dörr, sökning efter '1066' ger 0 träffar. GISSAT.
- **forald_mobil** (ja): Hastings på 3 tryck via sökfältet, mammutar på 2 tryck plus sök, inget sidoscroll på 400 och 320 px. Tappar: kan inte dela en länk till kortet, omladdning nollställer.
- **pensionar** (delvis): Pekytor 44 px och text 14 till 18 px, men källänkarna är 19 px höga, all text i px, och vid 200 % zoom blir Krig obrukbar (11 px yta). Autouppspelning kan pausas (5 till 22 s per kort efter textlängd; ej provat med riktig läsare).
- **larare_projektor** (nej): Lektioner, Lärarverktyg, Quiz och Samtidighetsjakten saknar hem i konceptet (21 lektioner). Inga delbara länkar till kort. Fyra av fem världar är mörka (kontrast på projektor ej mätt). Datorvyn är en 1280 px bred lista.
- **skeptiker** (delvis): Hittar källorna direkt och kan gå till Wikipedia på ett tryck. Faller på de uppfunna linjerna (fälttåg, bågar), på etiketten 'Två källor stämmer överens' där källa 2 är Wikidata som helhet, på 'Källorna skiljer sig' under vecket och på glyf- och mörkläggningsdramat.
- **ej_svenska** (nej): Gränssnitt och data visas bara på svenska; datan har en, de, es och fr men koden läser bara .sv. Inget språkval.
- **skarmlasare** (delvis): Hall, rubriker och Krig/Samtidigt/Människoarter fungerar som knappar med namn (ariaSnapshot). Mat-händelser nås bara via uppspelningen (kartan är en canvas utan tangentbords- eller skärmläsaringång) och fokus tappas vid start. Himlen har 35 tabbstopp. Kortknapparna heter ◀ ▶. EJ PROVAT med riktig skärmläsare.

Alla åtta är min läsning av körningarna, inte användartest.

## 5. Vad förlorar man mot dagens sajt?

- **Globen och tidsreglaget (gemensam tid):** Man kan inte be om 'år 1066 överallt', hoppa mellan år eller jämföra två tider. Produktens idé 'se vad som hände samtidigt' tillämpas bara på 106 kuraterade kort. Fyra av fem världar har ingen tidsaxel alls.
- **De cirka 3 450 händelser utan dörr (79 %):** Civilisationer 856 av 908, kultur 734 av 772, vetenskap 309 av 333, ekonomi 280 av 304, religion 280 av 298 (UPPMÄTT) kan inte nås, förutom via Krig och de fem världarnas 917.
- **Figurer och animationer (3D-figurer, 126 animationer):** Ingen scen att visa dem på: three.js och globen är borta. Det strider mot DasKrokodils önskemål att de ska vara kvar om det går; konceptet nämner dem inte.
- **Lektioner, Lärarverktyg, Quiz, Dagens fråga, Samtidighetsjakten:** 21 lektioner och 101 frågor utan hem; 'får egen sajt eller utgår'.
- **Språkval och översättning:** Sajten blir enspråkig svenska (4 översatta språk i datan utan väg in).
- **Global sökning:** Sök finns i två av fem världar och matchar bara titel och plats.
- **Turer (33), 22 teman som lista, 8 förval, 22 lager, kategoriknappar:** Ersätts av fem dörrar; 18 av de 22 teman och 14 av de 15 kategorierna saknar egen dörr (bara Krig har en).
- **Platt vy, Jämför två tider, Gammal karta, rikena:** Ingen motsvarighet.
- **Delbara adresser till kort:** Inget kort har egen adress, utom Samtidighetskort via länken.
- **Ett enhetligt formspråk:** Fem världar med fem utseenden (Mat ljust) och fyra ritkoder att underhålla.

**Värsta fallet om det byggs:** Det byggs, och dörrhallen ersätter globen, tidsreglaget och de 15 kategorierna. Då försvinner (a) 79 % av händelserna ur räckhåll, (b) möjligheten att se vad som hände samtidigt på annat än 106 utvalda kort, (c) figurerna och animationerna som DasKrokodil vill behålla, (d) alla lärarverktyg, (e) alla språk utom svenska, medan prototypens egna konstgrepp (fälttågslinjer, grödbågar, förmörkelsen, borrkärnans block) visar sådant som källorna inte säger. Den som kommer med en egen fråga, till exempel 'vad hände 1066?' eller 'Vikingatiden', möter fem dörrar som inte har svaret och kan inte ens hitta Hastings utan att veta att den ligger under Krig. Att bygga om tillbaka kostar 25 till 35 utvecklardagar (konceptets egen GISSAT) och en ny datastruktur för de femton kategorierna.

## 6. Idéer att rädda även om helheten slås ut

1. Hallen: 5 stora knappar med ikon och en rad text som enda startval (kontroller 33 till 5, hela datan nedladdad först efter val: 0,14 MB vid start). Kan bli startval i ett annat koncept, med ett tema per kategori och Sök som synlig sjätte kontroll.
2. Kortet 'Källor' direkt efter sammanfattningen med titel, licens, kontrolldatum och nivå, 0 extra tryck (men flytta 'Källorna skiljer sig' upp över nivåetiketten och gör länkarna 44 px).
3. Samtidighetskortet med två eller tre remsor på samma axel och markerat överlapp (mammut/pyramid) plus källblock per händelse: den tydligaste bilden av produktens idé i hela konceptet.
4. Läsfartsuppspelning (väntan 5 till 22 s efter textlängd) i stället för 25 år/s och sju pausvalen, med synlig paus och ◀ ▶ (bara ge knapparna namn).
5. Lista med en tabbstopp och piltangenter, Home, End och PageDown (136 tabbtryck till 11 i Hastings-flödet enligt konceptet; jag fick 13 tangenttryck via sök).
6. Kort som tar fokus vid öppning, fångar Tab, stänger med Esc och lämnar tillbaka fokus till raden.
7. Hash-adresser för världarna och för Samtidighetskort (Tillbaka lämnar världen och inte sajten); utvidga till alla kort.
8. Tema-spelning per gröda ('Följ kaffets resa') som idé, men utan bågar (bara numrerade punkter) och med källa per steg.
9. Källregistret i bitar (3,4 MB är den dyraste filen): ladda per värld i stället för 6,5 MB till första kortet.
10. Regeln 'nytt tar bort minst två': tabellen över vad varje ny sak tar bort.

## Ej provat

- Riktig telefon och touch (emulerad Chromium), Safari, Firefox, riktig skärmläsare, stor text via operativsystemet (CSS är all px; ej emulerat), färgkontrast, bildfrekvens, riktigt nät, projektor och riktiga besökare (de åtta är min läsning av körningarna, inte användartest).
- Fakta: inget kontrollerat mot källorna; jag har bara läst vad datan och korten visar.
- Om 'Tillbaka' stänger kortet först: inte, den lämnar världen (konceptet säger samma).