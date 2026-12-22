# Faktabalans: tid och tema (historiker, 2026-12-21)

Underlag: repot på main 9899e3033 (2026-12-21), 3521 händelser, 76 fun facts, 29 turer, 13 teman. Allt nedan är **räknat med skript** på datan (`analys.py`, `analys2.py`, `analys3.py`; utdata i `ut1.txt`–`ut3.txt`; skripten är inte incheckade, se rapport.md). Inga händelser eller årtal är tillagda ur minnet; "saknas" avser områden och typer.

Förbehåll (antagande, inte kontrollerat): världsdel räknas med en Python-kopia av `region()` i `js/model.js` där Egeiska kustlinjen är förenklad; den ger Europa 1253 / Asien 880 mot täckningsrapportens 1268 / 865, övriga lika. Delregioner (Afrika söder om Sahara, Sydostasien osv.) är grova lat/lon-lådor. Kvinno- och vardagssiffror är ordsökningar i svensk text och är riktvärden.

Perioder i tabellerna: P1 före -10000, P2 -10000..-3001, P3 -3000..-501, P4 -500..499, P5 500..999, P6 1000..1499, P7 1500..1799, P8 1800..1899, P9 1900..1945, PA 1946..1979, PB 1980-.

## Översikt

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Summa | Europa % |
|---|--:|--:|--:|--:|--:|--:|--:|
| P1 | 24 | 45 | 29 | 8 | 15 | 121 | 20 |
| P2 | 82 | 70 | 34 | 41 | 19 | 246 | 33 |
| P3 | 48 | 59 | 36 | 31 | 26 | 200 | 24 |
| P4 | 109 | 96 | 45 | 34 | 9 | 293 | 37 |
| P5 | 40 | 59 | 17 | 23 | 7 | 146 | 27 |
| P6 | 165 | 126 | 63 | 38 | 31 | 423 | 39 |
| P7 | 211 | 78 | 56 | 87 | 37 | 469 | 45 |
| P8 | 175 | 120 | 80 | 90 | 49 | 514 | 34 |
| P9 | 177 | 53 | 58 | 66 | 30 | 384 | 46 |
| PA | 86 | 86 | 73 | 57 | 28 | 330 | 26 |
| PB | 136 | 88 | 66 | 62 | 42 | 394 | 35 |

Kategorier totalt: civilisationer 693 (20 %), krig 595 (17 %), kultur 550, vetenskap 265, ekonomi 243, religion 211, natur 154, manniskan 146, hälsa 134, katastrofer 128, sport 117, rymden 107, upptäckter 103, klimat 74. Krig har gått från 58 % (beslut 2026-11-07, `docs/beslut/2026-11-07-arbetsko-tackning-balans.md`) till 17 %; det är en stor förbättring och ska sägas.

## Fynd

**H1. Krig och stat dominerar Afrika och Amerika under kolonialtiden, och Europa 1900–1945.** Prioritet 1.
Siffror: andel krig+civilisationer per cell: Amerika P7 59 % (87), P8 60 % (90); Afrika P8 52 % (80); Oceanien P8 61 % (49); Europa P9 68 % (177); Asien PA 63 % (86, varav krig 39). Amerika P7: krig 35, civilisationer 16, kultur 10, vetenskap 2, religion 2. Afrika P8: krig 22, civilisationer 20, kultur 5.
Varför: Afrika, Amerika och Oceanien möter användaren under 1500–1899 mest som erövring och krig. Egna samhällen, kunskap, handel och kultur under samma tid syns knappt, vilket förstärker en bild av "de andra" som objekt för europeisk expansion.
Förslag: nästa täckningsomgångar för Amerika P7, Afrika P8 och Oceanien P8 tar bara annat än krig/civilisationer (kultur, vetenskap, ekonomi, religion, hälsa), byggt ur Cliopatria/Wikidata och `tools/tackning.py`.

**H2. Den senaste täckningsomgången för Afrika och Asien förstärkte krigsslagsidan.** Prioritet 1.
Bevis: `docs/beslut/2026-12-18-tackning-afrika-asien-tunna-regioner-3762.md` rad 9: av tio valda händelser är minst åtta krig, uppror, massakrer, belägringar eller incidenter (bland annat Satsumaupproret, Miani, Singapore 1942, Jallianwala Bagh, Guldstolskriget, Khartoum, Mukdenincidenten) och en jordbävning; en är en politisk deklaration.
Varför: beslutet 2026-11-07 (punkt 2) säger att händelser som inte är krig ska prioriteras. Urvalet "regioner med 3–4 händelser" drar lätt till det mest dokumenterade, alltså krig.
Förslag: lägg en regel i #3762-omgångarna: högst en tredjedel krig per omgång, och redovisa kategorifördelningen i pull requesten.

**H3. Afrika har klart svagare källstatus.** Prioritet 1.
Siffror: andel `two-sources`: Europa 31 %, Amerika 25 %, Asien 22 %, Oceanien 20 %, Afrika 14 %. Andel händelser där enda källtypen är Wikipedia: Europa 29 %, Afrika 42 %, Amerika 42 %, Oceanien 41 %, Asien 48 %. Icke-wiki-källor i Europa domineras av snl.no (175) och lex.dk (119); för Afrika är de största pmc.ncbi (25) och snl.no (11).
Varför: Afrika och Asien vilar tyngre på en enda sekundärkälla, så fel där syns mindre. Nordiska uppslagsverk ger Europa en andra källa som andra världsdelar saknar.
Förslag: en riktad tvåkällsomgång för Afrika och Asien (Wikidata-jämförelse via `tools/kalla_hamta.py jamfor`, UNESCO, WHG), med mål att Afrika når minst 25 % `two-sources`.

**H4. Förhistorien och djup tid har nästan bara en källa.** Prioritet 2.
Siffror: `two-sources` P1 4 % (5 av 121), P2 1 % (3 av 246), P3 9 %; jämför P7–P9 33 %.
Varför: väntat (Wikidata saknar ofta datering för fynd), men det är perioderna med störst osäkerhet. Att statusen är `source-checked` bör inte läsas som lika säker som för 1800-talet.
Förslag: tvåkällskontroll mot forskningsartikeln som Wikipedia hänvisar till (doi) för förhistoriska händelser med `major` eller med i fun facts och turer, prioriterat.

**H5. 500–999 är den tunnaste historiska perioden, särskilt utanför Asien.** Prioritet 2.
Siffror: P5 har 146 händelser mot P4 293 och P6 423. Afrika 17, Oceanien 7. Grova delregioner P5: Sibirien/Centralasien 0, Sydostasien 2, Australien/NZ 0, Stillahavsöarna 7, Afrika söder om Sahara 9, Sydasien 8.
Varför: den som drar till år 700 ser en nästan tom glob utanför Medelhavet, Mellanöstern och Östasien, vilket undergräver idén om samtidighet.
Luckor (område, exempel behöver källkontrolleras): Afrika söder om Sahara 500–1000, Sydostasien 500–1000, Centralasiens stäpp 500–1000, Sydasien 500–1000.
Förslag: täckningsomgång P5 för dessa fyra delregioner, ur Cliopatria (riken) och Wikidata.

**H6. Kvinnor syns lite i händelserna, mer i temat.** Prioritet 2.
Siffror: 185 händelser (5 %) har kvinnoord (hon, henne, kvinn-, drottning m.fl.) i svensk titel eller sammanfattning, mot 500 (14 %) med han/honom/hans. Av 122 personhändelser (`born`/`died`) har 28 (23 %) hon/henne. Temat "kvinnor" har 72 händelser, väl spridda (Europa 23, Asien 21, Afrika 13, Amerika 9, Oceanien 6). Kvinnoord per period: P1–P5 sammanlagt 52, PB bara 9.
Varför: temat lyfter kvinnor, men i det vanliga flödet på globen är de sällsynta. Efter 1980 nästan helt borta.
Förslag: täckningsomgång med fokus på kvinnors historia (inte bara enskilda kvinnor: rösträtt, arbete, utbildning, hälsa), särskilt P8–PB och utanför Europa.

**H7. Turerna handlar mest om fall och krig.** Prioritet 2.
Siffror: av 29 turer är 14 "fall" (Västrom, Han, Songhai, Aztek, Inka, Osman, Mongol, Mogul, Ming, Abbasid) eller krig (två världskrig, Förintelsen, kalla kriget). Fem turer gäller bara Europa (Förintelsen, stenåldern i Norden, Västrom, välfärd och demokrati) eller nästan bara (flykt och migration 6 av 7 steg). Afrika har en egen tur (Songhairikets fall) och ingen om ett afrikanskt rike under uppgång eller blomstring. Oceanien har ingen egen tur. Bland 17 lektioner har 6 Europa som klar majoritet av stegen.
Varför: utom-europeiska riken presenteras genom sitt sammanbrott, ofta när européer kommer (Aztek, Inka, Mogul). Lärare får lätt med sig en krigs- och kollapsberättelse.
Förslag: nya turer om handel, kunskap och vardag utanför Europa (till exempel Indiska oceanens handel, en afrikansk eller oceanisk tur om något annat än fall), källkontrollerade per steg.

**H8. Fun facts är geografiskt jämna men undviker djup tid och har bara en källnivå.** Prioritet 2.
Siffror: 76 fun facts; världsdel berörs: Europa 39, Amerika 38, Asien 28, Afrika 26, Oceanien 19. 37 fun facts saknar Europa helt. Bland de 37 som parar Europa med en annan världsdel nämns den europeiska händelsen först i 21 (heuristik på textordning, antagande). Ingen fun fact använder en händelse före -10000 (P1: 0, P2: 6 händelsereferenser), trots att mammut/pyramid är själva idén. P6 (1000–1499) står för 43 av 164 händelsereferenser. Alla 76 är `source-checked`, ingen `two-sources`. Krig bara 3 referenser.
Varför: samtidighet går inte främst från Europa ut, vilket är bra. Men det mest oväntade (djup tid, förhistoria i Afrika och Oceanien) används inte.
Förslag: fun facts som kopplar P1–P2 till varandra eller till senare tid, och en tvåkällskontroll av alla leden i befintliga fun facts.

**H9. `major` (viktig händelse) gynnar Europa.** Prioritet 2.
Siffror: `major` per världsdel: Europa 233 (19 % av Europas händelser), Asien 122 (14 %), Afrika 56 (10 %), Amerika 51 (9 %), Oceanien 23 (8 %). `top` och `significance` är däremot jämnare (top: Asien 25, Europa 9).
Varför: enligt `docs/datamodell.md` rad 97 ger `major` mässingspunkt, etiketten "viktig händelse" och företräde vid trängsel. Europa blir alltså även visuellt viktigare.
Förslag: granska `major` per plats för Afrika, Amerika och Oceanien så att andelen närmar sig Europas, eller dokumentera varför den skiljer.

**H10. Norden väger tungt.** Prioritet 3.
Siffror: grov låda "Norden" 315 händelser, fler än Sydasien 172 och Sydostasien 103 tillsammans; 60 händelser har "Sverige" i platsnamnet. Västra/södra/centrala Europa 767, Östeuropa 171.
Varför: avsiktligt för en svensk publik (skolturer, landskap) och inte ett fel, men det bör synas i Om källorna. Östeuropa är tunt i förhållande till Västeuropa.
Förslag: notera den svenska tyngden öppet i Om källorna; Östeuropa i en täckningsomgång (se även `docs/beslut/2026-11-28-ostra-europa-fore-utvardering.md`).

**H11. Religion faller bort efter 1500.** Prioritet 3.
Siffror: religion per period: P6 63, P7 29, P8 14, P9 12, PA 6, PB 6.
Varför: modern religionshistoria (väckelser, nya rörelser, sekularisering, religion i avkolonisering) saknas nästan, vilket ger intrycket att religion bara hör till förmodern tid.
Förslag: täckningsomgång religion P8–PB, alla världsdelar.

**H12. Klimat och vetenskap tunna i vissa perioder.** Prioritet 3.
Siffror: klimat P9 1, PA 4; vetenskap PB 14 (lägst efter P5 sedan P3). Vetenskap 9 % av Asien, 7 % av Afrika, 6 % av Amerika och Oceanien.
Förslag: lägg in i nästa vetenskapsomgång (#84–#86-spåret).

## Kontrollerat och antaganden

- Kontrollerat: alla siffror ovan är räknade ur `data/events.json`, `data/funfacts.json`, `data/turer/*.json`, `data/teman.json` och `data/sources.json` på main 9899e3033. Beslutsfilerna som citeras är öppnade.
- Antaganden: ordsökningar för kvinnor, härskare och vardag; grova delregionlådor; textordningsheuristiken i H8; att `major` faktiskt syns som mässingspunkt (från datamodell.md, inte testat i webbläsaren).
- Inga externa källor öppnades i den här körningen; därför anges luckor bara som områden, utan exempel.

## Luckor (saknas)

Ur siffrorna ovan, inte ur minnet. Exempel behöver källkontrolleras mot Cliopatria/Wikidata och `python3 tools/tackning.py`.
- Afrika söder om Sahara 500–1500 utanför krig (P5 9, P6 33 händelser).
- Sydostasien före 1500 (P3 2, P4 3, P5 2).
- Centralasien och Sibirien, hela historisk tid (56 totalt, P5 0).
- Stillahavsöarna och Australien 500–1500 utom ankomsthändelser.
- Amerika 1500–1800: inhemska samhällen, ekonomi och kultur, inte bara erövring.
- Religion efter 1800, alla världsdelar.
- Kvinnors historia efter 1945.
- Fun facts med förhistoria före -10000.
- Turer om handel, kunskap och vardag utanför Europa; ingen Oceanien-tur.

## Topp 5

1. H1: Afrika, Amerika och Oceanien 1500–1899 visas mest genom krig och stat (52–61 %).
2. H3: Afrika 14 % `two-sources` mot Europa 31 %; Asien 48 % med bara Wikipedia.
3. H2: täckningsomgången #3762 valde nästan bara krig och våld, mot beslut 2026-11-07.
4. H7: 14 av 29 turer handlar om rikens fall eller krig; ingen Oceanien-tur, en Afrika-tur (ett fall).
5. H5: 500–999 är nästan tomt utanför Medelhavet, Mellanöstern och Östasien.

## Förslag till nya issues (skapa inte utan ok)

- Täckning: icke-krig för Amerika 1500–1799 och Afrika/Oceanien 1800–1899 (H1).
- Regel för #3762-omgångar: högst en tredjedel krig per omgång, kategorier redovisas i PR (H2).
- Tvåkällsomgång för Afrika och Asien, mål 25 % `two-sources` (H3).
- Tvåkällskontroll mot forskningsartikel för förhistoriska `major`-, tur- och fun fact-händelser (H4).
- Täckningsomgång 500–999: Afrika s. Sahara, Sydostasien, Centralasien, Sydasien (H5).
- Täckningsomgång kvinnors historia 1800–nu utanför Europa (H6).
- Två nya turer: handel eller kunskap utanför Europa, och en Oceanien-tur (H7).
- Fun facts med djup tid (före -10000) och tvåkällskontroll av alla fun facts (H8).
- Översyn av `major` per världsdel (H9).
- Om källorna: säg öppet att Sverige och Norden är tyngre (H10).
- Täckningsomgång religion 1800–nu (H11).
