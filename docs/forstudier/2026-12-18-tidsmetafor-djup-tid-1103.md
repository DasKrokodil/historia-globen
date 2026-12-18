# Tidsmetafor för djup tid i åk 4–6 (förslag, #1103, del av #1098)

**Datum:** 2026-12-18 · **Av:** UX/UI-expert (Claude Code) · **Status:** förslag, väntar på DasKrokodils ja. **Inget byggs och ingen kod eller data ändras.** Antaganden är märkta *antagande*. Mål: M3 (skolan, huvudmålet), M1 (förstå på under en minut), M5 (mobil, tangentbord, lugn rörelse), M7 (språk), M2 (inga siffror utan grund: allt räknas ur tidslinjens år).

## 1. Problemet
"Hur lång är 100 000 år?" är en siffra som en 10-åring inte kan se, och på reglaget "Före 3000 f.Kr." syns inte att nästan hela tidslinjen ligger bakom den lilla delen "3000 f.Kr.–i dag".

## Vad som redan finns (läst 2026-12-18)
- Två reglage ur året (`js/time-scale.js`): före 3000 f.Kr. (-99999 till -3000) och 3000 f.Kr.–i dag (-2999 till 2026). Växlaren `#scale-switch` (`js/ui/level-switch.js`, #1959) är byggd; på 400 px är raden full (knapparna är 44 px höga, med "Äldre fynd" tre i rad). Raden döljs i tur, lektion och Fokus.
- Reglagets skärmläsartext säger redan "50 000 f.Kr., för cirka 52 000 år sedan" (`valueText`), och faktarutan visar "≈ 42 000 år sedan" för djup tid (`js/ui/panel.js`). Ingen jämförelse eller bild finns.
- **Lektionsläget** låser året till lektionens intervall (`lesson.lock.years`) med egen Fokus-skala, så djup tid syns aldrig där i dag. Den enda lektionen för åk 4–6 i `data/turer/` är vikingatiden (793–1068); inget finns före 3000 f.Kr. Därför behöver lektionsläget ingen ny yta nu, bara beredskap (utskrift och lärarpanel, se nedan). **Utskriftsbladen** (`js/ui/print-sheet.js`) är svart på vitt, A4, utan färgberoende.
- Tidslinjens spann: 2026 − (−99999) = **102 025 år**. Före 3000 f.Kr.: −3000 − (−99999) = 96 999 år (95,1 %). 3000 f.Kr.–i dag: 2026 − (−2999) = 5 025 år (4,9 %, "en tjugondel"). Talen räknas i bygget ur `MIN_YEAR` och `MAX_YEAR`, aldrig hårdkodade (i dag 2026; nästa år blir spannet 102 026).
- **Viktigt för alla alternativ:** -99999 är tidslinjens kant, inte "när det började". Elva händelser i `data/` börjar före kanten (knappen Äldre fynd). Texten får aldrig säga att något började där.

## 2. Alternativen
Alla tal är räknade ur tidslinjens egna år. Ingen fakta om förhistorien används.

| | A. Klockan: ett dygn | B. Kalenderåret | C. Metern: 1 mm = 100 år | D. Bara en kort rad i växlaren |
|---|---|---|---|---|
| Idé | Allt = 24 h, 100 000 f.Kr. = 00.00, i dag = 24.00 | Allt = 365 dagar | Allt ≈ 1 m, 1 mm = 100 år, 1 cm = 1 000 år | "Det här reglaget är en tjugondel av all tid" |
| Räkning | 102 025 / 24 = 4 251 år per timme; 102 025 / 86 400 = 1,18 år per sekund | 102 025 / 365 = 280 år per dag (279,5) | 102 025 / 100 = 1 020 mm = 102 cm | 5 025 / 102 025 = 0,049 |
| 3000 f.Kr.–i dag | 5 025 / 4 251 = 1,18 h, drygt en timme (1 h 11 min) | 5 025 / 279,5 = 18 dagar (från 14 dec) | 5 025 / 100 = 50 mm, **5 cm** | en tjugondel |
| Kilskriften (-3299, "cirka") | 22.45 (5 325 år sedan, 1,25 h före 24.00) | cirka 19 dagar före årsskiftet | cirka 97 cm från början, 5 cm från i dag | – |
| Ett liv på 80 år | 68 sekunder | 7 timmar | 0,8 mm | – |
| "Sista sekunden"? | **Nej, bara delvis:** en sekund är 1,18 år, så sista sekunden är i år, inte "vår tid". Skriv "i år är en sekund", inte "vår tid är en sekund". | Sista dagen är 280 år | Sista millimetern är 100 år | – |
| Kan eleven räkna själv? | Svårt (4 251 år/h) | Svårt (280 år/dag) | **Ja:** dela med 100 | Ja |
| Fysisk, mätbar i klassrummet? | Nej | Nej | **Ja** (måttband, pappersremsa, linjal) | Nej |
| Risk | Klockan är bekant men talen är inte runda; eleven tror dygnet är en riktig händelse | Åk 4–6 kopplar "december" till jul och år 1 till julafton: fel koppling | Eleven tror att 102 cm är "hur länge människor funnits" (se ovan); falsk exakthet om talet visas utan "cirka" | Siffran blir en ny siffra utan bild; hjälper inte den som inte kan bråk |

### Var varje alternativ kan visas (gäller A–C; D i sista raden)
| Yta | Förslag | 400 px | Tillgänglighet |
|---|---|---|---|
| Reglaget/växlaren | **Inget permanent.** Raden är full; en ny rad kostar cirka 38 px och krockar med Visste du?-kortet (se #1878). Vid byte av reglage visas en rad i skalradens plats (`timeline-scale-note`, 12 px mono, 14 px hög, bara en stund): "3000 f.Kr.–i dag är de sista 5 cm av metern." | 51 tecken ryms; kortare text om den inte ryms | Samma text i `screen-reader-status` (kvarstår, till skillnad från den tidsbegränsade raden). Lägg inte metern i reglagets `valueText`: det blir tjat |
| Faktarutan (djup tid) | En rad i den hopfällda raden "Källor och osäkerhet" (#1789), inte i datumraden: "På en tidslinje på en meter ligger den här händelsen cirka 97 cm från början och cirka 5 cm från i dag." Hör till det som inte ska synas först (fråga 2 i UX-genomgången) | Brödtext, minst 12 px, ingen ny bredd | Vanlig text, läses i ordning; "cirka" alltid med |
| Hjälp s5 och För lärare | Kortet "Hur lång är tiden?" med stapeln (nedan) och rutan "Gör en egen": måttband 1 m 2 cm | Stapeln 368 px bred (1 px ≈ 277 år); sista delen 18 px, **inte tryckbar** (inga 44 px-krav; etiketten bär budskapet); öppnarknappen 44 px | Stapeln `aria-hidden`, samma innehåll som text; ingen rörelse |
| Lektionsläget | **Ingen ändring i bandet.** Är lektionens år före -2999 visas inget extra, eftersom Fokus-skalan redan är lektionens egen. | – | – |
| Utskriftsbladen | Lärarbladet får rutan "Tidsbild" **bara** när lektionens steg eller `lock.years` når före -2999 (utläses ur turen, inget nytt fält). Elevbladet: en mätfråga ("Hur många mm är …?") med svar i svarsbladet (#1316). Skalan på papper: 1 mm = 1 000 år (102 mm), så att den ryms; ett liv syns inte, och det är poängen | A4 stående, svart på vitt, text och linje, ingen färg | Rubrik nivå 2, linjen dekoration (`aria-hidden`), raderna står som text |

Färg: stapeln använder befintliga variabler (`--control-line` mot `--night-2` för första delen, kommenterad ≥ 3:1 i `css/style.css`; `--brass` för sista delen; `--parchment` för text). Ingen ny färg. Färg är aldrig enda signalen: "0 cm", "97 cm" och "102 cm" står som text under stapeln.

Skiss (400 px, mått i cm; sista delen är 18 px):
```
 0 cm                                           97 cm   102 cm
 |============================================ ||##|
 100 000 f.Kr. (vår tidslinjes kant)          3000 f.Kr.  i dag
                                                  ^-- 5 cm: allt sedan 3000 f.Kr.
```

## 3. Rekommendation
**C (metern) som bild, D som bärare på reglaget, och inget på lektionsbandet.** Konkret: (1) kortet "Hur lång är tiden?" i Hjälp och För lärare, (2) en rad vid byte av reglage, (3) en rad i faktarutans hopfällda del för djup tid, (4) "Tidsbild" på lärar- och elevbladet bara när en lektion når före 3000 f.Kr.

**Varför:** metern är den enda bilden eleven kan räkna med själv (dela med 100) och mäta i klassrummet, den fungerar på skärm, papper och golv i samma skala, och den kan placera en enskild händelse ("97 cm från början"). Klockan och kalendern ger bättre drama men talen är inte runda och bilden finns bara i huvudet. "Sista sekunden" i ordagrann mening stämmer inte för 102 025 år (en sekund är 1,18 år); den bilden hör hemma i Jordens historia (version 8), där skalan är miljarder år. **Klockan (A) sparas som reserv** om lärartestet visar att metern är för abstrakt. Kalendern (B) avråds.

**Kräver DasKrokodils ja:** (a) att rekommendationen ovan gäller; (b) att lektionsbandet lämnas orört; (c) om en rådgivande barnpedagog behövs (fråga 3 i issuet): förslag nej, lärargranskning (#1109) plus testet i avsnitt 4 räcker. Bygg efter ja som 2–3 små pull requests: kort och texter (fem språk), faktarutans rad, utskriftsrutan.

## 4. Hur det testas (förslag, inget utfört)
- **Före bygget, på papper:** en remsa 1 m 2 cm (måttband eller hopklistrade A4) med de tre markeringarna. 3–4 lärare i åk 4–6 och två små grupper elever (4–6 i varje, i par), 20 minuter, anonymt, samtycke via läraren (*antagande*; inga namn, inga inspelningar, inget skickas till externa tjänster).
- **Uppgifter:** (1) "Visa var kilskriften ligger." (2) "Hur stor del av remsan är tiden sedan 3000 f.Kr.?" (3) "Är metern 'när människor började'?" (rätt svar: nej). (4) Eleven får en egen händelse ur data och placerar den.
- **Mått:** hur många klarar 1 och 2 utan hjälp, vilka ord de använder om "cirka", och om någon tror att kanten är början. Sätt gränsen i förväg: minst 3 av 4 lärare säger att de skulle använda det, och minst hälften av eleverna klarar uppgift 1 och 2.
- **Förprov med persona-agenter** på en byggd kopia: `node tools/anvandartest/forbered.mjs --persona <kort> --run <mapp> --site <byggd kopia>` (personakort i `docs/ux-review/personer/`). De ersätter inte barn; de hittar bara avklippt text, täckta knappar och fel ordning. Kör också `stangmatning.mjs` om kortet blir en öppen yta.
- **Efter bygget:** mät 400 px utan horisontell scroll, text minst 12 px, öppnarknapp minst 44 px, Escape stänger kortet och fokus går tillbaka till knappen.

## 5. Texterna (sv; du-form för eleverna, opersonligt där alla läser)
Kort "Hur lång är tiden?" (åk 4–6, du-form):
> Tänk dig en tidslinje som är ungefär en meter lång. 1 millimeter är 100 år och 1 centimeter är 1 000 år.
> Hela den här tidslinjen är 102 025 år. Det är 102 025 delat med 100, alltså 1 020 millimeter, 102 centimeter.
> Allt sedan 3000 f.Kr. är 5 025 år. Det är bara 5 centimeter, de sista på linjen.
> Ett människoliv på 80 år är mindre än 1 millimeter.
> Linjen börjar inte där allt började. Det finns äldre fynd, och du hittar dem under Äldre fynd.
> Prova själv: ta ett måttband och mät 5 cm från änden. Så lång är tiden sedan 3000 f.Kr.

Rad vid reglagebyte (opersonlig): "3000 f.Kr.–i dag är de sista 5 cm av metern." / "Före 3000 f.Kr. är de första 97 cm." (96 999 / 100 = 970 mm.)
Faktaruta (opersonlig, "cirka" alltid med; avrundas till hel cm): "På en tidslinje på en meter ligger händelsen cirka {cm} cm från början och cirka {rest} cm från i dag." Exempel kilskriften: (-3299 + 99999) / 100 = 967 mm, cirka 97 cm; 1 020 − 967 = 53 mm, cirka 5 cm.
Elevblad, mätfråga: "Hur många millimeter på remsan är 3 000 år? Räkna: 3 000 delat med 100." (svar 30; i bygget ur samma funktion som svarsbladet).
Övriga språk: i `data/ui/` med du-form (`du`, `you`, `tu`) i elevtexter enligt beslutet 2026-11-08, men `Sie`, `usted` och `vous` i den opersonliga faktarutan. Ordet "meter" och "millimeter" ändras inte av översättningen; talformat per språk (`102 025` mot `102,025`) måste prövas.

## 6. Öppna frågor
Gränsen "cirka 100 år per mm" gäller dagens spann; texten ska räknas ur `MAX_YEAR − MIN_YEAR` så att "1 020 mm" blir rätt också 2027. Förutsätter att lärarpanelen (`js/ui/teacher.js`) är rätt plats för kortet (*antagande*, filen är inte läst i detalj); #1107 (elevens väg till förhistorien) och #1109 (lärargranskning) ska se texten innan den byggs.
