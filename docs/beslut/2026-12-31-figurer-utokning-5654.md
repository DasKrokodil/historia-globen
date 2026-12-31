# Fler händelser får figur, fältet `figureNote` och fyra dolda verk (#5654)

**Datum:** 2026-12-31

## DasKrokodils ord
"Ja, till all rekommendation, men krig och gudagestalter ska ha figur och åldersmärkning. Nej, skit i det." och, på följdfrågan om vad "Nej" gällde: "Åldersmärkning. Nej."

**Tolkning (inte hans ord):** rekommendation 1–4 i #5654 gäller, krig och gudagestalter får figur (ersätter rekommendation 5), och åldersmärkningen av myturerna görs inte.

## Beslut
1. **Fler figurer i omgångar.** 8–15 per omgång, en pull request och en modul (`js/figurer-<namn>.js`) per omgång. Först händelser utan riktig bild. Riktiga bilder hämtas parallellt som förut.
2. **Nytt valfritt fält `figureNote`** på händelser: en kort text per språk om vad figuren bygger på och vad som är valt. Kräver `figure`, högst 200 tecken per språk. Faktarutan visar den som "Figuren: …".
3. **Fyra rättighetsskyddade verk visas inte som figur** tills rättigheterna är utredda (tabellen nedan).
4. **Typfigurer för utbrott och istidsdjur** får användas där händelsen handlar om typen.
5. **Krig och gudagestalter får figur**, inom gränserna nedan. De byggs i en egen omgång, efter en plan.

## Regler för varje omgång
- Formen följer händelsens sammanfattning och en källa som är öppnad i omgången, aldrig minnet. Omgångens beslutsfil har en rad per figur: ur källan, valt, källa.
- Det som är valt och inte belagt sägs i `figureNote`. Uppgifter i `figureNote` ska ha stöd i händelsens `sources`.
- Taket 8 figurer samtidigt (4 i smal skärm) ändras inte, och ingen figur ritas i Platt vy.
- `historiker` granskar form och källa i batch före nästa release. Översättningarna görs i samma pull request.

## Gränser som står kvar
- Profeten Muhammed avbildas aldrig. Personer vars utseende inte är känt ritas inte som porträtt.
- Krig: krigartyper märkta "inte verkliga personer", enligt [beslutet om levande trupper](2026-12-25-levande-trupper-och-fler-slag-4925.md). Cajamarca, Tenochtitlan och Nanjing är avrådda.
- Gestalter i levande religioner ritas sakligt, med en rad om att figuren är en tolkning.
- Apollo-händelserna följer [beslutet 2026-12-23](2026-12-23-apollo-11-inga-figurer-4133.md): riktiga NASA-bilder.

## Dolda figurer
[Beslutet 2026-12-24](2026-12-24-figurer-stilla-figur.md) sa att rättigheterna ska utredas innan verken visas utanför provläget. Det är inte gjort. Därför är fältet `figure` borttaget på:

| Händelse | Fil i `data/handelser/` | `figure` att lägga tillbaka |
|---|---|---|
| `sydneyoperan-invigs` | `1946-1979.json` | `opera-shells` |
| `den-lilla-sjojungfrun-1913` | `1900-1945.json` | `little-mermaid` |
| `cristo-redentor-rio-1931` | `1900-1945.json` | `christ-redeemer` |
| `picasso-guernica-1937` | `1900-1945.json` | `painting` |

**Så ångras det:** lägg tillbaka värdet efter `id`, kör `python3 tools/dela_data.py` och rätta `$comment` för `figure` i `schemas/event.schema.json` och listorna `DOLDA` i `tests/figurer-dolda.test.mjs` och `tests/figurer-byggnader.test.mjs`. Formerna finns kvar i koden och i schemat. Händelserna har kvar text, källor och foto; bara figuren är borta. Fotona ingår inte i det här beslutet.

## Berör
`schemas/event.schema.json`, `tools/dela_data.py`, `scripts/validate-site.py`, `js/ui/panel.js`, `docs/datamodell.md`. Ersätter raden "DasKrokodil vill ändå ha figurerna" i beslutet 2026-12-24 tills rättigheterna är utredda.
