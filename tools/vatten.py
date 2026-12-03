#!/usr/bin/env python3
"""Sjöar och floder för platsens karta (#2699, del av #2556): data/vatten.json ur Natural Earth 1:10m (public domain, källan
natural-earth-vatten i data/sources.json).

Körs för hand: python3 tools/vatten.py [mapp med nedladdade filer]
Utan argument hämtas de fyra filerna ur natural-earth-vector v5.1.2 (cirka 16 MB). Med en mapp läses filerna därifrån, med samma
namn som nedan (ne_10m_lakes.geojson och så vidare). Indata behandlas som data, inte som kod.

Filerna: ne_10m_lakes (sjöar), ne_10m_lakes_europe (fler och mindre sjöar i Europa), ne_10m_rivers_lake_centerlines (floder,
scalerank 0-10) och ne_10m_rivers_europe (mindre floder i Europa, scalerank 10-12). Sjöarnas mittlinjer ("Lake Centerline") tas
inte med; sjön ritas som yta.

Urval: bara det som ligger inom ramen runt en plats med platsens karta (platsens ruta med marginalen FRAME_SHARE åt varje håll; samma
ram som tools/ortnamn.py räknar). Platser som är större än MAX_GROUND grader på marken har ingen sådan karta.
Sjöar tas med hela om någon punkt ligger i en ram; linjer klipps så att bara de delar som ligger i en ram finns kvar.

Formatet: som data/land.json, banor i bildrymden 4096 × 2048 (ekvirektangulär, x = (lon + 180) / 360 · 4096, y = (90 - lat) / 180 · 2048),
med relativa kommandon och två decimaler (cirka 100 m), så att filen blir liten och ritas med Path2D. Linjerna förenklas med
Douglas–Peucker (TOLERANCE_DEG). Floder delas i tre klasser (rivers.major, mid, minor) efter Natural Earths scalerank, så att
ritningen kan ge dem olika tjocklek. En omkörning ger tom diff.
"""
import json
import math
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ortnamn  # noqa: E402  (ramen runt en plats; importen hämtar ingenting)

BASE = ortnamn.BASE
FILES = ('ne_10m_lakes', 'ne_10m_lakes_europe', 'ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe')
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'vatten.json'
SOURCE = 'natural-earth-vatten'
W, H = 4096, 2048
MAX_GROUND = 15      # grader på marken: större platser får ingen platsens karta
FRAME_SHARE = 0.7    # marginal runt rutan, andel av rutans längsta sida
TOLERANCE_DEG = 0.004
MIN_LAKE_DEG2 = 0.0  # inga sjöar sållas bort på storlek: ramen är redan liten
MAJOR, MID = 4, 7    # scalerank för floder: <= MAJOR stor, <= MID mellan, resten liten (Europas mindre floder är 10-12)


def load(cache, name):
    if cache:
        return json.loads((Path(cache) / f'{name}.geojson').read_text(encoding='utf-8'))
    with urllib.request.urlopen(f'{BASE}{name}.geojson', timeout=300) as r:
        return json.load(r)


def frames():
    """Ramarna [väst, syd, öst, nord] för platser med platsens karta, utvikta (öst kan vara över 180)."""
    out = []
    for p in json.loads((ROOT / 'data' / 'platser.json').read_text(encoding='utf-8'))['places']:
        fr, box, _ = ortnamn.frame(p, FRAME_SHARE)
        lat0 = math.radians((box[1] + box[3]) / 2)
        ground = max((box[2] - box[0]) * math.cos(lat0), box[3] - box[1])
        if ground <= MAX_GROUND:
            out.append(fr)
    return out


def inside(pt, fr):
    lon, lat = pt
    return fr[1] <= lat <= fr[3] and any(fr[0] <= lon + k <= fr[2] for k in (0, 360, -360))


def in_any(pt, frs):
    return any(inside(pt, fr) for fr in frs)


def dp(pts, tol):
    """Douglas–Peucker, utan rekursion."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy)
        far, idx = 0.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = math.hypot(px - ax, py - ay) if norm == 0 else abs(dx * (ay - py) - (ax - px) * dy) / norm
            if d > far:
                far, idx = d, i
        if far > tol:
            keep[idx] = True
            stack += [(a, idx), (idx, b)]
    return [p for p, k in zip(pts, keep) if k]


def px(pt):
    return ((pt[0] + 180) / 360 * W, (90 - pt[1]) / 180 * H)


def path_of(rings, closed):
    """SVG-bana med relativa kommandon och två decimaler; samma avrundning ger samma resultat vid varje körning."""
    out = []
    for ring in rings:
        pts = [px(p) for p in ring]
        x0, y0 = round(pts[0][0], 2), round(pts[0][1], 2)
        seg = [f'M{x0:g} {y0:g}']
        cx, cy = x0, y0
        for x, y in pts[1:]:
            x, y = round(x, 2), round(y, 2)
            dx, dy = round(x - cx, 2), round(y - cy, 2)
            if dx or dy:
                seg.append(f'l{dx:g} {dy:g}')
            cx, cy = x, y
        if closed:
            seg.append('z')
        if len(seg) > (2 if closed else 1):
            out.append(''.join(seg))
    return ''.join(out)


def lines_of(geom):
    if not geom or not geom.get('coordinates'):
        return []
    return [geom['coordinates']] if geom['type'] == 'LineString' else list(geom['coordinates'])


def polys_of(geom):
    if not geom or not geom.get('coordinates'):
        return []
    return [geom['coordinates']] if geom['type'] == 'Polygon' else list(geom['coordinates'])


def unwrap(ring):
    """Längdgraderna uppvikta så att ringen inte hoppar över datumlinjen."""
    out, prev = [], None
    for lon, lat in ring:
        if prev is not None:
            while lon - prev > 180:
                lon -= 360
            while prev - lon > 180:
                lon += 360
        out.append((lon, lat))
        prev = lon
    return out


def to_world(pt):
    """Längdgrad tillbaka till -180...180 (ramarna kan vara över 180, ringarna ska ritas på kartan)."""
    lon, lat = pt
    return ((lon + 180) % 360 - 180, lat)


def clip_line(line, frs):
    """De delar av linjen som ligger i en ram, med en punkt före och efter så att linjen når ramens kant."""
    pts = unwrap(line)
    flags = [in_any(p, frs) for p in pts]
    runs, cur = [], None
    for i, (p, f) in enumerate(zip(pts, flags)):
        if f:
            if cur is None:
                cur = [pts[i - 1]] if i > 0 else []
            cur.append(p)
        elif cur is not None:
            cur.append(p)
            runs.append(cur)
            cur = None
    if cur:
        runs.append(cur)
    return runs


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    frs = frames()
    lakes, rivers = [], {'major': [], 'mid': [], 'minor': []}
    for name in ('ne_10m_lakes', 'ne_10m_lakes_europe'):
        for f in load(cache, name)['features']:
            for poly in polys_of(f['geometry']):
                outer = unwrap(poly[0])
                if not any(in_any(p, frs) for p in outer):
                    # en sjö vars ytterkant ligger helt utanför men som täcker en ram (ingen sådan finns i Natural Earth)
                    continue
                rings = [[p for p in dp(unwrap(r), TOLERANCE_DEG)] for r in poly]
                rings = [[to_world(p) for p in r] for r in rings if len(r) >= 4]
                lakes.append(rings)
    for name in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
        for f in load(cache, name)['features']:
            props = f['properties']
            if props.get('featurecla') == 'Lake Centerline':
                continue
            rank = props.get('scalerank')
            rank = 12 if rank is None else rank
            cls = 'major' if rank <= MAJOR else 'mid' if rank <= MID else 'minor'
            for line in lines_of(f['geometry']):
                for run in clip_line(line, frs):
                    run = dp(run, TOLERANCE_DEG)
                    if len(run) >= 2:
                        rivers[cls].append([to_world(p) for p in run])
    # Natural Earths sjöringar är ytterring plus hål; path_of skriver varje ring som en egen delbana, och fyllningen
    # ritas med evenodd så att hålen (öar i sjöar) blir öppna
    lake_path = ''.join(path_of(rings, True) for rings in lakes)
    doc = {
        'schema': 'historia-globen/vatten@1',
        'source': SOURCE,
        'note': ('Sjöar och floder ur Natural Earth 1:10m (natural-earth-vector v5.1.2, public domain), uttagna med tools/vatten.py '
                 'för ramen runt platser med platsens karta. Dagens vatten, inte tidens. Banor i bildrymden 4096 x 2048, '
                 'relativa kommandon; lakes ritas med evenodd.'),
        'width': W,
        'height': H,
        'lakes': lake_path,
        'rivers': {k: path_of(v, False) for k, v in rivers.items()},
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f'{len(frs)} ramar, {len(lakes)} sjöar, floder {({k: len(v) for k, v in rivers.items()})}, {OUT.stat().st_size / 1024:.0f} kB')


if __name__ == '__main__':
    main()
