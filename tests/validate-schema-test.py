#!/usr/bin/env python3
"""Visar att JSON Schema-kontrollen stoppar ett avsiktligt fel (#391)."""
import copy
import json
import os
import queue
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
FIXTURE = ROOT / 'tests' / 'fixtures' / 'schema-invalid-event.json'
EVIDENCE_FIXTURE = ROOT / 'tests' / 'fixtures' / 'schema-invalid-evidence.json'
GLOBAL_FIXTURE = ROOT / 'tests' / 'fixtures' / 'schema-invalid-global.json'
FOOTPRINT_FIXTURE = ROOT / 'tests' / 'fixtures' / 'schema-invalid-footprint.json'

if not DIST.is_dir():
    subprocess.run(['bash', 'scripts/build-site.sh'], cwd=ROOT, check=True)

# Snabbheten (#4581): varje fall startar validate-site.py utan de två långsamma stegen (platsgränserna och omräkningen av de
# genererade filerna), flera i taget, på kopior av dist/ med hårda länkar. FIXTURE och testposten i empires kör hela skriptet.
QUICK = '--hoppa=platser,genererat'


def link_or_copy(src, dst):
    try:
        os.link(src, dst)
    except OSError:
        shutil.copy2(src, dst)


def copy_site(tmp):
    site = Path(tmp) / 'dist'
    shutil.copytree(DIST, site, copy_function=link_or_copy)
    return site


def put(path, data):
    """Byter en fil i kopian. Filen tas bort först: en hård länk delar innehåll med dist/, som aldrig får skrivas över."""
    path.unlink(missing_ok=True)
    path.write_bytes(data)


def put_json(path, doc):
    put(path, json.dumps(doc, ensure_ascii=False).encode('utf-8'))


def validate(site, *args):
    return subprocess.run([sys.executable, '-I', 'scripts/validate-site.py', str(site), *args],
                          cwd=ROOT, text=True, capture_output=True)


def run_cases(relpath, docs):
    """Kör validate-site.py en gång per dokument, parallellt, och ger resultaten i samma ordning."""
    workers = min(len(docs), os.cpu_count() or 2)
    with tempfile.TemporaryDirectory() as tmp:
        free = queue.Queue()
        for i in range(workers):
            free.put(copy_site(Path(tmp) / str(i)))

        def one(doc):
            site = free.get()
            try:
                put_json(site / relpath, doc)
                return validate(site, QUICK)
            finally:
                free.put(site)

        with ThreadPoolExecutor(workers) as pool:
            return list(pool.map(one, docs))


def rejects(fixture, *expected, args=(QUICK,)):
    with tempfile.TemporaryDirectory() as tmp:
        broken = copy_site(tmp)
        put(broken / 'data' / 'events.json', fixture.read_bytes())
        result = validate(broken, *args)
    if result.returncode == 0:
        raise SystemExit(f'Förväntade att {fixture.name} underkänns.')
    for one in expected:
        if one not in result.stderr:
            raise SystemExit(f'{fixture.name} underkändes av fel skäl (saknar {one!r}):\n{result.stderr}')

rejects(FIXTURE, "obligatoriska fältet 'title' saknas", args=())  # hela skriptet: ett fel ger underkänd kontroll
rejects(EVIDENCE_FIXTURE, "evidence.date använder källan cliopatria, som saknas i händelsens sources")
# Hela jorden (#3386): bara scope "global" får sakna plats, och en global händelse har ingen punkt
rejects(GLOBAL_FIXTURE, "medvetet-utan-plats): location saknas (bara en global händelse",
        "medvetet-global-med-plats): scope \"global\" får inte ha location",
        "schemafel: $.events[0]: obligatoriska fältet 'location' saknas", "schemafel: $.events[1]: får inte matcha")
# Händelsens yta (#3461): footprint är en sluten Polygon utan självkorsning och utan datumgränsen, och aldrig på en global händelse
rejects(FOOTPRINT_FIXTURE, "medvetet-oppen-ring): footprint: ringen är inte sluten",
        "medvetet-multipolygon): footprint: bara type \"Polygon\" stöds", "$.events[1].footprint.type: 'MultiPolygon' finns inte i enum",
        "medvetet-sjalvkorsning): footprint: ringen korsar sig själv", "medvetet-datumgransen): footprint: sträckan före position 1 korsar datumgränsen",
        "medvetet-global-med-yta): footprint får inte stå på en global händelse")

# Resetecken (#2598): mode är frivilligt och första versionen tillåter bara källbelagt skepp.
original = json.loads((DIST / 'data' / 'routes' / 'columbus.json').read_text(encoding='utf-8'))
doc = copy.deepcopy(original)
legs = doc['routes'][0]['legs']
legs[0]['mode'] = 'ship'
legs[1]['mode'] = 'camel'
result, = run_cases('data/routes/columbus.json', [doc])
if result.returncode == 0 or "'camel' finns inte i enum" not in result.stderr \
        or "'ship' finns inte i enum" in result.stderr:
    raise SystemExit(f'ruttens mode "ship" ska godkännas och okänt värde underkännas:\n{result.stderr}')

# Bildlager (#1325): exempelfilen övar hela formatet (grund, vektor, bounds), som riktig data ännu inte gör.
# Den ska godkännas, och varje avsiktligt fel ska underkännas av rätt skäl.
IMAGE_FIXTURE = ROOT / 'tests' / 'fixtures' / 'bildlager-exempel.json'


def image_layer_cases():
    def row(doc, i=0): return doc['layers'][i]
    def part(doc, i=0, j=0): return doc['layers'][i]['slices'][j]
    return [
        ('to som null', lambda d: part(d).update({'to': None}), 'to: ska vara integer'),
        ('saknad review', lambda d: part(d).pop('review'), "obligatoriska fältet 'review' saknas"),
        ('tom sources', lambda d: part(d).update(sources=[]), 'ska ha minst 1 post'),
        ('okänd källa', lambda d: part(d).update(sources=['finns-inte']), 'källan finns-inte finns inte i sources.json'),
        ('saknad fil', lambda d: part(d).update(file='images/lager/finns-inte.jpg'), 'finns-inte.jpg saknas i dist/'),
        ('okänt kind', lambda d: row(d).update(kind='bas'), "'bas' finns inte i enum"),
        ('felstavat fält', lambda d: part(d).update(bound=[0, 0, 1, 1]), "okänt fält 'bound'"),
        ('upptaget id', lambda d: row(d).update(id='events'), "'events' används redan av ett annat lager"),
        ('alias som krockar', lambda d: row(d).update(aliases=['exempel-grund']), "'exempel-grund' används också av raden"),
        ('okänd grupp', lambda d: row(d).update(group='finns-inte'), "gruppen 'finns-inte' finns inte i data/vyer.json"),
        ('grund utan label', lambda d: row(d, 1).pop('label'), 'kind "grund" kräver label'),
        ('raster utan storlek', lambda d: part(d).pop('width'), 'kräver width och height'),
        ('för stor bild', lambda d: part(d).update(width=4096, height=4096), 'mer än 8388608 bildpunkter'),
        ('bounds med tre tal', lambda d: part(d).update(bounds=[-30, 30, 60]), 'ska ha minst 4 poster'),
        ('bounds över datumlinjen', lambda d: part(d).update(bounds=[170, 30, -170, 75]), 'väst < öst'),
        ('bounds på vektor', lambda d: part(d, 0, 1).update(bounds=[0, 0, 1, 1]), 'bounds gäller bara format "raster"'),
        ('to före from', lambda d: part(d).update(to=1400), 'to (1400) är före from (1500)'),
        ('överlappande skivor', lambda d: part(d, 0, 1).update({'from': 1550}), 'överlappar i tid'),
        # Kartbottnar för platsens karta (#2702): regionala skivor med bounds; två platser får dela tid, men inte samma ruta
        ('bounds med fem tal', lambda d: part(d, 1, 1).update(bounds=[12, 55, 14, 56, 0]), 'ska ha högst 4 poster'),
        ('grund-raster utan bounds', lambda d: part(d, 1, 1).pop('bounds'), 'kräver bounds'),
        ('identiska grund-rutor i tid', lambda d: part(d, 1, 2).update(bounds=part(d, 1, 1)['bounds']), 'överlappar i tid och på kartan'),
        # Historisk karta (#2694): fast tidsskiva, mindre bild för smal skärm och reglage för genomskinlighet
        ('fast skiva bland flera', lambda d: part(d).update(fixed=True), 'ska vara radens enda skiva'),
        ('fast skiva med to', lambda d: row(d).update(slices=[part(d)]) or part(d).update(fixed=True), 'har bara kartans år i from, inte to'),
        ('fixed som inte är sant eller falskt', lambda d: part(d).update(fixed='ja'), 'ska vara boolean'),
        ('small större än bilden', lambda d: part(d)['small'].update(width=4096, height=2048), 'ska vara mindre än bilden'),
        ('small utan fil', lambda d: part(d)['small'].update(file='images/lager/finns-inte.webp'), 'finns-inte.webp saknas i dist/'),
        ('small utan storlek', lambda d: part(d)['small'].pop('width'), "obligatoriska fältet 'width' saknas"),
        ('credit utan franska', lambda d: part(d)['credit'].pop('fr'), "obligatoriska fältet 'fr' saknas"),
        # En grundkarta som byter hela kartan (#1420): vektorskivor utan bounds kräver domains, och domains ska vara kända värden
        ('grundkarta utan domains', lambda d: row(d, 1).pop('domains'), 'en grundkarta med vektorskivor ska ange domains'),
        ('domains med okänd domän', lambda d: row(d, 1).update(domains=['mars']), "'mars' finns inte i enum"),
        ('tom domains', lambda d: row(d, 1).update(domains=[]), 'ska ha minst 1 post'),
        ('reglage på en kartbotten', lambda d: row(d, 1).update(opacityControl=True), 'opacityControl gäller bara kind "lager"'),
    ]


def changed(good, change):
    doc = copy.deepcopy(good)
    change(doc)
    return doc


def check_rejected(label, cases, results):
    for (name, _, expected), result in zip(cases, results):
        if result.returncode == 0:
            raise SystemExit(f'{label}, {name}: förväntade att filen underkänns.')
        if expected not in result.stderr:
            raise SystemExit(f'{label}, {name}: underkändes av fel skäl:\n{result.stderr}')


good = json.loads(IMAGE_FIXTURE.read_text(encoding='utf-8'))
# Delvis överlapp i tid och på kartan är tillåtet för en kartbotten (#3018, beslut 2026-12-11): grannländer som Danmark och Polen
overlap = copy.deepcopy(good)
overlap['layers'][1]['slices'][2]['bounds'] = [14, 55.5, 17, 57]
cases = image_layer_cases()
results = run_cases('data/bildlager.json', [good, overlap] + [changed(good, change) for _, change, _ in cases])
if results[0].returncode != 0:
    raise SystemExit(f'{IMAGE_FIXTURE.name} ska godkännas:\n{results[0].stderr}')
if results[1].returncode != 0:
    raise SystemExit(f'Bildlager, grund-skivor med delvis överlapp ska godkännas:\n{results[1].stderr}')
check_rejected('Bildlager', cases, results[2:])

# Ortnamn för regionvyn (#1643): de riktiga filerna godkänns ovan (dist/ är byggd), och en fil som bryter mot schemat underkänns.
def ortnamn_cases():
    return [
        ('namn som saknar franska', lambda d: d['places'][0]['name'].pop('fr'), "obligatoriska fältet 'fr' saknas"),
        ('ort utan koordinater', lambda d: d['places'][0].pop('coordinates'), "obligatoriska fältet 'coordinates' saknas"),
        ('ort utan id', lambda d: d['places'][0].pop('id'), "obligatoriska fältet 'id' saknas"),
        ('koordinat utanför jorden', lambda d: d['seas'][0].update(label=[200, 55]), 'större än maximum 180'),
        ('tomt namn', lambda d: d['neighbours'][0]['name'].update(sv=''), "matchar inte pattern '.+'"),
        ('granne med landgräns som land över havet (#1690)', lambda d: d['neighbours'][0].update(sea=True), 'har sea: true men'),
        ('land över havet som inte står i boundary.neighbours utan sea', lambda d: d['neighbours'].append({'ne': '352', 'label': [12.5, 55.5], 'name': d['neighbours'][0]['name']}), 'finns inte i platsens boundary.neighbours'),
        ('landsmarginalen saknas (#1690)', lambda d: d.pop('landPadKm'), "obligatoriska fältet 'landPadKm' saknas"),
        ('landsmarginalen mindre än ortmarginalen (#1690)', lambda d: d.update(landPadKm=d['padKm'] - 1), 'är mindre än padKm'),
        ('land över havet utan avstånd (#1690)', lambda d: d['neighbours'].append({'ne': '276', 'label': [12.5, 54.5], 'name': d['neighbours'][0]['name'], 'sea': True}), 'ska ha km högst landPadKm'),
        ('land över havet utanför landsmarginalen (#1690)', lambda d: d['neighbours'].append({'ne': '276', 'label': [12.5, 54.5], 'name': d['neighbours'][0]['name'], 'sea': True, 'km': d['landPadKm'] + 1}), 'ska ha km högst landPadKm'),
        ('avstånd för en granne med landgräns (#1690)', lambda d: d['neighbours'][0].update(km=10), 'har km eller far utan sea'),
        ('far för en granne med landgräns (#1690)', lambda d: d['neighbours'][0].update(far=True), 'har km eller far utan sea'),
    ]


good = json.loads((DIST / 'data' / 'ortnamn' / 'skane.json').read_text(encoding='utf-8'))
cases_on = ortnamn_cases()
check_rejected('Ortnamn', cases_on, run_cases('data/ortnamn/skane.json', [changed(good, change) for _, change, _ in cases_on]))

validator_source = (ROOT / 'scripts' / 'validate-site.py').read_text(encoding='utf-8')
helpers = {'date': date, 're': re, 'urlsplit': urlsplit}
exec(validator_source[validator_source.index('def type_matches'):validator_source.index('\n\ndef load_schema')], helpers)
schema_errors = helpers['schema_errors']
watch_problems = helpers['watch_problems']
event_schema = json.loads((ROOT / 'schemas' / 'event.schema.json').read_text(encoding='utf-8'))
event_doc = json.loads((ROOT / 'data' / 'events.json').read_text(encoding='utf-8'))
watch_channels = json.loads((ROOT / 'data' / 'watch-kanaler.json').read_text(encoding='utf-8'))['channels']


def video(lang='en', channel='ur', url='https://example.test/video', checked='2026-12-01'):
    return {'url': url, 'title': 'Example video', 'channel': channel, 'lang': lang, 'checked': checked}


valid_watch = [video('sv'), video('en')]
valid_doc = copy.deepcopy(event_doc)
valid_doc['events'][0]['watch'] = valid_watch
if schema_errors(valid_doc, event_schema):
    raise SystemExit('Giltiga filmtips ska godkännas av händelseschemat.')
if watch_problems(valid_doc['events'][0]['id'], valid_watch, set(watch_channels)):
    raise SystemExit('Giltiga filmtips ska godkännas av watch-valideringen.')

watch_cases = [
    ('tre videor', [video(), video(), video()], 'ska ha högst 2 poster'),
    ('saknat checked', [{key: value for key, value in video().items() if key != 'checked'}],
     "obligatoriska fältet 'checked' saknas"),
    ('HTTP-länk', [video(url='http://example.test/video')], 'matchar inte pattern'),
]
for name, watch, expected in watch_cases:
    invalid_doc = copy.deepcopy(event_doc)
    invalid_doc['events'][0]['watch'] = watch
    problems = schema_errors(invalid_doc, event_schema)
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Filmtips, {name}: schemat underkändes inte av rätt skäl: {problems}')

watch_validation_cases = [
    ('okänd kanal', [video(channel='not-approved')], "kanal-id 'not-approved' finns inte i data/watch-kanaler.json"),
    ('ogiltigt datum', [video(checked='2026-02-31')], 'checked ska vara ett giltigt datum'),
    ('svenska sist', [video('en'), video('sv')], 'svenska watch-videon ska ligga först'),
]
for name, watch, expected in watch_validation_cases:
    problems = watch_problems('exempel', watch, set(watch_channels))
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Filmtips, {name}: valideringen underkändes inte av rätt skäl: {problems}')

# Perspektiv (#2609): fältet godkänns på ett krig och underkänns av rätt skäl.
perspective_problems = helpers['perspective_problems']
src_ids = {s['id'] for s in json.loads((ROOT / 'data' / 'sources.json').read_text(encoding='utf-8'))['sources']}
war = copy.deepcopy(next(e for e in event_doc['events'] if e.get('kind') == 'war'))
known = war['sources'][0]
war['perspectives'] = [{'side': {'sv': 'Exempelsidan'}, 'title': {'sv': 'Exempelkriget'}, 'start': war['start'], 'end': war['end'],
                        'sources': [known]}]
if schema_errors({'schema': event_doc['schema'], 'events': [war]}, event_schema) or perspective_problems(war, src_ids):
    raise SystemExit('Ett giltigt perspektiv ska godkännas av schemat och valideringen.')
not_war = copy.deepcopy(next(e for e in event_doc['events'] if e.get('kind') != 'war'))
not_war['perspectives'] = copy.deepcopy(war['perspectives'])
bad_source = copy.deepcopy(war); bad_source['perspectives'][0]['sources'] = ['finns-inte']
reversed_years = copy.deepcopy(war); reversed_years['perspectives'][0].update(start=2000, end=1900)
no_title = copy.deepcopy(war); del no_title['perspectives'][0]['title']
perspective_cases = [
    ('inte krig', perspective_problems(not_war, src_ids), 'perspectives finns bara på krig'),
    ('okänd källa', perspective_problems(bad_source, src_ids), 'källan finns-inte finns inte i sources.json'),
    ('omvända år', perspective_problems(reversed_years, src_ids), 'start (2000) ligger efter end (1900)'),
    ('saknad title', schema_errors({'schema': event_doc['schema'], 'events': [no_title]}, event_schema), "obligatoriska fältet 'title' saknas"),
]
for name, problems, expected in perspective_cases:
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Perspektiv, {name}: underkändes inte av rätt skäl: {problems}')

# Vändpunkt (#2612): ett påhittat testexempel (ingen riktig data) godkänns, och fel underkänns av rätt skäl.
turning_point_problems = helpers['turning_point_problems']
turn = copy.deepcopy(event_doc['events'][0])
turn['turningPoint'] = {'text': {'sv': 'Exempeltext.'}, 'sources': [turn['sources'][0]]}
if schema_errors({'schema': event_doc['schema'], 'events': [turn]}, event_schema) or turning_point_problems(turn, src_ids):
    raise SystemExit('En giltig vändpunkt ska godkännas av schemat och valideringen.')
other_source = next(s for s in sorted(src_ids) if s not in turn['sources'])
turn_unknown = copy.deepcopy(turn); turn_unknown['turningPoint']['sources'] = ['finns-inte']
turn_outside = copy.deepcopy(turn); turn_outside['turningPoint']['sources'] = [other_source]
turn_no_text = copy.deepcopy(turn); del turn_no_text['turningPoint']['text']
turn_empty = copy.deepcopy(turn); turn_empty['turningPoint']['sources'] = []
turning_cases = [
    ('okänd källa', turning_point_problems(turn_unknown, src_ids), 'källan finns-inte finns inte i sources.json'),
    ('källan utanför händelsen', turning_point_problems(turn_outside, src_ids), f'källan {other_source} saknas i händelsens sources'),
    ('saknad text', schema_errors({'schema': event_doc['schema'], 'events': [turn_no_text]}, event_schema), "obligatoriska fältet 'text' saknas"),
    ('ingen källa', schema_errors({'schema': event_doc['schema'], 'events': [turn_empty]}, event_schema), 'sources'),
]
for name, problems, expected in turning_cases:
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Vändpunkt, {name}: underkändes inte av rätt skäl: {problems}')

# Raden om figuren (#5654): godkänns med figur, underkänns utan figur, utan svenska och när den är för lång.
figure_note_problems = helpers['figure_note_problems']
fig = copy.deepcopy(next(e for e in event_doc['events'] if e.get('figure')))
fig['figureNote'] = {'sv': 'Exempeltext.', 'en': 'Example text.'}
if schema_errors({'schema': event_doc['schema'], 'events': [fig]}, event_schema) or figure_note_problems(fig):
    raise SystemExit('En giltig figureNote ska godkännas av schemat och valideringen.')
fig_none = copy.deepcopy(fig); del fig_none['figure']
fig_long = copy.deepcopy(fig); fig_long['figureNote']['en'] = 'x' * 201
fig_no_sv = copy.deepcopy(fig); del fig_no_sv['figureNote']['sv']
fig_blank = copy.deepcopy(fig); fig_blank['figureNote']['sv'] = ' '
for name, problems, expected in [
    ('utan figur', figure_note_problems(fig_none), 'figureNote kräver fältet figure'),
    ('för lång', figure_note_problems(fig_long), 'figureNote.en är 201 tecken'),
    ('utan svenska', schema_errors({'schema': event_doc['schema'], 'events': [fig_no_sv]}, event_schema), "obligatoriska fältet 'sv' saknas"),
    ('tom', schema_errors({'schema': event_doc['schema'], 'events': [fig_blank]}, event_schema), 'figureNote.sv'),
]:
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'figureNote, {name}: underkändes inte av rätt skäl: {problems}')

# Dagens citat (#2616): ett påhittat testexempel (inga riktiga citat) godkänns, och fel underkänns av rätt skäl.
citat_problems = helpers['citat_problems']
citat_schema = json.loads((ROOT / 'schemas' / 'citat.schema.json').read_text(encoding='utf-8'))
quote = {'id': 'testcitat', 'original': {'lang': 'en', 'text': 'Example words.'}, 'translation': {'sv': 'Exempelord.'},
         'person': {'sv': 'Exempelperson'}, 'year': -99, 'event': event_doc['events'][0]['id'],
         'sources': [{'id': known, 'locator': 's. 1'}], 'rights': 'short-quote', 'context': {'sv': 'Sammanhang.'}, 'review': 'draft'}
quote_doc = {'schema': 'historia-globen/citat@1', 'citat': [quote]}
if schema_errors(quote_doc, citat_schema) or citat_problems(quote_doc, src_ids, {e['id'] for e in event_doc['events']}):
    raise SystemExit('Ett giltigt citat ska godkännas av schemat och valideringen.')
def quote_variant(**changes):
    q = copy.deepcopy(quote)
    for key, value in changes.items():
        if value is None:
            del q[key]
        else:
            q[key] = value
    return {'schema': 'historia-globen/citat@1', 'citat': [q]}
for ok in (quote_variant(song=True, original={'lang': 'en', 'text': 'x' * 100}), quote_variant(rights='public-domain', context=None, song=True, original={'lang': 'en', 'text': 'a\nb\nc\nd'})):
    if schema_errors(ok, citat_schema) or citat_problems(ok, src_ids, {e['id'] for e in event_doc['events']}):
        raise SystemExit('En kort låtrad och en fri låttext ska godkännas.')
# Svenskt original (#4780): översättning till engelska, tyska, spanska och franska utan sv godkänns (påhittat exempel)
swedish = quote_variant(original={'lang': 'sv', 'text': 'Exempelord på svenska.'},
                        translation={'en': 'Example.', 'de': 'Beispiel.', 'es': 'Ejemplo.', 'fr': 'Exemple.'})
if schema_errors(swedish, citat_schema) or citat_problems(swedish, src_ids, {e['id'] for e in event_doc['events']}):
    raise SystemExit('Ett svenskt originalcitat med översättningar utan sv ska godkännas (#4780).')
quote_ev_ids = {e['id'] for e in event_doc['events']}
citat_cases = [
    ('utan källa', schema_errors(quote_variant(sources=[]), citat_schema), 'minst 1 post'),
    ('utan plats i källan', schema_errors(quote_variant(sources=[{'id': known}]), citat_schema), "obligatoriska fältet 'locator' saknas"),
    ('okänd rätt', schema_errors(quote_variant(rights='fair-use'), citat_schema), 'finns inte i enum'),
    ('utan person och verk', citat_problems(quote_variant(person=None), src_ids, quote_ev_ids), 'person eller work'),
    ('okänd källa', citat_problems(quote_variant(sources=[{'id': 'finns-inte', 'locator': 's. 1'}]), src_ids, quote_ev_ids), 'källan finns-inte'),
    ('okänd händelse', citat_problems(quote_variant(event='finns-inte'), src_ids, quote_ev_ids), 'händelsen finns-inte'),
    ('för långt kort citat', citat_problems(quote_variant(original={'lang': 'en', 'text': 'x' * 301}), src_ids, quote_ev_ids), 'högst 300 tecken'),
    ('kort citat utan sammanhang', schema_errors(quote_variant(context=None), citat_schema), "'context' saknas"),
    ('för lång låttext', citat_problems(quote_variant(song=True, original={'lang': 'en', 'text': 'x' * 101}), src_ids, quote_ev_ids), '2 rader och 100 tecken'),
    ('låttext med tre rader', citat_problems(quote_variant(song=True, original={'lang': 'en', 'text': 'a\nb\nc'}), src_ids, quote_ev_ids), '2 rader och 100 tecken'),
    ('omärkt låttext', citat_problems(quote_variant(work={'sv': 'Exempel (sång)'}), src_ids, quote_ev_ids), 'song: true'),
    ('översättning på originalspråket', citat_problems(quote_variant(translation={'sv': 'Exempelord.', 'en': 'Example.'}), src_ids, quote_ev_ids), 'originalets språk'),
    ('annat språk utan svensk översättning', citat_problems(quote_variant(translation={'de': 'Beispiel.'}), src_ids, quote_ev_ids), 'translation.sv krävs'),
    ('annat språk utan översättning', citat_problems(quote_variant(translation=None), src_ids, quote_ev_ids), 'translation.sv krävs'),
    ('tom översättning', citat_problems(quote_variant(original={'lang': 'sv', 'text': 'Exempel.'}, translation={}), src_ids, quote_ev_ids), 'translation är tom'),
    ('tillskrivet utan skäl', schema_errors(quote_variant(attributed={}), citat_schema), "obligatoriska fältet 'reason' saknas"),
    ('tillskrivet med two-sources', citat_problems(quote_variant(attributed={'reason': {'sv': 'Skäl.'}}, review='two-sources'), src_ids, quote_ev_ids), 'two-sources'),
]
for name, problems, expected in citat_cases:
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Citat, {name}: underkändes inte av rätt skäl: {problems}')

# Stat utan känd gräns (#2930, capitalPoint). Testposten är påhittad och tydligt märkt (namn, id och punkt); den ligger bara
# här och i en tillfällig kopia av dist/, aldrig i data/. Pilotdatan kommer i #2931.
capital_point_problems = helpers['capital_point_problems']
empire_schema = json.loads((ROOT / 'schemas' / 'empire-index.schema.json').read_text(encoding='utf-8'))


def test_state(**changes):
    g = {'id': 'teststat-2930', 'name': {'sv': 'Teststat (testpost)', 'en': 'Test state (test entry)'}, 'color': '#b07a3a',
         'from': 1100, 'to': 1300, 'polities': [],
         'capitalPoint': {'point': {'type': 'Point', 'coordinates': [10.0, 5.0]},
                          'capital': {'name': {'sv': 'Teststaden', 'en': 'Test city'}},
                          'founded': 1100, 'dissolved': 1300, 'edtf': '1100/1300', 'precision': 9,
                          'note': {'sv': 'Testpost, inga riktiga uppgifter.'}, 'sources': ['wikidata'], 'review': 'source-checked'},
         'facts': {'summary': {'sv': 'Testpost.'}, 'sources': ['wikidata'], 'review': 'source-checked'}}
    for key, value in changes.items():
        if key.startswith('cp_'):
            if value is None:
                g['capitalPoint'].pop(key[3:])
            else:
                g['capitalPoint'][key[3:]] = value
        elif value is None:
            g.pop(key)
        else:
            g[key] = value
    return g


def state_errors(g):
    return schema_errors({'schema': 'historia-globen/empires-index@1', 'groups': [g]}, empire_schema) + capital_point_problems(g)


if state_errors(test_state()):
    raise SystemExit(f'Stat utan känd gräns: testposten ska godkännas: {state_errors(test_state())}')
capital_point_cases = [
    ('med gränsfil', test_state(file='data/empires/teststat.json'), 'får inte ha file'),
    ('med försvunnet land', test_state(vanished={'founded': 1100}), 'får inte ha vanished'),
    ('med areaKind', test_state(areaKind='culture'), 'får inte ha areaKind'),
    ('med symbol', test_state(symbol='crown'), 'får inte ha symbol'),
    ('med huvudstäder', test_state(capitals=[]), 'får inte ha capitals'),
    ('med delar', test_state(polities=[{'id': 'x', 'name': {'sv': 'X'}, 'sources': [], 'review': 'draft'}]), 'polities ska vara tom'),
    ('utan faktaruta', test_state(facts=None), 'måste ha en faktaruta'),
    ('from/to skiljer sig', test_state(to=1350), 'ska vara capitalPoint.founded/dissolved'),
    ('slut före start', test_state(cp_founded=1400, **{'from': 1400}), 'är efter dissolved'),
    ('lat och lon omkastade', test_state(cp_point={'type': 'Point', 'coordinates': [5.0, 120.0]}), 'ska vara [longitud, latitud]'),
    ('utan huvudstad', test_state(cp_capital=None), "obligatoriska fältet 'capital' saknas"),
    ('utan källor', test_state(cp_sources=[]), 'ska ha minst 1 post'),
    ('okänd status', test_state(cp_review='checked'), "'checked' finns inte i enum"),
    ('fel geometri', test_state(cp_point={'type': 'Polygon', 'coordinates': [10.0, 5.0]}), "'Polygon' finns inte i enum"),
    ('precision utan edtf', test_state(cp_edtf=None), 'precision kräver edtf'),
    ('århundrade utan X', test_state(cp_precision=7), 'kräver X i edtf'),
    ('år med X', test_state(cp_edtf='11XX/13XX'), 'har X men precision 9'),
    ('huvudstad utan en', test_state(cp_capital={'name': {'sv': 'Teststaden'}}), 'capital.name saknar en'),
]
if state_errors(test_state(cp_precision=7, cp_edtf='11XX/13XX')):
    raise SystemExit(f'Stat utan känd gräns: århundrade med X ska godkännas: {state_errors(test_state(cp_precision=7, cp_edtf="11XX/13XX"))}')
for name, g, expected in capital_point_cases:
    problems = state_errors(g)
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Stat utan känd gräns, {name}: underkändes inte av rätt skäl: {problems}')
# Hela valideraren på en kopia av dist/ med testposten: en grupp utan fil godtas när den har capitalPoint, och källorna kontrolleras
with tempfile.TemporaryDirectory() as tmp:
    site = copy_site(tmp)
    target = site / 'data' / 'empires' / 'index.json'
    doc = json.loads(target.read_text(encoding='utf-8'))
    for name, g, expected in [('godkänd', test_state(), None),
                              ('okänd källa', test_state(cp_sources=['finns-inte-2930']), 'källan finns-inte-2930 finns inte')]:
        put_json(target, {**doc, 'groups': doc['groups'] + [g]})
        result = validate(site)  # hela skriptet, så att även en godkänd körning av alla steg provas
        if expected is None and (result.returncode != 0 or 'teststat-2930' in result.stderr):
            raise SystemExit(f'Stat utan känd gräns, {name}: testposten ska godkännas av valideraren:\n{result.stderr}')
        if expected is not None and (result.returncode == 0 or expected not in result.stderr):
            raise SystemExit(f'Stat utan känd gräns, {name}: underkändes inte av rätt skäl:\n{result.stderr}')


# Tro utan stat som kort (#2615, beslut 2026-12-03): ett provkort (inte riktig data) godkänns, och kort som saknar status,
# sensitivity, tidsram eller har okända värden eller källor underkänns
religion_schema = json.loads((ROOT / 'schemas' / 'religions.schema.json').read_text(encoding='utf-8'))
religion_card_problems = helpers['religion_card_problems']
CARD_SOURCES = {'provkalla'}


def test_card(**change):
    r = {'id': 'provkort', 'name': {'sv': 'Provkort'}, 'color': '#123456', 'status': 'living', 'sensitivity': 'open',
         'facts': {'summary': {'sv': 'Provtext.'}, 'timeframe': {'text': {'sv': 'Provtid.'}, 'sources': ['provkalla']},
                   'sources': ['provkalla'], 'review': 'draft'}}
    for key, value in change.items():
        target = r['facts'] if key.startswith('f_') else r
        name = key.removeprefix('f_')
        if value is None:
            target.pop(name)
        else:
            target[name] = value
    return r


def card_errors(r):
    doc = {'schema': 'historia-globen/religions@3', 'notes': '', 'religions': [r], 'polities': []}
    return schema_errors(doc, religion_schema) + religion_card_problems(doc, CARD_SOURCES)


if card_errors(test_card()):
    raise SystemExit(f'Tro utan stat: provkortet ska godkännas: {card_errors(test_card())}')
card_cases = [
    ('utan status', test_card(status=None), 'ska ha status'),
    ('utan sensitivity', test_card(sensitivity=None), 'ska ha sensitivity'),
    ('okänd status', test_card(status='lost'), "'lost' finns inte i enum"),
    ('okänd sensitivity', test_card(sensitivity='secret'), "'secret' finns inte i enum"),
    ('utan tidsram', test_card(f_timeframe=None), 'ska ha facts.timeframe'),
    ('tidsram utan källa', test_card(f_timeframe={'text': {'sv': 'Provtid.'}, 'sources': []}), 'ska ha minst 1 post'),
    ('okänd källa i tidsramen', test_card(f_timeframe={'text': {'sv': 'Provtid.'}, 'sources': ['saknas']}), 'källan saknas finns inte'),
    ('utan faktaruta', test_card(facts=None), 'ska ha facts'),
]
for name, r, expected in card_cases:
    problems = card_errors(r)
    if not any(expected in problem for problem in problems):
        raise SystemExit(f'Tro utan stat, {name}: underkändes inte av rätt skäl: {problems}')
# En post med områden behöver inga kortfält
if card_errors({**test_card(status=None, sensitivity=None, f_timeframe=None), 'snapshots': [{'start': 1, 'end': 2}]}):
    raise SystemExit('Tro utan stat: en religion med områden ska inte kräva kortfälten')

print(f'validate-schema-test: ok (saknad title och ogiltig evidence underkänns; ruttens mode ship godkänns och okänt värde underkänns; '
      f'bildlagrets exempel godkänns och {len(cases)} avsiktliga fel underkänns; '
      f'{len(ortnamn_cases())} fel i ortnamnen underkänns; giltiga filmtips godkänns och '
      f'{len(watch_cases) + len(watch_validation_cases)} filmtipsfel underkänns; ett perspektiv godkänns och '
      f'{len(perspective_cases)} perspektivfel underkänns; ett citat godkänns och {len(citat_cases)} citatfel underkänns; '
      f'en stat utan känd gräns godkänns och {len(capital_point_cases) + 1} fel underkänns; ett provkort för tro utan stat godkänns och '
      f'{len(card_cases)} kortfel underkänns)')


# Ljudklipp (#2407, #2627): påhittade testexempel (ingen riktig data) godkänns, och fel underkänns av rätt skäl.
import tempfile
from pathlib import Path as _P
audio_problems = helpers['audio_problems']

# Provläget Musik (#4723): tillåten licens, känd händelse och unikt id per stycke
vasen_intro_problems = helpers['vasen_intro_problems']
_five = {l: 'x' for l in ('sv', 'en', 'de', 'es', 'fr')}
_intro = {'id': 'a', 'beings': ['x'], 'text': _five, 'known': _five, 'review': 'source-checked', 'sources': [{'title': 'K', 'url': 'https://k.se'}]}
_being = [{'id': 'x', 'group': 'myt'}, {'id': 'y'}]
if vasen_intro_problems({'beings': _being}) or vasen_intro_problems({'beings': _being, 'intros': [_intro]}) or vasen_intro_problems({'beings': _being, 'intros': [{**_intro, 'beings': []}]}):
    raise SystemExit('vasen_intro_problems: giltiga intros ger fel')
for _change in ({'beings': ['y']}, {'beings': None}, {'text': {'sv': 'x'}}, {'known': {}}, {'review': 'draft'}, {'sources': []}, {'sources': [{'title': 'K', 'url': 'http://k.se'}]}):
    if not vasen_intro_problems({'beings': _being, 'intros': [{**_intro, **_change}]}):
        raise SystemExit(f'vasen_intro_problems: missar {_change}')
if len(vasen_intro_problems({'beings': _being, 'intros': [_intro, _intro]})) != 2:
    raise SystemExit('vasen_intro_problems: missar dubbletter')
musik_problems = helpers['musik_problems']
msrc = {'fri': {'license': 'CC BY-SA 3.0'}, 'nc': {'license': 'CC BY-NC 4.0'}, 'arr': {'license': 'Alla rättigheter förbehållna'}}
mpiece = {'id': 'a', 'events': ['e'], 'source': 'fri', 'file': 'audio/musik/a.mp3'}
if musik_problems({'pieces': [mpiece]}, msrc, {'e'}):
    print('musik: ett giltigt CC BY-SA-stycke stoppades'); sys.exit(1)
for change, expected in [({'source': 'nc'}, 'inte tillåten'), ({'source': 'arr'}, 'inte tillåten'), ({'source': 'x'}, 'finns inte i sources.json'), ({'events': ['x']}, 'finns inte i events.json')]:
    if not any(expected in p for p in musik_problems({'pieces': [{**mpiece, **change}]}, msrc, {'e'})):
        print(f'musik: {change} stoppades inte'); sys.exit(1)
if len(musik_problems({'pieces': [mpiece, mpiece]}, msrc, {'e'})) != 1:
    print('musik: dubbletter stoppades inte'); sys.exit(1)
aevent = copy.deepcopy(event_doc['events'][0])
aevent['id'] = 'prov'
aclip = {'file': 'audio/prov-1.mp3', 'source': 'a', 'speaker': 'Anna', 'lang': 'xx', 'text': 'Provtext',
         'translation': {'sv': 'Provöversättning'}, 'reconstructed': False}
asrc = {'a': {'id': 'a', 'license': 'CC BY-SA 4.0'}, 'nc': {'id': 'nc', 'license': 'CC BY-NC 4.0'}, 'r': {'id': 'r', 'license': 'CC0'}}
with tempfile.TemporaryDirectory() as tmp:
    root = _P(tmp)
    (root / 'audio').mkdir()
    (root / 'audio' / 'prov-1.mp3').write_bytes(b'x' * 1000)
    (root / 'audio' / 'prov-2.mp3').write_bytes(b'x' * (200 * 1024))
    def with_clip(**changes):
        e = copy.deepcopy(aevent); e['audio'] = [{**aclip, **changes}]; return e
    if schema_errors({'schema': event_doc['schema'], 'events': [with_clip()]}, event_schema) or audio_problems(with_clip(), asrc, root):
        raise SystemExit('Ett giltigt ljudklipp ska godkännas av schemat och valideringen.')
    about_ok = with_clip(about={'text': {'sv': 'Fakta.'}, 'sources': ['a']}); about_ok['sources'] = ['a']
    if schema_errors({'schema': event_doc['schema'], 'events': [about_ok]}, event_schema) or audio_problems(about_ok, asrc, root):
        raise SystemExit('Ett klipp med about ska godkännas.')
    rec_ok = with_clip(reconstructed=True, reconstruction={'text': {'sv': 'Metoden'}, 'source': 'r'})
    if schema_errors({'schema': event_doc['schema'], 'events': [rec_ok]}, event_schema) or audio_problems(rec_ok, asrc, root):
        raise SystemExit('Ett giltigt rekonstruerat klipp ska godkännas.')
    audio_cases = [
        ('okänd källa', audio_problems(with_clip(source='finns-inte'), asrc, root), 'källan finns-inte finns inte i sources.json'),
        ('NC-licens', audio_problems(with_clip(source='nc'), asrc, root), 'är inte tillåten för ljud'),
        ('filen saknas', audio_problems(with_clip(file='audio/prov-9.mp3'), asrc, root), 'saknas i dist/'),
        ('för stor fil', audio_problems(with_clip(file='audio/prov-2.mp3'), asrc, root), 'gränsen är cirka 100 kB'),
        ('fel filnamn', audio_problems(with_clip(file='audio/annat-1.mp3'), asrc, root), 'filnamnet ska börja med audio/prov-'),
        ('rekonstruktion saknas', audio_problems(with_clip(reconstructed=True), asrc, root), 'reconstruction (text och källa) saknas'),
        ('rekonstruktion på inspelning', audio_problems(with_clip(reconstruction={'text': {'sv': 'x'}, 'source': 'r'}), asrc, root), 'hör bara till ett rekonstruerat klipp'),
        ('rekonstruktionens källa', audio_problems(with_clip(reconstructed=True, reconstruction={'text': {'sv': 'x'}, 'source': 'nej'}), asrc, root), 'reconstruction.source nej finns inte'),
        ('about: okänd källa', audio_problems({**with_clip(about={'text': {'sv': 'x'}, 'sources': ['finns-inte']}), 'sources': ['a']}, asrc, root), 'about.sources: källan finns-inte finns inte'),
        ('about: källan utanför händelsen', audio_problems({**with_clip(about={'text': {'sv': 'x'}, 'sources': ['r']}), 'sources': ['a']}, asrc, root), 'about.sources: källan r saknas i händelsens sources'),
        ('about: saknad källa', schema_errors({'schema': event_doc['schema'], 'events': [with_clip(about={'text': {'sv': 'x'}, 'sources': []})]}, event_schema), 'sources'),
        ('tom text', schema_errors({'schema': event_doc['schema'], 'events': [with_clip(text=' ')]}, event_schema), 'text'),
        ('fel filsökväg', schema_errors({'schema': event_doc['schema'], 'events': [with_clip(file='images/x.mp3')]}, event_schema), 'file'),
    ]
    for name, problems, expected in audio_cases:
        if not any(expected in problem for problem in problems):
            raise SystemExit(f'Ljud, {name}: underkändes inte av rätt skäl: {problems}')
