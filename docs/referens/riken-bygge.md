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
| `karamanlidynastin.json` | Perioden 1796–1835 hade ett ytlöst hål efter avrundningen till 0,1 grad. I datan var hålet borttaget för hand | Handrättning i datan | Gruppen står i den nya mängden `FLAT_HOLES` i `riken.py` (funktionen `drop_flat_holes`), som tar bort ytlösa hål |
| `franska-kolonialvaldet.json`, `jugoslavien.json`, `tjeckoslovakien.json`, `tyska-forbunden.json` | Ett radslut sist i filen, som verktyget inte skriver | Redigerade för hand | Radslutet är borttaget. Innehållet är detsamma (kontrollerat med `json.loads`) |
| `index.json`, `sultanatet-maguindanao`, `tay-son-dynastin`, `talpurdynastin` | `to` 1852 i stället för 1608, `from` 1775 i stället för 1778, `to` 1843 i stället för 1839 | `years` ändrades i `riken.py` och i rikesfilerna efter granskningen (#1331, omgång 6 och 7), men inte i `index.json` | **Inte åtgärdad.** Verktyget gör rätt: `from` och `to` i index stämmer då med rikesfilens perioder. Datan rättas först efter DasKrokodils ok (se nedan) |
| `ryssland-1917-1921.json` | Tjukotkas östra del, väster om datumgränsen (två delar, 111 och 8 hörn, 4 perioder), saknas i bygget, och `areaKm2` är 114 149 km² mindre | Tillagd för hand ur Natural Earth i #2570 (#2032, "Tjukotkas östra del tillagd ur Natural Earth"), aldrig i `riken.py` | **Inte åtgärdad.** Att bygga den i verktyget kräver en ny mekanism (en del av Natural Earth över datumgränsen) och tas i ett eget issue |

Efter åtgärderna skiljer sig bara `ryssland-1917-1921.json` och tre värden i `index.json` (raderna ovan som inte är åtgärdade).

Utanför jämförelsen: 32 andra rikesfiler har sammanlagt 371 ytlösa hål kvar efter avrundningen (bland dem `tysk-romerska-riket` 160, `norgesvaldet` 28, `osmanska-riket` 25, `brittiska-imperiet` 24). De är ogiltiga geometrier men syns inte. De står kvar, eftersom `FLAT_HOLES` bara gäller Karamanlidynastin. Att ta bort dem i alla filer ändrar filerna och kräver ett eget beslut.

## Bygga bara nya grupper

Lägg den nya gruppen i `GROUPS` och kör:

```
python3 tools/riken.py <cliopatria_polities_only_v021.geojson> --bara=<grupp>,<grupp>
```

`--bara` skriver bara de angivna gruppernas filer. I `index.json` byggs bara deras poster, och övriga poster skrivs som de står. Med `--ut=<mapp>` hamnar filerna i en annan mapp, och `index.json` där kan kopieras in som den är. Delade gränser (#1765) räknas ändå för hela regionen, så en grupp i `SHARED_REGIONS` får samma gräns som vid en hel körning. Grupper i Östafrikas kust (`OA_GRANS`, #1787) går inte att bygga med `--bara`, eftersom `oa_grans` behöver alla grupper. Verktyget stannar då med ett felmeddelande.

En hel körning utan `--bara` ger fortfarande de två återstående skillnaderna. Checka inte in dem: återställ `ryssland-1917-1921.json` med `git checkout` och behåll de tre index-värdena som de står, tills DasKrokodil har beslutat.

Kontroll: `CLIOPATRIA=<fil> python3 tests/riken-delade-granser-test.py` kör hela verktyget och jämför varje fil med `data/empires`. Den visar i dag just de två filerna ovan (på `main` före #2903: nio filer). Samma prov visar också ett överlapp i regionen Ryssland och Sibirien år 1363 (0,0085 kvadratgrader, gränsen är 0,005). Det fanns redan på `main` och har inget med det här att göra. Provet körs bara med `CLIOPATRIA` satt, alltså inte i CI.

## Att besluta (DasKrokodil)

1. Ska `from` och `to` i `index.json` rättas för Maguindanao (till 1608), Tây Sơn (från 1778) och Talpur (till 1839), så att de stämmer med rikesfilerna och med noterna? Det ändrar tre tal i datan.
2. Ska Tjukotkas östra del (Ryssland 1917–1921) byggas i `riken.py`, i ett eget issue? Annars står den kvar som handrättning.
3. Ska de ytlösa hålen tas bort i alla rikesfiler? Då ändras 32 filer, men inget syns.
