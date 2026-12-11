# Wikidatas århundraden (precision 7) och omgång 2 av punkt på huvudstaden (#2983)

**Datum:** 2026-12-11. **Status: förslag, väntar på DasKrokodil.** Punkt 1 och 2 är Claude Codes rekommendation; inget i datan bygger på dem än. Punkt 3 är resultatet av omgång 2, enligt DasKrokodils ja i #2983 (2026-12-08) och formatet i [2026-12-05-capitalpoint-2930.md](2026-12-05-capitalpoint-2930.md) och [2026-12-07-capitalpoint-pilot-2931.md](2026-12-07-capitalpoint-pilot-2931.md).

## Beslut (förslag)
1. **Wikidatas precision 7 läses strikt, som Wikidata själv gör.** Enligt [Help:Dates](https://www.wikidata.org/wiki/Help:Dates) (öppnad 2026-12-11) tolkar Wikidatas gränssnitt precision 7 efter den strikta definitionen: ett århundrade börjar med ett år som slutar på 01 och slutar med ett år som slutar på 00 ("Any date in range 1801-1900 with precision 7 is interpreted as 19th century"). Ett värde Y är alltså århundrade N = ⌊(Y − 1) / 100⌋ + 1 (för år efter vår tideräkning). Sultanatet Mogadishus `+0901` är 900-talet (10th century) och `+1600` är 1500-talet (16th century).
2. **Omräkning till `capitalPoint`:** `founded` = 100 · (N − 1) + 1 och `dissolved` = 100 · N − 1, `precision: 7` och `edtf` med X som valideraren kräver (förslaget 4d i #2930), skrivet efter sajtens århundraden: Mogadishu `"09XX/15XX"` (EDTF:s `09XX` är 900–999). Då ger sajtens `formatCentury` samma århundrade som Wikidata i båda ändarna (901 blir "900-talet", 1599 blir "1500-talet"), och romben syns bara år som ligger inom århundradet både enligt den strikta definitionen och enligt sajtens (1500-talet = 1500–1599). Året 1600 tappas i slutet (och året 900 i början står bara i `edtf`); det är priset för att ingen kod behöver ändras. Mogadishu blir 901–1599, "900-talet–1500-talet".
3. **Ett år som slutar på 00 kontrolleras mot en andra källa.** Help:Dates säger själv att det är "safer to avoid years with the last digits 00", eftersom redigerare ofta menar det vardagliga århundradet. Ett sådant värde (Mogadishus `+1600`) får bara användas om Wikidatas beskrivning eller den öppnade Wikipedia-artikeln anger samma århundrade; annars skrivs skillnaden öppet i `note` och nivån stannar på `source-checked`, eller staten väntar.

## Omgång 2: vilka stater som klarar kraven
Krav som i piloten: huvudstad (P36) med koordinat (P625) i Wikidata, start- och slutår. Wikidata svarade ofta 429; enligt uppdraget togs färre i stället för att försöka om.

| Kandidat | Wikidata | Resultat (öppnat 2026-12-11) |
|---|---|---|
| Mutapa | Q854468 | ingen P36 |
| Rozvi | Q986822 | ingen P36 |
| Lunda | Q1796223 | ingen P36 |
| Loango | Q1479630 | ingen P36 |
| Kakongo | Q369587 | ingen P36 |
| Nri | Q145749 | ingen P36 |
| Ndongo | Q1796232 | P36 Caculo Cabaça (Q9672118) saknar koordinat |
| Harar (emiratet) | Q5372551 | ingen P36 och inga årtal |
| Luba, Ife | – | statens post hittades inte med de sökningar som gick igenom (övriga gav 429); pilotens resultat (ingen P36) står kvar |
| Sultanatet Mogadishu | Q861784 | P36 Mogadishu (Q2449) med koordinat; årtalen `+0901` och `+1600`, precision 7 |
| Ajuran | Q862532 | **ingen P36 längre** (issuet och piloten angav huvudstad); årtalen `+1201` och `+1700`, precision 7 |

**Ingen stat läggs in i omgång 2.** Bara Sultanatet Mogadishu klarar kraven, och det väntar på punkt 1–3. Ajuran faller bort tills Wikidata har en huvudstad igen.

## Varför
Sajten räknar århundraden som "1500-talet" = 1500–1599, Wikidata som 16th century = 1501–1600. Utan en regel visar romben fel århundrade i ena änden (`formatCentury(1600)` är "1600-talet"). Ajurans beskrivning i Wikidata ("13th-late 17th century") stämmer med den strikta läsningen av `+1201` och `+1700`, vilket talar för punkt 1.

## Berör
`data/empires/index.json` (`capitalPoint`), `js/capital-point.js` (`capitalPointSpan`, som visar precision 7 som århundrade), #2983, #2931, #2930. Säger DasKrokodil ja, läggs Mogadishu in i ett eget byggissue efter kontrollen i punkt 3.
