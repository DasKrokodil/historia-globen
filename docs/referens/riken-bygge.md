# Bygga rikesfilerna med tools/riken.py (#2903)

`tools/riken.py` bygger `data/empires/` ur Cliopatria v0.2.1. Den här sidan säger vad en hel körning på ren `main` ändrar i befintliga filer, varför, och hur nya grupper byggs utan att något annat ändras.

## Mätningen 2026-12-05

Körd på `origin/main` (d6e1752d) med `cliopatria_polities_only_v021.geojson` (sha256 `fc6f0d1e4cc42f45da83522b3696db6f2cc85ec0d12259a85c89b31347b8fc0a`, ur `cliopatria-v0.2.1.zip` på [Zenodo](https://zenodo.org/records/23128623)) och shapely 2.2.0 med GEOS 3.14.1:

```
python3 tools/riken.py <cliopatria_polities_only_v021.geojson> --ut=<mapp>
```

Av 716 filer blev 707 byte för byte som i repot. Nio skilde sig. Diffen på tusentals rader som byggarna såg kom nästan helt från ordningen i `index.json`. Ingen skillnad kom från `TOL`, `DECIMALS`, `OVERRIDES`, `MERGE`, `MIN_AREA`, kustklippningen (#1444), sorteringen i verktyget eller en annan Cliopatria-fil.

| Fil | Skillnad | Orsak | Åtgärd (#2903) |
|---|---|---|---|
| `index.json`, ordningen | 12 grupper stod på andra platser än i `GROUPS`: `akkadiska-riket`, `senare-liang` och de tio från `pandyas` till `hertigdomet-bretagne` | Index-posterna för nya grupper klistrades in för hand på andra platser än där gruppen står i `GROUPS` | `riken.py` behåller nu ordningen i den befintliga `index.json`. En ny grupp läggs efter den grupp som står före den i `GROUPS` |
| `index.json`, `ukrainska-folkrepubliken` och `pushyabhutidynastin` | Engelska namnet med typografisk apostrof (’) i datan men rak (') i `GROUPS` | Rättat för hand i datan, aldrig fört tillbaka till verktyget | Namnen i `GROUPS` har nu ’, som i datan (Cliopatrias egna namn har kvar den raka) |
| `ukrainska-folkrepubliken.json`, `pushyabhutidynastin.json` | Samma namn | Samma | Samma |
| `karamanlidynastin.json` | Perioden 1796–1835 hade ett ytlöst hål efter avrundningen till 0,1 grad. I datan var hålet borttaget för hand | Handrättning i datan | Funktionen `drop_flat_holes` i `riken.py` tar bort ytlösa hål (först bara för Karamanlidynastin, från #2915 i alla grupper) |
| `franska-kolonialvaldet.json`, `jugoslavien.json`, `tjeckoslovakien.json`, `tyska-forbunden.json` | Ett radslut sist i filen, som verktyget inte skriver | Redigerade för hand | Radslutet är borttaget. Innehållet är detsamma (kontrollerat med `json.loads`) |
| `index.json`, `sultanatet-maguindanao`, `tay-son-dynastin`, `talpurdynastin` | `to` 1852 i stället för 1608, `from` 1775 i stället för 1778, `to` 1843 i stället för 1839 | `years` ändrades i `riken.py` och i rikesfilerna efter granskningen (#1331, omgång 6 och 7), men inte i `index.json` | **Åtgärdad i #2914.** `from` och `to` i index rättades till rikesfilens perioder (1608, 1778, 1839); verktyget gjorde redan rätt |
| `ryssland-1917-1921.json` | Tjukotkas östra del, väster om datumgränsen (två delar, 111 och 8 hörn, 4 perioder), saknas i bygget, och `areaKm2` är 114 149 km² mindre | Tillagd för hand ur Natural Earth i #2570 (#2032, "Tjukotkas östra del tillagd ur Natural Earth"), aldrig i `riken.py` | **Åtgärdad i #2915.** Delarna står i `ANTIMERIDIAN_PARTS` i `riken.py` med datans koordinater och läggs sist i varje period med sin yta (funktionen `add_parts`) |

Efter åtgärderna (och #2914, #2915) skiljer sig ingen fil.

Utanför jämförelsen: 32 andra rikesfiler hade sammanlagt 371 ytlösa hål efter avrundningen (bland dem `tysk-romerska-riket` 160, `norgesvaldet` 28, `osmanska-riket` 25, `brittiska-imperiet` 24). De var ogiltiga geometrier men syntes inte. **Borttagna i #2915** (DasKrokodils ja): `riken.py` tar nu bort ytlösa hål sist i alla grupper, och hålen togs bort ur datan. Före borttagningen jämfördes ytorna: `areaKm2` oförändrad i alla 1 051 perioder i de 32 filerna, ytan ur geometrin (km² och kvadratgrader) oförändrad i de 172 perioder som ändrades, ytterringarna oförändrade, och rapporten från `tools/tackning.py` (med Cliopatria-jämförelsen) byte för byte densamma. 135 av de 172 perioderna blev giltiga; 37 är fortfarande ogiltiga av andra skäl (självskärningar). Ett ytlöst hål i ett inflytandeområde och två ytlösa ytterringar står kvar; de byggs på andra sätt och ingick inte.

## Bygga bara nya grupper

Lägg den nya gruppen i `GROUPS` och kör:

```
python3 tools/riken.py <cliopatria_polities_only_v021.geojson> --bara=<grupp>,<grupp>
```

`--bara` skriver bara de angivna gruppernas filer. I `index.json` byggs bara deras poster, och övriga poster skrivs som de står. Med `--ut=<mapp>` hamnar filerna i en annan mapp, och `index.json` där kan kopieras in som den är. Delade gränser (#1765) räknas ändå för hela regionen, så en grupp i `SHARED_REGIONS` får samma gräns som vid en hel körning. Grupper i Östafrikas kust (`OA_GRANS`, #1787) går inte att bygga med `--bara`, eftersom `oa_grans` behöver alla grupper. Verktyget stannar då med ett felmeddelande.

Kontroll: `CLIOPATRIA=<fil> python3 tests/riken-delade-granser-test.py` kör hela verktyget och jämför varje fil med `data/empires`. Efter #2915 skiljer sig ingen fil (på `main` före #2903: nio filer). Samma prov visar också ett överlapp i regionen Ryssland och Sibirien år 1363 (0,0085 kvadratgrader, gränsen är 0,005). Det fanns redan på `main` och har inget med det här att göra. Provet körs bara med `CLIOPATRIA` satt, alltså inte i CI.

## Att besluta (DasKrokodil)

1. (Gjort i #2914: `from`/`to` för Maguindanao, Tây Sơn och Talpur stämmer nu med rikesfilerna.)
2. (Gjort i #2915: Tjukotkas östra del byggs i `riken.py`.)
3. (Gjort i #2915: de ytlösa hålen är borttagna i alla rikesfiler.)

## Skära och lägga till områden ur andra års gränser (`minusAt`, `addAt`, #2976)

Där Cliopatria ritar en stat under ett annat namn kan en del klippas eller flyttas utan handritad geometri. `minusAt: [(spann, termer)]` klipper bort ett område ur en dels perioder bara under spannen (`[(från, till), …]`); `addAt: [(Cliopatria-namn, spann, termer eller None)]` lägger till en annan posts polygon (hela, eller bara snittet med termerna) som egna perioder, ihopslagna med delens egen gräns. En term är `(namn, år)` eller `(namn, år, namn2, år2)` (posten namn det året minus posten namn2 det året); funktionerna är `fixed_area`, `minus_fixed` och `add_fixed`. Används för Tyska förbundet och Preussen 1809–1867 (docs/granskningar/2026-12-07-tyska-forbunden-mot-cliopatria.md).
