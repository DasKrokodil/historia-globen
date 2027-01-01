#!/usr/bin/env bash
# Bygger den publicerade webbplatsen i dist/ (docs/DEPLOYMENT.md).
#
# Bara det som webbplatsen läser när den körs kopieras. Listan bygger på referenserna i koden:
#   index.html            ikoner, stilmall och js/main.js (src/href)
#   js/                   ES-moduler som importeras från js/main.js
#   css/style.css         stilmallen (inga url() till lokala filer)
#   fonts/                typsnitten (woff2), fonts.css med @font-face och OFL-licenserna, från egen domän (#4239)
#   vendor/three/0.160.0/ three.module.min.js och MIT-licensen, three.js från egen domän (#4239)
#   affisch-a.html, css/affisch-a.css, data/affisch-a.json  prototypen av affisch A, utskriftsvyn (#2582)
#   img/                  sidans ikoner, delningsbilden (img/delningsbild.png, #4358), markörernas symboler och rikesflaggor (img/icons/ och img/flags/,
#                         namnen kommer ur data och hämtas med fetch)
#   data/*.json           filerna (perioder.json för epokknapparna, #965, teman.json för temana i Fokus, #398, platser.json för platserna i Fokus, #579) (inklusive land-10m.json för det skarpa utsnittet och vatten.json för platsens karta, #2699) som js/model.js och js/ui/layers.js (vyer.json, #357) laddar med getJSON (events.json läses också av functions/api/feedback.js)
#   data/forntida-kust/   kustskivorna för raden forntida-kust i data/bildlager.json (#51), osynliga tills jordens läge byggs
#   data/licenses.json    licensuppgifter ur sources.json, genererad av tools/license_manifests.py (#393)
#   data/platser/gransen/ platsernas gränser, en fil per plats (#4255), som tools/dela_platser.py skriver ur data/platser.json
#   data/genererat/       händelser och riken uppdelade i mindre filer (#337), som tools/dela_data.py skriver ur
#                         data/events.json och data/empires/index.json; validate-site.py kontrollerar att de stämmer
#   data/empires/         index.json och rikesfilerna som index.json pekar på (fältet file)
#   data/routes/          index.json och filerna med vägar och resor som index.json listar (fältet files, #38)
#   data/gestalter/       korten om gudar och gestalter, en fil per mytologi (#5598)
#   data/turer/           index.json och en fil per guidad tur som index.json listar (#47)
#   data/turer/jordens/   turerna i jordens läge (#1520), bara i provläget ?prova=jorden
#   images/turer/, data/turer/linjer/  bilderna och linjerna som turernas steg pekar på (image.file, line.file, #1794, #1785)
#   data/ui/              gränssnittets texter: sprak.json och en fil per språk (#63)
#   images/events/        bilderna som events.json pekar på (image.file)
#   audio/                ljudklippen som events.json pekar på (audio[].file, #2407)
#   images/myter/         bilderna i Myten och källorna som data/missuppfattningar.json pekar på (compare, #4977)
#   images/religioner/    bilderna i religionernas faktarutor som data/religions.json pekar på (facts.image, #5615)
#   images/karta/         upptäcktsvyns bilder som data/upptackt.json pekar på (decorations[].file, #101)
#   images/rymd/          månkartan och Mars-kartan som data/rymd.json pekar på (maps.<himlakropp>.file, #1527)
#   js/prova-bygge.js     sätts till provlägen på i bygget för dev (scripts/provlage.py, #4458), aldrig i produktion
#   data/prov/flodesprov.json  PROVDATA för flödesmotorn (#3868), bara i bygget för dev (scripts/flodesprov.py), aldrig i produktion
#   data/rymd-banor.json  schematiska banor runt jorden (#3742), laddas när lagret slås på
#   data/geologi.json, data/forntida-kartsteg.json  jordens skala och kartsteg för den dolda förhandsvisningen ?geologi=1 (#3778, #4100)
#   data/moments.json     ögonblicken (#2605), valfri; kopieras för sig längst ned eftersom sidan klarar sig utan den
#   manifest.webmanifest, favicon.ico, img/icon-*.png  manifestet för hemskärmen och ikonerna (#4359)
#   _headers              Cloudflare Pages cache-regler (no-cache, så att en release inte blandas med gamla filer)
#   LICENSE, data/LICENSE licenserna för kod (GPL-3.0) och data (CC BY 4.0) följer med de publicerade filerna
#   robots.txt, sitemap.xml indexeringsfiler för startsidan (#467)
#
# Interna filer (.claude/, .orchestra/, .github/, docs/, tools/, scripts/, tests/, data/utkast/, images/incoming/,
# CLAUDE.md, README.md) kopieras aldrig. functions/ (formulärets Pages Function, docs/feedback.md) kopieras inte
# heller: Cloudflare Pages publicerar den direkt från repots rot. Skriptet avslutas med fel om en obligatorisk fil saknas, och
# kör sedan scripts/validate-site.py på resultatet.
#
# Kör från var som helst: scripts/build-site.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="${DIST_DIR:-$ROOT/dist}"
cd "$ROOT"

fail() { echo "build-site: $*" >&2; exit 1; }

# Kopierar en fil till samma relativa sökväg i dist/. Saknas filen avbryts bygget.
copy() {
  local f="$1"
  [ -f "$f" ] || fail "obligatorisk fil saknas: $f"
  mkdir -p "$DIST/$(dirname "$f")"
  cp "$f" "$DIST/$f"
}

rm -rf "$DIST"
mkdir -p "$DIST"

# Sidan, stilmallen och licenserna
copy index.html
copy css/style.css
# Prototypen av affisch A, utskriftsvyn (#2582): egen sida, stilmall och urvalsfil; js/affisch-a.js följer med js/
copy affisch-a.html
copy css/affisch-a.css
copy data/affisch-a.json
copy LICENSE
copy data/LICENSE
copy robots.txt
copy sitemap.xml

# Typsnitten och three.js från egen domän (#4239): inga anrop till Google Fonts eller jsDelivr
copy fonts/fonts.css
ls fonts/*.woff2 >/dev/null 2>&1 || fail "inga typsnitt i fonts/"
for f in fonts/*.woff2 fonts/OFL-*.txt; do copy "$f"; done
copy vendor/three/0.160.0/three.module.min.js
copy vendor/three/0.160.0/LICENSE

# Cache-regler för Cloudflare Pages: webbläsaren kontrollerar alltid om sidans filer har ändrats
copy _headers

# Sidans ikoner (index.html)
copy img/favicon.svg
copy img/favicon-32.png
copy img/apple-touch-icon.png
# Manifestet för hemskärmen och ikonerna det pekar på (#4359); tools/ikoner.mjs gör PNG-filerna och favicon.ico ur img/favicon.svg
copy favicon.ico
copy manifest.webmanifest
copy img/icon-192.png
copy img/icon-512.png
copy img/icon-maskable-512.png

# Delningsbilden (og:image och twitter:image i index.html, #4358)
copy img/delningsbild.png

# JavaScript: alla moduler under js/ (validate-site.py kontrollerar att varje import finns)
[ -f js/main.js ] || fail "obligatorisk fil saknas: js/main.js"
while IFS= read -r f; do copy "$f"; done < <(find js -type f -name '*.js' | sort)

# Markörernas symboler och rikesflaggor: namnen kommer ur data och JS, så hela mapparna följer med
ls img/icons/*.svg >/dev/null 2>&1 || fail "inga ikoner i img/icons/"
for f in img/icons/*.svg; do copy "$f"; done
ls img/flags/*.svg >/dev/null 2>&1 || fail "inga flaggor i img/flags/"
for f in img/flags/*.svg; do copy "$f"; done

# Datafiler som js/model.js och UI-modulerna laddar, inklusive introduktionen (#363), elevuppdragen (#741), människans spridning (#1094) och rymden (#1527)
for f in events funfacts missuppfattningar quiz resa resa-ljud perioder teman arter platser intro uppdrag sources land land-10m vatten borders styles religions religions-polities upptackt upptackt-europa bildlager perspektiv vyer version nytt spridning amnen; do
  copy "data/$f.json"
done
# Allmänbildningsquizet (#1126): frågorna och de bilder som finns. En fråga utan bildfil visas inte (js/ui/allmanbildning.js)
copy data/allmanbildning/konst.json
for f in images/allmanbildning/konst/*.webp; do [ -f "$f" ] && copy "$f"; done
# Videokanalernas register kontrolleras av validate-site.py (#2619); det används inte i gränssnittet ännu.
copy data/watch-kanaler.json
# Provläget Överraska mig (#4459): urvalet som hoppas över; läses bara med ?prova=overraska
copy data/overraska.json
# Provläget Skojspråk (#1166, #4920): ordlistan som läses med ?prova=latin
copy data/prova-latin.json
# Dagens citat (#2617): citaten som kortet under Mer laddar när det öppnas (js/ui/citat.js)
copy data/citat.json
# Språkens historia (#4725): läses bara med ?prova=sprakhistoria
copy data/sprak.json
# Språklabbet (#4200): orden och deras uttal; läses bara med ?prova=sprakbord
copy data/ord.json
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for word in json.load(open('data/ord.json'))['words']:
    for form in word['forms']:
        if form.get('audio'):
            print(form['audio']['file'])
PY
)
# Humorläget (#924, #2623): satirvarianterna som js/ui/humor.js laddar när humor är på
copy data/humor/humor.json
copy data/licenses.json
# Jordens läge (#3778): skalan och kartstegen som den dolda förhandsvisningen ?geologi=1 (js/geologic-preview.js) hämtar. De saknades
# i dist/ och gav 404 i CI (webbläsartestet serverar dist/, #4100); utan flaggan hämtas de aldrig.
copy data/geologi.json
copy data/geologi-forklaringar.json
copy data/forntida-kartsteg.json

# Ortnamn för regionvyn (#1643): en fil per plats, skriven av tools/ortnamn.py
for f in data/ortnamn/*.json; do [ -f "$f" ] && copy "$f"; done
copy images/licenses.json

# Forntida kustlinjer (#51): skivorna som raden forntida-kust i data/bildlager.json pekar på (osynliga tills jordens läge byggs), skrivna av tools/forntida_kust_in.py
for f in data/forntida-kust/*.json; do [ -f "$f" ] && copy "$f"; done

# Gränssnittets språk (#63): sprak.json och en fil per språk som js/i18n.js laddar
copy data/ui/sprak.json
while IFS= read -r f; do copy "data/ui/$f.json"; done < <(python3 -I - <<'PY'
import json
for l in json.load(open('data/ui/sprak.json'))['languages']:
    print(l['id'])
PY
)

# Uppdelade filer (#337): alla filer som tools/dela_data.py skriver (också platslistan data/genererat/platser.json, #4255)
ls data/genererat/*.json >/dev/null 2>&1 || fail "inga filer i data/genererat/ (kör python3 tools/dela_data.py)"
for f in data/genererat/*.json; do copy "$f"; done
# Platsernas gränser (#4255): en fil per plats, som tools/dela_platser.py (via tools/dela_data.py) skriver ur data/platser.json
ls data/platser/gransen/*.json >/dev/null 2>&1 || fail "inga filer i data/platser/gransen/ (kör python3 tools/dela_data.py)"
for f in data/platser/gransen/*.json; do copy "$f"; done

# Riken: index.json och filerna den pekar på
copy data/empires/index.json
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for g in json.load(open('data/empires/index.json'))['groups']:
    if 'file' in g:  # ett försvunnet land utan gräns har ingen fil, bara en punkt (#72)
        print(g['file'])
PY
)

# Vägar och resor (#38): index.json och filerna den listar (sökväg från roten eller filnamn i data/routes/)
copy data/routes/index.json
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for f in json.load(open('data/routes/index.json')).get('files', []):
    f = f if isinstance(f, str) else f.get('file', '')
    print(f if '/' in f else 'data/routes/' + f)
PY
)

# Guidade turer (#47): index.json och en fil per tur som index.json listar
copy data/turer/index.json
copy data/turer/jordens/pangea.json
copy data/turer/jordens/dinosaurernas-tid.json
copy data/turer/jordens/fjaderdinosaurierna.json
copy data/turer/jordens/rekordjattarna.json
copy data/turer/jordens/bergskedjorna.json
# Bergskedjornas läge per kartsteg (#4720)
copy data/jordens-bergskedjor.json
# Bilderna i Myten och källorna (#4977): misconceptions[].compare.{myth,sources}.image.file
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
print('\n'.join(sorted({s['image']['file'] for m in json.load(open('data/missuppfattningar.json'))['misconceptions'] for s in m.get('compare', {}).values() if isinstance(s, dict)})))
PY
)
# Bilderna i religionernas faktarutor (#5615): religions[].facts.image.file
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
print('\n'.join(sorted({r['facts']['image']['file'] for r in json.load(open('data/religions.json'))['religions'] if (r.get('facts') or {}).get('image')})))
PY
)
# Bilderna i jordens turer (#4709): steps[].images[].file
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import glob, json
print('\n'.join(sorted({i['file'] for p in glob.glob('data/turer/jordens/*.json') for s in json.load(open(p))['steps'] for i in s.get('images', [])})))
PY
)
while IFS= read -r f; do copy "data/turer/$f.json"; done < <(python3 -I - <<'PY'
import json
for t in json.load(open('data/turer/index.json')).get('tours', []):
    print(t)
PY
)

# Bilder och linjer i turernas steg (#1794, #1785): steps[].image.file och steps[].line.file
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for t in json.load(open('data/turer/index.json')).get('tours', []):
    for s in json.load(open(f'data/turer/{t}.json')).get('steps', []):
        for key in ('image', 'line'):
            if (s.get(key) or {}).get('file'):
                print(s[key]['file'])
PY
)

# Händelsernas bilder
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for e in json.load(open('data/events.json'))['events']:
    if e.get('image', {}).get('file'):
        print(e['image']['file'])
PY
)

# Händelsernas ljudklipp (#2407, #2627): audio/<händelse-id>-<n>.mp3 enligt audio[].file
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for e in json.load(open('data/events.json'))['events']:
    for clip in e.get('audio') or []:
        print(clip['file'])
PY
)

# Språkspelets (#472) och språkvyns (#5558) ljudklipp: audio/resa/ enligt data/resa-ljud.json
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
doc = json.load(open('data/resa-ljud.json'))
for file in sorted({clip['file'] for clip in doc['klipp'] + doc.get('sprakvyn', [])}):
    print(file)
PY
)

# Provläget Musik (#4723): styckena läses bara med ?prova=musik; ljudfilerna i audio/musik/ enligt pieces[].file
copy data/musik.json
copy data/prova-noter.json # noterna till ?prova=figurer (js/musik-noter.js)
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for piece in json.load(open('data/musik.json'))['pieces']:
    if piece.get('file'):
        print(piece['file'])
PY
)

# Människoarternas bilder i artkorten (#3728): image.file (fossil eller fyndplats) och interpretation.file (tolkning)
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for a in json.load(open('data/arter.json'))['species']:
    for key in ('image', 'interpretation'):
        if (a.get(key) or {}).get('file'):
            print(a[key]['file'])
PY
)

# Upptäcktsvyns bilder (#101)
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for d in json.load(open('data/upptackt.json')).get('decorations', []):
    if d.get('file'):
        print(d['file'])
PY
)

# Tidsstyrda rasterbilder (#54)
while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for layer in json.load(open('data/bildlager.json')).get('layers', []):
    for part in layer.get('slices', []):
        if part.get('file'):
            print(part['file'])
        if part.get('mask'):  # masken för spridningslagret (#1565)
            print(part['mask'])
        if isinstance(part.get('small'), dict) and part['small'].get('file'):  # mindre bild för smal skärm (#2694)
            print(part['small']['file'])
PY
)

# Rymden (#1527): data/rymd.json och kartorna den pekar på (maps.<himlakropp>.file). Filen är valfri: tas den bort försvinner
# knappen Visa på månen, och bygget och kontrollen fungerar som förut (docs/datamodell.md)
if [ -f data/rymd.json ]; then
  copy data/rymd.json
  while IFS= read -r f; do copy "$f"; done < <(python3 -I - <<'PY'
import json
for m in json.load(open('data/rymd.json')).get('maps', {}).values():
    if m.get('file'):
        print(m['file'])
PY
)
fi

# Banor runt jorden (#3742): data/rymd-banor.json laddas när lagret Banor runt jorden slås på och av Om källorna (js/model.js loadOrbits)
copy data/rymd-banor.json

# Ögonblick (#2605): data/moments.json är liten och valfri. Tas filen bort försvinner knappen Spela ögonblick, och bygget och
# kontrollen fungerar som förut (docs/datamodell.md)
if [ -f data/moments.json ]; then
  copy data/moments.json
  # Animationernas mätvärden (#4739): en fil per animation, hämtas när den spelas
  for f in data/animationer/*.json; do copy "$f"; done
fi

echo "build-site: $(find "$DIST" -type f | wc -l) filer i dist/ ($(du -sh "$DIST" | cut -f1))"

# Provdata för flödesmotorn (#3868): bara i bygget för dev (CF_PAGES_BRANCH=main) eller med INKLUDERA_FLODESPROV=1, aldrig i produktion.
# scripts/flodesprov.py kopierar filen; validate-site.py kör samma skripts kontroll.
python3 -I "$ROOT/scripts/flodesprov.py" kopiera "$DIST"

# Provläget ?prova=<namn> (#4458): bara i bygget för dev (CF_PAGES_BRANCH=main) eller med INKLUDERA_PROVLAGE=1, aldrig i produktion.
python3 -I "$ROOT/scripts/provlage.py" skriv "$DIST"

# Texterna och bokbilderna till Väsen (#5019) följer med i alla bygget: området är uppflyttat (UPPFLYTTADE i js/prova-uppflyttat.js) och
# js/vasen.js hämtar data/prova-vasen.json vid start, så utan filen blev det ett 404 och ett konsolfel i produktionsbygget (#5164, fynd 16).
copy data/prova-vasen.json
# Gudar och gestalter (#5598): js/gestalter.js hämtar mytologins fil när ett kort öppnas
for f in data/gestalter/*.json; do copy "$f"; done
for f in images/vasen/*.webp; do copy "$f"; done

# Tidsresenärens egna sida (#472) med sina AI-illustrationer: bara i bygget för dev, aldrig i produktion.
if grep -q '^export const PROVLAGE = true;' "$DIST/js/prova-bygge.js"; then
  copy spel.html
  copy css/spel.css
  for f in images/resa/*.webp; do copy "$f"; done
fi

python3 -I "$ROOT/scripts/validate-site.py" "$DIST"
