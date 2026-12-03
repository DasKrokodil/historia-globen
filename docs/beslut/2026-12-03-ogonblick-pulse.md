# Ögonblick: prototyp med typen pulse och tre händelser (2026-12-03)

**Datum:** 2026-12-03. **Beslut:** DasKrokodils beslut 2026-11-01 i #454 ("Codex rekommendation godkänns, bygg en första prototyp med typen `pulse`") genomförs i #2605. Hindret (#376) är ihopslaget. Det här är genomförandet, inte ett nytt beslut om riktning.

## Beslut
1. **Data:** `data/moments.json` (schema `historia-globen/moments@1`, `schemas/moments.schema.json`) med `moments: [{ event, type: "pulse", duration, replay }]`. Tre befintliga händelser från tre världsdelar: `cheopspyramiden` (Afrika), `terrakottaarmen` (Asien) och `apollo-11` (Nordamerika). Inga nya fakta och inga nya texter: plats och årtal kommer ur händelsen, knapptexterna ur `data/ui/`. En separat fil i stället för fält på händelserna, som `rymd.json`.
2. **Lager:** `js/layers/moments.js`, anmält i lagerregistret (`update`, `drawOverlay`, `Z.moments = 80`). Ritas på den ekvirektangulära lagerbilden, så att ringen syns på globen och i Platt vy utan separat 3D-effekt (arkitekturpunkt 4 bryts inte). Ritningen pågår bara medan ögonblicket spelas (`animating()`), och efteråt står en stilla ring kvar tills en annan händelse väljs, faktarutan stängs eller lagret slås av.
3. **Kortet:** knappen **Spela ögonblick** i faktarutan. Inget startar av sig självt. Lugn rörelse och `prefers-reduced-motion` ger bara den stilla markeringen, utan rörelse. Raden **Ögonblick** i Lager (gruppen Inställningar, på som standard) stänger av både knappen och ringen. Knapptexterna finns på alla fem språk i `data/ui/`.
4. **Knappkrocken med Visa på månen (#2387):** de två knapparna ligger i en gemensam rad (`.detail-chips`, `flex-wrap`, minst 44 px höga) och bryts till två rader i smal ruta. Apollo 11 är den enda händelsen med båda. Visa på månen och månvyn är oförändrade.
5. **Ingen ny paus i uppspelningen (DasKrokodil svarade 2026-12-03 i #2740: "knappen räcker så länge").** Knappen finns i faktarutan, som uppspelningens befintliga pauser öppnar och som ett val i listan öppnar. Att lägga till en egen paus vid varje händelse med ögonblick vore en ändring av pausreglerna (Inställningar, Nästa paus) och tas upp separat om DasKrokodil vill ha den.
6. **Kraftigare ring (DasKrokodil 2026-12-03 i #2740: "gör den kraftigare så den syns").** Ringen når nästan dubbelt så långt (radie 70 i stället för 36 skärmpixlar), har fyra ringar i stället för tre, tjockare linjer, ett mjukt sken i mitten och en tydligare stilla ring med mittpunkt. Längden (`duration`) och att inget startar av sig självt är oförändrat.
7. **UX-granskningens fyra punkter (DasKrokodil sa ja 2026-12-03).** (a) Knappen (och Visa på månen) ligger nu direkt efter platsraden, före bilden, så att den syns utan rullning även för Cheopspyramiden. (b) Den stilla ringen är mindre, streckad och svagare, så att den inte tas för klungornas eller den valda händelsens hela mässingsring. (c) En rad vid knappen, "Ringen visar var det hände. Välj en annan händelse eller stäng rutan för att ta bort den.", visas bara medan ringen står kvar (nyckeln `moment.hint`, fem språk). (d) Med Lugn rörelse finns inget Spela om, eftersom det inte skulle synas: knappen heter då Ögonblicket är spelat.
8. **Validering och bygge:** `scripts/validate-site.py` kontrollerar schemat, att varje `event` finns i `events.json` och har en punkt, och att en händelse bara har ett ögonblick. Filen är valfri (som `rymd.json`), och `scripts/build-site.sh` kopierar den för sig, eftersom den inte står i listan över obligatoriska datafiler.

## Inte nu
Typerna `reveal` och `portrait`, arkivfilm och ljud.

## Varför
Det minsta steget som testar dataformatet, knappen i kortet, Lugn rörelse och Platt vy med minst kod och minst prestandarisk, och som visar om ögonblick är värda att bygga vidare på.

## Berör
`data/moments.json`, `schemas/moments.schema.json`, `js/layers/moments.js`, `js/layers/registry.js` (`Z.moments`), `js/layers/index.js`, `js/model.js` (`loadMoments`), `js/ui/panel.js`, `js/main.js`, `css/style.css`, `data/ui/*.json`, `scripts/build-site.sh`, `scripts/validate-site.py`, `tests/webblasare.mjs`, `docs/arkitektur.md`, `docs/datamodell.md`, README och `docs/referens/filstruktur.md`.
