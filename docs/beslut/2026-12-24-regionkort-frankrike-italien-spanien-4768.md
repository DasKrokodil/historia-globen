# Regionkort i Frankrike, Italien och Spanien (#3760, #4768)

**Beslut av DasKrokodil 2026-12-15** (punkt 4 i [förstudien](../forstudier/2026-12-15-regionkort-tackning-579.md), i chatten): Frankrike, Italien och Spanien får kort på regionnivå genom sammanslagning, när en officiell regionlista är öppnad. Storbritannien behåller nationerna. Belgien, Nederländerna, Island, Malta och Saudiarabien väntar. Filen som #3760 hänvisade till (`2026-12-15-regionkort-forstudiens-beslut.md`) kom aldrig in i `main`; den här ersätter den.

**Beslut av DasKrokodil 2026-12-24** ("ja, gör som rekommenderat i #4767 och #4768"): de elva regionerna med minst fem händelser byggs, efter att trycket på kartan är rättat. Därefter föreslås Sydafrika och Peru.

## De elva korten

| Region | Händelser |
|---|---:|
| Île-de-France | 39 |
| Auvergne-Rhône-Alpes | 8 |
| Hauts-de-France | 7 |
| Grand Est | 5 |
| Provence-Alpes-Côte d’Azur | 5 |
| Lazio | 22 |
| Toscana | 11 |
| Sicilien | 10 |
| Veneto | 7 |
| Kampanien | 5 |
| Andalusien | 9 |

## Så byggdes de

- **Gränsen** slås ihop av `tools/platser_gransar.py` ur Natural Earth 5.1.2 och skrivs som `boundary.admin1: "ITA:Lazio"`. De officiella listorna står i [granskningen](../granskningar/2026-12-16-regionniva-3760.md). Två hål finns i källan: Enclave des Papes (hör till Provence-Alpes-Côte d’Azur) i Auvergne-Rhône-Alpes, och Vatikanstaten i Lazio. Vatikanhålet är bara en symbol (cirka 110 × 110 m), så det är listan `includeEvents` på Vatikanstaten som håller isär händelserna, inte hålet. En ny händelse i Vatikanen måste därför listas där.
- **Vatikanstaten och Monaco räknas inte till regionerna.** En region följer nu samma regel som sitt land: det ett annat land listar i `includeEvents` hör inte dit. Monaco listar därför sina två händelser, som förut räknades också till Frankrike och Italien.
- **Saint-Clair-sur-Epte** (fördraget 911) ligger strax utanför den förenklade gränsen och listas i `includeEvents` på Île-de-France.
- **Pauser.** Lazio och Toscana har fler än nio händelser utan markering och får egna listor i `localStops`, som [Kalifornien](2026-12-16-lokala-regionpauser-3751.md). Urvalet är ett förslag, spritt över tiden, och kan bytas ut i `data/platser.json`.
- **Typen** är `region` på alla elva. Andalusien är en autonom region (*comunidad autónoma*); det står i inledningen.
- **Händelser med ungefärlig plats** står kvar på kortet där markören ligger, på samma sätt som på landskorten. Det gäller till exempel korstågen (Clermont) och revolutionerna 1848 (Palermo).
