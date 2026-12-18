# Nästa kartposter, omgång 2: fyra nya poster i upptäcktsvyn (#3790, del av #1072)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18 (genomfört av nattkörningen)

## Beslut
Ur issuet #3790, efter [omgång 1](2026-12-18-kartposter-omgang-1-1072.md) (samma krav och samma metod: Library of Congress, kartan öppnad som bild och katalogpost 2026-12-18, `level` enligt [nivåfältet](2026-12-16-nivafalt-kartkunskap-1072.md), "tolkning", europeiskt perspektiv och `note` på fem språk).

| Post | Från | Nivå | Källa | Täcker |
|---|---|---|---|---|
| `gronland-kuster-1718` | 1718 | 0,4 | Guillaume de l'Isle, karta över Kanada (bladet daterat 1703) | Grönlands västkust och en bit av östkusten, som två kustremsor |
| `arabiska-halvon-kuster-1745` | 1745 | 0,5 | Jacques-Nicolas Bellin, kustkarta över Arabien (bladet daterat 1740) | Röda havets kust, sydkusten och Persiska vikens kust; inlandet står tomt på kartan och lämnas i dimma |
| `centralasien-tartarie-1757` | 1757 | 0,5 | Guillaume de l'Isle, *Carte de Tartarie* (senare upplaga av en karta från 1706) | Centralasien och Mongoliet |
| `melanesien-kuster-1791` | 1791 | 0,3 | Bowles, världskarta (1791) | Nya Guinea (som kontur), Bismarckarkipelagen och Salomonöarna |
| `afrika-nigritie-1718` | 1718 | 0,3 | Guillaume de l'Isle, karta över Barbariet, Nigritien och Guinea (katalogiserad 1718) | Västafrikas inland, bred spekulativ yta |

1. **Årtalen är bladens egna** (Library of Congress katalogår), inte originalens: Tartarie-kartans förlaga är från 1706 enligt katalogen, men den öppnade upplagan är från 1757, och bara det som går att belägga för det öppnade bladet används. Arabienkartan är därför satt till 1745 (Bellins upplaga) och inte 1740.
2. **Nivåerna** är 0,5 där kartan är detaljerad men blandar iakttagelser med rykten eller bara visar kust, 0,4 för Grönlands kuster och 0,3 (otillräckligt belagd) för Melanesien, där kartan bara ger konturer. Geometrierna är breda tolkningar lagda över nutida kustlinjer; Nya Guineas yta täcker hela ön med tunn dimma eftersom kartan bara visar konturen.
3. **Västafrikas inland** (`afrika-nigritie-1718`, nivå 0,3) bygger på de l'Isles karta över Barbariet, Nigritien och Guinea (Library of Congress, post 2005625339, katalogiserad 1718). Library of Congress och kartan själv anger att inlandet och Nigers lopp är spekulativa, därför bred yta och tunn dimma.
4. **Inte klart i #3790:** Östra och södra Afrikas inland samt Polynesien. loc.gov svarade under natten ofta med Cloudflare-kontroll och 429; ingen karta har gissats. Polynesien täcks delvis redan av posten `sodra-stilla-havet-1777`.
5. **Regel A** för riken är oförändrad. Där ett rike redan lyfter dimman över Arabien eller Centralasien syns posterna som tunnare tillägg; inget fel har observerats i provet per nyckelår.
6. **Källor och licens:** tre nya poster i `data/sources.json` (Bellin 1745, de l'Isle Tartarie 1757, de l'Isle Barbarie/Nigritie 1718), Library of Congress, kartor från 1700-talet, public domain; inga kartor eller texter kopieras.

## Berör
#3790, #3789, #1072; `data/upptackt.json`, `data/sources.json`, `tests/webblasare.mjs`, `README.md`.
