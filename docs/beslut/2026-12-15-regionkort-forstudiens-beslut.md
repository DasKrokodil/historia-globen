# Regionkort: förstudiens beslut 1–8 godkända (#579)

**Datum:** 2026-12-15

## Beslut
DasKrokodil godkände förstudiens rekommendationer ([docs/forstudier/2026-12-15-regionkort-tackning-579.md](../forstudier/2026-12-15-regionkort-tackning-579.md), avsnitt 8): "ja till rekommendationerna". Beslutet 2026-11-14 om fem händelser per region gäller som förut; det här lägger till följande.

1. **Byggordning:** batcherna R1–R8 (utanför Europa först), R1 är en pilot om fem regioner, därefter högst 20 regionkort per pull request.
2. **Tunna regioner** (högst två perioder eller minst hälften krig) väntar på fler händelser trots att de har fem. Bredden är en riktlinje, inte ett krav, på samma sätt som riktvärdet tolv för länder.
3. **Huvudstadsregioner** byggs som vanliga regionkort där Natural Earths enhet är en riktig region (Berlin, Wien, Delhi, Kairo, Peking), inte där den är en stad eller ett département (Paris, Westminster, Rom).
4. **Regionnivå:** Frankrike, Italien och Spanien på regionnivå via sammanslagning, men först när en officiell regionlista är öppnad. Storbritannien behåller nationerna (landskortet). Belgien, Nederländerna, Island, Malta och Saudiarabien väntar. Litauen, Lettland, Slovenien och Nordmakedonien har kommuner i stället för regioner och hoppas över.
5. **Omstridda regioner** (Västbanken, Jerusalem, Priština, Taipei, Tibet, Xinjiang): inga i första omgången. De tas ett och ett efter R8 med `docs/omstridda-granser.md` som grund.
6. **Nya Zeeland:** dagens regioner, med öppen not om iwi.
7. **Flagga och vapen** på regionkorten, bara där de finns som fria filer (hämtade i `inkommande/regionkort-1`).
8. **Regiontyper** (delstat, provins, prefektur, departement, län) förs in i ordlistan på fem språk i R1; ordlistan växer med typerna, inte med regionerna.

## Följder
- Byggissuena #3751–#3758 gäller; R1 (#3751) är `redo`, R2–R8 väntar på att R1 är ihopslagen.
- #3763 (bredd) och #3765 (Nya Zeeland) är avgjorda. #3760 (Frankrike, Italien, Spanien) går vidare som arbete, #3764 (omstridda) väntar på R8.
- Datamodellen, arkitekturen och licenserna är oförändrade.
