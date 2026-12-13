# Jämför två tider: delbar länk (#3550)

**Datum:** 2026-12-13
**Status:** byggt. DasKrokodil sa ja till rekommendationen i #3550. Bygger på [reglaget och gränssnittet](2026-12-13-jamfor-tva-tider-reglaget.md).

## Beslut (det som är nytt)
- **Länken bär jämförelsen:** `#y=<före>&j=<efter>&js=<procent>`. En länk med `j` öppnar jämförelsen på dator, med linjen där `js` säger (3–97 procent, mitt om `js` saknas). Medan jämförelsen pågår skrivs `j` och `js` i adressen; Dela, omladdning, Bakåt och Framåt ger samma vy.
- **Fältet heter `j`, inte `y2`.** Rekommendationen i issuet föreslog `y2`, men `y2` är redan tidsintervallets slutår (#755, äldre länkar använder det). `j` (jämför) och `js` (jämför, skiljelinje) är lediga och tolkas bara av den här versionen; en äldre version hoppar över dem och öppnar länken som huvudåret `y`.
- **Aldrig tillsammans med Fokus, intervall eller tur.** Jämförelsen avslutar Fokus och intervallet och stoppas av tur, lektion och jakt (MODE_RULES), så adressen skriver aldrig `j` tillsammans med `f`, `y2` eller `t`. Läser sidan en sådan länk gäller Fokus, intervallet eller turen och `j` hoppas över.
- **Smal skärm och Platt vy:** länken öppnas som vanlig vy med huvudåret och en rad som säger varför (`compare.blocked.narrow`, `.flat` eller `.mode`, samma texter som knappen), via felkanalen (`kind: 'compare'`). Adressen skrivs sedan utan `j`. Mobil öppnas först efter mätning på en riktig telefon (#3550, rapporten 2026-12-12); den delen av issuet väntar på mätningen.
- **Historiken:** att jämförelsen börjar eller slutar blir en egen post (Bakåt stänger den); att den andra tiden eller linjen flyttas ersätter bara posten.
- **Inga nya texter.** Raden återanvänder `compare.blocked.*`.

## Berör
`js/url-state.js` (`encodeHash`, `decodeCompare`), `js/controllers/address.js`, `js/controllers/link-notice.js`, `js/ui/comparebar.js` (`open`), `js/compare-rules.js` (`sliderFromSplit`), `js/main.js` (`app.openCompare`), `tests/lankarkiv.json` (ny länk, "dev"), `docs/arkitektur.md` (adresstabellen); #248, #3550.
