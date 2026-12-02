# Förstudie om annan kartbotten i fokusläget (#2556)

**Datum:** 2026-12-02. **Beslut (DasKrokodil, 2026-11-30, [kommentar i #2556](https://github.com/DasKrokodil/historia-globen/issues/2556)):** ja till studien.

## Beslut

1. **Studien görs**, som rapport utan kod: [docs/forstudier/2026-12-02-kartbotten-2556.md](../forstudier/2026-12-02-kartbotten-2556.md).
2. **Omfånget** är landskapen och hela landvyn (till exempel Polen), inte bara landskap.
3. **Samordning** med #2509 (landskapsvyn), #1420 (växlande grundkarta), #1954 (kartan först) och #397 (Jordens historia), så att samma sak inte byggs tre gånger.
4. **Nytt beroende eller ändrad arkitektur kräver DasKrokodils ok.** Det gäller också en ny datakälla för terräng eller gamla kartor.

## Inte beslutat

Rapporten rekommenderar alternativ C (papperskartans yta och vatten i platsens karta, utan ny källa), platsens karta för länderna mellan 5 och 15 grader, en pilot med terräng (A) för tre platser efter källkontroll och karta från tiden (B) bara som märkt valbar bakgrund senare. **Inget alternativ är valt och inget bygge är godkänt genom den här filen.** Kartan i appen ändras inte.

## Frågor till DasKrokodil

1. Ska alternativ C byggas som första steg?
2. Ska länderna mellan 5 och 15 grader (Polen, Egypten och tio till) få platsens karta?
3. Ska domänerna i rapportens lista släppas på, så att källorna för terräng och gamla kartor kan kontrolleras?
4. Ska den del av #1420 som gäller regionala skivor (`kind: grund` med `bounds`) tidigareläggas från version 8?

## Berör

#2556, #2509, #1420, #1954, #397, #2572, #1421, #1521, `docs/forstudier/`.
