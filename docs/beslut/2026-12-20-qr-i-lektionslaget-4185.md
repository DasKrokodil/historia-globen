# QR-kod och länk i lektionsläget (#4185)

**Datum:** 2026-12-20

## Beslut
DasKrokodil sa ja 2026-12-20 (användargranskningen, #4176, beslut 9, fynd S-26): lektionsläget får en QR-kod och en synlig länk som öppnar samma lektionssteg. Läraren visar dem på projektorn, och eleverna skannar koden eller skriver in länken.

## Vad som byggdes
1. **Rutan efter Dela visar länken.** Bekräftelsen "Länken är kopierad" får två rader: vart länken leder ("Länken öppnar steg 2 av 7 i lektionen Hur föll Aztekriket?", i en tur "… i turen …", annars året och det man följer, till exempel "Länken öppnar 449 f.Kr.: Perserkriget") och länken själv. Rutan ligger kvar i 8 s i stället för 4, så att länken hinner läsas. Skärmläsaren får bekräftelsen och raden om vart länken leder.
2. **Visa QR-kod.** I lektionsläget finns knappen Visa QR-kod i lektionsbandet för läraren (dold i smal skärm, där bandet bara rymmer två knappar) och i rutan efter Dela. Den öppnar ett ark med koden så stor som skärmen tillåter, raden om vart länken leder och länken som text. I bred skärm står koden till vänster och texten till höger.
3. **Länken** är adressen som den står på steget (`address.describe()`, samma som Dela): `t`, `s` och `m=lektion`, men inte lärarens väg (`r=lararen`), så eleven får samma steg utan lärarknappar. Provet öppnar länken i en ny sida och jämför stegets rubrik.
4. **Egen QR-kodare** i `js/ui/qr.js`, utan beroende, CDN eller bibliotek (beslut 6 i CLAUDE.md står fast): byte-läge (UTF-8), felkorrigering M och L, version 1–40 (den minsta som rymmer länken), alla åtta masker med standardens straffberäkning, och SVG med tyst zon på fyra moduler. `encodeForScreen` väljer M till och med version 9 (grövre rutnät, lättare att skanna från en projektor) och annars L. Är länken för lång visas bara länken.
5. **Färgerna** är `--qr-dark` (svart) och `--qr-light` (vitt) i `:root`, oavsett tema: en kod i temats färger går inte att skanna. Det är en medveten avvikelse från det mörka temat, inskränkt till själva koden.
6. **Stängregeln.** Arket är en yta i stängregistret (`qr`, gruppen dialog i `js/surfaces.js`): en öppnad QR-vy stänger de andra dialogerna, menyerna, panelerna och korten, Esc och Stäng stänger den, Tab stannar i den (fokusfälla), fokus går till rubriken vid öppning och tillbaka till knappen vid stängning, och Stäng har 44 px tryckyta på mobil. Provet "stängregler" i `tests/webblasare.mjs` har ett recept för ytan.

## Hur koden är verifierad
- `tests/qr.test.mjs`: modul för modul lika med tre referensmatriser från en annan kodare (`tests/fixtures/qr-referens.json`), och när den kodaren finns (qrcode-terminal följer med npm) hundratals fall med alla masker, båda nivåerna och version 1–40; standardens kapacitetstal; sökmönster, tidsmönster, justeringsmönster och den mörka modulen; en egen avläsare i provet (format, avmaskning, sicksack, Reed–Solomon-syndrom, byte-ström) som läser tillbaka texten för version 1–10; och SVG:n läses tillbaka till ett rutnät.
- Ingen kameraavläsare finns i miljön och `BarcodeDetector` saknas i Chromium där. Provet är därför en jämförelse med en oberoende kodare plus en avläsare som följer standardens avläsningssteg, inte en avläsning med en telefon.

## Avgränsning
- Knappen i bandet finns inte i smal skärm (bandet bryter då redan till två rader, och fler knappar skulle trycka ned årtalet). En lärare på telefon når koden via Dela. På en pekskärm där webbläsaren har delningsarket (`navigator.share`) öppnas arket i stället för rutan, och då finns bara bandets knapp (iPad och större).
- Länken är lång (cirka 100 till 150 tecken). Att korta den kräver en ny adressform och ingår inte.
- Inga nya kategorier, ingen ändrad datamodell och inget nytt beroende.
