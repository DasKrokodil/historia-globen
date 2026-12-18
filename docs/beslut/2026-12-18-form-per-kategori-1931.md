# Egen form för fem kategorier i markörerna (#1931)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.**

## Bakgrund
Mätningen i [#1318](2026-11-17-kategorifarger-och-etiketter-1318.md) visade att 14 pastellfärger inte alla kan hållas på ΔE00 10 vid simulerad färgblindhet, och att de flesta händelser utan egen ikon är en prick. DasKrokodil svarade "Gör enligt rekommendationen" 2026-11-17. Rekommendationen sa att frågan skulle tas igen senare, och att det då räcker att de sju par som ofta ses ihop och saknar form får en egen form, i stället för en form för alla 14.

## Beslut
1. **Fem kategorier får en form i stället för pricken** på markörer utan egen ikon: religion (triangel), vetenskap (kvadrat), civilisationer (romb), sport (nedåtvänd triangel) och upptäcktsresor (kors). Övriga kategorier behåller pricken. Det täcker alla de sju paren (religion/vetenskap, civilisationer/sport, upptäcktsresor/kultur, religion/klimat, sport/ekonomi, vetenskap/klimat, civilisationer/ekonomi): varje par har minst en form, och två former i samma par är aldrig lika.
2. **Händelser med egen ikon** (svärdet för krig, satelliten för rymden och så vidare) är oförändrade: ikonen skiljer redan.
3. **Platser:** medaljerna på globen och i Platt vy (`medalTexture` i `js/layers/events.js`, formen kommer ur `markerInfo`), samt prickarna i kategorichipsen och i händelselistan i Samtidigt-panelen (`data-shape` på `.dot`, regler sist i `css/style.css`). Formerna definieras på ett ställe: `CAT_SHAPE` i `js/model.js`.
4. **Oförändrat:** färgerna, kategorilistan, medaljens ring, tidsbåge och betydelsemärke, klustring och etiketter. Ingen ny gränssnittstext (formen är en redundant kodning av kategorin som redan står som text i chips, lista och etikett).
5. I chips och listor har prickarna en mörk botten (`--medal`) mot ljus panel. De formade prickarna behåller den: en liten mörk skiva (13 px) med formen i kategorins färg i mitten, som på markörerna. Avstängd kategori visas som svag form (40 procent).

## Test
`tests/farger.test.mjs` låser att de sju paren alltid har minst en form, att formerna är olika och att de hör till riktiga kategorier.
