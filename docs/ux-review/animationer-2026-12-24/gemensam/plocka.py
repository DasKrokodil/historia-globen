"""Plockar skissernas händelser och linjer ur sajtens data (bara svenska). Kör från repots rot: python3 docs/ux-review/animationer-2026-12-24/gemensam/plocka.py"""
import json, pathlib
ID = ['eddingtons-formorkelse-pa-principe', 'formorkelsen-i-sobral-1919', 'atlantkabeln-1858', 'tjeljabinskmeteoren-2013', 'krakatau-1883',
      'rodriguessolitaren-dor-ut', 'lindberghs-flygning-new-york-paris-1927']
LINJER = ['atlantkabeln-1858-linje', 'lindberghs-flygning-linje']
sv = lambda v: v['sv'] if isinstance(v, dict) and 'sv' in v else v
h = {e['id']: {k: sv(e.get(k)) for k in ('title', 'summary', 'place', 'start', 'edtf', 'category', 'review', 'sources', 'footprint') if e.get(k)} | {'at': e['location']['coordinates']}
     for e in json.load(open('data/events.json'))['events'] if e['id'] in ID}
l = {r['id']: {'path': r['legs'][0]['path'], 'review': r['review'], 'sources': r['sources']} for r in json.load(open('data/routes/transport.json'))['routes'] if r['id'] in LINJER}
assert len(h) == len(ID) and len(l) == len(LINJER)
used = {s for x in [*h.values(), *l.values()] for s in x['sources']}
s = {x['id']: {'title': x['title'], 'url': x['url']} for x in json.load(open('data/sources.json'))['sources'] if x['id'] in used}
pathlib.Path(__file__).with_name('handelser.json').write_text(json.dumps({'handelser': h, 'linjer': l, 'kallor': s}, ensure_ascii=False, indent=1) + '\n')
