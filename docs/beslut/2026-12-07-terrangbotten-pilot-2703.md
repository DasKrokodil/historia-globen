# Terrängbotten i platsens karta: pilot för Öland, Polen och Egypten (2026-12-07, #2703)

Steg 5 av [förstudien #2556](2026-12-02-kartbotten-forstudie-2556.md) (DasKrokodil 2026-12-02: "Gör som rekommenderat"), på mekanismen från [#2702](2026-12-02-kartbotten-regionala-skivor-2702.md). Beslutet fattas av Claude Code på DasKrokodils uppdrag; punkt 4 väntar på hans beslut.

## Beslut

1. **Källa: Natural Earth Shaded Relief (SR_HR 2.0.0, public domain)** plus landpolygonerna `ne_10m_land`. Villkoren öppnades och lästes 2026-12-07. Källan `natural-earth-relief` står i `data/sources.json` och README:ns licensavsnitt.
2. **Verktyg: `tools/terrang.py`**, förberäkning i förväg med numpy och Pillow (som `tools/istidens_kust.py`; inget nytt beroende, inget byggsteg i webbläsaren). Det gör en ekvirektangulär WebP med alfa per plats i `images/karta/terrang-<plats>.webp` och en mindre bild för smal skärm.
3. **Raden `terrang` (`kind: grund`)** i `data/bildlager.json`, avslagen från början, `from` −99999 (dagens relief gäller alla år). Märkningen i platsens ruta säger "Terräng i dag: skuggad relief ur modern höjddata, inte landskapet vid årets tid", med källa och licens, på fem språk. `GroundLayer` laddar skivans `small`-bild i smal skärm.
4. **ETOPO 2022 används inte.** NOAA anger CC0, men användarguiden listar Copernicus DEM och FABDEM (CC BY-NC-SA 4.0) som landkällor. Se kommentaren i #2701. Finare terräng för landskap (Natural Earth räcker inte för Öland) kräver ett beslut om ETOPO eller GEBCO.
5. **Nästlade rutor tillåts (DasKrokodil: "gör som rekommenderat", 2026-12-07).** `scripts/validate-site.py` tillåter nu att en kartbottenskiva ligger helt inom en annan (Öland inom Polen) trots samma period; `groundSliceFor` väljer redan mest täckning och sedan minsta ruta. Delvis överlappande och identiska rutor är fortfarande fel. Polens marginal är därför tillbaka på 0,5 som de andra. Följd: grannländer med delvis överlappande ramar (Tyskland, Polen, Tjeckien) kan inte få skivor utan ytterligare ett beslut (till exempel smalare marginaler eller att delvis överlapp också tillåts).

## Märkning

Kartbotten får aldrig se ut att vara från händelsens tid: texten står alltid i platsens ruta, raden i Lager säger "moderna relief", och bilden är dagens relief för alla år.

## Begränsningar

Källan har en bågminut (cirka 1,85 km) per bildpunkt: bra för länder, grov för landskap (Öland, cirka 75 bildpunkter längs ön, nästan platt). Ingen riktig telefon har använts i mätningen; siffrorna står i pull requesten.

## Berör

#2703, #2701, #2702, #2556, #1420, #1421, #1521, `tools/terrang.py`, `data/bildlager.json`, `data/sources.json`, `js/layers/images.js`, README.md.
