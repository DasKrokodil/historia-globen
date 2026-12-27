# Ämnesvyn: Språk och Större text som rader i Meny (2026-12-27, #5089)

DasKrokodil valde koncept k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669). Ämnesvyn ligger av som standard bakom `?prova=amnen`.

**Val (enligt k1-underlaget):** i ämnesvyn göms toppknappen Språk. Språk och Större text blir två rader först i gruppen Om i Meny.
- **Språk** öppnar samma språklista som förut (`#lang-menu`, ingen ny kod för bytet) och stänger Meny. Listan ligger fast under toppraden.
- **Större text** är samma val som Stor text (projektor) i Inställningar (`hg-stor-text`, `BigText`), som en växlingsrad med `aria-pressed`; Meny ligger kvar så att effekten syns.
- Ny text: `amne.bigText` på fem språk. Utan provläget är inget ändrat.

Reversibelt: allt hör till provläget och tas bort med klassen `prova-amnen`.
