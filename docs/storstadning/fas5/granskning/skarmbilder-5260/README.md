# Skärmbilder för #5260 (före och efter)

Dev-bygge, `?prova=jorden#d=geologic&ma=100`, Chromium, 400 × 800 och 1280 × 720.
`fore-*` är `main` före rättningen, `efter-*` med den.

- `2-mer`: raden som Mer fäller ut (400 px). Före och efter ser likadana ut; skillnaden syns först när Om kartan öppnas.
- `efter-400-4-mer-om`: Mer och Om kartan öppnade. Före rättningen låg Om kartan på 776–820 px i en 800 px hög skärm (under panelens kant, 794 px); efter rättningen rullas den in i bild (674–718 px).
- `3-tur`: steg 3 i turen Dinosaurernas tid (turkortet; ändrat inte, se issuet).
- `1280-1-start`: datorbredd, ingen skillnad (Mer-knappen finns inte där).

Kontrastmätning (WCAG, beräknad ur CSS-variablerna): `--parchment-dim` #a9a08c mot `--night` 7,3:1, mot `--night-2` 6,6:1, mot `--night-3` 5,8:1; `--brass` mot `--night` 9,2:1. Alla över 4,5:1. Textstorleken `.geo-ends` och `.geo-ov-head` är 12 px (.75rem), inte 11,5/11,2 som granskningen skrev.
