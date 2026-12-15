# Förstudie: klimatzoner (#55)

**Datum:** 2026-12-15. **Issue:** [#55](https://github.com/DasKrokodil/historia-globen/issues/55), **parkerat** sedan [DasKrokodils beslut 2026-12-02](https://github.com/DasKrokodil/historia-globen/issues/55#issuecomment-7338436617) (flyttat till "Senare"; om det tas upp igen gäller expertutfallet: fem huvudgrupper, märkt med period, inte i huvudflödet, inte ihop med riken och religion). Studerad tillsammans med skogens historia ([#3667](https://github.com/DasKrokodil/historia-globen/issues/3667), [förstudien](2026-12-15-skogens-historia-3667.md)), eftersom hämtningen är gemensam. **Modellnivå:** Opus. **Inget är ändrat i appen eller i `data/`, och #55 är fortfarande parkerat:** den här rapporten ger underlaget om du vill ta upp det igen.

> **Beslut 2026-12-15:** DasKrokodil: "gör som rekommenderat" ([beslutsfilen](../beslut/2026-12-15-skog-forr-och-klimatzoner.md)). #55 tas upp igen som ett lager med fyra perioder 1901–2020 i fem huvudgrupper; licensen CC BY 4.0 med "Källorna skiljer sig"; en text, ingen spärr, mot riken och religion; BIOME 6000 först som förstudie. Underissues #3800, #3801, #3802, #3803.

## Sammanfattning

- **Källan finns och är fri:** Köppen–Geiger-kartorna av Beck m.fl. (2023), version 2 på figshare, **CC BY 4.0** enligt arkivposten (DataCite) och artikeln. Kartor för **1901–1930, 1931–1960, 1961–1990 och 1991–2020** (och scenarier till 2099, som inte är historia). En karta i 0,1° är 217 kB, i 0,5° 22 kB.
- **Nytt sedan förra kontrollen:** projektets egen sida (gloh2o.org/koppen) skriver "CC BY 4.0" och att kartorna får användas även kommersiellt, men **länken går till CC BY-NC 4.0**. Arkivposten och artikeln säger CC BY 4.0, så användningen är tillåten, men källorna skiljer sig och ska anges öppet. Dessutom visar figshares API i dag ingen licens alls (fältet är tomt för alla poster jag provade, också 2018-versionen), så licensen är läst i DataCite i stället.
- **Ingen annan källa är bättre:** Kottek/Rubel (Wien) anger ingen licens och kan inte användas; KGClim (CC BY 4.0) har bara 1979–2013 och är 16,6 GB.
- **Klimat i förfluten tid:** inget fritt Köppen-lager före 1901 hittades. CHELSA-TraCE21k (temperatur och nederbörd i 100-årssteg i 21 000 år) har två olika licenser angivna (CC BY-SA 4.0 i fältet, CC BY 2.0 i texten), och zonerna skulle vi få räkna fram själva. Det som går är **BIOME 6000**: vegetationszoner ur pollen på cirka 1 800 platser för 6 000 år sedan och 300 för 21 000 år sedan (CC BY 4.0), alltså en indirekt bild av klimatet, märkt så.
- **Bedömning:** om #55 tas upp, bygg det som ett **bildlager på globen** med fyra skivor (1901–2020, en per 30-årsperiod) i fem huvudgrupper, avslaget från början. Före 1901 visar lagret ingenting och säger det. Inte i platsens karta, och inte som kartbotten.
- **Hämtningen är redan med** i samma kommando som skogen:

```bash
python3 tools/hamta_lokalt.py --namn naturdata-1 --naturdata --push
```

## 1. Källorna

Allt läst 2026-12-15 från den här sessionen. Licenserna återges med egna ord.

### Beck m.fl. 2023, version 2 (figshare 21789074): rekommenderad

| | |
|---|---|
| Sidor | [figshare-posten](https://doi.org/10.6084/m9.figshare.21789074.v2) (API: `api.figshare.com/v2/articles/21789074`), [DataCite-posten](https://api.datacite.org/dois/10.6084/m9.figshare.21789074.v2), artikeln Beck m.fl. 2023, *Scientific Data* 10:724, [doi:10.1038/s41597-023-02549-6](https://doi.org/10.1038/s41597-023-02549-6) (läst i [PMC10593765](https://pmc.ncbi.nlm.nih.gov/articles/PMC10593765/); nature.com krävde inloggning), [gloh2o.org/koppen](https://www.gloh2o.org/koppen/) |
| Utgivare | Hylke Beck m.fl.; figshare (version 1 2024-03-15, version 2 2026-01-14) |
| Licens | **CC BY 4.0** enligt DataCite (`cc-by-4.0`, både version 2 och posten utan version) och enligt artikeln (Europe PMC: "cc by"; artikeln: "licensed under a Creative Commons Attribution 4.0 International License"). **Källorna skiljer sig:** gloh2o.org/koppen skriver "Freely use, adapt, and share these maps under CC BY 4.0" och "for both commercial and non-commercial purposes", men länken på orden "CC BY 4.0" i sidans källkod går till `creativecommons.org/licenses/by-nc/4.0/`. figshares API har i dag tomt licensfält (även för 2018-versionen, som enligt DataCite är CC BY 4.0), så API:t duger inte längre som belägg. Artikeln anger ingen egen licens för datafilerna, bara för artikeln; koden är GPL-3.0 |
| Vad den visar | 30 Köppen–Geiger-klasser (`legend.txt`, med Becks färger). Klasserna är **räknade ur klimatdata** (interpolerade mätningar av temperatur och nederbörd, enligt artikeln från bland annat WorldClim, CHELSA och CHPclim), alltså en beräkning, inte en observerad gräns |
| Perioder | Historiska: 1901–1930, 1931–1960, 1961–1990, 1991–2020. Scenarier: 2041–2070 och 2071–2099 för sju SSP-scenarier (hämtas inte) |
| Upplösning | Filerna finns i cirka 0,0083° (1 km), 0,1°, 0,5° och 1,0° |
| Format, storlek | GeoTIFF i `koppen_geiger_tif.zip` (130 618 411 byte). Ur arkivets innehållsförteckning (läst med delhämtning): 0,1° = cirka 217 kB per period, 0,5° = cirka 22 kB. Filen 1991–2020 i 0,1° är 3600 × 1800 bildpunkter, LZW-komprimerad, med palett. Konfidenskartorna ligger i `koppen_geiger_nc.zip` (755 MB, NetCDF) och hämtas inte |
| Osäkerhet (artikeln) | Klassningens träffsäkerhet 79,2–86,4 %. Lägre säkerhet nära gränserna mellan klasser. Antalet mätstationer var minst i den tidigaste perioden (3 783 för 1901–1930), och osäkerheten i underlaget är då större; säkerhetsmåtten kan vara överskattade i början av 1900-talet. Regioner med få stationer är underrepresenterade |

### Andra källor

| Källa | Sida | Licens | Period | Upplösning, storlek | Bedömning |
|---|---|---|---|---|---|
| Beck m.fl. 2018, version 2 (figshare 6396959) | [DataCite](https://api.datacite.org/dois/10.6084/m9.figshare.6396959.v2) | CC BY 4.0 (DataCite) | 1980–2016 och 2071–2100 (RCP8.5) | 1 km–0,5°; zip 71 MB | Ersatt av 2023 års version, som har fler perioder |
| KGClim (Cui m.fl.) | [Zenodo 5347837](https://doi.org/10.5281/zenodo.5347837) (Zenodos API) | CC BY 4.0 | 1979–2013 (framtid i egen post) | 1 km; **16,6 GB** | Inget som Beck saknar; för stor |
| Kottek, Rubel m.fl. (Wien) | [koeppen-geiger.vu-wien.ac.at/present.htm](https://koeppen-geiger.vu-wien.ac.at/present.htm) | **Ingen licens angiven** (bara "© 2023") | 1951–2000 (0,5°), 1986–2010 (5′) | ASCII, rasterfil | **Kan inte användas** (oklara villkor) |

## 2. Klimat i förfluten tid (separat)

Inga av källorna ovan går före 1901. Två fria källor ger något om tiden före, och de mäter olika saker:

| Källa | Sida | Licens | Vad | Tid | Format, storlek | Bedömning |
|---|---|---|---|---|---|---|
| **BIOME 6000** (Harrison 2017) | [Readings post](https://researchdata.reading.ac.uk/99/), [DataCite 10.17864/1947.99](https://doi.org/10.17864/1947.99) | **CC BY 4.0** (sidan och DataCite) | Vegetationstyp (biom) rekonstruerad ur pollen på **enskilda platser**, i en gemensam klassning och i åtta "megabiom" (till exempel tempererad skog, boreal skog, gräsmark och torr buskmark, öken) | 6 000 år sedan (1 819 platser), 21 000 år sedan (291 platser) och nutid (9 117) | CSV, 2,1 MB; krympt till 6 och 21 ka 156 kB | **Användbar**, men som vegetation, inte klimat, och som punkter |
| CHELSA-TraCE21k (Karger m.fl.) | [EnviDat](https://doi.org/10.16904/envidat.211) (EnviDats API) | **Källorna skiljer sig:** fältet säger CC BY-SA 4.0, beskrivningen "Creative Commons Attribution 2.0 Generic (CC BY 2.0)". CC BY-SA finns inte bland de tillåtna licenserna för data | Månadsmedel för temperatur och nederbörd, nedskalade ur en klimatmodell | 21 000 år, steg om 100 år | 30″ (cirka 1 km), mycket stort | **Inte nu:** licensen är oklar, och zonerna måste räknas fram av oss, alltså en egen modell ovanpå en modell |

Ur BIOME 6000 (räknat ur den hämtade filen): för 6 000 år sedan är de vanligaste megabiomen tempererad skog (876 platser), boreal skog (264), gräsmark och torr buskmark (202), varmtempererad skog (152), tundra (146), tropisk skog (79), savann och torr skog (64) och öken (36). Platserna ligger tätt i Europa och Nordamerika och glest i övriga världen.

Platsnamnen i Readings fil är kodade i Mac Roman ("Åkerhultagöl" står som byte 0x81 och 0x9A); verktyget avkodar dem rätt.

**Märkning om den används:** "Vegetation för 6 000 år sedan enligt pollen, inte klimatet och inte en karta. Varje punkt är en plats där pollen har analyserats." Grön Sahara, skog längre norrut och liknande skulle synas som punkter, men bara där det finns fynd.

## 3. Passar zonerna i lagersystemet?

Lagersystemet har fem lagertyper (punkt, linje, område, bildlager, tur) som anmäls i `js/layers/registry.js`, och bildlagren beskrivs i `data/bildlager.json` (`docs/datamodell.md`).

**Som bildlager (`kind: "lager"`), rekommenderat.** Zonerna är ett raster i samma ekvirektangulära projektion (WGS 84) som canvasen, och 0,1° (3600 × 1800) räcker gott på globen. Fyra skivor, en per 30-årsperiod, med `from` och `to` lika med periodens år: då *följer* lagret tidsreglaget 1901–2020, och före 1901 finns ingen skiva, så ingenting ritas (som för Nattljus före 2016). Teckenförklaringen säger då "Klimatzonerna finns från 1901". Ingen ny lagertyp, ingen arkitekturändring; samma mönster som "Odlad mark". En fast skiva (`fixed`, som Ortelius-kartan) behövs inte, eftersom perioderna finns.

**Som områdeslager: nej.** Zonerna skulle behöva göras om till polygoner (vektorisering), vilket ger stora filer och nya kanter som inte finns i källan.

**Platsens karta (regionvyn): nej.** Där visas inte världslagren ("Bara platsens gräns och händelser visas här", `regionView.note`; `js/controllers/region.js` ritar lagerbilden utan världslagren). Som kartbotten (`kind: "grund"`) skulle zonerna ersätta relief och skog, som säger mer om en plats. 0,1° (cirka 11 km) är dessutom grovt för en enskild plats.

**Expertgranskningens villkor (2026-12-02) går att uppfylla:** fem huvudgrupper (A tropiskt, B torrt, C tempererat, D kallt, E polärt, direkt ur första bokstaven i `legend.txt`), avslaget från början, inte i huvudflödet. "Inte ihop med riken och religion" kräver en regel i Lager som inte finns i dag (en kodändring); alternativet är en text i teckenförklaringen. Det är ett beslut.

## 4. Mekanik och märkning (om #55 tas upp)

- **Namn i Lager:** "Klimatzoner (1901–2020)".
- **Märke, alltid synligt:** "Klimatet under perioden 1961–1990, räknat ur mätningar" (perioden följer skivan).
- **`caveat`:** "Köppen–Geiger-zoner räknade ur temperatur och nederbörd för perioden (Beck m.fl. 2023). Zonerna är förenklade till fem huvudgrupper. Gränserna är osäkrast där zoner möts och i perioden 1901–1930, då det fanns färre mätstationer. Före 1901 finns inga sådana kartor, och klimatet var inte detsamma då."
- **Kreditering (CC BY):** "Beck, H. E. m.fl. (2023), High-resolution (1 km) Köppen-Geiger maps for 1901–2099, Scientific Data 10:724, figshare 10.6084/m9.figshare.21789074.v2, CC BY 4.0. Bearbetad av Historia-globen: fem huvudgrupper." I `data/sources.json` också anteckningen "Källorna skiljer sig: projektets webbsida länkar till CC BY-NC 4.0".
- **Färger:** fem färger med tydlig skillnad i ljushet, gärna mönster, text bredvid varje färg (UI/UX-granskningen 2026-12-02).

## 5. Föreslagen nedbrytning i underissues

Skapas bara om du tar upp #55 igen. Dubblettsökning 2026-12-15 (klimatzon, Köppen, klimat förr, biom, vegetation, pollen): bara #55 träffar.

| # | Titel | Avgränsning | Etikett | Storlek | Nivå |
|---|---|---|---|---|---|
| K1 | Klimatzoner: läs in klimatfilerna och lägg källposten (#55) | Läsa in `klimat/` från `inkommande/naturdata-1`, jämföra sha256 och licens, källposten `beck-2023-koppen` med "Källorna skiljer sig", README:ns licensavsnitt. Ingen bild | `redo` efter ditt ja | Liten | Opus (licens) |
| K2 | Klimatzoner: verktyg som gör fem huvudgrupper per period (#55) | `tools/klimatzoner.py`: läs GeoTIFF (LZW och palett; med standardbiblioteket eller Pillow, som redan används av verktygen), slå ihop 30 klasser till fem, en bild per period i `images/lager/`, prov som kontrollerar klassbytet mot `legend.txt` | `redo` efter K1 | Medel | Sonnet high |
| K3 | Klimatzoner: bildlager på globen (#55) | Rad i `data/bildlager.json` (fyra skivor 1901–2020), färger och mönster, märket och `caveat` på fem språk, beslutsfil, webbläsartest, skärmbild i 400 px. Inte i platsens karta | `beslut-krävs` (nytt lager, utseende, regeln mot riken och religion) | Medel | Sonnet high |
| K4 | Vegetation för 6 000 år sedan ur pollen (BIOME 6000) | Källpost och ett sätt att visa cirka 1 800 punkter för 6 ka (och 291 för 21 ka) med megabiom. Kräver ett beslut om datamodell (punkterna är inte händelser) | `beslut-krävs` (ny data, ny visning) | Medel–stor | Opus (datamodell) |

## 6. Öppna frågor till DasKrokodil

1. **Ta upp #55 igen, eller låt det vara parkerat?** Det nya är att lagret kan följa tidslinjen 1901–2020 (fyra perioder) i stället för att vara en enda nutidsbild, vilket svarar på lärarens invändning att ett nutidslager ger missförståndet "klimatet var likadant då". Mitt förslag: ta upp det som K1–K3 med fem huvudgrupper, avslaget från början.
2. **Licensen:** räcker arkivposten och artikeln (CC BY 4.0), med webbsidans felaktiga länk öppet angiven? Mitt förslag: ja; det är samma sätt som HYDE:s två licenser hanterades.
3. **Ihop med riken och religion:** en spärr i Lager (kodändring) eller bara en text? Mitt förslag: en text först.
4. **BIOME 6000 (K4):** intressant för "6 000 år sedan" och för skogens historia, men kräver beslut om hur punkter som inte är händelser ska visas. Vill du ha en egen förstudie för det?

## Källor (alla öppnade 2026-12-15)

- figshare 21789074 (API och fillista): https://api.figshare.com/v2/articles/21789074 och `/versions/1`, `/versions/2`
- DataCite: https://api.datacite.org/dois/10.6084/m9.figshare.21789074.v2, https://api.datacite.org/dois/10.6084/m9.figshare.21789074, https://api.datacite.org/dois/10.6084/m9.figshare.6396959.v2, https://api.datacite.org/dois/10.17864/1947.99
- Arkivets innehållsförteckning, `legend.txt` och `1991_2020/koppen_geiger_0p1.tif`: https://ndownloader.figshare.com/files/61012822 (delhämtning)
- Artikeln: https://pmc.ncbi.nlm.nih.gov/articles/PMC10593765/ och Europe PMC:s metadata (licens "cc by")
- GloH2O: https://www.gloh2o.org/koppen/ (sidans källkod: länken till CC BY-NC 4.0)
- Wien: https://koeppen-geiger.vu-wien.ac.at/present.htm
- KGClim: https://zenodo.org/api/records?q=… (post 5347837 och 4542076)
- CHELSA-TraCE21k: https://www.envidat.ch/api/action/package_search?q=CHELSA%20TraCE21k
- BIOME 6000: https://researchdata.reading.ac.uk/99/ och filen `BIOME 6000 DB classified plotfile_v1.csv`
- Koden: `js/controllers/region.js`, `data/ui/sv.json` (`regionView.note`), `docs/datamodell.md` (bildlager, `bounds`, `fixed`)

---
_Förstudie av Claude Code. Inget i appen eller i `data/` är ändrat; #55 är fortfarande parkerat._
