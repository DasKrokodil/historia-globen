# 2026-12-28: ämnesraden täcker inte årtalet på låg liggande yta (#5235)

**DasKrokodil (#5235 och tillsynens sammanställning i #4572, 2026-12-28), ordagrant:** "Gör enligt rekommendationerna. Jag kommer inte testa på telefonen innan så kör på". Rekommendationen i #5235: "Behåll C2 men flytta eller dölj 'Välj ett ämne' på låg liggande yta, så att årtalet alltid syns."

## Vad som ändrats (bara nya sidan, bara låg liggande yta: `max-height: 480px` och liggande)

- C2 behålls: "Välj ett ämne" ligger ovanför Visste du?-kortet i alla andra lägen, och på låg liggande yta bredvid kortet nere till vänster som förut (#5171).
- Med ett ämne valt växte ämnesraden uppåt över raden "2600-talet f.Kr." under årtalet (800 × 380: raden 174–264 px, den raden 166–181 px). Beskrivningen under pillret ("Religioner och religiösa händelser") göms nu visuellt på låg liggande yta (den finns kvar för skärmläsare), så raden är pillret och en statusrad (194–264 px) och årtalet och raden under det syns.
- Rättat samtidigt: en `@media`-regel i `css/style.css` (#5183, "Spela ögonblick i mobilens halva ark") saknade sin avslutande `}`, så att allt som lades efter den (bland annat #5153:s regel) hamnade inuti den och bara gällde under 760 px. Klammern är tillagd; regeln för #5153 gäller bara 601–760 px, så den ändrar ingenting.

## Min tolkning (byggsessionens, inte hans ord)

"Flytta eller dölj" tolkade jag som att dölja den del som växte (beskrivningen) och behålla knappen där den står, inte att dölja själva knappen.

Kontroll: `Ämnesvyn (#5235)` i jobbet amnen (800 × 380 med mus och pekskärm, 844 × 390): ämnesraden täcker varken årtalet eller raden under det, vid start och med tre ämnen valda. Bilder: `docs/storstadning/fas5/bilder/5235-*.png`.
