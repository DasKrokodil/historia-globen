<!-- Rapport från UX-granskaren 2026-12-14 på DasKrokodils önskemål (teman, Spela, bok, ikoner). Skärmbilder och mätskript låg i sessionens arbetsmapp och följer inte med. Inget är byggt. -->

# UX-förslag: Spela, bok och ikoner i temat "Teknik och medicin"

Datum 2026-12-14. Inget i repot är ändrat och inga issues är skapade. Jag har läst koden och prövat temat i Chromium (dator 1280×800, mobil 400×800, liggande 800×360) mot en egen port. Skärmbilder och mina mätskript ligger i `/tmp/claude-0/s/525771399269/scratchpad/ux-teman/`. Mätningarna gjordes med programvarurendering; verklig fart, Safari, riktig skärmläsare och riktig pekskärm är inte provade.

## 0. Kort version

1. **Spela hoppar inte till nästa händelse, och det är en datafråga, inte bara en känsla.** Temat pausar bara vid händelser märkta `top` eller `major`. Teknik och medicin har exakt en sådan, Gutenberg 1440, så Spela spolar 8 490 år från Mehrgarh utan stopp. Två andra teman (Himlen, Mat) har ingen märkt händelse och pausar därför vid alla. Ordningen är alltså slumpartad mellan teman.
   - **Rekommendation:** låt varje händelse i ett tema vara en hållplats, så att Spela hoppar till nästa händelse och väntar. Det är samma modell som glesa platser redan har (beslut 2026-12-13, #3563). Inget nytt datafält behövs.
2. **Bok-idén går att bygga mest av det som finns.** Händelsekortet är redan en "sida" (rubrik, år, plats, text, källor, osäkerhet, "Källorna skiljer sig"). Det som saknas är omslag, innehållsförteckning och bläddring med "7 av 30".
   - **Rekommendation:** två steg. Steg 1 är en billig omordning av dagens temakort. Steg 2 är en egen milstolpe, boken som omslag, innehåll och kapitelsida, som en sidopanel eller ett ark, inte en modal pop-up som täcker globen.
3. **Bugg:** texten "Lagret {layer} är av" syns oersatt. Orsaken står i avsnitt 3.2. Rättningen är liten och kan göras först.
4. **Ikoner:** sju av de tio temana kan få en ikon ur de egna SVG-filerna som redan ligger i `img/icons/`, utan nya licenser. Skalle och spruta rekommenderar jag inte (avsnitt 4). Förintelsen bör inte få någon dekorativ ikon.
5. **Stiliserade ritade bilder per händelse:** börja med "Grafisk symbol", ett begrepp som redan finns i koden. Egentliga illustrationer görs bara av en människa, efter DasKrokodils val per händelse.

Mål som berörs: M1 (förstå samtidighet, Spela), M2 (källa och osäkerhet synliga), M4 ("handplockat urval" ska synas), M5 (mobil, tangentbord, lugn rörelse), M7 (nya texter på fem språk), M8 (det ska vara kul).

## 1. Nuläget (bevis)

### 1.1 Spela i ett tema

- **Spolar året framåt.** `timeline.play()` går framåt med `yearsPerSecond`. För det här temat står "251 år/s" (skärmbild `d-2-spelar.png`). På 3 sekunder gick året 7100 → 6600 f.Kr. på dator och 7100 → 6100 f.Kr. på mobil (programvarurendering).
- **Pausar bara vid "viktiga" händelser.** `themeStops()` i `js/theme-stops.js:9-15` väljer `top || major`, och "finns inga, alla". Används för teman på `js/controllers/playback.js:352`. Lager-menyn säger samma sak: `layers.pThemeNote` "de viktiga först; finns inga, alla" (`data/ui/sv.json:1101`).
- **Mätning över alla teman** (med `themeStops()` på `data/teman.json` och `data/handelser/`; skript `stopp.mjs` i scratchpad):

| Tema | Händelser | Stopp vid Spela | Längsta spann utan stopp |
|---|---|---|---|
| Teknik och medicin | 30 | 1 (Gutenberg 1440) | 8 490 år |
| Språk och skrift | 37 | 4 | 4 739 år |
| Förintelsen | 35 | 4 | 19 år |
| Personer | 115 | 3 | 1 339 år |
| Byggnadsverk | 19 | 4 | 2 090 år |
| Utbildning | 20 | 1 | 1 141 år |
| Himlen | 35 | 35 (ingen märkt, alla) | 447 år |
| Mat och grödor | 30 | 30 (ingen märkt, alla) | 1 090 år |
| Transport och kommunikation | 38 | 1 | 2 468 år |
| Miljöhistoria | 56 | 4 | 483 år |

- **Vad `major` och `top` betyder.** De är satta för krigs- och platsurval (`docs/datamodell.md:96-97`), inte för teman. 478 händelser har `major` och 54 har `top`.
- **`significance`** (`docs/datamodell.md:109`) betyder "ingår i världsöversikten" och finns på 123 händelser. Den passar inte: i Teknik finns den på 5 av 30, i Personer på 0.
- **Det finns redan en hoppmodell för platser.**
  - `placeSequence` (`playback.js:27`) gäller bara `focus.type === 'place'` och `sparsePlaceEvents` (färre än 12 händelser, `theme-stops.js:19-26`).
  - Spela går då med `timeline.playTo(next.start, { duration: calm ? 0 : 350 })` (`playback.js:424-425`; lugn rörelse ger 0 ms) och väntar på Fortsätt.
  - Knapparna "Föregående/Nästa händelse" (`index.html:728-729`, `playback.js:194-210`) finns, och stegraden ±1/±10/±100 och hastigheten döljs (`playback.js:182-192`, klassen `place-sequence`).
  - Pausen väntar alltid på Fortsätt enligt beslutet 2026-12-13 (`docs/beslut/2026-12-13-folj-plats-spela-3557.md`, punkt 1–3).
- **Möjligheten att "spola vanligt" finns bara i Mer, Inställningar:** rutan `data-pause="theme"` (`index.html:337`).

### 1.2 Temakortet

- **Ordning i `panel.showSelection` (`js/ui/panel.js:1152-1164`).** Stäng-kryss, etikett TEMA, rubrik, rutan `theme-scope` (Det här ingår / Börja vid första / Visa temats linjer / lagernoten), inledningen, filternoten, listan "Händelser i temat (N)" (hopfälld i mobil, `panel.js:1083`), källraden.
- **Kommentaren på `panel.js:1128` är avsiktlig:** verktygen står före inledningen "så att knapparna syns i en halvhög ruta i mobil". Det är beslutet 2026-12-12 (`docs/beslut/2026-12-12-teman-knapp-och-temakort.md`) som DasKrokodil nu ifrågasätter.
- **Listraderna är riktiga knappar** `button.theme-event[data-theme-event]` (`panel.js:1096-1099`). Regionvyn läser dem, och `tests/regionvy-markorer.test.mjs` fallerar om markupen ändras. Det är viktigt för bygget.
- **Listan låg under vikningen på desktop 1280×800** (`d-3-lista.png`). Den är hopfälld i mobil.
- **Liggande 800×360** (`l-1b-kort.png`): kortet visar bara rubriken och första knappen; resten kräver rullning. Följ-raden tar två rader.
- **Mobil 400×800** (`m-1b-kort.png`): kortet är ett halvt ark. Rubriken i Följ-raden klipps ("Teknik och medicin · 705…").

### 1.3 Bugg: `{layer}`

- **Källan.** `js/focus/theme.js:30-31` anropar `ui('theme.lines.off')` utan variabler. `ui()` (`js/i18n.js:91-96`) ersätter `{…}` bara när variabler skickas med. Texten `data/ui/sv.json:172` är "Lagret {layer} är av …", och samma platshållare finns i en, de, es och fr (rad 431).
- **Provet bekräftar felet.** `tests/focus-types.test.mjs:262` jämför mot `ui('theme.lines.off')` utan variabler.
- **Förslag.** Skicka `{ layer: ui('layer.routes') }` (`sv.json:318` är "Linjer"). Bättre text är "Linjer är avstängda i Lager, så inga linjer syns. Visa temats linjer slår på dem." Ändra provet så att det kräver att ingen `{…}` finns kvar i texten. Texten ändras på fem språk.
- **Kontroll.** En sökning på nycklar med platshållare som anropas utan variabler gav bara `legend.moreEmpires`, som ersätts senare (`js/ui/legend.js:452`). Det är alltså troligen den enda sådana buggen, men en körning av alla ytor är inte gjord.
- **Linjerna är av från början:** `linesOnly` är sant (`theme.js:98`) men lagret Linjer är av, så rutan visar felmeddelandet direkt när temat öppnas (`d-1b-kort.png`).

### 1.4 Ikoner och bilder

- **Det finns redan ett ikonspråk.** `img/icons/*.svg` är 24×24, linje 1,6, `#ecdfc2`, rundade ändar, egna teckningar under GPL (`README.md:409`). Visade på 56 px i `ikoner.png`.
- **Fältet `icon` finns på 609 händelser** (`docs/datamodell.md:92`). Reservkortet i Visste du? använder ikon, år och kategori när bild saknas, med `aria-hidden` och `alt=""` (`js/ui/funfact.js:353-358`).
- **Begreppet "Grafisk symbol" finns redan** (`funfact.js`, kommentar vid `_renderSymbol`): märkt "Grafisk symbol", aldrig "Illustration".
- **Teknik och medicin:** 22 av 30 händelser har bild. Saknas gör Mehrgarh, Nok, Urewe, Bakhshali, Mysores raketer, Abu Zaabal, Pasteur och Ross (kontrollerat via fältet `image`). Att bild finns betyder inte att den är ett foto, `kind` kan vara `illustration`.
- **Teman-menyn** (`js/ui/thememenu.js:45`) är en lista med namn och "30 händelser · 7051 f.Kr.–1989 e.Kr.", ingen ikon (`d-0-teman-meny.png`, `m-0-teman-meny.png`). `data/teman.json` har inget ikonfält (de tio temana har fälten id, name, intro, events, sources, review, och vissa view).

### 1.5 Mindre iakttagelser (orsak inte utredd)

- **Klockan visar 7100 f.Kr.** medan temat och händelsen säger 7051 f.Kr. (`d-4-handelse.png`). Kapitelläget bör visa kapitlets år.
- **Tidslinjen längst ned visar inga märken** för temats 30 händelser i min skärmbild (`d-2-spelar.png`). Märken längs tidslinjen skulle göra hoppen förutsägbara.

## 2. Del 1: Spela i ett tema

### Alternativ

- **1A. Varje händelse i temat är en hållplats (rekommenderas).**
  - Spela hoppar till nästa händelse (`playTo`, 350 ms, 0 ms vid lugn rörelse), väntar på Fortsätt, och Föregående/Nästa finns som hos platserna.
  - Kod: gör `placeSequence` (`playback.js:27`) och `sparsePlaceEvents` (`theme-stops.js:21`) gällande även för `focus.type === 'theme'`, utan gränsen på 12 händelser.
  - Ingen ny data. Temana är redan "handplockade" enligt sin egen inledning, så "stor" betyder alla.
  - Nackdel: Personer har 115 och Miljö 56 hopp. Varje tryck ger ett hopp, så det blir inte långsamt, men det blir långt.
- **1B. Ett urval av "stora" per tema.** Ett nytt fält i `data/teman.json`, till exempel en lista `highlights` (inte inlagt eller beslutat, bara ett förslag på namn). Spela hoppar mellan dessa och Nästa mellan alla.
  - Kräver datamodellsändring (`schemas/teman.schema.json`, `scripts/validate-site.py:1123`) och att historikern väljer.
  - Kräver DasKrokodils ja. Värt det först om 1A känns för långt i Personer och Miljö.
- **1C. Behåll `top`/`major`.** Avråds: det är dagens beteende och orsaken till klagomålet.
- **1D. Snabbspolning med tak.** Spola, men så snabbt att varje glapp tar högst cirka 2 sekunder, så att man ser tiden gå. Passar som "Spola tiden"-läge (se nedan), inte som standard.

### Rekommenderat beteende (1A)

- **Spela och Pausa.** Första tryck: hoppa till första händelsen (eller nästa, om året står mitt emellan). Knappen heter sedan Fortsätt, som den redan gör vid stopp. Pausa behövs inte under ett hopp på 0,35 s. Vid sista händelsen heter knappen "Spela igen" (finns hos platser, `playback.js` `replayPlace`). Pausen väntar alltid på Fortsätt, utan nedräkning, i linje med #3563.
- **Händelser med årsspann** (Mehrgarh 7051–4650 f.Kr., `precision` 7, `edtf` `-7050?/-4649?`):
  - Hoppet går till spannets början (`e.start`), som platserna gör (`nextPlaceEvent`, `playback.js:30-32`).
  - Kortet visar redan spannet och (i). Klockan bör visa första året.
  - Nästa hopp går till nästa start, även om spannen överlappar. Flera händelser samma år köas som i dag (`themeQueue`).
- **Kamera.** När händelsen väljs flyger globen dit (`selection.js:28,39`). Lugn rörelse hoppar i stället för att flyga (`globe.js`).
- **Hastigheten och stegraden.** I hoppläget döljs ±1/±10/±100 och "251 år/s", som hos platser (beslut #3563 punkt 3). De tillhör läget "Spola tiden".
- **Spola vanligt** – tre sätt, i prioritetsordning:
  1. En synlig knapp "Spola tiden" i Följ-raden (växel, `aria-pressed`). Av = hoppa (standard); på = dagens spolning med pauser vid varje händelse, och stegraden och hastigheten kommer tillbaka.
  2. Dra i tidslinjen, som i dag.
  3. Rutan i Inställningar finns kvar och blir en synlig spegel av växeln.
- **Tidslinjen.** Visa kapitelmärken (en prick per händelse) längs reglaget i temat, med aktuellt kapitel markerat, så att man ser var hoppen landar.
- **Tillstånd:**
  - Året drag före första händelsen: Spela går till första.
  - Året efter sista: "Spela igen".
  - Tomt tema: temat startar inte (`theme.js` ger `unavailable`).
  - Flytt av året för hand nollställer "visade stopp" (`playback.js` change-lyssnaren).
- **Tangentbord och skärmläsare:**
  - Knapparna är vanliga knappar, och fokus stannar på knappen vid hopp.
  - Pausrutan är `role="status"` och läser "Pausad vid {titel}. Står still tills du trycker Fortsätt." (finns).
  - Jag har inte kontrollerat vilka piltangenter som redan är upptagna av reglaget. Lägg därför inte till nya globala genvägar utan att kontrollera det (inte undersökt).
- **Storlek och modell:** liten–medel. Sonnet high (`playback.js` är känslig). Prov som berörs: `tests/theme-stops.test.mjs` och webbläsarkontrollerna för Följ.

## 3. Del 2: Temat som bok

### 3.1 Alternativ

- **2C. Omordna dagens temakort (billigast).** Gör först.
  - Ordning: rubrik, inledning (urvalstexten), "Händelser i temat" öppen och numrerad. Verktygen flyttas till en hopfälld rad längst ned, "Kartan", med linjeväxeln.
  - "Börja vid första händelsen" ersätts av att listans rad 1 öppnas och av Spela. Raden "Det här ingår: 30 händelser · 1 linje" blir en kort metarad under rubriken.
  - Små ändringar i `panel.js:1128-1164` och `theme.js` `scopeOf`. Täcker klagomål 2 om att verktygen inte ska komma först.
- **2A. Boken som omslag, innehåll och kapitelsida (egen milstolpe, rekommenderas som steg 2).**
  - Samma kort (sidopanel på dator, ark på mobil) har tre tillstånd.
  - **Omslag:** ikon eller omslagsbild, titel, meta ("30 kapitel · 7051 f.Kr.–1989 e.Kr."), inledningen (behålls, eftersom "handplockat urval, inte heltäckande" är en ärlig markering enligt M4 och M2), knappen "Öppna första kapitlet" och länken "Innehåll".
  - **Innehåll:** dagens lista som numrerade rader (år och titel), aktuellt kapitel markerat med `aria-current`.
  - **Kapitelsida:** det befintliga händelsekortet (`panel.showDetail`) med rubrik, år eller spann med (i), plats, bild om finns, `summary`, "Källor och osäkerhet" och "Källorna skiljer sig". Dessutom en tydlig rad "Kapitel 7 av 30".
  - **Bläddringen** ligger i den befintliga Följ-raden (Föregående/Nästa, från hoppmodellen i del 1), så den syns också när kortet är stängt. Kortet visar bara "7 av 30" och Innehåll, så att samma sak inte står två gånger.
- **2B. Boken som modal pop-up i mitten.** Avråds.
  - Den täcker globen, som är huvudsaken (hierarkin "tid och glob först", `docs/produkt/06-granskningsperspektiv.md`, linsen 1). Den passar inte liggande 800×360.
  - En ny modal yta kräver fokusfälla, registrering i stängregistret (`js/surfaces.js`), Escape, tryck utanför och ett kryss på minst 44 px. Den ska mätas med `tools/anvandartest/stangmatning.mjs` (fråga 6).
  - Genomförbar bara om DasKrokodil uttryckligen vill ha den. Då bör omslaget vara modalt och kapitlen sidopanel.

Min tolkning av "pop-up": en yta som öppnas på begäran och kan stängas. Det uppfylls av ett sidoark eller en sidopanel. Det är en tolkning, inte hans ord.

### 3.2 Vad blir kvar, och vad hör ihop med vad

- **"Händelser i temat"** blir Innehåll (samma markup, regionvyn läser den).
- **Följ-raden** ("FÖLJER … Spela, Fakta, Tillbaka till hela tiden") blir kvar som tid och utgång. "Fakta" kan heta "Om temat" eller "Boken" (liten textändring, nya texter på fem språk).
- **Turer och lektioner:** turkortet har redan steg, Föregående/Nästa, bild och slutkort (`docs/beslut/2026-11-16-turkortet-1866.md`). Använd samma mönster "‹ 7 av 30 ›", men blanda inte ihop temat med turläget. Turen styr tiden och stänger andra lägen enligt lägeskontraktet, och det har jag inte läst om här.
- **Texten per kapitel är `summary`.** Ny läsning per kapitel vore nytt innehåll som måste källkontrolleras och översättas till fem språk. Det rekommenderas inte nu.
- **Källa och osäkerhet:** beslutet #1789 lägger källrader i en hopfälld rad. Jag föreslår att inte ändra det. Osäkerhetsmärket (i), spannet och "Källorna skiljer sig" ligger redan synliga, och att en post är källkontrollerad står i den hopfällda raden.

### 3.3 "Visa temats linjer" på från början?

Rekommendation: **ja, när temat har minst en linje.**

- Temat slår på lagret Linjer och betonar temats linjer från start. Lagren återställs ändå när temat slutar (`docs/beslut/2026-12-12-tema-forvarning-och-aterstallning.md`, punkt 4).
- Det finns redan en presedens: ett tema med `view` slår på lager när det börjar (`theme.js` `prepare`; Mat och Transport har vyn `resor`).
- Annars ligger en knapp och ett felmeddelande först i kortet för något som de flesta vill ha på.
- Knappen finns kvar som liten växel under "Kartan" ("Temats linjer / Alla linjer").
- Detta ändrar beslutet 2026-12-12-teman-knapp-och-temakort (där slås lagret på först vid knapptryck). Kräver DasKrokodils ja.

### 3.4 Dator, mobil 400 px, liggande 800×360

- **Dator:** sidopanelen som i dag (till höger). Rubrik, inledning och Innehåll ska synas utan rullning i 1280×800. Det gör de inte i dag, eftersom verktygen tar plats.
- **Mobil:**
  - Omslaget ryms i halvt ark: ikon 48 px, titel, meta, inledning (cirka 8 rader), knapp 44 px. Det är tajt, så arket får kunna dras till fullt.
  - Bläddringsknapparna ligger i Följ-raden, som redan har tre lägen. Rubriken i Följ-raden klipps i dag ("705…"), och den bör kortas ner eller radbrytas.
- **Liggande 800×360:**
  - Kortet bör vara en hel högerkolumn med egen rullning.
  - Omslaget är kompakt (ingen illustration), och kapitelsidan visar rubrik, år och första raden.
  - Måste mätas, för i dag visas bara rubriken och första knappen.
- **Rörelse:** ingen sidvändningsanimation (processor och åksjuka). Byte av kapitel är ett ögonblick eller en kort tonad övergång (högst cirka 150 ms), och 0 ms vid lugn rörelse (`layers.calm` eller `prefers-reduced-motion`).
- **Skärmläsare:** kortet förblir en icke-modal region ("Om temat"). Ett kapitelbyte läses upp i en `aria-live="polite"`-rad ("Kapitel 7 av 30: …, 199 f.Kr.–500"). Öppnar man från Innehåll flyttas fokus till kapitelrubriken (`tabindex=-1`, som platskortet, `panel.js:1183`). Escape stänger först kortet och sedan temat (`docs/produkt/05-ux-oversikt.md`, flöde 8).
- **Fråga 6 (stängsätt):** 2A och 2C lägger inga nya ytor, så de följer dagens stängsätt. 2B gör det inte (se ovan). Jag har inte kört `stangmatning.mjs` i den här uppgiften.

## 4. Del 3: Ikoner och stiliserade bilder

### 4.1 Ikon per tema i Teman-menyn (a)

- **Var:**
  - Menyn (`thememenu.js:45`): lägg till ikon (cirka 32 px) till vänster i `.theme-pick`. Raderna är redan minst 44 px höga (`css/style.css:1513`).
  - Just nu-märket "Tema: …".
  - Temakortets rubrik och bokens omslag.
- **Tillgänglighet:** dekorativ ikon `aria-hidden="true"`, `alt=""` som reservkortet. Namnet för skärmläsare är oförändrat. Ikonens form hjälper den som inte skiljer färger (M5). Kontrast ska mätas (1.4.11, 3:1). Jag har inte mätt den.
- **Data:** nytt fält (förslag `icon`) per tema i `data/teman.json` plus `schemas/teman.schema.json`. Det är en datamodellsändring och kräver DasKrokodils ja. Att hårdkoda id:n i JS strider mot arkitekturregel 2.

**Ikonförslag (min bedömning, DasKrokodil väljer).** Sju av tio finns som egna filer:

| Tema | Befintlig egen ikon i `img/icons/` | Alternativ som kräver licens |
|---|---|---|
| Teknik och medicin | `press` (tryckpress) | Lucide `cog` (kugghjul), `microscope` (mikroskop) |
| Språk och skrift | `scroll` | Lucide `languages`, `scroll-text` |
| Förintelsen (Shoah) | ingen (se nedan) | – |
| Personer | ingen | Lucide `users` |
| Byggnadsverk | `columns` eller `tower` | – |
| Utbildning | `book` | Lucide `graduation-cap` |
| Himlen | `armillary` | `telescope` |
| Mat och grödor | `palm` (svag) | Lucide `wheat` |
| Transport och kommunikation | `ship` | `plane` finns också |
| Miljöhistoria | `mountain-city` (används för klimat) | Lucide `leaf` |

- **Skalle och spruta** (hans förslag): Tablers egna taggar för skull är "death, dead, danger, poison, pirate, halloween, skeleton". Skalle och spruta kan läsas som gift, droger eller pirat i stället för medicin och teknik. Jag rekommenderar kugghjul eller mikroskop, eller en spruta ensam. Det är hans val.
- **Förintelsen:** ingen dekorativ ikon. Mallen för illustrationer säger redan att man inte gör en illustration för Auschwitz eller atombomberna utan DasKrokodils ja (`docs/bilder-ai-illustrationer.md`, sista raden, #1874). Samma försiktighet bör gälla temats ikon. Rekommendation: en enkel punkt eller linje, eller ingen ikon.

### 4.2 Licenser (öppnade och inte öppnade)

Öppnade av mig i den här körningen, med GitHub raw-filen LICENSE:

- **Lucide:** ISC, och MIT för de ikoner som kommer från Feather (LICENSE-filen läst). Jag hämtade och tittade på `syringe`, `skull`, `cog`, `microscope`, `users`, `wheat`, `languages`, `leaf`, `graduation-cap`, `landmark`, `telescope`, `printer`, `scroll-text` och `castle`. De finns, är 24×24 och `currentColor`, och passar de egna ikonerna när strecket sätts till 1,6 (`ikoner.png`). `tooth` finns inte i Lucide (404).
- **Tabler Icons:** MIT. Jag har öppnat licensen och att `vaccine`, `skull` och `dental` finns.
- **Phosphor:** MIT (licensen läst, inga enskilda ikoner öppnade).
- **game-icons.net:** CC BY 3.0 per upphovsperson, enstaka CC0 (bara license.txt läst, inga ikoner öppnade). Stilen är tyngre och fylld, och den kräver namn per upphovsperson. Avråds.
- **Noto Emoji:** bara licensens inledning läst (SIL OFL). Inte bedömd för SVG-filerna.

Inte öppnade: Font Awesome, OpenMoji, Material Symbols, Heroicons, Wikimedia Commons-ikoner och Noun Project.

- **Licensläget i repot:** reglerna i CLAUDE.md namnger CC0, CC BY, public domain och GPL, inte MIT eller ISC. Min bedömning är att MIT och ISC är GPL-3.0-förenliga, men det är inte kontrollerat mot en källa i den här körningen. Därför en fråga till DasKrokodil (nedan). Ikonerna ska då in i `THIRD-PARTY-NOTICES.md` (finns).
- **Billigaste vägen:** använd bara de egna ikonerna för de sju temana som har en, och rita eller välj resten senare.

### 4.3 Omslagsillustration för temat (b)

- **Nivå 1 (rekommenderas):** ett bokomslag av CSS och SVG. Mörk "pärm" med mässingsram, tvåradig kant, hörnornament i CSS och temats ikon prydd i mässing (96 px). Ingen raster, inga faktapåståenden och ingen bilddata. IM Fell English för titeln. Passar observatorietemat (CLAUDE.md, Utseende).
- **Nivå 2 (valfri, senare):** en ritad omslagsbild per tema av en människa med ChatGPT enligt `docs/bilder-ai-illustrationer.md`, 800×600 i WebP, helst under 150 kB, markerad illustration, ladda först när kortet öppnas. En omslagsbild är en ny sorts bildplats, ett eget beslut. Agenter kan inte generera raster (CLAUDE.md, Bilder).
- **Nivå 3:** DasKrokodil ritar själv (SVG eller PNG, licens CC BY 4.0 som datat).

### 4.4 Stiliserade bilder per händelse när foto saknas (c)

- **Regel:** riktig bild först (`docs/referens/bilder.md`, punkt 1). Hans påstående "det finns inget foto så långt tillbaka" är inte kontrollerat: foton av fyndet eller fyndplatsen kan finnas på Commons, och jag har inte sökt. Det ska göras före varje ritad bild.
- **Tre synliga nivåer som alltid märks:**
  1. Bild (foto eller historisk bild) med kredit och licens.
  2. Illustration, märkt (`ff.illustration`, "ILLUSTRATION" syns i `d-0-teman-meny.png`) med bildtexten "Illustration i stil med …, inte en historisk bild".
  3. Grafisk symbol: händelsens ikon (`icon`) eller kategorins, stor i kortets bildplats, märkt "Grafisk symbol", `aria-hidden` (som krigskorten, `funfact.js`).
- **Rekommendation:** börja med nivå 3 för de åtta Teknik-händelser som saknar bild. Då behövs inget nytt innehåll och inget påstående riskeras.
- **Risk med ritade bilder av saker utan källa:**
  - En ritad scen av Mehrgarh (någon som borrar med en pilbåge) antyder teknik som texten inte säger. Texten säger bara att hålen borrades medan personerna levde och att forskarna ser spår av tidig tandvård. Detta bryter mot regel 3 (bilden förmedlar stämning, inte fakta).
  - Säkraste motiv är en schematisk kindtand med ett hål, märkt "Schematisk teckning, inte en avbildning av fyndet".
  - Människoarter: inga ansiktsrekonstruktioner (`docs/referens/bilder.md`, punkt 8).
  - Ordet "rekonstruktion" ska användas bara när bilden gör anspråk på att visa hur något såg ut. Annars "illustration" eller "schematisk teckning".
- **Alt-text:** en illustration får bildtexten som alt-text (`docs/datamodell.md` om `caption`). En grafisk symbol får `alt=""`.
- **Mobil och vikt:** SVG-ikon cirka 0,3–1 kB. Rasterbilder ska bara laddas för det synliga kortet (`loading="lazy"`, bredd och höjd satta). Tio omslag à högst 150 kB påverkar inte start om de laddas först i kortet.

### 4.5 "Menyerna är tråkiga": billiga extra grepp

- **Mini-spann i varje temarad:** en tunn stapel som visar temats tidsspann på hela tidsaxeln (CSS, ingen bild). Man ser att Förintelsen är 32 år och Teknik 9 000 år utan att läsa årtalen.
- **Kort rad om vad temat är,** till exempel första meningen av inledningen. Det kräver att den klipps, och längden är inte kontrollerad. Inte nödvändigt.
- **Samma rad för Turer:** inte undersökt.

## 5. Rangordning

| Prio | Förslag | Storlek | Modell | Kräver DasKrokodils ja? |
|---|---|---|---|---|
| 1 | Rätta `{layer}` (och provet `focus-types.test.mjs:262`, fem språk) | liten | Sonnet medium | nej, ren bugg |
| 2 | Spela hoppar mellan alla händelser i ett tema (1A), Föregående/Nästa, dölj stegraden, växel "Spola tiden" | liten–medel | Sonnet high | ja (Q1, Q2) |
| 3 | Omordna temakortet (2C): inledning och Innehåll först, verktyg i hopfälld "Kartan", linjerna på från start | liten | Sonnet medium | ja (Q3, Q4) |
| 4 | Ikon i Teman-menyn och temakortet, egna ikoner för sju teman, fältet `icon` | liten–medel | Sonnet medium | ja (Q7, Q8) |
| 5 | Kapitelmärken längs tidslinjen i ett tema | medel | Sonnet high | nej (hör ihop med 2) |
| 6 | Boken (2A): omslag, innehåll, kapitelsida med "7 av 30", liggande layout | stor, egen milstolpe | Sonnet high; Opus bara vid datamodellsval (1B) | ja (Q5, Q6) |
| 7 | Grafiska symboler som bild per händelse (nivå 3) | medel | Sonnet medium | ja (Q10) |
| 8 | Ritade omslag eller händelsebilder av människa i ChatGPT | stor, mänskligt arbete | – | ja, per bild (Q10) |

Billigast och mest nytta: 1, 2 och 3. De rättar bugg, klagomål 1 och klagomål 2 utan ny datamodell. Prio 4 ger klagomål 4 billigt.

## 6. Frågor till DasKrokodil (svara ja eller nej)

1. **Ska varje händelse i ett tema vara en hållplats för Spela?** Jag rekommenderar ja (1A, ingen ny data). Alternativet är att historikern väljer "stora" per tema (1B, kräver nytt fält och datamodellsändring).
2. **Ska Spela i temat hoppa och vänta på Fortsätt, som platser, och ha en synlig knapp "Spola tiden" som ger dagens spolning?** Rekommenderar ja (följer beslutet 2026-12-13 #3563, ändrar inget beslut).
3. **Får temakortets ordning ändras** (inledning och lista först, verktygen i en hopfälld rad längst ned)? Rekommenderar ja. Det ändrar placeringen i beslutet 2026-12-12-teman-knapp-och-temakort och kommentaren `panel.js:1128`.
4. **Ska "Visa temats linjer" vara på från början när temat har linjer?** Rekommenderar ja. Det ändrar samma beslut (lagret slås nu på först vid tryck). Lagren återställs vid avslut enligt 2026-12-12-tema-forvarning-och-aterstallning.
5. **Ska orden "Kapitel 7 av 30" användas för temats händelser,** trots att knapparna i dag säger "händelse" (`focus.prevEvent`/`focus.nextEvent`)? Rekommenderar ja i boken, men ordlistan (`docs/produkt/13-ordlista.md`) ska då uppdateras.
6. **Får boken vara en sidopanel eller ett ark (icke-modal) i stället för en mittruta över globen?** Rekommenderar ja.
7. **Får temana få ett ikonfält i `data/teman.json`,** och får vi använda enstaka ikoner ur Lucide (ISC) eller Tabler (MIT) med notering i `THIRD-PARTY-NOTICES.md`? Rekommenderar ja till fältet och ja till egna ikoner först. Externa ikoner bara om de egna inte räcker.
8. **Förintelsen utan dekorativ ikon eller illustration?** Rekommenderar ja.
9. **Skalle och spruta som ikon för Teknik och medicin, eller kugghjul, mikroskop eller tryckpress?** Rekommenderar inte skalle och spruta (tolkas som gift, droger eller pirat); välj något av de andra.
10. **Börja med "Grafisk symbol" för händelser utan bild, och göra ritade bilder bara för de händelser du själv väljer, i ChatGPT enligt `docs/bilder-ai-illustrationer.md`?** Rekommenderar ja.

## 7. ASCII-skisser

### 7.1 Spela hoppar (dator, kapitel 1 efter första tryck)

```
 7051 f.Kr.                                       [ Teman ] [ Sök och följ ] ...
 JUST NU  [Tema: Teknik och medicin x]

                      (globen, Mehrgarh markerad)         +------------------------+
                                                          | Borrade tänder i Mehr- |
                                                          | garh                x  |
                                                          | 7051-4650 f.Kr. (i)    |
                                                          | Mehrgarh, Pakistan     |
                                                          | text ...               |
                                                          | > Källor och osäkerhet |
                                                          | Kapitel 1 av 30        |
                                                          +------------------------+
  FOLJER Teknik och medicin  1 av 30 · Står still
  [ > Fortsätt ] [ < Föregående ] [ Nästa > ] [ Spola tiden ] [ Om temat ] [ Tillbaka till hela tiden ]
  tidslinje:  .  .   .      .    ..   .  .  .  ...   . .   .   (en prick per kapitel, aktuellt = fylld)
```

### 7.2 Omslag och innehåll (dator, sidopanel)

```
 +--------------------------------------------+
 |  [ikon 64 px]                            x |
 |  TEMA                                      |
 |  Teknik och medicin                        |
 |  30 kapitel · 7051 f.Kr.–1989 e.Kr.        |
 |  Ett handplockat urval, inte en heltäck-   |
 |  ande lista, av uppfinningar ... (inled-   |
 |  ningen, hela)                             |
 |  [ Öppna första kapitlet ]  [ Innehåll ]   |
 |  > Innehåll (30)                           |
 |    1  7051–4650 f.Kr.  Borrade tänder ...  |
 |    2  2199–1899 f.Kr.  Sintashta ...       |
 |    ...                                     |
 |  > Kartan (temats linjer: på)              |
 |  Källor: ...                               |
 +--------------------------------------------+
```

### 7.3 Mobil 400 px (halvt ark, kapitelsida)

```
+------------------------------------+
| 7051 f.Kr.     [SV] [Samtidigt][Meny]|
| JUST NU [Tema: Teknik och med.. x]  |
|        (globen)                     |
|====================================|
| TEMA · Kapitel 1 av 30           x |
| Borrade tänder i Mehrgarh          |
| 7051–4650 f.Kr. (i)                |
| text, 3 meningar ...               |
| > Källor och osäkerhet             |
| [ Innehåll ]                       |
+------------------------------------+
| FÖLJER Teknik och medicin · 1/30    |
| [Spela/Fortsätt][‹ Föreg.][Nästa ›] |
| [Spola tiden][Om temat][Tillbaka..] |
| tidslinje med kapitelprickar        |
+------------------------------------+
```

### 7.4 Teman-menyn med ikon

```
 +-------------------------------------+
 | TEMAN                             x |
 | [ikon] Teknik och medicin           |
 |        30 händelser · 7051 f.Kr.–1989|
 |        |==========================| |  (mini-spann på tidsaxeln)
 | [ikon] Språk och skrift             |
 |        37 händelser · 3400 f.Kr.–2009|
 | [    ] Förintelsen (Shoah)          |
 |        35 händelser · 1933–1965      |
 +-------------------------------------+
```

## 8. Tillgänglighet och mobil (sammanfattning per förslag)

- **Spela hoppar:**
  - Vanliga knappar, fokus stannar kvar, pausrutan är en statusrad som läses upp.
  - Lugn rörelse: 0 ms.
  - Knappar på minst 44 px (Följ-raden har `min-height: 44px` på `.focus-event-step`, `css/style.css:2475`, och 48 px yta på mobil).
  - Ingen horisontell scroll mätt i 400×800.
  - Liggande 800×360 behöver mätas, eftersom Följ-raden redan tar två rader där.
- **Boken:**
  - Icke-modal region, fokus till kapitelrubriken vid val ur Innehåll, uppläsning av kapitelbyte.
  - Inga nya ytor att stänga (2A).
  - Text minst 12 px, träffytor 44 px.
  - Ingen sidvändningsanimation.
- **Ikoner:**
  - Dekorativa, `aria-hidden`, form och inte färg som skillnad.
  - Kontrast 3:1 ska mätas.
  - SVG, ingen bilddata att tala om.
- **Ritade bilder:**
  - Alt-text är bildtexten, och märkning "Illustration" eller "Grafisk symbol" är alltid synlig.
  - Rasterbilder laddas lätt först när de visas.

## 9. Inte kontrollerat eller inte gjort

- Safari, Firefox, riktig skärmläsare och riktig pekskärm.
- `tools/anvandartest/stangmatning.mjs` och `kollisionskarta.mjs` (inte körda).
- Vilka tangenter som redan är upptagna.
- Varför tidslinjen inte visar märken i temat, varför klockan visar 7100 när temat börjar 7051, och om Mehrgarh-markören syns under spolningen (i `d-2-spelar.png` syntes ingen).
- Om foton av Mehrgarh-fynden finns fria på Commons (inte sökt).
- Kontrastvärden för ikonerna.
- Om andra teman än Teknik har fler eller färre `major` än jag räknade i skriptet (jag räknade alla tio).
- Hur turläget och dess `MODE_RULES` påverkas om bläddringsraden delas med boken (inte omläst).

Filer jag läst: `/home/user/historia-globen/js/focus/theme.js`, `js/theme-stops.js`, `js/controllers/playback.js`, `js/ui/panel.js`, `js/ui/thememenu.js`, `js/ui/funfact.js`, `js/timeline.js`, `js/i18n.js`, `index.html`, `data/teman.json`, `data/ui/sv.json`, `docs/beslut/2026-12-12-teman-knapp-och-temakort.md`, `2026-12-12-tema-forvarning-och-aterstallning.md`, `2026-12-13-folj-plats-spela-3557.md`, `2026-11-08-temaformat-398.md`, `docs/referens/bilder.md`, `docs/bilder-ai-illustrationer.md`, `docs/ux-review/fynd-som-missades.md`, `docs/produkt/`.

Arbetsfiler: `/tmp/claude-0/s/525771399269/scratchpad/ux-teman/` (bilderna `d-*.png`, `m-*.png`, `l-*.png`, `ikoner.png`, skripten `spela2.mjs`, `detalj.mjs`, `stopp.mjs`).
