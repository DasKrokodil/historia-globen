#!/usr/bin/env python3
"""Delar data/platser.json i en lista utan gränser och en gränsfil per plats (#4255, beslut 2026-12-20, alternativ A).

Det man redigerar är som förut data/platser.json (källfilen, med gränserna). Skriptet skriver det sidan laddar:

  data/genererat/platser.json        alla platser utan gränsens geometry och neighbours, med härledda fält per plats:
                                     bbox      [väst, syd, öst, nord]: rutan runt gränsen, längdgraderna uppvikta per ring
                                               (rawBox i js/place-geo.js); till för att sålla platser vid ett tryck på kartan
                                     bounds    { west, east, south, north }: samma ruta som placeBounds(place) i js/place-geo.js
                                               (uppvikt kring platsens view.center); till för Platt vy och regionvyn
                                     eventIds  id för händelserna som hör till platsen, exakt som placeEvents(place, events) i
                                               js/place-geo.js räknar dem (gränsen, kustmarginalen, grannländerna, syskonlandskapen,
                                               includeEvents och andra länders includeEvents), alla granskningsnivåer
                                     wholeEvents (bara när listan inte är tom) id för händelserna med scope "place" där platsen är
                                               den minsta platsen som händelsen ligger i (wholePlace i js/region-markers.js)
  data/platser/gransen/<id>.json     platsens gräns: { "place": id, "geometry": … } (GeoJSON i WGS 84, [lon, lat]). Laddas
                                     först när platsen följs, när regionvyn öppnas eller när konturerna syns inzoomat.

Grannländerna (boundary.neighbours) står bara i källfilen: sidan behöver dem inte, eftersom händelserna redan är räknade
(eventIds). Verktyg och prov läser källfilen som förut.

Listan beror på data/events.json: ändras en händelses plats ändras platsernas eventIds. tools/dela_data.py kör därför det här
skriptet också (efter att ha byggt händelserna), och dela_data.py --check och scripts/validate-site.py kontrollerar båda.

  python3 tools/dela_platser.py          skriver om listan och gränsfilerna (och tar bort gränsfiler som inte längre byggs)
  python3 tools/dela_platser.py --check  skriver ingenting, avslutas med kod 1 om något inte stämmer

Reglerna är en exakt översättning av js/place-geo.js; tests/platser-delning.test.mjs visar att JavaScript och Python ger
samma urval för alla platser. Ändras en regel där ändras den här också.
"""
import hashlib
import json
import math
import sys
from pathlib import Path

SRC = 'data/platser.json'
EVENTS = 'data/events.json'
LIST = 'data/genererat/platser.json'
BOUNDARY_DIR = 'data/platser/gransen'
NOTE = ('Genereras av tools/dela_platser.py ur data/platser.json och data/events.json (#4255). Redigera inte här, utan i '
        'data/platser.json, och kör python3 tools/dela_data.py (eller tools/dela_platser.py) igen.')
# Fälten i boundary som bara står i gränsfilen (geometry) eller bara i källfilen (neighbours)
MOVED = ('geometry', 'neighbours')
COAST_MARGIN_KM = 20  # som COAST_MARGIN_KM i js/place-geo.js
VISIBLE = ('source-checked', 'two-sources')  # som isVisibleReview i js/model.js utan "visa utkast"


# ---- geometri: samma räkning som js/place-geo.js -----------------------------------------------------------------------

def js_round(v):
    """Math.round: närmaste heltal, lika långt avrundas uppåt (mot +oändligheten)."""
    f = math.floor(v)
    return f + 1 if v - f >= 0.5 else f


_ring_cache = {}


def unwrapped(ring):
    """Som unwrapped() i js/place-geo.js: (punkter, min, max, syd, nord) med varje punkt på längdgraden närmast den förra."""
    info = _ring_cache.get(id(ring))
    if info is not None and info[0] is ring:
        return info[1]
    prev = None
    lo, hi, south, north = math.inf, -math.inf, math.inf, -math.inf
    changed = False
    pts = []
    for lon, lat in ((p[0], p[1]) for p in ring):
        x = lon if prev is None else lon - 360 * js_round((lon - prev) / 360)
        if x != lon:
            changed = True
        prev = x
        lo = min(lo, x)
        hi = max(hi, x)
        south = min(south, lat)
        north = max(north, lat)
        pts.append((x, lat))
    res = (pts if changed else [(p[0], p[1]) for p in ring], lo, hi, south, north)
    _ring_cache[id(ring)] = (ring, res)
    return res


def in_ring(ring, lon, lat):
    pts, lo, hi, _, _ = unwrapped(ring)
    n = len(pts)
    for shift in (0, 360, -360):
        x = lon + shift
        if x < lo or x > hi:
            continue
        inside = False
        j = n - 1
        for i in range(n):
            xi, yi = pts[i]
            xj, yj = pts[j]
            if (yi > lat) != (yj > lat) and x < (xj - xi) * (lat - yi) / (yj - yi) + xi:
                inside = not inside
            j = i
        if inside:
            return True
    return False


def polygons(geometry):
    return [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates']


def in_geometry(geometry, lon, lat):
    return any(in_ring(poly[0], lon, lat) and not any(in_ring(h, lon, lat) for h in poly[1:]) for poly in polygons(geometry))


def edge_km(geometry, lon, lat, within=math.inf):
    k = math.cos(lat * math.pi / 180)
    best = within
    for poly in polygons(geometry):
        for ring in poly:
            pts, lo, hi, south, north = unwrapped(ring)
            if max(south - lat, lat - north, 0) * 111.2 >= best:
                continue
            for shift in (0, 360, -360):
                px = lon + shift
                if max(lo - px, px - hi, 0) * k * 111.2 >= best:
                    continue
                for i in range(1, len(pts)):
                    if abs(ring[i - 1][0]) == 180 and abs(ring[i][0]) == 180:
                        continue
                    ax = (pts[i - 1][0] - px) * k
                    ay = pts[i - 1][1] - lat
                    bx = (pts[i][0] - px) * k
                    by = pts[i][1] - lat
                    dx = bx - ax
                    dy = by - ay
                    ln = dx * dx + dy * dy
                    u = max(0, min(1, -(ax * dx + ay * dy) / ln)) if ln else 0
                    best = min(best, math.hypot(ax + u * dx, ay + u * dy) * 111.2)
    return best


def raw_box(geometry):
    """rawBox i js/place-geo.js: (väst, öst, syd, nord, yta) ur de uppvikta yttre ringarna."""
    w, e, s, n = math.inf, -math.inf, math.inf, -math.inf
    for poly in polygons(geometry):
        for lon, lat in unwrapped(poly[0])[0]:
            w = min(w, lon)
            e = max(e, lon)
            s = min(s, lat)
            n = max(n, lat)
    return w, e, s, n, (e - w) * (n - s)


def frame_geometry(place):
    """frameGeometry(place) i js/place-geo.js: gränsen utan polygonerna i boundary.frameExclude (#4574)."""
    boxes = place['boundary'].get('frameExclude') or []
    geometry = place['boundary']['geometry']
    if not boxes:
        return geometry
    return {'type': 'MultiPolygon', 'coordinates': [
        poly for poly in polygons(geometry)
        if not any(w <= poly[0][0][0] <= e and s <= poly[0][0][1] <= n for w, s, e, n in boxes)]}


def place_bounds(place):
    """placeBounds(place) i js/place-geo.js (boundsOf kring view.center[1]); % i JavaScript är fmod."""
    center = (place.get('view') or {}).get('center') or []
    c = center[1] if len(center) > 1 and center[1] is not None else 0
    w, e, s, n = math.inf, -math.inf, math.inf, -math.inf
    for poly in polygons(frame_geometry(place)):
        for p in poly[0]:
            lon, lat = p[0], p[1]
            x = c + math.fmod(math.fmod(lon - c + 180, 360) + 360, 360) - 180
            w = min(w, x)
            e = max(e, x)
            s = min(s, lat)
            n = max(n, lat)
    return {'west': w, 'east': e, 'south': s, 'north': n}


class Linked:
    """En plats med det som linkIncludeEvents() i js/place-geo.js sätter: _claimedElsewhere och _siblings."""

    def __init__(self, place):
        self.place = place
        self.id = place['id']
        self.type = place.get('type')
        self.geometry = place['boundary']['geometry']
        self.neighbours = [n['geometry'] for n in place['boundary'].get('neighbours') or []]
        self.include = set(place.get('includeEvents') or [])
        self.elsewhere = None
        self.siblings = []
        self.box = raw_box(self.geometry)

    def in_place(self, lon, lat):
        """inPlace i js/place-geo.js."""
        g = self.geometry
        return in_geometry(g, lon, lat) or (
            edge_km(g, lon, lat, COAST_MARGIN_KM + 1) <= COAST_MARGIN_KM
            and not any(in_geometry(n, lon, lat) for n in self.neighbours)
            and not any(in_geometry(s.geometry, lon, lat) for s in self.siblings))

    def near(self, lon, lat):
        """Snabb sållning: kan punkten ligga inom gränsen eller kustmarginalen? (Ändrar inte svaret, bara hur fort det går.)"""
        w, e, s, n, _ = self.box
        m = (COAST_MARGIN_KM + 1) / 111.2
        if lat < s - m or lat > n + m:
            return False
        k = math.cos(min(abs(lat) + m, 89.9) * math.pi / 180)  # längdgrader per km krymper mot polerna: räkna med den smalaste
        mx = m / max(k, 1e-6)
        return any(w - mx <= lon + shift <= e + mx for shift in (0, 360, -360))


def has_geometry(p):
    return isinstance(p, dict) and isinstance(p.get('id'), str) and bool((p.get('boundary') or {}).get('geometry'))


def link(places):
    """Som loadPlaces + linkIncludeEvents i js/model.js och js/place-geo.js: länkarna räknas bland platserna som får visas.
    Ger {id: Linked} för alla platser med gräns (också utkast, som då länkas mot de synliga platserna)."""
    all_linked = {p['id']: Linked(p) for p in places if has_geometry(p)}
    shown = [all_linked[p['id']] for p in places if has_geometry(p) and p.get('review') in VISIBLE]
    countries = [q for q in shown if q.type == 'country']
    for p in all_linked.values():
        if p.type == 'country':
            p.elsewhere = set().union(*[q.include for q in countries if q.id != p.id])
        if p.place.get('partOf') and p.type not in ('country', 'landskap'):   # en del av ett land räknas som sitt land (#4768, #4786)
            p.elsewhere = set().union(*[q.include for q in countries if q.id != p.place['partOf']])
        if p.type == 'landskap':
            p.siblings = [q for q in shown if q.id != p.id and q.type == 'landskap' and q.place.get('partOf') == p.place.get('partOf')]
    return all_linked, shown


def event_points(events):
    """Händelserna med punkt (_lon och _lat i sidan), i filens ordning."""
    out = []
    for e in events:
        coords = (e.get('location') or {}).get('coordinates')
        if isinstance(e.get('id'), str) and isinstance(coords, list) and len(coords) >= 2 and coords[0] is not None:
            out.append((e, coords[0], coords[1]))
    return out


def place_event_ids(lp, points):
    """placeEvents(place, events) i js/place-geo.js: id i tidsordning (stabil sortering på start)."""
    hits = [e for e, lon, lat in points if e.get('scope') != 'wide' and (
        e['id'] in lp.include or (not (lp.elsewhere and e['id'] in lp.elsewhere) and lp.near(lon, lat) and lp.in_place(lon, lat)))]
    return [e['id'] for e in sorted(hits, key=lambda e: e.get('start', 0))]


def whole_event_ids(shown, points):
    """wholePlace i js/region-markers.js med alla synliga platser: {plats-id: [händelse-id]}."""
    out = {}
    for e, lon, lat in points:
        if e.get('scope') != 'place' or not e.get('locationPrecision'):
            continue
        kind = 'country' if e['locationPrecision'] == 'country' else None
        best, best_area = None, math.inf
        for p in shown:  # smallestPlace i js/place-geo.js
            if kind and p.type != kind:
                continue
            area = p.box[4]
            if area < best_area and p.near(lon, lat) and p.in_place(lon, lat):
                best, best_area = p, area
        if best:
            out.setdefault(best.id, []).append(e['id'])
    return out


# ---- filerna ------------------------------------------------------------------------------------------------------------

def compact(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


_build_cache = {}


def build_from(places_doc, events):
    """{relativ sökväg: innehåll} för listan och gränsfilerna, ur källfilens innehåll och händelserna."""
    key = hashlib.sha256((compact(places_doc) + '\n' + compact(events)).encode()).hexdigest()
    if key in _build_cache:
        return dict(_build_cache[key])
    places = places_doc.get('places') or []
    linked, shown = link(places)
    points = event_points(events)
    whole = whole_event_ids(shown, points)
    out = {}
    items = []
    for p in places:
        item = {k: v for k, v in p.items() if k != 'boundary'}
        if isinstance(p, dict) and isinstance(p.get('boundary'), dict):
            item['boundary'] = {k: v for k, v in p['boundary'].items() if k not in MOVED}
        lp = linked.get(p.get('id')) if isinstance(p, dict) else None
        if lp:
            w, e, s, n, _ = lp.box
            item['bbox'] = [w, s, e, n]
            item['bounds'] = place_bounds(p)
            item['eventIds'] = place_event_ids(lp, points)
            if whole.get(lp.id):
                item['wholeEvents'] = whole[lp.id]
            out[f'{BOUNDARY_DIR}/{lp.id}.json'] = compact({'place': lp.id, 'geometry': lp.geometry}) + '\n'
        items.append(item)
    head = {'note': NOTE, 'schema': places_doc.get('schema')}
    body = ',\n'.join(compact(v) for v in items)
    out[LIST] = '{' + '\n'.join(f'{compact(k)}:{compact(v)},' for k, v in head.items()) + f'\n"places":[\n{body}\n]}}\n'
    _build_cache[key] = dict(out)
    return out


def read_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def build(root, events=None):
    """Filerna ur källfilen under root. events = händelserna (annars data/events.json under root). None utan källfil."""
    root = Path(root)
    if not (root / SRC).is_file():
        return None
    if events is None:
        events = read_json(root / EVENTS).get('events', [])
    return build_from(read_json(root / SRC), events)


def problems(want, root, gen_root=None, hint='python3 tools/dela_platser.py'):
    """Fel som text: filer som saknas, inte stämmer eller inte längre byggs (gränsfiler)."""
    gen_root = Path(gen_root or root)
    errors = []
    for path, text in want.items():
        f = gen_root / path
        if not f.is_file():
            errors.append(f'{path} saknas (kör {hint})')
        elif f.read_text(encoding='utf-8') != text:
            why = ' – den byggs ur data/platser.json och data/events.json; ändra där' if path == LIST else ''
            errors.append(f'{path} stämmer inte med data/platser.json och data/events.json (kör {hint}){why}')
    d = gen_root / BOUNDARY_DIR
    if d.is_dir():
        for f in sorted(d.glob('*.json')):
            rel = f.relative_to(gen_root).as_posix()
            if rel not in want:
                errors.append(f'{rel} genereras inte längre (ta bort filen, eller kör {hint})')
    return errors


def check(root, gen_root=None, events=None):
    want = build(root, events)
    return [] if want is None else problems(want, root, gen_root)


def write(root, files):
    """Skriver filerna och tar bort gränsfiler som inte längre byggs. Ger raderna att skriva ut."""
    root = Path(root)
    (root / BOUNDARY_DIR).mkdir(parents=True, exist_ok=True)
    for old in (root / BOUNDARY_DIR).glob('*.json'):
        if old.relative_to(root).as_posix() not in files:
            old.unlink()
    changed = 0
    for path, text in files.items():
        f = root / path
        f.parent.mkdir(parents=True, exist_ok=True)
        if not f.is_file() or f.read_text(encoding='utf-8') != text:
            f.write_text(text, encoding='utf-8')
            changed += 1
    n = sum(1 for p in files if p.startswith(BOUNDARY_DIR))
    size = sum(len(t.encode()) for p, t in files.items() if p.startswith(BOUNDARY_DIR))
    return [f'{LIST}: {len(files[LIST].encode()):>8} byte',
            f'{BOUNDARY_DIR}/: {n} filer, {size} byte ({changed} filer ändrade)']


def main():
    root = Path(__file__).resolve().parent.parent
    if '--check' in sys.argv[1:]:
        errors = check(root)
        for e in errors:
            print(f'dela_platser: {e}', file=sys.stderr)
        sys.exit(1 if errors else 0)
    files = build(root)
    if files is None:
        print(f'dela_platser: {SRC} saknas', file=sys.stderr)
        sys.exit(1)
    for line in write(root, files):
        print(line)


if __name__ == '__main__':
    main()
