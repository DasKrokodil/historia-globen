# 2026-12-27: figurer, animationer, väsen, musik och relief flyttas upp ur provläge (#5127)

**Beslut (DasKrokodil, #4572, 2026-12-27):** "5 jag vill ha med alla dessa." DasKrokodil valde k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669); de fem områdena ska vara en del av den ombyggda sidan, inte provlägen.

**Hur:** `js/prova-uppflyttat.js` listar områdena (en rad per område) och har en växel `UPPFLYTTADE_I_PRODUKTION`. I dev-bygget är uppflyttade områden på utan `?prova=` (`?prova=av` stänger allt). I produktion är de **av** tills DasKrokodil sätter växeln till `true` i en egen pull request vid releasen efter 31 december. `scripts/provlage.py kontrollera` (via `validate-site.py`) underkänner ett bygge där filen har fel form eller listar något annat än de fem områdena; kontrollen mot `PROVLAGE = true` i produktion är oförändrad. Övriga provlägen (`?prova=…`) påverkas inte.

**Ordning:** ett område per pull request (animationer först, sedan figurer, väsen, musik, relief), som ändrar en rad i listan. Kartläggning, mätning och ingångar: [uppflyttning-provlagen.md](../storstadning/fas5/uppflyttning-provlagen.md).

**Spärr:** uppflyttnings-PR:erna slås inte ihop före licensrevisionen (#5125) och faktagranskningen (#5126) är klara utan blockerande fynd.

## DasKrokodils svar 2026-12-27 (#4572, ordagrant)

- **Standard:** "Alla standard." Figurer, animationer, väsen, musik och relief är på för alla besökare utan `?prova=`. Flaggan `UPPFLYTTADE_I_PRODUKTION` är bara släppbrytaren: den sätts till `true` vid releasen och därefter finns ingen provgrind för de fem områdena. `provlage.py` skyddar fortfarande mot alla andra provlägen.
- **Granskningens A-frågor:** "1. Släpp den 2. Ja 3. Undantag 4. Ja". Tolkning (tillsynen): soldansfiguren följer med; beslutet 2026-12-25 om människofigurer gäller; **slagens trupper lämnar provläget med ett uttryckligt undantag** från kravet i `2026-12-25-krigarfigurer-ny-design.md` (DasKrokodil: "Undantag"); tragedy-flaggan för Suez, Panama och transkontinentala görs i #5133.
- Lugn rörelse och `prefers-reduced-motion` stänger av rörelse; musik startar aldrig av sig självt. Lata laddningar och mätning: #5140.
