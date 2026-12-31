# 2026-12-31: Egen kaffekopp i toppraden (#5627)

- **Datum:** 2026-12-31
- **Beslutat av:** DasKrokodil, i #5627.

**Hans svar (ordagrant):** "Ja". Frågan var: "Ska jag bygga den egna kaffekoppsknappen i toppraden nu, så att den hinner med i dagens release?"

**Min tolkning (inte hans ord):** ja till rekommendationen i #5627: en egen rund kaffekoppsknapp i toppraden bredvid Meny, på dator och mobil, med menyposten kvar.

## Vad som gäller

- Kaffekoppen står efter Meny i toppraden på nya sidan: 44 × 44 px, länk till ko-fi i ny flik, namnet "Stöd sidan (öppnas i en ny flik)". Den döljs för elever i lektionsläget och i presentationsläge.
- Raden blir inte högre. För att få plats: under 400 px står Samtidigt utan ikon, och på spanska och franska (upp till 450 px) står Samtidigt på två rader inom samma knapphöjd.
- Under 360 px, och under 400 px med Stor text, ryms inte knappen på raden. Då står "Stöd sidan" i Meny under Dela i stället.
- Koppen syns redan på den lugna startbilden. Provet för startbilden (högst 10 kontroller utanför kartan) har koppen som enda namngivna undantag.
- `?vy=dagens` har ingen ny knapp: menyposten finns redan där.
- Ändrar beslut 2026-12-21 (#4210), som tog bort den gamla knappen efter Mer.

## Upptäckt under bygget

På nya sidan syntes menyposten "Stöd sidan" inte alls (den göms tillsammans med gamla ytor, och provet för #5350 g kräver det). Den regeln är oförändrad utom på de smala skärmarna ovan.

Skärmbilder: `docs/kaffeknapp-5627/`.
