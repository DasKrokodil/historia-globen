# Övergivna issues får tas över efter 24 timmar (2026-12-17)

**Datum:** 2026-12-17. **Beslut (DasKrokodil, i chatten):** ett issue som är taget men saknar pull request och har saknat aktivitet i 24 timmar är övergivet och får tas över av vilken agent som helst, så att inga issues bara ligger. Gäller alla issues, inte bara översättning. Ersätter formuleringen "plocka inte ett issue som någon annan nyss rört" i [beslutet 2026-12-16](2026-12-16-oversattning-ocksa-dasKrokodils-agenter.md).

## Varför

Ett issue kan stå som taget (`pågår`, tilldelad person, `behöver hjälp` eller en kommentar "tar det här") utan att något händer. Det hände med #804 (tyska rikesindexet), som låg orört i åtta dagar och stoppade hela den tyska kedjan #804 → #805 → #3844. Regeln "ett issue, en ägare" ska skydda pågående arbete, inte stoppa upp det som övergetts.

## Regeln

Ett issue är **övergivet** när alla tre stämmer:
1. Det är taget: etiketten `pågår` eller `behöver hjälp`, en tilldelad person, eller en kommentar "tar det här".
2. Det finns **ingen öppen pull request** med `Closes #N` eller `Del av #N`. En gren `*/issue-<N>-*` räknas som arbete bara om den har en commit de senaste 24 timmarna.
3. Ingen har gjort något på issuet de senaste **24 timmarna**: ingen kommentar, ingen ändrad etikett eller tilldelning, ingen commit på en gren för det, ingen ändring av en pull request för det.

**Så tar du över:**
1. Kontrollera alla tre punkterna direkt före (`gh api repos/<ägare>/<repo>/issues/<N>/comments`, öppna pull requests, grenar). Är du osäker: hoppa över issuet.
2. Skriv en kommentar: "Tar över från <vem>, ingen aktivitet sedan <tid>." Ta bort den gamla tilldelningen och `pågår`/`behöver hjälp`, sätt `pågår` och tilldela dig själv.
3. **Börja inte om.** Finns en gren eller en överlämningsrapport: läs den och fortsätt därifrån. Först kommentaren gäller, den som kom sist backar (som i dag).

**Undantag, tas inte över:**
- `beslut-krävs`, `utanför-kod` och issues som väntar på ett svar eller ett ja från DasKrokodil.
- Issues vars "Starta efter"-villkor inte är uppfyllt (kedjor på samma fil).
- Issues med en öppen pull request, även om den väntar på granskning eller kontroller.
- Issues som DasKrokodil uttryckligen har reserverat i en kommentar ("lämna det här").

Ett issue som bara har `redo` och ingen ägare är fritt som förut.

## Gäller

CLAUDE.md, AGENTS.md, `docs/referens/codex-regler.md`, `docs/referens/arbetssatt.md` och `docs/referens/natt-korning.md` har uppdaterats. Nattkörningen börjar med att leta övergivna issues enligt regeln.
