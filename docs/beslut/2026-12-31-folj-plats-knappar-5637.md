# Följ plats med Mer öppet: egna rader för knapparna (#5637)

**Datum:** 2026-12-31

## Beslut
I platsens Följ-ark på stående telefon står Spela och Mer kvar på sin rad. Det som Mer visar får egna rader under: Föregående och Nästa, därefter Om platsen, Platsens karta (när den finns) och Sluta följa. På låga datorskärmar (högst 800 px höga) har Visste du?-kortet lägre bilder och tätare fot, och Nästa-länken får bryta rad när den är bredare än kortet.

## Varför
Sedan #5280 c låg Föregående och Nästa på samma rad som Spela och Mer, så att Nästa inte gick att trycka på i mitten. Om platsen och Sluta följa låg dessutom över rubriken. På franska klipptes meningen i Visste du?-kortet och länken stack ut ur kortet.

## Berör
`css/style.css`, `tests/webblasare.mjs`; #5637, #5640, beslutet om Följ-arket (#3564).
