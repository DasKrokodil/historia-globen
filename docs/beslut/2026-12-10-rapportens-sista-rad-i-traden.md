# Rapportens sista rad gäller trådens egna issues

**Datum:** 2026-12-10

## Beslut
Rapporten från Claude Code slutar alltid med två rader. Den första är oförändrad: `Nya issues skapade: ja, #… / nej (inga nya skapades i den här körningen)`. Den andra ändras från `Kvar att ta: N issues med redo (#…) / inga` (hela backloggen) till `Kvar att ta i den här tråden: N av de issues du fick eller tog i den här körningen (#…) / inga`, med kort skäl per issue som inte blev klart (inte taget, hoppades över, överlämnat, stoppat av PR-taket). Promptar som skrivs åt DasKrokodil för nya sessioner ska själva avsluta med den instruktionen. Beslutat av DasKrokodil 2026-12-10.

## Varför
Hela backloggen (30–40 nummer) visar inte vad just den här sessionen lämnade kvar, och det är det DasKrokodil behöver för att veta vad som ska köras om eller flyttas till nästa session. Backloggen finns i GitHub (etiketten `redo`).

## Berör
CLAUDE.md, `.claude/commands/dirigent.md`, [docs/referens/arbetssatt.md](../referens/arbetssatt.md). Ersätter andra raden i [beslutet 2026-11-16](2026-11-16-rapportens-sista-rad-och-ai-illustrationer.md), punkt 1; första raden och dess innebörd ("nej" betyder bara att körningen inte skapade något) gäller som förut.
