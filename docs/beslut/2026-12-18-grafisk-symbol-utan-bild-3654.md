# Grafisk symbol i faktarutan för händelser utan bild (#3654)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.**

## Bakgrund
Beslutet [2026-12-14-teman-spela-bok-ikoner.md](2026-12-14-teman-spela-bok-ikoner.md), punkt 9: "Grafisk symbol" för händelser utan foto, tydligt märkt, aldrig som foto; ritade bilder bara för händelser DasKrokodil väljer. UX-rapporten (avsnitt 4.4) rekommenderar nivå 3 först: händelsens ikon (`icon`) eller kategorins, stor i bildplatsen, märkt "Grafisk symbol", `aria-hidden` och `alt=""`. Agenter kan inte rita bilder, så det här steget gör bara symbolen.

## Beslut
1. **Faktarutan** (`figure` i `js/ui/panel.js`): en händelse utan `image` får överst, där bilden annars står, en ruta på 112 px (`symbolFigure`): ikonen (56 px) på en ram i kategorins färg, med märket **Grafisk symbol** synligt i hörnet. Märket står i själva ramen så att det syns utan att läsa mikrotext. Rutan är dekoration (`aria-hidden`, `alt=""`); händelsens texter, källor och status står som förut.
2. **Samma märke och samma ikonval som krigskorten och reservrutorna i Samtidigt** (`ff.symbol`, `CAT_ICON`, som flyttades från `js/ui/funfact.js` till `js/model.js` så att panelen kan dela den utan att dra in kortets webbläsarkod). Ingen ny gränssnittstext: `ff.symbol` finns redan på alla fem språken.
3. **Händelser med bild** visas som förut. Märkningen "Illustration" och bildreglerna ([docs/referens/bilder.md](../referens/bilder.md)) rörs inte.
4. **De åtta Teknik och medicin-händelserna utan bild** (tandborrning i Mehrgarh, järnframställning i Nok, Urewekulturen, Bakhshalimanuskriptet, Mysores raketer, läkarskolan i Abu Zaabal, Pasteurs rabiesvaccin, Ross och malariamyggan) får symbolen, liksom alla andra händelser utan bild. Kategorins ikon används när händelsen saknar egen (hälsa har ingen egen ikon och får stjärnan tills en ritad ikon finns).

## Inte gjort
- Ritade bilder och illustrationer (väljs av DasKrokodil, görs av en människa).
- Egen ikon för hälsa och för tekniska händelser. Nya ikoner behöver ritas och noteras; lämnas till ett eget issue vid behov.
- Temakortet och boken (#3652) visar inte symbolen än.

## Test
`ENDAST="grafisk symbol" node tests/webblasare.mjs <port>`: en bildlös händelse öppnas från Samtidigt-kortet, märket säger "Grafisk symbol", symbolen är dold för skärmläsare och ingen bild visas samtidigt.
