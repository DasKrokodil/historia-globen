# Stater utan känd gräns: rättningar efter UX-granskningen (2026-12-19, #2982)

**Beslutat: DasKrokodil 2026-12-07 ("ok till rekommendationen" i #2982); rekommendationen följdes.** Utförd i nattkörningen (#3805). Formatet (`capitalPoint`, beslut [2026-12-05](2026-12-05-capitalpoint-2930.md) och [2026-12-07](2026-12-07-capitalpoint-pilot-2931.md)) är oförändrat; inga nya texter, så inga nya översättningar.

## Gjort

| Fynd i #2982 | Rättning |
|---|---|
| Kortet täcker romben på 400 px, kartan centrerar inte om | `FlatMap.revealAbove` (js/ui/flatmap.js): när en stat öppnas i Platt karta på smal skärm flyttas kartan så att romben ligger mitt i den fria ytan ovanför arket och inte under zoomknapparna. Ryms hela världen i höjd går kartan inte att flytta uppåt; då zoomas den in i steg om 1,25 kring romben (högst fyra steg) tills den kan flyttas. Globen gjorde redan så med arkets lyft. |
| Hovertipset säger bara "Tryck på ett rike" | Över en romb står statens namn och årtal ("Kungariket Kaffa · cirka 1390–1897"), som titeln på globen, varje gång. Den vanliga tipsraden visas som förut en gång. |
| Valmenyns rubrik "Välj ett rike" | Redan rättad: rubriken är "Välj en stat eller ett område" på alla fem språk (`empire.areaChoose`). Raden för en stat får nu romb som tecken och statens årtal efter namnet. |
| Tätt liggande romber (Dahomey och Benin, cirka 14 px isär): varje tryck ger valmenyn | `decisiveCapitalPoints` (js/capital-point.js): är trycket närmare den närmaste rombens mitt än halva avståndet mellan de två rombernas mitt väljs den ensam. Vid sidan av linjen mellan dem, där man inte kan avgöra vilken som menades, visas valmenyn som förut. |
| "Jolof" hamnar under 3D-markören vid globens kant | Namnet står minst en halv 3D-markör (16 px plus 4 px luft) från rombens mitt på globen (js/layers/areas.js, `markGap`). Platt karta oförändrad. |
| Teckenförklaringen: färgen två gånger (fyrkant och romb) | Raderna för stater har bara romben. |
| Teckenförklaringen: 10,5–11 px text | På smal skärm är rubrikerna och raderna i rikesförklaringen 12 px (regeln "Text på minst 12 px" i css/style.css). |
| Sök och följ visar fyrkantig swatch i stället för romb | Staterna får romben som tecken i listan (`rhombus` på posten i js/focus/empire.js). |

Prov: `tests/capital-point.test.mjs` (`decisiveCapitalPoints`) och webbläsarkontrollen "Stater utan känd gräns i Platt karta" (400 px: närmaste romb väljs direkt, Kaffas romb ligger ovanför kortet och inte under knapparna, tipset har namn och årtal).

## Godtaget och dokumenterat (ingen kodändring)

- **Ingen tangentbordsväg till rombens träffyta i Platt karta.** Det är samma mönster som för alla rikesmedaljer i Platt karta: träffytan är en yta på kartan, inte en knapp, och Enter på kartan öppnar bara platser (#1161). Rikesmedaljerna i Platt karta är också ytor utan knappar och har samma brist. Tangentbordsvägarna till en stat är raden i teckenförklaringen (har `tabindex="0"` och öppnar faktarutan), Sök och följ och Samtidigt. Synliga knappar över kartan är en ändring av hur alla rikesmedaljer nås och avgörs för dem tillsammans, inte här.
- **Dahomeys knapp döljs på globen i 400 px när Benin ligger intill.** Det är konfliktregeln i `EmpireMarkers.frame` (#1584, två markörer närmare än 80 % av storleken lämnar plats åt en): två 32 px stora markörer 14 px isär täcker varandra. Dahomey nås med inzoomning, Sök och följ eller teckenförklaringen.
- **Fokus stannar på romben efter Enter (globen).** Knappen över romben är samma slags knapp som rikesmedaljernas (`gempire`), och klicket (`onPick`) flyttar inte fokus för någon av dem; Enter öppnar kortet och markören står kvar i tabbordningen.
- **Kortets stängknapp "30 × 30 px".** Redan åtgärdat av #3495: i smal skärm är knappen 44 × 44 px med en 7 px genomskinlig kant, och den synliga cirkeln är 30 px.

## Hittat, inte rättat här

I Platt karta har ett landskort företräde framför romben (`app.places.tap` kommer före `pickEmpireArea` i `flatMap.onMapClick`): vid inzoomning öppnar ett tryck vid Benins romb kortet "Nigeria", och hovertipset visas inte över romben där ett land ligger under. Det är ett eget beteende (klickprioriteten i #2574 och #1161), skilt från fynden i #2982, och rättas i ett eget issue ([#4129](https://github.com/DasKrokodil/historia-globen/issues/4129)).
