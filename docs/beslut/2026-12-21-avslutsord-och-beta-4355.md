# Avslutsord: Stäng, Dölj och Skicka förslag, och betaraden i de, es och fr (#4355, #4345)

**Datum:** 2026-12-21
**Beslutat av:** DasKrokodil, fråga 2 i granskningen 2026-12-21 ([2026-12-21-rutor-menyer-ikoner.md](2026-12-21-rutor-menyer-ikoner.md): "Avslutsord: ja"; fynd T-01, T-10, T-11, T-31, T-04). Byggt av Claude Code.
**Gäller:** `index.html`, `data/ui/` (alla fem språk), `data/intro.json`, `data/vyer.json`, `js/i18n.js`, `js/main.js`, `js/ui/intro.js`, `js/ui/legend.js`, `js/ui/citat.js`, `css/style.css`, `docs/ordlista-oversattning.md`, tester.

Ordformen "Lämna …" ([2026-12-20-samma-utgang-4208.md](2026-12-20-samma-utgang-4208.md)) gäller som förut: Lämna turen, Lämna lektionen, Lämna jämförelsen, Lämna resan och Lämna Följ ändras inte. Det här kompletterar den så att "Lämna" bara betyder att ett läge tar slut.

## Beslut

1. **× heter alltid "Stäng"** (`common.close`: Stäng, Close, Schließen, Cerrar, Fermer). Det gäller kryssen i Hjälp, Inställningar, Om projektet, Om dina uppgifter, För lärare, Kom igång, Quiz, förslagsformuläret, Dagens citat (kortet och raden under årtalet), jakten, tipset vid tidslinjen, tipset i teckenförklaringen och teckenförklaringen för stater och områden. Förut hette de "Stäng hjälpen", "Stäng Inställningar", "Stäng quizet", "Avsluta jakten" och så vidare. Rutan har redan sitt namn (rubriken, `aria-labelledby`), så kryssen behöver inte upprepa det. De fjorton nycklarna som gav kryssen egna namn är borttagna i alla språk (`help.close`, `settings.close`, `about.close`, `privacy.close`, `teacher.close`, `quiz.close`, `feedback.closeLabel`, `tip.yearClose`, `legend.hintClose`, `legend.closeEmpires`, `quote.close`, `hunt.close`, `intro.close`, `quote.strip.close`), och med dem `common.next`, som bara Visste du?-kortet använde.
   - **Undantag 1: turkortets kryss** (`#tour-close`) är dolt sedan #1572; Lämna turen i kortets fot är utgången. Det behåller sitt namn.
   - **Undantag 2: kryssen i Just nu-raden** (`.just-nu-x`) tar bort ett märke och heter "Ta bort …". De stänger ingen ruta.
   - **Knappen "Avsluta jakten"** (`#hunt-end`, med text) är oförändrad; det är kryssets namn som är ändrat.
   - **Citatradens kryss** hette "Dölj Dagens citat (finns kvar i Mer)". Texten pekade dessutom på ett menynamn som #4261 tog bort. Kryssen heter nu Stäng, och citatet nås som förut via Meny.
2. **"Dölj" bara för det som går att visa igen.** Kvar finns Visste du?-kortets Dölj (kortet fälls till fliken "Visste du? 1" och kommer tillbaka med den), Dölj/Visa-växlarna för händelserna för hela jorden, tidsknapparna, svaret på duken, originalet av ett citat och tolkningen av en arts utseende. Provet listar de sju nycklarna som får innehålla ordet.
3. **"Lämna förslag" blir "Skicka förslag"** i menyn (Dela), dialogens rubrik, länkarna i Hjälp, Om projektet och Om dina uppgifter, hänvisningen i Om källorna och "Tills dess kan du skicka förslag via GitHub". Knappen i formuläret hette redan så. Engelska, tyska, spanska och franska hade redan "Send a suggestion", "Vorschlag senden", "Enviar una sugerencia" och "Envoyer une suggestion"; där ändras bara engelskans "leave suggestions via GitHub" till "send suggestions". Ordlistan har raden.
4. **Visste du?-kortet (T-10):** "Nästa" blir **"Nästa kort"** (`ff.next`: Next card, Nächste Karte, Siguiente tarjeta, Carte suivante) och raden "Visste du? → 491 f.Kr." blir **"Hoppa till 491 f.Kr."** (`ff.surpriseTarget`: Jump to {year}, Zu {year} springen, Ir a {year}, Aller à {year}). "Nästa" ensamt finns kvar i Kom igång och i turerna, där det betyder nästa steg. Orden är längre än förut, så kortets fot (`.ff-foot`) får radbrytning mellan länkarna också på dator, och länkarna bryts aldrig mitt i (samma regler som i smal skärm sedan #1138 och #1859).
5. **Kom igång (T-11):** **"Hoppa över" är borttaget.** × gör samma sak (och Escape), och × är utgången i alla andra rutor. Texten `labels.skip` i `data/intro.json` och knappen `#intro-skip` är borta. Webbläsarprovets träffytemätning för Kom igång mäter nu × och Nästa.
6. **Betaraden i de, es och fr (T-31, #4345):**
   - Upplysningen efter ett språkbyte ("Översättningen är i arbete …") är nu ett *besked* i stängregistret (`js/surfaces.js`, gruppen `besked`, id `lang-notice`) som länkbeskedet och lappen "Börja här!": den stängs av varje ruta, meny eller dialog som öppnas, och av Escape. Förut låg den kvar över panelrubrikerna ("Gleichzeitig", "Lager") i 15 sekunder.
   - I smal skärm lades den över Meny och Turer (fast `top: 56px`, men toppraden är två rader hög på tyska, spanska och franska). Den får nu sitt läge ur toppradens underkant (`--lang-notice-top`, räknas om när raden ändrar storlek).
   - Märket "beta" per språk i språklistan och förklaringen under listan (#3499) är oförändrade. Ett särskilt Beta-märke på själva språkknappen byggs inte: upplysningen försvinner nu av sig själv när något annat öppnas, och språkknappen är redan liten.
7. **Raden "Utforska/Entdecken/Explorar" (T-04, första delen) finns inte längre.** Menyn i två nivåer (#4261) tog bort gruppen Utforska ur toppraden: uppe står språk, Samtidigt, Händelser, Turer och Meny. Mätt i 1024, 1100, 1280 och 1400 px på spanska och franska (och sedd på tyska i 1280 px): toppraden är en rad. Inget är därför ändrat i layouten.
8. **Märket "off" (T-04, andra delen):** `panel.badgeOff` i `data/vyer.json` är nu **"no"** på spanska och **"non"** på franska (tyska "aus" och engelska "off" som förut). Mätt i toppraden: spanskans "desactivado" (65 px bredare än "off") och "apagado" (29 px) bröt raden i 1280 px så att Meny hamnade på en egen rad, och franskans "désactivé", "arrêt" och "éteint" gjorde toppraden tre rader hög i 360-400 px; "no" och "non" ryms som "off" gjorde. Ordlistan har skälet. Märket ingår i knappens tillgängliga namn ("Acontecimientos no: …", WCAG 2.5.3: namnet ska innehålla den synliga texten), så en längre talad form hade krävt ett eget fält och byggs inte här. Ordet är kort men begripligt bredvid "Händelser"; en bättre formulering prövas i användartestet (#4356).

## Lämnat utanför

- "Sluta följa Mali" (T-02) går emot #4208 och är inte med. "Lämna Följ" står kvar.
- Namn på växeln Händelser ("Markörer") och Lager-rubriken väntar på användartestet (#4356).
- #4344 (hänvisningen "Lämna förslag i Hjälp") är ihopslagen (#4374, #4399): Om projektet och Om källorna pekar på Meny, under Dela. Här byts bara namnet, och `tests/lamna-forslag-hanvisning.test.mjs` följer namnet (filen behåller sitt namn).

## Granskning

Ingen expertagent (`sprak-en`, `sprak-de`, `sprak-es`, `sprak-fr`, `ux-tillganglighet`) kunde kallas in i den här körningen. Översättningarna är korta (Stäng, Nästa kort, Hoppa till) och följer ordlistans mönster, och artigt tilltal berörs inte (alla nya texter är etiketter i infinitiv eller substantiv). De ska ingå i batchgranskningen före release: översättningspasset (`Nächste Karte`, `Zu {year} springen`, `Siguiente tarjeta`, `Ir a {year}`, `Carte suivante`, `Aller à {year}`, es `no` och fr `désactivé` som märke) och `ux-tillganglighet` (alla kryss heter nu bara Stäng; skärmläsaren får rutans namn ur rubriken).

## Tester

- `tests/avslutsord-4355.test.mjs`: ingen sträng i `data/ui/sv.json` innehåller "Lämna förslag", varje × heter `common.close`, borttagna nycklar finns inte kvar, "Dölj" bara på de sju nycklarna, Nästa kort och Hoppa till på fem språk, Kom igång utan Hoppa över, märket för "av" översatt, betaraden som besked.
- `tests/webblasare.mjs`: "ord och mikrotext (#3499): × heter Stäng, Nästa kort och Hoppa till, en väg ut ur Kom igång och betaraden stängs av en ruta, på fem språk (#4355, #4345)", på dator och mobil. Den ersätter inget; "reservspråket: upplysning vid språkbyte täcker inga knappar" (#1378) är oförändrad. Provet "introduktionen" mäter träffytor för × och Nästa, inte längre den borttagna knappen.
- `tests/legend.test.mjs` väntar nu `aria-label` = `common.close` på kryssen i teckenförklaringen för stater i stället för `legend.closeEmpires`.
- `node --test 'tests/*.test.mjs'`, `python3 tools/oversattning.py` (inga oöversatta texter), `scripts/kontrolltackning.mjs`.

## Berör
#4355, #4345, #4334, #4208, #4261, #4262, #4344, [2026-12-21-rutor-menyer-ikoner.md](2026-12-21-rutor-menyer-ikoner.md), [2026-12-20-samma-utgang-4208.md](2026-12-20-samma-utgang-4208.md), [../ordlista-oversattning.md](../ordlista-oversattning.md).
