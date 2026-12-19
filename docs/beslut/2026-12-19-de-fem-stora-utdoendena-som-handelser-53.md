# De fem stora massutdöendena som händelser (#53, steg 8.1 i #397)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes: dataformatet i [beslutet 2026-12-17](2026-12-17-jordens-historia-dataformat.md) (#3773) och källkontrollen i #3775. **Datum:** 2026-12-19 · **Closes:** #53

## Vad som gjordes
- Första riktiga datafilen i den nya familjen: `data/jordens/handelser.json` (`kind: events`) med de fem stora massutdöendena: sen-ordovicisk, sen-devonsk, perm–trias, trias–jura och krita–paleogen. Tiden är ett spann i miljoner år före nutid mot `data/geologi.json` (tabellversion 2026-06), märkningen är `find`, orsakerna står som "föreslagen orsak" eller "ledande hypotes" (beslutet 2026-11-14), och där källorna skiljer sig står det öppet i `note`.
- Värdena kommer ur källorna som öppnades i #3775 (ICS 2026-06, Marshall 2023, Burgess m.fl. 2017, Oliveira m.fl. 2023, Percival m.fl. 2018, Garza m.fl. 2023, Pickersgill m.fl. 2026), inget ur minnet. Texterna är egna korta sammanfattningar på alla fem språk.
- `review`: perm–trias, trias–jura och krita–paleogen `source-checked`; devonska `source-checked` med öppet att det andra skedet bara bygger på ICS-gränsen; sen-ordovicisk står kvar som `draft` (källorna skiljer sig och gäller gränsen, inga orsaker öppnade).
- `scripts/validate-site.py` kontrollerar `data/jordens/*.json` mot schemat, att källorna finns, att `oldest` inte är yngre än `youngest` och att `span.table` är tabellversionen i `data/geologi.json`. `tools/oversattning.py` räknar filen.

## Inte gjort
Filen läses inte av appen och visas inte på globen: det kommer med tidsmodellen och jordens skalpost (#397, #3778). Ingen ny kategori, ingen ändring av arkitekturen.
