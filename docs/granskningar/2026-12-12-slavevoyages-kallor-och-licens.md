# Underlag för kartlinjer om den transatlantiska slavhandeln

Granskning för #3456 och förslag till #3389. Alla källor nedan öppnades den 12 december 2026.

## Vilka uppgifter får användas?

**Nej till att hämta linjernas omfattning från SlaveVoyages Estimates.** Utgivaren SlaveVoyages Consortium anger CC BY-NC 3.0 United States för alla tal i Estimates och för värden som forskarna har beräknat för att fylla luckor i resedatabasen. Projektets licensvillkor utesluter NC. Länka gärna till Estimates så att läsaren själv kan undersöka materialet. [Utgivarens rättighetstabell, avsnittet Data](https://legacy.slavevoyages.org/blog/legal) · [Estimates](https://legacy.slavevoyages.org/assessment/estimates)

**Ja till enskilda direkt dokumenterade reseuppgifter** som utgivaren anger som public domain. Nedladdningen innehåller både dokumenterade och beräknade värden. Kontrollera fältet i den aktuella versionens kodbok före import. Utgivaren märker beräknade variabler med asterisk. Ange databasens namn, versionens publiceringsår, beständig länk och åtkomstdatum. Den allmänna FAQ:n hänvisar till rättighetsvillkoren, där uppdelningen per datatyp framgår. [Rättighetstabellen](https://legacy.slavevoyages.org/blog/legal) · [Resefiler och kodbok](https://legacy.slavevoyages.org/blog/downloads-trans-atlantic) · [FAQ](https://www.slavevoyages.org/blog/faqs/179)

## Två regionala linjer att pröva

Patrick Manning och Yu Liu har publicerat en egen modell och tillhörande data. Deras arbetsbok i Harvard Dataverse, version 4.0, har CC0 1.0. Artikeln med modellparametrarna har CC BY 4.0. Tabellen nedan är vår beräkning utifrån dessa två publikationer. Visa källa, period och vad som räknas vid varje linje. [Manning och Liu, arbetsboken](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/6HLXO3&version=4.0) · [Manning och Liu, artikel och licens](https://jwsr.pitt.edu/ojs/jwsr/article/view/971) · [Forskarnas definition av regionerna](https://jwsr.pitt.edu/ojs/jwsr/article/view/925)

| Från → till (forskarnas ruttkod) | Period | Resor i modellen | Människor som tvingades ombord, modellspann | Människor som kom fram, modellspann |
| --- | --- | ---: | ---: | ---: |
| Guldkusten → Karibien (42) | 1740-talet | 240 | 61 500–62 000 | 53 300–53 700 |
| Guldkusten → Karibien (42) | 1750-talet | 340 | 87 200–87 800 | 75 600–76 100 |
| Västra Centralafrika → Brasilien (74) | 1740-talet | 349 | 147 600–148 200 | 134 100–134 700 |
| Västra Centralafrika → Brasilien (74) | 1750-talet | 257 | 108 700–109 100 | 98 700–99 200 |

För att räkna om tabellen, hämta antalet resor från bladet Data7, cellerna L25–M25 och L44–M44. Multiplicera med ruttens nedre och övre gräns för ombordstigning respektive ankomst i artikelns tabell 3. Avrunda nedre gränsen nedåt och övre uppåt till hundratal. För Guldkusten på 1740-talet ger till exempel 240 × 256,59 och 240 × 258,08 ett oavrundat spann på 61 581,6–61 939,2 människor som tvingades ombord. [Arbetsboken, version 4.0](https://dataverse.harvard.edu/api/access/datafile/13575071) · [Tabell 3, s. 119](https://jwsr.pitt.edu/ojs/jwsr/article/download/971/1464/3316#page=17)

Spannen beskriver modellens **förväntade antal vid ett givet antal resor på varje rutt**. De bygger på de publicerade 2,5- och 97,5-percentilerna för ruttens parameter. Forskarna håller resornas fördelning mellan regioner fast. Skillnader mellan enskilda resor och resor som saknas i materialet ger ytterligare osäkerhet. De snäva spannen kan därför inte användas som gränser för hur många människor som faktiskt fördes över Atlanten. [Manning och Liu, metodens begränsningar, s. 118–119](https://jwsr.pitt.edu/ojs/jwsr/article/download/971/1464/3316#page=16)

**Källorna skiljer sig.** För hela perioden 1650–1870 jämför Manning och Liu tre beräkningar av hur många människor som tvingades ombord i Afrika. Den lägsta ligger på cirka 9,7 miljoner och den högsta på cirka 10,8 miljoner, med en tredje på cirka 10,3 miljoner. Forskarna utgår från samma databasversion men behandlar saknade uppgifter på olika sätt. Skillnaden mellan studierna säger inget om spannet på en enskild rutt. Historikergranskningen behöver ta ställning till hur den osäkerheten kan förklaras innan linjerna publiceras. [Forskarnas jämförelse, s. 121](https://jwsr.pitt.edu/ojs/jwsr/article/download/971/1464/3316#page=19)

## Förslag till #3389

Börja med de två linjerna i tabellen. Låt pilen gå från region till region. Exakta hamnar och fartygens väg har inte kontrollerats. Visa först hur många människor som uppskattas ha tvingats ombord och låt läsaren även se uppskattningen för ankomst. Håll måtten åtskilda. Om rörelse används ska teckenförklaringen ange hur många människor en markering motsvarar, och både riktning och omfattning ska gå att läsa med rörelsen pausad. Gör modellens begränsning synlig vid siffrorna. Om den förklaringen inte ryms, visa riktningen och länka till källan. [Beslutet om flödesmotorn](../beslut/2026-12-11-flodesmotor-ritvag.md) · [Ton och uppdrag i #330](https://github.com/DasKrokodil/historia-globen/issues/330)
