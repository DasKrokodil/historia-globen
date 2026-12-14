# Fyndkatalog: användartest med personaagenter, Historia-globen

Datum: 2026-12-11. Fas 3 (syntes) över 25 blinda personakörningar (3 piloter) och en uppmätt kollisionskarta (iPhone 13, iPad, dator).
Underlag: `syntes/loggar/*.md`, `syntes/matning/*.json`, `syntes/kollisionskarta.md`, `syntes/pilotrapport.md`, personakort i `docs/ux-review/personer/`, metoden i `docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md`.
Inget i repot har ändrats. Koden har bara lästs för att namnge filer och kontrollera att fynden inte redan är åtgärdade. Alla filer nedan är kontrollerade med grep/ls.

## Så läser du katalogen

**Bevisnivå** (räknas ärligt, körningar namnges):
- **uppmätt** = ett instrument mätte det (kollisionskartan eller `matning/*.json`).
- **bekräftat** = uppmätt, eller sett av minst två oberoende personor. Samma persona på flera enheter räknas som EN (p12 ×3, p4 ×2, p5 ×2, p8c ×2, p2 ×3 inkl. pilot, p1 ×2). Se även "kod" nedan.
- **hypotes** = en persona/körning. Agenters åsikter är hypoteser tills riktiga användare bekräftat.
- **kod** = jag har läst källkoden och sett att mekanismen finns. Det höjer inte nivån, men visar att beteendet inte är ett testartefakt.

**Allvar:** B = blockerar eller ger fel. V = betydande friktion. Ö = övrigt.
**Kostnad:** S = under en timme, en fil. M = några timmar, flera filer. L = dagar eller kräver beslut/design.
**Mål** M1–M7 enligt `docs/produkt/01-vision-och-mal.md`: M1 förstå samtidighet under en minut, M2 pålitligt innehåll och synliga källor, M3 användbart i skolan, M4 global bredd, M5 fungerar överallt, M6 hållbart för en ensam redaktör, M7 flerspråkigt utan ändrade fakta.
**Ja** = kräver DasKrokodils ja (ändrar utseende, funktion, arkitektur, kategorier eller ett tidigare beslut). Annars "redo". Ny eller ändrad gränssnittstext kräver alltid motsvarande ändring i `data/ui/{sv,en,de,es,fr}.json` (eller `data/vyer.json` för panel- och vytexter, som redan har alla fem språken) i samma pull request.
Rangordning: allvar × räckvidd (personor/enheter) × bevisnivå ÷ kostnad.

Regler jag följt: personor bedömer aldrig fakta (frågor om fakta ligger bara i avsnitt K, utan att avgöra rätt eller fel). Konsolfel 400 i p11-skeptikern (15 st) och p7-kalle (19 st) kommer från en förfrågan till `challenges.cloudflare.com` (Turnstile i förslagsformuläret i testmiljön) och redovisas som observation, inte som fel. Inga citat är påhittade: bara sådant som står i loggarna citeras.

---

## A. Sammanfattning: de fem viktigaste sakerna

1. **Märket "Samtidigt 0" vid start läses som "här finns inget"** (U-01). Minst tio personor tolkade det så. Det följer av startvalet (Händelser av, beslut 2026-12-10), så märkets text kan ändras direkt men själva förvalet kräver ja.
2. **Licens, vem som står bakom och hur urvalet görs ligger gömt** i ihopfälld text efter en lista på 8 855 källor (U-13). Kalle gav upp på licensen och skeptikern hittade inte avsändaren. Texten finns redan; den syns inte.
3. **Dela ger ingen synlig bekräftelse på dator och är svår att hitta på liten telefon** (U-05). Tre personor försökte flera gånger. Delen på mobil är delvis ett testartefakt (inget delningsark i emulerad Chromium), men dator-fallet är verkligt enligt koden.
4. **Tidsresor utan förvarning och utan väg tillbaka:** "Kom igång" flyttar till 1889 (U-02), öppna kort blir kvar med fel år (U-03) och skalbytet "Ny skala: en tiondel ≈ 1200 år" är obegripligt och det saknas "Början/Hem" (U-04). Fyra till fem personor per fynd.
5. **Små texter och kollisioner är uppmätta:** text under 12 px på iPad/dator (U-08, samma som N2 i release 6.7.0 som aldrig rättades), bottenremsans texter som överlappar (U-11) och Turer/Hjälp/För lärare-paneler som täcker tidsreglagets knappar på iPad och dator (U-14).
(Gott om det som fungerar: turer, lektionsläget, källtransparensen och översättningsnotisen. Se G.)

Totalt 30 fyndkort. Bevisnivåer: uppmätt eller bekräftat 19, hypotes 11.

---

## B. Rangordnad lista, topp 30

### 1. U-01 Märket "Samtidigt 0" när Händelser är av
- **Yta:** Start/intro, Samtidigt, Lager.
- **Rubrik:** Märket visar siffran 0 trots att det finns händelser; besökaren tror att det är tomt.
- **Vad hände:** Vid första besöket är Händelser-lagret av (beslut 2026-12-10, `docs/beslut/2026-12-10-startvy-visste-du-2559.md`), märket på Samtidigt-knappen visar "0" och listan säger "Slå på Händelser". Personor läser 0 som "här finns inget".
- **Bevis:** Maria (pilot och dator), Johan, Ida, Sofia (iPhone och dator), Ove, Tuva, Lucia, Marc, Anna, p8a, p8b, p8c, p9, p12 (flera enheter). Minst 10 oberoende personor, alltså **bekräftat**. Mätt: startlänken har `l=funfacts,moments`, alltså Händelser av. Kod: `js/ui/panel.js` rad ~709 sätter `this.count.textContent = '0'` när `eventsOn` är falskt, medan `aria-label` redan säger att lagret är avstängt. I p8a flyttas fokus till Samtidigt-knappen efter "Slå på Händelser" (rad ~718).
- **Vem/var:** alla personor, alla enheter.
- **Bevisnivå:** bekräftat (+ kod). **Allvar:** V. **Mål:** M1, M3.
- **Förslag (före → efter):**
  - Märket när lagret är av: "0" → ett streck eller texten "av" (visuellt `–`, `aria-label` oförändrad "Händelselagret är avstängt."). Alternativ: dölj märket helt tills lagret är på.
  - Rubriktexten i den öppna panelen, `panel.eventsOff` i `data/vyer.json`: "Händelselagret är avstängt." → "Händelser är avstängda, så här visas ingenting ännu." Hjälptexten `panel.eventsOffHelp`: "Slå på Händelser för att se vad som hände." → "Slå på Händelser så ser du vad som pågick samtidigt." Knappen `panel.enableEvents` "Slå på Händelser" behålls.
  - Översätt `eventsOff` och `eventsOffHelp` till en, de, es, fr (nycklarna finns redan där; texterna ändras).
- **Alternativ:** (a) Slå på Händelser vid start (ändrar beslut 2026-12-10, kräver ja). (b) Låt "Visste du?"-kortets rad "Jämför händelser som pågick samtidigt." ha en knapp "Slå på Händelser" som gör det med ett tryck.
- **Filer:** `js/ui/panel.js` (rad ~709–720), `data/vyer.json` (`panel.*`), `index.html` (`#panel-count`), `css/style.css`.
- **Kostnad:** S (märkestext) / M (alternativ b).
- **Ja:** nej för märke och text. Ja om startförvalet ändras (alternativ a).
- **Verifiering:** upprepa p1-pilot (Maria, iPhone) och p6a-pilot: efter ändringen ska ingen persona säga att "inget hände". Mät att `#panel-count` inte visar "0" vid `l=funfacts,moments`.

### 2. U-13 Licens, avsändare och urval är gömda i Källor
- **Yta:** Källor, Meny, Om projektet.
- **Rubrik:** Frågan "vem står bakom och under vilken licens?" har ett svar som ingen hittar.
- **Vad hände:** Kalle sökte licensen och gav upp. Skeptikern kunde inte avgöra vem som äger sidan och ansåg att urvalet inte förklaras. Texten finns, men bara inne i den ihopfällda `<details class="src-method">` ("Hur vi kontrollerar källor"), efter hela källistan (8 855 rader).
- **Bevis:** Kalle, p11-skeptikern. Två oberoende personor, **bekräftat** (+ kod). Kod: `js/ui/sources.js` rad ~170–220 (avsnittet "Om urvalet", `sources.urval.p1–p5`, och licensraden `sources.about`: "Ett hobbyprojekt med öppen källkod (GPL-3.0). Data under CC BY 4.0." plus Lämna förslag, Ko-fi och länk till källkoden). Sofia och Maria berömmer däremot att Källor-registret visar licens och kontrolldatum per källa; alltså fungerar själva registret.
- **Vem/var:** G (Kalle), skeptiker (p11). Alla enheter.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M2.
- **Förslag:** Lägg överst i Källor-arket, före listan, en synlig rad med två länkar som hoppar till rätt avsnitt: "Vem står bakom? · Licens och öppen källkod · Hur urvalet görs". Alternativt flytta `sources.urval` och `sources.about` ut ur `<details>` till en egen, alltid synlig ruta överst. Ny text: "Om projektet: ett hobbyprojekt av en person, utan redaktion. Koden är öppen (GPL-3.0), datan är fri (CC BY 4.0)." (kortare variant av befintliga `sources.about` och `sources.urval.p1`; ny nyckel `sources.topnote` i alla fem språken).
- **Alternativ:** nytt menyval "Om projektet" under "Lär dig" i Mer (kräver ja, ny post i menyn).
- **Filer:** `js/ui/sources.js`, `data/ui/*.json` (`sources.*`), `css/style.css`.
- **Kostnad:** S–M.
- **Ja:** nej för länkrad och synlig ruta överst; ja för nytt menyval.
- **Verifiering:** upprepa p7-kalle (uppgift licens) och p11-skeptikern (uppgift avsändare). Mål: svar inom 3 handlingar.

### 3. U-05 Dela: ingen synlig bekräftelse på dator, svårt att hitta på liten telefon
- **Yta:** Dela, Meny.
- **Rubrik:** Man vet inte om delningen lyckades, och på liten telefon ligger knappen under skärmkanten.
- **Vad hände:** Maria försökte Dela tre gånger (pilot + dator) och gav upp. Johan (pilot, projektor), Sofia (iPhone, dator) och Kalle såg ingen bekräftelse. Pilotens mätning: Dela ligger i Mer under "Hjälp projektet", längst ned; knappens överkant är 694 px av en skärm på 664 px.
- **Bevis:** Maria, Johan, Sofia, Kalle: fyra personor, **bekräftat**. Kod: `js/controllers/address.js` rad ~255–266 använder `navigator.share` bara om `(pointer: coarse)` och `navigator.share` finns; annars `clipboard.writeText` och `status(ui('share.copied'))`; reserv `window.prompt`. `js/main.js` rad ~992–1000 ändrar bara knappens egen text i 2,5 s (och `say(...)` för skärmläsare) inuti den stängda menyn, alltså syns bekräftelsen inte på dator. På en riktig telefon visas troligen ett delningsark, vilket Chromium-emuleringen inte visar (testartefakt). **Dator-fallet är verkligt; mobilfallet är delvis artefakt.**
- **Vem/var:** A, B, E, G. Dator 1440/1366, projektor, iPhone.
- **Bevisnivå:** bekräftat (dator), hypotes (mobil). **Allvar:** V. **Mål:** M3, M5.
- **Förslag:**
  - Visa bekräftelsen där ögat är: använd befintlig besked-rad (`js/controllers/link-notice.js`, #1324) med texten `share.copied`: "Länken är kopierad" → "Länken är kopierad. Klistra in den i ett meddelande." (ny `share.copied`, alla fem språken). Menyn får gärna stängas, raden ligger kvar 4 s.
  - Låt Dela-raden ligga överst i gruppen "Hjälp projektet" (kräver ja om gruppordningen ändras).
- **Alternativ:** ge Dela en egen knapp i övre raden (ändrar utseende, ja). Lärarönskemål: elevlänk eller QR i lektionsläget (ny funktion, ja; texten `teacher.shareText` nämner redan "Dela under Mer: delar du mitt i lektionen börjar de på samma steg", men bara i utskriftsbladet).
- **Filer:** `js/main.js` (rad ~992), `js/controllers/address.js` (rad ~255), `js/controllers/link-notice.js`, `data/ui/*.json` (`share.copied`, `share.manual`, `share.prompt`), `index.html` (Mer-menyn, rad ~190–230).
- **Kostnad:** S (bekräftelse), M (flytt).
- **Ja:** nej för bekräftelsen; ja för ny placering eller QR.
- **Verifiering:** riktig iPhone och Android (se H): tryck Dela, bekräfta att delningsarket syns. Upprepa p1-maria-dator med uppgiften "dela länken".

### 4. U-02 "Kom igång" byter år utan förvarning
- **Yta:** Start/intro.
- **Rubrik:** Introduktionen flyttar besökaren till 1889 och ger ingen väg tillbaka.
- **Vad hände:** Steg 1 kallar "Börja med en händelse på globen" men introduktionen sätter året till 1889 (Eiffeltornet). Besökaren tappar sin plats i tiden. "Hoppa över" ger olika resultat enligt piloten.
- **Bevis:** Maria (pilot, steg 4 och 7), Nora, Kalle, p12. Fyra oberoende personor, **bekräftat** (+ kod). Kod: `js/ui/intro.js` + `js/main.js` rad ~818–832: `open()` anropar `onStart(data.year)` så att `timeline.year = 1889`, utan att spara tidigare år. `data/intro.json` steg 3: "Du står kvar på 1889" (säger det, men först efteråt). Funktionen att hoppa tillbaka (#997) finns i `js/controllers/jump-back.js`.
- **Vem/var:** A, C, G. iPhone, dator.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1.
- **Förslag:**
  - Text i `data/intro.json`, steg 1 (före → efter): "Börja med en händelse på globen." → "Vi hoppar till 1889, året då Eiffeltornet invigdes. Du kan hoppa tillbaka när du vill." (alla fem språken i `data/intro.json`).
  - Visa jump-back-raden ("Tillbaka till 1325") när introduktionen stängs, så att man kan återvända med ett tryck.
- **Alternativ:** introduktionen visar exemplet utan att flytta året (ändrar funktionen, ja).
- **Filer:** `js/ui/intro.js`, `js/main.js` (rad ~818), `data/intro.json`, `js/controllers/jump-back.js`.
- **Kostnad:** S (text) / M (jump-back).
- **Ja:** nej för texten; ja om året inte längre ska flyttas.
- **Verifiering:** upprepa p1-pilot och p3-ida (hon letade "Börja här"): ska kunna återvända till startåret på 1 handling.

### 5. U-03 Ett öppet kort ligger kvar med fel år
- **Yta:** Detaljkort, Tidslinje.
- **Rubrik:** Kortet visar 1324 när reglaget står på 1889.
- **Vad hände:** Kortet för Tenochtitlan 1325 låg kvar vid 1889 och pyramidkortet vid 3001 f.Kr.; det täcker kartan och ger intrycket att kortet gäller "nu".
- **Bevis:** Maria, Nora, p12 (dator, iPad, iPhone). Tre oberoende, **bekräftat**. Inget uttryckligt beslut hittat som kräver att kortet blir kvar.
- **Vem/var:** A, C, F. Mobil och dator.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1.
- **Förslag:** Antingen stäng kortet när året flyttas mer än ett par år från händelsen, eller märk det: rubrikraden får "Från 1324" tydligt före titeln. Kort före/efter: "Mansa Musa i Kairo" → "Mansa Musa i Kairo (1324, du står nu på 1889)". Ny nyckel i `data/ui/*.json`, alla fem språken.
- **Alternativ:** behåll kortet och lägg till knappen "Gå till 1324" (finns redan som begrepp i Dagens citat: "Gå till …").
- **Filer:** `js/ui/panel.js` (kortet byggs kring rad ~1225–1260), `js/controllers/detail-focus.js`, `js/main.js`.
- **Kostnad:** M.
- **Ja:** ja (ändrar funktion).
- **Verifiering:** upprepa p1-pilot och p12-rastlos-dator: öppna kort, flytta år, kortet ska stängas eller märkas.

### 6. U-04 Skalbytet är fackspråk, och Början/Hem saknas
- **Yta:** Tidslinje.
- **Rubrik:** "Ny skala: en tiondel ≈ 1200 år (förut 71)" förklarar inget, och ett svep landar oförutsägbart.
- **Vad hände:** Texten dyker upp när man drar och försvinner; sveep hamnar på 214 e.Kr., 2302 f.Kr., 2467 f.Kr. Nora hittade inte "Början".
- **Bevis:** Maria (pilot, dator), Nora, Tuva, p12. Fyra oberoende, **bekräftat**. Kod: `js/timeline.js` rad ~236–254 (`_showScale`), strängar `scale.new`, `scale.here`, `scale.hereIn` i `data/ui/sv.json` rad 737–740. Årshoppsrutan (tryck på året) har epoker och "Idag 2026 e.Kr." men hittas inte.
- **Vem/var:** A, C, F. Alla enheter.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1, M5.
- **Förslag (före → efter):**
  - `scale.new` "Ny skala: en tiondel ≈ {n} år (förut {m})" → "Nu är hela reglaget ungefär {total} år. Förut {prev}." (ny placeholder, kräver att `timeline.js` räknar totalen; annars: "Här är reglaget glesare: en tiondel är nu cirka {n} år.")
  - `scale.here` "Här är en tiondel av tidslinjen ≈ {n} år" → "Här är en tiondel av reglaget cirka {n} år."
  - Låt tipset `tip.year` "Dra här för att byta år" nämna året som knapp: "Dra, eller tryck på året för att hoppa."
  - Alla fem språk.
- **Alternativ:** liten knapp "Hem" (till startåret) intill reglaget (ny funktion, ja).
- **Filer:** `js/timeline.js`, `data/ui/*.json` (`scale.*`, `tip.year`), `index.html` (rad ~655–685).
- **Kostnad:** S (text), M (Hem-knapp).
- **Ja:** nej för texten, ja för ny knapp.
- **Verifiering:** upprepa p1-pilot och p6a-pilot: "gå till år 0" och "hitta början".

### 7. U-08 Text under 12 px utanför mobil
- **Yta:** Tillgänglighet, Lager, Tidslinje, Språk.
- **Rubrik:** 12-pixelsregeln gäller bara under 760 px bredd.
- **Vad hände:** `css/style.css` höjer små texter till 12 px bara inom `@media (max-width: 760px)` (rad ~3305–3320). På iPad och dator är `.tick` 10,5 px (rad ~1531), `.view-chip-desc` 11 px (564), `.layer-heading`/`.layer-note` 11 px (531–532), `.focus-sort-label` 10,5 px (490), `.jump-label`/`.jump-epoch-year` 11 px (251/277), `.teacher-lesson-meta` 11 px (1053), `.lang-beta` 10,5 px (2859) och `.extra-label` 10,5 px versaler (2966).
- **Bevis:** uppmätt (dator Lager 12 texter, iPad Lager 9, iPad Sök 4, dator start 3; iPhone Språk bêta 10,5 px, årshopp 11 px). Personor: Sofia (dator 1366), Ove, Johan (projektor), p8c, p9, Nora. Samma som N2 i `docs/forstudier/2026-12-06-release-6-7-0.md`, aldrig åtgärdad.
- **Vem/var:** D, E, H, J. iPad, dator, projektor, zoom/lågsyn.
- **Bevisnivå:** uppmätt + bekräftat. **Allvar:** V. **Mål:** M5.
- **Förslag:** Sätt golvet 12 px för all text som bär information (undantag: dekor). Före → efter: `.tick { font-size: 10.5px }` → `12px`, `.view-chip-desc { 11px }` → `12px`, `.layer-heading`/`.layer-note` → `12px`, `.extra-label` → `12px`. Alternativt flytta regeln ut ur media-frågan. Kontrollera att etiketter inte överlappar på tidsskalan.
- **Alternativ:** zoomalternativ i Inställningar (finns? kontrollera, ja om nytt).
- **Filer:** `css/style.css` (rader ovan).
- **Kostnad:** S–M (effekt på tidsskalans tick-täthet).
- **Ja:** nej (mätt fel, ändrar bara storlek). Notera dock att Rikard gillar stilen; storleksökning är inte stilbyte.
- **Verifiering:** kör om kollisionskartan "text <12 px" på iPad och dator: ska ge 0 (utom bestämda undantag).

### 8. U-11 Bottenremsans texter krockar och fastnar
- **Yta:** Tidslinje.
- **Rubrik:** Skalnoten ligger över tipset, och markeringsnoten blir kvar för alltid.
- **Vad hände:** "…en tiondel ≈ 71 år" överlappar "Dra här för att byta år". En gammal rad, "The Hanseatic League emerges 1159–1669", låg kvar längst ned i p12.
- **Bevis:** Maria, p12 (dator, iPad, iPhone). Två oberoende, **bekräftat** (+ kod). Kod: `css/style.css` rad ~1425–1460 lägger `.year-tip`, `.timeline-scale-note`, `.timeline-legend`, `.timeline-mark-note` i samma remsa; legenden döljs bara när tipset eller skalnoten visas, men tipset och skalnoten döljer inte varandra. `.timeline-mark-note` har ingen tidsgräns (rad ~1516). `js/timeline.js` rad ~646–690: `show(mark)` skriver `markNote.textContent = mark.label` vid pointerdown/focus/click och döljer den aldrig.
- **Vem/var:** A, F. Alla enheter.
- **Bevisnivå:** bekräftat. **Allvar:** Ö (läsbarhet). **Mål:** M5.
- **Förslag:** Låt max en av de tre raderna synas åt gången (ordning: markeringsnot, skalnot, tips, legend). Dölj markeringsnoten efter 4 s (`setTimeout` + `aria-live` oförändrad). Ingen ny text.
- **Alternativ:** flytta tipset ovanför reglaget.
- **Filer:** `js/timeline.js` (rad ~236 och ~646), `css/style.css` (rad ~1425–1520), `index.html` (rad ~655–685).
- **Kostnad:** S.
- **Ja:** nej.
- **Verifiering:** upprepa p12-rastlos-dator (steg med Hansan) och Maria (dator, år 1889 skalnot): inga överlappande rader.

### 9. U-06 "Visste du?"-kortet täcker globen vid start på liten skärm
- **Yta:** Start/intro.
- **Rubrik:** På iPhone är 38 % av ytan fri globe vid start.
- **Vad hände:** Mätt fri glob: iPhone 38 % vid start (31 % med kortet utfällt), iPad 48 %, dator 44–81 %. Kortet är öppet vid start enligt beslut 2026-12-10. Personor beskriver också en mörk platta eller fyrkant över globen på iPhone.
- **Bevis:** uppmätt (fri yta). Personor: Maria, Tuva, Lucia, Johan (iPad), Ida, p12, p8c, Ove. Den mörka plattan sågs av Maria, Tuva, Lucia, p12 (iPhone): **kan vara ett artefakt av emulerad WebGL (SwiftShader) och måste bekräftas på riktig telefon**.
- **Vem/var:** A, F, G. iPhone, iPad.
- **Bevisnivå:** uppmätt (yta), hypotes (platta). **Allvar:** V. **Mål:** M1, M5.
- **Förslag:** Starta kortet som en hopfälld flik på små skärmar (<=760 px): "Visste du? 1" med liten pil, öppet vid tryck (ändrar beslut 2026-12-10). Behåll öppet vid start på bredare skärm.
- **Alternativ:** låt kortet börja öppet men gå till hopfällt efter första dragning av globen.
- **Filer:** `js/ui/funfact.js`, `css/style.css` (`.funfact`, `.ff-min`, `.ff-handle`), `data/vyer.json` (`samtidigt`).
- **Kostnad:** M.
- **Ja:** ja (beslut 2026-12-10 och #1867 säger att kortet är öppet vid start med avsikt).
- **Verifiering:** riktig iPhone: syns plattan? Därefter upprepa p1-pilot med lägre kort.

### 10. U-07 Samtidigt-listan är svårläst
- **Yta:** Samtidigt.
- **Rubrik:** Lite utrymme, oförklarad förvald region, siffror som inte stämmer med varandra, avklippt flikrad.
- **Vad hände:** (a) litet rullfönster på liten skärm (Maria, Nora, p8c: ca 120 av 400 px i zoom 200). (b) Förvald flik "Amerika" utan förklaring: koden väljer regionen med flest pågående händelser (`js/ui/panel.js` rad ~790–880). (c) Flikarnas siffror inkluderar "nära" och summerar inte till märket (Nora, Sofia, Lucia, p12 iPad: "6 men 2 rader"). (d) Pyramiderna (Afrika) syns inte när panelen öppnas på Europa (Maria, pilot). (e) Flikraden är klippt vid högerkanten utan antydan om rullning (Lucia, p12, p8c ×2).
- **Bevis:** Maria, Nora, Sofia, Lucia, p12, p8c: **bekräftat** (olika delar av fyndet; flikraden = tre personor).
- **Vem/var:** A, C, E, H. iPhone, Android, iPad, zoom.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1, M5.
- **Förslag:** (1) Gradient eller fadekant vid högra flikkanten (S). (2) Kompaktare huvud på liten skärm (Samtidigt-rubrik och sammanfattning på en rad) så att listan får minst 4 rader (M). (3) Text i flikarna skiljer "pågår" och "nära": före "{inside} pågår, {near} nära" behålls (`panel.summary` finns). (4) Förklaring av förvald flik, ny rad: "Visar {region}, där mest pågår just nu." (ny nyckel `panel.defaultRegion`, `data/vyer.json`, alla fem språken).
- **Alternativ:** en flik "Alla" (strider mot beslut #1782, alternativ C, kräver ja).
- **Filer:** `js/ui/panel.js`, `css/style.css` (panelens `max-height`), `data/vyer.json`.
- **Kostnad:** S (fade) – M.
- **Ja:** nej för (1)–(4); ja för "Alla".
- **Verifiering:** upprepa p8c-lagsyn-fargblind-android och p12-rastlos-ipad: kan flikraden rullas, förstås siffrorna?

### 11. U-14 Paneler täcker tidsreglagets knappar på iPad och dator
- **Yta:** Turer, Hjälp, För lärare, Tidslinje.
- **Rubrik:** Spela/paus, "10 år framåt" och nivåknappen ligger under öppna paneler.
- **Vad hände:** Mätt överlapp mellan `footer.timebar` och panelerna: iPad turer 25 724 px², hjälp 18 514, för lärare 57 000; dator turer 43 384, hjälp 37 400, för lärare 41 800. Täckta knappar: "10 år framåt", "100 år framåt", "25 år/s" och nivåknappen "3000 f.Kr.–i dag". På iPad för lärare täcks knappen "Starta som lektion: Hur föll Aztekriket?" (141×44). p12 på iPad kunde inte pausa (steg 30), p12 på dator steg 7.
- **Bevis:** uppmätt (iPad, dator). Personor: p12 (flera enheter, räknas som en). Om överlappet är avsikt (paneler ovanpå reglaget) är oklart.
- **Vem/var:** B, F, K. iPad, dator.
- **Bevisnivå:** uppmätt. **Allvar:** V. **Mål:** M3, M5.
- **Förslag:** Begränsa panelens höjd till ytan ovanför `footer.timebar` (`max-height: calc(100vh - <timebar-höjd> - <rubrik>)`) på bredd >760 px och låt panelen rulla internt. Ingen ny text.
- **Alternativ:** lyft tidsreglaget över panelerna (z-index, ändrar lagerordning, `--z-tidslinje`, ja).
- **Filer:** `css/style.css` (`.help-card` rad ~995, `.teacher-card` rad ~1023, turpanelen, `--z-*` rad 30–52).
- **Kostnad:** M.
- **Ja:** nej (mätt fel). Ja om lagerordningen ändras.
- **Verifiering:** kör om kollisionskartan för iPad och dator: överlapp med `footer.timebar` ska vara 0 px² för Turer, Hjälp och För lärare.

### 12. U-15 Källexpansion hamnar under kanten, "Rapportera faktafel" ligger längst ned
- **Yta:** Detaljkort, Källor.
- **Rubrik:** Man fäller ut källor men ser inget hända, och (i)-förklaringen ligger långt bort.
- **Vad hände:** Källistan i kortet fälls ut nedanför synfältet. "Rapportera faktafel" ligger i botten av ett rullande kort (Kalle: hittade det på 8 handlingar). Formuläret visar en Cloudflare-ruta i testmiljön (observation, inte fel).
- **Bevis:** Sofia (iPhone), Tuva, Kalle, p11-skeptikern: fyra personor, **bekräftat**. Kod: i `js/ui/panel.js` finns `scrollIntoView` på rad 862, 1250 och 1413 men inte för källfliken.
- **Vem/var:** E, G, F.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M2.
- **Förslag:** `scrollIntoView({ block: 'nearest' })` när källistan fälls ut; flytta "Rapportera faktafel" in i samma rad som "Källor". Ingen ny text om raden redan finns (kontrollera `data/ui/sv.json`).
- **Alternativ:** fäst "Rapportera faktafel" som ikon i kortets övre rad (utseende, ja).
- **Filer:** `js/ui/panel.js` (rad ~1225–1260), `js/ui/feedback.js`.
- **Kostnad:** S.
- **Ja:** nej.
- **Verifiering:** upprepa p5-sofia-iphone13 uppgiften "visa källa" och p7-kalle "rapportera fel".

### 13. U-16 Kortets text ligger gömd under en stor bild
- **Yta:** Detaljkort.
- **Rubrik:** Texten syns inte; "kortet verkar sluta vid bilden".
- **Vad hände:** Stor bild fyller kortet; texten kräver rullning utan antydan.
- **Bevis:** Anna (de), Marc (fr), Ove, Kalle, Maria (dator): fem personor, **bekräftat**.
- **Vem/var:** A, G, K. Mobil och dator.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1, M2.
- **Förslag:** Begränsa bildhöjden (`max-height: 35vh` på bredd <=760 px) eller visa en tunn rullskugga längst ned. Ingen ny text.
- **Alternativ:** flytta bilden efter första stycket (utseende, ja).
- **Filer:** `css/style.css` (`.detail-card` rad ~782–800, bildklass), `js/ui/panel.js`.
- **Kostnad:** S.
- **Ja:** nej för begränsning och skugga.
- **Verifiering:** upprepa Anna (de) och Marc (fr): kan de läsa texten utan att rulla först?

### 14. U-17 Turlistan: "Starta turen" hamnar under skärmkanten
- **Yta:** Turer.
- **Rubrik:** När en tur fälls ut syns inte knappen.
- **Vad hände:** `details.tour-row` öppnas utan att scrolla in.
- **Bevis:** Lucia (es, iPhone), p12 (dator och iPhone): två oberoende, **bekräftat** (+ kod). Kod: `js/ui/tour.js` saknar `scrollIntoView` (grep gav inga träffar).
- **Vem/var:** F, K. iPhone, dator.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M3.
- **Förslag:** Efter `details.open = true`: `row.scrollIntoView({ block: 'nearest' })`. Ingen ny text.
- **Filer:** `js/ui/tour.js` (turlistan, rad ~160–235).
- **Kostnad:** S.
- **Ja:** nej.
- **Verifiering:** upprepa p10b-lucia-es-iphone13 och p12-rastlos-iphone13: "Starta turen" ska synas utan rullning.

### 15. U-10 Tomma rubriker i lektionsläget
- **Yta:** Lektionsläge, Meny.
- **Rubrik:** "För skolan" och "Utforska" står kvar utan innehåll.
- **Vad hände:** Rubrikerna finns men raderna under är dolda.
- **Bevis:** Johan (pilot), Elias (iPhone och liggande, räknas som en): två oberoende, **bekräftat** (+ kod). Kod: `css/style.css` rad 1202–1204 döljer knapparna (`.view-mode`, `#btn-layers` …) men inte `.extra-label`/`.action-label`.
- **Vem/var:** B, D.
- **Bevisnivå:** bekräftat. **Allvar:** Ö. **Mål:** M3.
- **Förslag:** Lägg `.extra-label, .action-label { display: none }` i lektionsregeln (före → efter: tom rubrik → ingen rubrik). Ingen ny text.
- **Filer:** `css/style.css` (rad 1202–1204, `.extra-label` rad 2966, `.action-label` rad 368).
- **Kostnad:** S.
- **Ja:** nej.
- **Verifiering:** upprepa p2-johan (projektor) och p4-elias-iphone13: Mer-menyn i lektionsläge utan tomma rubriker.

### 16. U-18 Första intrycket: ingen rad som säger vad sidan är, och för mycket jargong
- **Yta:** Start/intro.
- **Rubrik:** Besökaren förstår inte vad sidan är eller vad knapparna betyder.
- **Vad hände:** Nora behövde 20–30 s; Ove, Lucia, Marc, Anna och Johan (projektor) önskade en mening om vad sidan är; Ida letade "Börja här". Ord som inte förstods: "Fun facten: källkontrollerad", "Samtidigt", "Lager", "Sök och följ", "Upptäcktsresor", "25/s", "Visste du? 1".
- **Bevis:** Nora, Maria, Johan, Ove, Tuva, Ida, p9, Lucia, Marc, Anna: minst åtta oberoende, **bekräftat**.
- **Vem/var:** alla.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1.
- **Förslag:** En rad överst i startvyn: "Dra i tiden och se vad som hände samtidigt i världen." (ny nyckel, alla fem språk). Byt de mest otydliga namnen först: "Fun facten: källkontrollerad" → "Visste du?: kontrollerad mot källor"; "25/s" → "25 år per sekund". Rör inte kategorier eller menynamn utan ja.
- **Alternativ:** byta namn på "Sök och följ", "Lager" (utseende, ja).
- **Filer:** `data/ui/*.json`, `index.html`, `js/ui/funfact.js`, `js/ui/intro.js`.
- **Kostnad:** S (text) – M.
- **Ja:** nej för texten; ja för omdöpta menyer.
- **Verifiering:** upprepa p6a-pilot och p1-pilot: "vad är det här?" inom 10 s.

### 17. U-19 Symboler på kartan saknar teckenförklaring
- **Yta:** Lager, Turer, Detaljkort.
- **Rubrik:** Kors, hammare och skära, bägare och siffercirklar förklaras inte.
- **Vad hände:** Personor frågar vad symbolerna betyder; kartetiketter överlappar eller klipps under korten (Johan projektor "Lahoreresolut…", Marc, Anna, p12 dator).
- **Bevis:** Ida, Johan, Ove, Elias, p8c ×2, Maria (symboler); Johan, Marc, Anna, p12 (etiketter): **bekräftat** (>=7 personor).
- **Vem/var:** C, D, B, H.
- **Bevisnivå:** bekräftat. **Allvar:** V. **Mål:** M1, M5.
- **Förslag:** Teckenförklaring i Lager-menyn, ny nyckel `legend.symbols` ("Kors: religion. Hammare och skära: stat. Siffra i cirkel: antal samlade händelser" - kontrollera innebörden mot `js/ui/legend.js` innan text skrivs, se avsnitt K). Fem språk.
- **Alternativ:** symbolförklaring som tooltip.
- **Filer:** `js/ui/legend.js`, `data/ui/*.json`, `js/layers/`.
- **Kostnad:** M.
- **Ja:** ja (ny UI).
- **Verifiering:** upprepa Ida (iPad) och p8c-lagsyn-fargblind-android: kan de förklara en symbol?

### 18. U-20 Språkbyte laddar om sidan och Platt karta blir glob igen
- **Yta:** Språk.
- **Rubrik:** Vyn återställs vid språkbyte.
- **Vad hände:** Efter språkbyte gick Platt karta tillbaka till glob (p12, dator ×2, iPad ×2). Varningen vid språkbyte visas bara på målspråket.
- **Bevis:** p12 (en persona, flera enheter): hypotes, men **kod bekräftar**. `js/i18n.js` rad ~8, 233–246 gör `location.reload()` och sparar bara året i sessionStorage. `js/url-state.js` (y, y2, p, c, f, l, k, g, t, s, u, m) bär inte glob/platt vy eller Upptäcktsresor-stil. Escape-flippen (p12 iPad, en gång) har jag inte kunnat förklara.
- **Vem/var:** F, K.
- **Bevisnivå:** hypotes (+ kod). **Allvar:** Ö. **Mål:** M7, M5.
- **Förslag:** Spara vyn (glob/platt) och Upptäcktsresor-stilen i sessionStorage före omladdning, precis som året. Ingen ny text. Varningstexten: visa den både på nuvarande och målspråk (lågprio).
- **Alternativ:** lägg vy i URL-hashen (ändrar datamodell, ja).
- **Filer:** `js/i18n.js`, `js/url-state.js`, `js/main.js`.
- **Kostnad:** S–M.
- **Ja:** nej för sessionStorage; ja för hash.
- **Verifiering:** upprepa p12-rastlos-dator: Platt karta, byt språk.

### 19. U-21 Översättningar: tilltal, engelska rester, versaler
- **Yta:** Språk.
- **Rubrik:** Inkonsekventa översättningar.
- **Vad hände:** Du/Sie-blandning ("Schalte Ereignisse ein" i de, Anna; "Activa Acontecimientos" i du-form blandat med usted i es, Lucia). "Fun Fact"/"Fun facten" kvar på engelska (Anna, p8a, p8b). Engelsk kartetikett "Mali Empire" (Anna, Marc). "nach Mekka Kairo" (Anna). "LIEF ZU DIESER ZEIT", "neue Skala" (Anna). "XIVE SIÈCLE" i versaler (Marc). Mansa Musa/Moussa (Marc). Titeln "Historia-globen" oöversatt (Marc, p12). BETA/bêta förvirrar (Ove, p12). Knappar bryts på två rader i de/en (Ove, p12).
- **Bevis:** Anna, Lucia, Marc, Ove, p10a/b/c, p12: **bekräftat** (flera språk, flera personor).
- **Vem/var:** K.
- **Bevisnivå:** bekräftat. **Allvar:** Ö (M7). **Mål:** M7.
- **Förslag:** En översättningsrunda mot `docs/ordlista-oversattning.md` och beslut `docs/beslut/2026-11-08-tilltal-efter-alder.md` (Sie/usted/vous, du bara för elever <=13). Ändra aldrig fakta.
- **Filer:** `data/ui/{de,es,fr,en}.json`, `data/vyer.json`, `data/oversattning.json` (kör `python3 tools/oversattning.py`).
- **Kostnad:** M.
- **Ja:** nej (översättningspass).
- **Verifiering:** upprepa p10a-p10c efter passet.

### 20. U-09 Lärarvägen: Turer saknar årskurs och tid, För lärare ligger i Mer
- **Yta:** Turer, Lektionsläge.
- **Rubrik:** Läraren hittar inte rätt väg direkt.
- **Vad hände:** Johan gick först fel, frågade "tur eller lektion?" och ville filtrera. Ida (annan uppgift) hittade turen. "För lärare" ligger i Mer > För skolan.
- **Bevis:** Johan (pilot och projektor): en persona, **hypotes** (stark). Ida (hittade själv).
- **Vem/var:** B, D.
- **Bevisnivå:** hypotes. **Allvar:** V. **Mål:** M3.
- **Förslag:** Visa årskurs och tid även på hopfällda turrader (data finns per lektion i För lärare). Förklara skillnaden med en rad: "Tur: du bläddrar själv. Lektion: läraren leder, med quiz." (kontrollera mot `docs/produkt`, se K-listan). Fem språk.
- **Alternativ:** flytta "För lärare" högre upp i Mer (ja).
- **Filer:** `js/ui/tour.js`, `js/ui/teacher.js`, `js/ui/lesson.js`, `data/routes/`.
- **Kostnad:** M.
- **Ja:** ja (ändrar Turer-listans utseende).
- **Verifiering:** riktig lärare i observation (se H); annars upprepa p2-johan.

### 21. U-22 Lektionsläge: liggande mobil, avslut och framsteg
- **Yta:** Lektionsläge.
- **Rubrik:** Text och Nästa syns inte samtidigt i liggande; avslutet saknar sammanfattning.
- **Vad hände:** Elias (iPhone liggande, 105 s): "ingen synlig knapp". Klar öppnar bara "Lämna lektionen?" utan quiz eller sammanfattning. Framstegsstrecken går inte att trycka på: 13 tryck för att gå tillbaka. Hjälp hamnar under lektionskortet. Johan: bildkortet öppnas automatiskt och täcker kartan.
- **Bevis:** Elias (en persona, två enheter), Johan: **hypotes**. Tryckfel mätt: 1 dött klick på framstegsstrecken (p4-iphone).
- **Vem/var:** B, D.
- **Bevisnivå:** hypotes. **Allvar:** V. **Mål:** M3.
- **Förslag:** Sticky "Nästa" i liggande, framstegsstreck som tryckbara.
- **Filer:** `js/ui/lesson.js`, `css/style.css`.
- **Kostnad:** M–L.
- **Ja:** ja (ändrar lektionsläget).
- **Verifiering:** upprepa p4-elias-iphone13-liggande på en riktig telefon.

### 22. U-12 Små träffytor på mobil
- **Yta:** Tillgänglighet.
- **Rubrik:** Flera mål är mindre än 44 px.
- **Vad hände:** Uppmätt (iPhone): `.gcluster` 28×28, `.detail-close` 30×30, `.review-info.unc-mark` 24×24, Sök-chips 38–40 px höga, inställningarnas kryssrutor 16×16, `#range-open` 112×24, `.ff-handle` 358×36. iPad: `ff-min` 26×26, `level-btn` 32 px, `teacher-lesson-copy` 98×24, Sök-chips 40, 42 små mål i Upptäcktsresor. Upptäcktsresor på iPhone: 39 små mål, 33 täckta.
- **Bevis:** uppmätt. Personor: Maria (fel tryck på "−100", "Stäng" i pilot, delvis artefakt av dubbelstor skärmbild).
- **Vem/var:** D, F, J.
- **Bevisnivå:** uppmätt. **Allvar:** Ö. **Mål:** M5.
- **Förslag:** Höj träffytor med `::after`-utvidgning till 44×44 (utan att ändra utseendet). Kryssrutor: etiketten som träffyta.
- **Filer:** `css/style.css`.
- **Kostnad:** M.
- **Ja:** nej.
- **Verifiering:** kör om kollisionskartan: "små mål" ska gå ned.

### 23. U-23 "Visste du?"-pausen och uppspelningen
- **Yta:** Samtidigt, Uppspelning.
- **Rubrik:** Pausbanderollen kapas, inget nytt kort syns, uppspelning passerar händelser.
- **Vad hände:** "Pausad vid ett nytt Visste du?-kort, fortsätter om 13 …" klipps av, och inget nytt kort syns när ett detaljkort är öppet (Tuva, p12). Uppspelning gick förbi Cannae/Zama utan paus trots "Pauser: Krigets händelser" (Maria, dator). Uppspelningen hoppade till 1521 utan att märkas (p12).
- **Bevis:** Tuva, Maria, p12: **bekräftat** för banderollen (Tuva + p12), hypotes för resten.
- **Vem/var:** A, F.
- **Bevisnivå:** hypotes–bekräftat. **Allvar:** Ö. **Mål:** M1.
- **Förslag:** Låt banderollen radbrytas, och stäng detaljkortet när uppspelningen pausar för ett nytt kort. Text `playback.pause...` (kontrollera nyckel i `data/ui/sv.json`).
- **Filer:** `js/controllers/playback.js`, `js/ui/funfact.js`, `css/style.css`.
- **Kostnad:** M.
- **Ja:** nej för radbrytning; ja för stängning.
- **Verifiering:** upprepa Tuva (iPhone) och Maria (dator).

### 24. U-24 Sök: Enter på "Mali" hoppar till modernt land utan träfflista
- **Yta:** Sök.
- **Rubrik:** Man ser inte vad som finns, bara att landet öppnas.
- **Vad hände:** "Mali" + Enter gick direkt till det moderna landet (Sofia iPhone och dator). Gammal sökning ("pyramid") låg kvar (Maria dator; p9 tyckte det var bra). "Rom" ger Rumänien först (p12). Menyn kommer ihåg rullposition (Sofia).
- **Bevis:** Sofia (en persona, två enheter), Maria, p12: **hypotes** för Mali, Rom.
- **Vem/var:** E, A.
- **Bevisnivå:** hypotes. **Allvar:** Ö. **Mål:** M4.
- **Förslag:** Enter på sökfältet markerar första träffen men visar listan; tydligare rad "Mali (rike, 1235–1670)" kontra "Mali (land)".
- **Filer:** `js/ui/focusmenu.js`, `js/controllers/focus.js`.
- **Kostnad:** M.
- **Ja:** ja (ändrar sökbeteende).
- **Verifiering:** upprepa p5-sofia.

### 25. U-25 Skärmläsare: ca 75 reglagemarkeringar heter "Visste du?"
- **Yta:** Tillgänglighet, Tidslinje.
- **Rubrik:** Identiska namn och inget värde på reglaget.
- **Vad hände:** p8b (simulerad skärmläsare) hittar cirka 75 knappar med samma namn. Reglaget saknar värdetext. Status behåller "Om händelsen" efter att kortet stängts. Turstegens uppläsning dubbleras. "Händelsen: källkontrollerad" är jargong. Skillnad mellan synlig "×"/"+1" och tillgängligt namn "Stäng"/"1 år framåt" (troligen verktygsdrivet).
- **Bevis:** p8b: **hypotes** (+ kod: `js/layers/index.js` rad 22 ger alla funfact-markeringar `label: ui('tlegend.funfact')` utan år).
- **Vem/var:** H.
- **Bevisnivå:** hypotes (+ kod). **Allvar:** V (för H). **Mål:** M5.
- **Förslag:** Namn per markering: "Visste du?, {år}" (före: "Visste du?" → efter: "Visste du? 1325"). Ge reglaget `aria-valuetext` ("år 1325 e.Kr."). Fem språk för formatsträngen.
- **Filer:** `js/layers/index.js` (rad 22), `js/timeline.js` (rad ~646–690), `data/ui/*.json`.
- **Kostnad:** S–M.
- **Ja:** nej.
- **Verifiering:** riktig skärmläsare (VoiceOver/TalkBack) i H.

### 26. U-26 Tangentbord: fokus flyttas oväntat
- **Yta:** Tillgänglighet.
- **Rubrik:** Fokus hoppar efter "Slå på Händelser", faller bort i introduktionen, och Tab-ordningen är lång.
- **Vad hände:** Efter "Slå på Händelser" flyttas fokus till Samtidigt-knappen (kod: `js/ui/panel.js` rad ~718). Panelen ligger efter "Mer" (7 Tab). Pil ned gör inget i Mer-menyn. Fokus tappas vid introduktionens steg 3. Fokusringen på globens canvas är knappt synlig.
- **Bevis:** p8a: **hypotes** (+ kod).
- **Vem/var:** H.
- **Bevisnivå:** hypotes. **Allvar:** V (för H). **Mål:** M5.
- **Förslag:** Behåll fokus på knappen "Slå på Händelser" (flytta inte), pilknappar i Mer-menyn, återställ fokus efter introduktionssteg.
- **Filer:** `js/ui/panel.js`, `js/ui/intro.js`, `js/surfaces.js`, `css/style.css`.
- **Kostnad:** M.
- **Ja:** nej.
- **Verifiering:** upprepa p8a-tangentbord.

### 27. U-27 Kategori syns bara som färgprick i Samtidigt-listan
- **Yta:** Samtidigt, Tillgänglighet.
- **Rubrik:** Färgblinda eller lågsynta kan inte se kategorin.
- **Vad hände:** Raderna visar `<span class="dot" style="background:…">` utan text eller aria-label (kod: `js/ui/panel.js` rad ~790–880). I chips och detaljkort står kategorin som text (bra).
- **Bevis:** p8c (en persona, två enheter): **hypotes** (+ kod).
- **Vem/var:** H.
- **Bevisnivå:** hypotes. **Allvar:** V. **Mål:** M5.
- **Förslag:** Lägg kategorinamnet som visuellt dold text eller `aria-label` på pricken; på bred skärm visa det som liten text.
- **Filer:** `js/ui/panel.js`, `css/style.css`.
- **Kostnad:** S.
- **Ja:** nej (kategorierna ändras inte).
- **Verifiering:** upprepa p8c-lagsyn-fargblind-android.

### 28. U-28 Bakåt-knappen och historiken är inkonsekvent
- **Yta:** Navigation.
- **Rubrik:** Bakåt ångrar ett lagerbyte bakom öppen Hjälp, avslutar en tur tyst medan Hjälp ligger kvar.
- **Vad hände:** (p12) Bakåt gör olika saker beroende på läget. Samtidigt går ett steg bakåt i en tur (positivt).
- **Bevis:** p12: **hypotes**.
- **Vem/var:** F, K.
- **Bevisnivå:** hypotes. **Allvar:** Ö. **Mål:** M5.
- **Förslag:** Bakåt stänger först öppen yta enligt `js/surfaces.js`-registret. Ingen ny text.
- **Filer:** `js/surfaces.js`, `js/url-state.js`.
- **Kostnad:** M.
- **Ja:** ja (ändrar arkitektur).
- **Verifiering:** upprepa p12-rastlos-iphone13.

### 29. U-29 Upptäcktsresor-knappen och "Täckning"
- **Yta:** Lager, Platt karta.
- **Rubrik:** Knappen beter sig olika och "Täckning 14 %" förstås inte.
- **Vad hände:** På dator (p12, steg 44–47) öppnade knappen bara infopanelen och det fanns ingen väg tillbaka utom Lager > "Visste du?". På iPad (p9) fungerade den som växling. "Täckning 14 %/19 filsidor" förstods inte (p9, p12).
- **Bevis:** p9, p12: **motstridiga**; hypotes.
- **Vem/var:** J, F.
- **Bevisnivå:** hypotes. **Allvar:** Ö. **Mål:** M1.
- **Förslag:** Avgör först om knappen är en växling (kod: `js/ui/viewmenu.js`, `js/ui/viewmode.js`). Skriv om "Täckning 14 %" till "Så mycket av världen har vi kartlagt: 14 %" (kontrollera innebörden, se K).
- **Filer:** `js/ui/viewmenu.js`, `js/ui/viewmode.js`.
- **Kostnad:** M.
- **Ja:** ja.
- **Verifiering:** upprepa p9 och p12-rastlos-dator.

### 30. U-30 Barn och förälder: ingen "Börja om", tryck på tomt område stänger två saker
- **Yta:** Start, Navigation.
- **Rubrik:** Det finns ingen knapp som nollställer år, zoom och paneler.
- **Vad hände:** p9: tryck på tomt område stänger två saker, ingen "Börja om/Hem", "Visste du?"-valet tömmer kartan (Samtidigt 0), "Fler val" är för tekniskt, inga bilder i mammutsökningen, Turer-listan har vuxet/krigsinnehåll. Bra: Turer-rader startar inte av misstag.
- **Bevis:** p9: **hypotes**. Ida (C) klarade uppgiften.
- **Vem/var:** J.
- **Bevisnivå:** hypotes. **Allvar:** Ö. **Mål:** M3.
- **Förslag:** Knapp "Börja om" i Mer (ny post, alla fem språk).
- **Filer:** `index.html`, `js/main.js`, `data/ui/*.json`.
- **Kostnad:** M.
- **Ja:** ja (ny knapp).
- **Verifiering:** upprepa p9 på riktig iPad med ett barn (H).

---

## C. Snabba vinster (kan bli issues utan beslut)

U-11 (bottenremsa), U-10 (tomma rubriker), U-17 (Starta turen scrollas in), U-15 (källexpansion scrollas in), U-16 (bildhöjd), U-08 (12 px), U-12 (träffytor), U-27 (kategori som text), U-25 (namn per markering), U-20 (spara vy vid språkbyte, sessionStorage), U-21 (översättningspass), U-01 (märkestext "–"/"av" och ny panelnote), U-13 (länkrad överst i Källor), U-02 (introtext i `data/intro.json`), U-05 (synlig bekräftelse), U-04 (skalbytestexten).

## D. Beslut för DasKrokodil (högst 10)

1. **Händelser-förvalet vid start.** Fråga: Ska Händelser vara på vid första besöket? Vår rekommendation: behåll av (beslut 2026-12-10), men ändra märket (U-01) och lägg en tydlig knapp. Ordalydelse: "ja = slå på Händelser vid start; nej = behåll av, ändra märket." Beror: U-01, U-06.
2. **Visste du?-kortet på liten skärm.** Fråga: Ska kortet starta hopfällt under 760 px? Rekommendation: ja, hopfällt (men bekräfta mörk platta på riktig telefon först). Ordalydelse: "ja = hopfällt på mobil; nej = oförändrat." Beror: U-06.
3. **Öppet detaljkort vid årsbyte.** Rekommendation: stäng eller märk "Från {år}". Ordalydelse: "ja = stäng kortet när året flyttas; nej = behåll." Beror: U-03.
4. **"Kom igång" och året.** Rekommendation: flytta inte året, eller visa jump-back. Ordalydelse: "ja = introduktionen flyttar inte året." Beror: U-02.
5. **Dela: ny placering/QR.** Rekommendation: bekräftelse nu (redo), QR i lektionsläget senare. Ordalydelse: "ja = flytta Dela överst i Mer; ja = QR i lektionsläget." Beror: U-05.
6. **Nytt menyval "Om projektet".** Rekommendation: ja, under "Lär dig". Ordalydelse: "ja = ny post." Beror: U-13.
7. **Hem/Början-knapp och "Börja om".** Rekommendation: ja. Ordalydelse: "ja = en knapp som nollställer år, zoom och paneler." Beror: U-04, U-30.
8. **Teckenförklaring för kartsymboler.** Rekommendation: ja, i Lager. Ordalydelse: "ja = ny förklarande ruta." Beror: U-19.
9. **Lärarvägen.** Rekommendation: visa årskurs och tid på turrader; flytta "För lärare". Ordalydelse: "ja = ändra Turer-listan." Beror: U-09, U-22.
10. **Lagerordning (z-index) för tidsreglaget.** Rekommendation: begränsa panelens höjd (redo), rör inte z-ordning. Ordalydelse: "ja = tidsreglaget ovanför paneler." Beror: U-14.

## E. Per enhet

- **iPhone 13 (390×664):** Sämst: fri glob 38 % vid start, 5–8 % med öppna paneler, 0 % i Källor och introduktion; små mål (28–30 px); Dela under skärmkanten. Bäst: inga konsolfel och ingen horisontell scroll i alla 57 lägen; turer och lektioner fungerar.
- **Android (360×740):** Sämst: kategorichips klipps, ca 120 av 400 px för listan i zoom 200 (p8c). Bäst: svep på chipraden fungerade.
- **iPad (810×1080, liggande 1080×810):** Sämst: Turer/Hjälp/För lärare täcker tidsreglaget (U-14), text <12 px, 42 små mål i Upptäcktsresor. Bäst: fri glob 13–73 %, tydlig lektion.
- **Liggande mobil:** Sämst: lektionstext och Nästa syns inte samtidigt (Elias). Hypotes.
- **Dator (1440×900, 1366, zoom 125 %):** Sämst: Dela utan bekräftelse, bottenremsa, 12 små texter i Lager. Bäst: fri glob 44–81 %.
- **Projektor (1920×1080):** Sämst: små texter och kartröra (Johan). Bäst: lektionen läsbar på avstånd.
- **Zoom/lågsyn (zoom 200, 640×400):** Sämst: Samtidigt-huvudet tar ca 60 % av höjden, listan minimal (p8c). Hypotes.

## F. Per persona

- **P1 Maria (A, mobil + dator):** nådde 4 av 5 mål; blockerades av Dela (gav upp efter 40 respektive 3 försök) och 1889-hoppet. Tyckte turerna var "det bästa på sidan".
- **P2 Johan (B, pilot/iPad/projektor):** hittade och körde lektion; utskrift (testartefakt) och Dela bekräftades inte. "Skulle våga med reservationer."
- **P3 Ida (C, iPad):** hittade tre kontinenters händelser; Europa inte exakt år; turen fungerade, saknade "Börja här".
- **P4 Elias (D, iPhone/liggande):** klarade turen, hittade inget quiz, 13 tryck bakåt, liggande dolde Nästa.
- **P5 Sofia (E, iPhone/dator):** hittade källor och kopierade källhänvisning; "Mali" hoppade till landet; Dela utan bekräftelse.
- **P6a Nora, P6b Ove, P6c Tuva (F):** Nora tvekade 20–30 s och hittade inte Början. Ove hittade vikingar och språk på ca 12 handlingar ("vill komma tillbaka: ja nog"). Tuva stannade ca 1 minut, förvirrad av pausen och dold källista.
- **P7 Kalle (G):** hittade rapportvägen på 8 handlingar; licensen hittades inte (gav upp).
- **P8a/b/c (H):** a nådde målen via tangentbord med fokusproblem; b klarade alla uppgifter, reglagenamnen ett problem; c delvis (kategorifärger, klippta chips).
- **P9 (J):** tryckprov för 5-åring klarade att stänga paneler; ingen "Börja om"; begränsat barninnehåll.
- **P10a/b/c (K):** språkbyte enkelt; översättningsbrister (U-21).
- **P11 skeptikern:** kunde inte citera sidan som enda källa; avsändare och urval dolda (U-13).
- **P12 rastlös (×3):** stresstest utan hängningar men många inkonsekventa lägen (U-14, U-20, U-28).

## G. Behåll-lista (får inte gå sönder)

- **Turer** (Maria "det bästa på sidan", Ida, Anna, Marc, Lucia, Elias): stegräknare, Föregående, Lämna turen, "Att fundera på".
- **Lektionsläget** (Johan, p12 iPad): band, stegräknare, dolda menyer, snabb och säker utgång, bekräftelsen "Lämna lektionen?" med förklaring.
- **"För lärare"-panelen:** "Ingen inloggning och inga elevkonton", årskurs och tid per lektion.
- **Introduktionens förklaring av samtidighet** (Nintendo/Eiffeltornet; Maria, Nora).
- **Källtransparensen:** "Källor och osäkerhet", "Kontrollen gäller källorna, inte om historien är säker", "Källorna skiljer sig", Källor-registret med licens och datum, "Om dina uppgifter" i formuläret med 12 månaders lagring (Maria, Kalle, Sofia, skeptikern).
- **Ärlig märkning av AI-bilder** ("Inte en historisk bild"; Ida, Sofia, Ove).
- **Översättningsnotisen** (Ove, Anna, Lucia, Marc).
- **Sök** (direkta träffar utan Enter, "mammut", "vikingar"; p9, Ove, Maria).
- **Kopiera källhänvisning** med bekräftelse.
- **Paneler ersätter varandra** (p12: "aldrig två paneler").
- **Omladdning bevarar år, språk, tur och lager** (p12); Bakåt går ett turssteg tillbaka.
- **Escape stänger paneler och återställer fokus** (p8a, p8b).
- **Spelpausen vid Visste du?** (Ove).
- **Pergamentstilen och kontrasten** (p9, p12).
- **Turrader startar inte av misstag** (p9).
- **Samtidigt-panelens förklaring av vad siffran räknar** (Maria, Sofia, Lucia, p8c).
- **Kategorinamn som text** i chips och detaljkort (p8c).
- **Dubbel guldring som fokusmarkering** (p8a).
- **Dagens citat med "Gå till …"-knapp** (p12).
- **Mätt: 0 konsolfel och ingen horisontell scroll i alla 57 lägen.**

## H. Mätproblem och begränsningar

- Persona är agenter. Allt är hypoteser tills riktiga användare bekräftat. Agenter är tålmodigare än människor.
- **Testmiljön:** headless Chromium med emulerad enhet är inte riktig Safari/Chrome på telefon. WebGL i SwiftShader kan ge artefakter (den mörka plattan). `navigator.share` saknas i emuleringen. `window.print()` ger ingen synlig ruta (Johan ×3, p12 Plakat/Affisch) och är inte ett fynd (pilotens M3).
- Verktygsfel: `tryckpa` misslyckas på tankstreck "–" i turtitlar och "›" i "Läs ›" (Johan, Lucia, p12, Sofia). Käll-länkar öppnar ny flik i headless (Sofia). Svep med mus gör inget i zoom 200 (fungerade på Android). Dubbelstor skärmbild gav felklick (pilotens M2).
- Cloudflare Turnstile i formuläret ger 400 i p7 (19) och p11 (15): observation.
- Samma persona på flera enheter är en observation, inte flera.
- **Tiominuterslista för en riktig användare på riktig enhet:**
  1. iPhone: öppna startsidan; syns en mörk platta över globen? (U-06)
  2. iPhone och Android: tryck Dela; visas delningsarket? (U-05)
  3. iPhone: tryck på "Samtidigt 0"; vad tror du att 0 betyder? (U-01)
  4. iPad: öppna Turer; kan du trycka på spela/paus? (U-14)
  5. Dator: Dela; ser du "Länken är kopierad"? (U-05)
  6. Dator: Källor; hitta licensen utan att fälla ut något. (U-13)
  7. Dator: byt språk i platt karta; vad händer med vyn? (U-20)
  8. Skärmläsare (VoiceOver): gå till tidsreglaget; hur läses markeringarna? (U-25)
  9. Dra reglaget långt; vad säger du om texten "Ny skala"? (U-04)
  10. Be en lärare öppna Turer och hitta en lektion för åk 6. (U-09)

## I. Uppdaterade antaganden för personor A–K (hypotes, 2026-12-11)

För `docs/ux-review/personer/` och `docs/produkt/02-anvandare-och-intressenter.md` (inga ändringar gjorda här):
- **A (nyfiken besökare):** hypotes: slutar inte vid 0-märket men tolkar det som "tomt"; letar efter "vad är det här" inom 10 s.
- **B (lärare):** hypotes: söker årskurs och tid per tur innan start; vill ha en elevlänk.
- **C (elev):** hypotes: söker en "Börja här"-knapp.
- **D (elev):** hypotes: vill ha quiz eller sammanfattning i lektionen.
- **E (forskare/student):** hypotes: förväntar sig träfflista vid sökning och synlig källa utan scroll.
- **F (nyfiken):** hypotes: ger upp efter ca 1 minut om en yta inte svarar.
- **G (kritisk besökare):** hypotes: söker licens och avsändare på Källor-sidan först.
- **H (hjälpmedel):** hypotes: Tab-ordningen och reglagenamn avgör.
- **J (barn med förälder):** hypotes: behöver en nollställningsknapp.
- **K (språk):** hypotes: du/Sie-blandning stör mer än enstaka engelska ord.

**Nya frågor till `docs/ux-review/fynd-som-missades.md`** (tabellen Datum/Yta/Vad som sågs/Fråga/Issue; förtydligar frågorna 1–5):
1. Förväntan: Vad tror du att siffran på Samtidigt-knappen betyder?
2. Först: Var tittar du för att hitta licens eller avsändare?
3. Tillstånd: Vet du var du står i tiden efter att du tryckt "Kom igång"?
4. Läsbarhet: Vad betyder symbolerna på kartan?
5. Mobil: Syns hela kortets text utan att rulla bort bilden?

## J. Regressionsset (cirka 6 körningar att upprepa)

1. **p1-pilot (Maria, iPhone):** täcker U-01, U-02, U-03, U-04, U-05, U-06, U-11.
2. **p2-johan (projektor):** U-09, U-10, U-08, Dela/utskrift.
3. **p6a-pilot (Nora, iPhone):** första intrycket, U-04, U-16.
4. **p7-kalle (dator):** U-13, U-15.
5. **p8c-lagsyn-fargblind-android + zoom200:** U-07, U-27, U-08.
6. **p12-rastlos-ipad:** U-14, U-20, U-28 (stresstest; mät kollisionskartan om).
Skäl: de träffar alla topp-10-fynden på de enheter där de uppstod.

## K. Fakta för historiker att kolla (ej avgjorda)

Persona avgör aldrig rätt eller fel. Listan är bara frågor från "Att kolla" i loggarna:
- Mansa Musa 1324 eller 1325, "samma år"-formuleringen; kategori Religion för "Mansa Musa i Kairo 1324".
- Stonehenge-spann 3100–1600 f.Kr.; Hällmålningarna på Flatruet 3000–2000 f.Kr.; Anundshög 210–540.
- Cannae "cirka 86 000 man" mot källor 70 000/48 200; Goterna 376; "omkring 360 slutade man använda pengar" i Armorica.
- Cheopspyramiden "40 år före"; Twyfelfontein 4050 f.Kr.–1000 e.Kr. visas som samtidigt 2560 f.Kr.
- Kalmarunionen 1397–1523 mot "kartdata 1402–1525"; Sverige stat "kartdata 980–2024"; Mali land "10 000 f.Kr.–1655 e.Kr."; Great Zimbabwe c. 1201–1500 vid 1324.
- "4562 uppgifter / 907 två källor" mot "4902 källor / 3100 uppgifter / 2249 + 850" och "8855 källor" (sifferförvirring).
- Ljuba 40 000 f.Kr. mot "≈ 42 000 år sedan", Yuka 37 000 f.Kr. mot "≈ 39 000 år sedan"; Saint Paul Island-mammutar.
- Templo Mayor "första av sju tempel"; Tenochtitlan 1325 mot "cirka 1325–1521"; Ibn Battuta 21 år / 14 juni 1325; stavning Moussa/Musa, Battuta/Battûta.
- Första världskriget: 15–22 miljoner döda, "14 brittiska och 11 tyska fartyg sänks", Brest-Litovsk 3 mars 1918; andra världskrigets kartetiketter ("Nazi…" 1940).
- Hansan 1159–1669 visas vid 1464 f.Kr. (även gränssnittsfel, se U-11); Buddhism "grundad 600–401 f.Kr."; Java "um 780–833" mot år 800; Confucius 551–479 mot hopp till 515 f.Kr.; Mali religion "traditionell afrikansk religion" som först nämnd.
- Bildtext med datum 2026-10-29; "Visste du? → 491 f.Kr." oförklarat år; Samtidigt-antal olika för samma år (53/44/52/6/5/50) beroende på lager.
- Symbolbetydelser och "Täckning 14 %" (U-19, U-29): vad betyder de exakt?

## Vad jag inte kunde avgöra

1. Om den mörka plattan över globen på iPhone är en verklig brist eller ett artefakt av emulerad WebGL (kräver riktig telefon).
2. Om Dela på en riktig iPhone/Android visar delningsarket (testmiljön har ingen `navigator.share`).
3. Varför Escape en gång växlade Platt karta till Globe (p12 iPad) och varför Samtidigt inte reagerade med öppet kort på dator (Maria, steg 4 och 10).
4. Om Upptäcktsresor-knappen är en växling (p9 iPad) eller bara öppnar infopanelen (p12 dator).
5. Hur stor verklig effekt de uppmätta överlappen har: de täckta chipsen "Mansa Musa i Kairo"/"Ibn Battuta" på iPhone-start och om Turer/Hjälp/För lärare som täcker tidsreglaget på iPad/dator är avsiktligt.
