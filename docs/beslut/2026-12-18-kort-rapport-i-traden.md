# Kort rapport i alla trådar

**Datum:** 2026-12-18

## Beslut
Svaret i en tråd består av bara de två raderna som redan gäller ([beslutet 2026-12-10](2026-12-10-rapportens-sista-rad-i-traden.md)), var och en en gång, och inget annat:

```
Nya issues skapade: ja, #… / nej (inga nya skapades i det här steget)
Kvar att ta i den här tråden: N av de issues du fick eller tog i den här körningen (#…) / inga
```

- Ingen sammanfattning av vad som gjorts. Det syns i pull requesten, och länken finns på GitHub.
- Ingen förklaring av regler, stoppkrokar eller varför något inte gjorts (till exempel att den lokala `main` inte pushas).
- Inga upprepningar. Raderna står en gång, inte både i svaret på en stoppkrok och i rapporten.
- Svara på en stoppkrok om opushade commits på den lokala `main` med bara de två raderna.
- Behöver DasKrokodil svara på något eller godkänna något står frågan som ett eget stycke före de två raderna.
- Gäller alla trådar och alla agenter (Claude Code, Codex, Copilot). Promptar som skrivs åt DasKrokodil för nya sessioner ska säga det.

Beslutat av DasKrokodil 2026-12-18.

## Varför
Längre rapporter skrevs ut i varje tråd och upprepades vid varje stoppkrok. DasKrokodil läser mest i telefonen och behöver bara veta om nya issues skapats och vad som är kvar i tråden.

## Berör
CLAUDE.md, `.claude/commands/dirigent.md`, [docs/referens/arbetssatt.md](../referens/arbetssatt.md). Ändrar [beslutet 2026-12-10](2026-12-10-rapportens-sista-rad-i-traden.md) bara så att inget annat än de två raderna skrivs; innebörden av raderna är oförändrad.
