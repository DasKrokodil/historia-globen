# Faktabalans: människor och kulturer (antropolog, 2026-12-21)

Underlag: repot på main 9899e3033 (2026-12-21), 3 521 händelser. Världsdel enligt en Python-kopia av `region()` i `js/model.js` (förenklade hjälpfunktioner för Anatolien och Kaukasus; summorna skiljer högst 3 från `docs/tackningsrapport.md`). Skript: granskarens arbetsmapp (skripten är inte incheckade, se rapport.md) (`ana.py`, `ana2.py`, `ana3.py`, `ana4.py`, `relgrid.py`, `show.py`, stickprov i `stick.txt`). Ordräkningarna gäller svensk `title` + `summary`.

**Kontrollerat:** siffrorna nedan, räknade på datan. **Antagande:** det som är märkt så. Jag har inte öppnat några externa källor i den här granskningen. Inga nya händelser föreslås, bara områden och typer.

Allvar: blockerar / viktigt / önskvärt. Prioritet 1–3.

## Det som fungerar (kort)
- Inga träffar på "primitiv", "vilde/vildar", "ociviliserad", "nya världen" eller "civiliserade". "Upptäckte" används nästan bara om vetenskap. Undantagen står i K9.
- Stickprovet med 60 `summary` (12 per världsdel, `stick.txt`) är sakligt. Urfolk är ofta subjekt: Ngāti Tūmatakōkiri i `tasman-och-maori-i-mohua`, `niutao-slar-tillbaka-krigare-fran-tonga` ("Enligt Niutaos muntliga historia"), Papunya Tula, Wave Hill, Waikato-Tainui. Kategorin `upptackter` har 103 händelser och ungefär hälften handlar om icke-europeiska resor, till exempel lapita, polynesier, Zheng He och Ibn Battuta.
- Fallturerna slutar med steget "Vems röster finns kvar?" (aztek, inka, songhai), och `kolonierna` tar med motståndet (Pueblo 1680, Túpac Amaru II, Haiti, Maji Maji). Det är en bra modell.
- Muhammed avbildas inte. `muhammeds-forsta-uppenbarelse` har bildtexten "Profeten avbildas inte", och `hijra` är en illustration utan personer. Ramarna i trosuppgifterna är bra ("Enligt islam …", "Kristna tror att …", "Enligt jainsk tradition …").

## Fynd

**K1. Inuitkortet visas utan granskare från folket.** Blockerar, prio 1. *Kräver mänsklig företrädare.*
- Siffror: `data/religions.json`, post `inuit-gronland`: `status: living`, `sensitivity: restricted-sources-only`, `review: source-checked`, källor `rink-1875-tales-eskimo` och `visitgreenland-myths-legends`. Kortet visas alltså. Ingen granskare från Grönland eller från en grönländsk institution nämns.
- Varför: min roll är att flagga urfolkskort och heliga berättelser som blockerande tills en granskare finns (#873). Beslutet 2026-11-13 (`docs/beslut/2026-12-03-tro-utan-stat-kort-873.md`, punkt 1) lät Inuit gå först utan granskare. Där krockar reglerna, och DasKrokodil behöver avgöra vilken som gäller. Kortet är i övrigt försiktigt skrivet: noten "Sett utifrån" säger att Rink var utomstående och att kortet inte säger något om tro i dag. Jag har inte öppnat källorna.
- Förslag: dölj kortet, eller märk det "väntar på granskning", tills en grönländsk institution eller företrädare har läst det. Fortsätt hålla det utanför quiz, jakt och lektioner (det gör det i dag: inget religionskort finns i `quiz.json` eller `uppdrag.json`).

**K2. Utanför Europa lyfts krig fram som det viktiga.** Viktigt, prio 1.
- Siffror: andelen krig bland `major`/`top` (mässingspunkt, etiketten "viktig händelse", först vid trängsel) är 24 % i Europa (56 av 237), 51 % i Asien (63 av 124), 43 % i Afrika (24 av 56), 52 % i Amerika (27 av 52) och 57 % i Oceanien (13 av 23). I Amerika ligger 9 av 51 före 1492. Från Mesoamerika och Anderna före kontakten finns bara `tikal-vaxer-fram`. Erövringen har 5 (Cortés, Noche triste, Tenochtitlans fall, Cajamarca, Cusco). Oceanien har 2 av 23 före 1770.
- Varför: Europa syns genom kultur, vetenskap och stater. Övriga världen syns främst genom krig, och ofta krig mot européer.
- Förslag: låt historikern gå igenom `major` per världsdel, med målet en liknande kategoriblandning. Lyft fram befintliga händelser om egen historia (Cahokia, Chaco, Moai, Kilwa och liknande finns redan som händelser).

**K3. Folk som nästan bara syns i krig eller förföljelse.** Viktigt, prio 1.
- Siffror: zulu har 10 händelser. 9 är krig med britter eller boer (`invasionen-av-zululand`, `slaget-vid-isandlwana`, `rorkes-drift`, `kambula`, `hlobane`, `ulundi`, `gingindlovu`, `blood-river-1838`, `solformorkelsen-vid-isandlwana-1879`), och 4 av dem är `major`. Bara 1 (`shaka-bygger-zuluriket`) handlar om egen historia. Romer och resande har cirka 13 händelser, och 9 handlar om förföljelse (Birkenau ×2, Lety, Jasenovac, Chełmno, Bełżec, Babyn Jar, Oberwart, Kinder der Landstrasse). Khoikhoi och San har 3, alla i kolonial kontext. Moriori har 1, och där är "kannibalism" det enda omdömet om samhället.
- Varför: ett folk som bara dyker upp när det förlorar eller förföljs blir ett offer, inte ett subjekt.
- Förslag: områden att fylla, med källa: "zuluriket och Mfecane, samhälle och politik 1700–1900", "romsk kultur, språk och organisering", "khoikhoi och San före 1652". Exempel behöver källkontrolleras.

**K4. Australien har ett hål på 1 800 år.** Viktigt, prio 1. *Delvis kräver företrädare.*
- Siffror: 114 händelser i Australien. Fördelningen: 23 före 3000 f.Kr., 8 mellan 3000 f.Kr. och 0, **0 mellan år 1 och 999**, 1 mellan 1000 och 1491, 4 mellan 1492 och 1699, 9 på 1700-talet och 34 efter 1946. Aboriginal historia syns i djup förhistoria och efter 1788, inte däremellan.
- Varför: det ger intrycket att inget hände före kolonisationen.
- Förslag: området "Aboriginska och Torres Strait-samhällen år 1–1788: arkeologi, handel, landskapsbruk". Bara arkeologi och öppet publicerat från folken själva. Ingen tro och inga heliga berättelser (#873: väntar på granskare).

**K5. Religionerna har slagsida mot kristendomen, och levande folkreligioner saknas.** Viktigt, prio 1.
- Siffror: kategorin `religion` har 211 händelser: Europa 89, Asien 56, Afrika 35, Amerika 21, Oceanien 10. Sökningar på händelsernas titel och text, i kategorin religion respektive i alla kategorier:

  | Tradition | I kategorin religion | I alla kategorier |
  |---|---:|---:|
  | Kristendom | 87 | 132 |
  | Judendom | 35 | – |
  | Islam | 26 | 75 |
  | Buddhism | 18 | 34 |
  | Hinduism | 4 | 11 |
  | Sikhism | 4 | – |
  | Jainism | 1 | – |
  | Zoroastrism | 0 | – |

  Afrikanska traditionella religioner (yoruba, orisha, vodun, dogon och liknande) ger 4 träffar i alla kategorier. Levande urfolksreligioner syns nästan bara som arkeologiska kultplatser.
- Varför: världens religiösa landskap framstår som kristet och europeiskt. Hinduism och levande traditioner i Afrika, Amerika och Oceanien syns knappt.
- Förslag: områdena "hinduiska traditioner: texter, tempel, rörelser", "afrikanska religioner och deras spridning till Amerika", "zoroastrism och parsier". Inramningen ska vara "I hinduisk tradition berättas …" och presens för levande tro. Inga sanningsomdömen.

**K6. Religionslagret målar kolonialmakternas religion över urfolkens mark.** Viktigt, prio 2.
- Siffror (`relgrid.py`, rutnät med 2 graders rutor och havet inräknat): år 1910 är Afrika söder om Sahara kristet i 262 rutor (140 ärvda och osäkra) och har "traditionell afrikansk religion" i 1. Australien är kristet i 174 rutor (alla osäkra) och har urfolkstro i 0. Ärvd religion följer `inherited` i `data/religions.json`, till exempel från "New France" 1724 till "British Empire" 1875–1949. Samlingsposterna blandar ihop helt olika folk: `afrikansk` omfattar Roman Empire, German Africa och British Empire; `tengrism` omfattar Union of Soviet Socialist Republics, Kuomintang och Communist Party of China; `folkreligion` omfattar Judea, Greek City-States och Democratic People's Republic of Korea (fältet `polities` i snapshots).
- Varför: brott mot "ingen enhetlig kultur". Lagret säger "rikenas officiella religion" (`data/ui/sv.json`, `layer.religionsNote`), men bilden visar en kristen kontinent just när kolonisationen börjar.
- Förslag: låt inte religion ärvas till kolonialvälden. Visa "uppgift saknas" i stället för kristendom. Granska polity-listorna i de tre samlingsposterna, som troligen är artefakter av `inherited` (antagande). Byt namnet "Traditionell afrikansk religion" till plural, eller ta bort ytan och hänvisa till kort enligt #873.

**K7. Illustrationer som efterliknar folkens egen konst.** Viktigt, prio 2. Bilderna har jag tittat på.
- `tenochtitlan` (`images/events/tenochtitlan.webp`) har bildtexten "i stil med aztekisk bildhandskrift", men bilden är ett europeiskt panorama med påhittade gestalter i fjäderskrudar. `machu-picchu` visar inkafolk i fantasifjädrar som betraktar sina egna ruiner, alltså en anakronism. `slaget-vid-nuuanu` är en gravyr i europeisk resestil där krigare faller utför stupet: våldsam och exotiserande. `hijra` visar kupoler och minareter år 622; att det är anakronistiskt är ett antagande som behöver kontrolleras.
- Varför: regeln säger traditionens egna avbildningar ur gamla verk först. Projektet använder redan Codex Mendoza (Bodleian, CC BY 4.0) i `codex-mendoza-malas-omkring-1541`. Att det finns fria foton av Machu Picchu på Commons är ett antagande som inte är kontrollerat.
- Förslag: byt till en verklig bild, i första hand ett blad ur en nahuakodex för Tenochtitlan och ett foto för Machu Picchu. Ta bort Nuʻuanu-illustrationen eller ersätt den med ett landskapsfoto. Det passar också bättre för elever.

**K8. Bildtäckningen är lägst för Afrika.** Önskvärt, prio 2.
- Siffror: andelen händelser med riktig bild är Europa 43 %, Asien 40 %, **Afrika 36 %**, Amerika 47 % och Oceanien 45 %. Illustrationer är bara 1 % överallt (38 totalt). Bland Afrikas `major` har 29 av 56 riktig bild. Bland urfolkshändelser har Amerika bild i 85 av 156 och Oceanien i 65 av 141.
- Förslag: prioritera Afrika i nästa bildhämtning (via `hamta_lokalt.py`). Om de riktiga bilderna av urfolk är koloniala avbildningar eller folkens egna är inte kontrollerat.

**K9. Ordval att se över.** Önskvärt, prio 3.
- `independence-i-kulturen` och `dorsetkulturen` använder "paleoeskimåisk". `chaco-canyon` och `mesa-verdes-klippbostader` använder "puebloindianerna", medan `pueblorevolten-1680` säger "puebloerna", alltså inkonsekvent. `island-blir-kristet` använder "Hedningarna", som är de kristnas ord. `balboa-nar-stilla-havet-1513` säger "den förste europé som upptäckte" där "nådde" vore bättre. `fedtjenkoglaciaren-upptacks-1878` säger "upptäcktes" utan att säga av vem. `moriori-pa-chathamoarna` säger "egen mytologi", men beslutet 2026-12-03 säger "berättelse". 62 sammanfattningar har "Enligt Wikipedia" i själva texten (Asien 21, Amerika 14, Afrika 11).
- Förslag: välj termer efter vad folken själva och nyare forskning använder (källa krävs, inte kontrollerad här), till exempel "paleo-inuitisk" och "förfäderliga pueblofolk". Flytta källhänvisningen till `sources`.

**K10. Traditioner dateras exakt.** Önskvärt, prio 3.
- `vita-hastens-tempel` har `edtf` "0068" men texten säger "Enligt traditionen". `khalsa-grundas` har "1699-04-13" och texten säger "Enligt traditionen". Bara dessa två av 37 traditionshänvisningar saknar osäkerhetsmarkör.
- Förslag: använd `0068?` respektive `1699-04-13?` (EDTF) och "enligt traditionen" i datumraden.

**K11. Muntlig historia och vardagsliv.** Önskvärt, prio 2.
- Siffror: ord som "muntlig" och "enligt traditionen" förekommer i bara 37 händelser (Europa 7, Asien 7, Afrika 10, Amerika 5, Oceanien 8). Vardag, mat och seder är jämnt fördelade, 16–20 % per världsdel.
- Förslag: typen "muntlig historia som källa" (till exempel griotberättelser, stillahavsgenealogier), inramad som i `niutao-…`. Exempel behöver källkontrolleras.

**K12. Urfolk och minoriteter utan händelser.** Viktigt, prio 2.
- Siffror (folknamn i text): adivasi 0 (träffarna gäller Gondar och Bhillamala), mapuche 0, Amazonas urfolk 1, maasai 1, ainu 2, urfolk på Taiwan och austronesier högst 3, Sibiriens folk cirka 4 (två är fossil i Jakutien). Som jämförelse: samer cirka 13 med bra blandning (landsmöte, sametingen, Jokkmokk, Laponia), aboriginer och Torres Strait 25.
- Förslag: områdena "Asiens urfolk (adivasi, ainu, Taiwan, Sibirien)" och "Sydamerikas urfolk utanför inkariket efter 1500". Samiskt och maoriskt innehåll om tro väntar på granskare (#873).

**K13. Turen Kolonierna saknar Stilla havet.** Önskvärt, prio 3.
- Siffror: `data/turer/kolonierna.json` har 18 steg i Asien, Afrika och Amerika och inget i Oceanien, trots att datan har gott om material (Waitangi, Myall Creek, Bringing Them Home).
- Förslag: ett steg om Australien eller Aotearoa med motstånd och upprättelse.

**K14. Religiös händelse i quizet.** Önskvärt, prio 3.
- Siffror: `data/quiz.json` använder `muhammeds-forsta-uppenbarelse` (ordningsfrågan `ordna-karthago-diamantsutran`), `stora-buddha-i-kamakura` och `alvastra-palbyggnad`. Lärarens nej gällde trokort, inte händelser. Texten är rätt inramad ("Enligt islam …").
- Förslag: låt en pedagog avgöra om en uppenbarelse ska användas som quizfråga. Byt annars till en händelse om byggnader eller texter.

**K15. Fun facts.** Bra, ingen åtgärd.
- Siffror: 76 fun facts. Världsdelarna förekommer så här: Europa 41, Amerika 38, Afrika 26, Asien 26, Oceanien 19. Vanligaste paret är Amerika–Europa (15). Kulturmöten skildras sakligt (`smittkoppor-sydney-jenner` nämner Bennelong vid namn, och `ordens-vandring-*` lyfter taíno och nahuatl). Ett par ankrar i Europa ("Gutenberg … sedan inkafolket"). Det är acceptabelt men kan varieras.

## Kräver mänsklig företrädare
- K1: Inuitkortet behöver en grönländsk institution eller företrädare.
- K4 och K12: allt som rör aboriginsk, Torres Strait-, samisk eller maorisk tro väntar på granskare (beslut 2026-11-13).

## Topp 5
1. K1: Inuitkortet visas utan granskare från folket (blockerar, DasKrokodil behöver avgöra hur reglerna ska tolkas).
2. K2: `major`/`top` är krig i 43–57 % av fallen utanför Europa, mot 24 % i Europa.
3. K5: kristendomen har 87 av 211 religionshändelser, hinduismen 4, och levande folkreligioner saknas.
4. K3 och K4: zulu syns i 9 krig av 10 händelser, romer i 9 förföljelser av cirka 13, och Australien har 0 händelser år 1–999.
5. K6 och K7: religionslagret målar kolonialmakternas religion (Afrika 1910: 262 kristna rutor mot 1) och blandar ihop folk i samlingsposter. Pastischillustrationerna av Tenochtitlan, Machu Picchu och Nuʻuanu bör ersättas med verkliga bilder.

## Förslag till nya issues (skapas inte)
- Inuitkortet: dölj det eller märk det "väntar på granskning" tills en grönländsk granskare finns (beslut krävs).
- Jämna ut `major`/`top` per världsdel så att kategoriblandningen blir likartad (historikern).
- Religion: hinduiska traditioner, zoroastrism och afrikanska religioner i diasporan som områden att fylla, med källa.
- Religionslagret: ingen ärvd religion till kolonialvälden, och granska polity-listorna i `afrikansk`, `tengrism` och `folkreligion`.
- Zuluriket, romsk historia, khoikhoi och San: egen historia utanför krig och förföljelse.
- Australien år 1–1788: arkeologi och handel, utan tro och heliga berättelser.
- Asiens och Sydamerikas urfolk: adivasi, ainu, Taiwan, Sibirien, mapuche och Amazonas.
- Ersätt illustrationerna `tenochtitlan`, `machu-picchu`, `slaget-vid-nuuanu` (och kontrollera `hijra`) med verkliga bilder.
- Ta fram fler riktiga bilder för Afrika, där andelen är 36 % mot 40–47 % för de andra.
- Ordval: paleoeskimåisk, puebloindianer, hedningar, upptäckte, mytologi. Flytta "Enligt Wikipedia" (62 st) från texten till `sources`.
- Sätt EDTF med osäkerhetsmarkör på `vita-hastens-tempel` och `khalsa-grundas`.
- Lägg till ett steg från Oceanien i turen Kolonierna.
- Låt en pedagog avgöra om religiösa händelser ska ingå i quizet (`muhammeds-forsta-uppenbarelse`).
