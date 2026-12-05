# Förslag: punkt på huvudstaden för historiska stater utan känd gräns (#2918, steg 1)

**Datum:** 2026-12-05
**Status:** förslag, väntar på DasKrokodils ok. Ingen kod och ingen data ändras i det här steget.
**Följer av:** beslutet `docs/beslut/2026-12-05-afrika-amerika-fore-1500.md`, punkt 2, och källplanen `docs/granskningar/2026-12-05-kallplan-afrika-amerika-fore-1500.md` (båda i [PR #2916](https://github.com/DasKrokodil/historia-globen/pull/2916), inte på `main` ännu), [#2905](https://github.com/DasKrokodil/historia-globen/issues/2905) och [#2918](https://github.com/DasKrokodil/historia-globen/issues/2918).
**Modellnivå:** Opus (datamodell, källor och nytt visningssätt).

## Sammanfattning

Jag rekommenderar **alternativ A2**: de fem staterna blir vanliga grupper i rikeslagret (`data/empires/index.json`) utan gränsfil, med ett nytt valfritt fält `capitalPoint` på gruppen. Lagret ritar en **romb** (inte cirkel, fyrkant eller stjärna, som redan betyder annat) på huvudstaden de år staten fanns enligt Wikidata. Markören är klickbar som de andra rikesmarkörerna och öppnar en faktaruta med den fasta raden "Ingen känd gräns". `areaKind` används inte, eftersom fältet betyder "inte en stat", och de här är stater.

Det som DasKrokodil behöver godkänna står sist, i avsnitt 6.

---

## 1. Syfte och avgränsning

**Syfte.** Afrika söder om Sahara saknar nästan helt riken på kartan före 1500, eftersom Cliopatria bara har stater med skriftliga belägg, minst 5 000 km² och minst 50 år (källplanen, avsnitt 2). En fylld yta ritad för hand vore påhittad. En punkt på huvudstaden visar att staten fanns, var dess centrum låg och när, utan att påstå något om gränsen.

**Avgränsning (pilot).**
- Högst fem stater: Kungariket Zimbabwe, Kungariket Mapungubwe, Sultanatet Kilwa, Kungariket Benin och Jolofriket.
- Koordinat och årtal ur Wikidata (CC0, [Wikidata:Licensing](https://www.wikidata.org/wiki/Wikidata:Licensing)). Där källor skiljer sig står det i `note`.
- Bara rikeslagret. Inga krig, turer, fun facts, flaggor, symboler eller ytkurvor kopplas till punkterna i piloten.
- Arkeologiska kulturer (Nok, Mississippikulturen med flera) och platser (Cahokia) omfattas inte; de blir händelser enligt beslutet, punkt 5.

### Kontroll i Wikidata (öppnad 2026-12-05)

Jag öppnade posterna via `Special:EntityData/<Q>.json` med en generisk User-Agent. Wikidatas sökgränssnitt (`w/api.php`) svarade "too many requests" två gånger; det påverkade bara en sökning, inte posterna nedan. Allt i tabellen är avläst i de öppnade posterna. Det som inte står i en öppnad post är markerat **ej kontrollerat**.

| Stat | Post | P31 (är ett) | Start P571 / slut P576 (precision år) | Huvudstad P36 | Koordinat (lon, lat) |
|---|---|---|---|---|---|
| Kungariket Zimbabwe | [Q596092](https://www.wikidata.org/wiki/Q596092) | historisk stat (Q3024240), kungarike/realm (Q1250464) | 1220 / 1450 | **saknas i posten** | **saknas i posten**. Posten för Stora Zimbabwe, [Q209217](https://www.wikidata.org/wiki/Q209217), har P625 [30.933, −20.27], och dess engelska beskrivning säger att staden "was once the capital of the Kingdom of Zimbabwe". Det är en beskrivning, inte ett P36-påstående |
| Kungariket Mapungubwe | [Q98085401](https://www.wikidata.org/wiki/Q98085401) | kungarike (Q417175), historisk stat (Q3024240) | 1075 / 1220 | **saknas i posten** | postens egen P625: [29.2389, −22.1925] |
| Sultanatet Kilwa | [Q3107156](https://www.wikidata.org/wiki/Q3107156) | sultanat (Q12759805), historisk stat (Q3024240) | 957 / 1513 | Kilwa Kisiwani ([Q1741475](https://www.wikidata.org/wiki/Q1741475)) | huvudstadens P625: [39.51722, −8.98173]; postens egen P625: [39.52278, −8.95778] (cirka 2,7 km isär) |
| Kungariket Benin | [Q171203](https://www.wikidata.org/wiki/Q171203) | historisk stat (Q3024240), "traditional state in Nigeria" (Q18920569), realm (Q1250464, med slut 1897) | 1170 / 1897 | Benin City ([Q320704](https://www.wikidata.org/wiki/Q320704)) | huvudstadens P625: [5.6145, 6.3176]; postens egen P625: [5.6, 6.31667] |
| Jolofriket | [Q760893](https://www.wikidata.org/wiki/Q760893) | historisk stat (Q3024240, rangordning "preferred", med kvalifikatorn starttid 1549), imperium (Q48349) | 1350 / 1549 | Linguère ([Q3233968](https://www.wikidata.org/wiki/Q3233968)) | huvudstadens P625: [−15.1108, 15.3958] |

Alla fem är alltså **stater** i Wikidata (P31 historisk stat). Iakttagelser som påverkar utformningen:

- **Benin:** postens engelska beskrivning säger "(1180–1897)", men P571 säger 1170. Samma post är oense med sig själv; det ska stå i `note` (som källplanen redan säger).
- **Benin City** har i Wikidata P571 1899 och beskrivningen "capital city of Edo State, Nigeria", och **Linguère** beskrivs som "departmental capital in Senegal". Huvudstadsposterna är alltså nutida orter. Det är just risken att punkten läses som en nutida plats (avsnitt 5).
- **Jolofriket** har ingen svensk etikett i Wikidata. Det svenska namnet "Jolofriket" (källplanen) behöver en annan källa: **ej kontrollerat**.
- **Zimbabwe och Mapungubwe** saknar P36. För Mapungubwe finns postens egen koordinat; för Zimbabwe bara Stora Zimbabwes koordinat och en beskrivning. Se fråga 3 i avsnitt 6.
- **Andra källor:** inget annat än Wikidata är öppnat i det här passet. Historiska årtal ur Wikipedia eller forskning är **ej kontrollerade** här, och nivån kan därför bli högst `source-checked`.
- **Repot har redan händelser** på samma platser: `mapungubwe-riket` (1000–1300, `edtf` "1000~/1300~", samma koordinat som Q98085401), `stora-zimbabwe` (1201–1500, Q209217, [30.933, −20.27]) och `kilwa-pa-sin-hojd` i [data/handelser/1-1499.json](../../data/handelser/1-1499.json) (rad 436–441, 561 och 565). Mapungubwe-händelsens årtal skiljer sig från statens årtal i Wikidata (1075–1220). Det är inte nödvändigtvis fel, eftersom händelsen gäller bosättningen och inte staten, men det syns för besökaren och ska förklaras i statens `note`.

## 2. Hur dagens punkter i rikeslagret fungerar

Rikeslagret har redan **två** sorters punkter, och huvudstäderna är en tredje markör. Alla ritas på den platta lagerbilden (beslut 4).

### 2a. Små stater som punkt (#722, [beslutet 2026-11-07](../beslut/2026-11-07-sma-stater-punkter-722.md))
- **Data:** `polity.point = true` i rikets fil, satt av `tools/riken.py` (`'point': True` i `GROUPS`, till exempel [tools/riken.py](../../tools/riken.py) rad 2759–2807). Staten har en **riktig gräns** ur Natural Earth; punkten är bara hur den ritas.
- **Layout:** [js/layers/areas.js](../../js/layers/areas.js) rad 216–221 lägger punkten på `period.label` före alla namn, och rad 316–326 sätter namnet till höger eller vänster från zoomnivån "Världsdel".
- **Ritning:** rad 557–574: fylld cirkel i statens färg med pergamentring och mörk kontur.
- **Klick:** via gränsen (polygonen), som vilket rike som helst: `empireChoicesAt` i [js/main.js](../../js/main.js) rad 148–162 slår upp området med `areaAt`.

### 2b. Försvunna länder utan gräns (#72, Neutrala Moresnet)
- **Data:** gruppen i `data/empires/index.json` har ingen `file`, `polities: []` och `vanished.point` (GeoJSON `Point`) med `founded`, `dissolved`, `edtf`, `note`, `sources` och `review` ([docs/datamodell.md](../datamodell.md) rad 420–432). Valideraren godtar en grupp utan fil när `vanished.point` finns ([scripts/validate-site.py](../../scripts/validate-site.py) rad 335–338).
- **Tid:** `update()` visar punkten när `founded ≤ år ≤ dissolved` och `review` får visas ([js/layers/areas.js](../../js/layers/areas.js) rad 391–392). Året kommer från `s.areaYear` (rad 82–85), så "ett år styr allt" och tidsintervallet gäller.
- **Layout:** rad 308–315. **Punkten syns bara på den närmaste zoomnivån** (rad 312: `v.level < ZOOM_LEVELS.length - 1` hoppar över den), utom i Fokus.
- **Ritning:** rad 541–556: ring med prick i landets färg och namnet till höger. Kommentaren säger att ringen betyder att området är **för litet** för kartan.
- **Klick:** **ingen** klickbar markör. `marks()` (rad 164 ff.) ger bara medaljer till 3D-markörerna, och `empireChoicesAt` hoppar över grupper utan fil ([js/main.js](../../js/main.js) rad 153). Landet nås via Fokus, fliken Försvunna länder ([js/focus/empire.js](../../js/focus/empire.js) rad 50–55), där årtalen står med texten `focus.mapPoint` ("punkt på kartan", rad 12–13).
- **Faktaruta:** `kind: 'vanished'` med ram för årtal, föregångare och efterträdare ([js/controllers/facts.js](../../js/controllers/facts.js) rad 106–110).

### 2c. Huvudstäder (#474) och kulturområden (#1300)
- Huvudstäder (`capitals` på gruppen) ritas som en pergamentfyrkant, **bara när man följer riket i Fokus** (rad 334 ff., 400–406 och 525 ff.).
- Kulturområden (`areaKind`, [beslutet 2026-11-13](../beslut/2026-11-13-omraden-som-inte-ar-stat-1300.md), [2026-11-16](../beslut/2026-11-16-areakind-1300.md)) betyder uttryckligen "område som inte var en stat" (`facts.kind.area` i `data/ui/sv.json` rad 411). Valideraren förbjuder `capitals`, `symbol` och flaggor för dem (rad 344–353), och lagret ger dem ingen medalj (areas.js rad 40).

### Slutsats
Det närmaste mönstret är Neutrala Moresnet (grupp utan fil, en punkt, källornas årtal). Men det duger inte rakt av: punkten syns bara inzoomat, går inte att klicka på kartan, ringen betyder "för litet" och inte "gräns okänd", och gruppen hamnar under Försvunna länder bland Preussen och Jugoslavien.

## 3. Alternativ

| | A1: återanvänd `vanished.point` | **A2: nytt fält `capitalPoint` i rikeslagret (rekommenderas)** | B: platskort eller nytt punktlager | C: händelser |
|---|---|---|---|---|
| Datamodell | Ingen ny nyckel; men "försvunnet land" med föregångare och efterträdare passar dåligt | Ett nytt valfritt fält på gruppen, samma form som `vanished` utan släktband. Ingen ny fil, ingen ny kategori | Ny datafil eller nya poster i `data/platser.json`, som har **dagens** gränser ([js/layers/places.js](../../js/layers/places.js) rad 1–3) | Ingen ändring; vanliga poster i `data/handelser/` |
| Ekvirektangulär rendering (beslut 4) | Ritas redan på lagerbilden | Ritas på lagerbilden i `drawOverlay`, klickbar 3D-markör ovanpå, som medaljerna (`empiremarks.js`). Bryter inget | Nytt lager måste göra samma sak; mer kod | Redan löst av händelselagret |
| Ett år styr allt (beslut 3) | Ja (rad 391–392) | Ja, samma filter på `s.areaYear`; tidsintervall ger slutåret som för riken | Ja, men nytt lager att koppla | Ja |
| Syns utzoomat | **Nej** (bara närmaste zoom) | Ja, markören alltid; namnet från "Världsdel" när det finns plats (som #722) | Beror på lagret | Ja, men konkurrerar med andra händelser och kan klustras bort |
| Klick och tangentbord | Bara via Fokus | 3D-markör med osynlig knapp (som `empiremarks.js` rad 1–6), Fokus och teckenförklaringen | Nytt | Finns |
| Rätt betydelse | Fel ord ("Försvunnet land"), ringen betyder "för litet" | Egen markör och egen rad "Ingen känd gräns" | Platskort betyder "dagens plats"; störst risk för misstolkning | En stat som varade i hundratals år blir en "händelse"; ingen plats i Fokus under Riken. Beslutet punkt 2 säger rikeslagret |
| Fem språk | Få nya nycklar | Cirka 8 nya nycklar (avsnitt 4f) | Många | Inga nya nycklar, men titel och sammanfattning per stat |
| Mobil 400 px och Platt karta | Ritas redan i båda | Samma ritväg i båda; markörens storlek i skärmpixlar i Platt karta (`FLAT_MEDAL_PX`, areas.js rad 99) | Nytt | Finns |
| Storlek | Liten, men fel resultat | Liten till mellan | Stor | Minst, men fel visningssätt |

`areaKind` med ett nytt värde (till exempel `"capital"`) **avråder jag från**: fältet betyder "inte en stat", och valideraren förbjuder då huvudstad. Det vore tvärtemot vad Wikidata säger om de fem.

## 4. Rekommendation: A2, i detalj

### 4a. Datamodell (förslag, exempel för Sultanatet Kilwa)

Exemplet visar bara formen. Värdena är de jag läste i Wikidata ovan, men posten läggs **inte** in i det här steget, och källornas id finns inte i `data/sources.json` än.

```json
{
  "id": "sultanatet-kilwa",
  "name": { "sv": "Sultanatet Kilwa", "en": "Kilwa Sultanate" },
  "color": "#b07a3a",
  "from": 957,
  "to": 1513,
  "polities": [],
  "capitalPoint": {
    "wikidata": "Q3107156",
    "point": { "type": "Point", "coordinates": [39.5172, -8.9817] },
    "capital": { "name": { "sv": "Kilwa Kisiwani", "en": "Kilwa Kisiwani" }, "wikidata": "Q1741475" },
    "founded": 957,
    "dissolved": 1513,
    "edtf": "0957/1513",
    "precision": 9,
    "note": {
      "sv": "Wikidata anger 957–1513. Staten har ingen känd gräns i någon öppen källa vi använder, så kartan visar bara huvudstaden. Wikidatas egen punkt för sultanatet ligger cirka 2,7 km från Kilwa Kisiwani; kartan använder huvudstadens punkt."
    },
    "sources": ["wd-kilwa-sultanate", "wd-kilwa-kisiwani"],
    "review": "source-checked"
  },
  "facts": { "sv": "…" }
}
```

Fältens betydelse:
- `capitalPoint` finns bara på en grupp **utan** `file`. Det gör gruppen till en stat utan känd gräns. Ingen grupp har både `capitalPoint` och `vanished` eller `areaKind`.
- `point`: huvudstadens P625 via statens P36. Saknas P36 får man ta postens egen P625 bara med DasKrokodils ok (fråga 3) och med `pointSource: "state"` i stället för `capital`, så att faktarutan kan säga "Wikidatas punkt för staten" i stället för "huvudstaden".
- `founded`/`dissolved`: Wikidatas P571/P576 (P580/P582 om de saknas), som astronomiska år. Före vår tideräkning läggs 1 till vid import (gäller inte de fem).
- `edtf` och `precision`: Wikidatas precision. Är den grövre än år (århundrade, decennium) skrivs det i `edtf` (till exempel `"12XX/13XX"`) och visas som "1200-talet".
- `note`: alltid när källorna skiljer sig, till exempel för Benin: "Wikidata anger 1170 som grundår men 1180 i sin beskrivning av samma post. Källorna skiljer sig." och för Mapungubwe att händelsen `mapungubwe-riket` har 1000–1300. Formuleringarna skrivs och kontrolleras i bygget, inte här.
- `review`: högst `source-checked` i piloten, eftersom bara Wikidata är öppnad. `two-sources` först när årtal och plats jämförts med en andra, oberoende källa och stämmer.
- `from`/`to` på gruppen = `founded`/`dissolved` (som för Neutrala Moresnet), så att laddning, tidsspann (`spanOf`) och Fokus fungerar utan specialfall.
- `facts` är **obligatoriskt** (som för kulturområden): valideraren kräver faktaruta för en grupp med `capitalPoint`.
- Inte tillåtet i piloten: `symbol`, `flags`, `capitals`, `modernState`, `polityFacts`, `lineage`, och krig som pekar på gruppen.

Varför ett nytt fält och inte `vanished`: `vanished` styr fliken Försvunna länder, kräver föregångare och efterträdare och har kortet "Försvunnet land". För medeltida stater i Afrika finns inga sådana släktband kontrollerade, och ordet passar dåligt bredvid Jugoslavien och Sovjetunionen.

### 4b. Vad som visas när året ligger inom statens år

- **Kartan (globen och Platt karta):** en romb på huvudstaden när `founded ≤ år ≤ dissolved` (i tidsintervall: slutåret, som för riken). Utanför åren syns ingenting.
- **Utzoomat:** bara romben. **Från zoomnivån Världsdel:** namnet bredvid när det finns plats, som för små stater (#722). Romben tas i layouten före namnen, så att den aldrig döljs av ett rikesnamn.
- **Pekare:** namnet och årtalen i verktygstipset, som för riken.
- **Klick eller tryck:** faktarutan (4e).
- **Fokus:** gruppen listas under **Riken**, med undertexten "punkt på huvudstaden · 957–1513" i stället för kartdatans spann. Följer man staten zoomar globen till punkten (som Neutrala Moresnet, [js/focus/empire.js](../../js/focus/empire.js) rad 35–36).
- **Teckenförklaringen:** en rad "Stat utan känd gräns (punkt på huvudstaden)" med romben, bara när någon sådan punkt syns.
- **Samtidigt-listan, krig, fun facts och ytkurvan:** inget i piloten.

### 4c. Hur punkten skiljs från en gräns och från andra markörer

| Markör | Betyder | Form |
|---|---|---|
| Rike | känd gräns ur Cliopatria | fylld yta med kant |
| Kulturområde (#1300) | inte en stat, modellerad utbredning | svag fyllning med ringmönster |
| Liten stat (#722) | känd gräns, för liten | fylld cirkel med pergamentring |
| Försvunnet land utan gräns (#72) | för litet, saknas i Cliopatria | ring med prick |
| Huvudstad (#474) | huvudstaden när man följer ett rike | pergamentfyrkant |
| Huvudland (#74) | moderlandet i ett välde | mässingsstjärna |
| **Stat utan känd gräns (förslag)** | **staten fanns, gränsen är okänd** | **romb i statens färg med mörk kontur och en liten pergamentprick i mitten** |

- Skillnaden är **formen**, inte bara färgen (WCAG 1.4.1, som i beslutet 2026-11-13 punkt 4).
- Ingen gloria, ring eller tonad yta runt punkten: en sådan skulle läsas som statens storlek.
- Faktarutan har alltid den fasta raden **"Ingen känd gräns"** med en kort förklaring (4e).
- Exakt storlek och kontrast bestäms i bygget och kontrolleras av `ux-tillganglighet` vid 400 px.

### 4d. Osäkra årtal

- Årtalen visas som Wikidata anger dem, med `formatYearSpan` som för riken, och med orden "enligt Wikidata" i faktarutan. Inga påhittade "cirka"; men har Wikidata precision århundrade eller decennium visas det så ("1200-talet").
- Där källorna skiljer sig syns rutan "Källorna skiljer sig" (`note`), som för händelser och försvunna länder.
- Punkten tänds och släcks på de exakta åren `founded`/`dissolved`; den har ingen mjuk övergång som riken (#78), eftersom det inte finns någon gräns som ändras.

### 4e. Faktarutan (utkast på svenska, inga nya påståenden)

Rubrik: **Sultanatet Kilwa** · märke "Stat utan känd gräns".

Fast rad (gränssnittstext, samma för alla): *"Ingen känd gräns. Punkten visar huvudstaden enligt Wikidata, inte hur stor staten var."*

Postens text (`facts.sv`, utkast som bara upprepar det Wikidata säger): *"Sultanatet Kilwa var enligt Wikidata ett sultanat från 957 till 1513, med huvudstaden Kilwa Kisiwani."*

Därefter: årtal, huvudstad (med ortens nutida land bara om en källa säger det), ruta "Källorna skiljer sig" när `note` finns, och källorna. Mer innehåll (handel, byggnader) läggs till först i ett eget pass med öppnad källa, och kan då hämtas från de befintliga händelserna.

För elever upp till 13 år gäller du-form och högst två korta meningar ([beslutet 2026-11-08](../beslut/2026-11-08-tilltal-efter-alder.md)).

### 4f. Nycklar i `data/ui/*.json` (alla fem språken i bygget; texterna skrivs inte här)

| Nyckel | Används till |
|---|---|
| `facts.kind.capitalPoint` | märket i faktarutan och kortet ("Stat utan känd gräns") |
| `facts.capitalPoint.noBorder` | den fasta raden "Ingen känd gräns …" |
| `facts.capitalPoint.capital` | "Huvudstad: {name}" |
| `facts.capitalPoint.statePoint` | när punkten är statens egen och inte huvudstaden (bara om fråga 3 blir ja) |
| `focus.capitalPoint` | undertexten i Fokus ("punkt på huvudstaden") |
| `legend.capitalPoint` | raden i teckenförklaringen |
| `aria.capitalPoint` | skärmläsartexten för markören ("{name}, stat utan känd gräns, {span}") |
| `sources.capitalPoint` | rubriken under Om källorna ("{name}: årtal och huvudstad") |

Dessutom: termen "stat utan känd gräns" i [docs/ordlista-oversattning.md](../ordlista-oversattning.md), och de fem staternas namn på `sv` och `en` i `index.json` (övriga språk enligt översättningsreglerna). Antalet oöversatta texter får inte öka.

## 5. Risker

1. **Läses som en nutida plats.** Huvudstadsposterna i Wikidata är nutida orter (Benin City, Linguère). Motåtgärd: punkten syns bara under statens år, faktarutan säger "huvudstaden enligt Wikidata" och "ingen känd gräns", och ortens nutida namn står bara där en källa stöder det.
2. **Okända gränser.** En punkt kan ändå uppfattas som "hela staten låg här". Motåtgärd: ingen ring eller yta runt punkten, fast rad i faktarutan, egen rad i teckenförklaringen.
3. **Saknad huvudstad i Wikidata (Zimbabwe, Mapungubwe).** Att använda postens egen punkt eller en ruinstads punkt är en tolkning. Kräver DasKrokodils ok (fråga 3) eller att staten byts mot en reserv med P36 (källplanen: till exempel Oyoriket, Q849623, som har Oyo-Ile som huvudstad där).
4. **Krock med befintliga händelser.** Stora Zimbabwe, Mapungubwe och Kilwa har händelser på nästan samma punkt. Markörerna kan täcka varandra, och årtalen skiljer sig (Mapungubwe 1000–1300 mot 1075–1220). Layouten låter händelser med företräde gå först (keepouts); romben flyttas inte bort från huvudstaden utan döljs hellre namnlös. `note` förklarar skillnaden.
5. **Fokus och sök.** En grupp utan fil får inte bryta Fokus, sök, länkar (`f=empire:<id>`) eller `loadEmpire`. Neutrala Moresnet visar att det går, men flera ställen kontrollerar `g.file` ([js/focus/empire.js](../../js/focus/empire.js) rad 13 och 45, [js/controllers/facts.js](../../js/controllers/facts.js) rad 81, 102, 122–128) och behöver en gren för `capitalPoint`.
6. **Granskning före release.** `historiker` (med `geograf` för punkterna) och [`antropolog`](../../.claude/agents/antropolog.md) granskar faktarutor, namn och `note` i batch före release; antropologen särskilt att ingen stat eller folk framställs utifrån eller exotiserande, och att "Jolofriket" och andra namn har källa. `ux-tillganglighet` granskar romben, kontrasten, tangentbord och skärmläsare och 400 px, eftersom gränssnittet ändras. Översättningspass för de nya nycklarna.
7. **Spridning.** Piloten får inte bli ett sätt att lägga in hundratals stater utan granskning. Fler än de fem kräver ett nytt ok från DasKrokodil efter utvärdering.

## 6. Byggplan och vad DasKrokodil behöver godkänna

### Byggplan (efter ok; ett byggissue med `redo`)

| Steg | Innehåll | Filer | Storlek |
|---|---|---|---|
| 1. Format utan data | Beslutsfil om `capitalPoint`. Valideraren godtar grupp utan fil med `capitalPoint`, kräver `facts`, `sources`, `review` och förbjuder symbol, flaggor, huvudstäder och krig. `tools/riken_bevara.py` behåller fältet (`KEEP`), `tools/dela_data.py` för det vidare. Lagret: filter på åren, layout, romben i `drawOverlay`, klickbar 3D-markör, teckenförklaring, Fokus, faktaruta, sök och Om källorna. Nycklarna i alla fem språkfilerna. Test i `tests/webblasare.mjs` för markören vid 400 px och i Platt karta | `docs/beslut/2026-12-xx-…md`, `scripts/validate-site.py`, `tools/riken.py`, `tools/riken_bevara.py`, `tools/dela_data.py`, `js/layers/areas.js`, `js/layers/empiremarks.js`, `js/main.js`, `js/focus/empire.js`, `js/controllers/facts.js`, `js/ui/panel.js`, `js/ui/legend.js`, `js/ui/sources.js`, `js/ui/poster.js` (kontrolleras), `data/ui/*.json`, `docs/datamodell.md`, `docs/arkitektur.md`, `docs/ordlista-oversattning.md`, `tests/` | mellan (cirka 300–500 rader) |
| 2. Pilotdata | De fem staterna (eller reserver enligt fråga 3) med källor i `data/sources.json`, `note` där källor skiljer sig, `review: source-checked`, svenska faktarutor; översättningar i samma pull request. `python3 tools/dela_data.py`, `tools/oversattning.py` | `data/empires/index.json`, `data/sources.json`, `data/genererat/`, `data/oversattning.json`, README:ns licensavsnitt om en ny källa behövs (Wikidata finns redan) | liten |
| 3. Granskning och utvärdering | `historiker`, `geograf`, `antropolog`, `ux-tillganglighet`, översättningspass; kort utvärdering av piloten innan fler stater | `docs/granskningar/` | liten |

### Det här behöver DasKrokodil godkänna

1. **Alternativ A2:** stater utan känd gräns i rikeslagret med det nya fältet `capitalPoint` (inte `areaKind`, inte `vanished`, inte platskort, inte händelser).
2. **Utseendet:** en romb på huvudstaden, synlig på alla zoomnivåer, med fast rad "Ingen känd gräns" i faktarutan och en egen rad i teckenförklaringen; listad under Riken i Fokus.
3. **Staterna utan huvudstad i Wikidata:** får Mapungubwe visas på Wikidatas egen punkt för staten, och Zimbabwe på Stora Zimbabwes punkt (Q209217, vars beskrivning säger att den var huvudstad)? Eller byts de mot stater som har P36, till exempel Oyoriket?
4. **Ordet** "stat utan känd gräns" (det slutliga ordet och översättningarna avgörs i bygget med `sprak-*`).
5. **Byggplanen** ovan: först format, sedan pilotdata, högst fem stater, och inga fler utan nytt ok.

---

Underlag: [docs/referens/arkitektur-beslut.md](../referens/arkitektur-beslut.md), [docs/arkitektur.md](../arkitektur.md), [docs/datamodell.md](../datamodell.md), [docs/referens/datamodell-kort.md](../referens/datamodell-kort.md), [beslutet om små stater](../beslut/2026-11-07-sma-stater-punkter-722.md), [beslutet om områden som inte är en stat](../beslut/2026-11-13-omraden-som-inte-ar-stat-1300.md), [expertgranskningen av #1300](2026-11-13-expertgranskning-1300.md), [js/layers/areas.js](../../js/layers/areas.js), [data/empires/index.json](../../data/empires/index.json).
