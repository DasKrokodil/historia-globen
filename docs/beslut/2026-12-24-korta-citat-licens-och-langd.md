# Korta citat i Dagens citat: licens, längd och sammanhang (2026-12-24)

**Datum:** 2026-12-24. **Issue:** del av #566. **Ändrar:** [2026-12-03-dagens-citat-datamodell.md](2026-12-03-dagens-citat-datamodell.md), punkt 5 och 6. Resten av det beslutet gäller som förut.

**Beslutat av DasKrokodil 2026-12-24.** Frågorna i #566 var:

1. "Ska licenstexten säga att skyddade korta citat (`rights: short-quote`) inte omfattas av CC BY 4.0?"
2. "Ska låttexter få en lägre gräns, 1–2 rader (cirka 100 tecken), och ska alla korta citat kräva en rad om sammanhanget?"

Hans svar, ordagrant: **"Gör som rekommenderat"**. Tillsynssessionen läste det som ja till båda ([kommentaren i #566](https://github.com/DasKrokodil/historia-globen/issues/566#issuecomment-8034161455)).

## Beslut
1. **Licensen:** poster med `rights: short-quote` i `data/citat.json`, både originaltext och översättning, omfattas inte av CC BY 4.0. De återges enligt citaträtten, och den som återanvänder dem måste göra en egen bedömning. Det står i en egen notis överst i `data/LICENSE` (själva licenstexten är oförändrad), i README, i `CONTENT-LICENSE.md`, i Om källorna och på citatkortet (`quote.rights`). GPL-filen `LICENSE` är oförändrad.
2. **Låttexter:** ett kort citat ur en låttext är högst två rader och 100 tecken. Citatet märks med det nya fältet `song: true`. Övriga korta citat får som förut vara högst 300 tecken. Fria verk har ingen gräns.
3. **Sammanhang:** `context` krävs för alla korta citat, inte bara för citat från en omstridd person.

## Varför
CC BY 4.0 kan bara ges för det som Historia-globen har rätt till. En översättning av ett skyddat verk är en bearbetning av verket, så den undantas också. Några ord är en stor del av en låttext, därför den lägre gränsen. Raden om sammanhanget visar varför citatet är med.

Det här är ingen juridisk rådgivning.

## Kontroll
`schemas/citat.schema.json` kräver `context`, och `citat_problems` i `scripts/validate-site.py` prövar längden och att en sång är märkt. Samma gränser finns i `js/citat-rules.js`, och `tests/citat-rules.test.mjs` prövar att de är lika och att de riktiga citaten följer dem.
