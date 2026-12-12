# Globala händelser utan plats visas i rutan "Hela jorden" (#3386)

**Datum:** 2026-12-11 (beslut av DasKrokodil i issue #3386, alternativ 1)

## Beslut
En händelse som gäller hela jorden och saknar rimlig plats får det valfria värdet `scope: "global"` och **ingen** `location`, `place` eller `locationPrecision`; alla andra händelser måste fortfarande ha plats. Globala händelser ritas inte som markör (inte på globen, i Platt vy eller i regionvyn) utan visas i en egen ruta, "Hela jorden", när året eller tidsintervallet träffar dem och de inte är bortfiltrerade. Rutan syns bara när det finns en sådan händelse, går att fälla ihop (även med Escape), och ett klick öppnar den vanliga faktarutan med platsen "Hela jorden". Valideringen (schemat, `validate-site.py`, `dela_data.py`) avvisar både en global händelse med plats och en vanlig händelse utan plats.

## Varför
Miljöhistoria (#2658) behövde en händelse utan plats: 2024 blev det första kalenderåret över 1,5 °C. En påhittad punkt hade gett ett falskt intryck av plats, och att hoppa över den hade lämnat ett hål i temat. Alternativ 1 är minsta ändringen: ett nytt värde i det befintliga fältet `scope` och en passiv ruta, ingen ny lagertyp. Har en händelse en tydlig ursprungsplats (ett avtal, ett utbrott) används platsen som vanligt.

## Berör
#3386, #2658 (nr 30 i `docs/utkast/issue-2658/urval-miljo.md`, nu `forsta-kalenderaret-over-1-5-grader-2024`; temat `miljo` får 56 händelser), beslutet [2026-12-11-urval-omgang-2.md](2026-12-11-urval-omgang-2.md). Filer: `schemas/event.schema.json`, `docs/datamodell.md`, `js/global-events.js`, `js/ui/global-box.js`.
