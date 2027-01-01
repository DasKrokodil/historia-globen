# Fler händelser får figur, omgång 4: byggnader och monument (#5654)

**Datum:** 2027-01-01. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md), [omgång 2](2026-12-31-figurer-utokning-omgang-2.md) och [omgång 3](2026-12-31-figurer-utokning-omgang-3.md). Formerna ligger i `js/figurer-utokning-4.js`.

## DasKrokodils ord
"Ja, kör två omgångar till". Orden är återgivna av tillsynssessionen, inte skrivna direkt i byggsessionen.

**Tolkning (inte hans ord):** omgång 4 är byggnader och monument som saknar bild, 10–15 figurer, och omgång 5 (istidsdjur och utbrott) görs i en egen session. Valet av händelser är byggsessionens: alla saknade bild, var `source-checked` och gick att rita efter en öppnad källa. Underrepresenterade delar av världen gick före.

## Ramar som gäller
- En riktig bild går före. Alla tretton händelser saknade bild.
- Varje form används av en enda händelse. Inga människor, gudabilder eller profeten. Heliga platser som används i dag visas bara som byggnader.
- Inga rättighetsskyddade verk.
- Skuggorna räknas för samma vinkel som figuren får på kartan (`VRIDNING`).

## Händelser, former och källor
Källorna öppnades i arbetet med omgången. De som är nya ligger i `data/sources.json` och i händelsens `sources`. Wikipedia-sidorna är samma som händelsen redan hade. UNESCO:s gallerier användes för att se utseendet; inga foton är kopierade till repot.

| Händelse och form | Ur källan | Valt | Osäkert | Källa (öppnad) |
|---|---|---|---|---|
| `samanidernas-mausoleum`, `brick-cube-mausoleum` | kub som smalnar uppåt, 9,4 m i sida, hörnpelare, portar med spetsbågar på varje sida, bågrad under taklisten, kupol på omkring 7 m och fyra små | tegelmönstret förenklat till rutor | dateringen skiljer sig (står i händelsens not) | [Samanid Mausoleum](https://en.wikipedia.org/wiki/Samanid_Mausoleum), [UNESCO 602](https://whc.unesco.org/en/list/602/gallery/) |
| `jungfrutornet-i-baku`, `buttressed-round-tower` | runt torn, 29,5 m högt och 16,5 m i diameter, band av sten, stort näbbformat stödblock | antalet band, blockets profil, öppningarna | åldern är omstridd; figuren visar dagens utseende | [Maiden Tower](https://en.wikipedia.org/wiki/Maiden_Tower_(Baku)), [UNESCO 958](https://whc.unesco.org/en/list/958/gallery/) |
| `shibam-byggs-1533`, `mud-tower-houses` | höga hus av lertegel bakom en mur på en klippsporre, få fönster nertill | antal hus, lägen och höjder | Wikipedia: 5–11 våningar; UNESCO: högst sju | [Shibam](https://en.wikipedia.org/wiki/Shibam), [UNESCO 192](https://whc.unesco.org/en/list/192) |
| `khami-torwarikets-huvudstad-1450`, `patterned-terraces` | stödmurar utan bruk som lutar inåt, rutmönster i band, terrasser | fyra terrasser i en båge, trappan, stenblocken | lerhyddorna ritas inte: ingen öppnad källa beskriver formen | [UNESCO 365](https://whc.unesco.org/en/list/365), [Khami](https://en.wikipedia.org/wiki/Khami) |
| `guldmurarna-i-loropeni`, `laterite-enclosure` | nästan kvadratisk mur, sidor omkring 105 m, upp till 6 m hög, rundade hörn, skiljevägg omkring 30 m från södra muren, raserade partier | träden, de inre murarnas lägen, vad som rasat var; höjd och tjocklek överdrivna | ingen port är säkert belagd, ingen ritas | [Världsarvsansökan (HAL)](https://hal.archives-ouvertes.fr/hal-03125170/file/7317_Proposition_inscription_Loropeninm.pdf), [UNESCO 1225](https://whc.unesco.org/en/list/1225/), [Ruins of Loropéni](https://en.wikipedia.org/wiki/Ruins_of_Lorop%C3%A9ni) |
| `underverkens-hus-zanzibar-1883`, `veranda-palace` | 50 × 50 m, breda verandor på gjutjärnspelare runt huset, tre våningar, överbyggd gård | räcken, fönster, port, takform | klocktornet (1897) och fyren framför (förstörd 1896) ritas inte | [House of Wonders](https://en.wikipedia.org/wiki/House_of_Wonders), [foto på Commons](https://commons.wikimedia.org/wiki/File:House_of_Wonders.jpg) |
| `strandtemplet-i-mamallapuram`, `shore-temple` | plattform omkring 15 m i fyrkant, två torn i avsatser, det större omkring 18 m, ett lågt rum mellan dem, mur runt | kupolernas och avsatsernas detaljer | skulpturer, tjurar och reliefer utelämnade | [Shore Temple](https://en.wikipedia.org/wiki/Shore_Temple), [UNESCO 249](https://whc.unesco.org/en/list/249/gallery/) |
| `prambanan-invigs`, `stepped-temple-tower` | Shivatemplet, 47 m högt och 34 m brett, upphöjd fyrkantig plattform, trappa i öster, tak med spirprydnader (ratna) | antalet prydnader och avsatser | templet är restaurerat; figuren visar dagens utseende. Reliefer och småtempel utelämnade | [Prambanan](https://en.wikipedia.org/wiki/Prambanan), [UNESCO 642](https://whc.unesco.org/en/list/642) |
| `jordbavningskyrkan-i-paoay-1710`, `buttressed-church` | 110 × 40 m, 24 stora trappstegsformade strävpelare, gavelfasad med pilastrar, fristående klocktorn | antalet pelare och utsmyckningen förenklade | Wikipedia är själv otydlig om var koralsten och tegel sitter | [Paoay Church](https://en.wikipedia.org/wiki/Paoay_Church), [UNESCO 677](https://whc.unesco.org/en/list/677/gallery/) |
| `klostren-pa-meteoras-klippor`, `rock-pillar-monastery` | sandstenspelare med kloster överst | klippornas och husens form, efter foton av olika kloster | byggnaderna är dagens; källan säger inte hur de såg ut på 1300-talet | [UNESCO 455](https://whc.unesco.org/en/list/455/) |
| `himeji-slott-1601`, `white-castle-keep` | huvudtorn 46,4 m, fem våningar sedda utifrån, vit puts, shachi på taket, mindre torn intill, stenfot | fönster, gavlar och ett av tre sidotorn | figuren visar dagens utseende, efter restaureringar | [Himeji Castle](https://en.wikipedia.org/wiki/Himeji_Castle), [UNESCO 661](https://whc.unesco.org/en/list/661/gallery/) |
| `kuelap-byggs-ut`, `ridge-fortress` | 584 m i nord–syd och 110 m som bredast, murar 10–20 m, två ingångar i öster och en i väster, runda husgrunder, Pueblo Alto i nordväst, Torreón norr om det, El Tintero (5,5 m) i sydväst | vilka hus som ritas, träden; bredd och höjd överdrivna | taken beskrivs inte och ritas inte; vilken ingång som är den trapetsformade huvudingången sägs inte. Inget foto gick att öppna, formen bygger på texten | [Kuélap](https://en.wikipedia.org/wiki/Ku%C3%A9lap) |
| `fortet-i-nizwa-1650-talet`, `drum-fort-tower` | trumformat torn, 24 öppningar runt toppen, två kanoner vid ingången och fyra kvar på toppen, värn för vakter | byggnaden intill, dörrens form | måtten skiljer sig: 30 × 36 m eller 34 × 45 m (höjd × diameter). Inget foto gick att öppna | [Nizwa Fort](https://en.wikipedia.org/wiki/Nizwa_Fort) |

## Att titta på vid granskningen
- **Khami:** UNESCO nämner en plats på området som fortfarande vördas. Figuren visar bara terrassmurarna.
- **Kuélap:** byggnader av ett urfolk som i dag är en arkeologisk plats. Figuren visar bara murar och husgrunder.
- **Meteora, Strandtemplet och Prambanan:** heliga platser eller minnesmärken. Bara byggnadsformen visas.

## Prövade och hoppade
| Händelse eller plats | Skäl |
|---|---|
| Punakha dzong | ombyggd många gånger efter bränder och skalv; utseendet 1637 är okänt |
| Sans-Souci | ingen öppnad källa beskriver byggnaden så att ruinen går att rita |
| Kyrkan i Humaitá | ingen öppnad källa beskriver den raserade kyrkan |
| Tandens tempel i Kandy | utseendet 1595 är okänt; helig plats i bruk |
| Vita hästens tempel | det första templets utseende är okänt |
| Kasubi | kungagravar som är heliga |
| Carolusborg | dagens form är senare och brittisk; en plats i slavhandeln, som Elmina |
| Kyrkan i Mbanza Kongo | utseendet 1491 är okänt |
| Poverty Point, Mound A | urfolks jordverk, möjligen heligt |
| Te Hau ki Tūranga | urfolks heliga möteshus |
| Oceanien i övrigt | ingen passande byggnad hittades |

Bamiyan, Elmina och Ouidah väntar på ett eget ställningstagande, enligt undersökningen.

## Gick inte att öppna
Wikimedia svarade 429 på flera foton (Kuélap, Nizwa, Sans-Souci, Humaitá). De prövades inte igen.

## Kontroll
`tests/figurer-utokning-4.test.mjs` mäter att figurerna är hela, står på marken och har högst 60 000 trianglar var, att Kuélap är avlång i nord–syd, att skuggvinkeln stämmer med kartans och att not finns på alla fem språk.
