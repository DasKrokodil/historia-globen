# Stängmätning: baslinje (#3489, del 2)

Datum: 2026-12-12. Verktyg: `tools/anvandartest/stangmatning.mjs` ([README](../../tools/anvandartest/README.md)). Mätt mot `main` `bfbb9f26e` (efter stängregeln del 1, #3495/#3509, och Hjälp i två nivåer, #3500/#3510), byggd med `scripts/build-site.sh`, i Chromium på dator 1280×800 (mus, minsta träffyta 24 px) och mobil 400×800 (pekskärm, 44 px). Hela rapporten (alla tabeller) och alla mätvärden ligger i [stangmatning-2026-12-12/rapport.md](stangmatning-2026-12-12/rapport.md) och [data.json](stangmatning-2026-12-12/data.json). Nästa mätning jämförs mot dem. Inget är rättat här: fynden är en lista, och ett samlande issue föreslås sist (inte skapat).

## Vad som mättes

28 ytor per enhet: de 24 som är anmälda i stängregistret (`surfaces.list()`: menyer, Samtidigt, platskortet, popovers, dialoger, jakten, besked) och fyra kort utanför det (Visste du?-kortet, händelsekortet, turkortet, Följ-bandet). Per yta: antal ytor öppna samtidigt, synligt stängsätt och dess träffyta, om något ligger över det, Escape, tryck utanför, fokus vid öppning och stängning, textmängd. Dessutom 20 par (öppna A, sedan B utan att stänga A) per enhet och en namnlista över alla synliga knappar i startläget, Platt karta, Upptäcktsresor och varje öppnad yta.

## Huvudsiffror

| | Dator 1280 | Mobil 400 |
|---|---|---|
| Ytor nådda | 28 av 28 | 28 av 28 |
| Ytor utan något problem | 21 | 19 |
| Anmälda ytor utan synligt stängsätt | **0 av 24** | **0 av 24** |
| Anmälda ytor där Escape stänger | **24 av 24** | **24 av 24** |
| Anmälda ytor med mer än en öppen i registret | 0 | 0 |
| Dialog stänger Samtidigt-panelen (acceptans i #3495) | ja, alla 9 | ja, alla 9 |
| Fokus vid öppning fel (anmälda ytor) | 0 | 0 |
| Fokus tillbaka till öppnarknappen, mätt | 10 ja, 0 nej | 5 ja, 0 nej |
| Stängsätt under minsta träffyta (44 px pekskärm, 24 px mus) | 0 | **2** (se nedan) |
| Namnlösa knappar och ikoner | **0** | **0** |
| Par där ett stängsätt täcks efter B | 6 av 20 | 4 av 20 |

Stängregeln del 1 håller alltså för det den lovade: alla anmälda ytor har ett synligt stängsätt, Escape stänger dem alla, en dialog stänger sidopanelen, och högst en yta i registret är öppen åt gången (alla 20 par per enhet: efter B är bara B öppen). Fynden nedan ligger **utanför registret**, i detaljerna, och i vad som ännu inte följer regeln.

## Fynd

### 1. Ytor utan synligt stängsätt (1)
- **Visste du?-kortet på mobil.** Kortet är ett halvöppet ark med ett handtag (`#ff-handle`, "Visste du?-kortet: visa mer"); ingen synlig "Dölj" eller kryss, och Escape stänger det inte. På dator har det "Dölj" (`#ff-min`, 44×26 px) men Escape stänger det inte heller. På mobil är kortet dessutom öppet vid start, så **varje yta på mobil har två saker öppna** (ytan och Visste du?-kortet). Bild: [mobil400--visste-du-utan-kryss.png](stangmatning-2026-12-12/mobil400--visste-du-utan-kryss.png). (Åtgärdsförslaget nämner redan "Dölj" på Visste du?-kortet, P5/#3499; det som mäts här är läget efter #3495.)

### 2. För små träffytor
- **Mobil (under 44 px):** besked-rutans "Stäng" (`link-notice`) 36×44 (för smal), Följ-bandets "Tillbaka till hela tiden" 142×34 (för låg).
- **Dator (mus, godkänt vid 24 px men under 44):** kryssen 30×30 i Samtidigt, tidsintervallet, de tre kartpopoverna (rike, religion, linje), Kom igång och quizet; Mer 72×31, Språk 62×32, Källors "Stäng" 62×31, besked "Stäng" 36×32, Visste du? "Dölj" 44×26, Följ-bandets knapp 156×31. På pekdatorer och surfplattor (iPad 810 px räknas som dator) är de under 44 px. Mäts inte som fel på dator, men noteras.
- Alla övriga stängsätt på mobil är minst 44×44.

### 3. Escape
- Visste du?-kortet och Följ-bandet stänger inte med Escape (båda enheterna). Båda ligger utanför registret med flit (åtgärdsförslaget: "undantag med skäl": kortet är innehåll, bandet är ett läge med synlig utgång). Mätningen visar vilka undantagen är.
- Allt annat stänger, även turkortet (Escape lämnar turen).

### 4. Tryck utanför
- **Platskortet stänger vid tryck på kartan** (dator och mobil), trots att regeln i åtgärdsförslaget säger att kort och Samtidigt-panelen inte ska stängas av tryck på kartan. Samtidigt-panelen följer regeln (stänger inte). Kan vara avsiktligt för platskortet (ett tryck på tom karta avmarkerar platsen): behöver ett beslut.
- **Linjens ruta (`route-pop`) på mobil stängde inte** vid tryck på kartan i två av tre körningar (och gjorde det i en); övriga rutor och menyer stänger. Ostabilt: bör provas för hand (pekhändelsen kan ha träffat en markör).
- Dialogerna Källor, Kom igång, quiz och månvyn täcker hela skärmen: ingen tom kartplats att trycka på (ingen regel mäts). Förslagsformuläret och jakten stänger inte vid tryck utanför (förväntat för formulär).

### 5. Fokus
- Vid öppning hamnar fokus i ytan eller på krysset för alla 24 anmälda ytor. Besked-rutan (statusmeddelande) flyttar inte fokus, vilket är rimligt.
- Vid stängning går fokus tillbaka till öppnarknappen där den syns (15 ytor, 0 fel). För dialogerna som öppnas ur Mer/Meny ligger öppnarknappen gömd i den hopfällda menyn: fokus hamnar då på Mer- eller Meny-knappen (`fokusEfter` i data.json), vilket är rimligt men räknas inte som mätt "ja".

### 6. Ytor som ligger över varandra (parproven)
Tio par av 40 gav ett täckt stängsätt, alla med **kort som ligger utanför registret** och därför inte stängs av en meny eller dialog:
- **Händelsekortet ligger kvar bakom Hjälp, Lager och Sök och följ** (alla sex par, dator och mobil) och dess kryss täcks av menyn eller dialogen. Bild: [dator](stangmatning-2026-12-12/dator1280--handelsekort-under-lager.png) och [mobil](stangmatning-2026-12-12/mobil400--handelsekort-under-lager.png).
- **Turkortet:** händelsekortet står kvar under turkortet och under Hjälp eller Lager (dator, två par); på mobil täcker Lager-menyn turkortets "Lämna turen". Bild: [dator1280--turkort-flera-ytor.png](stangmatning-2026-12-12/dator1280--turkort-flera-ytor.png) (turkort, händelsekort och paus-ruta samtidigt).
- Hjälp och sedan Källor (dator): Källor-dialogen täcker Visste du?-kortets "Dölj" (en dialog över ett kort, förväntat men noteras).
- Första kontrollen i turkortet på mobil, "Läs om händelsen", täcks av raden Föregående/Nästa (`primar-tackt`).
- Att följa en plats öppnar tre saker samtidigt (platskort, Följ-band, religionernas teckenförklaring); en tur öppnar turkort, händelsekort och paus-ruta. Det är innehåll som hör ihop, men det är mer än en sak åt gången utanför regeln.

### 7. Textmängd (synliga tecken)
Över 1 500: **Källor 1 338 280** (hela källregistret ligger som synlig text i dialogen), tidsintervallet 2 173, För lärare 1 696 (dator) och 1 580 (mobil), Samtidigt 1 552 (dator). Närmast under: Om projektet 1 110, platskortet 1 134 (dator) och 670 (mobil), Turer 1 067. Alla andra under 900. Gränsen 1 500 är en signal, inget fel; Källor är en utpräglad särfall.

### 8. Knappar och ikoner utan namn
- **Namnlösa: 0** (varken text, aria-label, title eller bildtext) bland alla synliga knappar och länkar i startläget, Platt karta, Upptäcktsresor och de 28 ytorna.
- **Ikoner med bara tillgängligt namn:** 20 knappar (dator) och 22 (mobil) i 37 grupper utan synlig text: kryss ×, ▶, kartans rikesmarkörer, kartans Zooma in, Zooma ut och Återställ kartan, tipsets kryss. Namnet syns inte för seende; `title` syns bara vid hovring. Ramknappen i Platt karta har `aria-label` "Återställ kartan" men `title` "Hela världen" (två olika namn på samma knapp).

## Förslag på ett samlande issue (inte skapat)

**Titel:** Stängregeln del 3: kort utanför registret och de sista detaljerna (efter stängmätningen)

Innehåll, i den ordning mätningen pekar:
1. Händelsekortet och turkortet ska stängas av (eller ligga under) en öppnad meny eller dialog, så att inget kort står kvar bakom med ett täckt kryss (anmäl dem i registret, grupp `kort`).
2. Visste du?-kortet på mobil: synlig "Dölj"/kryss och inte öppet vid start (hör ihop med P5, #3499); Escape för kortet och Följ-bandet, eller en uttalad regel att de är undantag.
3. Träffytor på mobil: besked-rutans "Stäng" (36 px bred) och Följ-bandets knapp (34 px hög) minst 44 px.
4. **Beslut (`beslut-krävs`):** ska platskortet stängas av tryck på kartan (mäts: ja, regeln säger nej)? Ska kryssen på dator och surfplatta (över 761 px bredd) vara 44 px (i dag 30×30 för de flesta)?
5. Kolla `route-pop` på mobil för hand (ostabil mätning) och turkortets "Läs om händelsen" som täcks av Föregående/Nästa på mobil.
6. Källor-dialogen renderar hela registret (1,3 miljoner tecken): fråga om en kortare första vy eller en lista som läses in vid rullning.

Regressionsmätningen körs om efter varje release (`tools/anvandartest/README.md`); acceptans för issuet: samma rapport utan raderna 1–3 ovan.

## Begränsningar

- Chromium med enhetsprofil, inte riktig Safari. Escape på pekskärm är en testartefakt (en telefon har inget tangentbord); raden visar vad tangentbordet gör.
- "Tryck utanför" trycker på en tom kartplats; dialoger som täcker hela skärmen mäts inte. Pekhändelsen kan träffa en markör: ostabila rader (route-pop) bör kontrolleras för hand.
- Träffytan är elementets egen ruta (osynliga `::after`-ytor räknas inte). Namnlistan läser attribut, inte webbläsarens fulla namnberäkning.
- Mätningen ersätter inte `ux-tillganglighet`: den ser inte ord, ordning eller det oväntade. Skärmbilder: fyra är incheckade; resten (en per yta) stannar utanför repot.
- En första körning före rättningarna i skriptet gav "ej nådd" för ytor efter Källor: orsaken var att skriptet laddade om sidan med en adress som bara skilde i fragmentet (ingen omladdning), inte appen. Rättat i skriptet.
