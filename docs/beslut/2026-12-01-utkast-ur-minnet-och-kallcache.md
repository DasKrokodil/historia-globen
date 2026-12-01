# Utkast ur minnet med batchverifiering och gemensam källcache (#2630, #2631)

DasKrokodil godkände den 1 december 2026 båda förslagen: [#2630](https://github.com/DasKrokodil/historia-globen/issues/2630) och [#2631](https://github.com/DasKrokodil/historia-globen/issues/2631).

## Beslut

1. **Utkast ur minnet är tillåtna, men bara som utkast.** En agent får skriva ett utkast (årtal, plats, påstående) ur minnet, men det får aldrig ligga i `data/handelser/` eller någon annan fil som appen läser. Utkasten läggs i `data/utkast/minne/`, som appen inte läser, så de kan aldrig synas på globen och kräver ingen ändring av datamodellen. Utkastet markeras med `qid` (Wikidata-post) eller källadress per uppgift, så att det går att kontrollera.
2. **Verifiering i batch.** Före flytt till `data/handelser/` jämförs varje uppgift med källan: `python3 tools/kalla_hamta.py jamfor <utkast.json>`. Man skriver källans värde, inte sitt eget, och vid avvikelse gäller källan. Oenighet mellan källor redovisas öppet som förut.
3. **Källpolicyn är oförändrad för det som visas.** Inget får `source-checked` eller `two-sources` utan att källsidan är öppnad och uppgiften jämförd. Fun facts och siffror i texten (till exempel "229 år") verifieras för alla led. Utkast ur minnet som aldrig verifieras raderas, de flyttas inte.
4. **Före release:** antalet kvarvarande filer i `data/utkast/minne/` listas för historikern. De blockerar inte releasen eftersom de inte visas.
5. **En kontrollerad källa behöver inte öppnas igen** när en ny händelse stöds av samma sida som redan står i `data/sources.json` med `checked`-datum. Källan pekas på direkt, och det som är nytt (årtal, plats) kontrolleras mot den som vanligt.
6. **`tools/kalla_hamta.py`** hämtar källfakta med cache (30 dagar, utanför repot), hämtar upp till 50 Wikidata-poster per anrop och räknar astronomiskt år (år före vår tideräkning +1, se datamodellen).

## Varför

Att öppna en källa per uppgift är långsamt vid stora serier. Eftersom `draft` aldrig visas på globen kan minnet användas för att veta vad som ska slås upp, så länge värdet som visas alltid kommer från källan.

## Risker

Ett minnesfel som slarvas förbi vid verifieringen, och bekräftelsebias. Motmedlet är att jämförelsen görs av ett skript och att källans värde skrivs över utkastets.
