# Jordens läge: vad som stängs av eller anpassas (genomgång, #3774)

**Datum:** 2026-12-17 · **Del av:** #397, #1516 · **Status:** genomgången är gjord. DasKrokodil har 2026-12-17 i chatten sagt att jag ska göra enligt mina egna rekommendationer, så principen nedan och svaren på frågorna 1–3 är antagna enligt dem. Ingen kod ändras av det här dokumentet.

## Hur genomgången är gjord
För varje funktion i listan i #3774 (plus funktioner som tillkommit sedan 2026-11-14) har jag läst modulens syfte (rubrikkommentaren) och räknat anropen av `formatYear` och läsningar av året med `grep` på `js/`. **Bedömningen per rad bygger på modulens syfte och antalet anrop, inte på en rad-för-rad-läsning av varje fil.** Arkitekten bör granska tillståndsdelen före #3777 och #3779 (som i #3774). Inget här är en uppgift ur minnet om historia; det är en kodinventering.

## Princip som tabellen följer (rekommendationen i #3774)
Hellre stänga av än anpassa, och bara anpassa där det är billigt och säkert. Platt vy gäller. Turer stängs av utom Pangea-turen som kommer i 8.3 (#1520). Ingenting av det avstängda anpassas i 8.0.

## Tabellen

| Funktion | Beslut i jordens läge | Skäl | Filer som styr det |
|---|---|---|---|
| Quiz «Vad hände samtidigt som …?» och Dagens fråga | **stängs av** | Frågorna byggs ur fun facts som jämför människoår (f.Kr./e.Kr.). I jordens läge finns inga sådana fun facts och inget människoår att jämföra. | `js/quiz-rules.js`, `js/ui/quiz.js`, `js/daily-question.js` |
| Guidade turer | **stängs av (Pangea-turen kommer i 8.3, #1520)** | Turerna är data med människoår per steg. Pangea-turen byggs mot jordens dataformat (#3773) och släpps först då. | `js/ui/tour.js` (3 anrop), `js/tour-format.js`, `data/turer/` |
| Lektionsläge, utskrift och elevuppdrag | **stängs av** | Hänger på turer och på Samtidighetsjakten, som jämför människoår. | `js/ui/lesson.js`, `js/ui/teacher.js`, `js/ui/print-sheet.js`, `js/ui/uppdrag.js` (3 anrop) |
| Sök | **anpassas (litet)** | Sökindexet byggs ur publicerade händelser och platser. I jordens läge ska träffarna bara vara jordens poster, och raderna ska inte visa människoår. Kräver #3777 för att veta aktuell domän. | `js/search-index.js`, `js/place-search.js`, `js/ui/focusmenu.js` |
| «Vad hände här?» (platssökning) | **stängs av** | Söker i platsnamn ur händelsernas `place`, som är dagens orter. Jordens plats ges av rotationen per kartsteg (#1515), inte av ett ortnamn. | `js/place-search.js` |
| Jämför två tider | **stängs av** | Förutsätter två människoår och en kartbild per år; reglerna och raden räknar med år (11 träffar på `year` i `js/ui/comparebar.js`). | `js/compare-rules.js`, `js/controllers/compare.js`, `js/ui/comparebar.js` |
| Landskapsvyn och «Länder och landskap här» | **stängs av** | Knapparna bygger på dagens länder och landskap (`data/platser.json`). | `js/ui/places-here.js` |
| Följ en plats | **stängs av** | Platsens händelser väljs med dagens gräns; 6 `formatYear`-anrop i fokustypen. | `js/focus/place.js` (6 anrop) |
| Regionvyn | **stängs av** | Dagens regioner och ortnamn. | `js/controllers/region.js`, `js/ui/globe-region.js`, `js/ui/region-marks.js` |
| Riken (fokustyp och områdeslager) | **stängs av** | Riken är människans; inget rike finns före människan. | `js/focus/empire.js` (3 anrop) |
| Platt vy | **gäller (samma karta, annan projektion)** | Själva projektionen är oberoende av året. Årsetiketter går genom domänens format. | `js/ui/flatmap.js`, `js/flat-kx.js` |
| Affisch A och A4-affisch från Platt vy | **stängs av** | Affischen heter «Vad hände samtidigt?» och bygger på människoår. | `js/affisch-a.js` (4 anrop), `js/poster-a.js`, `js/ui/poster.js` (2 anrop) |
| Odlad mark och andra årsstyrda bildlager | **stängs av (bildlager för jordens läge kommer i 8.1–8.2)** | Lagren väljs efter människoår. Jordens egna bildlager (forntida kartor, klimatzoner) är andra poster. | `js/layers/images.js` (2 anrop) |
| Visste du? och fun facts | **stängs av** | Jämför samtidiga händelser i människoår; texterna räknar «N år». Jordens egna jämförelser blir en ny datafamilj. | `js/ui/funfact.js` (6 anrop), `js/controllers/facts.js` (6 anrop) |
| Dagens citat | **stängs av** | Datumstyrt urval ur `data/citat.json` med människoår. | `js/ui/citat.js`, `js/citat-rules.js` |
| Delning av länk och adress | **anpassas** | Adressen får fältet `domain` (#3777). Gamla länkar utan domän gäller människans läge oförändrat. | `js/url-state.js`, `js/controllers/address.js` |
| Tidsreglage, tidsintervall och Just nu | **anpassas** | Det nuvarande året ägs av `Timeline` (princip 3). Året skrivs via domänens format i stället för `formatYear` direkt (12 anrop i `js/timeline.js`). | `js/timeline.js`, `js/controllers/range.js` (3), `js/controllers/jump-back.js` (3), `js/ui/justnu.js` (2), `js/controllers/labels.js` (2), `js/controllers/render.js` (2) |
| Tillgänglighetstexter (skärmläsare, statusrad, hjälp) | **anpassas** | Statusraden och hjälptexterna nämner år. De går via samma domänformat så att ingen text säger f.Kr./e.Kr. i jordens läge. | `js/ui/status.js`, `js/ui/help.js` (2 anrop) |
| Månvyn | **stängs av i jordens läge (antaget)** | Månens händelser använder människoår (2 anrop). Månvyn är en schematisk karta med månplatser och uppdrag från människans tid, så den hör till människans läge; den stängs av i jordens läge. Om rymden ska få ett eget läge prövas i #59 och #3734. | `js/ui/moon.js` (2 anrop) |

## Alla anrop av `formatYear` (räknat 2026-12-17)

33 filer, 123 träffar (inklusive definitionen och dess exporter i `js/model.js`; förstudien räknade 66 anrop i 24 filer 2026-12-15, och filer har tillkommit sedan dess).

| Fil | Träffar |
|---|---|
| `js/model.js` | 14 |
| `js/timeline.js` | 12 |
| `js/ui/panel.js` | 8 |
| `js/ui/funfact.js` | 6 |
| `js/focus/place.js` | 6 |
| `js/controllers/focus.js` | 6 |
| `js/controllers/facts.js` | 6 |
| `js/ui/areacurve.js` | 5 |
| `js/affisch-a.js` | 4 |
| `js/ui/uppdrag.js` | 3 |
| `js/ui/tour.js` | 3 |
| `js/ui/routepop.js` | 3 |
| `js/ui/legend.js` | 3 |
| `js/ui/clusters.js` | 3 |
| `js/focus/theme.js` | 3 |
| `js/focus/empire.js` | 3 |
| `js/controllers/range.js` | 3 |
| `js/controllers/jump-back.js` | 3 |
| `js/ui/poster.js` | 2 |
| `js/ui/moon.js` | 2 |
| `js/ui/layers.js` | 2 |
| `js/ui/justnu.js` | 2 |
| `js/ui/help.js` | 2 |
| `js/ui/cluster-list.js` | 2 |
| `js/main.js` | 2 |
| `js/layers/index.js` | 2 |
| `js/layers/images.js` | 2 |
| `js/layers/events.js` | 2 |
| `js/focus/religion.js` | 2 |
| `js/controllers/render.js` | 2 |
| `js/controllers/older-finds.js` | 2 |
| `js/controllers/labels.js` | 2 |
| `js/focus/registry.js` | 1 |

## Svar på frågorna i #3774 (antagna enligt mina rekommendationer, 2026-12-17)
1. Princip: hellre stänga av än anpassa, och bara anpassa där det är billigt och säkert. **Ja.**
2. Anpassas något av det avstängda redan i 8.0? **Nej.**
3. Månvyn: **hör till människans läge** och stängs av i jordens läge.

DasKrokodil kan ändra något av detta genom att säga till; tabellen och #3777 och #3779 följer då med.

## Nästa steg
När principen är beslutad kan #3777 (tillstånd och adress) och #3779 (avstängningar) skrivas mot tabellen. Mobilmätningen #1521 görs efter.
