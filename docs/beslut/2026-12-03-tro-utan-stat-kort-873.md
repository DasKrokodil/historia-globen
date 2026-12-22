# Tro utan stat: korten, fälten och statusreglerna före bygget (#873, #2613)

> Punkt 1 under "Redan beslutat" ändrad 2026-12-21: villkoret om en granskare från folket gäller inte längre, se [2026-12-21-faktabalans-och-granskare-fran-folk.md](2026-12-21-faktabalans-och-granskare-fran-folk.md).

**Datum:** 2026-12-03 (DasKrokodil: "ja till rekommendationerna" 2026-12-03 på de fem förslagen; det som redan var beslutat är från 2026-11-13, [#873](https://github.com/DasKrokodil/historia-globen/issues/873))

**Underlag:** expertgranskningen `docs/granskningar/2026-11-13-expertgranskning-873.md` (gren `claude/zealous-cori-p4cckm`) och [fokustyper som poster](2026-11-13-fokustyper-som-poster.md) (#1327).

## Redan beslutat (2026-11-13)
1. Först nordisk och germansk religion (asatro), Inuit på Grönland och Yoruba. Aboriginernas och Torres Strait-öbornas tro, samisk tro och Māori-tro väntar tills det finns en granskare från folket eller dess institution, eller tills deras öppna riktlinjer är kontrollerade.
2. **Kort i stället för områden:** korten är tidlösa poster utan polygon. Ordet "regionkort" används inte.
3. Nutida religioner och återupplivad tro (till exempel Ásatrú) kommer i ett andra steg, med eget stycke och egen källa.

## Beslutat 2026-12-03 (DasKrokodil: ja till rekommendationerna)
1. **Var korten bor:** i `data/religions.json`, som poster utan `snapshots`. Asatro blir `facts` på den befintliga posten `germansk` i stället för en dubblett, och Inuit och Yoruba blir nya poster. Kortet är tidlöst och lyssnar inte på tidslinjens `change`. Det som går att datera, till exempel när Eddan skrevs ned, är vanliga händelser som följer året. Kortet har en rad "Tidsram" med källa och räknas aldrig som "samtidigt" (#1311). Det avviker öppet från regeln "kortet följer året" (#579). En ny nyckel eller egen fil väljs bara om `religions.json` visar sig för trång. Det beslutas då i en ny beslutsfil.
2. **Två nya fält på posten:**
   - `status` (obligatoriskt för korten): `living`, `historical` eller `revived`, så att levande tro aldrig beskrivs som förlorad.
   - `sensitivity`: `open` eller `restricted-sources-only`, som gör regeln "bara öppet publicerat" synlig och kontrollerbar. Ingen text om hemligt eller heligt material, även om det finns i en källa.
   - Schema (`religions.schema.json`, #391), `docs/datamodell.md` och `docs/arkitektur.md` uppdateras i byggets pull request.
3. **Statusregler för efterhandsnedtecknad tro:**
   - `draft` tills källsidan är öppnad.
   - `source-checked` när varje påstående har en öppnad källa och kortet säger vem som skrev ned det, när och på vilket språk.
   - `two-sources` bara med två oberoende källor (Eddan och en runsten räknas, Snorre och Eddan räknas inte).
   - Ett kort som bara bygger på efterhandsnedtecknade texter blir aldrig `two-sources` för "vad man trodde" och har alltid en `note` om det.
   - Ordval: "berättelse" i stället för "myt", och presens för levande tro.
4. **Quiz, jakt och lektionsläge:** korten ingår inte (lärarens rekommendation), förrän en pedagoggranskning har gjorts.
5. **Ordning:** beslutsfilen, sedan att kortet utan `snapshots` fungerar i `focus.js` och `religions.js` (koden kraschar i dag på en post utan dem), och sist de två första korten (#2615) efter källunderlaget (#2614).

## Varför
Tro utan stat har ingen yta på kartan, och en polygon skulle antyda gränser och ägande som folken själva ofta bestrider. Fälten och statusreglerna gör källpolicyn kontrollerbar för känsligt innehåll, innan något skrivs.

## Berör
#873, #2613, #2614, #2615, #1327, #1311, #391, #866, `data/religions.json`, `js/focus/`, `js/layers/religions.js`, `schemas/`, [docs/datamodell.md](../datamodell.md).
