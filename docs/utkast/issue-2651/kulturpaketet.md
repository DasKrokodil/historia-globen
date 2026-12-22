# Kulturpaketet: gemensam kandidatlista, kvot och ordning (#2651, del av #477)

**Status:** GODKÄNT 2026-12-10 enligt rekommendationerna i frågeavsnittet (beslut: [2026-12-10-urval-politik-kultur-krigare-godkanda](../../beslut/2026-12-10-urval-politik-kultur-krigare-godkanda.md)). Ursprungligen FÖRSLAG för DasKrokodils godkännande. Inget är skrivet i `data/`, och appen läser inte filen. Gjord av Claude Code 2026-12-10. Paketet omfattar #477 (bildkonst), #104 (litteratur), #102 (musik), #106 (filosofi), #459 (scenkonst och film) och #475 (spel).

**Läge 2026-12-19:** batch 1 av bildkonst är byggd i #2652 (K1–K6, K8, K9, K11, K13, K14, K15), se [beslutet](../../beslut/2026-12-19-bildkonst-batch-1-2652.md). Batcherna för litteratur, musik, filosofi, scenkonst och film och spel är redan byggda i sina egna issues.

## Kortfattat

- **Ordningen** är den du sa ja till 2026-12-01: konst, litteratur, musik, filosofi, scenkonst, sist film och spel. Den här filen innehåller den **gemensamma regeln** (kvot per världsdel, kategori, källor) och den **första listan: bildkonst, 15 kandidater**, alla med en öppnad källa. Listorna för de andra delarna görs i samma format när du har godkänt regeln, en del i taget.
- **Kategori `kultur`** för alla delar. Ingen ny kategori och ingen underkategori föreslås.
- **Repot har redan 405 kulturhändelser, och 207 av dem (51 %) ligger i Europa.** Därför föreslår jag en kvot per batch som ger högst en tredjedel Europa.
- **Inga koordinater och inga Wikidata-id.** Wikipedia svarade 429 på några sidor, och jag försökte inte om dem mer än en gång. Wikidata användes inte i den här omgången.
- Fyra frågor till dig står sist, med rekommendation.

## Underlag: kulturhändelser i repot i dag

Räknat ur `data/events.json` 2026-12-10, kategori `kultur`, världsdel med `region()` ur `tools/tackningsrapport.py`.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Summa |
|---|---:|---:|---:|---:|---:|---:|
| Före 500 | 45 | 25 | 27 | 15 | 10 | 122 |
| 500–1499 | 36 | 15 | 7 | 6 | 4 | 68 |
| 1500–1799 | 36 | 9 | 6 | 7 | 1 | 59 |
| 1800– | 90 | 26 | 13 | 20 | 7 | 156 |
| **Alla** | **207** | **75** | **53** | **48** | **22** | **405** |

Slagsidan är störst efter 1500. Där finns också de flesta kulturpersoner (`person-…`), som är en egen serie (#161) och inte räknas in i paketet.

## Gemensam regel för alla sex delar (förslag)

1. **Kvot per batch om 15:** högst 5 från Europa, minst 3 från Asien, minst 3 från Afrika, minst 2 från Amerika och minst 1 från Oceanien. Går en kvot inte att fylla med en öppnad källa, står det öppet i listan och platsen lämnas tom. Den fylls inte med Europa.
2. **Kvot per period inom delen:** minst en tredjedel före 1500, så att delen inte blir bara modern tid.
3. **Ingen dubblett:** varje kandidat jämförs med `data/events.json`. Finns en nära händelse (till exempel ett byggnadsverk eller en person), står det i kolumnen "Finns nära".
4. **Källor:** en öppnad källa per rad i listan; i bygget en andra källa (Wikidata i batch om 50, eller museets egen sida). Högst `source-checked` tills en andra källa stämmer.
5. **Bilder:** gamla verk med riktig bild från Commons, licens kontrollerad per fil. Moderna verk som är skyddade får bara länk (#477). Inga skärmbilder ur film eller spel (#459, #475).
6. **Musik:** inga ljudklipp förrän licensbeslutet i #2626 är fattat.
7. **Filosofi (#106):** läggs i `kultur`, inte i en ny kategori, om du inte säger något annat (fråga 3).

## Bildkonst (#477): 15 kandidater

Årsräkningen är astronomisk. "Vad källan säger" är min egen korta sammanfattning, ingen text är kopierad. De ursprungliga källorna för K1–K13 är engelska Wikipedia, öppnade 2026-12-10. Museikällorna för K7, K10, K14 och K15 öppnades 2026-12-15 (#3706).

| Nr | B1 | Kandidat | År (astr.) | Plats enligt källan | Världsdel | Form | Vad källan säger | Källa | Finns nära | Osäkerhet |
|---:|:--:|---|---|---|---|---|---|---|---|---|
| K1 | B1 | Wang Xizhis förord vid Orkidépaviljongen | 353 | Lanting, Kuaiji (Shaoxing) | Asien | Kalligrafi | Skrevs på plats vid en vårfest 353 där 42 lärda samlades; förordet till dikterna anses vara Wang Xizhis. Originalet är förlorat; kopior finns. | [Lantingji Xu](https://en.wikipedia.org/wiki/Lantingji_Xu) | – | Det är kopiorna som finns kvar; "anses vara" ska stå kvar. |
| K2 | B1 | Väggmålningarna i Ajantagrottorna | cirka 460–480 | Ajanta, Maharashtra | Asien | Måleri, skulptur | 30 buddhistiska grottor från 100-talet f.Kr. till omkring 480; grottorna 1, 2, 16 och 17 har den största bevarade samlingen av indiskt väggmåleri från antiken. | [Ajanta Caves](https://en.wikipedia.org/wiki/Ajanta_Caves) | `ajantagrottorna-1819` (en britt kommer dit, kategori upptäckter) | **Källorna skiljer sig om den andra fasen:** 400–650 enligt äldre framställningar, 460–480 enligt senare forskning. |
| K3 | B1 | Väggmålningarna i Bonampak | cirka 790 | Bonampak, Chiapas | Amerika | Måleri | Mayaplats känd för väggmålningarna i Struktur 1, bland de bäst bevarade mayamålningarna; omkring 790 lät Yaxchilans kung göra målningarna till minne av en installation av en härskare. | [Bonampak](https://en.wikipedia.org/wiki/Bonampak) | – | "Omkring 790" är sidans egen uppgift. |
| K4 | B1 | Jingdezhen blir porslinsstad | cirka 1004 | Jingdezhen, Jiangxi | Asien | Keramik | Blev ett stort ugnscentrum omkring 1004 och var Kinas största porslinscentrum på 1300-talet; den kejserliga ugnen inrättades 1369. | [Jingdezhen porcelain](https://en.wikipedia.org/wiki/Jingdezhen_porcelain) | – | Två möjliga år (cirka 1004 och 1369). Förslag: 1004 med 1369 i texten. |
| K5 | B1 | Bayeuxtapeten | 1066–cirka 1100 | Gjord i England (troligen); visas i Bayeux | Europa | Textil | Broderi, nästan 70 m långt, om vägen fram till slaget vid Hastings 1066. Troligen gjord i England decennierna efter; första skriftliga omnämnande 1476. | [Bayeux Tapestry](https://en.wikipedia.org/wiki/Bayeux_Tapestry) | – | Tillverkningsår och plats är inte belagda ("normally thought"). Längden ska kontrolleras mot museet i bygget. |
| K6 | B1 | Beninbronserna | 1300-talet– | Benin City (Edo, Nigeria) | Afrika | Metallgjutning | Tusentals plattor och skulpturer från kungapalatset, gjorda av Edofolkets gjutargille från 1300-talet, de flesta 1400- och 1500-talet; de flesta togs av brittiska trupper 1897. | [Benin Bronzes](https://en.wikipedia.org/wiki/Benin_Bronzes) | `ewuare-oba-i-benin` (1440) | Bara sekel. Plundringen 1897 kan bli en egen händelse; den är politiskt laddad och ska skrivas sakligt. |
| K7 | | Fåglarna av täljsten i Stora Zimbabwe | – | Stora Zimbabwe | Afrika | Skulptur | The Met beskriver åtta fåglar som hittades i ruinerna. Sex kommer från den östra inhägnaden i anläggningen på höjden. | [The Met, Soapstone Birds](https://www.metmuseum.org/it/essays/great-zimbabwe-11th-15th-century) · [Origins Centre](https://artsandculture.google.com/asset/bird-sculpture-from-great-zimbabwe-bird-replica-bantu-language-speakers/CgEfqUZnsujh7w?hl=en) · [Zimbabwe Bird](https://en.wikipedia.org/wiki/Zimbabwe_Bird) | `stora-zimbabwe` (1201) | The Met daterar platsen. Årtalet 1075 står på en post märkt replika. Originalens tillkomst är fortfarande oklar. Reserv. |
| K8 | B1 | Skolan i Aten | 1509–1511 | Apostoliska palatset, Vatikanen | Europa | Måleri | Fresk av Rafael, målad 1509–1511 på uppdrag av påven Julius II, med Platon och Aristoteles i mitten. | [The School of Athens](https://en.wikipedia.org/wiki/The_School_of_Athens) | `sixtinska-kapellets-tak` (1508) | Vilka personer som avbildas är till stor del osäkert, enligt sidan. |
| K9 | B1 | Shah Tahmasps Shahnameh | 1520-talet–cirka 1540 | Tabriz | Asien | Bokmåleri | Kanske det mest illustrerade handskriftsexemplaret av Shahnameh: 759 sidor, 258 miniatyrer från hovverkstaden i Tabriz. Gavs till sultan Selim II 1568; delades upp på 1970-talet. | [Shahnameh of Shah Tahmasp](https://en.wikipedia.org/wiki/Shahnameh_of_Shah_Tahmasp) | – | **Datum omstritt** enligt sidan; de flesta forskare säger att arbetet började på 1520-talet. |
| K10 | | Kentetyg för män ur The Mets samling (1972.56.1) | 1800-talet | Kumasi, Ghana | Afrika | Textil | Museet knyter tyget till asante-akan och anger bomull och silke. Smala tygremsor sys samman till kente. | [The Met, 1972.56.1](https://www.metmuseum.org/art/collection/search/85576) · [Kente cloth](https://en.wikipedia.org/wiki/Kente_cloth) | `asanteriket-grundas` (1701, Kumasi) | Dateringen gäller just detta tyg. Den säger inget om när traditionen i Bonwire började. Reserv. |
| K11 | B1 | Den mexikanska muralismen | 1920-talet | Mexiko | Amerika | Måleri | Statligt finansierade väggmålningar efter revolutionen; från 1920-talet ledda av Rivera, Orozco och Siqueiros; pågick till 1970-talet. | [Mexican muralism](https://en.wikipedia.org/wiki/Mexican_muralism) | `mexikanska-revolutionen` | Verken är upphovsrättsskyddade: bara länk, ingen bild. |
| K12 | | Barkmålning i Arnhemland | – | Arnhemland | Oceanien | Måleri | Aboriginsk konstform på bark, i dag främst i Arnhemland och Top End; målade bark-skydd kända från 1800-talet i sydöstra Australien. | [Bark painting](https://en.wikipedia.org/wiki/Bark_painting) | – | Inget årtal för början. Reserv; K13 ger en daterad händelse. |
| K13 | B1 | Barkpetitionerna från Yirrkala | 1963 | Yirrkala, Arnhemland; lämnades i parlamentet i Canberra | Oceanien | Måleri (politisk konst) | Yolngufolkets ledare gjorde fyra petitioner på bark; två lämnades till parlamentet i augusti 1963 mot gruvrättigheter på Govehalvön. Ledde till en utredning; domstolen gick emot dem 1971. | [Yirrkala bark petitions](https://en.wikipedia.org/wiki/Yirrkala_bark_petitions) | – | Inga; ska skrivas i samråd med hur repot redan skriver om aboriginsk konst (`papunya-tula-malarrorelsen`). |
| K14 | | Flodhästen från Meir | cirka −1960 till −1877 | Meir, Egypten (fyndplats) | Afrika | Skulptur | En flodhäst i fajans hittades tillsammans med en annan i ett schakt vid Senbi II:s grav. | [The Met, 17.9.1](https://www.metmuseum.org/art/collection/search/544227) | – | Museet anger cirka 1961–1878 f.Kr. Tillverkningsorten är inte fastställd här. |
| K15 | | Fǝre Ṣǝyons triptyk med Maria och Jesusbarnet | mitten till slutet av 1400-talet | Etiopien | Afrika | Måleri | På träpanelernas mittbild omges Maria och barnet av ärkeänglar och helgon. På sidopanelerna syns bland annat apostlar och profeter. | [The Walters Art Museum, IESMus4186](https://journal.thewalters.org/volume/78/note/ethiopian-icon-paintings/) | – | Studien anger Etiopien. Addis Abeba är samlingens ort. Tillverkningsort behöver beläggas före exakt kartplacering. |

**B1 (10)** omfattar fortfarande K1, K2, K3, K4, K5, K6, K8, K9, K11 och K13. Fördelningen är Asien 4, Europa 2, Amerika 2, Afrika 1 och Oceanien 1.

**Förslag inför bygget (#3706)** är att lägga till K14 och K15. Med K6 ger det tre daterade afrikanska kandidater av tolv. K10 är ett daterat alternativ om K15 saknar tillräckligt platsunderlag. K7 står kvar som reserv. Jag har jämfört verken med `data/events.json` och inte hittat någon egen händelse om dem.

## Ordning och storlek för resten av paketet (förslag)

| Steg | Del | Issue | Batch | Att tänka på |
|---:|---|---|---|---|
| 1 | Bildkonst | #477 | 10–15 (ovan) | K14 och K15 föreslås för Afrikakvoten. |
| 2 | Litteratur | #104 | 15 | Många författare finns redan som personer; ta verk, inte personer. |
| 3 | Musik | #102 | 15 | Inga ljud före #2626. Opera hör till scenkonst (#459). |
| 4 | Filosofi | #106 | 15 | Kategori `kultur` (fråga 3). `hatata-1668` och `zenon-fran-kition` finns redan. |
| 5 | Scenkonst | #459 | 15 | Teater, opera, dans. `kabuki-borjar-1603` finns redan. |
| 6 | Film och spel | #459, #475 | 15 | Inga skärmbilder och inga logotyper; bara fria bilder av föremål. |

## Begränsningar

- **Källkontroll inför bygge.** Museiposterna gäller urvalet. En andra källa för varje verks datering återstår.
- **429 och 404:** Mogao Caves och Olmec colossal heads gav 429; Te Hau ki Tūranga gav 429 och sedan 404 (sidan har troligen ett annat namn). Inga fler försök.
- **Världsdel** är min indelning av platsen som källan anger.
- **Tabellen över kulturhändelser** räknar alla med kategorin `kultur`, också personer och språkhändelser. Den visar slagsidan, inte hur mycket konst som finns.

## Frågor till DasKrokodil

1. **Kvoten per batch om 15 (högst 5 Europa, minst 3 Asien, 3 Afrika, 2 Amerika, 1 Oceanien) för alla sex delar?** *Rekommendation:* ja. Repot har 51 % Europa i kultur i dag, så nya batchar bör dra åt andra hållet.
2. **Bildkonst batch 1 med de 10 B1-posterna nu, eller vänta tills Afrikakvoten är fylld?** *Rekommendation:* vänta med bygget tills minst två afrikanska kandidater till har daterade källor. Annars blir första batchen skev åt Asien.
3. **Filosofi i `kultur`?** *Rekommendation:* ja, `kultur`, så att ingen ny kategori behövs (#106 kräver annars ditt ok).
4. **Plundringen av Beninbronserna 1897 som egen händelse?** *Rekommendation:* ja, men i ett senare steg och sakligt, med källa per uppgift. Den hör ihop med återlämningarna, som är pågående och då ska följa mönstret med kontrolldatum.
