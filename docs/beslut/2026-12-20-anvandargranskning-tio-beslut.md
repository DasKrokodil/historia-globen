# Tio beslut från den stora användargranskningen

**Datum:** 2026-12-20

## Beslut
DasKrokodil sa ja till alla tio besluten i avsnitt D i [fyndkatalogen](../ux-review/2026-12-20-persona-test-fyndkatalog.md) ("Ja till alla"). Varje beslut har ett eget issue med etiketten `redo`:

1. Ett tryck på Samtidigt slår på Händelser direkt (S-01): #4177.
2. Dagens citat börjar hopfällt på startsidan (S-02): #4178.
3. Visste du?-kortet börjar hopfällt även på iPad (S-16): #4179.
4. Lektionsläget visar bara stegkortet. Händelsekortet ligger bakom en knapp, och etiketterna "nära i tid" visas inte (S-17): #4180.
5. Spela i Följ plats rullar fram till första händelsen och säger i förväg att den stannar där. Himlen-temat behåller sitt beteende (S-24): #4181.
6. En rad under titeln säger vad sidan är, och "Börja om från början" ligger överst i Mer (S-22, S-11): #4182.
7. Tema och tur om Förintelsen får en kort förvarning med Fortsätt och Tillbaka (S-28): #4183.
8. Rutan GRAFISK SYMBOL ersätts av en liten symbol vid rubriken när bild saknas (S-27): #4184.
9. Lektionsläget får en QR-kod och en länk som öppnar samma steg. Det tas efter de snabba vinsterna (S-26): #4185.
10. "årskurs 7–9" blir ålder ("13–15 år") i de, es och fr (S-20): #4186.

## Varför
Personaagenterna stötte på detta i flera körningar, och en del mättes också av instrumenten (se [huvudrapporten](../ux-review/2026-12-20-stor-anvandargranskning.md)). Fynden är fortfarande hypoteser tills riktiga användare bekräftar dem. Ändringarna är små, och de går att ta tillbaka.

## Berör
Startvyn (Samtidigt, Dagens citat, Visste du?), lektionsläget, Följ plats, Mer, teman och turer, händelsekortet, översättningarna i `data/ui/`. Arkitekturen, datamodellen och kategorierna ändras inte.
