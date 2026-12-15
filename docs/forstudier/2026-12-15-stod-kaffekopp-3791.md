# Förstudie: gör stödlänken (Ko-fi, kaffekopp) lättare att hitta (#3791)

**Status:** FÖRSLAG till DasKrokodil. Ingen kod, ingen gränssnittstext och ingen data är ändrad. Framtagen 2026-12-15 av agenten `ux-tillganglighet` (Sonnet medium), kontrollläst och sammanställd av Claude Code. Mätningar (Playwright mot `python3 -m http.server`, 400 och 1280 px) gjordes av agenten; kodhänvisningarna nedan är kontrollerade mot `main`.

## Kort

- Länken är svår att hitta av två skäl: den ligger i en hopfälld meny (Mer, näst sista gruppen av sex) och den heter bara "Stöd ↗", utan ikon och utan att säga vad man stöder.
- **Rekommendation: alternativ A på dator (kopp och text i toppraden bredvid Mer) plus B:s lugna rad på mobil (kopp på raden i Meny).** Alternativ C (startskärmen/introt) bör inte byggas.
- Utgångspunkten i issuet stämmer delvis, med två rättelser: mobilens topprad är full (ingen ikon där), och Hjälp-kortet är fel plats (Stöd flyttades *ur* Hjälp 2026-11-14).
- Det som kräver ditt val: vilket alternativ, och vilket ord på knappen (se Öppna frågor).

## Nuläge (verifierat i koden)

- **Mer-menyn** (`index.html:225-257`): knappen `#btn-more` (rad 226), menyn `#extra-menu` (rad 227). Sex grupper: Hjälp och guide, För skolan, Läs mer, Anpassa, **Dela och bidra** och sist Återställ vyn bakom en linje (sedan #3500; beslutsfilen från 2026-11-14 säger fortfarande tre grupper). Stöd är sista raden i Dela och bidra.
- **Stöd-länken** `#btn-support` (`index.html:252`): `target="_blank"`, `rel="noopener noreferrer"`, `aria-label` från `help.kofiLabel` ("… öppnas i en ny flik"), texten "Stöd" och en `↗` (aria-hidden).
- **Dator, 1280 px:** Mer är en liten knapp längst ned till höger i toppraden; menyn öppnas under den (`css/style.css:3299-3315`). Det finns gott om plats i toppraden.
- **Mobil, 400 px:** Mer-knappen är dold (`css/style.css:3380`); raderna ligger sist i den rullande Meny-panelen (`css/style.css:3381-3386`). Stöd ligger alltså längst ned i en rullande panel.
- **Mobilens topprad (mätt, 400 px):** `.top-actions` är 236 px bred (språk 55, Samtidigt 110, Meny 65 plus mellanrum). Årtalet från x 16 får cirka 130 px. En 44 px kopp-knapp skulle klämma årtalet. **Ingen ikon i mobilens topprad utan att något annat flyttas.**
- **Lektionsläget:** `css/style.css:1412` döljer `#btn-support` (`.app.lesson … display:none !important`), `css/style.css:1181` döljer `.about-support`. Test: `tests/webblasare.mjs:18010`. Ett *nytt* element döljs inte av sig självt; det måste läggas in i reglerna. Presentationsläget har inte kontrollerats och ska kontrolleras i bygget.
- **Om projektet** (`index.html:344, 364`) har redan Stöd ↗ (`.about-support`, dold i lektion). Stöd finns alltså redan på två ställen (Mer, Om projektet/Om källorna).
- **Hjälp-kortet:** inget Stöd där sedan 2026-11-14. `.help-support` (`css/style.css:1278-1281`) verkar vara död CSS (ingen träff i `index.html` eller `js/ui/*.js`); kontrolleras i bygget.
- **Introt:** öppnas aldrig av sig själv (beslut #516) och har inget "första besöket"-minne. Det bryter förutsättningen för alternativ C.
- **Kontrast (WCAG-formeln):** `--brass` #d6b06a på `--night-2` #121c26 = 8,4:1; `--parchment` på `--night-2` = 13,0:1; `--parchment-dim` = 6,6:1; **`--brass-deep` = 4,3:1, för lågt för text** och ska inte användas som enda färg för ikon eller text.
- **Befintligt fynd (WCAG 2.5.3 Label in Name):** om den synliga texten ändras till "Bjud på en kaffe" men `aria-label` börjar med "Stöd Historia-globen …" stämmer inte namnet med texten (röststyrning). Lösning: ta bort `aria-label` och lägg "(öppnas i en ny flik)" i ett `sr-only`-span, som Källkod-länken redan gör (`index.html:365`, nyckeln `legend.newTab` finns).

## Alternativ A: kopp + text i toppraden (dator), rad med kopp i Meny (mobil)

Skiss dator (1280 px), högra hörnet:

```
[ SV ]  ( VY: Glob | Platt karta )  ( STIL: Upptäcktsresor )
( UTFORSKA: Samtidigt  Teman  Sök och följ  Turer  Lager  Jämför )  [ ⋯ Mer ]  [ ☕ Bjud på en kaffe ↗ ]
```

Kopp i `--brass`, text i `--parchment`, samma pillform som `.chip-btn` men utan mässingsfyllning.

Skiss mobil (400 px), toppraden oförändrad; längst ned i Meny:

```
DELA OCH BIDRA
[ Dela ] [ Lämna förslag ]
[ ☕ Bjud på en kaffe ↗ ]
──────────
[ Återställ vyn ]
```

**Skulle ändras:** ny `<a class="chip-btn support-chip">` efter `#btn-more` (bara dator); `#btn-support` i Mer behålls för mobil och döljs över 760 px; inline-SVG (kopp, 16×16, `stroke:currentColor`, `aria-hidden`, som `.lang-globe` i `index.html:195`); dölj-regeln på `css/style.css:1412` utökas; nycklar i `data/ui/*.json`; nytt test.

**Bedömning**
- **Tillgänglighet:** kopp som dekoration plus synlig text; 8,4:1; fokusordning efter Mer; 44 px tryckyta vid touch; ny flik via `sr-only`-text; `aria-label` tas bort.
- **Globen:** ryms på dator; mobilens topprad rörs inte. Risk: mellanbredder 760–1100 px kan bryta raden, ska mätas.
- **Lektion:** båda kopiorna läggs i dölj-regeln och testas.
- **Fem språk:** 1–2 nycklar. Tyska och franska blir längre (kolla att raden inte klipps).
- **Tema:** mörkt, mässing, Instrument Sans; ingen ny färg eller typsnitt.
- **Storlek:** liten–medel. **Risk:** låg–medel (en alltid synlig men statisk knapp; ingen popup eller tidsstyrning).

## Alternativ B: minsta ändring, ikon och lugnt ställe

Samma rad som i dag i Mer (dator) och Meny (mobil), men med kopp och tydligare text:

```
DELA OCH BIDRA
[ Dela ] [ Lämna förslag ]
[ ☕ Stöd Historia-globen ↗ ]
```

I Om projektet kan raden få en kort förklaring. En mening om att sidan är gratis och utan reklam skulle vara en uppgift om sidan som du måste bekräfta; agenten har inte verifierat den.

- Ändras: ikon och eventuellt text i `#btn-support` och `.about-support`. Ingen ny knapp, ingen ny dölj-regel (befintliga täcker det).
- Att *lägga till* Stöd i Hjälp-kortet vore en omgörning av beslutet 2026-11-14 och rekommenderas inte.
- **Storlek:** liten. **Risk:** låg, men löser knappt problemet: länken ligger kvar bakom Mer.

## Alternativ C: introt/startskärmen, borta efter första besöket

Skiss: sista steget i Kom igång har "[ ☕ Bjud på en kaffe ↗ ]" under Starta-knappen.

- Det finns inget "första besök" att utgå från: introt öppnas aldrig av sig själv (#516) och bara de som trycker Kom igång ser det. Ingen mätning finns, så hur många det är vet vi inte.
- "Borta efter första besöket" kräver en ny `localStorage`-nyckel. Det går utan personuppgifter, men det blir en vädjan *före* att besökaren fått något värde, och en variant med "efter N besök" skulle bryta mot "ingen tidsstyrd vädjan".
- **Storlek:** medel. **Risk:** medel–hög. **Rekommendation: bygg inte C.**

## Jämförelse

| | A (topprad dator + Meny mobil) | B (minsta ändring) | C (startskärm) |
|---|---|---|---|
| Hittbarhet dator | hög, alltid synlig | låg, kvar bakom Mer | låg, nästan ingen ser den |
| Hittbarhet mobil | låg–medel (rad med kopp i Meny) | låg–medel | låg |
| Rör toppraden på 400 px | nej | nej | nej |
| Dold för elever | ny dölj-regel, testas | redan täckt | redan täckt, testas |
| Tillgänglighet | bra om `aria-label` tas bort | samma | samma plus fokus i dialogen |
| Nya texter i `data/ui/*.json` | 1–2 nycklar | 0–1 nyckel | 1–2 nycklar |
| Lagring/klickdata | ingen | ingen | ny `localStorage`-nyckel |
| Gränserna (ingen vädjan) | ok om statisk | ok | gränsfall |
| Storlek / risk | liten–medel / låg–medel | liten / låg | medel / medel–hög |

## Rekommendation: A på dator, B på mobil

1. Dator har plats (mätt) och fångar den som letar efter ett sätt att stödja; kopp och text gör att man förstår länken utan att öppna något.
2. Mobilens topprad är full, så ingen kopp där; raden i Meny får kopp så att den känns igen.
3. Ingen ny lagring, ingen klickdata, ingen popup; knappen är statisk och dold för elever.
4. C kommer före värdet och är dyr; B ensam löser knappt problemet.

**Förslag på text (att godkänna):**
- sv: "Bjud på en kaffe". Alternativ: behåll "Stöd" och lägg bara till koppen.
- Skärmläsartext: "Bjud på en kaffe, Ko-fi (öppnas i en ny flik)" (synlig text plus `legend.newTab`).
- Nycklar (förslag): `more.supportCoffee`; återanvänd `legend.newTab`; `help.kofiLabel` kan utgå eller stå kvar för Om projektet. Alla fem språkfilerna i samma pull request.
- Artigt tilltal i `de`, `es`, `fr`, till exempel "Spendieren Sie uns einen Kaffee", "Invítenos a un café", "Offrez-nous un café". Elever ser den inte.

## Öppna frågor till DasKrokodil

1. **Vilket alternativ?** Förslag: A (dator) + B (mobil); C byggs inte.
2. **Ordet på knappen:** "Bjud på en kaffe" (förklarar syftet, men mer av en vädjan) eller behålla "Stöd" och bara lägga till koppen?
3. Ska knappen döljas även i presentationsläget (lärare på storskärm)? Förslag: ja, som i lektionsläget.
4. Vill du ha en mening om att sidan är gratis och utan reklam i Om projektet? (Måste stämma; ej bekräftad.)
5. GitHub Sponsors/`FUNDING.yml` är ditt beslut och ingår inte här. Ko-fi-adressen ändras inte.

## Testplan för bygget

- **Dator (1280 px):** knappen syns bredvid Mer och är inte klippt; mät även 800, 1024 och 1100 px; öppnar `https://ko-fi.com/historiagloben` i ny flik; ingen dubblerad Stöd-rad i Mer över 760 px.
- **Mobil (400 px):** toppraden oförändrad (årtal, språk, Samtidigt, Meny på samma plats); ingen horisontell scroll; Stöd-raden i Meny har kopp, minst 44 px hög och nås genom att rulla; kontrollera `de` och `fr`.
- **Tangentbord:** Tab når knappen efter Mer, Enter öppnar ny flik, synlig fokusring (`outline: 2px solid var(--brass)`).
- **Skärmläsare:** namn = synlig text + "öppnas i en ny flik"; kopp och pil aria-hidden; inget dubbelt namn.
- **Lektionsläge och presentationsläge:** `getComputedStyle(...).display === 'none'` för båda kopiorna och `.about-support`; nytt test nära `tests/webblasare.mjs:18010`.
- **Kontrast:** `--brass` på `--night-2` 8,4:1; ingen `--brass-deep` för text.
- **Språk/data:** alla fem `data/ui/*.json` har nyckeln; `python3 tools/oversattning.py` ger inte fler oöversatta texter; `python3 -m json.tool data/ui/*.json`.
- **Gränser:** ingen popup, ingen klick- eller besöksdata, inga nya beroenden eller externa bilder (inline-SVG).

Nya issues skapade: nej (inga nya skapades i det här steget)
Kvar att ta i den här tråden: inga (#3791 är klar som förstudie; byggissuet skapas först efter DasKrokodils val)
