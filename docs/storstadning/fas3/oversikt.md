# Storstädningen (#4572), fas 3: översikt över de sju koncepten

Sammanställd 2026-12-26. Inget i repot är ändrat. Det här dokumentet väljer inte och rangordnar inte; det är fas 4:s och DasKrokodils uppgift.

## Hur jag mätte

- Egen server på port 8838 (`python3 -m http.server`, stoppad via pid efteråt), Chromium via Playwright, viewport 400x800 med touch, programvaru-GL, tom cache per körning.
- Mina skript: `(arbetsmapp fas 3, ej incheckad) f3-prov/start.js` (start, fel, kontroller), `uppg.js` (de tre uppgifterna per prototyp), `startmb.js` (laddvikt vid start), `p6tema.js` (p6 hela temat).
- Kontroller = synliga knappar, länkar, fält, reglage och tabbstopp i startvyn (samma väljare som koncepten, inklusive ytor med `tabindex`).
- Tryck = klick/tryck/gest på skärmen, skrivna tecken räknas inte. Dagens sajt: 9 (Hastings med källa), 4 (samtidighet), 4 (tema), 33 kontroller vid start.
- Laddvikt = överförda byte enligt Chromiums nätverksprotokoll (okomprimerat, Pythons server komprimerar inte), tom cache. Format: start, sedan värsta uppgiften.
- Alla sju öppnades utan konsolfel, utan sidfel, utan misslyckade anrop, utan anrop till andra domäner och utan sidoscroll på 400x800 (startvy och Hastings-vyn).
- Alla sju: de tre uppgifterna gick att göra och varje visad uppgift hade källa (titel, licens, kontrolldatum) på eller direkt under kortet.
- Gränser i min kontroll: skriptade pekarhändelser i emulerad Chromium. Ingen riktig telefon, skärmläsare, annan webbläsare, öra eller användare. Ingen historiker har granskat något av urvalen.

## Tabell

| Nyckel | Mening (kort) | Det vilda | Försvinner i korthet | Kontroller vid start, mobil (min mätning; konceptets siffra) | Tryck Hastings / samtidighet / tema (min mätning) | MB start, värsta uppgift (min mätning; konceptets siffra) | Öppnas utan fel | Skiss-bevis |
|---|---|---|---|---|---|---|---|---|
| p1-temat-egen-varld, Fem världar | Fem dörrar (Krig, Mat, Himlen, Människoarter, Samtidigt); varje värld tar över skärmen med egen form och rörelse | Himlen är en natt som mörknar vid solförmörkelse; Människoarter är ett borrprov där man rullar nedåt i tiden | Globen, gemensam tid och tidslinje, 22 lager, 8 förval, menyn, turer, lektioner, Platt vy; 79 % av händelserna saknar dörr | 5 (konceptet 5): stämmer | 3 / 2 / 2 (konceptet 3/2/2): stämmer | 0,14 start, 8,13 värsta (tema Mat); konceptets "0,14" gäller bara start, dess egen tabell säger 6,56 till Hastings, vilket jag fick exakt | ja | `p1-temat-egen-varld/bevis/` (21 bilder), mina `f3-prov/p1-*.png` |
| p2-inga-knappar, Globen är knappen | Globen och en tumme: svep upp/ned byter tema, sidledes går i tiden, långt tryck visar samtidigt | Inga synliga kontroller att lära sig; ett ordlöst spöke lär ut gesterna; långt tryck vänder globen till samtidighet | Tidsreglage, meny, lager, förval, kategoriknappar, sök (finns inte på mobil), lektioner, språkval | 4 (konceptet 4): stämmer (en av dem är hela ytan) | 3 / 2 / 3 (konceptet 3/2/3): stämmer; Hastings tog 3 för att draget hamnade ett steg fel och krävde ett kanttryck (konceptet: 2 till 4) | 7,21 start; uppgifterna lägger till ca 0,6 till 1,6 (mätt som kroppsstorlek, grövre) så ca 8 till 8,8 värst (konceptet 7,56) | ja | `p2-inga-knappar/bevis/` (8 bilder), mina `f3-prov/p2-*.png` |
| p3-ingen-glob, Världsremsan | Välj ett tema; sidan blir en lodrät remsa av ögonblick, ett kort per år med en rad per världsdel | Ögonblicket kan lyssnas på (ton per världsdel, samtidighet som ackord; körs, inte hört) | Globen som huvudvy, tidsreglage, 22 lager, förval, meny, Platt vy, rikena som områden, lektioner | 4 (konceptet 4): stämmer | 3 / 2 / 2 för Krig (konceptet 3/2/2; Mat 3): stämmer | 5,86 start, 7,22 värsta (Hastings); konceptets 6,15 "alla tre uppgifter i en session" är lägre än min enda Hastings-körning, så siffran avviker uppåt | ja | `p3-ingen-glob/bevis/` (25 bilder), mina `f3-prov/p3-*.png` |
| p4-allt-ar-spel, Dimman | Jorden i dimma; varje bana är ett tema, du gissar årtal och hur säker du är, ödmjukhet belönas | Säkra missar kostar -50 och lämnar rött moln; slutskärmen ritar din okunnighet som väder på jordklotet | Tidsreglage, årtal i sidhuvudet, uppspelning, lager, förval, 11 sökflikar, meny, Platt vy, quiz och lektioner som egna ytor | 5 (konceptet 5): stämmer | 3 / 2 / 3 (konceptet 3/3/3): jag nådde fun factet med synliga källknappar på 2, det tredje är att öppna en källa | 2,60 start, 8,12 värsta (läsa hela temat); konceptets 2,73 gäller bara start, dess Hastings 6,88 mot mina 6,56 | ja | `p4-allt-ar-spel/bevis/` (29 bilder), mina `f3-prov/p4-*.png` |
| p5-berattaren, Berättaren | Ett tema i taget läses som ett skrollat nummer i kapitel med parallella spår och ett litet glob-frimärke | Skrollen är tiden, ett nummer har ett slut, ljust tryckt papper i stället för mörkt tema | Tidsreglage, uppspelning, lager, förval, meny, globen som kontrollyta, turer, lektioner, mörka temat | 4 (konceptet 4): stämmer | 2 + skrivning / 1 / 1 (konceptet samma); tema 1 gäller bara temat på omslaget (Mat), annat nummer kräver 2 | 1,08 start, 9,09 värsta (tema Mat); konceptets "start 1,13, Hastings 7,77, tema 9,54" ligger 3 till 5 % över mina | ja | `p5-berattaren/bevis/` (22 bilder), mina `f3-prov/p5-*.png` |
| p6-rummet, Rummet | Historia-globen som föremål: glob, ett vred och två knappar; sidoskärm visar alltid källan | Produkten är föremålet, sajten dess skärmdubbel; startbilden är pyramiden och mammutarna; ingen text på klotet | Tidsreglage och årtal (ersatt av 14 epoker), meny, lager, 22 teman som lista, turer, sök i huvudvyn, lektioner, riken som lager | 4 (konceptet 4): stämmer | 2 tryck + 3 vridtag, källan syns utan tryck / 0 från startbilden / 2 tryck + håll in (konceptet 3 / 3 från annat rum / 2) | 6,56 start, 7,20 värsta (Hastings); konceptets 6,9 start och 9,49 efter hela temat Mat återskapade jag inte (min temakörning stannade på 6,56) | ja | `p6-rummet/bevis/` (22 bilder), mina `f3-prov/p6-*.png` |
| p7-utomstaende, Historielinjen | Varje tema är en färgad tunnelbanelinje, händelser är stationer, samtidigt är byten | Tiden är avskaffad som axel (jämna stopp), tåget rullar redan av sig självt vid start | Glob, tidslinje och alla tidsreglage, 22 lager, förval, kategoriknappar, turer, meny, lärdelen, det mörka temat | 5 (konceptet 5): stämmer | 2 + 8 tecken / 2 + 6 tecken (3 för hela bytelistan) / 2 (konceptet samma) | 5,79 start, 6,88 värsta (tema); konceptets 6,07 är 12 anrop och mellan start och värsta | ja | `p7-utomstaende/bevis/` (19 bilder), mina `f3-prov/p7-*.png` |

Notering: det ligger även mappar `p0-forsiktig/` och `p0-skript/` i `f3/` (skapade 17:20 till 17:30, av någon annan). De ingår inte i de sju koncepten och är inte granskade här.

## Kort för varje koncept

### p1 Fem världar

- Styrka: starkast i startvyn (fem tydliga val, 74 % fri yta), bäst lättviktsstart (0,14 MB), varje värld har egen form och rörelse, hela temat Mat spelas med två tryck och slutar tydligt ("30 av 30", källor på sista kortet).
- Svaghet: täcker bara 917 av 4 366 händelser (21 %); ingen global sökning eller gemensam tid; 15 kategorivärldar går inte under 5 kontroller; Himlen mörknar skärmen (ljus- och rörelserisk, ej provad). Uppspelningen tar cirka 8,6 minuter om man låter den gå (jag körde den med `?fart=0.04`).
- Källpolicyn: hålls. Händelser utan källa visas inte; Hastings visade Wikipedia och Wikidata med licens och datum; temaingresser utan källa (20 av 22) visas inte. Inga påståenden skrivna av prototypen.

### p2 Globen är knappen

- Styrka: minst yta för styrning (4), bara en glob; långt tryck på samtidighet ger jämförelsen (pyramiderna och mammutarna, `two-sources`) med båda källorna direkt; Hastings-källan syns utan tryck.
- Svaghet: gestinlärning bärs av ett spöke som försvinner, ingen hjälp, ingen sökning på pekskärm; Hastings via drag kräver ofta ett kanttryck till; drag och knip saknar enpekaralternativ (WCAG 2.5.7); temabyte flyttar tiden tyst; långa noter kortas med ellipsis; tyngst start (7,21 MB).
- Källpolicyn: hålls för det som visas (källa, licens och datum under varje kort). Särskild risk: avkortade noter kan dölja "Källorna skiljer sig". Samtidighetslistan (±5 %) är en beräkning av grannar, inte ett påstående, och är märkt så.

### p3 Världsremsan

- Styrka: Hastings med synlig källrad efter 2 tryck och full källa efter 3; samtidighet som fem rader per världsdel; god fri yta (83 %); det mest genomarbetade felhanteringsprovet (offline, "Försök igen", aldrig "kontrollerad" utan läst källa); hela data utan ändring.
- Svaghet: globen, produktens namn och idé, ersätts; mekaniskt urval om 40 ögonblick per tema tappar händelser (Hastings är inte med i Krig-remsan) och Krig-remsan är ett urval av 661, inte hela temat; en remsa är cirka 31 900 px (cirka 40 skärmar) utan översikt; Lyssna är inte hört; rikena som områden försvinner; kategorigrupperingen (15 till 8) är en egen gissning.
- Källpolicyn: hålls. Alla 4 366 händelser har källa (0 saknas), kontrollnivån står i klartext och "Källorna skiljer sig" visas öppet i källarket. Regionreglerna (världsdel ur koordinater) är en egen tolkning och ogranskad.

### p4 Dimman

- Styrka: ett enda sökfält och en banlista ersätter tidsreglage och fyra urvalsmenyer; "Läs hela banan" ger hela temat Mat (30 kort, 79 källknappar, 0 utan källa) på 3 tryck; mest ödmjukt om osäkerhet (spann, "osäker").
- Svaghet: tidens gest (dra och se) finns inte, samtidighet blir något man slår upp; banlistan är fortfarande 37 poster; poäng på krig och epidemier kan kännas fel (beslut för DasKrokodil); spelreglerna är nya antaganden utan speltest; en nu-trogen glob ritas per pixel (okänd bildfrekvens på telefon); tungt vid användning (Hastings 6,56 MB, hela temat 8,12 MB).
- Källpolicyn: hålls, med ett förbehåll: spelets marginal är en spelregel och är märkt som det ("inte en historisk uppgift"). Facit visar datum som källan anger.

### p5 Berättaren

- Styrka: enklast för en nybörjare att förstå (omslag med tre val, ett nummer har ett slut); samtidighet på 1 tryck (Visste du?-kortet på omslaget) med parallella staplar och källor; hela temat Mat (30 kort, alla med källrad, kapitel) på 1 tryck.
- Svaghet: ljus yta bryter det mörka observatorietemat (beslut för DasKrokodil); ingen fri tid och ingen jämförelse av två tider; Hastings ligger i inget tema och nås bara via sök; cirka 42 skärmhöjder för 30 händelser; staplarna kan överdriva spann där startåret är en visningsgräns (mammutarna); texter i `teman.json` hänvisar till lager som inte finns och klipps bort med ett reguljärt uttryck.
- Källpolicyn: hålls. 30 av 30 kort har källa, `draft` filtreras bort. Egna regler (samtidighetsurvalet ≥1500 km, kapitelindelningen) är redaktionella och ogranskade.

### p6 Rummet

- Styrka: starkast samtidighetsstart (pyramiderna och mammutarna är startbilden, 0 tryck) och källraden syns alltid utan tryck; fysisk glob och webbskärm delar samma tre tal som tillstånd; 83 % fri yta; allt nåbart med tangentbord, tab-ordning provad.
- Svaghet: tiden blir grov (14 epoker, inget årtal, ingen jämförelse); långa listor kräver många vridsteg (Idéer, konst och språk 772 händelser, Krig 661); Hastings kräver 9 vridsteg och 2 tryck (uppmätt); ingen skärmläsare, ingen riktig telefon, ingen fysisk hårdvara; QR-rutan är en modell; att spela hela temat tar cirka 10 minuter med standardtakt (jag körde `?takt=300`).
- Källpolicyn: hålls. Källraden står under varje händelsetext (titel, licens, kontrolldatum, status); temaingresser utan källa visas inte; temana visar bara namn, antal och spann. Rumsindelningen (8 rum) och Samtidigt-urvalet är egna, ogranskade avgränsningar.

### p7 Historielinjen

- Styrka: tydligast bild för den som aldrig sett sajten (tunnelbanekarta, stationer, byten); källan står direkt på kortet; samtidighetskortet visar datans fun fact med källor till båda händelserna och bytesgrupper från nio andra linjer; tåget går självt men kan stannas; "Källorna skiljer sig" visas i röd ruta.
- Svaghet: platsen är borta som bild; tiden är borta som axel (djuptid och historisk tid får samma stopp); Krig-linjen har 661 stationer och Kultur 772, vilket är ingen tunnelbanelinje och saknar Hoppa till år; 22 s per kort och lean-back-start är gissningar; nya ord (Linje, Åk med, Zon) kan bli nya Följ/Fokus; byten-regeln (±2 %, minst 25 år) är en egen regel; tyngst efter p2 (5,79 till 6,88 MB).
- Källpolicyn: hålls. Händelser utan källa visas inte och utkast filtreras bort; allt innehåll kommer ur datafilerna, bara etiketter och zonbrytningar är egna.

## Regelkontroll (ärligt, utan rangordning)

| Regel | p1 | p2 | p3 | p4 | p5 | p6 | p7 |
|---|---|---|---|---|---|---|---|
| Högst 5 kontroller vid start på mobil | ja, 5 (på gränsen) | ja, 4 | ja, 4 | ja, 5 (på gränsen) | ja, 4 | ja, 4 | ja, 5 (på gränsen) |
| Hastings med källa går att göra | ja | ja (ibland ett kanttryck extra) | ja | ja | ja | ja | ja |
| Samtidighet går att göra | ja | ja | ja | ja | ja | ja | ja |
| Tema från start till slut går att göra | ja (Mat 30; Krig 661 är en lista per tidsålder, inget "spela hela") | ja (Mat 30) | delvis: Krig-remsan är ett urval om 40 av 661; Mat 30 av 30 går via Smalare teman | ja (Mat 30 på en sida) | ja (Mat 30) | ja (Mat 30; Krig vore en timme) | ja (Mat 30; Krig 661 stationer) |
| Uppgift utan källa | nej | nej | nej | nej | nej | nej | nej |
| Konsolfel vid öppning på 400x800 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Ingen av prototyperna bryter mot de tre hårda reglerna (över 5 kontroller, uppgift som inte går att göra, uppgift utan källa). De två att hålla ögonen på: p3:s tema-uppgift är ett mekaniskt urval, inte hela temat, och p1, p4 och p7 ligger exakt på gränsen 5.

## Avvikelser mellan min mätning och konceptens egna siffror

- Kontroller och tryck: inga avvikelser av betydelse (se tabellen); p4:s samtidighet (2 hos mig mot 3) och p6:s Hastings (2 tryck + 3 vridtag mot 3) räknar bara olika var man slutar.
- Laddvikt: mina siffror ligger 3 till 5 % under konceptens (annan räknemetod och körning). Större avvikelser: p3 (konceptets 6,15 för tre uppgifter är lägre än min 7,22 för Hastings), p2 (7,56 mot cirka 8 till 8,8), p6 (hela temat Mat 9,49 återskapades inte). Jämför inte konceptens egna mb-rubriker rakt av: p1 och p4 anger start, p5 anger fyra olika, p6 och p7 anger start eller 12 anrop.
- Inget av koncepten gör anspråk på att ha provat riktig telefon eller skärmläsare, och jag har inte heller gjort det.

## Filer

- Mina körresultat: `(arbetsmapp fas 3, ej incheckad) f3-prov/uppg-p1.json` till `uppg-p7.json`, `start.json`, skärmbilder `f3-prov/*.png`.
