# Förslag på nya kategorisymboler (#4362): väntar på DasKrokodils ja

Det här är **förslag**, inte byggda symboler. De ligger här och inte i `img/icons/`, och `CAT_ICON` i `js/model.js` är oförändrad. Inget i appen läser den här mappen.
Nya symboler ändrar kategoriernas utseende och byggs in först när DasKrokodil har sagt ja i issuet eller pull requesten (steg 2 i #4362,
[beslutet](../../beslut/2026-12-22-teckenforklaring-4362.md)).

Stilen är som `img/icons/ship.svg`: 24-ruta, linje 1,6, rundade ändar och hörn, ingen fyllning, linjefärgen `#ecdfc2`.

| Kategori | Fil | Motiv | Symbolen i dag |
|---|---|---|---|
| Natur och djur | `natur.svg` | ett blad med nerv och skaft | saknas |
| Människans ursprung | `manniskan.svg` | ett fotavtryck med fyra tår | saknas |
| Sport | `sport.svg` | en pokal | saknas |
| Ekonomi och handel | `ekonomi.svg` | en balansvåg | `ship` (samma som Upptäcktsresor) |
| Hälsa och epidemier | `halsa.svg` | ett hjärta med en puls | saknas |
| Katastrofer | `katastrofer.svg` | en låga | saknas |

Avvikelser från förslagen i rapporten (fynd I-09): pokal i stället för lövkrans (sport), eftersom en lövkrans blir en ring som inte skiljer sig från medaljens ring vid 11 px,
ett hjärta med puls i stället för ett kors (hälsa), eftersom ett plus redan är formen för Upptäcktsresor (`CAT_SHAPE`), och en låga i stället för ett sprucket berg (katastrofer),
eftersom Klimat redan har ett berg. Ekonomi är en balansvåg i stället för mynt, eftersom en mynthög ser ut som en databas.

## Provbilden

Provbilden `issue-4362/provbild-kategorisymboler.webp` ligger på grenen `skarmbilder`. Alla 14 kategorier visas vid 11, 16 och 24 px på kartans hav, på medaljens botten och på pergament
(med mörk linje, eftersom pergamentfärgad linje inte syns på pergament). I dag används symbolerna vid 11 px i medaljen (`.hm`, `img/icons/` med `width="11"`).

Provbilden är gjord med två bildpunkter per px (som en telefon). Vid 11 px skiljer sig förslagen åt på siluetten, men inte alla lika tydligt:

- **Pokalen (sport) och balansvågen (ekonomi)** är de som ligger närmast varandra: båda är smala, symmetriska och har en fot. Pokalen är en skål med två öron, vågen en tvärbalk med två skålar. De går att skilja, men bara knappt vid 11 px, och sämre på en skärm med en bildpunkt per px. Kategorierna ligger inte bredvid varandra i listan, men de kan hamna i samma klunga. Om DasKrokodil vill ha mer luft: byt ekonomi till en mynthög (ser ut som en databas) eller sport till en lövkrans (blir en ring).
- **Hjärtat med puls (hälsa):** pulsen syns inte vid 11 px, så det blir ett hjärta. Det räcker som symbol, men pulsen är bara dekor.
- **Fotavtrycket (människans ursprung):** vid 11 px en liten oval med fyra prickar över; tårna är nära att smälta ihop. Det känns igen som ett avtryck från 16 px.
- **Bladet (natur) och lågan (katastrofer)** är båda droppformade, men bladet ligger på snedden och lågan står upprätt med en skåra, så de skiljer sig också vid 11 px.
- De symboler som redan finns har samma svaghet vid 11 px (korsade svärd, berget med stad), så det är ingen ny risk.
