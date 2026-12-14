# Nya namn: Linjer, Linjer och resor, Förval och Vy (2026-12-12)

**Beslut av DasKrokodil 2026-12-12** i #3468 (del av #3460, beslut 6 i UX-genomgången): "Använd namnen från förslaget."

## Beslut
1. **Lagret "Resor och handelsvägar" heter Linjer.** Raden i Lager visar beskrivningen "resor, handelsvägar, kablar och järnvägar" (förslagets "och förmörkelsens skugga" är struket av dirigenten, se nedan) (och förklaringen "streckad = osäker väg" som förut). Lagret rymmer sedan #3389 och #3461 mycket mer än resor och handelsvägar, och sökningen har redan gruppen och fliken Linjer (#3462).
2. **Förvalet "Resor och handel" heter Linjer och resor.** Beskrivningen blev "Resor, handelsvägar, kablar och järnvägar som linjer på kartan."
3. **De åtta knapparna överst i Lager heter Förval** i gränssnittet. Rubriken över dem är nu "Förval: vad vill du se på kartan?". Texterna som sa "vy" och menade förvalen är rättade: raden för Framsteg ("Det här förvalet visar bara …"), knappen "Återställ startförvalet" med besked, och förklaringen under Översikt ("välj förvalet Alla händelser i Lager").
4. **Ordet Vy används bara för Glob / Platt karta** (rubriken över knapparna, `top.mode`). "Den här vyn" i Dela, "föregående vy" efter Platsens karta, "globens vy" i lektionen och "Så läser du vyn" i Upptäcktsresor handlar om kartans utsnitt eller stilen och är inte ändrade.
5. **Stilen och lagret Upptäcktsresor behåller sitt namn.**

## Namnen på de andra språken
| Svenska | English | Deutsch | Español | Français |
|---|---|---|---|---|
| Linjer | Lines | Linien | Líneas | Lignes |
| Linjer och resor | Lines and journeys | Linien und Reisen | Líneas y viajes | Lignes et voyages |
| Förval | Presets | Voreinstellungen | Preajustes | Préréglages |
| Vy (Glob / Platt karta) | View | Ansicht | Vista | Vue |

Linjer, Linien, Líneas och Lignes är samma ord som flikarna Linjer i sökningen (`focus.tab.lines`). Franskan skriver *calque* (inte *couche*) för lagret, enligt ordlistan.

## Vad som inte ändras
Interna id:n (`routes`, `resor`), filen `data/vyer.json`, `localStorage`-nyckeln `hg-vy` och adressparametrarna är oförändrade; bara det som visas byter namn. Äldre beslutsfiler säger fortfarande "Resor och handel" och "förinställda vyer"; de är historia och rättas inte.

## Öppet för DasKrokodil
Förslagets beskrivning nämnde "förmörkelsens skugga". Sedan #3461 ritas skuggbandet som händelsens yta (fältet `footprint`) av lagret Händelser, inte av Linjer, så orden skulle ha lovat något lagret inte visar. De är därför borttagna ur `layer.routesNote` på alla fem språk (dirigenten, 2026-12-12). Vill DasKrokodil ändå ha dem tillbaka måste bandet först räknas till Linjer.

## Berör
#3460, #3468. Ordlistan: [docs/ordlista-oversattning.md](../ordlista-oversattning.md) och [docs/produkt/13-ordlista.md](../produkt/13-ordlista.md). Gränssnittstexter i `data/ui/*.json`, `data/vyer.json` och `data/teman.json` (två temabeskrivningar som nämnde lagret).
