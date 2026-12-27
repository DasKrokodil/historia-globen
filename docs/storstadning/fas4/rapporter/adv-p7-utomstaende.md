# Djävulens advokat: p7-utomstaende (Historielinjen, tunnelbana)

Skriven 2026-12-26. Inget i repot är rättat. Port 8868, Chromium via Playwright, 400x800 med touch om inget annat sägs. Skript: `adv-p7-skript/`, bevis: `bevis/adv-p7-utomstaende-*.png`. Art: UPPMÄTT (siffra ur körning, DOM eller data), SETT (bild), GISSAT/BERÄKNAT (sägs vid varje).

## Utslag: **SLÅ UT**

Som ersättare för appen: SLÅ UT. (1) Det uppfyller 'ett tema i taget' (2 tryck, 5 kontroller, siffrorna stämmer), men priset är produktens kärna: platsen försvinner, tiden blir ett ordningsnummer, figurer och animationer som ägaren vill behålla tas bort uttryckligen, och språken, bilderna, turerna och lärdelen försvinner. (2) Det försämrar källpolicyn mot dagens app: 1 079 noter döljs, fun facts får fel etikett eller saknar källa för ett led, händelser visas utan källa vid fel. Det är fel som kan rättas, men de visar att 'inget ur minnet' inte är samma sak som 'inget som ser säkrare ut än källan'. (3) Bytesidén, som ska bära tunnelbanemetaforen, ger brus. (4) Det lilla som valet 'ett tema' spar går att få utan att riva: Linje-ark + sök som första tryck. Konceptets idéer är värda mer än helheten.

## 1. Egna mätningar mot konceptets

| Mått | Min mätning | Konceptets | Stämmer |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 5 | 5 | ja |
| Tryck Hastings med källa | 2 (+8 tecken); full källa 3 | 2 (+8) | ja |
| Tryck samtidighet pyramid/mammut | 2 (+6 tecken); lista 3 | 2 (+6), 3 | ja, men bara om man kan ordet 'cheops' ('pyramiderna' ger 0 träffar) |
| Tryck tema | 2, sedan åker tåget (kort 2 vid 21,5 s, 3 vid 41,6 s) | 2 | ja, men Mat ligger på y=1059 av 800 px: ett rullgest till |
| Fri yta, mobil | 80,0 % (kortet självt 57 %) | 80,1 % | ja |
| Laddvikt start | 5,79 MiB (=6,07 MB decimalt), 12 anrop; Hastings 6,45, tema 6,44 | 6,07 MB | ja |
| Laddvikt med gzip | 1,34 MB start, 1,56 MB Hastings (egen gzip-server nivå 6) | ca 1,4 MB (gissat) | ja, nu uppmätt |
| Antal linjer | 36 (21 teman + 15 kategorier) | 37 (22 + 15) | nej: Människoarter har 0 händelser |
| figurer-*.js i dagens app | 57 | cirka 80 | nej |

Dagens app mätte jag inte själv.

Avvikelser:

- Kontroller 5, tryck 2/2/2, fri yta 80,1 %, laddvikt 6,07 MB (decimal), 12 anrop, 22 s per kort, 661/772/30 stationer: stämmer.
- '2 tryck' för tema räknar inte rullningen i linjelistan (Mat på y=1059 av 800).
- '37 linjer' och '22 teman' stämmer inte: listan har 36 (21 teman + 15 kategorier) eftersom Människoarter har 0 händelser och faller bort tyst; 20 teman kan bli Dagens linje (Förintelsen undantagen).
- '80-tal figurer-*.js': i den rena kopian finns 57 figurer-*.js (126 animationsfiler är rätt).
- 'Hela temat Mat tar ungefär 10 minuter' stämmer (21,5 s och 20 s per kort uppmätt, 30 kort).
- 'Källan syns på kortet, 0 tryck' gäller 400x800 och dator, inte 320 px bredd, liggande eller zoom (brott 9).
- 'Allt kommer ur datan, ingen uppgift skriven av prototypen' stämmer för texterna, men prototypen väljer bort 1 079 noter ur datan (brott 1) och fel-etiketterar fun facts (brott 2).

## 2. Brott (sabotage och granskning)

Allvar 1 = värst, 5 = smärre.

**1. 1 079 noter (24,7 % av de visade händelserna) visas aldrig; dagens app visar alla** (allvar 1, UPPMÄTT (data + körning))

- Steg: Datan har note-typerna disagreement 958, date 500, other 203, place 162, single-source 116, calendar 52, sources 46 (4 365 visade). Koden visar bara kind==='disagreement' (app.js, fyllKort). Dagens app visar alla typer (js/ui/panel.js rad 1974, details.detail-note). Exempel i webbläsaren, alla utan någon not på kortet: Hastings (calendar: datumet är julianskt, 20 okt gregorianskt), Thermopyle (date: dagen osäker, 'miljontals man' i antika källor), Jesus föds (calendar: 'Källorna räcker inte för ett säkert årtal'), Slaget vid Gindarus (single-source), De sista ullhårsmammutarna (other: 'Startåret 2999 f.Kr. är ingen källuppgift utan en nedre gräns för visningen'). Kortet och Samtidigt-listan visar ändå '3 000–2 000 f.Kr.' som om det vore källans spann.
- Skärm: Kort i 400x800
- Bevis: `bevis/adv-p7-utomstaende-11-mammut-start-not-dold.png`, `bevis/adv-p7-utomstaende-12-thermopyle-not-dold.png`, `bevis/adv-p7-utomstaende-03-hastings-kort.png`

**2. Bara svenska** (allvar 1, UPPMÄTT (kod + data))

- Steg: html lang=sv, all gränssnittstext i app.js, innehåll via sv(o)=o.sv||o.en. Datan har period-filer på en, de, es, fr (t.ex. handelser-1-1499.en.json) och dagens app har fem språkfiler i data/ui (2 151 strängar på svenska), men p7 använder inget av det. Engelsk sökning ger 0 träffar (brott 8).
- Skärm: Alla

**3. Fun facts av typen 'apart' och 'near' märks SAMTIDIGT** (allvar 2, SETT + UPPMÄTT)

- Steg: Koden tar fun factet med relation 'together' annars det första. Datan har 57 together, 37 near, 12 apart. Öppna #linje=k-vetenskap&st=diamantsutran-trycks: rubriken 'SAMTIDIGT' över 'Det är cirka 570 år innan Gutenbergs tryckpress'. Samma för Zheng He/Dias, Jenner/smittkoppor, Kleopatra.
- Skärm: Kort, vetenskapslinjen
- Bevis: `bevis/adv-p7-utomstaende-09-apart-som-samtidigt.png`

**4. Fun fact om tre händelser visar källor till bara två** (allvar 2, SETT + UPPMÄTT)

- Steg: Koden tar 'other' = första andra händelsen. Kleopatra/Cheops/Apollo 11: kortet visar 'Källor: Cleopatra – Wikipedia · Great Pyramid of Giza – Wikipedia', Apollo 11 saknas. Nio fun facts har tre eller fyra händelser. Källpolicyn kräver källa för alla led.
- Skärm: Kort, Kleopatra
- Bevis: `bevis/adv-p7-utomstaende-10-trevags-funfact.png`

**5. Bytena är brus: nästan varje station byter till nästan alla linjer** (allvar 2, UPPMÄTT (omräknat ur data) + SETT)

- Steg: Jag återskapade appens regel (±2 % av avståndet till nutid, minst 25 år, epoker upp till 3 000 år) på datan. Slumpurval 600 händelser (seed 1): median 14 av 15 kategorier har ett 'byte', bara 0,2 % har noll. Av paren överlappar bara 26 % verkligen händelsens egen tid; 74 % ligger bara i fönstret. Hastings: 92 byten (69 överlappar), bland dem 'Ett ostronfiske håller i två tusen år' och 'Dorsetkulturen' (499 f.Kr.–1500). På skärmen står 'samtidigt · 12/13' på varje station. En tunnelbanekarta där varje station är en bytesstation säger ingenting. Dessutom visar utropet 'BYTE: MÄNNISKANS' (första ordet av kategorinamnet).
- Skärm: Linjen, utropet, Samtidigt
- Bevis: `bevis/adv-p7-utomstaende-13-vy-dator-1280x800.png`, `bevis/adv-p7-utomstaende-06-samtidighet-byten.png`

**6. Händelse utan källa visas när nätet fallerar, och hämtningen försöks aldrig om** (allvar 2, SETT + UPPMÄTT)

- Steg: Ladda sidan, c.setOffline(true), sök hastings, tryck på träffen. Kortet visar 1066, titel och plats men 'Hämtar sammanfattning och källa …' och 'Källa: hämtas …'. Efter 4 s och efter att nätet kommit tillbaka (3 s) står samma text kvar; sidfel 'Failed to fetch' (ohanterat). Nästa station (ArrowRight) har samma tillstånd. Konceptets garanti 'visas inte utan källa' gäller bara om sources.json svarar utan källa, inte när hämtningen misslyckas.
- Skärm: Kort, offline
- Bevis: `bevis/adv-p7-utomstaende-15-offline-hastings.png`

**7. Tåget går av sig självt och tappar tangentbordsfokus** (allvar 2, UPPMÄTT)

- Steg: Laddning av sidan startar åkning utan handling (run=true, knappen visar Stanna; av med prefers-reduced-motion, provat). Tabba till Källor medan det åker: efter 22,2 s byts kortet och document.activeElement blir BODY. Åkningen pausas bara av klick och vissa tangenter, inte av fokus. aria-live är off på utropet, så skärmläsare får ingen aviserande ändring.
- Skärm: Valfri linje, tangentbord
- Bevis: `bevis/adv-p7-utomstaende-01-start-mobil.png`

**8. Sökningen hittar inte orden uppgifterna använder** (allvar 2, UPPMÄTT)

- Steg: Sök (bara delsträng i svensk titel + plats, ingen synonym, ingen engelska, inget årtal): 'pyramiderna' 0 träffar (uppgiften säger pyramiderna), '1066' 0, 'battle of hastings' 0, 'normandiska erövringen' 0, 'vilhelm erövraren' 0, 'Hastingsslaget' 0, 'Khufu' 0, 'dinosaurier' 0 (men 'dinosaurie' 1), 'mammoth' 0, 'pyramids' 0. 'cheops', 'hastings', 'mammutarna' fungerar. Utan en träff finns bara 'Inga händelser hittades.'.
- Skärm: Linje/sök
- Bevis: `bevis/adv-p7-utomstaende-02-hastings-sok.png`

**9. Förintelsen öppnas utan förvarning, och Krig-linjen åker förbi den** (allvar 2, SETT + UPPMÄTT)

- Steg: Linje > Förintelsen (Shoah): första kortet (Boykotten 1933) direkt, ingen ruta, ingen text om svåra ämnen i DOM. Dagens app frågar först (#4183, contentWarning). Bara etiketten '(svåra ämnen, startar aldrig av sig själv)' i listan och att temat inte autostartar. 25 av de 35 Förintelsehändelserna ligger i Krig-linjen (8 i Civilisationer, 2 i Religion); där är varning undefined: öppna Förintelsen i Ungern på k-krig, tryck Åk med: run=true och tåget går vidare.
- Skärm: Linjelistan och kortet
- Bevis: `bevis/adv-p7-utomstaende-17-forintelsen-utan-forvarning.png`

**10. Projektor: smal kolumn och småtext** (allvar 2, SETT + UPPMÄTT)

- Steg: 1920x1080: appen är max 560 px bred (29 % av bredden), brödtext 15-16 px, meta 12-13,5 px; allt i kolumnen. Inga lärarverktyg. Åkningen kan gå vidare medan läraren pratar (kortbyte efter cirka 20 s).
- Skärm: 1920x1080
- Bevis: `bevis/adv-p7-utomstaende-13-vy-projektor-1920x1080.png`

**11. Titel och årtal visas 5-19 s före källan på långsamt nät** (allvar 3, UPPMÄTT)

- Steg: Strypt nät, tom cache, egen gzip-server: 4G 9 Mbit/s: kort efter 0,8 s, källa efter 1,8 s. 3G 1,6 Mbit/s: kort 3,0 s, källa 7,9 s. Långsam 3G 400 kbit/s: kort 11,0 s, källa 30,3 s. Utan gzip (som prototypen serveras) på 1,6 Mbit/s: kort 10,2 s, källa 31,3 s. Hela tiden syns en händelse med årtal och plats men utan källa; sources.json (0,68 MB gz, 3,45 MB rå) hämtas först när första kortet ska fyllas.
- Skärm: Första kortet
- Bevis: `bevis/adv-p7-utomstaende-16-strypt-3g-fore-kalla.png`

**12. Källraden ligger under vecket på 320 px, liggande och zoom** (allvar 3, UPPMÄTT + SETT)

- Steg: 320x640: källraden y=758-828, scenen slutar vid 574. Liggande 800x400: källrad 496-546, scen 240 px av 400 (header, utrop och botten = 160 px fast). 667x375: scen 215 px. 200 % zoom (200x400): kort 126 px brett, 1 372 px högt. 400 % zoom (320x200): scenen 40 px av 200 (20 %). Ingen sidoscroll i något fall (scrollWidth = bredd) och inga pekytor under 44 px, så 400 px-golvet håller; men 'källa utan att rulla' håller inte.
- Skärm: Hastings-kortet i varje läge
- Bevis: `bevis/adv-p7-utomstaende-13-vy-320x640.png`, `bevis/adv-p7-utomstaende-13-vy-liggande-800x400.png`, `bevis/adv-p7-utomstaende-13-vy-zoom400-320x200.png`

**13. Tillbaka lämnar sidan efter att man åkt några stationer** (allvar 3, UPPMÄTT)

- Steg: Varje station skriver replaceState, ingen pushState. Öppna sidan (efter about:blank), tryck ArrowRight 5 gånger, Tillbaka: du är på about:blank. Dialoger och linjebyte fungerar (Tillbaka efter Samtidigt-val går tillbaka till Cheops; efter linjebyte till förra linjen, provat), men all åkning på en linje är en enda historikpost.
- Skärm: Valfri

**14. Temalistan kräver rullning och öppnar tangentbordet** (allvar 3, UPPMÄTT (400x800), SIMULERAT (tangentbord), ej provat på riktig telefon)

- Steg: Tryck på Linje: fokus går till sökfältet (kod: oppna('ark-linjer','#sok')), på riktig telefon öppnas skärmtangentbordet. Utan tangentbord syns 10 av 36 linjer (Mat på y=1059 px). Med simulerat tangentbord (layoutvy 400x480, EJ riktigt) syns 4 av 36. Besökaren måste först stänga tangentbordet för att se listan som är poängen med 'ett val'.
- Skärm: Linjelistan
- Bevis: `bevis/adv-p7-utomstaende-19-linjelista-mobil.png`, `bevis/adv-p7-utomstaende-18-simulerat-tangentbord-400x480.png`

**15. Klicka på ny linje flyttar tiden tyst** (allvar 3, SETT)

- Steg: Hastings (1066) > Linje > Mat och grödor: kortet är nu 'Potatisen tämjs i Anderna' (8000 f.Kr.), inget besked om att 9 000 år just hoppades över. Byte via Samtidigt behåller däremot tiden. Konceptet erkänner detta ('inte åtgärdat').
- Skärm: Kort
- Bevis: `bevis/adv-p7-utomstaende-08-tema-start.png`

**16. Dagens linje landar alltid i forntiden** (allvar 4, UPPMÄTT (data))

- Steg: 20 teman kan bli Dagens linje; första stationen är före år 0 i 19 av 20 (76 000 f.Kr. Seder, 49 000 f.Kr. grottmålning, 8 000 f.Kr. Mat); bara Miljö (1300) är senare. Idag (UTC 2026-12-26) blir det 'Seder, ritualer och högtider': 'Den äldsta kända graven i Afrika' (ett barns grav), och tåget går vidare efter cirka 20 s (22 s mätt på Mat-linjens första kort). Människoarter (tema) har 0 händelser och försvinner tyst.
- Skärm: Första skärmen
- Bevis: `bevis/adv-p7-utomstaende-01-start-mobil.png`

**17. Metatext 12-13,5 px, även granskningsbrickan** (allvar 4, UPPMÄTT)

- Steg: Minsta teckenstorlek 12 px: 'Två källor'/'En källa, kontrollerad'-brickan (12 px), zonetiketter (12), antal i listan (13), 'Station N av M' (13,5). Konceptet erkänner 12 px.
- Skärm: Kort
- Bevis: `bevis/adv-p7-utomstaende-03-hastings-kort.png`

## 3. Källpolicyn (skeptikerns granskning)

- BRUTET inom ett tryck: kort med titel, år och plats utan källa i 3-30 s (strypt nät) och för alltid offline (brott 5, 6).
- SER SÄKRARE UT ÄN KÄLLAN: 1 079 noter dolda (brott 1). Konkret: mammutarnas '3 000–2 000 f.Kr.' presenteras i kort och byteslista som källans spann fast startåret är en visningsgräns; Hastings visar 'Den 14 oktober 1066' utan att nämna julianskt datum; Jesus föds visar '6–4 f.Kr.' utan noten att källorna inte räcker för ett säkert årtal.
- SER SÄKRARE UT: 'SAMTIDIGT'-rubrik på fun facts som säger 'cirka 570 år innan' (12 apart, 37 near) och 'samtidigt · 13' på nästan varje station fast bara 26 % av paren överlappar i tid (brott 2, 4).
- SAKNAS KÄLLA FÖR LED: tre- och fyrledsfakta visar bara två källor (9 fun facts, brott 3).
- 'Två källor' bricka: för 892 av 1 034 two-sources-händelser är den andra källan Wikidata (791 med Wikipedia + Wikidata); brickan säger bara 'Två källor' och '+ 1 till' tills man trycker Källor. Datans egen not 'single-source' säger att Wikidata ibland inte är oberoende. Detta är projektets policy och gäller även dagens app; jag har inte jämfört hur dagens app ordar det.
- 81 % av händelserna (3 549 av 4 365) har Wikipedia som första källa; kortet visar den som 'Källa: … (CC BY-SA 4.0)'. Ingen skillnad mot datan, men den som är skeptisk ser det direkt, vilket är bra.
- BRA och uppmätt: källa (titel, licens) på kortet för alla 4 365 visade händelser, 0 händelser utan uppslagbar källa i datan, utkast filtreras bort, byteslistans rader har egen källrad, 55 källor med 'Länkad källa: bara sammanfattningen läst' visas ärligt i stället för licens, 'Källorna skiljer sig' syns som röd ruta (958 händelser).
- 'Station 89 av 661' ger intryck av att Hastings är krig nr 89; det är ordningsnummer i datan, inte i historien.

## 4. Åtta besökare

| Besökare | Klarar sig | Skäl | Art |
|---|---|---|---|
| 11-aring | delvis | Hastings går med 2 tryck om hon skriver 'hastings'; men 'pyramiderna' ger 0 träffar. Orden Linje, Zon, Byte, Station är nya. Kortet byts efter 5 s + 55 ms/tecken = 20 s för mediankortet (277 tecken, 18 % av korten tar taket 22 s); en läsare på cirka 120 ord/min behöver cirka 28 s (BERÄKNAT/GISSAT, inget barn har provat). Inga bilder (1 609 händelser har bild i datan, p7 visar noll). Ingen quiz/jakt. Förintelsen utan förvarning. | UPPMÄTT + GISSAT |
| tonaring | ja, men ingen kopplar på | Uppgifterna går snabbt. Men ingen glob, inga figurer, inga animationer: inget som är annorlunda än en lång lista. Samtidigt-listan har 92 rader för Hastings utan rangordning efter hur intressant. GISSAT. | GISSAT |
| foralder_mobil | ja | Två tryck till Hastings, topp och botten nåbara med tummen, inga pekytor under 44 px. Temalistan kräver ett rullgest och tangentbord öppnas av sökfältet. Tåget går av sig självt vid start. | UPPMÄTT |
| pensionar | delvis | Knappar 44-48 px, brödtext 15-16 px, men all metatext 12-13,5 px (årtal i mono, status, antal). Auto-byte av kort efter ungefär 20 s om man inte hunnit trycka Stanna; fokus tappas. Orden Linje/Byte. | UPPMÄTT + GISSAT |
| larare_projektor | nej | 560 px bred kolumn på 1920 px, 15-16 px text; lektioner, quiz, dagens fråga och lärarverktyg är borttagna; ingen tidsaxel att peka på; åkningen kan byta kort mitt i en mening (efter cirka 20 s). Ingen jämförelse av två tider. | UPPMÄTT + SETT |
| skeptiker | delvis | Ser källa, licens och status på kortet utan tryck (bra, uppmätt). Men 1 079 noter döljs, 'Samtidigt' är inte samtidigt, tre-ledsfakta har två källor, första tiden på långsamt nät visas händelsen utan källa. Skeptikern hittar fel i första sakkontrollen, och förtroendet är det produkten säljer. | UPPMÄTT |
| ej_svensk | nej | Allt på svenska, sökningen på engelska ger 0 träffar. Datan på en/de/es/fr finns men används inte. | UPPMÄTT |
| skarmlasare | delvis, EJ PROVAT med riktig skärmläsare | Rubriknivåer, dialogroller, aria-modal, fokusfälla (0 av 30 Tab utanför) och reglagets aria-valuetext ser rätt ut i ariaSnapshot. Hastings går med 2 tangenttryck + 8 tecken. Men: auto-åk tappar fokus (22 s), inget meddelas vid kortbyte (aria-live off), stationsrader är inte interaktiva, de dolda noterna når ingen. Bara roller och tabbordning är granskade. | UPPMÄTT (struktur), ej provat (upplevelse) |

Besökarna är mina bedömningar ur mätningarna ovan, inga riktiga människor har provat. Klarar sig inte: lärare på projektor, besökare som inte läser svenska. Delvis: 11-åring, pensionär, skeptiker, skärmläsare.

## 5. Vad förlorar man, och vad är värsta fallet

- Jordgloben, Platt vy, regionvy, Jämför två tider, affisch: all samtidighet i rum. 4 366 händelser har koordinater som p7 inte använder. Produktens namn och löfte ('vad hände samtidigt på olika håll').
- Tiden som axel: Hoppa till år, stegknappar, intervall. Krig-linjen har 661 stationer, Kultur 772: ett år nås bara via sök eller drag.
- 126 animationer och 57 figurer-*.js (3D-figurer): DasKrokodils uttalade önskemål (2026-12-26) att behålla dem. Konceptet tar bort dem helt (punkt 9 i slaktlistan).
- 22 kartlager, 8 förval, rikena (736 rikesfiler), religionerna, färderna.
- 34 guidade turer (kuraterade berättelser med manus); ersatta av 15 kategorilistor utan berättelse.
- Lär: 38 quizfrågor, lektioner, dagens fråga, Samtidighetsjakten, lärarverktyg. Konceptet erkänner att lärare förlorar allt.
- Bilder: 1 609 händelser har bild; p7 visar noll.
- 4 av 5 språk (och dagens fem filer för UI).
- Förvarning för Förintelsen (#4183) och 1 079 noter.
- Mörkt observatorietema, mässing, IM Fell English: ägaren sa 'Rikard gillar stilen. Behåll den' (CLAUDE.md); p7 byter till ljust papper. Kräver hans ok.
- Kostnad enligt konceptet: 20-30 agentdagar (inte bedömt av mig), varav 5-8 dagar nedmontering av cirka 46 000 rader js; data och källpolicy återanvänds.

**Värsta fallet:** Nedmonteringen görs och det nya skalet byggs (20-30 agentdagar enligt konceptet). I produktion visas sedan 1 079 händelser utan sina osäkerhetsnoter (mammutarnas startår, Hastings julianska datum, Jesu födelseår) och Förintelsen utan förvarning, 'Samtidigt' lovar byten som är brus (14 av 15 linjer vid nästan varje station), lärare och icke-svenska läsare lämnar, och ägarens önskan om figurer och animationer är borta. Det som gör produkten till Historia-globen (glob, rum, tid, figurer) finns bara i git-historiken. Eftersom allt också bygger på lean-back-start och nya ord som ingen har testat med en människa kan man ha byggt om hela produkten på en gissning.

## 6. Idéer värda att rädda även om helheten slås ut

- Källa, licens och granskningsbricka direkt på kortet (0 tryck), med '+ N till' och en Källor-knapp som fäller ut länkar, licens och kontrolldatum.
- Sök som första tryck med genväg '/' och Enter på första träffen (2 tangenttryck + skrivning, uppmätt), med fokus tillbaka till öppnaren.
- Fun facts på kortet med källor till alla led (kräver fix av brott 2 och 3).
- Samtidigt-listan per kategori med egen källrad per rad och '(Länkad källa: bara sammanfattningen läst)' i stället för licens när det är sant; bra som mönster i dagens app.
- 'Källorna skiljer sig' som röd ruta öppet på kortet, utökat till alla not-typer (idag ligger de i en details i dagens app).
- Dialoger som egna historikposter där Tillbaka stänger, fokusfälla och fokus tillbaka (0 av 30 Tab utanför, uppmätt); kritiken nr 1 och nr 3 i fas 2.
- Spåret som role=slider med aria-valuetext 'Station N av M: titel, år' och Home/End/PageUp/PageDown.
- 'Nästa station'-remsan som förhandsvisning av nästa händelse i ett tema.
- Lat laddning: sammanfattning och källor per periodfil, och ett litet källindex per händelse i stället för 3,45 MB sources.json (1,34 MB gz uppmätt vid start mot 10,8 MB i dagens app). Gäller oavsett koncept.
- Tid per kort efter textlängd (5 s + 55 ms/tecken, tak 22 s) i uppspelning, men utan autostart och med paus vid fokus.
- Dagens linje som förslag (inte autostart) om en startpunkt behövs.
- Kategorierna som fullständig täckning (15 linjer = 100 % av händelserna) bredvid de kurerade temana (21 med händelser = 20,8 %).

## Ej provat

- Riktig telefon, riktig pekgest, riktigt skärmtangentbord (bara simulerat som mindre layoutvy), Safari/Firefox (bara Chromium), skärmläsare, bildfrekvens, någon människa, text-bara-skalning (bara 200/400 % zoom via smal vy), dagens app (inte omätt av mig), Dagens linje över flera dagar, kostnaden för bygget.
