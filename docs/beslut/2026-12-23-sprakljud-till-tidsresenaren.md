# Fler ljudklipp till språkspelet, hämtade av ett arbetsflöde (#472)

**Datum:** 2026-12-23 (DasKrokodil i tråden: fler språkklipp behövs, en expert väljer språken och ett skript i en action hämtar dem)

## Beslut

1. Språken väljs i `data/utkast/ljud/sprak-resa.json`.
2. `tools/ljud_sprak.py` hämtar Lingua Libre-klipp från Wikimedia Commons, körd av arbetsflödet "Hämta språkljud". Bara PD, CC0, CC BY och CC BY-SA.
3. Spelets klipp ligger i `audio/resa/` och `data/resa-ljud.json`, skilt från händelsernas `audio`. Taket på 5 klipp i [ljudpiloten](2026-12-19-ljudklipp-falt-och-spelare-2627.md) gäller händelsernas klipp, inte spelets.
4. Klippen kommer in via en pull request som DasKrokodil slår ihop efter stickprov.

## Varför
Med två språk blir spelet en gissning man genast lär sig utantill.
