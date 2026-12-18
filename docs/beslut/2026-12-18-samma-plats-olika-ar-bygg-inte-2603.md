# Samma plats, olika år: bygg inte listan nu (#2603, del av #1535)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.**

## Beslut
Listan "Samma plats, olika år" (högst tre korsningar vid ett stopp i resefokus) **byggs inte nu**. Uppgiften i #2603 säger att den bara byggs om mätningen visar tillräckligt många träffar, och rekommendationen i #1535 (som DasKrokodil svarade "Följ rekommendationerna" på, 2026-11-16) säger att få träffar betyder att vi inte bygger.

## Underlag
Mätningen i [beslutet 2026-12-01 (#2601)](2026-12-01-samma-plats-2601.md): regeln var tidsregeln i #1311, högst cirka 50 km (exakt plats) mellan ett daterat `voyage`-stopp och en punkthändelse, utan resans egen händelse och utan `trade`. Av 89 daterade stopp i 16 resor med stopp fick **9 stopp (10 %)** en träff som passar märkningen "Samma plats, olika år" (`near`); 16 hade `together` (samma år) och tio av de 24 stoppen med någon träff matchade bara ett långt tillstånd. För en vy som ska visa *olika år* är det för få: de flesta stopp skulle få en tom lista.

## När det prövas igen
Mät om med samma regel när antalet daterade stopp har vuxit märkbart (i dag har 16 av 18 resor inga daterade stopp), eller när fler exakta punkthändelser finns längs resornas vägar. Regeln, märkningen ("Samma plats, olika år", aldrig "korsar" eller "möttes") och uteslutningen av `trade` och lektionsläget gäller då oförändrade.

## Berör
#1535, #2601, #2603. Ingen kod eller data ändras.
