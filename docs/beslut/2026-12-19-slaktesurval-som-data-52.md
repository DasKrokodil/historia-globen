# Urvalet av släkten som data i `data/jordens/slakten.json` (#52, steg 8.2 i #397)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationerna i #52 och #3773 följdes (märkningen "här har fossil hittats", aldrig "här levde"; åldern som spann; skev insamling synlig; forntida plats byggs av verktyg ur samma rotationsmodell som kartan). **Datum:** 2026-12-19 · **Del av:** #52, #397

## Vad som gjordes
- `tools/jordens_slakten.py` bygger `data/jordens/slakten.json` (`kind: genera`) ur urvalet i `data/utkast/jordens-historia/` och **öppnar källorna på nytt per släkte**: PBDB (CC0, `taxa/single.json`) för äldsta och yngsta ålder (ska vara samma som urvalet, annars `draft`) och Wikidata (CC0, P580/P582). Allt 36 släkten stämde mot PBDB nu och står som `source-checked`.
- Tiden är PBDB:s spann i Ma för släktet som helhet mot tabellversion 2026-06. Skiljer Wikidata sig med mer än 10 miljoner år (17 av 36) står det öppet i `note` på fem språk (källpolicyn punkt 4); PBDB:s spann används, ingenting väljs i tysthet. Wikipedias fossilmall är inte med (den är bara jämförd i utkastet).
- `findSites` är de fyndplatser av i dag som urvalet redan hade (högst tolv, aldrig enskilda PBDB-fynd). Forntida plats skrivs inte här: den byggs av `tools/forntida_rotation.py --slakten` (utkastet `forntida-plats.json`, #3780).
- Namn per språk är Wikidatas etiketter; texterna är mallar på fem språk ur samma siffror, ingen text kopierad.
- README och filstrukturen uppdaterade; `scripts/validate-site.py` (från #53) kontrollerar filen mot schemat.

## Inte gjort (därför "Del av #52")
Fynden visas inte: det kräver tidsmodellen (#1516), jordens skalpost (#3778) och avstängningarna (#3779) och hör till version 8.2. Inga bilder (#3776). Den roterade platsen per kartsteg ligger kvar som genererat utkast tills visningen byggs; `Cryolophosaurus` (185 och 195 Ma) saknar steg i rotationsmodellen och tre släkten (Giganotosaurus, Argentinosaurus, Leaellynasaura) har inget kartsteg i sitt spann, som rapporterat i #3780.
