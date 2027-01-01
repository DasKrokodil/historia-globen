# Fler händelser får figur, omgång 7: borgar, murar, torn, palats och fästningar (#5654)

**Datum:** 2027-01-01. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md), [omgång 4](2027-01-01-figurer-omgang-4.md) och [omgång 5](2027-01-01-figurer-omgang-5.md). Formerna ligger i `js/figurer-utokning-7.js`.

## DasKrokodils ord
"Kör planen som den står". Orden är återgivna av tillsynssessionen, inte skrivna direkt i byggsessionen. Planen finns i #5654 (omgång 7: borgar, murar, torn, palats och fästningar, 12–14 figurer).

**Tolkning (inte hans ord):** valet av händelser är byggsessionens. Alla saknade bild och figur, var `source-checked` eller bättre och hade en källa där utseendet gick att öppna. Spridningen över världsdelar och perioder vägde tyngre än störst kändisskap.

## Ramar som gäller
- En riktig bild går före. Alla fjorton händelser saknade bild.
- Varje form används av en enda händelse. Inga människor, krigare, trupper eller gudabilder. Kanoner står tomma.
- Krig: Krak des Chevaliers och Brimstone Hill visas bara som byggnader.
- Inga rättighetsskyddade verk och ingen modellfil utifrån. Referensfoton öppnades för att se formen och ligger inte i repot.
- `figureNote` på fem språk säger vad som är valt. Skuggorna räknas för samma vinkel som figuren får på kartan (`VRIDNING`).

## Händelser, former och källor
Nya i `data/sources.json` och i händelsernas `sources`: `unesco-1358`, `unesco-939`, `unesco-910` och `tokyo-edo-matsumoto-castle`.

| Händelse och form | Ur källan | Valt | Osäkert | Källa (öppnad) |
|---|---|---|---|---|
| `biskupin-byggs`, `lake-stockade` | by på en blöt ö i en sjö, vall av ekstockar i lådor med jord och palissad, vågbrytare, omkring 100 hus i rader längs gator med plankor | porten med runt tak (efter dagens modell på platsen, sedd på foto), takmaterialet, antal hus | texten beskriver inte porten eller taken | [Biskupin](https://en.wikipedia.org/wiki/Biskupin) |
| `murarna-kring-chengtoushan`, `moated-ring-wall` | rund boplats med vallgrav och mur av packad jord, tidiga risfält | murens mått, husen, risfältens läge | portarnas antal uppges olika (tre eller fyra); inga portar ritas | [Chengtoushan](https://en.wikipedia.org/wiki/Chengtoushan) |
| `sungbos-eredo`, `deep-ditch-bank` | dike med släta väggar i laterit och vall på insidan, upp till 20 m höjdskillnad, träd längs kanterna som gör en grön tunnel | dikets bredd, att bara ett kort stycke visas, träden | när vallarna byggdes är omstritt (står i händelsen) | [Sungbo's Eredo](https://en.wikipedia.org/wiki/Sungbo%27s_Eredo) |
| `krak-des-chevaliers-1142`, `concentric-castle` | koncentrisk borg av kalksten, yttre mur 9 m med runda torn, inre borg med fyrkantiga torn, brant stenfot med fyra runda torn, grav med akvedukt i öster, ingång mellan två torn i öster | antalet torn i yttermuren, klippans form, mått | källans text säger att graven låg i öster; kontrollera mot en plan | [Krak des Chevaliers](https://en.wikipedia.org/wiki/Krak_des_Chevaliers) |
| `vita-tornet-i-kamjanets-1276`, `brick-keep-tower` | runt tegeltorn, 30 m, murar 2,5 m, smala gluggar nertill, spetsiga fönster och nischer överst, tandsnittslister, tinnar, på en kulle | bredden (efter foto), trappan, antal öppningar | källan nämner ett spetsigt tak; det syns inte på foto och ritas inte | [Tower of Kamyenyets](https://en.wikipedia.org/wiki/Tower_of_Kamyenyets) |
| `hodynastins-citadell-byggs`, `stone-citadel-gate` | fyrkantigt citadell av stora kalkstensblock, fyra portar, södra porten 9,5 m hög och 15 m bred med tre valv (foto), vallgravsrester | utsnittet: södra porten och murstumpar, muren som svänger bakåt, träden | hela muren (870 × 883 m) går inte att visa i figuren | [Citadel of the Hồ Dynasty](https://en.wikipedia.org/wiki/Citadel_of_the_H%E1%BB%93_Dynasty), [UNESCO 1358](https://whc.unesco.org/en/list/1358/) |
| `matsumoto-slott-1594`, `black-castle-keep` | svartlackad träpanel och vit puts, fem våningar utifrån (sex inuti), mindre torn och månskådningsveranda, vallgrav | det röda räcket och stenfoten efter källsidans foto; fönster och gavlar förenklade | figuren visar dagens utseende | [Edo Legacy Travel](https://edolegacytravel.metro.tokyo.lg.jp/spots/matsumoto-castle/), [Matsumoto Castle](https://en.wikipedia.org/wiki/Matsumoto_Castle) |
| `fastningen-hwaseong-1796`, `pavilion-fortress-wall` | mur av sten och tegel, 4–6 m, södra porten Paldalmun med paviljong i två våningar och halvrunt utanverk, hörnpaviljonger, fyrbåk med fem skorstenar | ett utdrag, avstånd, mått, färger efter foto | portens riktning och utanverkets öppning | [Hwaseong Fortress](https://en.wikipedia.org/wiki/Hwaseong_Fortress), [UNESCO 817](https://whc.unesco.org/en/list/817) |
| `lalbaghfortet-i-dhaka-1678`, `garden-fort-tomb` | Pari Bibis grav i mitten med falsk åttkantig kupol klädd i mässing, moské med tre kupoler i väster, audienssal i två våningar och fyrkantig tank i öster, kanal med fontäner, södra muren med fem bastioner, portar i söder, rödaktig färg | småtornen, trädgården, avstånden, sydportens form | källan säger att de två södra portarna tidigare var stora bågar; en port ritas | [Lalbagh Fort](https://en.wikipedia.org/wiki/Lalbagh_Fort) |
| `chehel-sotoun-i-isfahan-1647`, `columned-pool-pavilion` | tjugo smala träpelare vid ingången som speglas i vattnet så att de ser ut att vara fyrtio, sal bakom | takets form, nischer, trädgård, bassängens mått; form efter foto | Unescos sida om de persiska trädgårdarna öppnades inte | [Chehel Sotoun](https://en.wikipedia.org/wiki/Chehel_Sotoun) |
| `masmakfortet-borjar-byggas-1865`, `mud-corner-fort` | lerfort med stengrund, koniska hörntorn omkring 18 m, port i västmuren 3,6 m med liten dörr, ventilationshål, rum runt en gård | tinnar och torn efter foto, husen i gården | tornens mått (det ena högre) efter foto | [Masmak Fort](https://en.wikipedia.org/wiki/Masmak_Fort) |
| `brimstone-hill-belagras-1782`, `twin-peak-fort` | brant kulle med två toppar, 230 m, huggen basalt med kalksten kring hörn och gluggar, citadellet Fort George (polygonalt) på den ena toppen | kullens form, husen, kanonerna, den andra toppens ruiner | basalt enligt UNESCO; andra uppgifter säger andesit | [UNESCO 910](https://whc.unesco.org/en/list/910/), [Brimstone Hill](https://en.wikipedia.org/wiki/Brimstone_Hill_Fortress_National_Park) |
| `xochicalco-blomstrar`, `terraced-hill-city` | utjämnad kulle med terrasser och stödmurar, mur med försvarade ingångar nedtill, pyramider, bollplaner, rad av altare längs en väg, palats | antal, lägen, husens tak | tre bollplaner enligt källan; en ritas | [UNESCO 939](https://whc.unesco.org/en/list/939/), [Xochicalco](https://en.wikipedia.org/wiki/Xochicalco) |
| `el-badi-palatset-1578-1593`, `sunken-garden-ruin` | ruin i dag: gård 135 × 110 m, bassäng 90 × 22 m, fyra nedsänkta trädgårdar, murar av stampad jord | murarnas brott, porten i väster (efter foto), pelarstumpar i öster | figuren visar ruinen, inte palatset 1593 | [El Badi Palace](https://en.wikipedia.org/wiki/El_Badi_Palace) |

## Att titta på vid granskningen (historiker, geograf)
- **Krak:** graven och akvedukten ritas i öster som källan säger. Stämmer väderstrecket?
- **Xochicalco:** muren kring den lägre delen ritas runt hela kullen; Unesco säger att den lägre delen omges av murar, men inte exakt var.
- **Chengtoushan:** Wikipedia ger bara att muren och graven var runda och av packad jord. Mått och hus är valda.
- **Hồ:** antalet valv i söderporten kommer från foto, inte från texten.
- **Lalbagh:** byggdes aldrig färdigt; figuren visar dagens anläggning.

## Valda bort
De här valdes bort vid urvalet, utan att någon källa om utseendet öppnades. De kan prövas senare.

| Händelse eller plats | Skäl |
|---|---|
| Palissaden i San José Mogote, befästa boplatser i östra Litauen, Kastelli jättekyrka, Arslantepe | äldre anläggningar där formen troligen är svår att belägga |
| Marienburg, Nagoya, Hirosaki, Sendai, Tobolsk, Mafra, Shuri | liknande form finns redan i omgången eller i omgång 4 (Himeji), eller världsdelen var redan med |
| Fort Zeelandia, Fort Provintia, Sans-Souci | utseendet vid händelsens tid svårt att belägga (Sans-Souci hoppades även i omgång 4) |
| Carolusborg och fortet på Kunta Kinteh-ön | platser i slavhandeln; väntar på ett eget ställningstagande, som Elmina |
| Kasubi | kungagravar som är heliga |
| Kuwait Towers | nutida verk; rättigheter |
| Thaba Bosiu, guldet i Stora Zimbabwe | händelsen handlar om ett berg eller ett hantverk, inte en byggnad |
| Oceanien (stenmurarna i Falefadalen) | odlingsmurar, ingen borg; inget annat passande hittades |

## Gick inte att öppna
Wikimedia svarade 429 på en del foton (Lalbagh, Brimstone). Wikipedia svarade 429 på API-anrop och sidorna lästes i stället direkt. `lugares.inah.gob.mx` går inte att nå i sessionen. Cambridge-artikeln om Xochicalco svarade inte.

## Kontroll
`tests/figurer-utokning-7.test.mjs` mäter att figurerna är hela, står på marken och har högst 60 000 trianglar var, att skuggvinkeln stämmer med kartans och att not finns på alla fem språk.
