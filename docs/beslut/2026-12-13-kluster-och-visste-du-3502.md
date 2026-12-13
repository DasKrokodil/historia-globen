# Klusterknappar med 44 px träffyta och text i Visste du?-kortets halva läge (#3502)

**Datum:** 2026-12-13. Del av #3489 (gnällpasset) och #3460 (UX-genomgången). Steg 1 var mätningen (`docs/ux-review/2026-12-12-tathet-matning-3502.md`). DasKrokodil beslutade 2026-12-13 att inte göra prov med människor och bara bygga det mätningen visar som en brist och som är riskfritt.

## Vad som gjordes

1. **Klusterknapparna (ringarna med siffran) har träffyta på minst 44 px på pekenheter.** Den osynliga ytan (`.gcluster::before`, #3408) var avsedd att vara 44 px men var bara 38 px: `inset` räknas från kantens insida och ringen är 3 px, så ett tryck 20 px från mitten träffade globen i stället. `inset` är nu -12 px, vilket ger 46 × 46 px (22 px från mitten träffar åt alla fyra håll, mätt med `elementFromPoint`). Utseendet är oförändrat. Samma knappar används på globen och i Platt karta, så båda täcks. Med mus och bred skärm finns ingen yta alls (som förut). Klustrets beteende är oförändrat (globen zoomar ×1,8, Platt karta ×2).
2. **Närmaste mitt vinner.** Två klungors ytor kan skära varandra (klustringsradien är 30 px mellan mitterna, ytorna når 23 px). Webbläsaren ger då trycket till knappen som ligger överst i dokumentet. `clusterForTap` i `js/ui/clusters.js` flyttar trycket till klustret vars mitt ligger närmast tryckpunkten (både på globen, `js/controllers/labels.js`, och i Platt karta, `js/ui/flatmap.js`). Klick utan tryckpunkt (tangentbord, skärmläsare, klick från kod) flyttas aldrig.
3. **Visste du?-kortet i halvt läge på smal telefon visar nu text.** Två ändringar i `css/style.css`: (a) granskningsraden ("Källkontrollerad") får en egen rad ovanför länkarna under 440 px, så att Källor, Nästa och Visste du? ryms på en rad och den fasta knappraden blir 82 px i stället för 124 (länkarna är 44 px höga som förut, och mellanrummet mellan raderna är 6 px på pekskärm eftersom länkarna själva är 44 px); (b) halvt läge får 40 dvh i stället för 34 dvh, med golvet 262 px så länge det ryms under knapparna uppe. Ordningen i DOM, stängt och helt läge, Dölj (#3499, #3522), bildernas Läs mer och alla träffytor är oförändrade.

## Före och efter (Chromium, pekskärm)

| | Före | Efter |
|---|---|---|
| Klusterknapp, träff 22 px från mitten (390 × 664, år 1945) | 0 av 4 riktningar för de flesta, träff först vid 18 px | 4 av 4 riktningar |
| Textrader som syns i halvt läge, 390 × 664 | 0 | 2–3 |
| Textrader som syns i halvt läge, 360 × 740 | 0 | 2–3 |
| Fast knapprad i halvt läge | 124 px | 82 px |

Siffror från `tools/anvandartest/tathet.mjs` finns i pull requesten. Skriptet mäter nu också klustrens träffyta (`träffyta_kluster`).

## Prov

`tests/webblasare.mjs` har två nya kontroller (mobiljobbet, pekskärm): klusterknapparna träffas 22 px från mitten åt fyra håll på globen och i Platt karta på 390 × 664 och 360 × 740, och ett tryck nära grannens mitt går till grannen; och Visste du?-kortets halva läge visar minst en rad faktatext (alla fyra korten) med knappar på minst 44 px. Båda kontrollerna var röda utan ändringen. `tests/kluster-tryck.test.mjs` provar valet av närmaste mitt.

## Prov med människor och vad som släpptes

Inga prov med människor gjordes (DasKrokodils beslut). Släppt, som issuet angav: klustertryck som lista (designändring utan prov), nya etikettregler (0 överlapp mätt), kortets bildplacering (hypotesen vederlagd), årtalsrutan med f.Kr. under siffran (avsiktlig CSS). Kortets bildhöjd i halvt läge (52 px) ändrades inte. Safaris verktygsfält gör den synliga ytan lägre än i Chromium; golvet på 262 px och taket under knapparna uppe gör att kortet då krymper hellre än täcker knapparna, och minst en rad text är avsedd att synas även där, men det är inte mätt på en riktig iPhone.
