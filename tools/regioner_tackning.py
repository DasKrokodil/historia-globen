#!/usr/bin/env python3
"""Täckning per region: hur många synliga händelser har varje region på första nivån i Natural Earth admin 1? (#579)

Beslutet 2026-11-14 (docs/beslut/2026-11-14-regionniva-per-land.md) säger att ett regionkort bara byggs för en region med
minst fem synliga, källkontrollerade händelser. Verktyget räknar hur många regioner som klarar det i dag och vilka som
ligger närmast. Det läser data/events.json och Natural Earth 1:10m admin 1 (version 5.1.2, public domain) och skriver en
tabell; det ändrar ingenting i data/ (en utväg som pekar in i data/ vägras).

Räknesättet följer placeEvents() i js/place-geo.js så nära som en ren Python-körning går:
  - en händelse räknas om den har en punkt, inte är `draft` och inte har scope "wide" (ett halvklot eller en kultur över
    flera länder räknas inte som regionens händelse); scope "global" har ingen punkt och faller bort av sig själv;
  - punkten ligger inom regionens polygon (hål räknas som utanför), eller, när den ligger utanför alla regioner, inom
    kustmarginalen KUST_KM (20 km, som COAST_MARGIN_KM i js/place-geo.js) från närmaste regions kant: den grova kusten
    ska inte kasta en hamnstad i havet. Marginalen räknas separat (kolumnen `kust`) så att båda talen syns;
  - varje händelse hör till högst en region.
Det som inte efterliknas: grannlandspolygonerna (boundary.neighbours) och platsernas `includeEvents`. En punkt utanför alla
regioner men inom marginalen räknas därför till närmaste region även om den ligger i ett land som saknas i admin 1-filen.

Världsdelen är region() i js/model.js (samma som tools/tackning.py), tillämpad på regionens etikettpunkt (Natural Earths
fält latitude och longitude). Den är grov (Turkiet, Ryssland, Kaukasus) och till för översikten, inte som geografisk sanning.
Perioderna är PERIODS i tools/tackning.py, kategorierna CATEGORIES där.

Valfritt underlag (--lander): lander.json från grenarna inkommande/lander-1 och inkommande/lander-2 (Wikidata, CC0). Då
parar verktyget varje region med dess Wikidata-post (tools/regioner_lander.py: samma ISO 3166-2, annars namn, annars
punkt i polygon) och märker om artikelinledningen finns i mappen bredvid lander.json. Det visar vilka regioners underlag
som saknas.

Användning:
  python3 tools/regioner_tackning.py --ne ne_10m_admin_1_states_provinces.geojson
  python3 tools/regioner_tackning.py --ne NE --md tabell.md --csv regioner.csv --json regioner.json
  python3 tools/regioner_tackning.py --ne NE --lander lander-1=inkommande/lander-1/lander.json \\
      --lander lander-2=inkommande/lander-2/lander.json --csv regioner.csv
Natural Earth hämtas om --ne pekar på en fil som saknas (cirka 40 MB). Kräver bara standardbiblioteket.
"""
import argparse
import csv
import json
import math
import os
import sys
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROT = TOOLS.parent
sys.path.insert(0, str(TOOLS))
import regioner_lander as rl  # noqa: E402
import tackning as tk  # noqa: E402

ADMIN1_URL = rl.ADMIN1_URL
MIN_HANDELSER = 5      # beslutet 2026-11-14: minst fem synliga, källkontrollerade händelser
KUST_KM = 20           # som COAST_MARGIN_KM i js/place-geo.js
KUST_GRAD = 0.35       # rutan runt en punkt som prövas mot kantavstånd (20 km är cirka 0,18° i latitud; luft för lon vid höga lat)
KLASSER = ['5+', '3-4', '1-2', '0']
PERIODER = [p[0] for p in tk.PERIODS]
KATEGORIER = list(tk.CATEGORIES)
VARLDSDELAR = list(tk.REGIONS)


def klass(n):
    """Klass efter antal händelser: '5+', '3-4', '1-2' eller '0'."""
    if n >= MIN_HANDELSER:
        return '5+'
    if n >= 3:
        return '3-4'
    return '1-2' if n >= 1 else '0'


# ---------- Händelser ----------

def las_handelser(vag):
    """Räknebara händelser: punkt, inte draft, inte scope wide (som placeEvents i js/place-geo.js)."""
    with open(vag, encoding='utf-8') as f:
        data = json.load(f)
    ut = []
    stoppade = Counter()
    for e in data['events'] if isinstance(data, dict) else data:
        loc = e.get('location')
        if not loc or loc.get('type') != 'Point':
            stoppade['utan punkt'] += 1
            continue
        if e.get('review') == 'draft':
            stoppade['draft'] += 1
            continue
        if e.get('scope') == 'wide':
            stoppade['scope wide'] += 1
            continue
        lon, lat = loc['coordinates'][:2]
        ut.append({'id': e['id'], 'lon': lon, 'lat': lat, 'start': e['start'], 'category': e['category']})
    return ut, stoppade


# ---------- Regioner ----------

def las_ne(vag):
    if not os.path.exists(vag):
        print(f'hämtar Natural Earth till {vag} …', file=sys.stderr)
        urllib.request.urlretrieve(ADMIN1_URL, vag)
    with open(vag, encoding='utf-8') as f:
        return json.load(f)['features']


def polygoner(geom):
    return geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]


def ruta(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return min(xs), min(ys), max(xs), max(ys)


def bygg_index(features, cell=5.0):
    """Rutnät över polygonernas rutor: {(cx, cy): [(region, polygon, ruta)]}. Varje yttre ring får egen ruta."""
    index = defaultdict(list)
    for r, f in enumerate(features):
        for poly in polygoner(f['geometry']):
            x0, y0, x1, y1 = ruta(poly[0])
            for cx in range(math.floor(x0 / cell), math.floor(x1 / cell) + 1):
                for cy in range(math.floor(y0 / cell), math.floor(y1 / cell) + 1):
                    index[(cx, cy)].append((r, poly, (x0, y0, x1, y1)))
    return index, cell


def i_poly(lon, lat, poly):
    """Punkt i polygon med hål (jämn-udda, som inGeometry i js/place-geo.js)."""
    return rl.i_ring(lon, lat, poly[0]) and not any(rl.i_ring(lon, lat, h) for h in poly[1:])


def kant_km(lon, lat, poly, bast):
    """Kortaste avstånd i km från punkten till polygonens ringar (platt närmevärde, som edgeKm i js/place-geo.js).
    Segment där båda ändpunkterna ligger på ±180 är sömmen vid datumlinjen och räknas inte som kust."""
    k = math.cos(math.radians(lat))
    for ring in poly:
        for i in range(1, len(ring)):
            a, b = ring[i - 1], ring[i]
            if abs(a[0]) == 180 and abs(b[0]) == 180:
                continue
            ax, ay = (a[0] - lon) * k, a[1] - lat
            bx, by = (b[0] - lon) * k, b[1] - lat
            dx, dy = bx - ax, by - ay
            ln = dx * dx + dy * dy
            u = max(0.0, min(1.0, -(ax * dx + ay * dy) / ln)) if ln else 0.0
            d = math.hypot(ax + u * dx, ay + u * dy) * 111.2
            if d < bast:
                bast = d
    return bast


def hitta_region(index, cell, lon, lat):
    """(region, 'polygon' | 'kust' | None, avstånd). Polygon först; annars närmaste kant inom KUST_KM."""
    cx, cy = math.floor(lon / cell), math.floor(lat / cell)
    for r, poly, (x0, y0, x1, y1) in index.get((cx, cy), ()):
        if x0 <= lon <= x1 and y0 <= lat <= y1 and i_poly(lon, lat, poly):
            return r, 'polygon', 0.0
    # kustmarginalen: prova polygoner vars ruta ligger nära (kan ligga i grannrutorna)
    bast, bast_r = float(KUST_KM) + 1e-9, None
    sedda = set()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for r, poly, (x0, y0, x1, y1) in index.get((cx + dx, cy + dy), ()):
                if id(poly) in sedda:
                    continue
                sedda.add(id(poly))
                if x0 - KUST_GRAD <= lon <= x1 + KUST_GRAD and y0 - KUST_GRAD <= lat <= y1 + KUST_GRAD:
                    d = kant_km(lon, lat, poly, bast)
                    if d < bast:
                        bast, bast_r = d, r
    if bast_r is not None:
        return bast_r, 'kust', bast
    return None, None, None


def region_info(f):
    p = f['properties']
    lat, lon = p.get('latitude'), p.get('longitude')
    if lat is None or lon is None:
        x0, y0, x1, y1 = ruta([pt for poly in polygoner(f['geometry']) for pt in poly[0]])
        lon, lat = (x0 + x1) / 2, (y0 + y1) / 2
    return {
        'adm1': p['adm1_code'], 'adm0': p.get('adm0_a3'), 'iso_3166_2': p.get('iso_3166_2'), 'land': p.get('admin'), 'iso_a2': p.get('iso_a2'),
        'namn': p.get('name_en') or p.get('name'), 'namn_sv': p.get('name_sv'), 'typ': p.get('type_en'),
        'land_sv': None, 'landniva': '', 'ensam': False, 'byggd': False, 'huvudstad': '',
        'grupp': p.get('region'),
        'ne_sprak': [l for l in rl.SPRAK if p.get('name_' + l)],
        'varldsdel': tk.region(lat, lon), 'handelser': 0, 'polygon': 0, 'kust': 0,
        'kategori': Counter(), 'period': Counter(), 'ids': [],
    }


def rakna(handelser, features, kust=True):
    """Räknar händelserna per region. Ger (regioner, utanfor): en post per Natural Earth-enhet i filens ordning."""
    regioner = [region_info(f) for f in features]
    antal = Counter(r['adm0'] for r in regioner)
    for r in regioner:
        r['ensam'] = antal[r['adm0']] == 1   # landet har en enda enhet: regionen är landet (Guam, Nordcypern, Västbanken)
    index, cell = bygg_index(features)
    utanfor = []
    for e in handelser:
        r, hur, _ = hitta_region(index, cell, e['lon'], e['lat']) if kust else _bara_polygon(index, cell, e)
        if r is None:
            utanfor.append(e['id'])
            continue
        x = regioner[r]
        x['handelser'] += 1
        x[hur] += 1
        x['kategori'][e['category']] += 1
        x['period'][tk.period_of(e['start'])] += 1
        x['ids'].append(e['id'])
    return regioner, utanfor


def _bara_polygon(index, cell, e):
    cx, cy = math.floor(e['lon'] / cell), math.floor(e['lat'] / cell)
    for r, poly, (x0, y0, x1, y1) in index.get((cx, cy), ()):
        if x0 <= e['lon'] <= x1 and y0 <= e['lat'] <= y1 and i_poly(e['lon'], e['lat'], poly):
            return r, 'polygon', 0.0
    return None, None, None


def slaa_ihop(regioner, lander):
    """Slår ihop enheterna i de angivna länderna (adm0_a3, till exempel FRA,ITA) till Natural Earths fält `region`, nivån ovanför
    (Frankrikes regioner, Italiens regioner). Enheter utan värde i fältet lämnas ensamma. Ger en ny lista med samma fält som
    regionerna (namnet blir regionens), utan kandidatmärken; händelserna räknas i de enheter de redan hör till."""
    grupper = {}
    for r in regioner:
        if r['adm0'] not in lander or not r['grupp']:
            continue
        g = grupper.setdefault((r['adm0'], r['grupp']), {
            'adm1': r['adm0'] + ':' + r['grupp'], 'adm0': r['adm0'], 'land': r['land'], 'land_sv': r['land_sv'],
            'namn': r['grupp'], 'namn_sv': None, 'enheter': 0, 'handelser': 0, 'kategori': Counter(), 'period': Counter(),
            'varldsdel': r['varldsdel'], 'ensam': False, 'byggd': False})
        g['enheter'] += 1
        g['handelser'] += r['handelser']
        g['kategori'].update(r['kategori'])
        g['period'].update(r['period'])
    return sorted(grupper.values(), key=lambda g: (-g['handelser'], g['land'], g['namn']))


# ---------- Underlag (valfritt) ----------

def underlag(regioner, features, lander_args, platser=None):
    """Märker varje region med Wikidata-parning och om artikelinledningen finns. lander_args: ['namn=sökväg', …].
    Sätter också svenskt landsnamn och landets nivå (samma, ne-finare, wd-finare, delvis, olika, se tools/regioner_lander.py),
    och `byggd` för länder vars regioner redan är landskap i data/platser.json (Sverige)."""
    per_land = defaultdict(list)
    for r, f in enumerate(features):
        per_land[f['properties']['iso_a2']].append(r)
    num_till_iso = {}
    for arg in lander_args:
        namn, _, vag = arg.partition('=')
        mapp = Path(vag).parent
        with open(vag, encoding='utf-8') as f:
            lander = json.load(f)['lander']
        for land in lander:
            num_till_iso[str(land['num']).zfill(3)] = land['iso']
            # en Wikidata-post utan etiketter på något språk saknar fältet namn: parningen ska inte falla på den
            land = {**land, 'regioner': [{**r, 'namn': r.get('namn') or {}} for r in land.get('regioner', [])]}
            idx = per_land.get(land['iso'], [])
            ne = [features[i] for i in idx]
            ut = rl.bygg(land, ne)
            for i in idx:
                regioner[i]['land_sv'] = land['namn'].get('sv') or land['namn'].get('en')
                regioner[i]['landniva'] = ut['niva']
            for h in land.get('huvudstader', []):
                # bara nuvarande huvudstäder (någon period utan slutdatum); koordinaten är Wikidatas (CC0)
                pt = rl.punkt(h.get('koord'))
                if not pt or not any(p.get('slut') is None for p in h.get('perioder') or [{}]):
                    continue
                for i in idx:
                    if rl.i_polygon(pt[0], pt[1], features[i]['geometry']):
                        regioner[i]['huvudstad'] = (h.get('namn') or {}).get('sv') or (h.get('namn') or {}).get('en') or '?'
            for rr in ut['regioner']:
                for i in idx:
                    if regioner[i]['adm1'] == rr['adm1']:
                        fil = rr.get('underlag')
                        regioner[i]['underlag'] = {
                            'kalla': namn, 'niva': ut['niva'], 'metod': rr['metod'], 'qid': rr['qid'], 'fil': fil,
                            'sprak': sorted(l for l in rl.SPRAK if (rr.get('namn') or {}).get(l)),
                            'artikel': bool(fil and (mapp / fil).exists()),
                        }
    if platser:
        byggda = byggda_land(platser, num_till_iso)
        for r in regioner:
            r['byggd'] = r['iso_a2'] in byggda
    return regioner


def byggda_land(vag, num_till_iso):
    """ISO-koder för länder vars regioner redan är platser under landet (partOf), till exempel de 25 svenska landskapen."""
    with open(vag, encoding='utf-8') as f:
        platser = json.load(f)['places']
    per_id = {p['id']: p for p in platser}
    ut = set()
    for p in platser:
        if p['type'] != 'country' and p.get('partOf') in per_id:
            ne = (per_id[p['partOf']].get('boundary') or {}).get('ne')
            if ne and str(ne).zfill(3) in num_till_iso:
                ut.add(num_till_iso[str(ne).zfill(3)])
    return ut


# ---------- Rapport ----------

def visa(r):
    return r['namn_sv'] or r['namn']


def land_visa(r):
    return r['land_sv'] or r['land']


def kandidat(r):
    """En region som kan bli regionkort efter antalet händelser: minst fem, inte landet självt och inte redan byggd."""
    return r['handelser'] >= MIN_HANDELSER and not r['ensam'] and not r['byggd']


def md_tabell(rubrik, rader):
    ut = ['| ' + ' | '.join(rubrik) + ' |', '|' + '---|' * len(rubrik)]
    ut += ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rader]
    return ut


def summera(regioner, nyckel):
    ut = defaultdict(Counter)
    for r in regioner:
        ut[r[nyckel]][klass(r['handelser'])] += 1
    return ut


def narmast(regioner, n=50):
    """De n regioner med 1–4 händelser som ligger närmast fem (flest först; lika: fler kategorier, fler perioder, landsnamn).
    Landet självt (en enda enhet) och redan byggda regioner (svenska landskap) tas inte med."""
    kand = [r for r in regioner if 1 <= r['handelser'] < MIN_HANDELSER and not r['ensam'] and not r['byggd']]
    kand.sort(key=lambda r: (-r['handelser'], -len(r['kategori']), -len(r['period']), land_visa(r) or '', visa(r) or ''))
    return kand[:n]


def rapport_md(regioner, utanfor, stoppade, n_nara=50, antal_handelser=None):
    tot = Counter(klass(r['handelser']) for r in regioner)
    kand = [r for r in regioner if kandidat(r)]
    ut = ['# Täckning per region (genererad av tools/regioner_tackning.py)', '',
          f'{len(regioner)} regioner i Natural Earth admin 1, {antal_handelser} räknade händelser; '
          f'{len(utanfor)} av dem ligger utanför alla regioner (till havs eller i land utan polygon). '
          f'Bortsorterade: ' + ', '.join(f'{k} {v}' for k, v in sorted(stoppade.items())) + '.', '',
          '## Hela världen', '']
    ut += md_tabell(['Händelser', 'Regioner'], [(k, tot[k]) for k in KLASSER] + [('Summa', len(regioner))])
    ut += ['', f'Av de {tot["5+"]} regionerna med minst {MIN_HANDELSER} är {tot["5+"] - len(kand)} inte kandidater: '
           f'{sum(1 for r in regioner if r["handelser"] >= MIN_HANDELSER and r["byggd"])} ligger i länder vars regioner redan är '
           f'byggda som landskap, och {sum(1 for r in regioner if r["handelser"] >= MIN_HANDELSER and r["ensam"] and not r["byggd"])} är '
           f'ett lands enda enhet (regionen är landet). Kandidater: {len(kand)}.', '', '## Per världsdel', '']
    sd = summera(regioner, 'varldsdel')
    ut += md_tabell(['Världsdel'] + KLASSER, [(v, *[sd[v][k] for k in KLASSER]) for v in VARLDSDELAR])
    ut += ['', '## Per land (länder med minst en händelse i någon region)', '']
    sl = summera(regioner, 'adm0')
    namn = {r['adm0']: land_visa(r) for r in regioner}
    rader = []
    for iso, c in sl.items():
        if sum(c[k] for k in ('5+', '3-4', '1-2')) == 0:
            continue
        niva = next((r['landniva'] for r in regioner if r['adm0'] == iso), '')
        rader.append((f'{namn[iso]} ({iso})', sum(c.values()), *[c[k] for k in KLASSER], niva))
    rader.sort(key=lambda r: (-r[2], -r[3], -r[4], r[0]))
    ut += md_tabell(['Land', 'Regioner'] + KLASSER + ['Nivå'], rader)
    ut += ['', f'## Regioner med minst {MIN_HANDELSER} händelser', '']
    ut += md_tabell(['Region (adm1)', 'Land', 'Händelser', 'Kategorier', 'Perioder', 'Anm.'],
                    [(f'{visa(r)} ({r["adm1"]})', land_visa(r), r['handelser'], len(r['kategori']), len(r['period']),
                      'landskap byggt' if r['byggd'] else 'landet självt' if r['ensam'] else f'huvudstad: {r["huvudstad"]}' if r['huvudstad'] else '')
                     for r in sorted((r for r in regioner if r['handelser'] >= MIN_HANDELSER), key=lambda r: (-r['handelser'], r['adm1']))])
    ut += ['', f'## De {n_nara} regioner som ligger närmast {MIN_HANDELSER}', '']
    ut += md_tabell(['Region (adm1)', 'Land', 'Händelser', 'Saknas', 'Kategorier', 'Perioder'],
                    [(f'{visa(r)} ({r["adm1"]})', land_visa(r), r['handelser'], MIN_HANDELSER - r['handelser'], len(r['kategori']), len(r['period']))
                     for r in narmast(regioner, n_nara)])
    return '\n'.join(ut) + '\n'


def namn_saknas(r):
    """Språk (av sv, en, de, es, fr) där varken Wikidata-posten eller Natural Earth har något namn. Fylls inte på: appen visar
    `en` och sedan `sv` när ett språk saknas."""
    have = set(r['ne_sprak']) | set((r.get('underlag') or {}).get('sprak', []))
    return [l for l in rl.SPRAK if l not in have]


def csv_rader(regioner, alla=False, minst=1):
    rubrik = (['adm1', 'adm0', 'iso_3166_2', 'land', 'land_sv', 'iso_a2', 'namn', 'namn_sv', 'typ', 'varldsdel', 'handelser', 'polygon', 'kust',
               'klass', 'landniva', 'ensam', 'byggd', 'huvudstad']
              + ['kat_' + k for k in KATEGORIER] + ['per_' + p for p in PERIODER]
              + ['underlag_kalla', 'underlag_niva', 'underlag_metod', 'underlag_artikel', 'namn_saknas'])
    rader = []
    for r in regioner:
        if not alla and r['handelser'] < minst:
            continue
        u = r.get('underlag') or {}
        rader.append([r['adm1'], r['adm0'], r['iso_3166_2'] or '', r['land'], r['land_sv'] or '', r['iso_a2'], r['namn'], r['namn_sv'] or '',
                      r['typ'], r['varldsdel'], r['handelser'], r['polygon'], r['kust'], klass(r['handelser']), r['landniva'],
                      'ja' if r['ensam'] else '', 'ja' if r['byggd'] else '', r['huvudstad']]
                     + [r['kategori'][k] for k in KATEGORIER] + [r['period'][p] for p in PERIODER]
                     + [u.get('kalla', ''), u.get('niva', ''), u.get('metod', ''), {True: 'ja', False: 'nej'}.get(u.get('artikel'), ''),
                        ' '.join(namn_saknas(r))])
    rader.sort(key=lambda x: (-x[10], x[3] or '', x[6] or ''))
    return rubrik, rader


def skyddad_utvag(vag):
    """Verktyget ändrar ingenting i data/: en utväg under data/ vägras."""
    p = Path(vag).resolve()
    if (ROT / 'data') in p.parents:
        sys.exit(f'Vägrar skriva i data/: {vag}. Verktyget skriver bara tabeller utanför data/.')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--ne', required=True, help='ne_10m_admin_1_states_provinces.geojson (hämtas om den saknas)')
    ap.add_argument('--events', default=str(ROT / 'data' / 'events.json'))
    ap.add_argument('--md', help='skriv rapporten som markdown hit (annars till skärmen)')
    ap.add_argument('--csv', help='skriv en rad per region med minst en händelse (se --csv-minst)')
    ap.add_argument('--csv-alla', action='store_true', help='med alla regioner, även tomma')
    ap.add_argument('--csv-minst', type=int, default=1, metavar='N', help='bara regioner med minst N händelser i CSV (standard 1)')
    ap.add_argument('--json', help='skriv alla regioner som JSON')
    ap.add_argument('--nara', type=int, default=50, help='antal regioner i listan närmast fem')
    ap.add_argument('--utan-kust', action='store_true', help='räkna bara punkter inom polygonen, utan kustmarginalen')
    ap.add_argument('--lander', action='append', default=[], metavar='NAMN=lander.json',
                    help='underlag från inkommande/lander-N (kan anges flera gånger)')
    ap.add_argument('--slaihop', metavar='FRA,ITA', help='slå också ihop enheterna i de här länderna (adm0_a3) till Natural Earths fält '
                    '`region` och skriv en extra tabell')
    ap.add_argument('--platser', default=str(ROT / 'data' / 'platser.json'),
                    help='platser.json, för att se vilka länders regioner som redan är byggda (landskap)')
    a = ap.parse_args(argv)
    for vag in (a.md, a.csv, a.json):
        if vag:
            skyddad_utvag(vag)
    handelser, stoppade = las_handelser(a.events)
    features = las_ne(a.ne)
    regioner, utanfor = rakna(handelser, features, kust=not a.utan_kust)
    if a.lander:
        underlag(regioner, features, a.lander, a.platser)
    text = rapport_md(regioner, utanfor, stoppade, a.nara, len(handelser))
    if a.slaihop:
        grupper = slaa_ihop(regioner, {k.strip().upper() for k in a.slaihop.split(',') if k.strip()})
        text += '\n## Sammanslaget till Natural Earths fält `region`\n\n' + '\n'.join(md_tabell(
            ['Region', 'Land', 'Enheter', 'Händelser', 'Kategorier', 'Perioder'],
            [(g['namn'], land_visa(g), g['enheter'], g['handelser'], len(g['kategori']), len(g['period'])) for g in grupper
             if g['handelser'] >= 1])) + '\n'
    if a.md:
        Path(a.md).write_text(text, encoding='utf-8')
    else:
        print(text)
    if a.csv:
        rubrik, rader = csv_rader(regioner, a.csv_alla, a.csv_minst)
        with open(a.csv, 'w', encoding='utf-8', newline='') as f:
            w = csv.writer(f)
            w.writerow(rubrik)
            w.writerows(rader)
    if a.json:
        with open(a.json, 'w', encoding='utf-8') as f:
            json.dump([{**r, 'kategori': dict(r['kategori']), 'period': dict(r['period'])} for r in regioner],
                      f, ensure_ascii=False, indent=1)
    print(f'{sum(1 for r in regioner if r["handelser"] >= MIN_HANDELSER)} av {len(regioner)} regioner har minst '
          f'{MIN_HANDELSER} händelser; {len(utanfor)} händelser utanför alla regioner.', file=sys.stderr)


if __name__ == '__main__':
    main()
