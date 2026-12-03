# Krigare och vapen blir ett tema med vanliga händelser (#436, #2654)

**Datum:** 2026-12-01 (DasKrokodil: "Gör enligt rekommendation", [#436](https://github.com/DasKrokodil/historia-globen/issues/436) och [#2629](https://github.com/DasKrokodil/historia-globen/issues/2629))

## Beslut
1. **Ersätter idébeslutet 2026-11-01 i #436, punkt 1 och 2.** Det blir ingen ny datafil `data/krigare.json`, inget eget lager "Krigare och vapen" och inga egna ikoner på globen.
2. **Krigare och vapen blir ett tema i temamotorn** ([temaformatet](2026-11-08-temaformat-398.md)): en post i `data/teman.json` med text på fem språk, källor och en lista med **vanliga händelser** i `data/handelser/`. Formatet ändras inte, och inga nya fält eller kategorier behövs.
3. **En krigartyp eller ett vapen visas genom daterade händelser** med årtal, plats och källa, till exempel när en krigartyp eller ett vapen först är belagd, ett känt slag där den förekommer, eller när den avskaffas. Ett spann skrivs som vanligt i `edtf`, och osäkerhet visas öppet. Faktarutan med riktig bild från Commons (bildreglerna, #129) och källor är händelsens vanliga faktaruta. Där ska det framgå vilket rike de hörde till, vad som gjorde dem kända och hur de försvann.
4. **Tonen ur #436 gäller oförändrad:** krig visas utan att glorifieras, och varje händelse har en rad om vilka som drabbades.
5. **Temaregler som vanligt:** minst 5 synliga händelser och minst 3 världsdelar. Källpolicyn gäller fullt ut, och urvalet görs i #2655 (tre första poster: samurajer, romerska legionärer och aztekernas jaguarkrigare, alla att källkontrollera).

## Varför
Ett eget lager med ikoner och en ny datafil är mycket bygge för tre första poster, och agenter kan inte rita bra ikoner. Temamotorn finns redan och visar ett urval av händelser med faktarutor och bilder, så det mesta av värdet nås utan ny kod eller ny datamodell.

## Berör
#436, #2654, #2655, #398 (temamotorn), `data/teman.json`, `data/handelser/`, [2026-11-08-temaformat-398.md](2026-11-08-temaformat-398.md). Ingen kod ändras.
