# Testbygge: skog på Öland ur ESA WorldCover 2021 (#3022)

Skärmbild till DasKrokodils beslut, **inget publicerat** och inget i `data/bildlager.json`. Bilden är `oland-skog-test.png` (mörkgrönt = klassen "träd" (10), pergament = övrig mark, blått = vatten och utanför kartan).

**Källa:** ESA WorldCover 2021 v200, rutorna N54E015 och N57E015 (hämtade hemifrån till `inkommande/skog-1`), CC BY 4.0. Källkontroll: [granskningar/2026-12-11-skogsdata-kallkontroll.md](../../granskningar/2026-12-11-skogsdata-kallkontroll.md). Kreditering (källans text): "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium". Zanaga m.fl., 2022, https://doi.org/10.5281/zenodo.7254221. Bearbetad här: nedskalad bildnivå och omfärgning.

**Så gjordes den:** filerna är Cloud Optimized GeoTIFF med sju bildnivåer. Pillow läser nivå 3 (4 500 × 4 500 bildpunkter per ruta, cirka 0,0007° per bildpunkt) med `Image.seek(3)`, de två rutorna sätts ihop (norr överst), och Ölands ruta (längd 16,39–17,12, bredd 56,22–57,36 ur `data/platser.json`) klipps ut och sträcks i bredd med cos(mittbredd) som platsens karta gör. Klasserna är WorldCover-koderna; bara 10 (träd) färgas grönt. Inget nytt beroende (Pillow och numpy används redan av `tools/terrang.py`).

**Vad bilden visar:** träd täcker cirka 11,5 % av rutan (resten är mest hav: 60 %). Skogen på kartan är **dagens (2021)**, inte skogen vid händelsens tid. Märkningen ska säga det på fem språk, till exempel "Skogen på kartan är dagens (2021), inte skogen vid händelsens tid", och inte tonas efter tidslinjens år.

## Rekommendation till DasKrokodil
- Om utseendet duger: bygg skogen som en andra kartbotten (kind "grund") eller som lager i terrängskivan, märkt "Skog i dag (2021)", först för Öland, sedan Polen. Polen är 15 rutor (cirka 1,1 GB) och kan inte läggas på en gren som den är (GitHub tar inte filer över 100 MB); då behövs ett skript som gör nedskalningen hemifrån, så att bara den lilla bilden laddas upp.
- Utseendet kräver ditt ja (ny kartbotten, ny kredit i README:ns licensavsnitt och `data/sources.json`). Inget av det är gjort.
