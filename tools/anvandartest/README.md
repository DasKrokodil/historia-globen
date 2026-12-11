# Användartest med persona-agenter (#3394)

Verktyg för förstudien [docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md](../../docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md). Inga nya beroenden: Playwright finns redan (tests/webblasare.mjs). Allt körs i Chromium med enhetsprofiler, det är **inte** riktig Safari eller Firefox.

| Fil | Vad |
|---|---|
| `enheter.mjs` | Enhetsprofiler: iPhone (stående, liggande), liten Android, iPad (stående, liggande, Pro 11), dator (1440, 1280, 1366), projektor 1920×1080, 200 % zoom |
| `ut.mjs` | Webbläsarstyrning som en persona-agent använder: `skarm`, `tryck`, `tryckpa`, `svep` (riktiga pekhändelser via CDP), `rulla`, `skriv`, `tangent`, `fokus`, `trad`, `bakat`, `ladda`, `slut`. Tryck på pekskärm får en slumpmässig förskjutning (±8 px) så att små träffytor straffar sig. Loggar varje handling (vad som träffades, möjligt dött klick, konsolfel) i `matning/` |
| `forbered.mjs` | Skapar en arbetsmapp för en persona (UPPDRAG.md = agentreglerna + personakortet + kommandon), kopierar verktygen dit och startar webbläsaren. Personan ser aldrig repots sökvägar |
| `kollisionskarta.mjs` | Lager A: öppnar ~20 lägen på valda enheter och mäter vad som täcks, träffytor under 44 px (24 px på dator), text under 12 px, paneler utanför skärmen, överlapp, andel av ytan där man når globen |
| `matt.mjs` | Mätfunktionen som körs i sidan |

## Så kör du en persona

```bash
bash scripts/build-site.sh && cp -r dist /tmp/site && rm -rf dist
node tools/anvandartest/forbered.mjs --persona docs/ux-review/personer/p1-maria.md --run /tmp/kor/p1 --site /tmp/site
# starta en agent med arbetsmappen /tmp/kor/p1 (se agentdefinitionen .claude/agents/anvandare.md), och läs loggen sedan:
cat /tmp/kor/p1/logg.md /tmp/kor/p1/matning/sammanfattning.json
```

## Kollisionskartan

```bash
node tools/anvandartest/kollisionskarta.mjs --site /tmp/site --ut /tmp/kollision --enheter iphone13,ipad,dator
```

## Regler

- Personan får inte läsa repot. Det kan inte låsas tekniskt: granska loggen, och kassera en körning där agenten öppnat filer utanför sin mapp.
- `matning/` är instrumentets, inte personans. Det som mäts i `matning/` är **uppmätt**; det personan säger är en **hypotes** tills två körningar eller en riktig användare bekräftar det (docs/produkt/07-valideringsplan.md).
- Skärmbilder som hör till ett fynd checkas in i `docs/ux-review/`; resten stannar utanför repot.
