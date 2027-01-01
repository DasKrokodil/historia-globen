# Innehållsrättningar efter granskningen av gudalistan och figurerna (#5722)

2027-01-01. Antropologen och läraren granskade innehållet (rapporterna står som kommentarer på #5722). DasKrokodils beslut, ordagrant: "Ja, kör rekommendationerna på alla femton". Här står de punkter som rör innehåll och som gjorts i den här pull requesten. Nummer = beslutspunkt. De andra punkterna ligger i andra sessioner eller efter release.

## Punkt 1: Baiame-kortet är dolt

Dold 2027-01-01 i väntan på AIATSIS; DasKrokodil läser etikkoden hemifrån (gav 403 från molnet); återställ genom att ta bort flaggan.

- Flaggan är `"hidden": true` på raden `baiame` i `data/prova-vasen.json` (aboriginsk). Inget har raderats: kortets text ligger kvar i `data/gestalter/aboriginsk.json`.
- Något sätt att dölja en gestalt fanns inte. `js/gestalter.js` hoppar över dolda rader, så de syns varken i listan eller i sökningen. Aboriginsk mytologi visar därför tre gestalter.

**Det här visar fortfarande Baiame eller berättelsen om Narransjön ur K. Langloh Parkers bok 1896. Inget av det är ändrat; tillsynen tar ställning.**

- Turen `data/turer/namarrkon-narransjon-och-budj-bim.json`:
  - steg 5, "Så kom Narransjön till, 1896": berättar om Baayami och de två vattenodjuren ur Parkers bok;
  - steg 6, "Nätet som blev fiskfällor: Ngunnhu": berättar om Baiame (källor från Brewarrina);
  - turens sammanfattning nämner "en ur en nybyggares bok från 1896";
  - steg 9, Dharriwaa, handlar om trakten vid Narransjön men återger ingen Baiame-berättelse.
- Mytologins inledning i `data/prova-vasen.json`: nämner Baiame (Baayami), återger berättelsen om Narransjön och om fiskfällorna. Avsnittet om vad som är belagt nämner att Narransjöns tillkomst bygger på en nybyggares bok, och källorna har Parker och Wikipedias "Baiame".

## Punkt 2: erkännande för berättelserna om korpen (tlingit och haida)

Korten `korpen-tlingit` och `korpen-haida` har en rad "Erkännande: …" på fem språk. Källan är Sealaska Heritage Institutes *Cultural and Intellectual Property Rights Policy* (antagen 2004), öppnad hos [WIPO](https://www.wipo.int/documents/d/traditional-knowledge/creative-heritage-en-sealaska_cultural_policy.pdf) och lagd i `data/sources.json` (`sealaska-ip-policy-2004`, bara länkad).

Att veta:

- Policyn tillåter användning för kulturella, pedagogiska eller vetenskapliga ändamål **efter att institutet har granskat** en förfrågan, och då med ett erkännande. Vi har bara lagt in erkännandet. Ingen förfrågan har skickats; det är DasKrokodils sak.
- Institutet gäller sydöstra Alaska. Haida-berättelsen på kortet kommer från Haida Gwaii i Kanada.
- Turen "De heliga bergen, Vattenspindeln och Korpen" och mytologins inledning berättar också om Korpen, utan erkännande. Inte ändrat.

## Punkt 3: navajofolkets skapelseberättelser

De tre korten (`forsta-mannen-och-forsta-kvinnan`, `monsterdodaren`, `spindelkvinnan`) visas som förut. Meningen om vintern stod utan källa i raden "Varifrån den kommer" och står nu i kortets anmärkning med avsändare: Denise Yazzie Jensen, lärare i navajofolkets historia och kultur, i [ICT, 12 januari 2026](https://ictnews.org/news/winter-stories-bring-the-tobacco-turn-off-the-recorder/). Artikeln öppnades. Citatet i rubriken, "turn off the recorder", sade en annan person (Anton Troyer) om ojibwefolket. Rubriken står kvar i källistan eftersom den är artikelns namn, men påståendet knyts till Jensen.

## Punkt 4: Durga-figuren utan målade ögon

[UNESCO:s sida](https://ich.unesco.org/en/RL/durga-puja-in-kolkata-00703) öppnades: ögonen målas på lerbilderna vid Mahalaya "to bring the goddess to life".

- `js/figurer-utokning-2.js`: ögonvitorna, pupillerna, det tredje ögat och lejonets ögon är borttagna. Ögonen är formade i lera men omålade. Ögonbryn, läppar och lejonets nos är kvar.
- Figurens not säger att det är en tolkning av lerbilden innan ögonen målas och ingen gudabild att be till (fem språk).
- Inledningarna för hinduisk, buddhistisk och maorisk mytologi sade "Därför visas inga figurer här". De säger nu vad som gäller.

**Avvikelse från uppdraget:** Durga är inte den enda figuren för de tre religionerna. Buddhan i Tōdai-ji (`todai-ji-stora-buddha-752`) har en 3D-figur och personkortet för Gautama Buddha har ett porträtt av en staty. Därför säger den buddhistiska inledningen att listan saknar 3D-figurer och att globen har en tolkning av statyn i Tōdai-ji. Den hinduiska säger att Durga är den enda figuren av en hinduisk gudom, och den maoriska att det inte finns figurer av maoriernas gudar. Figuren vid Ifá-händelsen (`ifa-unesco-2005`) visar Eshus ansikte i en levande religion; den har inte ändrats.

## Punkt 5: `mayakarl` borttagen ur konstquizet

Posten var en "målad gudom", mot regeln att rituella eller heliga föremål inte tas med. Frågan och bildfilen är borttagna; nivån lätt har fem frågor kvar och spåret 19. Källposten i `data/sources.json` är kvar.

En ersättare behövs, helst ett profant föremål från Afrika eller Oceanien. Kandidater, öppnade i museernas API (ingen bild har lagts in):

| Föremål | Ursprung | Licens | Länk |
|---|---|---|---|
| Guldvikt (abrammuo) i form av en fisk | Asante, Ghana, 1800-talet | CC0 | [Cleveland 1961.399](https://clevelandart.org/art/1961.399) |
| Guldvikt (abrammuo) i form av en antilop | Akan-stil, Ghana, 1800-talet | CC0 | [Cleveland 1935.306](https://clevelandart.org/art/1935.306) |
| Kavaskål | Samoa eller Fiji, 1800-talet | Public domain | [Met 1979.206.1469](https://www.metmuseum.org/art/collection/search/313657) |

Kava dricks också vid ceremonier, så skålen kräver en bedömning.

## Punkt 8 och 9: För lärare och urvalet

- För lärare har en hopfälld ruta om gudalistan: vad den är, att den innehåller våld och tunga teman, två förslag och att åldersmärkning saknas. Korten har ingen åldersmärkning.
- Listan och varje mytologi säger att det är ett urval. Vid sökning utan träff står mytologierna kvar under en tydligare text.
- Texterna säger "oftast 4–8" och "omkring 170 kort" eftersom aboriginsk mytologi visar tre så länge Baiame är dold.

## Inte öppnat

AIATSIS etikkod har inte öppnats (403 enligt granskningen; inget nytt försök här).
