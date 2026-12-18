# Nästa kartposter, omgång 1: fem nya poster i upptäcktsvyn (#3789, del av #1072)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18 (genomfört av nattkörningen)

## Beslut
Ur issuet #3789 och lägesbilden [2026-12-15-kartkunskap-luckor-1072.md](../granskningar/2026-12-15-kartkunskap-luckor-1072.md). Fem nya poster i `knowledge` (`data/upptackt.json`), var och en med en kartkälla som öppnades hos Library of Congress 2026-12-18 (bild och katalogpost):

| Post | Från | Nivå | Källa | Täcker |
|---|---|---|---|---|
| `amazonas-1707` | 1707 | 0,8 | Samuel Fritz, *El gran Rio Marañon o Amazonas* (Quito 1707) | Amazonflodens huvudfåra med Marañón, Ucayali, Napo, Negro och Madeira, som band längs floderna |
| `hudsonbukten-1718` | 1718 | 0,7 | Guillaume de l'Isle, *Carte du Canada ou de la Nouvelle France* (katalogiserad 1718, bladet daterat 1703) | Hudsonbukten med James Bay och Hudsonsundet |
| `orinoco-1732` | 1732 | 0,8 | Handritad spansk karta över Orinoco, 1732 | Orinocos huvudfåra från deltat till Guaviare |
| `nordvastkusten-alaska-1778` | 1778 | 0,5 | George Vancouver, handritad sjökarta, 1778 | Alaskabukten och Norton Sound med Berings sund |
| `nya-zeeland-och-ostra-australien-1791` | 1791 | 0,5 | Bowles, *New pocket map of the world* (1791) | Nya Zeelands två öar och Australiens östkust till Kap Howe |

1. **Tre nivåer** (0,8, 0,7 och 0,5) enligt [nivåfältet](2026-12-16-nivafalt-kartkunskap-1072.md): 0,8 där kartan är detaljerad längs en flod, 0,7 där kusten är ritad men inlandet schematiskt, 0,5 för löpande kustmätningar och en liten världskarta. Nivåerna är vår tolkning och står i `note`.
2. **Geometrin är en försiktig tolkning**: breda band eller månghörningar som lagts över nutida kustlinjer och bara ska täcka det kartan återger, inte moderna gränser. Alla `note` säger "tolkning", att perspektivet är europeisk kartografi och att kartan inte säger vad de folk som bodde där kände till.
3. **Provet per nyckelår** (#3788) i `tests/webblasare.mjs` är uppdaterat för 1767, 1800 och 1900 och har nya provpunkter (Amazonfloden, Prince William Sound, Sydney, Christchurch samt inlandspunkter som ska förbli i dimma).
4. **Inte klart i #3789:** Nordamerikas östkust, Saint Lawrence och Stora sjöarna före 1700 (och därmed provpunkterna för 1600 och 1700). Det kräver en karta från före 1700 (till exempel Ortelius 1570 ur Theatrum, redan en källa, eller Champlain, Marquette–Jolliet 1673); loc.gov svarade under natten ofta med Cloudflare-kontroll och 429, så ingen sådan karta kunde öppnas och inget gissades. Issuet #3789 lämnas öppet för den delen.
5. **Källor och licens:** fem nya poster i `data/sources.json`, alla Library of Congress, kartor från 1700-talet, public domain; inga kartor eller texter kopieras.

## Berör
#3789, #1072, #3786, #3788; `data/upptackt.json`, `data/sources.json`, `tests/webblasare.mjs`, `README.md`.
