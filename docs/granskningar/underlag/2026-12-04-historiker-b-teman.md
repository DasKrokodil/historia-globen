# Historiker B: stickprov teman och riken (v6.6.2..HEAD), 2026-12-04

Metod: varje uppgift jämförd med öppnad källsida (WebFetch; Jesuit Relations vol. 10, Banks journal och Downings bok hämtades som text från archive.org/gutenberg.net.au och söktes). Inga filer i repot ändrade (tools/tackning.py skrev en rapportfil som jag raderade igen).

## Omfång och resultat
- Händelser granskade: 82 (Förintelsen 3, Oceanien 3, Sport 19, Klimat 12, Tidigmodern 9, Skolan åk 7-9 16, Asien 1800-talet 19 [bl.a. alla tre omgångarna]; boykotten 1933 och Europa 1800 ej tagna).
- Riken granskade: 14 (Lilla nogajhorden, Krimkhanatet, Första Toungoo, Lan Xang, Zand, Afsharider, Sur, Bijapur, Golconda, Gorkha, Konbaung, Adal, Makuria, Lydien) mot Wikipedia; Cliopatria-årtalen själva (start/slut i polygonerna) ej öppnade mot Cliopatria-datat (se Ej kontrollerat).
- Fun facts: 3 ändrade (djenne-magna-carta, ordens-vandring-potatis, ordens-vandring-kakao). Siffror räknade ur händelsernas årtal: stämmer alla tre.
- Totalt 99 uppgifter. Fel: 1. Fel per tio: 0,1.
- Alla granskade PR:er är från claude/-grenar (Claude Code). Codex/Copilot-PR:er (codex/...) ingick bara bland landskorten, som uppdraget lämnar utanför: Codex/Copilot: 0 granskade, tröskeln ej aktuell.

## Fel
1. kangxi-ordboken-1716 (data/handelser/1500-1799.json), viktigt. Texten säger "Omkring 40 procent av posterna var grafiska varianter". Källan (https://en.wikipedia.org/wiki/Kangxi_Dictionary) säger detta i ingressen men motsäger sig själv: brödtexten anger 47 035 särskilda tecken plus 1 995 varianter av totalt 49 030 (cirka 4 procent). Siffran 47 043 i texten står i ingressen; brödtextens 47 035 skiljer. Förslag: stryk 40-procentsuppgiften eller skriv "Källorna skiljer sig" i `note`; öppna en andra källa (till exempel en forskningsartikel) innan siffran visas.

## Förbättringar (ingen blockerare)
Viktigare:
- forsta-toungoo-riket (data/empires/index.json, mapNote): kartan visar "Första Toungooriket" 1502-1756, men Wikipedia (https://en.wikipedia.org/wiki/First_Toungoo_Empire) anger 1510-1599 (föll 19 dec 1599). Noten nämner inte Wikipedias spann utan säger bara "längre än den tid Wikipedia beskriver det som dominerande". Skillnaden är 157 år. Förslag: skriv ut "Källorna skiljer sig: Wikipedia 1510-1599, Cliopatria 1502-1756" (kartan efter 1599 motsvarar troligen Återupprättade Toungoo; ej kontrollerat mot Cliopatria).
- zanddynastin och afsharidernas-iran (mapNote): noten säger "Inledningen anger inga årtal för dynastin". Infoboxen anger 1751-1794 (Zand) respektive 1736-1796 (Afshar). Afsharkartan slutar 1756, 40 år före Wikipedias slut 1796, och börjar 1734, två år före. Förslag: ange infoboxens årtal och att kartan avviker.
- cricket-vid-cambay-1721 (1500-1799.json): årtalet 1721/1722 bygger på Wikipedia (https://en.wikipedia.org/wiki/History_of_cricket_in_India_to_1918) där 1721 är märkt "citation needed". Downings text (https://archive.org/details/acompendioushis00downgoog) bekräftar cricket vid Cambay/Chimnatu, "cirka 30 miles från Cambay", men jag hittade inget årtal i den öppnade texten. Förslag: skriv "omkring 1721 enligt Wikipedia" i note, eller hitta årtalet i Downing.
- berlinblockaden-1948 (1946-1979.json, two-sources): slutdatum 12 maj 1949. history.state.gov (https://history.state.gov/milestones/1945-1952/berlin-airlift) är internt oense: ingress 12 maj, brödtext 11 maj. Förslag: not "Källorna skiljer sig med en dag"; jämför med svenska Wikipedia innan two-sources behålls.
- le-chambon-sur-lignon-raddar-1941: texten "Hur många som räddades ... 800-1 000 judar". Wikipedia (https://en.wikipedia.org/wiki/Le_Chambon-sur-Lignon) säger "sheltered" (gav skydd), inte "räddades", och spannet går "upp till 5 000" inräknat dem som passerade vidare; 800-1 000 är "vanlig uppskattning" för judar. Mottagandet började enligt artikeln på 1930-talet; 1941 är det första barnhemmet (maj 1941). Förslag: "gav skydd åt uppskattningsvis 800-5 000, varav 800-1 000 judar är en vanlig siffra".
- tupaias-karta-over-stilla-havet: "Enligt Cook nämnde Tupaia nära 130 öar, och kartan visade 74". Wikipedia (https://en.wikipedia.org/wiki/Tupaia_(navigator)) säger "all 130 islands" och att han kunde namnge 74. Cooks egen formulering ("nära") och Rurutu-uppgiften är inte i Wikipedia; de ligger i källorna Potsdam och Cooks dagbok, som jag inte öppnat. Ej kontrollerat där.
- makassanernas-tripangfiske-vid-australiens-kust (1750~): Wikipedia (https://en.wikipedia.org/wiki/Makassan_contact_with_Australia) anger "mitten av 1700-talet", men också Macknight omkring 1720 (första belagda resa 1751), en sulawesisk historiker omkring 1640 och bergkonst från mitten av 1600-talet. Förslag: not "Källorna skiljer sig".
- kaitai-shinsho-1774: texten "Den skrevs av Sugita Genpaku". Wikipedia (https://en.wikipedia.org/wiki/Kaitai_Shinsho): översättningen gjordes mestadels av Maeno Ryotaku; förlagan är en holländsk översättning av Kulmus. Förslag: "Sugita Genpaku ledde översättningen; Maeno Ryotaku gjorde det mesta".
- samoier-driver-ut-tui-tonga: 1200- eller 1300-talet stöds av Wikipedia-artikeln om Tuʻi Tonga-riket (https://en.wikipedia.org/wiki/Tu%CA%BBi_Tonga_Empire, "13th or 14th centuries"), inte av Malietoa-artikeln, som saknar årtal. Källan clark-litster-2022-kap1 nämner bara Ella 1899 i referenslistan. Rätt belagd, men lägg källhänvisningen på rätt källa.
- barn-rider-pa-vagorna-vid-elmina: Wikipedia (https://en.wikipedia.org/wiki/History_of_surfing) bekräftar bara 1679 och att barn lär sig simma på brädor/vass; "flera hundra pojkar och flickor" och spannet till 1682 finns inte där. Barbot-texten (archive.org) gick inte att söka fram med OCR-söket. Ej kontrollerat för "flera hundra" och 1682.
- tupaia-gar-ombord-pa-endeavour-1769, torkan-i-vastra-sahel-1700-talet: stöds, men Sahel-uppgiften bygger på ett Copernicus-preprint som inte antogs för publicering (https://cp.copernicus.org/preprints/cp-2014-125/). Texten säger "ogranskad studie", bra; behåll.

Mindre:
- sumo-vid-hovet-642: engelska Wikipedia säger "Korean legation" (koreansk delegation), inte Paekche. Paekche-uppgiften måste komma från japanska Wikipedia (ej öppnad av mig). Ej kontrollerat.
- wendat-spelar-lacrosse-1637: engelska Wikipedia säger 1637, men Jesuit Relations vol. 10 (https://archive.org/details/jesuitrelationsa10jesuuoft) daterar Brébeufs text Ihonatiria 16 juli 1636 och beskriver crosse som bot för sjuka; händelsen följer primärkällan (1636/1637). Stämmer. Förslag: note om att Wikipedia anger 1637.
- barnbidrag, kalla kriget m.fl.: ok. allmant-barnbidrag-1948: texten stämmer; sv Wikipedia bekräftar 260 kr och 1937.
- peak-xv-ar-varldens-hogsta-berg: "29 000 fot" finns hos Radhanath Sikdar-artikeln, som också säger att Waugh lade till två fot före tillkännagivandet (mars 1856); 1865 (RGS) bekräftad i Mount Everest-artikeln. Förslag: nämn att den publicerade höjden var 29 002 fot (Wikipedia: "arbitrary two feet", märkt "citation needed").
- lagny: "en av de populäraste turneringsplatserna" stöds av Lagny-artikeln, inte av Tournament-artikeln; "3 000 riddare" är "evidence", texten säger "enligt källorna". ok.
- leptis-magna-cirkus (two-sources): 162, ca 450 m (Livius), konstruktionsfas 161-162 (Flohr). "Bäst bevarade" står i Roman circus-listan, men tabellposten säger bara att delar syns. Ok, mjuka upp ("räknas till").
- durand-cup, royal-thomian, kinesiska och indiska uppslagsverk: stämmer. Royal-Thomian "15-17 juli 1879, Galle Face Green" bekräftad i Galle Face Green-artikeln; Battle of the Blues-artikeln anger inte månad.
- kimpa-vita, pedro-paez, bencao gangmu, donguibogam, kabuki 1629: stämmer.

## Kontrollerat och stämmer (urval, kort)
Aktion T4 (275 000-300 000, över 5 000 barn, aug 1941), folkmordskonventionen (9 dec 1948, i kraft 12 jan 1951, 154 parter sept 2026), Niutao (1400-tal, Taga A Kaupapa), Cricket i Guildford (27 jan 1598), Virginia Tacci (15 aug 1581, palio alla lunga bekräftad i italienska Wikipedia), Banks 29 maj 1769 (dagboken, 10-12 tahitier), Oda Nobunaga 1578, Golfreglerna 1744 (13 artiklar bekräftas av NLS, ej av de angivna källorna), alla 12 klimathändelser (Irland 13-20 %, Doji bara 11 mn, Grande Seca, Indien 1876-78, Kenya 1898-99, Värmeböljan 2003 med 14 802 i Frankrike, Kapstaden 14-29 %, Kalifornien 102 mn träd, Pakistan 1 739), skolans 16 händelser (ATP 115-114, 14 maj 1959, åttatimmarsdagen, föräldraförsäkringen 180 dagar/60 %, INF 8 dec 1987, Vita bussarna 7 795 + 7 550 = 15 345), Asien 1800-talet (Great Trigonometrical Survey 10 apr 1802, Great Wave, Truyen Kieu, Javamannen, Schliemann, Assurbanipal 1849, Mouhot 22 jan-12 feb 1860, orakelben 1899, Janssen 1868, Donghak 25 maj 1860, Przewalski 1878/1881, Nain Singh 10 jan 1866, Bibi-Heybat 1846, Singaporefordraget 6 feb 1819, 67 Asia 17 apr 1861, Afghanistans frimärken, tobaksprotesten).
Riken: Nogaj 1557 (Cliopatria 1564), Krim 1441-1783, Lan Xang 1353-1707 (not: Champasak 1713), Sur 1538/1540-1556, Bijapur 1490/1518-1686, Golconda 1518-1687, Gorkha 1559 (Wikipedia-infobox 1768), Konbaung 1752-1885 (kartan 1741-1819, avvikelsen står i noten), Adal 1415-1577 (Sabr ad-Din III), Makuria, Lydien (-699 = 700 f.Kr. och -545 = 546 f.Kr. rätt astronomiskt räknade).
Fun facts: Potatisen tämjd -7999..-4999 till Columbus 1492 = 6 491 år ("mer än 6 000" stämmer); kakao -1899..-1499 till 1519 = 3 018 år ("drygt 3 000" stämmer); Djenné 1200-1330 vs Magna Carta 1215 stämmer. Taino batata = sötpotatis och 7 000-10 000 år bekräftat i Potato; kakaw(a) nahuatl-eller-mixe-zoque omstritt bekräftat i Cocoa bean.

## Ej kontrollerat
- Cliopatria-gränsernas start- och slutår (polygonerna, "Cliopatria har X") mot Cliopatria-datat självt; endast mot index.json och Wikipedia.
- Källor som inte gick att öppna: BBC Sporting Nation (golf; WebFetch blockerad), Clark & Litster kap. 1 (inget om Samoakriget utöver Ella 1899), Eckstein & Schwarz 2019 och Cooks dagbok för Tupaia, japanska Wikipedia (sumo 642), Barbot (Elmina).
- Hela landskortsmängden (Codex/Copilot-PR:er) ingår inte.
- Boykotten av judiska affärer 1933 och Europa 1800 ej stickprovade.

## Luckor (saknas)
(Byggt på python3 tools/tackning.py körd 2026-12-04, 2 430 händelser; inte på minnet. Luckor blockerar inte.)
- Sport efter 1872: 1900-talet 8 händelser totalt (Afrika 0) och 2000-talet 3; sporttemat täcker 1-1872 men inte modern idrott.
- Tidigmodern tid (1501-1799): natur Europa/Asien/Amerika/Oceanien 0, vetenskap Afrika 0, upptäckter Amerika 0, kultur Oceanien 0.
- 1800-talet: vetenskap Afrika 0, religion Europa 0, upptäckter Europa 0.
- 2000-talet: vetenskap 2 händelser, upptäckter 1, natur 4, religion 2; Oceanien kultur 0.
- Medeltid och antiken: Oceanien tom i vetenskap och ekonomi; krig Amerika och Oceanien 0 i antiken.
- Förhistoria: kategorin krig 0 i alla världsdelar (kan vara avsiktligt).
- Världsdelsbalans per sekel: 1300- och 1400-talen har bara 8 respektive 7 asiatiska händelser mot 38 och 27 europeiska.
