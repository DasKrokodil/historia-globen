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

## Ändrade tidigare beslut

- **Ett tema slår på sina lager när det börjar (#3646, punkt 3).** [2026-12-12-teman-knapp-och-temakort.md](2026-12-12-teman-knapp-och-temakort.md) sa att lagret Resor och handelsvägar slås på först när besökaren trycker Visa temats linjer. Nu slås **Händelser** på när temat börjar (och **Resor och handelsvägar** om temat har linjer), om de är av; temakortet säger det ("Lagren Händelser och Linjer slogs på så att temat syns. De stängs av igen när du avslutar temat."), och lagren återställs vid avslut enligt [2026-12-12-tema-forvarning-och-aterstallning.md](2026-12-12-tema-forvarning-och-aterstallning.md) (oförändrat). Står lagren redan på, eller har temats vy slagit på dem, ändras inget och ingen rad visas. Växeln Visa temats linjer är oförändrad.

## Följer av

Inga nya beroenden, ingen ny arkitektur, inget nytt datafält utom `icon` (punkt 8). Ny gränssnittstext läggs i alla fem språkfilerna i varje delissue. UX-granskning av ytorna sker i batch före release (beslut 2026-11-23).
