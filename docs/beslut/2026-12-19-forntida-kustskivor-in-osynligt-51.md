# Forntida kustskivor in som osynlig grundkarta (#51, steg 1)

**Datum:** 2026-12-19 (byggt då men ihopslaget först 2026-12-23; skivorna byggdes om ur Zenodo-filerna samma dag och är byte för byte likadana)

## Beslut
Följer DasKrokodils avgränsning på #51 (2026-12-15): bara steg 1, skivorna in osynligt. Steg 2 (synligt via lägesväxlaren #1517 och märkningen #1518) tas inte här, och #51 förblir öppet.

1. **Skivorna ligger i repot.** Alla 81 kustskivor ur PaleoMAP PaleoCoastlines v7.3 (Kocsis & Scotese, CC BY 4.0, Zenodo 7994000, filen `paleocoastlines_v7_shapefiles.zip`, md5 `acf1a1416a8026511d003220b646f904` stämde vid hämtningen 2026-12-19) ligger oförenklade i `data/forntida-kust/NNNMa.json`, 5,7 MB, störst 212 kB, byggda med `tools/forntida_kust.mjs` (samma körning som i `docs/forntida-kartor.md`). Skivorna laddas först när en skiva gäller, så inget hämtas i dag.
2. **En rad i `data/bildlager.json`:** `forntida-kust`, `kind: grund`, `domains: ["geologic"]`, `label` (märkningens text ur beslutet om #1518, punkt 2) och 81 vektorskivor utan `bounds`. Källan är `paleocoastlines-v7-3` (redan i `data/sources.json`), `review: source-checked`. Raden skrivs av `tools/forntida_kust_in.py` och kan köras om; den kontrollerar att kartstegen är samma som i `data/forntida-kartsteg.json`.
3. **Osynlig.** Raden gäller aldrig i människans läge (`appliesIn`, beslut 2026-11-13 och 2026-12-11), och jordens läge är avstängt (`GEOLOGIC_ENABLED`). Ingen kod ändras. `scripts/build-site.sh` kopierar mappen till `dist/` så att skivorna finns när läget slås på.
4. **Skivans tid.** `from` och `to` är kartstegets ålder i miljoner år före nutid (Ma), lika för båda, så skivan gäller vid exakt sitt steg (källan har inga mellansteg, och inget närmaste steg väljs i tysthet, som i `tools/forntida_rotation.py --slakten`). Det här är ett förslag, inte byggt i appen: `sliceAt` läser i dag människoåret, och att jordens läge skickar `ma` till `baseSliceAt` samt hur reglaget fångar ett steg avgörs i #3778 och #1517. Behöver de ett spann i stället ändras bara `from` och `to` genom att köra verktyget om.
5. **Kredit och osäkerhet** (`credit`, `caveat` per skiva) skrivs inte: osäkerheten står en gång, i radens `label`, så att filen inte växer med 81 gånger samma text. Licensen står i varje skiva och källan i `data/sources.json`; namnge Kocsis & Scotese när skivorna visas.

## Varför
Förstudien (#3748) pekade ut detta som nästa steg som inte beror på lägesbygget: skivorna ska finnas, vara kontrollerade och prövade mot validatorn innan något visar dem.

## Berör
`data/forntida-kust/`, `data/bildlager.json`, `tools/forntida_kust_in.py`, `scripts/build-site.sh`, `tests/base-map.test.mjs`, `docs/forntida-kartor.md`, README, `docs/referens/filstruktur.md`, `data/oversattning.json`. Issues #51, #397, #3778, #1517, #1518.
