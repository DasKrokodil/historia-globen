# Codex kör en modell (GPT-6.3 Astra) för alla uppgifter

**Datum:** 2026-12-16. **Beslut av:** DasKrokodil ("jag kör med den nya codex: GPT-6.3 Astra. Den är mycket bättre och den drar inte lika mycket tokens som tidigare"; svar: "ja uppdatera beslutet").

Ersätter modelltabellen i [2026-11-10-codex-modellniva.md](2026-11-10-codex-modellniva.md) och raden "Modellnivå: …" före start i [2026-11-11-modellrekommendation-per-issue.md](2026-11-11-modellrekommendation-per-issue.md).

## Beslut
- Codex kör **GPT-6.3 Astra** för alla uppgifter (Luna, Terra, översättning, granskning på begäran). Ingen uppdelning i mindre, standard och starkaste modell efter issuetyp.
- **Resonering** (inte modell) väljs efter uppgiften: medel som standard, hög för större ändringar i tidslinje, rendering eller tillstånd. Granskning på begäran har samma resonering som bygget, aldrig lägre.
- Roller och arbetsfördelning är oförändrade: Luna förbereder, Terra bygger, och arkitektur och datamodell avgörs först av Claude Code.
- Inga rader "Modellnivå: …" behövs före start, och agenten stannar inte för att be användaren byta modell.
- Översättningar kontrolleras som förut: årtal, siffror, namn och platser mot svenskan.
- Gäller både DasKrokodils och Andreas Codex. Byter någon modell igen behöver inget nytt beslut om bara namnet ändras; då ändras raden i `AGENTS.md`.

## Varför
Den nya modellen beskrivs som bättre och billigare i tokens. Dyr resonering på enkla issues var skälet till uppdelningen; med en modell som är billig nog räcker en nivå och reglerna blir enklare.

## Berör
`AGENTS.md` (raden om modell), `docs/referens/codex-regler.md`. Ändrar inga etiketter, ingen arbetsfördelning och ingen datamodell. Claude Codes egna modellnivåer i `CLAUDE.md` är oförändrade.
