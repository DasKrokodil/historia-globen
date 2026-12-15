# Flödets siffror för slavhandeln: källor, licens och vad som väntar (2026-12-15, #399)

**Beslut av DasKrokodil 2026-12-15:** "Gör som rekommenderat" på de sex frågorna i [rapporten](../granskningar/2026-12-15-flodesmotor-kallor-399.md) och i pull requesten för första dataomgången. Inget byggs nu; uppföljningen läggs som issues och tas senare.

## Beslut
1. **Licensen på Manning och Lius artikel (CC BY 4.0) och dataset (CC0) räcker** som källa för flödessiffror 1650–1869, trots att de bygger på samma underlag som SlaveVoyages (författarnas egna uppskattningar). SlaveVoyages egna uppskattade värden (CC BY-NC 3.0 US) används fortfarande inte.
2. **Angola–Brasilien får inte ett flöde fördelat jämnt över de två etapperna.** Källan delar inte Brasilien i Salvador och Rio, och en fördelning vore ritningens, inte källans. Hur väg 7-4 ska knytas till datan är en egen fråga (uppföljningsissue).
3. **Etapperna får inte flöde från alla vägar som slutar i Karibien.** Principen är en etapp per källväg: Ouidah–Kingston bär bara väg 5-2 (Beninbukten → Karibien). Fler vägar läggs som egna etapper, med geografgranskning, i ett senare issue.
4. **Teckenförklaringen ska säga "en prick = 1 000 människor under ett årtionde" och visa källan med länk** innan flödet visas för besökare (villkor 2 i [beslutet om flödesmotorn](2026-12-11-flodesmotor-ritvag.md)). Byggs inte nu (uppföljningsissue; ny text på fem språk).
5. **Ett utkast till ett meddelande till Manning och Liu om felet i Data8** (raden "West Central Africa – Caribbean 1850–70") skrivs. DasKrokodil skickar det själv.
6. **Tillstånd hos SlaveVoyages begärs parallellt** (utkastet i rapporten; DasKrokodil skickar själv). Svaret kan ge tiden före 1650 och Brasiliens delregioner.

## Läget efter beslutet
- Flödet är **avstängt för besökare** och förblir det. Inget skydd är borttaget. Det slås på först när fler vägar har källbelagda siffror, teckenförklaringen är byggd, `historiker` har granskat och mätningen på en riktig telefon är gjord (villkoren i beslutet 2026-12-11).
- Data i repot: `flow` och `flowUnit` på en etapp i `data/routes/slavhandeln.json` (`source-checked`).

## Berör
#399, rapporten 2026-12-15, `data/routes/slavhandeln.json`, `data/sources.json`, [beslutet 2026-12-11](2026-12-11-flodesmotor-ritvag.md).
