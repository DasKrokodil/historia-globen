# Bilder för #4322: riktiga bilder i stället för illustrationerna (K7)

Underlag till #4322, del av uppföljningen av [faktabalansgranskningen 2026-12-21](rapport.md) (fynd K7 i [antropolog.md](antropolog.md)). Skrivet 2026-12-21.

## Läget

- Wikimedia (commons.wikimedia.org, upload.wikimedia.org, api.wikimedia.org och www.wikidata.org) svarade **429** från molnsessionen 2026-12-21, också efter en minuts paus. Enligt [bilder-riktiga.md](../../bilder-riktiga.md) (punkt 5 och 5b) och [beslutet 2026-12-09](../../beslut/2026-12-09-hamta-hemifran-som-arbetssatt.md) försöker vi inte om i molnet. Bildfilerna hämtas hemifrån.
- Metadata och licensmallar (`extmetadata` och `action=raw`) gick att läsa via ett annat verktyg. Licens, upphovsperson, datum och filsidans beskrivning nedan kommer därifrån. **Själva bilden har ingen sett ännu.** Motivet ska kontrolleras med ögonen när filerna finns i grenen `inkommande/issue-4322`. Håller huvudvalet inte, tas reserven.
- `data/handelser/` är inte ändrad i den här omgången. Fältet `image` byts när bilderna är inlästa (se "Vad som återstår").

## Kommando till DasKrokodil

Kör från projektmappen på din dator (efter `git switch main && git pull`, när den här grenen är ihopslagen; annars `git switch claude/issue-4322-bilder` först):

```bash
python3 tools/hamta_lokalt.py --namn issue-4322 --lista data/utkast/bildbatch/4322-lista.txt --fil "File:First European map of Tenochtitlan.jpg" --fil "File:Templo Mayor 2007.JPG" --fil "File:MachuPicchuPeru.jpg" --fil "File:Pali Lookout.jpg" --push
```

Det blir 8 filer i 960 px. Skriv sedan till Claude Code: "Grenen `inkommande/issue-4322` finns".

## Beslut per händelse

### `tenochtitlan` (1325, Mexikodalen)

Nuvarande bild: AI-illustration "i stil med aztekisk bildhandskrift", men den visar ett europeiskt panorama med påhittade gestalter i fjäderskrudar (K7). Byts.

| | Fil | Licens | Upphov | Vad filsidan säger |
|---|---|---|---|---|
| **Val** | [Ruinas del Templo Mayor - Centro Histórico de Ciudad de México.jpg](https://commons.wikimedia.org/wiki/File:Ruinas_del_Templo_Mayor_-_Centro_Hist%C3%B3rico_de_Ciudad_de_M%C3%A9xico.jpg) | CC BY-SA 4.0 (`{{self|cc-by-sa-4.0}}`) | Juan Carlos Fonseca Mata, eget verk | Templo Mayors ruiner i Mexico Citys historiska centrum, foto 2020-11-14, 5920 × 4381 (nära 4:3) |
| Reserv 1 | [First European map of Tenochtitlan.jpg](https://commons.wikimedia.org/wiki/File:First_European_map_of_Tenochtitlan.jpg) | Public domain (`{{PD-Art|PD-old-70}}`) | Friedrich Peypus, 1524 | Den första europeiska kartan över Tenochtitlan (kategori "Peypus map of Tenochtitlan (1524)"). Filens källa är en auktionssida. |
| Reserv 2 | [Templo Mayor 2007.JPG](https://commons.wikimedia.org/wiki/File:Templo_Mayor_2007.JPG) | CC BY-SA 4.0 | Lobato62, eget verk | Början av rundvandringen i Templo Mayor, 2007. Bara 640 × 480, alltså under 800 px. |

Skäl: ett foto av platsen i dag efterliknar ingen konst och visar själva templet i staden. Nürnbergkartan från 1524 är en samtida källa men en europeisk bild av staden. Den passar som reserv och ska då märkas "Karta tryckt 1524 i Nürnberg". Antropologen föreslog ett blad ur en nahuakodex. Codex Mendozas första sida, som visar grundandet, används redan för `templo-mayor-forsta-templet` (samma år, 1325). Därför väljs den inte här, för att två händelser inte ska få samma bild.

### `machu-picchu` (1450, Anderna)

Nuvarande bild: AI-illustration med inkafolk i fantasifjädrar som betraktar sina egna ruiner, alltså en anakronism (K7). Byts.

| | Fil | Licens | Upphov | Vad filsidan säger |
|---|---|---|---|---|
| **Val** | [Machu Picchu, Peru.jpg](https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Peru.jpg) | CC BY-SA 2.0, granskad av FlickreviewR 2011-03-21 | Pedro Szekely (Flickr) | Machu Picchu tidigt på morgonen med Huayna Picchu i bakgrunden, 2007-08-25, 1600 × 1067 |
| Reserv | [MachuPicchuPeru.jpg](https://commons.wikimedia.org/wiki/File:MachuPicchuPeru.jpg) | CC BY-SA 4.0 | Salkantay Trek, eget verk | Machu Picchu, 2017-11-17, 3000 × 1589. Uppladdaren är en researrangör. |

Valdes bort: `Machu Picchu Panoramic View 3840 px.jpg`, där beskrivningen är reklam för en resebyrå, och `Lascar Machu Picchu (4548080603).jpg`, som redan används för `bingham-vid-machu-picchu`.

### `slaget-vid-nuuanu` (1795, Oʻahu)

Nuvarande bild: AI-illustration i europeisk resegravyrstil där krigare faller utför stupet. Den är våldsam och exotiserande (K7), och antropologen föreslår ett landskapsfoto. Byts.

| | Fil | Licens | Upphov | Vad filsidan säger |
|---|---|---|---|---|
| **Val** | [Nuuanu Pali (1252).JPG](https://commons.wikimedia.org/wiki/File:Nuuanu_Pali_(1252).JPG) | Public domain (`PD-self`) | Jiang (Commons-användare), eget foto | Utsikt från Pali Lookout på Oʻahu, 2005-12-22, 1024 × 768 (4:3). Kategorierna "Nu‘uanu Pali" och "Pali Tunnels" |
| Reserv | [Pali Lookout.jpg](https://commons.wikimedia.org/wiki/File:Pali_Lookout.jpg) | CC BY-SA 3.0 | Panoramique, eget verk | Panorama från Pali Lookout, 2013, 6093 × 1512. Mycket bred, så den måste passas in och blir liten. |

Valdes bort: `Hawaii - Windward Oahu, Nuuanu Pali (NBY 431501).jpg`, ett vykort från 1941 som är "Public domain" med "Unknown author". Ursprunget är oklart, och den visar kusten mer än Pali. Vid ögonkontrollen ska vi se efter om vägtunnlarna (kategorin "Pali Tunnels") tar över bilden.

### `hijra` (622, Medina)

Nuvarande bild: AI-illustration med en karavan av kameler genom öken mot en oas, inom en ram av geometriska ornament.

- **Respekt: godkänd.** Bilden har inga människor alls, ingen gestalt, slöja, siluett eller ljussken. Profeten avbildas alltså inte på något sätt ([referens/bilder.md](../../referens/bilder.md), punkt 4), och prompten i `image.prompt` förbjuder det uttryckligen.
- **Fakta: håller inte.** I oasen syns en byggnad med kupol och minst två minareter. Enligt Wikipedia, [Minaret](https://en.wikipedia.org/wiki/Minaret) (öppnad 2026-12-21), saknade de tidigaste moskéerna minareter. Böneutropet gjordes från dörren eller taket till Muhammeds hus, och de första tornen kom under abbasiderna (artikeln hänvisar till Bloom 1989: inte före 800-talet). Kupolen och minareterna är alltså detaljer som källan inte stöder och som sannolikt är anakronistiska. Det bryter mot punkt 3 ("Lägg inte in detaljer i bilden som inte stöds av händelsens källa"). Antagandet i K7 bekräftas därmed av en sekundärkälla.
- **Beslut:** ersätt med en riktig bild, enligt "riktig bild först".

| | Fil | Licens | Upphov | Vad filsidan säger |
|---|---|---|---|---|
| **Val** | [Quba Mosque.jpg](https://commons.wikimedia.org/wiki/File:Quba_Mosque.jpg) | CC BY-SA 4.0, med mallen för panoramafrihet i Saudiarabien | Tubi719, eget verk | "Mosque of Quba", 2018-09-04, 5312 × 2988 |

Koppling till händelsen: enligt Wikipedia, [Quba Mosque](https://en.wikipedia.org/wiki/Quba_Mosque) (öppnad 2026-12-21), anses moskén vara den första, grundad när Muhammed kom till Quba vid Medina under utvandringen 622. Dagens byggnad är en fullständig ombyggnad 1984–1986. Bildtexten ska därför säga att det är ett nutida foto av en nutida byggnad. Ett foto av en offentlig moské visar inget hemligt eller heligt material och ingen person. Reserv, om bilden inte håller vid ögonkontrollen: ett landskapsfoto från Medina eller vägen mellan Mecka och Medina, som söks först när Commons svarar.

## Fälten som ska ändras i `data/handelser/` (när bilderna är inlästa)

Gäller `tenochtitlan`, `machu-picchu` och `hijra` i `data/handelser/1-1499.json` och `slaget-vid-nuuanu` i `data/handelser/1500-1799.json`. I `image` gäller detta:

- `kind`: `"illustration"` blir `"historisk"`.
- `style`: tas bort (eller sätts enligt `data/styles.json` som `bild_hamta.py` föreslår).
- `prompt`: tas bort, eftersom det inte längre är en illustration.
- `file`: oförändrad, `images/events/<id>.webp` (filen skrivs över av `bild_hamta.py`).
- `source`: ny källpost `commons-bild-<id>` i `data/sources.json` med filsidan, licensen och datumet 2026-12-21.
- `credit` och `license`: se nedan. `caption`: på fem språk, se nedan.

| id | `license` | `credit` (sv) | `caption.sv` |
|---|---|---|---|
| `tenochtitlan` | CC BY-SA 4.0 | Juan Carlos Fonseca Mata, Wikimedia Commons | Nutida foto (2020) av Templo Mayors ruiner i Mexico City, inte från händelsens tid. |
| `machu-picchu` | CC BY-SA 2.0 | Pedro Szekely, Wikimedia Commons | Nutida foto (2007) av Machu Picchu med Huayna Picchu i bakgrunden, inte från händelsens tid. |
| `slaget-vid-nuuanu` | Public domain | Jiang, Wikimedia Commons | Nutida foto (2005) av utsikten från Pali Lookout vid Nuʻuanu Pali på Oʻahu, inte från händelsens tid. |
| `hijra` | CC BY-SA 4.0 | Tubi719, Wikimedia Commons | Nutida foto (2018) av Qubamoskén i Medina, ombyggd 1984–1986, inte från händelsens tid. |

Översättningar av bildtexterna (ändrar inga fakta):

- `tenochtitlan`
  - en: "Present-day photo (2020) of the ruins of the Templo Mayor in Mexico City, not from the time of the event."
  - de: "Heutiges Foto (2020) der Ruinen des Templo Mayor in Mexiko-Stadt, nicht aus der Zeit des Ereignisses."
  - es: "Foto actual (2020) de las ruinas del Templo Mayor en Ciudad de México, no de la época del acontecimiento."
  - fr: "Photo actuelle (2020) des ruines du Templo Mayor à Mexico, et non de l’époque de l’événement."
- `machu-picchu`
  - en: "Present-day photo (2007) of Machu Picchu with Huayna Picchu in the background, not from the time of the event."
  - de: "Heutiges Foto (2007) von Machu Picchu mit dem Huayna Picchu im Hintergrund, nicht aus der Zeit des Ereignisses."
  - es: "Foto actual (2007) de Machu Picchu con el Huayna Picchu al fondo, no de la época del acontecimiento."
  - fr: "Photo actuelle (2007) du Machu Picchu avec le Huayna Picchu en arrière-plan, et non de l’époque de l’événement."
- `slaget-vid-nuuanu`
  - en: "Present-day photo (2005) of the view from the Pali Lookout at Nuʻuanu Pali on Oʻahu, not from the time of the event."
  - de: "Heutiges Foto (2005) der Aussicht vom Pali Lookout am Nuʻuanu Pali auf Oʻahu, nicht aus der Zeit des Ereignisses."
  - es: "Foto actual (2005) de la vista desde el Pali Lookout, en el Nuʻuanu Pali de Oʻahu, no de la época del acontecimiento."
  - fr: "Photo actuelle (2005) de la vue depuis le Pali Lookout, au Nuʻuanu Pali sur Oʻahu, et non de l’époque de l’événement."
- `hijra`
  - en: "Present-day photo (2018) of the Quba Mosque in Medina, rebuilt in 1984–1986, not from the time of the event."
  - de: "Heutiges Foto (2018) der Quba-Moschee in Medina, 1984–1986 neu errichtet, nicht aus der Zeit des Ereignisses."
  - es: "Foto actual (2018) de la mezquita de Quba en Medina, reconstruida en 1984–1986, no de la época del acontecimiento."
  - fr: "Photo actuelle (2018) de la mosquée de Quba à Médine, reconstruite en 1984-1986, et non de l’époque de l’événement."

`credit` på de andra språken följer mönstret "<namn>, Wikimedia Commons" (oförändrat på alla språk).

Om en reserv väljs i stället skrivs bildtexten om efter den filsidan. Nürnbergkartan blir till exempel "Karta över Tenochtitlan, tryckt 1524 i Nürnberg (Friedrich Peypus), inte ritad på plats", med `passa-in`.

## Resultat (inläst 2026-12-22)

Grenen `inkommande/issue-4322` kom från arbetsflödet "Hämta allt kvar" med alla 8 filer (`ok`). `bild_hamta.py --lista … --lokal-mapp inkommande/issue-4322` läste registret utan ändring (referenserna i `index.json` är desamma som i listan). Licensmallarna lästes på filsidorna 2026-12-22 och var oförändrade.

- Alla fyra huvudval håller vid ögonkontrollen och används; ingen reserv behövdes.
- `machu-picchu`: filsidans beskrivning säger bara "Early morning in wonderful Machu Picchu", så bildtexten nämner inte Huayna Picchu.
- `slaget-vid-nuuanu`: vägtunneln syns till höger men tar inte över bilden.
- `hijra`: inga människor i bildens fokus, en förbipasserande syns bakifrån i nederkanten och är inte identifierbar. Filsidan har mallen `{{FoP-Saudi Arabia}}` (frihet för panorama för byggnaden); mallens text gick inte att läsa (429) och bedöms av historikern före release. Ombyggnaden 1984–1986 är kontrollerad i Wikipedia, Quba Mosque (öppnad 2026-12-22).
- Fältet `style` behölls (faktarutans ram följer tidsålder och plats). `prompt` togs bort.

Kvar: granskning i batch före release (`historiker`: licens, motiv, bildtext; språkgranskningen av bildtexten till `hijra` redan nu, eftersom platsen är religiös).
