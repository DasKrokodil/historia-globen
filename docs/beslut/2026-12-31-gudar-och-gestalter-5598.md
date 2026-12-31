# Gudar och gestalter att läsa om i varje mytologi (#5598)

**Datum:** 2026-12-31. DasKrokodil skrev i #5598 att man ska kunna hitta gudarna "och läsa om dem mer". På frågan om listan ska börja med kort att läsa, sökbara från varje mytologis inledning och utan kartfigurer utom för de tre som redan har en, svarade DasKrokodil "Ja".

## Beslutet

Varje mytologi får en kort lista med de fyra till åtta viktigaste gudarna och gestalterna. Varje gestalt har ett kort: vem det är, vad man berättar, vilken text det kommer ur, var berättelsen hör hemma och källorna. Listan nås från mytologins inledning, från ämnesarket (knappen **Läs**), från turens första steg och från Sök.

- **Inga nya figurer på klotet.** Bara Herakles, Tor och Ammut har en figur, som förut.
- **Ingen påhittad plats.** Gestalterna har inga koordinater i datan. Att en gud dyrkades i Heliopolis står i texten, men guden står inte där på klotet.

## Byggsessionens val inom beslutet

1. **Namnen i listan, texterna i en fil per mytologi.** `data/prova-vasen.json` läses när sidan startar. Där ligger bara id, namn och en rad om vem det är (`intros[].characters`), så att listan och Sök har dem direkt. Korten ligger i `data/gestalter/<mytologi>.json` och hämtas först när någon öppnar ett kort. Starten blir knappt tyngre, och två pull requests om olika mytologier ändrar inte samma textfil.
2. **Gudarna hittas alltid i Sök.** Förut hittades Herakles bara när Mytologi var påslaget i Lager (#5510). Nu är det en text man söker efter, inte en figur på klotet. Väsen ur folktron hittas som förut bara när området är på.
3. **Samma ruta.** Korten öppnas i rutan för Väsen och Mytologi, i stället för i ett nytt fönster.
4. **Fältet är frivilligt.** En mytologi utan lista ser ut som förut. De fylls på i omgångar: grekisk, nordisk och egyptisk först.
5. **Källorna är bara `source-checked`.** Där de är oense står det på kortet, till exempel om Set är bror eller farbror till Horus.
6. **Levande religioner** skrivs sakligt och inifrån, med "man berättar" eller "enligt traditionen", och utan figurer. Det gäller de kommande omgångarna.

## Datamodell

`intros[].characters` och `data/gestalter/<mytologi>.json` beskrivs i [datamodellen](../datamodell.md#prova-vasenjson-väsen-5019). Schemat är `schemas/gestalter.schema.json`. `gestalt_problems` i `scripts/validate-site.py` kontrollerar att listan och korten är desamma, att det är fyra till åtta och att inga andra fält (som koordinater) finns.

## Källor per gestalt

Varje sida öppnades 2026-12-31. Texterna är egna sammanfattningar.

| Mytologi | Gestalt | Öppnade källor |
|---|---|---|
| Grekisk | Zeus | [Zevs, Store norske leksikon](https://snl.no/Zevs), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html), [Apollodoros, Biblioteket, bok 1, översatt av J. G. Frazer, Theoi](https://www.theoi.com/Text/Apollodorus1.html), [Homeros, Iliaden, sång 15, översatt av A. T. Murray, Theoi](https://www.theoi.com/Text/HomerIliad15.html) |
| Grekisk | Hera | [Hera, Store norske leksikon](https://snl.no/Hera), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html) |
| Grekisk | Poseidon | [Poseidon, Store norske leksikon](https://snl.no/Poseidon), [Homeros, Odysséen, sång 9, översatt av A. T. Murray, Theoi](https://www.theoi.com/Text/HomerOdyssey9.html) |
| Grekisk | Hades och Persefone | [Hades, Store norske leksikon](https://snl.no/Hades), [De homeriska hymnerna 1–3, översatta av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HomericHymns1.html), [Persephone, Wikipedia](https://en.wikipedia.org/wiki/Persephone) |
| Grekisk | Athena | [Athene, Store norske leksikon](https://snl.no/Athene), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html) |
| Grekisk | Apollon | [Apollon, Store norske leksikon](https://snl.no/Apollon), [De homeriska hymnerna 1–3, översatta av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HomericHymns1.html) |
| Grekisk | Afrodite | [Afrodite, Store norske leksikon](https://snl.no/Afrodite), [Hesiodos, Theogonin, översatt av H. G. Evelyn-White, Theoi](https://www.theoi.com/Text/HesiodTheogony.html) |
| Nordisk | Oden | [Odin, Store norske leksikon](https://snl.no/Odin), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Frigg | [Frigg, Store norske leksikon](https://snl.no/Frigg), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Freja | [Frøya, Store norske leksikon](https://snl.no/Fr%C3%B8ya), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Frej | [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Freyr, Wikipedia](https://en.wikipedia.org/wiki/Freyr), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Loke | [Loke, Store norske leksikon](https://snl.no/Loke), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Balder | [Balder, Store norske leksikon](https://snl.no/Balder), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Nordisk | Hel | [Hel, Store norske leksikon](https://snl.no/Hel), [Snorres Edda, översatt av R. B. Anderson, Project Gutenberg](https://www.gutenberg.org/ebooks/18947), [Prose Edda, Wikipedia](https://en.wikipedia.org/wiki/Prose_Edda) |
| Egyptisk | Ra | [Ra, Wikipedia](https://en.wikipedia.org/wiki/Ra), [Isis, Store norske leksikon](https://snl.no/Isis) |
| Egyptisk | Osiris | [Osiris, Store norske leksikon](https://snl.no/Osiris), [Osirismyten, Store norske leksikon](https://snl.no/Osirismyten) |
| Egyptisk | Isis | [Isis, Store norske leksikon](https://snl.no/Isis), [Horus, Store norske leksikon](https://snl.no/Horus) |
| Egyptisk | Horus | [Horus, Store norske leksikon](https://snl.no/Horus) |
| Egyptisk | Set | [Set (deity), Wikipedia](https://en.wikipedia.org/wiki/Set_%28deity%29), [Horus, Store norske leksikon](https://snl.no/Horus) |
| Egyptisk | Anubis | [Anubis, Store norske leksikon](https://snl.no/Anubis), [Osirismyten, Store norske leksikon](https://snl.no/Osirismyten) |
| Egyptisk | Thot | [Thot, Store norske leksikon](https://snl.no/Thot), [Thoth, Wikipedia](https://en.wikipedia.org/wiki/Thoth) |

## Före release

Historiker och språkgranskare bör läsa texterna. Berättelserna finns i flera versioner; korten återger den version som källorna ovan ger.
