# 2026-12-31 Myturer: årtalet är inte berättelsens (del av #5637)

**Beslut** (DasKrokodils mandat för granskarnas säkra rättningar före releasen):

- Turkortet på de 25 myturerna visar en kort rad på samma rad som stegräknaren: "Året är inte berättelsens". Vilka turer det gäller står i `data/amnen.json` (fältet `mytologier`), inget nytt fält och inga tur-id i koden. Raden visas inte på slutkortet.
- Formuleringen är inte "Textens år, inte berättelsens": många steg har årtalet för en skulptur, en plats eller en fest (Herakles första steg är året då arbetena höggs i marmor), så "textens år" vore fel där.
- Lärarpanelens lektioner står under en underrubrik per årskurs, ur `lesson.grades`. På de andra språken är rubriken åldern, som i resten av gränssnittet. Tomma grupper skapas inte.

Ingen data, ingen lektionstext och ingen åldersmärkning har ändrats.
