# Tredjepartsnotiser

Licenserna nedan gäller respektive komponent eller datakälla, inte hela Historia-globen.

## Kod och typsnitt

| Komponent | Användning | Licens och källa |
|---|---|---|
| three.js 0.160.0 | 3D-globen, laddas från jsDelivr | [MIT-licens](https://github.com/mrdoob/three.js/blob/r160/LICENSE) |
| IM Fell English | Typsnitt, laddas från Google Fonts | [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/imfellenglish/OFL.txt) |
| Instrument Sans | Typsnitt, laddas från Google Fonts | [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/instrumentsans/OFL.txt) |
| IBM Plex Mono | Typsnitt, laddas från Google Fonts | [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt) |

## Kartdata

| Material | Användning | Licens och källa |
|---|---|---|
| Natural Earth 1:50m och 1:10m | Underlag till grundkartan (1:50m), den finare kusten i det skarpa utsnittet vid inzoomning (1:10m, `data/land-10m.json`) dagens landsgränser via world-atlas 2.0.2 och Europas gräns i upptäcktsvyn (`data/upptackt-europa.json`, 1:50m admin 0 countries, #872) och platsernas gränser (`data/platser.json`, #579: admin 0 via world-atlas för länder, och 1:10m admin 1 version 5.1.2 för län, som Skåne län, med `tools/platser_gransar.py`; samma admin 0-data ligger också som grannländernas polygoner nära gränsen, #1449) och ortnamnen för regionvyn (`data/ortnamn/`, #1643: 1:10m `ne_10m_populated_places`, `ne_10m_geography_marine_polys` och `ne_10m_admin_0_countries` ur natural-earth-vector 5.1.2, med `tools/ortnamn.py`) och sjöarna och floderna i platsens karta (`data/vatten.json`, #2699: 1:10m `ne_10m_lakes`, `ne_10m_lakes_europe`, `ne_10m_rivers_lake_centerlines` och `ne_10m_rivers_europe` ur natural-earth-vector v5.1.2, med `tools/vatten.py`) | Natural Earth-data är [public domain](https://www.naturalearthdata.com/about/terms-of-use/). [world-atlas 2.0.2:s paketmetadata](https://github.com/topojson/world-atlas/blob/v2.0.2/package.json) anger ISC för paketets kod, enligt dess [licensfil](https://github.com/topojson/world-atlas/blob/v2.0.2/LICENSE); koden ingår inte här. |
| Wikidata | Kompletterande ortnamn för regionvyn (`data/ortnamn-komplettering.json` och orterna med `source: "wikidata"` i `data/ortnamn/`, #1676): etiketter på fem språk och koordinater för orter som Natural Earth saknar, till exempel Lund, Ribe och Jelling | [CC0 1.0](https://www.wikidata.org/wiki/Wikidata:Licensing); varje ort har sitt Q-id i fältet `wikidata` |
| GeoNames | Koordinater till händelsernas platser i landskorten (23 poster `geonames-*` i [`data/sources.json`](./data/sources.json), till exempel Loka, Kotor och Tirana); bara koordinaterna används, ingen text kopieras | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); attribution: [GeoNames](https://www.geonames.org/); varje post länkar till sin sida på geonames.org |
| Adl3rAi, The-Great-Wall-of-China-geodata | Linjen för Mingmuren i turen *Det här har du hört* (`data/turer/linjer/muren-ming.json`, #1785): handritade linjer av en privatperson, förenklade till cirka 11 kB; sträckningen är ungefärlig och jämförd mot Wikidata | [MIT-licens](https://github.com/Adl3rAi/The-Great-Wall-of-China-geodata/blob/main/LICENSE), Copyright (c) 2022 Adl3rAi; ny datalicens godkänd av DasKrokodil 2026-11-16 |
| Cliopatria | Underlag till rikenas och religionslagrens gränser | [CC BY 4.0](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/main/LICENSE.md); datafilen `cliopatria_polities_only_v021.geojson` ur [version 0.2.1 på Zenodo](https://zenodo.org/records/23128623) (doi:10.5281/zenodo.23128623, Chalstrey och Bennett, 2026-10-03). Projektets urval och bearbetning beskrivs i [README](./README.md#licenser). |
| Wilmes m.fl. (2023), tidvattensimuleringar, och PaleoMIST 1.0 (Gowan 2019, Gowan m.fl. 2021) | Bildlagret Istidens kust (`images/lager/istidens-kust-*.webp`, #1096): rutnäten med land och hav för serien Gowan och PaleoMIST:s istjocklek (#1564), gjorda till bilder med `tools/istidens_kust.py` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): [datamängden på Zenodo](https://zenodo.org/records/8147509), [PaleoMIST 1.0 på PANGAEA](https://doi.org/10.1594/PANGAEA.905800) och [artikeln](https://doi.org/10.1038/s41467-021-21469-w). Bearbetningen beskrivs i [README](./README.md#licenser). |
| Abraham Ortelius, *Typus Orbis Terrarum* (Antwerpen 1570, graverad av Frans Hogenberg), Library of Congress skanning via Wikimedia Commons | Bildlagret Ortelius världskarta 1570 (`images/lager/ortelius-1570*.webp`, #2694): kartan inpassad på globen med `tools/ortelius_georeferera.py` | Originalet är public domain ([Commons filsida](https://commons.wikimedia.org/wiki/File:OrteliusWorldMap1570.jpg): PD-Art, PD-old-auto-expired; [Library of Congress](https://www.loc.gov/item/98687183/): public domain). Den inpassade bilden är härledd och har [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bearbetningen beskrivs i [README](./README.md#licenser). |

## Länkade kontrollkällor

| Källa | Användning | Licens och källa |
|---|---|---|
| Store norske leksikon (snl.no) och Lex (lex.dk) | Kontroll av årtal och plats i händelser, bara länkade | De flesta artiklarna har begränsad licens ("begrenset"/"begrænset"); ingen text är kopierad. Artiklarna står i [`data/sources.json`](./data/sources.json). |

## Flaggor och vapen på platskorten

Platskortens flaggor och vapen (`emblems` i `data/platser.json`, filerna i `img/flags/`, #1160, #1619) har var sin licens, kontrollerad på filsidan på Wikimedia Commons. Filsidan står i [`data/sources.json`](./data/sources.json) och bland kortets källor, och kortet visar kredit och licens under bilden. Flaggor och vapen är officiella beteckningar ("insignia") och kan ha andra begränsningar än upphovsrätt, till exempel att de inte får användas i varumärken.

| Fil | Bild | Upphovsperson | Licens och filsida |
|---|---|---|---|
| `greenland.svg` | Grönlands flagga (egen förenklad teckning) | efter Jeffrey Connell | Public domain (PD-ineligible), [filsidan](https://commons.wikimedia.org/wiki/File:Flag_of_Greenland.svg) |
| `greenland-arms.svg` | Grönlands riksvapen | Octane | Public domain (PD-self), [filsidan](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Greenland.svg) |
| `new-zealand.svg` | Nya Zeelands flagga | Zscout370 m.fl. | Public domain i Nya Zeeland och USA, [filsidan](https://commons.wikimedia.org/wiki/File:Flag_of_New_Zealand.svg) |
| `sweden.svg` | Sveriges flagga | Jon Harald Søby m.fl. | Public domain (PD-shape), [filsidan](https://commons.wikimedia.org/wiki/File:Flag_of_Sweden.svg) |
| `dannebrog.svg` | Danmarks flagga (Dannebrog) | Madden m.fl. | Public domain (PD-shape), [filsidan](https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg) |
| `skane-arms.svg` | Skånes landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Sk%C3%A5ne_vapen.svg); märkt insignia. Ändring: `viewBox` tillagd så att bilden skalas |
| `gotland-arms.svg` | Gotlands landskapsvapen | Marmelad och Leonid 2 | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Gotland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `jamtland-arms.svg` | Jämtlands landskapsvapen | Marmelad | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:J%C3%A4mtland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `medelpad-arms.svg` | Medelpads landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Medelpad_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `angermanland-arms.svg` | Ångermanlands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:%C3%85ngermanland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `vasterbotten-arms.svg` | Västerbottens landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:V%C3%A4sterbotten_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `vastmanland-arms.svg` | Västmanlands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:V%C3%A4stmanland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `varmland-arms.svg` | Värmlands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:V%C3%A4rmland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `halsingland-arms.svg` | Hälsinglands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:H%C3%A4lsingland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `lappland-arms.svg` | Lapplands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Lappland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `uppland-arms.svg` | Upplands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Uppland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `gastrikland-arms.svg` | Gästriklands landskapsvapen | Marmelad | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:G%C3%A4strikland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `vastergotland-arms.svg` | Västergötlands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:V%C3%A4sterg%C3%B6tland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `dalarna-arms.svg` | Dalarnas landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Dalarna_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `sodermanland-arms.svg` | Södermanlands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:S%C3%B6dermanland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `halland-arms.svg` | Hallands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Halland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `norrbotten-arms.svg` | Norrbottens landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Norrbotten_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `narke-arms.svg` | Närkes landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:N%C3%A4rke_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `smaland-arms.svg` | Smålands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Sm%C3%A5land_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `dalsland-arms.svg` | Dalslands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Dalsland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `ostergotland-arms.svg` | Östergötlands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:%C3%96sterg%C3%B6tland_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `blekinge-arms.svg` | Blekinges landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Blekinge_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `bohuslan-arms.svg` | Bohusläns landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:Bohusl%C3%A4n_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `oland-arms.svg` | Ölands landskapsvapen | Lokal_Profil | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), [filsidan](https://commons.wikimedia.org/wiki/File:%C3%96land_vapen.svg); märkt insignia. Ändring: viewBox tillagd så att bilden skalas |
| `ghana-arms.svg` | Ghanas riksvapen | Sodacan | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) eller public domain (PD-GHAGov), [filsidan](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Ghana.svg); märkt insignia. Ändring: `viewBox` tillagd så att bilden skalas |
| `niger-arms.svg` | Nigers riksvapen | Pbroks13 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [filsidan](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Niger.svg); märkt insignia. Ingen ändring |
| `mauretanien-arms.svg` | Mauretaniens nationella sigill | Jelloud Najem | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) eller public domain (PD-Mauritania), [filsidan](https://commons.wikimedia.org/wiki/File:National_Seal_of_Mauritania.svg); märkt insignia. Ingen ändring |
| `senegal-arms.svg` | Senegals riksvapen | Senegals regering | Public domain (PD-Senegal), [filsidan](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Senegal_(official_version).svg); märkt insignia. Ingen ändring |
| `kamerun-arms.svg` | Kameruns riksvapen | Connormah | Public domain (PD-Cameroon), [filsidan](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Cameroon.svg); märkt insignia. Ingen ändring |
| `tchad-arms.svg` | Tchads riksvapen | Milenioscuro | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [filsidan](https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Chad.svg); märkt insignia. Ändring: `viewBox` tillagd så att bilden skalas |

## Bilder

Licens och kredit för varje händelsebild finns i det genererade [`images/licenses.json`](./images/licenses.json). Det omfattar inte kartbilderna i `images/karta/` eller rasterlagren i `images/lager/`; se [README:s licensavsnitt](./README.md#licenser) för dem.
