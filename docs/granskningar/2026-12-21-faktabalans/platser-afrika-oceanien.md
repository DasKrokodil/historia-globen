# Platser i Afrika och Oceanien (#4314, G10)

Del av faktabalansgranskningen 2026-12-21 ([rapport.md](rapport.md), fynd G10 i [geograf.md](geograf.md)). Uppgiften: kontrollera händelser i Afrika och Oceanien som har ungefärlig plats (`locationPrecision`) mot en öppnad källa och göra dem precisare där källan ger en exakt plats. Händelser som verkligen gäller ett område förblir ungefärliga.

**Hur:** alla 379 händelser i Afrika och Oceanien med `locationPrecision` listades (världsdel enligt `region()` i `js/model.js`, samma som `tools/tackning.py`). För dem där händelsen gäller en enskild plats (stad, by, grotta, byggnad, fyndplats) hämtades platsens koordinat (P625) ur Wikidata via query.wikidata.org den 2026-12-21. `locationPrecision` togs bort när punkten är platsens egen koordinat och händelsens texter inte säger att punkten är ungefärlig. Inga årtal, texter eller granskningsnivåer har ändrats. Wikidata-posten står nu i händelsens `sources` och i `data/sources.json`.

Wikipedias API svarade 429 (för många anrop) under arbetet, så Wikipedia-koordinater kunde inte öppnas. Där händelsens text säger att punkten kommer från en annan källa (studien för Trou au Natron, eLife för Rising Star, Wikipedia för Brazzaville) behölls punkten, och Wikidata användes för att bekräfta att den ligger på platsen (inom cirka 2 km).

## Andel ungefärlig plats per världsdel

Andel händelser med `locationPrecision` i `data/events.json` (globala händelser utan plats räknas inte).

| Världsdel | Före | Efter |
|---|---|---|
| Europa | 360 av 1268 (28,4 %) | 360 av 1268 (28,4 %) |
| Asien | 342 av 865 (39,5 %) | 342 av 865 (39,5 %) |
| Afrika | 241 av 557 (43,3 %) | 225 av 557 (40,4 %) |
| Amerika | 208 av 537 (38,7 %) | 208 av 537 (38,7 %) |
| Oceanien | 138 av 293 (47,1 %) | 131 av 293 (44,7 %) |

Skillnaden mot Europa består till stor del, eftersom de flesta ungefärliga händelserna i Afrika och Oceanien gäller riken, kulturer, krig, öar och ögrupper eller fyndområden. Det är ett sant drag i datan, inte ett fel.

## Omgång 2 (2026-12-22)

Omgång 1 lämnade 9 händelser oprövade och ett tiotal där händelsens text på fem språk sa att punkten var ungefärlig (pull request #4392). De har nu prövats på samma sätt. Koordinaterna (P625) och posternas typ hämtades ur Wikidata via query.wikidata.org den 2026-12-22. Där punkten blev exakt togs meningen om ungefärlig punkt bort ur `place` eller byttes i `note` mot "Punkten är … koordinat enligt Wikidata", på sv, en, de, es och fr. Inga årtal, sammanfattningar, andra texter eller granskningsnivåer har ändrats.

**Andel ungefärlig plats** (samma räkning som ovan, på `data/events.json` i dag; fler händelser har tillkommit sedan omgång 1, därför andra tal i Före):

| Världsdel | Före | Efter |
|---|---|---|
| Europa | 362 av 1275 (28,4 %) | 362 av 1275 (28,4 %) |
| Asien | 366 av 920 (39,8 %) | 366 av 920 (39,8 %) |
| Afrika | 245 av 589 (41,6 %) | 240 av 589 (40,7 %) |
| Amerika | 221 av 565 (39,1 %) | 221 av 565 (39,1 %) |
| Oceanien | 140 av 311 (45,0 %) | 139 av 311 (44,7 %) |

**Precisare i omgång 2 (6 händelser):**

| Världsdel | Händelse | Gammal punkt | Ny punkt | Flytt | Text som ändrades | Källa (öppnad 2026-12-22) |
|---|---|---|---|---|---|---|
| Afrika | `rhind-papyrusen` | [32.61028, 25.72056] region | [32.610277777, 25.720555555] exakt | 0,0 km | ingen | https://www.wikidata.org/wiki/Q101583 (Thebe) |
| Afrika | `kalambofallen-tra-konstruktion-476000-ar` | [31.2396, -8.5974] region | [31.24027778, -8.59638889] exakt | 0,1 km | `note`: koordinaterna gäller inte längre fallen i stort | https://www.wikidata.org/wiki/Q3812559 (fyndplatsen Kalambo) |
| Afrika | `kilimanjaros-topp-nas-1889` | [37.3533, -3.0758] region | [37.3535, -3.07613] exakt | 0,04 km | `note`: punkten är Uhuru Point, inte berget | https://www.wikidata.org/wiki/Q20727403 (Uhuru Peak) |
| Afrika | `lassafeber-beskrivs-1969` | [13.0, 11.5] region | [13.27323, 10.6804165] exakt | 95,9 km | `place`: "(punkten: Borno)" borttaget; `note`: punkten är staden Lassa | https://www.wikidata.org/wiki/Q3218330 (Lassa) |
| Afrika | `askans-grotta-iho-eleru` | [5.0695, 7.4019] region | [5.069031683, 7.402850463] exakt | 0,1 km | `place`: "markören står vid byn" borttaget | https://www.wikidata.org/wiki/Q108917411 (grottan Iho Eleru, "cave of ashes", i Ifedore) |
| Oceanien | `aflw-premiarmatch-melbourne-2017` | [144.9631, -37.8142] region | [144.961667, -37.783889] exakt | 3,4 km | `note`: punkten är arenan, inte staden | https://www.wikidata.org/wiki/Q7244470 (Princes Park, i dag Ikon Park) |

Anmärkningar:
- `rhind-papyrusen`: texten säger att papyrusen kommer från Thebe; punkten var redan stadens koordinat och står kvar.
- `lassafeber-beskrivs-1969` flyttades från mitten av delstaten Borno till staden Lassa i samma delstat. Ingen händelse bytte land eller platskort (`data/genererat/platser.json` är oförändrad).
- `aflw-premiarmatch-melbourne-2017`: händelsens `note` säger redan att Ikon Park är Princes Park; Wikidata-posten är Princes Park-arenan (Carlton Recreation Ground).

**Prövade men lämnade ungefärliga (9):** `aksums-mynt`, `kebra-nagast-skrivs`, `smittkoppor-sydney-1789`, `tupaias-karta-over-stilla-havet`, `halley-pa-sankt-helena`, `vai-skriften`, `levande-kvastfening-hittas-1938`, `bodyline-ashes-1932-33` och `fotsparen-i-laetoli-hittas`. Skälen står i tabellen nedan. Övriga med en mening om ungefärlig punkt (till exempel `slaget-vid-ridaniya`, `slaget-vid-tondibi`, `prostatastenar-vid-al-khiday`, `bumerangen-i-wyrie-swamp`, `dingobegravning-i-curracurrang`, `katanda-benharpuner`, `australasian-championships-forsta-1905`, `arl-flight-memory-unit-1956`) gäller ett slag utan koordinat i källorna, eller en plats som Wikidata saknar koordinat för; de lämnas med skälen i tabellen.

**Tillkomna efter omgång 1, inte prövade (29):** `forsta-boplatserna-i-chuuk`, `lapitafolket-i-haapai`, `san-malningar-vid-thune-daterade`, `al-fazari-namner-ghana`, `niue-befolkas-fran-samoa`, `lokal-keramik-pa-mabuyag`, `dugongjakt-vid-goemu`, `fiskkrokar-av-snackskal-i-new-south-wales`, `keonehelelei-kilauea-1790`, `praumalning-i-djulirri`, `radama-oppnar-skolor-i-imerina-1820`, `utendi-wa-mwana-kupona-1858`, `stora-mahele-1848`, `maasai-stammer-kolonialstyret-1913`, `egyptiska-revolutionen-1919`, `etiopiens-forfattning-1931`, `west-african-pilot-1937`, `kvinnokriget-i-aba-1929`, `gordon-memorial-college-1902`, `umm-kulthum-radiokonserter-1934`, `fort-hare-1916`, `egyptiska-universitetet-1908`, `ilanga-lase-natal-1903`, `fuze-abantu-abamnyama-1922`, `abeokutas-kvinnor-mot-skatten-1946`, `flora-nwapa-efuru-1966`, `maasaiolympiaden-2012`, `richtersveld-varldsarv-2007`, `san-forskningsetisk-kod-2017`. De lades in efter 2026-12-21 och ingår inte i listan nedan. De är prövade i omgång 3.

## Omgång 3 (2026-12-22)

De 29 händelser som lagts in efter omgång 1 har prövats på samma sätt. Koordinaterna (P625) hämtades ur Wikidata via query.wikidata.org den 2026-12-22, i en enda fråga. Ingen av de ändrade händelserna hade en mening om ungefärlig punkt, så inga texter har ändrats. Inga årtal, sammanfattningar eller granskningsnivåer har ändrats. Ingen händelse bytte land eller platskort (`data/genererat/platser.json` är oförändrad).

**Andel ungefärlig plats** (samma räkning som ovan, på `data/events.json`):

| Världsdel | Före | Efter |
|---|---|---|
| Europa | 362 av 1275 (28,4 %) | 362 av 1275 (28,4 %) |
| Asien | 366 av 920 (39,8 %) | 366 av 920 (39,8 %) |
| Afrika | 240 av 589 (40,7 %) | 232 av 589 (39,4 %) |
| Amerika | 221 av 565 (39,1 %) | 221 av 565 (39,1 %) |
| Oceanien | 139 av 311 (44,7 %) | 139 av 311 (44,7 %) |

**Precisare i omgång 3 (8 händelser):** alla gäller något som hände i en enskild stad som händelsens plats (`place`) namnger. Punkten är nu stadens koordinat enligt Wikidata.

| Världsdel | Händelse | Plats (sv) | Gammal punkt | Ny punkt | Flytt | Källa (öppnad 2026-12-22) |
|---|---|---|---|---|---|---|
| Afrika | `maasai-stammer-kolonialstyret-1913` | Mombasa, Kenya (domstolen) | [39.666667, -4.05] region | [39.666666666, -4.05] exakt | 0,0 km | https://www.wikidata.org/wiki/Q225641 |
| Afrika | `gordon-memorial-college-1902` | Khartoum, Sudan | [32.53, 15.61] region | [32.52654, 15.60308] exakt | 0,9 km | https://www.wikidata.org/wiki/Q1963 |
| Afrika | `umm-kulthum-radiokonserter-1934` | Kairo, Egypten | [31.236, 30.044] region | [31.235833333, 30.044444444] exakt | 0,05 km | https://www.wikidata.org/wiki/Q85 |
| Afrika | `egyptiska-universitetet-1908` | Kairo, Egypten | [31.236, 30.044] region | [31.235833333, 30.044444444] exakt | 0,05 km | https://www.wikidata.org/wiki/Q85 |
| Afrika | `fort-hare-1916` | Alice, Östra Kapprovinsen, Sydafrika | [26.835, -32.78917] region | [26.835, -32.789166666] exakt | 0,0 km | https://www.wikidata.org/wiki/Q2003910 |
| Afrika | `ilanga-lase-natal-1903` | Durban, Natal (i dag KwaZulu-Natal), Sydafrika | [31.025, -29.858333] region | [31.025, -29.858333333] exakt | 0,0 km | https://www.wikidata.org/wiki/Q5468 |
| Afrika | `abeokutas-kvinnor-mot-skatten-1946` | Abeokuta, Nigeria | [3.3515, 7.1475] region | [3.35, 7.15] exakt | 0,3 km | https://www.wikidata.org/wiki/Q206484 |
| Afrika | `san-forskningsetisk-kod-2017` | Kapstaden, Sydafrika | [18.423889, -33.925278] region | [18.423888888, -33.925277777] exakt | 0,0 km | https://www.wikidata.org/wiki/Q5465 |

Anmärkningar:
- Sex av de åtta punkterna var redan stadens koordinat, bara avrundad. Där ändras bara markeringen "ungefärlig plats".
- `gordon-memorial-college-1902` och `fort-hare-1916`: punkten är staden (Khartoum, Alice), som platsen säger, inte lärosätets egen post i Wikidata.
- `egyptiska-universitetet-1908`: föreläsningarna hölls först på flera ställen i staden, och dagens campus ligger i Giza. Därför stadens punkt.

**Prövade men lämnade ungefärliga (21):**

| Världsdel | Händelse | Skäl |
|---|---|---|
| Oceanien | `forsta-boplatserna-i-chuuk` | Gäller två öar (Feefen och Wééné) i Chuuklagunen. |
| Oceanien | `lapitafolket-i-haapai` | Gäller ögruppen Haʻapai. |
| Afrika | `san-malningar-vid-thune-daterade` | Målningar på flera ställen vid Thunedammen; Wikidata-posten (Q7799188) är dammen, inte målningarna. |
| Afrika | `al-fazari-namner-ghana` | Gäller Ghanariket; texten säger att markören står vid Koumbi Saleh. |
| Oceanien | `niue-befolkas-fran-samoa` | Gäller hela ön Niue. |
| Oceanien | `lokal-keramik-pa-mabuyag` | Fyndplatsen Mui saknar koordinat i Wikidata; texten säger att punkten markerar ön. |
| Oceanien | `dugongjakt-vid-goemu` | Byn Goemu saknar koordinat i Wikidata; texten säger att punkten markerar ön. |
| Oceanien | `fiskkrokar-av-snackskal-i-new-south-wales` | Gäller kusten från Port Stephens till Victoria; texten säger att punkten markerar Kurnell. |
| Oceanien | `keonehelelei-kilauea-1790` | Utbrott över Kīlaueas topp och Kaʻū-öknen. |
| Oceanien | `praumalning-i-djulirri` | Djulirri saknar koordinat i Wikidata, och Wikipedias API svarade 429. |
| Afrika | `radama-oppnar-skolor-i-imerina-1820` | Skolor i hela Imerina. |
| Afrika | `utendi-wa-mwana-kupona-1858` | Ön Pate; källan anger ingen ort. |
| Oceanien | `stora-mahele-1848` | Gäller konungariket Hawaii. |
| Afrika | `egyptiska-revolutionen-1919` | Gäller landet; platsen säger att markören står i Kairo. |
| Afrika | `etiopiens-forfattning-1931` | Gäller landet; platsen säger att markören står i Addis Abeba. |
| Afrika | `west-african-pilot-1937` | Tidningen spreds i hela landet; platsen säger att markören står i Lagos. |
| Afrika | `kvinnokriget-i-aba-1929` | Protester på flera orter i två provinser. |
| Afrika | `fuze-abantu-abamnyama-1922` | Platsen är Natal; boken har ingen tryckort i källan. |
| Afrika | `flora-nwapa-efuru-1966` | Gäller Nigeria; romanen gavs ut i Storbritannien. |
| Afrika | `maasaiolympiaden-2012` | Kimanareservatet är ett område; Wikidata-posten (Q35493527) är floden Kimana. |
| Afrika | `richtersveld-varldsarv-2007` | Världsarvet är ett landskap på 160 000 hektar. |

## Precisare i omgång 1 (23 händelser)

"exakt" betyder att `locationPrecision` togs bort. Ingen händelse har flyttats till ett annat land eller platskort (`data/genererat/platser.json` är oförändrad efter `tools/dela_data.py`).

| Världsdel | Händelse | Plats (sv) | Gammal punkt | Ny punkt | Källa (öppnad 2026-12-21) |
|---|---|---|---|---|---|
| Afrika | `yeha-stora-templet` | Yeha i norra Tigray | [39.01906, 14.28566] region | [39.0167, 14.2833] exakt (flyttad 0.4 km) | https://www.wikidata.org/wiki/Q1081229 |
| Afrika | `florisbad` | Florisbad, Sydafrika | [26.083, -28.766] region | [26.083, -28.766] exakt (samma punkt) | https://www.wikidata.org/wiki/Q15217910 |
| Afrika | `jebel-sahaba` | Jebel Sahaba vid Nilen, norra Sudan | [31.37, 21.97] region | [31.3333, 21.9833] exakt (flyttad 4.1 km) | https://www.wikidata.org/wiki/Q2422252 |
| Afrika | `boskapsskotare-i-kadero` | Kadero nordost om Khartoum, Sudan | [32.55, 15.75] region | [32.55, 15.75] exakt (samma punkt) | https://www.wikidata.org/wiki/Q109284535 |
| Afrika | `tidig-keramik-i-bosumpragrottan` | Bosumpragrottan, Kwahuplatån, Ghana | [-0.8, 6.85] region | [-0.8, 6.85] exakt (samma punkt) | https://www.wikidata.org/wiki/Q115867119 |
| Afrika | `kratersjon-i-trou-au-natron` | Kratern Trou au Natron vid foten av Pic Toussidé i nordvästra Tibesti,… | [16.55, 20.96667] region | [16.55, 20.96667] exakt (samma punkt) | https://www.wikidata.org/wiki/Q937130 |
| Afrika | `jarnframstallning-i-lejja` | Lejja, Enugu, sydöstra Nigeria | [7.3686, 6.7569] region | [7.3686, 6.7569] exakt (samma punkt) | https://www.wikidata.org/wiki/Q19568946 |
| Afrika | `cirkusmosaiken-fran-gafsa` | Gafsa (antikens Capsa), Tunisien – punkten är staden, fyndplatsen i st… | [8.78417, 34.4225] region | [8.7833, 34.4167] exakt (flyttad 0.6 km) | https://www.wikidata.org/wiki/Q466006 |
| Afrika | `lakarskolan-i-abu-zaabal-1827` | Abu Zaabal, Egypten | [31.354444, 30.249444] region | [31.354444, 30.249444] exakt (samma punkt) | https://www.wikidata.org/wiki/Q4120399 |
| Afrika | `laveran-malariaparasiten-1880` | Constantine, Algeriet | [6.614722, 36.365] region | [6.614722, 36.365] exakt (samma punkt) | https://www.wikidata.org/wiki/Q187346 |
| Oceanien | `leprakolonin-pa-molokai-1866` | Kalawao, Molokai, Hawaii | [-156.948889, 21.177778] region | [-156.948889, 21.177778] exakt (samma punkt) | https://www.wikidata.org/wiki/Q6351689 |
| Afrika | `herschel-kartlagger-sodra-himlen-1834` | Feldhausen i Claremont, Kapstaden, Sydafrika | [18.465278, -33.980556] region | [18.465278, -33.980556] exakt (samma punkt) | https://www.wikidata.org/wiki/Q2975541 |
| Oceanien | `tebbutts-komet-1861` | Windsor, New South Wales, Australien | [150.811667, -33.613611] region | [150.811667, -33.613611] exakt (samma punkt) | https://www.wikidata.org/wiki/Q1026964 |
| Afrika | `shembe-grundar-nazaretkyrkan-1913` | Inanda (eThekwini), Natal (i dag KwaZulu-Natal), Sydafrika | [30.93333333, -29.68333333] region | [30.93333333, -29.68333333] exakt (samma punkt) | https://www.wikidata.org/wiki/Q12730377 |
| Afrika | `studio-misr-invigs-1935` | Giza, Egypten | [31.2118, 29.987] region | [31.2118, 29.987] exakt (samma punkt) | https://www.wikidata.org/wiki/Q81788 |
| Oceanien | `os-i-melbourne-1956` | Melbourne (Australien) | [144.98333, -37.82] region | [144.9834, -37.8199] exakt (flyttad 0.0 km) | https://www.wikidata.org/wiki/Q330136 |
| Afrika | `varldsfestivalen-for-svart-konst-dakar-1966` | Dakar, Senegal | [-17.44666667, 14.69277778] region | [-17.432, 14.6726] exakt (flyttad 2.7 km) | https://www.wikidata.org/wiki/Q3718 |
| Afrika | `afrikaspelen-brazzaville-1965` | Brazzaville, Kongo | [15.26667, -4.26667] region | [15.26667, -4.26667] exakt (samma punkt) | https://www.wikidata.org/wiki/Q3844 |
| Oceanien | `wik-domen-1996` | High Court of Australia, Canberra (målet gällde Cape York, Queensland) | [149.127, -35.293] region | [149.1358, -35.2989] exakt (flyttad 1.0 km) | https://www.wikidata.org/wiki/Q1358798 |
| Afrika | `homo-naledi-grottan` | Rising Star-grottan, Sydafrika | [27.711944, -26.020278] region | [27.711944, -26.020278] exakt (samma punkt) | https://www.wikidata.org/wiki/Q16899337 |
| Oceanien | `helicobacter-pylori-odlas-i-perth-1982` | Perth, Västra Australien | [115.9, -32.0] region | [115.8597, -31.9558] exakt (flyttad 6.2 km) | https://www.wikidata.org/wiki/Q3183 |
| Oceanien | `observatoriet-i-recherche-bay-1792` | Recherche Bay i sydöstra Tasmanien (Australien); observatoriet låg på … | [146.9, -43.533] region | [146.8979, -43.5396] exakt (flyttad 0.8 km) | https://www.wikidata.org/wiki/Q21971896 |
| Oceanien | `observatoriet-i-dusky-sound-1773` | Tamatea/Dusky Sound i Fiordland på Nya Zeelands Sydö; observatoriet lå… | [166.7866, -45.7492] region | [166.5806, -45.7938] exakt (flyttad 16.7 km) | https://www.wikidata.org/wiki/Q47525672 |

Anmärkningar:
- `boskapsskotare-i-kadero` och `tidig-keramik-i-bosumpragrottan`: Wikidatas koordinat för platsen är avrundad till två decimaler (cirka 1–5 km). Den är ändå platsens egen koordinat.
- `herschel-kartlagger-sodra-himlen-1834`, `lakarskolan-i-abu-zaabal-1827` och `cirkusmosaiken-fran-gafsa`: punkten är förorten, byn eller staden, vilket händelsens text redan säger. Platsen är en ort, inte ett område, och räknas därför som exakt plats.
- `observatoriet-i-dusky-sound-1773` flyttades 16,7 km inom Dusky Sound till Pickersgill Harbour, där platsen (sv) säger att observatoriet låg. `observatoriet-i-recherche-bay-1792` flyttades till Bennett's Point, som platsen (sv) nämner.
- `boskapsskotare-i-kadero` och `os-i-melbourne-1956` hade en källa och har nu två id i `sources`. Det räknas som två källor i `tools/tackning.py`, men `review` är oförändrad: Wikidata-posten är bara källa för platsen.

## Lämnade ungefärliga (350 händelser)

Efter omgång 2: sex händelser har flyttats till tabellen ovan, och skälen för de nio som prövades i omgång 2 har skrivits om.

| Världsdel | Händelse | Precision | Plats (sv) | Skäl |
|---|---|---|---|---|
| Afrika | `ardi-aramis` | region | Aramis i Mellersta Awash (Afar), Etiopien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `selam-dikika` | region | Dikika i Afar, Etiopien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `lucy-hadar` | region | Hadar i Afarsänkan, Etiopien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `stenverktyg-afar` | region | Gona och Ledi-Geraru i Afar, Etiopien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `egypten-enas` | country | Egypten (Narmerpaletten hittades i Hierakonpolis) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `nok-kulturen` | region | Centrala Nigeria, kring byn Nok i Kaduna (i dag Nigeria) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `piye-erovrar-egypten` | region | Memphis och Nildalen (i dag Egypten) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `lapitakulturen-i-bismarckarkipelagen` | region | Bismarckarkipelagen, bland annat ön Mussau (i dag Papua Nya Guinea) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `riket-dmt` | region | Yeha och höglandet i Tigray och Eritrea (i dag Etiopien och Eritrea) | Rike, kultur eller samhälle över ett område. |
| Afrika | `garamanterna-i-fezzan` | region | Fezzan i Sahara, kring Germa (i dag Libyen) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `dingon-nar-australien` | region | Maduragrottorna på Nullarborslätten (i dag Western Australia) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `ambumstenen` | region | Ambumdalen på Nya Guineas högland (i dag Papua Nya Guinea) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `wandjinamalningarna` | region | Kimberley i nordvästra Australien (punkten vid Mount Elizabeth Station och Barne… | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `lapitafolket-pa-fiji` | region | Moturiki i Lomaiviti (i dag Fiji) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `melanesisk-invandring-till-fiji` | region | Fiji (punkten på Viti Levu) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `andra-invandringen-till-vanuatu` | country | Vanuatu (punkten på Efate) | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `polynesisk-kultur-i-tonga` | region | Haʻapai och Tongatapu (i dag Tonga) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `torressundsoarna-befolkas` | region | Torressundsöarna mellan Kap York och Nya Guinea (i dag Australien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `lag-nil-och-svalt-2150-fkr` | country | Egypten och Nildalen | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `dhar-tichitt` | region | Klippbranterna vid Dhar Tichitt (i dag Mauretanien) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `edwin-smith-papyrusen` | region | Thebe, troligen (i dag Luxor, Egypten) | Fyndorten är osäker ("troligen" Thebe). |
| Afrika | `meroitisk-skrift` | region | Meroë och Kushriket (i dag Sudan) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `omo-kibish` | region | Omo Kibish i Omodalen, södra Etiopien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `herto` | region | Herto i Mellersta Awash (Afar), Etiopien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `den-grona-sahara` | region | Sahara och Nordafrika | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `nabta-playa` | region | Nabta Playa i Nubiska öknen, södra Egypten | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `ounjougou-keramik` | region | Ounjougou på Bandiagaraplatån, Mali | Fyndplatserna ligger utspridda enligt note. |
| Oceanien | `budj-bim-alfallor` | region | Lake Condah vid Budj Bim, Victoria, Australien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `bantuexpansionen` | region | Höglandet kring gränsen mellan Kamerun och Nigeria, där expansionen troligen bör… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `megafaunan-forsvinner-i-australien` | region | Australien; punkten är Cuddie Springs i New South Wales | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `murujugas-hallristningar` | region | Murujuga (Burruphalvön och Dampierarkipelagen), Pilbara, Western Australia | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `torressundet-bildas` | region | Torressundet mellan Kap York i Australien och Nya Guinea | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `bass-sund-bildas` | region | Bass sund mellan Victoria och Tasmanien, Australien | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `parlhirs-tams-i-norra-mali` | region | Norra Mali (punkten i Tilemsidalen) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `afrikanskt-ris-odlas-i-nigerdeltat` | region | Nigers inlandsdelta, Mali | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `tamfar-vid-spoegrivier` | region | Spoegrivier i Namaqualand, Nordkapprovinsen, Sydafrika | Note säger att fyndplatsens läge inte står i källan; punkten är orten. |
| Afrika | `kintampokulturen` | region | Bono East i Ghana; fynd också i östra Elfenbenskusten och Togo | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `urewekulturen` | region | Kring Victoriasjön i Östafrika | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `koppar-vid-akjoujt` | region | Akjoujt i västra Mauretanien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `senegambiska-stencirklar` | region | Senegal och Gambia | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `katanda-benharpuner` | region | Katanda vid Semlikifloden, Kongo-Kinshasa (punkten: Semlikis början vid Ishango,… | Platsen säger att fyndplatsen inte anges. |
| Afrika | `tassili-najjer-hallkonst` | region | Tassili n'Ajjer i sydöstra Algeriet | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `naqadakulturen` | region | Naqada i Övre Egypten | Rike, kultur eller samhälle över ett område. |
| Oceanien | `oruanuiutbrottet` | region | Vulkanen Taupō på Nordön, Nya Zeeland | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `mungokvinnan-kremeras` | region | Lake Mungo i New South Wales, Australien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `kuskusen-till-nya-irland` | region | Nya Irland i Bismarckarkipelagen, Papua Nya Guinea | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `obsidian-fran-nya-britannien` | region | Nya Britannien i Bismarckarkipelagen, Papua Nya Guinea | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `victoriasjon-fylls-pa-nytt` | region | Victoriasjön, mellan Uganda, Kenya och Tanzania | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `rotoitiutbrottet` | region | Rotoitisjön i Ōkatainakalderan, Bay of Plenty, Nya Zeeland | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `aitapeskallen-och-tsunamin` | region | Paniri Creek inåt land från Sissanolagunen, Sandaunprovinsen, Papua Nya Guinea | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `pungvargen-forsvinner-fran-fastlandet` | region | Australiens fastland; punkten är mitt på Nullarborslätten, där en uttorkad pungv… | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `lapitafolket-jagar-landskoldpaddor` | region | Från Vanuatu till Viti Levu i Fiji; punkten är ön Naigani, en av fyndplatserna (… | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `stort-utbrott-i-witori` | region | Witorikalderan öster om Kimbe på Nya Britannien (i dag Papua Nya Guinea); punkte… | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `arvsmassa-fran-watom` | region | Reber–Rakival på ön Watom utanför Nya Britannien (i dag Papua Nya Guinea); punkt… | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `arvsmassa-fran-palau` | region | Gravgrottan Ucheliungs bland Rock Islands, Palau; punkten är öarnas mitt | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `kavan-odlas-fram` | region | Norra Vanuatu; punkten är ön Pentecost, där en av de vanligaste odlade sorterna … | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `fisken-forsvinner-ur-tasmaniernas-kost` | region | Tasmanien, Australien; källan nämner ingen enskild plats, och punkten är ungefär… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `faiyum-a-kulturen` | region | Faiyumoasen, Egypten | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `badarikulturen` | region | El-Badari, Asyut, Egypten | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `turkanasjon-hogsta-niva` | region | Turkanasjön, norra Kenya | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `bumerangen-i-wyrie-swamp` | region | Wyrie Swamp nära Millicent, South Australia | Note säger att markören står vid Millicent eftersom källorna inte ger platsen. |
| Oceanien | `kanguruon-skiljs-fran-fastlandet` | region | Känguruön, South Australia | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `tiwioarna-bildas` | region | Tiwiöarna, Northern Territory, Australien | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `klippmalning-vid-lawleyfloden` | region | Ett grottsystem under en klipphöjd vid en biflod till Lawleyfloden i nordvästra … | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `prostatastenar-vid-al-khiday` | region | Al-Khiday på Vita Nilens västra strand, cirka 20 km söder om Omdurman, Sudan; pu… | Platsen säger att punkten är al-Khidays ungefärliga koordinater. |
| Oceanien | `stora-barriarrevet-borjar-vaxa` | region | Stora barriärrevet utanför Queensland, Australien | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `maliwawafigurerna` | region | Nordvästra Arnhemland, från Awunbarna (Mount Borradaile) till Wellington Range, … | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `capsiska-kulturen` | region | Algeriet och Tunisien; markören står vid Gafsa, Tunisien | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `sicklecellsanlaget-uppstar` | region | Sahara eller västra Centralafrika (osäkert); markören står vid Tchadsjön | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `obsidian-nar-waim` | region | Waim i Jimidalen, Papua Nya Guineas högland; markören står ungefär 54 km norr om… | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `a-gruppen-i-nedre-nubien` | region | Nedre Nubien mellan Nilens första och andra katarakt; markören står vid gravfält… | Rike, kultur eller samhälle över ett område. |
| Afrika | `isarna-pa-kilimanjaro-vaxer-igen` | region | Kilimanjaro, Tanzania | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `stenverktyg-under-havet-vid-murujuga` | region | Murujuga (Dampierarkipelagen), Pilbara, nordvästra Australien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `taro-vid-teouma` | region | Emaotferträsket vid Teouma på Efate (i dag Vanuatu) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `benforlust-i-talasiu` | region | Talasiu norr om Lapaha på Tongatapu (i dag Tonga) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `dingobegravning-i-curracurrang` | region | Klippskyddet Curracurrang i Royal National Park söder om Sydney, Australien (pun… | Platsen säger att punkten markerar nationalparken; klippskyddets koordinat finns inte i källan. |
| Afrika | `jarnframstallning-i-nok` | region | Nokkulturens område, centrala Nigeria | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `durran-tams-i-ostra-sudan` | region | Nära Kassala i östra Sudan (punkten är staden Kassala) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `senet-i-hesy-res-grav` | country | Egypten (Hesy-Res mastaba) | Note säger att källan inte anger gravens läge och att platsen är landet; ingen öppnad källa gav gravens koordinat. |
| Afrika | `sinuhes-historia` | country | Egypten | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `ptahhoteps-lardomar` | country | Egypten | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `haya-folkets-kolstal-vid-victoriasjon` | region | Buhaya vid Victoriasjön, Kagera, nordvästra Tanzania (punkten: regionen; ugnen l… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `forsta-hijra-till-aksum` | region | Kungariket Aksum (markören vid Aksum) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `arabiska-erovringen-av-egypten` | region | Egypten, från Babylonfästningen (dagens Gamla Kairo) till Alexandria | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `polynesier-nar-aotearoa` | country | Aotearoa (Nya Zeeland) | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `moai-rapa-nui` | region | Rapa Nui (Påskön), Chile | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `al-bakri-beskriver-ghana` | region | Ghanarikets huvudstad, kanske Koumbi Saleh (i dag Mauretanien) | Huvudstaden är osäker (kanske Koumbi Saleh). |
| Afrika | `almoraviderna-och-ghanariket` | region | Ghanariket (i dag Mauretanien och Mali) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `mapungubwe-riket` | region | Där floderna Shashe och Limpopo möts (i dag Sydafrika) | Rike, kultur eller samhälle över ett område. |
| Afrika | `kungadomet-kongo-grundas` | region | Kring Mbanza Kongo, rikets huvudstad (i dag Angola) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `polynesier-nar-hawaii` | region | Hawaiiöarna (i dag delstaten Hawaii, USA) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `moriori-pa-chathamoarna` | region | Rēkohu, Chathamöarna (i dag Nya Zeeland) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `latte-stenar-pa-marianerna` | region | Marianerna, bland annat Guam (i dag Guam och Nordmarianerna, USA) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `kanemriket` | region | Kanem, nordöst om Tchadsjön (i dag Tchad) | Rike, kultur eller samhälle över ett område. |
| Afrika | `salomoniska-dynastin-tar-makten` | region | Bete Amhara, i dag södra Wollo (i dag Etiopien) | Rike, kultur eller samhälle över ett område. |
| Afrika | `askia-muhammad-tar-makten` | region | Gao vid Nigerfloden (i dag Mali) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `moafaglarna-dor-ut` | region | Nya Zeeland, särskilt Sydön | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `polynesier-nar-marquesas` | region | Marquesasöarna (i dag Franska Polynesien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `polynesier-nar-sallskapsoarna` | region | Sällskapsöarna, med Tahiti (i dag Franska Polynesien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `piilani-enar-maui` | region | Maui (i dag Hawaii, USA) | Rike, kultur eller samhälle över ett område. |
| Afrika | `cyprianus-pest` | region | Romarriket; Karthago, där biskop Cyprianus beskrev pesten (i dag Tunisien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `aksums-mynt` | region | Aksum (i dag Etiopien) | Prövad 2026-12-22: händelsen gäller kungariket Aksums myntning, inte en enskild plats. Punkten är staden Aksums koordinat (Q5832, samma punkt). |
| Afrika | `lydenburghuvudena` | region | Lydenburg i Mpumalanga, Sydafrika | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `digerdoden-i-egypten` | region | Kairo och Nildalen, Egypten | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `ibn-khalduns-muqaddima` | region | Qalʿat ibn Salama, i dagens Algeriet | Ingen koordinat för Qalʿat ibn Salama hittades i Wikidata. |
| Afrika | `mutapariket` | region | Dande–Musengezi-området i norra Zimbabwe, där de första huvudstäderna låg | Rike, kultur eller samhälle över ett område. |
| Afrika | `elefantfaglarna-dor-ut` | country | Madagaskar | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `banu-hilal-flyttar-till-maghreb` | region | Från Egypten via Kyrenaika till Ifriqiya (i dag Libyen, Tunisien och Algeriet) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `swahilikustens-afrikanska-och-asiatiska-rotter` | region | Swahilikusten (gravar i bland annat Mtwapa, Manda och Kilwa, i dag Kenya och Tan… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `sungbos-eredo` | region | Sydväst om Ijebu Ode, delstaten Ogun (i dag Nigeria) | Rike, kultur eller samhälle över ett område. |
| Afrika | `war-jabi-infor-sharia-i-takrur` | region | Takrur vid Senegalfloden (i dag Senegal och Mauretanien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `zagwedynastin` | region | Lasta i norra Etiopien | Rike, kultur eller samhälle över ett område. |
| Afrika | `svalten-i-egypten-1200` | country | Egypten | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `fuktigare-klimat-vid-limpopo` | region | Nordöstra Sydafrika, vid Limpopo (Pafuri i norra Krugerparken) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `kisaliska-gravarna` | region | Norra delen av Upembasänkan (i dag Demokratiska republiken Kongo) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `rickettsia-felis-vid-ballito` | region | Nära Ballito i KwaZulu-Natal, Sydafrika (punkten är orten Ballito) | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `sista-silfiumstjalken` | region | Kyrenaika, östra Libyen | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `skogen-oppnas-pa-laikipiaplatan` | region | Marura Swamp på Laikipiaplatån, Kenya | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `torka-i-romerska-nordafrika-under-hadrianus` | region | Romerska Nordafrika (punkten är Timgad i dagens Algeriet) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `amazigher-befolkar-kanarieoarna` | region | Kanarieöarna | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `suetonius-paulinus-over-atlasbergen` | region | Atlasbergen i romerska Mauretanien, dagens Marocko (punkten är bergskedjan enlig… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `martianus-capella-och-de-sju-fria-konsterna` | region | Karthago, Tunisien | Osäkert var han verkade (Karthago eller Madauros). |
| Afrika | `burakulturen` | region | Bura i sydvästra Niger (punkten enligt Wikidata) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `ambryms-kaldera` | region | Ambrym, Vanuatu (punkten är öns mitt) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `utbrott-tommer-sodra-taveuni` | region | Taveuni, Fiji (punkten är öns mitt; utbrotten drabbade den södra delen) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `havsytan-star-nastan-still-i-franska-polynesien` | region | Franska Polynesien, tolv öar i fyra ögrupper (punkten är Bora Bora, en av öarna … | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `svalt-och-kris-i-egypten-1065` | region | Nedre Egypten (punkten är ungefärlig) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `stenmurar-i-falefadalen` | region | Falefadalen på Upolu, Samoa (punkten är byn Falefa vid dalens norra kant) | Rike, kultur eller samhälle över ett område. |
| Afrika | `koptiska-alfabetet` | country | Egypten (källan anger ingen stad) | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `duvfangstkullar-pa-uoleva` | region | Uoleva, Ha’apai, Tonga | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `samoier-driver-ut-tui-tonga` | region | Upolu, Samoa, från Aleipata till Mulifanua (punkten ligger i Aleipata, där Tuʻi … | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `niutao-slar-tillbaka-krigare-fran-tonga` | region | Niutao, Tuvalu (punkten är ön; slaget stod på revet vid Tāga A Kaupapa) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `brottaren-boukar-djillakh-faye` | region | Kungariket Sine, Senegal (markören vid Diakhao, rikets sista huvudstad) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `sotpotatis-pa-mangaia` | region | Mangaia, Cooköarna | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `barns-halsa-under-lattetiden` | region | Guam, Marianerna | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `lavlandsskogen-pa-nuku-hiva` | region | Hoʻoumi på Nuku Hiva, Marquesasöarna (i dag Franska Polynesien) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `sn-1006-i-egypten` | region | Egypten (Giza och Kairo; orten anges inte) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `mancalabrade-i-matara-och-yeha` | region | Matara (Eritrea) och Yeha (Etiopien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `kebra-nagast-skrivs` | region | Aksum, Etiopien | Prövad 2026-12-22: händelsens text säger att författaren var från Aksum, inte var verket skrevs. |
| Afrika | `ibn-battuta-och-harpan-i-mali` | country | Mali | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `dogonfolket-vid-bandiagara-1300-talet` | region | Bandiagaraklippan, Mopti, Mali | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `kurukan-fuga-1235` | region | Kurukan Fuga, nära Kangaba, Mali | Källorna placerar platsen olika (Kangaba eller Dakajalan). |
| Afrika | `fere-seyons-triptyk-etiopien` | country | Etiopien (i dag på Institute of Ethiopian Studies i Addis Abeba) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `oromofolkens-vandringar` | country | Etiopiens högland och östra låglandet (markören i Shewa-trakten, nära dagens Add… | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `etiopisk-adalska-kriget` | region | Etiopiska kejsardömet, i dag Etiopien och Eritrea (började i Dawaro) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `slaget-vid-shimbra-kure` | region | Shimbra Kure i Dawaro, Etiopiska kejsardömet (exakt plats okänd) | Exakt plats okänd enligt platsen. |
| Afrika | `slaget-vid-wayna-daga` | region | Wayna Daga vid Tanasjön, Etiopien (exakt plats okänd) | Exakt plats okänd enligt platsen. |
| Afrika | `zemene-mesafint` | region | Gondar och de etiopiska furstendömena | Rike, kultur eller samhälle över ett område. |
| Afrika | `slaget-vid-ridaniya` | region | Ridaniya, strax utanför Kairo, Egypten | Källorna ger ingen koordinat; punkten är ungefärlig enligt note. |
| Afrika | `slaget-vid-tondibi` | region | Nära Tondibi, norr om Gao vid Niger, Mali | Källorna ger ingen koordinat; punkten är ungefärlig enligt note. |
| Oceanien | `australiska-granskrigen` | region | Hela Australien (började vid Sydney Cove, Warrane på eora) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `hawaiis-enande` | region | Hawaiiöarna (började vid Kealakekuabukten på ön Hawaiʻi) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `smittkoppor-sydney-1789` | region | Port Jackson vid Sydney, eora-folkets land, Australien | Prövad 2026-12-22: enligt texten drabbade epidemin urfolken runt Port Jackson; ett område, ingen enskild plats. |
| Afrika | `atlantiska-slavhandeln` | region | Väst- och Centralafrika till Amerika (Gorée, Senegal, som exempel) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `magellan-nar-guam` | region | Guam i Marianerna, traditionellt vid Umatac (i dag Guam, USA) | Platsen är traditionell (Umatac), inte belagd. |
| Oceanien | `mendana-nar-salomonoarna` | region | Santa Isabel (i dag Salomonöarna) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `queiros-pa-espiritu-santo` | region | Espiritu Santo (i dag Vanuatu) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `torres-seglar-genom-torressundet` | region | Torressundet mellan Nya Guinea och Kap Yorkhalvön (i dag Papua Nya Guinea och Au… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `tasman-nar-tasmanien` | region | Tasmaniens västkust norr om Macquarie Harbour (i dag Australien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `tasman-och-maori-i-mohua` | region | Golden Bay / Mohua på Sydöns nordspets (i dag Nya Zeeland) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `spansk-chamorriska-krigen` | region | Marianerna, började i Hagåtña på Guam (i dag Guam och Nordmarianerna, USA) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `nzinga-drottning-av-ndongo` | region | Kabasa, Ndongos huvudstad (i dag Caculo Cabaça, Angola) | Rike, kultur eller samhälle över ett område. |
| Afrika | `rozviriket` | region | Zimbabweplatån (i dag Zimbabwe) | Rike, kultur eller samhälle över ett område. |
| Afrika | `dronten-sista-gangen` | country | Mauritius i Indiska oceanen | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `rodriguessolitaren-dor-ut` | country | Rodrigues i Indiska oceanen (Mauritius) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `hatata-1668` | region | Etiopien (Zara Yaqob kom från Aksum) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `blabocken-utrotas` | region | Sydvästra Kapprovinsen, Sydafrika (trakten kring Swellendam) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `saavedra-over-stilla-havet` | region | Rongelap och Ailinginae, Marshallöarna | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `oyoriket` | region | Oyo-Ile (Gamla Oyo), rikets huvudstad, i dagens Nigeria | Rike, kultur eller samhälle över ett område. |
| Oceanien | `mueller-glaciaren-istidens-max` | region | Muellerglaciären, Aoraki/Mount Cook, Nya Zeeland | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `malawisjon-kallare-1570-1820` | region | Malawisjön, östra Afrika | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `tupaias-karta-over-stilla-havet` | region | Rurutu i Australöarna (i dag Franska Polynesien), som Endeavour lämnade den 15 a… | Prövad 2026-12-22: enligt note började arbetet ombord på Endeavour efter Rurutu och fortsatte till Aotearoa; ingen enskild plats. |
| Oceanien | `vagridning-pa-tahiti-1769` | region | Tahiti, Franska Polynesien | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `brottning-i-koojar-1795` | region | Koojar, gränsstad i kungadömet Wuli (punkten står i Wuli-distriktet i Gambia; Ko… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `pedro-paez-vid-blaa-nilens-kalla-1618` | region | Källan till Blå Nilen, Etiopien | Källan nämner ingen plats; note säger att punkten är ungefärlig. |
| Afrika | `kimpa-vita-avrattas-1706` | region | Kongoriket | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `makassanernas-tripangfiske-vid-australiens-kust` | region | Kimberley och Arnhem Land, norra Australien | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `torkan-i-vastra-sahel-1700-talet` | region | Walata, Mauretanien (västra Sahel) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `lacaille-kartlagger-sodra-himlen-vid-kap` | region | Taffelbukten, Kapstaden, Sydafrika | Punkten är redan en angiven plats (Strand Street enligt ASSA), men ASSA-sidan gick inte att öppna i dag; lämnas tills den kontrolleras. |
| Afrika | `halley-pa-sankt-helena` | region | Sankt Helena, Sydatlanten | Prövad 2026-12-22: händelsens text och plats anger bara ön, inte var på ön observatoriet stod. |
| Afrika | `smittkoppor-pa-ile-de-france-1792` | region | Île de France (Mauritius) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `forsta-vinet-i-kapkolonin-1659` | region | Kapkolonin (i dag Kapstaden, Sydafrika) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `vinrankor-till-australien-1788` | region | Sydney, New South Wales, Australien | Källan anger bara Australien; Sydney är en ställföreträdare enligt note. |
| Afrika | `kubariket-enas-ca-1625` | region | Området mellan Sankuru, Lulua och Kasai, Kongo-Kinshasa | Rike, kultur eller samhälle över ett område. |
| Afrika | `ahmad-baba-om-slaveri` | region | Timbuktu, Mali (Västra Sudan) | Källan anger inte var diskussionen hölls; Timbuktu är ungefärlig plats enligt note. |
| Oceanien | `kumulipo-skapelsedikten` | region | Hawaii, USA | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `person-njinga` | country | Ndongo och Matamba (i dag norra Angola) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `forsta-italiensk-etiopiska-kriget` | region | Italienska Eritrea och Etiopien (började vid Coatit i dagens Eritrea) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `anglo-zuluiska-kriget` | region | Zuluriket i dagens Sydafrika (började vid Rorke's Drift) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `slaget-vid-dodowa` | region | Katamanso vid Dodowa, nära Accra, Ghana | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `nya-zeelandkrigen` | region | Nordön, Nya Zeeland (började vid Kororāreka i Bay of Islands) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `te-kooti-far-skydd` | region | King Country (Te Rohe Pōtae), Nya Zeeland | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `svarta-linjen` | region | Tasmanien (då Van Diemens land) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `kongofristaten` | country | Kongofristaten, i dag Demokratiska republiken Kongo (huvudstaden Boma) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Oceanien | `kvinnlig-rostratt-nya-zeeland` | country | Nya Zeeland | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `liberia-blir-sjalvstandigt` | country | Liberia (Monrovia på kartan) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `boskapspesten-i-afrika` | region | Östra och södra Afrika (punkten i Maasailand, Tanzania) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `guldrushen-i-victoria` | region | Ballarat och andra guldfält i Victoria (Australien) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `telegraflinjen-genom-australien` | region | Frew's Ponds, Northern Territory; linjen gick mellan Adelaide och Darwin (Austra… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `muskotkrigen` | region | Hela Nya Zeeland, även Chathamöarna (den första kända striden med musköter stod … | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `hobsons-suveranitetsproklamationer` | country | Nya Zeeland | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `nya-zeeland-egen-kronkoloni` | country | Nya Zeeland | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `konstitutionen-1852` | country | Nya Zeeland (lagen antogs av parlamentet i London) | Gäller hela landet eller platsen (scope "place"). |
| Oceanien | `markkonfiskeringarna-1863` | region | Waikato, Taranaki och Bay of Plenty, Nordön, Nya Zeeland | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `shaka-bygger-zuluriket` | region | Zululand, i dagens KwaZulu-Natal, Sydafrika | Rike, kultur eller samhälle över ett område. |
| Afrika | `muhammad-ahmad-utropar-sig-till-mahdi` | region | Sudan; hans anhängare samlades på ön Aba i Vita Nilen | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `kvaggan-dor-ut` | region | Oranjefristaten (i dag en del av Sydafrika) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `vai-skriften` | region | Jondu, Grand Cape Mount County, Liberia (markören vid länet) | Prövad 2026-12-22: ingen koordinat för byn Jondu hittades i Wikidata; markören står kvar vid länet, som platsen säger. |
| Oceanien | `hawaiianska-forbjuds-som-undervisningssprak` | region | Honolulu, Hawaii (lagen gällde hela Hawaii) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `muhammad-ali-blir-wali-i-egypten-1805` | country | Egypten (källan anger ingen stad) | Gäller hela landet eller platsen (scope "place"). |
| Oceanien | `aboriginskt-cricketlag-i-england-1868` | region | Lake Wallace vid Edenhope, Victoria, Australien, där laget tränade (turnén gick … | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `federationstorkan-i-australien-1895` | region | New South Wales, Australien | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `hungersnoden-i-centrala-kenya-1898` | region | Machakos, centrala Kenya | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `johannesburg-och-guldrushen-1886` | region | Johannesburg, Sydafrika | Guldrushen gällde hela Witwatersrand; punkten är stadens centrum, inte Langlaagte. |
| Oceanien | `masslingen-pa-fiji-1875` | country | Fiji | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `venuspassagen-1874-i-afrika` | region | Mauritius (en av flera observationsplatser i Afrika, bland andra Rodrigues, Réun… | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `kejsarsnitt-i-kahura-1879` | region | Kahura, Uganda | Kahura saknar koordinat i källorna; punkten ligger i Bunyoro. |
| Afrika | `tetteh-quarshie-planterar-kakao-1879` | region | Akuapim-Mampong, Guldkusten (i dag Ghana) | Källorna är oense om platsen (Akuapim-Mampong eller Cape Coast). |
| Afrika | `kakao-till-sao-tome-och-principe` | region | São Tomé och Príncipe | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `mouridorden-grundas-1883` | country | Senegal (ordens huvudort är Touba) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `bamumskriften-njoya-1896-1910` | region | Bamumriket, västra Kamerun (gamla huvudstaden Foumban) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `cyanidprocessen-pa-randen-1890` | region | Witwatersrand (Randen), Sydafrika (punkten: Johannesburg) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `tunisien-avskaffar-slaveriet-1846` | country | Tunisien | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `tongas-forfattning-1875` | country | Tonga | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `pomare-iv-blir-drottning-av-tahiti-1827` | region | Tahiti, Franska Polynesien | Rike, kultur eller samhälle över ett område. |
| Oceanien | `white-australia-politiken` | country | Hela Australien (invandringslagstiftning) | Gäller hela landet eller platsen (scope "place"). |
| Oceanien | `kvinnor-far-rostratt-1902` | country | Hela Australien (federal lag) | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `rifkriget` | region | Rif i norra Marocko, då spanskt protektorat (började kring Annual) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `rifrepubliken-utropas` | region | Rif, norra Marocko | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `abd-el-krim-ger-upp` | region | Rif, norra Marocko (platsen anges inte i källorna) | Platsen anges inte i källorna. |
| Oceanien | `slaget-vid-midway` | region | Havet nära Midwayatollen, Stilla havet | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `slaveriet-forbjuds-i-etiopien-1942` | country | Hela Etiopien (markören i Addis Abeba) | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `herero-och-nama-folkmordet` | region | Tyska Sydvästafrika, i dag Namibia (upproret började kring Okahandja) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `australiska-federationen` | region | Sydney, där federationen firades (Australien) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `nya-zeeland-blir-dominion` | country | Nya Zeeland | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `kimbangu-predikar-1921` | region | Nkamba-trakten, Belgiska Kongo (i dag Kongo-Kinshasa) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `maji-maji-upproret` | region | Matumbibergen i södra Tanzania (då Tyska Östafrika), där upproret började | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `krugerparken` | region | Krugerparken, nordöstra Sydafrika | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `spanska-inbordeskriget` | region | Spanien och Spanska Marocko (markören i Tetouan, huvudstad i Spanska Marocko; up… | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `ancs-ungdomsforbund-grundas-1944` | region | Johannesburg, Sydafrika (idén föddes i Walter Sisulus hem i Orlando i Soweto) | Platsen nämner både Johannesburg och Orlando i Soweto; källan ger ingen enskild plats. |
| Oceanien | `black-friday-skogsbranderna-1939` | region | Delstaten Victoria, Australien | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `nag-hammadi-biblioteket-hittas-1945` | region | Nära Nag Hammadi, Övre Egypten (punkten är staden) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `sydafrikanska-unionen-bildas` | country | Sydafrika | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `levande-kvastfening-hittas-1938` | region | Vid Chalumnaflodens (Tyolomnqa) mynning, Sydafrika | Prövad 2026-12-22: enligt texten kom fisken från en trålares fångst nära mynningen; Wikidatas punkt för Chalumnafloden (Q4787914, 0,8 km bort) är inte fångstplatsen. |
| Afrika | `eddingtons-formorkelse-pa-principe` | region | Príncipe, São Tomé och Príncipe | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `ugandabanan-nar-kisumu` | region | Mombasa–Kisumu, Brittiska Östafrika (i dag Kenya) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `huian-ses-for-sista-gangen-1907` | region | Tararuabergen, Nordön, Nya Zeeland | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `odzala-nationalpark` | region | Odzala, Kongo-Brazzaville | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `day-nationalpark` | region | Forêt du Day, Djibouti | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `australasian-championships-forsta-1905` | region | Warehouseman’s Cricket Ground (i dag Albert Reserve), Melbourne, Australien | Note säger att punkten är stadsdelen, inte arenan. |
| Afrika | `comrades-marathon-forsta-1921` | region | Mellan Pietermaritzburg och Durban, KwaZulu-Natal, Sydafrika | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `bodyline-ashes-1932-33` | region | Adelaide (höjdpunkten), Australien | Prövad 2026-12-22: serien spelades på flera orter. Punkten är redan Adelaide Ovals koordinat (Q2462430, samma punkt), men händelsen gäller hela turnén. |
| Afrika | `albert-nationalparken-1925` | region | Albert-nationalparken (i dag Virunga), östra Demokratiska republiken Kongo | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `somnsjuka-uganda-1901` | country | Ugandas sjöstränder, Uganda | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `natives-land-act-1913` | country | Sydafrika (unionens parlament sitter i Kapstaden) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `guldstolskriget-kumasi-1900` | region | Kumasi och Asante, Guldkusten (i dag Ghana) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `albert-nationalpark-1925` | region | Virunga, Norra Kivu, Kongo-Kinshasa | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Oceanien | `lidwill-aterupplivar-nyfott-barn-med-el-1926` | region | Crown Street Women’s Hospital, Surry Hills, Sydney, Australien | Källan anger inte var apparaten användes; sjukhuset är hans arbetsplats (note). |
| Oceanien | `snowy-mountains-scheme-bors` | region | Adaminaby, New South Wales (arbetena i Snowy Mountains) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `folkomrostningen-1967` | country | Hela Australien (folkomröstning i alla delstater) | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `algeriska-frihetskriget` | region | Franska Algeriet (började med samordnade anfall över hela landet) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `toussaint-rouge` | country | Hela Franska Algeriet | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `biafrakriget` | region | Sydöstra Nigeria (började med federala anfall i norra Biafra, mot Nsukka och Gar… | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `biafra-utropas` | region | Östra regionen, Nigeria (Biafras huvudstad var först Enugu) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `blockaden-av-biafra` | region | Biafra, sydöstra Nigeria | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `jom-kippurkriget` | region | Sinaihalvön, Suezkanalen och Golanhöjderna (började längs Suezkanalen och på Gol… | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `operation-badr-1973` | region | Suezkanalen och Barlevlinjen i Sinai | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `derg-avsatter-haile-selassie-1974` | country | Hela Etiopien (markören i Addis Abeba) | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `afrikas-ar-1960` | region | Afrika (först ut Kamerun, med huvudstaden Yaoundé, den 1 januari) | Rike, kultur eller samhälle över ett område. |
| Oceanien | `samoa-blir-sjalvstandigt` | country | Apia (Samoa) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Oceanien | `fiji-blir-sjalvstandigt` | country | Suva (Fiji) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Oceanien | `papua-nya-guinea-blir-sjalvstandigt` | country | Port Moresby (Papua Nya Guinea) | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `prospero-black-arrow` | region | Woomera, South Australia, Australien | Uppskjutningen skedde inom Woomeras stora provområde; orten är ingen exakt plats. |
| Oceanien | `westminsterstadgan-antas-1947` | country | Wellington, Nya Zeeland | Gäller hela landet eller platsen (scope "place"). |
| Oceanien | `waitangitribunalen-inrattas` | country | Wellington, Nya Zeeland | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `torkan-i-sahel` | region | Sahel, bältet söder om Sahara från Mauretanien till Tchad | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `angolas-inbordeskrig` | region | Angola; kriget började i och kring huvudstaden Luanda | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `stora-barriarrevets-marinpark` | region | Stora barriärrevet, Queensland, Australien | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `egyptiska-revolutionen-1952` | country | Egypten (källan anger ingen stad) | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `zinjanthropus-hittas-i-olduvai-1959` | region | Olduvairavinen, Tanzania | Olduvairavinen är cirka 48 km lång; källan ger ingen fyndpunkt. |
| Afrika | `forsta-filmfestivalen-i-ouagadougou-1969` | region | Ouagadougou, Burkina Faso | Källorna är oense om var festivalen grundades. |
| Afrika | `fotsparen-i-laetoli-hittas` | region | Laetoli i Enduleni, Ngorongoro-distriktet, Tanzania | Prövad igen 2026-12-22: Wikidata (Q672146) ger nu Laetoli punkten [35.3524, -2.99622], som är Olduvai-museets läge (Q3868097), inte fotspårens cirka 45 km söderut. Note stämmer; lämnas. |
| Afrika | `tazara-jarnvagen-blir-klar` | region | Dar es Salaam (Tanzania) – Kapiri Mposhi (Zambia) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `tchadsjon-krymper` | region | Tchadsjön, där Tchad, Kamerun, Nigeria och Niger möts | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `abuko-naturreservat` | region | Abuko, Gambia | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `tai-nationalpark` | region | Taï, Elfenbenskusten | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `fazao-mafakassa-nationalpark` | region | Fazao Mafakassa, Togo | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `zambia-bildas-1964` | country | Lusaka (Zambia) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `madagaskar-bildas-1960` | country | Antananarivo (Madagaskar) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `sehlabathebe-nationalpark` | region | Sehlabathebe, Lesotho | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `hlane-nationalpark` | region | Hlane, Swaziland | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `sainte-anne-marinpark` | region | Sainte Anne, Seychellerna | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `seychellerna-bildas-1976` | country | Victoria (Seychellerna) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `east-african-coronation-safari-1953` | country | Kenya, Uganda och Tanganyika (brittiska Östafrika) | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `nko-skriften-skapas-1949` | region | Bingerville, Elfenbenskusten (senare Kankan, Guinea) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `la-noire-sembene-1966` | region | Dakar, Senegal, och Antibes, Frankrike (filmens miljöer) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `allt-gar-sonder-utkommer` | country | Nigeria (utgiven i London) | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `we-are-going-utkommer` | country | Australien | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `fela-kuti-grundar-kalakuta-republic` | country | Nigeria | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `burkitt-beskriver-lymfom-hos-barn-1958` | region | Kampala, Uganda | Kampala är hans verksamhetsort, inte var fallen fanns (note). |
| Oceanien | `arl-flight-memory-unit-1956` | region | Aeronautical Research Laboratories, Port Melbourne, Victoria, Australien (punkte… | Platsen säger att punkten är Port Melbourne, inte laboratoriet. |
| Oceanien | `bringing-them-home-1997` | country | Parlamentet i Canberra (rapport om hela Australien) | Gäller hela landet eller platsen (scope "place"). |
| Afrika | `konsolandskapet-varldsarv-2011` | region | Konso, i södra Etiopien (markören vid Karat) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `meskel-unesco-2013` | region | Meskel-torget i Addis Abeba | Festen firas i hela Etiopien; torget är en exempelplats. |
| Afrika | `gadasystemet-unesco-2016` | region | Boranazonen i södra Etiopien (markören i Yabelo) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `bougainvillekonflikten` | region | Bougainville, Papua Nya Guinea (började vid gruvan i Panguna) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `bougainville-utropar-sjalvstandighet` | region | Bougainville, Papua Nya Guinea | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Oceanien | `fredssamtalen-i-nya-zeeland` | region | Burnham och Christchurch, Nya Zeeland | Gäller ett större område (scope "wide"). |
| Afrika | `andra-kongokriget` | region | Demokratiska republiken Kongo (började i Goma) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `kongos-overgangsregering-2003` | region | Kinshasa (och Goma, där Kongos flagga hissades) | Krig eller fälttåg över ett område; punkten visar var det började eller en central plats. |
| Afrika | `folkmordet-i-rwanda` | country | Rwanda | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `sydafrikas-forsta-fria-val` | country | Hela Sydafrika; Mandela installeras vid Unionsbyggnaderna i Pretoria | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `arabiska-varen` | region | Sidi Bouzid, Tunisien, och sedan arabvärlden | Rike, kultur eller samhälle över ett område. |
| Oceanien | `black-saturday-branderna-2009` | region | Delstaten Victoria (Australien) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `samoa-hoppar-over-en-dag-2011` | country | Samoa, med huvudstaden Apia (Samoa) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Oceanien | `massblekning-stora-barriarrevet-2016` | region | Stora barriärrevet utanför Queenslands kust (Australien) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `folkomrostning-om-bougainvilles-sjalvstandighet` | region | Bougainville, autonom region (Papua Nya Guinea) | Rike, kultur eller samhälle över ett område. |
| Afrika | `sirleaf-valjs-i-liberia` | country | Liberia (huvudstaden Monrovia) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `sydsudan-blir-sjalvstandigt` | country | Sydsudan (huvudstaden Juba) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Afrika | `ebolaepidemin-i-vastafrika` | region | Méliandou i Guinea, och sedan Liberia och Sierra Leone | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Oceanien | `vanuatu-blir-sjalvstandigt` | country | Port Vila (Vanuatu) | Gäller landet som helhet (självständighet, lag eller styre); huvudstaden är bara markör. |
| Oceanien | `constitution-act-1986` | country | Wellington, Nya Zeeland | Gäller hela landet eller platsen (scope "place"). |
| Oceanien | `maori-officiellt-sprak` | country | Nya Zeeland | Gäller hela landet eller platsen (scope "place"). |
| Oceanien | `waikato-tainui-uppgorelsen` | region | Waikato, Nya Zeeland | Rike, kultur eller samhälle över ett område. |
| Afrika | `svalten-i-etiopien-1983-1985` | region | Norra Etiopien, främst Tigray, Wollo och Eritrea | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `silbo-gomero-kulturarv` | region | La Gomera, Kanarieöarna, Spanien | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `torkan-i-vastra-kapprovinsen-2015` | region | Västra Kapprovinsen, Sydafrika | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `sahelanthropus-hittas-i-tchad` | region | Norra Tchad | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `okavangodeltat-blir-varldsarv-2014` | region | Okavangodeltat, Botswana | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `enhetliga-tobaksforpackningar-i-australien-2012` | country | Australien | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `sat-3-wasc-fiberkabel` | region | Melkbosstrand, Sydafrika – Portugal och Spanien | Kabeln går längs hela västkusten; Melkbosstrand är en ändpunkt. |
| Afrika | `grona-muren-antas-2007` | region | Sahel, från Dakar i Senegal till Djibouti (punkten är Wikidatas punkt för projek… | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `vastafrikansk-svart-noshorning-forklaras-utdod` | country | Kamerun | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `black-summer-australien-2019` | region | Sydöstra Australien, främst New South Wales och Victoria (punkten är New South W… | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `gola-nationalpark` | region | Gola, Sierra Leone | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `lagoas-de-cufada-naturpark` | region | Quinara, Guinea-Bissau | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `koutammakou-varldsarv` | region | Koutammakou, Togo | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `manovo-gounda-varldsarv` | region | Manovo-Gounda St. Floris, Centralafrikanska republiken | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `monte-alen-nationalpark` | region | Monte Alén, Ekvatorialguinea | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `ruvubu-nationalpark` | region | Ruvubu, Burundi | Fyndområde, formation, nationalpark eller sjö som är större än en fyndplats (regeln i docs/datamodell.md). |
| Afrika | `cyklonen-idai-2019` | region | Beira, Moçambique (även Zimbabwe, Malawi och Madagaskar) | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Afrika | `living-in-bondage-hemmavideo` | country | Nigeria | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `m-pesa-lanseras-2007` | country | Kenya | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `cathy-freeman-guld-sydney-2000` | region | Sydney, Australien | Note säger uttryckligen att platsen är staden med region-precision eftersom arenan inte nämns. |
| Oceanien | `bangarra-dance-theatre-grundas-1989` | country | Australien | Gäller landet som helhet; källan anger ingen ort. |
| Oceanien | `treaty-med-yothu-yindi` | country | Australien | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `kongolesisk-rumba-pa-unescos-lista` | region | Kinshasa och Brazzaville (DR Kongo och Kongo-Brazzaville) | Gäller ett område, en ö eller ögrupp, eller flera platser; källan ger ingen enskild punkt. |
| Afrika | `mauretanien-avskaffar-slaveriet-1981` | country | Mauretanien | Gäller landet som helhet; källan anger ingen ort. |
| Afrika | `nyiragongo-utbrottet-2002` | region | Nyiragongo och Goma, Kongo-Kinshasa | Natur-, klimat- eller katastrofhändelse över ett område (sjö, ö, region, utbrott). |
| Oceanien | `hayabusas-kapsel-landar-i-woomera-2010` | region | Woomera, South Australia, Australien (kapselns landningsområde) | Kapseln landade inom ett stort landningsområde. |
