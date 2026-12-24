# Språklabbet: ordfilen data/ord.json och provläget sprakbord (#4200)

**Datum:** 2026-12-24

DasKrokodil sa ja 2026-12-24 i [#4200](https://github.com/DasKrokodil/historia-globen/issues/4200): "gör den direkt nu, vi väntar inte på ljudpiloten". Rekommendationen i issuet följs. Det ersätter punkt 4 (språklabbet väntar) i [beslutet 2026-12-20](2026-12-20-ljudklipp-sprakfakta-och-meningar-4199.md).

## Beslut

1. **Ny fil `data/ord.json`** med schemat `schemas/ord.schema.json`. Piloten har sju ord (björn, vatten, mor, hund, natt, hand, stjärna) på fem språk var.
2. **Släktskap är grupper, inte par.** Varje ordform har en `group`. Samma grupp betyder att källan räknar orden till samma ursprung. Issuet föreslog en `relation` mellan två poster; med grupper sägs varje sak en gång och två ord kan inte få motsägande märkning.
3. **Lån är en egen sort.** En grupp kan ha `loanFrom`: orden är lånade ur en annan grupps ordfamilj och är släkt på en omväg (ryska *sobaka*, enligt källan).
4. **Varje grupp har en kort förklaring och minst en öppnad källa.** Källorna är IE-CoR (CC BY 4.0), Hellquists etymologiska ordbok, CNRTL och Wiktionary. Är forskarna oense står det i förklaringen. "Annat ursprung" betyder att källan inte för orden till samma grupp, inte att släktskap är uteslutet; det står i panelen.
5. **Ljud:** högst ett klipp per ordform, bara public domain, CC0 eller CC BY (snävare än ljudklippen på händelser, där CC BY-SA också är tillåtet). Finns ingen sådan inspelning blir det inget ljud. Ingen autouppspelning.
6. **Panelen** ligger bakom `?prova=sprakbord`, märkt som experiment, av som standard och aldrig i produktion.

## Varför
Etymologi är påståenden och ska kunna spåras. Grupper följer hur forskningsdatan själv är uppbyggd och är enklast att kontrollera.

## Berör
`data/ord.json`, `schemas/ord.schema.json`, `data/utkast/ord/`, `data/utkast/hamta-kvar/sprakbord-2.txt`; #4200, #2407, #2628, #471. Skojspråken (#1166) är ett annat ämne.
