# Godkända prov är på som standard på dev (#4456)

**Datum:** 2026-12-23

## Beslut
DasKrokodil har bett att det som byggts som provlägen ska ligga på vanliga dev. Överraska mig, Gissa först, Globen svarar och Medaljer med trådar är på utan parameter i dev-bygget (`PA_PA_DEV` i `js/prova.js`). Med `?prova=` gäller exakt det som står i adressen, och `?prova=av` visar sidan utan dem. Produktionen är oförändrad: att släppa dem dit beslutas för sig.

## Varför
Han vill använda dem tillsammans utan särskilda adresser. Att behålla dem bakom dev-bygget gör att en release inte tar med dem av misstag.

## Berör
`js/prova.js`, `js/main.js`, `js/overraska.js`; ändrar "av som standard" i [beslutet om provläget](2026-12-23-provlage-pa-dev-aldrig-i-produktion.md).
