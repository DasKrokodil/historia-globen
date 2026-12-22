# Teknik och medicin: mätning per världsdel (#1111, "Mätning före start")

Gjord av Claude Code 2026-12-18 (nattkörningen, #3805). Läser bara `data/handelser/*.json`; inget i `data/` ändras av den här filen.

## Metod

- Räknade händelser med `review` som inte är `draft`, kategori `vetenskap` eller `halsa` och punktgeometri.
- Världsdel med `region(lat, lon)` ur `tools/tackningsrapport.py`. Afrika delas grovt i *söder om Sahara* (latitud under 15°N) och *Nordafrika/Sahel*; Asien delas i *Sydasien* (longitud 60–95°E, latitud 5–38°N) och *Asien övrigt*. Gränserna är ungefärliga och bara avsedda för den här mätningen.
- "Före 1500" räknar händelser med `start` före år 1500.
- Läge: `origin/main` (commit 2062f51) och pull requests #4075 (batch 6, Afrika söder om Sahara och Sydasien) och #4082 (Oceanien), som ännu inte är ihopslagna.

## Resultat

| Del | På main | varav före 1500 | Med #4075 och #4082 | varav före 1500 |
|---|---:|---:|---:|---:|
| Europa | 130 | 45 | 130 | 45 |
| Asien övrigt (Öst- och Västasien m.m.) | 73 | 51 | 73 | 51 |
| Amerika | 57 | 17 | 57 | 17 |
| Afrika söder om Sahara | 36 | 7 | 44 | 11 |
| Sydasien | 26 | 11 | 33 | 16 |
| Oceanien | 23 | 8 | 29 | 8 |
| Nordafrika/Sahel | 22 | 18 | 22 | 18 |
| **Summa** | **367** | **157** | **388** | **168** |

## Slutsatser

1. Temat Teknik når alla fem världsdelar med minst 29 händelser i `vetenskap` och `halsa` vardera i Afrika, Asien, Europa, Amerika och Oceanien. Målet i #1111 (minst fem världsdelar) är uppfyllt i datan; om temat visar det beror på temaurvalet (#2663).
2. Luckorna ligger före år 1500: Afrika söder om Sahara (11) och Oceanien (8) har få tidiga händelser. Oceanien före 1500 kräver urfolkskunskap och väntar på antropolog- och förhistorikergranskning (#3204, #3732).
3. Europa har fortfarande flest (130 av 388, 34 %), men Amerika (57) är lågt jämfört med Asien (106).

## Nästa steg för #1111 (för DasKrokodil)

| Del av issuet | Läge | Kräver |
|---|---|---|
| Nya teknikhändelser | Pågår i batcher (#2663, #3204 och batch 4–5 i #3730, #3731) | – |
| Spridningslinjer (papper, krut) | Flödesmotorn är beslutad ([2026-12-11](../../beslut/2026-12-11-flodesmotor-ritvag.md)) men byggs inte; linjer för Transport och Mat väntar på den (#3389) | Källbelagda vägar per teknik, efter flödesmotorn |
| Faktaruta per uppfinning (som krigens `story`) | Inte påbörjad | Ändrad datamodell (nytt valfritt fält på händelse), alltså beslut av DasKrokodil |
| Följa en teknik över världen / samtidiga uppfinningar | Inte påbörjad | Beslut om hur flera händelser knyts ihop (till exempel ett gemensamt id i `tags`) |

**Rekommendation:** låt batcherna fortsätta, vänta med spridningslinjer tills flödesmotorn är byggd (#3389), och besluta först då om en faktaruta per uppfinning ska bli ett eget fält eller återanvända `note`. Den ändringen rör datamodellen och byggs inte utan DasKrokodils ja.
