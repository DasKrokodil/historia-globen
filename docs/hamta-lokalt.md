# Hämta filer hemifrån och lägg upp dem (för DasKrokodil)

Molnsessionerna delar en utgående adress som Wikimedia ofta stoppar (felet "429, för många förfrågningar"), särskilt när originalfiler hämtas (SVG-vapen, flaggor, stora bilder). Från din egen dator går samma hämtning snabbt. Skriptet `tools/hamta_lokalt.py` gör det du gjorde för landskapsvapnen, men säkrare:

- hämtar filerna från en lista (eller ett filnamn) och sparar varje fil **som en egen fil** med ett läsbart namn (inte alla efter varandra i en enda fil),
- kontrollerar att varje fil är en riktig bild eller SVG och inte ett felmeddelande,
- väntar när Wikimedia säger åt det, och fortsätter där det slutade om du kör samma kommando igen,
- kan lägga filerna på en egen gren och pusha den (`--push`), så att du slipper ladda upp för hand.

Skriptet **kontrollerar inte licensen** och väljer ingenting. Det gör en agent efteråt, med filsidan som underlag, som för landskapsvapnen.

## Det du behöver (en gång)

- Python 3.7 eller nyare. Testa: `python3 --version` (på Windows: `py -3 --version`).
- Git och en kopia av repot på din dator, så att du kan köra kommandona från projektmappen. Kör `git pull` först, så att du har skriptet.

Står det "python3 hittades inte" på Windows: byt `python3` mot `py -3` i alla kommandon nedan.

## Så gör du

1. Öppna en terminal i projektmappen (mappen som heter `historia-globen`) och hämta senaste versionen:

```bash
cd ~/historia-globen
```

```bash
git switch main && git pull
```

2. Kör ett av kommandona nedan, ett i taget. `--namn` är bara ett namn på omgången; filerna hamnar i `inkommande/<namn>/`. Lägg till `--push` sist om du vill att skriptet också lägger upp dem (se "Ladda upp" nedan).

**Alla bilder som väntar på nedladdning i backloggen** (de som finns i `data/utkast/bildbatch/` men saknar bildfil, i dag 7 stycken):

```bash
python3 tools/hamta_lokalt.py --namn bilder --bildbacklogg
```

**Kandidatbilder till händelser som saknar bild** (334 händelser har förslag i `data/utkast/bildkandidater/`, de två främsta per händelse, cirka 440 filer; ingen bild godkänns av nedladdningen, agenten ser bilderna och bedömer licens och motiv). En världsdel i taget:

```bash
python3 tools/hamta_lokalt.py --namn kandidater-oceanien --bildkandidater --region Oceanien --push
```

```bash
python3 tools/hamta_lokalt.py --namn kandidater-afrika --bildkandidater --region Afrika --push
```

```bash
python3 tools/hamta_lokalt.py --namn kandidater-amerika --bildkandidater --region Amerika --push
```

```bash
python3 tools/hamta_lokalt.py --namn kandidater-europa --bildkandidater --region Europa --push
```

```bash
python3 tools/hamta_lokalt.py --namn kandidater-asien --bildkandidater --region Asien --push
```

Filer som redan hämtats till en annan mapp under `inkommande/` hoppas över, så du kan köra dem i valfri ordning och om samma kommando om det stoppar.

**Varning (2026-12-14):** hoppet över redan hämtade filer läser bara mappar som finns på din dator. På en ren kopia av repot ser skriptet därför inte det som redan ligger på grenarna `inkommande/*`. Kör **inte** om `--bildbacklogg`, `--bildkandidater` eller `--bildsok alla` på en ren kopia: då hämtas ungefär 560 respektive 1 000 filer (cirka 270 MB) en gång till. Antalen som nämns nedan är från december 2026 och är nu inaktuella; allt i de omgångarna är redan hämtat och upplagt. Det som återstår står i [planering/2026-12-14-vecka-och-tokensnal-plan.md](planering/2026-12-14-vecka-och-tokensnal-plan.md).

**En färdig lista** (till exempel en agents lista över vapen eller flaggor, en rad per fil: `File:Namn.svg`, ev. tabb och id). SVG-filer ska alltid hämtas som original:

```bash
python3 tools/hamta_lokalt.py --namn vapen --original --lista vapen.txt
```

**En enstaka Commons-fil** (upprepa `--fil` för flera):

```bash
python3 tools/hamta_lokalt.py --namn prov --original --fil "File:Gotland vapen.svg"
```

**Andra källor än Commons** (till exempel en datafil): skriv en fil med en rad per fil, `adress`, tabb, `filnamn`, och kör:

```bash
python3 tools/hamta_lokalt.py --namn data --urls min-lista.txt
```

3. Skriptet skriver en rad per fil och till sist en sammanfattning. Filerna ligger i `inkommande/<namn>/` tillsammans med `index.json` (ett register över vad som hämtats). Det som inte gick står i `ej-hamtade.txt` i samma mapp.

**Säger skriptet att Wikimedia ber oss vänta:** vänta cirka tio minuter och kör exakt samma kommando igen. Det som redan är hämtat hoppas över.

## Ladda upp

**Det enklaste:** lägg `--push` sist i kommandot. Skriptet skapar en egen gren som heter `inkommande/<namn>`, committar bara mappen `inkommande/<namn>/`, pushar grenen och sätter dig tillbaka på din gren. Det rör aldrig `main`. Exempel:

```bash
python3 tools/hamta_lokalt.py --namn bilder --bildbacklogg --push
```

Skriv sedan till Claude Code: "Grenen `inkommande/bilder` finns". Då läggs filerna in och kontrolleras (licens, bildtext, källpost).

**Om `--push` inte fungerar** (till exempel inloggningen): filerna ligger kvar i mappen. Ladda då upp dem på GitHub:

1. Gå till `https://github.com/DasKrokodil/historia-globen`.
2. Tryck **Add file**, sedan **Upload files**. Välj **inte** "Create new file": då klistras text in som en enda fil, och det var vad som hände med `img/flags/inkommande`.
3. Dra in **filerna** (markera dem i mappen `inkommande/<namn>/` och dra, inklusive `index.json`). GitHub tar högst 100 filer åt gången: dela upp i flera omgångar med olika `--namn`.
4. Välj längst ned **Create a new branch for this commit** och skriv ett grennamn, till exempel `inkommande-bilder`. Pusha aldrig direkt till `main`.

## Vad agenten gör efteråt

- **Bilder:** `python3 tools/bild_hamta.py --lista <lista> --lokal-mapp inkommande/<namn>`. Metadata och licens hämtas som vanligt (det går bra från molnet), men själva bildfilen läses från din mapp i stället för från Wikimedia. Allt som inte är public domain, CC0, CC BY eller CC BY-SA avvisas som förut, och licens, bildtext och källpost kontrolleras av en agent.
- **Vapen och flaggor:** filnamnet matchas mot filsidan och licensen läses per fil, som i [beslutet 2026-12-09](beslut/2026-12-09-landskapsvapen-omgang-2-2553.md).
- **Mappen `inkommande/<namn>/` följer inte med till `main`:** agenten tar bort den i sin pull request, så att råfilerna inte ligger kvar i projektet.

## Källor för huvudstäder (#3181)

Samma skript hämtar också källorna för rikenas huvudstäder (#3074), som annars stoppas med 429 i molnet. Agenten lägger en lista med rikenas id i `data/utkast/huvudstader/omgang-<N>.txt` (ett id per rad) och ger dig kommandot. Till exempel för omgång 3:

```bash
python3 tools/hamta_lokalt.py --namn huvudstader-3 --huvudstader data/utkast/huvudstader/omgang-3.txt --push
```

För varje rike hämtas Wikidatas uppgift om huvudstaden (med årtal, stadens läge och namn på fem språk, i en enda fråga för alla riken) och Wikipedia-artikelns inledning med faktarutan. Det tar ungefär en halv minut för 20 riken, längre om Wikipedia ber skriptet vänta. Svaren sparas oförändrade som JSON i `inkommande/huvudstader-3/` och pushas på grenen `inkommande/huvudstader-3`. Skriv sedan till Claude Code: "Grenen `inkommande/huvudstader-3` finns".

**Alla riken som återstår på en gång:** skriv `kvar` i stället för listan. Då tas alla riken i `data/empires/index.json` som ännu saknar huvudstad (stater utan känd gräns och områden som inte är stater räknas inte; de har ingen sådan rad). Wikidata frågas i bitar om 40 riken (`wikidata-huvudstader-1.json`, `-2.json` …). I december 2026 var det cirka 590 riken och 430 filer i första varvet, och fler när Wikidata länkar till artiklar som rikets källor saknar. Med tre sekunders paus mellan filerna tar det ungefär en halvtimme. Avbryts det, kör samma kommando igen: det som redan är hämtat hoppas över.

```bash
python3 tools/hamta_lokalt.py --namn huvudstader-kvar --huvudstader kvar --push
```

**Riken utan Wikidata-id (#3303):** för riken som saknar Wikidata-källa i faktarutan, bland dem de moderna staterna, slår skriptet först upp id:t via Wikipedias API (`wikipedia-id-*.json`). Underlaget är rikets engelska Wikipedia-källor och rikets och delarnas engelska namn. Varje id är bara en kandidat. Wikidata ger kandidatens etikett, beskrivning, typ och år (`wikidata-kandidater-*.json`), och sedan hämtas kandidaternas huvudstäder och artiklar som för andra riken. Agenten avgör vilken kandidat som är riket. I december 2026 var det 269 riken och 368 titlar i 8 frågor, före huvudstäderna och artiklarna. Kommandot är detsamma som ovan, med ett nytt namn på mappen:

```bash
python3 tools/hamta_lokalt.py --namn huvudstader-id --huvudstader kvar --push
```

Landskortens huvudstäder (#3182) behöver ingen hämtning hemifrån; de kom ur Wikidata och Natural Earth direkt i molnet.

**Sedan när staden är huvudstad (#3359):** för moderna stater anger källorna ofta bara dagens huvudstad, utan år. När statens period på kartan börjar tidigare går det inte att anta att samma stad var huvudstad hela tiden. Kör då:

```bash
python3 tools/hamta_lokalt.py --namn huvudstader-sedan --huvudstader-sedan kvar --push
```

`kvar` tar de moderna stater som ännu saknar huvudstad (i december 2026 var det 23, varav 14 börjar före 1900). Stater utan Wikidata-källa slås först upp via engelska Wikipedia, som i omgången med `--huvudstader kvar`. Sedan frågar skriptet Wikidata om alla städer som har varit statens eller föregångarens huvudstad, med år, läge och namn, och hämtar hela den engelska artikeln om varje sådan stad, där det oftast står när den blev huvudstad. Det blir ungefär 100 filer och tar några minuter. Agenten sammanställer med `python3 tools/huvudstader_lokalt.py inkommande/huvudstader-sedan`, som visar städerna med år och de meningar i artiklarna som nämner huvudstaden tillsammans med ett årtal. Den första körningen (2026-12-11) fick tidsgräns i Wikidata-frågan, eftersom frågan var felbyggd; efter rättelsen (#3359) räcker det att köra samma kommando igen. Det som redan är hämtat hoppas över.

**Läget för städerna i faktarutorna (#3384):** många riken har en faktaruta som länkar till en eller flera städer, men Wikidata anger inte alltid staden som rikets huvudstad, och då saknas stadens läge. Kör då:

```bash
python3 tools/hamta_lokalt.py --namn huvudstader-stader --huvudstader kvar --stader --push
```

Först hämtas allt som för `--huvudstader kvar`. Sedan läser skriptet länkarna i faktarutans fält `capital`, `capital_exile` och `seat` och slår upp varje stads Wikidata-id via Wikipedias API (`wikipedia-stader-*.json`). Därefter hämtar det varje stads läge, namn på fem språk och engelska artikel ur Wikidata (`wikidata-stader-*.json`, 100 städer per fråga). `data/utkast/huvudstader/extra-titlar.txt` lägger till artiklar för riken vars källor pekar fel (Irland, Georgien och Kina). Riken i `data/utkast/huvudstader/utan-huvudstad.txt` räknas inte till `kvar` ([beslut 2026-12-11](beslut/2026-12-11-huvudstader-stader-och-rekommendationer.md)). Det blir några hundra filer och tar ungefär en halvtimme med tre sekunders paus. `python3 tools/huvudstader_lokalt.py inkommande/huvudstader-stader` visar varje länk med stadens id, läge och namn under artikeln.

**Hela artiklarna för de riken som är kvar (#3433):** när faktarutan inte räcker, för att huvudstaden står längre ner i artikeln eller för att staden saknar länk, lägg till `--hela`:

```bash
python3 tools/hamta_lokalt.py --namn huvudstader-hela --huvudstader kvar --stader --hela --push
```

Allt hämtas som med `--stader`, och dessutom hela den engelska artikeln (`wikipedia-hel__*.json`) för varje rikes källor. `data/utkast/huvudstader/extra-stader.txt` (rikets id och stadens artikel, en rad per stad) lägger till städer som källorna nämner utan länk; deras läge och namn hämtas och hela artikeln också. Titlarna i filen säger bara vad som ska slås upp; om staden var huvudstad avgör källorna. I december 2026 blev det cirka 170 hela artiklar för 81 riken, och det tar ungefär en halvtimme.

Skriptet väljer ingen huvudstad. Agenten sammanställer källorna med `python3 tools/huvudstader_lokalt.py inkommande/huvudstader-3`, jämför Wikipedia och Wikidata och skriver datan enligt källpolicyn, och tar bort mappen i sin pull request.

**Resultat, omgången `huvudstader-sista` (inläst 2026-12-19):** 106 filer för 27 riken (4 av 114 filer hämtades aldrig: tre Wikipedia-titlar som inte finns, rättade i listorna). Två riken fick huvudstad, bara där källorna ger både stad och koordinat: Ghuriderna (Herat och Ghazni; Firozkoh saknar koordinat) och Gökturkiska khaganatet (Suyab; Ötüken saknar koordinat). De 25 övriga får ingen markering, av dessa skäl:
- Staden finns i källorna men saknar koordinat, så den kan inte ritas: Akkadiska riket (Akkad), Funan (Vyadhapura), Khazarerna (Balanjar, Samandar, Atil), Östturkiska khaganatet (Ötüken, där Wikidata i stället anger Ordu Baliq), Kimek-Kipchak, Rouran, Tarumanagara (Sundapura, med "citation needed" i Wikipedia).
- Källorna anger ingen huvudstad, eller anger att den är okänd eller omstridd: Maliriket ("Location disputed"), Jin (Korea) ("Unknown"), Västra regionernas protektorat, Era of Fragmentation, Jämtland, Four Oirats, Oiratförbundet, Tümed, Avarkhanatet, Sjölandsdynastin, Shanstaterna (Wikipedia anger bara dagens Taunggyi).
- Artikeln gäller en annan enhet än riket, så uppgiften går inte att överföra utan eget antagande: Lilla nogajhorden (Nogajhorden), Södra Xiongnu (Xiongnu), Vita och Blå horden (Gyllene horden), Hertigdömet Akvitanien (artikeln som hämtades var Poitiers), Kastilianska kronan (huvudstäderna Madrid och Valladolid gäller 1561 och senare, riket här 1236–1515).
- Tysk-romerska riket: Wikipedia anger "Multiple" och hänvisar till avsnittet om huvudstäder och förvaltningscentra. Det är hämtat (`wikipedia-hel__Holy_Roman_Empire.json`) men inte inlagt; det kräver ett eget urval.
Ingen av dessa har lagts i `utan-huvudstad.txt`, eftersom det är DasKrokodils beslut (2026-12-11) vilka riken som får stå där. De räknas därför fortfarande som saknade av `--huvudstader kvar`.

## Källor och bilder för de godkända temana (beslut 2026-12-10)

Urvalen för byggnadsverk (#2646), utbildning (#2648), teknik och medicin (#2663), politik (#2649), kulturpaketet (#2651), krigare (#2655) och personerna (#2643) är godkända. Ett kommando hämtar underlaget för alla sju:

```bash
python3 tools/hamta_lokalt.py --namn teman-1 --teman --push
```

Skriptet läser urvalsfilerna i `docs/utkast/issue-<N>/`. Det tar Wikidata-id på de numrerade tabellraderna och de engelska Wikipedia-länkarna; reserver i löptext och strukna rader tas inte med. I december 2026 blev det 212 poster.

- **Första varvet:** sex frågor till Wikidata (`wikidata-teman-1.json` … `-6.json`) och 42 Wikipedia-artiklar.
- **Andra varvet:** cirka 170 artiklar till och cirka 240 bilder. Det är högst två bilder per post (Wikidatas bild, P18, i 960 px), och poster som Wikidata länkar till följer med.
- **Tid:** med tre sekunders paus tar hela hämtningen ungefär en halvtimme. Avbryts den, kör samma kommando igen.
- **Resultat:** `teman.json` i mappen säger vilken artikel och vilka bilder som hör till vilken post.

Skriv sedan till Claude Code: "Grenen `inkommande/teman-1` finns".

Om du bara vill ta ett av temana, ge urvalsfilen efter `--teman`, till exempel `--teman docs/utkast/issue-2655/urval-krigare.md`. `--teman 1` tar bara de sju första.

### Omgång 2: himlen, miljöhistoria, transport och mat (#3263, 2026-12-11)

Urvalen för himlen (#2641), miljöhistoria (#2658), transport och kommunikation (#2659) och mat och grödor (#2660) godkändes 2026-12-11. Ett kommando hämtar underlaget för alla fyra:

```bash
python3 tools/hamta_lokalt.py --namn teman-2 --teman 2 --push
```

Det blir 187 poster: fem frågor till Wikidata och Wikipedia-artiklarna i första varvet, sedan fler artiklar och högst två bilder per post i andra varvet. Räkna med ungefär en halvtimme. Avbryts den, kör samma kommando igen. Skriv sedan till Claude Code: "Grenen `inkommande/teman-2` finns".

Skriptet väljer ingenting och skriver ingen data. Agenten öppnar källorna, jämför Wikidata och Wikipedia enligt källpolicyn och kontrollerar varje bilds licens och motiv själv innan något hamnar på globen. Sedan tar agenten bort mappen i sin pull request.

## Konstbilderna till allmänbildningsquizet (#1126)

Skriptet läser `data/allmanbildning/` och hämtar bara de bilder som saknar sin fil. Just nu saknas ingen, så det här behövs bara när nya frågor har lagts till.

```bash
python3 tools/hamta_lokalt.py --namn allmanbildning-konst --allmanbildning --push
```

Skriv sedan till Claude Code: "Grenen `inkommande/allmanbildning-konst` finns". Agenten gör webp-filerna med `python3 tools/allmanbildning_bilder.py inkommande/allmanbildning-konst`.

## Källor för länderkort i hela världen (#3205)

Länderkorten ska finnas för alla länder i världen (beslut 2026-12-10). Ett kommando hämtar källmaterialet för alla länder som ännu saknas i `data/platser.json`:

```bash
python3 tools/hamta_lokalt.py --namn lander-1 --lander kvar --regioner --push
```

- **Första varvet:** en fråga till Wikidata om alla självständiga stater (cirka 195), med ISO-koder och namn på fem språk. Skriptet jämför med `data/platser.json` och tar bara de länder som saknas.
- **Andra varvet:** huvudstäder med årtal och koordinat, grundande, flaggor, vapen och regionerna på första nivån (Wikidata, i bitar), och inledningen av landets artikel och av historikartikeln på engelska Wikipedia.
- **Tredje varvet:** högst två flaggor och två vapen per land från Commons. Med `--regioner` kommer även inledningen av artikeln för varje region (delstat, provins, Bundesland). Det blir några tusen artiklar.
- **Tid:** med regionerna tar det några timmar. Utan `--regioner` går det på ungefär en halvtimme. Avbryts det, kör samma kommando igen.
- **Resultat:** `lander.json` i mappen säger vilka filer som hör till vilket land och vilken region.

Gränserna hämtas inte här; dem tar `tools/platser_gransar.py` ur Natural Earth. Vill du bara ta några länder, ge ISO-koder: `--lander KE,PE`. Ordet `alla` tar även länderna som redan finns.

Skriv sedan till Claude Code: "Grenen `inkommande/lander-1` finns".

## Underlag för jordens historia (#3206)

Underlaget för version 8 hämtas med ett kommando:

```bash
python3 tools/hamta_lokalt.py --namn jordens-historia-1 --jordens-historia --push
```

- **Paleobiology Database:** tidsskalan och, för dinosaurier, flygödlor, fisködlor, svanödlor, mosasaurier och trilobiter, alla fynd (nutida och forntida koordinater) och alla släkten. Licensen är CC0 och står i varje svar. Det blir ungefär 60 MB, och den största filen (trilobiterna) är cirka 32 MB.
- **Händelser i jordens historia:** Wikidata, Wikipedia och bilder för 19 händelser (stora utdöenden, nedslag, istider, syresättningen, superkontinenterna), på samma sätt som för temana.
- **Resultat:** `jordens-historia.json` anger licensen och antalet poster per fil.

Skriptet hämtar allt; urvalet (20–40 välkända arter) görs av agenten efteråt. Inget visas på globen förrän tidsmodellen i #397 är bestämd.

**Urvalet (utkast):** `python3 tools/jordens_urval.py <mapp med pbdb-filerna>` (grenen `inkommande/jordens-historia-1`, läs in den med `git checkout origin/inkommande/jordens-historia-1 -- inkommande/jordens-historia-1`) skriver `data/utkast/jordens-historia/urval-arter.json` för de 36 släkten som står i skriptet. Allt utom listan med släktesnamn är PBDB:s egna värden. Händelserna står i `urval-handelser.json` (för hand, med jämförelse mellan Wikipedia, Wikidata och PBDB:s tidsskala). Båda läses inte av appen.

Skriv sedan till Claude Code: "Grenen `inkommande/jordens-historia-1` finns".

**Andra steget: släktena i urvalet (`--jordens-arter`, #52).** Kör först `git pull`, så att du har `data/utkast/jordens-historia/urval-arter.json`. Kommandot hämtar bara det som saknas efter första steget (PBDB hämtas inte om):

```bash
python3 tools/hamta_lokalt.py --namn jordens-historia-2 --jordens-arter --push
```

- För varje släkte i urvalet (36 stycken) hämtas Wikidata (en fråga: läge, namn på fem språk, artikel, bilder), den engelska Wikipedia-inledningen och högst två Commons-bilder i 960 px. Wikipedia svarar 429 från molnet, därför görs det hemma.
- Kontrollerat från molnet 2026-12-15: Wikidata-frågan gav träff för alla 36 släkten och 70 bildnamn; Wikipedia och Commons gick inte att nå därifrån.
- Uppskattning: cirka 110 filer, 10–20 MB och 6–10 minuter med tre sekunders paus. Stoppar Wikimedia, vänta tio minuter och kör samma kommando igen.
- Resultat: `teman.json` säger vilken artikel och vilka bilder som hör till vilket släkte; ett släkte vars artikel har ett annat namn än i PBDB står som ej hämtat i `ej-hamtade.txt`. Licensen för varje bild kontrolleras per fil när bilden används.

Skriv sedan till Claude Code: "Grenen `inkommande/jordens-historia-2` finns".

**Resultat (inläst 2026-12-15):** grenen har 107 filer (36 Wikipedia-artiklar, 70 bilder, `teman.json`, `wikidata-teman-1.json`, `index.json`), alla `ok`, inget stoppat, 13,7 MB. Ingen ny nedladdning behövs för #52: läs in grenen med `git checkout origin/inkommande/jordens-historia-2 -- inkommande/jordens-historia-2` och ta bort mappen i din pull request (behåll grenen). Kör inte `--jordens-historia` eller `--jordens-arter` igen.

`python3 tools/jordens_arter_underlag.py inkommande/jordens-historia-2` samlar det som behövs till en liten fil, `data/utkast/jordens-historia/arter-underlag.json` (läses inte av appen): per släkte PBDB:s ålder, Wikidatas start och slut (P580/P582) med precision, de två siffrorna i Wikipedias `fossil range` och bildfilerna. Där två källor skiljer sig mer än 10 miljoner år står `skiljer: true` (19 av 36), och uppgiften ska då skrivas öppet med spannet, inte med ett av värdena i tysthet. Ingen Wikipedia-text kopieras. Inget är avgjort av skriptet.

**Det som inte hämtades:** licensen per bild. Commons API svarade 429 från molnet även 2026-12-15. En agent kontrollerar den för just de bilder som används med `python3 tools/bild_hamta.py` (`--lokal-mapp inkommande/jordens-historia-2` läser filerna i grenen). Svarar Commons 429 även då, ska agenten lämna listan och be DasKrokodil om ett litet hemmakörning, inte försöka om i molnet.

## Sök och hämta bilder till händelser som saknar bild (#2463–#2467)

Sökningen på Commons stoppas ofta av 429 i molnet, och `--bildkandidater` hämtar bara kandidater som redan är funna. `--bildsok` gör båda delarna i ett kommando. Ge ett tema i `data/teman.json`, händelse-id eller `alla`:

```bash
python3 tools/hamta_lokalt.py --namn sprak-skrift --bildsok sprak-skrift --push
```

- **Urval:** händelserna i temat som saknar `images/events/<id>.webp` och inte är `draft`. Med `--region Europa` och `--limit 20` begränsas det.
- **Sökning:** skriptet söker kandidater (Wikidata P18 och Commons, samma som `tools/bildkandidater.py`) och hoppar över händelser som redan är sökta. En sökning som stoppades av 429 tas om nästa gång; `--sok-om` söker allt på nytt.
- **Hämtning:** de två främsta kandidaterna per händelse (licens "trolig" före "flagga", aldrig "avvisad") hämtas i 960 px.
- **Resultat:** `bildsok.json` i mappen har för varje händelse alla kandidater med licensklass, upphovsperson, datum och filsida, och vilka som hämtades. Hittades inget, står händelsen där utan kandidater, och det betyder inte att en fri bild saknas.
- **Tid:** ungefär en minut per händelse när Commons svarar, längre vid 429. Avbryts det, kör samma kommando igen.

Skriptet godkänner ingen bild. Agenten öppnar varje filsida, kontrollerar licensen och att motivet visar händelsen, och skriver bildtext och källpost (`tools/bild_hamta.py --lokal-mapp inkommande/sprak-skrift`). Skriv sedan till Claude Code: "Grenen `inkommande/sprak-skrift` finns".

## Bilder till händelser med 3D-figur (#5334)

Figurerna (fältet `figure` i händelsen) får ett kort med bild överst. Händelser med figur som saknar riktig bild hittar skriptet själv, så du anger ingen lista. Det söker Commons som `--bildsok`, tar de två främsta kandidaterna per händelse (ur `data/utkast/bildkandidater/` där de redan finns), och hoppar över filer som redan ligger i `inkommande/` eller på grenarna `inkommande/*` på GitHub (skriptet hämtar bara deras `index.json`), så varningen 2026-12-14 om omhämtning gäller inte här. Kör från historia-globen-mappen:

**Starta från telefonen (GitHub-appen, beslut 2026-12-29):** Actions, **Hämta allt kvar**, **Run workflow** (grenen `main`) och fyll i:

| Fält | Värde |
|---|---|
| `lage` | `figurbilder` |
| `namn` | `figurbilder-1` |
| `urval` | tomt |
| `adresser` | tomt |
| `torr` | av (kryssa i den först om du vill se listan) |

Flödet lägger resultatet på grenen `inkommande/figurbilder-1`. Hemifrån går det också, med samma läge:

```bash
git pull
python3 tools/hamta_lokalt.py --namn figurbilder-1 --figurbilder --push
```

Avbryts det eller stoppas något av 429, kör samma kommando igen: det som redan är sökt och hämtat hoppas över. Skriptet kontrollerar varken licens eller motiv. Agenten läser filsidan för varje bild (bara CC0, CC BY, CC BY-SA och public domain, ingen NC), bedömer att bilden passar händelsen och läser in grenen med `bild_hamta.py --lokal-mapp` (se [bilder-riktiga.md](bilder-riktiga.md)). Resultatet står i `bildsok.json` i mappen. Prov: `tests/hamta-lokalt-test.py`.

## Bilder till personer utan bild (#5361)

`--personbilder` fungerar som `--figurbilder` men för personhändelser (`kind: person`) som saknar riktig bild: skriptet hittar dem själv (inga draft), söker Commons, tar de två främsta kandidaterna per person och hoppar över filer som redan ligger i `inkommande/` eller på grenarna `inkommande/*`. Det väljer ingen bild och kontrollerar ingen licens. Agenten läser sedan filsidan och tar bara fria bilder (CC0, CC BY, CC BY-SA, public domain) av avlidna personer: porträtt, byst, målning, mynt eller foto, märkta enligt [bilder.md](referens/bilder.md). Finns ingen fri bild står kortet kvar utan bild; en illustration eller genererad bild av ett verkligt ansikte används aldrig.

Från GitHub Actions: **Hämta allt kvar**, `lage` = `personbilder` (när valet finns i flödet), `namn` = `personbilder-1`. Hemifrån: `python3 tools/hamta_lokalt.py --namn personbilder-1 --personbilder --push`. Prov: `tests/hamta-lokalt-test.py`.

### Bilder ur händelsens Wikipedia-artikel (`--artikelbilder`, #5334)

Titelsökningen på Commons ger ofta inget för händelser som saknar egen bild. `--artikelbilder` är ett tillägg till `--figurbilder` (eller `--personbilder`, `--bildsok`) som dessutom söker i händelsens Wikipedia-artikel:

1. Har händelsen ett Wikidata-id används Wikidata-postens engelska Wikipedia-sida. Annars söks titeln på engelska Wikipedia och första träffen används. Den träffen kan vara fel artikel, och kandidaterna märks då `wikipedia-sokt-artikel` i stället för `wikipedia-artikel`.
2. Artikelns huvudbild (pageimages) och de första övriga bilderna läggs till som kandidater (högst fyra). SVG, GIF, flaggor, ikoner, kartor och vapen sorteras bort. Filer som inte finns på Commons (egna uppladdningar på Wikipedia) tas inte med.
3. Kandidaterna får samma licensklass och sparas i `data/utkast/bildkandidater/` med artikelns namn i `artikel_sokt` (visas också i `bildsok.json`). Skriptet hoppar sedan över filer som redan ligger i `inkommande/` eller på grenarna `inkommande/*`, så bara nya filer hämtas.
4. En händelse som redan sökts i artikeln söks inte om utan `--sok-om`. Stoppas ett anrop (429) märks händelsen inte som sökt, så nästa körning tar den.

Skriptet väljer ingen bild och kontrollerar varken licens eller motiv. Agenten öppnar filsidan, och för `wikipedia-sokt-artikel` kontrolleras också att artikeln handlar om händelsen.

Från GitHub Actions: **Hämta allt kvar**, `lage` = `artikelbilder` (när valet finns i flödet), `namn` = `artikelbilder-1`. Hemifrån: `python3 tools/hamta_lokalt.py --namn artikelbilder-1 --figurbilder --artikelbilder --push`. Prov: `tests/hamta-lokalt-test.py`.


## Utseendebilder till artkorten (#3728, del av #1877)

Artkortens steg "Visa tolkning av utseende" behöver riktiga bilder: öppna, gråa, omålade approximationer med fri licens och foton av skulpturer där skulptörens tillstånd är dokumenterat. `--artbilder` söker Commons efter fasta söktexter för neandertalare och Harbin (`ARTBILDER_SOK` i skriptet; tidig sapiens och LB1 fick bilder i #4580) och hämtar de främsta träffarna per art:

```bash
python3 tools/hamta_lokalt.py --namn artbilder-2 --artbilder --push
```

- **Resultat:** `artbilder.json` har per art alla kandidater med licensklass, upphovsperson, kredit, beskrivning och filsida, och vilka som hämtades (`--per-art N`, standard 6). Hittades inget, står arten där utan kandidater, och det betyder inte att en fri bild saknas; en sökning som stoppades står under `ej_sokt` och tas om nästa gång.
- **Skriptet godkänner ingen bild.** Agenten öppnar varje filsida och kontrollerar både fotografens licens och **skulptörens rätt** (uppladdad av skulptören själv, en VRTS-bekräftelse som namnger skulptören och täcker verket, eller fritt av ålder; fotografens licens räcker inte), att motivet är en grå omålad approximation och vilken skalle den bygger på. `forhistoriker` granskar varje bild före release.
- Skriv sedan till Claude Code: "Grenen `inkommande/artbilder-2` finns".

## Terräng till platsens karta (#3018)

Reliefbilden (44 MB, `naciscdn.org`) är spärrad i vissa molnmiljöer, så terrängen hämtas hemifrån (DasKrokodil 2026-12-11). Ett kommando gör skivorna för alla länder som återstår och laddar upp dem:

```bash
python3 tools/terrang.py --kvar 99 --typ country --push terrang-1
```

- `--kvar N` tar de N minsta platserna som får platsens karta och har ram på 5–45 grader som saknar terräng (`--kvar 99` tar alla; med `--typ country` är det länder, utan filtret också landskap; platser vars land är över 15 grader på marken får globflyget och räknas inte). Samma kommando kan köras om.
- Skivorna hamnar i `inkommande/terrang-1/` (inte i `images/karta/`) och laddas upp på grenen `inkommande/terrang-1`. Mappen har också `terrang.json` med varje skivas bounds, mått och filstorlek, så att agenten kan skriva raderna i `data/bildlager.json` utan att köra om. Det tar ungefär en minut per ett par länder, plus nedladdningen av reliefbilden.
- Reliefbilden hämtas och packas upp tillfälligt och tas bort automatiskt.
- Skriv sedan till Claude Code: "Grenen `inkommande/terrang-1` finns". Agenten lägger in skivorna i omgångar om högst fem, med mätning av filstorlek och minne (#3021), och tar bort mappen i sin pull request.
- `python3 tools/terrang.py --visa-kvar` listar bara vad som återstår, utan nedladdning.
- Marginalen runt varje land är 0,5 (som i piloten); skivor gjorda med 0,3 gav synliga kanter i datorfönstret och används inte (beslutet 2026-12-11). Körningen tar bara någon minut, så en omgång om fem länder kan lika gärna göras i molnet: `python3 tools/terrang.py --kvar 5 --typ country`.
- Skriptet varnar för skivor vars rutor är identiska. Delvis överlapp är tillåtet sedan beslutet 2026-12-11 (#3018); `scripts/validate-site.py` underkänner bara identiska rutor.

### Små terrängskivor (#3668)

`--min-grader 0` tar med även ramar under fem grader. Standardgränserna är fortfarande 5–45 grader. Med `--visa-kvar --min-grader 0` ser du kön utan att hämta bilder. För små ramar ger `--hojd` finare relief ur GEBCO. Verktyget hämtar bara höjderna för varje ram och använder Natural Earth för att avgränsa land. Det väntar tio sekunder mellan platserna i den här kön.

För att göra de fem minsta återstående skivorna hemma och skicka dem till en egen inkommande gren kan du köra följande från projektets rot.

```bash
python3 tools/terrang.py --kvar 5 --min-grader 0 --hojd --push terrang-sma
```

Ändra antalet efter hur många små platser som återstår. En ram under fem grader får en enda WebP med högst 800 pixlar på längsta sidan och kvalitet 70. Ramar över datumlinjen och små ramar utan synlig relief hoppas över. Vid avbrott ligger färdiga bilder och `terrang.json` kvar i `inkommande/terrang-sma/`.

## Odlad mark ur HYDE (#8)

`tools/hyde_odling.py` (#3451) hämtar bara de filer som behövs ur DANS-zippen (Range-anrop, cirka 47,5 MB för alla åtta steg, bara odlad mark), räknar ut grova rutnät (0,5°, fyra klasser) och skriver dem till `data/hyde/`. Bara Pythons standardbibliotek. Det går i molnet (hämtning cirka en minut, beräkning cirka tio sekunder), men skriptet fungerar lika bra hemifrån om DANS stoppar molnets adress:

```bash
python3 -I tools/hyde_odling.py alla --kvar
```

- `--kvar` tar bara de steg som saknar `data/hyde/odling-<steg>.json`; kommandot kan alltså köras om efter ett avbrott. `--bara 4000BC,2000AD` väljer steg för hand.
- Arbetskatalogen `/tmp/hyde-odling` (hämtade `.asc`-filer, cirka 0,5 GB uppackat) ligger utanför repot och finns inte kvar mellan sessioner. Står inget kvar att hämta tar skriptet inget.
- `python3 -I tools/hyde_odling.py kontrollera` läser de incheckade filerna och visar summorna per steg mot HYDE:s egna regionsummor och artikelns tabeller, utan nätverk.

Förstudiens verktyg `tools/hyde_forstudie.py` (numpy och Pillow, bete och steget 8000 f.Kr.) finns kvar eftersom `hyde_odling.py` hämtar med dess kod; dess utdata i `data/utkast/hyde/` rensades i #3452. Bilderna till bildlagret ritas ur de incheckade rutnäten, utan nätverk: `python3 -I tools/hyde_odling.py bilder` (en PNG per steg i `images/lager/`).

## Allt som väntar, med ett kommando (`--allt-kvar`)

Beslut 2026-12-10: för varje stor hämtning ett skript som själv hittar det som återstår. Det här läget kör alla omgångar som ännu väntar, en i taget:

```bash
python3 tools/hamta_lokalt.py --allt-kvar --push
```

- Omgångarna står i `ALLT_KVAR` i `tools/hamta_lokalt.py` (i dag artbilderna #3728, de huvudstäder som saknas #3074 och ljudklippen till ljudpiloten #2628, som `ljud-2` (meningsklippet till luxemburgskan, #4199; pilotens första omgång `ljud` är inläst): originalfiler ur `data/utkast/ljud/hamta-2.txt`, inlästa med `tools/ljud_in.py`). Ta bort en rad när omgången är inläst.
- Varje fil `*.txt` i `data/utkast/hamta-kvar/` körs som en `--urls`-lista (`adress<TAB>filnamn` per rad); filnamnet blir omgångens namn. Så läggs kartor, citat och andra enstaka källor till utan att koden ändras. Ljudfiler (ogg, wav, mp3, flac, opus) hämtas alltid som originalfil, och en fråga till Wikimedias `api.php` med `format=json` sparas som JSON (#4666). En webbsida sparas bara när filnamnet i listan slutar på `.html` (#3204). Är originalet till en flac- eller wav-fil större än 50 MB hämtas Commons mp3-version i stället (#4723).
- Varje fil `*.bildsok` i samma mapp (ett händelse-id per rad) körs som en `--bildsok`-omgång: fria bilder söks på Commons till de händelser som saknar bild, högst åtta kandidater per händelse. Är Commons sökmotor upptagen väntar skriptet och söker om, sammanlagt i cirka 20 minuter; det som ändå stoppas står i sammanfattningen. Kategorier i `data/utkast/bildsok-termer.json` (`Category:…`) går inte via sökmotorn. Så får en ny omgång händelser sina bilder med samma knapp (#4981).
- En omgång vars gren `inkommande/<namn>` redan finns på GitHub hoppas över, även i en ny kopia av repot. Det som redan är hämtat hämtas alltså inte om.
- `--torr` visar bara vad som skulle köras. Ett fel i en omgång stoppar inte de andra; sammanfattningen sist visar vad som är klart. Stoppar Wikimedia (429) kör du samma kommando igen.
- **Från telefonen, utan dator:** se "Starta en hämtning från GitHub-appen" nedan.

## Starta en hämtning från GitHub-appen (utan dator, #4498)

Arbetsflödet `.github/workflows/hamta-kvar.yml` hämtar på GitHubs servrar. Öppna GitHub-appen, repot, fliken Actions, "Hämta allt kvar", "Run workflow" (grenen ska vara `main`). Kryssa gärna i **torr** först: då visas bara vad som skulle hämtas.

**Ett tryck räcker** (beslut 2026-12-24, [en-knapp-for-hamtning](beslut/2026-12-24-en-knapp-for-hamtning-3204.md)): `allt-kvar` tar alla omgångar och listor, även musiken, och hämtar därefter språkljuden. Språkljuden får en egen pull request, och hoppas över om en tidigare hämtning ännu inte är sammanslagen.

Så här startar du från telefonen:

1. Öppna GitHub-appen och repot `historia-globen`.
2. Tryck på **Actions** och sedan **Hämta allt kvar**.
3. Tryck på **Run workflow**. Grenen ska vara `main`.
4. Låt fälten stå så här (det är de förvalda värdena) och tryck på **Run workflow** igen:

| Fält | Värde |
|---|---|
| `lage` | `allt-kvar` |
| `namn` | tomt |
| `urval` | tomt |
| `adresser` | tomt |
| `torr` | av |

Då hämtas också bilderna till händelserna i listorna `*.bildsok`, till exempel `seder-omgang-a`. Du behöver aldrig skriva in några händelse-id själv.

Öppna körningen när den är klar. Sammanfattningen säger vilka grenar som skapades, vad som saknas och varför, och vad du ska köra hemifrån.

| Färg | Betyder |
|---|---|
| Grön | Inget nytt att läsa in. Det som bara går att hämta hemifrån kan ändå stå i sammanfattningen. |
| Röd | Oftast: nya grenar finns att läsa in (så är det tänkt). Annars saknas något som går att åtgärda; sammanfattningen säger vad. |

**Webbplatser som alltid stoppar GitHubs servrar:** `teara.govt.nz` och `nzhistory.govt.nz` svarar 403 med en kontroll av att besökaren är en webbläsare. Vi försöker inte komma runt den. Kör kommandot i sammanfattningen hemifrån; blir det 403 där också, spara sidorna i webbläsaren och ladda upp dem på GitHub.

| Fält | Vad du skriver |
|---|---|
| `lage` | `allt-kvar` (allt som väntar, förvalt), `artbilder`, `huvudstader`, `bildsok`, `bildkandidater` eller `urls` |
| `namn` | Omgångens namn, blir grenen `inkommande/<namn>`: små bokstäver, siffror, `-` och `_`. Tomt ger läge och tid. Lämnas tomt för `allt-kvar`. |
| `urval` | `bildsok`: ett tema, händelse-id med komma emellan, eller `alla` (måste fyllas i). `huvudstader`: `kvar` (förvalt) eller rikenas id. `bildkandidater`: tomt eller en världsdel. Övriga lägen: tomt. |
| `adresser` | Bara läget `urls`: en adress per fil, med valfritt filnamn efter, åtskilda med mellanslag (appens fält har bara en rad). |
| `torr` | Visa bara, hämta ingenting. |

Exempel för fältet `adresser`:

```
https://upload.wikimedia.org/wikipedia/commons/a/ab/Exempel.jpg exempel File:Annan_bild.png
```

- **Tillåtna adresser** är `https` hos Wikimedia Commons (`commons.wikimedia.org`, `upload.wikimedia.org`), Wikidata (`www.wikidata.org`, `query.wikidata.org`) och Wikipedia. Allt annat avvisas, även en omdirigering dit. Högst 200 per körning. Bara filer (bilder, ljud, SVG, PDF, zip) sparas, och en webbsida bara om filnamnet slutar på `.html`. Andra källor lägger du som förut i `data/utkast/hamta-kvar/` eller hämtar hemifrån.
- **Stora körningar:** `bildsok` med `alla` och `bildkandidater` utan världsdel kan ta längre än körningens gräns (cirka fem och en halv timme), och då sparas ingenting. Välj hellre ett tema eller en världsdel.
- **Efteråt** står de pushade grenarna och kommandot som läser in dem i körningens sammanfattning. Säg till Claude Code "Grenarna är pushade". Licens och motiv bedöms då av en agent.
- **Stoppades körningen (429):** det som hann hämtas finns på grenen, och en gren som finns hoppas över. Sammanfattningen har kommandot som tar resten under ett nytt namn (`<namn>-rest`).
- Flödet startas bara för hand och hämtar bara från `main` (från en annan gren går bara **torr**), använder inga hemligheter och pushar aldrig till `main` eller med force.

## Om något går fel

| Du ser | Gör så här |
|---|---|
| `python3: command not found` | Windows: `py -3` i stället. Mac: installera Python från python.org. |
| `HTTP 429` och "Wikimedia bad oss vänta" | Vänta tio minuter, kör samma kommando igen. |
| `svaret är ingen bild- eller SVG-fil` | Filen finns inte eller är blockerad; den hoppas över och står i `ej-hamtade.txt`. |
| `HTTP 404` | Filnamnet är felstavat eller filen är raderad på Commons. |
| `Kunde inte pusha automatiskt` | Använd uppladdningen på GitHub ovan. Filerna ligger kvar. |

Skriptet gör inget annat än att hämta och spara filer i `inkommande/` (och, med `--push`, committa den mappen på en egen gren). Det skickar ingen information om dig: användaragenten har bara projektets publika adress.

## Skog i platsens karta (#3022, #3658)

Kör från projektets rot med samma Python, Pillow och NumPy som för terrängen. Ett kommando gör upp till fem nya skogsskivor, från minsta ramen räknat.

```bash
python3 tools/skog_skiva.py --kvar 5
```

Byt `--kvar 5` mot `--alla` för alla återstående skivor eller mot `--plats skane blekinge` för namngivna platser. Kommandot läser de delar av [ESA WorldCover 2021](granskningar/2026-12-11-skogsdata-kallkontroll.md) som behövs. Det sparar en WebP per plats under `images/karta/`, högst 800 pixlar på längsta sidan och kvalitet 70 enligt #3659. Märket på kartan anger att skogen gäller 2021.

Efter varje färdig bild uppdateras skogsraden i `data/bildlager.json` och listan i `tests/grund-skivor.test.mjs` i terrängens ordning. Vid ett avbrott finns de färdiga skivorna kvar. Vid nästa körning hoppar verktyget över dem. Det skriver ut varför en skiva saknas om det inte finns träd i ramen eller om hela ramen ligger utanför täckningen. För en delvis täckt ram syns en anmärkning på kartan.

För att bara mäta filstorlekar, välj en separat tom mapp. Då lämnas både registret och provlistan orörda.

```bash
python3 tools/skog_skiva.py --plats sverige polen kenya --ut /tmp/skog-matning
```

## Marktäcke och skog för hela världen (#3022)

`tools/skog_varlden.py` läser ESA WorldCover 2021 (CC BY 4.0) för alla 2 651 rutor om 3 × 3 grader, men hämtar inte rutorna (hela världen är cirka 117 GB). Filerna är Cloud Optimized GeoTIFF: verktyget läser bara filhuvudet och den minsta nedskalade bildnivån med HTTP-delhämtning, cirka 20 kB per ruta, och sparar varje ruta som en liten PNG där värdet är WorldCover-klassen (10 = träd, 80 = vatten och så vidare; `index.json` har klasserna, gränserna och trädandelen per ruta). Allt blir cirka 55 MB och tar cirka 10–15 minuter. Standardbiblioteket räcker och inget kräver Wikimedia, så det går också från molnet.

```bash
python3 tools/skog_varlden.py --namn skog-varlden --push
```

`--fin` ger den näst minsta nivån (cirka 300 m i stället för 590 m, cirka 400 MB). `--ruta N54E015 N57E015` tar bara några rutor. Samma kommando kan köras om efter ett avbrott. Skriv sedan till Claude Code: "Grenen `inkommande/skog-varlden` finns". Skogen är dagens (2021), inte skogen vid händelsens tid; märkningen ska säga det, och källans kreditering står i `index.json`.

## Skogens historia och klimatzoner (#3667, #55)

Ett kommando hämtar underlaget till båda förstudierna ([skogens historia](forstudier/2026-12-15-skogens-historia-3667.md), [klimatzoner](forstudier/2026-12-15-klimatzoner-55.md)):

```bash
python3 tools/hamta_lokalt.py --namn naturdata-1 --naturdata --push
```

- **Skog:** pollenbaserad andel träd och öppen mark i Europa (LandClimII, PANGAEA, CC BY 4.0) för 25 tidsfönster från 11 700 år sedan till i dag, med medelfel och rutornas kvalitet, och samma sak för Nordamerika (Dryad, CC0).
- **Klimat:** Köppen–Geiger-kartor för 1901–1930, 1931–1960, 1961–1990 och 1991–2020 (Beck m.fl. 2023, figshare, CC BY 4.0) med teckenförklaringen. De plockas ur ett arkiv på 130 MB med delhämtning, så bara cirka 1 MB hämtas.
- **Förr:** BIOME 6000 (University of Reading, CC BY 4.0), vegetationstyp ur pollen på cirka 2 100 platser för 6 000 och 21 000 år sedan.

Allt blir cirka 2,5 MB och tar ungefär en minut. CSV-filerna krymps till de kolumner som behövs; `naturdata.json` i mappen anger källa, licens och det som skiljer sig mellan källorna (Becks egen webbsida länkar till fel licens, se förstudien). Kör du kommandot igen hämtas bara det som saknas, och finns grenen `inkommande/naturdata-1` redan på GitHub hämtas ingenting. I molnet gick allt utom Nordamerika (Dryad svarar 403 till molnets adress). Svarar Dryad 403 även hemifrån: pusha ändå, och skriv det till Claude Code. Skriv sedan: "Grenen `inkommande/naturdata-1` finns". Ingenting av detta läggs i appen förrän DasKrokodil har beslutat (#3667, #55).

## Regioner (delstater, provinser) för de länder som saknas i `lander-1`

`inkommande/lander-1` (2026-12-11) tog de 142 länder som då saknade landkort, med 2 352 regioner på första nivån (namn på fem språk, ISO 3166-2, koordinat, artikelinledning). De 53 länder som redan hade landkort fanns inte med, bland dem USA, Tyskland, Frankrike, Kina, Indien, Japan, Storbritannien, Australien och Mexiko. Deras regioner hämtas med ISO-koder (cirka 600–800 regioner, räkna med 1–2 timmar; Wikimedia kan be dig vänta, kör då samma kommando igen):

```bash
python3 tools/hamta_lokalt.py --namn lander-2 --lander AL,AT,AU,BA,BE,BG,BY,CH,CN,CY,CZ,DE,EE,EG,ES,ET,FI,FR,GB,GR,HR,HU,IE,IN,IS,IT,JP,KE,LT,LU,LV,MD,ME,MK,ML,MT,MX,NG,NL,NO,NZ,PE,PL,PT,RO,RS,SE,SI,SK,TW,UA,US,ZA --regioner --push
```

Gränserna för regionerna hämtas inte här: de finns för hela världen i Natural Earth 1:10m admin 1 (4 596 enheter, public domain, 5.1.2), och `tools/platser_gransar.py` tar dem direkt när en region byggs (det kräver inte Wikimedia). En region byggs bara när den har minst fem synliga händelser (beslutet 2026-11-14).

### Resultat: `lander-2` och `tools/regioner_lander.py` (#3674)

`inkommande/lander-2` (2026-12-14, 53 länder, 1 371 regioner, 45 MB) är inläst som underlag och ligger kvar som gren tills regionkorten byggs (mappen läggs inte i `main`: bilderna och artikelinledningarna behövs inte där). `python3 tools/regioner_lander.py --lander inkommande/lander-2/lander.json --ne ne_10m_admin_1_states_provinces.geojson` parar varje Wikidata-region med en Natural Earth-enhet (samma ISO 3166-2, annars samma namn, annars att koordinaten ligger i enhetens polygon, då märkt `punkt-osaker`) och skriver `data/utkast/regioner/<ISO>.json` (läses inte av appen; 1 082 parade regioner, nycklarna `adm1` är Natural Earth-koderna som `tools/platser_gransar.py` använder). Inget är ur minnet och inga artikelinledningar kopieras. Prov: `tests/regioner-lander-test.py`.

Nivån per land står i varje fil (`niva`), och det som inte paras listas öppet (`barWikidata`, `barNaturalEarth`):

| Nivå | Betyder | Länder |
|---|---|---|
| samma | minst 90 % av båda listorna paras | AL, AT, BG, BY, CH, CN, CZ, EE, EG, FI, GR, HR, IN, JP, MD, MX, NG, PE, PL, PT, RO, SE, SI, SK, UA, US, ZA |
| ne-finare | Natural Earth har fler enheter än Wikidata-listan | HU, KE, MK, NO, NZ |
| wd-finare | Wikidata har fler (kommuner, utomeuropeiska områden) | CY, DE, ET, LU, ME, ML, RS |
| delvis | minst 60 % paras, resten listas | AU, IE |
| olika | listorna avser olika nivåer: ingen koppling skrivs, DasKrokodil avgör | BA, BE, ES, FR, GB, IS, IT, LT, LV, MT, NL, TW |

Det här bör du känna till (listan är inte granskad av en människa, bara kontrollerad mot de två källorna):
- **Kommuner är inte regioner.** Slovenien (212), Nordmakedonien (81), Litauen (59) och Lettland (41) har kommuner i Wikidata-listan. I Slovenien och Nordmakedonien är Natural Earth också på kommunnivå, så de paras men blir sällan regionkort (fem händelser per enhet). Litauen och Lettland paras inte.
- **Natural Earth ligger på en annan nivå än Wikidata** i bland annat Frankrike (101 departement mot 26 regioner), Italien (110 provinser mot 20 regioner), Storbritannien (232 enheter mot 4 länder) och Spanien (52 mot 20). Vilken nivå som ska gälla är ett beslut för DasKrokodil; regionen byggs i appen enligt Natural Earth.
- **Natural Earth är äldre än Wikidata** i Norge (före 2020 års sammanslagningar; fyra regioner paras bara via koordinaten), och två enheter i Kroatien har samma namn i fältet `name` (HRV-1602 och HRV-1604, rätt namn står i `name_en`).
- Områden som bara finns i Wikidata (till exempel Puerto Rico, Guam, Hongkong, Macao, Åland, Sevastopol) listas som `barWikidata`.
- Namnen finns inte på alla fem språk i alla poster: sv saknas på 46, es på 44, fr på 21, de på 7 och en på 1 av de parade regionerna. De fylls inte på; appen visar `en` och sedan `sv` när ett språk saknas.


### Regionkort: ett kommando för allt som återstår (#579, U9)

Förstudien [2026-12-15](forstudier/2026-12-15-regionkort-tackning-579.md) visade att `--lander … --regioner` inte räcker: Wikidatas lista över första nivån är en annan nivå än Natural Earths i tolv länder, och Grönland och Kosovo ingår inte i landlistan. Läget `--regionkort` utgår därför från Natural Earth i stället. Det räknar själv ut vilka regioner som har minst tre synliga händelser i `data/events.json` (`--minst N`; regionkort kräver fem, men regionerna med tre och fyra är nästa i tur, och täckningen ökar), hoppar över Sveriges landskap (`--utom SWE`) och hämtar för varje region:

- Wikidata-posten via Natural Earths eget fält `wikidataid` (saknas den används Natural Earths `wikipedia`-länk): namn på sv, en, de, es och fr, officiellt och inhemskt namn, ISO 3166-2, typ, koordinat och grundande.
- Fransk, italiensk och spansk region: `--slaihop FRA,ITA,ESP` (standard) slår ihop départements och provinser till Natural Earths fält `region`, och gruppens Wikidata-post hittas via överordnat område (P131) med samma namn.
- Artikelns inledning på engelska Wikipedia, annars svenska, tyska, spanska eller franska.
- Högst två flaggor och två vapen per region från Commons.

**Namn som saknas på ett språk** fylls i `regionkort.json` med engelska, och saknas även det med det lokala namnet. Varje språk har en källa i `namnKalla` (`wikidata`, `natural-earth`, `engelska` eller `lokalt`), så att språkexperterna ser vad som är reserv. Det som redan hämtats i en annan mapp (`lander-1`, `lander-2`) hämtas inte igen; manifestet säger i vilken mapp filen finns (`var: "annan mapp"`).

Kommandot hemma (cirka 300 regioner; räkna med 1–2 timmar, Wikimedia kan be dig vänta, kör då samma kommando igen). Natural Earth (40 MB) hämtas först till `inkommande/_cache/`, som inte följer med i `--push`:

```bash
python3 tools/hamta_lokalt.py --namn regionkort-1 --regionkort --original --push
```

`--original` ger flaggor och vapen som SVG. Skriv sedan till Claude Code: "Grenen `inkommande/regionkort-1` finns". `regionkort.json` har en ruta `kontroll` med det en människa bör se över: regioner utan Wikidata-post (`utanWikidata`), utan hämtad artikel (`utanArtikel`), grupper utan Wikidata-post (`gruppUtanWikidata`), regioner där Natural Earths och Wikidatas engelska namn skiljer sig (`namnAvviker`, ofta en felpekande `wikidataid`) och namn som fått reservspråk (`namnReserv`). Verktyget väljer ingen text och skriver ingen data i `data/`; texterna skrivs av en agent med öppnad källa per uppgift.

Prov: `tests/hamta-lokalt-test.py` (utan nätverk).

### Licenskontroll av valda bilder (`--licenskontroll`, #5334)

När agentens licenskontroll av valda bilder (`bild_hamta.py`) stoppas av 429 från Wikimedia i molnet försöks den inte om där. Läget `--licenskontroll LISTA` kör samma kontroll i GitHub Actions: det läser `data/utkast/hamta-kvar/<LISTA>.licens` (en rad per bild, `File:Namn.jpg<TAB>händelse-id`, `#` är kommentar), kör `bild_hamta.py --dry-run` (bara metadata och licens, ingen bild hämtas och ingen Pillow behövs) och skriver `licens.json` på grenen `inkommande/<namn>`. Agenten läser filen, bygger webp-filerna från bilderna som redan ligger på sin gren och läser in dem. Kontrollen bedömer inte motivet.

Från GitHub Actions: **Hämta allt kvar**, `lage` = `licenskontroll`, `urval` = listans namn utan ändelse, `namn` = valfritt omgångsnamn. Hemifrån: `python3 tools/hamta_lokalt.py --namn licens-1 --licenskontroll artikelbilder-licens --push`. Prov: `tests/hamta-lokalt-test.py`.
