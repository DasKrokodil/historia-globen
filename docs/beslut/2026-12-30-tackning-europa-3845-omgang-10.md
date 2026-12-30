# Täckning för Europa, omgång 10 (#3845)

Beslutat på delegerat ok: DasKrokodil 2026-12-23 ("Kör på med allt i backloggen"); rekommendationen i #3761 följs.

## Beslut

Sex europeiska regioner går från tre till fem händelser (räknat med `tools/regioner_tackning.py` 2026-12-30). Varje händelse har minst en öppnad källa (kontrollerad 2026-12-30). Elva är `source-checked`. Waverley Abbey är `two-sources`, eftersom English Heritage och Wikipedia är överens om år och plats.

| Region | Händelser |
|---|---|
| Burgenland (Österrike) | Haydn anställs hos Esterházy 1761, Neusiedlersjön blir världsarv 2001 |
| Banská Bystrica (Slovakien) | Krut i gruvan i Banská Štiavnica 1627, staden blir världsarv 1993 |
| Surrey (Storbritannien) | Waverley Abbey 1128, motorbanan Brooklands 1907 |
| Timiș (Rumänien) | Dózsas bondeuppror 1514, Habsburg tar Temeşvar 1716 |
| Centrala Makedonien (Grekland) | Branden i Thessaloniki 1917, kungagravarna i Vergina 1977 |
| Larnaka (Cypern) | Lazaruskyrkan omkring 900, Lefkaraspetsen 2009 |

- **Haydn:** Austria-Forum anger både 1760 och 1761, Wikipedia 1761. Det står i `note`.
- **Thessaloniki:** antalet hemlösa skiljer sig mellan källorna. Det står i `note`.
- **Vergina:** forskarna är oense om vilken grav som är Filip II:s. Det står i `note`.
- **Lazaruskyrkan:** källan anger sent 800-tal till tidigt 900-tal, därför `0900~`.
- **Neusiedlersjön:** världsarvet delas med Ungern. Markören står i Rust (`locationPrecision: region`).

## Inte byggt

Venedig väntar på historikerns val av en `major`. Tio europeiska regioner har kvar tre händelser: Korçë, Oberösterreich, Hercegovina-Neretva, Pafos, Prizren i Kosovo, Vaduz, Lillpolen, Bor, Basel-Landschaft och Poltava.
