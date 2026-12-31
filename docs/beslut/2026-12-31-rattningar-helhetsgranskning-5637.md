# Rättningar efter helhetsgranskningen: utgången ur Följ, lektionernas årskurs och ämnesarket (#5637)

**Datum:** 2026-12-31

**Beslutat av:** DasKrokodil (ja till rättningarna efter helhetsgranskningen, och ja 2026-12-31 till åk 4–6 för de två lektionerna). Byggt av Claude Code.

## Beslut

- **Utgången ur Följ heter Avsluta** (End, Beenden, Terminar, Terminer) i stället för Lämna Följ, och hjälpmeningarna som nämner knappen följer med. Det ersätter den delen av [2026-12-20-samma-utgang-4208.md](2026-12-20-samma-utgang-4208.md). Lämna turen, Lämna lektionen, Lämna jämförelsen och Lämna resan är kvar.
- **Människans vandring och Stenåldern i Norden är märkta årskurs 4–6** i stället för F–3. Det är granskarens bedömning av läsnivån (LIX cirka 36–38, ord som "kol-14-daterade" och "optisk datering"), inte en mätning med elever. Efter ändringen har ingen lektion märkningen F–3.
- **Läroplanstexterna är orörda.** Båda turerna säger fortfarande "Kopplad till Lgr22 … årskurs 1–3", och `teacher.prehist.lgr` nämner årskurs 1–3. Ingen av dem har kontrollerats mot Skolverket i den här ändringen.
- **DasKrokodil kan välja F–3 igen**, till exempel med texten "Läraren läser".
- **Temakortet säger "Lagret Händelser är påslaget."** (i flertal "Lagren … är påslagna.").
- **Bilderna på mobilens startkort är 72 px höga** (förut 52), så att krysset inte ligger över den sista bildens namn. Bildernas bredder är som förut (#4264). Det gäller bara före första trycket och på skärmar som är minst 700 px höga; lägre skärmar är oförändrade, eftersom bara en rad av faktatexten annars hade synts.
- **Ämnesarket förklarar pilen ›** med en mening under rubriken (`amne.intro`): namnet visar ämnet på globen, pilen ger turer och fler ämnen och spelknappen spelar direkt.
- **Raden Alla ämnen** säger även ordet "händelser" efter siffran för skärmläsare (sr-only), som de andra raderna.
- **Temakortets text får inte längre dubbel punkt** när raden före redan slutar med punkt (till exempel "2025 e.Kr.").

## Varför

DasKrokodil bad om en granskning av hela sidan och rättningar före release. Knappen står ofta bredvid Spela ämne och Personer, där ordet Följ inte längre syns, så 'Lämna Följ' sa inte vad man lämnade.

## Berör

`css/style.css`, `index.html`, `docs/ordlista-oversattning.md`, `js/amnen-ark.js`, `js/focus/theme.js`, `js/ui/funfact.js`, `data/ui/` (alla fem språken), `data/turer/`, `tests/`. #4208, #5637.
