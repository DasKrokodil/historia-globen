# Huvudstad med okänt läge, och de sista rikena utan huvudstad (#3433)

**Datum:** 2026-12-11. DasKrokodils beslut: "Gör som rekommenderat". Det gäller rekommendationen i pull request #3442: riken utan huvudstad i källorna läggs i `utan-huvudstad.txt`, och för riken där huvudstadens läge är okänt eller omstritt kan faktarutan visa "huvudstad med okänt läge".

## Beslut

1. **`capitalUnknown` får ett valfritt fält `reason`.**
   - `"years"` (standard, som i [beslutet om huvudstad okänd](2026-12-11-huvudstad-okand-utan-ar.md)): källorna nämner flera huvudstäder men inga år. Minst två städer.
   - `"location"`: källorna nämner huvudstaden, men inte säkert var den låg. Läget kan vara okänt, omstritt eller bara ett område. En stad räcker.
2. **Med `reason: "location"` krävs `note`** på fem språk. Noten säger vad källorna anger och var de skiljer sig, till exempel att Wikidata anger en annan stad.
3. **Ingen huvudstad på kartan.** Faktarutan visar raden "Huvudstad" med städerna, och under den: "Källorna anger inte säkert var huvudstaden låg, så ingen visas på kartan." (`facts.capitalUnknownLocation`). Noten står under det.
4. Valideraren (`scripts/validate-site.py`) kräver minst två städer utan `reason: "location"`, en not med det, och att `capitalUnknown` inte används tillsammans med `capitals`.
5. **Riken vars källor inte anger någon huvudstad**, är oense om den eller bara anger en stad efter rikets tid, står i `data/utkast/huvudstader/utan-huvudstad.txt` med skäl. De får ingen rad, som förut.

## Varför

Källpolicyn tillåter inte att en plats gissas. En markering på en omstridd plats skulle ge falsk exakthet. Läsaren får ändå veta vad källorna säger och varför ingen markering visas.

## Följder

- **11 riken får `reason: "location"`:** Akkadiska riket, Rouran, Östturkiska och Gökturkiska khaganatet, Khazarer, Funan, Maliriket, Ghuriderna, Kimek-Kipchak, De västra regionernas protektorat och Tarumanagara.
- **16 riken läggs i `utan-huvudstad.txt`:** Tysk-romerska riket, Kastilianska kronan, Jin (Korea), Avarkhanatet, Era of Fragmentation, Four Oirats, Oiratförbundet, Tümed, Lilla nogajhorden, Södra Xiongnu, Sjölandsdynastin, Shanstaterna, Hertigdömet Akvitanien, Jämtland, Vita horden och Blå horden.
- Efter det väntar inga riken på huvudstad (`tools/hamta_lokalt.py --huvudstader kvar` är tom).
- Får källorna senare ett säkert läge, ersätts `capitalUnknown` av `capitals`. Raden i `utan-huvudstad.txt` tas bort om en källa anger en huvudstad.
