# Curupira: utkast till väsenprovet (#5019)

Uttagen ur provet 2026-12-25. Källan skriver att Curupira är en religiös gestalt för en del av Brasiliens urfolk, och provet tar inte med levande tro. DasKrokodil avgör om väsendet ska med. Läses inte av sidan.

## Texten

```json
{
  "id": "curupira",
  "figure": "curupira",
  "lat": -6.5,
  "lon": -56,
  "name": {
    "sv": "Curupira",
    "en": "Curupira"
  },
  "place": {
    "sv": "Brasilien",
    "en": "Brazil"
  },
  "tale": {
    "sv": "Curupira vaktar skogen och straffar den som skadar den. Fötterna sitter bakåt. I övrigt skiftar bilden: ofta har han eldrött hår, och i vissa trakter är hela kroppen hårig.",
    "en": "The Curupira guards the forest and punishes those who harm it. The feet point backwards. The rest varies: he often has fiery red hair, and in some regions his whole body is hairy."
  },
  "origin": {
    "sv": "Det äldsta kända skriftliga vittnesbördet är ett brev av jesuiten José de Anchieta från maj 1560. Han kallar curupira en demon och skriver att urfolken lämnade gåvor längs vägen. Enligt en forskare gjorde kolonisatörerna väsendet mer ondskefullt än det var.",
    "en": "The oldest known written account is a letter by the Jesuit José de Anchieta from May 1560. He calls the curupira a demon and writes that Indigenous people left gifts along the path. According to one scholar, the colonisers made the being more evil than it was."
  },
  "review": "source-checked",
  "sources": [
    {
      "title": "Curupira, ComCiência",
      "url": "https://www.comciencia.br/curupira-e-a-criatura-que-antecipou-a-necessidade-de-preservacao-ambiental/"
    }
  ]
}
```

## Figuren

Raden till `js/figurer-vasen.js`. Fötterna bakåt, eldrött hår och hårig kropp kommer ur källan. Inga kläder eller föremål, så att figuren inte liknar en människa ur ett verkligt folk.

```js
  // Curupira: liten hårig skogsväktare med eldrött hår och fötterna bakåt. Hårig kropp är en av varianterna; inga kläder och föremål, så att figuren
  // inte liknar en människa ur ett verkligt folk
  curupira: fig => levande(fig, {
    former: [
      ...gestalt({ hoft: [0, 0.44, -0.02], brost: [0, 0.76, 0.05], grov: 1.12, delar: { hand: 'hud', fot: 'hud' }, ben: [[[-0.12, 0.27, 0.07], [-0.13, 0.07, 0.03], [-0.15, 0.03, -0.17]], [[0.12, 0.25, 0.09], [0.14, 0.07, 0.05], [0.16, 0.03, -0.15]]], arm: [[[-0.25, 0.58, 0.02], [-0.24, 0.4, 0.13]], [[0.25, 0.6, 0.06], [0.2, 0.63, 0.26]]] }),
      ...par(d => [-1, 0, 1].map(i => kedja([[d * 0.15 + i * 0.024, 0.026, -0.15, 0.02], [d * 0.155 + i * 0.034, 0.017, -0.215, 0.012]], { k: 0.012, del: 'hud' }))),
      ...anlete([0, 0.93, 0.1], 0.086, { bred: 1, nasa: 1.15, lapp: 1.1, del: 'hud', oga: 1 }), kedja([[0, 0.77, 0.05, 0.055], [0, 0.88, 0.08, 0.05]], { k: 0.04 }),
      ...par(d => kedja([[d * 0.08, 0.93, 0.08, 0.018], [d * 0.12, 0.97, 0.06, 0.018, 0.6], [d * 0.145, 1.02, 0.05, 0.004]], { k: 0.01, del: 'hud' })),
      kedja([[0, 1.02, 0.06, 0.07, 1.05], [0, 0.98, 0.02, 0.09, 1.05], [0, 0.84, -0.04, 0.085, 1.2], [0, 0.66, -0.07, 0.04, 1.4]], { k: 0.03, del: 'har' }),
      ...Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 2 * PI, x = sin(a), z = cos(a); return kedja([[x * 0.045, 1.03, 0.07 + z * 0.04, 0.03], [x * 0.075, 1.075, 0.03 + z * 0.05, 0.02], [x * 0.1, 1.11 + 0.02 * (i % 3), -0.02 + z * 0.05, 0.005]], { k: 0.025, del: 'har' }); })],
    ytor: { kropp: { farg: 0x3b2d1e, farg2: 0x5d4a30, sort: 'pals' }, hud: { farg: 0x5f5540, farg2: 0x7b6e52, sort: 'hud' }, har: { farg: 0x7c2c10, farg2: 0xb5531a, sort: 'har' }, bryn: { farg: 0x5b5039, sort: 'hud' }, lapp: { farg: 0x574536 }, lock: { farg: 0x544a37 }, oga: { farg: 0xb08f34 } },
    har: { kropp: { tat: 0.4, langd: 0.05, bredd: 0.0045 }, har: { tat: 0.6, langd: 0.1, bredd: 0.005, res: 0.45, hang: 0.15, dar: (x, y, z) => y > 1.0 || z < 0.09, mot: (x, y) => (y > 1.0 ? [x * 4, 0.5, -1.2] : [x * 3, -1, -0.6]) } },
  }),
```
