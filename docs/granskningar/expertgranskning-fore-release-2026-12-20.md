# Expertgranskning före nästa release (2026-12-20)

**Inget är släppt.** A-fynden och två B-fynd är rättade i samma pull request efter DasKrokodils ja (2026-12-20); se punkt 6. Rapporten är batchgranskningen före release enligt [beslutet 2026-11-23](../beslut/2026-11-23-farre-granskningar-sparar-tokens.md) och [arbetssatt.md](../referens/arbetssatt.md) (rad 48). Experterna arbetade read-only; ingen fil i `data/` har ändrats.

**Omfång:** allt på `main` mellan taggen `v6.8.0` (2026-12-14) och `daa84b0b2` (2026-12-20), 296 commits. Två senare commits (`efa4e9a95` bildsökning, `8cfe67515` Anacaona) är inte granskade.

| Expert | Gjort | Fel (A) |
|---|---|---|
| `historiker` | Mekanisk kontroll av 483 nya och 941 ändrade händelser (713 bara bild), 914 nya källposter, fun facts, citat; 48 stickprov mot öppnad källa (36 tursteg i de fem nya rikesturerna, 2 citat, 12 händelser) | 2 av 48 |
| `geograf` | 91 rikesfiler (bara namn och noter ändrade, ingen geometri), routes, 76 nya platser och ortnamn; 348 av 353 nya punkter inom rätt land; ~110 koordinater mot Wikidata | 1 |
| `forhistoriker` | `arter.json`, `fkr.json` före −3000, de tre nya förhistoriska turerna, lärarstöd, quiz; 22 uppgifter mot 24 öppnade källor | 1 |
| `ux-tillganglighet` | Nya ytor i Chromium, dator 1440, mobil 400 och liggande 800×380; stängmätning mot baslinjen 2026-12-12 | 4 |
| Översättning `en`, `de`, `es`, `fr` | Alla ändrade UI-nycklar (290–459 per språk), de 8 nya turerna, ~50 händelser per språk, citat och fun facts | se punkt 4 |

Faktafel: historikern 2 av 48 och förhistorikern 1 av 22, alltså under tröskeln (fler än ett fel per tio, beslutet 2026-11-28). Releasen blockeras inte av felfrekvensen, men A-fynden ska rättas eller uttryckligen få vänta (DasKrokodils beslut).

## 1. Fakta (historiker, förhistoriker)

### A, rätta före release

1. **`osmanska-riket-fall`, steg `gallipoli`:** "I november 1914 går riket in i första världskriget". Stegets egen källa säger 31 oktober ([Gallipoli campaign](https://en.wikipedia.org/wiki/Gallipoli_campaign)). Förslag: "I slutet av oktober 1914".
2. **`abbasidkalifatet-fall`, steg `fjarde-fitnan-813`:** "första gången en abbasidisk härskare avrättades offentligt". Källan: "humiliated and put to death by rebellious subjects"; "offentligt" finns inte ([Fourth Fitna](https://en.wikipedia.org/wiki/Fourth_Fitna)). Förslag: "förödmjukades och dödades av upproriska undersåtar".
3. **`kalambofallen-tra-konstruktion-476000-ar` (`fkr.json`):** texten säger att stockarna "med hjälp av eld" fogats ihop; primärkällan säger ett avsiktligt utskuret hak och bara "indeterminate evidence for use of fire" ([Barham m.fl. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10550827/), CC BY). Åldern är en minimiålder (minst 476 ± 23 tusen år) men ligger som exakt punkt. Förslag: rätta texten, lägg till Barham 2023 som källa och visa minimiåldern i `edtf`.

### B, förbättringar

- `mogulriket-fall` `panipat-1761`: "blodigaste" står inte i källan ("largest and one of the most eventful").
- `jallianwala-bagh-1919`: "bara en utgång"; källartikeln säger emot sig själv. Lägg till `note` "Källorna skiljer sig".
- `codex-mendoza-malas-omkring-1541`: "i en verkstad vid kollegiet" säger mer än källan.
- `mongolvaldet-fall` `mongke-1259`: "Kinesiska källor" är enligt källan en dikt från Songtiden.
- `osmanska-riket-fall` `lausanne`: republikens utropande 29 oktober 1923 hittades inte i stegets källor; lägg till en källa.
- `sultanatet-sulu-grundas-1457`: texten säger "1405 eller 1457", `edtf` bara `1457~`.
- `stenaldern-i-norden`, Kalvträsk: "från cirka 3200 f.Kr. till cirka 5 200 år" blandar enheter och ser ut som oenighet (troligen saknas "sedan"); den verkliga oenigheten (pollen mot kol-14) står redan i händelsens `note`. Påpekat av både förhistorikern och engelskgranskaren.
- `manniskans-vandring` (F–3): inget steg tar upp att *Homo sapiens* uppstod i Afrika (Jebel Irhoud, [Harvati & Reyes-Centeno 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9703123/)) eller att utvandringen skedde i flera vågor. Neandertalarsteget har tappat förbehållet "i västra Eurasien" som händelsen har.
- `arter.json` `homo-luzonensis`: minimiålder visas som exakt punkt. `lomekwi-stenverktyg-3-3-miljoner-ar` har bara Wikipedia som källa.
- Fraserna "enligt Wikipedia" och "enligt artikeln" i 14 sammanfattningar och många tursteg låter som arbetsanteckningar.
- Armeniska folkmordet, "36 länder (2026)": stämmer nu, men siffran ändras; kontrollera årligen.

### C, luckor (blockerar inte)

`tools/tackning.py` 2026-12-20: tidigmodern tid Europa 212 mot Asien 77 händelser (1500- och 1600-talet: Asien 25–26 per sekel mot Europa 67–76). Före 3000 f.Kr.: Europa 107, Asien 114, Afrika 63 (upp från 32 i november), Amerika 49, Oceanien 34.

Händelser som de nya turerna berättar om, med redan öppnade källor, men som saknas som egna händelser: Karlowitz 1699, Küçük Kaynarca 1774, grekiska frihetskriget 1821, Mudros 1918, Sèvres 1920, sultanatet avskaffas 1922, Lausanne 1923, kalifatet avskaffas 1924; Kulikovo 1380, Ugra 1480, Sarai 1502; Tumu 1449, Pekings fall 1644; Nader Shahs plundring av Delhi 1739, Buxar 1764; abbasidernas maktövertagande 750, Bagdad 813, Zanjupproret 869–883, buyiderna i Bagdad 945. I `arter.json` saknas *Homo longi* (Harbin, nämnt i beslutet om #1877), *H. heidelbergensis* och *H. antecessor*.

## 2. Geografi

### A, rätta före release

1. **Kyiv på franska:** de nya `data/ortnamn/kiev.json` och `data/platser.json` (id `kiev`) har `fr` "Kiev", mot beslutet 2026-12-07 i [ordlistan](../ordlista-oversattning.md) ("Kyiv i alla franska texter"). Svenskan är splittrad: platsen och ortnamnen säger "Kiev", huvudstaden i `ukraina` och `kievriket` säger "Kyiv" (#2780). Gammal rest: `data/ortnamn/ryssland.json`.

### B, förbättringar

- `person-himiko` ligger i Tokyo; [Yamatai](https://en.wikipedia.org/wiki/Yamatai) nämner bara norra Kyūshū och Kinai som kandidater.
- `tongas-forfattning-1875` [-175, -20] ligger i havet; Nukuʻalofa är (-175.20, -21.13) enligt Wikidata Q38834.
- `rafael-malar-skolan-i-aten` hamnar i Italiens polygon (Vatikanens hål försvinner vid förenklingen).
- `ghuriderna`: Ghazni till 1215 men gruppen slutar 1209 (samma glapp i 29 andra huvudstäder).
- Suyab heter "Ak-Beschim (Suyab)" bara på tyska.
- `tools/rutter_land.py` bör läsa fältet `mode` och hoppa över landetapper (140 falsklarm).

### C, luckor

Oceanien har inga riken före 1791; Amerika 3–7 riken per period före 1800 mot Asien 51–114; Afrika 7–11 riken år 0–1000. De nya regionkorten är täta i Europa, Mexiko, Indien och Kina, tunna i Sydamerika och saknas i Centralasien.

## 3. Gränssnitt (ux-tillganglighet)

Chromium, inga konsolfel och ingen horisontell scroll i någon bredd. Skärmbilder och stängmätningen finns i [docs/ux-review/fore-release-2026-12-20/](../ux-review/fore-release-2026-12-20/README.md).

### A, rätta före release

1. **Escape avslutar hela turen.** I `?tur=mammuten-och-pyramiden`, öppna händelsen från en uppgift och tryck Escape: både kortet och turen stängs ("Turen är slut"). Dator och mobil. På dator stänger "Lämna turen" inte turen när händelsekortet är öppet. Förslag: Escape stänger bara den översta ytan.
2. **"Fortsätt läsa ↓" täcker uppgiftsknappen på mobil 400:** ett tryck mitt på "Åk till år 2600 f.Kr." träffar `#tour-more`.
3. **Dubbel punkt:** `tour.task.doneYear` och `tour.left` (`data/ui/sv.json` rad 1564 och 952) ger "år 2600 f.Kr.." i alla språk. Kontrollerat i den här granskningen.
4. **Bygget föll** på `daa84b0b2` och `efa4e9a95` ("data/licenses.json: stämmer inte med källorna"). På `8cfe67515` säger `python3 tools/license_manifests.py` "ok"; kontrollera att Validera webbplatsen är grön på den commit som släpps.

### B, förbättringar

- **Tro utan stat är svår att hitta** (nås bara via Lager, Religioner, under "Fler val"; länken `#f=religion:inuit-gronland` öppnar inte kortet). Inuitkortet: "säger inget om vad människor tror i dag" följt av "Levande tro, som utövas i dag" kan läsas som en motsägelse. Kräver DasKrokodils ja.
- **Humorläget** går att slå på men har 0 av 5 godkända varianter; dölj kryssrutan tills någon är godkänd. Kräver DasKrokodils ja.
- Ljudklippet (#2628): krediten står i kategorifärg direkt under spelaren; spelaren är 36 px hög på mobil.
- Uppgiftssvaret i mammutturens steg 3 innehåller hela källhänvisningen.
- Jordens läge (`?geologi=1`, inte påslaget): reglaget fyller hela skärmen i liggande mobil, texter under 12 px, knappar under 44 px. Ska rättas innan läget slås på (#397).
- Stängmätningen: 28 → 33 ytor per enhet. Nytt: platsens karta stänger inte med Escape på dator, fokus hamnar inte i händelsekortet på dator, "Stäng" i tidsintervallet är 43×44 på mobil, tryck utanför route-pop avviker på mobil.
- Förklaringen till Människans spridning på mobil: den långa texten kommer före artmärkena.

## 4. Översättning

Inga oöversatta texter har tillkommit (`python3 tools/oversattning.py`), inga `{variabler}` saknas, `tests/typografi-fr-es.test.mjs` är grön.

### A, rätta före release

**Översättningen säger något annat än svenskan:**

- `mongolvaldet-fall` steg 3: "Utan allierade" blir "With few allies" (en) och "Avec peu d’alliés" (fr). Steg 6: en lägger till "the Black Death"; fr har tappat "senast 1335".
- `mogulriket-fall` steg 3: "folklig" blir "populist" (en) och "populiste" (fr). Steg 5 (fr): grammatikfel.
- `ming-fall` steg 3: "Liaodong" är tillagt på en och de.
- `abbasidkalifatet-fall` steg 3 (fr): årtalen 870–909 saknas i rubriken.
- `stenaldern-i-norden` steg 5: "dikesgrävare" blir "Men digging ditches" (en) och "Unos hombres … lo" (es, ska vara "los", två skidor). Steg om Antrea (es): "brecas" är fel fisk, braxen är "bremas". Titeln (es) "Norte de Europa" ska vara "países nórdicos". Steg 3 (fr) "du Fionie" ska vara "de la Fionie".
- `person-harriet-tubman` (de): "omkring 13" blir "etwa einem Dutzend".
- `codex-mendoza-malas-omkring-1541`, `houssay-privat-institut-1943`, `slaget-vid-tel-el-kebir-1882` (en): tillagda uppgifter.
- `cumbemayo-byggs-omkring-1500-fkr` (fr): "cirka" har fallit bort. `gashaka-gumti-blir-nationalpark-1991` (fr): "bergsskog" saknas.
- `citat.json` `wollstonecraft-makt-over-sig-sjalva`, `note`: meningen "översättningen är Historia-globens" saknas på de, es och fr.
- **Till historikern:** tyskan har andra århundraden än svenskan i `nagarjuna-mulamadhyamakakarika`, `mancalabrade-i-matara-och-yeha`, `mahabharata-sammanstalls` och `gilgamesheposet-gammalbabylonska-versionen` (till exempel sv "200- eller 300-talet", de "2. oder 3. Jahrhundert"). Svenskan kan vara den som är fel; kontrollera mot källan först.

**Möjlig avskrift:** engelskan i `lervulkanen-i-sidoarjo-2006` och `gashaka-gumti-blir-nationalpark-1991` ligger mycket nära Wikipedias formuleringar och säger mer än svenskan. Skriv om nära svenskan.

**Tilltal (du-form i text för vuxna):** "Hur föll det?"-frågan i `ming-fall` (de, es, fr), `abbasidkalifatet-fall` (de, fr), `mongolvaldet-fall` (es, två frågor); `mapPrototype.error` (de, es, fr); `teacher.metre.p1`, `p5`, `p6` (de).

**Övrigt A:**
- `gagauziska-museet-i-besalma` (en): rubriken är dubblerad ("Gagauz history Gagauz history …").
- Engelskan har 30 nya fält med svenska citattecken ”…” och 15 med BCE/CE i stället för BC/AD (ordlistan).
- Spanskan har fyrsiffriga tal med mellanrum (RAE): `monte-verde`, `vaaringagardet-bildas-988`, `belagringen-av-petropavlovsk-1854`, `ganefo-jakarta-1963`, `slaget-om-hue-1968`.
- Franskan: "5200 ans" och "6402 km²" saknar hårt mellanrum.
- Tyskan: lärartexten säger "Als Lektion starten", men knappen heter "Als Unterricht starten".

### B, förbättringar (urval)

- **"i Fokus"** i `lineage.followLabel` och `lineage.legend`: ordlistan säger att Fokus inte används längre. Svenskan har samma fel, så den behöver rättas först.
- `geo.unit` (miljoner år) blir lång i knappar på en, es och fr. `range.preset.approx` ("hacia", "vers") passar dåligt framför ett spann.
- Fel citattecken: 34 es-texter och 23 de-texter. Hårt mellanrum saknas i cirka 25 fr-texter i innehållet (testet kontrollerar bara gränssnittet). Raka och böjda apostrofer blandas.
- Olika stavning av samma sak: Kanato/Janato de Crimea, Pachá/Pasha, "Infokasten"/"Faktenfeld", "Varanges" (bör vara "Varègues"), tusentalsavgränsare på tyska.
- Neutral spanska: *coge*, *billete*, *vosotros* i Lazarus-citatet.

## 5. Inte granskat

- Wikimedia-filsidor för bilderna i de 713 bildändringarna.
- 471 av 483 nya händelser, utöver den mekaniska kontrollen.
- Routes (utom koordinater), `teman.json`, `data/jordens/handelser.json` (läses inte av appen än) och `forntida-kartsteg.json`.
- Rikesgeometrier mot Cliopatria (ingen geometri ändrad), Natural Earth-konturerna mot källfilen.
- Firefox och WebKit, uppläsning med en riktig skärmläsare, kontrast mätt i pixlar. Dessutom Lyssna, Följ i en minut, banor runt jorden, terränglagret, Apollo 11-färden, I perspektiv och lärarbladet Metern.
- Översättningarna i de äldre turerna. Cirka 95 % av de ändrade händelsetexterna per språk är bara maskinellt sökta, inte lästa.
- Commits efter `daa84b0b2`.

## 6. Rättat efter DasKrokodils ja (2026-12-20)

- **Fakta:** Gallipoli ("I slutet av oktober 1914"), Fjärde fitnan och Kalambofallen (hak, eld osäker, minimiålder `../Y-475999~`, ny källa `barham-2023-kalambo`, CC BY 4.0) på alla fem språk.
- **Århundradena:** när källorna öppnades visade det sig att det var **svenskan** som var fel, inte tyskan. Rättat i sv för Nagarjuna (100- eller 200-talet), mancala i Matara och Yeha (100- och 200-talen), Mahabharata (200-talet f.Kr. till 200-talet e.Kr.) och Gilgamesh (1200- till 900-talen f.Kr.). Översättningarna stämde redan och godtogs med `tools/oversattning.py --godta-inaktuella`.
- **Kyiv** på franska i `ortnamn/kiev.json`, `ortnamn/ryssland.json` och `platser.json`. Svenskan är orörd (#2780).
- **Översättning:** alla A-fynd i punkt 4, och dessutom du-formen i `teacher.metre` på es och fr.
- **Gränssnitt:**
  - Escape stänger bara den översta ytan i en tur.
  - "Fortsätt läsa" döljs när raden skulle täcka en knapp.
  - Dubbel punkt efter "f.Kr." rättas i `ui()` för alla språk.
  - Fyndet att "Lämna turen" inte fungerar med öppet händelsekort var ett fel i mätskriptet. Det är rättat i `tools/anvandartest/stangmatning.mjs`.
- **B, Tro utan stat:**
  - Länken `#y=…&f=religion:<kort>` öppnar kortet direkt. En länk utan `y=` läses inte, och det gäller alla länkar.
  - Korten listas i religionsförklaringen.
  - Inuitkortets sista mening är omformulerad.
- **B, humorläget:** kryssrutan döljs tills någon variant i `data/humor/humor.json` är godkänd.

B-fynden i övrigt och luckorna är inte åtgärdade.
