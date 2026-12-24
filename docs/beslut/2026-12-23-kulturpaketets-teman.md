# Kulturpaketet visas som sex teman (#477, #475, #459, #106, #104, #102)

**Datum:** 2026-12-23

Beslutat på delegerat ok: DasKrokodil 2026-12-23 (dagkörningen, #4497).

## Beslut
1. Bildkonst, spel, scenkonst och film, filosofi, litteratur och musik får var sitt tema i `data/teman.json`, byggt av händelser som redan finns och är källkontrollerade.
2. Inga nya kategorier och inga underkategorier. Händelserna ligger kvar i `kultur` och de andra kategorierna.
3. Opera hör till scenkonst och film, inte till musik.
4. Musiktemat har inga ljudexempel. De kräver ett eget licensbeslut (#2626).
5. Speltemat börjar med gamla brädspel och tar bara med några få digitala milstolpar.

## Varför
Batcherna i #2651 lade in händelserna, men de gick inte att se samlade. Ett tema räcker för att uppfylla "Klar när" i issuena, utan ny kod.

## Berör
`data/teman.json`, listorna i `docs/utkast/issue-2651/`.
