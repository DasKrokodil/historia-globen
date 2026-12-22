# Täckning för Europas, Amerikas och Oceaniens regioner med fyra händelser (#3845, #3846, #3847)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

## Beslut

Rekommendationen i #3761 ("gör som rekommenderat", DasKrokodil 2026-12-16) följs för Europa (#3845), Amerika (#3846) och Oceanien (#3847), på samma sätt som för Afrika och Asien ([beslutet 2026-12-18](2026-12-18-tackning-afrika-asien-tunna-regioner-3762.md)). Regionlistan är `docs/forstudier/2026-12-15-regionkort-tackning-579.csv`; antalet händelser per region räknas om med `tools/regioner_tackning.py` före varje omgång, eftersom datan har vuxit sedan listan skrevs. Varje ny händelse får en egen öppnad källa (högst `source-checked`), en dubblettkontroll mot `data/events.json` och texter på fem språk.

## Urval

Regioner som i dag har fyra händelser får en femte. Händelsen väljs så att regionens perioder och kategorier blir mer varierade (en region med bara medeltid får till exempel något från 1900-talet), och inte så att huvudstadens händelser räknas som regionens egna. Kandidater som saknar koordinat eller exakt år i källan byggs inte; de nämns i issuet.

### Omgång 1, Europa (Del av #3845)

Tio regioner får en femte händelse, och Peloponnesos en sjätte:

| Region | Händelse |
|---|---|
| Niederösterreich | Folkomröstningen om kärnkraftverket i Zwentendorf 1978 |
| Schleswig-Holstein | Gottorpglobens bygge 1650–1664 |
| Rheinland-Pfalz | Hambacher Fest 1832 |
| Sachsen-Anhalt | Bauhausbyggnaden i Dessau 1925–1926 |
| Egentliga Finland | Den stora branden i Åbo 1827 |
| Peloponnesos | Mystras blir residens för despotatet Morea 1349; Linear B-tavlorna i Pylos 1939 |
| Hessen | Klostret i Fulda grundas 744 |
| Niedersachsen | Wolfsburg grundas 1938 |
| Tyrolen | Guldengroschen präglas i Hall 1486 |
| Gotland | Olof Palme talar från en lastbil i Almedalen 1968 |

Alla elva händelserna är hämtade ur öppnade Wikipedia-artiklar (CC BY-SA 4.0, kontrollerade 2026-12-18) och har `source-checked`. Wikipedia är sekundärkälla; `two-sources` sätts inte eftersom ingen andra, oberoende källa har öppnats.

### Omgång 2, Europa (Del av #3845)

Fem huvudstads- och stadsregioner får en femte händelse från en tidigare tidsperiod än deras övriga:

| Region | Händelse |
|---|---|
| Pommerns vojvodskap | Tyska ordens borg Marienburg byggs 1274–1406 (byggtiden är omdiskuterad, står som notis) |
| Minsk | Minsk nämns för första gången 1067 |
| Bukarest | Bukarest nämns för första gången 1459 |
| Sankt Petersburg | Sankt Petersburg grundas 1703 |
| Cetinje | Cetinje-oktoih, första kyrilliska boken i Sydösteuropa, trycks 1494 |

Kandidater som inte byggdes i den här omgången: Čair (Skopje) (Stenbron ligger i kommunen Centar, inte i Čair), Brest (Brestunionen: artikelns ingress anger inte platsen och koordinaten är inte öppnad) och Uppsala län (Silverbibelns skapande- och ankomstår är inte öppnade).

### Omgång 1, Amerika (Del av #3846)

Sju regioner i USA och Peru får en femte händelse:

| Region | Händelse |
|---|---|
| Ayacucho | Sendero Luminoso bränner valurnor i Chuschi 1980 |
| La Libertad | Trujillo förklarar sig självständigt från Spanien 1820 |
| Arizona | Pluto upptäcks vid Lowell Observatory 1930 |
| Louisiana | New Orleans grundas 1718 |
| New Jersey | Slaget vid Trenton 1776 |
| Oklahoma | Bombdådet i Oklahoma City 1995 |
| South Carolina | Jordbävningen i Charleston 1886 |

Kandidater som inte byggdes: Yucatán (kastkriget 1847: artikelns ingress ger ingen koordinat, så ingen plats i regionen är öppnad) och Cajamarca (Yanacocha: artikelns ingress anger inget startår). De kan tas i nästa omgång.

### Omgång 1, Oceanien (Del av #3847)

Tre av fyra regioner med fyra händelser får en femte:

| Region | Händelse |
|---|---|
| Fiji, Centrala divisionen | Suva blir Fijis huvudstad 1877–1882 |
| Manawatu-Wanganui | Whanganuifloden får egen juridisk identitet 2017 |
| Leewardöarna | Taputapuātea på Raiatea blir världsarv 2017 |

Kandidat som inte byggdes: Windwardöarna (Tahiti). Artiklarna om Gauguin och Papeete anger i ingressen varken datum eller plats för en händelse som kan byggas, och den öppnade artikeln om Gauguinmuseet gäller ett museum, inte en tidpunkt. Kan tas när en öppnad källa finns.

**Följdändring:** Fiji har nu tio synliga händelser. Provet `tests/viktiga-platser.test.mjs` kräver minst en markerad händelse (`major`) för en plats med fler än nio, så att uppspelningen inte pausar vid alla. Fijis självständighet 1970 (`fiji-blir-sjalvstandigt`) har därför fått `"major": true`. Urvalet av vilka händelser som är markerade är historikerns (#1620) och kan ändras av DasKrokodil.

### Omgång 3, Europa: tunna kandidater (Del av #3845)

Tre regioner som redan hade fem eller fler händelser men bara två tidsperioder får en händelse från en tredje period, så att de inte längre räknas som tunna:

| Region | Händelse |
|---|---|
| Moskva | Moskva nämns för första gången 1147 |
| Bern | Bern grundas (troligen) 1191 |
| Tiranë prefektur | Tirana grundas 1614 |

Kandidater som inte byggdes: Schlesiens vojvodskap (Jasna Góra: artikelns ingress anger inget grundår), Florens (artikeln om översvämningen 1966 gick inte att hämta) och Attica (redan 15 händelser).

### Omgång 2, Amerika (Del av #3846)

Fyra händelser i Amerikas regioner (en region med fyra händelser och tre tunna):

| Region | Händelse |
|---|---|
| Cajamarca | Cumbemayo byggs omkring 1500 f.Kr. (fyra till fem händelser) |
| Kujalleq (Grönland) | Kujataa blir världsarv 2017 (bara medeltid tidigare) |
| Massachusetts | Plymouth Colony grundas 1620; häxprocesserna i Salem 1692–1693 |

Massachusetts hade redan händelser i två tidsperioder och får inte fler perioder av de här två (båda 1600-tal), men de är två av USA:s mest efterfrågade händelser och saknades. Kandidater som inte byggdes: Yucatán (Mérida och Uxmal: artiklarnas ingresser anger varken grundår eller datum), Santiago (grundåret står inte i ingressen), Haitis Nord (Citadelle Laferrière: ingressen anger bara "tidigt 1800-tal").

### Omgång 2, Oceanien (Del av #3847)

Adelaide grundas 1836 (South Australia: tidigare bara förhistoria och 1900-tal, nu även 1800-tal). Kandidater som inte byggdes: Windwardöarna (se omgång 1), Australian Capital Territory (Parliament House 1988 och Canberra 1913 ligger i perioder som regionen redan har), Tongatapu (Haʻamonga ʻa Maui 1200-talet ligger i en period som regionen redan har) och Northland (Kerikeri: ingressen anger inget år).

### Omgång 4, Europa (Del av #3845)

Brest (Brestunionen 1595–1596: artikeln om Brest anger att staden var platsen för unionen) och Uppsala län (Silverbibeln kommer till Uppsala på 1660-talet, enligt artikeln om Codex Argenteus; koordinaten är Carolina Rediviva) går från fyra till fem händelser. Kvar bland regionerna med fyra händelser i Europa: Čair (Skopje). Kandidater som inte byggdes: se omgång 2.
