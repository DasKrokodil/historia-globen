# Beslut 2026-12-07: lagret och fliken heter "Stater och områden" (#2973, del av #1300)

**Beslut (DasKrokodil, 2026-12-07, "Gör som rekommenderat" i #2973):** lagret och fliken som visar riken, stadsstäder, kulturområden och stater utan känd gräns får ett nytt, neutralt namn. Beslutet [2026-11-13](2026-11-13-omraden-som-inte-ar-stat-1300.md) lämnade frågan öppen.

| Språk | Förut | Nu |
|---|---|---|
| sv | Riken | Stater och områden |
| en | Empires | States and areas |
| de | Reiche | Staaten und Gebiete |
| es | Imperios | Estados y áreas |
| fr | Empires | États et aires |

## Skäl
- "Rike", "Empires", "Reiche" och "Imperios" lovar mer än en liten stat eller ett kulturområde är. "Stater" täcker riken och stater utan känd gräns (och stadsstäder, som också är stater); "områden" täcker kulturområdena.
- Namnet bygger på orden som redan finns i `legend.areaKinds`, `area.kind.*` och `facts.kind.area`. Förslaget i issuet för svenska ("Riken och områden") valdes bort för att alla fyra andra språk, som `sprak-*` valde själva, säger "stater". Spanska och franska skriver *áreas* och *aires* (inte *zonas/zones*) som i `area.kind.culture`.
- Fliketiketten är lika lång som lagernamnet; den är inte längre än grannfliken "Försvunna länder" på något språk utom tyska, som mäts i 400 px (se pull requesten).

## Ändrat
`layer.areas`, `focus.tab.empires`, `legend.empires`, `sources.group.empires`, `legend.closeEmpires`, `help.m7`, `layer.keepNote`, `search.note` och `focus.searchLabel` på alla fem språk, samt rubriken i teckenförklaringen (`empireLegend.title` i `data/vyer.json`), den statiska aria-etiketten i `index.html` och ordlistan. Flik-id:t `Riken` (internt) och texter om ett enskilt rike (`facts.kind.empire`, `detail.empiresInWar`, kolonialvälden m.fl.) är oförändrade.

## Inte ändrat (uppföljning)
`empire.areaChoose`, `empire.areaHint`, `search.type.empire`, `layers.pEmpire*`, `legend.hint`, `help.s3t`, `place.empires`, knappen "Vilket rike?" och "Fler riken" (`empireLegend.show/more` i `data/vyer.json`) och sökfältets platshållare säger fortfarande "rike". De gäller ofta ett enskilt rike och behöver en egen bedömning.
