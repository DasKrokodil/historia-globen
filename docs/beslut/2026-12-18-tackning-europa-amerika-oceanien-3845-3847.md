# Täckning för Europas, Amerikas och Oceaniens regioner med fyra händelser (#3845, #3846, #3847)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

## Beslut

Rekommendationen i #3761 ("gör som rekommenderat", DasKrokodil 2026-12-16) följs för Europa (#3845), Amerika (#3846) och Oceanien (#3847), på samma sätt som för Afrika och Asien ([beslutet 2026-12-18](2026-12-18-tackning-afrika-asien-tunna-regioner-3762.md)). Regionlistan är `docs/forstudier/2026-12-15-regionkort-tackning-579.csv`; antalet händelser per region räknas om med `tools/regioner_tackning.py` före varje omgång, eftersom datan har vuxit sedan listan skrevs. Varje ny händelse får en egen öppnad källa (högst `source-checked`), en dubblettkontroll mot `data/events.json` och texter på fem språk.

## Urval

Regioner som i dag har fyra händelser får en femte. Händelsen väljs så att regionens perioder och kategorier blir mer varierade (en region med bara medeltid får till exempel något från 1900-talet), och inte så att huvudstadens händelser räknas som regionens egna. Kandidater som saknar koordinat eller exakt år i källan byggs inte; de nämns i issuet.

### Omgång 1, Europa (Del av #3845)

Tio regioner får en femte händelse, och Peloponnesos en sjätte:

| Region | Händelse |
|---|---|
| Niederösterreich | Folkomröstningen om kärnkraftverket i Zwentendorf 1978 |
| Schleswig-Holstein | Gottorpglobens bygge 1650–1664 |
| Rheinland-Pfalz | Hambacher Fest 1832 |
| Sachsen-Anhalt | Bauhausbyggnaden i Dessau 1925–1926 |
| Egentliga Finland | Den stora branden i Åbo 1827 |
| Peloponnesos | Mystras blir residens för despotatet Morea 1349; Linear B-tavlorna i Pylos 1939 |
| Hessen | Klostret i Fulda grundas 744 |
| Niedersachsen | Wolfsburg grundas 1938 |
| Tyrolen | Guldengroschen präglas i Hall 1486 |
| Gotland | Olof Palme talar från en lastbil i Almedalen 1968 |

Alla elva händelserna är hämtade ur öppnade Wikipedia-artiklar (CC BY-SA 4.0, kontrollerade 2026-12-18) och har `source-checked`. Wikipedia är sekundärkälla; `two-sources` sätts inte eftersom ingen andra, oberoende källa har öppnats.
