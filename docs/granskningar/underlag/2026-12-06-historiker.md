# Historiker inför v6.7.0 (2026-12-06)

Underlag till [release-6-7-0-2026-12-06.md](../release-6-7-0-2026-12-06.md). Expert: `historiker`, read-only, checkout `61486ea`, omfång: det som tillkommit i data sedan `4b72fe1` (285 nya händelser, 325 med ändrade faktafält, tre nya eller ändrade turer). Förhistoria och koordinater ligger hos `forhistoriker` och `geograf`.

**Siffror:** cirka 72 uppgifter granskade (47 händelser och 25 tursteg, alla med öppnad källsida), **0 faktafel**, 10–11 förbättringar och noteringar (cirka 1,5 per tio, alla formuleringar och avrundningar). Av de 325 ändrade är 286 bara `place`; tre har ändrad start/end/edtf (alla förhistoria); 29 fick nya Wikipedia-källor; `major` sattes på 5.

## Förbättringar och noteringar

| id | fält | vad källan säger | förslag |
|---|---|---|---|
| daytonavtalet-1995 | summary | en.wikipedia: paraferades 21 nov 1995 i Dayton, undertecknades i Paris 14 dec. Summary säger "undertecknades … i Ohio" (noten rättar redan) | skriv "paraferades" |
| Förintelsen, Kristallnatten | text | tidiga rapporter 91 mördade, senare uppskattningar 1 000–2 000 inkl. följdoffer; texten säger "hundratals" | "minst 91 direkt, enligt senare uppskattningar över tusen" |
| stora-chicagobranden-1871 | summary | ingressen: över 100 000 hemlösa; brödtexten: 90 000 | note eller "omkring 90 000–100 000" |
| keramiken-i-san-jacinto | start/end | "Ceramics of Indigenous peoples": ca 4530 f.Kr.; intervallet 5000–4000 f.Kr. hittades inte där | styrk mot History of Colombia eller "cirka 4500 f.Kr." |
| paragraf-175-skarps-1935 | summary | "over 10,000" på ett ställe, "an estimated 10,000" på ett annat | "omkring 10 000" |
| historiebruk, Kigensetsu | text | proklamerades 1872 (gregoriansk 29 jan 1873), flyttades senare till 11 feb; texten: "År 1873 … firad den 11 februari"; nippon.com ej öppnad | kontrollera datum 1873 eller skriv "1872–73" |
| fespaco | summary | "only films by African filmmakers and chiefly produced in Africa" | lägg till "huvudsakligen producerade i Afrika" |
| tupac-amaru-ii-upproret-1780 | summary | "en här på tiotusentals" hittades inte; sidan nämner 15 000 kungatrogna | styrk eller "en stor här" |
| chicago, lourdes, merimde, caracas, maathai | review/sources | `two-sources` med den generella Wikidata-startsidan som andra källa, inte en post-URL | länka Wd-posten som egen källa eller sätt `source-checked` |

Halley på Sankt Helena (end 1678 mot katalogen 1679): noten förklarar, ok. Lincoln-stoppet stämmer.

## Mönster

Inget faktafelsmönster. Tre svagheter: (1) fem av 13 nya `two-sources` har bara Wikidata-startsidan som andra källa; (2) Wikipedia som själv anger olika uppgifter i ingress och brödtext (Chicago, Caracas, Kristallnatten); (3) summaryer som avrundar en juridisk handling (Dayton, FESPACO). Oenighet redovisas ofta öppet i `note` (Túpac Amaru, Caracas, Halley, Dayton, J-stämpeln, Mostra).

## Ofullständigt belagt (kunde inte öppnas eller läsas)

- Förintelsen, Anschluss: "130 000 judar lämnade Wien till slutet av 1941" (artikeln klipptes före avsnittet).
- Förintelsen, Slovakien: Poprad 25 mars 1942, 1 000 ogifta kvinnor, 20 oktober.
- Förintelsen, Budapest: gettot med 70 000 människor, 29 nov–18 jan 1945; Lettland och Litauen "omkring 90 procent" (snl.no ej öppnad).
- Kristallnatten: andra källan (History of the Jews in Germany) ej läst på rätt avsnitt.
- Historiebruk: Kort kurs (1938, Stalin).
- 137 av de 285 nya händelserna (Wikipedia-ensamma med siffror eller `two-sources`) öppnades inte, bland annat Joya de Cerén, Brahmagupta, Ulugh Begs observatorium, Kemarimote, Panamerikanska spelen 1951, Seoul 1988, Kyiv-Petjerska 1051, Askania-Nova och ungefär hälften av balkan- och rumänska posterna. Där lämnas inget omdöme.
