# Små landskap pausar vid alla sina händelser (2026-11-28, #2453)

**Datum:** 2026-11-28. **Beslut (DasKrokodil, i chatten, alternativ A):** ett landskap med högst nio händelser pausar vid alla, också när en av dem är `major` i Sveriges lista.

**Varför:** `major` är en egenskap hos händelsen, så en `major` som hör till Sveriges lista (Gustav Vasa i Södermanland, Kalmarunionen i Småland, hällristningarna i Tanum i Bohuslän) gjorde att Fokus på landskapet bara pausade vid den. Det strider mot beslutet 2026-11-27 (#1847): ett litet landskap ska pausa vid alla.

**Hur:** `placeStops()` i `js/theme-stops.js` används av uppspelningen för platser. Landskap med högst nio händelser ger alla händelser som stopp; övriga platser och större landskap (Skåne, Uppland) väljer de viktiga som förut. Prov i `tests/theme-stops.test.mjs` och `tests/viktiga-platser.test.mjs`. Inget datafält och ingen arkitektur ändras.
