# Fler händelser får figur, omgång 1 (#5654)

**Datum:** 2026-12-31. Följer reglerna i [beslutet om utökningen](2026-12-31-figurer-utokning-5654.md). Formerna ligger i `js/figurer-utokning-1.js`.

## Urval
Åtta händelser ur kandidatlistan i #5654. Fem saknar bild. Tre har en bild, men figuren visar något som bilden inte visar: hela Vikinglandaren (bilden visar marken på Mars), trummans grodor och hela pyramiden (bilden visar trappan).

## Kännetecken och källor
Alla källor nedan öppnades i omgången. Den som är märkt med * är inte en källa till händelsen, bara till formen.

| Händelse och form | Ur källan | Valt | Källa (öppnad) |
|---|---|---|---|
| `chogha-zanbil-byggs`, `elamite-ziggurat` | 105,2 m i sida, cirka 53 m hög, fem avsatser, tempel överst, lertegel klätt med bränt tegel, inskrifter i var elfte tegelrad, hörnen mot väderstrecken, portar på fyra sidor, trappor till andra avsatsen på tre sidor och till den femte i sydväst | avsatsernas höjd och bredd, templets och portarnas form, att trapporna ligger öppet, pilastrarna, antalet ljusa rader | [Wikipedia](https://en.wikipedia.org/wiki/Chogha_Zanbil) |
| `chankillo-tretton-torn`, `ridge-towers` | tretton torn med jämna, smala mellanrum längs en låg ås i ungefär nord–sydlig riktning, 300 m lång rad, kustöken | tornens form och höjd, stenarna vid foten | [Wikipedia](https://en.wikipedia.org/wiki/Chankillo) |
| `laki-utbrottet`, `crater-row` | rak rad av kratrar från sydväst till nordost, 25 km lång, fler än 130 öppningar, lavafontäner, basaltlava | elva kratrar i stället för fler än 130, kratrarnas och fontänernas höjd, lavans väg, marken | [Wikipedia](https://en.wikipedia.org/wiki/Laki), [Store norske leksikon](https://snl.no/Laki) |
| `philae-landar-pa-kometen-2014`, `comet-lander` | bottenplatta, instrumentplattform och månghörnig kropp av kolfiber, solceller utanpå, tre utfällda ben med isskruvar i fötterna, antenn, styrraket ovanpå | måtten, att kroppen har sex lika sidor, benens leder, den öppna sidan med tre instrument, färgerna; att den står upp | [ESA](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/The_Rosetta_lander), [Wikipedia](https://en.wikipedia.org/wiki/Philae_(spacecraft)) |
| `viking-1-landar-pa-mars`, `mars-lander` | sexsidig bas med sidor på 1,09 och 0,56 m, tre ben på de korta sidorna, fötter i en triangel med 2,21 m sida, två kraftkällor (58 cm breda) under vindskydd, två cylindriska kameror vid en lång sida, provarm mitt på den, väderbom från ett av benen, parabol på en bom, tre landningsmotorer | alla höjder, vindskyddens form, armens läge, parabolens storlek, färgerna | [NASA NSSDCA](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1975-075C) |
| `stora-dammen-i-marib`, `earthen-dam` | packad jord med triangulärt tvärsnitt mellan två klippgrupper, stenarbete i ändarna, utskov och slussar i norra änden, bevattning | **höjden är starkt överdriven** (580 m lång, 4 m hög), klipporna, stenarbetets form, två öppningar, kanalen och fälten | [Wikipedia](https://en.wikipedia.org/wiki/Marib_Dam) |
| `bronstrummor-fran-dong-son`, `frog-drum` | sol i mitten, ringar med krigsskepp och fjäderprydda krigare, grodor ovanpå, paddor längs kanten på en av grupperna*; kroppens form och de parvisa handtagen är efter händelsens foto | antalet grodor, skepp, krigare och strålar; krigarna och skeppen är bara antydda | [Wikipedia](https://en.wikipedia.org/wiki/Đông_Sơn_culture), [Wikipedia om trumman](https://en.wikipedia.org/wiki/Đông_Sơn_drum)* |
| `befjadrade-ormens-tempel`, `serpent-head-pyramid` | sex avsatser i talud-tablero, ormhuvuden och en annan varelses huvuden om vartannat, ormkroppar i relief, snäckor mot blå botten; huvudenas form, trappan och huvudena på dess sidomurar är efter händelsens foto | höjden mot bredden, antalet huvuden, den blå tonen | [Wikipedia](https://en.wikipedia.org/wiki/Temple_of_the_Feathered_Serpent,_Teotihuacan) |

## Valt
- **Dammen visas i sin äldsta beskrivna form**, 4 m hög. Stenklädseln och höjden 7 m kom först omkring 500 f.Kr., alltså efter händelsen.
- **Pyramiden visas utan plattformen Adosada**, som byggdes framför den på 300-talet. Vilken varelse de andra huvudena föreställer är omtvistat, och figuren tar inte ställning.
- **Philae visas stående**, som den var tänkt att landa. Den studsade två gånger och blev liggande på sidan i en spricka. Det står i `figureNote`.
- **Vikinglandaren står vid Cape Canaveral**, där händelsen ligger på kartan. `figureNote` säger att den inte står på Mars.
- Ziggurathörnen, tornraden, kraterraden och dammens slussar är vridna efter källans väderstreck.

## Inte med i omgången
- **`polzunovs-angmaskin-1766`**: den öppnade källan beskriver två cylindrar men inte hur maskinen såg ut. En figur skulle bli påhittad.
- **`sista-mammutarna-pa-saint-paul` och `mammutungen-yuka`**: källorna gick inte att öppna i omgången (Wikipedia svarade 429, PMC visade bara en kontrollsida). De kan tas när källorna är lästa.
- **`vita-hastens-tempel`**: grundandet är tradition, och det första templets utseende är inte känt.

## Kontroll
`tests/figurer-utokning-1.test.mjs` mäter att figurerna är hela, står på marken, har högst 60 000 trianglar var, stämmer med källans mått där de finns och har not på alla fem språk.
