# Sista UI-rättningarna efter helhetsgranskningen (#5637)

Datum: 2026-12-31. Del av #5637.

Två små fel rättade, utan ny text, nytt beroende eller ändrad datamodell:

1. **Kapitelkortet på liggande telefon med Stor text:** reglerna som ger knapparna bredd efter sitt ord gäller nu också liggande telefon (samma villkor som `BOOK_NAV_BOTTOM` i `js/ui/panel.js`), så att "Föregående" står på en rad.
2. **Ämnesarket:** raden under Religion visas först när antalet religioner är läst ur `data/religions.json`. En halv rad ("1 tur · 25 mytologier") visas aldrig.

Två fynd kontrollerades och krävde ingen ändring: underrubrikerna i ämnesarket får redan två rader, och "Tillbaka till {år}" i Följ-fältet har redan 44 px träffyta på telefon (osynlig utfyllnad, #5447).
