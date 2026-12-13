# Lektionstur om kalla kriget för åk 7–9 (#3541, steg 2 i #2392)

**Datum:** 2026-12-13 (DasKrokodil sa ja till att bygga issuet, "Gör de nya issues som skapats")

## Beslut
1. Ny lektionstur `data/turer/kalla-kriget.json` (grupp Krig, åk 7–9, 30 minuter, 7 steg, 1948–1989): Berlinblockaden, Nato, Koreakriget, Warszawapakten, Berlinmuren byggs, Kubakrisen och Berlinmurens fall. Alla steg öppnar händelser som redan fanns och var källkontrollerade (`source-checked` eller `two-sources`). Texterna återger bara det händelsernas sammanfattningar och noter säger; ingen ny uppgift och inga nya händelser, källor eller bilder har lagts till.
2. Lärarfält på fem språk: koppling till Lgr22 (7–9 C2, "Demokratisering och ökad globalisering"), lärarinstruktion, exit ticket, tre ordförklaringar (Nato, luftbron, antifascistisk skyddsvall) och Källdetektiven på två händelser där källorna skiljer sig (Kubakrisen och Berlinblockaden). Lektionen låser tiden till 1948–1989 (lager: händelser och krig).
3. Ett uppdrag, `samtidighetsjakten-1962` (år 1962, tre världsdelar, artigt tilltal på tyska, spanska och franska), enligt beslutet om uppdrag per lektion (#1340).
4. Turen gör inget anspråk på att täcka kalla kriget. Vietnamkriget, avkoloniseringen och Sovjetunionens upplösning finns som händelser på globen men inte i turen, och bara Korea och Kuba ligger utanför Europa; det står i lärarinstruktionen.
5. Inte gjort i det här steget: de fem quizfrågorna som issuet nämner (frågetyperna "Vilken kom först" och "Ordna i tid" kräver minst 50 års avstånd mellan händelserna, och kalla kriget rymmer 41 år), välfärd (C1) och migration (C3) som egna turer, samt källor efter 1900 utöver händelsernas egna (C4). De ligger kvar i #3541.
6. Elevbladet har fyra frågor och lärarbladet utelämnar svarsriktning för Nato, Warszawapakten, Korea och Kuba, för att alla blad ska rymmas på en A4-sida (kontrollen i `tests/webblasare.mjs`, #757); svaren står i stegens texter.

## Varför
Efter 1945 fanns händelser men ingen tur, lektion eller uppdrag för åk 7–9 (Lgr22 7–9 C2 var "Delvis, bara händelser"). Att bygga på redan kontrollerade händelser följer källpolicyn: inga fakta ur minnet.

## Granskning
Texterna är skrivna av en agent ur händelsernas sammanfattningar och har inte granskats av `historiker`, `larare` eller språkexperterna; de granskas i batch före release (beslut 2026-11-23).

## Berör
`data/turer/kalla-kriget.json`, `data/turer/index.json`, `data/uppdrag.json`, `tests/webblasare.mjs` (menyn, A4-kontrollen), `docs/produkt/15-lgr22-kontrollista-historia.md`, #3541, #2392, #1340.
