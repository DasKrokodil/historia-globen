# Teknik och medicin: förslag på urval och källplan, Afrika söder om Sahara och Sydasien först (#2663, del av #1111)

**Status:** GODKÄNT 2026-12-10 enligt rekommendationerna i frågeavsnittet (beslut: [2026-12-10-teman-urval-godkanda](../../beslut/2026-12-10-teman-urval-godkanda.md)). Ursprungligen FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Gjord av Claude Code 2026-12-10.

## Kort sammanfattning

- **24 kandidater**: 9 från Afrika söder om Sahara, 13 från Sydasien och 2 medicinska framsteg i Europa som issuet nämner. Förslaget på **första batchen är 12 nya händelser**. Tre kandidater finns redan som händelser.
- **Wikidata räcker inte för teknik och medicin**, precis som kandidatlistan (#2584) visade. Av 33 öppnade Wikidata-poster hade bara 13 något årtal alls. Uppgifterna här kommer därför i första hand ur **engelska Wikipedia**, som jag öppnade som råtext 2026-12-10, och ur en öppnad primär källa där den fanns (U.S. National Library of Medicine för kejsarsnittet 1879). Wikipedia är sekundärkälla. Högst `source-checked`.
- **Behring och Kitasato 1890: platsen går nu att belägga.** Engelska Wikipedia om Kitasato säger att de arbetade tillsammans **i Berlin** 1890. I #1299 gick platsen inte att belägga. Det är bara en källa, alltså högst `source-checked`.
- **Ett afrikanskt medicinskt framsteg från 1800-talet med öppnad källa:** kejsarsnittet i Kahura (Uganda), som Robert Felkin såg 1879. **Källorna skiljer sig om platsen** (Kahura eller Bunyoro), se tabellen.
- **Påståenden om oberoende uppfinning eller prioritet är omstridda.** De står öppet med "källorna skiljer sig" och ska aldrig höjas till `two-sources`. Tydligast gäller det järnet i Nok, Bakhshalimanuskriptet och tandborrningen i Mehrgarh.
- Spridningslinjer (papper, krut) är **inte med**, enligt issuet, i väntan på #2604.

## Utgångsläget (mätt 2026-12-10)

Händelser som visas (inte `draft`), räknade med `region()` ur `tools/tackningsrapport.py`:

| Kategori | Afrika | Asien | Europa | Amerika | Oceanien |
|---|---:|---:|---:|---:|---:|
| `vetenskap` (202) | 48 | 86 | 51 | 17 | 0 |
| `halsa` (97) | 26 | 35 | 27 | 9 | 0 |

`region()` skiljer inte Afrika söder om Sahara från Nordafrika, eller Sydasien från övriga Asien. Den uppdelningen kräver en egen räkning, som inte är gjord. Oceanien saknar helt teknik och medicin; det ingår inte i det här issuet men är värt ett eget.

## Hur tabellen ska läsas

- **År** står som astronomiskt år (0 = 1 f.Kr., −749 = 750 f.Kr.). "f.Kr." och "e.Kr." skrivs ut i texten där källan anger det.
- **Källa:** WD = Wikidata-posten (öppnad), WP = engelska Wikipedia, sidan i parentes (öppnad som råtext), NLM = U.S. National Library of Medicine, utställningen "Cesarean Section – A Brief History", del 2 (öppnad).
- **Batch 1** markerar förslaget på första batchen.

## Afrika söder om Sahara (9)

| Nr | Kandidat | Wikidata | Vad källan säger (år, plats) | Källa | Oenighet och anmärkning | Kategori | Batch 1 |
|---:|---|---|---|---|---|---|:-:|
| 1 | Järnframställning i Nokkulturen | Q927291 | Järnmetallurgi *kan* ha utvecklats oberoende i Nokkulturen mellan 750 och 550 f.Kr. Fynd av smidesjärn, slagg och blästermunstycken. Nigeria. WD: kulturen från −1499 (sekel) till 0 (år). | WP (*Nok culture*), WD | **Omstritt:** WP skriver "may have independently developed". Skrivs som möjligt, inte som säkert. WD:s slutår 0 med årsprecision ser ut som ett fel i posten. | vetenskap | ✓ |
| 2 | Bronsgjutning i Igbo-Ukwu | Q1024641 | Brons gjutet med förlorat vax, daterat till 800-talet e.Kr., "århundraden före andra kända brons i regionen". Den första fyndplatsen hittades 1938. Nigeria; WD [7.017, 6.017]. | WP (*Igbo-Ukwu*), WD | WD har inget årtal. Dateringen kommer bara från WP, som hänvisar till Metropolitan Museum. | vetenskap | ✓ |
| 3 | Järnindustrin i Meroë | Q5780 | WP: rikets välstånd byggde på en stark järnindustri, och området hade järnmalm och hårt trä. WD: Meroë [33.751, 16.935]; P571 −2499 och P576 −1499 (båda med sekelprecision). | WP (*Meroë*), WD | **Saknar årtal för järnet.** WD:s årtal gäller staden, inte järnet. Behöver en källa med datering innan den kan bli en händelse. | vetenskap | |
| 4 | Aksums mynt | Q2275454 | WD: i bruk från 270 (år) till 700 (sekel). | WD | Bara WD. Behöver en andra källa och en plats. | ekonomi | |
| 5 | Ishangobenet | Q1077717 | WD: tillverkat −17999 (precision 6) *och* −19999 (precision 5); upptäckt 1960. Ingen koordinat. | WD | **WD har två dateringar.** WP-sidan gav 429. Om benet visar räknande är en tolkningsfråga och skrivs inte som fakta. | vetenskap | |
| 6 | Urewekulturens järn | – | Händelse: −499~/599~ | – | **Finns** (`urewekulturen`). | vetenskap | |
| 7 | **Kejsarsnitt i Kahura, Uganda, 1879** | Q228036 (kejsarsnitt), Q13519787 (Felkin) | NLM: lyckat kejsarsnitt utfört av inhemska läkare i Kahura, Uganda; Felkin såg det 1879 och beskrev det i *Edinburgh Medical Journal* 1884. Patienten återhämtade sig väl, och Felkin drog slutsatsen att tekniken var väl utvecklad. | NLM, WP (*Caesarean section*, *Robert William Felkin*) | **Källorna skiljer sig om platsen:** NLM och WP *Felkin* säger Kahura, WP *Caesarean section* säger Bunyoro i bildtexten och "Great Lakes region" i texten. **Om vem som opererade:** "indigenous healers" (NLM och WP *Felkin*) och "surgeons" (WP *Caesarean section*). Skrivs öppet. Kahura saknar koordinat; platsen behöver en källa. | halsa | ✓ |
| 8 | Mulagosjukhuset, Kampala | Q14956750 | WD: grundat 1913; [32.576, 0.338]. | WD | Bara WD. 1900-tal, så reserv. | halsa | |
| 9 | Beninbronserna | Q248101 | WP: gjutna av gjutargillet i Benin; de flesta plundrades av brittiska styrkor 1897. | WP (*Benin Bronzes*) | **Saknar datering** för gjutningen i det jag läste. Behöver en källa. | kultur | |

## Sydasien (13)

| Nr | Kandidat | Wikidata | Vad källan säger | Källa | Oenighet och anmärkning | Kategori | Batch 1 |
|---:|---|---|---|---|---|---|:-:|
| 10 | Tandborrning i Mehrgarh | Q242148 | 2001 fann arkeologer att människorna i Mehrgarh kände till en tidig tandvård (proto-dentistry). WD: Mehrgarh [67.671, 29.212], P571 −6999, P576 −2599. | WP (*Mehrgarh*), WD | **Källorna skiljer sig om dateringen:** WP säger att nya radiokoldateringar av tänder placerar period I mellan 5250 och 4650 f.Kr., mot Jarriges äldre 7000–5500 f.Kr. Det ska skrivas som spann med båda dateringarna. | halsa | ✓ |
| 11 | Lothal | Q9443 | WD: P571 −2399; [72.249, 22.521]. | WD | WP-sidan gav 429. Det som gör Lothal intressant för temat (hamnbassängen) är **inte belagt** här. | vetenskap | |
| 12 | Wootzstål | Q2144683 | WP: tillverkat i forna Tamil Nadu, senare i Golkonda, Telangana, Karnataka och på Sri Lanka. | WP (*Wootz steel*) | **Saknar datering** i det jag läste. WD har inget årtal. Behöver en källa. | vetenskap | |
| 13 | Järnpelaren i Delhi | – | Händelse: 375~/415~ | – | **Finns** (`jarnpelaren-i-delhi`). | vetenskap | |
| 14 | Sushruta samhita | Q1995239 | WP: Meulenbeld menar att texten har flera lager och kan ha påbörjats under de sista århundradena f.Kr.; en redigering daterad till 200–300-talen e.Kr. anges som konsensus. Hoernle föreslog 1907 omkring 500-talet f.Kr. | WP (*Sushruta Samhita*) | **Källorna skiljer sig kraftigt.** Ska visas som långt spann med oenigheten i noten. WD har inget årtal. Platsen är inte belagd. | halsa | ✓ |
| 15 | Bakhshalimanuskriptet | Q115690 | WP: hittat 1881 i Bakhshali nära Peshawar (Pakistan). Oxford kol-14-daterade 2017 tre blad till 224–383, 680–779 och 885–993 e.Kr. I oktober 2024 reviderade Oxford dateringen till 799–1102 e.Kr. | WP (*Bakhshali manuscript*) | **Källorna skiljer sig**, och det är Oxfords egen revidering. Nollsymbolen får inte kallas "äldst" utan att oenigheten står öppet. | vetenskap | ✓ |
| 16 | Keralaskolan i astronomi och matematik | Q1765138 | WD: verksam 1400 till 1600 (båda med sekelprecision); land Q2122988. | WD | Bara WD. Behöver en plats och en andra källa. | vetenskap | |
| 17 | Mysores raketer | Q6948727 | WP: de första framgångsrika raketerna med järnhölje, utvecklade i slutet av 1700-talet i kungadömet Mysore under Haidar Ali och använda mot Ostindiska kompaniet på 1780- och 1790-talen; en raket anses ha sprängt ammunitionsförrådet i slaget vid Pollilur 1780. | WP (*Mysorean rockets*), WD | WD: P571 1800 med sekelprecision, som passar "slutet av 1700-talet". "Först" är ett prioritetspåstående och skrivs som WP:s uppgift, inte som fakta. | vetenskap | ✓ |
| 18 | Jantar Mantar, Jaipur | Q508634 | WP: 19 astronomiska instrument byggda av Sawai Jai Singh; klart 1734. WD: P571 1738 med sekelprecision; [75.825, 26.925]. | WP (*Jantar Mantar, Jaipur*), WD | WD:s värde har sekelprecision och motsäger alltså inte 1734. Årtalet kommer från WP. | vetenskap | ✓ |
| 19 | **Ronald Ross: malariaparasiten i myggan, 1897** | Q102034 | WP: den 20 augusti 1897 såg Ross malariaparasiten i en mygga, och den 21 augusti såg han att den växte. Byggnaden i Begumpet (Secunderabad) där han gjorde upptäckten är i dag Sir Ronald Ross Institute of Parasitology. Publicerad i *Indian Medical Gazette*. | WP (*Ronald Ross*) | WP skriver "published on 27 August 1897", men tidskriftsnumret i referensen är daterat september 1897. Små skillnader i datum; dagen 20 augusti är säker i texten. | halsa | ✓ |
| 20 | **Haffkines pestvaccin, Bombay, 1897** | Q2142351 | WP: pesten slog till i Bombay i oktober 1896. Haffkine utvecklade ett vaccin i ett provisoriskt labb på Grant Medical College och testade det på sig själv den 10 januari 1897; därefter vaccinerades frivilliga i Byculla-fängelset. | WP (*Waldemar Haffkine*) | Haffkine-institutet: WD grundat 1899, [72.844, 19.002]. | halsa | ✓ |
| 21 | Haffkines koleravaccin i Calcutta, 1894 | Q2142351 | WP: bildtext "anti-cholera vaccination in Calcutta, March 1894"; han testade vaccinet på sig själv i Paris den 18 juli 1892. | WP (*Waldemar Haffkine*) | Beläggs bara av en bildtext. Behöver en tydligare källa. | halsa | |
| 22 | Brahmachari och urea-stibamin, 1922 | Q7898254 | WP: 1922 framställde han urea-stibamin och visade att det verkade mot kala-azar (visceral leishmaniasis). | WP (*Upendranath Brahmachari*) | **Platsen är inte belagd** i det jag läste (Calcutta nämns bara för hans utbildning). | halsa | ✓ (om platsen beläggs) |

## Medicinska framsteg som issuet nämner (Europa)

| Nr | Kandidat | Wikidata | Vad källan säger | Källa | Anmärkning | Batch 1 |
|---:|---|---|---|---|---|:-:|
| 23 | Pasteur vaccinerar mot rabies, 1885 | – | Händelse: 1885-07-06 | – | **Finns** (`pasteurs-vaccin-mot-rabies`). | |
| 24 | **Behring och Kitasato: antitoxin mot difteri och stelkramp, Berlin 1890** | Q76425, Q442225 | WP *Kitasato*: han och Behring arbetade tillsammans **i Berlin** 1890 och tillkännagav upptäckten av ett antitoxinserum mot difteri. Han studerade under Robert Koch vid universitetet i Berlin 1885–1891. WP *Behring*: 1890 publicerade han en artikel med Kitasato om antitoxiner mot difteri och stelkramp. Behring fick Nobelpriset 1901; Kitasato nominerades men fick inte priset. | WP (*Kitasato Shibasaburō*, *Emil von Behring*) | Platsen Berlin står bara i Kitasato-sidan, så en källa: `source-checked`. WP skriver att Kitasato gjorde det mesta av grundarbetet. Det är ett påstående om förtjänst och ska stå som källans uppgift. | ✓ |

Jenners vaccin 1796 (`jenners-vaccin`) och läkarskolan i Abu Zaabal 1827 (`lakarskolan-i-abu-zaabal-1827`) finns redan och kan visas i temat.

**Batch 1 (12 nya):** nr 1, 2, 7, 10, 14, 15, 17, 18, 19, 20, 22 (om platsen beläggs) och 24. Afrika 3, Sydasien 8, Europa 1, alltså minst tre världsdelar. Reserverna (nr 3, 4, 5, 8, 9, 11, 12, 16 och 21) tas i batch 2 när de har fått en daterad källa med plats.

## Källplan för bygget

1. Engelska Wikipedia (sidorna ovan) som första källa; den går att läsa i molnet som råtext. Hellre den källa Wikipedia hänvisar till, när den går att öppna (NLM för kejsarsnittet är ett exempel; *Indian Medical Gazette* 1897 för Ross finns i PubMed Central).
2. Wikidata för koordinat där posten har en. Wikidata räknas inte som oberoende källa till årtal som kommer från Wikipedia (beslut 2026-12-07, #2977).
3. Prioritets- och oberoendepåståenden (Nok, Mysore, Bakhshali, Kitasato) skrivs med "enligt …" och "källorna skiljer sig" i `note`, och höjs aldrig till `two-sources`.
4. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request.

## Begränsningar

- Wikidatas `wbgetentities` gav 429. Posterna hämtades en och en via `Special:EntityData`, och Q-id slogs upp via `Special:ItemByTitle`. Lebombobenet fick 429 två gånger och är inte med.
- Engelska Wikipedia gav 429 för *Lothal* och *Ishango bone*. Jag gjorde inga nya försök.
- Britannica och UNESCO gav 403.
- PubMed Centrals sida för Dunn (1999) om Felkin öppnades, men den hade ingen löptext att läsa.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (12 nya) som den står?** *Rekommendation:* ja. Alla 12 har årtal i en öppnad källa. Nr 22 tas bara med om platsen beläggs i bygget. Reserverna tas i batch 2.
2. **Ska omstridda prioritetsfrågor (Nok-järnet, Bakhshalis nolla) visas alls i första batchen?** *Rekommendation:* ja, för de visar just oenigheten. Det kräver att noten säger tydligt vad som är omstritt, och att nivån stannar på `source-checked`.
3. **Kejsarsnittet 1879: Kahura eller Bunyoro som plats?** *Rekommendation:* Kahura, som NLM (den närmaste primärkällan) och Felkin-sidan anger. Skriv Bunyoro i noten. Koordinaten sätts med `locationPrecision` på regionnivå tills Kahura har en källa.
4. **Oceanien saknar helt teknik och medicin.** Ska ett eget issue skapas för det? *Rekommendation:* ja, efter den här batchen. Jag har inte skapat något.
