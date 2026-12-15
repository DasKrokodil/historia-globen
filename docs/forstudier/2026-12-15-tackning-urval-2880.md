# Förstudie: täckning Afrika, Asien 1300–1400-tal och sport efter 1872 (#2880)

**Status:** FÖRSLAG till DasKrokodil. Ingenting är skrivet i `data/`. Urvalen ligger i `docs/utkast/issue-2880/` och läses inte av appen. Gjord av Claude Code 2026-12-15 (#2880, uppföljning av #2782). Mätt på `main` d261a26 (3 093 händelser med punkt) med `python3 tools/tackning.py` och `tools/tackningsrapport.py`.

## Kort

- **71 kandidater** i tre urvalsfiler, **6 byggbatcher** om 10–15 händelser (högst 20 per PR).
- Varje kandidat har år och plats ur en **öppnad källa** (engelsk Wikipedia som råtext, ordagrant citat i tabellen). Allt är sekundärkälla, alltså högst `source-checked`. Ingen andra källa (`two-sources`) är beställd ännu.
- Det räcker inte för att nå målet: urvalet flyttar Afrikas andel från 14,9 % till cirka 15,5 %, och Asien 1300–1400-tal från 30 till 54. Det är en rimlig första omgång, inte slutpunkten.

| Område | Fil | Kandidater | Reserver | Batcher |
|---|---|---:|---:|---|
| Afrika | [urval-afrika.md](../utkast/issue-2880/urval-afrika.md) | 22 | 15 | 11 + 11 |
| Asien 1300–1400-tal | [urval-asien.md](../utkast/issue-2880/urval-asien.md) | 24 | 9 | 11 + 13 |
| Sport efter 1872 | [urval-sport.md](../utkast/issue-2880/urval-sport.md) | 25 | 15 | 15 + 10 |

## 1. Luckorna i dag

### Afrika: kategori × period (alla Afrikas händelser, 461 st)

| Kategori | Förhistoria | Antiken | Medeltid | Tidigmodern | 1800-tal | 1900-tal | 2000-tal | Summa |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| natur | 3 | 5 | 1 | 3 | 1 | 15 | 5 | 33 |
| manniskan | 19 | 7 | 3 | **0** | **0** | **0** | 2 | 31 |
| civilisationer | 3 | 12 | 19 | 15 | 14 | 27 | 5 | 95 |
| religion | 3 | 4 | 11 | 3 | 3 | 5 | 1 | 30 |
| vetenskap | 5 | 7 | 3 | 3 | 2 | 9 | 4 | 33 |
| upptackter | 1 | 3 | 3 | 1 | 1 | 3 | 1 | 13 |
| krig | **0** | 3 | 3 | 10 | 15 | 34 | 3 | 68 |
| kultur | 15 | 15 | 8 | 6 | 3 | 12 | 7 | 66 |
| sport | **0** | 3 | 1 | 2 | 3 | 3 | 2 | 14 |
| ekonomi | 5 | 3 | 5 | 3 | 7 | 5 | 1 | 29 |
| halsa | 2 | 4 | 2 | 2 | 4 | 5 | 1 | 20 |
| klimat | 3 | 2 | 1 | 2 | 1 | 1 | 2 | 12 |
| katastrofer | 1 | 1 | 3 | 1 | 1 | 1 | **0** | 8 |
| rymden | 1 | **0** | 1 | **0** | 4 | 3 | **0** | 9 |
| **Summa** | **61** | **69** | **64** | **51** | **59** | **123** | **34** | **461** |

(Perioderna följer `tools/tackningsrapport.py`; `manniskan` väntas inte efter 1500, beslut 2026-11-27.)

Världsdelsandelar: Afrika **461 av 3 093 (14,9 %)**, Europa 1 210 (39 %), Asien 721 (23 %), Amerika 439 (14 %), Oceanien 262 (8,5 %). Afrikas andel av landytan är cirka 22 %. Per period ligger Afrika på 12–19 %; sämst är tidigmodern tid (12 %) och 1800-talet (13 %). Av sekelrapporten (`tools/tackning.py`): Afrika har 16 händelser på 1300-talet och 11 på 1400-talet, men söder om Sahara finns **9 händelser totalt åren 500–999, 14 åren 1000–1299 och 6 på 1300-talet**. Krig står för 68 av 461 och 1900-talet för 123: bilden är tung på modern tid och krig.

### Asien 1300–1400-tal: kategori × sekel (sekel = startår // 100, som i `tackning.py`)

| Kategori | 1300-talet | 1400-talet | Summa |
|---|---:|---:|---:|
| natur | **0** | **0** | 0 |
| manniskan | **0** | 1 | 1 |
| civilisationer | 6 | 1 | 7 |
| religion | 1 | 3 | 4 |
| vetenskap | 1 | 1 | 2 |
| upptackter | **0** | 2 | 2 |
| krig | **0** | 1 | 1 |
| kultur | 2 | 5 | 7 |
| sport | 1 | 1 | 2 |
| ekonomi | **0** | 1 | 1 |
| halsa | 1 | **0** | 1 |
| klimat | 1 | **0** | 1 |
| katastrofer | 1 | **0** | 1 |
| rymden | **0** | **0** | 0 |
| **Summa** | **14** | **16** | **30** |

Samma sekel i Europa: 39 och 39. Asien har alltså 30 händelser mot Europas 78 under de två sekeln (38 %). Sex kategorier är tomma eller har en enda händelse i hela intervallet (natur, rymden, människan, krig, ekonomi, klimat; de två första är helt tomma). (Tabellen i issuet räknar 15 + 15 med `tackningsrapport.py`, som låter 1300-talet vara 1301–1400; skillnaden är en händelse som flyttar mellan sekel.)

### Sport efter 1872: period × världsdel

Sport har 86 händelser totalt, varav **33 efter 1872**.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Summa |
|---|---:|---:|---:|---:|---:|---:|
| 1873–1899 | 3 | 2 | **0** | 1 | 1 | 7 |
| 1900–1945 | 4 | **0** | **0** | 2 | **0** | 6 |
| 1946–1999 | 5 | 4 | 3 | 2 | 1 | 15 |
| 2000–2026 | **0** | 1 | 2 | 1 | 1 | 5 |
| **Alla** | **12** | **7** | **5** | **6** | **3** | **33** |

## 2. Vilket mål som rimligen gäller

Riktlinje #1269 (flera sekel, minst tre kategorier utöver krig) är en golvregel, inte ett mål. Mitt förslag:

- **Afrika:** golvet (minst 3 icke-krigskategorier per sekel) har jag inte mätt per sekel här; tunnast är 500–1300-talen söder om Sahara (9, 14 och 6 händelser). Andelen 14,9 % ligger långt under 22 % av landytan. Att nå 22 % kräver cirka **280 händelser till**; det är ett flerårsmål och rimligt är att mäta framsteg i andel per period snarare än en total. Efter denna omgång: **489 av 3 164 (15,5 %)**.
- **Asien 1300–1400-tal:** minst **25 per sekel** (i dag 14 och 16, Europa har 39). Efter denna omgång: 28 och 26 (54 totalt, nu 30). Kategorierna `natur`, `rymden` och `klimat` förblir tomma och bör tas som egna temaspår, inte tvingas in.
- **Sport efter 1872:** minst **10 per period** och minst **2 per världsdel och period från 1900**. Efter denna omgång: 33 → 58 (1873–99: 11, 1900–45: 13, 1946–99: 23, 2000–26: 11), så alla fyra perioder når 10. Andra delmålet nås inte helt: 1900–1945 får Asien 0 → 1 (Fjärran Östern-spelen 1913) och Afrika 0 → 1 (Comrades 1921), alltså under 2. Det kräver fler källor för tiden före 1946.

Bedömningen att 22 % är det långsiktiga målet är min; det är en fråga för dig (se Frågor).

## 3. Urvalet i korthet

**Afrika (22).** Fakhr al-Din-moskén (1269) och andra tidiga ställen söder om Sahara är få och bygger nästan helt på engelska Wikipedia; fem händelser före 1500. Spridning: religion 4, ekonomi 3, civilisationer 3, kultur 5, katastrofer 2 (Nyossjön, Idai) och en vardera natur, upptäckter, vetenskap, rymden, hälsa. Delområden: Västafrika 7, Östafrika 5, Södra Afrika 5, Centralafrika 4, Afrikas horn 1. 18 av 22 har lokalt perspektiv (N'Ko, bamumskriften, mouridorden, Sembène, Timbuktu-manuskripten). Källorna är oense i 15 av 22 poster; det står i tabellerna.

**Asien 1300–1400-tal (24).** 14 på 1300-talet och 10 på 1400-talet. Delområden: Sydostasien 7, Västasien 5, Östasien 5, Sydasien 4, Centralasien 2, Tibet 1. Kategorier: kultur 5, ekonomi 4, civilisationer 3, religion 3, vetenskap 3, hälsa 2, och en vardera krig, människan, upptäckter, katastrofer. Rain gauge Ch'ŭgugi 1441 är struken som dubblett av nr 7 i det godkända [`urval-teknik-medicin-2.md`](../utkast/issue-2663/urval-teknik-medicin-2.md). Saknas: Kaukasus och Sibirien (Sibirkhanatet finns bara som reserv).

**Sport efter 1872 (25).** Oceanien 7, Amerika 6, Afrika 6, Asien 5, Europa 1 (Europa har redan 12 av de 33 befintliga). 10 av 25 har lokalt perspektiv: kvinnor, urfolk och regionala spel. **Slagsida att veta om:** 13 av 25 är "först"-påståenden och 6 är känsliga (Bodyline, Jackie Robinson, Safarirallyt 1953, GANEFO, Rumble in the Jungle under Mobutu, Koreas gemensamma marsch); de skrivs som artikelns uppgift och sakligt. Paralympisk idrott saknas, liksom Sydasien, Västasien och det mesta av Latinamerika.

## 4. Byggbatcher och ordning

Max 20 händelser per PR. Jag föreslår **6 batcher** (11 + 11, 11 + 13, 15 + 10), alla under taket.

| Ordning | Batch | Antal | Villkor |
|---|---|---:|---|
| 1 | Afrika 1 (nr 1–11) | 11 | År och ort i öppnad källa, kan byggas direkt |
| 2 | Asien 1 (nr 1–11) | 11 | År och ort i öppnad källa |
| 3 | Sport 1 (nr 1–15, 1882–1961) | 15 | Datum och plats i öppnad källa |
| 4 | Afrika 2 (nr 12–22) | 11 | Plats eller andra källa återstår; `locationPrecision` på region- eller landsnivå tills ort är belagd |
| 5 | Asien 2 (nr 12–24) | 13 | Plats saknas eller året omstritt för flera; granskas först |
| 6 | Sport 2 (nr 16–25, 1963–2025) | 10 | Datum och plats i öppnad källa utom Cathy Freeman |

Skäl för ordningen: först det som kan byggas direkt (1–3), sedan det som kräver mer arbete (4–5), sist sporten efter 1963 som har minst lucka. Batcherna kan krocka i `data/handelser/` om de hamnar i samma periodfil, och **`data/sources.json` ändras i varje PR**, så de som slås ihop senare behöver rebase. Ett batch åt gången per agent undviker det.

## 5. Så är urvalet gjort och vad det inte är

- **Metod.** Tre hjälpagenter läste var sin engelsk Wikipedia-artikel per kandidat som råtext och angav ordagranna citat med år och plats. Jag kontrollerade mekaniskt att varje citat finns i artikeltexten (0 missar i alla tre filerna). Dubbletter är sökta mot `data/events.json` och mot de andra urvalsfilerna i `docs/utkast/`.
- **Jag har inte läst varje artikel i sin helhet.** Citaten är kontrollerade, resten av artikeln är inte genomläst av mig.
- **Bara en källa per kandidat**, engelsk Wikipedia (sekundärkälla), så högst `source-checked`. UNESCO och Britannica gick inte att öppna (403). Wikidatas årtal är inte öppnade; Wikidata används för Q-id och koordinat vid nedladdningen.
- **Q-id** är hämtade från Wikipedia-artikelns sida. En kandidat saknar eget Q-id ("–"): sjukhuset i Amasya (Asien nr 14), där artikeln handlar om läkaren och inte om sjukhuset. Asien nr 14 och 23 bygger båda på artikeln om Sabuncuoğlu.
- **Kända luckor:** Afrika 500–1300 (kräver icke-Wikipedia-källor, till exempel forskningsartiklar), Asien Kaukasus/Sibirien och natur/klimat/rymden, sport paralympisk idrott.
- **Slagsida:** engelskspråkig Wikipedia ger mer text om Oceanien, USA och Storbritannien än om andra delar; i sporturvalet har jag motverkat det med Europa 1 av 25, men Oceanien 7 av 25 kan delvis bero på att engelska Wikipedia har mycket text om australisk och nyzeeländsk idrott (min bedömning, inte mätt).

## 6. Hämta hemifrån

Mappnamnen `teman-4` till `teman-6` är nästa lediga: `teman-3` är redan föreslaget i [`urval-teknik-medicin-2.md`](../utkast/issue-2663/urval-teknik-medicin-2.md). Inga `inkommande/teman-*`-grenar finns på fjärren.

```bash
python3 tools/hamta_lokalt.py --namn teman-4 --teman docs/utkast/issue-2880/urval-afrika.md --push
python3 tools/hamta_lokalt.py --namn teman-5 --teman docs/utkast/issue-2880/urval-asien.md --push
python3 tools/hamta_lokalt.py --namn teman-6 --teman docs/utkast/issue-2880/urval-sport.md --push
```

Skriptet läser Wikidata-id (tredje kolumnen) och alla `en.wikipedia.org/wiki/…`-länkar i tabellraderna. Reserver i punktlistorna hämtas inte.

## 7. Frågor till DasKrokodil (rekommendation: ja på alla)

1. Godkänner du de tre urvalen som underlag för byggbatcher? (Rekommenderar ja.)
2. Ska batcherna ordnas som i avsnitt 4? (Rekommenderar ja.)
3. Ska 22 % av landytan vara det långsiktiga målet för Afrika, mätt per period? (Rekommenderar ja; annars gäller bara golvet från #1269.)
4. Ska jag skapa de 6 batch-issuesen med `beslut-krävs` (utan `redo`) efter ditt ja? (Rekommenderar ja.)
5. Kör du de tre nedladdningskommandona i avsnitt 6 hemifrån? (Rekommenderar ja.)
