# Fler händelser får figur, omgång 5: istidsdjur och utbrott (#5654)

**Datum:** 2027-01-01. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md) och [omgång 4](2027-01-01-figurer-omgang-4.md). Formerna ligger i `js/figurer-utokning-5.js`.

## DasKrokodils ord
"Ja, kör två omgångar till" och "Ja, till all rekommendation" (bland annat generiska typfigurer för utbrott och istidsdjur). Orden är återgivna av tillsynssessionen, inte skrivna direkt i byggsessionen. Det här är den andra av de två omgångarna.

**Tolkning (inte hans ord):** "generisk typfigur" betyder att figuren får visa en art eller ett utbrott i stället för just det fyndet, men formen får inte påstå mer än källorna. Vulkanerna har därför var sin form efter det källan säger om just dem (kaldera, sidokollaps, tuffkon, askkäglor). Valet av händelser är byggsessionens.

## Ramar som gäller
- En riktig bild går före. Alla fjorton händelser saknade bild.
- Varje händelse har en egen form på kartan. `giant-deer` och `cave-bear` är samma former som redan används i animationerna om arternas utbredning (#4965).
- Inga människor, offer, byar eller gudabilder. Fuji visas bara som natur.
- Inga rättighetsskyddade verk och ingen modellfil utifrån.
- `figureNote` på fem språk säger vad som är valt. Skuggorna i grottan räknas för samma vinkel som figuren får på kartan.

## Händelser, former och källor
Källorna öppnades i arbetet med omgången. De som är nya i en händelse ligger i händelsens `sources`; tre är nya i `data/sources.json` (`wp-woolly-rhinoceros`, `wp-irish-elk`, `wp-cave-bear`). Inga foton är kopierade till repot.

| Händelse och form | Ur källan | Valt | Generiskt eller osäkert | Källa (öppnad) |
|---|---|---|---|---|
| `sista-mammutarna-pa-saint-paul`, `mammoth-at-lake` | päls, långa böjda betar, små öron, kort svans, sluttande rygg med puckel; beståndet dog när ön krympte och sötvattnet tröt | sjöns form och antalet gamla strandlinjer | djuret visar artens vanliga utseende | [Woolly mammoth](https://en.wikipedia.org/wiki/Woolly_mammoth), [Graham m.fl. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4995940/) |
| `mammutungen-yuka`, `young-mammoth` | ung hona, 6–8 år; unga djur hade rund rygg utan puckel | betarnas längd, pälsens färg | pälsens orangebruna färg kan ha uppstått efter döden | [Yuka](https://en.wikipedia.org/wiki/Yuka_(mammoth)), [Woolly mammoth](https://en.wikipedia.org/wiki/Woolly_mammoth) |
| `mammutkalven-ljuba`, `mammoth-calf-in-mud` | 30–35 dagar gammal, päls kvar, dog i djup lera i en flodbädd; mjölkbetar kommer vid ett halvår | flodbäddens form, färgen | inga | [Lyuba](https://en.wikipedia.org/wiki/Lyuba_(mammoth)), [Woolly mammoth](https://en.wikipedia.org/wiki/Woolly_mammoth) |
| `noshorning-i-vargvalpens-mage`, `woolly-rhino` | två horn (ett långt på nosen, ett kortare mellan ögonen), puckel, långt huvud, bred överläpp, brun päls, små öron, svans med tofs | proportionerna förenklade | figuren visar arten, inte biten i magen | [Woolly rhinoceros](https://en.wikipedia.org/wiki/Woolly_rhinoceros) |
| `de-sista-jattehjortarna`, `giant-deer` | omkring 2 m i mankhöjd, breda skovelhorn; färgteckning tolkad ur grottmålningar | formen från artanimationen | figuren visar arten, inte käken | [Irish elk](https://en.wikipedia.org/wiki/Irish_elk) |
| `grottbjornarna-i-prokosjevgrottan`, `hibernating-bear` | björnarna dog i grottan under vintervilan; bred, välvd skalle och kraftig kropp | grottans form, ställningen, färgen | tolkningen av benen är forskarnas | [Kosintsev m.fl. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8423641/), [Cave bear](https://en.wikipedia.org/wiki/Cave_bear) |
| `de-sista-grottbjornarna`, `cave-bear` | brant panna, kraftig kropp (efter skelett) | formen från artanimationen, färgen | figuren visar arten, inte benet | [Cave bear](https://en.wikipedia.org/wiki/Cave_bear) |
| `mount-st-helens-1980`, `flank-collapse-eruption` | norra sidan rasade, utbrottet gick åt sidan, askpelare, omkring 600 km² skog fälld, träden låg parallellt, kratern öppen åt norr | molnens form, antalet träd; vänd så att öppningen syns | vädersträcket stämmer inte med klotets | [1980 eruption](https://en.wikipedia.org/wiki/1980_eruption_of_Mount_St._Helens) |
| `monte-nuovo-bildas-1538`, `tuff-cone-birth` | ny tuffkon vid Lucrinosjön på omkring en vecka | konens och sjöns form, molnet | byn Tripergole visas inte | [Monte Nuovo](https://en.wikipedia.org/wiki/Monte_Nuovo) |
| `jorullo-bildas-1759`, `cinder-cones` | askkägla med fyra mindre käglor i rad nordöst–sydväst, i en rik jordbruksbygd, lava och aska | kratrar, åkrar, lavans väg | käglornas inbördes storlek | [Jorullo](https://en.wikipedia.org/wiki/Jorullo) |
| `fujis-utbrott-864`, `lava-into-lake` | lavan delade en sjö så att Motosu, Shōji och Saiko blev kvar, på nordvästra sidan | bergets form, sjöns kontur, molnet | vänd mot betraktaren, inte i väderstreck | [Mount Fuji](https://en.wikipedia.org/wiki/Mount_Fuji), [Aokigahara](https://en.wikipedia.org/wiki/Aokigahara) |
| `quilotoa-utbrottet`, `caldera-flows` | kaldera omkring 3 km, pyroklastiska strömmar och laharer ända till Stilla havet | formen, antalet strömmar, molnet | bergets form före utbrottet har ingen källa | [Quilotoa](https://en.wikipedia.org/wiki/Quilotoa) |
| `nyiragongo-utbrottet-2002`, `lava-lake-fissure` | stratovulkan, krater med lavasjö, 13 km lång spricka i södra sidan, lava till Goma vid Kivusjön | strömmarnas väg, molnet | staden och människorna visas inte | [Mount Nyiragongo](https://en.wikipedia.org/wiki/Mount_Nyiragongo) |
| `ambryms-kaldera`, `basalt-caldera` | ungefär trekantig ö, 12 km bred kaldera, basalt, stort explosivt utbrott omkring år 50 | öns kontur, molnet | dagens koner (Marum, Benbow) visas inte | [Ambrym](https://en.wikipedia.org/wiki/Ambrym) |

## Att titta på vid granskningen
- **Fuji** är ett heligt berg. Figuren visar bara lava, sjö och moln.
- **Nyiragongo och Mount St. Helens:** utbrott där människor dog. Bara naturen visas.
- **Ljuba** visas stående i leran, inte som död kropp.

## Hoppade
| Händelse | Skäl |
|---|---|
| `keonehelelei-kilauea-1790` | Kīlauea är helig (Pele) och utbrottet dödade människor |
| Laki, Vesuvius, Thera, Krakatau, Tambora, Pinatubo, ullhåriga mammutar på Wrangelön | hade redan figur |
| Toba, sabeltandskattungen, megafaunan i Australien och Amerika, de sista karibiska sengångarna, moafåglarna, Laacher See | har riktig bild |
| Övriga kalderor (till exempel Aso, Kurilsjön, Maninjau, Cerro Blanco) | figurerna skulle se likadana ut; kan ritas senare |
| `vesuvius-472` | samma berg som figuren för år 79; kan ritas senare |
| Kuwae, Sidoarjo, Taveuni, Mount Churchill | inga tydliga drag att rita utan att gissa, eller omstridd orsak |

## Kontroll
`tests/figurer-utokning-5.test.mjs` mäter att figurerna är hela, står på marken och har högst 65 000 trianglar var, att skuggvinkeln stämmer med kartans och att not finns på alla fem språk.
