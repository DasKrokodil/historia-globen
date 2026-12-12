# Stängmätning och sjätte frågan i UX-genomgången (#3489, del 2 och 3)

**Datum:** 2026-12-12

## Beslut
DasKrokodil har beslutat att issuet görs som det står (gnällpasset #3489, rekommendation "ja till del 1–3"). Del 1 är gjord. Den här delen:

- **Stängmätningen** (`tools/anvandartest/stangmatning.mjs`, del 2) öppnar varje yta i stängregistret och några kort utanför det, på dator (1280) och mobil (400 px), och mäter stängsätt, Escape, tryck utanför, fokus, vad som ligger över vad, textmängd och knappar utan namn. Det är en mätning och inget prov: exit-kod 0 oavsett fynd. Den körs om efter varje release och jämförs med föregående rapport. Tolkningen av mätdata provas i `tests/stangmatning.test.mjs`; själva skriptet kräver Playwright och körs inte i CI. Inga nya beroenden, ingen ändring i appens kod (registret nås genom en kopia av `main.js` som skriptet serverar).
- **Sjätte frågan** (del 3) läggs till i genomgången per yta: "Vad är öppet, och hur stänger jag det?" (`ux-tillganglighet`, `docs/referens/arbetssatt.md`, `docs/produkt/06-granskningsperspektiv.md`, `docs/ux-review/fynd-som-missades.md`). Raden i fynd-som-missades förklarar varför det missades 2026-12-11.
- **Baslinjen** ligger i `docs/ux-review/2026-12-12-stangmatning-baslinje.md`. Fynden i den rättas inte här; de samlas i ett eget issue som DasKrokodil beslutar om.

## Motivering
Den förra stora omgången (#3394) fångade öppna fönster man inte vet hur man stänger bara på sidan om, eftersom personorna hade uppgifter och ingen mätte stängsättet ytan för ytan. Ett skript som körs efter varje release gör att regeln från #3495 (stängregeln) inte bara provas i webbläsarprovet för de anmälda ytorna utan också mäts mot det en besökare ser: kryssets storlek, vad som täcks, fokus och textmängd.
