# Turen Dinosaurernas tid i jordens läge (#4702)

Beslutat av DasKrokodil 2026-12-24 ("Ja Dinosaurierturen"). Syns bara i provläget `?prova=jorden` tills han har godkänt den.

**Datum:** 2026-12-24 · **Del av:** #4702, #397, #52 · Bygger på [turen om Pangea](2026-12-23-turen-om-pangea-1520.md).

## Beslut
1. **Samma spelare och format som Pangea-turen** (`data/turer/jordens/dinosaurernas-tid.json`, `historia-globen/jordens-tur@1`). Jordens panel får en startknapp till. Turerna läses ur en lista i `js/geologic-preview.js`.
2. **Elva steg, elva släkten:** *Herrerasaurus* och *Plateosaurus* (trias), *Mamenchisaurus, Stegosaurus* och *Archaeopteryx* (jura), *Psittacosaurus, Muttaburrasaurus, Spinosaurus, Velociraptor, Tyrannosaurus* och *Triceratops* (krita; de två sista delar steg). Sista steget är utdöendet vid slutet av krita, som redan finns källkontrollerat i `data/jordens/handelser.json`.
3. **Tiden per steg** ligger inom PBDB:s spann för släktet, i hela femtal, eftersom reglaget avrundar så i den här delen av skalan. Spannet står alltid i texten. Där PBDB och Wikidata skiljer sig står båda. *Archaeopteryx* visas därför vid 145 miljoner år, inom PBDB:s spann (149,2–121,4) men strax efter Wikidatas (150,8–148,5). Sista steget står på 65, som i Pangea-turen; åldern 66 står i texten.
4. **Kameran** vänds mot släktets första fyndplats i den forntida platsen för närmaste kartsteg (`data/utkast/jordens-historia/forntida-plats.json`), avrundad till hel grad. *Cryolophosaurus* (Antarktis) är inte med, eftersom modellen saknar rotation för platsen.
5. `tests/jordens-tur.test.mjs` jämför turens tider, spann, källor och kamera med `slakten.json`.

## Fakta och källor
PBDB öppnades igen 2026-12-24 (släkten med föda och levnadssätt, och fynd med land och region). Därifrån kommer länder, "växtätare", "rovdjur", att *Mamenchisaurus* levde i grupp, att *Archaeopteryx* anges som flygande och att *Muttaburrasaurus* har tre fynd. Utdöendet följer `handelser.json`; de källorna är inte öppnade igen.

## Inte med
- **Storlek och släktskap med fåglar:** inget om hur stora djuren var, och inte att *Archaeopteryx* är släkt med fåglarna. Vår data saknar källa för det.
- En markör på fyndplatsen, och bilder på djuren.
- Granskning av `forhistoriker`, `larare` och språkexperterna: görs samlat före release.
