# Menygenomgången: kortmall, läsbarhet, träffytor och rörelse (#5664)

**Datum:** 2026-12-31

DasKrokodil 2026-12-31 (ordagrant): "Bara fortsätt med rekommendationerna så länge det går".

**Tolkning (inte hans ord):** ja till rekommendationerna i #5664. Den här delen (byggsession B) tar kortmallen, typ och kontrast, träffytor och rörelse, i egna pull requests. Följ-kortet för alla lägen och sammanslagningen av Meny byggs inte här.

## Beslut: kortmallen (nr 10)
Tokens i `:root` i `css/style.css`:

| Token | Värde | Gäller |
|---|---|---|
| `--card-pad` | 16 px | luften i korten |
| `--card-border` | `--control-line` | ramen på alla kort, menyer och kartrutor |
| `--card-shadow` | `0 10px 30px` svart 40 % | en skugga |
| `--card-x-edge` | 4 px genomskinlig | krysset: 44 px knapp, 36 px synlig ring |

- **Mässing som ram** bara för det aktiva: turkortet och Följ.
- **Sektionsrubriker** i alla kort: mässing, IBM Plex Mono, versaler, 0,06 em, 12 px (13 px i mobil). "Strax före eller efter" i Samtidigt är fortfarande dämpad, så att det nära skiljs från det som pågick. Menyns etiketter Visa, Om och Dela byter därmed från dämpad Instrument Sans (#5350 d) till den gemensamma stilen.
- **Ersätter** panelmallens 32 px-ring på dator (#4210) och dialogfamiljens 44 px-ring (#5350 c): nu 36 px överallt.

## Medvetet lämnat
- **"Stäng"-pillen** längst ned i Hjälp-familjen och Källor på mobil är kvar tills DasKrokodil har bestämt om ett kort bara ska stängas med krysset.
- **Ljust kort = utvald fakta (Visste du?), mörkt kort = verktyg.** Händelsekortet blir inte ljust.
- Liggande, låga skärmar (under 481 px höjd) behåller sin tätare luft.
- DOM-struktur och id är oförändrade, eftersom proven och lektionsläget pekar på dem.

## Varför
Korten hade redan samma radie, rubrik och nästan samma skugga, men luft, ramfärg, kryss och rubriker spretade.

## Berör
`css/style.css`, `tests/panelmall.test.mjs`, `tests/panelens-farger.test.mjs`, `tests/webblasare.mjs`, #5664.
