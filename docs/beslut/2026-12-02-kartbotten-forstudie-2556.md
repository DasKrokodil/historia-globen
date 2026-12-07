# Förstudie om annan kartbotten i fokusläget (#2556)

**Datum:** 2026-12-02. **Beslut (DasKrokodil, 2026-11-30, [kommentar i #2556](https://github.com/DasKrokodil/historia-globen/issues/2556)):** ja till studien.

## Beslut

1. **Studien görs**, som rapport utan kod: [docs/forstudier/2026-12-02-kartbotten-2556.md](../forstudier/2026-12-02-kartbotten-2556.md).
2. **Omfånget** är landskapen och hela landvyn (till exempel Polen), inte bara landskap.
3. **Samordning** med #2509 (landskapsvyn), #1420 (växlande grundkarta), #1954 (kartan först) och #397 (Jordens historia), så att samma sak inte byggs tre gånger.
4. **Nytt beroende eller ändrad arkitektur kräver DasKrokodils ok.** Det gäller också en ny datakälla för terräng eller gamla kartor.

## Beslut 2026-12-02 (DasKrokodil: Gör som rekommenderat i PR #2693)

DasKrokodil skrev "Gör som rekommenderat" i PR #2693 (kommentar 10:39 UTC). Det gäller rapportens rekommendation:

1. **Alternativ C byggs nu:** papperskartans yta och vatten i platsens karta. Issue #2699.
2. **Länderna mellan 5 och 15 grader** får platsens karta. Issue #2700, samordnas med #2509 och #2572.
3. **Pilot med terräng (A)** för Öland, Polen och Egypten efter källkontroll, byggd som `kind: grund` enligt #1420. Issues: #2701 (källkontroll höjddata), #2702 (kind: grund med regionala skivor; den regionala delen av #1420 tidigareläggs från version 8, avgränsad till platsens karta) och #2703 (pilot). En ny datakälla och ett eventuellt verktygsberoende kräver fortfarande DasKrokodils ok på det som hittas.
4. **Karta från tiden (B)** blir bara en märkt valbar bakgrund för en eller två platser, efter piloten. Den blir aldrig förval och aldrig ersättning. Först kommer undersökningen #2704. Piloten för en plats skapas som eget issue när #2704 och #2702 är klara.
5. **Domänerna i rapportens lista** behöver släppas på i nätverksinställningarna för #2701 och #2704. Det gör DasKrokodil.

## Berör

#2556, #2509, #1420, #1954, #397, #2572, #1421, #1521, #2699, #2700, #2701, #2702, #2703, #2704, `docs/forstudier/`.
