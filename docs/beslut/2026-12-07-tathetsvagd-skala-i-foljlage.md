# Täthetsvägd tidsskala när man följer en plats (2026-12-07, #3024)

**Beslut (DasKrokodil, förslag 1 i #3024):** När man följer en plats (land) ritas tidsreglaget på en skala som blandar en linjär andel (30 %) med händelsernas fördelning, så att tätt belagda tider får plats och glesa tider tas ihop.

**Varför:** Belgien spänner över 34 000 år, men nästan alla händelser ligger de senaste två tusen åren. På den linjära skalan klumpades de ihop längst till höger.

**Hur:**
- `js/focus-warp.js` bygger en styckvis linjär, strikt växande kurva ur händelsernas startår (`buildWarp`), och översätter år och läge åt båda håll.
- Kurvan används bara för platser (`js/controllers/focus.js`), och bara när spannet är minst 600 år och platsen har minst 5 händelser. Annars är skalan linjär som förut. Krigens dagsskala, teman, rike och lektioner berörs inte.
- `Timeline.toPos` och `toYear` använder kurvan om fokuset har en; årtalen på skalan väljs av `_drawWarpTicks` (grova jämna år först, så många som får plats).
- Ingen datamodell, ingen ny kategori och inget beroende ändras. Tidslinjens år är fortfarande ett enda år som styr allt.
