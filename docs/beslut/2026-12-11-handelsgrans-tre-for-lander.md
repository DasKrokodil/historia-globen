# Landskort kräver tre synliga händelser i stället för fem (#3205)

**Datum:** 2026-12-11

> **Ersatt för länder samma dag av [alla länder får kort](2026-12-11-alla-lander-far-kort.md):** DasKrokodil bestämde att alla länder ska ha kort oavsett antal händelser. Gränsen på tre gäller fortfarande landskap.

## Beslut
DasKrokodil frågade om gränsen på fem synliga händelser per land var rimlig och skrev sedan: "sänk gränsen till 3 st händelser". **Ett land får landskort när minst tre händelser utan `draft` ligger inom dagens gräns** (räknat med `placeEvents()` i `js/place-geo.js`). Det ändrar punkt 4 i [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md), där det stod fem.

Oförändrat:
- Regionerna kräver fortfarande fem händelser ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Varningen "minst 12 händelser" (#1269) i `scripts/validate-site.py` är kvar; den gäller redan befintliga länder.
- Platser med fler än nio synliga händelser behöver minst en händelse med `"major": true` (`tests/viktiga-platser.test.mjs`).
- Länder under tre händelser får inget tomt kort. De fylls på med händelsebatchar och tas om.

## Varför
Räknat på de 141 länder som analyserades (gränsen runt landet utvidgad 0,15°, så antalen kan vara något för höga):

| Gräns | Länder med kort |
|---|---|
| minst 12 | 24 |
| minst 5 | 58 |
| minst 3 | 77 |
| minst 2 | 94 |
| minst 1 | 110 |
| 0 händelser | 31 |

Med fem hade drygt 80 länder väntat på nya händelser innan de syntes alls. Med tre syns nästan 20 länder till, och kortet visar ändå landets flagga, huvudstad och en kort historia. Tre händelser är få men tillräckligt för att tidslinjen i kortet ska ha något att stega mellan; att kortet visar att landet finns väger tyngre än att det är fylligt.

## Följder
- Burkina Faso och Liberia (tre händelser vardera) fick kort i omgång 1, se [omgång 1](2026-12-11-lander-afrika-omgang-1-3330.md). Sierra Leone (2), Benin, Kap Verde, Gambia, Guinea (1) och Elfenbenskusten, Guinea-Bissau, Togo (0) väntar på händelsebatchar.
- De nio omgångsissuerna (#3330–#3338) är uppdaterade till tre.
- Kort med få händelser har en kort tidsstege; det är ett skäl att prioritera händelsebatchar för de länder som ligger precis under gränsen.

## Berör
#3205, #3330–#3338, `docs/beslut/2026-12-10-alla-lander-och-jordens-historia.md`.
