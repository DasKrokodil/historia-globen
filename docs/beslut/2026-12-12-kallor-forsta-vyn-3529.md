# Källor: en kort första vy, resten med Visa fler (#3529)

**Datum:** 2026-12-12

## Beslut
Om källorna ritar bara de första fem raderna i källregistret och en knapp **Visa fler (N)** under listan. Varje tryck ritar lika många rader till som redan visas (minst 40, högst 1 000), så hela registret nås på 15 tryck. Sökrutan, gruppkorten och statusfiltret söker i hela registret och ger alltid en ny första vy. Öppnas dialogen från ett kort, en fun fact eller ett steg i en tur visas bara de källorna, alla på en gång (de är fastnålade och ritas hur långt ned de än ligger i registret), och Visa alla källor ger registret igen. Källornas innehåll, `data/sources.json`, källpolicyn, texterna i raderna, utseendet och datamodellen är oförändrade.

Mätt före och efter (Chromium, byggd kopia, dator 1280 och mobil 400 px):

| | Före | Efter |
|---|---|---|
| Rader i listan | 10 948 | 5 (resten med Visa fler) |
| DOM-noder i dialogen | 64 339 | 183 |
| Synlig text (stängmätningen, `innerText`) | 1 338 280 tecken | 2 702 tecken |
| Dator: klick till färdig dialog, första gången (inkl. hämtning av data) | cirka 1,8–3,1 s (sex mätningar) | cirka 0,7–0,8 s |
| Mobil: samma | cirka 3,3–4,2 s | cirka 0,6–0,7 s |
| Dator: dialogen byggd igen (data redan inläst) | 0,91–0,94 s i skriptet, 1,1–1,2 s till bild | 0,04–0,05 s |
| Mobil: samma | 1,1 s, 1,5–1,6 s till bild | 0,04 s |
| Layouttid i webbläsaren | 1,1–1,4 s (dator), 1,4–1,9 s (mobil) | 0,01 s |

## Varför
Stängmätningen (2026-12-12) visade att Källor var en utpräglad särfall: hela registret som en enda tabell. Tiden gick åt till att bygga och lägga ut 64 000 noder (layouten ensam 1,1–1,9 s), inte till att hämta data. Det enklaste som bevarar att varje källa går att nå är en omgång i taget med en knapp, inte oändlig rullning: knappen går att nå med tangentbord och skärmläsare, den läser upp "Listan visar N av M rader" (i den befintliga aria-live-raden) och fokus flyttas till den första nya raden så att ingen tappar sin plats. Oändlig rullning hade gjort sidfoten (versionsraden, Visa även utkast, Hur vi kontrollerar källor) svår att nå.

Första vyn har fem rader och inte tio: tio rader gav 3 400 tecken, fem ger 2 700. Stängmätningens gräns 1 500 tecken nås inte (grundtexten med källregistrets gruppkort är cirka 1 200 tecken innan någon rad), men Källor är inte längre något särfall: tidsintervallet har 2 173. Vill DasKrokodil under 1 500 går det att visa noll rader tills besökaren väljer en grupp, söker eller trycker Visa fler; det är en enkel ändring av `FIRST_ROWS` i `js/ui/sources-batches.js`, men då saknas lista i första vyn.

Nya texter: `sources.listShown` och `sources.more` på sv, en, de, es och fr (ingen plural i knappen, så att "1 till" aldrig blir fel). Prov: `tests/sources-batches.test.mjs` (omgångarna, att fastnålade rader alltid ingår) och kontrollen "Källor: första vyn är kort, Visa fler läser in resten och varje källa går att nå (#3529)" i `tests/webblasare.mjs` (dator och mobil; alla 9 310 källor i `data/sources.json` nås, fokus och antal stämmer, ett steg i en tur ger sina källor långt ned i registret).
