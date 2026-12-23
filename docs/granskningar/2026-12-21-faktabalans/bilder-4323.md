# Bilder för Afrika: underlag till #4323

Del av faktabalansgranskningen 2026-12-21 (rapporten, punkt K8). Det här är underlaget till omgången. Inga bilder och ingen data i `data/handelser/` är ändrade än. Bilderna hämtas hemifrån (beslut 2026-12-09 och 2026-12-10), sedan läser en agent in dem med `tools/bild_hamta.py --lokal-mapp`.

## Räkning före (main 259b72cf2, 2026-12-21)

Världsdel enligt `tools/tackning.py` (samma `region()` som täckningsrapporten och granskarna). Räknat på `data/events.json`, utan `draft`. "Riktig bild" är `image.kind == "historisk"`. Illustrationer och händelser utan bild räknas inte.

| Världsdel | Händelser | Riktig bild | Illustration | Ingen bild | Andel riktig bild |
|---|---:|---:|---:|---:|---:|
| Afrika | 557 | 203 | 5 | 349 | 36,4 % |
| Asien | 865 | 345 | 10 | 510 | 39,9 % |
| Europa | 1 268 | 550 | 13 | 705 | 43,4 % |
| Amerika | 537 | 254 | 8 | 275 | 47,3 % |
| Oceanien | 292 | 133 | 2 | 157 | 45,5 % |

Det stämmer med rapporten (36 %, Afrika).

**Mål:** minst 40 %, alltså 223 av 557 (20 till). Med cirka 10 % marginal blir det 22. Omgången föreslår **26**. Godtas alla blir det **229 av 557 = 41,1 %**.

**Obs:** täckningsomgångarna (#4298–#4310) lägger till nya afrikanska händelser, oftast utan bild. Med 229 riktiga bilder ligger Afrika kvar på 40 % upp till 572 händelser, alltså för högst 15 nya afrikanska händelser utan bild. Kommer det fler behövs en till bildomgång, eller så får de nya händelserna bild direkt. Pull request #4392 ger exaktare platser för 23 händelser i Afrika och Oceanien, och det kan flytta någon händelse mellan världsdelarna. Räkna därför om när bilderna läses in.

## Hur kandidaterna togs fram

1. 354 afrikanska händelser saknar riktig bild. De befintliga kandidaterna (`data/utkast/bildkandidater/afrika-*.json` och `bildsok.json`/`index.json` på grenarna `inkommande/bildsok-kvar`, `bildsok-nya`, `bilder-kvar-2…4`, `nya-afrika-1`, `gamla-ej-hamtade` och `kandidater-nya-satt`) täcker 82 av dem. Nästan alla 82 är redan prövade och avvisade i `docs/bilder-saknas.md`. Skälen är fel motiv, osäker licens, rekonstruktioner eller för små filer.
2. Därför valdes i stället händelser som inte prövats förut och som har ett konkret motiv: en byggnad, en plats, ett fynd eller ett föremål. Kandidaterna söktes i händelsens Commons-kategori. Commons sökfunktion och API svarade 429 från molnet, men kategorilistor och filsidornas wikitext gick att läsa.
3. För varje vald fil lästes filsidans wikitext (licensmallen, `description`, `source`, `author`, `date`) och extmetadata (`LicenseShortName`, `Artist`, `Credit`, `ImageDescription`) och kategorier, 2026-12-21. Motivet bedömdes utifrån filsidans egen beskrivning och kategori. Ingen bild med människor i en exotiserande roll eller med heligt eller hemligt innehåll valdes. Inga ansiktsrekonstruktioner valdes.
4. Bara en av 26 handlar om krig (Tel el-Kebir). Fördelning: kultur 10 (där `cheopspyramiden` byter en illustration mot ett foto), religion 4, civilisationer 3, ekonomi 2, människan 2, rymden 1, vetenskap 1, upptäckter 1, katastrofer 1 och krig 1.

Bildtexterna nedan säger bara det som filsidan stöder. De följer mönstren i `docs/bilder-riktiga.md` (nutida foto, föremål på museum, karta, senare avbildning). Översättningarna görs när bilderna läses in.

## Kandidaterna (en per händelse)

| # | Händelse | Filsida | Licens (wikitext) | Upphov | Motiv enligt filsidan | Föreslagen bildtext (sv) |
|---|---|---|---|---|---|---|
| 1 | `cheopspyramiden` (byter illustrationen) | [File:Giza Great Pyramid of Khufu (9793898043).jpg](https://commons.wikimedia.org/wiki/File:Giza_Great_Pyramid_of_Khufu_(9793898043).jpg) | CC0 (`{{cc-zero}}`, Flickr-granskad) | Gary Todd | Cheopspyramiden i Giza, diabild tagen i juni 2002 | Nutida foto (2002) av Cheopspyramiden i Giza, inte från händelsens tid. |
| 2 | `songo-mnara-stenstaden-1300-1600` | [File:Songo Mnara, main building.jpg](https://commons.wikimedia.org/wiki/File:Songo_Mnara,_main_building.jpg) | CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`) | Plouf250 | Ruinerna av huvudbyggnaden i Songo Mnara, Tanzania, 2016 | Nutida foto (2016) av ruinerna av huvudbyggnaden i Songo Mnara, inte från händelsens tid. |
| 3 | `basilikan-yamoussoukro-1985-1990` | [File:Portail de Basilique notre Dame de la Paix de Yamoussoukro.jpg](https://commons.wikimedia.org/wiki/File:Portail_de_Basilique_notre_Dame_de_la_Paix_de_Yamoussoukro.jpg) | CC0 (`{{self\|cc-zero}}`) | Didierwiki | Basilikan Vår Fru av Freden i Yamoussoukro, 21 maj 2024 | Nutida foto (2024) av basilikan Vår Fru av Freden i Yamoussoukro. |
| 4 | `stora-mosken-i-touba-invigs-1963` | [File:Touba 034 (45718877585).jpg](https://commons.wikimedia.org/wiki/File:Touba_034_(45718877585).jpg) | CC BY 2.0 (`{{cc-by-2.0}}`, Flickr-granskad) | John Crane | Stora moskén i Touba, december 2018 | Nutida foto (2018) av Stora moskén i Touba, inte från invigningen. |
| 5 | `askias-grav-gao-slutet-1400` | [File:ETH-BIB-Grabmal von Askia, Gao-Tschadseeflug 1930-31-LBS MH02-08-0549.tif](https://commons.wikimedia.org/wiki/File:ETH-BIB-Grabmal_von_Askia,_Gao-Tschadseeflug_1930-31-LBS_MH02-08-0549.tif) | Public domain (`{{PD-old-auto\|deathyear=1937}}`), ETH-Bibliothek | Walter Mittelholzer | "Grabmal von Askia, Gao", foto från Tchadsjöflygningen 1930–1931 | Foto från 1930–1931 av Askias grav i Gao, taget av Walter Mittelholzer, inte från händelsens tid. |
| 6 | `assuandammen-1902` | [File:Aswan low dam2.JPG](https://commons.wikimedia.org/wiki/File:Aswan_low_dam2.JPG) | CC BY-SA 3.0 (`{{Self\|GFDL\|Cc-by-sa-3.0-migrated\|cc-by-sa-2.5,2.0,1.0}}`) | Rémih | Gamla (låga) Assuandammen, nedströmssidan, juni 2009 | Nutida foto (2009) av gamla Assuandammen, inte från invigningen. |
| 7 | `rova-antananarivo-1610-1625` | [File:Rova Antananarivo Madagascar 2015.jpg](https://commons.wikimedia.org/wiki/File:Rova_Antananarivo_Madagascar_2015.jpg) | CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`) | Pufacz | Rova i Antananarivo, november 2015 | Nutida foto (2015) av Rova i Antananarivo, inte från händelsens tid. |
| 8 | `fakhr-al-din-moskeen-mogadishu-1269` | [File:Stele with Arabic inscription Branly 71.1886.89.2.jpg](https://commons.wikimedia.org/wiki/File:Stele_with_Arabic_inscription_Branly_71.1886.89.2.jpg) | Fotot CC BY 4.0 (`{{self\|Cc-by-4.0}}`), föremålet PD (`{{PD-old-100-1923}}`) | Marie-Lan Nguyen | Stele med arabisk inskription från Fakhr ad-Din-moskén i Mogadishu, Musée du quai Branly, 2017; daterad 1200–1500-talet med frågetecken | Stele med arabisk inskription från Fakhr ad-Din-moskén i Mogadishu (1200–1500-talet enligt museet, osäkert), fotograferad på Musée du quai Branly i Paris 2017. |
| 9 | `bunce-island-fortet-byggs-1670` | [File:Bunce Island north-west.JPG](https://commons.wikimedia.org/wiki/File:Bunce_Island_north-west.JPG) | Public domain (`{{PD-old}}`) | Okänd | Tecknad vy av Bunce Island från nordväst, omkring 1727 (passa-in, mycket bred) | Teckning av Bunce Island från nordväst, gjord omkring 1727 av en okänd tecknare, alltså senare än byggstarten. |
| 10 | `mapungubwe-riket` | [File:MapungubweHill.jpg](https://commons.wikimedia.org/wiki/File:MapungubweHill.jpg) | CC BY-SA 3.0 (`{{GFDL-user\|Laura SA\|en\|migration=relicense}}`) | JJ van Zyl | Mapungubwe-kullen, 2007 | Nutida foto (2007) av Mapungubwe-kullen, inte från rikets tid. |
| 11 | `castle-of-good-hope-byggstart` | [File:Capeofgoodhopefort.jpg](https://commons.wikimedia.org/wiki/File:Capeofgoodhopefort.jpg) | Public domain (`{{PD-old}}`) | Okänd gravör | Karta över Kapstaden och kastellet, med fransk text, 1746–1759 (stående, passa-in) | Karta över Kapstaden och kastellet vid Godahoppsudden, graverad 1746–1759, alltså senare än byggstarten. |
| 12 | `fasil-ghebbi-blir-varldsarv-1979` | [File:FasilGhebbi7.jpg](https://commons.wikimedia.org/wiki/File:FasilGhebbi7.jpg) | CC0 (`{{self\|Cc-zero}}`) | O.Mustafin | Ruiner i Fasil Ghebbi, 2016 | Nutida foto (2016) av ruiner i Fasil Ghebbi i Gondar. |
| 13 | `shabakastenen-reses-i-memfis` | [File:Schabaka-stein.jpg](https://commons.wikimedia.org/wiki/File:Schabaka-stein.jpg) | Public domain (`{{PD-old}}`) | James H. Breasted | Epigrafisk avskrift av Shabakastenen, tryckt i ZÄS 39, 1901 | Teckning av inskriften på Shabakastenen, gjord av James H. Breasted och tryckt 1901. |
| 14 | `salt-teleskopet-forsta-ljus-2005` | [File:Southern African Large Telescope.jpg](https://commons.wikimedia.org/wiki/File:Southern_African_Large_Telescope.jpg) | CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`) | Lengau | Southern African Large Telescope, november 2017 (stående, passa-in) | Nutida foto (2017) av teleskopet SALT. |
| 15 | `slaget-vid-tel-el-kebir-1882` | [File:Richard Caton Woodville (1856-1927) - The Guards at Tel-el-Kebir, 13 September 1882 - RCIN 407434 - Royal Collection.jpg](https://commons.wikimedia.org/wiki/File:Richard_Caton_Woodville_(1856-1927)_-_The_Guards_at_Tel-el-Kebir,_13_September_1882_-_RCIN_407434_-_Royal_Collection.jpg) | Public domain (`{{PD-Art\|PD-old-auto-expired\|deathyear=1927}}`) | Richard Caton Woodville (1856–1927) | Oljemålning från 1884, Royal Collection | Oljemålning från 1884 av Richard Caton Woodville, som visar gardet vid Tel el-Kebir, två år efter slaget. |
| 16 | `guldnoshorningen-fran-mapungubwe-hittas` | [File:UP rhino.JPG](https://commons.wikimedia.org/wiki/File:UP_rhino.JPG) | CC BY-SA 4.0 (`{{cc-by-sa-4.0}}`, tillstånd via VRT-ärende) | Sian Tiley-Nel, University of Pretoria Museums | Guldnoshörningen i Mapungubwe-samlingen, 2016 | Guldnoshörningen från Mapungubwe, fotograferad 2016 i Mapungubwe-samlingen vid University of Pretoria. |
| 17 | `abomeys-historiska-museum` | [File:Abomey-Königspalast3.jpg](https://commons.wikimedia.org/wiki/File:Abomey-K%C3%B6nigspalast3.jpg) | CC BY-SA 3.0 (`{{self\|GFDL\|cc-by-sa-3.0,2.5,2.0,1.0}}`) | Dominik Schwarz | Kungapalatset i Abomey, Benin (världsarv); datum saknas | Nutida foto av kungapalatset i Abomey (filsidan anger inget år). |
| 18 | `khediveoperan-i-kairo` | [File:ModernEgypt, Khedivial Opera House, BAP 25803.jpg](https://commons.wikimedia.org/wiki/File:ModernEgypt,_Khedivial_Opera_House,_BAP_25803.jpg) | Public domain (`{{PD Egypt}}`), Bibliotheca Alexandrina | Okänd | Ett av de tidigaste fotona av operahuset utifrån, före Ibrahim Pashas staty; daterat 1869 | Foto från omkring 1869 av Khediveoperan i Kairo, ett av de tidigaste av byggnaden. |
| 19 | `kebra-nagast-skrivs` | [File:Saba ephiop 02.jpg](https://commons.wikimedia.org/wiki/File:Saba_ephiop_02.jpg) | Public domain (`{{PD-Art\|PD-old-100}}`) | Okänd etiopisk målare | Etiopisk målning i flera rader om drottningen av Saba; 1600–1800-talet med frågetecken (bred, passa-in) | Etiopisk målning (1600–1800-talet enligt filsidan, osäkert) av berättelsen om drottningen av Saba, som Kebra Nagast återger. Målad långt senare än texten. |
| 20 | `gobarau-minareten-katsina-1400-talet` | [File:Gobarau Minaret, Katsina city.jpg](https://commons.wikimedia.org/wiki/File:Gobarau_Minaret,_Katsina_city.jpg) | CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`) | WeirdmaskmanNG | Gobarau-minareten i Katsina, april 2019 (Wiki Loves Monuments) | Nutida foto (2019) av Gobarau-minareten i Katsina, inte från händelsens tid. |
| 21 | `yeha-stora-templet` | [File:Yeha 2.jpg](https://commons.wikimedia.org/wiki/File:Yeha_2.jpg) | CC BY-SA 2.0 DE (`{{Cc-by-sa-2.0-de}}`) | Driss | Templet i Yeha bakifrån, med en aksumitisk kyrka bredvid, 1996 (skannad diabild) | Nutida foto (1996) av templet i Yeha bakifrån, med en kyrka bredvid, inte från händelsens tid. |
| 22 | `koutammakou-varldsarv` | [File:Togo Taberma house 02.jpg](https://commons.wikimedia.org/wiki/File:Togo_Taberma_house_02.jpg) | CC BY 2.0 (`{{cc-by-2.0}}`, Flickr-granskad) | Erik Kristensen | Ett tammarihus med sädesbodar i Koutammakou, juli 2006; inga människor | Nutida foto (2006) av ett hus med sädesbodar i Koutammakou i Togo. |
| 23 | `meerkat-invigs-2018` | [File:2018-MeerKAT-1.png](https://commons.wikimedia.org/wiki/File:2018-MeerKAT-1.png) | CC BY 3.0 (`{{cc-by-3.0}}`) | SKAO och SARAO | MeerKAT-teleskopen, 13 maj 2018 | MeerKAT-teleskopen i Karoo, fotograferade i maj 2018. |
| 24 | `cyklonen-idai-2019` | [File:Tropical Cyclone Idai in the Mozambique Channel (NESDIS 2019-03-11).jpg](https://commons.wikimedia.org/wiki/File:Tropical_Cyclone_Idai_in_the_Mozambique_Channel_(NESDIS_2019-03-11).jpg) | Public domain (`{{PD-USGov-NOAA}}`) | NOAA | Satellitbild (NOAA-20, VIIRS) av Idai i Moçambiquekanalen, 10 mars 2019 | Satellitbild från NOAA av cyklonen Idai i Moçambiquekanalen den 10 mars 2019. |
| 25 | `homo-naledi` | [File:Homo naledi skeletal specimens.jpg](https://commons.wikimedia.org/wiki/File:Homo_naledi_skeletal_specimens.jpg) | CC BY 4.0 (`{{cc-by-4.0}}`) | Lee Berger och forskargruppen (eLife 2015) | Skelettdelar från Dinaledikammaren, lagda som ett sammansatt skelett (stående, passa-in) | Fossil av Homo naledi från Dinaledikammaren, lagda i ett sammansatt skelett. Bild ur forskningsartikeln i eLife 2015. |
| 26 | `homo-naledi-grottan` | [File:Homo naledi mandible 2.jpg](https://commons.wikimedia.org/wiki/File:Homo_naledi_mandible_2.jpg) | CC BY 2.5 ZA (`{{cc-by-2.5-za}}`) | Patrick Randolph-Quinney | En underkäke av Homo naledi strax efter att den tagits upp ur Dinaledikammaren (South African Journal of Science 2015) | En underkäke av Homo naledi med sediment kvar, fotograferad strax efter att den tagits upp ur grottan. |

## Att se upp med (skrivs i källpostens `note` när bilden läses in)

- **8, stelen från Fakhr ad-Din-moskén:** API:t anger "Public domain", men det gäller föremålet. Fotot är CC BY 4.0, och Marie-Lan Nguyen ska krediteras. Dateringen har frågetecken på filsidan.
- **10, Mapungubwe-kullen:** licensmallen är GFDL med `migration=relicense`, alltså även CC BY-SA 3.0 (samma bedömning som i `docs/bilder-saknas.md`, 2026-11-22). Uppladdaren är Laura SA och fotografen JJ van Zyl. Filen är 800 px bred.
- **15, Tel el-Kebir:** filsidan skriver "Sr." i konstnärsfältet men "Jr." i kategorin. Levnadsåren 1856–1927 i filnamnet och mallen hör till den yngre Woodville. Krediten skrivs därför "Richard Caton Woodville (1856–1927)".
- **18, Khediveoperan:** licensmallen är `{{PD Egypt}}` och upphovet är okänt. Fotot är från 1869, så det är fritt även enligt PD-old. `tools/licens_commons.py` känner igen mallen som public domain. Krediten skrivs "okänd fotograf, Bibliotheca Alexandrina (Memory of Modern Egypt)".
- **19, Kebra Nagast:** dateringen "17–19 century?" är osäker, och beskrivningen finns bara på ryska. Bilden visar berättelsen, inte texten när den skrevs. Bildtexten säger det. Bilden är en offentligt publicerad målning i kategorin etiopiska ikoner, inte hemligt material.
- **16, guldnoshörningen:** filen är 800 px bred, alltså precis på gränsen för `smal`.
- **9 och 11:** båda bilderna är gjorda senare än byggstarten (omkring 1727 och 1746–1759). Bildtexten säger det. 11 är en karta (flaggan `karta`).
- **25 och 26 (Homo naledi):** riktiga fynd, inga rekonstruktioner (beslut 2026-11-14). `forhistoriker` granskar enligt bildreglerna, punkt 8.
- **cheopspyramiden:** bytet tar bort en märkt illustration ur prototypens händelse. Den räknas med, men DasKrokodil kan välja att behålla illustrationen. Då blir det 228 av 557 = 40,9 %.

## Reserver

De står bortkommenterade sist i `data/utkast/bildbatch/4323-lista.txt`. Deras licens är bara läst i API:t (`LicenseShortName`), inte i wikitexten, så filsidan ska öppnas innan någon av dem används.

## Hämtning (DasKrokodil, hemifrån)

Grenen `claude/issue-4323-afrikabilder` har listan. Kommandona körs från projektmappen, ett i taget:

```bash
git fetch origin
```

```bash
git switch claude/issue-4323-afrikabilder
```

```bash
python3 tools/hamta_lokalt.py --namn issue-4323 --lista data/utkast/bildbatch/4323-lista.txt --push
```

Det hämtar 26 filer i 960 px (cirka 5 MB), lägger dem på grenen `inkommande/issue-4323` och pushar den. Stoppar Wikimedia: vänta tio minuter och kör samma kommando igen, det som redan är hämtat hoppas över. Skriv sedan "Grenen `inkommande/issue-4323` finns".

Läget `--bildbacklogg` hittar också allt som återstår, men det läser alla listor i `data/utkast/bildbatch/` och kan enligt varningen i `docs/hamta-lokalt.md` hämta hundratals filer på en ren kopia. Därför används `--lista` här.

## Efter hämtningen (agenten)

`python3 tools/bild_hamta.py --lista data/utkast/bildbatch/4323-lista.txt --lokal-mapp inkommande/issue-4323 --ej-hamtade data/utkast/bildbatch/4323-ej-hamtade.txt`. Därefter bildtexterna på fem språk, källposterna och stegen 7–13 i `docs/bilder-riktiga.md`. Mappen `inkommande/issue-4323/` tas bort i pull requesten. Räkna sedan om andelen med samma `region()`.

## Inläsning (2026-12-22)

Filerna hämtades av arbetsflödet "Hämta allt kvar" till grenen `inkommande/issue-4323` (alla 26 huvudval) och lästes in med `bild_hamta.py --lokal-mapp`. Kön (`data/utkast/hamta-kvar/issue-4323.txt`) har bara adress och filnamn, så tredje kolumnen `passa-in` kom inte med i hämtningen. Det spelar ingen roll: `passa-in` används först när bilden byggs, och `bild_hamta.py` läste den ur `4323-lista.txt`. De fem raderna med `passa-in` (Bunce Island, kastellets karta, SALT, Kebra Nagast och Homo naledi) visas därför hela.

Licens och motiv lästes igen på filsidan (`action=raw`) 2026-12-22. **23 bilder lästes in** (22 nya och Cheopspyramiden, som byter illustrationen mot ett foto). **Tre föll** och står i [bilder-saknas.md](../../bilder-saknas.md):

- `kebra-nagast-skrivs`: målningen ligger i kategorin etiopisk-ortodoxa ikoner, och omgången tar inte med bilder av heligt material.
- `stora-mosken-i-touba-invigs-1963`: Senegal har ingen panoramafrihet för kommersiellt bruk enligt Commons, och moskén är huvudmotivet.
- `basilikan-yamoussoukro-1985-1990`: byggnaden är från 1985–1990, och Commons regler för Elfenbenskusten gick inte att läsa (429).

Övrigt: filsidan för `koutammakou-varldsarv` beskriver inga människor, men en person syns på avstånd. Bildtexten nämner det inte, och källposten säger det. För SALT gick Commons regler för Sydafrika inte att läsa (429). Det står i källpostens `note`, och bilden bedöms före release. Stelen från Fakhr ad-Din-moskén används under fotots licens CC BY 4.0, inte föremålets public domain.

**Räkning efter (samma `region()`, utan `draft`):** Afrika har nu 589 händelser, eftersom täckningsomgångarna lagt till fler. Riktig bild: 203 före, 226 efter, alltså 38,4 %. Målet 40 % kräver 236. Det saknas 10, och därför är det här bara en del av #4323.

## Omgång 2 (förberedd 2026-12-22)

Efter inläsningen fattas minst 10 bilder (226 av 589, målet är 236). Omgången föreslår **16** huvudval och fyra reserver. Godtas alla blir det **242 av 589 = 41,1 %**. Sex kan falla innan målet missas.

**Urval:** bara afrikanska händelser utan riktig bild, inte `draft` och inte prövade förut i [bilder-saknas.md](../../bilder-saknas.md). Händelser med ett konkret motiv (plats, byggnad, föremål, karta eller samtida bild) valdes, spridda över Egypten, Sudan, Libyen, Etiopien, Kap Verde, Mali, Kamerun, Kenya, Tanzania, Sydafrika, Botswana och Komorerna, från cirka 2620 f.Kr. till 2014. Commons sökfunktion och API svarade 429 från molnet, så kandidaterna togs ur händelsens Commons-kategori (kategorisidan). Licensmallen, beskrivningen, upphovet och datum lästes i filsidans wikitext (`action=raw`) 2026-12-22. Storlek och `LicenseShortName` lästes i ett batchanrop till API:t samma dag och stämmer med mallen.

**Uteslutet med avsikt:** inga ikoner eller andra heliga föremål, inga byggnader från de senaste 70 åren i länder med oklar panoramafrihet (därför ingen bild för Grand-Bassam, Bahá'í-templet i Kampala eller katedralerna i Lomé och Victoria), inga bilder där människor är huvudmotiv utan beskrivning, och inga foton som bara visar en del av en kategori utan att filsidan säger vad de visar. Bara två handlar om krig (Khartoum, Magersfontein).

Filerna hämtas av arbetsflödet "Hämta allt kvar" (kön `data/utkast/hamta-kvar/issue-4323-2.txt`, grenen `inkommande/issue-4323-2`). Indata till `bild_hamta.py`: `data/utkast/bildbatch/4323-2-lista.txt` (med `passa-in`). Kön har också med de fyra reserverna, så att ingen ny hämtning behövs om ett huvudval faller.

| # | Händelse | Filsida | Licens (wikitext) | Upphov | Motiv enligt filsidan | Föreslagen bildtext (sv) |
|---|---|---|---|---|---|---|
| 1 | `qalawuns-komplex-med-sjukhus-1284` | [File:Door of the Moristan of Kala'oon (1878) - TIMEA.jpg](https://commons.wikimedia.org/wiki/File:Door_of_the_Moristan_of_Kala%27oon_(1878)_-_TIMEA.jpg) | Public domain (`{{PD-Art\|PD-old-100-expired}}`) | Carl Friedrich Heinrich Werner, i Georg Ebers bok *Egypt* (1878) | Porten till sjukhuset (moristan, bimaristan) i Qalawuns komplex, med människor som säljer och sitter nära; kategorierna Bimaristan och Qalawun complex | Gravyr från 1878 av Carl Werner som visar porten till sjukhuset i Qalawuns komplex i Kairo, mer än 500 år efter bygget. |
| 2 | `nyossjoen-gasutslapp-1986` | [File:Nyos Lake.jpg](https://commons.wikimedia.org/wiki/File:Nyos_Lake.jpg) | Public domain (`{{PD-USGS}}`) | Jack Lockwood, USGS | Kratersjön Nyos, 1986 | Foto från 1986 av kratersjön Nyos i Kamerun, taget av Jack Lockwood (USGS). |
| 3 | `debre-damo-klostret` | [File:Debre Damo monastery (2017).jpg](https://commons.wikimedia.org/wiki/File:Debre_Damo_monastery_(2017).jpg) | CC BY-SA 2.0 (`{{cc-by-sa-2.0}}`, Flickr-granskad) | Rod Waddington | Klostret Debre Damo i Tigray, juli 2017; kategorin Churches in Tigray | Nutida foto (2017) av klostret Debre Damo, inte från händelsens tid. |
| 4 | `ptahhoteps-lardomar` | [File:Papyrus Prisse 187.jpg](https://commons.wikimedia.org/wiki/File:Papyrus_Prisse_187.jpg) | CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`) | Zunkir | Papyrus Prisse, Ptahhoteps lärdomar (rad 75–123), Mellersta riket, cirka 1800 f.Kr., hieratisk skrift; fotograferad på BnF 2022 (bred, passa-in) | Papyrus Prisse med en del av Ptahhoteps lärdomar, skriven omkring 1800 f.Kr., fotograferad på Bibliothèque nationale de France i Paris 2022. |
| 5 | `belagringen-av-khartoum-1884` | [File:Death of General Gordon at Khartoum, by J.L.G. Ferris.jpg](https://commons.wikimedia.org/wiki/File:Death_of_General_Gordon_at_Khartoum,_by_J.L.G._Ferris.jpg) | Public domain (`{{PD-old}}`), Library of Congress LC-USZ62-114790 | Jean Leon Gerome Ferris (1863–1930) | Tryck omkring 1895 efter Ferris målning: Gordon angrips av två män (stående, passa-in) | Tryck från omkring 1895 efter en målning av J.L.G. Ferris, som föreställer Gordons död i Khartoum, tio år efter händelsen. |
| 6 | `slaget-vid-magersfontein-1899` | [File:Battle of Magersfontein USLoC.jpg](https://commons.wikimedia.org/wiki/File:Battle_of_Magersfontein_USLoC.jpg) | Public domain (`{{PD-US}}`), Library of Congress | Kurz & Allison | Samtida bild av slaget, omkring 1900 | Litografi från omkring 1900 av Kurz & Allison som föreställer slaget vid Magersfontein, inte en ögonvittnesbild. |
| 7 | `rosenkyrkan-cidade-velha` | [File:Cidade Velha Nossa Senhora do Rosário ext 2011.jpg](https://commons.wikimedia.org/wiki/File:Cidade_Velha_Nossa_Senhora_do_Ros%C3%A1rio_ext_2011.jpg) | CC BY-SA 3.0 (`{{self\|cc-by-sa-3.0}}`) | Cayambe | Kyrkan Nossa Senhora do Rosário i Cidade Velha utifrån, januari 2011 | Nutida foto (2011) av kyrkan Nossa Senhora do Rosário i Cidade Velha, inte från händelsens tid. |
| 8 | `cirkusen-i-leptis-magna` | [File:Hippodrome, Leptis Magna - panoramio.jpg](https://commons.wikimedia.org/wiki/File:Hippodrome,_Leptis_Magna_-_panoramio.jpg) | CC BY 3.0 (`{{cc-by-3.0\|Jan Hazevoet}}`, Panoramio-granskad) | Jan Hazevoet | Hippodromen (cirkusen) i Leptis Magna, juni 2009, med koordinater vid banan | Nutida foto (2009) av cirkusbanan i Leptis Magna, inte från händelsens tid. |
| 9 | `konsolandskapet-varldsarv-2011` | [File:Agricultural terraces in the Konso Cultural Landscape.jpg](https://commons.wikimedia.org/wiki/File:Agricultural_terraces_in_the_Konso_Cultural_Landscape.jpg) | CC BY-SA 4.0 (`{{self\|cc-by-sa-4.0}}`) | JosepMGracia | Odlingsterrasser i Konsolandskapet, augusti 2011 | Nutida foto (2011) av odlingsterrasser i Konsolandskapet i södra Etiopien. |
| 10 | `okavangodeltat-blir-varldsarv-2014` | [File:Earth Observations taken during Expedition 69 (iss069e014332).jpg](https://commons.wikimedia.org/wiki/File:Earth_Observations_taken_during_Expedition_69_(iss069e014332).jpg) | Public domain (`{{PD-USGov-NASA}}`) | NASA Johnson Space Center, Woody Hoburg | Okavangodeltat fotograferat från rymdstationen ISS, 23 maj 2023 | Okavangodeltat i Botswana fotograferat från rymdstationen ISS i maj 2023 (NASA). |
| 11 | `dogonfolket-vid-bandiagara-1300-talet` | [File:Bandiagara Escarpment Mali.jpg](https://commons.wikimedia.org/wiki/File:Bandiagara_Escarpment_Mali.jpg) | CC BY-SA 3.0 (`{{self\|GFDL\|Cc-by-sa-3.0-migrated\|Cc-by-sa-2.5,2.0,1.0}}`) | Jialiang Gao | En del av Bandiagaraklippan nära Mopti, september 2000; inga människor enligt kategorierna (träd, vattenfall) | Nutida foto (2000) av en del av Bandiagaraklippan i Mali, inte från händelsens tid. |
| 12 | `ugandabanan-byggs-1896` | [File:Map of the Uganda Railway.png](https://commons.wikimedia.org/wiki/File:Map_of_the_Uganda_Railway.png) | Public domain (`{{PD-old-70-1923}}`) | Okänd | Karta över Ugandabanan från Mombasa till Port Florence, Brittiska Östafrika, 1909 (bred, passa-in, karta) | Karta från 1909 över Ugandabanan mellan Mombasa och Port Florence (i dag Kisumu), ritad efter att banan blev klar. |
| 13 | `kilimanjaros-topp-nas-1889` | [File:ETH-BIB-Kraterring des Kibo aus 6100 m Höhe-Kilimanjaroflug 1929-30-LBS MH02-07-0116.tif](https://commons.wikimedia.org/wiki/File:ETH-BIB-Kraterring_des_Kibo_aus_6100_m_H%C3%B6he-Kilimanjaroflug_1929-30-LBS_MH02-07-0116.tif) | Public domain (`{{PD-old-auto\|deathyear=1937}}`), ETH-Bibliothek | Walter Mittelholzer | Kibos kraterring från 6 100 meters höjd, flygfoto 8 januari 1930 | Flygfoto från 1930 av Kibos krater på Kilimanjaro, taget av Walter Mittelholzer, 40 år efter bestigningen. |
| 14 | `senet-i-hesy-res-grav` | [File:Tomb of Hesy Games.webp](https://commons.wikimedia.org/wiki/File:Tomb_of_Hesy_Games.webp) | Public domain (`{{PD-old-auto-expired\|1927}}`) | Annie Abernethie Pirie Quibell (död 1927) | Avbildning av spelen på en vägg i Hesys grav, 1913 (bred, passa-in) | Avbildning från 1913 av Annie Quibell av brädspelen på en vägg i Hesy-Res grav. |
| 15 | `staden-mutsamudu` | [File:Mutsamudu, capitale d'Anjouan.jpg](https://commons.wikimedia.org/wiki/File:Mutsamudu,_capitale_d%27Anjouan.jpg) | Public domain (`{{PD-old}}`), Gallica | Okänd | Vykort "Mutsamudu, capitale d'Anjouan", före 1928 | Vykort från före 1928 av Mutsamudu på Anjouan, alltså långt senare än händelsen. |
| 16 | `timbuktus-manuskript-raddas-2012` | [File:Ta'rikh al-Fattash Mamma Haidara Library 34122 n01.jpg](https://commons.wikimedia.org/wiki/File:Ta%27rikh_al-Fattash_Mamma_Haidara_Library_34122_n01.jpg) | Fotot CC BY 4.0 (`{{self\|Cc-by-4.0}}`), handskriften PD (`{{PD-old-100-1923}}`) | Marie-Lan Nguyen | Ett blad ur *Taʾrīkh al-fattāsh*, en krönika om Songhairiket, 1622–1653, ur Mamma Haidara-biblioteket; visad på Institut du monde arabe 2017 (stående, passa-in) | Ett blad ur krönikan Taʾrīkh al-fattāsh (1600-talet) från Mamma Haidara-biblioteket i Timbuktu, fotograferat på en utställning i Paris 2017. |

### Reserver (licensen läst i `action=raw` 2026-12-22)

| Händelse | Filsida | Licens | Upphov | Motiv |
|---|---|---|---|---|
| `ugandabanan-byggs-1896` | [File:Kurve bei Mombasa.jpg](https://commons.wikimedia.org/wiki/File:Kurve_bei_Mombasa.jpg) | Public domain (`{{PD-old}}`) | Okänd (källa jaduland.de) | "Ugandabahn: Kurve bei Mombasa", omkring 1899; 821 × 339 px |
| `staden-mutsamudu` | [File:Mutsamudu 2006.jpg](https://commons.wikimedia.org/wiki/File:Mutsamudu_2006.jpg) | CC BY-SA 2.0 (`{{cc-by-sa-2.0}}`, Flickr-granskad) | alKomor.com | Mutsamudu med hamnen och moskén, januari 2006; filsidan varnar att Flickrs beskrivning är fel |
| `belagringen-av-khartoum-1884` | [File:General Gordon's Last Stand.jpg](https://commons.wikimedia.org/wiki/File:General_Gordon%27s_Last_Stand.jpg) | Public domain (`{{PD-old-80-1923}}`) | George W. Joy | Målning från 1893; 586 × 800 px |
| `nyossjoen-gasutslapp-1986` | [File:Lake Nyos 1992 001.jpg](https://commons.wikimedia.org/wiki/File:Lake_Nyos_1992_001.jpg) | Public domain (`{{PD-USGov-USGS}}`) | Bill Evans, USGS | Nyossjön 1992; 517 × 768 px |

### Att se upp med vid inläsningen

- **Små filer (flaggan `smal`):** 2 Nyossjön (640 × 428 px) och 15 Mutsamudu (668 × 428 px). Fotot av Nyossjön är från olycksåret och väljs därför före den ännu mindre reserven från 1992. För Mutsamudu är reserven 1 024 px bred.
- **5 och 6, Khartoum och Magersfontein:** båda är senare eller romantiserade avbildningar. Bildtexten säger det. Ferris tryck har copyright-märkningen "Wm. Finley & Co." från omkring 1895, alltså fritt.
- **12, kartan:** flaggan `karta`. Upphovet är okänt och källan står inte på filsidan ("To be complemented"). Mallen är PD-old-70-1923 och kartan är från 1909.
- **13, Kibo:** TIFF-original på cirka 5 000 px; miniatyren räcker.
- **14, Hesy-Re:** filen är WebP och hämtad från en webbsida (the-past.com). Avbildningen är Annie Quibells från utgrävningsrapporten 1913. Krediten skrivs "Annie A. Quibell (1913)".
- **16, Taʾrīkh al-fattāsh:** filsidans mall säger felaktigt "object type = necklace"; beskrivningen och kategorierna säger handskrift. Krönikan är ingen religiös text. Fotot används under CC BY 4.0, och Marie-Lan Nguyen krediteras.
- **3, Debre Damo:** foto av klosterkyrkan utifrån, inte av föremål inne i kyrkan.
- **1, 7 och 15:** kyrkan i Cidade Velha är från 1495, och de andra två bilderna är från 1878 och före 1928, så panoramafriheten spelar ingen roll.

### Inläsning av omgång 2 (2026-12-22)

Filerna från grenen `inkommande/issue-4323-2` lästes in med `python3 tools/bild_hamta.py --lista data/utkast/bildbatch/4323-2-lista.txt --lokal-mapp inkommande/issue-4323-2`. Commons API svarade, och licensen lästes om för varje fil. Alla 16 huvudval godtogs, och ingen reserv behövdes. Varje färdig bild jämfördes med motivet i tabellen ovan.

- **Små filer:** Nyossjön (640 × 428 px) och Mutsamudu (668 × 428 px) förstoras till 800 × 600. Flaggan `smal` varnar men avvisar inte (docs/bilder-riktiga.md). Huvudvalen behölls, eftersom en reserv bara används när ett huvudval faller. Storleken står i källposternas `note`.
- **Kartan över Ugandabanan:** upphovet är okänt, och filsidan anger ingen källa. Kartan godtogs ändå, eftersom ett anonymt verk från 1909 är fritt både i EU (70 år efter publiceringen) och i USA (publicerat före 1931). Krediten är "Okänd upphovsperson", och bedömningen står i källans `note` så att historikern kan pröva den före release.
- **Hesy-Re:** WebP-filen lästes som vanligt. Krediten är "Annie A. Quibell (1913)".
- **Taʾrīkh al-fattāsh:** bilden används under fotots licens CC BY 4.0, och Marie-Lan Nguyen krediteras. Verktyget föreslog handskriftens public domain, men det gäller bara handskriften och inte fotot.
- **Magersfontein:** `{{PD-US}}` flaggas av verktyget. Kurz & Allison var ett litografiföretag i Chicago, så trycket publicerades i USA. Det står i källans `note`.

**Räkning efter (samma `region()`, utan `draft`):** riktig bild 226 före och 242 efter, av 589 afrikanska händelser, alltså 38,4 % → 41,1 %. Målet 40 % är nått.
