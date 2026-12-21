# Startbilden: citatet ut ur årtalsrutan, tydligare namn och Hjälpen med Samtidigt och Lager (2026-12-20, #4207, del av #4103)

Beslutat: DasKrokodil sa ja 2026-12-20 ("Ja till alla 10", beslut 6 i designgranskningen; fynden GD-05, ID-07, ID-03, MD-09). Bygger på #4178 (citatet hopfällt) och #4182 (rad under titeln), som räckte inte hela vägen.

## Beslut (byggt)
- **Dagens citat är inte i årtalsrutan från början.** Citatet finns kvar i Mer. Kortet där har en knapp, **Visa citatet under årtalet**, som slår på raden under årtalet; × på raden stänger den igen. Valet minns i `localStorage` (`hg-citat-visa`, ett nytt besök har raden avstängd; gamla `hg-citat-dolt` används inte längre). Raden är oförändrad för den som slagit på den, så "1893" läses inte längre som ett andra årtal bredvid året för någon som inte bett om det.
- **Namnet** sätts i 22 px (`--brand-size`) och **raden under** i 14 px (`--brand-tag-size`), båda i `--parchment` (var 17 px och 13 px, dämpade). Visste du?-kortets maxhöjd på stor, hög skärm tar hänsyn till den högre plattan.
- **Låg mobil (högst 700 px hög, högst 760 px bred, till exempel iPhone SE):** citatraden göms även om den slagits på, och plattan bakom sidhuvudet är en gradient som tonas ut nedåt i stället för en hård kant.
- **Hjälpen** har två hopfällda avsnitt, **Samtidigt och Händelser** och **Lager: vad kartan visar** (`help.samtidigt*`, `help.lager*`, alla fem språk), som beskriver det som finns i gränssnittet: listans grupper och flikar, Kategorier, knappen Händelser och dess siffra och "av", förvalen, Fler val, Stäng av alla, Återställ och symbolerna. De tre stegen överst är oförändrade (provet kräver exakt tre).

## Inte gjort
- Citatet är inte borttaget helt: raden finns kvar som val, så att inget i #3558, #3649, #4134 och #4178 tagits bort. Att ta bort raden helt är ett eget beslut.
- Stängning av raden vid årsbyte (ID-07) behövs inte för den som inte slagit på raden; för den som gjort det är beteendet som förut.
- Hjälpens tre steg är oförändrade; en välkomstruta vid första besök (ID-03, första delen) hör inte till det här issuet.

## Berör
`index.html`, `css/style.css`, `js/ui/citat.js`, `data/ui/*.json`, `tests/webblasare.mjs`, `tests/hjalp-tva-nivaer.test.mjs`.
