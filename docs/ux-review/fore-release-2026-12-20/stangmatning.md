# Stängmätning

Mätt 2026-12-20 på en byggd kopia av sidan (site, main daa84b0b2). Det här är en mätning, inget prov: exit-kod 0 oavsett fynd. Körs om efter varje release och jämförs med föregående rapport (`docs/ux-review/`).

## Sammanfattning

| Enhet | Ytor | Nådda | Utan problem | Problem (antal ytor per kod) |
|---|---|---|---|---|
| dator1280 | 33 | 32 | 22 | texttung 6, flera-oppna 3, kryss-stanger-inte 1, esc-stanger-inte 1 |
| mobil400 | 33 | 32 | 25 | stangsatt-litet 1, texttung 5, utanfor-avviker 1, flera-oppna 2 |

**Problemkoder:**

- `ej-nadd`: ytan gick inte att öppna i mätningen
- `saknar-stangsatt`: inget synligt kryss eller stängknapp
- `stangsatt-litet`: stängsättet (kryss, stängknapp eller öppnarknapp) är under minsta träffyta
- `stangsatt-tackt`: något ligger över stängknappen
- `stangsatt-utanfor`: stängknappen är utanför skärmen eller dold
- `primar-tackt`: något ligger över ytans första kontroll
- `kryss-stanger-inte`: ett klick på krysset stänger inte ytan
- `esc-stanger-inte`: Escape stänger inte ytan
- `utanfor-avviker`: tryck utanför gör inte det som förväntas
- `fokus-oppning`: fokus hamnar inte i ytan eller på dess knapp när den öppnas
- `fokus-stangning`: fokus går inte tillbaka till knappen som öppnade ytan
- `oppnare-ej-markerad`: öppnarknappen visar inte att ytan är öppen (aria-expanded)
- `flera-oppna`: fler än en yta i registret är öppen samtidigt
- `texttung`: mycket synlig text i ytan

## Per yta

**Storlek** = träffytan kring stängsättets mitt, mätt med elementFromPoint (en osynlig ::after-yta räknas, det som ligger över räknas bort; #3522). **Esc** "nej (undantag)" = ytan stänger med flit inte med Escape (Visste du?-kortet och Följ-bandet, stängregeln del 3). **Öppna** = antal ytor som är öppna samtidigt när ytan har öppnats: stängregistret plus kort och band utanför det, också sådant som redan var öppet vid start (Visste du?-kortet räknas inte i mobilens stängda läge, en rad med handtaget, som datorns flik; se "Öppet vid start" sist). **Tryck utanför** = ett tryck på en tom kartplats; "–" betyder att ingen tom kartplats fanns eller att ytan inte har någon regel. **Fokus ut** = fokus tillbaka på knappen som öppnade ytan; "–" = inte mätt (knappen syns inte eller ytan öppnas inte av en knapp).

### dator1280 (1280×800, mus, minsta träffyta 24 px)

| Yta | Grupp | Stängsätt | Storlek | Täckt av | Esc | Tryck utanför | Fokus in | Fokus ut | Öppna | Tecken | Problem |
|---|---|---|---|---|---|---|---|---|---|---|---|
| jump | popover | öppnarknapp Före 1325 | 121×85 |  | ja | ja | i-ytan | ja | 1 | 190 | – |
| range | popover | kryss Stäng | 42×42 |  | ja | ja | i-ytan | – | 1 | 4309 | texttung |
| panel | sidopanel | kryss Stäng | 42×42 |  | ja | nej | krysset | ja | 1 | 1568 | texttung |
| empire-pop | popover | kryss Stäng | 30×30 |  | ja | ja | i-ytan | – | 1 | 35 | – |
| religion-pop | popover | kryss Stäng | 30×30 |  | ja | ja | oppnaren | – | 1 | 30 | – |
| route-pop | popover | kryss Stäng | 30×30 |  | ja | ja | oppnaren | – | 1 | 435 | – |
| cluster-list | popover | ej nådd | | | | | | | | | inget recept (ny yta: lägg till i RECEPT i stangmatning.mjs) |
| place-card | kort | kryss Stäng | 44×44 |  | ja | ja | i-ytan | ja | 3 | 1134 | – |
| event-card | kort | kryss Stäng | 44×44 |  | ja | ja | body | – | 2 | 803 | flera-oppna |
| layers | meny | kryss Stäng | 44×44 |  | ja | ja | krysset | ja | 1 | 571 | – |
| focus | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | ja | 1 | 509 | – |
| themes | meny | kryss Stäng | 44×44 |  | ja | ja | krysset | ja | 1 | 911 | – |
| extra | meny | öppnarknapp Mer | 72×32 |  | ja | ja | i-ytan | ja | 1 | 164 | – |
| lang | meny | öppnarknapp Språk: Svenska | 62×32 |  | ja | ja | i-ytan | ja | 1 | 137 | – |
| help | dialog | kryss Stäng hjälpen | 44×44 |  | ja | ja | krysset | – | 1 | 530 | – |
| settings | dialog | kryss Stäng Inställningar | 44×44 |  | ja | ja | krysset | – | 1 | 805 | – |
| about | dialog | kryss Stäng Om projektet | 44×44 |  | ja | ja | krysset | – | 1 | 1110 | – |
| teacher | dialog | kryss Stäng För lärare | 44×44 |  | ja | ja | krysset | – | 1 | 3023 | texttung |
| sources | dialog | knapp Stäng | 63×32 |  | ja | – | krysset | – | 1 | 2693 | texttung |
| intro | dialog | kryss Stäng introduktionen | 42×42 |  | ja | – | krysset | – | 1 | 203 | – |
| quiz | dialog | kryss Stäng quizet | 42×42 |  | ja | – | i-ytan | – | 1 | 208 | – |
| feedback | dialog | kryss Stäng formuläret | 44×44 |  | ja | nej | i-ytan | – | 1 | 881 | – |
| moon | dialog | knapp Tillbaka till jorden | 121×44 |  | ja | – | i-ytan | ja | 2 | 1607 | flera-oppna, texttung |
| lineage | dialog | knapp Tillbaka | 76×44 |  | ja | – | i-ytan | ja | 4 | 663 | flera-oppna |
| hunt | uppdrag | kryss Avsluta jakten | 44×44 |  | ja | nej | i-ytan | – | 1 | 231 | – |
| tours | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | ja | 1 | 1592 | texttung |
| link-notice | besked | knapp Stäng | 36×32 |  | ja | ja | body | – | 1 | 58 | – |
| funfact | utanför registret | knapp Dölj Visste du?-kortet | 44×26 |  | nej (undantag) | nej | krysset | – | 1 | 389 | – |
| tur-kort | utanför registret | knapp Lämna turen | 88×44 |  | ja | nej | i-ytan | – | 3 | 491 | kryss-stanger-inte |
| foljband | utanför registret | knapp Tillbaka till hela tiden | 121×32 |  | nej (undantag) | nej | annat | – | 3 | 102 | – |
| platsens-karta | utanför registret | knapp Stäng platsens karta | 121×32 |  | nej | nej | krysset | – | 2 | 266 | esc-stanger-inte |
| folj-smaland-paus | utanför registret | knapp Sluta följa Småland | 121×32 |  | nej (undantag) | nej | i-ytan | – | 3 | 139 | – |
| folj-kazakstan-paus | utanför registret | knapp Tillbaka till hela tiden | 121×32 |  | nej (undantag) | nej | i-ytan | – | 4 | 146 | – |

### mobil400 (400×800, pekskärm, minsta träffyta 44 px)

| Yta | Grupp | Stängsätt | Storlek | Täckt av | Esc | Tryck utanför | Fokus in | Fokus ut | Öppna | Tecken | Problem |
|---|---|---|---|---|---|---|---|---|---|---|---|
| jump | popover | öppnarknapp Före 1325 | 60×44 |  | ja | ja | i-ytan | ja | 1 | 190 | – |
| range | popover | kryss Stäng | 43×44 |  | ja | ja | i-ytan | – | 1 | 4309 | stangsatt-litet, texttung |
| panel | sidopanel | kryss Stäng | 44×44 |  | ja | nej | krysset | ja | 1 | 1312 | – |
| empire-pop | popover | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 1 | 35 | – |
| religion-pop | popover | kryss Stäng | 44×44 |  | ja | ja | oppnaren | – | 1 | 30 | – |
| route-pop | popover | kryss Stäng | 44×44 |  | ja | nej (avviker) | oppnaren | – | 1 | 435 | utanfor-avviker |
| cluster-list | popover | ej nådd | | | | | | | | | inget recept (ny yta: lägg till i RECEPT i stangmatning.mjs) |
| place-card | kort | kryss Stäng | 46×45 |  | ja | ja | i-ytan | – | 3 | 670 | – |
| event-card | kort | kryss Stäng | 46×45 |  | ja | ja | annat | – | 1 | 665 | – |
| layers | meny | kryss Stäng | 44×44 |  | ja | ja | krysset | – | 1 | 571 | – |
| focus | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 1 | 509 | – |
| themes | meny | kryss Stäng | 44×44 |  | ja | ja | krysset | – | 1 | 911 | – |
| viewmenu | meny | öppnarknapp Meny | 68×50 |  | ja | ja | i-ytan | ja | 1 | 293 | – |
| lang | meny | öppnarknapp Språk: Svenska | 56×50 |  | ja | ja | i-ytan | ja | 1 | 137 | – |
| help | dialog | kryss Stäng hjälpen | 44×44 |  | ja | ja | krysset | – | 1 | 536 | – |
| settings | dialog | kryss Stäng Inställningar | 44×44 |  | ja | ja | krysset | – | 1 | 811 | – |
| about | dialog | kryss Stäng Om projektet | 44×44 |  | ja | ja | krysset | – | 1 | 1116 | – |
| teacher | dialog | kryss Stäng För lärare | 44×44 |  | ja | ja | krysset | – | 1 | 2913 | texttung |
| sources | dialog | knapp Stäng | 63×44 |  | ja | – | krysset | – | 1 | 2693 | texttung |
| intro | dialog | kryss Stäng introduktionen | 44×44 |  | ja | – | krysset | – | 1 | 203 | – |
| quiz | dialog | kryss Stäng quizet | 44×44 |  | ja | – | i-ytan | – | 1 | 265 | – |
| feedback | dialog | kryss Stäng formuläret | 44×44 |  | ja | nej | i-ytan | – | 1 | 881 | – |
| moon | dialog | knapp Tillbaka till jorden | 121×44 |  | ja | – | i-ytan | ja | 2 | 1607 | flera-oppna, texttung |
| lineage | dialog | knapp Tillbaka | 76×44 |  | ja | – | i-ytan | ja | 4 | 663 | flera-oppna |
| hunt | uppdrag | kryss Avsluta jakten | 44×44 |  | ja | nej | i-ytan | – | 1 | 231 | – |
| tours | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 1 | 1592 | texttung |
| link-notice | besked | knapp Stäng | 44×44 |  | ja | ja | body | – | 1 | 58 | – |
| funfact | utanför registret | knapp Dölj Visste du?-kortet | 62×44 |  | nej (undantag) | nej | i-ytan | – | 1 | 389 | – |
| tur-kort | utanför registret | knapp Lämna turen | 88×44 |  | ja | nej | i-ytan | – | 2 | 466 | – |
| foljband | utanför registret | knapp Tillbaka till hela tiden | 118×56 |  | nej (undantag) | nej | annat | – | 3 | 95 | – |
| platsens-karta | utanför registret | knapp Stäng platsens karta | 121×44 |  | ja | nej | krysset | – | 2 | 157 | – |
| folj-smaland-paus | utanför registret | knapp Sluta följa Småland | 118×56 |  | nej (undantag) | nej | i-ytan | – | 2 | 227 | – |
| folj-kazakstan-paus | utanför registret | knapp Tillbaka till hela tiden | 88×56 |  | ja | nej | i-ytan | – | 3 | 260 | – |

## Staplade ytor (öppna A, sedan B utan att stänga A)

| Enhet | A | B | Öppna efter A | Öppna efter B | Stängsätt täckt efter B |
|---|---|---|---|---|---|
| dator1280 | panel | layers | panel + funfact | layers + funfact | – |
| dator1280 | layers | focus | layers + funfact | focus + funfact | – |
| dator1280 | focus | panel | focus + funfact | panel + funfact | – |
| dator1280 | panel | help | panel + funfact | help + funfact | – |
| dator1280 | help | layers | help + funfact | layers + funfact | – |
| dator1280 | layers | help | layers + funfact | help + funfact | – |
| dator1280 | help | sources | help + funfact | sources + funfact | funfact: Dölj Visste du?-kortet täcks av span.lv-txt "2759 källkontrollerade" |
| dator1280 | settings | help | settings + funfact | help + funfact | – |
| dator1280 | lang | layers | lang + funfact | layers + funfact | – |
| dator1280 | themes | layers | themes + funfact | layers + funfact | – |
| dator1280 | tours | panel | tours + funfact | panel + funfact | – |
| dator1280 | panel | place-card | panel + funfact | place-card + foljband + religionsforklaring | – |
| dator1280 | event-card | help | panel + event-card | help + funfact | – |
| dator1280 | event-card | layers | panel + event-card | layers + funfact | – |
| dator1280 | event-card | focus | panel + event-card | focus + funfact | – |
| dator1280 | tur-kort | help | event-card + tur-kort + paus-ruta | help + tur-kort | – |
| dator1280 | tur-kort | layers | event-card + tur-kort + paus-ruta | layers + tur-kort + paus-ruta | – |
| dator1280 | foljband | help | place-card + foljband + religionsforklaring | help + foljband + religionsforklaring | – |
| dator1280 | funfact | help | funfact | help + funfact | – |
| dator1280 | funfact | layers | funfact | layers + funfact | – |
| mobil400 | panel | layers | panel + funfact | layers + funfact | funfact: Dölj Visste du?-kortet täcks av div.layer-views "Förval: vad vill du se på kart" |
| mobil400 | layers | focus | layers + funfact | focus + funfact | funfact: Dölj Visste du?-kortet täcks av button.focus-group-toggle "Teman (13)" |
| mobil400 | focus | panel | focus + funfact | panel + funfact | funfact: Dölj Visste du?-kortet täcks av span.meta "Religion · 1309–1376 · Avignon" |
| mobil400 | panel | help | panel + funfact | help + funfact | funfact: Dölj Visste du?-kortet täcks av details#help-glossary.help-marks "Vad betyder land, stat och rik" |
| mobil400 | help | layers | help + funfact | layers + funfact | funfact: Dölj Visste du?-kortet täcks av div.layer-views "Förval: vad vill du se på kart" |
| mobil400 | layers | help | layers + funfact | help + funfact | funfact: Dölj Visste du?-kortet täcks av details#help-glossary.help-marks "Vad betyder land, stat och rik" |
| mobil400 | help | sources | help + funfact | sources + funfact | funfact: Dölj Visste du?-kortet täcks av span.src-group-name "Stater och områden" |
| mobil400 | settings | help | settings + funfact | help + funfact | funfact: Dölj Visste du?-kortet täcks av details#help-glossary.help-marks "Vad betyder land, stat och rik" |
| mobil400 | lang | layers | lang + funfact | layers + funfact | funfact: Dölj Visste du?-kortet täcks av div.layer-views "Förval: vad vill du se på kart" |
| mobil400 | themes | layers | themes + funfact | layers + funfact | funfact: Dölj Visste du?-kortet täcks av div.layer-views "Förval: vad vill du se på kart" |
| mobil400 | tours | panel | tours + funfact | panel + funfact | funfact: Dölj Visste du?-kortet täcks av span.meta "Religion · 1309–1376 · Avignon" |
| mobil400 | panel | place-card | panel + funfact | place-card + foljband + religionsforklaring | – |
| mobil400 | event-card | help | event-card | help + funfact | funfact: Dölj Visste du?-kortet täcks av details#help-glossary.help-marks "Vad betyder land, stat och rik" |
| mobil400 | event-card | layers | event-card | layers + funfact | funfact: Dölj Visste du?-kortet täcks av div.layer-views "Förval: vad vill du se på kart" |
| mobil400 | event-card | focus | event-card | focus + funfact | funfact: Dölj Visste du?-kortet täcks av button.focus-group-toggle "Teman (13)" |
| mobil400 | tur-kort | help | tur-kort + paus-ruta | help + tur-kort | – |
| mobil400 | tur-kort | layers | tur-kort + paus-ruta | layers + tur-kort + paus-ruta | – |
| mobil400 | foljband | help | place-card + foljband + religionsforklaring | help + foljband + religionsforklaring | – |
| mobil400 | funfact | help | funfact | help + funfact | funfact: Dölj Visste du?-kortet täcks av details#help-glossary.help-marks "Vad betyder land, stat och rik" |
| mobil400 | funfact | layers | funfact | layers + funfact | funfact: Dölj Visste du?-kortet täcks av div.layer-views "Förval: vad vill du se på kart" |

## Knappar och ikoner utan synligt eller tillgängligt namn

Alla synliga knappar och länkar i startläget och i varje öppnad yta. **Namnlös** = varken text, aria-label, title eller bildtext (en skärmläsare säger bara "knapp"). **Ikon med bara tillgängligt namn** = ingen synlig text (till exempel ×, ▶ eller en symbol); namnet finns för skärmläsare men syns inte för seende, och `title` syns bara vid hovring. Namnet räknas ur attribut i sidan, inte ur webbläsarens fulla namnberäkning.

### Namnlösa (0)

Inga.

### Ikoner med bara tillgängligt namn (45 knappar i 40 grupper)

| Enhet | Element | Antal | Exempel på namn | Lägen |
|---|---|---|---|---|
| mobil400 | button.gorigin.gempire | 4 | Kungariket Benin, stat utan känd gräns, 1170–1897. Öppnar faktarutan om staten. · Gyllene horden: rikets symbol. Öppnar faktarutan om riket. | start, upptäcktsresor |
| dator1280 | button.gorigin.gempire | 3 | Kungariket Benin, stat utan känd gräns, 1170–1897. Öppnar faktarutan om staten. · Tysk-romerska riket: rikets symbol. Öppnar faktarutan om riket. | start, upptäcktsresor |
| dator1280 | button.qs-close | 1 | Dölj Dagens citat (finns kvar i Mer) | start |
| dator1280 | button#btn-play.play | 1 | Spela upp tiden | start, platt-karta, upptäcktsresor |
| dator1280 | button#year-tip-close.year-tip-close | 1 | Stäng tipset | start, platt-karta, upptäcktsresor |
| dator1280 | button.panel-x.range-x | 1 | Stäng | range |
| dator1280 | button#panel-close.panel-x | 1 | Stäng | panel |
| dator1280 | button.detail-close | 1 | Stäng | empire-pop, religion-pop, route-pop, place-card, event-card |
| dator1280 | button.menu-x | 1 | Stäng | layers, focus, themes, tours |
| dator1280 | button#help-close.panel-x | 1 | Stäng hjälpen | help |
| dator1280 | button#settings-close.panel-x | 1 | Stäng Inställningar | settings |
| dator1280 | button#about-close.panel-x | 1 | Stäng Om projektet | about |
| dator1280 | button#teacher-close.panel-x | 1 | Stäng För lärare | teacher |
| dator1280 | button#intro-close.panel-x | 1 | Stäng introduktionen | intro |
| dator1280 | button#quiz-close.panel-x | 1 | Stäng quizet | quiz |
| dator1280 | button#fb-close.panel-x | 1 | Stäng formuläret | feedback |
| dator1280 | button#hunt-close.panel-x | 1 | Avsluta jakten | hunt |
| dator1280 | button#flat-in.flat-zbtn | 1 | Zooma in | platt-karta |
| dator1280 | button#flat-out.flat-zbtn | 1 | Zooma ut | platt-karta |
| dator1280 | button#flat-reset.flat-zbtn | 1 | Hela världen | platt-karta |
| mobil400 | button.qs-close | 1 | Dölj Dagens citat (finns kvar i Mer) | start |
| mobil400 | button#btn-play.play | 1 | Spela upp tiden | start, platt-karta, upptäcktsresor |
| mobil400 | button#year-tip-close.year-tip-close | 1 | Stäng tipset | start |
| mobil400 | button.panel-x.range-x | 1 | Stäng | range |
| mobil400 | button#panel-close.panel-x | 1 | Stäng | panel |
| mobil400 | button.detail-close | 1 | Stäng | empire-pop, religion-pop, route-pop, place-card, event-card |
| mobil400 | button#detail-handle.sheet-handle | 1 | Faktarutan, halvt. Tryck för att visa mer, eller använd pil upp och ner. | place-card, event-card |
| mobil400 | button.menu-x | 1 | Stäng | layers, focus, themes, tours |
| mobil400 | button#help-close.panel-x | 1 | Stäng hjälpen | help |
| mobil400 | button#settings-close.panel-x | 1 | Stäng Inställningar | settings |
| mobil400 | button#about-close.panel-x | 1 | Stäng Om projektet | about |
| mobil400 | button#teacher-close.panel-x | 1 | Stäng För lärare | teacher |
| mobil400 | button#intro-close.panel-x | 1 | Stäng introduktionen | intro |
| mobil400 | button#quiz-close.panel-x | 1 | Stäng quizet | quiz |
| mobil400 | button#fb-close.panel-x | 1 | Stäng formuläret | feedback |
| mobil400 | button#hunt-close.panel-x | 1 | Avsluta jakten | hunt |
| mobil400 | button#flat-region-help.flat-region-help | 1 | Så använder du kartan | platsens-karta |
| mobil400 | button#flat-in.flat-zbtn | 1 | Zooma in | platt-karta |
| mobil400 | button#flat-out.flat-zbtn | 1 | Zooma ut | platt-karta |
| mobil400 | button#flat-reset.flat-zbtn | 1 | Hela världen | platt-karta |

## Öppet vid start

- dator1280: öppet vid start: inget
- mobil400: öppet vid start: inget
- dator1280: ytor i registret utan recept: cluster-list
- mobil400: ytor i registret utan recept: cluster-list

## Följ plats och paus (#3577)

Mätt vid första pausen efter Spela, med riktiga tryck, på en andra öppning av ytan efter stängmätningen. Förklaring av kolumnerna: se Följ-delen i `tools/anvandartest/README.md`. **Meny stoppar spelet** = Fortsätt och Meny trycks samtidigt: står året kvar efter 3,5 s har menyn pausat spelningen.

| Enhet | Läge | Lager | Fri karta | Fri yta | Pausen ligger | Syns för ögat | Fortsätt | Över kanten / avkortat | Står kvar 6 s | Meny stoppar spelet | Problem |
|---|---|---|---|---|---|---|---|---|---|---|---|
| dator1280 | folj-smaland-paus | 9 | – | 26 % | timebar + kortet | ja | 96×28 | 0 / 1 | ja (6 s) | ja | – |
| dator1280 | folj-kazakstan-paus | 6 | – | 45 % | timebar + kortet | ja | 96×28 | 0 / 0 | ja (6 s) | ja | – |
| mobil400 | folj-smaland-paus | 6 | 432 px (54 %) | 55 % | följarket | ja | 113×44 | 0 / 0 | ja (6 s) | ja | – |
| mobil400 | folj-kazakstan-paus | 4 | 480 px (60 %) | 62 % | följarket | ja | 113×44 | 0 / 0 | ja (6 s) | ja | – |

**Problemkoder (Följ plats):**

- `ej-nadd`: läget gick inte att nå (följa platsen, trycka Spela eller vänta in pausen)
- `lite-karta`: för lite karta kvar: stående under 40 % av höjden, liggande under 15 % av ytan
- `manga-lager`: sju eller fler lager (rutor) över kartan
- `klippt-i-sidled`: något går över skärmkanten (klipps) eller sidan flödar i sidled
- `avkortad-text`: text i följarket, pausen eller etiketten kortas av med ellips
- `paus-utanfor-arket`: pausen ligger inte i följarket (stående telefon) eller händelsekortet (liggande telefon)
- `paus-osynlig`: pausen syns inte för ögat (telefon)
- `fortsatt-litet`: Fortsätt är under minsta träffyta
- `fortsatt-tackt`: något ligger över Fortsätt
- `fortsatt-utanfor`: Fortsätt ligger delvis utanför skärmen
- `paus-gick-vidare`: pausen gick vidare av sig själv inom sex sekunder
- `spelar-bakom-meny`: spelningen gick vidare medan Meny var öppen
- `stegrad-synlig`: stegknapparna (−100 … +100) syns medan en plats följs
- `hjalp-oppen`: hjälptexten står öppen medan man spelar

