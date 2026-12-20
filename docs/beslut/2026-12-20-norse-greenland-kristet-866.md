# 2026-12-20: Norse Greenland är kristet i religionslagret (#866)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes. Följer [2026-12-19](2026-12-19-asatro-i-religionslagret-866.md).

## Läget
Efter 2026-12-19 återstod vikingatidens bosättningar. Av de poster i Cliopatria som rör dem hade Island (Icelandic Commonwealth, germansk före 1000) redan sitt kristnande, men Norse Greenland (1072–1384) saknade religion och syntes inte.

## Beslut
1. **Norse Greenland får `conversion`: kristendom från 1000** (säkert), med källan engelska Wikipedia "Norse Greenland" (`wp-norse-greenland`, CC BY-SA 4.0, öppnad 2026-12-20): enligt sagorna förde Leif Eriksson kristendomen till Grönland omkring år 1000, kolonin kristnades snart, kyrkor och kapell har grävts fram på många gårdar och det finns, förutom några små amuletter, inga spår av hedniska riter. Meningen står i rutan på fem språk. Rikets Cliopatria-period börjar 1072, så ingen `before` behövs.
2. **Det som medvetet inte ändras:** Kingdom of the Isles och Kingdom of Mann visas som germansk (först nämnd) hela tiden, trots att Wikipedia bara säger att kristendomens återkomst under nordisk tid är dåligt belagd; utan ett årtal med källa läggs inget byte in. "Viking settlements" (793–1332) har ingen religion i faktarutan och är spridda bosättningar utan ett gemensamt byte; de lämnas utan religion. Danelaw och Normandie behåller faktarutans uppgifter.
3. **Verktygen:** `tools/religioner.py` och `tools/religioner_riken.py` föll på kort utan områden (tro utan stat, #2615) vid utskriften efter bygget; de räknar nu dem som noll. Registret byggdes om med Cliopatria v0.2.1; bara Norse Greenland ändrades i ögonblicksbilderna.

## Berör
#866, `data/religions.json`, `data/religions-polities.json`, `tools/religioner.py`, `tools/religioner_riken.py`.
