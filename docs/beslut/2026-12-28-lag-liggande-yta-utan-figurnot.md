# Låg liggande yta: figurnoten och Väsen-länken döljs, Visste du?-kortet på iPad blir lägre (2026-12-28)

Del av webbläsarsviten på nya sidan (#5127). Fyra kontroller föll på grund av layout, inte av testet:

- **Liggande telefon (högst 480 px hög) och regionvyn:** raden under årtalet med figurnoten ("Figurerna är illustrationer") och länken "Visa listan över väsen" (`.prova-note.prova-tyst`) gjorde rubrikplattan cirka 55 px högre. Plattan täckte "Stäng platsens karta" i regionvyn (#1667), och teckenförklaringen ("Lager medan du följer", #3606) hamnade under stegknapparna. Raden döljs nu i den låga liggande ytan; i regionvyn döljs varje `.prova-note` där. Figurerna och Väsen finns kvar som rader i Lager. Allt annat läge är oförändrat.
- **Helt utfällt ark i smal layout:** figurnoten och länken ligger under arket och är nu `visibility: hidden` med de andra raderna som arket täcker, så att de inte går att nå med Tab (WCAG 2.4.11).
- **iPad och 820 px (#4179, #3558):** figurnoten kan bryta till två rader, så rubrikplattan slutar cirka 16 px lägre. Visste du?-kortets största höjd minskas med 34 px (`244px` i stället för `210px` i `css/style.css`), så att det inte täcker den hopfällda citatraden.
