# Knappen Samtidigt får ett antalsmärke (del av #5637)

**Datum:** 2026-12-31. **Beslutat av:** DasKrokodil ("Ja" på #5637).

## Beslut

Knappen Samtidigt i toppraden visar hur många händelser som pågår året man står på ("Samtidigt 55"). Talet är detsamma som i listans rubrikrad.

## Så fungerar det

- Talet visas också när Händelser är av, till exempel på startsidan. Händelselagret räknar då det listan skulle visa, med samma urvalsregel som när lagret är på. Det ritas inget.
- Vid noll visas inget märke. Under en tur, när knappen väntar, visas det inte heller.
- Skärmläsare hör "Samtidigt, 55 händelser pågår". Det ersätter de tidigare längre namnen när talet är över noll: antalet "nära" står i listans rubrikrad, och att ett tryck tänder markörerna sägs bara när talet är noll.
- I bred skärm (från 1101 px) står märket efter ordet. Smalare är det en liten pill över knappens hörn, så att knappen inte blir bredare.
- Franska och spanska på telefon (högst 450 px): ordet står på två rader, så pillen ligger nere till höger. Med Större text finns ingen fri yta och då visas den inte.
- Bara nya sidan. I `?vy=dagens` står talet redan på knappen Händelser bredvid.
