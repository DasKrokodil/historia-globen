# Fler händelser får figur, omgång 8: broar, kanaler, fyrar, dammar, akvedukter och vägar (#5654)

**Datum:** 2027-01-01. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md), [omgång 4](2027-01-01-figurer-omgang-4.md), [omgång 5](2027-01-01-figurer-omgang-5.md) och [omgång 7](2027-01-01-figurer-omgang-7.md). Formerna ligger i `js/figurer-utokning-8.js`.

## DasKrokodils ord
"Kör planen som den står". Orden står i en kommentar i #5654 (2027-01-01). Planens omgång 8 är broar, kanaler, hamnar, fyrar, dammar, akvedukter och vägar, 12–14 figurer.

**Tolkning (inte hans ord):** valet av händelser är byggsessionens. Alla saknade bild och figur, var `source-checked` eller bättre och hade en källa där utseendet gick att öppna. Ingen hamn kom med (se "Valda bort"). Spridningen över världsdelar och perioder vägde tyngre än kändisskap.

## Ramar som gäller
- En riktig bild går före. Alla fjorton händelser saknade bild.
- Varje form används av en enda händelse. Inga människor, djur, båtar, fartyg eller fordon.
- Inga modellfiler utifrån. Referensfoton öppnades för att se formen och ligger inte i repot.
- `figureNote` på fem språk säger vad som är valt. Skuggorna räknas för samma vinkel som figuren får på kartan (`VRIDNING`).
- Figurerna är illustrationer. Mått, proportioner, antal, färger, växtlighet och omgivande terräng är valda där tabellen inte säger något annat, och höjder är ofta överdrivna så att formen går att se.

## Händelser, former och källor
Nya i `data/sources.json` och i händelsernas `sources`: `wp-zh-lingqu` och `wp-de-kap-spartel`.

| Händelse och form | Ur källan | Valt eller tolkat | Osäkert | Källa (öppnad) |
|---|---|---|---|---|
| `cumbemayo-byggs-omkring-1500-fkr`, `rock-cut-channel` | smal kanal omsorgsfullt huggen i vulkanisk bergart, slingrar nedför kullar, omkring 9 km, stenpelare (Los Frailones) upp till 18 m, gräsmarker | klipphällen på ena sidan och stigen på andra (efter foto), slingans form, pelarnas antal och form | altaret och ristningarna ritas inte | [Cumbemayo](https://en.wikipedia.org/wiki/Cumbemayo) |
| `upanodalens-stader`, `platform-road-city` | rektangulära jordplattformar (omkring 20 × 10 m, 2–3 m höga) i grupper om tre till sex kring torg, breda raka vägar, åkrar och terrasser med diken | antal, lägen, vägarnas riktning, skogen, en antydd sluttning | husen på plattformarna ritas inte; ingen öppnad källa beskriver dem | `rostain-2024-upano` (sammanfattningen, via Europe PMC), [Upano Valley sites](https://en.wikipedia.org/wiki/Upano_Valley_sites) |
| `lingqukanalen-214-fkr`, `ploughshare-weir` | floddelare som en plogbill (omkring 90 × 23 m, 6 m hög, spetsig mot strömmen), två överfallsdammar (380 m och 120 m, 95°) i formen av tecknet 人 med stenar som fiskfjäll, södra kanalen mot Li, norra kanalen i slingor intill Xiang | stränder, träd, kanalernas krökar, dammarnas längd i förhållande till delaren | anläggningen är reparerad många gånger; dagens form behöver inte vara den från 214 f.Kr. Slussportarna ritas inte | [灵渠](https://zh.wikipedia.org/wiki/%E7%81%B5%E6%B8%A0) |
| `shushtars-dammar-200-talet`, `arched-weir-bridge` | damm omkring 500 m med slingrande sträckning, 9–10 m tjock, vatten rinner över; väg på minst 40 valv; rektangulära pelare med spetsiga strömbrytare och högt sittande genomlopp; spetsbågar från lagningar i islamisk tid | hur många valv som står och var, rasmassorna, bankarna | figuren visar dagens rester, inte 200-talets bro | [Band-e Kaisar](https://en.wikipedia.org/wiki/Band-e_Kaisar) |
| `vagen-ara-metua-pa-rarotonga`, `island-ring-road` | omkring 29 km väg lagd med stora stenplattor runt ön (tre fjärdedelar kvar), skogklädda berg med djupa dalar (högst 658 m), kustslätt, rev, lagun | öns kontur, bergens form, luckans läge; plattorna mycket förstorade | småöarna (motu) ritas inte. Marae längs vägen ritas inte | [Rarotonga](https://en.wikipedia.org/wiki/Rarotonga) |
| `alekoko-fiskdammen`, `walled-fishpond` | jordvall omkring 800 m som stänger av en flodkrök i Hulēʻia, stenklädd bara på flodsidan med tätt passade stenar, första stycket bar jord | krökens form, vattnets färg, berg och växter (efter foto) | inga slussluckor ritas; källan nämner inga | [Menehune Fishpond](https://en.wikipedia.org/wiki/Menehune_Fishpond) |
| `akvedukten-i-skopje`, `pierced-arcade` | sten och tegel, 386 m, 16,5 m hög, 55 valv | 9 valv; små öppningar över pelarna och tegelringar efter foto | åldern är osäker (står i händelsen) | [Skopje Aqueduct](https://en.wikipedia.org/wiki/Skopje_Aqueduct) |
| `bron-over-drina-i-visegrad`, `eleven-arch-bridge` | elva murade valv med 11–15 m spännvidd, 179,5 m, ramp i rät vinkel med fyra valv på vänstra stranden, kalksten | spetsiga strömbrytare, terrass och sten mitt på bron efter foto; höjd, bredd, bankar | vilken ände som är vänstra stranden i figuren är inte knutet till väderstrecken | `unesco-visegrad`, `to-visegrad-bron`, [Mehmed Paša Sokolović Bridge](https://en.wikipedia.org/wiki/Mehmed_Pa%C5%A1a_Sokolovi%C4%87_Bridge) |
| `lyab-i-hauz-1620`, `stepped-pool` | damm 46 × 36 m, längst i öst–väst, trappkanter av stora gulaktiga kalkstensblock, gamla träd; khanaqah (1620) med kupol i väster, madrasa (1622) med portal och torn i öster, Kukeldash-madrasan i norr med två våningar | byggnaderna mycket förenklade, nischer, blå portalramar, avstånd, träden | inget foto gick att hämta (429); formen bygger bara på texten. Figurerna på portalen och statyn ritas inte | [Lyab-i Hauz](https://en.wikipedia.org/wiki/Lyab-i_Hauz) |
| `u-bein-bron-1849`, `teak-post-bridge` | gångbro av teak, 1,2 km, 1 086 stolpar varav en del utbytta mot betong, böjd på mitten, fyra paviljonger med jämna mellanrum | antalet stolpar (mycket färre), paviljongernas tak (efter foto), stränder | de nio lyftbara partierna ritas inte | [U Bein Bridge](https://en.wikipedia.org/wiki/U_Bein_Bridge) |
| `dalslands-kanal-byggs`, `iron-trough-aqueduct` | akvedukt av nitad plåt, 33,5 m, fritt hängande på två murverk, över en ravin med fors; en sluss vid Åklångs utlopp och tre vid Övre Upperudshöljen | vilken sida som ligger högst, trågets profil och nitrader, slussportar, berg, granar | järnvägsbron (1920-talet) och landsvägsbron (1937) ritas inte. Inget användbart foto | [Dalslands kanal](https://sv.wikipedia.org/wiki/Dalslands_kanal) |
| `fyren-vid-kap-spartel-1864`, `square-lighthouse` | fyrkantigt torn, i drift 1864, på en udde cirka 110 m över havet (franska Wikipedia) | färger, krön, räcke, lanternin och det låga huset efter foto av fyren i dag; mått, fönster, klippans höjd | källorna säger inget om hur mycket som byggts om sedan 1864 | [Kap Spartel](https://de.wikipedia.org/wiki/Kap_Spartel), [Cap Spartel](https://fr.wikipedia.org/wiki/Cap_Spartel) |
| `grand-coulee-dammen-1942`, `gorge-spillway-dam` | rak gravitationsdamm av betong, 1 592 m lång och 168 m hög, överfall 500 m med trumluckor, från början två kraftstationer | överdriven höjd, antalet luckor, kraftstationernas och dalens form | inget foto gick att hämta (429). Den tredje kraftstationen (1974) ritas inte | [Grand Coulee Dam](https://en.wikipedia.org/wiki/Grand_Coulee_Dam) |
| `matadibron-1983`, `gorge-suspension-bridge` | hängbro över Kongofloden där den är smalast, 722 m, huvudspann 520 m, stål, varje torn en styv ram | tornens två ben och tvärbalkar, fackverksdäck och grå färg efter foto; höjder, antal hängare, kullar | nutida ingenjörsverk; bara den allmänna formen av en hängbro visas | [Matadi Bridge](https://en.wikipedia.org/wiki/Matadi_Bridge) |

## Att titta på vid granskningen (historiker, geograf)
- **Lingqu:** stämmer det att den större dammen ligger på norra sidan och den mindre på södra, som figuren visar dem i förhållande till kanalerna?
- **Håverud:** källan säger inte vilken sida som ligger högst. Figuren har en sluss på den höga sidan och tre på den låga.
- **Shushtar:** antalet stående valv är valt. Är bilden av dagens ruin rättvisande nog?
- **Upano:** är det rätt att visa plattformarna utan hus, eller ser de då övergivna ut?
- **Spartel:** dagens utseende ritas. Var krönet och huset med redan 1864?
- **Lyab-i Hauz:** byggnaderna kring dammen är förenklade efter text utan foto.

## Valda bort
| Händelse eller plats | Skäl |
|---|---|
| Kungsvägen Susa–Sardes | det enda beskrivna utseendet är en senare romersk förbättring |
| Kallanai-dammen | den ursprungliga formen är okänd; britterna byggde om den på 1800-talet |
| Örlogsvarvet i English Harbour (1725) | byggnaderna från 1725 beskrivs inte; dagens byggnader är yngre |
| Hamnarna i Mahdia, Berenike, Adulis, Quanzhou | hamnens form beskrivs inte i de källor som öppnades |
| Aflaj i Oman | ingen särskiljande form beskriven |
| Hohokams kanaler | för lik den befintliga formen för bevattningskanaler |
| Budj Bims ålfällor | Gunditjmara-folkets kulturlandskap; vad som är lämpligt att avbilda behöver bedömas först |
| Kejsarkanalen, Trollhätte kanal | utseendet inte beskrivet, respektive Håverud valdes |
| Nurek, Bhakra, Atatürkdammen | en modern damm räcker (Grand Coulee) |
| Qhapaq Ñan, fyren på Faros | finns redan som figurer (`inca-road`, `lighthouse`) |

## Gick inte att öppna
Wikimedia och Wikipedia svarade ofta 429; sidorna hämtades om med pauser. Foton för Lyab-i Hauz, Grand Coulee och Lingqu gick inte att få. PubMed visade en kakvägg; sammanfattningen om Upano lästes via Europe PMC.

## Kontroll
`tests/figurer-utokning-8.test.mjs` mäter att figurerna är hela, står på marken och har högst 60 000 trianglar var, att skuggvinkeln stämmer med kartans och att not finns på alla fem språk.
