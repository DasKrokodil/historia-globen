# Förstudie: skogens historia, fri data för hur skogen såg ut förr (#3667)

**Datum:** 2026-12-15. **Issue:** [#3667](https://github.com/DasKrokodil/historia-globen/issues/3667), fortsättning på [#3022](https://github.com/DasKrokodil/historia-globen/issues/3022) och [beslutet 2026-12-14](../beslut/2026-12-14-skog-i-platsens-karta-3022.md). Studerad tillsammans med klimatzonerna ([#55](https://github.com/DasKrokodil/historia-globen/issues/55), [förstudien](2026-12-15-klimatzoner-55.md)), eftersom källorna och hämtningen överlappar. **Modellnivå:** Opus. **Inget är ändrat i appen eller i `data/`.**

> **Beslut 2026-12-15:** DasKrokodil: "gör som rekommenderat" ([beslutsfilen](../beslut/2026-12-15-skog-forr-och-klimatzoner.md)). Pollenskogen för Europa byggs med alla 25 fönster och randiga osäkra rutor; ingen global modellbild. Underissues #3796, #3797, #3798, #3799.

## Sammanfattning

- **Ingen av de fyra kandidaterna i issuet ger skog som en enda, fri världskarta över tid.** HYDE har ingen skog alls (bara odling, bete, befolkning och bebyggelse). KK10 har bara andelen mark i bruk. LUH2 har "skogsmark" från 850 e.Kr., men som en modellkategori, i en fil på 5,8 GB, och med licensen MIT i filhuvudet men ingen licens på sidan. PAGES LandCover6k är en arbetsgrupp (2014–2021), inte en datamängd.
- **Det bästa som finns är pollen.** PAGES-gruppens produkter är regionala kartor räknade ur pollen i sjöar och myrar: **LandClimII för Europa** (PANGAEA, **CC BY 4.0**) och **REVEALS för Nordamerika** (Dryad, **CC0**). De ger andelen träd i rutor om 1° (cirka 100 km) i **25 tidsfönster från 9751 f.Kr. till i dag**, med medelfel och kvalitet per ruta. Hela Europa-datan är 4 MB; krympt blir den 1,3 MB.
- **Rekommendation:** bygg "Skog förr (pollen)" för Europa först, som ett bildlager med en skiva per tidsfönster, märkt som rekonstruktion och inte karta. Nordamerika när filen har kommit hemifrån. Ingen global modellbild nu.
- **Hämtningen är klar att köra:** ett kommando hemifrån (nedan). I molnet gick allt utom Nordamerika (Dryad svarar 403).

```bash
python3 tools/hamta_lokalt.py --namn naturdata-1 --naturdata --push
```

## 1. Källorna, en i taget

Allt nedan är läst på sidorna 2026-12-15 från den här sessionen. Där en sida inte gick att nå står det. Licensen är återgiven med egna ord.

### HYDE 3.2.1 och 3.3 (Utrechts universitet, Klein Goldewijk m.fl.)

| | |
|---|---|
| Sidor | [HYDE 3.3 på Yoda](https://public.yoda.uu.nl/geo/UU01/AEZZIT.html) (DOI [10.24416/UU01-AEZZIT](https://doi.org/10.24416/UU01-AEZZIT)); HYDE 3.2.1 läst 2026-12-02 i [förstudien om odlad mark](../granskningar/2026-12-02-forstudie-hyde-odlingsmark.md) |
| Utgivare | Utrechts universitet (3.3, utgiven 2023-11-30, ändrad senast 2026-09-28); DANS (3.2.1) |
| Licens | 3.3: **CC BY 4.0** (står på sidan). 3.2.1: CC0 på DANS-posten och CC BY 3.0 i readme (källorna skiljer sig, redan känt) |
| Vad den har | Sidan räknar upp kategorierna: odlad mark (med bevattnad och regnbevattnad, ris för sig), betesmark (bete, omvandlad och icke omvandlad naturlig betesmark), befolkning och bebyggd yta. **Skog finns inte.** |
| Upplösning, tid, format | 5 bågminuter, 10 000 f.Kr.–2023, ESRI ASCII grid |
| Åtkomst | Filservern bakom "View contents" (`geo.public.data.uu.nl`) visade en robotkontroll (Anubis) för molnets anrop. En vanlig webbläsare hemifrån bör klara den, men det är inte provat |

**Bedömning:** HYDE ger var skogen *inte* kan ha stått (odlad mark och bete, som redan visas i lagret "Odlad mark"), men aldrig skogen själv. Att räkna skog som "allt som inte är odlat" vore en egen modell och falsk exakthet. Används inte för skog.

### KK10 (Kaplan m.fl. 2011)

| | |
|---|---|
| Sida | [PANGAEA 871369](https://doi.org/10.1594/PANGAEA.871369) ("The KK10 Anthropogenic Land Cover Change scenario for the preindustrial Holocene"), metadata läst som XML |
| Utgivare | PANGAEA; Kaplan och Krumhardt (2011), artikeln Kaplan m.fl., *The Holocene* 21(5):775–791 |
| Licens | **CC BY 3.0** (fältet License) |
| Vad den har | Enligt posten en enda variabel, `land_use`: "andelen av varje ruta om 5′ som används av människor". **Skog finns inte som variabel.** Metoden bygger enligt posten på Kaplan m.fl. 2009, *The prehistoric and preindustrial deforestation of Europe* |
| Upplösning, tid, format | 5 bågminuter, 8000 år före 1950 till 1850, ett steg per år (7 901 steg), NetCDF 4 |
| Storlek | Posten anger "17.3" utan enhet. Filen (`hs.pangaea.de/model/ALCC/KK10.nc`) svarade **503** och kunde inte mätas |

**Bedömning:** ett scenario, alltså en modell av markanvändning, inte skog. Att få fram skog kräver ytterligare en modell (vilken vegetation som skulle ha stått där). NetCDF 4 kan inte läsas med Pythons standardbibliotek. Används inte.

### LUH2 v2h (Land-Use Harmonization, Hurtt m.fl., University of Maryland)

| | |
|---|---|
| Sidor | [luh.umd.edu/data.shtml](https://luh.umd.edu/data.shtml), [README (PDF)](https://luh.umd.edu/LUH2/LUH2_v2h_README.pdf), filhuvudet i `states.nc` (de första 3 MB lästa med delhämtning) |
| Utgivare | Global Ecology Laboratory, University of Maryland (bidrag till CMIP6/LUMIP) |
| Licens | **Oklar.** Sidan anger ingen licens, bara "Copyright © 2026, Global Ecology Laboratory, University of Maryland". Filens eget fält `license` säger **MIT**. MIT står inte bland de tillåtna licenserna för data i CLAUDE.md (CC0, CC BY, public domain, GPL för gränser) |
| Vad den har | Enligt README bland annat `primf` ("forested primary land"), `secdf` ("potentially forested secondary land") och `fstnf`, en fast markering skog/inte skog. Skogen är alltså en **modellkategori** (mark i skogszonen som inte brukas), inte uppmätt trädtäcke |
| Upplösning, tid, format | 0,25°, **850–2015**, ett steg per år, NetCDF 4 |
| Storlek | `states.nc` **5,8 GB** (enligt sidan) |

**Bedömning:** täcker hela världen men bara från 850, kräver ett beslut om licensen och ett nytt beroende i verktyget (NetCDF 4/HDF5 kan inte läsas med standardbiblioteket). Det som visas är "mark som modellen räknar som skogsmark", vilket lätt läses som skog. Inte nu.

### PAGES LandCover6k och dess produkter

| | |
|---|---|
| Sida | [PAGES LandCover6k](https://pastglobalchanges.org/science/wg/former/landcover6k/intro) |
| Vad det är | En arbetsgrupp, aktiv **2014–2021**, som tog fram pollenbaserade kartor över marktäcke (REVEALS) och arkeologiska kartor över markanvändning, region för region, för att pröva modeller som HYDE och KK10. Sidan har ingen nedladdning och ingen licens; produkterna ligger i vanliga dataarkiv |

Produkterna som är öppnade:

**LandClimII, Europa (Fyfe, Githumbi, Trondman, Gaillard m.fl. 2021)**

| | |
|---|---|
| Sida | [PANGAEA 937075](https://doi.org/10.1594/PANGAEA.937075) ("A full Holocene record of transient gridded vegetation cover in Europe"); artikeln Githumbi m.fl. 2022, [ESSD 14:1581–1619](https://doi.org/10.5194/essd-14-1581-2022) |
| Licens | Data: **CC BY 4.0** (PANGAEA). Artikeln: CC BY 4.0 |
| Vad den har | Andelen av 31 växtslag, 11 växtfunktionstyper och **3 marktyper** per ruta: vintergröna träd (ET), sommargröna träd (ST) och öppen mark (OL). **Andel träd = ET + ST.** Medelfel per ruta och värde i egna filer, och rutornas kvalitet i `GC_quality_by_TW.xlsx`: 1 = hög (minst en stor sjö eller minst två platser), 2 = låg (bara en liten sjö eller en myr) |
| Hur | Pollen ur 1 128 lagerföljder, omräknat med modellen REVEALS (som rättar för att olika träd sprider olika mycket pollen). Alltså en **rekonstruktion ur mätningar, via en modell**, inte en karta och inte en ren modell |
| Upplösning, område | 1° × 1° (cirka 100 km), Europa 30–75° N, 25° V–50° Ö, högst 420 rutor |
| Tid | 25 tidsfönster: i dag–100 år före 1950, 100–350, 350–700, 700–1200, 1200–1700 och sedan 500 år åt gången till 11 700 år före 1950 |
| Format, storlek | CSV i ett zip-arkiv på **4,0 MB**; krympt till id, läge och de tre marktyperna 1,3 MB för alla 50 filer (andel och medelfel) |

Ur de hämtade filerna (räknat 2026-12-15): rutor med data och medelandel träd (bara bland rutorna med data, och de är olika många i olika fönster, så medeltalen är inte en tidsserie för samma yta):

| Fönster | År (1950 − år före 1950) | Rutor med data | Andel träd, medel |
|---|---|---|---|
| TW1 | 1850–i dag | 307 | 42,5 % |
| TW2 | 1600–1850 | 326 | 41,9 % |
| TW3 | 1250–1600 | 362 | 45,5 % |
| TW4 | 750–1250 | 366 | 50,4 % |
| TW5 | 250–750 | 376 | 54,8 % |
| TW6 | 251 f.Kr.–250 | 376 | 56,1 % |
| TW8 | 1251–751 f.Kr. | 370 | 59,9 % |
| TW10 | 2251–1751 f.Kr. | 360 | 65,3 % |
| TW14 | 4251–3751 f.Kr. | 341 | 68,4 % |
| TW18 | 6251–5751 f.Kr. | 303 | 66,3 % |
| TW25 | 9751–9251 f.Kr. | 209 | 39,9 % |

Två saker att veta om filerna: beskrivningen säger att värdena är andelar (0–1), men marktyperna i filerna är **procent** (de summerar till 100). Rutor utan pollen har 0 i alla tre kolumnerna och ska ritas som "ingen data", inte som "ingen skog".

Osäkerheten enligt artikeln: av alla rutor bygger högst 143 på tre eller fler platser, 65 på två och minst 212 på en enda. När medelfelet är lika stort som eller större än värdet går värdet inte att skilja från noll. Öppen mark är både naturlig och odlad och kan inte läsas som människans påverkan, särskilt inte kring Medelhavet, där också pollentalen bygger på färre studier.

**REVEALS för Nordamerika (Dawson, Williams, Goring, Gaillard m.fl. 2025)**

| | |
|---|---|
| Sida | [Dryad 10.5061/dryad.c2fqz61m5](https://doi.org/10.5061/dryad.c2fqz61m5) (metadata via DataCite) |
| Licens | **CC0** |
| Vad den har | Samma protokoll och samma 25 tidsfönster; ET, ST och OL per ruta ur 1 445 lagerföljder (`REVEALS_LCT_gridded.csv`). Den utjämnade versionen (REVEALS-GMRF) ligger på GitHub och är enligt posten **inte** med "på grund av en licenskonflikt"; den används inte |
| Storlek | 357 826 byte |
| Åtkomst | Dryads API svarade **403** till molnet. Kommandot hemifrån försöker igen |

**Andra produkter, bara sedda i DataCite (inte öppnade, används inte förrän de är lästa):** South Asia 6 och 12 ka (figshare 24356209, CC BY 4.0), arkeologisk markanvändning i Mesopotamien och Arabien 6000 BP (PANGAEA 922243, CC BY 4.0), Morrison m.fl. 2021 (klassning av markanvändning, CC BY 4.0).

**BIOME 6000 (Harrison 2017)**, som också är pollen men som enskilda platser och för 6 000 och 21 000 år sedan, redovisas i [klimatförstudien](2026-12-15-klimatzoner-55.md#2-klimat-i-förfluten-tid-separat), eftersom den säger mer om vegetationszoner än om skogens andel.

## 2. Jämförelse

| Källa | Licens | Skog? | Område | Tid | Upplösning | Format, storlek | Vad som visas |
|---|---|---|---|---|---|---|---|
| HYDE 3.3 | CC BY 4.0 | **Nej** | Världen | 10 000 f.Kr.–2023 | 5′ | ASCII grid | Modell: odling, bete, befolkning |
| KK10 | CC BY 3.0 | **Nej** (bara mark i bruk) | Världen | 8000 år före 1950–1850 | 5′ | NetCDF 4, okänd storlek (503) | Modell: scenario för markanvändning |
| LUH2 v2h | **MIT i filen, inget på sidan** | Modellkategori | Världen | 850–2015 | 0,25° | NetCDF 4, 5,8 GB | Modell: skogsmark som inte brukas |
| LandClimII | **CC BY 4.0** | **Ja**, andel träd | Europa | 9751 f.Kr.–i dag, 25 fönster | 1° | CSV, 4 MB (1,3 MB krympt) | Rekonstruktion ur pollen, med medelfel |
| REVEALS Nordamerika | **CC0** | **Ja**, andel träd | Nordamerika | samma 25 fönster | rutor enligt protokollet | CSV, 0,36 MB | Rekonstruktion ur pollen |

## 3. Rekommendation

**Bygg "Skog förr (pollen)" för Europa, och lägg till Nordamerika när filen finns.** Den är den enda källan som visar skog, den bygger på mätningar (pollen) och inte bara på regler, licensen är ren, osäkerheten finns per ruta och datan är liten. Att den bara täcker Europa och Nordamerika är en begränsning som ska synas, inte döljas: resten av världen är tom och märks "ingen pollenkarta".

**Inte nu:** KK10 och HYDE (ingen skog), LUH2 (licensen, storleken, modellkategori och ett nytt beroende). Vill du ändå ha en global bild senare blir det en ren modell och ett eget beslut (öppen fråga 4).

### Tidsstegen

Fönstren ligger kant i kant, så varje skiva kan gälla exakt sitt fönster: `from` = 1950 − fönstrets äldre gräns, `to` = 1950 − den yngre − 1 (samma omräkning från "år före 1950" som Istidens kust använder). Då behövs ingen regel om "närmaste steg" som för HYDE, och det finns inga glapp. Dina exempel hamnar så här:

| Ditt exempel | Fönster | Skivan gäller |
|---|---|---|
| 10 000 f.Kr. | före TW25 | **Ingen data**: holocen och pollenkartorna börjar 9751 f.Kr. |
| 1000 f.Kr. | TW8 | 1251–751 f.Kr. |
| 1 e.Kr. | TW6 | 251 f.Kr.–250 |
| 1000 | TW4 | 750–1250 |
| 1500 | TW3 | 1250–1600 |
| 1800 | TW2 | 1600–1850 |
| 1900 | TW1 | 1850–i dag (se nedan) |

**Förslag:** ta med **alla 25 fönster**. Varje bild blir några kB (75 × 45 rutor), och glapp mellan steg vore svårare att förklara än många små bilder. Låt TW1 sluta 1949 och låt "Skog i dag (2021)" ([#3666](https://github.com/DasKrokodil/historia-globen/issues/3666)) ta över därefter, så att två skogslager aldrig säger olika saker om samma år.

### Mekaniken (ingen ny lagertyp)

- En rad i `data/bildlager.json` med `kind: "lager"`, gruppen `perspective` och en skiva per fönster, som "Odlad mark". Skivorna har `bounds` `[-25, 30, 50, 75]` (bildlagret ritar redan en skiva med `bounds` i sin ruta, enligt `docs/datamodell.md`), så bilderna blir bara Europa och små.
- Färgen: andel träd i fyra klasser (under 20 %, 20–40 %, 40–60 %, minst 60 %), i grönt som skiljer sig från odlad marks färg. Rutor utan pollen: ingen färg. Rutor med låg kvalitet eller där medelfelet är minst lika stort som värdet: randiga eller nedtonade (ett beslut om utseende, öppen fråga 2).
- Lagret kan vara på samtidigt som "Odlad mark" (flera bildlager får vara på samtidigt); de visar olika saker och olika källor.
- Ingen kodändring behövs utöver färgrutorna i teckenförklaringen (`swatch`, som för odlad mark) och eventuellt ett mönster för låg kvalitet.

### Märkningen "rekonstruktion, inte kartering"

Förslag på svenska (översätts i samma pull request som bygget):

- **Namn i Lager:** "Skog förr (pollen, uppskattning)".
- **Märke på bilden, alltid synligt (minst 12 px, även på mobil):** "Uppskattning ur pollen, inte en karta från tiden".
- **`caveat` per skiva:** "Andelen träd i varje ruta om 1° (cirka 100 km) är uppskattad ur pollen i sjöar och myrar med modellen REVEALS (LandClimII, Githumbi m.fl. 2022). Bilden gäller hela tidsfönstret 750–1250, inte ett enskilt år. Rutor utan pollen har ingen färg. Randiga rutor bygger på en enda liten sjö eller myr och är osäkrare. Öppen mark kan vara både naturlig och odlad. Bara Europa och Nordamerika har pollenkartor."
- **Kreditering (CC BY):** "Fyfe, Githumbi, Trondman, Gaillard m.fl. (2021), LandClimII, PANGAEA, doi:10.1594/PANGAEA.937075, CC BY 4.0. Bearbetad av Historia-globen: andelen träd (vintergröna och sommargröna) i fyra klasser."

## 4. Hämtningen hemifrån

Läget `--naturdata` i `tools/hamta_lokalt.py` (bara standardbiblioteket, prov i `tests/naturdata-test.py`, körs i CI) gör allt med ett kommando, för båda förstudierna:

```bash
python3 tools/hamta_lokalt.py --namn naturdata-1 --naturdata --push
```

- **Hittar själv vad som återstår:** filer som redan finns i `inkommande/naturdata-1/` hoppas över, och finns grenen `inkommande/naturdata-1` redan på GitHub hämtas ingenting.
- **Hämtar bara det som behövs:** ur arkiven på PANGAEA och figshare plockas enstaka filer med delhämtning (HTTP Range), utan att hela arkivet laddas ner.
- **Krymper:** LandClimII-filerna till id, läge och de tre marktyperna (andel och medelfel), BIOME 6000 till 6 och 21 ka. Allt blir cirka 2,5 MB.
- **Kontrollerar:** en webbsida (robotkontroll, felmeddelande) sparas aldrig som data; en saknad kolumn eller fil ger ett begripligt skäl. `naturdata.json` i mappen anger källa, licens och det som skiljer sig.
- **I molnet 2026-12-15:** 61 av 62 filer hämtades på 55 sekunder; bara Nordamerika (Dryad, 403) saknades. Hemifrån bör även den gå. Om inte: pusha ändå och säg till.

## 5. Föreslagen nedbrytning i underissues

Skapas först efter ditt ja. Dubblettsökning 2026-12-15 (orden skog historia, skogens, pollen, LandClim, vegetation, biom): bara #3667, #3022, #3659 och #3666 träffar, och ingen av dem överlappar (de gäller dagens skog).

| # | Titel | Avgränsning | Etikett | Storlek | Nivå |
|---|---|---|---|---|---|
| S1 | Skog förr: läs in `inkommande/naturdata-1` och lägg källposter (#3667) | Läsa in grenen, jämföra sha256 och licens med `naturdata.json`, källposter `landclim2-reveals-europa`, `reveals-nordamerika` i `data/sources.json` och README:ns licensavsnitt, ta bort mappen. Ingen bild, inget lager | `redo` | Liten | Opus (källor) |
| S2 | Skog förr: verktyg som ritar pollenskogen per tidsfönster (#3667) | `tools/skog_forr.py` (standardbiblioteket, som `tools/hyde_odling.py`): andel träd = ET + ST, fyra klasser, rutor utan data genomskinliga, låg kvalitet och medelfel ≥ värde markerade, en liten PNG per fönster i `images/lager/`, prov mot de krympta filerna. Inget i `data/bildlager.json` | `redo` efter S1 | Medel | Sonnet high |
| S3 | Skog förr: bildlager på globen (#3667) | Rad i `data/bildlager.json` (25 skivor, `bounds`), färgrutor, märket och `caveat` på fem språk, beslutsfil, webbläsartest för skiva och år, skärmbild i 400 px. TW1 slutar 1949 | `beslut-krävs` (nytt lager och utseende) | Medel | Sonnet high |
| S4 | Skog förr: Nordamerika (#3667) | Samma verktyg och rad som S2 och S3 för Dryad-filen, när den finns på grenen | `redo` efter S3 och filen | Liten | Sonnet high |

Inget underissue för KK10, LUH2 eller HYDE-skog: rekommendationen är att inte använda dem nu.

## 6. Öppna frågor till DasKrokodil

1. **Ja till pollenskogen för Europa (och Nordamerika senare)**, med texten "Uppskattning ur pollen, inte en karta från tiden"? Svara `ja` så skapar jag S1–S4 (S3 med `beslut-krävs` tills du sett skärmbilden).
2. **Osäkra rutor:** randiga, nedtonade eller dolda? Mitt förslag: randiga, så att man ser att något finns men att det är osäkert.
3. **Alla 25 fönster eller färre?** Mitt förslag: alla; skivorna är små och glapp vore svårare att förklara.
4. **En global modellbild senare?** Den enda med skog är LUH2 (850–2015), som kräver beslut om licensen (MIT, ingen licens på sidan), ett nytt beroende i verktyget för NetCDF och en märkning "modell". Mitt förslag: nej, åtminstone inte före pollenlagret.
5. **Kör kommandot hemifrån före torsdag**, om du vill ha filerna även om svaret på 1 dröjer. Det tar en minut och ändrar inget i appen.

## Källor (alla öppnade 2026-12-15)

- HYDE 3.3: https://public.yoda.uu.nl/geo/UU01/AEZZIT.html (filservern bakom gav robotkontroll)
- KK10: https://doi.org/10.1594/PANGAEA.871369 (metadata som XML; filen https://hs.pangaea.de/model/ALCC/KK10.nc svarade 503)
- LUH2: https://luh.umd.edu/data.shtml, https://luh.umd.edu/LUH2/LUH2_v2h_README.pdf, https://luh.umd.edu/LUH2/LUH2_v2h/states.nc (första 3 MB, fältet `license`)
- PAGES LandCover6k: https://pastglobalchanges.org/science/wg/former/landcover6k/intro
- LandClimII: https://doi.org/10.1594/PANGAEA.937075 (metadata, beskrivning och fillista), https://download.pangaea.de/dataset/937075/files/LANDCLIMII.RV.results.JUN2021.zip (innehållsförteckning och två filer lästa), https://essd.copernicus.org/articles/14/1581/2022/
- REVEALS Nordamerika: https://api.datacite.org/dois/10.5061/dryad.c2fqz61m5 (Dryad själv: 403)
- DataCite-sökningar efter KK10 och LandCover6k: https://api.datacite.org/dois?query=…

---
_Förstudie av Claude Code. Inget i appen eller i `data/` är ändrat._
