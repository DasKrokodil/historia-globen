"""Plockar skissernas uppgifter ur sajtens data (bara svenska). Kör från repots rot: python3 docs/ux-review/perspektiv-2026-12-24/gemensam/plocka.py
Allt utom `omfattar` och delningen av titeln i svenska och originalskrift är ordagrant ur data/handelser/. Dagarna finns bara i radernas
`note`; skriptet stannar om en dag nedan inte står där."""
import json, pathlib, re
H = {e['id']: e for e in json.load(open('data/handelser/1900-1945.json'))['events']}
S = {x['id']: x for x in json.load(open('data/sources.json'))['sources']}
sv = lambda v: v['sv'] if isinstance(v, dict) and 'sv' in v else v
krig = H['andra-varldskriget']
# id, språk, från, till, vad namnet omfattar (sammanfattat ur radens not), händelsen där räkningen börjar, kort avsändare
RADER = [
    ('arkivet', '', '1 september 1939', '2 september 1945', 'hela världskriget', 'anfallet-pa-polen', 'USA:s nationalarkiv'),
    ('ryssland', 'ru', '22 juni 1941', '9 maj 1945', 'bara östfronten', 'operation-barbarossa', 'Ryssland'),
    ('kina-1937', 'zh-Hans', '7 juli 1937', '2 september 1945', 'kriget mot Japan', 'andra-kinesisk-japanska-kriget', 'Kina, traditionell syn'),
    ('kina-1931', 'zh-Hans', '18 september 1931', '2 september 1945', 'kriget mot Japan', 'mukdenincidenten-1931', 'Kina, partiets syn sedan 2017'),
]
namn = []
for p, (i, sprak, fran, till, omf, h, kort) in zip(krig['perspectives'], RADER, strict=True):
    not_, titel = sv(p['note']), sv(p['title'])
    assert fran in not_, (i, fran)
    assert till in not_ or (i == 'kina-1931' and 'Slutet är detsamma' in not_), (i, till)
    original = re.findall(r'\(([^)]*)\)', titel) if sprak else []
    namn.append({'id': i, 'sida': sv(p['side']), 'kort': kort, 'titel': titel, 'namn': re.sub(r'\s*\([^)]*\)', '', titel), 'original': original, 'sprak': sprak,
                 'start': p['start'], 'slut': p['end'], 'fran': fran, 'till': till, 'omfattar': omf, 'borjar': h, 'not': not_, 'kallor': p['sources']})
hand = {i: {'titel': sv(H[i]['title']), 'text': sv(H[i]['summary']), 'at': H[i]['location']['coordinates'], 'kallor': [k for k in H[i]['sources'] if k != 'wikidata']}
        for i in ['andra-varldskriget', *[r[5] for r in RADER], 'japans-kapitulation']}
anv = {k for x in [*namn, *hand.values()] for k in x['kallor']}
pathlib.Path(__file__).with_name('data.json').write_text(json.dumps({'namn': namn, 'handelser': hand, 'kallor': {k: {'titel': S[k]['title'], 'url': S[k]['url']} for k in sorted(anv)}}, ensure_ascii=False, indent=1) + '\n')
