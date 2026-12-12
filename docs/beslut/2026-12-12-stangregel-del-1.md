# Stängregeln del 1: öppna fönster, Escape och kryss (#3495, del av #3489 och #3460)

**Datum:** 2026-12-12

## Beslut
DasKrokodil har beslutat att issuet görs som det står (gnällpasset #3489, rekommendation "gör först, utan beslut"). Stängregistret (`js/surfaces.js`) är enda sanningen om vilka ytor som är öppna. Ingen ny mekanism och inga nya texter.

- **En dialog ligger överst och ensam.** `CLOSES.dialog` stänger också sidopanelen (Samtidigt) och platskortet. Hjälp hamnade förut under Samtidigt-panelen (z-index 14 mot 15); nu stänger dialogen panelen i stället för att z-index ändras. Undantag: ett platskort står kvar när dialogen öppnades inifrån kortet (Hjälpens ordförklaringar #2471, Förslag om platsen), så att Escape går tillbaka till kortet som förut. Registret ger då dialogens id till kortets `close`, och `openerOf(id)` ger knappen.
- **Escape i lägena frågar registret.** De tre handskrivna listorna `OVERLAY_IDS` (Platt vy, Fokus, regionvyn) ersätts av `surfaces.anyOpen()`. Listan saknade Språk, Meny, Mer och Turer, så Escape i Platt karta bytte till Glob fast en sådan meny var öppen. Alla ytor anmäls med `isOpen`; religionens och vägens ruta på kartan anmäls som popovers (som rikets). Faktarutan, som inte är anmäld, kontrolleras för sig som förut.
- **Menyernas Escape är centralt.** Lager, Sök och följ, Meny, Mer och Språk hade egna Escape-lyssnare; nu stängs de av det centrala Escape och fokus går till knappen som förut. Samtidigt-panelens och platskortets lyssnare i `panel.js` står kvar.
- **Krysset syns på alla bredder.** `.menu-x` (Lager, Sök och följ, Turer) var dold över 761 px, så iPad (810 px) och dator saknade kryss. Kryssen i Samtidigt, Hjälp, Förslag, jakten, faktarutan och kartans rutor är en riktig 44 × 44 px knapp på mobil (förut 30 × 30); den synliga cirkeln är oförändrad 30 px, som på datorn sedan #2781.
- **Intervallformuläret får ett kryss överst.** Provet visade att formuläret (Visa ett tidsintervall) rullar och att Avbryt låg längst ned, utanför rutan. Krysset står fast överst och använder den befintliga texten `common.close` (Stäng).
- **Ett prov håller regeln:** "stängregler" i `tests/webblasare.mjs` går igenom alla anmälda ytor på 1280, 810 och 400 px. En ny yta utan recept i provet fäller det.

## Varför
Gnällpasset visade att öppna fönster och stängning var ett genomgående problem, och fyra fel var mätta i Chromium. Registret fanns redan; luckorna var att lägena hade egna listor och att dialogerna inte stängde panelen.

## Inte ändrat
Tryck på kartan stänger inte Samtidigt-panelen (avsiktligt). Visste du?-kortet, Följ-bandet och rutan Hela jorden ligger utanför registret med flit. Lägeskontraktet (`MODE_RULES`) är orört. Öppen-stilen på knapparna är del 2 (#3489, P3) och kräver beslut.

## Berör
`js/surfaces.js`, `js/main.js`, `js/controllers/focus.js`, `js/controllers/region.js`, `js/controllers/range.js`, `js/i18n.js`, `js/ui/layers.js`, `js/ui/focusmenu.js`, `js/ui/viewmenu.js`, `css/style.css`, `tests/surfaces.test.mjs`, `tests/webblasare.mjs`, `docs/arkitektur.md`; #3495, #3489, #3460, #894, #1323, #2471.
