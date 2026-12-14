# Teman: Spela hoppar, temakortet, bok och ikoner (2026-12-14, #3633, #3640)

## Beslut

DasKrokodil svarade **ja** på alla tio frågorna i #3633 (UX-rapporten [2026-12-14-teman-spela-bok-ikoner.md](../ux-review/2026-12-14-teman-spela-bok-ikoner.md)) och på Q1–Q7 i #3640 (gnällpasset [2026-12-14-gnallpass-teman.md](../ux-review/2026-12-14-gnallpass-teman.md)), med rekommendationerna som de står:

1. **Spela i ett tema hoppar** till nästa händelse och väntar på Fortsätt; varje händelse är en hållplats (ingen ny datafält, samma modell som platser, beslutet 2026-12-13 #3563). En synlig växel **Spola tiden** ger dagens spolning. Föregående/Nästa och "n av Y" gäller **alla** teman.
2. **Temakortets ordning ändras:** inledning och numrerad lista (Innehåll) först, verktygen i en hopfälld rad (**Kartlager**), temats linjer på från början. Det ändrar beslutet 2026-12-12-teman-knapp-och-temakort (lagret slås på först vid tryck).
3. **Ett tema slår på rätt lager** när det startar (Händelser, och Resor om temat har linjer) och säger det; lagren återställs vid avslut (beslutet 2026-12-12-tema-forvarning-och-aterstallning gäller för återställningen).
4. **Tillbaka till hela tiden** återställer året före temat; länken "Tillbaka till {år}" ligger kvar.
5. Knappen **Fakta** heter **Om temat** i ett tema; chipen "Tema: …" öppnar temakortet.
6. **Dagens citat** får ett × som minns valet och döljs när ett tema följs (se beslutet 2026-12-13 om citatraden, som redan döljer den i tur, lektion och Jämför).
7. **Boken:** omslag, innehåll och kapitelsida som sidopanel eller ark (inte en ruta över globen); omslaget litet och överhoppningsbart; "Kapitel X av Y" för temats händelser (ordlistan uppdateras); boken ersätter en befintlig ruta i stället för att läggas till.
8. **Ikoner:** fältet `icon` i `data/teman.json`, egna ikoner ur `img/icons/` först (Lucide ISC och Tabler MIT bara om de egna inte räcker, med notering i `THIRD-PARTY-NOTICES.md`), alltid med text bredvid. Förintelsen utan dekorativ ikon. Inte skalle och spruta för Teknik och medicin.
9. **Grafisk symbol** för händelser utan foto; ritade bilder bara för händelser DasKrokodil väljer, i ChatGPT enligt `docs/bilder-ai-illustrationer.md`. Tydligt märkta som illustration.
10. **Turordning:** S1–S6 först (#3646–#3651), därefter boken (#3652, milstolpe 6.9.0), sist ikoner och symboler (#3653, #3654). Buggarna #3632 och #3639 före allt.

## Varför

Spela spolade 8 490 år i Teknik och medicin eftersom bara händelser märkta `top` eller `major` är hållplatser, medan Himlen och Mat stannar vid alla: beteendet var slumpartat mellan teman. Fyra blinda persona-agenter (gnällpasset) ville alla ha hoppet mest, och tog upp det som saknades i förslagen: tom glob vid temastart, Tillbaka till fel år, en Fakta-knapp som ser död ut och ett citat som inte går att stänga. De rangordnade ikoner och teckningar sist, och ville ha en lättare bok. Allt är hypoteser tills riktiga besökare provat (docs/produkt/07).

## Följer av

Inga nya beroenden, ingen ny arkitektur, inget nytt datafält utom `icon` (punkt 8). Ny gränssnittstext läggs i alla fem språkfilerna i varje delissue. UX-granskning av ytorna sker i batch före release (beslut 2026-11-23).

## Genomfört

- **#3646 (punkt 3):** ett tema slår på lagret Händelser, och Resor och handelsvägar om temat har linjer, när det startar ur en meny (`prepare` i `js/focus/theme.js`). Ur en adress gäller lagren adressen bär. Temakortet säger det i raden under namnet ("Lagren Händelser, Linjer slogs på så att temat syns", `theme.layersOn`), och lagren återställs vid avslut som förut. Det ändrar beslutet 2026-12-12-teman-knapp-och-temakort: lagret Resor slås nu på när temat börjar, inte först vid tryck på "Visa temats linjer".
- **#3647 (punkt 4):** ett tema som börjar i en meny sparar året före temat (`yearBefore`). Tillbaka till hela tiden, Avsluta temat och Escape återställer det året (`leaveFocus` i `js/controllers/focus.js`), inte året där temat stod. Raden "Tillbaka till {år}" ligger kvar hela temat: den har ingen timer och tas inte bort av Spela, tidsändringar, Escape eller klick (`sticky` i `js/controllers/jump-back.js`); den försvinner när temat slutar eller när Tillbaka trycks. Inga nya texter.
- **#3648 (punkt 5):** knappen i fokusraden heter **Om temat** när ett tema följs (`theme.aboutButton`, som platsens Om platsen), och märket "Tema: …" i Just nu är en knapp som öppnar temakortet (`justnu.openTheme` är dess skärmläsartext). Övriga fokus och märken är som förut. Ordlistan har en rad för Om temat.
- **#3649 (punkt 6):** raden Dagens citat har ett × (`quote.strip.close`) som minns valet i webbläsaren (`hg-citat-dolt`), och raden döljs medan något följs (tema, plats, krig, rike, religion, resa; `.app.focusing`, förut bara `focus-var`). Kortet under Mer har en knapp som visar raden igen när den stängts (`quote.restoreStrip`, DasKrokodils önskemål i PR #3681). Citatet är knutet till **dagens datum** (`dayNumber` i `js/citat-rules.js`), inte till året på tidslinjen, och därför står samma citat kvar vid alla år.
- **#3650 (punkt 1):** Spela hoppar i **alla** teman. Varje händelse är en hållplats i tidsordning (`themeSequence` i `js/theme-stops.js`, ingen gräns och inget `top`/`major`); första Spela visar första händelsen, nästa Spela nästa, och pausen väntar på Fortsätt. Föregående händelse och Nästa händelse finns som hos glesa platser, med "Händelse n av Y" i fokusraden (`focus.eventCount`). Växeln **Spola tiden** (`focus.scrub`, `aria-pressed`, av som standard) ger tidens spolning med paus vid varje händelse och stegraden tillbaka; den glöms när temat slutar. Händelser med årsspann hoppar till spannets början, och Lugn rörelse hoppar i stället för att flyga (samma kod som glesa platser). Ändrat: temat pausade förut bara vid `top` och `major` om några fanns. Prickarna längs tidslinjen finns sedan #3464 (temamärkena). Inte gjort: att spegla växeln i Inställningar och att markera aktuell händelse bland prickarna.
