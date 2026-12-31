# Ämnesarket säger vad pilen leder till (#5637)

**Datum:** 2026-12-31

## Beslut
DasKrokodil sa ja i #5637 till tre ändringar i ämnesarket, inget mer:

1. Under varje ämne med pil står vad som finns bakom den, till exempel "4 turer · 2 ämnen". Antalen räknas ur datan. Utan innehåll, ingen rad. Skärmläsare får samma uppgifter som beskrivning på pilen.
2. Rubriken **Urval** står före Personer och Kvinnors historia.
3. De 25 mytologierna ligger i en egen hopfälld grupp i Religion och mytologi, med antal.

## Varför
Pilen sa inte vad som fanns bakom den, raderna med ▶ blandades ihop med ämnena och Religion öppen var 2 768 px lång på mobil.

Religionernas antal finns bara i `data/religions.json` (cirka 0,5 MB komprimerad). Filen läses därför första gången arket öppnas, i stället för först när Religion öppnas. Sidans start påverkas inte.

## Berör
`js/amnen-ark.js`, `css/style.css`, `data/ui/*.json`. Inte gjort: åldersmärkning av myturerna, omgruppering av ämnen eller teman, sökrad i arket.
