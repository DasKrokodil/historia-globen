# Kolonialismens tur – underlag för val av stopp

Den 2 december 2026 kontrollerades de tretton föreslagna stoppen i #2656 mot [händelsedatan](../../data/events.json). Tolv har en händelse med föreslaget ämne och startår. Den som bygger turen i #2657 kan använda deras id:n direkt.

| Föreslaget år | Stopp | Händelse i globen |
|---|---|---|
| 1510 | Erövringen av Goa | `goa-1510` · [källa i kortet](https://en.wikipedia.org/wiki/Portuguese_conquest_of_Goa) |
| 1525 | Triangelhandeln | Saknas som händelse med detta startår. |
| 1607 | Jamestown | `jamestown-1607` · [källa i kortet](https://en.wikipedia.org/wiki/Jamestown,_Virginia) |
| 1619 | Batavia | `batavia-1619` · [källa i kortet](https://en.wikipedia.org/wiki/Batavia,_Dutch_East_Indies) |
| 1652 | Kapkolonin | `kapkolonin-1652` · [källa i kortet](https://en.wikipedia.org/wiki/Dutch_Cape_Colony) |
| 1791 | Haitiska revolutionen | `haitiska-revolutionen` · [källa i kortet](https://en.wikipedia.org/wiki/Haitian_Revolution) |
| 1807 | Det brittiska förbudet mot slavhandel | `slavhandeln-forbjuds-1807` · [källa i kortet](https://en.wikipedia.org/wiki/Slave_Trade_Act_1807) |
| 1888 | Slaveriets avskaffande i Brasilien | `lei-aurea-1888` · [källa i kortet](https://en.wikipedia.org/wiki/Lei_%C3%81urea) |
| 1945 | Indonesiens självständighetsförklaring | `indonesiens-sjalvstandighet` · [källa i kortet](https://en.wikipedia.org/wiki/Proclamation_of_Indonesian_Independence) |
| 1947 | Indiens självständighet | `indiens-sjalvstandighet` · [källa i kortet](https://en.wikipedia.org/wiki/Independence_Day_(India)) |
| 1957 | Ghanas självständighet | `ghanas-sjalvstandighet` · [källa i kortet](https://en.wikipedia.org/wiki/Gold_Coast_(British_colony)) |
| 1960 | Afrikas år | `afrikas-ar-1960` · [källa i kortet](https://en.wikipedia.org/wiki/Year_of_Africa) |
| 1962 | Évianavtalen | `eviansavtalen` · [källa i kortet](https://en.wikipedia.org/wiki/Évian_Accords) |

## Luckan vid 1525

I [ruttfilen](../../data/routes/slavhandeln.json) börjar rutten `slavhandel-triangeln` år 1525. Den beskriver flera sträckor. Ett turstopp som ska öppna ett händelsekort kan i stället använda `atlantiska-slavhandeln`, som börjar 1519 i globens data. Lägg i så fall stoppet efter Goa och låt det bära händelsekortets egen datering. Den som vill visa rutten kan använda den som komplement. Ett eget händelsekort med startår 1525 återstår att belägga.

## Fyra stopp att foga in i tidsordning

| År i globen | Stopp | Befintligt händelse-id |
|---|---|---|
| 1680 | Pueblofolkens uppror | `pueblorevolten-1680` · [källa i kortet](https://en.wikipedia.org/wiki/Pueblo_Revolt) |
| 1780 | Upproret under Túpac Amaru II | `tupac-amaru-ii-upproret-1780` · [källa i kortet](https://en.wikipedia.org/wiki/Rebellion_of_T%C3%BApac_Amaru_II) |
| 1905 | Maji maji-upproret | `maji-maji-upproret` · [källa i kortet](https://en.wikipedia.org/wiki/Maji_Maji_Rebellion) |
| 1930 | Saltmarschen | `saltmarschen` · [källa i kortet](https://en.wikipedia.org/wiki/Salt_March) |

- **Pueblofolkens uppror.** Visar hur pueblosamhällen gjorde motstånd mot spanskt kolonialstyre.
- **Upproret under Túpac Amaru II.** Ger plats åt dem som deltog i upproret i vicekungadömet Peru.
- **Maji maji-upproret.** Tillför ett uppror mot det tyska kolonialstyret i östra Afrika.
- **Saltmarschen.** Låter besökaren följa en protest i den indiska självständighetsrörelsen före 1947.

## Följder för urfolk och andra koloniserade samhällen

Åtta befintliga kort från [#350](https://github.com/DasKrokodil/historia-globen/pull/350) kan ge utrymme för följderna mellan huvudstoppen. Tabellen anger de id:n som faktiskt finns i datan. Öppna kortets källnoter om turen ska använda omstridda förklaringar eller uppskattningar.

| År i globen | Händelse-id |
|---|---|
| 1542 | `nya-lagarna-1542` |
| 1545 | `cocoliztli-1545` |
| 1573 | `mita-i-potosi-1573` |
| 1576 | `cocoliztli-1576` |
| 1789 | `smittkoppor-sydney-1789` |
| 1830 | `tararnas-vag` |
| 1885 | `kongofristaten` |
| 1904 | `herero-och-nama-folkmordet` |
