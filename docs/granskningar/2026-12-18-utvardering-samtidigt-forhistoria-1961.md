# Utvärdering: Samtidigt i förhistorien och zoom i reglaget (#1961)

Datum: 2026-12-18. Rapport, inget byggs, ingen data ändras. Underlag: förstudien [2026-11-18-tidsreglaget-forstudie-1878.md](2026-11-18-tidsreglaget-forstudie-1878.md), mätningen [2026-12-09-samtidigt-tomt-forhistoria-3054.md](2026-12-09-samtidigt-tomt-forhistoria-3054.md) (fråga 1 och 3, körd mot dagens kod och data) och en ny mätning av trängseln för fråga 2 (nedan). Beslutet är DasKrokodils.

## Kort svar

| Fråga i #1961 | Svar |
|---|---|
| 1. Hur ofta är Samtidigt tomt i förhistorien? | **Aldrig** med alla kategorier på: 0 av 161 lägen (mätt i #3054, `node tools/samtidigt_tomt.mjs`). Minst 8 träffar före 10 000 f.Kr., minst 25 därefter. Bara korta händelser (högst 1000 år) ger tomt läge vid 2 lägen (98 000–100 000 f.Kr.). |
| 2. Är trängseln 1950–2000 fortfarande ett problem? | **Mindre än när frågan ställdes, men mätningen kan inte avgöra det ensam.** Reglagets bredd följer sedan #3031 antalet händelser, så 1950– har fått 15 % och 1800–1950 21 % av bredden (tidigare 25 % för hela 1800–). Per pixel är det fortfarande det tätaste partiet (se tabellen). Att fingret träffar rätt år på mobil kräver att någon provar. |
| 3. Ger lika breda reglage en felaktig tidsbild? | **Ja i ögonen, delvis rättat i texterna** (19 gånger mer tid i det första reglaget). Mätningen kan inte visa att besökare missförstår det. |

## Fråga 2: trängseln i modern tid, mätt

Reglagets bredd är 368 px på mobil (400 px) och 1248 px på dator (1280 px), som i förstudien. Delarnas andel av bredden står i `js/time-scale.js` (`historySegments`); händelserna är de synliga i `data/genererat/handelser.json` (`source-checked` eller `two-sources`, krigsdelar bara `top`), räknade på startår: 2 793 händelser. Första raden i varje intervall ingår, sista (utom 2026) gör det inte.

| Del | Andel av bredden | Händelser (start) | År per px, mobil | Händelser per px, mobil | År per px, dator | Händelser per px, dator |
|---|---:|---:|---:|---:|---:|---:|
| 3000–500 f.Kr. | 20 % | 173 | 34 | 2,4 | 10 | 0,7 |
| 500 f.Kr.–1000 | 19 % | 356 | 21 | 5,1 | 6,3 | 1,5 |
| 1000–1500 | 12 % | 333 | 11 | 7,5 | 3,3 | 2,2 |
| 1500–1800 | 13 % | 356 | 6,3 | 7,4 | 1,9 | 2,2 |
| 1800–1950 | 21 % | 706 | 1,9 | 9,1 | 0,57 | 2,7 |
| 1950–2026 | 15 % | 505 | 1,4 | 9,2 | 0,41 | 2,7 |

- **Mot förstudien (2026-11-18):** då var tätheten per px 5,9 på mobil för hela 1800– och ett steg om ett år var 0,4 px. Nu är 1950–2026 0,73 px per år på mobil (55 px för 76 år) och 1,6 px per år på dator, så tio år är 7 px på mobil. 1800–1950 har 0,5 px per år.
- **Tätast är fortfarande 1800 och framåt** (9 händelser per px på mobil), men skillnaden mot 1000–1800 (cirka 7,5) är liten: bredden följer antalet händelser, så tätheten per px är nästan jämn från 1000 och framåt.
- **Det mätningen inte kan säga:** om en tumme (cirka 44 px) som täcker cirka 60 år i 1950–2026 på mobil är för grov. Steg-knapparna (+1, +10, +100) och Fokus och tidsintervall finns kvar för att träffa ett exakt år; zoom (#1091) löser det bara om besökare faktiskt missar.

## Beslut som följer

1. **Zoom i reglaget (#1091): bygg inte nu.** Fråga 1 visar att ingen behöver zooma för att hitta något i förhistorien, och trängseln i modern tid är mildrad av #3031. Ta upp igen om en besökare eller lärare säger att de inte träffar året på mobil (feedbackflödet), eller om DasKrokodil vid en egen titt på 1950–2000 i mobil tycker att det är för trångt.
2. **Fönstret och texten för tomt läge: behåll.** Samma slutsats som i #3054: golvet på ±10 000 år före 10 000 f.Kr. gör att listan oftast har något annat än bakgrundsspann (tomt D: 2 lägen mot 29 utan golvet).
3. **Översiktsband: vänta.** Skillnaden i skala är verklig men mätningen kan inte visa att den förvirrar. Ett band är ett eget bygge; ta beslutet när någon säger att reglaget ser fel ut, eller i ett test med personer (`tools/anvandartest/forbered.mjs`, ett av uppgiftsförslagen kan vara "hur lång tid mellan de två reglagens ändar?").

## Kvar för DasKrokodil

- Titta själv på 1950–2000 i mobil (400 px). Det är den enda delen av fråga 2 som en mätning inte kan svara på.
- De 17 händelser som slutar före reglagets första läge (sidofyndet i #3054) har ingen väg in via Samtidigt-fönstret. Inget issue har skapats; ta upp det i #1877 (människoarterna) om de ska nås.

## Så kör du om

```bash
node tools/samtidigt_tomt.mjs
```

Trängseln: andelarna per del står i `js/time-scale.js` och händelserna i `data/genererat/handelser.json`; räkningen ovan är gjord med ett kort skript som inte checkas in.
