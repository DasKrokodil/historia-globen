#!/usr/bin/env python3
"""Prov för lokal nivå (#4315): förslagsregeln i tools/lokal_niva.py, listan, skriv (utan att formatera om filerna) och
reglerna för reach i scripts/validate-site.py. Körs med python3 -I tests/lokal-niva-test.py."""
import copy
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('lokal_niva', ROOT / 'tools' / 'lokal_niva.py')
ln = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ln)

failures = []


def check(cond, msg):
    if not cond:
        failures.append(msg)


def ev(eid, review='source-checked', **kw):
    return {'id': eid, 'title': {'sv': eid.upper()}, 'start': kw.pop('start', 1600), 'review': review,
            'location': {'type': 'Point', 'coordinates': [13.0, 55.6]}, **kw}


# ---- 1. Förslagsregeln -------------------------------------------------------------------------------------------------
events = [ev('vanlig', start=1658), ev('viktig', major=True, start=1100), ev('utkast', review='draft'), ev('topp', top=True),
          ev('oversikt', significance=1), ev('slag', partOf='kriget'), ev('bara-landet'), ev('i-utkastlandskap'),
          ev('tva-sidor', start=1700)]
places = [
    {'id': 'skane', 'type': 'landskap', 'review': 'source-checked', 'name': {'sv': 'Skåne'},
     'eventIds': ['vanlig', 'viktig', 'utkast', 'topp', 'oversikt', 'slag', 'tva-sidor']},
    {'id': 'blekinge', 'type': 'landskap', 'review': 'two-sources', 'name': {'sv': 'Blekinge'}, 'eventIds': ['tva-sidor']},
    {'id': 'halland', 'type': 'landskap', 'review': 'draft', 'name': {'sv': 'Halland'}, 'eventIds': ['i-utkastlandskap']},
    {'id': 'sverige', 'type': 'country', 'review': 'source-checked', 'name': {'sv': 'Sverige'},
     'eventIds': ['vanlig', 'viktig', 'bara-landet', 'i-utkastlandskap']},
]
rows = ln.candidates(events, places)
ids = [r['id'] for r in rows]
check(set(ids) == {'vanlig', 'viktig', 'tva-sidor'}, f'förslaget ska vara vanlig, viktig och tva-sidor, inte {ids}')
check(ids == ['tva-sidor', 'viktig', 'vanlig'], f'sorteras efter landskap och år: {ids}')
two = next((r for r in rows if r['id'] == 'tva-sidor'), {})
check(two.get('landskap') == 'Blekinge; Skåne', f"händelse i två landskap ska lista båda: {two.get('landskap')}")
check(next((r for r in rows if r['id'] == 'viktig'), {}).get('år') == '1100', 'år är start')

# ---- 2. Listan: ja och nej behålls när förslaget körs igen ---------------------------------------------------------------
merged = ln.merge(rows, [{'id': 'vanlig', 'lokal': 'nej'}, {'id': 'borta', 'lokal': 'ja'}])
by = {r['id']: r['lokal'] for r in merged}
check(by == {'tva-sidor': 'ja', 'viktig': 'ja', 'vanlig': 'nej'}, f'merge ska behålla nej och lägga nya som ja: {by}')
text = ln.csv_text(merged)
check(text.splitlines()[0] == 'id,titel,landskap,år,lokal', f'kolumnerna: {text.splitlines()[0]}')
marked, listed = ln.listed_ids(merged)
check(marked == {'tva-sidor', 'viktig'} and listed == set(by), 'listed_ids ger ja-raderna och alla rader')
try:
    ln.listed_ids([{'id': 'x', 'lokal': 'kanske'}])
    failures.append('lokal = kanske ska vara ett fel')
except ValueError:
    pass

# ---- 3. skriv: bara reach ändras, oavsett om händelsen står på en rad eller flera ---------------------------------------
RAW = '''{
  "schema": "historia-globen/events@1",
  "events": [
    {"id": "en-rad", "start": 1, "title": {"sv": "En {rad} \\"citat\\""}, "sources": ["a"], "review": "source-checked"},
    {
     "id": "flera-rader",
     "start": 2,
     "place": {
      "sv": "Lund"
     },
     "sources": [
      "a"
     ],
     "review": "two-sources"
    },
    {"id": "utan-kallor", "start": 3},
    {"id": "hade-reach", "start": 4, "reach": "local", "sources": ["a"]},
    {"id": "hade-reach-sist", "start": 5, "sources": ["a"], "reach": "local"}
  ]
}
'''
with tempfile.TemporaryDirectory() as tmp:
    f = Path(tmp) / ln.HANDELSER / 'x.json'
    f.parent.mkdir(parents=True)
    f.write_text(RAW, encoding='utf-8')
    ln.write_reach(tmp, {'en-rad', 'flera-rader', 'utan-kallor', 'hade-reach'})
    got = {e['id']: e.get('reach') for e in json.loads(f.read_text(encoding='utf-8'))['events']}
    check(got == {'en-rad': 'local', 'flera-rader': 'local', 'utan-kallor': 'local', 'hade-reach': 'local', 'hade-reach-sist': None},
          f'skriv ska följa listan exakt: {got}')
    out = f.read_text(encoding='utf-8')
    check('"title": {"sv": "En {rad} \\"citat\\""}, "reach": "local", "sources": ["a"]' in out, 'en händelse på en rad får reach före sources')
    check('\n     "reach": "local",\n     "sources": [' in out, 'en radbruten händelse får reach på egen rad med samma indrag')
    check('{"id": "utan-kallor", "start": 3, "reach": "local"}' in out, 'utan sources läggs reach sist')
    check('{"id": "hade-reach-sist", "start": 5, "sources": ["a"]}' in out, 'reach sist tas bort med sitt kommatecken')
    ln.write_reach(tmp, {'hade-reach', 'hade-reach-sist'})
    ln.write_reach(tmp, set())
    expected = RAW.replace('"reach": "local", ', '').replace(', "reach": "local"', '')
    check(f.read_text(encoding='utf-8') == expected, 'utan reach ska filen vara som förut, tecken för tecken')
    unchanged = f.read_bytes()
    check(ln.write_reach(tmp, set()) == {} and f.read_bytes() == unchanged, 'inget att ändra ska inte skriva filen')

# ---- 4. Reglerna för reach (scripts/validate-site.py använder reach_problems) --------------------------------------------
check(ln.reach_problems({'id': 'a'}, set()) == [], 'utan reach inga fel')
check(ln.reach_problems({'id': 'a', 'reach': 'local', 'major': True}, {'landskap', 'country'}) == [], 'lokal i landskap med major är rätt')
check(len(ln.reach_problems({'id': 'a', 'reach': 'local'}, {'country'})) == 1, 'reach utanför landskap är ett fel')
check(len(ln.reach_problems({'id': 'a', 'reach': 'local', 'top': True}, {'landskap'})) == 1, 'reach med top är ett fel')
check(len(ln.reach_problems({'id': 'a', 'reach': 'local', 'significance': 1}, {'landskap'})) == 1, 'reach med significance är ett fel')
check(len(ln.reach_problems({'id': 'a', 'reach': 'regional'}, {'landskap'})) == 1, 'okänt värde är ett fel')

# ---- 5. Riktiga data: listan och redigeringsfilerna har samma id --------------------------------------------------------
csv_rows = ln.read_csv(ROOT / ln.CSV_PATH)
check(bool(csv_rows), f'{ln.CSV_PATH} saknas eller är tom')
ja, _ = ln.listed_ids(csv_rows)
marked = {e['id'] for f in sorted((ROOT / ln.HANDELSER).glob('*.json'))
          for e in json.load(open(f, encoding='utf-8'))['events'] if 'reach' in e}
built = {e['id'] for e in json.load(open(ROOT / ln.EVENTS, encoding='utf-8'))['events'] if 'reach' in e}
check(built == marked, 'data/events.json är inte ombyggd (kör python3 tools/dela_data.py)')
if marked:
    check(marked == ja, f'reach ska sitta på exakt raderna med lokal = ja; saknas: {sorted(ja - marked)[:10]}, för mycket: {sorted(marked - ja)[:10]}')
else:
    print('lokal nivå: ingen händelse är märkt än (märkningen görs i nästa steg av #4315)')

# ---- 6. scripts/validate-site.py stoppar reach utanför landskap och reach med top ----------------------------------------
DIST = ROOT / 'dist'
if not DIST.is_dir():
    subprocess.run(['bash', 'scripts/build-site.sh'], cwd=ROOT, check=True)
data = json.load(open(DIST / 'data/events.json', encoding='utf-8'))
places_gen = json.load(open(DIST / 'data/genererat/platser.json', encoding='utf-8'))['places']
in_landskap = set(ln.landskap_of(data['events'], places_gen))
visible = [e for e in data['events'] if e.get('review') in ln.VISIBLE and (e.get('location') or {}).get('type') == 'Point']
outside = next(e for e in visible if e['id'] not in in_landskap and not e.get('top') and 'significance' not in e)
topped = next(e for e in visible if e.get('top'))
broken_data = copy.deepcopy(data)
for e in broken_data['events']:
    if e['id'] in (outside['id'], topped['id']):
        e['reach'] = 'local'
with tempfile.TemporaryDirectory() as tmp:
    broken = Path(tmp) / 'dist'
    shutil.copytree(DIST, broken)
    (broken / 'data/events.json').write_text(json.dumps(broken_data, ensure_ascii=False), encoding='utf-8')
    res = subprocess.run([sys.executable, '-I', 'scripts/validate-site.py', str(broken)], cwd=ROOT, capture_output=True, text=True)
    log = res.stdout + res.stderr
    check(res.returncode != 0, 'validate-site.py ska avslutas med fel när reach sitter fel')
    check(f"({outside['id']}): reach \"local\" får bara stå på en händelse i ett landskap" in log,
          f"validate-site.py ska stoppa reach utanför landskap ({outside['id']})")
    check(f"({topped['id']}): reach \"local\" får inte stå tillsammans med top eller significance" in log,
          f"validate-site.py ska stoppa reach med top ({topped['id']})")

if failures:
    print('\n'.join(f'FEL: {m}' for m in failures))
    sys.exit(1)
print('lokal nivå: förslagsregeln, listan, skriv och reglerna för reach fungerar')
