# Samtidigt i förhistorien: hur ofta är läget tomt? (#3054, del av #1961)

Datum: 2026-12-09. Mätning och rapport, ingen kod i appen ändrad, ingen ny data. Beslutet är DasKrokodils.

## Kort svar

- **Tomt: aldrig.** Med dagens data och dagens fönsterregler har listan Samtidigt träffar vid alla 161 lägen som reglaget "Före 3000 f.Kr." kan stå på (91 lägen före 10 000 f.Kr., 70 därefter). Minst 8 träffar före 10 000 f.Kr. och minst 25 därefter, och minst 3 händelser pågår alltid just det året. Texten för tomt läge (`panel.emptyPrehistory`) nås alltså inte i förhistorien med alla kategorier på. Det stämmer med mätningen i beslutet [2026-11-19-tva-reglage-1958.md](../beslut/2026-11-19-tva-reglage-1958.md) (160 lägen, aldrig tomt), nu med dagens data.
- **Minsta fönstret är inte det som hindrar tomt läge.** Utan golvet (bara reglagets 1,2 % åt varje håll) är listan inte heller tom vid något läge.
- **Men många träffar är långa bakgrundsspann** (till exempel neandertalarna, 63 000 år, och denisovanerna). Räknar man bara korta händelser (högst 1000 år mellan start och slut) är listan tom vid 2 lägen med dagens fönster (98 000–100 000 f.Kr.) och vid 29 av 91 lägen före 10 000 f.Kr. utan golvet. Golvet gör alltså listan användbar, inte bara icke-tom.
- **Lika breda reglage ger en skev bild i ögonen men inte i texterna** (fråga 2 nedan). Det går inte att mäta här om besökare ändå missförstår; det kräver ett test med människor.
- **Rekommendation:** ingen zoom i reglaget nu, ingen ändring av fönstret eller texten för tomt läge, inget översiktsband nu (motivering sist).

## Metod

Skriptet [`tools/samtidigt_tomt.mjs`](../../tools/samtidigt_tomt.mjs) (`node tools/samtidigt_tomt.mjs`, `--json` för alla rader) importerar koden sidan använder i stället för att räkna om den:

- **Fönstret:** `windowEdges()` i `js/timeline.js` med reglaget `PREHISTORY_SCALE` (`js/time-scale.js`) och andelen 1,2 % som `Timeline.windowSpan()` använder utanför Fokus. Minsta fönstret är 10 000 år åt varje håll före 10 000 f.Kr. och avtar mot 10 000 f.Kr. (`windowMin`).
- **Händelserna:** `data/genererat/handelser.json` (det sidan laddar), bara synliga granskningsnivåer (`source-checked`, `two-sources`) och för krigsdelar bara `top`: 2 457 händelser, varav 2 293 korta (högst 1000 år).
- **Träffregeln:** avskriven ur `EventsLayer.update()` i `js/layers/events.js` (den hör ihop med three.js och kan inte importeras i Node): en händelse räknas om den pågår året, är ett gammalt öppet spann (`isLongRunning`) eller ligger högst fönstrets längd bort (före året mäts mot "före", efter året mot "efter"). Det är samma urval som `visible.length` i `js/ui/panel.js`, som avgör om listan är tom. Alla kategorier är på, ingen tagg, inget tema. Ändras regeln i `events.js` måste skriptet ändras med.
- **Vilka år:** de år reglaget kan stå på: var 1000:e år före 10 000 f.Kr. (−99 999 … −9 999) och var 100:e år därefter, sist 3001 f.Kr. (−3000), som `roundToStep()` i `js/model.js`. Före 10 000 f.Kr. blir det alltså ett läge per 1000 år; därefter tio.
- **Varianter:** **A** dagens regler. **B** som A men utan minsta fönster. **C** (kolumnen "Inget pågår") som A men utan "nära i tid": år då inget pågår och listan bara har nära händelser. **D** som A men bara korta händelser. **E** som B men bara korta händelser.

## Resultat per 1000 år

Kolumnerna "Tomt" visar antal lägen i raden där listan hade noll träffar. "Punkter" är antalet lägen reglaget kan stå på i raden. Blocket "9 000–10 000" är 10 000 f.Kr. … 9 100 f.Kr., och "3 000–4 000" slutar vid 3001 f.Kr.

| 1000 år (f.Kr.) | Punkter | Fönster före / efter (år) | Tomt A | Tomt B | Inget pågår (A) | Tomt D | Tomt E | Träffar A, min–median–max | Träffar D, min–median–max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 99 000–100 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 1 | 1 | 8–8–8 | 0–0–0 |
| 98 000–99 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 1 | 1 | 9–9–9 | 0–0–0 |
| 97 000–98 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 12–12–12 | 3–3–3 |
| 96 000–97 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 12–12–12 | 3–3–3 |
| 95 000–96 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 12–12–12 | 3–3–3 |
| 94 000–95 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 11–11–11 | 3–3–3 |
| 93 000–94 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 11–11–11 | 3–3–3 |
| 92 000–93 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 11–11–11 | 3–3–3 |
| 91 000–92 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 11–11–11 | 3–3–3 |
| 90 000–91 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 11–11–11 | 3–3–3 |
| 89 000–90 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 11–11–11 | 3–3–3 |
| 88 000–89 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 11–11–11 | 3–3–3 |
| 87 000–88 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 11–11–11 | 3–3–3 |
| 86 000–87 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 11–11–11 | 3–3–3 |
| 85 000–86 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 12–12–12 | 4–4–4 |
| 84 000–85 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 13–13–13 | 4–4–4 |
| 83 000–84 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 13–13–13 | 4–4–4 |
| 82 000–83 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 14–14–14 | 4–4–4 |
| 81 000–82 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 5–5–5 |
| 80 000–81 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 5–5–5 |
| 79 000–80 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 5–5–5 |
| 78 000–79 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 5–5–5 |
| 77 000–78 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 14–14–14 | 4–4–4 |
| 76 000–77 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 11–11–11 | 2–2–2 |
| 75 000–76 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 11–11–11 | 2–2–2 |
| 74 000–75 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 12–12–12 | 3–3–3 |
| 73 000–74 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 12–12–12 | 3–3–3 |
| 72 000–73 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 12–12–12 | 3–3–3 |
| 71 000–72 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 14–14–14 | 3–3–3 |
| 70 000–71 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 14–14–14 | 3–3–3 |
| 69 000–70 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 14–14–14 | 3–3–3 |
| 68 000–69 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 14–14–14 | 3–3–3 |
| 67 000–68 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 4–4–4 |
| 66 000–67 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 15–15–15 | 4–4–4 |
| 65 000–66 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 14–14–14 | 4–4–4 |
| 64 000–65 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 13–13–13 | 3–3–3 |
| 63 000–64 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 13–13–13 | 3–3–3 |
| 62 000–63 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 14–14–14 | 3–3–3 |
| 61 000–62 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 3–3–3 |
| 60 000–61 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 15–15–15 | 2–2–2 |
| 59 000–60 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 16–16–16 | 3–3–3 |
| 58 000–59 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 16–16–16 | 4–4–4 |
| 57 000–58 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 18–18–18 | 4–4–4 |
| 56 000–57 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 17–17–17 | 4–4–4 |
| 55 000–56 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 19–19–19 | 4–4–4 |
| 54 000–55 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 19–19–19 | 4–4–4 |
| 53 000–54 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 19–19–19 | 3–3–3 |
| 52 000–53 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 19–19–19 | 3–3–3 |
| 51 000–52 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 19–19–19 | 3–3–3 |
| 50 000–51 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 20–20–20 | 4–4–4 |
| 49 000–50 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 22–22–22 | 6–6–6 |
| 48 000–49 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 23–23–23 | 6–6–6 |
| 47 000–48 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 24–24–24 | 8–8–8 |
| 46 000–47 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 25–25–25 | 10–10–10 |
| 45 000–46 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 26–26–26 | 10–10–10 |
| 44 000–45 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 28–28–28 | 10–10–10 |
| 43 000–44 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 31–31–31 | 11–11–11 |
| 42 000–43 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 32–32–32 | 12–12–12 |
| 41 000–42 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 32–32–32 | 12–12–12 |
| 40 000–41 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 33–33–33 | 12–12–12 |
| 39 000–40 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 30–30–30 | 11–11–11 |
| 38 000–39 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 29–29–29 | 10–10–10 |
| 37 000–38 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 33–33–33 | 14–14–14 |
| 36 000–37 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 35–35–35 | 15–15–15 |
| 35 000–36 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 37–37–37 | 16–16–16 |
| 34 000–35 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 37–37–37 | 16–16–16 |
| 33 000–34 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 36–36–36 | 16–16–16 |
| 32 000–33 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 37–37–37 | 17–17–17 |
| 31 000–32 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 38–38–38 | 17–17–17 |
| 30 000–31 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 1 | 41–41–41 | 18–18–18 |
| 29 000–30 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 39–39–39 | 16–16–16 |
| 28 000–29 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 38–38–38 | 15–15–15 |
| 27 000–28 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 40–40–40 | 17–17–17 |
| 26 000–27 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 34–34–34 | 12–12–12 |
| 25 000–26 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 36–36–36 | 12–12–12 |
| 24 000–25 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 38–38–38 | 13–13–13 |
| 23 000–24 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 38–38–38 | 13–13–13 |
| 22 000–23 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 39–39–39 | 13–13–13 |
| 21 000–22 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 42–42–42 | 16–16–16 |
| 20 000–21 000 | 1 | 10 000 / 10 000 | 0 | 0 | 0 | 0 | 0 | 51–51–51 | 20–20–20 |
| 19 000–20 000 | 1 | 9 999 / 9 999 | 0 | 0 | 0 | 0 | 0 | 55–55–55 | 22–22–22 |
| 18 000–19 000 | 1 | 8 999 / 8 999 | 0 | 0 | 0 | 0 | 0 | 50–50–50 | 19–19–19 |
| 17 000–18 000 | 1 | 7 999 / 7 999 | 0 | 0 | 0 | 0 | 0 | 46–46–46 | 16–16–16 |
| 16 000–17 000 | 1 | 6 999 / 6 999 | 0 | 0 | 0 | 0 | 0 | 46–46–46 | 16–16–16 |
| 15 000–16 000 | 1 | 5 999 / 5 999 | 0 | 0 | 0 | 0 | 0 | 45–45–45 | 15–15–15 |
| 14 000–15 000 | 1 | 4 999 / 4 999 | 0 | 0 | 0 | 0 | 0 | 43–43–43 | 14–14–14 |
| 13 000–14 000 | 1 | 3 999 / 3 999 | 0 | 0 | 0 | 0 | 0 | 41–41–41 | 14–14–14 |
| 12 000–13 000 | 1 | 2 999 / 2 999 | 0 | 0 | 0 | 0 | 0 | 37–37–37 | 12–12–12 |
| 11 000–12 000 | 1 | 2 160 / 2 012 | 0 | 0 | 0 | 0 | 0 | 42–42–42 | 15–15–15 |
| 10 000–11 000 | 1 | 2 160 / 1 089 | 0 | 0 | 0 | 0 | 0 | 41–41–41 | 14–14–14 |
| 9 000–10 000 | 10 | 2 148 / 168 | 0 | 0 | 0 | 0 | 0 | 25–27.5–35 | 4–6–11 |
| 8 000–9 000 | 10 | 168 / 168 | 0 | 0 | 0 | 0 | 0 | 25–28.5–38 | 2–5.5–12 |
| 7 000–8 000 | 10 | 168 / 168 | 0 | 0 | 0 | 0 | 0 | 27–36–43 | 4–9.5–16 |
| 6 000–7 000 | 10 | 168 / 168 | 0 | 0 | 0 | 0 | 0 | 40–45–48 | 12–15–19 |
| 5 000–6 000 | 10 | 168 / 168 | 0 | 0 | 0 | 0 | 0 | 43–49.5–53 | 11–13–16 |
| 4 000–5 000 | 10 | 168 / 168 | 0 | 0 | 0 | 0 | 0 | 49–54.5–59 | 16–18.5–21 |
| 3 000–4 000 | 11 | 168 / 168 | 0 | 0 | 0 | 0 | 0 | 52–72–78 | 18–38–41 |


Sammanlagt (161 lägen): tomt A 0, B 0, C 0 (minst 3 händelser pågår alltid), **D 2** (båda före 10 000 f.Kr.), **E 29** (alla före 10 000 f.Kr.). Före 10 000 f.Kr. (91 lägen) är träffarna A: 8–55, median 19; D: 0–22, median 4; E: median 1. Efter 10 000 f.Kr. (70 lägen) är A och B lika (fönstret är då reglagets egna 168 år): 25–78, median 45; D och E: 2–41, median 13.

## Fråga 2: ger lika breda reglage en felaktig tidsbild?

Skalan per del, och hur stor del av reglaget fönstret tar upp (siffror ur koden, `yearsPerTenth()` och `yearToPos()` i `js/timeline.js`):

| Reglage | Del | År i delen | Andel av bredden | År per procent av bredden | En tiondel av reglaget ≈ (år) |
|---|---|---:|---:|---:|---:|
| human-pre | -99 999 … -10 000 | 89 999 | 50 % | 1 800 | 18 000 |
| human-pre | -10 000 … -3 000 | 7 000 | 50 % | 140 | 1 400 |
| human-history | -2 999 … -500 | 2 499 | 20 % | 125 | 1 200 |
| human-history | -500 … 1 000 | 1 500 | 19 % | 79 | 790 |
| human-history | 1 000 … 1 500 | 500 | 12 % | 42 | 420 |
| human-history | 1 500 … 1 800 | 300 | 13 % | 23 | 230 |
| human-history | 1 800 … 1 950 | 150 | 21 % | 7 | 71 |
| human-history | 1 950 … 2 026 | 76 | 15 % | 5 | 51 |

Fönstret som andel av reglaget (i reglagets läge, båda sidor ihop):

| År | Reglage | Fönster före / efter (år) | Fönstrets bredd som andel av reglaget |
|---:|---|---:|---:|
| -99 999 | human-pre | 10 000 / 10 000 | 5.6 % |
| -60 000 | human-pre | 10 000 / 10 000 | 11.1 % |
| -20 000 | human-pre | 10 000 / 10 000 | 11.1 % |
| -9 999 | human-pre | 2 148 / 168 | 2.4 % |
| -5 000 | human-pre | 168 / 168 | 2.4 % |
| -3 000 | human-pre | 168 / 168 | 1.2 % |
| -2 999 | human-history | 150 / 150 | 1.2 % |
| 1 | human-history | 95 / 95 | 2.4 % |
| 1 500 | human-history | 50 / 28 | 2.4 % |
| 1 900 | human-history | 9 / 9 | 2.4 % |
| 1 950 | human-history | 9 / 6 | 2.4 % |
| 2 000 | human-history | 6 / 6 | 2.4 % |


**Ja i ögonen, delvis rättat i texterna.**

- Reglagen är lika breda: "Före 3000 f.Kr." rymmer 96 999 år, "3000 f.Kr.–i dag" rymmer 5 025 år, alltså 19 gånger så mycket tid på samma bredd. Inom det första reglaget tar åren före 10 000 f.Kr. (89 999 år) halva bredden och 10 000–3000 f.Kr. (7 000 år) den andra halvan: 12,9 gånger tätare till höger. Mellan äldsta och yngsta delen i hela skalan skiljer det 360 gånger (1 800 år per procent av bredden mot 5).
- Skalan är inte linjär heller i det historiska reglaget: bredden följer cirka 70 % antalet händelser och 30 % antalet år (kommentaren i `js/time-scale.js`, #3031).
- Det som finns i koden för att rätta bilden: reglagets namn, skalraden "Före 3000 f.Kr.: en tiondel ≈ 18 000 år" (`scale.hereIn`, visas när man flyttar och står kvar cirka 5 sekunder), skarvar och årtal på skalan samt radens "±N år" som talar om hur långt fönstret är. Det är text och märken; inget visar skillnaden i längd som en bild. Om det räcker för en elev eller en lärare går inte att avgöra med en mätning.
- **Fönstret är bredare på reglaget i förhistorien.** Före 10 000 f.Kr. är minsta fönstret ±10 000 år, vilket är 11,1 % av reglagets bredd vid 60 000 och 20 000 f.Kr., mot 2,4 % annars (1,2 % åt varje håll), alltså cirka 4,6 gånger så brett. Det är ett avsiktligt val (beslut 2026-11-19), men det betyder att "nära i tid" där är ±10 000 år, och raden "±10 000 år" är det som säger det.

## Begränsningar

- Mätningen är körd i Node mot koden och datan, inte i webbläsaren. Träffregeln är avskriven ur `events.js` och inte testad mot sidan.
- Alla kategorier är på. Ett kategorifilter eller en tagg kan göra listan tom; det är en annan orsak (`panel.filtersOff`, `panel.filtersSome`).
- Vyn Översikt (urval, #1139) och marker-taket (`tools/markortak.mjs`) är inte mätta här.
- Antalet träffar säger inget om kvaliteten: en lista med bara långa bakgrundsspann (se D och E) räknas som icke-tom men kan kännas tunn.
- **Sidofynd:** 17 händelser slutar före 110 000 f.Kr. (till exempel Ardi, Lucy och Selam, men också Jebel Irhoud, Herto och Misliya) och ligger för långt före reglagets första läge (−99 999) för att nås via Samtidigt-fönstret på reglaget; Homo erectus i Ngandong (slut 106 000 f.Kr.) nås bara som "nära" vid de första lägena. Om de ska nås på annat sätt (sökning, tema) är inte kontrollerat. Listan: `node tools/samtidigt_tomt.mjs --json` (fältet `summary.beforeScale`).

## Rekommendation till DasKrokodil

1. **Zoom i reglaget (#1091): bygg inte nu.** Mätningen ger ingen grund: läget är inte tomt, så ingen behöver zooma för att hitta något. Om fingret inte träffar enskilda år i förhistorien är en annan fråga som mätningen inte besvarar (före 10 000 f.Kr. är steget 1000 år och en tiondel av reglaget 18 000 år).
2. **Fönstret och texten för tomt läge: behåll som de är.** Golvet på 10 000 år är inte nödvändigt för att listan ska vara icke-tom, men det är det som gör att listan oftast har något annat än bakgrundsspann (D mot E: 2 mot 29 tunna lägen). Texten för tomt läge (`panel.emptyPrehistory`) behövs bara när ett filter ger tomt, och behöver inte ändras.
3. **Översiktsband: vänta.** Skillnaden i skala finns (19 gånger mellan reglagen, 360 gånger mellan äldsta och yngsta delen), men mätningen kan inte visa att den förvirrar. Ett band är ett eget bygge (se förstudien [2026-11-18-tidsreglaget-forstudie-1878.md](2026-11-18-tidsreglaget-forstudie-1878.md)). Följ i stället besökarnas och lärares förslag (feedback) och ta beslutet om ett band om någon säger att reglaget ser fel ut.
4. **Det enda som kan behöva göras:** besluta om de 17 händelserna före reglagets början (sidofyndet). Det är en fråga till DasKrokodil, inget issue har skapats.

## Så kör du om mätningen

```bash
node tools/samtidigt_tomt.mjs
```
