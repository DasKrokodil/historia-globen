# 2026-12-27: den nya sidan (k1, ämnesvyn) är standard i dev-bygget (#5127, #4572)

**DasKrokodil (#4572, 2026-12-27), ordagrant.** Först: "Ja, jag menar att vi ska gå tillbaka, att vi inte ska ha ett sånt provläge utan att allt ska ligga så som vi bestämde att det ska se ut." Därefter, när tillsynen frågade om det betydde v7.0.0: "Nej, jag menar att jag vill att det ska se ut så som vi har bestämt att sidan ska se ut framöver. Att den nya sidan helt enkelt."

DasKrokodil valde k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669).

**Tolkning (tillsynens, inte DasKrokodils ord):** "den nya sidan" är k1 med ämnesvyn: Ämnen, ämnesark, ämnesrad, hemvy, Spela ämne och platt Meny.

## Vad som ändrades
- `js/prova-uppflyttat.js`: växeln `AMNEN_STANDARD = true`. I dev-bygget är `amnen` på utan `?prova=amnen` (`js/prova.js`, `nyaSidan`). Gamla läget finns kvar: `?vy=dagens` (eller `?prova=av`). Inget raderat.
- **Produktionen ändras inte:** `PROVLAGE = false` där, så växeln gör inget; `validate-site.py` är oförändrad (även med `CF_PAGES_BRANCH=production`). Produktion får en egen växel först efter DasKrokodils besked (fråga i slutrapporten).
- Ingen streckad provruta utan eget `?prova=` i adressen (`prova-tyst`). Animationen startas från faktarutans knapp, inte från "Spela animationen" på klotet.
- Konceptet k1 låter figurer och animationer vara scener i vanliga sajten: de är på. Väsen, musik och relief har ingen plats i konceptet: de är val i Lager, **av vid start** (ett sparat val gäller före). Ingen ny text.

## Webbläsarsviten
Känt röd med ämnesvyn som standard (gamla kontroller kan köras mot gamla läget med `VY=dagens node tests/webblasare.mjs <port>`) (inventering: `docs/storstadning/fas5/etapp4-inventering.md`, 241 av 575 kontroller); inte omskriven här, överlämning i #5123. Enhetsproven, bygget och validate-site är gröna.
