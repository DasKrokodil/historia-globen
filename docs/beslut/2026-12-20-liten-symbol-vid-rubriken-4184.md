# Liten symbol vid rubriken i stället för rutan Grafisk symbol (#4184)

**Beslutat: DasKrokodil 2026-12-20 ("Ja till alla", användargranskningen, beslut 8, fynd S-27).** Ändrar punkt 1 i [2026-12-18-grafisk-symbol-utan-bild-3654.md](2026-12-18-grafisk-symbol-utan-bild-3654.md).

## Beslut
1. En händelse utan `image` får **ingen stor ruta** i faktarutan. I stället står en liten rund symbol (26 px, ikonen 18 px på kategorins färg) före rubriken (`symbolMark` i `js/ui/panel.js`). Kortet blir 112 px kortare och barnet har inget stort fält att trycka på.
2. Märkningen finns kvar för skärmläsare och hovring: `aria-label` och `title` säger "Grafisk symbol, ingen bild ännu" (`ff.symbol` + ny text `detail.noImageYet`, alla fem språken). Symbolen är aldrig en bild av händelsen och märks aldrig "Illustration".
3. Händelser med bild och märkta illustrationer är oförändrade. Krigskorten och reservrutorna i Samtidigt (`ff.symbol`) rörs inte.

## Test
`ENDAST="grafisk symbol" node tests/webblasare.mjs <port>`: en bildlös händelse visar en liten symbol (högst 32 px) vid rubriken med märkningen, ingen stor ruta och ingen synlig text GRAFISK SYMBOL; en händelse med bild visar bilden och ingen symbol vid rubriken.
