# Vilka rutor är öppna samtidigt (samtidigt-oppna)

> Del av [rutor, menyer och ikoner 2026-12-21](../2026-12-21-rutor-menyer-ikoner.md). Granskat på `main` 9899e3033 av en agent. Fynden är hypoteser tills riktiga användare bekräftar dem. Skärmbilderna ligger på grenen `skarmbilder` i `textgranskning-2026-12-21/`.


Granskad 2026-12-21 mot main (lokal server). Metod: stängregistret `js/surfaces.js` (CLOSES, ESCAPE_ORDER) lästes, sedan prövades alla par av 14 ytor (A öppnas, sedan B, sedan Esc) på fyra skärmar, 182 par per skärm. Rådatan (en JSON-fil per skärm) låg i granskarens arbetsmapp och är inte incheckad. Bilderna finns längst ned.

"Fri glob" = andel av globytan som inte täcks av någon ruta (mätt på rutnät). Startläget är taket: dator 61 %, mobil 67 %, iPad 59 %, liggande 34 %.

## Tabell: hur mycket av globen syns fritt (%)

| Kombination | Dator 1280 | Mobil 400 | iPad 1024 | Liggande 844 |
|---|---|---|---|---|
| Startläge (Visste du? som kort, flik eller handtag) | 61 | 67 | 59 | 34 |
| Visste du? helt uppfällt | 61 | 38 | 49 | 35 |
| Samtidigt | 39 (+ Visste du?) | 39 (+ handtag) | 36 | 20 |
| Samtidigt + Visste du? uppfällt | 39 | **14** | **26** | 21 |
| Händelsekort | 54 | 27 | 34 | 32 |
| Platskort (Följ) | 49 | 28 | 35 | 24 |
| Meny (Lager, Teman, Turer, Sök och följ) | 41-43 | **7** | 35-40 | 20-23 |
| Dialog (Hjälp, Inställningar, Lektion) | 43-45 | **8** | 37-42 | 22-23 |
| Förslagsformulär | 55 | 8 | 47 | 33 |
| Hoppa till år | 55 | 15 | 47 | 33 |
| Hoppa till år + Samtidigt | 34 | **10** | 24 | 19 |
| Tur igång (kort + händelsekort) | 33 | 23 | 20 | **20** |

Fler än två rutor samtidigt (utöver topprad och tidslinje) hittades i dessa fall, på alla skärmar om inget annat sägs:
- Samtidigt + Hoppa till år + Visste du? (3).
- Förslagsformulär + valfri meny, Hoppa till år eller Samtidigt + Visste du? (3).
- Platskort + Just nu-chip + meny eller dialog + Visste du? (dator, mobil).
- Mobil: Samtidigt + uppfällt Visste du? (2 ark, 14 % fri).

## Fynd

### S-01 Esc stänger den äldsta rutan, inte den senast öppnade
- Var: förslagsformuläret med en meny eller Hoppa till år ovanpå. Alla skärmar. Bild: se S-02.
- Ser: Öppna Lämna förslag, öppna sedan Hoppa till år (eller Lager, Teman, Samtidigt). Esc stänger formuläret, inte årsrutan man just öppnade. Esc-ordningen är grupp för grupp (`ESCAPE_ORDER` har dialog före popover före meny), inte efter `openedAt`.
- Varför: kommentaren i koden säger "det översta", men användaren ser en annan ruta som överst. Formulärtexten sparas (prövat: texten fanns kvar vid återöppning), så ingen data tappas, men den ruta man siktade på står kvar.
- Förslag: Esc stänger den centrala ytan med högst `openedAt` över alla grupper, och grupperna används bara som lika.
- Allvar 2, kostnad liten.

### S-02 Förslagsformuläret är inte modalt: toppraden nås och rutor öppnas över/bakom det
- Var: förslagsformuläret. Mobil, liggande, dator. Bild: [m-forslag-sam.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-forslag-sam.webp).
- Ser: Samtidigt, Meny, Hoppa till år fungerar medan formuläret är öppet. Panelen öppnas bakom formuläret och dess text lyser igenom (spöktext bakom rubriken "Lämna förslag"). På mobil blir fri glob 7 %. Andra dialoger (Hjälp mfl) stängs av tryck utanför, formuläret gör det inte (för att skydda texten), men det finns då ingen spärr.
- Varför: tre rutor i ett lager och oläsliga överlappande texter; man skriver i en ruta medan en annan öppnas.
- Förslag: formuläret får en skrim som blockerar toppraden (som Hjälp), eller så stänger `meny`, `sidopanel` och `popover` inte formuläret men blockeras (inert) så länge det är öppet.
- Allvar 2, kostnad liten.

### S-03 Hoppa till år stänger inte Samtidigt-panelen eller korten
- Var: Hoppa till år (popover) med Samtidigt-panel, händelsekort eller platskort. Mobil, liggande, iPad, dator. Bilder: [m-sam-hopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-sam-hopp.webp), [d-sam-hopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-sam-hopp.webp).
- Ser: `CLOSES.popover = [popover, meny, besked]`, alltså inte sidopanel eller kort. På mobil ligger årsrutan (431 px hög) ovanpå panelen och panelen lyser igenom. På dator ligger årsrutan över Visste du?-kortet och dess text syns genom rutan ("Ibn Battuta av ... håll. Samma år grundas Tenochtitlan"). Esc stänger bara årsrutan.
- Varför: överlappande text som inte går att läsa, 3 rutor, och fri glob 10 % på mobil.
- Förslag: på smal skärm och liggande stänger popover panel och kort; på alla skärmar ska popoverns bakgrund vara täckande (se S-09).
- Allvar 2, kostnad liten.

### S-04 Mobil: varje meny och dialog täcker nästan hela globen
- Var: Sök och följ, Lager, Teman, Turer, Hjälp, Inställningar, Lektion. Mobil 400. Bild: [m-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-lager.webp).
- Ser: menyerna är 594 px höga av 800 och lämnar 7 % av globen, dialogerna 732 px (8 %). Det går inte att se vad ett lagerval gör med kartan medan man väljer.
- Varför: Lager och Teman är val man vill se resultatet av direkt. Hör ihop med #4261 (menyn med resten), men #4261 tar inte upp höjden.
- Förslag: Lager och Teman som lågt ark (högst cirka 45 % av höjden) med globen synlig ovanför; Hjälp och Inställningar får fylla skärmen eftersom de är läsning.
- Allvar 2, kostnad medel.

### S-05 Mobil och iPad: två ark samtidigt (Samtidigt och Visste du? uppfällt)
- Var: mobil (14 % fri), iPad (26 %). Bild: [d-sam-vd.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-sam-vd.webp) (dator, samma sak i bred form).
- Ser: när Samtidigt öppnas fälls Visste du? ner till handtag (bra, `yieldToSurface`), men ett tryck på handtaget öppnar det bredvid panelen: panelen 176 px överst, arket 320 px nederst, globen blir en remsa. På iPad kan Visste du?-fliken öppnas medan panelen är öppen (27 % fri).
- Varför: två innehållsrutor som tävlar om samma yta.
- Förslag: på smal skärm och iPad stänger ett tryck på Visste du?-handtaget/fliken Samtidigt-panelen och tvärtom (en läsyta åt gången).
- Allvar 2, kostnad liten.

### S-06 Visste du? och Samtidigt visar samma sak
- Var: dator 1280 (och iPad). Bild: [d-sam-vd.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-sam-vd.webp).
- Ser: Visste du?-kortet (Mansa Musa 1324, Ibn Battuta 1325, Tenochtitlan 1325) och Samtidigt-panelen ("Hände år 1325: Ibn Battuta", "Pågick då ...") listar samma händelser för samma år, bredvid varandra, och lämnar bara 39 % fri glob. Visste du? har dessutom fem ingångar: kortet, pillret, chipen i Just nu, rombmärkena på tidslinjen och knappen "Visste du? → 491 f.Kr.".
- Varför: samma innehåll två gånger, och för användaren oklart vad som är skillnaden (båda svarar på "vad hände samtidigt").
- Förslag: på dator under cirka 1400 px viker Visste du? ner till pillret när Samtidigt öppnas (som på mobil), och öppnas Visste du? stängs panelen. Se regeln längst ned. Ändra inte innehållet här, det hör till #4261/#4262.
- Allvar 2, kostnad liten.

### S-07 Samtidigt-knappen gör inget synligt medan ett kort är öppet
- Var: dator och iPad (bred skärm), när händelse- eller platskortet är öppet. Bild: [d-hk-sam.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-hk-sam.webp) (kortet öppet, Samtidigt lyser som aktiv men panelen syns inte).
- Ser: knappen blir mässingsfärgad men panelen ligger dold bakom kortet (samma yta, panelen får `visibility: hidden` och z-index under kortet). Efter Esc stängs kortet men panelen kommer inte fram.
- Varför: knappen ser tryckt ut utan effekt. Koden säger att panelen och kortet delar yta i bred skärm men att en öppnad panel bara stänger kortet i smal skärm (`by === 'panel' && !narrow.matches`).
- Förslag: en öppnad panel stänger kortet också i bred skärm (den som öppnas sist vinner, som regeln för platskort redan säger).
- Allvar 2, kostnad liten.

### S-08 Följ-fältet ligger ovanpå Hjälp-dialogen
- Var: Följ plats/rike aktivt, sedan Hjälp. Dator och mobil. Bilder: [d-pk-hjalp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-pk-hjalp.webp), [m-pk-hjalp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-pk-hjalp.webp).
- Ser: fältet "Följer ... Spela / Fakta / Lämna Följ" ritas ovanpå dialogen och döljer rader i Hjälp ("Mer om tidslinjen", en del av listan). På mobil står fältet mitt i dialogtexten. Dessutom ligger Just nu-chipen och Visste du?-kortet kvar bredvid dialogen på dator.
- Varför: `CLOSES.dialog` rör inte Följ-fältet, och fältet har högre lager än dialogen. Dialogregeln i koden säger att en dialog ligger "överst och ensam".
- Förslag: dialogens lager (--z-dialog) över Följ-fältet, tur-/lektionsbanden och Just nu; på smal skärm döljs Följ-fältet medan en dialog är öppen.
- Allvar 2, kostnad liten.

### S-09 Hoppa till år är genomskinlig och släpper igenom rutan under
- Var: Hoppa till år, dator (och mobil, se S-03). Bild: [d-sam-hopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-sam-hopp.webp).
- Ser: popovern har halvgenomskinlig bakgrund, så texten i Visste du?-kortet syns genom den.
- Förslag: täckande bakgrund (`--bg` utan alpha) på popover. Samma sak syns bakom formuläret på mobil.
- Allvar 1, kostnad liten.

### S-10 Fokus hamnar på Mer när en dialog ersätter formuläret
- Var: förslagsformulär öppet, sedan Mer, sedan Hjälp, Inställningar eller Lektion. Dator (prövat med tangentbordsfokus).
- Ser: Hjälp öppnas men fokus står kvar på Mer-knappen (`btn-more`), inte på Hjälps stängknapp som annars. Formulärets `close()` lägger tillbaka fokus på sin öppnare efter att Hjälp tagit det. Även efter Esc över en årsruta (S-01) hamnar fokus på Mer.
- Varför: tangentbords- och skärmläsaranvändare hamnar utanför den dialog som är öppen.
- Förslag: `surfaces.opened()` stänger andra dialoger utan `refocus` (det gör den, `close(false)`), men formulärets egen stängning måste respektera det; prova att fokus sätts efter att alla `close(false)` körts.
- Allvar 2, kostnad liten.

### S-11 Liggande telefon: en tur fyller hela skärmen och klipper texten
- Var: liggande 844x390, tur igång. Bild: [l-tur.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-l-tur.webp).
- Ser: turkort (vänster) och händelsekort (höger) ligger sida vid sida och täcker globen helt (20 % fri). Turkortets text avbryts mitt i en mening och Nästa-knappen syns inte utan rullning. Samtidigt-panelen täcker högra halvan (20 %), [l-sam.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-l-sam.webp).
- Varför: 844 px räknas som bred skärm (smal är högst 760 px), så den får dator-layouten på 390 px höjd.
- Förslag: hör till #4204. Lägg till: i liggande visas bara ett kort av turkort och händelsekort, och Nästa ligger fast.
- Allvar 3, kostnad medel (tillhör #4204).

### S-12 Liggande och mobil: en öppen meny döljer de andra knapparna
- Var: liggande, mobil. Bild: [l-sok.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-l-sok.webp).
- Ser: Sök och följ-menyn täcker Lager, Teman och Turer; ett klick på dem går inte fram (prövat: tidsgräns). Man måste stänga först. På dator fungerar byte direkt.
- Förslag: en meny som täcker knapparna ska ha tydligt stängkryss (finns) och stängas av tryck utanför, annars lämnas.
- Allvar 1, kostnad liten.

### S-13 Händelse- och platskort på mobil döljer Visste du? helt och på liggande hela toppraden
- Var: mobil och liggande.
- Ser: öppet kort tar bort Visste du?-handtaget (mobil) och alla knappar i toppraden (liggande, css/style.css rad 4297: `top-actions` döljs). Samtidigt-knappen går inte att trycka (tidsgräns i alla par). Rimligt för läsning, men inget visar hur man kommer tillbaka förutom kryss.
- Förslag: acceptabelt, men nämn i regeln: kort stänger allt annat, och krysset är enda vägen.
- Allvar 1, kostnad liten.

## Det som fungerade
- Ingen stängd ruta kom tillbaka av sig själv: Dölj på Visste du? står kvar efter Samtidigt, Lager och +100 (dator).
- Dialog stänger dialog, meny, sidopanel och kort (utom formuläret, se S-02).
- Meny stänger panel och kort; Esc från vanliga dialoger lägger fokus på rätt knapp.
- Tur och lektion tar bort toppraden så att inga rutor öppnas ovanpå.

## Förslag: en enkel regel för antal och typ

Tre sorters rutor:
1. **Läsrutor:** Samtidigt, händelsekort, platskort, Visste du?, turkort. Högra sidan på dator/iPad, ark nedtill på mobil.
2. **Val:** Lager, Teman, Turer, Sök och följ, Hoppa till år, Hoppa/Mer.
3. **Dialoger:** Hjälp, Inställningar, Lektion, Förslag, Källor.

Regel per skärm:
| Skärm | Högst samtidigt | Vilka |
|---|---|---|
| Dator 1280 och större | 2 | en läsruta till höger (Samtidigt eller kort) plus Visste du? till vänster, eller en meny. Meny och dialog stänger läsrutan till höger. Visste du? viker sig till pillret när Samtidigt öppnas om fönstret är smalare än cirka 1400 px |
| iPad 1024 | 1 | en av läsrutorna, en meny eller en dialog. Visste du? är en flik som stänger Samtidigt |
| Mobil 400 | 1 | en ruta åt gången; Visste du? är handtag och fälls ner av allt annat; Lager och Teman som låga ark |
| Liggande 844x390 | 1 | samma som mobil, men aldrig turkort och händelsekort samtidigt |

Dessutom, på alla skärmar:
- Dialoger ligger överst, ensamma, och stänger Följ-fältet och Just nu medan de är öppna (S-08). Förslagsformuläret blockerar toppraden (S-02).
- Hoppa till år är en val-ruta och stänger läsrutor på smal skärm (S-03).
- Esc stänger den senast öppnade rutan (S-01).
- Fokus går alltid in i den nyöppnade rutan och tillbaka till knappen när den stängs (S-10).

## Redan fångat (inte nytt)
- #4204 liggande telefon: S-11 hör hit.
- #4210 gemensam panelmall: lagerordningen i S-08 och bakgrunderna i S-09 kan tas där.
- #4261: menyer och Samtidigt/Turer synliga; S-04 (höjd på mobil) är ett tillägg.
- #4262: stora knappar; berörs inte.

## Topp 5
1. S-08 Följ-fältet ligger ovanpå Hjälp-dialogen (allvar 2, liten).
2. S-05/S-06 Två ark/rutor tävlar om ytan: Samtidigt + Visste du? visar samma händelser (allvar 2, liten).
3. S-03 Hoppa till år stänger inte panelen eller korten, och den är genomskinlig (allvar 2, liten).
4. S-04 Mobil: meny och dialog lämnar 7-8 % av globen (allvar 2, medel).
5. S-01/S-02 Förslagsformuläret är inte modalt och Esc stänger fel ruta (allvar 2, liten).

## Skärmbilder

![samtidigt-oppna d-hk-sam.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-hk-sam.webp)

![samtidigt-oppna d-pk-hjalp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-pk-hjalp.webp)

![samtidigt-oppna d-sam-hopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-sam-hopp.webp)

![samtidigt-oppna d-sam-vd.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-d-sam-vd.webp)

![samtidigt-oppna l-sam.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-l-sam.webp)

![samtidigt-oppna l-sok.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-l-sok.webp)

![samtidigt-oppna l-tur.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-l-tur.webp)

![samtidigt-oppna m-forslag-sam.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-forslag-sam.webp)

![samtidigt-oppna m-lager.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-lager.webp)

![samtidigt-oppna m-pk-hjalp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-pk-hjalp.webp)

![samtidigt-oppna m-sam-hopp.webp](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/textgranskning-2026-12-21/samtidigt-oppna-m-sam-hopp.webp)
