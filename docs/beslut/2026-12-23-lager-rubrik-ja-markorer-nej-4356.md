# Lager-panelens rad byts, knappen Händelser behåller sitt namn (#4356)

**Datum:** 2026-12-23. **Beslutat på delegerat ok: DasKrokodil 2026-12-23** ("Kör på med allt i backloggen", #4497). Issuet säger att namnen byggs om de håller i användartestet och annars stängs.

## Beslut

1. **Lager-panelen:** raden under rubriken Lager är nu "Välj vad kartan ska visa" i stället för "Förval: vad vill du se på kartan?", på alla fem språk. Rubriken Lager fanns redan. Ordet "Förval" står kvar i Just nu-raden och i hjälpen (#3617).
2. **Knappen Händelser** byter inte namn till Markörer.

## Varför

Tre påhittade besökare (agenter) provade sidan med dagens namn, och samma tre provade en kopia med de nya namnen, utan att veta om den andra varianten.

- **Raden:** alla sex förstod att de hade hamnat rätt när de läste raden, oavsett variant. Alla tre som såg "Förval" klagade på det ordet. Ingen klagade på den nya raden.
- **Markörer:** ingen av de tre som såg ordet ville behålla det. De föreslog "Prickar på kartan" och "Visa händelser: av/på". En förstod inte ordet. Med "Händelser" hittade alla tre rätt på första försöket, med "Markörer" två av tre.

Sex körningar är ett litet underlag och agenter är inte människor. Det räcker för att byta en rad text, och för att låta bli att byta namn på en knapp.

## Berör

`data/vyer.json` (`title`). Rapport: användarstudie 2 (#4103).
