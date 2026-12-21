# Designalternativ: Observatoriet, förfinat och förenklat

> Kopierad 2026-12-20 från designerns arbetsmapp. Filnamnen på skärmbilder syftar på designerns egna bilder, som inte finns i repot; ett urval ligger på grenen `skarmbilder` under `designalternativ-2026-12-20/` (se [jämförelsen](../2026-12-20-designalternativ.md)).

- **Kortnamn:** `observatoriet`
- **Gren:** `prototyp/design-observatoriet`
- **Datum:** 2026-12-20
- **Bilder:** `bilder/observatoriet/` (`fore-*.webp` och `efter-*.webp`, alla under 110 kB)

Det här är bara underlag. Ingen pull request är öppnad, inga issues är skapade och ingen data är ändrad.

## 1. Riktningen i en mening

Samma observatorium som du redan gillar, men städat som en planetariesal: globen står ensam på scenen, årtalet är utställningens rubrik, texterna är skyltar och samtidigheten syns som en linjal i stället för att bara stå i text.

### Designberättelsen

Tänk dig att du kliver in i ett mörkt planetarium. Det första du ser är klotet, upplyst mitt i rummet. Ovanför står ett stort årtal, som namnet på salen. Vid sidan står en ljus skylt i pergament med en enda mening: *"1324 når Mansa Musa Kairo … Samma år grundas Tenochtitlan."* Under meningen ser du direkt att tre saker pågår på samma gång: tre band och en tunn mässingslinje rakt igenom dem.

Förebilder (beskrivna, inte kopierade):
- **Planetariets sal:** mörker runt ett enda upplyst föremål. Ingenting annat konkurrerar med det.
- **Museiskylten:** ljus kartong, rak kant, stor rubrik, en kort text och en rad med plats och år i små versaler. Den läses på tre sekunder.
- **Vetenskapstidningens uppslag:** en stor bild, en mening som väcker nyfikenhet och en enkel grafik som visar poängen.
- **Guiden i utställningen:** turen talar med en annan röst än skyltarna. Skyltarna är ljusa (föremålen), guiden är mörk med mässing (rösten som leder dig).

Varför det passar populärvetenskap: populärvetenskap visar en poäng i taget och låter bilden bära. I dag möter besökaren tolv knappar, en citatrad, sju stegknappar och en teckenförklaring innan hen ens har sett globen. Nu möter hen en glob, ett år och en skylt.

## 2. Designsystemet

### Typsnitt (oförändrade, alla SIL Open Font License 1.1)

| Typsnitt | Licens | Används till |
|---|---|---|
| IM Fell English | SIL OFL 1.1 | Årtalet, skyltarnas rubriker, menyns val, Visste du?-meningen |
| Instrument Sans | SIL OFL 1.1 | Brödtext, knappar, platser |
| IBM Plex Mono | SIL OFL 1.1 | Små etiketter i versaler med luft (VISSTE DU?, 1300-TALET, STEG 1 AV 9), årtal i linjalen |

Det nya är **hur** de används: IM Fell större och oftare (menyn, skyltrubriker), Plex Mono bara som små, glest spärrade etiketter, Instrument Sans bara till löptext.

### Färger (CSS-variabler)

Inga nya färgvärldar. Fem nya variabler i `css/observatoriet.css`, resten är de befintliga.

| Variabel | Värde | Används till | Kontrast |
|---|---|---|---|
| `--obs-night` | `#0b1219` | Väggen (samma som `--night`) | – |
| `--obs-panel` | `#0f1922` | Täckande yta: guiden (menyn) och turkortet | pergament på den: 13,4:1 |
| `--parchment` | `#ecdfc2` | Skyltarna, text på mörkt | 14,3:1 mot natten |
| `--brass` | `#d6b06a` | Accent, Spela, etiketter på mörkt | 9,2:1 mot natten, 8,7:1 mot panelen |
| `--parchment-dim` | `#a9a08c` | Sekundär text på mörkt | 7,3:1 mot natten |
| `--obs-ink` | `#22190c` | Bläck på pergament | 13,1:1 |
| `--obs-ink-soft` | `#5a4522` | Sekundärt bläck (plats, tid) | 6,9:1 |
| `--obs-brass-ink` | `#6b4a12` | Mässing som text på pergament (etiketter, länkar), årslinjens etikett | 6,1:1 |
| `--obs-rule` / `--obs-rule-ink` | mässing 55 % / bläck 22 % | Hårfina linjer | dekor, ingen text |

Alla textpar klarar WCAG AA (4,5:1). Fokusringen på pergamentskyltarna är nu mörkt bläck (13,1:1) i stället för mässing (cirka 1,5:1), vilket löser TG-01. Det röda rubrikbläcket (`--rubric`) försvinner ur faktarutan och listan (GD-13).

### Typskala (dator 1280 / mobil 400 / projektor från 1600)

| Nivå | Typsnitt | Storlek |
|---|---|---|
| Årtalet | IM Fell | 92 / 40 / 92 px |
| Skyltrubrik (faktarutan, turens steg) | IM Fell | 30 / 26 / 36 px |
| Guidens rubrik "Utställningsguide" | IM Fell | 30 / 26 px |
| Visste du?-meningen | IM Fell | 23 / 21 / 28 px |
| Menyns val | IM Fell | 21 px |
| Händelsens namn i linjalen | IM Fell | 17 / 17 / 20 px |
| Brödtext | Instrument Sans | 16–16,5 / 16 / 18,5 px |
| Plats, tid | Instrument Sans / Plex Mono | 12,5–13 px (14 på projektor) |
| Etiketter i versaler | Plex Mono, spärrad 0,12–0,22 em | 11,5–12 px (bara korta etiketter, enligt beslut 5) |

### Ytor och kort

- **Skylten** (Visste du?, faktarutan, Samtidigt-listan): pergament med en svag ljusare topp, radie 4 px, en tunn inre ram 6 px in (som en tryckt skylt), djup skugga. Samma skylt för alla tidsåldrar.
- **Guidens yta** (turkortet, menyn): täckande mörk `--obs-panel`, en mässingslinje på 2 px överst. Ingen genomskinlighet (beslut #4203).
- **Etiketter på kartan:** mindre radie (3 px), ljusare och tunnare ram.
- **Knappar:** bara två slag syns i vyn. *Fylld* (Spela i mässing, Nästa i bläck, Nästa i turen i mässing) och *ram* (SV och Meny). Allt annat är text.

### Ikoner

Inga nya ikonfiler. Meny har tre streck (blir ett kryss när den är öppen), valen i guiden har en pil →, valt läge (Glob) en mässingsprick ●. Spela är den befintliga triangeln i en rund mässingsknapp.

### Rörelse

- Skyltarna stiger in 10 px och tonar upp (0,45–0,5 s, mjuk kurva). Guiden glider in 24 px från höger (0,32 s).
- Årslinjen i linjalen glider till nytt år (0,25 s).
- Allt detta stängs av med Lugn rörelse (`prefers-reduced-motion`). Globens egna rörelser är oförändrade.

### Bilder

Samma bilder och samma märkning (Illustration, Om bilden och källan). Skillnaden: i faktarutan ligger bilden överst och kant i kant, som omslaget på ett uppslag, med bildtexten i kursiv under. Himlen har en mycket svag, stillastående stjärnstoft-yta (en liten SVG i CSS, ingen ny fil).

## 3. Skärmbilder före och efter

Alla i `bilder/observatoriet/`.

| Vy | Före | Efter |
|---|---|---|
| Startbilden, dator 1280 | `fore-start-d.webp` | `efter-start-d.webp` |
| Startbilden, mobil 400 | `fore-start-m.webp` | `efter-start-m.webp` |
| Faktarutan, dator | `fore-detalj-d.webp` | `efter-detalj-d.webp` |
| Faktarutan, mobil | `fore-detalj-m.webp` | `efter-detalj-m.webp` |
| Samtidigt-listan, dator | `fore-samtidigt-d.webp` | `efter-samtidigt-d.webp` |
| Samtidigt-listan, mobil | `fore-samtidigt-m.webp` | `efter-samtidigt-m.webp` |
| Menyn, dator | `fore-meny-d.webp` (Mer öppen) | `efter-meny-d.webp` (Utställningsguiden) |
| Menyn, mobil | `fore-meny-m.webp` | `efter-meny-m.webp` |
| Turen Vikingatiden, dator | `fore-tur-d.webp` | `efter-tur-d.webp` |
| Turen Vikingatiden, mobil | `fore-tur-m.webp` | `efter-tur-m.webp` |
| Projektor 1920 | `fore-projektor.webp` | `efter-projektor.webp` |
| Ett annat Visste du?-kort (år 2551 f.Kr., delad länk), dator | `fore-pyramid.webp` | `efter-pyramid.webp` |
| Samma kort, mobil med linjalen | `fore-pyramid-m.webp` | `efter-pyramid-m.webp` |

Bäst att börja med: `efter-start-d.webp` bredvid `fore-start-d.webp`, sedan `efter-meny-d.webp` och `efter-start-m.webp`.

## 4. Enklare, snyggare och roligare

### Det jag tog bort ur vyn (allt finns kvar, bara inte framme)

På dator i startbilden räknade jag **cirka 25 synliga kontroller före och 6 efter**.

| Före | Efter |
|---|---|
| 12 knappar uppe till höger i tre ramar (Vy, Stil, Utforska) plus Mer och kaffe | **SV** och **Meny**. Resten ligger i Utställningsguiden. |
| Dagens citat i årtalsrutan | Borta ur vyn, finns i Meny under Läs mer (samma riktning som beslut 6, #4207). |
| −100, −10, −1, +1, +10, +100 och 25 år/s | Borta ur vyn. Piltangenterna på reglaget fungerar som förut. |
| Två fyllda pillerknappar för tidsreglagen | Tyst text vid reglagets ändar: "← Före 3000 f.Kr." och "3000 f.Kr.–i dag". |
| Teckenförklaringen under reglaget | Borta. Märkena är så få och tydliga att de inte behöver den (se risker). |
| Den mörka plattan bakom årtalet | Borta. Årtalet står fritt på himlen med en mjuk mörk gloria. |
| Chipsraden med händelser i Visste du?-kortet | Ersatt av linjalen (se nedan). |
| Pausraden "Turen styr tiden" i turen | Borta: Nästa finns i turkortet. |
| Tolv ramstilar för faktarutan (en per tidsålder) | En skylt. |

### Det som blev större

- **Globen:** cirka 7 % större på dator (avståndet `k` 1,32 → 1,25) och 4 % på mobil. Med färre knappar runt den känns den mycket större än så.
- **Årtalet:** centrerat överst och upp till 92 px, som rubriken på en sal.
- **Visste du?-meningen:** 19 → 23 px.
- **Faktarutans rubrik:** 19 → 30 px, och bilden ligger överst kant i kant.
- **Turens rubrik:** 22 → 30 px. Nästa är en stor rund mässingsknapp.
- **Spela:** en rund mässingsknapp på 48 px mitt under globen, i stället för en av åtta likadana.
- **Projektor:** skyltarna växer från 1600 px (kortet 480 px, rubriker 36 px, brödtext 18,5 px).

### Det som blev roligt, och varför

1. **Samtidighetslinjalen.** Visste du?-kortet visar varje händelse som en rad: namn, plats, tid och ett band för när den pågick. En mässingslinje med årtalet går rakt igenom alla band. Drar man i tiden glider linjen, och man *ser* när den lämnar ett band. Det är samtidigheten som bild, inte som text. Allt räknas ur `start` och `end` i `data/events.json`; inget är skrivet för hand. (Samma tanke som dubbelspåret i #4222, men byggt i dagens kort.)
2. **Utställningsguiden.** Menyn är en lugn lista i IM Fell med rubrikerna Utforska, Vy och Stil. Den läses som en guide, inte som en verktygsrad. "Turer" och "Teman" står där man letar.
3. **Två röster.** Ljusa skyltar är föremålen, den mörka turen är guiden. Besökaren förstår utan att läsa varför turkortet ser annorlunda ut.
4. **Globen ensam.** Med den lilla stjärnhimlen, glorian bakom årtalet och inga plattor känns det som att titta i en kikare.

## 5. Textexemplen

Inga. Jag har inte skrivit om någon text. Förenklingen ligger i hierarkin: meningen i Visste du? blev större, och detaljerna (plats, tid) flyttade ner i linjalen där de inte behöver läsas först. Om du vill ha enklare texter är det en separat redaktionell fråga och den ska källkontrolleras som vanligt.

## 6. Vad som ändras i koden, och kostnaden

Prototypen är 427 rader, nästan bara CSS:

| Fil | Ändring |
|---|---|
| `css/observatoriet.css` (ny, 370 rader) | Allt utseende ovanpå `style.css`. I prototypen med många `!important`; i en riktig ändring flyttas reglerna in i `style.css` och de gamla tas bort. |
| `index.html` | En rad som läser in filen. |
| `js/ui/funfact.js` | Linjalen: `_rulerHtml` och `_moveRuler` (cirka 50 rader). Används för kort med 1–4 händelser; krig, riken och "I perspektiv" har kvar sina chips. |
| `js/ui/viewmenu.js` | Meny används på alla bredder, och Samtidigt ligger kvar i menyn (2 rader). |
| `js/globe.js` | Globens avstånd (1 rad). |

**Uppskattning:** 4–6 pull requests, sammanlagt medel. CSS-delen är billig; det som kostar är att städa bort gamla regler för stora skärmar och liggande telefon (som `style.css` har mycket av), testerna i `tests/webblasare.mjs` som letar efter knappar i sidhuvudet, och översättningen av en ny rubrik ("Utställningsguide") i fem språk.

**Bäst att göra först, i 1–2 pull requests:**
1. **Samtidighetslinjalen i Visste du?-kortet** (JS och CSS, inga nya texter). Störst effekt, ingen beslutskrock, och den bygger in dubbelspåret från #4222.
2. **Skylten och tidslinjen:** Visste du?, faktarutan och listan i samma pergamentskylt, stegknapparna och hastigheten ur vyn, Spela som rund knapp.

Menyn (en meny på alla bredder) gör jag sist, eftersom den kräver ditt beslut och påverkar flest tester.

## 7. Risker och vad man förlorar

- **Färre synliga vägar in.** Teman, Turer, Sök och Lager syns inte förrän man öppnar Meny. Användargranskningen visade att flera hittade Turer och Teman direkt i raden. Det måste prövas med riktiga användare. En mildare variant är att låta *Turer* stå kvar bredvid Meny.
- **Samtidigt-knappen med räknare syns inte i startbilden.** Den ligger först i guiden. Krockar med hur #4202 (beslut 1 i designgranskningen) tänkte sig knappen i sidhuvudet.
- **Stegknapparna och hastigheten försvinner ur vyn.** Tangentbordet fungerar, men på pekskärm blir det svårare att gå exakt ett år. Hastigheten har just nu ingen annan plats; den behöver flyttas till Inställningar.
- **Teckenförklaringen under tidslinjen är borta.** "ny skala" (skarven) förklaras då bara i skalraden när man drar.
- **Ramarna efter tidsålder (#129) försvinner i faktarutan.** De är en del av projektets karaktär. Alternativ: behåll tidsålderns färg som en tunn linje överst på skylten.
- **Årtalet centrerat** kan krocka med klotets överkant när man zoomar in. Glorian bakom det tar hand om läsbarheten, men det bör testas på iPad.
- **Prototypen är inte testad** med `tests/webblasare.mjs`. Inga konsolfel och ingen horisontell scroll i mina körningar (1280, 400 och 1920).
- **Inte omgjort:** Platt karta, Jämför, Följ (fokusläget), lektionsläget, Hjälp, Källor, Om, Inställningar och liggande telefon. De har de nya färgerna där de delar klasser, men ingen egen genomgång.

### Krockar med beslut

| Beslut | Krock |
|---|---|
| Designgranskningen beslut 1 (#4202): Samtidigt som växel i sidhuvudet | Samtidigt ligger i Meny. |
| Designgranskningen beslut 9 (#4210): tre knapptyper | Stämmer i andan (två fyllda, en ram, resten text), men Mer försvinner som egen meny. |
| Designgranskningen beslut 10 (#4211): årtalets siffror prövas | Årtalet är kvar i IM Fell, bara större. Ingen krock. |
| Startvyn 2026-12-10 (#2559) | Ingen krock: startåret, vyn Visste du? och raden "Jämför händelser …" står kvar. |
| #129 ramar efter tidsålder | En skylt för alla tider i faktarutan. |
| #530, #651 mobilmenyn och Mer | Samma meny på alla bredder; Mer är inte längre egen knapp. |
| #1313 teckenförklaringen | Dold. |

## 8. Så kör du prototypen

Gren: `prototyp/design-observatoriet`

1. Hämta grenen:
   ```
   git fetch origin
   git switch prototyp/design-observatoriet
   ```
2. Starta sidan:
   ```
   python3 -m http.server 8000
   ```
3. Öppna adresserna nedan, och prova också mobilbredd i webbläsarens utvecklarläge (400 px):
   ```
   http://localhost:8000/
   http://localhost:8000/#t=vikingatiden-och-varlden
   http://localhost:8000/#y=-2550
   ```
   Dra i tiden och se mässingslinjen i Visste du?-kortet flytta sig. Öppna Meny uppe till höger.
