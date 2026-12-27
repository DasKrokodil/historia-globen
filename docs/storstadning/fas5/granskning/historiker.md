# Historiker och källgranskare: ämnen, teman utan egen källa, hemvyns flaggskepp

Granskat i `/tmp/claude-0/s/497641744779/scratchpad/granskning/wt` (main 06d17fe8). Inga filer ändrade. Kontrollerat = öppnad källa (länk). Annat är min bedömning eller räkning ur repots egna data (märkt så).

## Sammanfattning: de tre viktigaste fynden

1. **Ämnena och deras beskrivningar stämmer inte med vad kategorierna innehåller (viktigt).** Under "Makt och riken" ligger bland annat Förintelsen i Ungern, Sharpevillemassakern, Himmelska fridens torg, terrordåden i Christchurch och bombdådet i Oberwart; under "Religion" ligger Novemberpogromen och Gettot i Theresienstadt; under "Krig" ligger Mauthausen och Aktion T4. Beskrivningarna ("statsbildningar, härskare", "religioners uppkomst", "väpnade konflikter") täcker inte det. Också turerna: Kalla kriget (ämne Krig) har 6 av 7 händelser i Makt, Förintelsen 8 av 20, och mammut/pyramid (ämne Människan) har inga Människan-händelser alls.
2. **Hemvyn säger "Vi börjar vid 2600 f.Kr." utan "cirka" (viktigt, litet).** Samtidigheten håller: mammutarna fanns kvar till cirka 2000 f.Kr. (öppnade Wikipedia och PMC), pyramiden är byggd cirka 2600 f.Kr. Men pyramidens datering är osäker (Wikipedia har två murbruksspann, Wikidata säger 2560 f.Kr.), och `data/ui/sv.json` rad 2338 visar året som exakt. Mammuthändelsens startår 2999 f.Kr. är dessutom ingen källuppgift (det säger händelsens egen `note`).
3. **Tema-inledningarna: 13 av 15 kan stå kvar som de är (a), två bör skrivas om (b).** "Kvinnors historia" påstår slagsida mot Europa, men min grova räkning visar 26 % Europa mot 31 % för alla händelser (1900-talet 41 % mot 32 %). "Filosofi" säger att Konfucius och Sokrates "levde ungefär samtidigt", men deras årtal ger inget överlapp (död 479, född 470 f.Kr.) och globens egen fun fact `konfucius-sokrates` säger "ungefär ett decennium senare". Ingen inledning kräver en ny källa (c). Dessutom: ett franskt stavfel i `amnen.json` ("épidemias").

---

## 1. data/amnen.json

Kontrollerat (räknat ur data): alla 15 kategorier i `model.js` ligger i exakt ett ämne, inga händelser saknar ämne. Antal synliga händelser: Makt 908, Kultur 772, Krig 661, Jorden 505, Vetenskap 483, Handel 435, Människan 303, Religion 298. Barn är 14 av 4 365, så "en liten del" är ärligt.

**1.1 Makt och riken: beskrivningen täcker inte innehållet (viktigt).** Fil: `data/amnen.json`, `makt.beskrivning.sv`: "Riken och civilisationer: statsbildningar, härskare och makt, även många fredsslut och fördrag." Kategorin `civilisationer` innehåller även folkmordskonventionen 1948, Sametinget, Kosovos självständighet, Sharpevillemassakern, Himmelska fridens torg, Christchurch, Oberwart, Förintelsen i Ungern, Deportationerna av Slovakiens judar (min sökning på titlar: 11 träffar på massaker, terror, folkmord, deportation, pogrom). "Många fredsslut" stämmer (19 titlar i Makt, 13 i Krig). Förslag: skriv "…härskare och makt, politik och rättigheter, även fredsslut och fördrag, och våld mot civila i politikens namn" (kategorin kan inte ändras utan DasKrokodils ok, men texten kan). Alternativt namn "Makt, riken och politik".

**1.2 Religion: pogrom och getto som "religiösa händelser" (viktigt).** `tro.beskrivning.sv`: "Religioners uppkomst och spridning samt andra religiösa händelser." Under Religion hamnar `novemberpogromen-1938`, `gettot-i-theresienstadt` (kategori `religion` i events.json) och `judarna-fordrivs-ur-england`. Det är förföljelse av en religiös grupp, inte en religiös händelse, och det ser ut som om Förintelsen vore ett religionsämne. Förslag: lägg "och förföljelse av religiösa grupper" i beskrivningen, eller flytta de två händelserna till `civilisationer`/`krig` (dataändring, kräver ok för kategorigränser; händelser kan flyttas utan att kategorierna ändras).

**1.3 Krig: beskrivningen är för snäv (viktigt).** `krig.beskrivning.sv`: "Krig, slag och andra väpnade konflikter." I kategorin ligger Koncentrationslägret Mauthausen, Aktion T4 (mordet på människor med funktionsnedsättning), massakrerna i Paneriai och Rumbula, razzior. Förslag: "…samt våld mot civila i krig och ockupation".

**1.4 Människan: namn och beskrivning (viktigt/önskvärt).** `manniskan.namn.sv` "Människan: ursprung, sport och barn", beskrivning "Människans ursprung, sport samt barns och familjers liv." Kategorin `manniskan` innehåller minst 17 händelser om jordbruk och tämjning (potatis, majs, durra, lamor, ris, kakao), folkvandringar (Banu Hilal) och "Sufier i Jemen dricker kaffe 1401". De hör inte till "ursprung". Kolonet och uppräkningen "ursprung, sport och barn" gör namnet till en lista, inte ett ämne. Förslag: "Människan och samhället" med beskrivning "Människans ursprung, jordbruk och vandringar, sport samt barns och familjers liv".

**1.5 Handel och upptäcktsresor: eurocentriskt ord (viktigt).** `handel.namn.sv`. "Upptäcktsresor" är en eurocentrisk ram: 42 av ämnets händelser handlar om att människor når eller befolkar platser (Lapitafolket når Samoa och Tonga, Nauru och Torressundsöarna befolkas), och turen "Över Stilla havet: öarna befolkas" ligger här. Där fanns redan människor eller så var det de som först kom. Kategorin `upptackter` heter så i model.js, men ämnet kan heta annat. Förslag: "Handel och resor" (en: "Trade and travel"). Slavhandelsfortet Bunce Island, Den transatlantiska slavhandeln och Storbritannien förbjuder slavhandeln ligger här (kategori `ekonomi`); det är rimligt, men bör synas med sitt rätta namn i listan (de gör det i titlarna).

**1.6 Jorden och himlen: hungersnöd som natur (önskvärt/viktigt).** Namnet och "Natur och djur, klimat, katastrofer och rymden" för tankarna till naturfenomen. Kategorin `katastrofer` och `klimat` rymmer minst 20 svältkatastrofer, även sådana med tydlig mänsklig orsak: Den stora svälten på Irland (1845; texten säger "medan mycket mat exporteras"), Svälten i Bengalen 1770 (texten nämner Ostindiska kompaniets skatter och riskäp; har en `disagreement`-not), Finland 1866. Händelsetexterna är ärliga; rubriken "Jorden och himlen" är det som naturaliserar. Förslag: "Jorden, himlen och katastrofer" eller skriv i beskrivningen "naturkatastrofer, hungersnöd och andra katastrofer, även sådana som människor orsakat".

**1.7 Kultur och arkitektur har id `ideer` (önskvärt).** Namnet säger Kultur och arkitektur, id:t `ideer`, uppdraget (dina ord) "Idéer". Ämnet rymmer undervisning (Oxford, Gabrovo), skriftsystem (Zaya Pandita), flaggor (Aboriginernas flagga) och gravar (Medracen), alltså mer än konst och arkitektur. Beskrivningen "och andra kulturhändelser" räddar det. Förslag: behåll namnet, byt id först om något annat beror på det.

**1.8 Översättning: franskt stavfel (viktigt, enkelt).** `data/amnen.json`, `uppfinn.beskrivning.fr`: "Sciences et inventions, santé et épidemias." "épidemias" är spanska; rätt franska är "épidémies". Övriga fyra språk jämförda med svenskan: inga faktaändringar. (en/de/es/fr "Människan": "People", "Der Mensch", "El ser humano", "L'être humain" ändrar inget; "barn" blir "children/Kinder/infancia/enfance", ok.)

**1.9 Fältet `turer` (slog upp i `data/turer/`, inte `data/routes/`; där ligger bara resor och handelsvägar och inget av de 33 id:na finns där).** Alla 33 turer finns. Jag mätte hur många av varje turs "öppna" händelser (`steps[].open`) som ligger i turens ämne (min räkning): Makt 28 av 86, Krig 41 av 55, Handel 17 av 36, Människan 12 av 30, Kultur 8 av 20. Tänkbart att markörer filtreras bort när ämnet är aktivt; jag har inte kört appen.
- **Makt (17 av 33 turer):** de tio "Hur föll X?" hör hemma (lagret `areas`, händelserna är oftast krig, som är avsikten). `tre-platser-1325` (Mansa Musa i Kairo = religion, Ibn Battuta ger sig av = upptäcktsresor, Tenochtitlan = civilisationer) är ingen maktstur: flytta till Handel eller lämna utan ämne. `valfard-och-demokrati` (Sverige, semester, barnbidrag, föräldraförsäkring) är fyra Makt-händelser, två Människan: acceptabelt. `vasa-och-varlden` (kategorier: kultur 3, vetenskap 2, civilisationer 2, ekonomi, natur) är en samtidighetstur, inte en maktstur.
- **Krig:** `andra-varldskriget` och `forsta-varldskriget` passar (14 av 14). `kalla-kriget`: 6 av 7 händelser är `civilisationer` (Berlinblockaden, Nato, Warszawapakten, Berlinmuren, Kubakrisen), bara Koreakriget är `krig`. `forintelsen` (20 steg): 12 krig, 6 civilisationer, 2 religion. Turen hör hemma i Krig om beskrivningen i 1.3 vidgas; annars bör den ligga utan ämne.
- **Handel:** `stockholm-hansan-och-varlden`, `tag-kanaler-och-emigranter`, `indiska-oceanens-handel` passar. `over-stilla-havet` passar bara med namnbytet i 1.5.
- **Människan:** `flykt-och-migration` har 0 Människan-händelser (6 civilisationer, 1 ekonomi): lagar och konventioner. Hör rimligare till Makt. `mammuten-och-pyramiden` (natur + kultur) hör till ingen av Människans kategorier; passar bättre ämnet som visar samtidighet än Människan. `manniskans-vandring` och `stenaldern-i-norden` passar.
- **Kultur (id ideer):** de fyra turerna är källkritik (Hur vet vi det här?, Det här har du hört, Historiebruk, Vad vet vi egentligen?), inte kultur eller arkitektur; deras händelser ligger i Handel, Krig, Jorden, Vetenskap, Makt. De hör till en egen "Källkritik"-grupp (`meta.group` finns redan: `kallkritik`), inte Kultur.
- **Balans:** 3 av 8 ämnen (Religion, Jorden, Vetenskap) har inga turer. 8 av 33 turer är Sverige-/Norden-centrerade (Kungar tro och riken, Tro makt och fyra stånd, Vasa, Välfärd, Vikingatiden, Stockholm-Hansan, Tåg-kanaler, Flykt och migration). Det är ett urval för svenska läsare; säg det i texten (önskvärt).

## 2. De 15 temana utan egen källa

Hittade dem via `themes[].sources` tomt i `data/teman.json`: sprak-skrift, litteratur, personer, kvinnor, bildkonst, byggnadsverk, utbildning, politisk-historia, filosofi, musik, mytologi, seder-och-ritualer, scenkonst-och-film, spel, krigare-och-vapen. (De sju med källor: teknik, forintelsen, himlen, mat, transport-kommunikation, miljo, manniskoarter.)

Metod: jag kontrollerade varje sakpåstående i inledningen mot temats egna händelser i `data/events.json` (finns exemplen, stämmer antal, världsdelar, årtal, finns oenighetsnoter). Det är en intern kontroll, ingen extern källa; inget av temana kräver en extern källa, eftersom inledningarna beskriver urvalet och varje händelse har egna källor. Inga draft-händelser, inga saknade id:n i något av de 15 temana.

Rekommendation per tema (exakt en):

| Tema | Rek. | Skäl (bevis) |
|---|---|---|
| sprak-skrift (37) | a | Alla uppräknade led finns: uppkomst på flera håll, tryck, tydning (Rosettastenen, Linear B, mayaskriften), förbud och revitalisering (litauiska, hawaiianska, manx). 10 oenighetsnoter, "några årtal är osäkra" stämmer. |
| litteratur (39) | a | "Alla bebodda världsdelar" stämmer (Kumulipo och Oodgeroo för Oceanien). Gilgamesh till nutiden stämmer. "Berättades eller sjöngs länge innan de skrevs ned" är en allmän, försiktig formulering. |
| personer (148) | a | 148 händelser, alla `person-…`; äldsta född Hatshepsut, yngsta född Michael Jackson 1958 (efter födelseår). Önskvärt: siffran 148 är hårdkodad i texten och blir fel när en person tillkommer; räkna ur datan. Min grova räkning ger 42 % Europa mot 31 % av alla händelser: temat har slagsida mot Europa som inledningen inte säger (se kvinnor, där det är tvärtom). |
| kvinnor (90) | **b** | Meningen "Urvalet har slagsida mot Europa och 1900-talet" är inte belagd: Europa 26 % mot 31 % för alla händelser (grov koordinatruta, min räkning, utan Turkiet), 1900-talet 41 % mot 32 %. 1500-talet och framåt är 61 av 90. "Femtiotre avlidna kvinnor ur Personer" stämmer (53 gemensamma). Förslag: "Urvalet har slagsida mot tiden efter 1500 och mot 1900-talet, och många kvinnor saknas." Kör `tools/tackning.py` för att bekräfta Europa-andelen innan texten fastställs. |
| bildkonst (44) | a | Grottmålningar (Leang Karampuang, Chauvet) till Papunya Tula/kené 2008; alla världsdelar finns. 12 oenighetsnoter, datering ungefärlig som texten säger. |
| byggnadsverk (19) | a | Stonehenge, Cheopspyramiden, Kölnerdomen, Taj Mahal, Eiffeltornet finns. "Oceanien saknas" stämmer (inget byggnadsverk på Oceanien-koordinater). 4 oenighetsnoter ("för några skiljer sig källorna åt" stämmer). |
| utbildning (20) | a | Alla namngivna platser finns (Alexandria, Pergamon, Nalanda, Padua, Timbuktu, Quito, Kapstaden, Christchurch). 5 oenighetsnoter, "för flera" stämmer. |
| politisk-historia (149) | a | Slaveriets avskaffande (Wang Mang 17, Tunisien 1846, Brittiska imperiet 1834, Mexiko 1829), fredsfördrag, revolutioner finns. 17 oenighetsnoter, 2 `single-source`-noter. "Omstridd tolkning" stämmer. |
| filosofi (27) | **b** | "Se vilka som levde ungefär samtidigt, till exempel Konfucius och Sokrates." Händelsernas årtal: Konfucius 551–479, Sokrates 470–399 f.Kr. (edtf `-0550~/-0478~` och `-0469~/-0398`): inget överlapp, nio års glapp. Globens fun fact `konfucius-sokrates` (relation `near`) säger själv "Ungefär ett decennium senare föds Sokrates". Förslag: "Se vilka som levde nära i tid, till exempel Konfucius, som dör 479 f.Kr., och Sokrates, som föds cirka 470 f.Kr." Traditionerna som räknas upp (kinesisk, indisk, grekisk, islamisk, judisk, afrikansk, europeisk, amerikansk) finns alla. |
| musik (29) | a | Lyrorna från Ur till Seo Taiji och Yothu Yindi (Oceanien) finns. "Temat har inga ljudexempel" stämmer i dag, men provläget `?prova=musik` (`data/musik.json`, `js/musik.js`) har ljud; raden måste tas bort när det provläget släpps. |
| mytologi (33) | a | Beskriver metod (när berättelsen skrevs ned, inte när den uppstod) och att temat inte tar ställning till sanning. Inga ensamma faktapåståenden. |
| seder-och-ritualer (55) | a | Beskriver metod ("året visar när de först beskrevs, förbjöds, togs upp igen"). 14 oenighetsnoter. |
| scenkonst-och-film (36) | a | Alla uppräknade former finns (Thespis, Natya Shastra, wayang, nō, kabuki, opera, balett, Lumière). Alla världsdelar inklusive Oceanien (Kelly Gang, Sydneyoperan, Bangarra). |
| spel (10) | a | "Urvalet är litet", "bara några få digitala milstolpar" (Pong, Space Invaders, Tetris) stämmer. Metodmeningen (året = fynd eller omnämnande) är rätt och ärlig. |
| krigare-och-vapen (44) | a | Alla namngivna led finns (Väringagardet, mamlukerna, janitsarerna, gurkhorna, Dahomeys amazoner, Hongi Hika, Gate Pā, Maoribataljonen, Crécy, Nagashino). "Många uppgifter är omstridda": 19 av 44 har oenighetsnot. |

Anmärkning om gränssnittet (önskvärt): "Källa: saknas" på ett tema där alla händelser har källor kan läsas som att temat är orimligt, inte bara att inledningen bara beskriver urvalet. Förslag på text: "Källa: urvalet är redaktionens; källorna står på varje händelse." Det är en UI-text, kräver översättning i alla fem språk.

## 3. Hemvyns flaggskepp (mammut och pyramid)

Underlag: `data/funfacts.json` (`mammut-pyramid`, rad 6), `data/events.json` (`mammutar-wrangel`, `cheopspyramiden`), `js/amnen-hemvy.js`, `js/samtidighet.js` (`overlapOf`), `data/ui/sv.json`.

**Räknat ur årtalen (kontrollerat):** mammut `start -2999`, `end -1999`; pyramid `start/end -2599`. Överlapp = max(start) .. min(end) = -2599. Hemvyns år = -2599 = 2600 f.Kr. (1 − N, ingen 1 f.Kr.-fälla). Ligger i kortets `show` [-2650, -2450]. "Flera sekel efter" = 2600 − 2000 = cirka 600 år: stämmer. Texten har ingen uträknad siffra, bara "runt 2000 f.Kr.".

**Kontrollerat mot källa:**
- Wrangel Island – Wikipedia (https://en.wikipedia.org/wiki/Wrangel_Island): mammutarna isolerades och "continued to survive for another 6,000 years"; "until around 2000 BC (4,000 years ago)"; "post-dating the construction of the Great Sphinx and the Great Pyramid of Giza by several centuries"; hänvisar till Vartanyan m.fl. 1995 (radiokol). Stämmer med kortet och noten ("omkring 6 000 år", "cirka 2000 f.Kr.").
- Pečnerová m.fl. 2017 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6121868/): "survived on Wrangel Island for an additional ∼6 kyr", "went extinct … ∼4 thousand years before present". Oberoende av Wikipedia, stöder slutåret. (Artikeln anger själv isolering ~10 kyr på ett ställe och ~12 kyr på ett annat; påverkar inte slutåret.) `two-sources` för mammuthändelsens slutår är rimlig.
- Great Pyramid of Giza – Wikipedia (https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza): "about 26 years", "c. 2600 BC"; murbruk kalibrerat "2871–2604 BC" (prover 1984 och 1995) och en senare omanalys "between 2620 and 2484 BC"; "majority of recent estimates date Khufu and his pyramid between 2700 and 2500 BC". Händelsens summary citerar bara omanalysen.
- Wikidata Q37200 (https://www.wikidata.org/wiki/Special:EntityData/Q37200.json): inception `-2560` (alltså 2560 f.Kr., utan år 0), "circa"-kvalificerare; koordinater 29.97915, 31.13422 (händelsen har 31.134, 29.979: stämmer). Wikidata säger 2560, händelsen 2600: 40 års skillnad, inom det cirka-/århundradeprecision (`precision 7`, `edtf -2599~`) händelsen anger. `two-sources` kan försvaras, men källorna är inte identiska.

**Fynd**
- **3.1 Falsk exakthet i hemvyns besked (viktigt, enkelt).** `data/ui/sv.json:2338` `amnen.hemvy.besked`: "Vi börjar vid {year}: ett ögonblick där två saker pågick samtidigt." `js/ui/amnen-kort.js:54` skickar `formatYear(h.year)` = "2600 f.Kr." utan "cirka". Pyramidens år är osäkert (se ovan). Förslag: "Vi börjar omkring {year}…" i alla fem språk (artigt tilltal enligt språkreglerna där det behövs).
- **3.2 Pyramidens `note` saknas trots att källorna skiljer sig (viktigt).** `cheopspyramiden.note` är `null`. Wikipedia själv anger två murbruksspann (2871–2604 och 2620–2484) och Wikidata 2560. Summary nämner bara det ena spannet. Förslag: lägg en `note` av typen `date` ("Dateringarna varierar: 2871–2604 f.Kr. (prover 1984 och 1995) och 2620–2484 f.Kr. (omanalys); Wikidata anger 2560 f.Kr.") och låt summary säga båda. Notens typ ska då inte vara `disagreement` om vi inte vill att raden "Källorna skiljer sig" visas på hemvykortet (se `skiljerSig` i `js/amnen-hemvy.js`); välj medvetet.
- **3.3 Mammuthändelsens startår är ingen källuppgift (önskvärt).** `start -2999` är enligt egen `note` "en nedre gräns för visningen". Det är öppet redovisat, men händelsen visas som "2999 f.Kr.–1999 f.Kr." och hemvyns överlapp räknas ur det. Samtidigheten är ändå sann (mammutar fanns på Wrangel från omkring 8000 f.Kr. enligt källornas "6 000 år + 4 000 år sedan" till 2000 f.Kr.; det är min uträkning ur källornas siffror), så sakpåståendet hålls. Förslag: lägg ett kort förtydligande i detaljvyn att årtalsspannet är en visningsgräns (finns redan i noten, kontrollera att noten syns i panelen).
- **3.4 Meningen "De försvinner först runt 2000 f.Kr." (ok).** Försiktig ("runt"), stöds av båda källorna. Översättningarna (en/de/es/fr) har samma siffror (2000 BC, v. Chr., a. C., av. J.-C.): ingen ändring av fakta.
- **3.5 Koordinater för Wrangelön** (-179.42, 71.23) kontrollerade jag inte mot källa här.
- **3.6 Koncept-dokumentet säger 2550 f.Kr. (-2549) för hemvyn** (`docs/storstadning/fas4/koncept/k1-forsiktig-med-figurer/koncept.md`, S1), medan koden ger 2600 f.Kr. (-2599). Beslutsfilen och koden säger "året ur överlappet"; uppdatera koncepttexten så att ingen läser 2550 som sanning.
- Tillägg från samma fil: "Kameran mot Egypten döljer Wrangelön, så bara pyramiden syns på globen vid start" (koncept.md rad 80). Det betyder att samtidigheten på hemvyn bärs av texten, inte av bilden. Säg gärna det i texten under kortet ("Wrangelön ligger i Norra ishavet, långt norr om kartbilden").

## 4. Stickprov: 10 händelser per ämne (slumpfrö 20261227, alla 4 365 synliga)

Ämne = ämnet för händelsens kategori enligt `data/amnen.json`. Bedömning: passar ämnets namn och beskrivning.

- **Makt:** Sametinget 1993; Bombdådet mot romer i Oberwart 1995 (passar inte beskrivningen); Berlinblockaden 1948; Piʻilani enar Maui 1475; Alexander den store; Förintelsen i Ungern 1944 (passar inte beskrivningen); Diriyah 1744; Tula; Kosovo 2008; Tjeckien 1993. 2 av 10 felplacerade mot beskrivningen, se 1.1.
- **Krig:** Helsingborg 1710; Bartolina Sisa belägrar La Paz 1781; Bussas uppror 1816; Pueblorevolten 1680; Jalula 637; Snapphanar 1676; Napoleonkrigen; Gurkhorna 1815; Goa 1510; Khafji 1991. 10 av 10 ok.
- **Religion:** Eldtempel i Yazd; Stenkyrkan i Backen; Korsfästelsen; Kinkaku-ji; Judarna förvisas ur England 1290 (förföljelse); Wat Chaiwatthanaram; Khajuraho; Korallmoskén Malé; Första missionen i Nya Zeeland; Caguana. 10 av 10 ok; 1290 gränsfall (se 1.2).
- **Handel:** Metallen till Sydskandinavien; Mokha; Macao 1557; Spirit Cave (växtrester, kategori ekonomi: gränsfall); Bunce Island; Särskilda ekonomiska zoner; Ing'ombe Ilede; sjövägen Ochotsk–Kamtjatka; Torressundsöarna befolkas (se 1.5); olja Maracaibo. Inget krig under handel. 9 av 10 ok, 1 gränsfall.
- **Människan:** Lamor och alpackor tämjs; Banu Hilal; Olympiska spelen Barcelona; Durand Cup; Palau-arvsmassa; Durra tämjs; Bollplaner i Tibes; Kaffe hos sufier (passar inte "ursprung"); Askans grotta; Asian Cup 1956. 8 av 10 ok mot namnet, 2 tämjning/kaffe mot "ursprung", se 1.4.
- **Jorden:** Stora januarikometen 1910; Hungersnöden i Finland 1866 (se 1.6); Magdalenafloden 1342; Tianwen-1; Branden i Chicago 1871 (stadsbrand, inte natur); Tumlare; Caracas 1812; Tenoumerkratern; Agassizsjön; Aleppo 1822. 10 av 10 under beskrivningen "katastrofer", men två är inte natur.
- **Kultur:** Aboriginernas flagga 1971; Garimaevangelierna; Medracen; Ibn Battuta och harpan; Jami' al-tawarikh; oiratisk skrift; Commedia dell'arte; Oxford; Örebro slott; skolan i Gabrovo. Passar "andra kulturhändelser", men bara 3 av 10 är konst/arkitektur/musik.
- **Vetenskap och hälsa:** Oceanografiska museet; Claudius tunnel; Leprakolonin på Molokai 1866; Badianus-manuskriptet; Zinkframställning; Tuberkulos hos chiribaya; Al-Jahiz; Antikytheravraket; Herophilos; Leeuwenhoek. 10 av 10 ok.

Slutsats: ingen krigshändelse under Handel, ingen sport under Krig. Felplaceringarna är systematiska (våld mot civila i Makt, förföljelse i Religion, tämjning i Människan), inte slumpmässiga: de följer av att kategorierna är flera än ämnena. Min sökning på hela datan (titlar) ger 11 Makt-träffar på massaker/folkmord/terror, 3 i Religion, 20 svältkatastrofer i Jorden.

## Luckor (saknas)

Byggt på räkning ur repots data (inga nya källor öppnade för detta), blockerar inte.
- Inga turer i Religion, Jorden och Vetenskap och hälsa (3 av 8 ämnen).
- Turerna är tungt svenska/nordiska (8 av 33) och Makt har 17 av 33.
- Personer-temat lutar mot Europa (min grova räkning 42 % mot 31 %) utan att inledningen säger det.
- Inget "Källkritik" som eget ämne trots fyra turer (`meta.group: kallkritik`).

## Ej kontrollerat

Koordinaterna för Wrangelön; Wikipedia-sidans sista 40 000 tecken (Wrangel) och 150 000 (Giza) lästes inte; geografiboxen för "Europa" är grov; appen kördes inte (inget om hur markörer beter sig när en tur ligger i fel ämne). Ämnesgränser som Förintelsen/Kalla kriget har jag bedömt som saklig placering, inte som politisk ståndpunkt.

Nya issues skapade: nej (inga nya skapades i den här körningen)
Kvar att ta i den här tråden: inga (granskningsuppdrag, inga issues togs)
