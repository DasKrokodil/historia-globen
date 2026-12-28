# Översättningspass före release: små språkrättningar (2026-12-28)

**Beslut av DasKrokodil 2026-12-28, i tråden, på frågan om granskningen före release skulle startas:** "Ja". Fyra språkgranskare (en, de, es, fr) läste de 37 gränssnittstexter som ändrats sedan version 7.0.0, mot svenskan.

**Rättat (bara ordval, grammatik och tilltal, inga fakta):**

1. Franska: meningen om figurerna (`prova.figurer.still`) var ofullständig; nu "d’autres lieux que ceux de l’événement".
2. Tyska: "Spielt … ab …" blev "Wiedergabe: …"; "Beginnt bei"; ordet för väsen enhetligt (Fabelwesen); tagline och hjälptext mjukare; "Hautton" i stället för "Ton".
3. Engelska: "this subject"; "The external shape of the nose"; "several possibilities"; "the Ice Age"; stelt "than the event" bytt.
4. Spanska: "acontecimiento" i stället för "hecho" (följer övriga texter), "Criaturas", "Montañas actuales", "al mismo tiempo" (ordlistan), "Acérquese" (usted).

**Inte rättat, behöver ett svenskt ordbeslut eller verifiering:** vad "människans läge" heter på franska, tyska och spanska (`layer.area.reliefNote`); att nyckeln `ff.minLabel` saknas i `data/ui/sv.json` (svenskan står som standardtext i `index.html`); nyckeln `amne.more` finns två gånger i alla fem filer.

Texter berörda: `data/ui/en.json`, `de.json`, `es.json`, `fr.json`. Ingen svensk text ändrad, inga nycklar tillagda eller borttagna, antalet oöversatta texter oförändrat (inga).
