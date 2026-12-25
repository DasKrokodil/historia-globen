# Resorna på globen går långsammare (#4901)

Underlag: DasKrokodil 2026-12-25 om Ibn Battutas resa: "det går alldeles för fort. Man hinner inte se något." **Datum:** 2026-12-25 · **Del av:** #4901 · Ändrar punkt 2 i [ramverket](2026-12-24-animationer-ramverk-4739.md), som sa högst 20 sekunder.

## Beslut
Alla animationer med scenen `rutt` följer samma mått:

1. **Texten hinner läsas.** Varje steg får minst en sekund plus en sekund per 17 tecken, räknat på språket med längst text.
2. **Figuren går lagom fort.** Högst cirka 1 800 km i sekunden på kartan.
3. **Korta stopp.** En ensam resenär stannar 1,5 sekunder vid varje plats som har en skylt. Undantag: Lindbergh, som flög förbi Irland utan att landa, Titanic, och Zhang Qian, vars tider är delar av år medan fältet för stopp (`pace`) bara tar hela tal; där går figuren i stället långsamt förbi Fergana. Kanalerna och saltmarschen visar ett litet område, och där är farten redan låg.
4. En rutt får därför vara upp till 65 sekunder. Övriga gränser gäller som förut.
5. **Skyltarna läggs aldrig på varandra.** I mobil visas bara namnet på platsen som senast nåddes medan resan går. Slutbilden visar alla namn som får plats. Ett namn visas bara när det står närmast sin egen prick och inte täcker figuren; annars står bara pricken kvar.
6. **Rutan är lägre i mobil.** Bildtexten och källorna öppnas med "Om bilden och källan". Märkningen "Illustration, inte skalenlig" syns alltid.

## Tiderna

| Resa | Före | Nu |
|---|---|---|
| Ibn Battuta ger sig av | 20 s | 61,5 s |
| Den första seglingen jorden runt | 20 s | 54 s |
| Titanic sjunker | 29 s | 48,5 s |
| Telegrafkabeln över Stilla havet blir klar | 20 s | 40 s |
| Zhang Qians resa öppnar Sidenvägen | 20 s | 39 s |
| Zheng Hes skattflottor | 20 s | 38,5 s |
| Den första transkontinentala järnvägen blir klar | 20 s | 38 s |
| Panamakanalen öppnas | 20 s | 37,5 s |
| Suezkanalen öppnas | 20 s | 35,5 s |
| Gandhis saltmarsch | 20 s | 34,5 s |
| Southern Cross flyger över Stilla havet | 20 s | 34,5 s |
| Första telegrafkabeln över Atlanten | 20 s | 33,5 s |
| Hōkūleʻa seglar till Tahiti utan instrument | 20 s | 33,5 s |
| Vasco da Gama når Indien sjövägen | 20 s | 31 s |
| Columbus når Amerika | 20 s | 29,5 s |
| Lindbergh flyger ensam över Atlanten | 19,8 s | 27 s |

## Att känna till
- Vägar, datum och texter är oförändrade. Bara tiden på skärmen är ny.
- Provet "rutterna går att följa" i `tests/animationer.test.mjs` vaktar måtten, så en ny rutt som går för fort faller.
- Inget tempoval är byggt. Det kräver DasKrokodils ok.
