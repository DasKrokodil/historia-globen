# Dagens citat är en liten rad på smal skärm (2026-12-19, #4134, del av #566)

Beslutat på delegerat ok: DasKrokodil 2026-12-19 (issuet är `redo` och säger att åtgärden är en felrättning som får tas direkt); inget ändrat utseende utöver det issuet beskriver.

## Beslut

På smal skärm (högst 760 px bred, stående mobil) visas Dagens citat som en liten rad: **"DAGENS CITAT ▾"** med × till höger, cirka 36 px hög. Ett tryck på etiketten fäller ut citatet (text, vem, år, Källa, Visa originalet), ett nytt tryck fäller ihop det. Förvalet är hopfälld.

- Valet (utfälld eller hopfälld) minns under sessionen i `sessionStorage` (`hg-citat-utfallt`), så att raden inte fälls ut igen vid omladdning eller omritning.
- × som stänger raden för gott (#3649, `localStorage`, `hg-citat-dolt`) är oförändrat, och kortet under Mer har kvar knappen som visar raden igen.
- Raden täcker inte längre globens mitt, tidslinjen eller lagerknappen när den är hopfälld. Utfälld tar den samma plats som förut (högst cirka 110 px uppe under årtalet, ovanför globen), och besökaren har själv bett om den.
- På bred skärm (över 760 px) är inget ändrat: hela raden visas som förut och etiketten är ingen knapp.
- Knappen är en riktig `button` med `aria-expanded`, `aria-controls` och ett namn som säger vad den gör ("Visa Dagens citat" / "Fäll ihop Dagens citat"); tryckytan är minst 44 px hög utan att raden växer.

## Följer av

Två nya texter (`quote.strip.expand`, `quote.strip.collapse`) på sv, en, de, es och fr. Ändringen rör bara `js/ui/citat.js`, `css/style.css` och `tests/webblasare.mjs` (testet kontrollerar hopfälld rad, höjd, knapp, minne över omladdning). Ingen ny data, inga nya beroenden. `ux-tillganglighet` granskar gränssnittet i batch före release (#4102, beslut 2026-11-23).

## Inte gjort

Ingen ny inställning och inget annat utseende. Ändras utseendet mer än så frågas DasKrokodil först.
