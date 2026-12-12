# Hjälp i två nivåer och en omgjord Mer-meny (#3500)

**Datum:** 2026-12-12

## Beslut
DasKrokodil sa ja till rekommendationen i #3500 (del av #3489 och #3460). Hjälpen börjar med tre korta steg (Dra globen, Byt år, Följ en berättelse). Resten ligger i hopfällda rader som är stängda från början: "Läs om en plats", "Mer om tidslinjen" (steg 5, Två reglage), ordlistan och markörerna. Tangentbordsraderna visas bara när `(hover: hover) and (pointer: fine)`, alltså inte på pekskärm. Inga förklaringar har tagits bort; de har flyttats, och tangentbordsmeningarna har fått egna textnycklar (`help.s4k`, `help.s5k`, `help.m5k`).

Mer-menyn har gruppnamnen Hjälp och guide (Hjälp, Kom igång), För skolan, Läs mer (Källor, Om projektet, Dagens citat), Anpassa och Dela och bidra. **Börja om** står sist i en egen grupp, avskild med en linje, så att Kom igång (introduktionen) och återställningen inte läses som samma sak. Namn, förklaring och beteende är oförändrade; knappen slås ihop med "Återställ vyn" i #3501 (P7).

## Varför
Hjälpen var för lång och teknisk för alla sex personor i gnällpasset (#3489): piltangenter, Enter och Home/End visades för alla enheter, även telefon. Mer-menyn hade 17 val och "Kom igång / Börja om / Hjälp" lät som samma sak.

## Avvikelser och avvägningar
- **Ordlistan ligger kvar som egen hopfälld rad** i stället för inuti "Mer om tidslinjen". Den är redan hopfälld, landskortet länkar rakt till den (`panel.onGlossary`, #2471) och en rad om land, stat och rike hör inte hemma under rubriken "Mer om tidslinjen".
- **Steg 4 ("Läs om en plats") är hopfällt** under sin egen rubrik, annars hade Hjälpen börjat med fyra steg.
- **Klungans mus- och Tab-mening** (`help.m5`) är delad: förklaringen av siffran och färgerna visas för alla, meningen om muspekaren och Tab bara med mus och tangentbord.
- **Ersätter delvis #3417:** För lärare är inte längre överst i Mer. Hjälp och guide är första gruppen och För skolan den andra, så För lärare ligger kvar bland de fyra första valen.
- Gruppnamnen "Lär dig" och "Hjälp projektet" byts mot "Läs mer" och "Dela och bidra", eftersom "Hjälp projektet" lät som Hjälp.

## Berör
`index.html` (Hjälp och Mer), `css/style.css` (`.help-kbd`, `.help-more`, `.extra-sep`), `data/ui/*.json` (`help.s4t`, `help.s4k`, `help.s5t`, `help.s5k`, `help.m5`, `help.m5k`, `help.moreTimeline`, `more.help`, `more.learn`, `more.project`), `tests/hjalp-tva-nivaer.test.mjs`, webbläsarkontrollen "Hjälp i två nivåer och Mer-menyn (#3500)". Hänger ihop med #3489, #3460, #3417, #3414, #3415, #3501 och beslut 2026-12-11 (#3394).
