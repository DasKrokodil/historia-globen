# `major` och `top` per världsdel (#4310)

Uppföljning av fynden K2 och H9 i [faktabalansrapporten](rapport.md). `major` och `top` ger mässingspunkt, etiketten "viktig händelse", företräde vid trängsel och pauser i Fokus på en plats ([docs/datamodell.md](../../datamodell.md)). Målet var att betydelsen bedöms lika i alla världsdelar, utan kvotering.

**Vad som har ändrats:** bara fälten `major` på 48 händelser i `data/handelser/` (27 får `major`, 21 förlorar det). Inga årtal, platser, texter, källor, `review` eller `top` har ändrats. Varje motivering bygger på det händelsens egen sammanfattning säger (den är kontrollerad mot källan som står på händelsen), eller på en jämförbar händelse i datan. Inget har lagts till om betydelsen ur minnet.

Siffrorna gäller main 4e1620fdf och räknas med `python3 tools/major_balans.py` (bara händelser som visas, världsdel enligt `region()` i `js/model.js`; `--fore 1492` räknar bara händelser före 1492).

## Före och efter

| Världsdel | Händelser | Andel `major` före → efter | Krig bland `major`/`top` före → efter | Andel `top` (oförändrad) |
|---|---:|---:|---:|---:|
| Europa | 1 274 | 19 % (236) → 18 % (223) | 24 % (56 av 237) → 23 % (52 av 224) | 1 % (9) |
| Asien | 871 | 14 % (119) → 14 % (119) | 51 % (63 av 124) → 49 % (61 av 124) | 3 % (25) |
| Afrika | 572 | 10 % (56) → 12 % (66) | 43 % (24 av 56) → 35 % (23 av 66) | 1 % (8) |
| Amerika | 552 | 9 % (51) → 10 % (53) | 52 % (27 av 52) → 44 % (24 av 54) | 1 % (8) |
| Oceanien | 299 | 8 % (23) → 10 % (30) | 57 % (13 av 23) → 37 % (11 av 30) | 1 % (4) |

Före 1492: Amerika går från 9 till 14 `major`, Afrika från 20 till 30, Oceanien från 3 till 9 och Europa från 79 till 77.

### Ändringar per riktning och världsdel

| Världsdel | Får `major` | Förlorar `major` |
|---|---:|---:|
| Europa | 0 | 13 (4 krig, 9 annat) |
| Asien | 2 | 2 (krig) |
| Afrika | 11 | 1 (krig) |
| Amerika | 5 | 3 (krig) |
| Oceanien | 9 | 2 (krig) |
| **Summa** | **27** | **21** |

## Två regler som användes

1. **Högst tre markerade händelser per krig.** Första världskriget (14 händelser), trettioåriga kriget och stora nordiska kriget har tre. Elva krig hade fyra; i vart och ett togs den svagaste bort, i alla världsdelar (fyra av dem i Europa). Andra världskriget (25 händelser, 5 markerade) rördes inte. `top` rördes aldrig, så varje krig behåller sin viktigaste händelse utzoomat och minst två pauser i krigets fokus.
2. **Samma ribba för ett lands egna händelser som i Europa.** Europas länder har i regel 4–9 markerade händelser, ofta förhistoria, städer, kyrkor och stater (Stonehenge, Lascaux, Hagia Sofia, Polens dop, Alltinget). Utanför Europa hade många länder inga eller bara krig: Nigerias tre var Biafrakriget, Sydafrikas fyra Zulukriget och Papua Nya Guineas tre Bougainvillekonflikten.

## Alla ändringar

### Får `major` (27)

| Händelse | Världsdel | Källa på händelsen | Motivering |
|---|---|---|---|
| `teotihuacan` | Amerika | wp-teotihuacan | Sammanfattningen: "den största staden i Amerika", omkring 100 000 invånare; jämför Mohenjo-daro (markerad). |
| `caral` | Amerika | wp-caral | En av de största platserna i Norte Chico och kallad Amerikas äldsta stad (sammanfattningen säger öppet att det ifrågasatts); jämför Tell Brak (markerad). |
| `pachacuti-inkariket` | Amerika | wp-pachacuti | Gör hövdingadömet Cusco till Inkariket och inleder dess expansion; jämför Kyros grundar perserriket (markerad). |
| `tiwanaku` | Amerika | wp-tiwanaku | "En av Sydamerikas största fornlämningar", över 10 000 invånare; jämför Trypilliakulturens jätteboplatser (markerad). |
| `mayastadernas-nedgang` | Amerika | wp-classic-maya-collapse, wp-tikal | Många mayastäder i södra låglandet överges; jämför Österbygden överges på Grönland (markerad). |
| `stora-zimbabwe` | Afrika | wp-great-zimbabwe | Huvudstad i kungariket Stora Zimbabwe med handel över Indiska oceanen; jämför Kilwa och Gedi (markerade). |
| `aksum-blir-kristet` | Afrika | wp-ezana, wp-axum | Ett rike blir kristet och korset kommer på mynten; jämför Polens dop 966, Litauen kristnas och Klodvig döps (markerade). |
| `lalibelas-klippkyrkor` | Afrika | wp-lalibela | Elva kyrkor uthuggna ur berget, i bruk än i dag och världsarv; jämför Meteora och Visoki Dečani (markerade). |
| `meroe-blir-huvudstad` | Afrika | wp-meroe | Kushrikets huvudstad i flera hundra år, över 200 pyramider; jämför Alexandria grundas (markerad). |
| `nok-kulturen` | Afrika | wp-nok-culture | "De äldsta stora tredimensionella figurskulpturerna i Afrika" utanför Egypten, och tidig järnframställning; jämför Venus från Willendorf (markerad). |
| `ewuare-oba-i-benin` | Afrika | wp-ewuare, wp-kingdom-of-benin | Utvidgade riket kraftigt och "räknas ofta som kungariket Benins förste kung"; jämför Stefan kröns till Ungerns förste kung (markerad). |
| `ife-huvudet` | Afrika | wp-bronze-head-ife | Naturtrogna kopparhuvuden från Ife som enligt sammanfattningen rubbade västerländska föreställningar om afrikansk civilisation; jämför Gentaltaret (markerat). |
| `kungadomet-kongo-grundas` | Afrika | wp-kongo, wp-mbanza-kongo | "Ett självständigt rike i nästan 500 år"; jämför Osmanska riket (markerat). |
| `mapungubwe-riket` | Afrika | wp-kingdom-of-mapungubwe | Rike med guld- och elfenbenshandel till östkusten och omkring 5 000 invånare i huvudstaden; jämför Kermariket (markerat). |
| `sydafrikas-forsta-fria-val` | Afrika | wp-1994-south-african-election | Valet "avslutar ... apartheid" och Mandela blir president; jämför Sammetsrevolutionen och Solidaritet (markerade). |
| `kanemriket` | Afrika | wp-kanem-bornu m.fl. | Rike vid Tchadsjön från omkring 700, början på Kanem-Bornu, levde på Saharahandeln; jämför Kermariket (markerat). |
| `lapitakulturen-i-bismarckarkipelagen` | Oceanien | wp-lapita-culture, wp-mussau-island | "Lapitafolket är förfäder till folken i Polynesien, östra Mikronesien och öarna i Melanesien"; jämför Polynesier bosätter sig på Aotearoa (markerad). |
| `nan-madol-byggs` | Oceanien | wp-nan-madol, wp-saudeleur-dynasty | Megalitstad på 92 konstgjorda öar och säte för den första regering som enade Pohnpei; jämför Stonehenge (markerad). |
| `tui-tonga-riket` | Oceanien | wp-tui-tonga-empire, parton-2018-lapaha | Rike med "brett tonganskt inflytande", bland annat på Samoa, Niue, Wallis och Futuna; jämför Kermariket (markerat). |
| `taputapuatea-marae` | Oceanien | wp-taputapuatea-marae | "Östra Polynesiens centrala tempel", där navigatörer från hela Stilla havet möttes; jämför Ġgantija (markerat). |
| `he-whakaputanga` | Oceanien | wp-he-whakaputanga | Hövdingarnas självständighetsförklaring 1835; jämför Europas självständighetsförklaringar 1918 (markerade). |
| `kingitanga-forsta-maorikungen` | Oceanien | wp-maori-king-movement, lex-maori | Maorikungarörelsen bildas och finns kvar i dag; jämför Alltinget grundas (markerat). |
| `kuk-jordbruk` | Oceanien | wp-kuk-swamp | "En av de platser där människor utvecklade jordbruk på egen hand"; jämför Jordbruket börjar i Bördiga halvmånen (markerad). |
| `gabarnmung` | Oceanien | wp-gabarnmung | Australiens äldsta säkert daterade klippmålning; jämför Lascaux och Côadalen (markerade). |
| `forsta-flottan-sydney` | Oceanien | wp-first-fleet, wp-sydney-cove | "Början på den brittiska bosättningen i Australien", med motståndet nämnt; jämför Champlain grundar Québec (markerad). |
| `angkor-wat` | Asien | wp-angkor-wat | "Världens största religiösa anläggning"; jämför Borobudur (markerad). |
| `meijirestaurationen` | Asien | wp-meiji-restoration | Shogunatet störtas, feodalismen avskaffas och Japan industrialiseras; jämför Revolutionen 1911 i Kina (markerad). |

### Förlorar `major` (21)

| Händelse | Världsdel | Källa på händelsen | Motivering |
|---|---|---|---|
| `marques-de-olinda-1864` | Amerika | wp-marques-de-olinda, wp-paraguayan-war | Regel 1 (Paraguaykriget hade fyra). Ett beslag "innan något krig har förklarats"; Trippelalliansfördraget och Curupayty är omarkerade. Kvar: Riachuelo, Tuyutí (top), Cerro Corá. |
| `carranza-dodas-1920` | Amerika | wp-venustiano-carranza, wp-mexican-revolution | Regel 1 (Mexikanska revolutionen hade fyra). Efterspel efter grundlagen 1917 (top); Zapatas mord 1919 är omarkerat. |
| `slaget-vid-maipu` | Amerika | wp-maipu | Regel 1 (självständighetskrigen hade fyra). "Säkrar självständigheten" för Chile, som Boyacá och Carabobo gör för Nya Granada och Venezuela, och de är omarkerade. Kvar: Grito de Dolores, Ayacucho (top), Callao ("Spaniens välde i Sydamerika slut"). |
| `invasionen-av-zululand` | Afrika | wp-anglo-zulu-war, wp-rorkes-drift | Regel 1 (Zulukriget hade fyra). Krigets inledning; kvar: Isandlwana (top), Kambula som "vänder kriget" och Ulundi som avslutar det. |
| `krigsutbrottet-i-waitara` | Oceanien | wp-first-taranaki-war, wp-waitara-nz | Regel 1 (Nya Zeelandkrigen hade fyra). En andra start i samma krigsserie, vars början redan markeras av Kororāreka; Rangiriri, som "kostade båda sidor flest liv i krigen", är omarkerat. |
| `sandlineaffaren` | Oceanien | wp-sandline-affair m.fl. | Regel 1 (Bougainvillekonflikten hade fyra). En regeringskris i Port Moresby; kvar: upproret vid Panguna, självständigheten (top) och fredssamtalen. |
| `vapenvila-i-gulfkriget` | Asien | wp-gulf-war | Regel 1 (Gulfkriget hade fyra). Fyra dagar efter befrielsen av Kuwait (top), som redan markerar utgången. |
| `skarmytslingen-vid-kowloon-1839` | Asien | wp-kowloon-1839, wp-first-opium-war | En skärmytsling, "krigets första väpnade strid"; större slag som Trafalgar och Jena–Auerstedt är omarkerade. Kriget behåller Nanjingfördraget (top). |
| `slaget-vid-tours` | Europa | wp-battle-of-tours, wp-early-muslim-conquests | Regel 1 (arabiska erövringarna hade fyra). Sammanfattningen säger själv att betydelsen är omstridd ("upproren ... kan ha betytt mer"); Guadalete, som "blev början på al-Andalus", är omarkerat. |
| `slaget-vid-cannae` | Europa | wp-battle-of-cannae | Regel 1 (puniska krigen hade fyra). Ett svårt nederlag som inte avgjorde kriget; Zama (top) gjorde det, och Hannibals tåg över Alperna är omarkerat. |
| `slaget-vid-borodino` | Europa | wp-borodino, wp-napoleonic-wars | Regel 1 (Napoleonkrigen hade fyra). "Slaget avgörs inte"; Trafalgar och Jena–Auerstedt är omarkerade. Kvar: Austerlitz, Leipzig, Waterloo (top). |
| `ukrainas-offensiv-2023` | Europa | wp-ukrainian-counteroffensive-2023, wp-robotyne | Regel 1 (invasionen av Ukraina hade fyra). Offensiven "stannade av utan att nå sina mål"; Charkivoffensiven 2022 och Mariupol är omarkerade. |
| `ljubljana-europeisk-miljohuvudstad` | Europa | eu-ljubljana-2016 | Europeiska kulturhuvudstäder som Plovdiv, Timișoara, Valletta och Pafos är omarkerade; en miljöhuvudstad väger inte tyngre. |
| `nova-gorica-europeisk-kulturhuvudstad` | Europa | eu-nova-gorica-2025 | Plovdiv, Timișoara, Valletta och Pafos (kulturhuvudstäder) är omarkerade. |
| `rijeka-europeisk-kulturhuvudstad` | Europa | eu-rijeka-2020 | Som ovan. |
| `novi-sad-europeisk-kulturhuvudstad` | Europa | eu-novi-sad-2022 | Som ovan. |
| `slovenien-infor-euron` | Europa | eu-slovenien-euro | Euron 1999 och Maltas, Cyperns och Bulgariens övergång är omarkerade; Sloveniens EU-inträde är markerat. |
| `kroatien-infor-euron` | Europa | eu-kroatien-euro | Som ovan; Kroatiens EU-inträde är markerat. |
| `pelister-blir-nationalpark` | Europa | wp-pelister-national-park | Yellowstone, som enligt sin sammanfattning "räknas allmänt som världens första" nationalpark, är omarkerad, liksom Sveriges första nationalparker 1909. |
| `durmitor-blir-nationalpark` | Europa | wp-durmitor | Som ovan. |
| `nationalparken-belavezjskaja-pusjtja` | Europa | wp-belovezhskaya-pushcha-national-park | Som ovan. |

## Vad som påverkas på globen

- 40 platser får andra pauser i Fokus på en plats. Störst skillnad: Nigeria 3 → 6 (förut bara Biafrakriget), Etiopien 7 → 9, Peru 7 → 9, Australien 5 → 7, Slovenien 5 → 2 och Kroatien 4 → 2. Tio platser som saknade markerade händelser får en (bland dem Zimbabwe, Angola, Tchad, Kambodja, Bolivia och Tonga).
- Ingen plats har fler än nio pauser, och ingen plats med fler än nio händelser blev utan (`tests/viktiga-platser.test.mjs`). Sveriges och Skånes listor och regionernas lokala pauser (`localStops`) är oförändrade. Turernas prov går igenom.

## Inte gjort, och varför

- **Taket på nio pauser per plats stoppade flera självklara kandidater.** USA (9 av 9: krig och lagar) hindrade Cahokia, Chaco Canyon och Haudenosauneeförbundets stora fred; Mexiko (efter ändringen 9 av 9, mest krig) hindrade majsens tämjning, Tenochtitlans grundande och olmekernas San Lorenzo; Peru hindrade Chavín de Huántar och Egypten hindrade Mansa Musa i Kairo. Att ta bort en krigsmarkering till i USA eller Mexiko för att få plats krävde en svagare motivering än jag ville skriva. **Rekommendation till DasKrokodil:** låt historikern välja om USA:s och Mexikos nio pauser, med samma ribba som här.
- **Blombos** (ristad ockra och pärlor) får inte `major`, eftersom provet för Västra Kapprovinsens lokala pauser (#3751) kräver att regionen saknar markerade händelser.
- **Asien** har kvar 49 % krig bland de markerade. Det beror mest på att kinesiska, koreanska, japanska och indiska krig har sina tre markerade händelser och att Kina och Indien redan har nio. En egen genomgång av Asien bör göras i en senare omgång.
- **Inga europeiska landsval för minoriteter** (till exempel den judiska statsteatern i Bukarest och gagauzernas museum) togs bort, eftersom de lyfter fram folk som annars syns lite, vilket är faktabalansrapportens mål.
