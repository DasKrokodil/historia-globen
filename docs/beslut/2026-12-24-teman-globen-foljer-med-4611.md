# Globen följer med till temats händelser (#4611)

**Beslut (DasKrokodil 2026-12-24, "Ja till rekommendationerna", #4611):** globen vrids till varje händelse i ett tema vid Nästa och Föregående, som turerna redan gör. Vid automatisk uppspelning går den lugnare och vid minskad rörelse står den stilla. Antalet rutor vid temastart minskas i en egen pull request.

**Så här är det byggt (provläge `?prova=teman`, av som standard, bara på dev):**

- Föregående och Nästa händelse: flygning på 0,9 s.
- Spela och Fortsätt: lugnare flygning, 2,2 s.
- Lugn rörelse eller `prefers-reduced-motion`: ingen flygning. Vyn byter direkt till händelsen, som övriga appen gör. Kameran står alltså inte kvar på förra platsen, eftersom man då inte skulle se pricken.
- En global händelse (utan plats) flyttar inte kameran. Platt karta flyttas bara om platsen inte syns.
- Bara teman. Platser, krig, resor och turer är oförändrade.

**Kvar att avgöra:** om provläget blir standard (DasKrokodil provar på dev).

## Färre rutor vid temastart (samma provläge, egen pull request)

När temat börjar visas en enda ruta: rubrik, inledningens första mening (ingen ny text), en bild med bildtext och kredit från en av temats första händelser, och Nästa. Resten ligger hopfällt under Mer om temat. Raden Följer, Lager medan du följer, raden Tillbaka till, märkena under Just nu och Nästa paus döljs så länge rutan är öppen. Nästa öppnar första kapitlet; Nästa, Stäng (×) och Om temat ger den vanliga vyn. Artstemat är oförändrat.
