# Linjernas kategori och synlighet i temana Transport och Mat (2026-12-11)

**Beslut av DasKrokodil 2026-12-11:** ja till rekommendationerna på de tre frågorna i pull request #3401 (batch 3 med linjer, #3389).

## Beslut
1. **Linjer får kategorin `vetenskap`.** Den fasta listan över kategorier för linjer och vägar (`category` i `schemas/route.schema.json`) var `upptackter` och `ekonomi`; nu är den `upptackter`, `ekonomi` och `vetenskap`. Det är en ändring av en fast lista. Kategorin finns redan för händelser, med färg i `js/model.js`, så linjen får samma färg och följer kategorifiltret. En linje kopplad till en händelse får samma kategori som händelsen när den kategorin är tillåten för linjer (kontrolleras av `tests/linjer-kategori.test.mjs`). Därför får telegraf-, kabel-, radio- och snabbtågslinjerna `vetenskap`: Chappes och Morses telegraf, Atlantkabeln, telegraflinjen genom Australien, Marconi, Stillahavskabeln, Tōkaidō Shinkansen och SAT-3.
2. **Temana Transport och kommunikation och Mat och grödor slår på vyn Resor** (`"view": "resor"` i `data/teman.json`), så att linjerna syns direkt när temat väljs. Vyn visar händelser och lagret Resor och handelsvägar; lagren står kvar när temat slutar, som för andra teman med vy.
3. **Platserna godkänns som de är:** Panamalinjen går mellan dagens ändpunkter Colón och Balboa, och Southern Cross-linjens punkt på Hawaii är ungefärlig (står i noten). Ingen ändring.

## Varför
Kategoriregeln i [urvalet omgång 2](2026-12-11-urval-omgang-2.md) gav transportlinjerna `ekonomi`, `vetenskap` och `upptackter`, men datamodellen tillät bara två av dem för linjer. Med samma kategori på linjen som på händelsen får de samma färg och slås av och på tillsammans. Utan vyn syntes temats linjer först när besökaren själv slog på lagret, och linjerna är temats poäng.

## Berör
#3389, #2659, #2660. Arkitekturen och övriga teman påverkas inte.
