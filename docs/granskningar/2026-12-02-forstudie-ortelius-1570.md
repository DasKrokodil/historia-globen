# Förstudie: Ortelius världskarta 1570 som genomskinligt lager (#249)

**Datum:** 2026-12-02. **Gjord av:** Claude Code (underagent i dirigenttråden), på uppdrag enligt [beslutet 2026-12-02](../beslut/2026-12-02-version-9-efter-kallsokningen.md), punkt 3. Rättad samma dag efter geografens och historikerns granskning (avsnitt 11).
**Status:** förstudie. Inget är byggt i appen. Ingen fil som appen läser är ändrad (inte `js/`, `css/`, `data/ui/`, `data/handelser/`, `data/sources.json`, `data/bildlager.json` eller `images/`).

## Kort sammanfattning

- **Licens:** verket och reproduktionen är **public domain** enligt Commons filsida (licensmallen `PD-Art|PD-old-auto-expired|deathyear=1598`). Library of Congress-posten säger att materialet i samlingen är public domain och fritt att använda. Ingen "Rights Advisory" finns på posten.
- **Nollmeridianen:** kartans 0/360 är den raka mittlinjen. På kartan går den genom de östligaste öarna i Azorerna och Kap Verde. Det motsvarar **cirka 24,5° väst om Greenwich (±1,5°)**. Värdet är en konvention (avsnitt 3).
- **Inpassningen håller inne på kartan, sämre vid ovalens kant och nära polerna.** Med 55 punkter (som experterna föreslog) är felet för stort: 215 km i snitt (RMS) på reservprovet. Med 473 korsningar, nu också längs ovalens kant, är det **22 km RMS mellan 0 och 30° latitud, 26 km mellan 30 och 60° och 66 km mellan 60 och 80°** (som mest 222 km, vid kanten på 70° N). På den platta 4096-bilden motsvarar det 2, 5 respektive 26 pixlar. Siffrorna är ett golv, inte ett exakt mått (avsnitt 6).
- **Ortelius egna avvikelser** är mycket större, och det är dem kartan ska visa. För 14 kustpunkter är medianen **312 km** (spann 173–1 109 km). Breddgraderna stämmer inom cirka 2°. Kusterna kring Indiska oceanen ligger **cirka 800–1 100 km för långt österut**. Kina och Japan är inte mätta.
- **Storlek:** 1,43 MB för 4096×2048 och 0,49 MB för 2048×1024 (webp, kvalitet 65, med alfa).
- **Visning:** bildlagret v2 (#1325, stängt) räcker till mycket redan nu. Det som saknas är ett eget reglage för genomskinlighet, en fast tidsskiva som inte följer tidsreglaget, en kreditrad och en mindre bild för mobilen.
- **Granskning:** geografen säger "bygg smalare" (inpassningen höll inte vid kanten, nu rättat med kantpunkter och bredare mask). Historikern säger "bygg" efter tre texträttelser, nu gjorda (avsnitt 11).
- **Rekommendation:** bygg smalt, med de rättade bilderna. Se sista avsnittet och listan över beslut som behövs.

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
| Kartan själv (tumnageln) | – | 2026-12-02 | Rubriken *Typus Orbis Terrarum*, texten *Terra Australis nondum cognita* och signaturen "… Hogenbergus sculpsit" längst ned. Historikern läste den som "Franciscus Hogenbergius sculpsit", alltså gravören Frans Hogenberg. |

**Licensen med egna ord:** Ortelius dog 1598, så verket är fritt. Commons märker även den fotografiska reproduktionen som fri (PD-Art: en trogen avbildning av ett tvådimensionellt verk ger ingen ny upphovsrätt). Library of Congress anger att samlingen är public domain och fri att återanvända, och ber om en kreditrad. Historikern öppnade samma sidor och fick samma besked.

**Originalfilen enligt Commons:** 5 816 × 3 961 pixlar, 7 549 809 byte (cirka 7,5 MB), JPEG, uppladdad 2009-05-26, sha1 `1dbb0fbd7df4ef6a71ba72d9bdf0a72830547708`.

**Vilken bild som användes:** originalfilen gick inte att hämta. `upload.wikimedia.org` svarade HTTP 429 med `Retry-After: 600` vid sju försök mellan 08:36 och 09:43 UTC och igen efter granskningen (10:14 och 10:25 UTC). I stället användes den **tumnagel på 3 840 × 2 615 pixlar** (4 197 699 byte) som Commons eget API anger (`iiurlwidth=3840`, värd `thumb.wikimedia.org`). Det är samma fil från samma källa i lägre upplösning, inte en annan spegel. Alla pixelkoordinater i utdata gäller tumnageln. Gånger 5 816/3 840 = 1,515 ger koordinater i originalet. Geografen bedömer att tumnageln inte ändrar domen, eftersom gravyrens egna ojämnheter (±4–5 px) sätter golvet. Kör ändå om på originalet och kontrollera sha1 före ett bygge. Anropen gick med projektets beskrivande User-Agent ([beslut 2026-11-22](../beslut/2026-11-22-user-agent-och-originalfil.md)). Bilderna sparades utanför repot (`/tmp/ortelius-ra/`) och checkas inte in.

## 3. Nollmeridianen och hur den mättes

1. **Talen längs kanten.** Längs 70° S står längdgradstalen. De står direkt väster om den punkt där deras meridian korsar parallellen: `… 330, 340, 350, 360 | 10, 20, 30 …` (vid x ≈ 1 777, 1 825, 1 873, 1 915, 1 960, 1 997, 2 040 i tumnageln). Längst ut står 190 (x ≈ 465) och 180 vid ovalens kant. Kartan täcker alltså 360°, från 180 i väster via 360/0 i mitten till 180 i öster.
2. **Mittmeridianen** är den enda raka, lodräta meridianen, vid x = 1 914,9 (uppmätt med bildanalys). Talet 360 står precis väster om den, så den är kartans 0/360.
3. **Vad den går igenom.** I Atlanten går linjen genom de östligaste öarna i ögruppen märkt *Las Açores* (en ö ligger på linjen vid x ≈ 1 910, y ≈ 912, en liten precis öster om den). Den går också genom den östra raden av öar vid *Y. de capo Verde* (x ≈ 1 910–1 915, y ≈ 1 125–1 160). Kontrollerat med förstorade utsnitt.
4. **Omräknat till Greenwich.** Enligt Natural Earth 1:10m (`data/land-10m.json`) ligger Azorernas två östligaste öar på 25,9–25,0° V och Kap Verde-öarnas östra öar på 23,3–22,7° V. Geografen har räknat om det och fått samma värden. Ortelius lägger alltså på samma meridian två ögrupper som i dag ligger cirka 2,5° isär. Förskjutningen sattes till mitten av spannet: **kartans längd = Greenwichlängd + 24,5° (±1,5°)**.
5. **24,5° är en konvention.** Ett annat val inom ±1,5° flyttar alla Δlängd-värden i avsnitt 6 lika mycket åt samma håll. Avvikelsen kring Indiska oceanen (6–11°) är mycket större än osäkerheten och står sig.
6. **Kontroll i efterhand.** Kustpunkterna i Europa, Afrika och Atlanten (nio punkter) ger i snitt cirka −1° i längdfel med 24,5°. Den bäst passande förskjutningen för dem vore alltså cirka 23,5°. Det ligger inom spannet. Värdet sattes efter kartans tal och öar, inte efter kusterna.

Ekvatorn är ritad som en dubbellinje med gradskala (cirka 7 px mellan linjerna) och användes inte som kontrollpunkt, eftersom det är oklart vilken linje som är ekvatorn.

## 4. Kontrollpunkterna

**Hur de hittades (bildanalys, `gradnat`):**
- **Parallellerna** är raka och vågräta, med cirka 107,2 px mellan varje 10°, från 80° N (y ≈ 454) till 80° S (y ≈ 2 168). Avståndet är lika stort hela vägen. Bilden lutar cirka 0,15°, och det tas om hand genom att y mäts lokalt vid varje korsning.
- **Meridianerna** är kurvor som möts i polpunkterna. Varje meridian hittades först nära ekvatorn och följdes sedan parallell för parallell mot polen. Mellan två paralleller söktes den raka sträcka som är mörkast jämfört med sträckor 5 px åt sidan. Havet är prickat i gravyren, så enstaka pixlar duger inte.
- **Ovalens kant (kartans ±180, ny efter granskningen).** Kanten är en gradskala, ett band mellan två linjer 6–9 px isär. Den följs på samma sätt som en meridian och gav 27 kantpunkter, från 80° N till 80° S i öster och från 80° N till 40° S i väster. Sydväst om 40° S tappades kanten, och där lästes fyra kantpunkter (50–80° S) av för hand i förstorade utsnitt (±8 px). Spårningen hamnar ibland på den yttre och ibland på den inre linjen i bandet, så kantpunkterna har en osäkerhet på cirka ±5 px. Alla kantpunkter kontrollerades visuellt. 80° N i öster saknas.
- **Kontroll:** längs varje parallell ska x variera jämnt med längden. Punkter som avviker mer än 10 px från en jämn kurva, eller har låg kontrast, underkändes (44 av 486 inne på kartan). Kantpunkterna undantas från den regeln, eftersom en jämn kurva inte kan följa kanten, och kontrollerades i stället visuellt.

**Två uppsättningar:**

| Uppsättning | Punkter | Anpassning / reserv | Fördelning |
|---|---|---|---|
| Expertförslaget (`kontrollpunkter.csv`) | 55 | 37 / 18 (var tredje) | latitud 70, 50, 30, 10, −10, −30, −50, −70; var 50:e längdgrad, förskjutet varannan rad; 22 olika meridianer från −170 till 150 |
| Tät (`kontrollpunkter-tata.csv`) | 473 | 316 / 157 (slumpad tredjedel, fast frö) | alla godkända korsningar inklusive 31 kantpunkter vid ±180, från 80° N till 80° S |

Det fattas en punkt i det glesa rutnätet: 150°/70° N, där ingen godkänd korsning fanns inom ±20°.

## 5. Metod

1. Thin-plate spline (TPS) och polynom av grad 2 och 3 anpassas från pixel (x, y) till kartans (längd, latitud) på anpassningspunkterna.
2. **Inpassningsfelet:** storcirkelavståndet i km mellan reservpunktens rätta läge (kartans eget gradtal) och modellens läge, och samma fel i pixlar på den platta 4096-bilden (11,4 px per grad i både längd och latitud).
3. **Orteliusfelet:** 14 kustpunkter lästes av för hand på kartan (pixel, ±8 px). De förs genom TPS med alla gradnätspunkter och jämförs med dagens läge. Dagens koordinater är ytterpunkter som skriptet räknar fram ur Natural Earth 1:10m i `data/land-10m.json` (public domain, källposten `natural-earth`), till exempel den sydligaste punkten på Afrika. Grönland, Kaliforniska halvön och Sydamerikas sydspets hoppades över, eftersom formen på kartan inte gick att para ihop säkert med dagens udde.
4. **Bilden:** för varje pixel i den ekvirektangulära bilden räknas Greenwichlängden om till kartans längd (+24,5°), och en omvänd TPS (alla 473 punkter) ger var i tumnageln färgen ska hämtas. Färgen hämtas bilinjärt.
5. **Mask (alfa):** polerna norr och söder om 80° tas bort. Ovalens kant (kartans ±180, alltså 155,5° Ö i Greenwich) maskas 2,5° på var sida upp till 50° latitud. Därifrån växer masken linjärt till 8° vid 80°, där punkterna står glest och felet är störst. Masken har en mjuk kant på en halv grad. 87 % av bilden är synlig. Kanterna är kontrollerade i utsnitt av 4096-bilden (x 3 300–4 096, nord och syd): ramen och kantens tal syns inte längre, och meridianerna är inte längre böjda vid sömmen.

## 6. Felen i km

**Inpassningsfelet (gradnätet, reservprovet):**

| Modell | 55 punkter: RMS / median / max | 473 punkter: RMS / median / max |
|---|---|---|
| Thin-plate spline | **215 / 187 / 452 km** | **37 / 18 / 222 km** |
| Polynom grad 3 | 298 / 236 / 650 km | 327 / 233 / 1 023 km |
| Polynom grad 2 | 747 / 756 / 1 136 km | 733 / 564 / 1 775 km |

**Per latitudband (TPS, reservprovet), i km och i pixlar på den platta 4096-bilden:**

| Band | 55 punkter: antal, RMS km, RMS px | 473 punkter: antal | RMS km | median km | max km | RMS px | max px |
|---|---|---|---|---|---|---|---|
| 0–30° | 10, 153 km, 17 px | 66 | 22 | 15 | 88 | 2,4 | 9 |
| 30–60° | 4, 311 km, 50 px | 57 | 26 | 16 | 115 | 4,8 | 24 |
| 60–80° | 4, 230 km, 69 px | 34 | 66 | 31 | 222 | 25,5 | 78 |
| Kanten (170–180° i kartans längd, alla latituder) | 1, 185 km, 22 px | 18 | 71 | 24 | 222 | 24,9 | 78 |

- **"2–3 pixlar" gäller bara nära ekvatorn.** På den platta bilden (Platt vy och affischen) blir samma avstånd i km fler pixlar ju närmare polen man kommer, eftersom en längdgrad är lika bred överallt i bilden. Vid 60–80° är felet i snitt 26 px och som mest 78 px. De största felen ligger vid kanten (70° N vid +180 och 80° S vid −180) och vid 70–80° N. Därför är kantmasken bredare där.
- **Reservprovet är inte helt oberoende, så siffrorna är ett golv.** Anpassnings- och reservpunkterna kommer från samma spårning och samma filter, och 44 av 486 korsningar togs bort som avvikande innan provet delades. Fel som spårningen gör på samma sätt överallt syns inte i provet. TPS utan utjämning går dessutom exakt genom varje anpassningspunkt och kan dras mot en felläst punkt. Lämna-en-utanför över alla 473 punkter ger 25 km RMS och som mest 142 km, och det fångar en del av det.
- Polynomen räcker inte: ovalen böjer meridianerna för mycket.
- **30–60 punkter är för få för den här ovalen.** Med 50° mellan punkterna missar TPS meridianernas böj. Bilden är därför gjord med alla 473 punkter. Gravyren har egna ojämnheter på ±4–5 px (cirka 50 km). Det sätter ett golv, och medianen på 18 km ligger under det.

**Orteliusfelet (kustlinjerna, 14 punkter):** median 312 km, spann 173–1 109 km (RMS 605 km, som dras upp av punkterna kring Indiska oceanen). Alla Δlängd-värden beror på förskjutningen 24,5° ±1,5° (avsnitt 3).

| Kustpunkt | I dag (lon, lat) | Hos Ortelius (lon, lat) | Δ längd | Δ latitud | Avstånd |
|---|---|---|---|---|---|
| Afrikas sydspets (Ortelius: *C. Bone Spei*) | 20,0, −34,8 | 23,0, −35,6 | +3,0° | −0,8° | 286 km |
| Afrikas västspets (*C Verde*) | −17,5, 14,8 | −19,5, 13,0 | −2,0° | −1,7° | 288 km |
| Afrikas horn, östspetsen | 51,4, 10,5 | 57,0, 9,7 | +5,6° | −0,8° | 619 km |
| Europas sydspets vid Gibraltarsundet (mitt emot *Septa*, omläst) | −5,6, 36,0 | −9,2, 36,2 | −3,6° | +0,2° | 321 km |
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

Mönstret: breddgraderna stämmer inom cirka 2°. Längdgraderna stämmer inom 2–4° kring Atlanten, Europa och Afrika. Kusterna kring Indiska oceanen (Arabien, Indien, Sri Lanka och Malackahalvön, fyra punkter) ligger **cirka 800–1 100 km för långt österut**. Kina och Japan är inte mätta, så rapporten säger inget om hela Asien. Avläsningen för hand har en osäkerhet på cirka ±8 px (±80 km), och förskjutningen ±1,5°. Det ändrar inte mönstret. Kustpunkten vid Gibraltarsundet lästes först av vid Lisbona-kusten (2045, 906) och är nu omläst vid sundet (2053, 921), efter geografens påpekande.

## 7. Är felet för stort?

- **Inne på kartan, mellan 60° N och 60° S: nej.** 22–26 km RMS är 2–5 px på 4096-bilden och syns inte på globen i normal zoom.
- **Vid ovalens kant och norr och söder om 60°: ja, utan åtgärd.** Före granskningen fanns inga kontrollpunkter på kanten, och meridianerna blev synligt böjda vid sömmen. Nu finns kantpunkter, och felet där är 66–71 km RMS (cirka 25 px, som mest 78 px). Det är fortfarande för mycket för Platt vy och affischen. Därför är kanten maskad bredare på höga latituder (8° vid 80°), så att det sämst inpassade området inte visas. Det som syns närmast sömmen norr om 60° har ändå större fel än resten av kartan.
- **Med 55 punkter** (215 km, 17–69 px) skulle kartans gradnät synligt glida mot globens. Den varianten ska inte användas.
- **Orteliusfelet** är innehållet, inte ett fel i inpassningen. Det är just det som ska synas när man drar i reglaget: Indien och Arabien hamnar cirka 1 000 km fel. Därför behöver märkningen säga det rakt ut.
- Förslag till gräns, om kartan byggs: inpassningsfelet ska vara under cirka 50 km RMS och under 150 km som mest inom ±60°, och det som syns utanför ±60° ska vara maskat eller märkt som osäkrare. Den täta varianten med kantmasken klarar det.

## 8. Filstorlekar

Webp med alfa (Pillow, `method=6`, `alpha_quality=80`), efter rättningen:

| Storlek | Kvalitet 50 | Kvalitet 65 | Kvalitet 80 |
|---|---|---|---|
| 4096 × 2048 | 1 217 kB | **1 431 kB** | 1 894 kB |
| 2048 × 1024 | 412 kB | **491 kB** | 639 kB |

Incheckat i `data/utkast/ortelius/` (läses inte av appen): båda bilderna i kvalitet 65 (1,43 MB plus 0,49 MB, under gränserna 2 MB och 3 MB) och [förhandsbilden](../../data/utkast/ortelius/forhandsbild.webp) (412 kB). Förhandsbilden visar den inpassade kartan med dagens kust som vit linje och kustpunkterna: vitt är dagens läge och rött Ortelius läge.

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
3. **Kreditrad** som syns när lagret är på (verk, år, gravör, Library of Congress kreditrad, licens och "inpassad av Historia-globen"). `caveat` och källtiteln räcker delvis, men ett eget fält blir tydligare.
4. **Mindre bild för mobilen:** i dag har varje skiva en fil. Ett fält för en 2048-variant behövs, eller en regel som väljer den på små skärmar.

Sömmen ligger på 155,5° Ö (kartans ±180), inte på 180°. Den syns som en tom remsa i västra Stilla havet, 5° bred vid ekvatorn och 16° bred vid 80°. Det är avsiktligt: ingen sömlös tapet.

**Sydlandets text:** masken vid 80° S skär av nedre halvan av bokstäverna i *TERRA AUSTRALIS NONDUM COGNITA* (kontrollerat i förhandsbilden). Raden om sydlandet nedan bör därför bara användas om masken flyttas söderut (till exempel 83° S, med större fel där) eller om texten inte förutsätter att man kan läsa den på globen.

**Märkning, förslag på fem språk** (inte inlagt i `data/ui/`; artigt tilltal i de, es och fr). Inramningen är rättad efter historikern och avviker från texten i issuet ("… inte en felaktig karta"), eftersom rapporten själv mäter att kusterna ligger fel. DasKrokodil avgör vilken text som gäller.

*Lagrets namn*
- sv: Ortelius världskarta 1570 (historisk karta)
- en: Ortelius world map, 1570 (historical map)
- de: Weltkarte von Ortelius, 1570 (historische Karte)
- es: Mapamundi de Ortelius, 1570 (mapa histórico)
- fr : Carte du monde d’Ortelius, 1570 (carte historique)

*Inramning (caveat)*
- sv: Så ritade Ortelius världen 1570. Den visar dåtidens kunskap, inte dagens. Därför ligger vissa kuster fel. Kartan är europeisk: den visar vad europeiska kartmakare kände till och de namn de använde. Många områden som ser tomma eller okända ut var inte tomma. Där bodde människor med egna namn, kunskaper och handelsvägar.
- en: This is how Ortelius drew the world in 1570. It shows the knowledge of its time, not of ours. That is why some coasts are in the wrong place. The map is European: it shows what European mapmakers knew and the names they used. Many areas that look empty or unknown were not empty. People lived there with their own names, knowledge and trade routes.
- de: So zeichnete Ortelius die Welt im Jahr 1570. Die Karte zeigt das Wissen ihrer Zeit, nicht das heutige. Deshalb liegen manche Küsten an der falschen Stelle. Sie ist europäisch: Sie zeigt, was europäische Kartografen wussten, und die Namen, die sie verwendeten. Viele Gebiete, die leer oder unbekannt wirken, waren nicht leer. Dort lebten Menschen mit eigenen Namen, eigenem Wissen und eigenen Handelswegen.
- es: Así dibujó Ortelius el mundo en 1570. Muestra los conocimientos de su época, no los de hoy. Por eso algunas costas están en el lugar equivocado. El mapa es europeo: muestra lo que conocían los cartógrafos europeos y los nombres que usaban. Muchas zonas que parecen vacías o desconocidas no estaban vacías. Allí vivían personas con sus propios nombres, conocimientos y rutas comerciales.
- fr : Voici comment Ortelius dessinait le monde en 1570. La carte montre les connaissances de son époque, pas celles d’aujourd’hui. C’est pourquoi certaines côtes ne sont pas à leur place. Elle est européenne : elle montre ce que savaient les cartographes européens et les noms qu’ils employaient. Beaucoup de régions qui paraissent vides ou inconnues ne l’étaient pas. Des peuples y vivaient, avec leurs propres noms, savoirs et routes commerciales.

*Tidsskiva*
- sv: Kartans år: 1570. Den följer inte tidsreglaget.
- en: Year of the map: 1570. It does not follow the time slider.
- de: Jahr der Karte: 1570. Sie folgt nicht dem Zeitregler.
- es: Año del mapa: 1570. No sigue el control deslizante del tiempo.
- fr : Année de la carte : 1570. Elle ne suit pas le curseur du temps.

*Reglaget*
- sv: Genomskinlighet · en: Transparency · de: Transparenz · es: Transparencia · fr : Transparence

*Kreditrad*
- sv: Abraham Ortelius, Typus Orbis Terrarum, Antwerpen 1570, graverad av Frans Hogenberg. Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier (via Wikimedia Commons), public domain. Inpassad på globen av Historia-globen. Läget avviker i snitt cirka 20–30 km från kartans eget gradnät, mer nära ovalens kant och polerna.
- en: Abraham Ortelius, Typus Orbis Terrarum, Antwerp 1570, engraved by Frans Hogenberg. Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier (via Wikimedia Commons), public domain. Fitted to the globe by Historia-globen. The position differs on average by about 20–30 km from the map’s own grid, more near the edge of the oval and the poles.
- de: Abraham Ortelius, Typus Orbis Terrarum, Antwerpen 1570, gestochen von Frans Hogenberg. Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier (über Wikimedia Commons), gemeinfrei. Von Historia-globen auf den Globus eingepasst. Die Lage weicht im Mittel um etwa 20–30 km vom Gradnetz der Karte ab, mehr am Rand des Ovals und nahe den Polen.
- es: Abraham Ortelius, Typus Orbis Terrarum, Amberes 1570, grabado por Frans Hogenberg. Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier (a través de Wikimedia Commons), dominio público. Ajustado al globo por Historia-globen. La posición se desvía de media unos 20–30 km de la cuadrícula del propio mapa, más cerca del borde del óvalo y de los polos.
- fr : Abraham Ortelius, Typus Orbis Terrarum, Anvers 1570, gravé par Frans Hogenberg. Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier (via Wikimedia Commons), domaine public. Ajustée au globe par Historia-globen. La position s’écarte en moyenne d’environ 20 à 30 km du quadrillage de la carte elle-même, davantage près du bord de l’ovale et des pôles.

*Valfri rad om det södra landet* (kartan skriver själv *Terra Australis nondum cognita*, "det södra landet, ännu inte känt"; se ovan om masken)
- sv: Det stora södra landet är märkt "ännu inte känt" på kartan själv.
- en: The great southern land is marked "not yet known" on the map itself.
- de: Das große Südland ist auf der Karte selbst als „noch nicht bekannt“ bezeichnet.
- es: La gran tierra austral aparece en el propio mapa como «todavía no conocida».
- fr : La grande terre australe est indiquée « pas encore connue » sur la carte elle-même.

Översättningarna är utkast. Ett översättningspass behövs om texterna ska in.

## 10. Förslag till källpost (inte inlagd i `data/sources.json`)

```json
{ "id": "ortelius-1570-typus", "title": "Abraham Ortelius, Typus Orbis Terrarum (Antwerpen 1570, graverad av Frans Hogenberg), ur Theatrum orbis terrarum; skanning Library of Congress, Geography and Map Division, via Wikimedia Commons (File:OrteliusWorldMap1570.jpg)", "url": "https://commons.wikimedia.org/wiki/File:OrteliusWorldMap1570.jpg", "license": "Public domain (Commons: PD-Art, PD-old-auto-expired; Library of Congress: public domain, free to use and reuse)", "checked": "2026-12-02" }
{ "id": "loc-theatrum-1570", "title": "Library of Congress: Theatrvm orbis terrarvm, Antverpiae 1570 (G1006 .T5 1570b), samlingen Parallel Histories: Spain, the United States, and the American Frontier", "url": "https://www.loc.gov/item/98687183/", "license": "Public domain enligt Library of Congress", "checked": "2026-12-02" }
```

I bildlagrets skiva ska det också stå att bilden är **härledd**: "Härledd bild. Historia-globen har passat in originalets pixlar i ekvirektangulär projektion med `tools/ortelius_georeferera.py` (thin-plate spline på 473 korsningar i kartans gradnät och längs ovalens kant, förskjutning 24,5° till Greenwich). Bilden är omsamplad, beskuren och maskad (polerna och ovalens kant), och färgerna kommer från tumnageln på 3 840 px. Den är inte originalet." Vilken licens den härledda bilden får (CC BY 4.0 som `data/`, eller CC0) beslutar DasKrokodil. Originalet är fritt i båda fallen.

## 11. Expertgranskning (2026-12-02, dirigenten körde den)

**Geografen. Dom: bygg smalare.** Inpassningen håller inne på kartan men inte vid ovalens kant norr och söder om cirka 50–60°.
- *Stämmer:* nollmeridianen (geografen räknade om öarnas lägen i Natural Earth och fick samma 24,5° ±1,5°), att inpassningsfelet och Orteliusfelet hålls isär, att den täta varianten är bättre än 55 punkter, och att tumnageln inte ändrar domen.
- *Pekade ut:* (1) inga kontrollpunkter vid kanten, så meridianerna var böjda vid sömmen och ramen med talen 70 och 80 syntes; (2) reservprovet är inte helt oberoende; (3) "2–3 pixlar" gäller bara nära ekvatorn; (4) kustpunkten vid Gibraltarsundet såg felläst ut; (5) kreditradens "som mest 140 km" gällde inte kanten.
- *Rättat:* 31 kantpunkter vid ±180 (27 spårade, 4 avlästa för hand), en kantmask som växer från 2,5° till 8° mellan 50° och 80°, felet redovisat per latitudband i km och px, nya bilder kontrollerade i utsnitt (avsnitt 4–8), en mening om att provet är ett golv, kustpunkten omläst vid sundet (321 km i stället för 422 km) och kreditraden omskriven. Avsnitt 7 säger inte längre "inte för stort" för hela kartan.

**Historikern. Dom: bygg, i den smala form rapporten föreslår.** Tre texträttelser först; inget blockerar.
- *Stämmer:* licensen och Library of Congress-posten (historikern öppnade dem själv), 1570 och Antwerpen, källposterna och texten om den härledda bilden.
- *Pekade ut:* (1) "inte en felaktig karta" krockar med rapportens eget Orteliusfel; (2) "områden som ser tomma ut var inte tomma" gäller inte sydlandet och de polnära delarna; (3) kreditraden saknade Library of Congress egen kreditrad och gravören. Dessutom: "Asien 6–11°" säger mer än som är mätt, medianen bör visas i stället för RMS, och längdfelen beror på förskjutningen. Masken vid 80° S skär av sydlandets text.
- *Rättat:* inramningen på alla fem språk ("Den visar dåtidens kunskap, inte dagens. Därför ligger vissa kuster fel." och "Många områden …"), kreditraden med Library of Congress kreditrad och Frans Hogenberg, "kusterna kring Indiska oceanen cirka 800–1 100 km" i stället för "Asien", medianen 312 km först, och en mening om förskjutningen. Masken vid 80° S är kontrollerad: den skär av nedre halvan av texten (avsnitt 9).

## 12. Ej verifierat

| Vad | Adress | Varför |
|---|---|---|
| Originalfilen (5 816 × 3 961) är inte hämtad och sha1 är inte kontrollerad mot en egen kopia | https://upload.wikimedia.org/wikipedia/commons/e/e2/OrteliusWorldMap1570.jpg | HTTP 429, `Retry-After: 600`, försök 08:36–09:43 och 10:14–10:25 UTC. Tumnageln användes. |
| Library of Congress-postens webbsida (HTML) | https://www.loc.gov/item/98687183/ | HTTP 403 (en kontrollsida, "Just a moment"). Samma post lästes som JSON, och historikern fick HTTP 200 på JSON. |
| Att Commons-bilden är samma blad som Library of Congress skanning av atlasen | https://www.loc.gov/resource/g3200m.gct00003/ | Inte jämfört bild mot bild. Bara numret (`gct00003`) stämmer. |
| Varför Ortelius nollmeridian ligger där den ligger | – | Ingen historisk källa öppnad. Bara det som syns på kartan och läget i Natural Earth används. |
| Vilka enskilda öar linjen går genom | – | Tolkat som "östligaste öarna" efter deras läge i de ritade ögrupperna, inte namngivet. |
| Kustpunkternas läge på kartan | – | Avlästa för hand, ±8 px (cirka ±80 km). |
| Kantpunkterna | – | Spårningen väljer ibland den yttre och ibland den inre linjen i gradskalan (±5 px). Fyra punkter i sydväst är avlästa för hand (±8 px). 80° N vid +180 saknas. |
| Felet som spårningen gör likadant överallt | – | Syns inte i reservprovet, som bygger på samma spårning (avsnitt 6). |
| Om sydlandet och de polnära delarna var obebodda | – | Inte kontrollerat. Därför står det "många områden" i inramningen. |
| Allmaps villkor | – | Inte lästa, enligt uppdraget. Vi georefererar själva. |

## Utdata

- [`tools/ortelius_georeferera.py`](../../tools/ortelius_georeferera.py): delkommandona `kust`, `gradnat`, `valj`, `passa`, `warpa`, `forhandsbild` och `rita`. Körordning: `kust` → `gradnat --bild <tumnagel>` → `valj` → `passa` (och `passa --punkter kontrollpunkter-tata.csv --ut fel-tata.json`) → `warpa --bild <tumnagel>` → `forhandsbild --webp <bild>`. Kör med `python3 -I` när originalbilden läses.
- `data/utkast/ortelius/`: `nollmeridian.json`, `gradnat-alla.csv` (alla 517 korsningar med kontrast, avvikelse och metod), `kontrollpunkter.csv` (55), `kontrollpunkter-tata.csv` (473), `kustpunkter-nutid.json`, `kustpunkter-ortelius.csv`, `fel.json`, `fel-tata.json` (med felet per latitudband), `storlek.json`, de två webp-bilderna och `forhandsbild.webp`.

## Beslut som behövs från DasKrokodil

1. **Inramningstexten:** issuets "… inte en felaktig karta" eller historikerns "Den visar dåtidens kunskap, inte dagens. Därför ligger vissa kuster fel." (avsnitt 9).
2. **Tillägget i bildlagret som eget issue:** reglage för genomskinlighet, fast tidsskiva "kartans år 1570", kreditrad och mobilbild. Det ändrar bildlagrets format (#1325 är stängt).
3. **Licensen för den härledda bilden:** CC BY 4.0 som övriga `data/`, eller CC0.

## Rekommendation till DasKrokodil

Beslutat 2026-12-02: se [docs/beslut/2026-12-02-ortelius-1570-bygg-smalt.md](../beslut/2026-12-02-ortelius-1570-bygg-smalt.md).

**Bygg smalt: ett lager, bara Ortelius 1570, med den täta inpassningen och den breda kantmasken.** DasKrokodil avgör.

Varför:
- Licensen är klar: public domain både på Commons och hos Library of Congress. Historikern har kontrollerat den.
- Inne på kartan är inpassningen god: 22–26 km mellan 60° N och 60° S, ett par pixlar på globen. Vid kanten och nära polerna är den sämre (cirka 66 km, upp till 25 px), och där är kartan därför maskad bredare. Med 30–60 punkter blir felet för stort (215 km).
- Det kartan visar är tydligt och lärorikt: breddgraderna stämmer, men kusterna kring Indiska oceanen ligger cirka 1 000 km för långt österut. Det är precis det som skolfrågan "Vad har de rätt, vad har de fel?" behöver.
- Bilden är liten nog: 1,4 MB för datorn och 0,5 MB för mobilen.

Före bygget: de tre besluten ovan, en ny körning på originalfilen med kontrollerad sha1 när Commons tillåter det, och ett översättningspass på texterna.

Om tillägget i bildlagret inte ska göras nu är en ännu smalare väg möjlig: lägg kartan som en vanlig bildrad med fast genomskinlighet på cirka 60 % och inramningen i teckenförklaringen. Men då följer den tidsreglaget, och det avrådde experterna från. Därför rekommenderas tillägget.
