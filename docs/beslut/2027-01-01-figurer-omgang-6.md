# Fler händelser får figur, omgång 6: tempel, stupor, moskéer och kyrkor (#5654)

**Datum:** 2027-01-01. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md), [omgång 4](2027-01-01-figurer-omgang-4.md) och [omgång 5](2027-01-01-figurer-omgang-5.md). Formerna ligger i `js/figurer-utokning-6.js`.

## DasKrokodils ord
"Kör planen som den står" (omgång 6–11, en eller två åt gången). Orden är återgivna av tillsynssessionen, inte skrivna direkt i byggsessionen.

**Tolkning (inte hans ord):** omgång 6 är tempel, stupor, kloster, moskéer och kyrkor som saknar bild, 12–14 figurer. Valet av händelser är byggsessionens: alla saknade bild, var `source-checked` och gick att rita efter en öppnad källa. Byggnader utanför Europa gick före.

## Ramar som gäller
- En riktig bild går före. Alla tolv händelser saknade bild.
- Varje form används av en enda händelse. Inga människor, gudabilder, statyer eller masker. Profeten avbildas aldrig. Heliga platser visas bara som byggnader.
- Inga rättighetsskyddade verk.
- Skuggorna räknas för samma vinkel som figuren får på kartan (`VRIDNING`).
- Varje kort har raden "Figuren: …" på fem språk, som säger att figuren är en tolkning.

## Händelser, former och källor
Källorna öppnades i arbetet med omgången. De som är nya ligger i `data/sources.json` och i händelsens `sources`. Foton användes bara för att se utseendet; inga foton är kopierade till repot. Alla färger och de mått som inte står i tabellens andra kolumn är valda.

| Händelse och form | Ur källan | Valt | Osäkert | Källa (öppnad) |
|---|---|---|---|---|
| `beltemplet-i-palmyra-32`, `colonnaded-temple` | 41 korintiska pelare (8 på var kortsida, 12 i väster och 13 i öster mellan hörnen), förgyllda kapitäl, portal på en långsida, trapptorn i tre hörn, plant tak, fönster högt i cellan | podium, krenelering, dörrens och fönstrens mått, färgen (krämfärgad kalksten enligt Getty) | figuren är komplett, som i rekonstruktionen. Ingen källa som öppnats säger att hela pelarraden stod redan år 32 | [Denker 2017 (ISPRS)](https://isprs-archives.copernicus.org/articles/XLII-2-W3/225/2017/isprs-archives-XLII-2-W3-225-2017.pdf), [Temple of Bel](https://en.wikipedia.org/wiki/Temple_of_Bel), [Getty](https://www.getty.edu/research/exhibitions_events/exhibitions/palmyra/temple_of_bel.html) |
| `amaravati-stupan-byggs`, `great-stupa` | trumma, stor kupol, fyra ayaka-utsprång med fem pelare var, stängsel med tre rundade tvärstänger och krön, fyra ingångar, lejon på pelare | kupolens profil, medaljongerna, antalet stolpar; stängslet överdrivet högt | kupolens form och topp är okända och lämnas släta. Stupan byggdes ut i flera steg; figuren visar den stora fasen, inte den första | [Amaravati Stupa](https://en.wikipedia.org/wiki/Amaravati_Stupa), [Encyclopedia.com](https://www.encyclopedia.com/international/encyclopedias-almanacs-transcripts-and-maps/buddhist-art-andhra-fourth-century) |
| `stora-mosken-i-samarra-848`, `spiral-minaret` | spiralminaret, 52 m hög och 33 m bred, moskémur av bränt tegel med halvrunda torn. Efter foto: fem varv moturs, rund topp med nischer, låg plattform | murbiten och avståndet till minareten | muren är mycket längre; bara ett stycke visas | [Great Mosque of Samarra](https://en.wikipedia.org/wiki/Great_Mosque_of_Samarra), [foto på Commons](https://commons.wikimedia.org/wiki/File:001124-MalwiyaMosque-Samerra-IMG_7824-2.jpg) |
| `anandatemplet-i-bagan-1105`, `gilded-spire-temple` | korsformad plan med fyra förhallar, vitkalkat tegel, två svängda tak, fyra avsatser, spira med krona (hti), förgylld | förenklade portaler och hörnstupor | förgyllningen är från 1990; figuren visar dagens utseende | [Ananda Temple](https://en.wikipedia.org/wiki/Ananda_Temple), [foto på Commons](https://commons.wikimedia.org/wiki/File:Ananda-Temple-2.JPG) |
| `sextio-kupolers-moske-bagerhat-1459`, `many-domed-mosque` | 45 × 31 m, tjocka tegelmurar, fyra runda hörntorn, 77 kupoler i sju rader om elva, mittraden med fyrsidiga tak, elva portar i öster och sju på gavlarna | höjderna, taklistens svängning, baksidans enda port | källan räknar 81 kupoler med de fyra på hörntornen | [Sixty Dome Mosque](https://en.wikipedia.org/wiki/Sixty_Dome_Mosque), [foto på Commons](https://commons.wikimedia.org/wiki/File:60_Dome_Mosque,_Bagerhat.jpg) |
| `korallmosken-i-male-1658`, `coral-stone-mosque` | korallblock, plåttak sedan 1904 (först stråtak), stor rund blåvit minaret från 1675, muromgärdad gård. Efter foto: tak i tre våningar och skuren sockel | alla mått | figuren visar dagens tak. Gravgården visas inte | [Malé Friday Mosque](https://en.wikipedia.org/wiki/Mal%C3%A9_Friday_Mosque), [foto på Commons](https://commons.wikimedia.org/wiki/File:Male%27_Hukuru_Miskiy_1.jpg) |
| `wat-xieng-thong-1560`, `cascading-roof-temple` | huvudtemplet med nio överlappande takdelar, gyllene småspiror mitt på nocken, röda och svarta väggar med guld | takdelarnas mått, plattformen, trappan | mosaiken på bakre gaveln visas inte | [Wat Xieng Thong](https://en.wikipedia.org/wiki/Wat_Xieng_Thong), [foto på Commons](https://commons.wikimedia.org/wiki/File:Temple_Wat_Xieng_Thong_-_Luang_Prabang_-_Laos.jpg) |
| `tinmelmosken-byggs-1148`, `mountain-mosque` | 43 × 40 m, tjocka släta murar, stympad rektangulär minaret på sydväggen ovanför mihrab, sju ingångar (3 + 3 + 1), gård i norr, nio skepp med spetsiga hästskobågar | höjderna, antalet bågar i varje rad | taket är utelämnat så att bågarna syns. Figuren visar moskén före skalvet 2023 | [Tinmel Mosque](https://en.wikipedia.org/wiki/Tinmel_Mosque) |
| `trakyrkan-i-bodruzal`, `three-tower-log-church` | tre rum i öst–väst, tre torn som stiger mot väster, högsta tornet i väster, tälttak, lökkupoler med järnkors, spåntak, brädklädda stockväggar, stockstaket | proportioner och färger | klockstapeln från 1800-talet visas inte | [Church of Saint-Nicolas](https://en.wikipedia.org/wiki/Church_of_Saint-Nicolas_of_Bodru%C5%BEal), [Region Šariš](https://www.regionsaris.sk/en/nabozensky-turizmus/dreveny-chram-svateho-mikulasa-bodruzal/), [Wooden Churches](https://en.wikipedia.org/wiki/Wooden_Churches_of_the_Slovak_Carpathians) |
| `grottklostret-vardzia-1156`, `cave-monastery-cliff` | tuffklippa, grottor i upp till 19 våningar (13 mellan klocktornet och kyrkan, 8 i öster), klocktorn, floden Kura nedanför. Efter foto: kyrkans fasad med två stora bågar | klippans form, grottornas lägen, hyllorna | grottorna sträcker sig 500 m; figuren visar ett sammandrag | [Vardzia](https://en.wikipedia.org/wiki/Vardzia), [foto på Commons](https://commons.wikimedia.org/wiki/File:2025-05-25_Vardzia_9.jpg) |
| `el-mirador`, `triadic-pyramid` | La Danta, omkring 72 m från skogsgolvet, stor plattform, en stor pyramid med två mindre vända inåt, trappor från torget | antalet avsatser, färgen, skogen; höjden överdriven i förhållande till bredden | stuckmaskerna av gudar utelämnade | [El Mirador](https://en.wikipedia.org/wiki/El_Mirador), [Triadic pyramid](https://en.wikipedia.org/wiki/Triadic_pyramid) |
| `synagogan-i-jodensavanne-1685`, `synagogue-ruin` | tegelsynagoga 1685, i dag bara rester. Efter foto: sockel, låga murar, trappor, två tegelpelare, gavelstycke med vitt fönster, skog | trädens lägen, baksidan | figuren visar dagens ruin. Hur synagogan såg ut 1685 är inte belagt | [Jodensavanne](https://en.wikipedia.org/wiki/Jodensavanne), [foto på Commons](https://commons.wikimedia.org/wiki/File:20191129_Suriname_0182_Jodensavanne_sRGB_(49295410911).jpg) |

## Att titta på vid granskningen
- **Malé, Ananda, Wat Xieng Thong, Bagerhat, Vardzia och Bodružal:** platser som används i dag. Bara byggnaderna visas.
- **Jodensavanne:** en judisk ruin i en slavhållarbygd (händelsetexten säger det). Figuren visar bara byggnadsresterna.
- **Tinmel:** utan tak och före skalvet 2023.
- **Beltemplet:** sprängt 2015; figuren visar det före förstörelsen.

## Prövade och hoppade
| Händelse | Skäl |
|---|---|
| `kristuskyrkan-i-windhoek-1910` | texten ger stil, sandsten och spirans höjd, men inte tornets läge eller takets form; fotot gick inte att hämta |
| `konfuciustemplet-i-tainan-1665` | bara planen beskrivs; ingen öppnad källa om tak och väggar |
| `tilya-kori-madrasan-1646` | ingen beskrivning av utsidan i den öppnade texten |
| Lomé, Asmara (katolska katedralen), Victoria, Morónis gamla moské | ingen öppnad beskrivning av formen |
| Beta Samati | bara utgrävda rester; utseendet ovan mark är okänt |
| Yamoussoukro, Sainte-Anne i Brazzaville, Bahá'í-templet i Kampala, stora moskén i Conakry | moderna verk som kan vara rättighetsskyddade |
| Tandens tempel i Kandy, Vita hästens tempel, kyrkan i Mbanza Kongo | utseendet vid tiden är okänt (se omgång 4) |
| Casa Branca | levande helig plats för candomblé |
| Oceanien | ingen passande byggnad hittades; Taputapuātea är en helig marae |

Kan ritas senare: Zvartnots, templen i Khajuraho, Virupaksha, Wat Chaiwatthanaram, Hosios Loukas, Gorno Nerezi, fredagsmoskén i Khiva, Umayyadmoskén.

## Öppna frågor till historikern och antropologen
- Är det rätt att visa Beltemplet med hela pelarraden vid år 32, eller ska noten säga att det byggdes ut senare?
- Amaravati: händelsen börjar omkring 300 f.Kr. men figuren visar den utbyggda stupan. Räcker noten?
- Tinmel utan tak: gör det byggnaden begripligare, eller ser den ut som en ruin?

## Gick inte att öppna
Wikimedia svarade 429 på flera foton, bland annat Christ Church i Windhoek. UNESCO:s sidor om Tinmel och Jodensavanne gick inte att läsa (403); det som står i tabellen kommer från de andra källorna.

## Kontroll
`tests/figurer-utokning-6.test.mjs` mäter att figurerna är hela, står på marken och har högst 60 000 trianglar var, att skuggvinkeln stämmer med kartans och att not finns på alla fem språk.
