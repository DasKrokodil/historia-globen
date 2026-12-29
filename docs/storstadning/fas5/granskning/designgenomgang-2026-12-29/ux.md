# UX- och tillgänglighetsgenomgång av Historia-globen, nya sidan (dist/), 2026-12-29

Metod: produktionsbygget `dist/` på egen port, Playwright (chromium), riktig touch (`touchscreen.tap`) på 400×800 (2×), liggande 800×380, 320×640 och 640×400 (= 200 % zoom av 1280), dator 1280×800. Mätt med getBoundingClientRect, elementFromPoint, computed style och pixelprov. Ingen riktig skärmläsare, ingen Firefox/Safari, ingen verklig iPad. Inga repofiler ändrade. Skärmbilder: `/tmp/claude-0/s/497641744779/scratchpad/design/ux/s/` (hela sökvägar nedan som `s/<namn>.png`).

Grundläget: 0 konsolfel i alla körda ytor, ingen horisontell sidscroll i något läge (320, 400, 800×380, 640×400, 1280), alla dialoger håller fokus inne vid Tab (40 tryck, 0 läckor), Escape stänger alla paneler utom de som står i F4 nedan, fokusring syns överallt (2 px mässing, mörkbrun på pergament). Dialogerna har 44 px stängknapp på mobil.

## Ytor jag provade

Teckenförklaring: m = 400×800 touch, l = 800×380 touch, d = 1280×800, s = 320×640, z = 640×400 (200 %). "ok" = inget fynd utöver det som står. Siffra = fynd nedan.

| Yta | Läge | Storlek | Resultat |
|---|---|---|---|
| Startvy, rubrik, årtal, tidslinje, Spela | start | m, l, d, s, z | F1, F5, F8 (kort), F13 |
| Hoppa till år (årtalet) | öppen | m, l, d(mått) | F3, F9 |
| Samtidigt-knappen + panel (flikar, lista) | öppen | m, l, d, s, z | F9 (flikar 36 px, kryss 30 px i l), F14 |
| Samtidigt-listan: öppna en händelse | händelsekort | m, l | F2 (l), F9, F5 |
| Sök, tomt och med träffar ("Egypten", "zzzzq") | öppen, träff, 0 träffar | m, d, l, s | ok (Följ-etiketten syns), F9 (d: rader 35–40 px) |
| Meny (alla valen) | öppen | m, d, l, s, z | F10, F12 |
| Meny → Kartor (Glob, Platt karta, Gammal karta, Jämför) | utfälld | m | ok (44 px) |
| För lärare | öppen, Escape | m, d, l, s | F10, F11 |
| Lektionsläge (Vikingatiden) | steg 1 | m | F6 |
| Quiz och Dagens fråga | öppen | m | ok (modal, fokus tillbaka) |
| Samtidighetsjakt | öppen | m | F9 (Avsluta 31 px) |
| Hjälp | öppen | m, d, l, s | ok, F11 |
| Om projektet | öppen | m, d, l | F9 (länkrad 24 px) |
| Källor | öppen | m, d, l, s | ok (modal, Stäng 44 px på m/l) |
| Inställningar | öppen | m, d, l, s | ok (etiketter 62–121 px höga) |
| Om dina uppgifter | öppen | m, d, l | ok |
| Skicka förslag | öppen | m, d, l, s | F9 (fält 40 px) |
| Språkmeny | öppen | m, d, l | F9 (rader 40 px) |
| Större text, Börja om (fråga) | utlöst | m | ok |
| Välj ett ämne (ämnesarket) | öppet, rad utfälld | m, d, l, s | ok, F3 (läge bakom) |
| Visste du?-kortet | start, vikt, efter första tryck | m, l, d, s, z | F1, F12 |
| Följ (Egypten): fält stängt och Mer öppet, platskort "Det här följer du" | följer | m, l | F2, F8 |
| Tur (Egypten och pyramiderna): första steg, sista steg, slutkort, Escape | pågår | m, d, l | F6, F9, F15 |
| Platt karta | glob → platt | m, d | F5 (kontrast), F9 |
| Gammal karta (Upptäcktsresor) | på | m | F9 (3×16 px resmarkörer) |
| Jämför två tider | på | m | ok |
| Jordens läge (Jordens historia) | på, tryck på nedtonad Samtidigt | m | F11 |
| Animationsrutan (Spela ögonblick) | spelar | m | F4 |
| Klusterknapp ("N händelser nära varandra") | tryckt | m | F9 |
| Tangentbordsgång startsidan (22 Tab-steg) | start | d | F12 |
| 320 px bredd (11 ytor), 200 % zoom (3 ytor) | | s, z | F1 (320), ingen sidscroll |
| Reducerad rörelse | start | d | F16 |
| Tryck utanför (12 ytor) | | m | ok (panelen och Skicka förslag ska ligga kvar) |

## Fynd, i prioritetsordning

### F1. Visste du?-kortets fot krockar med och täcker innehållet (hög)
Var: `#funfact` och `.ff-foot` (sticky, `position: sticky`).
- 400×800 vid start: "Två källor stämmer" bryts till tre rader och Källor-länken (44×44 vid x 48) ligger ovanpå texten ("kä[Källor]llor"). "Nästa Visste du?"-knappen är 299 px bred från x 110 men kortet slutar vid x 384, så 25 px klipps; vid 320 klipps 105 px (`ff-surprise` höger kant 409 mot kort 304). Kortet skjuter också över hälften av globen i 320×640.
- Efter första tryck på globen (m) växer kortet 232 → 320 px, faktatexten kapas med "…" och foten staplas i tre rader.
- 800×380 vid start: faktatexten ("Medan Cheopspyramiden byggs…", y 181–256) ligger helt under foten (y 156–272). Kortet visar bara "VISSTE DU?", "Två källor stämmer", Källor och Nästa; själva fakta syns inte utan att rulla kortet.
- 1280×800: sista textraden skärs halvt av foten.
Drabbar: alla första gången-besökare på telefon, liggande telefon och 320 px. WCAG 1.4.10, 1.4.4, 2.4.3 (läsordning), 1.3.1. Mål M1, M2.
Förslag: foten en rad med `flex-wrap` och `min-width: 0`, "Nästa" ut ur foten under 480 px eller under texten, och ingen sticky fot när kortets höjd är under cirka 200 px (liggande). Mät foten och sätt kortets `padding-bottom` till den.
Skärmbilder: `s/00-load-m.png`, `s/22-ff-s.png`, `s/151-afterTap-m.png`, `s/120-l-load.png`, `s/00-load-d.png`.

### F2. Liggande 800×380: kort täcker toppknapparna (hög)
- Händelsekortet (`#detail`, 416–784 × 8–372) ligger över Samtidigt, Sök och Meny. `elementFromPoint` i knapparnas mitt returnerar `#detail`; Spela-knappen är 0×0. Samma sak i Följ (platskortet "Det här följer du").
- I turen (liggande) ger `elementFromPoint` för alla tre `globe-canvas`, alltså inte nåbara. Antagligen avsikt för turen (kontrollera), men det finns då bara "Lämna turen" ut.
Drabbar: användare av liggande telefon. WCAG 2.4.11 (fokus skymd), 2.5.8. Mål M1, M5.
Förslag: kortet ska börja under toppraden (top ≥ 56 px) i liggande, eller toppraden ligga över kortet.
Skärmbilder: `s/120-l-event.png`, `s/72-folj-l.png`, `s/30-tour1-l.png`.

### F3. Hoppa till år-rutan: "Välj ett ämne" ligger ovanpå, ingen stängknapp (hög/medel)
- 400×800: "Välj ett ämne" (z-ordning över rutan) täcker epokknappen "2020–nutid". Visste du?-kortet ligger kvar under.
- 800×380: "Välj ett ämne" täcker en epokknapp och Visste du?-pillret ligger ovanpå rutans kant.
- Rutan har inget kryss (`close: null`); Escape och tryck utanför stänger (provat). Förslag: kryss 44 px, och lägg rutan över alla flytande knappar (samma z-nivå som ämnesarket). Länken "Välj ett tidsintervall" är 112×24 px.
- Förifylld tideräkning är e.Kr. fast årtalet som visas är 2600 f.Kr. (m, l).
Skärmbilder: `s/02-year-jump-m.png`, `s/120-l-jump.png`.

### F4. Animationsrutan (Spela ögonblick) stängs inte med Escape (medel/hög)
Mobil: efter Escape ligger rutan kvar och fokus stannar i "Spela". Rutan har ingen `role="dialog"`, ingen etikett och täcker hela globen. Stäng-knappen finns (167×44). Provades bara på 400×800. WCAG 2.1.2/2.4.3 om fokus; frågan "Vad är öppet och hur stänger jag det" (6).
Förslag: Escape och `role="dialog"` med `aria-label`, fokus tillbaka till "Spela ögonblick".
Skärmbild: `s/161-animation9s-m.png`.

### F5. Text direkt över kartan saknar bakgrund (hög/medel)
- Mobil 400: "Figurerna är illustrationer · mer" (12 px, #a9a08c, samma som `.prova-figur-info`) och "Tom yta är ofta källbrist, inte tomt land" ligger mitt på globen, över land och markörer (cirka 1,2–1,5:1 över pergamentland, uppskattat från skärmbilden; mätt 7:1 bara mot mörk himmel). Rubrikraden "Dra i tiden och se vad som hände samtidigt i världen." ligger över globens kant i 400×800 (tagline y 155) och krockar med "Välj ett ämne" i 320×640.
- Platt karta (d): "2600-TALET F.KR." mäts till 2,08:1 (median) mot kartan, krav 4,5:1.
- Rubrikblockets mörka skugga är en hårdkantad rektangel som syns över kartan i Följ (m), tur (m, l), lektion (m) och i liggande start (x 12–720). Det ser ut som ett fel, inte en skugga.
WCAG 1.4.3. Förslag: gradient utan hård kant, eller ge raderna egen dämpad bakgrund, och flytta kartanoterna till en rad under rubriken. Överlappar troligen #5326 (klotet närmare rubriken); jag har inte kunnat läsa issuet.
Skärmbilder: `s/20-event-m.png`, `s/100-landtap-m.png`, `s/46-platt-d.png`, `s/72-folj-mer-m.png`, `s/120-l-load.png`.

### F6. "Välj ett ämne" ligger kvar under tur- och lektionskort (medel)
I tur och lektion (m, d) ligger knappen delvis under turkortet (3 px överlapp vid m; hälften dold vid d) och är kvar i lektionsläget där menyerna ska döljas. Ett läge öppet medan ett annat pågår (fråga 4). Förslag: dölj knappen under `.touring` och `.lesson`.
Skärmbilder: `s/30-tour1-m.png`, `s/30-tour1-d.png`, `s/80-lektion-m.png`.

### F7. (slås ihop med F6) Turkortet: skiljelinje går under "Nästa"-knappen (låg)
Linjen under knappraden ligger bakom "Nästa" (m, d). Kosmetiskt.

### F8. Följ, Mer öppet i 400 px: "Om platsen" ligger över titeln (medel)
"Om platsen" och "Lämna Följ" delar rad med "Egypten · 6600 f.Kr.–2013 e.Kr." och "Om platsen" täcker "e.Kr." (m). Förslag: länkarna på egen rad. Också: Escape i Mer lämnar Mer öppet (första Escape stänger platskortet), andra Escape lämnar Följ och fokus hamnar på Meny, inte på Sök-knappen som startade.
Skärmbild: `s/72-folj-mer-m.png`.

### F9. Träffytor under 44 px på pekskärm (medel)
Mätt på m eller l:
- Samtidigt-flikar 36 px hög, panelens handtag 28 px, panelens kryss 30×30 i liggande (44 i stående), "Visa 8 till i Asien" 92×24.
- Klusterknappar "N händelser nära varandra" 28×28 och 34×28.
- Gammal karta: resemarkörer på tidslinjen 3×16 px (14 st), kartbildsknappar 36×36.
- Händelsekort: "Visa vad som är osäkert" 24×24, "Rapportera faktafel" 126×34, "Kopiera källhänvisning" 130×24, "Vad betyder granskningsstatusen?" 24×24.
- Visste du?-handtag 368×36, "Fäll ihop" 68×26 (d).
- Samtidighetsjakt "Avsluta jakten" 111×31.
- Skicka förslag: fält 40 px, språkmenyn 40 px, Om-länkarna 24 px höga, "Visa Trias" 38 px bred, Tur "Källor" 34 px bred, "Läs om händelsen" 24 px (d).
- Dator: alla stängkryss 32×32 (ok för mus, men pekskärmslaptop/iPad ≥1024 px får 32).
WCAG 2.5.8 (24 px, godkänt förutom 24×24 utan mellanrum), projektregel 44 px. Förslag: vidga träffytan med `::after { inset: -10px }` som redan görs för `.ff-min`.

### F10. Fokus efter Escape och öppning (medel/låg)
- För lärare: Escape lämnar fokus på `body` (provat: `document.activeElement` = BODY). Övriga dialoger (Hjälp, Om, Källor, Inställningar, Om dina uppgifter, Skicka förslag, Quiz, Jakt) återför fokus till Meny-knappen, inte till menyvalet. Rimligt, men För lärare avviker.
- Meny öppnas med fokus på "Kartor", inte på första kontrollen "För lärare".
- Tryck utanför Hjälp/Inställningar/Om flyttar fokus till globen (`globe-canvas`), inte till Meny.
- Tab-ordningen på startsidan går Meny → Visste du?-kortets bildkort, fyra källänkar, "Fäll ihop" → först sedan "Välj ett ämne", som visuellt ligger ovanför kortet (WCAG 2.4.3).

### F11. Jordens läge: förklaringen täcker lägesväxeln (medel/låg)
Samtidigt och Sök är nedtonade (opacity 0,45, `aria-disabled="true"`) men ser klickbara ut. Tryck ger notisen "Gäller inte jordens historia", som läggs över växeln "Människans historia | Jordens historia" och döljer en del av texten. Förslag: notisen ovanför knapparna eller ersätt med `title`/förklarande text; mellanrum under växeln. Hjälp innehåller en SVG-etikett på 9,5 px (siffran "6"), under 12 px.
Skärmbild: `s/142-jorden-tap-samtidigt-m.png`.

### F12. Meny och struktur (låg)
- Menyn är genomskinlig så att pergamentkortet lyser igenom längst ned (320, 200 %); "Inställningar" läses dåligt; "Börja om" är halvt dold i 400×800 och kräver rullning, bara en brun fade antyder det. Förslag: opak bakgrund och synlig rullningsindikator.
- Ingen `<main>`-landmark, ingen "hoppa över"-länk, bara en H1 på startsidan (kortet och Samtidigt har inga rubriknivåer före dialogen öppnas). WCAG 2.4.1, 1.3.1.
- I Meny står "Hjälp" i en kolumn och Skicka förslag ensam i tredje på dator (1280): ojämnt, kolumn 1 har 0 px mellanrum mellan Kartor och Hjälp.
- Efter första tryck på globen i startläge visas först knapparna "Fäll ihop"/handtag på Visste du?-kortet; innan dess har kortet varken kryss eller ihopfällning (CSS `body.nya-start … #funfact #ff-handle, #ff-min {display:none}`). Kräver DasKrokodils ja: ska kortet kunna stängas direkt?
Skärmbilder: `s/90-320-meny.png`, `s/01-meny-m.png`, `s/01-meny-d.png`, `s/00-load-m.png`.

### F13. Liggande 800×380: etiketter över tidslinjen och klippt Visste du?-pill (medel/låg)
Kartetiketten "Det senaste stora skredet på Piton de la Fournaise · om 100 år" ritas över tidslinjen och gör årtal och prickar oläsliga. Visste du?-pillret klipps under Samtidigt-panelen ("Visste"). Skärmbilder: `s/120-l-event.png`, `s/05-panel-l.png`.

### F14. Samtidigt-flikarna klipps vid kanten utan tydlig rullning (låg)
"Amerika" klipps mitt i ordet (m, l). Fingret förstår det, men det finns ingen pil och flikarna är 36 px. Se F9.

### F15. Typografi i rubriker (låg)
IM Fell-gamla siffror ger "1250–1400" och "965–1225" som liknar romerska siffror i turtitlar och Följ-fältet; "årskurs 4–6" och "965–1225" bryts vid tankstrecket ("4-" / "6", "965-" / "1225", särskilt 320). Förslag: `font-variant-numeric: lining-nums` och icke-brytande tankstreck (U+2060). Desktop: turkortet har 11–11,5 px text ("Steg 1 av 9", kategorirad).

### F16. Reducerad rörelse (låg)
Med `prefers-reduced-motion: reduce` pulserar fortfarande Giza-markörens ring (533 px ändras på 3 s, bounding box 31×24 px). Små, men WCAG 2.2.2 gäller rörelse över 5 s. Globens gungning och övergångar stängs av.

### F17. Menyval som inte längre finns i produktionsbygget (kräver DasKrokodils ja)
`body.prova-amnen` (storstädningen #5055) döljer Lager, Teman, Turer-knappen, Kom igång, Dagens citat, Dela, Bjud på en kaffe och Händelser-knappen. Jag hittar ingen väg till introduktionen ("Kom igång") eller till Dela-länken (vyn som länk) alls; Lager nås inte heller (inte ens via ämnesarket). Tidsresenären (`spel.html`) finns inte i `dist/`. Om det är avsikten är detta bara en notering; annars saknas ingångar för M1 och delningen.

### F18. Tomt och reservlägen (ok, noteringar)
Sök utan träff: "0 resultat · Sök: …" och "Inget namn innehåller 'zzzzq'." utan förslag; "Rensa allt" finns. Raka citattecken ("zzzzq") mot typografiska i resten (låg).

## Inte hunnit eller inte kunnat öppna
- Regionvyn (land i Platt karta), rikeskort, religionskort, krigets berättelsekort, Samtidigt-kortet per ämne, kategoriutfällning i Samtidigt-panelen, pausnoter under Spela (Följ + Spela över tid), Spela ämne, Duk/projektor, lärarblad/QR/utskrift, innehållsvarning, språkbyte (omladdning), Gammal karta på platt karta.
- Tidsresenären (`spel.html`) och Kom igång-introduktionen: inte nåbara/utanför dist.
- Ingen riktig skärmläsare, ingen Firefox/Safari, ingen iPad, ingen mätning av fokusfälla i modala dialoger med Shift+Tab.
- Fynd som redan ligger inlagda (#5276–#5284, #5233, #5171, #5078, #5325, #5327, #5328) har jag inte kunnat läsa; F5 kan överlappa #5326. Nytt sedan förra granskningen: Följ-fältet med Mer (F8), "Följ" i Sök (ok), För lärare i Meny (F10, ingen krock med Meny-knappen), förklarande texter (#5318: F11 notisen).
