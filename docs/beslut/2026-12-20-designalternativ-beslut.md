# Beslut: designalternativen (2026-12-20)

DasKrokodil svarade på de åtta beslutsfrågorna i [designjämförelsen](../ux-review/2026-12-20-designalternativ.md) (PR #4256). Svaret i tråden: "Ja till frågorna 1-5 och 7-8. Jag kommer inte låta någon riktig klass testa först."

| # | Fråga | Svar | Issue |
|---|---|---|---|
| 1 | Observatoriet som bas, stilen behålls, med de bästa idéerna från de andra alternativen | Ja | #4264 (större bild, fetare text på projektor); övriga idéer i issuena nedan |
| 2 | Samtidighetslinjalen först i Visste du?, som en del av dubbelspåret | Ja | #4222 (med den stora siffran, till exempel "cirka 1 år isär") |
| 3 | Samtidigt och Turer synliga, resten i en enda meny | Ja | #4261 |
| 4 | Stora knappar med ord och ikon och "Börja här!" i dagens färger | Ja | #4262 |
| 5 | Avståndet i km, om historikern godkänner regeln | Ja | #4263 |
| 6 | Test med en riktig klass innan menyn eller typsnitten ändras | **Nej** | – |
| 7 | Årsfältet godtar minustecken (ändrar #1075) | Ja | #4265 |
| 8 | Bugg-issues för fel som också finns i main | Ja | #4266 (krigskortets år), #4267 (Samtidigt-fliken), #4268 (texten klipps på projektor) |

## Följder

- Typsnitt och tema byts **inte**. Avsnittet Utseende i CLAUDE.md och besluten 4 och 10 från [designgranskningen](2026-12-20-designgranskning-tio-beslut.md) gäller som förut.
- Utan ett test med riktiga personer prövas menyändringen (#4261) i stället med en ny blind jämförelse av personagenter före och efter. Att personorna är agenter står öppet i rapporten.
- Byggordningen följer rekommendationen:
  1. linjalen i Visste du? (#4222)
  2. knapparna och menyn (#4261, #4262)
  3. avståndet i km och den större bilden (#4263, #4264)
