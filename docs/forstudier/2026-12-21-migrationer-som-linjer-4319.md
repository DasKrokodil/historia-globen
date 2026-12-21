# Migrationer som linjer: plan (#4319)

Del av faktabalansrapporten (G7) och [beslutet 2026-12-21](../beslut/2026-12-21-faktabalans-och-granskare-fran-folk.md), fråga 9. Det här är en plan, inget är byggt. Inga årtal eller siffror i planen visas på globen. Varje migration behöver egna öppnade källor innan den byggs.

## Vilka migrationer

Förslag i den här ordningen. Urvalet ska täcka världsdelar som har få linjer i dag:

1. **Bantuspridningen** i Afrika söder om Sahara (flera vågor under lång tid, omdebatterad).
2. **Austronesiernas bosättning av Madagaskar**, som fortsättning på `data/routes/stillahavet.json`.
3. **Folkvandringstiden** i Europa (goter, vandaler, langobarder), med några få huvudgrenar.
4. **Utvandringen från Sverige och Europa till Nordamerika** på 1800-talet, med antal per period.
5. **Indiens delning 1947**, med antal i båda riktningarna.

Människans spridning före jordbruket ligger redan i `data/spridning.json` och ska inte göras om.

## Datamodell: tre vägar

- **A. Befintlig route-modell** (`data/routes/`, `kind` `voyage` eller `trade`). Den fungerar redan, som i `stillahavet.json` med streckade, raka etapper och "Källorna skiljer sig" i `note`. Men en folkvandring är ingen resa och ingen handelsväg. Med `kind: "voyage"` står en prick där vandringen är. Det ser ut som en enda grupp som färdas, och klickrutan kallar det en resa.
- **B. Flödesmotorn (#399)** på samma etapper (`legs[].flow`, `flowUnit`). Den passar migrationer med antal (punkt 4 och 5), men flödet är avstängt för besökare tills villkoren i [flodesmotor.md](../flodesmotor.md) är uppfyllda.
- **C. Vågor i `spridning.json`**, med `certainty` (`tolkning`, `hypotes`, `omstridd`) och höljen i stället för linjer. Det passar förhistoriska och omdebatterade spridningar (punkt 1 och 2) bättre än skarpa linjer.

## Risker

- **Dateringarna är osäkra och omstridda.** För Östpolynesien skiljer sig källorna med 300–500 år (se `note` i `stillahavet.json`). Vi skriver alltid ut spannet och vilka källor som är oense.
- **Linjer ser exaktare ut än forskningen.** En rak linje mellan två fyndplatser kan läsas som en känd väg eller ett känt år. Därför ska linjerna vara streckade och ha en text om vad linjen visar och inte visar, och för förhistorien ska vi hellre använda höljen (C).
- **Pilar kan ge fel bild.** De kan få en folkvandring att se ut som en invasion och dölja att människor rörde sig åt båda hållen. Formuleringarna behöver granskas av `historiker` och `antropolog`. Vi använder bara öppet publicerat material.
- **Antal kräver källor per period** (#399). Tal ur minnet får aldrig användas, och SlaveVoyages har en NC-licens och kan inte användas som data.
- **Fler linjer gör globen rörigare**, särskilt i mobil (400 px). Varje migration bör kunna slås av och på med temat eller kategorifiltret.

## Rekommendation till DasKrokodil

1. Gör förhistoriska och omdebatterade migrationer (Bantu, Madagaskar) som vågor i `spridning.json` (C), utan pilar och med säkerhetsgrad.
2. Gör historiska migrationer med kända antal (utvandringen till Amerika, Indiens delning) som vägar med flöde (A och B). Flödet slås på för besökare först när villkoren i #399 är uppfyllda. Fram till dess visas bara linjen.
3. Låt inte migrationer få `kind: "voyage"`. Ett nytt värde, `kind: "migration"`, ger en egen text i klickrutan och ingen enskild prick som färdas. Det är en ändring av datamodellen och kräver ditt ja.
4. Börja med en pilot på högst två migrationer, en av varje sort, och utvärdera den i mobil innan fler byggs.
