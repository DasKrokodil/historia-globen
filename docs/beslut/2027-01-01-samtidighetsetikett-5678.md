# Samtidighetsraden på Visste du?-korten (#5678)

**Datum:** 2027-01-01

DasKrokodil: "Ja till alla rekommendationer". **Tolkning (inte hans ord):** ja till rekommendationen i #5678 (idé 3 ur genomgången i #5664). Formatet nedan är byggsessionens val.

## Beslut
Raden under "Visste du?", som redan sa hur händelserna förhåller sig i tid, fylls också i med det de har gemensamt: "Samtidigt: 1886, Amerika". Ingen ny rad och inget nytt fält i datan. Allt räknas fram ur händelsernas start, slut, `edtf` och läge (`js/ff-tidsrad.js`).

- **a) Samma år eller överlappande spann:** relationen, ett kolon och året eller spannet då **alla** händelserna pågick ("Samtidigt: 1751–1752").
- **b) Inget gemensamt år** ("Nära i tid", "Jämför avstånd i tid"): raden är som förut. Vi skriver inget år som inte gäller alla. Samma sak för ett kort med bara en händelse, krigskort, jämförelser och rikets berättelse.
- **c) Ungefärligt årtal** (`~`, `?`, `%`, okända siffror eller grövre precision än år i någon av händelserna): "cirka" före året.
- **d) f.Kr. och djup tid** skrivs som händelsernas tid i resten av gränssnittet (`formatEventTime`).
- **Plats:** världsdelen, bara när alla händelsernas punkter ligger i samma (samma indelning som listan Samtidigt). Annars bara tiden. Krig och händelser som gäller ett större område räknas inte.

Relationens namn är desamma som förut (#1311, #5284). Raden är minst 13 px och lika hög som förut.

## Varför
Samtidigheten är projektets poäng och ska synas utan att man läser texten. Land valdes bort: händelserna har inget landsfält, och bara två kort av 112 har händelser i samma land. Världsdelen räknas direkt ur läget, så att raden finns redan när kortet visas och inget flyttar sig efteråt.
