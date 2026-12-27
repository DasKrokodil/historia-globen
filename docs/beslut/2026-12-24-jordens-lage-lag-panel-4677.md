# Jordens läge: rutan om kustlinjen bort och en låg panel (#4677)

**Datum:** 2026-12-24 · DasKrokodil provade `?prova=jorden` på telefon och beslutade: "faktarutan om kustlinjen måste bort", "reglaget tar för stor del av skärmen" och orden behöver förklaras. Det sista är en egen del av #4677.

## Beslut
1. **Märkningen av kartan ligger inte längre på globen i provläget.** Den står först i Om kartan, hel och med streckad kant: vilket kartsteg som ritas, "Rekonstruktion (PaleoMAP v7.3)", Kocsis & Scotese, CC BY 4.0 och osäkerheten. Texterna `geo.about.recon` och `geo.about.source` och källan `paleocoastlines-v7-3` är kvar. Det ersätter, för provläget, punkt 1 i [2026-12-19 (#1518)](2026-12-19-jordens-lage-markning-1518.md) och punkt 3 i [2026-12-23 (#51)](2026-12-23-jordens-karta-i-provlaget-51.md).
2. **Undantag:** för tid äldre än kartorna ritar globen dagens kust. Det vore missvisande att tiga om, så en kort rad i panelen säger det.
3. **Låg panel:** nivåerna på en rad ("Jorden" i stället för "Jordens historia"), tidsskalan, knapparna. Panelen är 155 px i 400 px bredd (var 319) och 155 px på dator (var 175).
4. **Mer:** i smal skärm ligger fart, turen och Om kartan bakom knappen Mer. På dator står de i en rad under skalan.
5. **Namnen över skalan kapas aldrig.** De står i en egen rad och får gå utanför sitt segment. Ryms inte alla utelämnas namnet på det smalaste segmentet (`placeLabels` i `js/jordens-skala.js`).

Den äldre förhandsvisningen `?geologi=1` är oförändrad: den ritar alltid dagens kust och behåller sin märkning. Provläget är av som standard, och villkoren i #4659 gäller som förut.

## Berör
`js/ui/jordens-reglage.js`, `js/jordens-skala.js`, `js/geologic-preview.js`, `css/style.css`, `data/ui/*.json` (`geo.more`, `geo.crumbs.rootShort`), prov i `tests/`.
