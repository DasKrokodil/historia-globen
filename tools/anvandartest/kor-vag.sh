#!/usr/bin/env bash
# Kör en våg persona-körningar parallellt (högst PARALLELLT åt gången, standard 4), alla blint utanför repot via kor-persona.sh.
#   tools/anvandartest/kor-vag.sh <lista> <utmapp utanför repot> <byggd sida>
# Listan har en körning per rad: <personakort>|<enhet>|<seed>   (rader som börjar med # hoppas över)
set -uo pipefail
LISTA="$1"; UT="$2"; SITE="$3"
HAR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HAR/../.." && pwd)"
mkdir -p "$UT"
grep -v '^#' "$LISTA" | grep -v '^$' | while IFS='|' read -r kort enhet fro; do
  id="$(basename "$kort" .md)-$enhet"
  printf '%s\0%s\0%s\0%s\0' "$REPO/$kort" "$UT/$id" "$enhet" "${fro:-1}"
done | xargs -0 -n 4 -P "${PARALLELLT:-4}" bash -c '"$0/kor-persona.sh" "$1" "$2" "'"$SITE"'" --enhet "$3" --seed "$4"; echo "klar: $2"' "$HAR" 
