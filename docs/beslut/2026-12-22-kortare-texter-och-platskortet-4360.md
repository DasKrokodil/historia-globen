# Kortare texter i rutorna, "Visste du?-kort" och platskortet (#4360, #4363)

**Datum:** 2026-12-22
**Beslutat av:** DasKrokodil, granskningen 2026-12-21 ([2026-12-21-rutor-menyer-ikoner.md](2026-12-21-rutor-menyer-ikoner.md); fynd T-05, T-06, T-12, T-13, T-14, T-15, T-16, T-17, T-29, T-30). Byggt av Claude Code (Sonnet high, gränssnitt).
**Gäller:** `index.html`, `data/ui/` (alla fem språk), `data/platser.json`, `data/vyer.json`, `js/ui/explain.js` (ny), `js/ui/focusmenu.js`, `js/ui/panel.js`, `js/ui/justnu.js`, `js/ui/citat.js`, `js/just-nu-rules.js`, `js/controllers/render.js`, `js/focus/place.js`, `js/main.js`, `css/style.css`, `tests/`, `docs/`.

Ändrar inte det som [2026-12-21-avslutsord-och-beta-4355.md](2026-12-21-avslutsord-och-beta-4355.md), [2026-12-21-panelmall-och-tre-knapptyper-4210.md](2026-12-21-panelmall-och-tre-knapptyper-4210.md) och [2026-12-21-stora-knappar-borja-har-4262.md](2026-12-21-stora-knappar-borja-har-4262.md) redan beslutat. Inga fakta är ändrade; texterna är kortare och ordnade om.

## Beslut

1. **Raden "Vad är det här?" (T-13).** Ny återanvändbar komponent, `js/ui/explain.js`: en riktig knapp med `aria-expanded` och `aria-controls`, hopfälld från början, som fäller ut en förklaring i en ruta som redan är öppen. Den är inget eget lager och ingår inte i stängregistret (`js/surfaces.js`): den fäller bara ut text, och rutans stängning tar den med sig. Valet minns i sessionen per id, så att Sök (som ritas om vid varje tecken) inte fäller ihop raden. Den används i Teman, Turer, Sök och Dagens citat.
2. **Det som flyttats bakom "Vad är det här?"** (inget är borttaget; kort rad överst, resten bakom knappen):
   - **Teman:** överst "Ett urval händelser som hör ihop." Bakom raden: förklaringen om att temat visar alla sina händelser oavsett kategorival, och förvarningen "Temat börjar vid sin första händelse. Du kan hoppa tillbaka …".
   - **Turer:** överst "Bläddra själv i en tur, eller starta den som lektion." Bakom raden: hela förklaringen om skillnaden mellan tur och lektion (menyerna döljs, tiden stannar inom lektionens år, elev- och lärarblad).
   - **Sök:** överst "Det som pågår ±N år från ÅR, närmast först." Bakom raden: meningen om att listan visar ett bredare tidsfönster än det som syns på globen, och förklaringen för varje flik (visas bara på flikens egen flik).
   - **Dagens citat:** person, sammanhang och källa står kvar. Bakom "Om citatet": noten om källan och regeln för hur citat väljs. När en översättning visas står en rad före originalet ("Original på {språk}").
3. **Samtidigt (T-05):** upprepningen "Händelser är av" i listan (`eventsOffHelp`) är borttagen; knappen "Slå på Händelser" och raden under rubriken räcker. Detta ändrar andra meningen i [2026-12-12-samtidigt-forsta-gangen-3498.md](2026-12-12-samtidigt-forsta-gangen-3498.md) (texten som upprepade att Händelser är av); knappen och beteendet är oförändrade. `panel.countNote` är kortare ("Siffran på knappen är det som pågår. Flikarna räknar även det som ligger nära i tid.").
4. **Inställningar (T-12, T-14):** rubriken är "Pausa uppspelningen när …" och valen under är satsdelar som fortsätter den ("Visste du?-kortet visas", "ett krig bryter ut", "en stor händelse inträffar medan du följer ett krig" osv.) i stället för att varje rad börjar med Pausa. Raderna är grupperade (`role="group"` med rubrik) och de särskilda skärmläsarnamnen (`pFfLabel`, `pFocusLabel`, `pAutoLabel`) behövs inte längre. Det som händer efter kortet ("Gå vidare efter kortet") har en egen grupp. Förklaringarna under valen är hela meningar. "Om dina uppgifter" är en länk i Inställningar, under raderna och före Glöm mina val.
5. **"Skämttexter" i stället för "Skämtbilder" (avvikelse från issuet).** Satirerna är texter, inte bilder; "Skämtbilder" skulle ge fel förväntan. Ordet är därför *Skämttexter* (Humorous texts, Scherztexte, Textos de humor, Textes humoristiques). DasKrokodil kan ändra det tillbaka i `humor.label` om "Skämtbilder" var avsiktligt.
6. **"Visste du?-kort" i stället för "fun fact" i texter som besökaren ser (T-29, T-30).** Gäller `teacher.quizText`, `review.subjectHelp.Händelsen` och Inställningarnas pausval. **Källor-sidan är #4340** och är inte ändrad (nyckeln `review.subjectHelp.Fun facten` har kvar sitt namn).
7. **"Stat" i stället för "Rike" som typord (T-06):** `facts.kind.empire` och `search.type.empire` heter Stat, State, Staat, Estado, État. Det syns i sökningens typmärke och i märket i Just nu ("Stat: Mongolriket och dess khanat"). Ordlistans *Rike* (`help.glossary.empire`) och "Rikets berättelse" (`ff.kind.empire`) är oförändrade tills DasKrokodil bestämmer annat; orden i dem är inte samma sak som typmärket.
8. **Tidsskalans skarv (T-17):** teckenförklaringen säger "tidsskalan ändras här".
9. **Platskortet (#4363, T-15, T-16):**
   - **"Nästa" är en knapp.** När platsen inte har några händelser det här året men en senare, står tillståndsraden kvar som text och under den en knapp ("Hoppa till 1327" med händelsens namn). Knappen pausar uppspelningen, flyttar året och lägger fokus på kortets rubrik. Utan något att hoppa till är raden vanlig text som förut.
   - **Inledningen är en rad.** I 192 platser är den andra raden borttagen ur `data/platser.json` ("Följ Mali genom tiden: tryck på Spela eller dra i tidslinjen."), på alla fem språk. Den information som låg i första raden ("händelserna inom dagens gräns, i ordning") täcks av `place.sample` på kortet. **Moldavien, Malta och Cypern behåller två rader** eftersom första raden är landets egen historia. Kosovo och Taiwan är omskrivna för hand. Inga fakta är ändrade.
   - **Just nu (T-15):** tidsfönstret säger året det är runt ("Visar ±360 år runt 1325"), och texten byts på plats under uppspelning så att tangentbordsfokus inte tappas. **"Börja om från början" är borttaget ur raden** och finns bara i Meny (som frågar först, #4261); knappen i Meny döljs inte längre medan raden syns.
10. **`js/ui/explain.js` är inget lager** och är inte anmäld i `js/surfaces.js` (se punkt 1); koden för rutor som öppnas och stängs använder som förut stängregistret.

## Inte gjort

- Källor-sidans texter och nyckeln `review.subjectHelp.Fun facten` (#4340).
- Märkesbyte i Markörer (#4356).
- `help.glossary.empire` ("Rike") och `ff.kind.empire` ("Rikets berättelse"): se punkt 7.

## Granskning

Den som byggde har inga expertagenter i det här passet (`sprak-en`, `sprak-de`, `sprak-es`, `sprak-fr`, `ux-tillganglighet` kunde inte startas). Översättningarna och gränssnittet är därför egengranskade och bör tas med i batchgranskningen före release (CLAUDE.md, "Färre granskningar"). Särskilt värt att läsa: de tyska, spanska och franska pausvalen (satsdelar efter rubriken), översättningarna av *Stat*, de hårda mellanrummen (U+00A0) i franskan, och att raden "Vad är det här?" når tangentbordet och skärmläsare i rätt ordning.
