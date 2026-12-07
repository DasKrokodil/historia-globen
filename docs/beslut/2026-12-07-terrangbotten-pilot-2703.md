# Terrängbotten i platsens karta: pilot för Öland, Polen och Egypten (2026-12-07, #2703)

Steg 5 av [förstudien #2556](2026-12-02-kartbotten-forstudie-2556.md) (DasKrokodil 2026-12-02: "Gör som rekommenderat"), på mekanismen från [#2702](2026-12-02-kartbotten-regionala-skivor-2702.md). Beslutet fattas av Claude Code på DasKrokodils uppdrag; punkterna 4 och 5 väntar på hans ja.

## Beslut

1. **Källa: Natural Earth Shaded Relief (SR_HR 2.0.0, public domain)** plus landpolygonerna `ne_10m_land`. Villkoren öppnades och lästes 2026-12-07. Källan `natural-earth-relief` står i `data/sources.json` och README:ns licensavsnitt.
2. **Verktyg: `tools/terrang.py`**, förberäkning i förväg med numpy och Pillow (som `tools/istidens_kust.py`; inget nytt beroende, inget byggsteg i webbläsaren). Det gör en ekvirektangulär WebP med alfa per plats i `images/karta/terrang-<plats>.webp` och en mindre bild för smal skärm.
3. **Raden `terrang` (`kind: grund`)** i `data/bildlager.json`, avslagen från början, `from` −99999 (dagens relief gäller alla år). Märkningen i platsens ruta säger "Terräng i dag: skuggad relief ur modern höjddata, inte landskapet vid årets tid", med källa och licens, på fem språk. `GroundLayer` laddar skivans `small`-bild i smal skärm.
4. **Väntar på ja: ETOPO 2022 används inte.** NOAA anger CC0, men användarguiden listar Copernicus DEM och FABDEM (CC BY-NC-SA 4.0) som landkällor. Se kommentaren i #2701. Finare terräng för landskap (Natural Earth räcker inte för Öland) kräver ett beslut om ETOPO eller GEBCO.
5. **Väntar på ja: nästlade rutor.** `scripts/validate-site.py` förbjuder kartbottnar vars rutor möts att överlappa i tid. Öland ligger inom Polens bredd, så Polens marginal är smalnad till 0,12 (Ölands 0,5) för att rutorna inte ska mötas. Det skalar inte (Sverige över Skåne). `groundSliceFor` väljer redan mest täckning och sedan minsta ruta, så strikt nästling är entydig. Arkitektens rekommendation: tillåt strikt nästling, behåll felet för partiell överlappning och identiska rutor. Valideringen är inte ändrad.

## Märkning

Kartbotten får aldrig se ut att vara från händelsens tid: texten står alltid i platsens ruta, raden i Lager säger "moderna relief", och bilden är dagens relief för alla år.

## Begränsningar

Källan har en bågminut (cirka 1,85 km) per bildpunkt: bra för länder, grov för landskap (Öland, cirka 75 bildpunkter längs ön, nästan platt). Ingen riktig telefon har använts i mätningen; siffrorna står i pull requesten.

## Berör

#2703, #2701, #2702, #2556, #1420, #1421, #1521, `tools/terrang.py`, `data/bildlager.json`, `data/sources.json`, `js/layers/images.js`, README.md.
