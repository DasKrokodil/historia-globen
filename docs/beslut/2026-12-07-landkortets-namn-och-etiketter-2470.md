# Landkortets namn och etiketter (#2470)

**Datum:** 2026-12-07. Del av #1274 (utvärderingen av landspiloten). DasKrokodil 2026-11-28: följ pedagogens råd med UX-expertens granskning. Genomfört av Claude Code (Sonnet high); granskat av ux-tillganglighet, larare och sprak-de/en/es/fr.

## Beslut
1. **Etiketten ovanför namnet på platskortet** är "Det här följer du" när man följer platsen (ny nyckel `place.followLabel`, fem språk). I en turs platssteg, där inget följs, står "Plats" som förut. Nyckeln `place.label` ändras inte, eftersom den också används för "Plats:" i en händelses detaljer.
2. **Typraden "Land"** blir "Land (i dag)" (`place.type.country`, fem språk). Den syns också i fokusmenyns rader, där den inte bröt raden vid 400 px.
3. **Mikrotexten "Land = område med egen gräns i dag"** läggs inte till: raden finns redan i `place.borderNote` ("Linjen på kartan visar dagens gräns …", #2474, #1956) och i `help.glossary.countryText`. Att upprepa den en tredje gång gav enligt UX-granskningen bara brus.
4. **Aotearoas `introNotes`** (`data/platser.json`) får två stycken: namnparet och att människor kom först omkring 1250–1350. Fem språk. Källan `wp-new-zealand` (redan i `sources.json`) läggs till i platsens `sources`.

## Källor (öppnade 2026-12-07, en.wikipedia)
- *New Zealand*, avsnittet Etymology: Abel Tasman gav öarna namnet Staten Landt; efter 1643 döpte nederländska kartritare om landet till *Nova Zeelandia* efter provinsen Zeeland, senare anglifierat till *New Zealand*. Avsnittet om namnen: Aotearoa är det nuvarande maoriska namnet, och "originally referred to just the North Island"; maori hade inget känt namn för öarna tillsammans före européerna.
- *History of New Zealand*, inledningen: människans historia där dateras till mellan 1320 och 1350 e.Kr. (huvudsakliga bosättningen), då polynesier upptäckt och bosatt landet. **Källorna skiljer sig något:** händelsen `polynesier-nar-aotearoa` (source-checked) anger "omkring 1250–1350" med osäkerhet; texten använder spannet 1250–1350 med "omkring" och motsäger inte Wikipedia.
- Vulkanutbrotten före 1250 är kortets egna händelser (Rotoiti −62 049, Oruanui −23 724, Rotomakaldera −7 411, Tuhua −5 649, Hatepe 232).
- Nivå: `source-checked` (platsen har redan den).

## Granskningens ändringar
Tyska "Das verfolgen Sie" → "Das verfolgen Sie gerade" och spanska "Lo que sigue" → "Lo que está siguiendo" (det förra betyder "det som kommer härnäst"); engelskans och spanskans "realm/reino" → "empire/imperio" enligt ordlistan; "tom på mänsklig historia" omskrevs så att det inte läses som att inget hände ("bodde ingen här … vulkanutbrott i naturen"); etiketten i en turs platssteg behåller "Plats". Förslaget "Platsen du följer" (pedagogen) valdes inte: DasKrokodils ordalydelse i issuet gäller.
