# Designalternativ: Upptäckarboken

> Kopierad 2026-12-20 från designerns arbetsmapp. Filnamnen på skärmbilder syftar på designerns egna bilder, som inte finns i repot; ett urval ligger på grenen `skarmbilder` under `designalternativ-2026-12-20/` (se [jämförelsen](../2026-12-20-designalternativ.md)).

Gren: `prototyp/design-upptackarboken` (pushad, ingen pull request). Skärmbilder: `bilder/upptackarboken/`.

## 1. Riktningen i en mening

**Historia-globen som en illustrerad upptäckaratlas: en skymningsblå himmel, varma papperskort med tydlig kontur och fyra stora, färgade knappar som säger vad man kan göra härnäst.**

### Designberättelsen

Känslan ska vara som att öppna en expeditionsbok på köksbordet en kväll. Himlen är mörk men varm, en indigoblå skymning med några få stjärnor. Där ligger saker man kan ta i: ett vykort ("Visste du?"), en resväskeetikett med årtalet och en resedagbok för turen. Allt som går att läsa står på papper. Allt som går att trycka på är stort, runt och har en färgad bricka med en enkel ikon.

Förebilderna, beskrivna och inte kopierade:
- **Illustrerade barnatlaser och "lyft på luckan"-böcker:** tjocka konturer, platta färger och kort text i stora bokstäver. Det är tydligt utan att vara barnsligt.
- **Lärappar av hög kvalitet för 9–14-åringar:** fyra till fem huvudval med egna färger, knappar som ser tryckbara ut (en "tjock" skugga under) och korta svar på knapptryck.
- **Museers barnspår:** en lapp som säger "Börja här!", och små överraskningar när man hittar något, men inga poäng eller topplistor.

Varför det passar populärvetenskap: en bra vetenskapstidning för unga gör inte innehållet enklare, den gör **vägen in** enklare. Faktan står kvar ord för ord. Det som ändras är att man direkt ser vad som går att göra (fyra knappar i stället för elva), att texten blir större och rundare och att sidan reagerar lite när man gör något.

## 2. Designsystemet

### Typsnitt (båda SIL Open Font License 1.1, från Google Fonts som i dag)

| Roll | Typsnitt | Varför |
|---|---|---|
| Rubriker, årtal, stora knappar | **Fredoka** 500–700 | Rund och vänlig. Siffrorna är otvetydiga ("1" ser aldrig ut som "I"), vilket löser GD-01. |
| Brödtext, metadata, små etiketter | **Nunito** 400–800 | Rund grotesk som är lättläst för barn. Den ersätter både Instrument Sans och IBM Plex Mono. |
| (Kvar för de gamla ramarna) | IM Fell English | Laddas fortfarande, men används bara där en gammal regel pekar direkt på den. |

### Färgpalett (CSS-variabler i `css/upptackarboken.css`, uträknade kontrastvärden)

| Variabel | Värde | Användning | Kontrast |
|---|---|---|---|
| `--night` | `#1b1740` | himlen | – |
| `--night-2` | `#262057` | mörka knappar | – |
| `--parchment` | `#fff4de` | ljus text på himlen | 15,5:1 mot `--night`, 13,5:1 mot `--night-2` |
| `--parchment-dim` | `#cdc4ec` | dämpad text | 10,2:1 / 8,9:1 |
| `--control-line` | `#8f86d6` | knappramar | 4,6:1 mot `--night-2` (krav 3:1) |
| `--brass` (solgul) | `#ffc845` | huvudaccent, vald knapp | 10,9:1 mot `--night` |
| `--ub-paper` | `#fff6e3` | alla kort | – |
| `--ub-ink` | `#2a1c12` | text på papper, konturer, fokusring | 15,3:1 mot papper |
| `--ub-ink-soft` | `#6a4a2e` | dämpad text på papper | 7,4:1 |
| `--ub-accent` (tegel) | `#b23c17` | länkar och rubriker på papper | 5,5:1 |
| `--brass` i menyerna | `#c2410c` | länkar och etiketter i menyerna | 4,8:1 |
| `--ub-coral` | `#ff8a65` | Samtidigt, stämpeln, tidsmarkören | mörk ikon på: 7,1:1 |
| `--ub-leaf` | `#5ccb8c` | Turer, knappen Nästa | 8,1:1 |
| `--ub-sky` | `#6cc4f0` | Sök och följ | 8,5:1 |
| `--ub-grape` | `#b9a2f5` | Lager | 7,5:1 |

Ramen på vita knappar i menyerna (`#b08a55`) har 3,0:1, precis på gränsen för kontrollramar. Texten bär betydelsen, och knapparna har dessutom vit fyllning mot papperet.

Globen: havet blir klarare atlasblått (`#1d5d84`–`#22668c`), landet varmare sandgult (`#f2d89b`) med mörkare kust och ekvatorn i solgult. Glöden runt klotet blir persikofärgad i stället för blå. Det är fyra färgvärden i `js/globe.js`.

### Typskala

| Steg | Storlek | Var |
|---|---|---|
| Årtal | 42–68 px (34 px på mobil), Fredoka 600 | etiketten uppe till vänster |
| Rubrik | 24–25 px, Fredoka 600 | faktarutan, Samtidigt, turen |
| Visste du?-text | 21 px (19 px mobil), Fredoka 500 | vykortet |
| Knappar | 16 px Fredoka (de fyra stora), 14,5 px Nunito 700 (övriga) | |
| Brödtext | 16 px Nunito, radavstånd 1,55 | faktarutan, turen |
| Etiketter | 12,5–13,5 px Nunito 800, versaler | inga löptexter under 13 px |

### Ytor och kort

- **Ett enda kortspråk:** papper `#fff6e3`, kontur 2,5 px i bläck, hörnradie 22 px och en "tjock" skugga (5 px rakt ner och en mjuk skugga). Det gäller Visste du?, faktarutan, Samtidigt, turkortet, Mer och mobilmenyn. Det löser GD-02 (sju panelstilar) och designgranskningens rekommendation 2 (täckande ytor på mobil).
- Faktarutans tidsramar (sten, papyrus, pergament) ligger kvar inuti kortet. De är redan lekfulla.
- **Knappar:** tre sorter. Stora pillerknappar med en färgad ikonbricka (de fyra huvudvalen), vanliga pillerknappar och knappen Nästa/Spela med svart kontur som trycks ner när man klickar.

### Ikoner

Sex enkla symboler, ritade som inbäddad SVG i CSS (inga filer, inga beroenden): en klocka och en halv klocka (Samtidigt), en streckad stig med flagga (Turer), ett förstoringsglas (Sök och följ), lager på lager (Lager), en kompassros (namnet) och en stjärna (stämpeln på Visste du?). Inga av dem föreställer något historiskt.

### Rörelse (allt stängs av med Lugn rörelse och med systemets "reducerad rörelse")

- Kort glider upp med en liten studs när de öppnas (0,45–0,5 s).
- Stjärnstämpeln "slår ner" när ett nytt Visste du?-kort visas.
- Årtalsetiketten studsar lite när man byter år för hand, men inte under uppspelning.
- Ikonbrickorna vickar när man håller musen över dem.
- Lappen "Börja här!" vickar till var tredje sekund tills man gör sitt första val.

### Bilder

Bara de riktiga bilderna i `data/`, som förut. De får rundade hörn och en kontur, så att de ser ut som inklistrade foton, och zoomas in lite när man håller musen över dem. Märket "Illustration" står kvar. Inga nya bilder och inga ritade illustrationer.

## 3. Skärmbilder före och efter

Alla ligger i `bilder/upptackarboken/`, som WebP på 23–108 kB.

| Vy | Dator 1280 | Mobil 400 |
|---|---|---|
| Startbilden | `start-d-fore.webp` → `start-d-efter.webp` | `start-m-fore.webp` → `start-m-efter.webp` |
| Detaljvyn (Mansa Musa i Kairo) | `detail-d-fore.webp` → `detail-d-efter.webp` | `detail-m-fore.webp`* → `detail-m-efter.webp` |
| Samtidigt | `samtidigt-d-fore.webp` → `samtidigt-d-efter.webp` | `samtidigt-m-fore.webp` → `samtidigt-m-efter.webp` |
| Menyn (Mer / Meny) | `meny-d-fore.webp` → `meny-d-efter.webp` | `meny-m-fore.webp` → `meny-m-efter.webp` |
| En tur ("Hur föll Hanriket?", steg 1) | `tur-d-fore.webp` → `tur-d-efter.webp` | `tur-m-fore.webp` → `tur-m-efter.webp` |

\* I före-bilden för mobil gick det inte att öppna en händelse ur det hopfällda arket. Bilden visar därför bara startläget. I efter-bilden fälls arket upp först.

## 4. Enklare, snyggare och roligare

**Det här togs bort eller flyttades undan:**
- Sidhuvudet på dator gick från **elva knappar i tre inramade grupper** (VY, STIL, UTFORSKA, plus Mer och Kaffe) till **fyra stora knappar** (Samtidigt, Sök och följ, Turer, Lager) samt Språk och Mer.
- Glob/Platt karta, Upptäcktsresor, Teman och Jämför ligger nu i Mer under rubriken "Fler sätt att titta".
- Kaffeknappen finns bara i Mer, enligt beslut 9.
- Dagens citat är borta från årtalsrutan enligt beslut 6. Det finns kvar i Mer.
- Versaletiketterna och mässingsramarna runt knappgrupperna är borta.
- På mobil har −1/+1 tagits bort, så att fem tydliga knappar står kvar (−100, −10, Spela, +10, +100) plus hastigheten. Man kan fortfarande dra och använda piltangenterna.
- IBM Plex Mono är borttaget. All metadata står i Nunito.

**Det här blev större:**
- Årtalet blev en solgul resväskeetikett: det första ögat ser.
- Knappar: 44–52 px höga överallt och 104 px stora brickor i mobilmenyn.
- Brödtexten gick från 14–15 till 16 px, rubrikerna till 24–25 px och Visste du? till 21 px.
- Spela blev en stor gul knapp och tidsmarkören en tjock korallröd pinne med flagga.
- Mobilmenyn har tre stora brickor (Sök och följ, Turer, Lager) överst och täckande papper.

**Det här blev roligt, och varför:**
- **"Börja här!"-lappen** på Visste du?-kortet ger "vad gör jag nu?" utan någon välkomstdialog. Den försvinner vid första valet och sparas inte.
- **Stjärnstämpeln:** varje nytt kort "stämplas". Det är en liten belöning för att man har bläddrat, utan poäng.
- **Årtalsetiketten studsar** när man byter tid, så att man märker att tiden är huvudreglaget.
- **Knapparna känns fysiska:** tjock skugga, de trycks ner och ikonbrickorna vickar.
- **Tipset "Dra, eller tryck på året för att hoppa"** blev en gul pratbubbla i stället för grå text.

Ingen ny mikrotext hittar på fakta. Två nya gränssnittstexter finns i alla fem språk: `ub.moreWays` ("Fler sätt att titta") och `ub.startHere` ("Börja här!").

## 5. Textexemplen

**Inga.** Jag har inte skrivit om någon faktatext, så alla texter i prototypen är källtexterna oförändrade. Det lekfulla ligger i form, storlek och rörelse, inte i omskriven fakta. Vill DasKrokodil se enklare formuleringar är det bättre att låta historikern ta fram dem från källorna.

## 6. Vad som ändras i koden och vad det kostar

| Fil | Ändring | Storlek |
|---|---|---|
| `css/upptackarboken.css` (ny) | hela temat: variabler, kort, knappar, tidslinje, mobil, rörelse | cirka 330 rader |
| `index.html` | nya typsnitt, en rad som länkar temat, fyra knappar flyttade in i Mer, lappen "Börja här!", ett skript | cirka 35 rader |
| `js/ui/upptackarboken.js` (ny) | studs, stämpel och lapp (bara klasser, inget tillstånd) | cirka 45 rader |
| `js/globe.js` | sex färgvärden (hav, land, kust, gradnät, ekvator, glöd) | 8 rader |
| `data/ui/*.json` | 2 nya nycklar × 5 språk | 10 rader |

Ingen data, inget lager och ingen arkitektur har ändrats, och det finns inga nya beroenden (typsnitten kommer från Google Fonts som förut). Testerna `css-variabler` och `start-view` går igenom. Inga konsolfel och ingen horisontell scroll på 400 och 1280 px.

**Uppskattad kostnad för att göra det på riktigt:** medel, 4–6 pull requests.

| Pull request | Innehåll | Kostnad |
|---|---|---|
| 1 | **Sidhuvudet med fyra knappar och Mer** (flytten i `index.html` och ikonbrickorna). Detta ger mest "enklare" för minst. Det rör #4210 (knapptyper) och #4202 (Samtidigt som växel). | liten–medel |
| 2 | **Ett kortspråk** för Visste du?, faktarutan, Samtidigt och turen (papper, kontur, radie och typskala), samt fokusringen i bläck. Det löser också #4206 (textstorlek), #4212 (TG-01) och en del av #4203. | medel |
| 3 | Typsnittsbytet (Fredoka och Nunito) och årtalsetiketten | liten, men kräver beslut |
| 4 | Globens färger | liten, men kräver beslut |
| 5 | Rörelserna och "Börja här!" | liten |

## 7. Risker och vad man förlorar

**Krockar med beslut och regler, öppet:**
- **CLAUDE.md, Utseende: "Behåll den: mörkt observatorietema, pergamentfärgat land, mässing som accent; IM Fell English, Instrument Sans, IBM Plex Mono."** Den här riktningen byter mässing mot solgult och de tre typsnitten mot Fredoka och Nunito, och den gör landet varmare. Bakgrunden är fortfarande mörk (bara mörkt tema), men skymningsviolett i stället för natt. Detta är den största krocken.
- **Designgranskningens sammanfattning, punkt 1** ("alla fyra roller vill behålla observatoriet, pergamentet och mässingen") och **beslut 10** (rikespaletten ändras inte nu, årtalets siffror bara som prov). Jag har inte rört rikespaletten, men årtalet står i ett nytt typsnitt.
- **Stora grepp, beslut 4** ("Årtalet på duken i Instrument Sans: nej nu"). Mitt årtal står i Fredoka, alltså samma fråga men ett annat svar.
- **Startvyn 2026-12-10, punkt 3** ("Ingen välkomstmodal, ingen automatisk bläddring eller rotation"). Lappen "Börja här!" är ingen modal och flyttar inget, men den vickar. Med Lugn rörelse står den still.
- Jag har **inte** ändrat startvalet (Händelser av, år 1325, kortet öppet), och inte heller beslut 2 eller 6 i stora grepp.

**Vad man förlorar:**
- Det vuxna och lite högtidliga i observatoriet. Vissa vuxna kan tycka att Fredoka känns som en barnapp. Faktarutans tidsramar hjälper, men helheten blir lättare.
- Teman, Jämför och Platt karta blir ett klick längre bort. Det kan sänka användningen av dem. Avvägningen är medveten: det som syns ska vara det viktigaste.
- −1/+1 försvinner på mobil (de finns kvar via piltangenterna och genom att dra).
- Mer-menyn blir lång på dator. Den rullar, men den kan behöva delas.

**Risker:**
- `!important` i några regler, eftersom temat ligger ovanpå 5 000 rader CSS. På riktigt ska ändringarna göras i `style.css` och inte som ett lager ovanpå.
- Temat är bara kontrollerat på start, detalj, Samtidigt, Mer/Meny och en tur. Platt vy, Följ, lektionsläget, Jämför, presentationsläget, liggande telefon och 1920 px är **inte omgjorda eller kontrollerade**. De ärver färgerna men kan ha detaljer som ser fel ut.
- Lappen och stämpeln är inte testade med skärmläsare. Lappen är `aria-hidden` med avsikt, eftersom den är dekoration.
- Fokusringen på papperet är bläck (15:1), men den är bara stickprovskontrollerad.

## 8. Så kör ägaren prototypen

Gren: `prototyp/design-upptackarboken`

```
git fetch origin prototyp/design-upptackarboken
git switch prototyp/design-upptackarboken
python3 -m http.server 8402
```

Öppna sedan http://localhost:8402/ i webbläsaren. Prova på mobil genom att göra fönstret smalt (cirka 400 px) eller använda webbläsarens mobilläge. Lugn rörelse finns under Mer → Inställningar.
