# Yetin: utkast till väsenprovet (#5019)

Uttagen ur provet 2026-12-25 innan den visades. Enligt sammanfattningen av Daniel Capper, "The Friendly Yeti" (2012, https://doi.org/10.1558/jsrnc.v6i1.71), har yetin religiösa roller i tibetanska religioner, bland annat som bergsgudom, och provet tar inte med levande tro. DasKrokodil avgör om väsendet ska med. Tas den med ska kortet säga det, i stället för att vi inte har kontrollerat. Läses inte av sidan.

## Texten

```json
{
  "id": "yeti",
  "figure": "yeti",
  "lat": 28.2,
  "lon": 85.6,
  "name": {
    "sv": "Yeti",
    "en": "The Yeti"
  },
  "place": {
    "sv": "Himalaya",
    "en": "The Himalayas"
  },
  "tale": {
    "sv": "I berättelser från Himalaya är yetin en farlig varelse uppe bland bergen. Många av berättelserna är varningar: gå inte för långt från de andra, för i bergen finns farliga djur.",
    "en": "In tales from the Himalayas, the yeti is a dangerous creature up among the mountains. Many of the tales are warnings: do not stray far from the others, for there are dangerous animals in the mountains."
  },
  "origin": {
    "sv": "Yetin beskrivs på olika sätt, ofta som muskulös, ungefär 1,8 meter lång och täckt av mörkt grått eller rödbrunt hår. Namnet \"den avskyvärda snömannen\" kom till 1921, när journalisten Henry Newman översatte ett ord fel och sedan valde ett ännu kusligare. Bergsbestigaren Reinhold Messner drog slutsatsen att björnar och björnspår ofta har tagits för yetin. Vi har inte kontrollerat om yetin är levande tro i dag.",
    "en": "The yeti is described in different ways, often as muscular, about 1.8 metres tall and covered in dark grey or reddish-brown hair. The name \"Abominable Snowman\" arose in 1921, when the journalist Henry Newman mistranslated a word and then chose an even more menacing one. The mountaineer Reinhold Messner concluded that bears and bear tracks have often been taken for the yeti. We have not checked whether the yeti is living belief today."
  },
  "review": "source-checked",
  "sources": [
    {
      "title": "Yeti: The Abominable Snowman, Live Science",
      "url": "https://www.livescience.com/25072-yeti-abominable-snowman.html"
    }
  ]
}
```

## Raden i beslutsfilen

| `yeti` | Muskulös, omkring 1,8 m, rödbrunt hår och fyrkantigt huvud. Ansiktet och snön är valda. Källan kallar yetin en gestalt i sägner och folktro, och nämner ett finger som vördats i ett kloster i Nepal och sagts komma från en yeti. Om den är levande tro i dag är inte kontrollerat, och kortet säger det. Punkten i Himalaya är vald. | https://www.livescience.com/25072-yeti-abominable-snowman.html |

## Figuren (js/figurer-vasen.js)

```js
  // Yetin: muskulös, 1,8 m, rödbrun lång päls, fyrkantigt huvud utan synliga öron och sluttande axlar. Snön är vald
  yeti: fig => levande(fig, {
    former: [plagg([[0, 0.38, 0.32], [0.04, 0.33, 0.27, 0.01], [0.075, 0.24, 0.19, 0.0]], { k: 0.05, del: 'sno' }), plagg([[0, 0.12, 0.1, 0.24, -0.12], [0.16, 0.05, 0.05, 0.25, -0.12]], { k: 0.05, del: 'sno' }),
      kedja([[0, 0.5, -0.02, 0.135, 1.15], [0, 0.63, -0.01, 0.145, 1.2], [0, 0.79, 0.01, 0.135, 1.45], [0, 0.88, 0.01, 0.09, 1.6]], { k: 0.07 }),
      kedja([[0, 0.98, 0.05, 0.098, 1.0], [0, 1.05, 0.035, 0.088, 0.98]], { k: 0.05, del: 'huvud' }),
      kedja([[0, 0.985, 0.115, 0.06, 1.05], [0, 0.95, 0.128, 0.05, 1.1]], { k: 0.025, del: 'nuna' }), kedja([[-0.052, 1.024, 0.142, 0.019], [0, 1.02, 0.155, 0.018], [0.052, 1.024, 0.142, 0.019]], { k: 0.02, del: 'nuna' }),
      kedja([[0, 1.005, 0.163, 0.012], [0, 0.98, 0.178, 0.016, 1.3]], { k: 0.014, del: 'nuna' }), kedja([[-0.036, 0.936, 0.167, 0.006], [0, 0.93, 0.178, 0.0065], [0.036, 0.936, 0.167, 0.006]], { k: 0.003, del: 'oga' }),
      ...par(d => [prick(d * 0.03, 1.0, 0.166, 0.0085, 'oga'),
        kedja([[d * 0.17, 0.85, 0.0, 0.082], [d * 0.27, 0.68, 0.02, 0.07], [d * 0.28, 0.52, 0.09 + d * 0.04, 0.056], [d * 0.27, 0.42, 0.13 + d * 0.05, 0.042]], { k: 0.05 }), kedja([[d * 0.268, 0.385, 0.14 + d * 0.05, 0.036], [d * 0.265, 0.35, 0.15 + d * 0.05, 0.032]], { k: 0.02, del: 'hand' }), ...fingrar([d * 0.265, 0.345, 0.15 + d * 0.05], [0, -1, 0.1], [0, 0, 1], [-d, 0, 0], { l: 0.062, r: 0.012, del: 'hand' }),
        kedja([[d * 0.09, 0.46, -0.02, 0.112], [d * 0.115, 0.28, 0.02 + d * 0.05, 0.085], [d * 0.115, 0.12, 0.0 + d * 0.07, 0.066]], { k: 0.05 }), kedja([[d * 0.115, 0.085, 0.0 + d * 0.07, 0.048], [d * 0.125, 0.082, 0.11 + d * 0.07, 0.04, 1.2]], { k: 0.03, del: 'hand' }), ...[-1.5, -0.5, 0.5, 1.5].map(i => prick(d * 0.125 + i * 0.024, 0.085, 0.158 + d * 0.07, 0.016, 'hand'))])],
    ytor: { kropp: { farg: 0x55392a, farg2: 0x7c553b, sort: 'pals' }, huvud: { farg: 0x55392a, farg2: 0x7c553b, sort: 'pals' }, nuna: { farg: 0x3f3631, farg2: 0x574b43, sort: 'hud' }, hand: { farg: 0x3f3631, farg2: 0x574b43, sort: 'hud' }, sno: { farg: 0xb9c3c8, farg2: 0xd6dcdd, sort: 'vat' }, oga: OGA },
    har: { kropp: { tat: 0.7, langd: 0.095, bredd: 0.0045, res: 0.35, hang: 0.4 }, huvud: { tat: 0.8, langd: 0.055, bredd: 0.0042, res: 0.4, mot: [0, -0.6, -0.8] } },
  }),
```
