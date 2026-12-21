# Designalternativ "Tidskriften": globen som omslagsbild

> Kopierad 2026-12-20 från designerns arbetsmapp. Filnamnen på skärmbilder syftar på designerns egna bilder, som inte finns i repot; ett urval ligger på grenen `skarmbilder` under `designalternativ-2026-12-20/` (se [jämförelsen](../2026-12-20-designalternativ.md)).

Gren: `prototyp/design-tidskriften` (pushad, ingen pull request, inga issues). Kortnamn `tidskriften`, port 8401.
Skärmbilder: `bilder/tidskriften/` (22 WebP, alla under 130 kB).

## 1. Riktningen i en mening

**Historia-globen blir ett uppslag i en snygg vetenskapstidning: globen är omslagsbilden, Visste du? är huvudartikeln med stora bilder och en faktaruta där siffran ("cirka 1 år isär") sticker ut, och varje händelse öppnas som ett kort reportage med bilden först.**

### Designberättelsen

Känslan ska vara den när man bläddrar i en bra populärvetenskaplig tidskrift: man ser en stor bild, läser en rubrik som väcker en fråga och fastnar på en faktaruta med en enda stor siffra. Det man fastnar på är det oväntade. Det är precis vad Historia-globen redan har i sina Visste du?-kort. Där syns det oväntade inte, eftersom allt har samma storlek: pillerknappar, mono-text och pergament.

Förebilder (beskrivna, inte kopierade):
- **Tidskriftens omslag:** ett nummer med en stor bild, namnplåt med spärrad versal, ett stort tal som "nummer" och lite text. Här är årtalet "numret" och globen bilden.
- **Tidskriftens faktaruta:** en tonad ruta med en färgad linje överst, en stor siffra och två eller tre rader som förklarar siffran.
- **Reportageuppslaget:** först bilden i full bredd med bildtext, sedan en liten versal överrubrik (plats och kategori), en stor rubrik och en ingress i större stil än brödtexten.
- **Innehållsförteckningen:** menyn som en lista med stora, luftiga rader och små röda avdelningsrubriker i stället för pillerknappar i ramar.

Varför det passar populärvetenskap: tidskriften är ett format som vuxna och elever redan kan läsa. Hierarkin säger vad som är viktigast (bild, rubrik, siffra) och vad som är detalj (källor, metadata). Sidan slutar se ut som ett verktyg med tjugo knappar och börjar se ut som något man läser.

Observatoriet finns kvar som omslagets natt: det mörkblå rummet, det ljusa landet på blått hav och mässingen i tidslinjen. Det som ändras är allt som ligger ovanpå globen.

## 2. Designsystemet

Allt ligger i en enda ny fil, `css/tidskriften.css`, som läses in efter `css/style.css`. Alla färger är CSS-variabler i `:root`.

### Typsnitt (alla fria)

| Roll | Typsnitt | Licens | Används till |
|---|---|---|---|
| Rubriker, årtal, stora siffror | **Fraunces** (variabelt, optisk storlek 9–144) | SIL Open Font License 1.1 | Årtalet på omslaget, rubriker, faktarutans siffra, menyraderna på mobil |
| Brödtext, överrubriker | **Instrument Sans** (som i dag, nu också vikt 700) | SIL Open Font License 1.1 | Ingress, brödtext, spärrade versala överrubriker |
| Årtal i listor, tidslinjen | **IBM Plex Mono** (som i dag, nu också 600) | SIL Open Font License 1.1 | Årtalen i faktarutan, tidslinjens skala |

Fraunces ersätter IM Fell English. IM Fell är vackert men går inte att läsa i stora rubriker på flera rader, och siffrorna är ojämna. Fraunces har samma "gamla boktryck"-känsla men är byggt för stora rubriker och har raka, tydliga siffror. IM Fell English laddas fortfarande (den används på några ställen jag inte rört).

### Färger med kontrast (WCAG)

```
--tk-night:         #0a1018   omslagets botten
--tk-night-2:       #121b26   mörka ytor (menyer på dator)
--tk-on-night:      #f4eee2   text på mörkt            16,5:1 mot --tk-night
--tk-on-night-dim:  #b5ab98   sekundär text på mörkt    8,4:1 mot --tk-night
--tk-paper:         #f7f2e8   tidningspapper (korten)
--tk-paper-2:       #ede5d4   faktarutans tonade botten
--tk-ink:           #16130e   text på papper           16,6:1 mot --tk-paper
--tk-ink-2:         #574c3f   bildtext, metadata         7,5:1 mot --tk-paper, 6,7:1 mot --tk-paper-2
--tk-red:           #b3361c   överrubriker, siffror      5,4:1 mot --tk-paper, 4,8:1 mot --tk-paper-2; vit text på röd knapp 6,1:1
--tk-red-light:     #ff8a63   samma accent på mörkt      8,2:1 mot --tk-night; mörk text på den 8,2:1
--tk-brass:         #d6b06a   mässingen (tidslinjen)     9,3:1 mot --tk-night
```

Märket "Förslag till enklare text" är mörk text på gult (#f1d27a), 12,6:1. Allt klarar AA (4,5:1). Det mesta klarar AAA.

Den nya accenten är **tegelröd/korall** i stället för mässing. En tidskrift har en färg som pekar ut det viktiga: överrubriken, siffran, den valda raden och knappen Spela. Mässingen finns kvar i tidslinjen och reglagen, men den är inte längre färgen för allt.

### Typskala (steg på cirka 1,25)

```
Överrubrik (versal, spärrad):  12 px / 700   "VISSTE DU?", "KAIRO, EGYPTEN · RELIGION"
Metadata:                      13 px
Brödtext:                      16 px / 1,6
Ingress:                       17–19 px
Rubrik i kort:                 24–30 px Fraunces 600
Faktarutans siffra:            36–44 px Fraunces 600, röd
Årtalet på omslaget:           64–112 px Fraunces 300 (mobil 56 px)
```

Löpande text är minst 14 px, och 12 px används bara till korta versala överrubriker. Det följer beslut 5 i designgranskningen (#4206).

### Ytor och kort

- **Papper i stället för pergament och mörkt glas.** Visste du?, faktarutan, Samtidigt-listan, turkortet, Lager och mobilmenyn är alla samma ljusa papper med mörk text. Förut fanns det fyra korttyper (pergament, mörkt glas, velängram med dubbel guldram och tidsålderns ramar). Nu finns en.
- **Nästan raka hörn** (4 px, 2 px på knappar) i stället för runda piller. Så ser tryck ut.
- **Bilden går ut i kanten** av kortet (utfallande), med bildtext under.
- **Faktarutan** har en tonad botten och en 3 px röd linje överst.
- **Djup skugga** under korten (de ligger som ett papper ovanpå omslaget).

### Ikoner

Inga nya ikoner. De befintliga (språkglob, kategorisymboler, pilar) behålls. Kategorisymbolen bredvid rubriken i faktarutan döljs, eftersom kategorin redan står i överrubriken. Markörerna på globen är orörda.

### Rörelse

- Menyraderna på dator får en röd understrykning som växer in från vänster på 0,2 s när man hovrar eller öppnar.
- Inget annat nytt rör sig. Med Lugn rörelse (`prefers-reduced-motion`) står understrykningen still. Kortens befintliga intoning och Lugn rörelse är oförändrade.

### Bilder

Bilderna kommer från händelsernas eget `image`-fält, som i dag. De blir mycket större: Visste du?-kortets tre bilder är 112–180 px höga (förut 52–132), och faktarutans bild ligger överst i full bredd i formatet 16:10. På mobil syns bilden också i halvt läge (förut bara i helt läge). Märket ILLUSTRATION och "Om bilden och källan" står kvar.

## 3. Skärmbilder före och efter

Alla i `bilder/tidskriften/`. Dator är 1280 × 800, mobil 400 × 860, projektor 1920 × 1080.

| # | Vy | Före | Efter |
|---|---|---|---|
| 1 | Startbilden, dator | `01-start-d-fore.webp` | `01-start-d-efter.webp` |
| 2 | Startbilden, mobil | `02-start-m-fore.webp` | `02-start-m-efter.webp` |
| 3 | Detaljvyn (Mansa Musa i Kairo), dator | `03-detail-d-fore.webp` | `03-detail-d-efter.webp` |
| 4 | Detaljvyn, mobil (helt ark) | `04-detail-m-fore.webp` | `04-detail-m-efter.webp` |
| 5 | Samtidigt i världen, dator | `05-samtidigt-d-fore.webp` | `05-samtidigt-d-efter.webp` |
| 6 | Samtidigt i världen, mobil | `06-samtidigt-m-fore.webp` | `06-samtidigt-m-efter.webp` |
| 7 | Menyn Lager, dator | `07-menu-d-fore.webp` | `07-menu-d-efter.webp` |
| 8 | Meny, mobil | `08-menu-m-fore.webp` | `08-menu-m-efter.webp` |
| 9 | Tur (Vikingatiden, steg 1), dator | `09-tour-d-fore.webp` | `09-tour-d-efter.webp` |
| 10 | Tur, mobil | `10-tour-m-fore.webp` | `10-tour-m-efter.webp` |
| 11 | Startbilden, projektor 1920 | `11-start-p-fore.webp` | `11-start-p-efter.webp` |

Det bästa att titta på först är **11 efter** (projektorn): där syns hela uppslaget med bilder, rubrik, ingress och faktaruta bredvid globen.

## 4. Enklare, snyggare och roligare

### Det som togs bort
- **Ramarna runt knappgrupperna** med de ingraverade etiketterna (VY, STIL, UTFORSKA). Knapparna är nu en rad textlänkar som i ett tidningshuvud, med en tunn linje mellan grupperna.
- **Pillerformen** på alla knappar överst (på dator).
- **Dagens citat** på omslaget. Det är redan beslutat att flytta det (beslut 6, #4207). Det finns kvar under Mer.
- **Bjud på en kaffe** överst. Det är redan beslutat att flytta den till Mer (beslut 9, #4210).
- **Stegknapparna ±10 och ±100.** Kvar är −1, Spela, +1 och hastigheten. Man drar i stället, eller trycker på årtalet för Hoppa till ett år.
- **Tidsålderns olika ramar** i faktarutan (velängram med anfang, papyrus och så vidare) blir ett enda reportageformat.
- **Etiketten "Nära i tid: cirka 1 år isär"** i den lilla mono-raden. Den flyttas in i faktarutan som en stor siffra.
- **Händelsepillren** under Visste du?-texten. De ersätts av faktarutans rader, som är samma knappar men med årtal.

### Det som blev större
- **Årtalet:** från 44–76 px till 64–112 px, i ett tunt typsnitt. Det är omslagets "nummer".
- **Visste du?-texten:** från 19 px till 22–24 px. Med rubrikförslag blir rubriken 25–28 px och texten en ingress på 16–17 px.
- **Bilderna** i Visste du? och i faktarutan (se Bilder ovan).
- **Faktarutans rubrik:** från cirka 19 px till 30 px.
- **Menyraderna på mobil:** 19 px Fraunces i stället för 12,5 px i piller.

### Det som blev roligt, och varför
- **Siffran som sticker ut.** "cirka 1 år isär" i stor röd stil är det första ögat fastnar på, och det är just samtidigheten, sidans poäng. Under den står händelserna i tidsordning med sina årtal: 1324 Mansa Musa i Kairo, 14 juni 1325 Ibn Battuta ger sig av, cirka 1325–1521 Tenochtitlan. Siffran räknas fram ur händelsernas årtal med samma regel som i dag (`funfactTiming` och `roundGap` i `js/samtidighet.js`), och "cirka" står när ett årtal är ungefärligt. Inget nytt påstående läggs till.
- **Löpsedeln på mobilen.** I det stängda arket står nu "VISSTE DU? 4 · cirka 1 år isär". Förut stod bara "VISSTE DU? 4". Det är en krok som gör att man vill dra upp kortet.
- **Rubriker som väcker en fråga** ("Mammutarna levde när pyramiden byggdes") i stället för en etikett. Bara fyra exempel, tydligt märkta (se nästa avsnitt).
- **Reportaget:** att öppna en händelse känns som att vända blad till en artikel: först bilden, sedan var och vad, sedan rubriken, året i en svart etikett och en ingress.

## 5. Textexemplen (fyra rubriker)

Alla visas bara på svenska, bara på Visste du?-kortet, och har ett gult märke i prototypen: **"Förslag till enklare text, ska källkontrolleras"**. Originaltexten står kvar oförändrad under rubriken som ingress. Rubrikerna lägger inte till något som inte redan står i kortets text eller i händelsernas `summary`, men de förenklar, och därför måste de källkontrolleras.

| Visste du?-kort (id) | Föreslagen rubrik | Originaltext (oförändrad, visas under) | Var rubrikens uppgifter står | Källor (id i `data/sources.json`) |
|---|---|---|---|---|
| `musa-battuta-tenochtitlan` | **Två pilgrimer mot Mecka och en ny stad på en ö** | "1324 når Mansa Musa Kairo på väg till Mecka. 1325 ger sig Ibn Battuta av från Tanger åt samma håll. Samma år grundas Tenochtitlan." | "pilgrimsfärd till Mecka" (`mansa-musa-kairo`), "för att pilgrimsvandra till Mecka" (`ibn-battuta-resa`), "grundas 1325 på en ö i Texcocosjön" (`tenochtitlan`) | `wp-mansa-musa`, `wp-cairo`, `whe-mansa-musa`, `wp-ibn-battuta`, `wp-tangier`, `whe-ibn-battuta`, `wp-tenochtitlan`, `wikidata` |
| `mammut-pyramid` | **Mammutarna levde när pyramiden byggdes** | "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön. De försvinner först runt 2000 f.Kr." | Kortets text | `wp-wrangel`, `pmc-pecnerova-2017`, `wp-great-pyramid`, `wikidata` |
| `kleopatra-manen` | **Kleopatra levde närmare månlandningen än pyramiden** | "Kleopatra levde närmare månlandningen 1969 än byggandet av Cheopspyramiden. Det skiljer omkring 2 000 år till Apollo 11, men ungefär 2 500 år tillbaka till pyramiden." | Kortets text | `wp-cleopatra`, `wikidata`, `wp-great-pyramid`, `nasa-apollo11-sp4029`, `wp-apollo-11` |
| `oxford-tenochtitlan` | **Oxford var redan gammalt när Tenochtitlan grundades** | "När Tenochtitlan grundas 1325 har det redan undervisats i Oxford i minst 229 år." | Kortets text (229 = 1325 − 1096) | `wp-oxford`, `wikidata`, `wp-tenochtitlan` |

Att kontrollera särskilt:
- **Mammutarna:** rubriken säger "mammutarna", men det gäller bara de sista ullhårsmammutarna på Wrangelön. En historiker bör avgöra om det är en godtagbar förenkling eller om det ska stå "De sista mammutarna levde …".
- **Oxford:** "redan gammalt" är en värdering. "Minst 229 år" är fakta, men det gäller undervisningen och inte universitetets grundande (det är okänt enligt händelsens text).

I en riktig version ska rubriken ligga i datan (ett nytt fält, till exempel `headline` i `data/funfacts.json`) och översättas. I prototypen ligger de fyra i en liten lista i `js/ui/funfact.js`, och det bryter mot "data skild från kod". Det är bara för att visa idén.

## 6. Vad som ändras i koden och vad det kostar

Prototypen (en commit på grenen):

| Fil | Ändring |
|---|---|
| `css/tidskriften.css` (ny, cirka 330 rader) | Hela utseendet: variabler, typsnitt, tidningshuvud, kort, faktaruta, reportage, menyer, tur, tidslinje och mobil. Skriver bara över `style.css`, ofta med `!important`. Det duger för en prototyp men inte för ett riktigt bygge. |
| `index.html` | Fraunces läggs till i Google Fonts-länken, och `css/tidskriften.css` läses in. |
| `js/ui/funfact.js` | `figureHtml()`: faktarutan med siffran och händelseraderna. Överrubriken blir bara "Visste du?". Fyra rubrikförslag. |
| `data/ui/{sv,en,de,es,fr}.json` | Fem nya texter till faktarutan ("Samma tid", "pågick samtidigt", "cirka", "år", "isär") på alla fem språk. |

Faktarutans ordning (bild först, sedan överrubrik, rubrik och år) görs i prototypen helt i CSS med `order`. I ett riktigt bygge ska ordningen ändras i `js/ui/panel.js` (`showDetail`), så att skärmläsare och tabbordning följer samma ordning som ögat.

### Uppskattning för ett riktigt bygge

| Del | Storlek |
|---|---|
| Faktarutan med siffran i Visste du? (`figureHtml`, fem texter, ett nodtest av siffran) | Liten |
| Nya variabler och Fraunces, tidningshuvudet och textlänkarna på dator | Medel (många webbläsartester kontrollerar knapparnas plats och storlek) |
| Papper som gemensam korttyp (Visste du?, faktarutan, Samtidigt, tur, Lager) och borttagna tidsåldersramar | Medel till stor (berör #4210, "gemensam panelmall") |
| Reportaget med bilden först i `panel.js`, och mobilarkets halva läge med bild | Medel |
| Rubriker som datafält (`headline`), översättning och källkontroll | Medel, mest innehåll, och kräver beslut om datamodellen |
| Ta bort ±10 och ±100 | Liten, men kräver beslut |

### Det som kan göras först (1–2 pull requests)

1. **Faktarutan med siffran** i Visste du?-kortet. Den är liten, ändrar ingen data och passar ihop med det redan beslutade **dubbelspåret (#4222)**: dubbelspåret visar samtidigheten som bild, och siffran säger den som tal. Det här är det enskilt starkaste greppet.
2. **Typografin och tidningshuvudet:** Fraunces för årtal och rubriker, textlänkar i stället för piller överst på dator och papper i Visste du? och faktarutan. Kan prövas som det redan beslutade provet av årtalets siffror (#4211) och ihop med panelmallen (#4210).

## 7. Risker och vad man förlorar

- **Stilen byts.** CLAUDE.md säger: "Rikard gillar stilen. Behåll den": IM Fell English, pergament på djupblått och mässing som accent. Tidskriften behåller natten och globen, men byter rubriktypsnitt (Fraunces), byter accent (tegelröd i stället för mässing) och byter pergamentet mot papper. **Det är den största krocken.** En mildare variant är att behålla mässingen som accent och bara ta typografin, bildstorlekarna och faktarutan.
- **Tidsålderns ramar försvinner** (#129, "Kortets ram följer händelsens tidsålder"). Det var ett roligt och genomarbetat drag. Man förlorar variationen mellan stenålder, Egypten, medeltid och rymdålder. Tidskriften väljer en lugn och enhetlig form i stället.
- **±10 och ±100 försvinner.** Lärare som klickar sig fram hundra år i taget får dra eller använda Hoppa till ett år. Piltangenterna fungerar som förut. Det kan bryta webbläsartester som trycker på knapparna.
- **"Nära i tid"** (definitionen av samtidigt, #1311) står inte längre som ord. Bara siffran och "isär" står kvar. Ordet kan behövas för att förklara skillnaden mot "Samtidigt".
- **Mer text i Visste du? på dator.** Med rubrik, ingress och faktaruta blir kortet högre, och på 1280 × 800 behöver man rulla i kortet för att se hela faktarutan. På projektor (1920) får allt plats.
- **Mobilen:** det stängda arket är högre (siffran tar en rad). Globen får cirka 30 px mindre.
- **Ett fel i globen som jag inte har rett ut:** på mobil, med faktarutan i *halvt* läge, ritades en mörk rektangel mitt på globen i den automatiska webbläsaren (bara med min CSS, inte på main). Jag följde felet till samspelet mellan faktarutans nya layout och globens lyft (`setViewLift` i `js/main.js`), men hittade inte orsaken. Därför är mobilbilden av faktarutan tagen i helt läge. Felet måste redas ut innan något av det här byggs på riktigt.
- **Skärmläsare:** rubrikförslaget, märket och ingressen läses upp som en text när kortet byts. Faktarutans ordning är bara gjord i CSS.

Beslut som det krockar med eller berör:

| Beslut | Hur |
|---|---|
| CLAUDE.md, Utseende (typsnitt, mässing, pergament) | Krockar: nytt rubriktypsnitt, ny accent och papper i stället för pergament |
| #129 Ramar efter tidsålder i faktarutan | Krockar: ramarna ersätts av ett format |
| Designgranskningen, beslut 10 (#4211): årtalets siffror "prövas bara" | Prototypen är ett sådant prov (Fraunces i stället för IM Fell) |
| Stora grepp, beslut 4: årtal i Instrument Sans på duken, "Nej nu" | Ingen krock: årtalet är Fraunces, inte Instrument Sans |
| Designgranskningen, beslut 6 (#4207) citatet ut ur årtalsrutan, och beslut 9 (#4210) kaffeknappen till Mer | Följs (citatet och kaffet är borta från omslaget) |
| Designgranskningen, beslut 5 (#4206) minst 14 px löpande | Följs (12 px bara för korta versala överrubriker) |
| Startvyn 2026-12-10 (#2559): Visste du? öppet, år 1325, ingen välkomstruta | Följs: samma start, kortet öppet och raden "Jämför händelser som pågick samtidigt." kvar |
| Designgranskningen, beslut 2: Händelser av från start | Följs: inget ändrat |
| Stora grepp, beslut 1 (#4222) dubbelspåret | Passar ihop: faktarutan kan bli dubbelspårets textdel |
| Arkitekturen (inget byggsteg, data i `data/`) | Följs, utom de fyra rubrikerna i JS, som bara är exempel |

### Inte omgjort

Platt karta, regionvyn, Hjälp, Om källorna, Om projektet, Inställningar, För lärare, quiz, lektionsbandet, Jämför, fokusläget för krig, liggande telefon och menyerna Teman, Sök och följ och Turer har bara fått den mörka menyfärgen och raka hörn, inte nytt innehåll. Samtidigt-listan har bara fått nya färger och ny typografi, inte en ny form.

## 8. Så kör ägaren prototypen

Gren: `prototyp/design-tidskriften`

1. Hämta grenen:
   ```
   git fetch origin
   git switch prototyp/design-tidskriften
   ```
2. Starta sidan:
   ```
   python3 -m http.server 8000
   ```
3. Öppna adresserna nedan, gärna både i full bredd och i mobilläget i webbläsarens utvecklarverktyg (400 px). Tryck på en bild i Visste du? för att se reportaget och på Lager och Meny för innehållssidan:
   ```
   http://localhost:8000/
   http://localhost:8000/#t=vikingatiden-och-varlden
   ```

Rubrikförslagen syns när man bläddrar med Nästa i Visste du?-kortet år 1325 (Pilgrimerna) eller går till cirka 2600 f.Kr. (Mammutarna).
