# Fler händelser får figur, omgång 11: föremål, skatter, gravar och konstverk (#5654)

**Datum:** 2027-01-01. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md), [omgång 4](2027-01-01-figurer-omgang-4.md), [omgång 5](2027-01-01-figurer-omgang-5.md), [omgång 7](2027-01-01-figurer-omgang-7.md), [omgång 8](2027-01-01-figurer-omgang-8.md), [omgång 9](2027-01-01-figurer-omgang-9.md) och [omgång 10](2027-01-01-figurer-omgang-10.md). Formerna ligger i `js/figurer-utokning-11.js`.

## DasKrokodils ord
"Kör planen som den står" och "Ja, starta omgång 10 och 11". Orden är återgivna av tillsynssessionen, inte skrivna direkt i byggsessionen. Planen finns i #5654.

**Tolkning (inte hans ord):** valet av händelser är byggsessionens. Alla fjorton saknade bild och figur, var `source-checked` eller bättre och hade en källa där föremålet gick att känna igen. Valet av arkeologiska föremål framför sådant som är heligt i en levande tradition följer antropologens rapport (#5722).

## Ramar som gäller
- En riktig bild går före. Alla fjorton händelser saknade bild.
- Varje form används av en enda händelse.
- Inga människor, kroppar eller kvarlevor. Gravar visas som byggnad eller föremål. Människofigurer på föremålen (lyrans framstycke, guldhornen, klockställets stöd) är utelämnade.
- Inga föremål som används i levande tro, och inga urfolks heliga föremål.
- Inga modellfiler utifrån. Referensfoton öppnades för att se formen och ligger inte i repot.
- Skrift och tecken på figurerna är påhittade. De säger ingenting och ska inte läsas som den riktiga texten.
- `figureNote` på fem språk säger vad som är valt. Skuggorna räknas för samma vinkel som figuren får på kartan (`VRIDNING`).
- Figurerna är illustrationer och inte skalenliga.

## Händelser, former och källor
Källsidorna öppnades 2027-01-01. Källorna fanns redan på händelserna; inga nya lades till i `data/sources.json`.

| Händelse och form | Ur källan | Valt | Osäkert | Källa (öppnad) |
|---|---|---|---|---|
| `lyrorna-fran-ur`, `bull-headed-lyre` | lådlyra vars form ska likna en tjurkropp, tjurhuvud i guld, ögon, hår och skägg av lapis lazuli, framstycke av snäcka i jordbeck, elva strängar, spelades stående | vilken lyra, mått, mönster, armarnas ränder | hornen på drottningens lyra är moderna; bilderna på framstycket är utelämnade | [Lyres of Ur](https://en.wikipedia.org/wiki/Lyres_of_Ur) |
| `pyramidtexterna-unas`, `star-ceiling-burial-chamber` | gavelformat tak, blått med guldstjärnor, lodräta textkolumner i blått (även i västgaveln), väggar vid sarkofagen av alabaster med målade dörrar, sarkofag av gråvacka vid västväggen | snittet, mått, dörrarnas färger, tecknen | locket ligger på; källan säger att graven var plundrad | [Pyramid of Unas](https://en.wikipedia.org/wiki/Pyramid_of_Unas) |
| `medracen`, `columned-tumulus` | rund grav av huggen sten, 60 inbyggda doriska kolonner, egyptisk hålkälslist, kon i trappsteg med platt topp | antal steg, proportioner, fallna block | dateringen är omstridd (se händelsen) | [Medracen](https://en.wikipedia.org/wiki/Medracen) |
| `krukslatten-i-laos`, `stone-jar-field` | krukor huggna ur berg, 1–3 m, mest sandsten, i klungor på kullar; runda stenskivor med en platt sida intill | antal, former, kanter, färger, gräs | inget | [Plain of Jars](https://en.wikipedia.org/wiki/Plain_of_Jars) |
| `duenos-inskriften`, `joined-triple-vase` | tre klotrunda kärl av mörk bucchero, ihopsatta med tre korta cylindriska stag, inskrift i ungefär ett och ett halvt varv | proportioner, mynningar, var raderna går | tecknen är påhittade | [Duenos inscription](https://en.wikipedia.org/wiki/Duenos_inscription) |
| `markis-yis-klockspel`, `bronze-bell-rack` | 65 bronsklockor, ställ i rät vinkel, två par grova balkar och tre mindre överst, linsformat tvärsnitt, urskuren mynning, 36 knoppar på stora klockor, två smala pelare | fördelningen på raderna, mått, färger, raka stolpar | originalets stöd är sex bronsfigurer med svärd; de visas inte. Knopparna sitter bara på nedersta raden | [Bianzhong](https://en.wikipedia.org/wiki/Bianzhong) |
| `la-tolita-storhetstid`, `gold-mask-platinum-eyes` | guldmask med ögon och tänder av platina (bildtext, MuNa i Quito); smeder som arbetade platina | ansiktets form, öron, mått, stöd | **källan säger inget om formen**, bara materialet | [Tumaco-La Tolita culture](https://en.wikipedia.org/wiki/Tumaco-La_Tolita_culture) |
| `guldhornen-fran-gallehus`, `golden-horns` | två horn av dubbelt guldblad med ringar, det långa med sju smyckade och sex släta delar, det korta tjockare med sex delar och runor vid mynningen; stjärnor, ormar och fiskar bland bilderna | ornamentens placering, runornas streck, stöden | originalen är nedsmälta; krökningen är osäker | [Golden horns](https://en.wikipedia.org/wiki/Golden_horns_of_Gallehus), [Nationalmuseet](https://natmus.dk/historisk-viden/danmark/oldtid-indtil-aar-1050/yngre-jernalder-400-800/guldhornene/), [Lex](https://lex.dk/Guldhornene) |
| `hovdingagravarna-i-snartemo`, `gilt-hilt-sword` | svärd med ädelmetallbeslag, förgyllda pressade bleck på fästet med germansk djurstil, bältesspänne; troligen sammansatt av delar av olika ålder | bladets form, mått, mönster, stödet | källorna beskriver inte bladet; djurstilen är förenklad till flätverk | [SNL](https://snl.no/Snartemofunnene), [Historiska museet](https://historiska.se/en/explore-history/history-hub/the-gold-of-timra/) |
| `stenkloten-i-diquis`, `stone-sphere-row` | klot från några centimeter till över två meter, mest gabbro, även kalksten och sandsten, släta, troligen i linjer mot hövdingarnas hus | antal, storlekar, färger, mark | dateringen är osäker; husen visas inte | [Stone spheres](https://en.wikipedia.org/wiki/Stone_spheres_of_Costa_Rica) |
| `orkhoninskrifterna`, `turtle-borne-stele` | stenhällar på huggna sköldpaddor, text på alla sidor på fornturkiska och kinesiska, Kül Tigins häll 3,3 × 1,3 m, drake och stenbock på Bilges sten | sköldpaddans form, krönet, var bilderna sitter | figuren förenar Kül Tigins mått med bilderna på Bilges sten | [Orkhon inscriptions](https://en.wikipedia.org/wiki/Orkhon_inscriptions), [Kul Tigin](https://en.wikipedia.org/wiki/Kul_Tigin) |
| `bakhshalimanuskriptet`, `birch-bark-leaves` | 70 trasiga blad av björknäver, sharadaskrift, punkt som tecken för noll | antal blad som visas, former, stöd | tecknen är påhittade | [Bakhshali manuscript](https://en.wikipedia.org/wiki/Bakhshali_manuscript) |
| `laguna-kopparplattan`, `embossed-copper-plate` | koppar, cirka 20 × 30 cm, omkring tio rader kawiskrift präglade direkt i plattan | bucklor, kanter, färg, stöd | tecknen är påhittade | [Laguna Copperplate](https://en.wikipedia.org/wiki/Laguna_Copperplate_Inscription) |
| `koreansk-stjarnkarta-i-sten-1395`, `carved-star-map-slab` | svart häll 122,5 × 211 × 12 cm, 1 467 stjärnor, 264 stjärnbilder, ekliptika, ekvator, skala i 365 delar | stjärnornas platser, linjer, textrader, överskrift | kartan går inte att använda som stjärnkarta | [Cheonsang Yeolcha Bunyajido](https://en.wikipedia.org/wiki/Cheonsang_Yeolcha_Bunyajido) |

## Att titta på vid granskningen (historiker, antropolog)
- **La Tolita:** bara materialet är belagt. Räcker det, eller ska figuren bort?
- **Gravfynd:** lyran, klockspelet, Snartemosvärdet och Unas gravkammare kommer ur gravar. De visas utan kvarlevor.
- **Orkhon:** en häll får både Kül Tigins mått och Bilges bilder.
- **Lyran:** figuren blandar drag från flera lyror i samma fynd.

## Valda bort
| Händelse | Skäl |
|---|---|
| `amerikas-aldsta-guld-jiskairumoko` | källan säger bara nio guldpärlor; artikeln med formen gick inte att öppna |
| `majkopkurganen`, `thulamela-guldsmide`, `dipylonkannan`, `bikupegravarna-i-bat` | utseendet beskrivs inte eller bara knapphändigt |
| `david-vaserna` | formen finns redan (`porcelain-vase`, `dragon-urn`), och vaserna gjordes för ett tempel |
| Kungliga spelet från Ur | samma fynd som lyran |
| Stenpengarna på Yap, Kalaniʻōpuʻus fjädermantel, Te Hau ki Tūranga, Gyllene stolen, Dhammazedis klocka | används eller vördas i levande traditioner |
| Gravar med bevarade kroppar | ingen byggnad eller föremål går att visa utan kvarlevorna |

## Gick inte att öppna
Wikimedia svarade 429 på flera bildförsök. PNAS svarade 403 på artikeln om guldpärlorna, och PubMed Central gav ingen fulltext.

## Kontroll
`tests/figurer-utokning-11.test.mjs` mäter att figurerna är hela, står på marken och har högst 60 000 trianglar var, att skuggvinkeln stämmer med kartans, att varje form finns en gång hos sin händelse och att not finns på alla fem språk.
