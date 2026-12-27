#!/usr/bin/env python3
"""Bygger data/jordens-bergskedjor.json: var bergskedjorna i turen Bergskedjorna reser sig ligger vid varje kartsteg (#4720).

Läget kommer ur två källor och skrivs aldrig för hand:
  1. bergskedjans yta i dag ur Natural Earth 1:10m (ne_10m_geography_regions_polys, public domain). Ytan skärs tvärs över sin
     längsta riktning i lika många delar; mitten av varje snitt är en punkt på linjen och halva snittet är bredden (grader).
  2. punkterna roteras till varje kartsteg från spannets början till i dag med samma plattmodell som kartan (tools/forntida_rotation.py).
     Hela kedjan följer en platta, den som står i urvalet, så att formen inte slits isär mellan två plattor.

    python3 tools/jordens_bergskedjor.py --modell MAPP --regioner ne_10m_geography_regions_polys.geojson

Spannet, källorna och plattan läses ur data/utkast/jordens-historia/urval-bergskedjor.json. Höjder finns inte i datan.
"""
import argparse
import json
import math
import sys
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROT / 'tools'))
import forntida_rotation as fr  # noqa: E402

URVAL = ROT / 'data/utkast/jordens-historia/urval-bergskedjor.json'
STEG = ROT / 'data/forntida-kartsteg.json'
UT = ROT / 'data/jordens-bergskedjor.json'


def linje(ring, delar):
    """Mittlinjen genom en ring [[lng, lat], ...]: [[lng, lat, halv bredd i grader], ...], från väst till öst."""
    lat0 = sum(p[1] for p in ring) / len(ring)
    k = math.cos(math.radians(lat0))
    xy = [(p[0] * k, p[1]) for p in ring]
    mx, my = sum(p[0] for p in xy) / len(xy), sum(p[1] for p in xy) / len(xy)
    sxx = sum((x - mx) ** 2 for x, _ in xy)
    syy = sum((y - my) ** 2 for _, y in xy)
    sxy = sum((x - mx) * (y - my) for x, y in xy)
    v = 0.5 * math.atan2(2 * sxy, sxx - syy)  # huvudaxelns riktning
    c, s = math.cos(v), math.sin(v)
    if c < 0:
        c, s = -c, -s
    uw = [((x - mx) * c + (y - my) * s, -(x - mx) * s + (y - my) * c) for x, y in xy]
    lo, hi = min(u for u, _ in uw), max(u for u, _ in uw)
    ut = []
    for i in range(delar):
        u = lo + (hi - lo) * (i + 0.5) / delar
        snitt = []
        for a, b in zip(uw, uw[1:] + uw[:1]):
            if (a[0] < u) != (b[0] < u):
                snitt.append(a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]))
        w, halv = (min(snitt) + max(snitt)) / 2, (max(snitt) - min(snitt)) / 2
        ut.append([round((mx + u * c - w * s) / k, 2), round(my + u * s + w * c, 2), round(halv, 2)])
    return ut


def bygg(urval, regioner, modell, steg, delar=12):
    ytor = {f['properties'].get('WIKIDATAID'): f for f in regioner['features'] if f['properties'].get('FEATURECLA') == 'Range/mtn'}
    items = []
    for b in urval['bergskedjor']:
        geom = ytor[b['qid']]['geometry']
        if geom['type'] != 'Polygon':
            raise fr.Fel(f"{b['id']}: ytan är {geom['type']}, väntade Polygon")
        nu = linje(geom['coordinates'][0][:-1], delar)
        lage = {}
        for ma in [m for m in steg if m <= b['spann']['oldest']]:
            rad = []
            for lng, lat, halv in nu:
                p = fr.rotera(modell, lng, lat, ma, platta=b['platta'])
                if p is None:
                    raise fr.Fel(f"{b['id']}: ingen rotation för plattan {b['platta']} vid {ma} Ma")
                rad.append([round(p[0], 2), round(p[1], 2), halv])
            lage[str(ma)] = rad
        items.append({'id': b['id'], 'qid': b['qid'], 'name': b['namn'], 'span': b['spann'], 'plate': b['platta'],
                      'sources': b['kallor'] + ['natural-earth-bergskedjor', 'paleocoastlines-v7-3'], 'review': b['review'], 'lines': lage})
    return {'schema': 'historia-globen/jordens-bergskedjor@1',
            'note': 'Bergskedjornas mittlinje [longitud, latitud, halv bredd i grader] per kartsteg (miljoner år före nutid). Läget är dagens yta ur Natural Earth, roterad med kartans plattmodell: '
                    'en rekonstruktion, inte bergskedjans verkliga utbredning då. Höjder finns inte. Byggd av tools/jordens_bergskedjor.py, skrivs aldrig för hand (#4720).',
            'items': items}


def skriv(doc):
    """JSON med en rad per bergskedja."""
    huvud = ''.join(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in doc.items() if k != 'items')
    rader = ',\n'.join('  ' + json.dumps(i, ensure_ascii=False) for i in doc['items'])
    return '{\n' + huvud + ' "items": [\n' + rader + '\n ]\n}\n'


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--modell', required=True)
    p.add_argument('--regioner', required=True)
    p.add_argument('--ut', default=str(UT))
    a = p.parse_args()
    las = lambda f: json.loads(Path(f).read_text(encoding='utf8'))  # noqa: E731
    doc = bygg(las(URVAL), las(a.regioner), fr.las_modell(a.modell), las(STEG)['steps'])
    Path(a.ut).write_text(skriv(doc), encoding='utf8')
    print(f"{a.ut}: {', '.join(f'{i['id']} {len(i['lines'])} kartsteg' for i in doc['items'])}")


if __name__ == '__main__':
    main()
