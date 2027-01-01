# Färre CI-minuter per pull request (#5704)

**Datum:** 2027-01-01

DasKrokodil: "Ja, gör det" (svar på om en byggsession skulle ändra CI-flödet enligt tillsynens förslag).

## Tolkning (inte hans ord)

1. Verktygens självtester körs på en pull request bara när verktygen ändras (`tools/`, `schemas/`, `scripts/`, `functions/`, `tests/`, `.github/`). Vid push till `main`, varje natt, på begäran och på release-PR körs allt.
2. Serverfunktionens jobb slås ihop med huvudjobbet, så att `dist/` byggs en gång.
3. Kontrollerna av den riktiga datan och sidan körs som förut på varje pull request. Jobbnamnet "Bygg och validera dist/", grenskyddet, körningen på `main` (#4652) och release-kontrollen är oförändrade.

## Före och efter (sekunder: före är medel av tre körningar, efter är uppmätt på en test-PR med bara en rad i `docs/`)

| Steg i en vanlig pull request | Före | Efter |
|---|---|---|
| JSON Schema stoppar medvetna fel | 164 | hoppas över |
| Hållbarhetsvarningen för länder | 108 | hoppas över |
| Redigeringsfilerna stoppar medvetna fel | 106 | hoppas över |
| Platsernas delning stoppar medvetna fel | 87 | hoppas över |
| Texterna per språk stoppar medvetna fel | 33 | hoppas över |
| Övriga rena verktygsprov (10 steg) | 30 | hoppas över |
| Serverfunktionen (eget jobb, byggde `dist/` igen) | 107 | 8 (steg i huvudjobbet) |
| Bygget, datakontrollerna och node-testerna | 240 | 269 |
| **Summa per pull request** | **875 (14,5 min)** | **277 (4,6 min)** |

Uppmätt: [körningen med bara `docs/`](https://github.com/DasKrokodil/historia-globen/actions/runs/53141343194) (15 steg hoppade över, grön) och [körningen med alla steg](https://github.com/DasKrokodil/historia-globen/actions/runs/53141322388) (workflow-filen ändrad: 1140 s på en långsam maskin; andra körningar med alla steg tog 760–1230 s).

## Vad som körs när

| Händelse | Datakontroller, node-tester, funktionsstart | Verktygens självtester |
|---|---|---|
| Pull request som bara rör till exempel `data/`, `js/`, `docs/` | ja | nej |
| Pull request som rör någon av mapparna i punkt 1 | ja | ja |
| Push till `main`, natten (01:37 UTC), på begäran, release-PR | ja | ja |

## Avvikelser från förslaget

- **"Testa formulärets serverfunktion" hoppas inte över.** Steget kör alla node-tester (2022 stycken), som till största delen provar sidans kod och data. Det heter nu "Node-testerna".
- **Två steg blandade prov och datakontroll.** Datakontrollen körs alltid: märkningen `thin` på tunna länder läses ur byggets varningar (`hallbarhet-test.py --logg`), och de byggda språkfilerna kontrolleras med `oversattning-test.py --bara-datan`.
- **Serverfunktionen:** sammanslagen, inte "bara när `functions/` ändras". Felet som kontrollen finns för (#663) kom från en ändring i `js/`. Följd: den ingår nu i den obligatoriska kontrollen, så går npm inte att nå får jobbet köras om.

## Risk

Självtesterna använder riktiga poster som underlag. En dataändring kan därför få ett av dem att falla först på `main` eller i nattkörningen, inte i pull requesten.

## Stänga av

Ta bort raden `grep -qE … || kor=false` i steget "Avgör om verktygens självtester ska köras" i `validate-site.yml`: då körs allt på varje pull request.

## Berör

`.github/workflows/validate-site.yml`, `tests/hallbarhet-test.py`, `tests/oversattning-test.py`, `docs/DEPLOYMENT.md`, `docs/produkt/14-testoversikt.md`, #5704, #663, #4652.
