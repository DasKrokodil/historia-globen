# Länder och regioner: läget, feltrycken och fem förslag (2026-12-24)

Underlag till DasKrokodils val. Del av [#1568](https://github.com/DasKrokodil/historia-globen/issues/1568). **Inget är ändrat i appen.** Mätt på `main` vid 656d8162. Fem roller har arbetat var för sig: grafisk designer, interaktionsdesigner, UX och tillgänglighet, lärare och geograf.

## Svaret i korthet

1. **Varför saknas Frankrike och Spanien?** Du sa ja till dem den 15 december ([#3760](https://github.com/DasKrokodil/historia-globen/issues/3760)). Listorna är kontrollerade, underlaget är hämtat och verktyget finns. Men #3760 stängdes när förberedelsen var klar, och jag hittar inget issue för att bygga korten. De föll alltså mellan stolarna.
2. **Du har rätt om feltrycken.** När man zoomat in över Europa öppnar **40–83 %** av den synliga globen en plats vid ett tryck. När man sedan lämnar platsen hoppar globen ut till hela världen.
3. **Rekommendation:** låt trycket på kartan bara visa en liten ruta (skiss 0). Ge länder och regioner en egen meny (skiss 2) som öppnar ett kartblad (skiss 1).
4. **Ska du hämta mer nu? Nej.** Elva regioner i Frankrike, Italien och Spanien kan byggas med det som redan är hämtat. Det som saknas för fler är källkontrollerade händelser, inte filer.

## Beslut som behövs

| Fråga | Rekommendation |
|---|---|
| A. Ska ett tryck på land sluta öppna platsen direkt? Det ändrar [beslutet 2026-11-13](../../beslut/2026-11-13-tryck-pa-plats.md). | **Ja**, överallt. Alla fem rollerna vill det. |
| B. Hur ska länder och regioner visas? | **Skiss 2 som väg in, skiss 1 som mål.** |
| C. Ska de elva regionerna i Frankrike, Italien och Spanien byggas? | **Ja, efter A.** Annars blir det ännu fler ytor att trycka fel på. |

## 1. Läget: vilka länder har regioner?

Appen har 299 platser: 197 länder, 25 svenska landskap, 76 regioner i 33 andra länder, och Grönland.

| Land | Kort i dag | Nivå | Kan byggas härnäst (minst fem händelser) |
|---|---:|---|---|
| Sverige | 25 av 25 | landskap | klart |
| Indien | 7 | delstat | Uttar Pradesh, Bihar, Andhra Pradesh, Odisha, Kerala, Madhya Pradesh |
| Kina | 7 | provins | Jiangsu, Shandong, Gansu, Hebei, Sichuan, Hunan, Jiangxi |
| USA | 6 | delstat | 12, bland dem Florida, New York och Massachusetts |
| Australien | 6 | delstat, territorium | South Australia, Canberra-territoriet |
| Mexiko | 6 | delstat | Yucatán |
| Tyskland | 5 | delstat | Rheinland-Pfalz, Hessen, Thüringen, Schleswig-Holstein, Niedersachsen, Sachsen-Anhalt |
| Egypten | 5 | guvernement | Assuan |
| Japan | 4 | prefektur | Kagoshima, Kanagawa, Nagano, Hokkaido, Okinawa |
| Etiopien, Peru, Sydafrika, Polen, Slovakien | 2 var | egen nivå per land | Peru 4, Sydafrika 3, Polen 2, Etiopien 1 |
| 20 länder, bland dem Österrike, Schweiz, Finland, Kanada och Turkiet | 1 var | egen nivå per land | varierar |
| **Frankrike** | **0** | region (beslutad) | **5:** Île-de-France, Auvergne-Rhône-Alpes, Hauts-de-France, Grand Est, Provence-Alpes-Côte d'Azur |
| **Italien** | **0** | region (beslutad) | **5:** Lazio, Toscana, Sicilien, Veneto, Kampanien |
| **Spanien** | **0** | autonom region (beslutad) | **1:** Andalusien. Katalonien saknar en händelse, Kastilien och León två |
| **Storbritannien** | **0** | landskortet (beslutat) | England 78 och Skottland 10 händelser, men Wales och Nordirland bara 2 var. Kräver nytt beslut |
| Danmark, Norge | 0 | – | Natural Earths indelning är för grov eller gammal |
| Övriga 157 länder | 0 | – | de flesta har för få händelser |

"Kan byggas" betyder här också minst tre tidsperioder och mindre än hälften krig. Det är förstudiens förslag för att undvika ensidiga kort.

**Reglerna** ([beslut 2026-11-14](../../beslut/2026-11-14-regionniva-per-land.md)): en nivå per land och minst fem synliga, källkontrollerade händelser per region. För svenska landskap räcker tre ([beslut 2026-11-16](../../beslut/2026-11-16-europa-och-landskap.md)).

**Fynd:** kommentaren i #3760 hänvisar till `docs/beslut/2026-12-15-regionkort-forstudiens-beslut.md`, men filen finns inte i `main`. Beslutet finns alltså bara i issuekommentarer och bör skrivas in när korten byggs.

### Hur mycket data kräver en region?

Mätt med `tools/regioner_tackning.py` mot 4 175 händelser och Natural Earths 4 596 regioner:

| Mått | Värde |
|---|---|
| Regioner med minst fem händelser | 272 (166 den 15 december) |
| Regioner med tre eller fyra | 142 |
| Regioner utan någon händelse | 3 206 (70 %) |
| De 76 byggda regionerna | median 10 händelser, minst 5, mest 33 |
| Obyggda med minst fem | 173, varav 143 med bredd i tid och ämne |
| Gränsfil per plats utanför landsnivån | median 8 kB, störst 342 kB |

De 173 är Natural Earths egna enheter. De slår alltså inte ihop franska departement till regioner, och de räknar inte bort omstridda områden.

En region med fem händelser kräver bara gräns, namn och en kort text med källa på fem språk. En tom region kräver dessutom fem nya händelser med varsin öppnad källa. För **alla** regioner skulle det behövas:

| Land | Regioner | Nya händelser för att alla ska nå fem |
|---|---:|---:|
| Frankrike (Europa) | 13 | 21 |
| Italien | 20 | 63 |
| Spanien (med Ceuta och Melilla) | 19 | 74 |

## 2. Varför man ramlar in

Provat i Chromium, år 1700, globen inzoomad (zoom 3). Kör om med `reproducera.cjs`.

| Bild över | Dator 1280 px | Mobil 400 px |
|---|---:|---:|
| Tyskland | 83 % | 57 % |
| Sverige | 67 % | 61 % |
| Frankrike | 53 % | 40 % |

Siffran är andelen av den fria globytan där ett tryck öppnar en plats, om det inte träffar en markör eller en resväg.

**Så här går det fel:**

1. **Hela landytan är en knapp.** Regeln skrevs när tre platser hade kort. I dag har alla länder det.
2. **Platsen skymmer riket.** Under 94–99 % av de ytorna ligger ett historiskt rike som trycket annars hade visat. Platsen prövas först (`js/main.js:750`).
3. **Trycket byter läge direkt.** Kameran flyger, kortet öppnas, tidslinjen byts och Händelser går från 31 till 0. I mobil byter ett tryck i Västergötland till en helt annan karta.
4. **Små rörelser räknas som tryck.** En dragning på 5 px öppnade Frankrike, 8 px gjorde det inte. Med mus öppnar även dubbelklick platsen.
5. **Långsamma dubbeltryck räcker inte.** Med finger väntar sidan 380 ms. Två tryck med 278 ms emellan zoomade. Med 531 ms emellan öppnades Frankrike.
6. **Vägen ut leder fel.** Det krävs två eller fler Escape. Sedan står globen på zoom 1, inte där man var (`js/controllers/focus.js`, `globe.setZoom(1)`).

| Före trycket | Efter trycket | När man lämnat |
|---|---|---|
| ![Mobil, inzoomat över Tyskland](bilder/0-idag-1-tyskland-fore-mobil.webp) | ![Mobil, Bayern har öppnats](bilder/0-idag-2-tyskland-efter-mobil.webp) | ![Mobil, globen har hoppat ut](bilder/0-idag-3-tyskland-tillbaka-mobil.webp) |
| ![Mobil, inzoomat över Sverige](bilder/0-idag-1-sverige-fore-mobil.webp) | ![Mobil, Västergötlands karta har öppnats](bilder/0-idag-2-sverige-efter-mobil.webp) | |

Dator: [före](bilder/0-idag-1-tyskland-fore-dator.webp), [efter](bilder/0-idag-2-tyskland-efter-dator.webp), [när man lämnat](bilder/0-idag-3-tyskland-tillbaka-dator.webp).

## 3. Förslagen

Skisserna går att klicka i. Ladda ner mappen med repot och öppna HTML-filerna i en webbläsare. De använder riktiga platser, konturer och händelser, men kartan är en förenklad ritning och inte appens glob.

### Skiss 0. Trycket frågar först (rättningen, passar alla förslag)

Ett tryck visar en liten ruta: riket som fanns här det valda året, och raden "I dag: Sverige, Skåne" med knappar. År, zoom och läge står kvar. [Körbar skiss](0-trycket.html)

| Dator | Mobil |
|---|---|
| ![](bilder/0-trycket-dator.webp) | ![](bilder/0-trycket-mobil.webp) |

### Skiss 1. Atlasbladet (rekommenderas som mål)

Landet öppnas som ett eget kartblad med regionerna som fält och en lista bredvid. Man väljer på kartan eller i listan och öppnar med en knapp. "Tillbaka till globen" syns alltid. [Körbar skiss](1-atlasbladet.html)

| Sverige | Frankrike i dag | Öppnad region |
|---|---|---|
| ![](bilder/1-atlasbladet-sverige-dator.webp) | ![](bilder/1-atlasbladet-frankrike-dator.webp) | ![](bilder/1-atlasbladet-skane-oppen-dator.webp) |
| ![](bilder/1-atlasbladet-sverige-mobil.webp) | ![](bilder/1-atlasbladet-frankrike-mobil.webp) | ![](bilder/1-atlasbladet-skane-oppen-mobil.webp) |

Skåne är litet på Sverigebladet i mobil. Därför är listan huvudvägen där.

### Skiss 2. Registret (rekommenderas som väg in)

En egen knapp, "Länder och regioner", öppnar en sökbar lista: världsdel, land, region. Den bygger på trädet som redan finns under Sök. [Körbar skiss](2-registret.html)

| Lista | Sökning | Mobil |
|---|---|---|
| ![](bilder/2-registret-tyskland-dator.webp) | ![](bilder/2-registret-sok-dator.webp) | ![](bilder/2-registret-tyskland-mobil.webp) |

### Skiss 3. Kalkerarket

En knapp lägger dagens gränser över globen. Bara då går platserna att välja, och ett tryck markerar innan man öppnar. [Körbar skiss](3-kalkerarket.html)

| Av | På | Mobil, på |
|---|---|---|
| ![](bilder/3-kalkerarket-av-dator.webp) | ![](bilder/3-kalkerarket-pa-dator.webp) | ![](bilder/3-kalkerarket-pa-mobil.webp) |

### Skiss 4. Miniatyrkartorna

Ett sökbart galleri där varje region visas med sin kontur. [Körbar skiss](4-miniatyrkartorna.html)

| Dator | Mobil |
|---|---|
| ![](bilder/4-miniatyrkartorna-dator.webp) | ![](bilder/4-miniatyrkartorna-mobil.webp) |

### Skiss 5. Platssidan

En lässida per plats med händelserna i tidsordning, en karta och länkar till grannarna. [Körbar skiss](5-platssidan.html)

| Dator | Mobil |
|---|---|
| ![](bilder/5-platssidan-dator.webp) | ![](bilder/5-platssidan-mobil.webp) |

### Jämförelse

Byggkostnaden är en grov bedömning: S är en liten pull request, M en större och L flera.

| Skiss | Stoppar feltryck | Styrka | Svaghet | Kostnad |
|---|---|---|---|---|
| **0. Trycket frågar** | Ja | Riket går att nå igen, inget försvinner | Ett tryck till för den som vill till platsen | **S–M** |
| **1. Atlasbladet** | Ja, med 0 | Skiljer tydligast dagens gränser från dåtidens riken | Man lämnar globen en stund | **M–L** |
| **2. Registret** | Ja, med 0 | Finns till stor del redan, fungerar för mobil och tangentbord | Visar inte var platsen ligger på mobil | **S–M** |
| **3. Kalkerarket** | Delvis | Man stannar på globen | Lätt att glömma på, trångt i Europa | **M–L** |
| **4. Miniatyrkartorna** | Ja, med 0 | Inbjudande | Lång lista, konturen säger inte var platsen ligger | **M–L** |
| **5. Platssidan** | Ja, med 0 | Bäst för läsning och utskrift | Man tappar samtidigheten, som är sidans idé | **L** |

### Vad rollerna sa

| Roll | Förordar |
|---|---|
| Grafisk designer | Atlasbladet, med registret som väg in |
| Interaktionsdesigner | Egen menypost först, sedan kartblad i landskortet |
| UX och tillgänglighet | Tryck visar, knapp öppnar. Regioner nås via landet |
| Lärare | Lista land → region som öppnar kartvyn. Fler händelser är viktigare än fler regioner |
| Geograf | Kartblad och lista sida vid sida, med dagens gränser tydligt märkta |

**De var oense om raden "Länder och landskap här".** UX vill ta bort den, eftersom rutan i skiss 0 ersätter den. Interaktionsdesignern vill behålla den. Min rekommendation är att ta bort den när rutan finns, så att det bara finns ett sätt att lära sig.

**Ordet "region"** betyder världsdel i ordlistan, och "landskap" används i dag om alla regioner. Skisserna säger "Länder och regioner" som arbetsnamn. UX föreslår "Länder" och "Delar av Tyskland". Namnet bör avgöras när menyn byggs.

### Byggordning efter ditt ja

1. **Skiss 0 och vägen ut:** trycket visar rutan, och zoom och läge återställs. Enter på globen ska följa samma regel.
2. **Skiss 2:** egen menypost, världsdelarna hopfällda från start och rätt ord per land.
3. **De elva regionerna** i Frankrike, Italien och Spanien.
4. **Skiss 1:** kartbladet, först med Sverige och Tyskland.

Kan byggas bakom `?prova=<namn>`, så att du provar på dev först.

**Krav på alla varianter:** ett tryck på kartytan ändrar aldrig år, zoom eller läge. Utgången återställer dem. Ett Escape stänger en yta. Knappar är minst 44 px. Allt går med tangentbord.

## 4. Ska du hämta mer?

**Nej, inte nu.** Grenen `inkommande/regionkort-1` har underlag för 322 regioner, bland dem de 16 i Frankrike, Italien och Spanien som då hade minst tre händelser.

| Vad | Var |
|---|---|
| Gränser för alla länder i listan nedan | **I molnet.** Natural Earth, public domain, samma källa som i dag |
| Nya händelser och källkontroll | **I molnet**, en källa i taget |
| Namn, artikelinledningar, flaggor och vapen för de 322 | **Redan hämtat** |
| Samma sak för 20 regioner som nått fem händelser sedan dess, bland dem Québec, Isfahan och Hokkaido | **Hemifrån**, när de ska byggas |
| Åtgärden "Hämta allt kvar" | **Har inget läge för regioner** i dag. Det går att lägga till |

När de 20 behövs får du ett kommando enligt [hamta-lokalt.md](../../hamta-lokalt.md). Vänta med det: skriptet känner bara igen filer som redan finns på din dator, så på en ren kopia hämtar det om allt.

### Rekommenderad ordning

| Nr | Land | Klara att bygga | Kommentar |
|---:|---|---:|---|
| 1 | Frankrike | 5 | Beslutat och hämtat. Occitanien saknar en händelse |
| 2 | Italien | 5 | Beslutat och hämtat. Kampanien är svagast |
| 3 | Spanien | 1 | Skriv tre händelser först, så blir det tre regioner |
| 4 | Sydafrika och Peru | 3 + 4 | Bättre balans mellan världsdelarna. Två enheter i Peru heter Lima och får vänta |
| 5 | Indien | 6 | Inte Kashmir eller Arunachal Pradesh |
| 6 | Kina | 7 | Tibet och Xinjiang kräver eget beslut |
| 7 | Polen | 2 | Lätt, men liten vinst |
| – | Storbritannien | 0 | Vänta. Wales och Nordirland har två händelser var |

Geografen ville ha Sydafrika, Peru och Indien före Spanien. Jag har lagt Spanien tidigare eftersom du frågade efter det och det är beslutat. USA har flest klara regioner (12), men Amerika och Europa är redan väl täckta.

**Sådant geografen vill att vi ser upp med:**

- **Huvudstäder drar upp siffran.** Île-de-France har 38 av Frankrikes 90 händelser i mätningen, och flera är fördrag som bara skrevs under där.
- **Händelser utan exakt plats** kan hamna fel. Tour de France 1903 räknas till Centre-Val de Loire fast den gäller hela landet.
- **Omstridda gränser.** Natural Earth lägger Krim under Ryssland. Landskortets rättade kontur ska användas, enligt [omstridda gränser](../../omstridda-granser.md).

Inga nya licenser eller beroenden behövs.

## Vad som inte är kontrollerat

- Inga riktiga besökare eller elever har provat skisserna. Rollerna är AI-agenter.
- Skärmläsare och riktiga telefoner är inte provade.
- Dubbeltrycket mättes i en långsam testmiljö. Regeln, 350 respektive 380 ms, står i koden.
- Regionernas kanter är hopslagna och förenklade för skisserna. Glipor ska granskas före bygget.

## Filer

- `0-trycket.html` till `5-platssidan.html`: skisserna, med `skiss.css` och `skiss.js`.
- `skiss-data.js`: genererad av `bygg_data.py` ur `data/` (CC BY 4.0) och Natural Earth 5.1.2 (public domain).
- `reproducera.cjs` och `skarmbilder.cjs`: proven och skärmbilderna.
