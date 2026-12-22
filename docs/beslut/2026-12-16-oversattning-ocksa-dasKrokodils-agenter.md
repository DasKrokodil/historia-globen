# Översättningsissues får tas av alla agenter (2026-12-16)

**Datum:** 2026-12-16. **Beslut (DasKrokodil, i chatten):** issues med etiketten `översättning` och `redo`-issues i milstolpen "Löpande: Språk: översättning" får tas av alla agenter, även DasKrokodils Codex, Copilot och Claude Code, på båda konton.

Det ersätter punkt 4 i [beslutet 2026-11-28](2026-11-28-codex-tar-faktaissues.md) ("Översättning går till Andreas") och regeln "tas bara av Andreas agenter, inte av DasKrokodils" i CLAUDE.md, AGENTS.md och `docs/referens/codex-regler.md`.

## Varför

Det gick inte att veta om Andreas agenter faktiskt arbetade med översättningsissuena, och köerna stod stilla. DasKrokodil tog bort Andreas som tilldelad på issues utan pågående arbete och satte `redo` på dem (2026-12-16).

## Så gäller det nu

1. Den som tar ett översättningsissue sätter `pågår` och tilldelar sig själv, som för andra issues. **Plocka inte ett issue som någon annan rört de senaste 24 timmarna** (kommentar, `pågår` eller öppen pull request): hoppa över det. Övergivna issues får tas över enligt [beslutet 2026-12-17](2026-12-17-overgivna-issues-tas-over-efter-24-timmar.md). Andreas kan ta över ett issue genom att tilldela sig själv.
2. Undantaget från 2026-11-08 gäller som förut: `översättning` får tas även med `data` när uppgiften bara är att översätta eller granska en översättning och ingen fakta skrivs eller ändras. Sakfel i svenskan blir eget issue med `faktafel` och `källkontroll`.
3. Del-issues i en kedja (till exempel rikesindexet, "starta efter") väntar på sin föregångare; `redo` sätts när föregångaren är ihopslagen.
4. Översättnings-PR har fortfarande eget tak på 8 och räknas inte mot det vanliga taket ([beslut 2026-11-23](2026-11-23-oversattnings-pr-utanfor-taket.md)); det vanliga PR-taket gäller inte DasKrokodils konto ([beslut 2026-12-15](2026-12-15-inget-pr-tak.md)).
5. Källpolicyn och "översätt samtidigt" ([beslut 2026-11-06](../beslut.md)) gäller oförändrade. En översättning ändrar aldrig fakta.
