# Bild överst i religionens faktaruta (#5615)

**Datum:** 2026-12-31. Bygger på DasKrokodils önskemål, som citeras ordagrant i #5615: en bild ska synas när man öppnar en religion med "Läs om" i faktarutan.

## Vad som gäller
1. **Nytt valfritt fält** `facts.image` i `data/religions.json`, med samma form som händelsernas `image` (`file`, `kind`, `caption` på fem språk, `credit`, `license`, `source`). Saknas fältet ser rutan ut som förut.
2. **Bilden ligger överst** i faktarutan, direkt under namnet, med kort bildtext och upphov och med hela bildtexten under "Om bilden och källan". Den ritas av samma funktion som händelsernas bilder.
3. **Filerna** ligger i `images/religioner/<id>.webp`, 800 × 600 och högst 150 kB.
4. **Bara riktiga foton** från Wikimedia Commons, med fri licens. Varje filsida är öppnad och har en egen källpost, `commons-bild-religion-<id>`. Bilden förmedlar stämning, inte fakta.

## Urval
- Platser, byggnader, landskap och museiföremål. Ingen gudabild är huvudmotiv, ingen bild visar en ceremoni och Muhammed avbildas inte.
- För levande urfolkstraditioner visas landskap: isfjorden vid Ilulissat, Uluṟu på långt håll, kauriträdet Tāne Mahuta och Lapporten. För yorubareligionen visas floden Osun, inte helgedomarna eller skulpturerna.
- Akan har guldvikter från ett museum. Bildtexten säger att de är konsthantverk och inte en religiös handling.
- De två samlingsposterna (`afrikansk` och `folkreligion`) har varsitt exempel, och bildtexten säger att det bara är ett exempel.
- En kandidat valdes bort för att licensen var oklar: ett annat foto av zigguraten i Ur, där filsidan anger både CC BY och Public domain.

## Före release
En antropolog bör granska bilderna för de levande traditionerna, särskilt Uluṟu (nationalparken har egna regler för fotografering av vissa delar), Osunlunden, Guksadang, akans guldvikter och de två samlingsposterna.
