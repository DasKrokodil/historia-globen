# Textskärning, första omgången, och betamärket borta (#4460, #4461)

**Datum:** 2026-12-23
**Beslutat av:** DasKrokodil ("Ja till frågorna" i #4456). Byggt av Claude Code.

## Beslut

1. **Text som sa samma sak två gånger är borta eller kortad** (#4460): engångstipset vid tidslinjen (`tip.year`, upphäver #996, #1302 och #2491, samma sak står i Hjälp), "Läs mer ›" på bilderna i Visste du?-kortet (hela bilden är knappen), fem rader i Hjälpens avsnitt om markörer (hela listan finns i Lager, Vad betyder symbolerna?, dit Hjälpen nu har en knapp), raden under Samtidigts flikar (`panel.countNote`, upphäver #2956) och kortare texter för Samtidigt, Lager, tonade markörer, granskningsstatus och sparade val.
2. **`privacy.stored.text` (Om dina uppgifter) är oförändrad.** Det är den fullständiga texten om vad som sparas.
3. **De, es och fr är `complete`** (#4461): inga gränssnittsnycklar saknas och `tools/oversattning.py` hittar inga oöversatta texter. Betamärket, beta-raden och upplysningen efter språkbyte visas därför inte. Koden för ofärdiga språk finns kvar för nya språk.
4. **`auto` är på för en, de, es och fr** (DasKrokodil 2026-12-23: "Ja"). Sidan väljer språk efter webbläsarens språklista, första träffen vinner; utan träff visas svenska. Ett eget val och `?lang=` går före.
5. **Ingen modersmålstalare granskar nu** (DasKrokodil 2026-12-23). Det kan tas upp senare.

## Öppet kvalitetsläge

Översättningarna är gjorda av AI. Ingen modersmålstalare har granskat dem. Engelskan står kvar som `unreviewed`; `reviewed` för de, es och fr betyder AI-korsgranskning. Att betamärket är borta betyder att inget saknas, inte att språket är granskat.
