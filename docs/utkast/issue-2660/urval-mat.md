# Mat och grödor som sprids: förslag på urval och källplan (#2660, del av #464)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i data/, och filen läses inte av appen. Gjord av Claude Code 2026-12-11.

## Kort sammanfattning

- **30 kandidater** för sju grödor (ris, majs, potatis, kaffe, te, kakao och vin) från **fem världsdelar**, med ett förslag på **första batchen om 20**. Sju av kandidaterna finns redan som händelser, och fem av dem ingår i batch 1.
- Per gröda finns först **var och när den tämjdes** och sedan **de viktigaste stegen i spridningen**. Varje steg är en händelse med plats och ungefärlig tid (EDTF med `~` och `?`, "cirka" i texten).
- **Arkeobotanisk forskning** är huvudkällan där den finns öppet. Jag öppnade sju artiklar med CC BY i PubMed Central (PMC) och tre med NC-licens som bara används för kontroll (beslut 2026-10-29). Historiska spridningssteg efter 1500 bygger på engelska Wikipedia, som är sekundärkälla.
- **Wikidata har nästan aldrig årtal för de här händelserna.** Posterna ger id och ofta koordinat, men årtalet kommer från artikeln eller Wikipedia. Det står i varje rad var årtalet kommer ifrån.
- **Linjerna** (från var till var) står i ett eget avsnitt. De väntar på flödesmotorn (#2604). Tills den finns visas varje steg som en vanlig punkt.
- **Där källorna skiljer sig** står det öppet. Exempel: de Clieu och kaffet på Martinique (1720 eller 1726), vinet i Kapstaden (1659 eller "1680-talet") och kakaogården i Ghana (Wikidata anger fel ort).

## Hur tabellen ska läsas

- **År** står som astronomiskt år (0 = 1 f.Kr.). BP (före 1950) är omräknat: 9000 BP = 7050 f.Kr. = −7049.
- **År enligt Wikidata:** "saknas" betyder att Wikidata-posten inte har något tidsvärde för händelsen. Då står den källa jag läste årtalet i, och ett förslag på `edtf`.
- **Prec.** är Wikidatas precision (9 år, 8 årtionde, 7 århundrade). "–" när Wikidata saknar årtal.
- **Koordinat** kommer från den källa som anges i fotnoten under tabellen. "region" betyder att källan bara anger ett land eller en region, och att `locationPrecision` ska sättas därefter.
- **Kategori:** tämjning blir `manniskan`, spridning och handel blir `ekonomi`. Det är så de befintliga händelserna är satta (till exempel `potatisen-tams` = manniskan, `forsta-teodlingen-pa-ceylon-1867` = ekonomi).
- **Händelser före 3000 f.Kr.** ligger före tidslinjens början. De får ingå i temat och nås från temats lista (beslut #398, punkt 5).

## Kandidaterna (30)

| Nr | Namn | Wikidata | År enligt Wikidata | Prec. | Koordinat [lon, lat] | Världsdel | Status | Batch 1 |
|---:|---|---|---|---|---|---|---|:-:|
| 1 | **Ris** börjar tämjas vid Huxi (Shangshankulturen), nedre Yangtze | – | saknas; Sci Rep 2016 [a]: 9000–8400 BP → `-7049~/-6449~` | – | [120.0179, 28.8745] [a] | Asien | ny | ✓ |
| 2 | Ris i Kuahuqiao | – | händelse: `-5650~/-5050~` | – | – | Asien | **finns** (`kuahuqiao-oversvammas`, klimat). Handlar om översvämning; [a] ger riset 8000–7700 BP. | |
| 3 | Riset fortsätter förändras i Tianluoshan (Hemudukulturen) | Q948642 (Hemudukulturen) | saknas; [a]: Tianluoshan 7000–6500 BP → `-5049~/-4549~`. [Hemudu culture](https://en.wikipedia.org/wiki/Hemudu_culture): kulturen 5500–3300 f.Kr. | – | [121.3444, 29.9642] (Hemudu, Wikidata) | Asien | ny | ✓ |
| 4 | Risodlingen når Japan | – | händelse: `-0999?/-0299?` | – | – | Asien | **finns** (`risodlingen-nar-japan`) | ✓ |
| 5 | Ris i ritualer på Guam | – | händelse: `-1550~/-1150~` | – | – | Oceanien | **finns** (`ris-vid-ritidian`) | ✓ |
| 6 | Afrikanskt ris i Nigers inlandsdelta | – | händelse: `-0999~` | – | – | Afrika | **finns** (`afrikanskt-ris-odlas-i-nigerdeltat`). En egen tämjning, inte spridning från Asien. | |
| 7 | **Majs** tämjs i Balsasdalen | – | händelse: `-6999~/-6699~` | – | – | Amerika | **finns** (`majsen-tams-i-balsasdalen`) | ✓ |
| 8 | Majs når Perus kust (Paredones och Huaca Prieta) | Q1632701 (Huaca Prieta) | saknas; eLife 2023 [b]: tämjd senast cirka 6700 BP, fynd 6700–5000 BP → `-4749~/-3049~`. [Huaca Prieta](https://en.wikipedia.org/wiki/Huaca_Prieta): "så tidigt som 4700 f.Kr." | – | [−79.307, −7.924] (Wikidata) | Amerika | ny | ✓ |
| 9 | Majs blir en del av kosten på Gran Canaria | Q11974 (Las Palmas) | saknas; AJBA 2025 [c, NC]: 1500- till 1700-talet → `1501~/1800~` | – | [−15.431, 28.127] (Wikidata, region) | Afrika (Kanarieöarna, räknas inte i balansen) | ny | |
| 10 | **Potatis** tämjs i Anderna | – | händelse: `-7999~/-4999~` | – | – | Amerika | **finns** (`potatisen-tams`) | ✓ |
| 11 | De äldsta potatisknölarna, Ancón | Q2749045 (Ancóns distrikt) | saknas; [History of the potato](https://en.wikipedia.org/wiki/History_of_the_potato): 2500 f.Kr. → `-2499~` | – | [−77.175, −11.775] (Wikidata, distrikt) | Amerika | ny | |
| 12 | Potatis skeppas från Gran Canaria till Antwerpen | Q12892 (Antwerpen) | saknas; History of the potato: kvitto daterat 28 november 1567 → `1567-11-28` | – | [4.400, 51.221] (Wikidata) | Europa | ny | ✓ |
| 13 | Fredrik den store påbjuder potatisodling (Kartoffelbefehl) | Q1458632 | saknas; [Potato Edict](https://en.wikipedia.org/wiki/Potato_Edict): 24 mars 1756 → `1756-03-24` | – | [17.033, 51.117] (provinsen Schlesien, Wikidata, region) | Europa | ny | |
| 14 | Parmentier och potatisen i Paris | Q360312 (Parmentier) | saknas; [Parmentier](https://en.wikipedia.org/wiki/Antoine-Augustin_Parmentier): läkarfakulteten förklarar potatis ätlig 1772. **Sidan säger också 1771** om tävlingen. → `1771/1772` | – | [2.352, 48.857] (Paris, Wikidata) | Europa | ny | |
| 15 | **Kaffe** dricks av sufier i Jemen | Q2635744 (kaffets historia) | saknas; [History of coffee](https://en.wikipedia.org/wiki/History_of_coffee): "på 1400-talet" → `1401~/1500~` | – | [48, 15.5] (Jemen, Wikidata, region) | Asien | ny | ✓ |
| 16 | Kaffe förbjuds i Mecka | Q5806 (Mecka) | saknas; History of coffee: 1511, upphävt 1524 → `1511` | – | [39.826, 21.423] (Wikidata) | Asien | ny | |
| 17 | Kaffebuskar från Mocha till Amsterdam | Q1576733 (Hortus Botanicus) | saknas; History of coffee: 1616. **Wikidata: trädgården grundad 1638 (P571, prec. 9).** | 9 (gäller trädgården) | [4.908, 52.367] (Wikidata) | Europa | ny | |
| 18 | Kaffe odlas på Java | Q3630 (Jakarta) | saknas; History of coffee: infört i slutet av 1600-talet, "Javakaffe" till Europa 1719 → `1675?/1719` | – | [106.827, −6.175] (Wikidata, region) | Asien | ny | ✓ |
| 19 | De Clieu för kaffeplantor till Martinique | Q1488844 (de Clieu) | saknas; [Gabriel de Clieu](https://en.wikipedia.org/wiki/Gabriel_de_Clieu) och History of coffee: 1720. **Goube (1815), citerad i History of coffee: 1726.** → `1720?` | – | [−61.015, 14.65] (Wikidata) | Amerika | ny | ✓ |
| 20 | Palheta för kaffe från Franska Guyana till Brasilien | Q2635744 | saknas; History of coffee: "cirka 1727" → `1727~` | – | [−53, −14] (Brasilien, Wikidata, region) | Amerika | ny | |
| 21 | **Te** i Han Yanglings gravanläggning, Xi'an | Q1350906 | saknas; Sci Rep 2016 [d]: cirka 2100 år sedan, västra Handynastin (207 f.Kr.–9 e.Kr.) → `-0206/0009` | – | [108.941, 34.444] (Wikidata och [d]) | Asien | ny | ✓ |
| 22 | Te i Gurgyamgravfältet, Ngari i västra Tibet | – | saknas; [d]: cirka 200 e.Kr. (1800 BP) → `0200~` | – | [80.6412, 31.1292] [d] | Asien | ny | ✓ |
| 23 | Eisai för tefrön från Kina till Japan | Q366128 (Eisai) | saknas; [Eisai](https://en.wikipedia.org/wiki/Eisai) och [History of tea](https://en.wikipedia.org/wiki/History_of_tea): 1191, fröna till Kyoto → `1191` | – | [135.768, 35.012] (Kyoto, Wikidata) | Asien | ny | ✓ |
| 24 | **Kakao** i Santa Ana–La Florida (Mayo-Chinchipe) | Q25247942 | saknas för platsen. Mayo-Chinchipe (Q58216521): P580 −5499, P582 −1799 (kulturen, inte kakaon). [Santa Ana](https://en.wikipedia.org/wiki/Santa_Ana_(La_Florida)): 3500 f.Kr.; [History of chocolate](https://en.wikipedia.org/wiki/History_of_chocolate): "cirka 3300 f.Kr."; Sci Rep 2024 [e]: "5000 år" → `-3499~/-3299~` | 7 (kulturen) | [−79.132, −4.640] (Wikidata) | Amerika | ny | ✓ |
| 25 | Kakao odlas och dricks hos mokaya | – | händelse: `-1899~/-1499~` | – | – | Amerika | **finns** (`kakao-hos-mokaya`) | ✓ |
| 26 | Kakao från Brasilien till São Tomé | Q233124 (São Tomé) | saknas; History of chocolate: 1824 → `1824` | – | [6.61, 0.22] (Wikidata) | Afrika | ny | |
| 27 | Tetteh Quarshie planterar kakao i Akuapim-Mampong | Q16733489 (kakaogården) | saknas för 1879 (P571 2007 gäller museet). [Tetteh Quarshie](https://en.wikipedia.org/wiki/Tetteh_Quarshie): 1879, fröna från Fernando Po (Bioko) → `1879`. **Wikidata P276 = Cape Coast, Wikipedia = Akuapim-Mampong.** | 9 (museet) | [−0.017, 6.2] (Akuapim-Mampong Q4701922) | Afrika | ny | ✓ |
| 28 | **Vin** i Gadachrili Gora, södra Kaukasus | Q108081844 | saknas; PNAS 2017 [f, NC]: cirka 6000–5800 f.Kr. → `-5999~/-5799~`. [Gadachrili Gora](https://en.wikipedia.org/wiki/Gadachrili_Gora): "över 8000 år" | – | [44.82, 41.49] (Wikipedia, infobox; Wikidata saknar koordinat) | Asien (Kaukasus) | ny | ✓ |
| 29 | Det första vinet i Kapkolonin | Q590259 (Company's Garden) | saknas; [History of South African wine](https://en.wikipedia.org/wiki/History_of_South_African_wine): 1659. **[History of wine](https://en.wikipedia.org/wiki/History_of_wine): "1680-talet".** → `1659` | – | [18.417, −33.928] (Wikidata) | Afrika | ny | ✓ |
| 30 | Vinrankor till Australien med Första flottan | Q3130 (Sydney) | saknas; History of wine: 1788, sticklingar från Sydafrika, de första planteringarna misslyckades → `1788` | – | [151.21, −33.868] (Wikidata) | Oceanien | ny | ✓ |

**Källor i tabellen (öppnade 2026-12-11):**

- [a] Zheng m.fl. 2016, *Rice Domestication Revealed by Reduced Shattering of Archaeological rice from the Lower Yangtze valley*, Scientific Reports, doi:10.1038/srep28136, PMC4914946. **CC BY 4.0.**
- [b] Vallebueno-Estrada m.fl. 2023, *Domestication and lowland adaptation of coastal preceramic maize from Paredones, Peru*, eLife, doi:10.7554/eLife.83149, PMC10112886. **CC BY 4.0.**
- [c] Santana m.fl. 2025, *Food Globalization in the Early Modern Period: Isotopic Evidence of Maize Introduction … Gran Canaria* (2025), Am. J. Biol. Anthropol., doi:10.1002/ajpa.70027, PMC12118451. **CC BY-NC 4.0, bara för kontroll.**
- [d] Lu m.fl. 2016, *Earliest tea as evidence for one branch of the Silk Road across the Tibetan Plateau*, Scientific Reports, doi:10.1038/srep18955, PMC4704058. **CC BY 4.0.** Koordinaterna för båda platserna står i artikeln.
- [e] Lanaud m.fl. 2024, *A revisited history of cacao domestication in pre-Columbian times revealed by archaeogenomic approaches*, Scientific Reports, doi:10.1038/s41598-024-53010-6, PMC10920634. **CC BY 4.0.**
- [f] McGovern m.fl. 2017, *Early Neolithic wine of Georgia in the South Caucasus*, PNAS, doi:10.1073/pnas.1714728114, PMC5715782. **CC BY-NC-ND 4.0, bara för kontroll.**
- Wikidata (`Special:EntityData/<Q>.json`, **CC0**) för alla Q-id i tabellen. Engelska Wikipedia (**CC BY-SA**, länkad, ingen text kopieras) för de sidor som länkas i tabellen.

## Batch 1 (20)

Nr 1, 3, 4, 5, 7, 8, 10, 12, 15, 18, 19, 21, 22, 23, 24, 25, 27, 28, 29 och 30. Det är 15 nya och 5 befintliga. Varje gröda får sin tämjning och minst två spridningssteg, utom potatisen som får ett.

| Världsdel | Batch 1 | Alla 30 |
|---|---:|---:|
| Asien | 9 | 11 |
| Amerika | 6 | 8 |
| Europa | 1 | 4 |
| Afrika | 2 | 5 (4 utan Kanarieöarna) |
| Oceanien | 2 | 2 |

| Gröda | Tämjning | Spridning i batch 1 |
|---|---|---|
| Ris | 1, 3 | 4, 5 |
| Majs | 7 | 8 |
| Potatis | 10 | 12 |
| Kaffe | (saknar datering, se nedan) | 15, 18, 19 |
| Te | 21 (äldsta fysiska fyndet, inte tämjningen) | 22, 23 |
| Kakao | 24 | 25, 27 |
| Vin | 28 | 29, 30 |

Europa är medvetet lågt i batch 1. Nr 13, 14 och 17 kan tas i batch 2.

## Linjer för flödesmotorn (#2604)

Följande par kan bli linjer när flödesmotorn finns. Startpunkten är alltid en händelse i tabellen, så linjen bygger på två källkontrollerade punkter och inte på en egen ritad väg. Vägen mellan punkterna är okänd och ska ritas som en rak eller bågformad linje, inte som en rutt.

| Gröda | Från | Till | Kommentar |
|---|---|---|---|
| Ris | 1 Huxi | 3 Tianluoshan | Samma region. Kanske för kort för en linje. |
| Ris | 3 Tianluoshan | 4 Japan | Vägen över Korea eller direkt är inte belagd i öppnade källor. |
| Ris | 3 Tianluoshan | 5 Guam | Ursprunget för riset på Guam står inte i de öppnade källorna. **Bör vänta.** |
| Majs | 7 Balsas | 8 Huaca Prieta | [b] stöder en snabb väg längs låglandet. |
| Majs | 8 eller 7 | 9 Gran Canaria | Bara som en del av det columbianska utbytet. |
| Potatis | 10 Anderna | 12 Gran Canaria → Antwerpen | Kvittot gäller sträckan Las Palmas–Antwerpen, inte Anderna–Kanarieöarna. |
| Potatis | 12 Antwerpen | 13 Schlesien, 14 Paris | Svaga linjer: källan säger inte att potatisen kom just den vägen. |
| Kaffe | 15 Jemen | 16 Mecka, 17 Amsterdam, 18 Java | Mocha som hamn nämns i History of coffee. |
| Kaffe | 17 Amsterdam (via Paris) | 19 Martinique | De Clieus plantor kom från Paris enligt Wikipedia. |
| Kaffe | 19 Martinique (via Franska Guyana) | 20 Brasilien | Källan säger Franska Guyana, inte Martinique. |
| Te | 21 Xi'an | 22 Ngari | [d] tolkar fyndet som en gren av Sidenvägen. |
| Te | Kina | 23 Kyoto | Eisai kom från Kina; startort anges inte. |
| Kakao | 24 Santa Ana | 25 Mokaya | History of chocolate: kakaon fördes "snart" till Mesoamerika. |
| Kakao | Brasilien | 26 São Tomé | |
| Kakao | Bioko | 27 Akuapim-Mampong | Bioko saknar egen händelse; en punkt behövs eller linjen börjar vid São Tomé. |
| Vin | 28 Gadachrili | (Areni, `vinkallaren-i-areni-1`) | Samma region. |
| Vin | Europa | 29 Kapstaden | Sticklingar från Rheingau 1654 och flera länder 1655. |
| Vin | 29 Kapstaden | 30 Sydney | History of wine: sticklingarna kom från Sydafrika. |

## Där källorna skiljer sig eller är svaga

- **Kaffe på Martinique:** 1720 enligt Wikipedia och Lacour; 1726 enligt Goube (1815). Skrivs öppet i noten, `review` högst `source-checked`.
- **Kaffe till Amsterdam 1616:** Wikipedia säger att buskarna fick plats i Hortus Botanicus, men Wikidata anger att trädgården grundades 1638. Antingen kom plantorna till en annan trädgård först eller så stämmer inte uppgiften. Raden ska vänta på en andra källa.
- **Vin i Kapkolonin:** 1659 (History of South African wine) mot "1680-talet" (History of wine). Det kan vara två olika saker (första vinet mot en verksamhet för fartygen). Skrivs öppet.
- **Tetteh Quarshies kakaogård:** Wikidata (Q16733489) anger Cape Coast som plats, Wikipedia anger Akuapim-Mampong. Wikipedia-sidan ger också att andra har hävdat att någon annan införde kakaon. Båda sakerna ska stå i noten. Wikidata-felet kan rättas av någon med konto, inte av agenten.
- **Kakao i Ecuador:** 3500 f.Kr. (Santa Ana-sidan), cirka 3300 f.Kr. (History of chocolate) och "5000 år" i [e]. Förslaget är spannet `-3499~/-3299~` med "cirka" i texten.
- **Parmentier:** samma Wikipedia-sida anger både 1771 och 1772 för tävlingen. Förslaget är spannet `1771/1772`.
- **Te i Xi'an:** artikeln säger "2100 år sedan" och "västra Handynastin". Spannet blir hela dynastin, vilket är brett. Det är ärligare än ett påhittat årtal.
- **Tidigaste majs i Peru:** eLife-artikeln och Huaca Prieta-sidan stämmer överens (cirka 4700 f.Kr.), men de bygger delvis på samma forskargrupp. Det räknas inte som två oberoende källor.
- **Riset:** var och när riset tämjdes är omstritt. [a] beskriver en lång process (9000 till 4300 BP). En PNAS-artikel 2017 (PMC5488950, licens inte angiven i PMC, bara kontroll) placerar början i Shangshan vid holocens början. Texten ska säga "riset började förändras" och inte "riset tämjdes år X".
- **Kaffets tämjning** har ingen datering i någon öppnad källa. Scalabrin m.fl. 2020 (Sci Rep, PMC7069947, CC BY 4.0) visar att arten kommer från Östafrika och att mångfalden minskar mot Arabiska halvön, men ger inget årtal. Därför börjar kaffet i Jemen (nr 15). Etiopien kan nämnas i texten men får ingen egen händelse med årtal.
- **History of coffee** har en kommentar i källtexten om att avsnittet om Kenya 1893 följer en enda källa. Kenya tas därför inte med.

## Reserver (källa öppnad men inte tagna med, eller utan plats eller år)

- Vin i Hajji Firuz Tepe, Iran (Q933857, Wikipedia: 5400–5000 f.Kr.). Bra kandidat för batch 2.
- Kakao till spanska hovet (History of chocolate: 1544, med Q'eqchi'-adelsmän). Källan anger inte orten.
- Robert Fortune för teplantor från Kina till Indien 1848 (Q200666). Målet i Indien anges inte på sidan.
- Majs i New Mexico och Arizona för cirka 4100 år sedan (Maize-sidan). Ingen plats som går att sätta.
- Lu Yus Teklassikern 760–762 (Q259153). Ingen plats i den öppnade källan.
- Tetypernas uppdelning i Yunnan för cirka 2770 år sedan (Meegahakumbura m.fl. 2017, Frontiers in Plant Science, PMC5788969, CC BY 4.0). Ett genetiskt resultat, inte en händelse med plats.
- Majsens snabba spridning till Kina och Korea (BMC Plant Biology 2025, PMC12764023, CC BY-NC-ND). Inget årtal.
- Utan öppnad källa i den här körningen (inget år): ris till Amerika (Carolina Gold, Q104551396, har inget årtal), potatis i Kina, kaffe i Indien (Baba Budan), te i Kenya.
- Befintliga händelser som också kan ingå i temat: `ris-i-lahuradewa`, `champaris-sprids-i-kina`, `jiahu-jast-dryck`, `vinkallaren-i-areni-1`, `la-isabela-columbianska-utbytet`, `stora-svalten-pa-irland`, `forsta-teodlingen-pa-ceylon-1867`, `nya-grodor-hos-hohokam`, `odlade-vaxter-i-coxcatlangrottan`.

## Källplan för bygget

1. Forskningsartikeln (CC BY) som första källa där den finns: nr 1, 3, 8, 21, 22, 24. NC-artiklarna ([c], [f]) används bara för att kontrollera årtal och plats, och ingen text eller data kopieras.
2. Wikidata för id och koordinat, engelska Wikipedia som andra källa för spridningen efter 1500. Wikipedia räknas inte som oberoende av Wikidata när Wikidatas värde kommer därifrån (beslut 2026-12-07). Högst `source-checked`.
3. `History of the potato`, `History of chocolate` och `Huaca Prieta` finns redan i `data/sources.json` och återanvänds.
4. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request och ändrar aldrig fakta.

## Begränsningar

- Wikidatas sök-API och Wikipedias API gav 429 hela körningen. Posterna hämtades en och en via `Special:EntityData` och `Special:ItemByTitle`, och Wikipedia-sidorna via `index.php?action=raw`.
- Europe PMC svarade inte (503). Artiklarna söktes och lästes via NCBI:s E-utilities (PMC).
- Ingen sida för Shangshan- eller Tianluoshan-platserna hittades på engelska Wikipedia. Koordinaten för nr 3 är därför Hemudus, inte Tianluoshans.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (20 rader) som den står?** *Rekommendation:* ja. Den har alla sju grödor, fem världsdelar och bara en ny europeisk rad.
2. **Ska händelser som bara bygger på Wikipedia (spridningen efter 1500) få ingå, eller bara de med forskningsartikel?** *Rekommendation:* ja, de får ingå med högst `source-checked`. Arkeobotanik finns sällan för spridning i historisk tid, och utan dem blir kaffet och kakaon nästan tomma.
3. **Ska spridningen visas som punkter nu, eller vänta tills flödesmotorn (#2604) kan rita linjerna?** *Rekommendation:* bygg punkterna nu i temat, och lägg linjerna i en egen pull request när #2604 är klar. Punkterna fungerar redan som tema.
4. **Rader där källorna skiljer sig (nr 17, 19, 27, 29):** ska de vänta på en andra källa? *Rekommendation:* nr 17 väntar (Wikidata säger emot direkt). Nr 19, 27 och 29 byggs med oenigheten öppet i noten.

**Rekommendation till DasKrokodil:** Godkänn batch 1 med de 15 nya och 5 befintliga händelserna, och låt linjerna vänta på flödesmotorn (#2604).
