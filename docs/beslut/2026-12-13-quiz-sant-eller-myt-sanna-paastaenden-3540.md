# Sant eller myt?: sanna påståenden (del av #1314, issue #3540)

**Datum:** 2026-12-13 (DasKrokodil i #1314, 2026-11-14: "Följ rekommendationerna": hälften sanna, bara ur missuppfattningarna och källkontrollerade händelser; "Gör de nya issues som skapats" 2026-12-13: de två öppna frågorna i #3540 besvaras enligt rekommendationen)

## Beslut
1. **Datamodell:** ett nytt valfritt fält `trueClaim` (text per språk) på posterna i `data/missuppfattningar.json`, i stället för en ny fil. Det sanna påståendet är samma uppgift som postens `truth`, omformulerad som ett påstående, så att källorna, granskningsstatusen (`review`) och översättningsflödet är desamma och inga nya fakta skrivs (Källpolicy punkt 3). Schemat `schemas/missuppfattning.schema.json` är utvidgat.
2. **Poäng:** när det finns minst ett sant påstående räknas alla Sant eller myt-frågor i poängen, eftersom rätt svar då varierar (hälften sant, hälften myt). Saknas sanna påståenden är rätt svar alltid myt och frågan räknas inte, som förut (beslutet 2026-11-12).
3. **Turordning:** inom Sant eller myt är varannan fråga ett sant påstående och den första en myt (`isTrueClaimTurn`, `nextMythQuestion`). Ställda påståenden upprepas inte förrän alla har kommit. Ett sant påstående visar vad källorna säger och postens källor, men inget ursprung (`origin` gäller myten).
4. **Första omgången:** sjutton av arton synliga poster har fått ett `trueClaim` på fem språk; varje påstående står ordagrant i eller följer direkt av postens `truth`. Posten som är `draft` (romarnas fanor) och Moriori (där `truth` anger årtal med spann och ger en för osäker kort formulering) har inget.
5. Gränssnittstexter (`quiz.mythMetaTrue`, `quiz.mythRightTrue`, `quiz.mythWrongTrue`) på fem språk.

## Förbehåll
Påståendena är skrivna av en agent ur `truth` och är inte granskade av `historiker` (de ingår i batchgranskningen före release, enligt beslutet 2026-11-23). Är ett påstående för snävt eller för starkt formulerat jämfört med `truth` ska `trueClaim` tas bort eller ändras, inte `truth`.

## Berör
`data/missuppfattningar.json`, `schemas/missuppfattning.schema.json`, `js/quiz-rules.js`, `js/ui/quiz.js`, `data/ui/*.json`, `tests/quiz.test.mjs`, `tests/webblasare.mjs`, `docs/datamodell.md`, `docs/arkitektur.md`, #3540, #1314.
