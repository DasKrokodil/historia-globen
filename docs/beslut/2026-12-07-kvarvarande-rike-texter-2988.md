# Beslut 2026-12-07: kvarvarande "rike"-texter där en post kan vara ett område (#2988, del av #1300)

**Beslut (DasKrokodil, 2026-12-07, "Ta issue #2988 och gör som rekommenderat"):** uppföljning till [lagernamnet Stater och områden](2026-12-07-lagernamn-stater-och-omraden.md). Ändra bara där listan eller etiketten även kan visa områden; låt "rike" stå där texten gäller ett enskilt rike.

## Ändrat (sv, en, de, es, fr; `sprak-*` valde ordvalet)
| Text | sv | en | de | es | fr |
|---|---|---|---|---|---|
| Knappen i Lager (`empireLegend.show`) | Vilket område? | Which state or area? | Welches Gebiet? | ¿Qué área? | Quelle aire ? |
| Listan (`empireLegend.more`) | Fler stater och områden ({count}) | More states and areas ({count}) | Weitere Staaten und Gebiete ({count}) | Más Estados y áreas ({count}) | Autres États et aires ({count}) |
| `empireLegend.highlight` | …lyfta fram området… | …highlight the area… | …das Gebiet… | …resaltar el área… | …mettre en évidence l’aire… |
| `empire.areaChoose` | Välj en stat eller ett område | Choose a state or an area | Wählen Sie einen Staat oder ein Gebiet | Elija un Estado o un área | Choisissez un État ou une aire |
| `empire.areaHint` | Tryck på en stat eller ett område för att läsa mer | Select a state or an area to learn more | Tippen Sie auf einen Staat oder ein Gebiet, um mehr zu erfahren | Pulse un Estado o un área para obtener más información | Sélectionnez un État ou une aire pour en savoir plus |
| `focus.placeholder` och `legend.hint` | "rike" → "stat" | "empire" → "state" | "Reich" → "Staat" | "imperio" → "Estado" | "empire" → "État" |

Dessutom: den statiska aria-etiketten i `index.html`, reservtexten i `js/main.js`, ordlistan (rad 95), och den skuggade dubbletten av `legend.empires` i en/de/es/fr är borttagen (den senare raden gällde redan, så inget ändras för besökaren).

## Inte ändrat
- `search.type.empire` används inte i koden (sökträffar får sitt typord ur `areaKind`, `js/area-kind.js`); lämnas.
- Texter om ett enskilt rike: `facts.kind.empire`, `focus.note.empires`, `legend.empireNames`, `legend.unsureArea`, `help.glossary.*`, `influence` (lydriken och vasaller), kolonialvälden.
- `search.hint`, `help.s3t`, `layers.pEmpire*` och `place.empires` ("Riken på kartan", landskortet; testet läser den) lämnas till en egen bedömning om DasKrokodil vill.
