# Terräng och skog för stora länder: testbygge (#3669, del av #3665)

Testbygge enligt #3669, gjort i nattkörningen 2026-12-18. **Inget är publicerat:** skivorna ligger inte i `images/karta/` i repot och inte i `data/bildlager.json`; de lades bara lokalt för skärmbilderna. Underlaget för DasKrokodils ja eller nej är skärmbilderna i `docs/forstudier/bilder-3669/` och siffrorna nedan.

## Vad som gjordes

- Terräng: `tools/terrang.py --plats australien kanada indien` (Natural Earth Shaded Relief, public domain), grov variant, högst 1 200 bildpunkter på längsta sidan.
- Skog: `tools/skog_skiva.py --plats …` (ESA WorldCover 2021, CC BY 4.0), 800 bildpunkter, på terrängskivans ram.
- Skärmbilder: Karnataka (en av landets delstater som har platsens karta) och New South Wales, dator (1 400 px) och mobil (400 px), med terräng och med skog.

## Storlekar

| Skiva | Bildpunkter | Täthet | Fil | Liten (mobil) |
|---|---|---|---|---|
| terräng Indien | 1 200 × 1 150 | 20 px/grad | 559 kB | 256 kB |
| terräng Australien | 1 200 × 1 147 | 13 px/grad | 163 kB | 89 kB |
| terräng Kanada | 1 200 × 481 | 7 px/grad | 118 kB | 64 kB |
| skog Indien | 800 × 767 | 13 px/grad | 415 kB | – |
| skog Australien | 800 × 765 | 8,5 px/grad | 144 kB | – |
| skog Kanada | inte byggd | | | |

Terrängen för alla tre: 840 kB, 9,8 MiB avkodat (mobilens tak följs i #3021).

Kanadas skog byggdes inte: hämtningen ur ESA WorldCover över Kanadas ram (172° × 69°) pågick i över femton minuter utan att bli klar (och avbröts en gång med `IncompleteRead`), så jag avbröt den. Eftersom Kanada ändå rekommenderas vänta (se nedan) görs den hemifrån först om DasKrokodil vill ha den: säg till, så förbereds ett kommando.

## Vad som visade sig

1. **Skivväljaren klarar skivor som är större än rutan.** `groundSliceFor` väljer landsskivan för Karnataka (`terrang-indien`, `skog-indien`) och för New South Wales (`terrang-australien`, `skog-australien`), också på 400 px. Ingen kodändring behövs i kartbottenlagret.
2. **Verktyget bygger inte Australien och Kanada som det står.** Deras ramar (platsens ram med grannmarginal, `ortnamn.frame`) går förbi datumlinjen (Australien öster om 180°, Kanada väster om −180°), och `tools/terrang.py` hoppar över sådana ramar ("delas i två skivor, inte byggt"). För testet klippte jag ramen vid ±180° i en tillfällig kopia av verktyget (ändringen är inte med i den här pull requesten). En riktig lösning är en kodändring i verktyget (klipp vid ±180° eller dela i två skivor): det är en egen sak enligt issuet, och jag lägger ingen utan DasKrokodils ja.
3. **Australiens ram är för stor.** Ramen blir 94° × 89° (söder om 77° S) trots att landet är cirka 40° × 35°, så skivan får bara 13 px/grad och "synlig yta" 12 %. Skivan blir skarpare om ramen begränsas till fastlandet och Tasmanien; det kräver också en ändring i verktyget.
4. **Landsskivorna används bara av platser som får platsens karta.** Regionvyn öppnas för platser upp till 15° på marken (`REGION_MAX_DEG`, `js/region-frame.js`). Australien (44,7°), Kanada (41,4°) och Indien (28,8°) får därför ingen platsens karta själva, och Ontario (15,2°) hamnar precis över gränsen. Landsskivan skulle alltså bara tjäna delstaterna: i dag New South Wales (10,6°) och de sex indiska delstaterna (5,5–7,9°); med regionkorten i batch R5 (#3755) också Victoria och Tasmanien.
5. **Utseendet:** Indien (20 px/grad) ser bra ut på delstatsnivå (Karnataka). Australien (13 px/grad) blir mjukare men läsbar för New South Wales. Skogen ger tydligt mer liv än terrängen ensam. På sidor under cirka 5° (Tasmanien, Goa) blir en landsskiva suddig; där behövs egna skivor, som landskapen har (`--hojd`).

## Skärmbilder

Dator, terräng och skog (Karnataka, landsskivan för Indien):

![Karnataka, terräng, dator](bilder-3669/karnataka-dator.jpg)
![Karnataka, skog, dator](bilder-3669/karnataka-skog-dator.jpg)

Mobil, 400 px:

![Karnataka, terräng, mobil](bilder-3669/karnataka-mobil.jpg)
![Karnataka, skog, mobil](bilder-3669/karnataka-skog-mobil.jpg)

New South Wales (landsskivan för Australien, 13 px/grad):

![New South Wales, terräng, dator](bilder-3669/nsw-dator.jpg)
![New South Wales, skog, dator](bilder-3669/nsw-skog-dator.jpg)
![New South Wales, terräng, mobil](bilder-3669/nsw-mobil.jpg)

## Rekommendation till DasKrokodil

- **Indien: ja.** Terräng och skog som skärmbilderna visar; verktygen räcker utan ändring.
- **Australien: ja med villkor.** Ramen begränsas först (en liten verktygsändring, punkt 2 och 3), annars blir skivan onödigt grov.
- **Kanada: vänta.** Ingen delstat eller provins är mindre än 15° i dag utom eventuellt framtida territorier, så skivan skulle inte användas än.
- Datumlinjeändringen i `tools/terrang.py` kan göras som ett eget issue om du säger ja.

Svara `ja` eller `nej` per land i pull requesten.
