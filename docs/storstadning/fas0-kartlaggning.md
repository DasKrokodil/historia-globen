# Storstädningen, fas 0: kartläggning och före-siffror

**Datum:** 2026-12-26. **Underlag:** `main` vid 0aeb1e00. **Del av #4572.** Plan: [docs/forstudier/2026-12-23-storstadningen.md](../forstudier/2026-12-23-storstadningen.md).
Fas 0 är körd av tolv agenter (åtta kodläsare, tre mätare med webbläsare, en revisor) som bara läst repot och inte ändrat något.
Inget är byggt eller borttaget. Inga nya issues har skapats (regel 6 i planen).

## Kort resultat

- **Täckningslistan har 3 168 rader** (8 områden) i [fas0/](fas0/). Alla fältet-värden är markerade som uppmätt, sett i kod eller "inte provat", med fil och rad.
- **Listan är inte fullständig enligt planens mått.** Nästan alla rader säger "inte provat: körs i mätsteget" i kolumnerna grafik, rörelse och språk. Bara 3 av 3 168 rader pekar på en tagen skärmbild. Genomgången är därför inte klar: fas 1 (tortyrtest) fyller i körd grafik, interaktion och rörelse för lager, menyer, teman och turer.
- **Revisorn:** 27 av 33 stickprov stämde. Inga sakfel i uppgifter om innehåll eller siffror. Felen sitter i fil:rad-hänvisningar, tryckantal och fältet "testad" i områdena a1 (sidhuvud och menyer) och a2 (lager). Därför är `testad` i a1 opålitligt (två rader påstår att prov saknas fast `tests/status.test.mjs` och `tests/map-gap-note.test.mjs` finns).
- **Luckor i listan:** 13 filer i `js/ui/`, `js/layers/`, `js/controllers/` och `js/focus/` nämns inte alls (bland annat `explain.js`, `zoomlevels.js`, `area-style.js`, `empiremarks.js`, `focus/empire.js`, `focus/religion.js`), fem knappar i `index.html` (`explain-btn`, `focus-facts`, `focus-region`, `focus-origin`, `focus-moved-back`), fyra bildlagerskivor, tre ikoner och 18 nycklar i URL-hashen. De fylls på i fas 1.

## Före-siffror (uppmätta, Chromium i Playwright, programvaru-GL, lokal server)

| Mått | Mobil 400×800 | Dator 1280×800 | Dator 1920×1080 |
|---|---|---|---|
| Synliga kontroller vid start (utan globen) | 33 (14 under 44 px) | 82 (varav 57 rombmarkörer) | 102 (varav 69 rombmarkörer) |
| Dolda kontroller i DOM | 433 | — | — |
| Fri glob vid start (tryckprov, av skärmen) | 53 % | 99,9 % | 100 % |
| Globens diameter | cirka 400 px (hela bredden) | 495 px (19 % av skärmen) | 668 px (17 %) |

- **Fri glob på mobil med öppen meny:** Meny 29 %, Lager 50 %, Teman 50 %, Samtidigt 36 %, Visste du?-kort uppfällt 37 %.
- **Tid till synlig glob (lokalt, ingen komprimering, programvaru-GL):** första ritning cirka 0,5 s, stabil glob cirka 2 s, 10,8 MB överfört, 235 resurser. Riktigt nät och riktig telefon är inte mätta. Konsol: 0 fel, 4 varningar (GPU-stall i programvaru-GL).
- **Tryck för åtta vanliga uppgifter på mobil (första besök):**

| Uppgift | Tryck | Klarad |
|---|---|---|
| 1 Hitta en händelse på en plats (Hastings) och nå källan | 9 (1 scroll, 1 skrivning) | ja |
| 2 Byta till året 1066 | 3 | ja |
| 3 Starta uppspelning | 1 (pausar själv efter cirka 1 s vid ett Visste du?-kort) | ja |
| 4 Tända ett lager (krig) | 4 via förval, 7 för enskilt lager (9 tills det syns) | ja |
| 5 Välja förval eller tema | 4 | ja |
| 6 Starta en tur | 3 (men "Mammuten och pyramiden" kräver 9 med 6 scrollar) | ja |
| 7 Byta språk till engelska | 2 | ja |
| 8 Om källorna / sök | 3 (Källor), 5 (sök "Rom") | ja |

Skärmbilder av slutlägena ligger i [fas0/bevis/](fas0/bevis/) (urval; alla 123 bilder ligger kvar i agenternas arbetsmapp och kan tas om).

## Siffror ur datafilerna

Lagertyper i `LAYERS`: 15. Lager i Lager-panelen: 23 rader (22 kartlager plus inställningen "Behåll mina lager"). Förval: 8. Teman: 22. Turer: 33 (21 med lektion). Provlägen: 25 namn i koden (4 på i dev utan parameter). Animationer: 126. 3D-figurformer: 483, händelser med figur: 545 av 4 366. Bildlager: 12 (619 skivor). Fun facts: 106. Religioner: 33. Rikesfiler: 735. Gränssnittsnycklar: 2 151 per språk, 5 språk.

## Det som mätarna och kodläsarna såg (SETT, inte bedömt)

Det här är underlag för fas 2, inte beslut. Allt är loggat med bevis i fas0/-filerna.

- **Många vägar till samma sak:** fyra sätt att välja vad man ser (22 lager, 8 förval, 22 teman, 33 turer). Förvalet "Visste du?" är det enda som slår på ett lager vid start; "Händelser" är av vid start trots att registret säger på.
- **Sök och lager ligger djupt.** Sök ligger tre nivåer ner (Meny > Visa > Sök). Enskilda lager ligger bakom "Fler val" och en hopfälld grupp och kräver scroll. Lagerrutan täcker globens nedre hälft och tidsreglaget på mobil.
- **Tyst hopp i tiden.** Sökresultatet och temat flyttar tiden (till 1066 respektive 7051 f.Kr.) och slår på lager utan att säga det.
- **Listor utan ordning.** Turlistan är över 30 turer i en lång lista (2 052 px mot 686 synliga); varje tur måste fällas ut före "Starta turen". Temalistan är 23 rader (1 487 px mot 359). Om källorna är en helskärmsdialog med lång statistik före källorna.
- **Uppspelningen stannar själv** vid Visste du?-kort, och kortet täcker nästan hela globen. Ikonen visar ▶ medan en andra knapp "Fortsätt" finns.
- **Språkknappen** är bara en jordglobsikon på mobil och kan förväxlas med Glob/Platt karta.
- **Sökrelevans:** sökning på "Rom" ger Rumänien och Tysk-romerska riket före staden Rom.
- **Hårdkodad svenska i kod** som visas på alla språk (kodläst, inte provat): skärmläsartext för händelsemedaljer (`js/layers/events.js:70-76`), "börjar/slutar" på resor (`js/layers/lines.js:321-323`), etiketter i krigsberättelsen (`js/controllers/story.js:33-54`). Alla 66 krig saknar egna kapitel.
- **Troligt dött CSS:** regeln `#speed-btn` (`css/style.css:6274`) träffar sannolikt inget element, eftersom knappen heter `#btn-speed`. Kodläst, ej provat.
- **Fel utan besked:** några lager loggar bara fel i konsolen om en fil inte går att hämta och visar inget för besökaren (Dagens gränser, Människans spridning, Banor). Kodläst.
- **Rad-mallar:** 614 skivor och 509 3D-figurer är mallrader (mått ur filerna, aldrig ritade ett och ett). Förslag att stickprova dem i fas 1 i stället för att rita alla.

## Mallrader och tunna områden

De tunnaste områdena enligt revisorn: **tid** (a3: 304 rader, 100 % utan körd bild, 99 % utan språkprov), **animation och grafik** (a7: 1 575 rader, hälften mallrader, ingen ritad i webbläsare) och **teman och turer** (a5: 424 rader, 116 härledda quizrader, ingen tur körd).

## Vad som inte provades

Riktig telefon och riktig fingersvepning, skärmtangentbord, riktigt nät och riktig GPU, andra språk än svenska och engelska, jordens läge, de flesta provlägen i körning, externa sidor (Wikipedia), Turnstile och `/api/feedback`.

## Nästa steg (fas 1)

Tortyrtest enligt planen: varje lager för sig, varje förval, tema och tur, allt på samtidigt, varje meny och undermeny i varje läge, och teman × språk × skärm, med skärmbild per fynd. Där fylls de tunna rutorna i, och luckorna ovan läggs till som rader.
