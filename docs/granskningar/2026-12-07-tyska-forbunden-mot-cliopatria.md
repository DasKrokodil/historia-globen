# Rhenförbundet, Tyska förbundet och Preussen mot Cliopatria (#2976)

**Datum:** 2026-12-07. **Av:** Claude Code (DasKrokodil), Opus. Del av #2966 (geografens fynd före v6.7.0, [underlag](underlag/2026-12-06-geograf.md)). Mätt mot Cliopatria v0.2.1 (`cliopatria_polities_only_v021.geojson`, sha256 `fc6f0d1e…8fc0a`, [Zenodo](https://zenodo.org/records/23128623), CC BY 4.0) med shapely 2.2.

## Rotorsaken
Cliopatrias polygoner för **Rhenförbundet 1809–1814** och **Tyska förbundet 1815–1867** är i praktiken **Preussens territorium**:

| Mått | Resultat |
|---|---|
| Rhenförbundet 1811 (170 588 km²) mot Preussens gräns 1806 | 99,7 procent ligger inom Preussens gräns 1806 (restgränsen Preussen efter Tilsit); Berlin, Königsberg, Breslau, Stettin och Tilsit ligger i den; Posen och Köln inte |
| Tyska förbundet 1830 (281 685 km²) | Berlin, Königsberg, Posen, Danzig, Breslau, Stettin, Köln, Münster, Thorn och Magdeburg ligger i den; München, Dresden, Stuttgart, Frankfurt, Hannover och Kassel inte (de har egna poster) |
| Kungariket Preussen i Cliopatria 1807–1862 | Bara småposter (87–1 787 km²); Preussen ritas i stället under förbundens namn |

Wikipedia (öppnade 2026-12-07): Preussen var inte medlem i Rhenförbundet (en.wikipedia, Confederation of the Rhine: Napoleon var överherre över hela Tyskland utom Österrike, Preussen, danska Holstein och svenska Pommern). Tyska förbundet omfattade inte Östpreussen och delar av Västpreussen och Posen (fotnoten i inledningen), som "admitted 11 April 1848 … removed 30 May 1851"; Hamburg var medlem (en.wikipedia, German Confederation och North German Confederation).

Geografens fynd stämmer alltså, men orsaken är inte vår sammanslagning utan källan. Hamburg 1815–1819 ligger inte heller i Cliopatrias polygon; fyndets "Hamburg finns 1815–19" stämmer bara för den förenklade ytan.

Siffran 99,7 procent visar bara att polygonen ligger inom Preussens gräns 1806 (som också rymmer det som gick förlorat 1807). Att den motsvarar Preussen efter Tilsit är **vår bedömning**: Berlin, Königsberg, Breslau, Stettin och Tilsit ligger i den, Posen och Köln inte, och Wikipedia (Kingdom of Prussia) säger att Preussen förlorade ungefär hälften av sitt område.

## Åtgärd i `tools/riken.py`
Inga polygoner ritas för hand; allt är Cliopatrias egna gränser:

1. **Rhenförbundet 1809–1813** byggs av 21 medlemsstater som har egna poster i Cliopatria (`RHENFORBUNDET_MEDLEMMAR`: Bayern, Württemberg, Baden, Berg, Hessen, Nassau, Würzburg, Regensburg, Westfalen, Sachsen, Mecklenburg, Anhalt, Sachsen-Altenburg, Sachsen-Weimar-Eisenach, Reuss-Gera, Lippe, Waldeck, Hohenzollern-Sigmaringen, Lübeck, Liechtenstein, Oldenburg). Cliopatrias egen Rhenförbundspolygon ritas inte som förbund. 1814 ritas inget förbund (Wikipedia: upplöst 1813).
2. **Preussen** får Cliopatrias Rhenförbundspolygon 1809–1813 (alltså Preussen efter Tilsit) och 1815–1847 och 1852–1867 den del av Tyska förbundets polygon som ligger i Östpreussen, Västpreussen och Posen.
3. **Tyska förbundet** klipps med Cliopatrias egna provinsgränser (nya alternativen `minusAt` och `addAt`, funktionerna `fixed_area`, `minus_fixed`, `add_fixed`): Östpreussen = Hertigdömet Preussens gräns 1612; Västpreussen = Preussens gräns 1772 minus 1771 (första delningen); Posen = Preussens gräns 1793 minus 1791 (andra delningen). Under 1848–1851 klipps inget. Rester under 1 000 km² vid snittet (Masuren, där två Cliopatria-gränser inte är ritade lika) tas bort.
4. **Hamburg** (egen post, medlem) läggs till Tyska förbundet 1815–1867 och Nordtyska förbundet 1868–1870 (`join`). Gruppen förenklas med 0,1 grad i stället för 0,2, annars föll Hamburgs Rådhus utanför 1864–1865.

## Före och efter (areaKm2, Cliopatrias yta; verktygets summa för sammansatta delar)
| Rike och period | Före | Efter |
|---|---:|---:|
| Rhenförbundet 1809–1813 | 170 588 | 1809–1810: 275 019; 1811–1813: 254 399 (medlemsstaterna) |
| Rhenförbundet 1814 | 258 129 | ritas inte |
| Tyska förbundet 1815–1819 | 342 855 | 244 256 |
| Tyska förbundet 1820–1847 | 281 659 | 183 914 |
| Tyska förbundet 1848–1851 | 282 060 (perioden 1846–1852) | 283 518 (provinserna med, + Hamburg) |
| Tyska förbundet 1852–1863 | 281 659 (perioden 1820–1862) | 184 292 |
| Tyska förbundet 1864–1865 | 295 634 | 197 765 |
| Tyska förbundet 1866–1867 | 446 906 | 348 507 |
| Nordtyska förbundet 1868–1870 | 365 059 / 449 072 | 366 495 / 450 508 (Hamburg) |
| Kungariket Preussen 1809–1813 | saknas | 169 893 |
| Kungariket Preussen 1815–1847, 1852–1867 | 594–1 067 (småposter) | 98 460 / 97 868 |

Prov (punkt i polygon i de byggda filerna, `tests/riken-kontrollpunkter-test.py`): Berlin och Königsberg ligger i Preussen och inte i Rhenförbundet 1810 och 1813; Königsberg, Posen och Danzig ligger i Preussen och inte i Tyska förbundet 1815–1847 och 1852–1867, men i Tyska förbundet 1849; Hamburg ligger i förbundet 1815–1867 och 1869–1870; Stettin och Berlin ligger kvar. Kontrolldatan: Poznań Q268, Hamburg Q1055 och Gdańsk Q1792 (Wikidata, öppnade 2026-12-07).

## Kontroll av yta mot en andra källa
Provinsernas yta efter snitten är 97 868 km² (Cliopatrias grova gränser, förenklade). Inga provinsytor ur en andra källa har jämförts här: fältet `review` på rikena står kvar som `source-checked` (Cliopatria, en källa).

## Kvarstår och öppna frågor
- **Lübeck i Rhenförbundet:** Wikipedias löptext nämner Hamburg, Lübeck och Bremen som medlemmar 1808, men medlemstabellen har inga hansastäder (Wikipedia motsäger sig själv). Lübeck ingår i listan (stöds av löptexten); Hamburg och Bremen ritas inte i förbundet.
- **Posen 1848–1851:** Wikipedia anger "much of Posen" (Poland-posten) och "parts" (fotnoten); kartan visar hela provinsen de åren.
- **Berlin 1814** har ingen stat: Cliopatrias polygon 1814 (258 129 km², märkt Rhenförbundet) ligger till 91 procent inom Preussens gräns 1806 men innehåller 87 535 km² utanför 1809–1813-ytan (bland annat Köln och Danzig), och är inte jämförd med en källa. Den ritas inte.
- **Wikipedia: bara delar av Västpreussen och Posen stod utanför förbundet.** Cliopatria har inga provinsgränser, så hela provinserna klipps bort. Redovisat öppet i faktarutan (uncertainBorder).
- **Medlemsstater som saknas:** Cliopatria har inga poster för till exempel Arenberg och Frankfurt (Rhenförbundet), och Bayern, Sachsen, Hannover med flera 1815–1867 visas inte som förbundet. Redovisat i faktarutan.
- **Cliopatria-fynd att rapportera uppströms:** Rhenförbundets och Tyska förbundets polygoner är Preussens. Inget issue skapat hos Seshat.
- **Kuriska sjön:** etiketten är redan rättad i v6.7.0 (`tools/ortnamn.py`, `NAME_OVERRIDES`): en "Curonian Lagoon", es "Laguna de Curlandia", fr "Lagune de Courlande", sv "Kuriska sjön", de "Kurisches Haff". Kontrollerad igen 2026-12-07 mot språklänkarna i en.wikipedia, Curonian Lagoon. "Kaliningrad" står kvar bara som stadens etikett.
- **Habsburg–Frankrike (#2850, #1765):** ingen ändring här; Tyska förbunden delar ingen gräns med dem i datan.

## Geografens granskning (2026-12-07) och vad som lämnas till DasKrokodil
Stadsprovet (19 städer, koordinater ur Wikidata) visar att ingen stad i Östpreussen, Västpreussen eller Posen ligger i fel rike, och att inga remsor finns kvar i Masuren, Ermland eller Memelland. Berlin ligger i Preussen 1810 och 1813 och i förbundet 1815–1867.

Fynd som **inte** åtgärdas här och som kräver beslut (designfrågor, ändrar vad förbunden föreställer):
1. **Preussen 1814 saknas** (Berlin utan stat). Cliopatrias polygon 1814 är inte jämförd med en källa.
2. **Tyska förbundet 1815–1867 är i praktiken Preussens kärnland** (Berlin, Breslau, Stettin, Köln ritas som förbundet, de östra provinserna som Preussen). Alternativ: ge Preussen hela gränsen och låt förbundet vara medlemmarnas union. Redovisat i faktarutan.
3. **Medlemsstater som saknas som egna ytor 1815–1870:** Braunschweig, Anhalt, Lippe, Schwarzburg-Sondershausen, Sachsen-Weimar-Eisenach (och därmed Erfurt, som i Cliopatria hör till Sachsen-Weimar-Eisenach) och ett område vid 8,5° Ö 50,5° N 1866–1870. De finns i Cliopatria och kan läggas till som egna riken i en senare omgång.
4. **Små överlapp och glipor av förenklingen:** 2 285 km² mellan Rhenförbundet och Preussen 1809–1813 och 625 km² (glipor 33–120 km²) mellan förbundet och Preussen 1815–1867, och en havsremsa på 357 km² i Preussen (Cliopatrias kust). Bestående befintliga överlapp: Hamburg i Brittiska imperiet 1820–1830 och Posen, Thorn och Gnesen i Ryska imperiet 1815–1820.
