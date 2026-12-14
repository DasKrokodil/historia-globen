# Stängmätning

Mätt 2026-12-12 på en byggd kopia av sidan (site, main bfbb9f26e). Det här är en mätning, inget prov: exit-kod 0 oavsett fynd. Körs om efter varje release och jämförs med föregående rapport (`docs/ux-review/`).

## Sammanfattning

| Enhet | Ytor | Nådda | Utan problem | Problem (antal ytor per kod) |
|---|---|---|---|---|
| dator1280 | 28 | 28 | 21 | texttung 4, utanfor-avviker 1, esc-stanger-inte 2 |
| mobil400 | 28 | 28 | 19 | texttung 3, utanfor-avviker 2, stangsatt-litet 2, saknar-stangsatt 1, esc-stanger-inte 2, primar-tackt 1 |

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

**Öppna** = antal ytor som är öppna samtidigt när ytan har öppnats: stängregistret plus kort och band utanför det, också sådant som redan var öppet vid start (på mobil Visste du?-kortet, se "Öppet vid start" sist). **Tryck utanför** = ett tryck på en tom kartplats; "–" betyder att ingen tom kartplats fanns eller att ytan inte har någon regel. **Fokus ut** = fokus tillbaka på knappen som öppnade ytan; "–" = inte mätt (knappen syns inte eller ytan öppnas inte av en knapp).

### dator1280 (1280×800, mus, minsta träffyta 24 px)

| Yta | Grupp | Stängsätt | Storlek | Täckt av | Esc | Tryck utanför | Fokus in | Fokus ut | Öppna | Tecken | Problem |
|---|---|---|---|---|---|---|---|---|---|---|---|
| jump | popover | öppnarknapp 1325 | 162×77 |  | ja | ja | i-ytan | ja | 1 | 190 | – |
| range | popover | kryss Stäng | 30×30 |  | ja | ja | i-ytan | – | 1 | 2173 | texttung |
| panel | sidopanel | kryss Stäng | 30×30 |  | ja | nej | krysset | ja | 1 | 1552 | texttung |
| empire-pop | popover | kryss Stäng | 30×30 |  | ja | ja | i-ytan | – | 1 | 35 | – |
| religion-pop | popover | kryss Stäng | 30×30 |  | ja | ja | oppnaren | – | 1 | 30 | – |
| route-pop | popover | kryss Stäng | 30×30 |  | ja | ja | oppnaren | – | 1 | 435 | – |
| place-card | kort | kryss Stäng | 44×44 |  | ja | ja (avviker) | i-ytan | ja | 3 | 1134 | utanfor-avviker |
| layers | meny | kryss Stäng | 44×44 |  | ja | ja | krysset | ja | 1 | 571 | – |
| focus | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | ja | 1 | 509 | – |
| themes | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | ja | 1 | 675 | – |
| extra | meny | öppnarknapp Mer | 72×31 |  | ja | ja | i-ytan | ja | 1 | 171 | – |
| lang | meny | öppnarknapp Språk: Svenska | 62×32 |  | ja | ja | i-ytan | ja | 1 | 137 | – |
| help | dialog | kryss Stäng hjälpen | 44×44 |  | ja | ja | krysset | – | 1 | 530 | – |
| settings | dialog | kryss Stäng Inställningar | 44×44 |  | ja | ja | krysset | – | 1 | 741 | – |
| about | dialog | kryss Stäng Om projektet | 44×44 |  | ja | ja | krysset | – | 1 | 1110 | – |
| teacher | dialog | kryss Stäng För lärare | 44×44 |  | ja | ja | krysset | – | 1 | 1696 | texttung |
| sources | dialog | knapp Stäng | 62×31 |  | ja | – | krysset | – | 1 | 1338280 | texttung |
| intro | dialog | kryss Stäng introduktionen | 30×30 |  | ja | – | krysset | – | 1 | 203 | – |
| quiz | dialog | kryss Stäng quizet | 30×30 |  | ja | – | i-ytan | – | 1 | 246 | – |
| feedback | dialog | kryss Stäng formuläret | 44×44 |  | ja | nej | i-ytan | – | 1 | 881 | – |
| moon | dialog | knapp Tillbaka till jorden | 135×44 |  | ja | – | i-ytan | ja | 1 | 833 | – |
| hunt | uppdrag | kryss Avsluta jakten | 44×44 |  | ja | nej | i-ytan | – | 1 | 231 | – |
| tours | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | ja | 1 | 1067 | – |
| link-notice | besked | knapp Stäng | 36×32 |  | ja | ja | body | – | 1 | 58 | – |
| funfact | utanför registret | knapp Dölj Visste du?-kortet | 44×26 |  | nej | nej | krysset | – | 1 | 389 | esc-stanger-inte |
| handelsekort | utanför registret | kryss Stäng | 44×44 |  | ja | ja | body | – | 2 | 803 | – |
| tur-kort | utanför registret | knapp Lämna turen | 86×44 |  | ja | nej | i-ytan | – | 3 | 491 | – |
| foljband | utanför registret | knapp Tillbaka till hela tiden | 156×31 |  | nej | nej | annat | – | 3 | 102 | esc-stanger-inte |

### mobil400 (400×800, pekskärm, minsta träffyta 44 px)

| Yta | Grupp | Stängsätt | Storlek | Täckt av | Esc | Tryck utanför | Fokus in | Fokus ut | Öppna | Tecken | Problem |
|---|---|---|---|---|---|---|---|---|---|---|---|
| jump | popover | öppnarknapp 1325 | 60×44 |  | ja | ja | i-ytan | ja | 2 | 190 | – |
| range | popover | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 2 | 2173 | texttung |
| panel | sidopanel | kryss Stäng | 44×44 |  | ja | nej | krysset | ja | 2 | 1291 | – |
| empire-pop | popover | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 2 | 35 | – |
| religion-pop | popover | kryss Stäng | 44×44 |  | ja | ja | oppnaren | – | 2 | 30 | – |
| route-pop | popover | kryss Stäng | 44×44 |  | ja | nej (avviker) | oppnaren | – | 2 | 435 | utanfor-avviker |
| place-card | kort | kryss Stäng | 44×44 |  | ja | ja (avviker) | i-ytan | – | 3 | 670 | utanfor-avviker |
| layers | meny | kryss Stäng | 44×44 |  | ja | ja | krysset | – | 2 | 571 | – |
| focus | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 2 | 509 | – |
| themes | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 2 | 675 | – |
| viewmenu | meny | öppnarknapp Meny | 66×44 |  | ja | ja | i-ytan | ja | 2 | 252 | – |
| lang | meny | öppnarknapp Språk: Svenska | 55×44 |  | ja | ja | i-ytan | ja | 2 | 137 | – |
| help | dialog | kryss Stäng hjälpen | 44×44 |  | ja | ja | krysset | – | 2 | 530 | – |
| settings | dialog | kryss Stäng Inställningar | 44×44 |  | ja | ja | krysset | – | 2 | 741 | – |
| about | dialog | kryss Stäng Om projektet | 44×44 |  | ja | ja | krysset | – | 2 | 1110 | – |
| teacher | dialog | kryss Stäng För lärare | 44×44 |  | ja | ja | krysset | – | 2 | 1580 | texttung |
| sources | dialog | knapp Stäng | 62×44 |  | ja | – | krysset | – | 2 | 1338280 | texttung |
| intro | dialog | kryss Stäng introduktionen | 44×44 |  | ja | – | krysset | – | 2 | 203 | – |
| quiz | dialog | kryss Stäng quizet | 44×44 |  | ja | – | i-ytan | – | 2 | 244 | – |
| feedback | dialog | kryss Stäng formuläret | 44×44 |  | ja | nej | i-ytan | – | 2 | 881 | – |
| moon | dialog | knapp Tillbaka till jorden | 360×44 |  | ja | – | i-ytan | ja | 1 | 833 | – |
| hunt | uppdrag | kryss Avsluta jakten | 44×44 |  | ja | nej | i-ytan | – | 1 | 231 | – |
| tours | meny | kryss Stäng | 44×44 |  | ja | ja | i-ytan | – | 2 | 1067 | – |
| link-notice | besked | knapp Stäng | 36×44 |  | ja | ja | body | – | 2 | 58 | stangsatt-litet |
| funfact | utanför registret | SAKNAS | – |  | nej | nej | i-ytan | – | 1 | 384 | saknar-stangsatt, esc-stanger-inte |
| handelsekort | utanför registret | kryss Stäng | 44×44 |  | ja | ja | annat | – | 1 | 665 | – |
| tur-kort | utanför registret | knapp Lämna turen | 86×44 |  | ja | nej | i-ytan | – | 2 | 466 | primar-tackt |
| foljband | utanför registret | knapp Tillbaka till hela tiden | 142×34 |  | nej | nej | annat | – | 3 | 95 | stangsatt-litet, esc-stanger-inte |

## Staplade ytor (öppna A, sedan B utan att stänga A)

| Enhet | A | B | Öppna efter A | Öppna efter B | Stängsätt täckt efter B |
|---|---|---|---|---|---|
| dator1280 | panel | layers | panel + funfact | layers + funfact | – |
| dator1280 | layers | focus | layers + funfact | focus + funfact | – |
| dator1280 | focus | panel | focus + funfact | panel + funfact | – |
| dator1280 | panel | help | panel + funfact | help + funfact | – |
| dator1280 | help | layers | help + funfact | layers + funfact | – |
| dator1280 | layers | help | layers + funfact | help + funfact | – |
| dator1280 | help | sources | help + funfact | sources + funfact | funfact: Dölj Visste du?-kortet täcks av span.src-group-meta "4908 källor · 3103 uppgifter" |
| dator1280 | settings | help | settings + funfact | help + funfact | – |
| dator1280 | lang | layers | lang + funfact | layers + funfact | – |
| dator1280 | themes | layers | themes + funfact | layers + funfact | – |
| dator1280 | tours | panel | tours + funfact | panel + funfact | – |
| dator1280 | panel | place-card | panel + funfact | place-card + foljband + religionsforklaring | – |
| dator1280 | handelsekort | help | panel + handelsekort | help + handelsekort | handelsekort: Stäng täcks av li "Dra globen Snurra med fingret " |
| dator1280 | handelsekort | layers | panel + handelsekort | layers + handelsekort | handelsekort: Stäng täcks av div.layer-views "Förval: vad vill du se på kart" |
| dator1280 | handelsekort | focus | panel + handelsekort | focus + handelsekort | handelsekort: Stäng täcks av div.focus-tabs "Visa" |
| dator1280 | tur-kort | help | handelsekort + tur-kort + paus-ruta | help + handelsekort + tur-kort | handelsekort: Stäng täcks av li "Dra globen Snurra med fingret " |
| dator1280 | tur-kort | layers | handelsekort + tur-kort + paus-ruta | layers + handelsekort + tur-kort + paus-ruta | handelsekort: Stäng täcks av div.layer-views "Förval: vad vill du se på kart" |
| dator1280 | foljband | help | place-card + foljband + religionsforklaring | help + foljband + religionsforklaring | – |
| dator1280 | funfact | help | funfact | help + funfact | – |
| dator1280 | funfact | layers | funfact | layers + funfact | – |
| mobil400 | panel | layers | panel + funfact | layers + funfact | – |
| mobil400 | layers | focus | layers + funfact | focus + funfact | – |
| mobil400 | focus | panel | focus + funfact | panel + funfact | – |
| mobil400 | panel | help | panel + funfact | help + funfact | – |
| mobil400 | help | layers | help + funfact | layers + funfact | – |
| mobil400 | layers | help | layers + funfact | help + funfact | – |
| mobil400 | help | sources | help + funfact | sources + funfact | – |
| mobil400 | settings | help | settings + funfact | help + funfact | – |
| mobil400 | lang | layers | lang + funfact | layers + funfact | – |
| mobil400 | themes | layers | themes + funfact | layers + funfact | – |
| mobil400 | tours | panel | tours + funfact | panel + funfact | – |
| mobil400 | panel | place-card | panel + funfact | place-card + foljband + religionsforklaring | – |
| mobil400 | handelsekort | help | handelsekort | help + handelsekort | handelsekort: Stäng täcks av summary "Läs om en plats" |
| mobil400 | handelsekort | layers | handelsekort | layers + handelsekort | handelsekort: Stäng täcks av div.layer-views "Förval: vad vill du se på kart" |
| mobil400 | handelsekort | focus | handelsekort | focus + handelsekort | handelsekort: Stäng täcks av div.layer-note.pad "Det som pågår inom ±200 år frå" |
| mobil400 | tur-kort | help | tur-kort + paus-ruta | help + tur-kort | – |
| mobil400 | tur-kort | layers | tur-kort + paus-ruta | layers + tur-kort + paus-ruta | tur-kort: Lämna turen täcks av summary "Vad betyder symbolerna?" |
| mobil400 | foljband | help | place-card + foljband + religionsforklaring | help + foljband + religionsforklaring | – |
| mobil400 | funfact | help | funfact | help + funfact | – |
| mobil400 | funfact | layers | funfact | layers + funfact | – |

## Knappar och ikoner utan synligt eller tillgängligt namn

Alla synliga knappar och länkar i startläget och i varje öppnad yta. **Namnlös** = varken text, aria-label, title eller bildtext (en skärmläsare säger bara "knapp"). **Ikon med bara tillgängligt namn** = ingen synlig text (till exempel ×, ▶ eller en symbol); namnet finns för skärmläsare men syns inte för seende, och `title` syns bara vid hovring. Namnet räknas ur attribut i sidan, inte ur webbläsarens fulla namnberäkning.

### Namnlösa (0)

Inga.

### Ikoner med bara tillgängligt namn (42 knappar i 37 grupper)

| Enhet | Element | Antal | Exempel på namn | Lägen |
|---|---|---|---|---|
| mobil400 | button.gorigin.gempire | 4 | Kungariket Benin, stat utan känd gräns, 1170–1897. Öppnar faktarutan om staten. · Gyllene horden: rikets symbol. Öppnar faktarutan om riket. | start, upptäcktsresor |
| dator1280 | button.gorigin.gempire | 3 | Kungariket Benin, stat utan känd gräns, 1170–1897. Öppnar faktarutan om staten. · Tysk-romerska riket: rikets symbol. Öppnar faktarutan om riket. | start, upptäcktsresor |
| dator1280 | button#btn-play.play | 1 | Spela upp tiden | start, platt-karta, upptäcktsresor |
| dator1280 | button#year-tip-close.year-tip-close | 1 | Stäng tipset | start, platt-karta, upptäcktsresor |
| dator1280 | button.panel-x.range-x | 1 | Stäng | range |
| dator1280 | button#panel-close.panel-x | 1 | Stäng | panel |
| dator1280 | button.detail-close | 1 | Stäng | empire-pop, religion-pop, route-pop, place-card, handelsekort |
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
| dator1280 | button#flat-reset.flat-zbtn | 1 | Återställ kartan | platt-karta |
| mobil400 | button#btn-play.play | 1 | Spela upp tiden | start, platt-karta, upptäcktsresor |
| mobil400 | button#year-tip-close.year-tip-close | 1 | Stäng tipset | start |
| mobil400 | button.panel-x.range-x | 1 | Stäng | range |
| mobil400 | button#panel-close.panel-x | 1 | Stäng | panel |
| mobil400 | button.detail-close | 1 | Stäng | empire-pop, religion-pop, route-pop, place-card, handelsekort |
| mobil400 | button#detail-handle.sheet-handle | 1 | Faktarutan, halvt. Tryck för att visa mer, eller använd pil upp och ner. | place-card, handelsekort |
| mobil400 | button.menu-x | 1 | Stäng | layers, focus, themes, tours |
| mobil400 | button#help-close.panel-x | 1 | Stäng hjälpen | help |
| mobil400 | button#settings-close.panel-x | 1 | Stäng Inställningar | settings |
| mobil400 | button#about-close.panel-x | 1 | Stäng Om projektet | about |
| mobil400 | button#teacher-close.panel-x | 1 | Stäng För lärare | teacher |
| mobil400 | button#intro-close.panel-x | 1 | Stäng introduktionen | intro |
| mobil400 | button#quiz-close.panel-x | 1 | Stäng quizet | quiz |
| mobil400 | button#fb-close.panel-x | 1 | Stäng formuläret | feedback |
| mobil400 | button#hunt-close.panel-x | 1 | Avsluta jakten | hunt |
| mobil400 | button#flat-in.flat-zbtn | 1 | Zooma in | platt-karta |
| mobil400 | button#flat-out.flat-zbtn | 1 | Zooma ut | platt-karta |
| mobil400 | button#flat-reset.flat-zbtn | 1 | Återställ kartan | platt-karta |

## Öppet vid start

- dator1280: öppet vid start: inget
- mobil400: öppet vid start: funfact
