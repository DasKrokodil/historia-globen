#!/usr/bin/env python3
"""Bygger skiss-data.js till skisserna: riktiga platser, konturer och händelser ur repots data. Ändrar ingenting i data/.

Kör från repots rot:  python3 docs/ux-review/regioner-2026-12-24/bygg_data.py ne_10m_admin_1_states_provinces.geojson
Filen är Natural Earth 5.1.2 (public domain); den behövs bara för de franska, italienska och spanska regionerna, som inte har kort
i appen än. Deras händelser räknas med tools/regioner_tackning.py och de märks `byggd: false` i skisserna.
"""
import json, math, sys
from pathlib import Path
ROT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROT / 'tools'))
import regioner_tackning as rt  # noqa: E402
import tackning as tk  # noqa: E402

OBYGGDA = {'FRA': 'frankrike', 'ITA': 'italien', 'ESP': 'spanien'}
# Utomeuropeiska delar hör inte till landskorten för Frankrike och Spanien i Europa
UTOM = {'Guyane française', 'Guadeloupe', 'Martinique', 'La Réunion', 'Réunion', 'Mayotte'}
NAMN = {'Sicily': 'Sicilien', 'Campania': 'Kampanien', 'Andalucía': 'Andalusien', 'Cataluña': 'Katalonien', 'Castilla y León': 'Kastilien och León',
        "Provence-Alpes-Côte-d'Azur": 'Provence-Alpes-Côte d’Azur', 'Occitanie': 'Occitanien', 'Corse': 'Korsika', 'Canary Is.': 'Kanarieöarna', 'Islas Baleares': 'Balearerna', 'Sardegna': 'Sardinien',
        'Lombardia': 'Lombardiet', 'Piemonte': 'Piemonte', 'Foral de Navarra': 'Navarra', 'País Vasco': 'Baskien', 'Galicia': 'Galicien'}


def dp(pts, tol):
    """Douglas-Peucker utan rekursion."""
    if len(pts) < 5:
        return pts
    keep, stack = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a][:2], pts[b][:2]
        L = math.hypot(bx - ax, by - ay)
        best, bi = tol, None
        for i in range(a + 1, b):
            x, y = pts[i][:2]
            d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / L if L else math.hypot(x - ax, y - ay)
            if d > best:
                best, bi = d, i
        if bi is not None:
            keep.add(bi)
            stack += [(a, bi), (bi, b)]
    return [pts[i] for i in sorted(keep)]


def yta(r):
    return abs(sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1))) / 2


def ringar(polys):
    r = sorted((p[0] for p in polys), key=yta, reverse=True)
    r = [x for x in r if yta(x) > yta(r[0]) * 0.004][:12]
    xs = [p[0] for p in r[0]]; ys = [p[1] for p in r[0]]
    tol = max(0.004, math.hypot(max(xs) - min(xs), max(ys) - min(ys)) * 0.004)
    return [[[round(x, 2), round(y, 2)] for x, y in (q[:2] for q in dp(ring, tol))] for ring in r]


def main(ne):
    plats = json.load(open(ROT / 'data/genererat/platser.json'))['places']
    ev = {e['id']: e for e in json.load(open(ROT / 'data/events.json'))['events']}
    med = {p['partOf'] for p in plats if p.get('partOf')} | set(OBYGGDA.values()) | {'polen', 'storbritannien', 'danmark', 'norge'}
    ut, anv = [], set()
    idx = json.load(open(ROT / 'data/empires/index.json'))
    idx = idx if isinstance(idx, list) else idx.get('empires') or idx.get('groups')
    pol = {(g['id'], q['id']): q['name']['sv'] for g in idx for q in g.get('polities', [])}
    for p in plats:
        g = json.load(open(ROT / f'data/platser/gransen/{p["id"]}.json'))
        g = g.get('geometry') or g.get('boundary', {}).get('geometry') or g
        ids = list(dict.fromkeys((p.get('eventIds') or []) + (p.get('wholeEvents') or [])))
        b = p['bbox']
        lista = ids if p.get('partOf') or p['id'] in med else []
        anv.update(lista)
        ut.append({'id': p['id'], 'typ': p['type'], 'namn': p['name']['sv'], 'land': p.get('partOf'), 'byggd': True, 'n': len(ids),
                   'del': tk.region((b[1] + b[3]) / 2, (b[0] + b[2]) / 2), 'mitt': p['view']['center'],
                   'r1700': next((pol.get((q['empire'], q['polity'])) for q in p.get('periods', []) if q['from'] <= 1700 <= q['to']), None),
                   'ev': lista, 'k': ringar(rt.polygoner(g))})
    F = rt.las_ne(ne)
    H, _ = rt.las_handelser(ROT / 'data/events.json')
    R, _ = rt.rakna(H, F)
    P = {f['properties']['adm1_code']: f for f in F}
    grupper = {}
    for r in R:
        if r['adm0'] in OBYGGDA:
            n = P[r['adm1']]['properties'].get('region')
            if n and n not in UTOM:
                x = grupper.setdefault((r['adm0'], n), {'ids': [], 'polys': []})
                x['ids'] += r['ids']; x['polys'] += rt.polygoner(P[r['adm1']]['geometry'])
    from shapely.geometry import shape, mapping
    from shapely.ops import unary_union
    for (a, n), x in sorted(grupper.items()):
        m = mapping(unary_union([shape({'type': 'Polygon', 'coordinates': q}).buffer(0.004) for q in x['polys']]))
        namn = NAMN.get(n, n)
        k = ringar(rt.polygoner(m))
        xs = [q[0] for q in k[0]]; ys = [q[1] for q in k[0]]
        anv.update(x['ids'])
        ut.append({'id': (OBYGGDA[a] + '-' + namn).lower().replace(' ', '-'), 'typ': 'region', 'namn': namn, 'land': OBYGGDA[a], 'byggd': False, 'n': len(x['ids']),
                   'del': 'Europa', 'mitt': [(min(ys) + max(ys)) / 2, (min(xs) + max(xs)) / 2], 'ev': x['ids'], 'k': k})
    hand = {i: {'t': ev[i]['title']['sv'], 'a': ev[i]['start'], 'b': ev[i].get('end'), 'c': ev[i]['category'], 'l': [round(v, 2) for v in ev[i]['location']['coordinates'][:2]] if ev[i].get('location') else None} for i in sorted(anv) if i in ev}
    js = json.dumps({'platser': ut, 'hand': hand}, ensure_ascii=False, separators=(',', ':'))
    (Path(__file__).parent / 'skiss-data.js').write_text('// Genererad av bygg_data.py ur data/ (CC BY 4.0) och Natural Earth 5.1.2 (public domain).\nwindow.SKISS=' + js + ';\n', encoding='utf-8')
    print(len(ut), 'platser', len(hand), 'händelser', len(js) // 1024, 'kB')
    print([(p['namn'], p['n']) for p in ut if not p['byggd'] and p['n'] >= 3])


main(sys.argv[1])
