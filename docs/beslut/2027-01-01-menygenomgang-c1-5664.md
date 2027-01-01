# Menygenomgången C1: färre rader i Meny, synlig Kom igång, lugnare Sök och "Detta år" (2027-01-01, #5664)

DasKrokodil: "Bara fortsätt med rekommendationerna så länge det går"

## Tolkning (inte hans ord)

Tillsynen tolkar det som ja till nr 12, 13, 14 och 16 i #5664. Ändringarna granskas före release. Allt gäller nya sidan (standard); den gamla (`?vy=dagens`) har samma meny och sökruta som förut, men även där heter knappen nu "Detta år".

## Vad som ändrats

1. **Meny (nr 12).** 15 rader på mobil blir 9 och menyn rullar inte på 400 × 800.
   - Språk och Större text ligger överst i Inställningar.
   - Kom igång ligger överst i Hjälp.
   - Om projektet, Källor och Om dina uppgifter nås under en rad, Om, med tre flikar.
   - Dela och Skicka förslag ligger under en rad, Dela och förslag.
   - Inget innehåll i arken har tagits bort, bara flyttats.
2. **Kom igång (nr 13).** Startbilden har länken "Ny här? Kom igång" tills besökaren gör något annat. Efter introduktionen står raden "Från … · Tillbaka" kvar (inte bara i 20 sekunder), så att "Du kan hoppa tillbaka när du vill" stämmer.
3. **Sök (nr 14).** Tomma Sök visar senaste sökningar, Välj ett ämne och Bläddra. Bläddra visar listorna utom Ämnen, som finns under Välj ett ämne. Sökresultaten är desamma.
4. **Namn (nr 16).** Knappen Samtidigt heter Detta år (This year, Dieses Jahr, Este año, Cette année). Listans rubrik är kvar: "Samtidigt i världen". Gäller listan ett tidsintervall heter knappen Perioden.

## Senaste sökningar och personuppgifter

Högst fem sökord sparas, bara i besökarens webbläsare (`localStorage`, nyckeln `hg-sok-senaste`). Inget skickas någonstans. Ett sökord sparas när besökaren väljer en träff. Det står i Om dina uppgifter, och Glöm mina inställningar tar bort dem.

## Gamla ingångar som finns kvar

- Alla knappar har kvar sina id: `btn-lang`, `btn-intro`, `btn-about`, `btn-sources`, `btn-privacy`, `btn-share`, `btn-feedback`, `btn-settings`, `btn-help`. De ligger i respektive kort.
- Länkarna inne i korten (till exempel Om dina uppgifter från förslagsformuläret och från Om projektet) öppnar samma ark som förut.
- Lärarkortets och turernas vägar till Dela och förslagsformuläret är oförändrade.
- Fokus går till krysset när ett kort öppnas, och Escape lämnar fokus på Meny.
- Stödlänken står kvar i Meny på skärmar under 360 px, där kaffekoppen inte ryms i toppraden.
- Inga hash- eller frågelänkar, affischer, QR-koder eller tangentbordsgenvägar pekade på de sammanslagna arken.

Ett id har tagits bort: `menu-big-text` (raden Större text i Meny). Reglaget Större text i Inställningar, som redan fanns, har flyttats överst.

## Backa

Menyn: ta bort anropet till `js/ui/meny-samman.js` i `js/main.js` (och raderna för Språk och Större text måste då läggas tillbaka i `js/amnen-ark.js`). Övriga punkter backas var för sig med sin commit.
