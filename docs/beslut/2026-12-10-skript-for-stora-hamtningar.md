# Ett skript för varje stor hämtning, av data och bilder

**Datum:** 2026-12-10

## Beslut
DasKrokodil skrev 2026-12-10: "det ska bli det nya standard att vi skriver ett skript när stora mängder data och bilder osv ska hämtas." Det utvidgar [beslutet 2026-12-09](2026-12-09-hamta-hemifran-som-arbetssatt.md), som gällde bilder, till all hämtning:

1. **Ska mycket hämtas, skriver agenten ett skript.** Det gäller bilder, data (Wikidata, Wikipedia, Natural Earth och andra öppna källor) och allt annat som är mer än en handfull filer eller anrop. Skriptet hämtar inte uppgifterna en och en för hand och lägger dem inte heller i omgångar som DasKrokodil måste köra var för sig.
2. **Skriptet hittar själv vad som återstår.** Det läser datan i repot och tar allt som saknas, som `--huvudstader kvar` (#3181) och `--bildbacklogg` gör, så att ett och samma kommando räcker och kan köras om efter ett avbrott.
3. **I första hand ett nytt läge i `tools/hamta_lokalt.py`**, så att DasKrokodil bara har ett verktyg att lära sig och `--push` till `inkommande/<namn>` fungerar som förut. Ett eget verktyg bara när hämtningen inte passar där, och alltid med prov i `tests/` utan nätverk.
4. **Det som går i molnet körs i molnet.** Svarar källan där (Wikidatas SPARQL-tjänst, Natural Earth via GitHub), kör agenten skriptet själv. Stoppas den (429 från Wikimedia) eller är det mycket, får DasKrokodil kommandot som kodblock enligt beslutet 2026-12-09.
5. **Skriptet hämtar, agenten bedömer.** Skriptet sparar källornas svar oförändrade och väljer aldrig uppgift, licens eller motiv. Källpolicyn gäller som vanligt: agenten jämför källorna och skriver datan, med noten öppen när de skiljer sig.
6. Inga nya beroenden: Pythons standardbibliotek räcker.

## Varför
Rikenas huvudstäder hämtades först i omgångar om 20 riken. Med `--huvudstader kvar` blev det ett enda kommando för alla 593 som återstod, och landskortens huvudstäder (#3182) hämtades på en gång ur två källor. Ett skript går att köra om, prova och granska; hämtning för hand går inte det.

## Berör
CLAUDE.md, AGENTS.md, [arbetssatt.md](../referens/arbetssatt.md), [docs/hamta-lokalt.md](../hamta-lokalt.md), `tools/hamta_lokalt.py`.
