# Kartkunskap i upptäcktsvyn: lägesbild och luckor (#1072)

**Datum:** 2026-12-15. **Underlag:** `data/upptackt.json` (15 poster i `knowledge`), `js/layers/discovery.js` och en mätning av dimman som den ritas. Inget i appens data eller kod har ändrats; detta är bara en lägesbild (steg 1 i uppgiften).

## Kort svar

1. **Acceptanstestet för Nordamerika 1767 klaras.** Atlantkusten, Saint Lawrence, Stora sjöarna, Ohiodalen och Mississippi är lyfta. Västra och norra inlandet (Utah, Great Slave Lake) och Hudsonbukten ligger kvar i dimma.
2. **Men en sammanhängande dimma ligger kvar över områden som våra egna poster visar som kartlagda vid andra nyckelår.** Nordamerika söder om 60° N har bara 3–8 % klart land 1500–1700, och Atlantkusten och Saint Lawrence är dimma vid 1500, 1600 och 1700. Hudsonbukten är dimma ända till 1900, och Nya Zeeland ligger i dimma före 1800.
3. **Posterna i `knowledge` bär bara en liten del av det som syns som "känt".** Det mesta av Asien, Arabien, Nordafrika och Afrika söder om Sahara lyfts av rikena och resorna (regel A i beslutet 2026-11-06), inte av en kartkälla. Det bryter mot idén att dimman visar kartkunskap: *Kina och Arabiska halvön är "kända" 1500 utan att någon karta har lagts in.*
4. **Riken kan lyfta dimman över ytor som en kartpost medvetet lämnat i dimma.** Posterna för Afrika (1575), Sydamerika (1562) och Australien (1808) säger uttryckligen att inlandet lämnas i dimma, men 1900 är Kongobäckenet, Zambezi och Australiens inland lyfta av rikespolygoner. Det är en följd av en äldre regel, inte ett fel i posterna.
5. **Modellen har en enda nivå.** En yta är antingen lyft eller inte (kanten är mjuk, ungefär 1,8 grader). Issuets tre nivåer (väl kartlagd, grovt känd, otillräckligt belagd) finns inte i `discovery.js` eller i datamodellen. Det måste avgöras innan nästa poster byggs (se Frågor).
6. **Teckenförklaringen svarar inte på vilken tradition och vilka källor som ligger bakom just den tidsbilden.** Se punkt (b).

## Metod

Jag körde projektets egna moduler (`DiscoveryLayer`, `LinesLayer`, rikesfilerna och `data/upptackt-europa.json`) i Chromium och ritade dimman i 4096 × 2048 vid varje nyckelår, med alla riken som har börjat och alla resor, precis som appen gör. Jag samplade landpunkter var 0,5:e grad (landmasken är `data/land.json`) med cosinusvikt för breddgrad, i ungefärliga rutor per region. Rutorna är grova (de överlappar delvis och följer inga gränser) och är bara till för att se var luckorna är; de är inte data.

Varje cell är **andel land utan dimma, alla källor / enbart kartkunskap**. "Enbart kartkunskap" är posterna i `knowledge` utan Europa, riken och resor. Skillnaden mellan talen är det som riken, resor och Europa lyfter.

## Tabell 1: nyckelår × region (% land utan dimma)

| Region (ungefärlig ruta) | 1500 | 1600 | 1700 | 1767 | 1800 | 1900 |
|---|---|---|---|---|---|---|
| Europa (väster om Ural) | 100 / **0** | 100 / **20** | 100 / **20** | 100 / **20** | 100 / **20** | 100 / **25** |
| Nordafrika | 77 / **0** | 79 / **29** | 88 / **29** | 88 / **29** | 88 / **29** | 94 / **29** |
| Afrika söder om Sahara | 31 / **0** | 46 / **20** | 65 / **20** | 65 / **20** | 66 / **20** | 100 / **20** |
| Arabien och Främre Orienten | 99 / **0** | 100 / **32** | 100 / **32** | 100 / **32** | 100 / **32** | 100 / **33** |
| Centralasien | 100 / **0** | 100 / **34** | 100 / **34** | 100 / **34** | 100 / **34** | 100 / **100** |
| Sibirien och ryska Fjärran östern | 58 / **0** | 58 / **7** | 95 / **7** | 99 / **7** | 99 / **7** | 100 / **73** |
| Sydasien | 100 / **0** | 100 / **58** | 100 / **58** | 100 / **58** | 100 / **58** | 100 / **58** |
| Östasien | 96 / **0** | 99 / **54** | 99 / **54** | 99 / **54** | 100 / **54** | 100 / **61** |
| Sydostasien | 81 / **0** | 94 / **37** | 94 / **37** | 94 / **37** | 96 / **37** | 100 / **37** |
| Nordamerika (söder om 60°N) | 3 / **0** | 4 / **0** | 8 / **0** | 46 / **32** | 54 / **32** | 96 / **68** |
| Kanada norr om 60°N och Alaska | 1 / **0** | 1 / **0** | 1 / **0** | 1 / **0** | 18 / **0** | 40 / **0** |
| Mellanamerika och Karibien | 61 / **0** | 98 / **30** | 99 / **30** | 100 / **30** | 100 / **30** | 100 / **30** |
| Sydamerika | 20 / **0** | 62 / **36** | 65 / **36** | 89 / **36** | 98 / **36** | 100 / **36** |
| Amazonas (inland) | 2 / **0** | 25 / **24** | 31 / **24** | 68 / **24** | 100 / **24** | 100 / **24** |
| Australien | 0 / **0** | 6 / **0** | 15 / **11** | 15 / **11** | 41 / **11** | 100 / **44** |
| Nya Guinea och Melanesien | 11 / **0** | 12 / **0** | 12 / **0** | 12 / **0** | 48 / **0** | 100 / **0** |
| Nya Zeeland | 0 / **0** | 0 / **0** | 0 / **0** | 0 / **0** | 100 / **0** | 100 / **0** |
| Grönland | 20 / **0** | 20 / **0** | 20 / **0** | 21 / **0** | 22 / **0** | 22 / **0** |
| Antarktis | 0 / **0** | 0 / **0** | 0 / **0** | 0 / **0** | 2 / **0** | 6 / **4** |
| Mätaren i vyn (hela jorden) | 29 % | 42 % | 44 % | 46 % | 67 % | 73 % |

Poster i kraft per nyckelår: 1500 inga; 1600 Afrika 1575, Sydamerika 1562, Karibien 1562, Asien 1579; 1700 dessutom Australiens västkust 1659; 1767 dessutom Nordamerika 1755; 1800 dessutom södra Stilla havet 1777; 1900 dessutom Sibirien 1827, USA och Centralasien 1839, Kanada sydost, ryska Fjärran östern och Wilkes land 1844, Australiens kuster 1808 (Baffinbukten 1903 är inte med än).

## Tabell 2: platser (K = lyft av kartpost, R = bara av rike, resa eller Europa, K+R = båda, dimma)

| Plats | 1500 | 1600 | 1700 | 1767 | 1800 | 1900 |
|---|---|---|---|---|---|---|
| Atlantkusten (Chesapeake) | dimma | dimma | dimma | K+R | K+R | K+R |
| Saint Lawrence (Québec) | dimma | dimma | dimma | K+R | K+R | K+R |
| Stora sjöarna (Huron) | dimma | dimma | dimma | K | K | K+R |
| Ohiodalen | dimma | dimma | dimma | K | K+R | K+R |
| Mississippi (Memphis) | dimma | dimma | dimma | K | K | K+R |
| Hudson Bay | dimma | dimma | dimma | dimma | dimma | dimma |
| Västra inlandet (Utah) | dimma | dimma | dimma | dimma | dimma | K+R |
| Norra inlandet (Great Slave Lake) | dimma | dimma | dimma | dimma | dimma | dimma |
| Nildalen (Kairo–Aswan) | R | K+R | K+R | K+R | K+R | K+R |
| Kongobäckenet | dimma | dimma | dimma | dimma | dimma | R |
| Timbuktu/Niger | R | R | R | R | R | R |
| Zambezi | dimma | dimma | dimma | dimma | dimma | R |
| Amazonas (Manaus) | dimma | dimma | R | R | R | R |
| Anderna (Cusco) | R | R | R | R | R | R |
| Rio de la Plata | dimma | K+R | K+R | K+R | K+R | K+R |
| Tarimbäckenet | R | R | R | R | R | K+R |
| Tibet | R | K+R | K+R | K+R | K+R | K+R |
| Arabiska halvöns inland | R | R | R | R | R | R |
| Sibiriens inland (Jakutsk) | R | R | R | R | R | K+R |
| Indien (Delhi) | R | K+R | K+R | K+R | K+R | K+R |
| Kina (Peking) | R | R | R | R | R | R |
| Java | R | R | R | R | R | R |
| Australiens inland | dimma | dimma | dimma | dimma | dimma | R |
| Nya Zeeland (Nordön) | dimma | dimma | dimma | dimma | R | R |

## Kontroller

**(a) Ligger det en sammanhängande "Terra incognita" över kartlagda områden?**
Ja, vid flera nyckelår, men inte 1767. Nordamerika 1767 klaras (se ovan). Däremot:
- Nordamerika 1600 och 1700: Atlantkusten, Saint Lawrence och Stora sjöarna är dimma. Ingen post täcker tiden 1562–1755 för Nordamerika, trots att samma källtradition är tillgänglig.
- Hudsonbukten är dimma i alla nyckelår, även 1900. Baffinbukten-posten (1903) börjar efter 1900.
- Kanada norr om 60° N och Alaska är i praktiken dimma 1500–1767 (1 % klart; 18 % 1800, 40 % 1900).
- Nya Zeeland är dimma före 1800. Södra Stilla havet-posten (1777) täcker bara några ögrupper.
- Australiens östkust saknas mellan 1659 (västkusten) och 1808.
- Afrika söder om Sahara och Amazonas: dimman lyfts av rikespolygoner, inte kartor (se punkt 3 ovan).
Vad som *inte* ska lyftas (Afrikas inland före 1850, Amazonas inland, norra och västra Nordamerika, Australiens inland) är dimma i posterna, men riken lyfter dem i flera fall.

**(b) Säger mätaren och teckenförklaringen vilken tradition och vilka källor som ligger bakom just tidsbilden?**
Nej, bara delvis.
- Mätaren heter "Täckning i nuvarande kartunderlag för Upptäcktsresor: N %" och en not säger att underlaget blandar kartkunskap med resor och riken. Det är ärligt men inte årsspecifikt.
- Raden "Så läser du vyn" säger att vyn ser världen från Europa och att dimman inte betyder obebodd eller okänd. Orden *europeisk kartografi* och *tolkning* förekommer inte.
- Listan "Kartbilder · N filsidor" är fast: den innehåller källorna till alla poster (och dekorationerna) oavsett år, så den säger inte vilka som ligger bakom just 1767. (`js/layers/discovery.js`, `sourceIds` byggs en gång ur alla poster.)

**(c) Finns ett test per nyckelår som fångar att känt kartunderlag inte blir Terra incognita?**
Nej. `tests/webblasare.mjs` har ett test ("upptäcktsvyn lyfter bara källbelagd kartkunskap under dess tid (#1072)") med en kontrollpunkt per post vid postens första år. Det finns ingen kontroll för nyckelåren 1500, 1600, 1700, 1767, 1800 och 1900, och Saint Lawrence, Stora sjöarna och Hudsonbukten provas inte alls. Provet av Nordamerika använder Chesapeake 1755, inte 1767. Inget test provar mätaren eller förklaringen per år. `scripts/validate-site.py` kontrollerar inte `knowledge`.

## Luckor i prioritetsordning (förslag, inga källor öppnade än)

Rangordningen bygger på mätningen ovan (stor yta, fortfarande dimma, och en samtida karttradition som troligen finns att källbelägga). Vilka kartor som duger är inte kontrollerat än; varje post kräver en öppnad källa innan den byggs.

| # | Lucka | Varför | Källa att leta efter |
|---|---|---|---|
| 1 | Nordamerikas östkust, Saint Lawrence och Stora sjöarna 1600–1750 | 3–8 % klart land 1500–1700 | karta över Nya Frankrike/Nya Nederländerna/Virginia från 1600-talet (Library of Congress) |
| 2 | Hudsonbukten och arktiska Kanada före 1903 | dimma i alla nyckelår | sjökort eller karta över Hudsonbukten (LoC) |
| 3 | Nordamerikas nordvästkust och Alaska 1700-talet | 1 % klart 1500–1767 | karta ur 1700-talets expeditioner (LoC) |
| 4 | Nya Zeeland och Australiens östkust före 1808 | dimma före 1800 respektive mellan 1659 och 1808 | 1700-talets sjökort (LoC) |
| 5 | Amazonas och Orinoco före 1800 | enbart rikespolygoner lyfter dem | karta över Amazonfloden från 1700-talet (LoC) |
| 6 | Afrikas inland före 1850: Niger, Nilens övre lopp, Zambezi, Kongo | inlandet lyfts bara av riken | 1800-talets Afrikakartor, med ordet "tolkning" och tydlig osäkerhet (LoC) |
| 7 | Arabiska halvön och Centralasien 1500–1750 | lyfta av rike, inte karta | 1700-talets Arabien- och Asienkartor (LoC) |
| 8 | Melanesien, Nya Guinea och Polynesien | 11–12 % klart till 1800 | sjökort från 1700-talet (LoC) |

## Frågor till DasKrokodil

1. **Nivåer.** Issuet vill ha minst tre nivåer och mjuk övergång, men modellen har en nivå. Antingen bygger vi nästa poster som de 15 befintliga (lyft eller inte, snävare poster med egna årtal), eller så lägger vi till ett valfritt fält (till exempel `level`: hur mycket dimman lyfts) i `discovery.js` och datamodellen. Det senare ändrar modellen och kräver ditt ok.
2. **Riken över kartposternas dimma.** Ska en post kunna hålla kvar dimman över ett inland även när ett rike (regel A) annars skulle lyfta det? Det ändrar beslutet 2026-11-06.
3. **Teckenförklaringen per år.** Ska listan med kartkällor bara visa posterna som gäller för året, och ska ett ord som *europeisk kartografi* stå i raden? Det ändrar förklaringens text och logik.

## Berör

`data/upptackt.json`, `js/layers/discovery.js`, `tests/webblasare.mjs`, `docs/beslut/2026-11-10-kartkunskap-i-upptacktsvyn-1072.md`, `docs/beslut/2026-11-06-upptacktsvyn-europeiskt-perspektiv.md`, #1072.
