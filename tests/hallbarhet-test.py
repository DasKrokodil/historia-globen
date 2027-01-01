#!/usr/bin/env python3
"""Hållbarhetsvarningen för länder i scripts/validate-site.py (#1269), utan nätverk.

1. country_warnings() (samma kod som validate-site.py kör, hämtad ur filen) ger ingen varning för ett konstruerat land
   som håller riktlinjen och exakt en varning för ett land som bryter mot ett av de fyra villkoren: färre än 12 händelser,
   färre än 4 sekler, färre än 3 kategorier utöver krig, mer än 50 % krig. Gränsfallen (12 händelser, 4 sekler,
   3 kategorier, 50 % krig) varnar inte, och både kind "war" och kategorin krig räknas som krig.
2. Hela valideringen mot en kopia av dist/ med ett konstruerat land som har 5–11 händelser: varningen skrivs till stderr
   med landets id, bygget stoppas inte (utgångskod 0), och varje verkligt land som varnas är märkt thin i data/platser.json
   (#3424, beslut 2026-12-11) och varnas som "känd tunn". Ett omärkt tunt land och ett märkt land som håller riktlinjen
   (föråldrad märkning) gör testet rött; prov med provlandet märkt och omärkt, ett märkt land som håller riktlinjen och
   thin på ett landskap (stoppar bygget) visar det. Förutsätter att dist/ är byggd (bash scripts/build-site.sh), som i CI.
Körs i CI: python3 -I tests/hallbarhet-test.py när verktygen ändras, vid push till main och varje natt (#5704).

Läget --logg FIL kör bara kontrollen av den riktiga datan (märkningen thin) på varningarna i byggloggen, utan ny validering.
Det körs i CI på varje pull request: python3 -I tests/hallbarhet-test.py --logg bygge.log
"""
import copy
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
fel = []


def check(ok, msg):
    if not ok:
        fel.append(msg)


def lands_id(rad):
    return rad.split('platser.json (', 1)[-1].split(')', 1)[0]


def hallbarhetsrader(text):
    return [x for x in text.splitlines() if 'VARNING' in x and 'hållbarhetsriktlinjen' in x]


# Kända tunna länder (#3424, beslut 2026-12-11): listan står i datan (thin på landet i data/platser.json), inte här.
# Varje land som varnas ska vara märkt och ha etiketten "känd tunn"; ett omärkt tunt land gör testet rött, och ett
# märkt land som håller riktlinjen också (föråldrad märkning: ta bort thin).
def markningsfel(rader, places, undantag=()):
    thin_ids = {p['id'] for p in places if p.get('type') == 'country' and p.get('thin') is not None}
    out = []
    for x in rader:
        pid = lands_id(x)
        if pid in undantag:
            continue
        if '(föråldrad märkning)' in x:
            out.append(f'{pid} håller riktlinjen men är märkt thin; ta bort thin ur data/platser.json: {x}')
        elif pid not in thin_ids or not x.startswith('validate-site: VARNING (känd tunn):'):
            out.append(f'{pid} varnas men är inte märkt thin i data/platser.json (#3424); märk landet eller fyll på: {x}')
    return out


# --logg FIL (#5704): bara den riktiga datan
if '--logg' in sys.argv:
    rader = hallbarhetsrader(Path(sys.argv[sys.argv.index('--logg') + 1]).read_text(encoding='utf-8'))
    places = json.loads((ROOT / 'data' / 'platser.json').read_text(encoding='utf-8'))['places']
    fel.extend(markningsfel(rader, places))
    # Skydd mot en tom kontroll (fel fil, ändrat meddelande): varje märkt land håller inte riktlinjen eller har en föråldrad
    # märkning, och ska alltså ha minst en rad i loggen
    utan_rad = sorted({p['id'] for p in places if p.get('type') == 'country' and p.get('thin') is not None}
                      - {lands_id(x) for x in rader})
    check(not utan_rad, f'{len(utan_rad)} länder märkta thin saknar varning i loggen (är det byggets logg?): {utan_rad[:10]}')
    if fel:
        print('\n'.join(fel), file=sys.stderr)
        sys.exit(1)
    print(f'hallbarhet-test: ok (märkningen thin stämmer med {len(rader)} varningar i byggloggen)')
    sys.exit(0)


src = (ROOT / 'scripts' / 'validate-site.py').read_text(encoding='utf-8')
ns = {}
exec(src[src.index('COUNTRY_MIN_EVENTS'):src.index('errors = []')], ns)  # trösklarna överst i filen
exec(src[src.index('def country_warnings'):src.index('# --- hållbarhetsvarning slut')], ns)
warn = ns['country_warnings']

CATS = ['kultur', 'vetenskap', 'religion', 'ekonomi']


def ev(start, category='kultur', kind=None):
    e = {'start': start, 'category': category}
    if kind:
        e['kind'] = kind
    return e


def land(n=12, centuries=4, cats=3, wars=0):
    """n händelser: wars av dem krig, resten fördelade över `centuries` sekler och `cats` kategorier."""
    out = [ev(100 * i, 'krig', 'war' if i % 2 else None) for i in range(wars)]
    out += [ev(100 * (i % centuries) + 5, CATS[i % cats]) for i in range(n - wars)]
    return out


# 1. Villkoren var för sig
check(warn(land()) == [], f'ett land som håller riktlinjen ska inte varna: {warn(land())}')
check(warn([]) != [], 'ett land utan händelser ska varna')
w = warn(land(n=11))
check(len(w) == 1 and 'händelser' in w[0], f'11 händelser ska ge en varning om antalet: {w}')
w = warn(land(centuries=3))
check(len(w) == 1 and 'sekel' in w[0], f'3 sekler ska ge en varning om spridningen: {w}')
w = warn(land(cats=2))
check(len(w) == 1 and 'kategorier' in w[0], f'2 kategorier utöver krig ska ge en varning: {w}')
w = warn(land(n=14, wars=7 + 1))  # 8 av 14 = 57 %
check(len(w) == 1 and 'krig' in w[0] and '57 %' in w[0], f'57 % krig ska ge en varning om krigsandelen: {w}')
check(warn(land(n=14, wars=7)) == [], f'exakt 50 % krig ska inte varna: {warn(land(n=14, wars=7))}')

# Krig räknas som kind war eller kategorin krig, och inte som kategori
blandat = [ev(0, 'kultur', 'war'), ev(100, 'krig'), ev(200, 'krig', 'war')] + land(n=9)
check(warn(blandat) == [], f'3 av 12 krig ska inte varna: {warn(blandat)}')
check(any('kategorier' in x for x in warn(land(cats=2, n=10) + [ev(900, 'krig'), ev(950, 'krig')])),
      'kategorin krig ska inte räknas som en av de tre kategorierna')
check(any('kategorier' in x for x in warn(land(cats=2, n=10) + [ev(900, 'natur', 'war'), ev(950, 'natur', 'war')])),
      'en händelse med kind war ska inte räknas med i kategorierna, vilken kategori den än har')

# Flera brott ger flera varningar, och f.Kr. räknas som egna sekler (−1 // 100 är −1, inte 0)
check(len(warn([ev(-5), ev(5)])) == 3, f'två händelser, två sekler och en kategori ska ge tre varningar: {warn([ev(-5), ev(5)])}')
check(len({e['start'] // 100 for e in [ev(-5), ev(5)]}) == 2, 'ett år före och ett efter år 0 ska vara olika sekler')

# Globala händelser (#3386, scope "global") saknar location och räknas inte till något land: de hoppas över, alla övriga räknas som förut (#3448)
def synliga_punkter(events):
    return [e for e in events
            if e.get('review') in ('source-checked', 'two-sources') and (e.get('location') or {}).get('type') == 'Point']


_punkt = {'id': 'p', 'review': 'source-checked', 'location': {'type': 'Point', 'coordinates': [10, 50]}}
_global = {'id': 'g', 'review': 'source-checked', 'scope': 'global'}  # ingen location, ingen place
_utkast = {'id': 'u', 'review': 'draft', 'location': {'type': 'Point', 'coordinates': [11, 51]}}
check(synliga_punkter([_punkt, _global, _utkast]) == [_punkt],
      'en global händelse utan location ska hoppas över utan att krascha, och en vanlig synlig händelse ska räknas')

# 2. Hela valideringen mot en kopia av dist/
dist = ROOT / 'dist'
if not (dist / 'data' / 'platser.json').is_file():
    fel.append('dist/ saknas: kör bash scripts/build-site.sh först')
else:
    events = synliga_punkter(json.loads((dist / 'data' / 'events.json').read_text(encoding='utf-8'))['events'])
    pts = [e['location']['coordinates'][:2] for e in events]
    # Ruta runt en händelse med 5–11 händelser inom rutan (och inom en säkerhetsmarginal på 0,5° för kustmarginalen)
    box = None
    for lon0, lat0 in pts:
        for r in (0.3, 0.6, 1, 2, 3):
            inner = sum(1 for lon, lat in pts if abs(lon - lon0) <= r and abs(lat - lat0) <= r)
            outer = sum(1 for lon, lat in pts if abs(lon - lon0) <= r + 0.5 and abs(lat - lat0) <= r + 0.5)
            if inner >= 5 and outer <= 11:
                box = (lon0, lat0, r)
                break
        if box:
            break
    check(box is not None, 'hittade ingen ruta med 5–11 händelser att bygga det konstruerade landet av')
    if box:
        lon0, lat0, r = box
        tmp = Path(tempfile.mkdtemp(prefix='hallbarhet-'))
        try:
            kopia = tmp / 'dist'
            shutil.copytree(dist, kopia)
            fil = kopia / 'data' / 'platser.json'
            doc = json.loads(fil.read_text(encoding='utf-8'))
            mall = copy.deepcopy(next(p for p in doc['places'] if p['type'] == 'country'))
            orig_id = mall['id']
            mall['id'] = 'provland'
            mall.pop('thin', None)  # provlandet är omärkt, också om mallandet är ett känt tunt land (#3424)
            mall['boundary']['geometry'] = {'type': 'Polygon', 'coordinates': [[
                [lon0 - r, lat0 - r], [lon0 + r, lat0 - r], [lon0 + r, lat0 + r], [lon0 - r, lat0 + r], [lon0 - r, lat0 - r]]]}
            doc['places'].append(mall)
            fil.write_text(json.dumps(doc, ensure_ascii=False), encoding='utf-8')
            # Valideringen kräver en ortnamnsfil per plats (#1643): provlandet får mallens, med sitt eget namn. Grannländerna
            # stämmer, eftersom provlandet behåller mallens boundary.neighbours (#1659)
            ort = json.loads((kopia / 'data' / 'ortnamn' / f'{orig_id}.json').read_text(encoding='utf-8'))
            ort['place'] = 'provland'
            (kopia / 'data' / 'ortnamn' / 'provland.json').write_text(json.dumps(ort, ensure_ascii=False), encoding='utf-8')
            run = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'validate-site.py'), str(kopia)],
                                 capture_output=True, text=True, timeout=300)
            check(run.returncode == 0, f'varningen får inte stoppa bygget (utgångskod {run.returncode}): {run.stderr[-800:]}')
            rader = hallbarhetsrader(run.stderr)
            check(any('(provland)' in x and 'synliga händelser' in x for x in rader),
                  f'provland ska varnas för antalet händelser: {rader}')
            for f in markningsfel(rader, doc['places'], undantag=('provland',)):
                check(False, f)
            prov_rader = [x for x in rader if '(provland)' in x]
            check(prov_rader and all(x.startswith('validate-site: VARNING (omärkt):') for x in prov_rader)
                  and any('saknar thin' in x for x in prov_rader), f'provland är omärkt och ska varnas som omärkt: {prov_rader}')
            # Prov: ett konstruerat omärkt tunt land (provland utan thin) är rött i samma kontroll
            check(any('provland' in f for f in markningsfel(rader, doc['places'])),
                  'ett omärkt tunt land ska ge fel i kontrollen av märkningen')

            # Prov i samma kopia: provland märkt thin är grönt ("känd tunn"), och ett land som håller riktlinjen och märks thin
            # ger varningen om föråldrad märkning, som kontrollen räknar som fel
            prov = doc['places'][-1]
            prov['thin'] = {'reason': 'prov'}
            fri = next((p for p in doc['places'] if p.get('type') == 'country' and p.get('thin') is None
                        and p.get('review') in ('source-checked', 'two-sources')
                        and not any(f"({p['id']})" in x for x in rader)), None)
            check(fri is not None, 'hittade inget land som håller riktlinjen att pröva föråldrad märkning på')
            if fri:
                fri['thin'] = {'reason': 'prov'}
            fil.write_text(json.dumps(doc, ensure_ascii=False), encoding='utf-8')
            run = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'validate-site.py'), str(kopia)],
                                 capture_output=True, text=True, timeout=300)
            rader2 = hallbarhetsrader(run.stderr)
            check(run.returncode == 0, f'märkningen får inte stoppa bygget (utgångskod {run.returncode}): {run.stderr[-800:]}')
            prov_rader = [x for x in rader2 if '(provland)' in x]
            check(prov_rader and all(x.startswith('validate-site: VARNING (känd tunn):') for x in prov_rader),
                  f'provland märkt thin ska varnas som känd tunn: {prov_rader}')
            fel2 = markningsfel(rader2, doc['places'])
            check(not any('provland' in f for f in fel2), f'ett märkt tunt land ska vara grönt i kontrollen: {fel2}')
            if fri:
                check(any(f"({fri['id']})" in x and '(föråldrad märkning)' in x for x in rader2),
                      f"{fri['id']} håller riktlinjen och är märkt thin: varningen om föråldrad märkning saknas: {rader2}")
                check(any(fri['id'] in f and 'ta bort thin' in f for f in fel2),
                      f"föråldrad märkning på {fri['id']} ska ge fel i kontrollen: {fel2}")
                fri.pop('thin')
            prov.pop('thin')

            # En plats av en annan typ varnas inte, hur få händelser den än har
            mall['type'] = 'landskap'
            # Ett landskap får varken huvudstad (#3182) eller landets historia (#2557); mallandet har båda (#3222)
            mall.pop('capitals', None)
            mall.pop('history', None)
            # thin (#3424) får bara stå på ett land: på ett landskap stoppar det bygget
            mall['thin'] = {'reason': 'prov'}
            fil.write_text(json.dumps(doc, ensure_ascii=False), encoding='utf-8')
            run = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'validate-site.py'), str(kopia)],
                                 capture_output=True, text=True, timeout=300)
            check(run.returncode != 0 and 'thin (känt tunt land, #3424) får bara stå' in run.stderr,
                  f'thin på ett landskap ska stoppa bygget: {run.returncode} {run.stderr[-800:]}')
            mall.pop('thin')
            fil.write_text(json.dumps(doc, ensure_ascii=False), encoding='utf-8')
            run = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'validate-site.py'), str(kopia)],
                                 capture_output=True, text=True, timeout=300)
            check(run.returncode == 0 and not any('(provland)' in x for x in run.stderr.splitlines() if 'hållbarhetsriktlinjen' in x),
                  f'ett landskap ska inte varnas: {run.stderr[-800:]}')
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

if fel:
    print('\n'.join(fel), file=sys.stderr)
    sys.exit(1)
print('hallbarhet-test: ok')
