# Självgående sammanslagning: Codex på DasKrokodils konto och Andreas pull requests

**Datum:** 2026-12-16. **Beslut av:** DasKrokodil ("Jag vill även tillåta att det mergas direkt utan att jag behöver göra det. Jag vill även att sånt som andreas lägger upp som PR ska mergas automatiskt").

Bygger på [2026-12-15-nattkorning-och-sjalvgaende-sammanslagning.md](2026-12-15-nattkorning-och-sjalvgaende-sammanslagning.md) och [2026-12-15-inget-pr-tak.md](2026-12-15-inget-pr-tak.md).

## Beslut
- **Codex på DasKrokodils konto** får slå ihop sina egna pull requests till `main` enligt avsnitten "Sammanslagning till `main`" och "Fel i CI blir egna issues" i [docs/referens/natt-korning.md](../referens/natt-korning.md). Samma gränser: inget direkt i `main` eller `production`, ingen force-push, inget i `functions/`, `.github/workflows/`, `CLAUDE.md`, `AGENTS.md`, hemligheter, beroenden eller licenser.
- **Pull requests från Andreas konto (`Einzbeng`)** slås ihop automatiskt av en schemalagd Claude Code-session som går var fjärde timme till och med 2026-12-28 (stoppas genom att stänga issue #3805). Villkor: inte utkast, inte märkt `behöver hjälp`, `beslut-krävs` eller `invalid`, alla kontroller klara, inga konflikter, inga förbjudna filer, ingen data över `source-checked` utan två öppna källor. Röd "Bygg och validera dist/" som beror på pull requestens egen diff stoppar sammanslagningen; annat rött blir ett `CI-fel:`-issue och stoppar inte.
- Sessionen kommenterar i pull requesten när den slagit ihop den, och en gång när den hoppat över den (konflikt, rött fel i diffen).
- Det ändrar regeln "Bara DasKrokodil slår ihop" i CLAUDE.md och AGENTS.md. Releaser, publicering (`production`) och hemligheter är oförändrat DasKrokodils.

## Andreas agenter ska sluta vänta på DasKrokodil (tillägg 2026-12-16)
DasKrokodil: "jag vill att andreas codex ska sluta vänta på mig". Det betyder för Andreas konto och hans agenter (Codex och Claude Code):
- **Taket på fyra öppna pull requests gäller inte** (som för DasKrokodils konto).
- **Pull requests slås ihop av Spår 14** (se ovan, var fjärde timme). Andreas agenter väntar inte på DasKrokodils ihopslagning: de går vidare till nästa issue så snart pull requesten är öppnad och kontrollerna startat.
- **`beslut-krävs`-issues med rekommendation får tas** enligt rekommendationen, med beslutsfil märkt "Beslutat på delegerat ok: DasKrokodil 2026-12-16", utom de vars rekommendation säger VÄNTAR eller "påbörja inte före" (parkerade: #3737, #3742, #3743, #3750). Det som aldrig delegeras är oförändrat: nya beroenden, nya kategorier, oförenliga licenser, `functions/`, hemligheter och allt som rör `production`.
- **Behöver de ett svar från DasKrokodil** skriver de det som en kommentar i issuet med en rekommendation och går vidare till nästa issue; de stannar inte för att vänta på svaret.
- Fortsätter-tills-klart-regeln (AGENTS.md) gäller: stanna bara vid slutad kvot, tid eller kontext, eller vid en regel i "Aldrig".

## Följder
- Fakta granskas i batch före release (beslut 2026-11-23); innan en release ska det som slagits ihop sedan nattkörningen startade gås igenom.
- Andreas bör få veta att hans pull requests slås ihop utan DasKrokodils genomläsning och att hans agenter inte längre väntar på honom. Vill någon av dem stoppa det räcker det att stänga #3805, eller att sätta `behöver hjälp` på en pull request.

## Berör
`CLAUDE.md` (medarbetarraden), denna fil. Ingen kod.
