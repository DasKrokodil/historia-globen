# Terräng och skog för stora länder: regionala skivor, inga landsskivor utan nytta (#3670)

Datum: 2026-12-19. Beslutat av DasKrokodil genom "ja" till rekommendationen i #3665 (2026-12-14, delat i #3668, #3669, #3670) och "gör som rekommenderat" i #3669 (2026-12-18). Det här är genomförandet av #3670 och en avgränsning som följer av testbygget i #3669.

## Beslut

- **Ingen landsskiva byggs för ett land vars ram är över 15 grader och som inte har en plats med platsens karta.** Testbygget i #3669 visade att en landsskiva bara används av platser som får platsens karta (regionvyn öppnas för platser upp till 15° på marken, `REGION_MAX_DEG` i `js/region-frame.js`). Norge, Spanien, Brasilien, Argentina, Ryssland, Kazakstan, Indonesien, Mongoliet och de andra stora länderna utan delstater eller provinser i `data/platser.json` skulle få skivor som aldrig visas. Det hade kostat 0,2–0,6 MB per land (och minne i webbläsaren) utan att någon såg dem. Det landet själv visas på är globen, och dit går världsskivan (#3020, se [beslutet](2026-12-19-terrang-pa-globen-3020.md)).
- **Delstaterna och provinserna i de stora länderna får egna skivor.** De är de platser som faktiskt visar en karta. 27 platser med ram på 5–45 grader fick egen terräng (16 ur GEBCO_2026 med `--hojd`, de större ur Natural Earth) och skog: Kina (Guangdong, Hubei, Henan, Shaanxi, Shanxi, Zhejiang), USA (Kalifornien, Illinois, New Mexico, Ohio), Mexiko (Chiapas, Oaxaca, Puebla, Veracruz), Peru (Cusco), Niger (Agadez), Egypten (Giza, Al-Wadi al-Jadid), Tyskland (Baden-Württemberg, Bayern, Nordrhein-Westfalen, Sachsen), Polen (Masoviens vojvodskap), Finland (Nyland), Etiopien (Tigray), Australien (Tasmanien, Victoria).
- **Indien och Australien har redan landsskivor (#4014, #4033).** Deras delstater använder dem och byggs inte om här, utom Tasmanien och Victoria som är för små för landsskivans täthet (cirka 25 px/grad, se #3669).
- **Tokyo utgår.** Prefekturens gräns innehåller Ogasawaraöarna, så ramen blir 30° och skivan får 3 % synlig yta på 40 px/grad: huvudön blir några bildpunkter. Tokyo behöver en egen ruta (som `RUTA` för Australien, #4015) och tas upp om det efterfrågas.
- **Kanada väntar**, som DasKrokodil beslutade i #3669: Ontario (15,2°) ligger just över gränsen och inga andra provinser har platsens karta.

## Konsekvenser

- Inga ändringar i arkitektur, datamodell eller kategorier. Samma verktyg (`tools/terrang.py`, `tools/skog_skiva.py`), samma källor (Natural Earth och GEBCO, public domain; ESA WorldCover 2021, CC BY 4.0) och samma märkning ("Relief i dag", "Skog i dag (2021)").
- Verktyget `tools/terrang.py --registrera` skriver raderna så att nästa omgång är ett kommando.
- Skivor för ett stort land tas upp igen om det får platser med platsens karta (till exempel fler delstater i Brasilien eller Indonesien i regionkortsbatcherna).
