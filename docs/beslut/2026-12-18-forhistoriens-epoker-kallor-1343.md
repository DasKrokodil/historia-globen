# Förhistoriens epoker: källa, årtal och rader (#1343, uppföljning av 2026-11-13)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes. Beslutet 2026-11-13 ([forhistoriens-epoker-1343](2026-11-13-forhistoriens-epoker-1343.md)) lämnade öppet vilken källa och vilka årtal den egna indelningen följer. Det här är det beslutet.

## Beslut
1. **Källor.** Nivå A (geologisk, hela världen): ICS:s tabell som data (`ics-chart-data`, CC BY 4.0, chart.ttl öppnad 2026-12-18) med engelska Wikipedia (Pleistocene, Holocene) och Wikidata (CC0) som kontroll. Nivå B (kulturella stadier med region): engelska Wikipedia (Paleolithic, Middle Stone Age, Neolithic, Chalcolithic, Mesolithic), sekundärkälla med CC BY-SA, öppnade 2026-12-18. Ingen institutionell källa med öppen text för nivå B hittades; Historiska museets text har ingen angiven licens och används bara som länkad källa för Nordens forntid, som förut.
2. **Nivåer och rader** (sju, i `data/perioder.json`, indelningen `manniskans-forhistoria`, först i filen; id med prefixet `forhistoria-`):
   - Nivå A, "Hela världen": Pleistocen (cirka 2,58 miljoner år sedan–cirka 9700 f.Kr.) och Holocen (cirka 9700 f.Kr.–i dag).
   - Nivå B: Paleolitikum (Afrika, Europa och Asien), Middle Stone Age i Afrika söder om Sahara, Neolitikum i Levanten, Neolitikum i Nordvästeuropa och Kopparålder i Västasien.
   - Alla `source-checked`, ingen `two-sources` (Wikipedia och Wikidata är inte oberoende av varandra, och stadiegränser får inte högre nivå enligt beslutet 2026-11-13, punkt 2).
3. **Holocenens start är cirka 9700 f.Kr. (−9699).** ICS-tabellen anger 0,0117 miljoner år; Wikipedia räknar det som 11 700 år före 2000 eller cirka 9700 f.Kr.; Wikidata har 9701 f.Kr., som utan år 0 blir 9700 f.Kr. hos oss. Skillnaden är ett år och står öppet i noten.
4. **Mesolitikum har ingen rad** (Wikipedia, Mesolithic: Skandinavien saknar en vedertagen mesolitisk period). **Later Stone Age och Early Stone Age har ingen rad:** den förra saknar slutår i källan, den senare ligger inom Paleolitikum. Lower, Middle och Upper Paleolithic är inte egna rader (taket är åtta rader). Wikidatas värden för neolitikum används inte (tre startvärden utan referens). De kan läggas till när en källa med slutår och region öppnats.
5. **Märkning (följer beslutet 2026-11-13, punkt 4):** varje knapp har ett nytt fält `region` (text på fem språk, valfritt i `schemas/perioder.schema.json`) som står först i årsraden ("Levanten · cirka 10 200–4500 f.Kr."). Nordens tre knappar har regionen "Norden" ("Norden · cirka 12 000–1700 f.Kr."). Årsraden får "cirka" när `edtf` har ~ och namnet inte redan har årtal (`range.preset.approx`, fem språk). Regionen "Afrika, Europa och Asien" för Paleolitikum är vår sammanfattning; Wikipedia anger ingen region.
6. **Nordens inledning (punkt 5):** en kort första mening i `simplification` säger att det är Nordens indelning, att den inte gäller världen och att det fanns skrift och stat i Mellanöstern under delar av tiden (stenåldern 12 000–1700 f.Kr. omfattar `kilskriften`, `egypten-enas` och `stonehenge`).
7. **Språkpunkter (punkt 8):** Franska "Préhistoire des pays nordiques" ersätts av "Périodes anciennes des pays nordiques" och knapparna blir "Âge de la pierre/du bronze/du fer dans les pays nordiques", eftersom bronsålder och järnålder är Protohistoire. Tyska "Vorgeschichte" används bara för Nordens indelning; den globala heter "Frühe Menschheitsgeschichte". "Middle Stone Age" står på engelska i alla språk, eftersom tyskans Mittelsteinzeit betyder mesolitikum. Termerna står i [ordlistan](../ordlista-oversattning.md), avsnitt 12.
8. **Samma ordning på alla språk** (punkt 3 i beslutet 2026-11-13) gäller oförändrat; ingen språkordning.

## Kvar öppet
- Lärargranskning (#1109) och granskning av språkexperterna före release; inga hänvisningar till åk 4–6 före det.
- Early/Later Stone Age och Wikidatas neolitikumvärden när en källa med slutår och region har öppnats.
- Om grupperna ska vara hopfällbara på 400 px: formuläret rullar redan; höjden med en fjärde grupp mättes inte separat men webbläsarprovet för knapparnas storlek och bredd gäller (44 px, ingen horisontell scroll).
