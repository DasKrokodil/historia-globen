# Vändpunkter med källor i stället för alternativhistoria (#465, #2611)

**Datum:** 2026-11-13, datamodellen beslutad 2026-12-03 (DasKrokodil, [#1296](https://github.com/DasKrokodil/historia-globen/issues/1296) fråga 8, återgivet i [#465](https://github.com/DasKrokodil/historia-globen/issues/465))

## Beslut
1. **Ersätter beslutet 2026-11-01 i #465** om alternativhistoria som tankeexperiment (egen fil `data/tankeexperiment.json` och ett eget läge med påhittade förlopp). Inget påhittat förlopp skrivs eller visas.
2. **Vad som räknas som vändpunkt:** en befintlig händelse där en **källa själv beskriver** att utgången var öppen eller kunde ha blivit en annan. Källan anges för just det påståendet. Vår egen bedömning räcker inte, och vi skriver aldrig vad som "skulle ha hänt".
3. **Förbud (bekräftade 2026-11-01):** inga påhittade citat eller handlingar för verkliga personer, och inga vändpunkter som spekulerar om folkmord eller nutida konflikter.
4. **Skolan:** vändpunkter blir aldrig skolinnehåll för åk 4–6 (inga lektioner, turer eller uppdrag för den åldern).
5. **Källpolicyn gäller fullt ut**, och piloten (#2612) har högst fem händelser.

6. **Datamodell och märkning (DasKrokodil, 2026-12-03, kommentar i #2731: "Jag har läst rekommendationen och håller med"):** ett valfritt fält `turningPoint` på händelsen, `{ text, sources }`. `text` är en kort mening per språk, "Vad stod på spel", som återger vad källan säger. `sources` är id i `sources.json`. I faktarutan visas det som en egen ruta med rubriken "Vändpunkt enligt källan" och källan direkt under, skild från rutan om vad som hände, så att det aldrig förväxlas med fakta om förloppet. Fältet kräver schema, valideraren (varje `sources`-id finns) och [datamodell.md](../datamodell.md) i piloten. Ingen ny kategori, inget eget lager och ingen egen markör.

## Varför
Källpolicyn säger att inget påhittat hamnar på globen. Vändpunkter med källor behåller det som gjorde idén spännande, att historien kunde ha gått annorlunda, utan att vi hittar på förlopp.

## Berör
#465, #2611, #2612, #1296, `data/handelser/`, faktarutan (`js/ui/`), `schemas/`, [docs/datamodell.md](../datamodell.md).
