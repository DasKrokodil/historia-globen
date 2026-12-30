# 2026-12-28: Paleobiology Database, licens kontrollerad (#52)

Beslutat på delegerat ok: DasKrokodil 2026-12-28 ("Gör enligt rekommendationerna", rekommendation 9: en agent kontrollerar PBDB-licensen innan fynden byggs in). Bygger på DasKrokodils beslut 2026-11-14 i #52 (båda licenserna är tillåtna, vi frågar inte PBDB, vi hänvisar enligt den strängare).

## Sidor öppnade 2026-12-28

1. `https://paleobiodb.org/data1.2/intervals/list.json?scale_id=1&limit=1&datainfo` och `https://paleobiodb.org/data1.2/occs/list.json?base_name=Tyrannosaurus&limit=1&datainfo` (API:et, samma svar i båda): `"data_license":"Creative Commons CC0"` och `"license_url":"https://creativecommons.org/publicdomain/zero/1.0/"`.
2. `https://paleobiodb.org/build/pages/faq.html` (FAQ, "Who owns the Paleobiology Database?"): "All records are made available to the public based on a Creative Commons license that requires attribution before use. Complete attribution includes the Paleobiology Database as well as all references and authorizers supplying utilized records. Paleobiology Database is licensed under a CC BY 4.0 International License." Och om citering: man kan citera ett dataarkiv eller en nedladdning med datum och parametrar.
3. `https://paleobiodb.org/data1.2/` och `https://paleobiodb.org/data1.2/archives_doc.html` (API-dokumentationen): ingen licenstext; dataarkivsidan nämner bara DOI för arkiv. Sidan `…/general/data_license_doc.html` finns inte (404). Ingen separat sida med användarvillkor hittades.

## Slutsats

Källan säger emot sig själv (CC0 i API:et, CC BY 4.0 i FAQ:n). Båda licenserna är tillåtna enligt CLAUDE.md "Licenser". **Förenlig.** För att vara säkra uppfyller vi den strängare: PBDB anges som källa med nedladdningsdatum, och data i `data/` är under CC BY 4.0 ändå. Att licensen är tillåten gäller bara de uppgifter vi själva skriver ur PBDB (spann, släktesnamn, fyndplatser); referenser och "authorizers" som PBDB nämner anges via länken till PBDB.

Ändrat: `data/sources.json` (posten `pbdb`: kontrolldatum 2026-12-28 och öppen `note`), README:ns licensavsnitt. Ingen PBDB-data är ny, inga händelser, släkten eller turer är ändrade.
