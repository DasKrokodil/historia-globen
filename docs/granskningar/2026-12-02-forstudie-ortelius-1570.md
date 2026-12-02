# Förstudie: Ortelius världskarta 1570 som genomskinligt lager (#249)

**Datum:** 2026-12-02. **Gjord av:** Claude Code (underagent i dirigenttråden), på uppdrag enligt [beslutet 2026-12-02](../beslut/2026-12-02-version-9-efter-kallsokningen.md), punkt 3.
**Status:** förstudie. Inget är byggt i appen. Ingen fil som appen läser är ändrad (inte `js/`, `css/`, `data/ui/`, `data/handelser/`, `data/sources.json`, `data/bildlager.json` eller `images/`).

## Kort sammanfattning

- **Licens:** verket och reproduktionen är **public domain** enligt Commons filsida (licensmallen `PD-Art|PD-old-auto-expired|deathyear=1598`). Library of Congress-posten säger att materialet i samlingen är public domain och fritt att använda. Ingen "Rights Advisory" finns på posten.
- **Nollmeridianen:** kartans 0/360 är den raka mittlinjen. På kartan går den genom de östligaste öarna i Azorerna och Kap Verde. Det motsvarar **cirka 24,5° väst om Greenwich (±1,5°)**.
- **Inpassningen fungerar, men bara med många kontrollpunkter.** Med 55 punkter (som experterna föreslog) blir felet för stort: **215 km** i snitt (RMS) på reservprovet. Med alla 442 korsningar i gradnätet blir det **33 km** (RMS), som mest 115 km, och 24 km inom ±60° latitud. Det är 2–3 pixlar på globens 4096-bild.
- **Ortelius egna avvikelser** är mycket större, och det är dem kartan ska visa: 170–1 100 km för 14 kustpunkter (median 347 km). Breddgraderna stämmer inom cirka 2°. Längdgraderna avviker mest i Asien, där kusterna ligger 6–11° för långt österut.
- **Storlek:** 1,44 MB för 4096×2048 och 0,49 MB för 2048×1024 (webp, kvalitet 65, med alfa).
- **Visning:** bildlagret v2 (#1325, stängt) räcker till mycket redan nu. Det som saknas är ett eget reglage för genomskinlighet, en fast tidsskiva som inte följer tidsreglaget, en kreditrad och en mindre bild för mobilen.
- **Granskning:** geografen och historikern kunde inte kallas in härifrån. Underagenten har inget verktyg för att starta andra agenter. Dirigenten behöver ta granskningen (se avsnitt 9).
- **Rekommendation:** bygg, i den smala form experterna föreslog. Se sista avsnittet.

## 1. Verktyg (kontrollerat 2026-12-02)

| Verktyg | Finns | Använt |
|---|---|---|
| Python 3.13.18 | ja | ja |
| numpy 2.5.3 | ja | ja: thin-plate spline, polynom, omsampling |
| Pillow 13.0.0 (med webp) | ja | ja: läsa, skala, spara webp med alfa |
| scipy | **nej** | – |
| GDAL (`osgeo`, `gdalwarp`) | **nej** | – |
| rasterio | **nej** | – |
| ImageMagick `convert` | ja | nej |

Inget installerades. Thin-plate spline, polynomen, storcirkelavståndet och den bilinjära omsamplingen är skrivna i numpy i [`tools/ortelius_georeferera.py`](../../tools/ortelius_georeferera.py).

## 2. Öppnade källor och licens

| Källa | Adress | Läst (UTC) | Vad som står där |
|---|---|---|---|
| Wikimedia Commons, filsidans metadata (API, `imageinfo` med `extmetadata`) | https://commons.wikimedia.org/wiki/File:OrteliusWorldMap1570.jpg | 2026-12-02 08:46 | `LicenseShortName` och `UsageTerms`: "Public domain". `License`: pd. `AttributionRequired`: false. `Copyrighted`: False. `Credit`: länk till Library of Congress (`gct00003`). Konstnär: Abraham Ortelius. Datum: 1570. |
| Wikimedia Commons, filsidans text (API, `revisions`) | samma filsida, version 2026-10-09 09:07 | 2026-12-02 09:17 | Licensavsnittet är mallen `{{PD-Art\|PD-old-auto-expired\|deathyear=1598}}`. Källa: The Library of Congress (länk till `memory.loc.gov`, samling `gnrlmap`, nummer `g3200m gct00003`). |
| Library of Congress, posten för atlasen *Theatrvm orbis terrarvm* (Antverpiae, 1570) | https://www.loc.gov/item/98687183/ (läst som JSON, `?fo=json`) | 2026-12-02 08:47 | Rättighetsfältet: samlingen *Parallel Histories: Spain, the United States, and the American Frontier* är public domain och fri att använda och återanvända. Kreditrad: "Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier." `rights_advisory`: saknas. `access_restricted`: false. Hyllsignum G1006 .T5 1570b. Posten har handtaget `hdl.loc.gov/loc.gmd/g3200m.gct00003`, samma nummer som Commons anger. |

**Licensen med egna ord:** Ortelius dog 1598, så verket är fritt. Commons märker även den fotografiska reproduktionen som fri (PD-Art: en trogen avbildning av ett tvådimensionellt verk ger ingen ny upphovsrätt). Library of Congress anger att samlingen är public domain och fri att återanvända, och ber om en kreditrad. Det stämmer med vad den förra källkörningen läste, och nu är det kontrollerat.

**Originalfilen enligt Commons:** 5 816 × 3 961 pixlar, 7 549 809 byte (cirka 7,5 MB), JPEG, uppladdad 2009-05-26, sha1 `1dbb0fbd7df4ef6a71ba72d9bdf0a72830547708`.

**Vilken bild som användes:** originalfilen gick inte att hämta. `upload.wikimedia.org` svarade HTTP 429 med `Retry-After: 600` vid sju försök mellan 08:36 och 09:43 UTC, med väntan på 10–25 minuter emellan. I stället användes den **tumnagel på 3 840 × 2 615 pixlar** (4 197 699 byte) som Commons eget API anger (`iiurlwidth=3840`, värd `thumb.wikimedia.org`). Det är samma fil från samma källa i lägre upplösning, inte en annan spegel. Alla pixelkoordinater i utdata gäller tumnageln. Gånger 5 816/3 840 = 1,515 ger koordinater i originalet. Upplösningen räcker: 10 grader är cirka 107 pixlar i tumnageln, och globens 4096-bild har 114 pixlar per 10 grader. Bilden förstoras alltså cirka 6 %. Anropen gick med projektets beskrivande User-Agent ([beslut 2026-11-22](../beslut/2026-11-22-user-agent-och-originalfil.md)). Bilderna sparades utanför repot (`/tmp/ortelius-ra/`) och checkas inte in.

## 3. Nollmeridianen och hur den mättes

1. **Talen längs kanten.** Längs 70° S står längdgradstalen. De står direkt väster om den punkt där deras meridian korsar parallellen: `… 330, 340, 350, 360 | 10, 20, 30 …` (vid x ≈ 1 777, 1 825, 1 873, 1 915, 1 960, 1 997, 2 040 i tumnageln). Längst ut står 190 (x ≈ 465) och 180 vid ovalens kant. Kartan täcker alltså 360°, från 180 i väster via 360/0 i mitten till 180 i öster.
2. **Mittmeridianen** är den enda raka, lodräta meridianen, vid x = 1 914,9 (uppmätt med bildanalys). Talet 360 står precis väster om den, så den är kartans 0/360.
3. **Vad den går igenom.** I Atlanten går linjen genom de östligaste öarna i ögruppen märkt *Las Açores* (en ö ligger på linjen vid x ≈ 1 910, y ≈ 912, en liten precis öster om den). Den går också genom den östra raden av öar vid *Y. de capo Verde* (x ≈ 1 910–1 915, y ≈ 1 125–1 160). Kontrollerat med förstorade utsnitt.
4. **Omräknat till Greenwich.** Enligt Natural Earth 1:10m (`data/land-10m.json`) ligger Azorernas två östligaste öar på 25,9–25,0° V och Kap Verde-öarnas östra öar på 23,3–22,7° V. Förskjutningen sattes till mitten av spannet: **kartans längd = Greenwichlängd + 24,5° (±1,5°)**.
5. **Kontroll i efterhand.** Kustpunkterna i Europa, Afrika och Atlanten (nio punkter) ger i snitt −1,0° i längdfel med 24,5°. Den bäst passande förskjutningen för dem vore alltså cirka 23,5°. Det ligger inom spannet. Värdet sattes efter kartans tal och öar, inte efter kusterna.

Ekvatorn är ritad som en dubbellinje med gradskala (cirka 7 px mellan linjerna) och användes inte som kontrollpunkt, eftersom det är oklart vilken linje som är ekvatorn.

## 4. Kontrollpunkterna

**Hur de hittades (bildanalys, `gradnat`):**
- **Parallellerna** är raka och vågräta, med cirka 107,2 px mellan varje 10°, från 80° N (y ≈ 454) till 80° S (y ≈ 2 168). Avståndet är lika stort hela vägen. Bilden lutar cirka 0,15°, och det tas om hand genom att y mäts lokalt vid varje korsning.
- **Meridianerna** är kurvor som möts i polpunkterna. Varje meridian hittades först nära ekvatorn och följdes sedan parallell för parallell mot polen. Mellan två paralleller söktes den raka sträcka som är mörkast jämfört med sträckor 5 px åt sidan. Havet är prickat i gravyren, så enstaka pixlar duger inte.
- **Kontroll:** längs varje parallell ska x variera jämnt med längden. Punkter som avviker mer än 10 px från en jämn kurva, eller har låg kontrast, underkändes (44 av 486). De återstående punkterna ritades på kartan och kontrollerades visuellt i fyra utsnitt.

**Två uppsättningar:**

| Uppsättning | Punkter | Anpassning / reserv | Fördelning |
|---|---|---|---|
| Expertförslaget (`kontrollpunkter.csv`) | 55 | 37 / 18 (var tredje) | latitud 70, 50, 30, 10, −10, −30, −50, −70; var 50:e längdgrad, förskjutet varannan rad; 22 olika meridianer från −170 till 150 |
| Tät (`kontrollpunkter-tata.csv`) | 442 | 295 / 147 (slumpad tredjedel, fast frö) | alla godkända korsningar, 16–35 per parallell från 80° N till 80° S |

Det fattas en punkt i det glesa rutnätet: 150°/70° N, där ingen godkänd korsning fanns inom ±20°.

## 5. Metod

1. Thin-plate spline (TPS) och polynom av grad 2 och 3 anpassas från pixel (x, y) till kartans (längd, latitud) på anpassningspunkterna.
2. **Inpassningsfelet:** storcirkelavståndet i km mellan reservpunktens rätta läge (kartans eget gradtal) och modellens läge.
3. **Orteliusfelet:** 14 kustpunkter lästes av för hand på kartan (pixel, ±8 px). De förs genom TPS med alla gradnätspunkter och jämförs med dagens läge. Dagens koordinater är ytterpunkter som skriptet räknar fram ur Natural Earth 1:10m i `data/land-10m.json` (public domain, källposten `natural-earth`), till exempel den sydligaste punkten på Afrika. Grönland, Kaliforniska halvön och Sydamerikas sydspets hoppades över, eftersom formen på kartan inte gick att para ihop säkert med dagens udde.
4. **Bilden:** för varje pixel i den ekvirektangulära bilden räknas Greenwichlängden om till kartans längd (+24,5°), och en omvänd TPS (alla 442 punkter) ger var i tumnageln färgen ska hämtas. Färgen hämtas bilinjärt.
5. **Mask (alfa):** polerna norr och söder om 80° tas bort, liksom 1,5° på var sida om ovalens kant (kartans ±180, alltså 155,5° Ö i Greenwich), där ramen annars syns. Masken har en mjuk kant på en halv grad. 88 % av bilden är synlig.

## 6. Felen i km

**Inpassningsfelet (gradnätet, reservprovet):**

| Modell | 55 punkter: RMS / median / max | 442 punkter: RMS / median / max |
|---|---|---|
| Thin-plate spline | **215 / 187 / 452 km** | **33 / 17 / 115 km** |
| Polynom grad 3 | 298 / 236 / 650 km | 305 / 219 / 1 057 km |
| Polynom grad 2 | 747 / 756 / 1 136 km | 666 / 548 / 1 620 km |

- Med 442 punkter och TPS: 24 km RMS inom ±60° latitud (117 reservpunkter) och 56 km RMS norr och söder om 60° (30 punkter). De största felen ligger vid 70–80°, där meridianerna står tätt.
- Lämna-en-utanför över alla punkter (TPS): 24 km RMS och som mest 141 km med 442 punkter; 201 km RMS med 55.
- Polynomen räcker inte: ovalen böjer meridianerna för mycket.
- **Slutsats:** 30–60 punkter är för få för den här ovalen. Med 50° mellan punkterna missar TPS meridianernas böj. Bilden är därför gjord med alla 442 punkter. Gravyren har egna ojämnheter på ±4–5 px (cirka 50 km). Det sätter ett golv, och medianen på 17 km ligger under det.

**Orteliusfelet (kustlinjerna, 14 punkter):** RMS 610 km, median 347 km, max 1 109 km.

| Kustpunkt | I dag (lon, lat) | Hos Ortelius (lon, lat) | Δ längd | Δ latitud | Avstånd |
|---|---|---|---|---|---|
| Afrikas sydspets (Ortelius: *C. Bone Spei*) | 20,0, −34,8 | 23,0, −35,6 | +3,0° | −0,8° | 286 km |
| Afrikas västspets (*C Verde*) | −17,5, 14,8 | −19,5, 13,0 | −2,0° | −1,7° | 288 km |
| Afrikas horn, östspetsen | 51,4, 10,5 | 57,0, 9,7 | +5,6° | −0,8° | 619 km |
| Europas sydspets vid Gibraltarsundet | −5,6, 36,0 | −9,9, 37,6 | −4,3° | +1,6° | 422 km |
| Europas västspets (vid *Lisbona*) | −9,5, 38,8 | −11,8, 37,8 | −2,3° | −1,0° | 223 km |
| Italiens tå | 16,0, 37,9 | 18,4, 37,6 | +2,4° | −0,4° | 211 km |
| Jyllands nordspets | 10,6, 57,8 | 6,3, 57,9 | −4,3° | +0,2° | 254 km |
| Arabiens östspets (*Calaiate*) | 59,8, 22,4 | 70,6, 23,0 | +10,8° | +0,6° | 1 109 km |
| Indiens sydspets (*Comori*) | 77,5, 8,1 | 87,1, 7,1 | +9,5° | −0,9° | 1 057 km |
| Malackahalvöns sydspets | 103,5, 1,3 | 110,3, 3,5 | +6,7° | +2,2° | 789 km |
| Sri Lankas sydspets (*Zeilan*) | 80,6, 5,9 | 89,8, 4,3 | +9,2° | −1,6° | 1 038 km |
| Madagaskars sydspets (*Ins. S. Laurentij*) | 45,2, −25,6 | 47,7, −24,2 | +2,5° | +1,4° | 302 km |
| Floridahalvöns sydspets | −81,1, 25,1 | −84,8, 26,1 | −3,8° | +1,0° | 392 km |
| Sydamerikas östspets (vid *S. Roque*) | −34,8, −7,2 | −35,3, −5,7 | −0,5° | +1,5° | 173 km |

Mönstret: breddgraderna stämmer inom cirka 2°. Längdgraderna stämmer inom 2–4° kring Atlanten, Europa och Afrika. Österut växer felet, och kusterna kring Indiska oceanen och Sydostasien ligger 6–11° för långt österut. Avläsningen för hand har en osäkerhet på cirka ±8 px (±80 km), och förskjutningen ±1,5°. Det ändrar inte mönstret.

## 7. Är felet för stort?

- **Inpassningsfelet** med 442 punkter, 33 km RMS, är 3 px på 4096-bilden och 1,5 px på 2048-bilden. Det syns inte på globen i normal zoom. **Det är inte för stort.** Med 55 punkter (215 km, cirka 22 px) skulle kartans gradnät synligt glida mot globens. Den varianten ska inte användas.
- **Orteliusfelet** är innehållet, inte ett fel i inpassningen. Det är just det som ska synas när man drar i reglaget: Indien och Arabien hamnar 1 000 km fel. Därför behöver märkningen säga det rakt ut.
- Förslag till gräns, om kartan byggs: inpassningsfelet ska vara under cirka 50 km RMS och under 150 km som mest inom ±60°. Den täta varianten klarar det.

## 8. Filstorlekar

Webp med alfa (Pillow, `method=6`, `alpha_quality=80`):

| Storlek | Kvalitet 50 | Kvalitet 65 | Kvalitet 80 |
|---|---|---|---|
| 4096 × 2048 | 1 224 kB | **1 439 kB** | 1 907 kB |
| 2048 × 1024 | 417 kB | **493 kB** | 647 kB |

Incheckat i `data/utkast/ortelius/` (läses inte av appen): båda bilderna i kvalitet 65 (1,44 MB plus 0,49 MB, under gränserna 2 MB och 3 MB) och [förhandsbilden](../../data/utkast/ortelius/forhandsbild.webp) (417 kB). Förhandsbilden visar den inpassade kartan med dagens kust som vit linje och kustpunkterna: vitt är dagens läge och rött Ortelius läge.

## 9. Visningsförslag och vad bildlagret behöver

**Det fungerar redan med `js/layers/images.js`** (formatet v2 från #1325 är byggt och issuet är stängt):
- en egen rad i Lager (`kind: "lager"`, `group: "perspective"`), avstängd från början;
- en rasterbild över hela världen (4096 × 2048 är tillåtet i schemat) med alfa. `drawImage` respekterar genomskinligheten, så polerna och sömmen blir tomma;
- en fast genomskinlighet per skiva (`opacity`);
- `caveat` och `sources` visas i teckenförklaringen, så inramningen och källan syns när lagret är på;
- samma bild i Platt vy, affischen och det skarpa utsnittet;
- bilder som inte visas släpps ur minnet.

**Det som behövs (ett litet tillägg i bildlagret, kräver DasKrokodils ok eftersom formatet ändras):**
1. **Eget reglage för genomskinlighet i mässing** per bildrad (0–100 %, börjar på cirka 60 %). Bara `opacity` per skiva finns i dag, och användaren kan inte ändra den.
2. **Fast tidsskiva, "kartans år 1570".** I dag väljer `sliceAt` skiva efter tidsreglaget, och `sliceCoverage` visar var lagret finns i tiden. Ett nytt fält, till exempel `"fast": true` med `"ar": 1570`, ska låta bilden synas vid alla år, visa "Kartans år: 1570" i teckenförklaringen och hålla lagret utanför tidstäckningen. Utan det skulle kartan antingen bara synas år 1570, eller se ut att gälla alla år.
3. **Kreditrad** som syns när lagret är på (verk, år, skanning, licens och "inpassad av Historia-globen"). `caveat` och källtiteln räcker delvis, men ett eget fält blir tydligare.
4. **Mindre bild för mobilen:** i dag har varje skiva en fil. Ett fält för en 2048-variant behövs, eller en regel som väljer den på små skärmar.

Sömmen ligger på 155,5° Ö (kartans ±180), inte på 180°. Den syns som en 3° bred tom remsa i västra Stilla havet. Det är avsiktligt: ingen sömlös tapet.

**Märkning, förslag på fem språk** (inte inlagt i `data/ui/`; artigt tilltal i de, es och fr):

*Lagrets namn*
- sv: Ortelius världskarta 1570 (historisk karta)
- en: Ortelius world map, 1570 (historical map)
- de: Weltkarte von Ortelius, 1570 (historische Karte)
- es: Mapamundi de Ortelius, 1570 (mapa histórico)
- fr: Carte du monde d’Ortelius, 1570 (carte historique)

*Inramning (caveat)*
- sv: Så ritade Ortelius världen 1570. Det är en tolkning av sin tid, byggd på dåtidens kunskap, inte en felaktig karta. Kartan är europeisk: den visar vad europeiska kartmakare kände till och de namn de använde. Områden som ser tomma eller okända ut var inte tomma. Där bodde människor med egna namn, kunskaper och handelsvägar.
- en: This is how Ortelius drew the world in 1570. It is an interpretation of its time, built on the knowledge of the day, not a wrong map. The map is European: it shows what European mapmakers knew and the names they used. Areas that look empty or unknown were not empty. People lived there with their own names, knowledge and trade routes.
- de: So zeichnete Ortelius die Welt im Jahr 1570. Die Karte ist eine Deutung ihrer Zeit, gestützt auf das damalige Wissen, keine falsche Karte. Sie ist europäisch: Sie zeigt, was europäische Kartografen wussten, und die Namen, die sie verwendeten. Gebiete, die leer oder unbekannt wirken, waren nicht leer. Dort lebten Menschen mit eigenen Namen, eigenem Wissen und eigenen Handelswegen.
- es: Así dibujó Ortelius el mundo en 1570. Es una interpretación de su época, basada en los conocimientos de entonces, no un mapa equivocado. El mapa es europeo: muestra lo que conocían los cartógrafos europeos y los nombres que usaban. Las zonas que parecen vacías o desconocidas no estaban vacías. Allí vivían personas con sus propios nombres, conocimientos y rutas comerciales.
- fr : Voici comment Ortelius dessinait le monde en 1570. C’est une interprétation de son époque, fondée sur les connaissances d’alors, et non une carte fausse. La carte est européenne : elle montre ce que savaient les cartographes européens et les noms qu’ils employaient. Les régions qui paraissent vides ou inconnues ne l’étaient pas. Des peuples y vivaient, avec leurs propres noms, savoirs et routes commerciales.

*Tidsskiva*
- sv: Kartans år: 1570. Den följer inte tidsreglaget.
- en: Year of the map: 1570. It does not follow the time slider.
- de: Jahr der Karte: 1570. Sie folgt nicht dem Zeitregler.
- es: Año del mapa: 1570. No sigue el control deslizante del tiempo.
- fr : Année de la carte : 1570. Elle ne suit pas le curseur du temps.

*Reglaget*
- sv: Genomskinlighet · en: Transparency · de: Transparenz · es: Transparencia · fr : Transparence

*Kreditrad*
- sv: Abraham Ortelius, Typus Orbis Terrarum, Antwerpen 1570. Skanning: Library of Congress (via Wikimedia Commons), public domain. Inpassad på globen av Historia-globen. Läget kan avvika cirka 30 km, som mest cirka 140 km, från kartans eget gradnät.
- en: Abraham Ortelius, Typus Orbis Terrarum, Antwerp 1570. Scan: Library of Congress (via Wikimedia Commons), public domain. Fitted to the globe by Historia-globen. The position may differ by about 30 km, at most about 140 km, from the map’s own grid.
- de: Abraham Ortelius, Typus Orbis Terrarum, Antwerpen 1570. Scan: Library of Congress (über Wikimedia Commons), gemeinfrei. Von Historia-globen auf den Globus eingepasst. Die Lage kann um etwa 30 km, höchstens etwa 140 km, vom Gradnetz der Karte abweichen.
- es: Abraham Ortelius, Typus Orbis Terrarum, Amberes 1570. Escaneo: Library of Congress (a través de Wikimedia Commons), dominio público. Ajustado al globo por Historia-globen. La posición puede desviarse unos 30 km, como máximo unos 140 km, de la cuadrícula del propio mapa.
- fr : Abraham Ortelius, Typus Orbis Terrarum, Anvers 1570. Numérisation : Library of Congress (via Wikimedia Commons), domaine public. Ajustée au globe par Historia-globen. La position peut s’écarter d’environ 30 km, au plus d’environ 140 km, du quadrillage de la carte elle-même.

*Valfri rad om det södra landet* (kartan skriver själv *Terra Australis nondum cognita*, "det södra landet, ännu inte känt")
- sv: Det stora södra landet är märkt "ännu inte känt" på kartan själv.
- en: The great southern land is marked "not yet known" on the map itself.
- de: Das große Südland ist auf der Karte selbst als „noch nicht bekannt“ bezeichnet.
- es: La gran tierra austral aparece en el propio mapa como «todavía no conocida».
- fr : La grande terre australe est indiquée « pas encore connue » sur la carte elle-même.

Översättningarna är utkast. Ett översättningspass behövs om texterna ska in.

## 10. Förslag till källpost (inte inlagd i `data/sources.json`)

```json
{ "id": "ortelius-1570-typus", "title": "Abraham Ortelius, Typus Orbis Terrarum (Antwerpen 1570), ur Theatrum orbis terrarum; skanning Library of Congress, Geography and Map Division, via Wikimedia Commons (File:OrteliusWorldMap1570.jpg)", "url": "https://commons.wikimedia.org/wiki/File:OrteliusWorldMap1570.jpg", "license": "Public domain (Commons: PD-Art, PD-old-auto-expired; Library of Congress: public domain, free to use and reuse)", "checked": "2026-12-02" }
{ "id": "loc-theatrum-1570", "title": "Library of Congress: Theatrvm orbis terrarvm, Antverpiae 1570 (G1006 .T5 1570b), samlingen Parallel Histories", "url": "https://www.loc.gov/item/98687183/", "license": "Public domain enligt Library of Congress", "checked": "2026-12-02" }
```

I bildlagrets skiva ska det också stå att bilden är **härledd**: "Härledd bild. Historia-globen har passat in originalets pixlar i ekvirektangulär projektion med `tools/ortelius_georeferera.py` (thin-plate spline på 442 korsningar i kartans gradnät, förskjutning 24,5° till Greenwich). Bilden är omsamplad, beskuren och maskad (polerna och ovalens kant), och färgerna kommer från tumnageln på 3 840 px. Den är inte originalet." Vilken licens den härledda bilden får (CC BY 4.0 som `data/`, eller CC0) beslutar DasKrokodil. Originalet är fritt i båda fallen.

## 11. Expertgranskning

**Inte gjord.** Underagenten har inget verktyg för att starta `geograf` och `historiker`. Dirigenten behöver kalla in dem på det här utkastet, helst med följande frågor:

- **Geografen:** stämmer avläsningen av nollmeridianen (talen står väster om sin meridian; 0 genom Azorernas och Kap Verdes östra öar; 24,5° ± 1,5°)? Är det rätt att utesluta ekvatorns dubbellinje? Räcker felmåtten (TPS på 442 punkter, reservprov och lämna-en-utanför, storcirkelavstånd)? Är kustpunkterna rimligt valda och är det rätt att hoppa över Grönland, Kaliforniska halvön och Sydamerikas sydspets? Är gränsen på cirka 50 km RMS inom ±60° rimlig?
- **Historikern:** inramningen och de fem texterna, särskilt "europeisk" och "okända områden var inte tomma"; att talet om Terra Australis tas från kartan själv; licensläsningen (PD-Art på Commons, samlingens rättighetsfält på Library of Congress) och källposten med texten om den härledda bilden.

## 12. Ej verifierat

| Vad | Adress | Varför |
|---|---|---|
| Originalfilen (5 816 × 3 961) är inte hämtad och sha1 är inte kontrollerad mot en egen kopia | https://upload.wikimedia.org/wikipedia/commons/e/e2/OrteliusWorldMap1570.jpg | HTTP 429, `Retry-After: 600`, sju försök 08:36–09:43 UTC. Tumnageln användes. |
| Library of Congress-postens webbsida (HTML) | https://www.loc.gov/item/98687183/ | HTTP 403 (en kontrollsida, "Just a moment"). Samma post lästes som JSON. |
| Att Commons-bilden är samma blad som Library of Congress skanning av atlasen | https://www.loc.gov/resource/g3200m.gct00003/ | Inte jämfört bild mot bild. Bara numret (`gct00003`) stämmer. |
| Varför Ortelius nollmeridian ligger där den ligger | – | Ingen historisk källa öppnad. Bara det som syns på kartan och läget i Natural Earth används. |
| Vilka enskilda öar linjen går genom | – | Tolkat som "östligaste öarna" efter deras läge i de ritade ögrupperna, inte namngivet. |
| Kustpunkternas läge på kartan | – | Avlästa för hand, ±8 px (cirka ±80 km). |
| Allmaps villkor | – | Inte lästa, enligt uppdraget. Vi georefererar själva. |
| Inpassningen nära ovalens kant norr om 60° | – | Få kontrollpunkter där, och TPS sträcker ut sig utanför dem. Rester av ramen kan synas vid 60–80° N nära sömmen. |

## Utdata

- [`tools/ortelius_georeferera.py`](../../tools/ortelius_georeferera.py): delkommandona `kust`, `gradnat`, `valj`, `passa`, `warpa`, `forhandsbild` och `rita`. Körordning: `kust` → `gradnat --bild <tumnagel>` → `valj` → `passa` (och `passa --punkter kontrollpunkter-tata.csv --ut fel-tata.json`) → `warpa --bild <tumnagel>` → `forhandsbild --webp <bild>`. Kör med `python3 -I` när originalbilden läses.
- `data/utkast/ortelius/`: `nollmeridian.json`, `gradnat-alla.csv` (alla 486 korsningar med kontrast och avvikelse), `kontrollpunkter.csv` (55), `kontrollpunkter-tata.csv` (442), `kustpunkter-nutid.json`, `kustpunkter-ortelius.csv`, `fel.json`, `fel-tata.json`, `storlek.json`, de två webp-bilderna och `forhandsbild.webp`.

## Rekommendation till DasKrokodil

**Bygg, i den smala form experterna föreslog: ett lager, bara Ortelius 1570, med den täta inpassningen.** DasKrokodil avgör.

Varför:
- Licensen är klar: public domain både på Commons och hos Library of Congress.
- Inpassningen går att göra med vårt eget skript, utan nya beroenden, och felet är litet: 33 km i snitt, ett par pixlar på globen. Det kräver alla 442 korsningar. Med 30–60 punkter blir felet för stort (215 km).
- Det kartan visar är tydligt och lärorikt: breddgraderna stämmer, men Asien ligger upp till 1 000 km för långt österut. Det är precis det som skolfrågan "Vad har de rätt, vad har de fel?" behöver.
- Bilden är liten nog: 1,4 MB för datorn och 0,5 MB för mobilen.

Före bygget:
1. Geografen och historikern granskar den här rapporten (avsnitt 11).
2. Ett litet tillägg i bildlagret (reglage, fast tidsskiva, kreditrad, mobilbild) som eget issue, eftersom #1325 är stängt. Det ändrar bildlagrets format och kräver ditt ok.
3. Ditt beslut om vilken licens den härledda bilden får.

Om tillägget i bildlagret inte ska göras nu är en ännu smalare väg möjlig: lägg kartan som en vanlig bildrad med fast genomskinlighet på cirka 60 % och inramningen i teckenförklaringen. Men då följer den tidsreglaget, och det avrådde experterna från. Därför rekommenderas tillägget.
