# Alla länder får kort, med eller utan händelser (#3205)

**Datum:** 2026-12-11

## Beslut
DasKrokodil skrev: "Alla länder ska ha ett kort med flaggan och lite kort text om landet oavsett om det finns händelser eller ej". **Ett land får landskort även när det inte har en enda synlig händelse inom dagens gräns.** Det ersätter kravet på tre synliga händelser för länder i [beslutet om händelsegräns tre](2026-12-11-handelsgrans-tre-for-lander.md), som i sin tur ändrade punkt 4 i [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md).

Oförändrat:
- Landskap kräver tre synliga händelser och regioner fem ([beslutet 2026-11-16](2026-11-16-europa-och-landskap.md), [2026-11-14](2026-11-14-regionniva-per-land.md)).
- Varningen "minst 12 händelser" (#1269) i `scripts/validate-site.py` är kvar; den visar vilka länder som behöver händelsebatchar men stoppar inte bygget.
- Platser med fler än nio synliga händelser behöver minst en händelse med `"major": true` (`tests/viktiga-platser.test.mjs`).
- Källpolicyn: texten på kortet är egna ord ur en öppnad källa, högst `source-checked`.
- Händelsebatcharna för länder med få händelser är fortfarande önskvärda, men inget kort väntar på dem.

## Så ser ett land utan händelser ut
- **Kortet** visar flagga, huvudstad, "Landets historia i korthet", noter och källor som andra landskort. I stället för inledningen om att följa landet och raden om urvalet står en mening om att det ännu inte finns händelser från landet (`place.noEvents`, fem språk). Listan "Händelser på platsen" och raden "Inga händelser på platsen det här året" visas inte.
- **Fokus:** landet följs över hela tidslinjen (`MIN_YEAR`–`MAX_YEAR`), utan något att stega mellan. Det går att trycka på landet på globen, välja det i Sök och följ (raden säger "inga händelser än", `place.eventsNoneShort`), öppna det med en delad länk och visa det på kartan.
- **Kod:** `isBareCountry()` i `js/focus/place.js` (land med gräns och inga synliga händelser). `load()` och `menu()` i samma fil, `ensure()` i `js/controllers/places.js`, `showSelection()` i `js/ui/panel.js` och tillståndsraden i `js/controllers/render.js` hanterar fallet. Validatorn (`scripts/validate-site.py`) kräver noll händelser för typen `country`.

## Följder
- De 13 asiatiska länder som hoppades över i omgångarna 1 och 2 för att de hade färre än tre händelser (Jemen, Azerbajdzjan, Georgien, Förenade arabemiraten, Bahrain, Jordanien, Oman, Qatar, Turkmenistan, Nepal, Tadzjikistan, Bhutan och Maldiverna) har lagts in i den här ändringen.
- De 25 afrikanska länder som hoppades över (#3380) och alla länder i resterande omgångar (#3335–#3338) tas med kort utan att vänta på händelser.
- Händelsebatchissuen (#3380 och motsvarande för Asien) är inte längre ett villkor för korten, bara fyllnadsarbete.
- Omans flagga är ritad utan statsvapnet (se README och källposten `commons-flagga-oman`): Commons-filen är märkt OGL-om, och licensen går inte att bedöma här.

## Berör
#3205, #3330–#3338, #3380, `docs/beslut/2026-12-11-handelsgrans-tre-for-lander.md`.
