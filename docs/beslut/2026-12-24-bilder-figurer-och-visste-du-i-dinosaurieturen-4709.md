# Bilder, 3D-figurer och "Visste du?" i turen Dinosaurernas tid (#4709)

Datum: 2026-12-24. Önskat av DasKrokodil efter att han provat turen (#4702). Bara i provläget `?prova=jorden`.

- **Visste du?** Steget om Tyrannosaurus och Triceratops säger att det är längre tid mellan Stegosaurus och Tyrannosaurus rex än mellan Tyrannosaurus rex och oss. Källor: USGS ("cirka 80 miljoner år") och Wikidatas tider (Stegosaurus 155–150, Tyrannosaurus 68–66). PBDB:s långa spann för Stegosaurus (till 93,9) beror på två av 84 fynd; det står i Stegosaurus steg.
- **Bilder.** Varje dinosauriesteg har en eller två bilder: en rekonstruktion och ett foto av skelett, skalle eller fossil. Rekonstruktioner är alltid märkta och bildtexten säger att de är en konstnärs tolkning. Ett tryck visar hela bilden med upphovsperson och licens. Plateosaurus och Triceratops har bara skelettfoto: den ena rekonstruktionen gick inte att hämta, den andra var för blek. Tyrannosaurusbilden visar arten *T. mcraeensis*, vilket står i bildtexten.
- **3D-figurer på prov.** Elva förenklade figurer (`js/jordens-figurer.js`), byggda i kod med three.js, står på fyndplatsen i den forntida kartan. De är illustrationer, ungefär lika stora på skärmen och alltså inte skalenliga; det står på kortet. I lugnt läge och med `prefers-reduced-motion` står de stilla direkt.
- **Format.** Stegen i `data/turer/jordens/*.json` kan ha `figures` (`form`, `lat`, `lon`), `images` (`file`, `kind`, `label`, `caption`, `credit`, `license`, `source`) och `fact` (`text`, `sources`); turen har `figureNote`. Bilderna ingår i `images/licenses.json`.
