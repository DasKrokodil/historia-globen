# Skog i platsens karta: dagens skog inbakad i reliefen, Öland först (2026-12-14, #3022)

## Beslut

DasKrokodil valde `ja 3` i #3022 efter testbygget: **skogen inbakad i reliefen** för Öland som första riktiga skiva.

- Ny kartbotten, raden `skog` (`kind: grund`) i `data/bildlager.json`, avslagen från början, en rad i Lager som terrängen. Skivan `skog-oland` har samma ram och storlek som `terrang-oland`.
- Källan är **ESA WorldCover 10 m 2021 v200** (CC BY 4.0), klassen träd. Posten `esa-worldcover-2021` i `data/sources.json`, krediteringen ordagrant i README:ns licensavsnitt och i skivans källa. Källkontroll: `docs/granskningar/2026-12-11-skogsdata-kallkontroll.md`.
- **Märkningen säger att skogen är dagens (2021)**, inte skogen vid händelsens tid: radens `label` i platsens ruta och ett eget märke på kartytan, "Skog i dag (2021)". För det fick raderna ett nytt valfritt fält `badge` (en text per språk, bara för kartbottnar). `js/controllers/ground.js` visar märket för den översta tända kartbotten och faller tillbaka på "Relief i dag" när raden saknar märke. Skogen tonas inte efter tidslinjens år.
- `tools/skog_skiva.py` gör skivorna: läser bara de delar av ESA:s rutor som behövs (HTTP-delhämtning, ingen stor nedladdning), räknar andelen träd per bildpunkt och lägger den som grön yta **under** terrängskivans halvgenomskinliga skuggning, så att relief och kust syns igenom. Polen och fler platser går att göra med samma kommando från molnet, eftersom bara små nivåer läses (det gamla antagandet om 1,1 GB gällde hela rutor).
- Hela världens skog som små kartor (`tools/skog_varlden.py`, grenen `inkommande/skog-varlden`) ligger kvar som underlag och läggs inte i appen.

## Varför

Skogen ger en bild av landskapet som reliefen inte ger, och Öland (öppet alvar mot skogklädda fastlandet) visar skillnaden tydligt. Testbygget (3) var DasKrokodils val framför skogen ensam (2).

## Följer av

Inga nya beroenden i appen (Pillow och numpy används redan av `tools/terrang.py`, bara i verktyget). Ny text finns på sv, en, de, es och fr i radens `name`, `note`, `label` och `badge`. Provas av `tests/grund-skivor.test.mjs`, `tests/skog-skiva-test.py`, `tests/skog-varlden-test.py` (nu också i CI) och en kontroll i `tests/webblasare.mjs`. Nästa platser (Polen, Sverige och landskapen) görs en i taget när DasKrokodil vill; skivans raka kant syns på fastlandet, som för terrängen.
