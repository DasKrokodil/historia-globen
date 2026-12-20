> Kopia av rollrapporten från designgranskningen 2026-12-20, oförändrad utom bildlänkarna. De skärmbilder som valdes till huvudrapporten är länkade till grenen `skarmbilder` (https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/). Övriga filnamn och sökvägar under `/tmp/` fanns bara i granskningens arbetsmapp och är inte publicerade. Huvudrapport: [../2026-12-20-designgranskning.md](../2026-12-20-designgranskning.md).

# Tillgänglighetsgranskning (TG), 2026-12-20

Blind granskning: jag har inte läst docs/ux-review, granskningar, forstudier, .orchestra eller issues. Allt nedan är mätt i Playwright mot en kopia av main (port 8103), plus läsning av CSS och index.html. Skärmbilder: `/tmp/claude-0/s/462931951233/scratchpad/design/bilder/TG/`. Mätskript: `/tmp/claude-0/s/462931951233/scratchpad/design/tg/`.

## 1. Helhetsintryck
- Grunden är ovanligt bra. Brödtext och de flesta kontroller klarar AA med god marginal (färgerna är beräknade i punkt F nedan). Jag körde en automatisk kontrastgranskning av all synlig text i startläge, Samtidigt, Lager, Sök, Mer och turläge: bara två träffar (Dölj 4,2:1 och årsskalan i tur, 1,9:1).
- Fokusringen finns överallt (2 px solid), Esc stänger menyer och paneler och fokus går tillbaka till knappen. Dialogerna har roller, namn och stängknapp. Mobilmenyn har 44 px höga rader och inget horisontellt scroll vid 400, 320 (400 % zoom) eller 640x400 (200 % zoom).
- Det som skaver mest: (1) fokusringen på det pergamentfärgade Visste du?-kortet är mässing på pergament, cirka 1,5:1. (2) Gränssnittets text är 12–13 px även på 1920x1080, och projektorskalningen finns bara i lektionsläget. (3) Under en tur dimmas årsskalan till 1,9:1. (4) Reglagen på dator är 31–34 px höga och många sekundära länkar är 24 px.
- Reducerad rörelse fungerar: 0 körande animationer när `prefers-reduced-motion` är satt, och `calm`-klassen sätts på `html`.

## 2. Fynd

**TG-01. Fokusring osynlig på Visste du?-kortet** 
- Yta och bredd: startläget, Visste du?-kortet, dator (och mobil, samma kort). Bild: [`fokus-kort.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-fokus-kort.webp).
- Vad jag såg: fokus på "Nästa", "Källor", "Visa stater och områden", "Dölj" och chipsen ger `outline: 2px solid rgb(214,176,106)` (`--brass`) på kortets bakgrund `rgb(236,223,194)`. Det är cirka 1,5:1. Ringen syns knappt (se bilden, där Nästa har en blek ram). Regeln `.ff-pic:focus-visible` (style.css rad 1135) använder också `--brass`.
- Problem: bryter WCAG 1.4.11 (3:1) och försvårar 2.4.7/2.4.13. Tangentbordsanvändare tappar var de är på just det kort som visas först.
- Förslag: på kortets ljusa bakgrund, använd `outline: 2px solid #5b3f0f` (cirka 7:1 mot pergament) med `outline-offset: 3px`. Gör det för alla `:focus-visible` inuti `.funfact`, så att en token `--focus-on-paper` räcker. Gäller även andra pergamentytor: faktarutan (detaljvyn) och panelen Samtidigt, som jag inte har mätt fokus i.
- Allvar: 4. Kostnad: liten. Beslut krävs: nej (osynlig fokus är en bugg; färgvalet kan visas för DasKrokodil).

**TG-02. Gränssnittet blir inte större på projektor**
- Yta och bredd: startläge 1920x1080. Bild: [`proj-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-proj-start.webp).
- Vad jag såg: kontrollerna (Glob, Turer, −100 …) är 12–13 px text i 31–34 px höga knappar, exakt som på laptop. Av alla synliga textnoder vid 1920 är 44 stycken 12 px och 25 stycken 13 px; bara årtalet (76 px) är stort. Skalningen för projektor (`@media (min-width:1600px)` i style.css rad 1423) gäller bara `.app.lesson .tour-card` och lektionsbandet. I vanligt läge, och i Samtidigt, Lager, Sök och Visste du?, finns ingen skalning.
- Problem: elever längst bak i ett klassrum kan inte läsa 12 px på en duk. Det blir en stor skillnad mellan lektionsläget och övriga lägen som läraren också visar.
- Förslag: (a) generellt `@media (min-width:1600px){ :root{ --ui-scale:1.25 } }` och räkna chip-, panel- och tidslinjetext från den, eller enklare `html{font-size:125%}` om storlekarna redan är i rem (de är det inte; de är px, så en variabel krävs). (b) En inställning "Stor text (projektor)" i Inställningar som sätter samma skala, för projektorer som visar 1280x720 eller 1366x768. (c) Lägsta textstorlek 14 px på ≥1600 px och 16 px i lektionskortet.
- Allvar: 3 (4 för skolmålgruppen). Kostnad: medel. Beslut krävs: ja (märkbar förändring av utseende, ny inställning). **[större]** för (b).

**TG-03. Årsskalan dimmas till 1,9:1 under tur och lektion**
- Yta och bredd: turläge, dator och mobil. Bild: [`lektion-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-lektion-d.webp), `lektion-m.png`.
- Vad jag såg: `.track` med år (3000 f.Kr., 500, 1000, 1250 …) har kontrast 1,91:1 (12 px) i turläge. Stegknapparna har `opacity: .35` och `disabled` (kontrast 2,7:1; knappar som är avstängda är undantagna, men årsskalan är information, inte en kontroll). Förklaringsraden "Tecken ● händelse ◆ Visste du? ▮ resa" ligger på samma dämpade yta.
- Problem: i en tur är det årsskalan som visar var i tiden eleverna är. Den är då svårast att läsa (WCAG 1.4.3). På en projektor som blekt bilden blir den helt borta.
- Förslag: dimma bara själva reglagets spår och märken, inte etiketterna: `.track .tick { opacity:1; color:var(--parchment-dim) }` (6,6:1). Gör de avstängda stegknapparna tydliga med överstruken text eller ett lås och med `opacity:.55` i stället för .35.
- Allvar: 3. Kostnad: liten. Beslut krävs: nej.

**TG-04. Esc avslutar en tur direkt, utan bekräftelse**
- Yta och bredd: tur, dator och mobil (fokus på "Nästa"). Skript `j.js`.
- Vad jag såg: Esc från "Nästa" i turkortet stänger hela turen; efter Esc fanns varken `tour-card` eller lektionsband kvar. Turkortet har dessutom `role=null` och inget `aria-label` (DOM: `tour-card/null/null`).
- Problem: Esc är det tangentbordsanvändare trycker för att stänga det som ligger överst (till exempel faktarutan). Här förlorar man stegen man hunnit göra. En elev som trycker Esc i fel ögonblick förlorar hela turen. Turkortet har inget namn för skärmläsaren och steg 2–6 får ingen rubrik att hoppa till.
- Förslag: Esc stänger först det som ligger över turkortet (faktarutan), och i turkortet bara om inget annat är öppet; ge då ett meddelande "Avsluta turen? Esc igen avslutar" i `focus-notice` (finns som live-område), eller låt Esc inte göra något och bara "Lämna turen" avsluta. Ge turkortet `role="region" aria-label="Tur: <titel>"`. Låt fokus flytta till kortets rubrik (`tabindex=-1`) vid nytt steg, så att skärmläsaren läser stegtiteln.
- Allvar: 3. Kostnad: liten. Beslut krävs: ja (ändrar beteende).

**TG-05. Pekytor under 44 px, ibland under 24 px** 
- Yta och bredd: dator 1280 och 1920, mobil 400. Bild: `start-d.png`, `lektion-m.png`.
- Vad jag såg (uppmätt, utan tidslinjens märken som har 24 px osynlig träffyta): menyknapparna på dator är 31–34 px höga (Glob 31, Platt karta 31, Turer 34 …). Stegknappar och Spela är 32 px höga på dator och 34 px på mobil. På Visste du?-kortet är "Källor" och "Nästa" 34x24 px och "Visa stater och områden" 24 px höga, "Dölj"-knappen 44x26, chipsen 27 px. Panelens och faktarutans stängkryss är 30x30 (på mobil 44x44, bra). I turkortet är "Läs om händelsen" och "Källor" 24 px höga, och granskningsmärkena "i" är 24x24. Klustermarkörerna på globen är 28x28. Inga mått under 24 utom tidslinjens märken (13x13, men de har en osynlig yta på 24+).
- Problem: WCAG 2.5.8 (24 px) uppfylls nästan överallt, men mål 2.5.5/rekommendationen 44 px för pekskärmar och för barns fingrar uppfylls inte. Tidslinjens stegknappar används med fingrar på en pekskärm i klassrummet.
- Förslag: höjd 44 px för alla `.step`, `.play`, `.level-btn` och `.chip-btn` när `(pointer: coarse)`, och minst 36 px på dator. Länkknapparna på Visste du?-kortet: `min-height:44px; padding-block:10px` (kortet har plats) i mobil, `min-height:32px` på dator. Stängkryss: 44x44 när `(pointer:coarse)`. Panelens kryss `30px → 36px` på dator.
- Allvar: 2. Kostnad: medel. Beslut krävs: nej (utom höjden på menyknapparna, som ändrar utseendet: ja).

**TG-06. Årsetiketterna kolliderar vid 1920 px**
- Yta och bredd: startläge 1920x1080, tidslinjen. Bild: [`proj-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-proj-start.webp).
- Vad jag såg: "1000 f.Kr." och "500 f.Kr." står mot varandra (`1000 f.Kr. 500 f.Kr.` utan mellanrum) i den fördelade skalan; i 1280 var det "500 f.Kr." och "1 e.Kr." som låg nära.
- Problem: årtal som flyter ihop går inte att läsa för dyslektiker eller på avstånd.
- Förslag: dölj den ena etiketten när avståndet mellan två etiketter är under textens bredd plus 12 px (mät i `timeline.js`); behåll de med högre rang.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

**TG-07. "Dölj"-knappen och dimmad text under 4,5:1**
- Yta och bredd: Visste du?-kortet, dator. Mätt med skript `d.js`.
- Vad jag såg: "Dölj" (`.ff-min`) har 4,2:1 mot sin bakgrund, 12 px.
- Problem: litet under AA för liten text (4,5:1).
- Förslag: textfärg `#6b5222` på kortets pergament (cirka 6:1), eller samma färg som länkarna i kortet.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

**TG-08. Kontrastreserv för projektor som bleker bilden** 
- Yta och bredd: alla, men mest sekundär text och kontrollramar. Beräkning `k.py`.
- Vad jag såg: jag blandade in 20 % respektive 35 % ljusgrått (en ungefärlig modell av en projektor i ett upplyst rum; en antagen modell, inte mätt med en riktig projektor). Resultat mot `--night-2`: `--parchment-dim` (#a9a08c) 6,6:1 normalt, 4,6:1 vid 20 % och 3,4:1 vid 35 %; kontrollramen `--control-line` 3,5:1, 2,8:1 och 2,3:1; `--brass-deep` 4,3:1, 3,3:1 och 2,6:1; `--line` (avdelare) redan 1,5:1 i normalfallet; röd `--danger` 5,1:1, 3,7:1 och 2,8:1. Brödtexten (`--parchment`) klarar sig: 13,0:1, 8,0:1 och 5,3:1.
- Problem: i ett klassrum med solljus är det sekundär text (metadata, "Tecken", kategorinamn, datum) och ramar som försvinner först, och det är där läraren och eleven läser källa och årtal.
- Förslag: höj `--parchment-dim` till cirka `#bdb49f` (8,4:1 normalt, 4,3:1 vid 35 %), och `--control-line` till `#7a909f` (cirka 4,9:1) för knappar och fält. Lägg till "Hög kontrast" som alternativ i Inställningar (en klass som sätter dem till parchment och ramar till brass) för projektorfallet.
- Allvar: 2 (3 om skolor använder projektorn dagtid). Kostnad: liten för färgerna, medel för valet. Beslut krävs: ja (ändrar färger något). Märk: ändringen rör bara nyanser.

**TG-09. Mobilmenyn skärs av utan scrollsignal**
- Yta och bredd: mobil 400x860, Meny. Bild: `m-meny.png` (2x).
- Vad jag såg: menyn är `overflow:auto` med 926 px innehåll i 650 px (`more-menu` scroll 926/650). Underkanten ligger på "FÖR SKOLAN / För lärare", och Källor, Om projektet, Dagens citat, Inställningar, Dela, Lämna förslag och Bjud på en kaffe ligger under, utan skuggning eller pil.
- Problem: i sidor som döljer innehåll utan antydan hittar eleven inte Källor eller Inställningar (där Lugn rörelse finns). Nästan allt som är viktigt för tillgängligheten ligger längst ner.
- Förslag: lägg en 24 px skuggning (`mask-image` eller en `::after` med gradient) vid underkanten när `scrollTop + clientHeight < scrollHeight`, och ett "↓" i skuggningen. Flytta "Inställningar" och "Hjälp" högre upp (till gruppen Hjälp och guide).
- Allvar: 2. Kostnad: liten. Beslut krävs: nej (skuggning), ja (flytt).

**TG-10. Skärmläsare: globen, ytor utan roll och lång etikett**
- Yta och bredd: alla.
- Vad jag såg (DOM): canvasen har `role=region` med en `aria-label` på cirka 300 tecken (hela hjälptexten för tangenterna). Det finns över 25 live-områden (`aria-live` polite/`status`/`alert`), väl namngivna (`screen-reader-status`, `focus-notice`, `range-bar-text`). Hjälpkortet (`#help`) är en `aside` utan `role` och utan modal; `#hunt` och några andra `aside` saknar roll. Faktarutan (`#detail`) är `section` med `aria-label="Om händelsen"` (inte `dialog`), och fokus flyttas dit (`detail-close`), vilket är bra, och Esc ger tillbaka fokus till knappen som öppnade (jag såg bara `btn-panel`). Dialogerna är `aria-modal="false"` utan fokusfälla, vilket är rimligt här (de ligger sida vid sida med globen), men då behöver Tab-ordningen vara följd av DOM: jag har inte kunnat testa hela ordningen med en riktig skärmläsare. Jag har inte lyssnat med NVDA eller VoiceOver; allt är läst ur DOM.
- Problem: den långa canvasetiketten läses vid varje fokus på globen. Rubrikerna (H2) är fler än tjugo, men de flesta ligger i dolda ytor, vilket är OK.
- Förslag: kort `aria-label="Jordglob"` plus `aria-describedby` som pekar på en dold rad med tangenttipsen (de läses då bara på begäran). Ge `#help` och `#hunt` `role="dialog"` (eller `region`) med `aria-labelledby`. Lägg till ett "Hoppa till tidslinjen"-länk först i dokumentet (se TG-11).
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

**TG-11. Ingen hopplänk, och globen är första tabbstoppet**
- Yta och bredd: startläge, dator. Skript `b.js`.
- Vad jag såg: det finns ingen `a[href^="#"]`. Första Tab hamnar på canvasen (0,0, hela fönstret, fokusring runt sidan), därefter årtalet, Dagens citat, SV, Glob, … Tab-ordningen följer synlig ordning rimligt, men tidslinjen och uppspelningen ligger efter ungefär 35 stopp (Visste du?-kortets 14 stopp kommer före). Efter spåret kommer "Tecken" och sedan hamnar fokus på `body`.
- Problem: tangentbordsanvändare måste tabba genom hela kortet för att nå uppspelning (WCAG 2.4.1 Bypass Blocks).
- Förslag: dolda hopplänkar som syns vid fokus: "Till tidslinjen" (`#track`), "Till menyerna" och "Till kartan". Placera dem först i `<body>`. Alternativt: ge Visste du?-kortet en snabbtangent (`F`) för att fälla in det.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

**TG-12. Fokusmarkering på tidslinjens märken och ringens färg skiftar**
- Yta och bredd: tidslinjen. Skript `b.js`.
- Vad jag såg: fokusringen på tidslinjens märken (`.tdot`, `.tff`) och nivåknapparna är `--parchment` (`rgb(236,223,194)`), övriga `--brass`. Fokus på "Dagens citat" ger en tredje nyans (`color(srgb 0.887 0.783 0.591)`, `--brass-light`). Konsekvent för mörka ytor (alla över 8:1), men tre nyanser av samma sak.
- Problem: liten; ringen syns men utseendet är inte enhetligt. Det kan förvirra ett barn som letar efter "var är jag".
- Förslag: en gemensam `--focus-ring` (mässing på mörkt, mörkbrun på ljust, se TG-01) och en yttre 2 px mörk kontur (`box-shadow:0 0 0 4px var(--night)`) så att ringen syns över både hav, land och kort.
- Allvar: 1. Kostnad: liten. Beslut krävs: nej.

**TG-13. Färg som enda signal i filtren**
- Yta och bredd: panelen Samtidigt, dator. Bild: `yta-btn-panel.png`.
- Vad jag såg: den valda kontinentknappen ("Afrika 29") skiljer sig bara genom mässingsfyllning; inget bockmärke eller `aria-pressed` kontrollerat (jag mätte inte attributet). Samma sak för valda Lager-kort (Visste du? är fyllt) och vald "Glob" (ring + färg, vilket ger viss form).
- Problem: WCAG 1.4.1 för den som inte skiljer färg, och för en projektor som tonar ut mässing till grått.
- Förslag: lägg ett "✓" före texten i valda chips och kort och kontrollera att `aria-pressed="true"` finns. Kostnad några rader.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej. (Obs: jag har inte kontrollerat `aria-pressed` i DOM, bara sett utseendet.)

**TG-14. Läsbarhet för åk 4–6: monospace 12 px i metadata och kortrubriker**
- Yta och bredd: Visste du?-kortet, faktarutan, turkortet, tidslinjen. Bild: `start-d.png`, `detalj-d.png`.
- Vad jag såg: etiketten "VISSTE DU? · NÄRA I TID: CIRKA 1 ÅR ISÄR", "Tanger, Marocko · Upptäcktsresor", bildtexten "En fantasiteckning av Ibn Battuta ur en bok utgive…" (avklippt med ellips) och "Om bilden och källan" är IBM Plex Mono 12 px versaler eller kursiv i rött. Av alla textnoder är 42 (dator) 12 px och de flesta är metadata. Bildtexten kapas, så ett barn kan inte läsa den hela. Brödtexten (18–21 px i kortet, 15 px i detaljvyn) är bra.
- Problem: versaler med bokstavsavstånd i monospace med 12 px är det svåraste att läsa för nybörjarläsare och dyslektiker; metadata är dessutom det som väcker "varför" hos eleverna. Jag har inte testat med elever.
- Förslag: minst 13 px för monospace-metadata (14 px från 1600 px), gemener i stället för versaler i "Visste du?"-etiketten och "Nära i tid" (kortare: "Nära i tid: 1 år isär"), bildtexten fälls ut vid fokus eller radbryts i stället för ellips (`white-space:normal; -webkit-line-clamp:3`).
- Allvar: 2. Kostnad: liten–medel. Beslut krävs: ja (ändrar typografi i en grundstil som ägaren gillar; förslaget rör storlek och versaler, inte typsnitt).

**TG-15. Zoom 200 % och 400 %: fungerar, men tidslinjens knappar tränger ihop**
- Yta och bredd: 640x400 (200 %) och 320x256 (400 %). Bild: `zoom200-start.png`, `zoom400-start.png`.
- Vad jag såg: inget horisontellt scroll (`scrollWidth − innerWidth = 0`) och ingen knapp utanför fönstret vid båda. Men vid 320 px bredd rör stegknapparna "−100 … +100" och "25/s" varandra (nästan inga mellanrum; "+100" och "25/s" överlappar kanterna) och masthead döljer en del av globen (cirka 150 px av 256). Dagens citat och Visste du?-kortet syns inte alls vid 400 %.
- Problem: reflöde är i huvudsak uppfyllt (1.4.10), men på låg höjd tar kontrollerna över hela ytan och globen blir mer eller mindre oanvändbar. Dagens citat försvinner utan att jag har sett var den ligger (antagande: den döljs av höjden).
- Förslag: under `max-height:480px` göra stegraden till två rader eller dölja ±100 och ±10 bakom en "…"-knapp; lägg `gap:6px` i stegraden vid ≤360 px. Jag har inte provat att scrolla på dessa storlekar.
- Allvar: 2. Kostnad: medel. Beslut krävs: nej.

**TG-16. Panelens och menyns stängning: Esc och fokus fungerar, tryck utanför har jag inte provat**
- Yta och bredd: alla menyer, dator och mobil. Skript `c.js` och `m.js`.
- Vad jag såg: Lager, Sök, Turer, Teman, Mer, Samtidigt: fokus flyttas in vid öppning (till kryss, sökfält eller första kontroll), Esc stänger och fokus går tillbaka till knappen (Lager, Sök och följ, Turer, Teman, Mer, Samtidigt). `aria-expanded` och `aria-controls` finns, men ingen har `aria-haspopup` (inte krav). Mobilens dialoger (Källor, Hjälp, Inställningar) har stängknapp 44 px och Esc ger fokus till "Meny"-knappen. Jämför har varken `aria-expanded` eller stängkryss i mina mått (`compare-split` fick fokus, `aria-expanded=null`).
- Problem: Temamenyn tar emot fokus på själva behållaren (`theme-menu`), vars tillgängliga namn då blir hela menytexten ("× TEMAN Följ ett tema: …"). Det läses upp i sin helhet.
- Förslag: flytta fokus till menyns rubrik eller första post i Teman, och ge Jämför `aria-pressed`/`aria-expanded`. Jag har inte provat tryck utanför för stängning och inte Tab-ordningen inuti menyerna.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

**TG-17. Reducerad rörelse: bra, men inget bevis för vad Lugn rörelse gör under uppspelning**
- Yta och bredd: dator, `prefers-reduced-motion: reduce`. Skript `g.js`.
- Vad jag såg: 0 körande animationer vid laddning, och `html.calm` sätts. CSS har flera `@media (prefers-reduced-motion: reduce)`-regler (rad 284, 1265, 1409, 1688 och fler). Jag har inte provat uppspelning, tur eller hopp mellan år med reducerad rörelse på (globen "hoppar i stället för att flyga" enligt texten) och inte kontrollerat pulserande markörer eller glödande kluster.
- Problem: inga fel sedda; luckan är att jag inte har sett det.
- Förslag: nej som åtgärd; be någon spela upp 3000 f.Kr.–i dag med inställningen på och titta efter blinkande markörer (WCAG 2.3.3).
- Allvar: 1. Kostnad: liten. Beslut krävs: nej.

**TG-18. Språk- och hjälptexter: "Dra upp för mer" och dold knapp i mobil**
- Yta och bredd: mobil 400, Visste du?-handtaget. Bild: `start-m.png`.
- Vad jag såg: kortet är nedfällt till ett handtag ("^ Dra upp för mer", `ff-handle` 368x36) i monospace 12 px, med "Visste du? 4". Själva knappen är bara 36 px hög. Texten är ett draggest men handtaget är en knapp; bara Enter/klick fäller upp.
- Problem: en elev som trycker i stället för drar får ett svar, men texten säger "Dra" och antyder att tryck inte räcker. Dessutom är 36 px under 44.
- Förslag: texten "Tryck eller dra upp för mer", höjd 44 px (rad 36 → 44, texten ligger redan i raden).
- Allvar: 1. Kostnad: liten. Beslut krävs: nej.

## 3. Topp 5 (gör först)
1. **TG-01** Fokusring på pergamentkort (1,5:1 → cirka 7:1). Det är en ren bugg, kostar en CSS-rad och drabbar det första kortet alla ser.
2. **TG-02** Skala gränssnittet på projektor (≥1600 px) och lägg till "Stor text". Skolmålgruppen läser 12 px på en duk; i dag skalas bara lektionskortet.
3. **TG-03** Låt årsskalan vara läsbar under tur och lektion (1,9:1 → 6,6:1). Det är då eleverna behöver den mest.
4. **TG-04** Esc avslutar inte en tur utan fråga; turkortet får roll och namn. Skyddar elevers framsteg och gör steget hörbart.
5. **TG-08 + TG-05** Höj sekundär text och kontrollramar något (projektor som bleker bilden) och gör pekytor till 44 px på pekskärm. Bägge är CSS-värden, men ändrar utseendet något, så de kräver DasKrokodils ja.

## 4. Utanför min roll
- Visste du?-kortet är mycket tätt på dator (bildband, etikett, 4 meningar, tre chips, två länkar, "Källkontrollerad", "Källor", "Nästa", "Visste du? → 491 f.Kr." som radbryter, ofta avklippt längst ned vid 1280x800 så att tredje chipet "Tenochtitlan" skärs av). Det hör till UX/interaktion och informationsdesign.
- Tidslinjens vita romber (cirka 80 stycken) och den fördelade skalan är visuellt tung och svår att tolka; en bildkonstnär bör bedöma tätheten och rytmen. Bilden "Illustration"-märket (svart etikett på bild) är tydligt, bra.
- Röd rubrikfärg (`Ibn Battuta ger sig av`, "Om bilden och källan") på pergament kom i min kontrastgranskning över 4,5:1; typografin (röd + mässing + brunt + mono) är däremot flera accentfärger i samma kort, vilket en grafisk designer kan förenkla.
- Mäklarmässiga formuleringar: "Nära i tid: cirka 1 år isär" läses som en maskinöversättning; textredaktör bör se över det.
- Jag har inte granskat Platt vy, Jämför, Dagens fråga/quiz eller Tema/Upptäcktsresor-ytorna i detalj, och inte lektionsläget som sådant (jag startade en tur och inte en "Lektion"). Jag har inte provat med riktiga skärmläsare, ett riktigt tangentbordsflöde genom alla menyer eller en riktig projektor.

## Fas 2: jämfört med användarna och benchmarken

Jag har läst persona-fyndkatalogen (S-01–S-30, avsnitt D, E och U-tabellen), benchmarken (topp 10) och rubrikerna i huvudrapporten. Hela huvudrapporten har jag inte läst. Personornas skärmläsarpass (p8b) är en simulering av tillgänglighetsträdet, inte en riktig skärmläsare, och mina egna fynd är på samma nivå.

### 1. Bekräftat
- TG-02 (12–13 px på projektor, ingen skalning utanför lektionsläget) ↔ S-07 (liten text på dator, projektor och iPad, bland annat `ff-year` 11 px, turkortets huvud 11 px, p2-projektor irritation 3). De mätte under 12 px i ytor jag inte öppnade (turkortets huvud, krigsfokus 9,5 px). Mina 12–13 px-mått i startläget kompletterar deras.
- TG-05 (pekytor 31–34 px, 24 px på länkar) ↔ S-21 (klusterringar 28 px, låsta tidsknappar 41x34, citatkrysset 28 px). Jag mätte samma 28x28 på klustren och 41x34 på låsta tidsknappar i tur på mobil.
- TG-01 och TG-11 (Tab-ordning) ↔ S-02 och p8a: citatet tar tangentbordsfokus före menyerna (11 Tab till menyn). Jag såg samma sak (Dagens citat är tredje tabbstoppet, före SV och menyknapparna).
- TG-09 (mobilmenyn skärs av utan signal) ↔ S-09 ("Menyn klipps").
- TG-04 (turkortet utan roll, Esc) ↔ p8b: "Panelen Turer är en grupp utan rubriker", samt "Tur-stegen läses upp (bäst på hela sidan)". Det sistnämnda motsäger delvis mitt påstående om att steg inte får rubrik att hoppa till (se punkt 2).
- TG-10 (canvasen och markörerna, långa etiketter) ↔ p8b: "Globens markörer kommer före rubriken", ungefär 75 "Visste du?"-knappar i reglaget. Jag såg `.tff` men sa att de bara är 13 px med osynlig träffyta på 24 px; de räknar dem som en mur för skärmläsaren, vilket jag inte tog upp.
- TG-15 (zoom 200/400, avklippt) ↔ S-23 (kort och ark är för låga vid zoom 200 och på liten mobil, panelen över tidsraden).
- TG-16 (fokus efter Esc) ↔ U-26 / p8a ("Escape tappar platsen"). Jag såg motsatsen i mina menyer: fokus gick tillbaka till knappen. Skillnaden är sannolikt att de testade Esc från ett kort som öppnats från en listrad (jag testade Esc från detaljkortet, där fokus gick till Samtidigt-knappen, men inte till den rad jag klickat på). Jag bekräftar alltså deras fynd för faktarutan.
- TG-17/TG-12: ingen av dem rapporterade fokusringens färg; deras personor säger "gul fokusring" (p8a), det vill säga att den syns på mörkt.

### 2. Bara jag såg
- **TG-01 (fokusring 1,5:1 på pergamentkortet).** Ingen annan har sett det, och jag tror fullt på det: det är beräknat (brass #d6b06a mot #ecdfc2) och syns på [`fokus-kort.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-fokus-kort.webp). p8a testade bara med tangentbord på mörka ytor.
- **TG-03 (årsskalan 1,9:1 i tur).** Bara jag. Mätt med skript; jag tror på det. Observera att jag mätte etiketterna, inte reglaget.
- **TG-06 (etiketter 1000 f.Kr. och 500 f.Kr. kolliderar vid 1920).** Bara jag och bara på projektor; jag har sett det på en bild, och p2 nämner det inte. Jag tror på det men det är litet.
- **TG-07 ("Dölj" 4,2:1)** och **TG-08 (projektorbleking)**. TG-07 är mätt. TG-08 är en modell med antagna blekningsvärden, inte en mätning på riktig projektor; jag skulle inte låta den ensam driva en färgändring. Behåll den som en hypotes tills någon provat på en riktig duk.
- **TG-13 (färg som enda signal i filter).** Jag har inte kontrollerat `aria-pressed`, så jag stryker påståendet om skärmläsare och behåller bara det visuella ("valt" syns bara som mässingsfyllning). p8c ("Kategorifärger: delvis") pekar åt samma håll, så det är delvis bekräftat.
- **TG-14 (versaler i mono 12 px för åk 4–6).** Bara jag, men utan test med barn. Behåll som hypotes. Det stryks som "problem" tills läsbarhet för yngre är prövad; p9 (barnet) missade pekytor, inte typografin.
- **TG-11 (hopplänkar saknas).** Bara jag; p8a klarade orientering på 11 Tab och sa "ingen fokusfälla". Jag sänker allvaret från 2 till 1–2: det löser i praktiken #3558-lösningen (citatet hopfällt) halvvägs.
- **TG-18 ("Dra upp för mer").** Bara jag; S-16 diskuterar hopfällt kort men inte texten. Litet.
- **Strykes:** mitt påstående i TG-04 att "steg 2–6 inte får någon rubrik att hoppa till" är oprövat och p8b sa det motsatta (stegen läses upp). Jag ändrar fyndet till: Esc avslutar turen utan bekräftelse (sett) och turkortet saknar roll (sett i DOM); uppläsningen av steg har jag inte testat. Jag har inte heller bevis för att TG-05:s 31–34 px-knappar är ett problem på dator med mus; de är ett problem på pekskärm. Det gäller "Beslut krävs"-raden: 44 px på dator ska inte föreslås.

### 3. Användarnas idéer ur min roll
- **Dagens citat hopfällt (#3558, beslut D.2).** Instämmer. Gör raden "Dagens citat ▾" till en `button` med `aria-expanded`, lägg den efter menyerna i DOM-ordningen (inte bara visuellt) och krysset 44x44. Då löser den också min TG-11 delvis (en genväg kortare).
- **Visste du? hopfällt även på iPad (D.3).** Instämmer, men kortet i hopfällt läge ska vara en riktig `button` (min TG-18): texten "Dra upp för mer" bör bli "Tryck eller dra upp", och handtaget 44 px (jag mätte 368x36).
- **Lektionsläget bara stegkortet (D.4).** Instämmer, och vill gå längre ur tillgänglighetssynpunkt: en projektorskala (min TG-02) och att det som är dimmat och avstängt (stegknappar, årsskala) får full läsbarhet, eftersom läraren pekar på skalan. Jag testade en tur, inte lektionsläget, så detaljerna ska verifieras.
- **Visningsläge för projektor (benchmark, "övriga idéer", nullschool).** Jag skulle göra det *till* lösningen på TG-02: en inställning "Projektor" som skalar upp 125–150 %, höjer `--parchment-dim` och `--control-line` (TG-08), förstorar Nästa och gömmer allt utom glob och årtal. Det är ett mer exakt grepp än att förstora enskilda ytor.
- **Quiz utan läskrav, svar med både färg och form (benchmark nr 7).** Instämmer starkt; det är samma princip som TG-13. Jag har inte öppnat quizet och kan inte säga hur svaren ser ut idag. Uppläsning med webbläsarens röst ska ha en tydlig stoppknapp och respektera Lugn rörelse inte alls, men stängas av när fliken lämnas.
- **Lättare start (benchmark nr 1).** Rör inte min roll direkt, men en snabbare första bild hjälper den som använder skärmläsare eller förstoring, eftersom `aria-live`-meddelandena annars hinner fyra gånger (jag räknade över 25 live-områden; ingen mätning av läsordning).
- **Källor och Rapportera fel som fast rad i hörnet (nr 10).** Säger emot delvis: en fast rad i hörnet är ytterligare ett tabbstopp och ytterligare text på 12 px över globen. Om den görs ska den ligga sist i Tab-ordningen och ha 44 px yta, och inte ta plats i lektionsläget. Det stämmer med regeln om en hopfälld rad för källor (#1789).
- **Esc och fokus (U-26).** Jag vill att Esc från ett kort öppnat ur en lista återger fokus till just den raden, och att Esc inom en tur inte avslutar turen utan att något annat först stängts (min TG-04).
- **S-20 (svensk skärmläsartext i de och es).** Instämmer; jag har bara läst svenska DOM-texter och kan inte bedöma de andra språken.

### 4. Rekommendation till DasKrokodil
1. **Fokusring som syns på de ljusa korten (TG-01).** Gör en gemensam `--focus-ring` (mässing på mörkt, mörkbrun på pergament, cirka 7:1) och en yttre mörk kontur. Varför: ringen är cirka 1,5:1 på Visste du?-kortet, det första alla ser, och p8a sa "gul fokusring" utan att märka det eftersom han testade på mörka ytor. Kostnad: liten. Överlapp: inget av #4177–#4186; berör #4179-ytorna (Visste du?-kortet) om de rör kortets CSS, men jag har inte läst issuenumren och kan inte avgöra vilket det är.
2. **Projektorläge: skala, kontrast och årsskala (TG-02, TG-03, TG-08).** Från 1600 px (och som val i Inställningar): skala upp gränssnittet 125 %, minst 14 px text, årsskalan och dimmade etiketter fullt läsbara i tur och lektion, något ljusare `--parchment-dim` och `--control-line`. Varför: S-07 och p2 (irritation 3) bekräftar; läraren Johan "skulle inte våga använda det nästa vecka". Kostnad: medel. Överlapp: delvis lektionsbeslutet D.4 (S-17), men det rör innehåll och inte storlek.
3. **Esc, fokusåtergång och roll i turkortet (TG-04, U-26).** Esc stänger det översta först, avslutar inte en tur utan bekräftelse; turkortet får `role="region"` och namn; fokus tillbaka till den lista rad man kom från. Varför: pekar på samma sak som U-26 och p8b, och skyddar elevers framsteg. Kostnad: liten. Överlapp: inget issue, men nära lektionsbekräftelsen "Lämna lektionen?" (S-17, p4).
4. **44 px pekytor på pekskärm, 24 px kvar på mus (TG-05, S-21).** Klusterringar, kryss, låsta tidsknappar, "Källor"/"Nästa"-länkar. Varför: användarna mätte samma sak och barnet (p9) missade mål. Kostnad: medel (kluster kräver osynlig träffyta utan att täcka grannar, som #3464 redan löst för tidslinjen). Överlapp: inget av #4177–#4186 uttryckligen; Dagens citat-krysset (D.2) täcks.
5. **Skärmläsarens struktur: kortare canvasetikett, färre knappar i reglaget, roll och rubrik på `#help` och turkort (TG-10, p8b).** Ungefär 75 "Visste du?"-knappar kan bli en grupp med en sammanfattning ("75 Visste du?-händelser, Tab för att gå igenom") eller tabindex -1 med piltangenter. Varför: p8b kallade det en mur och jag mätte canvasetiketten (cirka 300 tecken). Obs: båda är simulerade, ingen riktig skärmläsare; be någon provar med NVDA eller VoiceOver innan större byggen. Kostnad: medel. Överlapp: ingen av #4177–#4186; delvis #3409 (äldre).
