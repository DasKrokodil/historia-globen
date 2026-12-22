# Plan: veckan 14–20 december 2026 och framtida arbete med få tokens

Skriven 2026-12-14 efter backlogstädningen. DasKrokodil lämnar sin jobbdator torsdag 2026-12-17 och kan därefter bara arbeta från telefon, utan säker tillgång till Claude fram till årsskiftet. Planen är skriven för att kunna läsas och följas från telefonen.

Regeln gäller som förut: inget visas på globen utan öppnad källa (högst `source-checked`), ingen pushar till `main`, allt går som pull request, och bara DasKrokodil slår ihop och publicerar. Andreas (`Einzbeng`) kör egna agenter och kan fortsätta arbeta när DasKrokodil inte kan.

## 1. Kör före torsdag: det som kräver en dator

Nästan allt som behövde hämtas hemifrån är redan hämtat och upplagt: alla 558 bildbacklogg-poster, 1 013 av 1 014 bildkandidater, huvudstäder, teman 1 och 2, länder 1 (196 platser), Jordens historia 1 och vapen. **Rör inte** `--bildbacklogg`, `--bildkandidater` eller `--bildsok alla` (de skulle hämta cirka 270 MB på nytt).

### Bör göras nu (30–40 minuter, 31 händelser, cirka 62 filer)

Bilder till 31 händelser som tillkommit efter förra bildsökningen. Kör i en terminal på datorn, i en kopia av repot på `main`:

```bash
python3 tools/hamta_lokalt.py --namn bildsok-nya --bildsok hirs-i-cishan,ris-vid-shangshan,vin-i-hajji-firuz-tepe,lamor-och-alpackor-tams,durran-tams-i-ostra-sudan,potatisknolar-vid-ancon,odlade-vaxter-vid-riverton,diolkos-vid-korinth,thales-solformorkelse,nogatameteoriten-861,ortoo-mongolernas-budsystem,kaffe-forbjuds-i-mecka-1511,tokaido-vagen-under-edoperioden,palheta-kaffe-till-brasilien-1727,palitzsch-hittar-halleys-komet-1758,kakao-till-sao-tome-och-principe,leoniderna-1833,varldspostforeningen-bildas-1874,solformorkelsen-vid-isandlwana-1879,benguelabanan-byggs,parlamentarismens-genombrott-1917,kdka-sander-valresultat-1920,usa-invandringslagen-1924,lindberghs-flygning-new-york-paris-1927,semesterlagen-1938,sverige-tar-emot-ungerska-flyktingar-1956,telstar-1-1962,early-bird-intelsat-i-1965,genevekonferensen-om-indokinas-flyktingar-1979,konventionen-om-langvaga-luftfororeningar-1979,forsta-kalenderaret-over-1-5-grader-2024 --push
```

Säger skriptet att Wikimedia ber dig vänta: vänta tio minuter och kör samma kommando igen. Skriptet lägger upp grenen `inkommande/bildsok-nya`. Skriv sedan "Grenen `inkommande/bildsok-nya` finns" till en agent (Claude Code eller Andreas agenter) när någon har tillgång.

### Gör också nu (efter önskemål 2026-12-14): terrängskivor och skogsdata

**Terrängskivor för alla länder som återstår** (79 länder, ungefär 40 MB nedladdning och 30–45 minuter; kräver `numpy` och `Pillow`, installera vid behov med `pip install numpy pillow`). Verktyget hittar själv vad som återstår, så samma kommando räcker och kan köras om efter ett avbrott (det återupptar där det slutade). Tuvalu hoppas över, eftersom ramen ligger över datumlinjen och det inte är byggt; då blir det 78 skivor:

```bash
python3 tools/terrang.py --kvar 99 --typ country --push terrang-2
```

**Skogsdata, Öland (#3022):** ESA WorldCover 2021, två rutor, cirka 80 MB, CC BY 4.0 (källkontrollen: `docs/granskningar/2026-12-11-skogsdata-kallkontroll.md`). Adresserna ligger i `docs/utkast/issue-3022/esa-worldcover-oland.txt`; kommandot är provkört (båda filerna hämtades utan fel):

```bash
python3 tools/hamta_lokalt.py --namn skog-1 --urls docs/utkast/issue-3022/esa-worldcover-oland.txt --original --max-mb 120 --push
```

Skriv sedan "Grenen `inkommande/skog-1` finns" till en agent. Agenten läser de nedskalade nivåerna i filerna (Pillow klarar det, provat) och gör ett testbygge av Öland som skärmbild till DasKrokodils beslut; inget publiceras. **Polen** (15 rutor, cirka 1,1 GB) hämtas inte nu: en del rutor kan vara över GitHubs gräns på 100 MB per fil, och det ska avgöras först efter att Öland setts.

### Skog och marktäcke för hela världen, och regioner (frågor 2026-12-14)

- **Terräng för hela världen:** underlaget finns för hela jorden (Natural Earth Shaded Relief, 44 MB, och GEBCO) och hämtas vid behov också från molnet. Skivor är gjorda för de 197 länderna och 25 landskap som har platsens karta (efter #3625), men inte för regioner i andra länder, eftersom de inte finns som platser än.
- **Skog:** bara Öland var gjort. Nu finns `tools/skog_varlden.py`, som läser ESA WorldCover (CC BY 4.0) för alla 2 651 rutor utan att hämta de 117 GB rutorna: bara filhuvudet och minsta bildnivån, cirka 58 MB, 8 minuter. Provkört i molnet för hela världen utan fel. Kör hemifrån (eller låt någon göra det) och ladda upp:

```bash
python3 tools/skog_varlden.py --namn skog-varlden --push
```

- **Regioner (delstater, Bundesländer):** Natural Earths gränser för 4 596 regioner finns för hela världen och hämtas av `tools/platser_gransar.py` när en region byggs. Namn, ISO-kod och artikelinledning för regioner är hämtade för de 142 länder som saknade landkort i `lander-1` (2 352 regioner), men **inte för de 53 äldre länderna** (bland dem USA, Tyskland, Frankrike, Kina, Indien, Japan). Kommandot för dem finns i `docs/hamta-lokalt.md` ("Regioner … som saknas i `lander-1`").

### Behöver ingen nedladdning (nätet är öppet i molnet)

Den här miljön har obegränsad nätåtkomst, så följande kräver ingen dator från dig; en agent öppnar sidorna direkt (webbläsarverktyget i molnet), förutom där det står annat:

- **Källorna för vändpunktspiloten #2612** (Britannica, JFK-biblioteket, Navy History) och **Oceanien #3204** (Te Ara, NZ History, hokulea.com m.fl.). Nätblocket i Andreas miljö var skälet till att de stod stilla; det avgör inte här.
- **#2615 Tro utan stat:** källsidorna (archive.org, Commons) öppnas på samma sätt. Vad som gäller Commons-filer: kör `--fil` hemifrån om Wikimedia svarar 429.
- **Meteoritkatalogen (#2641, MetBull):** gav 403 från molnet. Ingen enkel nedladdning finns; punkten får vänta och är ingen blockerare.
- **#2027 Eritrea 1993–1995:** nedladdningen hjälper inte. Commons-filen är redan läst och har 14 blad på ena sidan och omkring 12 på den andra, så den får inte användas; luckan står kvar (rapporten `docs/granskningar/2026-11-11-rikessymboler.md`). Förslag: låt luckan stå och stäng #2027.
- **#2582 steg 3** (provutskrift A4/A3) kräver skrivare, inte nedladdning; provutskrifterna finns på grenen och kan ses som bilder.
- **Teman Oceanien teknik/medicin (#3204) och kolonisation:** urvalet saknar Wikidata-id, så `--teman` har inget att hämta; agenten tar sidorna direkt i molnet enligt ovan.

### Städa efteråt (hemifrån eller från telefonen)

34 grenar `inkommande/*` är redan inlästa och kan raderas (cirka 1,2 GB): behåll `inkommande/teman-1`, `inkommande/teman-2`, `inkommande/jordens-historia-1` och `inkommande/lander-1`. Grenar raderas i GitHub på webben (Branches).

### Går att göra från telefonen

Slå ihop pull requests, svara på beslut i issues, köra "Run workflow" i Actions (webbläsaren) och radera grenar i GitHub.

## 2. Viktigast den här veckan

| # | Vad | Vem | Skäl |
|---|---|---|---|
| 1 | **Nedladdningen ovan** | DasKrokodil, före torsdag | Enda sak som kräver datorn |
| 2 | Slå ihop #3599 (versionen `6.8.1-dev`) | DasKrokodil | `main` säger fortfarande 6.8.0 efter releasen |
| 3 | Kontrollera att historiagloben.se visar 6.8.0 | DasKrokodil | Cloudflare/Pages efter release |
| 4 | Svara på öppna beslut: #3610 (UX), #3617 (ordval), #3606 (liggande telefon), #3204, #3022, #2027, parent-issues för teman (#479, #162, #482, #480, #478, #464) | DasKrokodil | Annars står arbetet still utan honom |
| 5 | Fakta: #3611 och #3612 | Opus, medan tillgång finns | Gäller felaktiga eller svaga uppgifter som redan visas |
| 6 | Webbläsartest: #3600 (ResizeObserver, WebKit) och #3602 (avbrutna hämtningar, WebKit) | Sonnet medium | Billiga rättningar som avlastar #1174 |
| 7 | UX-rättningar: #3607, #3608, #3609 (och #3606 efter ja) | Sonnet medium/high | Små, avgränsade |
| 8 | Köa översättningsissuena #3613–#3616 för Andreas agenter | Andreas | Sätts `redo` när #3617 är avgjort (ordval) |
| 9 | Besluta "ledighetsläget" (se nedan) | DasKrokodil | Vem slår ihop, och om 6.8.1 ska ut före årsskiftet |

**Söndag 2026-12-20 kl 04:47 UTC** körs Firefox/WebKit-schemat. Resultatet visar om #3600–#3605 är rätt uppdelade. Det är inget akut: Chromium är grönt på `main` (körning 49233549371) och Firefox/WebKit-felen är accepterade för 6.8.0.

### Ledighetsläget (beslut som behövs)

- Pull requests kan slås ihop från telefonen på GitHub (kräver att kontrollerna är gröna). Bara DasKrokodil slår ihop, beslutar och publicerar.
- Max 4 öppna pull requests per person, så kön tar inte slut av sig själv.
- Release går att köra från telefonen: **Actions → "Skapa release" → Run workflow**, efter att release-PR:en (`production...main`) slagits ihop med "Create a merge commit". Beslut behövs: ska 6.8.1 ut före årsskiftet och vem startar den? Rekommendation: nej, vänta tills fakta- och UX-rättningarna ovan är inne och släpp i januari.
- Röd kontroll i någons PR: samla i #1174, rätta inte om (regeln i CLAUDE.md).

## 3. Plan för arbete med få tokens (eget Claude-konto eller Andreas agenter)

### Billigt och mekaniskt (Sonnet medium eller Codex)

- #3600, #3602, version `-dev` (`data/version.json`) efter varje release, #3607–#3609.
- Översättning: #3613–#3616, sedan rikesindexet (cirka 9 900 fält, i satser om 120–150 fält, cirka 70–75 pull requests; kan tas av Andreas agenter), franska 1500–1899, #3454, #2666.
- Rena GitHub-åtgärder: etiketter, milstolpar, stänga issues.

### Små fakta-batchar (kräver källa öppnad per uppgift)

- Länderkort Afrika: #3618, #3619, #3620 (högst 20 händelser per PR, historiker granskar i batch före release).
- Kontrollera uppgifterna med `python3 tools/kalla_hamta.py jamfor` i stället för att öppna sidor ett i taget där det går.

### Vänta tills full tillgång finns igen

- Version 8 (#397, #1516–#1521, #51–#53) och Jordens historia.
- Stora fakta- och källbatchar: #2650, #2655, kultur, #2663/#3204, #1111, #461.
- Flöde och perspektiv: #399, #558, #2610, #465, #2612, #927.
- Arkitektur- och UX-beslut: #2054, #2582, omkörning av #3394, #1877, #1098–#1107, #3074 samt idébanken #3621.
- Prov på riktig enhet: #1421, #1521, #1594, #3410, #3604.
- Allt som kräver nedladdning hemifrån (avsnitt 1).

### Riktlinjer för få tokens

- Ett issue per session, läs bara det uppgiften träffar (`.orchestra/context-map.md`).
- Inga granskningsagenter förutom batch före release (beslutet 2026-11-23).
- Välj Sonnet medium som standard; Opus bara för fakta, källor och arkitektur.
- Skriv beslut och rekommendationer i issuet så att svaret är ett "ja" från telefonen.

## 4. Vad backlogstädningen gjorde (2026-12-14)

- Ny milstolpe **81 "Version 6.8.1: Rättningar efter 6.8.0"**.
- #1174 delades i #3600–#3605; #3591 delades i #3606–#3617 och stängdes.
- #3380 delades i #3618–#3620 och stängdes.
- #3460 stängdes (resten finns i #3621). Stängda som levererade, med pull request angiven i kommentaren: #1514, #3384, #3433, #3389, #3108, #2640, #2641, #2646, #2647, #2648, #2658, #2659, #2660, #2649, #1066 och #460 (beslut 2026-12-01).
- Tom milstolpe 18 "Väntar på beslut" stängdes.
- **Inte stängda av mig:** #3235, #1174 och #2178 (samlingsissues; DasKrokodil stänger), #3411 (översättningspass, bara Andreas agenter), #3394 och #3489 (väntar på omkörning).
- Förslag som inte är genomförda: slå ihop cirka 27 "Senare:"-milstolpar till fem; lägga till saknade etiketter på cirka 28 issues; byta `redo` till `beslut-krävs` på #1098, #1102, #1103, #1107, #1343 och #2625; sätta `behöver hjälp` på #2615 och #2612 (Einzbeng har dem, lämnas åt honom); slå ihop mätningsissuena #1421, #1521 och #1594; flytta #927 till Idébanken.
