# Historikergranskning av p6-rummet och p7-utomstaende (his-p6-rummet)

Roll: historiker och källgranskare. Ingen webbläsare; allt nedan är läst i prototypernas kod och data eller uppmätt med egna Node- och Python-skript över `data/genererat/handelser*.json` (4 365 synliga händelser). Skripten ligger i `(arbetsmapp fas 4, ej incheckad) his-p6-rummet-arbete/` (analys1-6.mjs). Inga repofiler ändrade, inga issues skapade.

Art: **UPPMÄTT** = mätt med skript på datan. **KOD** = läst i prototypens kod, ej körd. **SETT** = skärmbild. **GISSAT** = antagande. Jag har inte öppnat externa källsidor: konceptens påståenden om historia är datans egna, och jag bedömer här presentationen, inte datans fakta.

## Kort svar

| | p6 Rummet | p7 Historielinjen |
|---|---|---|
| Källkravet (källa inom ett tryck) | Håller, med villkor | Håller formellt, men osäkerhet och noter förloras |
| Betyg källpolicyns hållbarhet (1-5) | **4** | **3** |
| Blockerar bygge | 1 (förvarning), 0 till om kraven nedan tas | 3 (dolda noter, dold osäkerhet, förvarning) |

Båda prototyperna bygger egen årsformatering och egna "samtidigt"-regler i stället för att återanvända appens `formatEventTime` och Samtidigt-logik. Det är kärnan i riskerna. Att *ett tema/rum i taget* är det enda valet går att hålla källpolicymässigt i båda, men bara om visningslagret (år, osäkerhet, noter, förvarning) återanvänds från appen i stället för att skrivas om.

## Kontrollerat (UPPMÄTT, stämmer med konceptens påståenden)

- Varje visad händelse har en slagbar källa: 0 av 4 365 saknar detaljpost eller källa i `sources.json` (p6:s och p7:s periodfilsval testade båda).
- Rummen (p6) täcker 4 365 av 4 365 händelser (303+772+505+661+298+908+435+483); dagens 22 teman täcker 906 (20,8 %). Siffrorna i båda koncepten stämmer.
- `draft` (1 händelse) filtreras bort i båda.
- p7:s kategorinamn är identiska med `CATEGORIES` i `js/model.js`; zongränserna är rena årtal utan värdeladdade epoknamn. p6:s epoketiketter likaså.
- Ingen prototyp ritar gränser, så frågan om omstridda gränser (docs/omstridda-granser.md) uppstår inte. Inga bilder visas; p6 visar en bildkredit för en bild som inte visas (harmlöst).
- Slagsida: p6:s Samtidigt-urval (en per 1 500 km) ger Europa 21 % av valda mot 31 % av kandidaterna; krig 14,4 % av valda mot 15,1 % av datan. Ingen krigsuppblåsning och ingen ökad europeisk slagsida av urvalsregeln i sig (UPPMÄTT, 34 567 val över 4 364 ankare).

## p6 Rummet: fynd

**P6-1 (blockerar): innehållsvarningen för Förintelsen visas aldrig.** KOD: `rummet.js:52` sätter `warn` på *kapitlet*, men `rummet.js:187` läser `t.warn` på *rummet*, som aldrig har fältet. Dessutom ligger Förintelsetemat utspritt på tre rum: Krig och fred 25, Makt och riken 8 (t.ex. Nürnberglagarna), Tro och berättelser 2 (Novemberpogromen, Theresienstadt) (UPPMÄTT). Beslut 2026-12-20 (#4183) kräver Fortsätt/Tillbaka före innehållet. Spela (håll in) går rakt igenom kapitlet. Förslag: varning per händelse via ett fält i datan (inte per rum), dialog före vridning/Spela in i sådana händelser.

**P6-2 (viktigt): egen årsformatering ersätter appens `formatEventTime`** (UPPMÄTT med p6:s `fmtYear` körd på alla händelser):
- Öppna intervall visas som slutna spann: Mammutarna "cirka 3000-2000 f.Kr." (datans egen not säger att startåret "är ingen källuppgift utan en nedre gräns för visningen"), Neandertalare "cirka 102 000-39 000 år sedan" (start är visningsgräns), Oxford "1096-2026", Rysslands invasion "2022-2026". Appen visar `../` som "till" och `/..` som "sedan" (`js/model.js:563-564`). 8 händelser.
- "år sedan" räknas som 1950 minus startåret. Det gäller bara poster med BP-1950 (beslut 2026-12-03); äldre poster skrevs 1 minus N eller 2001 minus N (`docs/datamodell.md:856`). Följd: Kalambofallen visas "cirka 478 000 år sedan" medan texten på samma kort säger "minst 476 000 år". En grov textjämförelse gav 15 av 114 djupa händelser med avvikande tal; jag har bara handkontrollerat Kalambo (verkligt avvikande) och Yngre dryas (inte avvikande: texten anger f.Kr.). Stickprov, inte fullständig.
- `%` och `X` i edtf ger ingen osäkerhet: Monte Verde (`Y-12499%`) visas "14 000 år sedan" utan "cirka"; 43 händelser med `X` (t.ex. `13XX`) visas som exakta spann "1300-1399".
- Förslag: importera appens `formatEventTime` och översättningarna; ögonprov av alla 4 365 mot appens utdata.

**P6-3 (viktigt): Samtidigt-regeln är egen, ogranskad och oförklarad på skärmen.**
- Fönster ±2 % av avståndet till nutid, 5-150 år (`rummet.js:111`). Före 10 000 f.Kr. är taket 150 år; appen har golv på 10 000 år där (`js/time-scale.js:52`, #1958) och `larare` har varnat för "strax" (#2158). UPPMÄTT: 514 av 639 valda "samtidiga" före 10 000 f.Kr. har precision årtusende eller grövre; paren överlappar ofta bara via avrundade intervallkanter (Jebel Irhoud och Schöningen delar slutåret -297999).
- Fönstret krymper till ankarets mitt (±2·tol) när spannet är större än 4·tol: 720 av 4 364 ankare. Neandertalare (63 000 år) blir ett 600-årsfönster kring 68 500 f.Kr.; "Samtidigt med Neandertalare" säger då något annat än det låter.
- Urvalet (högst nio, korta och väldaterade först, minst 1 500 km emellan) visas bara som "1/9 av 59" utan förklaring; listraderna saknar källa tills raden väljs.
- Appen utesluter personer ur Samtidigt (`docs/datamodell.md:93`, `isPerson`); p6 gör det inte: 187 personval (0,5 %) och 2 588 val (7,5 %) med `partOf` (delhändelse bredvid sin förälder). 148 personposter ligger dessutom som vanliga händelser i rummen.
- KOD (ej körd): `rummet.js:204` visar Visste du-texten även över tredje posten (`indexOf(ev) <= f.events.length`); texten om mammutarna kan alltså stå ovanför en orelaterad händelse med dess egen källrad under.
- Förslag: skriv regeln som text (fönster beroende av precision, golv som appen, ingen krympning, personer och delhändelser ut), visa den på skärmen en gång, visa källa per rad.

**P6-4 (viktigt): rumsindelningen är ogranskad och kapitlen läcker.** KAT/KAP i `rummet.js:36-37`. UPPMÄTT:
- Människan (303) = människans ursprung 167 + sport 122 + barn 14. Uppfinningar och hälsa = vetenskap + hälsa (epidemier under "uppfinningar"; appens beslut om katastrofer säger "inte epidemier", kategorierna är avsiktligt skilda). Jorden och himlen (505) = natur, klimat, katastrofer, rymden. Barn och familjeliv (ny kategori 2026-12-23, #4492) blir en bisak i Människan.
- Kapitel innehåller händelser från andra rum än det de sägs höra till: Seder och ritualer 43 av 55, Mytologi 26 av 33, Spel 10 av 10, Mat 17 av 30, Transport 15 av 38, Förintelsen 10 av 35, Filosofi 8 av 27. "Teman blir kapitel i sitt rum" stämmer alltså bara till namnet.
- Personer (148) och Kvinnors historia (90) får inget kapitel; Kvinnors historia är i dag det enda medvetna motvikten mot mansdominerat urval. Filter i Sök är inte byggt.
- "Krig och fred" innehåller bara kategorin krig; fredsslut finns både där (Westfaliska freden, Freden i Paris) och bland civilisationer (Nikiasfreden, Augsburg). Rummet "Handel, resor och upptäckter": ordvalet "upptäckter" ska följa #4324 (docs/ordlista-oversattning.md avsnitt 24).

**P6-5 (viktigt): fysisk glob utan sidoskärm bryter källkravet.** Konceptet bygger på en alltid synlig källrad på sidoskärmen; QR-rutan är en modell som inte går att skanna (konceptet säger det själv). En riktig QR-kod kräver ett bibliotek eller egen kodare (nytt beroende, DasKrokodils ok). Definiera vad "källa inom ett tryck" betyder på själva föremålet innan hårdvara beställs.

**P6-6 (önskvärt):** epoketiketterna överlappar ("1900-1945" och "1945-2000" där 1945 hör till den första; "1-500" och "500-1000"). Tiden är grov (14 epoker, inget årtal): lärare och den som vet årtalet får ingen väg. Texterna är svenska; rumsnamn, epoker, "Samtidigt", "Spela" kräver fyra språk och språkets egen datum- och årsformatering.

## p7 Historielinjen: fynd

**P7-1 (blockerar): noter döljs.** KOD: `app.js:175` visar bara `note.kind === 'disagreement'`. UPPMÄTT: 1 079 av 4 365 händelser (25 %) har en annan not som inte visas någonstans: date 500, other 203, place 162, single-source 116, calendar 52, sources 46. Exempel ur datan: Mammutarna (noten att startåret 3 000 f.Kr. inte är en källuppgift är dold, men just spannet bär Cheops-fun-factet och finns i koncept.md som resultat), Perserkrigen (noten att alla bevarade källor är grekiska), Hannibals väg (platsen är osäker), Neandertalare ("Om slutet"), Alexanders död. Källpolicy 4 och 6: oenighet och osäkerhet ska skrivas öppet. p6 visar alla notiser.

**P7-2 (blockerar): osäkerheten försvinner ur årtalet.** `edtf` och `precision` används inte alls i `app.js` (ingen träff). UPPMÄTT med p7:s `fr()`:
- 1 163 av 4 365 händelser (27 %) har `~` eller `?` men visas utan "cirka": Cheopspyramiden "2 600 f.Kr." (p6 skriver "cirka 2600 f.Kr."; faktarutan på samma kort säger "runt 2600").
- 123 händelser före 10 000 f.Kr. visas utan avrundning: Yilan "51 051-44 051 f.Kr." medan kortets text säger "cirka 46 000-53 000 år sedan"; Ardi "4,5 milj.-4,3 milj. f.Kr." (f.Kr. på miljoner år; datans not om att källorna skiljer sig syns, men spannet ser exakt ut). Detta är exakt falsk exakthet som #2155 rättade i appen.
- Dagsdatum tappas (Hastings "1066"), `X`-datum ger exakta spann, öppna intervall som hos p6 (Mammutar "3 000-2 000 f.Kr.", Oxford "1096-2026").

**P7-3 (blockerar): ingen förvarning, och autoplay.** KOD: `app.js:63,71,85` gör bara att Förintelsetemat inte startar av sig självt och märker det i listan; ingen Fortsätt/Tillbaka (beslut 2026-12-20, #4183). Kategorilinjerna har inget `varning`-fält, så "Krig och konflikter" (661, varav 25 Förintelsehändelser), Civilisationer (8) och Religion (2) startar Åk med av sig själva när man väljer dem. Dagens linje startar av sig själv vid första besöket och väljer bland alla teman utom Förintelsen (beräknat: 2026-12-26 blir Seder, ritualer och högtider); Krigare och vapen är 77 % krig. Konceptet säger själv att en redaktör bör avgöra fler undantag.

**P7-4 (viktigt): "Byten" säger för lite och antyder för mycket.**
- "Samtidigt (9)" räknar *kategorier* (andra linjer), inte händelser. UPPMÄTT: efter 10 000 f.Kr. snittar 10,5-14,0 av 14 möjliga och *ingen* av 4 242 stationer saknar byte; fönstren rymmer 111-650 händelser i snitt. Knuten och siffran markerar nästan varje station och bär ingen information.
- Metaforen "byte" antyder samband eller kontakt mellan platserna (Cheops och Caral) i stället för bara samma tid.
- Fönster ±25 år som minst (modern tid) och upp till ±1 241 år (60 000 f.Kr.), spann upp till 4 964 år räknas med. Fönstret förklaras ärligt i arket (bra, och bättre än p6), men regeln är p7:s egen och ogranskad. Personer är 6,8 % av händelserna i fönstren (appen utesluter dem).

**P7-5 (viktigt): jämna stationsavstånd tar bort tidsproportionerna.** Djuptid och historisk tid får samma stopp; spåret visar ordning, inte år. Det är exakt det `larare` flaggade för lika breda reglage (#1961 öppen). "Restid" visas bara som +N år mot förra stationen.

**P7-6 (viktigt): platsen är bara en textrad.** "Samtidighet över avstånd" visas utan avstånd eller karta; slagsida (Europa 13-47 % per tema) går inte att se. Produktens löfte (olika håll) bärs inte av någon bild.

**P7-7 (önskvärt):** `kortTitel` kapar källtitlar vid " (" (tappar t.ex. "Evolution Letters, via PMC") och `kortLic` kapar "Bara länkad källa ... (licens ej granskad)" till "Bara länkad källa" (UPPMÄTT på 180 sådana källor). Källor-knappen visar fullt. Texterna är svenska; fyra språk och språkets årsformat återstår.

**Bra i p7 (kontrollerat):** källa och status på varje kort utan tryck; varje rad i Samtidigt-listan har källa; Samtidigt-fönstret skrivs ut med sin bredd och undantag; Personer och Kvinnors historia finns som egna linjer.

## Vad som kräver historiker före bygge (båda)

1. Skriv en samtidighetsregel (en text, ett ställe): fönster per precision, golv före 10 000 f.Kr., ingen krympning, personer och delhändelser ut, minsta överlapp mot dateringens osäkerhet. Historiker och förhistoriker granskar den mot 20 slumpade ankare.
2. Granska rumsindelningen (p6) eller linjelistan (p7) med geograf och förhistoriker: vad som hör ihop, namn (#4324), var Personer och Kvinnors historia hör hemma.
3. Besluta förvarning per händelse (inte per tema) och vilka teman som får starta av sig själva (p7) eller spelas (p6).
4. Granska Hem-startbilden och Dagens linje: vem väljer, med vilken regel, och att det aldrig blir ett omstritt eller känsligt tema utan förvarning.
5. Kontrollera att visningslagret är appens: `formatEventTime`, notiser av alla slag, granskningsstatus. Ett automatiskt prov över alla 4 365 (källa finns, not visas om den finns, "cirka" när edtf har `~`/`?`/`%`/`X`, öppna intervall som "till"/"sedan").
6. Besluta BP-frågan (#2158) innan "år sedan" införs: p6 byter notation till "år sedan"; appen visar "f.Kr.".

## Förslag per koncept (krav för att få bygga)

Se JSON-filen (`his-p6-rummet.json`), fältet `krav_fore_bygge`.

## Luckor (saknas)

Ingen täckningsgranskning gjordes här (uppdraget gällde koncept). Observation: båda koncepten tappar "Kvinnors historia" (90) och "Personer" (148) som val i den form de hade; p6 flyttar dem till ett Sök-filter som inte är byggt.

## Ej provat

Externa källsidor (konceptens historiska påståenden är datans egna); riktig webbläsare, Safari/Firefox, skärmläsare, andra språk, riktiga användare; p6:s off-by-one (P6-3) är läst i kod men inte körd; kontrollen av BP-avvikelser är en grov textjämförelse och inte komplett.
