#!/usr/bin/env bash
# Kör en persona blint: förbereder arbetsmappen och startar en egen `claude -p` UTANFÖR repot, så att repots CLAUDE.md inte ligger i
# agentens sammanhang (pilotens första körning gjordes som underagenter i repot och fick den med; se
# docs/ux-review/2026-12-11-pilot-persona-test-3394.md).
#   tools/anvandartest/kor-persona.sh <personakort> <arbetsmapp utanför repot> <byggd sida> [--enhet iphone13] [--seed 1]
set -euo pipefail
KORT="$1"; RUN="$2"; SITE="$3"; shift 3
HAR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
case "$(cd "$(dirname "$RUN")" && pwd)/" in "$(cd "$HAR/../.." && pwd)"/*) echo "arbetsmappen måste ligga utanför repot" >&2; exit 1;; esac
node "$HAR/forbered.mjs" --persona "$KORT" --run "$RUN" --site "$SITE" "$@"
cd "$RUN"
claude -p --model "${UT_MODELL:-sonnet}" --allowedTools "Bash" "Read" "Write" --max-turns 150 --output-format stream-json --verbose \
  "Din arbetsmapp är den här mappen. Läs UPPDRAG.md i den och följ det exakt: du spelar en besökare som aldrig sett sidan, du får bara använda kommandona ./ut.mjs och läsa skärmbilderna (Read på filerna i bild/), och du får inte läsa något utanför mappen. Skriv loggen till logg.md medan du går. Kör ./ut.mjs slut när du är klar och svara med en kort sammanfattning." > transkript.jsonl 2>&1   # hela transkriptet sparas så att körningen kan granskas (läste agenten utanför mappen?)
