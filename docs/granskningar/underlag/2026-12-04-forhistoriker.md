# Förhistoriker: granskning före release (HEAD mot v6.6.2), 2026-12-04

Read-only. Källor öppnade med WebFetch/WebSearch 2026-12-04. Filen är `data/handelser/fkr.json` om inget annat anges. Id-listorna är ur ev_new_pr.txt (#2568: 8, #2565: 9 händelser).

## Siffror

| Granskade uppgifter | Fel | Fel per tio | Tröskel (>1 per tio) |
|---|---|---|---|
| 31 (17 ur #2568/#2565, Simmarnas grotta, Khafajah, Shulgi, Bonneville, Porc-Epic, 9 ändrade äldre) | 4 (2 egentliga, 2 triviala årsavvikelser) | 1,3 (0,6 utan de triviala) | Över med de triviala, under utan. Mönstret: BP/cal BP omräknat utan att kalibrering sägs, och spann som inte följer den öppnade källan. |

## Fel

| id | problem | bevis | förslag |
|---|---|---|---|
| murarna-kring-chengtoushan | `start` -4350 och `end` -2850 är 1950 − 6300 respektive 1950 − 4800. 4800 ± 20 BP är ett okalibrerat kol-14-värde (prov ur murens stampade jord) som behandlats som kalenderår; kalibrerat blir det flera hundra år äldre. Spannet är dessutom bygget av fasgränser (Daxi 6,3 ka till ett Qujialing-prov), inte murens byggår. Wikipedia: mur och vallgrav "omkring 4000 f.Kr.". PMC13660921 nämner varken vallgrav, risfält eller tegel, bara muren i en provtabell. | PMC13660921 (Table 1, "Calibrated age" men värdena ser okalibrerade ut) och en.wikipedia Chengtoushan (öppnade) | Spann kring 4000 f.Kr. enligt Wikipedia (murens bygge) eller öppet slutår; `note` om okalibrerat prov. Risfält och tegel kräver egen källa (Wikipedia stöder dem). |
| akerbruk-i-jeitun | Spannet -5999 till -5399 (6000–5400 f.Kr.) står inte i någon källa i `sources`. En.wikipedia Jeitun: bebott "omkring 7200–4500 f.Kr.", kalibrering sägs inte. Harris 1997 (doi 10.5334/ai.0109) gick inte att öppna (Anubis-spärr); enligt en sökträff fanns inga kol-14-dateringar då. Harris & Gosden (inte i `sources`, bara sökträff) ger "först bebott cirka 6000 cal f.Kr., kanske bara några sekel". Källorna skiljer sig och det står inte i uppgiften. Dessutom: "fåren och getterna var tämjda" är för säkert; Wikipedia: getter kan ha tämjts lokalt. | en.wikipedia Jeitun (öppnad), sökträff om Harris | Lägg Harris & Gosden i `sources`, `note` "Källorna skiljer sig" (7200–4500 mot 6000 cal f.Kr.), mjuka upp om getterna. |
| obsidian-i-porc-epicgrottan | Efter #2775 är bara slutet rättat (`end` -35050 = 1950 − 37 000). `start` är kvar på -48049 (1951 − 50 000); 1950-regeln ger -48050. Notens "käke daterad till cirka 50 000 år" står inte i Wikipedia eller Rosso 2017 (jag öppnade båda); en sökträff pekar på ett Springer-kapitel (978-3-031-20290-2_31, gammaspektrometri) som inte finns i `sources`. Wikipedia anger inga åldrar alls; Rosso ger 41 084–37 049 cal BP och ">43 200" okalibrerat. | PMC5443497 och en.wikipedia Porc-Epic Cave (öppnade) | `start` -48050 och `edtf`; lägg Springer-källan i `sources` eller stryk käkdateringen; nämn att Wikipedias obsidian-hydrering 61–77 ka anses opålitlig (Rosso). (Trivial: 1 år.) |
| hirs-i-krounovka | `end` -3349 (3350 f.Kr.) stämmer med ingen källa: Wikipedia Foxtail millet "3620–3370 f.Kr." (ger -3619/-3369), Kuzmin 2013 "4700–4600 BP (3600–3400 cal f.Kr.)". Dessutom skiljer sig ru.wikipedia (Historia Primorskogo kraja): äldsta odlingen i Kroounovka-1 "2900–2700 f.Kr." (28:e–27:e århundradet). Kuzmin-sidans abstract nämner inte Krounovka 1 (hela PDF:en ej öppnad). (Trivial: 20 år, men oenigheten är 700 år.) | en.wikipedia Foxtail millet, journals.uni-lj.si 40.1, ru.wikipedia (öppnade) | `end` -3369; `note` "Källorna skiljer sig" (3600–3400 mot 2900–2700 f.Kr.); nämn att ru-wiki bara kallar det äldst i Primorje. |

## Förbättring

| id | problem och bevis | förslag |
|---|---|---|
| sjigiridolen | `start`=`end`=-9599 (9600 f.Kr.) är Heidelberg-dateringen 2015 (11 600 år före nutid) enligt ru.wikipedia. Samma sida kallar 2021 års studie ("cirka 12 100 år", ~10 150 f.Kr.) "aktuell", och en.wikipedia ger "cirka 10 000 år" (9 500 / 11 500 / 12 000 i olika studier, kalibrering ej angiven). Källorna skiljer sig men det står inte, och exakt år visas i stället för spann. Wikidata (wd-shigir-idol) ej öppnad. | Spann (till exempel 10 150–9 600 f.Kr.) och `note`. |
| simmarnas-grotta | Spannet -6599 till -3499 stämmer med Lucarini et al. (öppnad: "Gilf B 6600–4400 cal BC, Gilf C 4400–3500 cal BC", stilfaser, inte direkt mätning). Men en.wikipedia säger "as early as 8000 BC" och en.wikipedia History of sport "cirka 10 000 f.Kr." för Wadi Sura: källorna skiljer sig. `note` saknas. Texten ("cirka 6600–3500") är rätt hedgad. | `note` om oenigheten och att dateringen vilar på stil, inte metod. |
| valfangst-vid-ulsan | `start`/`end` -3550/-2750 = 1950 − 5500 och 1950 − 4700 BP, men de siffrorna gäller valbenen i skalhögarna. Hällristningarna själva dateras av Wikipedia till 6000–1000 f.Kr. ("5000 BCE till 800-talet e.Kr." i ingressen). Texten säger rätt att åldern är svår att fastställa, men spannet på globen är benens. Kalibrering ej angiven. Wikipedia-sidan bär varningen "kan innehålla LLM-text". | Bredare spann eller `note` om att spannet är skalhögens. |
| en-sjo-i-gobioknen | `end` -6180 = 1950 − 8130. PMC12404557: OSL-ålder 8130 ± 83 BP i texten men 8,13 ± 0,83 ka i tabellen (oenig inom källan), och OSL räknas ofta från mätåret (beslut 2026-12-03). Exakt årtal ger falsk exakthet; "jägare vid stranden" gäller plats FV92 vars koppling till just den dateringen inte klargörs. Jag öppnade bara första 100 000 av 178 000 tecken. | Spann med ±, `note` om OSL och den oenigheten. |
| kopparkulturen-vid-stora-sjoarna | -6499 till -999 följer infoboxen i Wikipedia ("6500–1000 BCE"). Samma sida säger "6500 till 1580 BCE" i ingressen. Bebber 2022 (källa i `sources`): modellerad Old Copper start 7520–6180 cal BP (cirka 5570–4230 f.Kr.) och slut 4840–4190 cal BP (cirka 2890–2240 f.Kr.). Källorna skiljer sig; saknas i uppgiften. Påståendet "tidigaste användningen i världen" är författarnas eget (bekräftat). | `note` "Källorna skiljer sig". |
| lothal | Texten hedgar rätt ("kan ha haft"), men stryker att tolkningen som docka är omstridd (Leshnik 1968, Yule 1982: bassängen var en bevattningstank; inloppet för smalt). 2300 f.Kr. stämmer ("believed to have begun around 2300 BCE"). | Lägg meningen om att dockan är omstridd. |
| catalhoyuk | "7500–5600" stämmer med löptexten, men Wikipedias infobox ger "7100–5600"; spann i stället för skarpt slut och `note` önskas. | `note`. |
| naqadakulturen | "Strax före 3000 f.Kr." stämmer inte med Wikipedias faser (Naqada III cirka 3300–2900 f.Kr.), medan Oxford 2013 ger 3800–3700 till cirka 3100 f.Kr. Spannet -3999/-3099 ligger mellan. | `note` om oenigheten. |
| nabta-playa | 5500 f.Kr. (nötkreatur) och 4800 f.Kr. (stencirkel) stämmer. Wikipedia nämner en dateringsstrid (Brophy & Rosen cirka 6270 f.Kr. mot Malville m.fl. 1 500 år yngre) och att "kalenderstenen" kan vara fel benämning; ingen kalibreringsuppgift. | Kort `note`. |
| shulgis-fard-mellan-nippur-och-ur | Året 7 räknas mot regeringstid 2094–2047 f.Kr. (mellankronologi); Wikipedia anger också 2092–2045. Spannet 2088–2086 f.Kr. är då kronologiberoende. 160 km fågelvägen stämmer (wp-shulgi). `wp-nippur` säger inget om färden eller avståndet (öppnad). | `note` om kronologin; ta bort wp-nippur som stöd eller förklara. |
| osipovkakulturen-vid-gasya | Spannet 11 000–8 000 f.Kr. följer ru.wikipedia (XI–IX årtusendet f.Kr.). Gasya-dateringen 12 960 ± 120 l. n. är okalibrerat kol-14; texten nämner inget. "1970-talet" bekräftat (Sibirskij neolit). | `note` om okalibrerat. |
| skog-i-altaj-vid-istidens-slut | Stämmer: 20,1–19,3 cal ka BP = -18150/-17350; texten saknar bara ordet "kalibrerade" (okalibrerat 16,07–16,41 ka BP). | Förtydliga "kalibrerade år". |
| sjofisk-pa-oleni-ostrov | 6250–6000 f.Kr. stämmer med Mannermaa (c. 6250–6000 cal BC, "in preparation"), men PMC12779038 ger 6200–6000 cal BCE. Skillnad på 50 år, ej angiven. Isotoper och "ingen säl i Onega" bekräftade; fisk cirka 70 % av proteinet. | Nämn 6200–6000 som alternativ. |
| bonnevillefloden | -15450 är rätt 1950 − 17 400 (kalibrerat; Wikipedia och noten skiljer 14 500 okalibrerat från 17 400). Ändringen bekräftad. Sjöns 83 000 km², Red Rock Pass, Shoshone Falls bekräftade. "Nådde Stilla havet via Columbiafloden" ej bekräftat på öppnad sida. | Exakt år visas för en "cirka"-händelse; spann önskas. |

## Kontrollerat utan anmärkning

hirs-nar-koreahalvon (cirka 3500 f.Kr., PMC10427441, de två tolkningarna återgivna rätt; kalibrering ej angiven i källan), kylan-i-kapovagrottan (U-Th 36,4 ± 0,1 och 14,5 ka, uppehåll 21,9 ka, permafrost; -34450/-12550 stämmer), sannai-maruyama (3900–2200 f.Kr., 648 gropbostäder), bonorna-i-sakenomiba (5180/5040 cal BP = -3230/-3090), kuahuqiao-oversvammas (7600–7000 cal BP = -5650/-5050; "ostadigt vatten" och oenigheten stämmer), savannen-vid-lonar (6,2 och 5,0 cal ka BP, klimat inte människor), valnotter-vid-surungur (604 skalbitar, 2 pistaschbitar, 5700–5800 cal f.Kr.; källan oense om lager 3), airakalderan-bildas (29 428–30 148 cal BP = -28198/-27478; 17 × 23 km; "cirka 10 cm" på Kantō finns bara i Wikipedia, noten säger det), brottare-i-brons-fran-khafajah (2600–2370 f.Kr., "en av de tidigaste" ur History of sport), mammutar-wrangel (cirka 2000 f.Kr.; PMC 4024 cal BP; 2024 års studie nämns inte), kot-diji (3300–2600), indusskriften (2800–1900, "över 100 försök", omstridd språkstatus).

## Ej kontrollerat

- Harris 1997 (Jeitun): Anubis-spärr; bara sökträff.
- Kuzmin 2013: bara abstract; Krounovka 1 på platsnivå ej öppnat. Takahashi 2023 (Sakenomiba) sista 44 000 tecken; Wikipedia Hokuto (koordinat); Wikidata-poster (wd-*).
- Koordinater granskade av `geograf`, ej av mig.

## Mönster

1. Cal BP och 1950 − BP används nu rätt för nya poster, men uppgifterna säger sällan om värdet är kalibrerat (Chengtoushan blandade okalibrerat och kalibrerat; Gobi är OSL).
2. Flera nya poster har exakt `start`=`end` för en datering som egentligen är ett spann med oenighet (Shigir, Bonneville).
3. Äldre poster som ändrats sedan v6.6.2 gäller mest summary, och de granskade stämde med källorna.

## Luckor (saknas)

Ur `python3 tools/tackning.py` (körd 2026-12-04; filen den skrev raderades igen, repot orört) och öppnade källor:
- Förhistoria före 3000 f.Kr.: 257 händelser (Europa 79, Asien 77, Afrika 45, Amerika 33, Oceanien 23). Fortfarande tomt eller glest: Afrika (civilisationer 2, vetenskap 4, natur 2), Amerika (upptäckter 0), Oceanien (civilisationer 0, hälsa 0), krig och sport 0 överallt, rymden 1.
- Sport före 3000 f.Kr.: 0 hos oss. Wikipedia History of sport (öppnad) listar Lascaux (cirka 15 300 år) och Wadi Sura som äldsta bilder av idrott; det är "saknas hos oss", inte "ingen fanns".
- Europa-slagsidan har minskat men finns: Europa 79 mot Afrika 45 och Amerika 33 före 3000 f.Kr.
