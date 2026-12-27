# k13-benchmarkaren: jämförelse med liknande tjänster (Storstädningen fas 2)

Skilj: ÖPPNAT = jag har läst sidans text; SÖKUTDRAG = ur sammanfattning av sökresultat, ej öppnat; GISSAT = min slutsats. Inga domäner var blockerade, men chronas.org, geacron.com och earthengine.google.com/timelapse gav bara tomma skal. Ingen tjänst är körd i webbläsare (jag har ingen). Rörelse och bildfrekvens är inte bedömda.

## Helhetsutslag
Det vi har som ingen jämförd tjänst har är samtidighet över platser och en källpolicy som gör att alla visade uppgifter har källa. Det är gömt bakom för många ingångar (22 lager, 8 förval, 22 teman, 33 turer), ett Visste du?-kort som stoppar uppspelningen och funktioner som konkurrerar med större projekt (quiz mot Seterra, gränser mot Chronas och OpenHistoricalMap). Rangordning: 1 gör samtidighet till huvudgesten, 2 slå ihop ingångarna till några få berättelser, 3 ta bort det som konkurrerar sämre (Gammal karta, quiz). Nästan allt bygger på beskrivningar och recensioner, inte egen körning.

## Jämförelse per tjänst (vad den gör bättre, sämre, vad vi kan låna idén till)

| Tjänst | Bättre än oss | Sämre än oss | Idé att låna (inte text, bild, kod) | Källa |
|---|---|---|---|---|
| Google Earth Timelapse | Få, välgjorda turer (fem teman), sökruta för plats, 800+ färdiga klipp (ÖPPNAT) | Ingen samtidighet, bara satellit och natur, ingen källpolicy för påståenden (GISSAT) | Få flaggskeppsberättelser i stället för 33 turer | https://blog.google/products/earth/timelapse-in-google-earth/ |
| ORBIS (Stanford) | Svarar på en konkret fråga (rutt, kostnad, årstid) | Kräver formulär, bara romarriket, Chrome/Safari rekommenderas, kartunderlag CC BY-NC (kan inte lånas) | En fråga, ett svar: 'vad hände samtidigt?' | https://orbis.stanford.edu/ |
| Chronas | Stor gemenskap, redigering, tidsreglage, Wikipedia-länkar (ÖPPNAT via recension; 50 miljoner datapunkter ej verifierat) | Noggrannhet beror på bidragsgivare, stor skärm rekommenderas, engelska som standard | Samlingar ('Epics') som motsvarar våra berättelser | https://outilstice.com/en/chronas-carte-interactive-histoire-mondiale/ |
| Histography | En enda tidsaxel från Big Bang, överblick av täthet, 'Based on Wikipedia' (ÖPPNAT) | Ingen karta, ingen egen källkontroll (GISSAT utöver 'Wikipedia') | Storleksändringsbar tidsstapel i stället för två domäner | https://histography.io/ |
| OpenHistoricalMap | Tidsreglage nere till höger, minns senaste datum, animering, 4000 f.Kr. (ÖPPNAT) | Gemenskapsdata, osäkerhet hanteras inte uttryckligen på sidan jag läste | Minns senaste datum; länka dit för gränser | https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/Browsing |
| Our World in Data | Källa och citeringsanvisning på varje vy, arkiverad delning (ÖPPNAT) | Inte geografisk historia | 'Citera den här vyn'-länk | https://ourworldindata.org/how-to-use-our-world-in-data |
| Gapminder | Play + reglage + tona ned ej valda länder (SÖKUTDRAG) | Siffror, inte händelser | Följ en plats medan tiden går | https://www.gapminder.org/?p=7021 |
| Seterra | 300-400+ quiz, 12 språk inkl. svenska, appar, utskrift (ÖPPNAT för språk; antal SÖKUTDRAG, källorna oense) | Namnlistor, ingen historia | Länka dit i stället för egen quiz | https://www.seterra.com/ |
| Science On a Sphere / SOS Explorer | Fysisk sfär, 600+ dataset, 175+ platser, plattskärmsversion (ÖPPNAT) | Dyrt, kräver rum, inga händelser med källa (GISSAT) | Vår ekvirektangulära canvas kan exporteras som bildserie | http://sos.noaa.gov/ |
| Magic Planet | Sfärdisplay med touch-prototyper (SÖKUTDRAG) | Ett lokalt vittnesmål att den sällan fungerade (ett exempel) | Samma som ovan | https://paulbourke.net/dome/magicplanet |
| Civilization VII | Tre tidsåldrar som spelstruktur (SÖKUTDRAG, recensioner) | Historia som lös motivering | Inget; vi är inte ett spel | https://www.tomsguide.com/gaming/civilization-vii-review |
| Pelagios/Peripleo | Gemensamma plats-id (Pleiades) för att länka källor (SÖKUTDRAG; v1 föråldrad) | Smalt, antiken | Plats-id för länkade källor, inget nytt beroende | https://isaw.nyu.edu/exhibitions/space/pelagios.html |

## Unikt hos oss
- Samtidighet över platser och tid som huvudidé: ingen jämförd tjänst gör det (GISSAT utifrån det jag läst; jag har inte sökt uttömmande).
- Källpolicyn: alla 4 366 händelser har minst en källa, 1 034 har två oberoende (UPPMÄTT ur data/events.json).
- 400 px mobil som golv; Chronas och ORBIS rekommenderar stor skärm (ÖPPNAT).
- Ekvirektangulär rendering som gör vägen till fysisk glob kort.

## Fynd, rangordnade (1 = värst)

### k13-003 (allvar 1, sett): Det unika (samtidighet) är gömt i 106 fun facts och ett kort; ingen jämförd tjänst gör det
Ingen av de öppnade eller sökta tjänsterna (Histography, Chronas, OpenHistoricalMap, ORBIS, Timelapse, Gapminder, OWID) lyfter fram oväntad samtidighet över platser. Histography visar täthet över tid utan geografi; Chronas och OpenHistoricalMap visar läget vid ett år men ger ingen berättelse om det oväntade; ORBIS svarar på en praktisk fråga. Det är därför vår enda riktigt egna sak. Hos oss tar den sig uttryck som 106 fun facts, ett Samtidigt-panel och ett Visste du?-kort som täcker 37 procent av globen och stoppar uppspelningen (fas 0, uppmätt). Gissat: att besökare inte uppfattar detta som produktens poäng.

Förslag: Gör samtidighet till huvudgesten: peka på en händelse och få 'samtidigt i världen' som en kort, källbelagd rad på globen (ORBIS-lik: en fråga, ett svar), utan att täcka globen. Mät i en pilot om första besöket förstår poängen.
Tar bort: Visste du?-kortet som helskärmsliknande kort som pausar uppspelningen (ersätts av en rad); Minst två av de lager som inte bidrar till samtidighet (se k13-005)
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-kallor-sokresultat.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-001 (allvar 2, sett): Fyra parallella ingångar (22 lager, 8 förval, 22 teman, 33 turer) mot konkurrenternas en eller två
Jämförda tjänster ger besökaren ett enda sätt att styra: OpenHistoricalMap ett datumreglage, Gapminder ett reglage plus play och val av länder, Google Earth Timelapse en sökruta plus fem guidade turer. Vi har fyra överlappande sätt att välja vad man ser, och 33 turer och 22 teman mot Timelapses fem noga gjorda turer. Fas 0 uppmätte att listorna är långa (turlistan 2 052 px mot 686 synliga). Det är sannolikt det som gör att en ny besökare inte vet var man börjar.

Förslag: Slå ihop teman och turer till en enda lista 'Berättelser' med högst 6-8 flaggskeppsturer, och ta lager och förval ur första nivån (de blir 'Egen vy' för den som vill). Låt en ny besökare mötas av en berättelse, inte av en meny. Vilka turer som behålls väljs på kvalitet och källtäckning, inte på antal.
Tar bort: Temapanelen som egen meny (innehållet går in i berättelserna); De 8 förvalen som egen meny (de blir tre-fyra berättelsestarter eller tas bort)
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-002 (allvar 2, sett): Sök ligger tre nivåer ner; konkurrenterna har sökruta eller reglage synligt
Timelapse har en sökruta för att hoppa till plats direkt (öppnad: Googles blogg). OpenHistoricalMap har tidsreglaget synligt nere till höger och minns senaste datum. Histography visar all historia som en stapel. Hos oss ligger sök tre nivåer ner (Meny > Visa > Sök), 82 synliga kontroller på dator och 33 på mobil varav 14 under 44 px (fas 0, uppmätt), och sök på 'Rom' ger Rumänien före staden.

Förslag: Gör sök till en synlig ruta på första nivån på alla skärmstorlekar, och sortera träffar efter hur nära namnet ligger sökordet. Minska startvyn till glob, tidsreglage, sök och en knapp för berättelser; allt annat bakom en enda meny.
Tar bort: Undermenyn Visa som mellannivå; Minst fem synliga kontroller på startskärmen (kandidater: de som ligger i fas 0:s lista över dubbla vägar)
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-005 (allvar 2, gissat): Gränser, riken och Gammal karta konkurrerar med projekt som har större gemenskap och som kostar oss krasch
Chronas, OpenHistoricalMap och GeaCron arbetar med politiska gränser över tid; OHM har ett datumreglage från 4000 f.Kr. och en gemenskap som underhåller data, Chronas anger över 50 miljoner datapunkter och cirka 6 000 bidragsgivare (outilstice, ej verifierat av mig). Vår Gammal karta och Upptäcktsresor fryser sidan i 50-60 s (F-01, uppmätt i fas 1) och 735 rikesfiler är dyra att källbelägga. Gissat: att våra gränser är sämre än deras; jag har inte jämfört vyerna sida vid sida (ej provat, ingen webbläsare).

Förslag: Pröva att ta bort Gammal karta och Upptäcktsresor som lager (de orsakar F-01) och länka i stället till OpenHistoricalMap för gränser. Behåll riken bara där de behövs för samtidighet och berättelser. Kräver ett beslut om vad globen ska vara: samtidighet, inte atlas.
Tar bort: Lagret Gammal karta; Lagret Upptäcktsresor
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-kallor-sokresultat.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-004 (allvar 3, sett): Källpolicyn är unik men syns inte som funktion; OWID visar källa och citering på varje vy
Histography bygger på Wikipedia utan egen kontroll ('Based on Wikipedia'), Chronas bygger på användarbidrag där noggrannheten beror på bidragsgivare (outilstice). Hos oss har alla 4 366 händelser minst en källa (3 331 source-checked, 1 034 two-sources; uppmätt ur data/events.json). OWID visar källa under varje diagram och en länk 'Learn more about this data' med citeringsanvisning samt delning av en arkiverad, oföränderlig version. Hos oss ligger källorna i en helskärmsdialog med lång statistik före själva källorna (fas 0).

Förslag: Visa källan som en rad i detaljvyn (en klickbar länk) och lägg till 'Citera den här vyn' som kopierar en stabil länk med år, plats och händelse samt källorna. Korta Om källorna till källlistan; statistiken in i en fotnot.
Tar bort: Statistikavsnittet före källorna i Om källorna; En av de två vägarna till källor (detaljvy och helskärmsdialog visar samma sak)
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-006 (allvar 3, sett): Quiz och spel är en klen kopia av Seterra som har 300-400 quiz på 12 språk
Seterra (öppnad) har kartquiz i många regioner, 12 gränssnittsspråk inklusive svenska, utskrivbara versioner och appar; enligt sökresultat 300+ quiz, lär- och quizläge och egna quiz. Vår quiz.json har 116 härledda quizrader (fas 0). Vi kan inte vinna på bredd i geografiquiz. Gissat: att besökare använder vårt quiz; ingen användningsdata finns.

Förslag: Ta bort fristående quiz och spel; behåll bara en enda fråga i varje berättelse ('Vad hände samtidigt?') eftersom det är det Seterra inte kan. Länka till Seterra för geografiträning.
Tar bort: Fristående quizpanel och quiz.json; Spel och provlägen som inte stöder berättelser
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-kallor-sokresultat.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-007 (allvar 3, gissat): Två skilda tidsdomäner och två reglage mot en enda skalbar tidsaxel hos Histography och OHM
Histography har en nedre stapel vars storlek ändras för att gå från decennier till miljoner år (öppnad) och OHM ett reglage med justerbart intervall, minne av senaste datum och animering i synligt intervall (öppnad). Vi har två domäner (år i människans läge, miljoner år i jordens läge) som byter ut tur, lektion, fokus och intervall vid byte, två tidsreglage, ett tidsintervall och Hoppa till år (F-02: 431 px hög i liggande telefon). Gissat: att besökare uppfattar dubbla reglage som förvirrande; ej provat med användare.

Förslag: Undersök en enda zoombar tidsaxel i stället för två domäner. Kostnaden är stor eftersom arkitekturbeslut 3 ändras; ta därför först bort intervallet och de två reglagen och mät om något saknas. Behåll Hoppa till år som en enkel ruta.
Tar bort: Det andra tidsreglaget; Tidsintervallet som separat funktion
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-008 (allvar 3, sett): Uppspelningen stannar själv; Gapminder låter spela och tona ut det som inte är valt
Gapminders bubbeldiagram har ett reglage och play, och man kan välja länder så att övriga tonas ned (sökresultat, ej öppnat i sig). Hos oss pausar uppspelningen själv vid Visste du?-kort och kortet täcker 37 procent av globen; ikonen visar play medan en andra knapp Fortsätt finns (fas 0). Dessutom har vi 126 animationer och 483 3D-figurformer, och riktig bildfrekvens går inte att bedöma i programvaru-GL.

Förslag: Låt uppspelningen aldrig stanna av sig själv; visa fun facts som en rad som glider förbi. Lägg till 'följ en plats': välj en region så tonas resten ned medan tiden går. Det stöder samtidighet utan nya paneler.
Tar bort: Automatisk paus vid Visste du?-kort; Knappen Fortsätt (finns bara på grund av pausen)
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-sokresultat.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-009 (allvar 4, gissat): Fem gränssnittsspråk med 2 151 nycklar var kostar mer än de jämförda tjänsterna lägger ned
Chronas är engelska med franska i inställningar (outilstice), Histography och ORBIS är engelskspråkiga (öppnade) och har ändå en publik; Seterra har 12 språk men innehållet är enkelt namnlistor. Vi har 2 151 gränssnittsnycklar på fem språk och fas 1 hittade åtta fynd om hårdkodad svenska. Kostnaden är löpande översättning av varje ny text. Gissat: antalet användare per språk (ingen användningsdata).

Förslag: Besluta om språkkostnaden: svenska och engelska fullt ut, de övriga bara för berättelserna och källorna. Annars kräver varje ny text fem versioner.
Tar bort: Tyska, spanska och franska för funktioner som inte rör berättelser; Regeln att varje ny text översätts till alla fyra i samma pull request
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-egna-siffror.txt

### k13-010 (allvar 4, gissat): Vägen till fysisk glob: Science On a Sphere och Magic Planet kräver en jämnrektangulär bild; vi ritar redan en
NOAA:s Science On a Sphere projicerar dataset på en sfär med 600+ dataset och 175+ installationer; SOS Explorer är en plattskärmsversion (öppnad). Enligt sökutdrag kräver sfärinnehåll en bild som täcker hela klotet, minst 2048x1024 (NOAA-riktlinje; Paul Bourke för Magic Planet). Vår renderingsväg ritar redan allt på en ekvirektangulär 4096x2048-canvas, så turerna skulle kunna exporteras som film till en sfär utan ny hårdvara. Ett lokalt vittnesmål om en Magic Planet som sällan fungerade är en varning (ett enda exempel). Ej provat: att exportera en bildruta och mata en sfär; ingen sfär finns.

Förslag: Behåll den ekvirektangulära ritvägen (arkitekturbeslut 4) och skriv en kort notering om att en tur kan renderas som bildserie för SOS-liknande utrustning. Bygg ingen hårdvara nu.
Tar bort: inget läggs till
Bevis: (arbetsmapp, ej incheckad) bevis/k13-kallor-oppnade.txt, (arbetsmapp, ej incheckad) bevis/k13-kallor-sokresultat.txt

## Täckning

- Innehållsval: lager, förval, teman, turer: mot Timelapse (fem turer), OHM, Gapminder (k13-001)
- Start och sök: mot Timelapse sökruta, OHM synligt reglage (k13-002)
- Samtidigt och fun facts: mot alla; ingen gör samtidighet (k13-003)
- Källor och citering: mot OWID, Histography, Chronas (k13-004)
- Riken, gränser, Gammal karta: mot Chronas, OHM, GeaCron (GeaCron ej nåbar) (k13-005)
- Quiz och spel: mot Seterra (k13-006)
- Tidslinje och tidsdomäner: mot Histography, OHM (k13-007)
- Uppspelning och fokus: mot Gapminder (sökutdrag) (k13-008)
- Språk: mot Chronas, Histography, ORBIS, Seterra (k13-009)
- Fysisk glob och ekvirektangulär rendering: mot Science On a Sphere, Magic Planet (k13-010)
- Mobil 400 px och tangentbord: Inte jämfört i körning; Chronas rekommenderar stor skärm och ORBIS Chrome/Safari (öppnade) vilket tyder på att mobil inte är deras fokus (inget fynd)

## Ej provat
- Ingen av de jämförda tjänsterna är körd i webbläsare (jag har ingen); allt om deras användargränssnitt kommer från beskrivande sidor och recensioner, inte från egen användning
- chronas.org, geacron.com och earthengine.google.com/timelapse gav bara skal utan innehåll; Chronas och GeaCron är därför bedömda ur tredjepartsbeskrivningar
- Histography är bedömd från startsidans text, inte från rörelsen
- Rörelse och riktig bildfrekvens går inte att bedöma i programvaru-GL i molnet och är inte jämförda
- Civilization VII, Humankind och fysiska glober med skärm (annat än NOAA:s) bedömdes bara ur recensioner; ingen egen användning
- Ingen användardata finns för vår egen publik, så påståenden om vad besökare förstår är gissat
- Wikipedia-kartor och Wikidata-verktyg endast via sökutdrag
