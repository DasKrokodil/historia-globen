# Förhistoriker inför v6.7.0 (2026-12-06)

Underlag till [release-6-7-0-2026-12-06.md](../release-6-7-0-2026-12-06.md). Expert: `forhistoriker`, read-only, checkout `61486ea`. Omfång: 32 nya förhistoriska händelser (start under -8000, alla i `data/handelser/fkr.json`) och de tre som ändrats i start/end/edtf sedan `4b72fe1` (obsidian-i-porc-epicgrottan, sjigiridolen, murarna-kring-chengtoushan).

**Siffror:** 35 granskade, källsida öppnad för 19, 4 fel (alla triviala, ett år), 1,1 fel per tio (0 egentliga). Start och end omräknades mot BP/cal BP i noterna för alla 35. Inte nåbara: europepmc PMC5448780 (Nyos, 403) och Wikidata.

## Fel (alla ett år: "N f.Kr." skrevs i stället för 1950 − N)

| id | fält | källan | förslag |
|---|---|---|---|
| askans-grotta-iho-eleru | start/end -9349 | Wikipedia: "11,300 cal BP" → 1950 − 11 300 | -9350 |
| isarna-pa-kilimanjaro-vaxer-igen | -9549 | Wikipedia: "11,500 years BP" | -9550 |
| shuka-kaa-i-on-your-knees-cave | -8349 | Wikipedia: "10,300 YBP" | -8350 |
| grottan-pedra-pintada | -9249 / -8049 | Wikipedia: "11,200 to 10,000 years ago" | -9250 / -8050 |

Nataruk (-8549/-7549) är rätt (Wikipedia: 7 550–8 550 f.Kr.).

## Förbättringar

- `grottbjornarna-i-prokosjevgrottan`: spannet -52190/-50660 är okalibrerat kol-14 (53 375 ± 765 BP) räknat som kalenderår. Noten säger det öppet. Förslag: rubricera som radiokolskala eller vidga spannet.
- `mammutungen-yuka`: noten redovisar 34 300 14C mot "c. 39 000 years". Behåll; valfritt spann.
- `grottan-pedra-pintada`: noten är märkt "Källorna skiljer sig" men gäller koordinater och odaterade målningar. Byt rubrik till "Om dateringen".
- `tama-getter-i-ganj-dareh`: "tidigaste säkra beviset" är starkare än Wikipedia ("earliest evidence"). Förslag: "tidigaste kända beviset".
- `isarna-pa-kilimanjaro-vaxer-igen`: exakt år för en hedgad händelse ("may have become extinct around 11,500 BP"). Förslag: spann.
- `askans-grotta-iho-eleru`: "delvis ålderdomliga drag" och "1965" ej kontrollerade.

## Noteringar

- Förra batchens fel för `obsidian-i-porc-epicgrottan` var felaktigt: Rosso 2017 (PMC5443497) ger "ca. 50 ka" för underkäken, och -48050 = 1950 − 50 000 är rätt.
- `sjigiridolen` och `murarna-kring-chengtoushan` är rättade enligt förra batchens förslag (spann och öppen not).
- `schamanens-grav-i-hilazon-tachtit`: Dubreuil 2019 anger 12 000 cal BP, Wikipedia "12,400–12,000 cal BC"; noten redovisar skillnaden. Wikipedia kan ha skrivit BC i stället för BP (ej bekräftat).
- `rokta-mumier-i-sydostasien`: "54 gravar från elva platser" följer abstraktet; Methods säger 69 prov från 57 individer.
- Stämmer mot öppnad källa: berglarkan-i-permafrosten, lerkarlen-i-odai-yamamoto, capsiska-kulturen, mammutungen-yuka (ålder, plats), de-doda-vid-nataruk, slipad-yxa-i-gabarnmung (-33450), perakmannen.

## Mönster

Förra batchens huvudbrist (okalibrerat blandas med kalibrerat utan not) är i stort åtgärdad. Kvar: 1950-regeln tillämpas med ett års fel i fyra av 35 poster; okalibrerade värden på kalenderskalan (Prokosjev, delvis Yuka) men med öppen not; exakt start = end för hedgade händelser. Förslag: en sökning efter år som slutar på 49 och 99 i de nya raderna, mot "år sedan" i texten.
