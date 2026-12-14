#!/usr/bin/env python3
"""Förbered regionlistor för länder med landkort (#3674).

Underlaget är lander.json från grenen inkommande/lander-2 (Wikidata, CC0: regionerna på första nivån per land,
namn på fem språk, ISO 3166-2, koordinat) och Natural Earth 1:10m admin 1, version 5.1.2 (public domain), som
redan avgör vilka gränser appen ritar (tools/platser_gransar.py). Verktyget parar ihop varje Wikidata-region med
en Natural Earth-enhet och skriver data/utkast/regioner/<ISO>.json (läses inte av appen) plus en tabell.

Parning, i den här ordningen, och aldrig två på samma enhet:
  1. samma ISO 3166-2-kod,
  2. samma namn (utan accenter, versaler och ord som region, county, province),
  3. Wikidatas koordinat ligger i enhetens polygon (bara när listorna är lika långa: 0,8–1,25 gånger, annars
     skulle en region hamna i en av flera mindre enheter). Märks "osaker" i listan.

Nivån avgörs av hur många som paras ihop:
  samma     minst 90 % av båda listorna paras ihop
  ne-finare Wikidata-listan paras, men Natural Earth har fler enheter (kommuner, län under regioner)
  wd-finare Natural Earth paras, men Wikidata har fler (till exempel kommuner)
  delvis    minst 60 % av båda listorna paras ihop: paren skrivs, resten listas öppet som bara i ena källan
  olika     för få paras: listorna avser olika nivåer. Ingen koppling skrivs, och landet lämnas till
            DasKrokodil. Inga regioner hittas på.

Inget i listan är ur minnet: varje fält kommer ur en av de två källorna (fältet "kalla" säger vilken).
Artikelinledningarna från Wikipedia kopieras inte; bara filnamnet i inkommande-mappen anges som underlag.

Användning:
  python3 tools/regioner_lander.py --lander inkommande/lander-2/lander.json --ne ne_10m_admin_1_states_provinces.geojson
  (Natural Earth hämtas om --ne pekar på en fil som saknas: se ADMIN1_URL.)
"""
import argparse
import json
import os
import re
import sys
import unicodedata
import urllib.request
from collections import Counter

ADMIN1_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_1_states_provinces.geojson'
SPRAK = ('sv', 'en', 'de', 'es', 'fr')
ORD = re.compile(r'\b(region|regional|county|province|provincia|district|prefecture|state|municipality|governorate|'
                 r'department|canton|kraj|voivodeship|oblast|city|of|the|de|du|des|la|le|autonomous|'
                 r'metropolitan|administrative|capital|territory)\b')
GRANS_LIKA = (0.8, 1.25)   # punkt-i-polygon bara när antalen är så här lika
MIN_ANDEL = 0.9
DELVIS_ANDEL = 0.6


def norm(s):
    s = unicodedata.normalize('NFKD', s or '')
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r'[^a-z0-9 ]+', ' ', s)
    s = ORD.sub(' ', s)
    return ' '.join(s.split())


def ne_namn(p):
    # bara Natural Earths egna namn, inte name_alt: där ligger även namn på andra enheter (Förbundet Bosnien och
    # Hercegovina står som alternativnamn på en kanton) och det gav felparningar
    ut = {norm(p.get(k)) for k in ('name', 'name_en', 'name_sv', 'name_de', 'name_fr', 'name_es', 'name_local')}
    ut.discard('')
    return ut


def wd_namn(r):
    ut = {norm(v) for v in r['namn'].values()}
    ut.discard('')
    return ut


def kommun_mot_region(w_namn_en, ne_typ):
    """En kommun i Wikidata får inte paras med en enhet som Natural Earth kallar något annat än kommun
    (Litauens kommuner mot länen, Nordmakedoniens kommuner mot statistiska regioner)."""
    t = (ne_typ or '').lower()
    return 'municipality' in (w_namn_en or '').lower() and not ('municipality' in t or 'commune' in t or 'city' in t)


def ringar(geom):
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    return polys


def i_ring(x, y, ring):
    inne = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inne = not inne
        j = i
    return inne


def i_polygon(x, y, geom):
    for poly in ringar(geom):
        if i_ring(x, y, poly[0]) and not any(i_ring(x, y, h) for h in poly[1:]):
            return True
    return False


def bbox(geom):
    xs = [p[0] for poly in ringar(geom) for p in poly[0]]
    ys = [p[1] for poly in ringar(geom) for p in poly[0]]
    return min(xs), min(ys), max(xs), max(ys)


def punkt(wkt):
    m = re.match(r'Point\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)', wkt or '')
    return (float(m.group(1)), float(m.group(2))) if m else None


def para(wd, ne):
    """Returnerar {index i wd: (index i ne, metod)}."""
    par = {}
    tagna = set()
    # 1. ISO
    ne_iso = {}
    for j, f in enumerate(ne):
        k = f['properties'].get('iso_3166_2')
        if k:
            ne_iso.setdefault(k, []).append(j)
    for i, r in enumerate(wd):
        c = ne_iso.get(r.get('P300'), [])
        if len(c) == 1 and c[0] not in tagna:
            par[i] = (c[0], 'iso'); tagna.add(c[0])
    # 2. namn, bara när det ger en enda träff
    nn = [ne_namn(f['properties']) for f in ne]
    for i, r in enumerate(wd):
        if i in par:
            continue
        c = [j for j in range(len(ne)) if j not in tagna and nn[j] & wd_namn(r)
             and not kommun_mot_region(r['namn'].get('en'), ne[j]['properties'].get('type_en'))]
        if len(c) == 1:
            par[i] = (c[0], 'namn'); tagna.add(c[0])
    # 3. punkt i polygon
    if wd and GRANS_LIKA[0] <= len(ne) / len(wd) <= GRANS_LIKA[1]:
        boxar = {}
        for i, r in enumerate(wd):
            if i in par:
                continue
            pt = punkt(r.get('P625'))
            if not pt:
                continue
            c = []
            for j, f in enumerate(ne):
                if j in tagna:
                    continue
                if j not in boxar:
                    boxar[j] = bbox(f['geometry'])
                b = boxar[j]
                if b[0] <= pt[0] <= b[2] and b[1] <= pt[1] <= b[3] and i_polygon(pt[0], pt[1], f['geometry']):
                    c.append(j)
            if len(c) == 1:
                par[i] = (c[0], 'punkt'); tagna.add(c[0])
    return par


def niva(n_wd, n_ne, n_par):
    if not n_wd or not n_ne:
        return 'olika'
    a, b = n_par / n_wd, n_par / n_ne
    if a >= MIN_ANDEL and b >= MIN_ANDEL:
        return 'samma'
    if a >= MIN_ANDEL:
        return 'ne-finare'
    if b >= MIN_ANDEL:
        return 'wd-finare'
    if a >= DELVIS_ANDEL and b >= DELVIS_ANDEL:
        return 'delvis'
    return 'olika'


def bygg(land, ne_land):
    wd = land['regioner']
    par = para(wd, ne_land)
    n = niva(len(wd), len(ne_land), len(par))
    ut = {
        'schema': 'historia-globen/regioner-utkast@1',
        'land': land['iso'], 'qid': land['qid'], 'namn': land['namn'],
        'kalla': 'Wikidata (CC0) via inkommande/lander-2 och Natural Earth 1:10m admin 1, 5.1.2 (public domain)',
        'niva': n, 'antalWikidata': len(wd), 'antalNaturalEarth': len(ne_land), 'antalParade': len(par),
        'regioner': [], 'barWikidata': [], 'barNaturalEarth': [],
    }
    if n == 'olika':
        ut['anmarkning'] = ('Wikidata-listan och Natural Earth avser olika nivåer. Ingen koppling skrivs; '
                            'DasKrokodil avgör nivån.')
    tagna = {j for j, _ in par.values()}
    for i, r in enumerate(wd):
        if n != 'olika' and i in par:
            j, metod = par[i]
            p = ne_land[j]['properties']
            ut['regioner'].append({
                'adm1': p['adm1_code'], 'iso': p.get('iso_3166_2'), 'namnNE': p.get('name'),
                'typ': p.get('type_en'), 'qid': r['qid'], 'namn': r['namn'], 'koord': r.get('P625'),
                'metod': metod if metod != 'punkt' else 'punkt-osaker',
                'underlag': r.get('wikipediaFil'),
            })
        else:
            ut['barWikidata'].append({'qid': r['qid'], 'iso': r.get('P300'), 'namn': r['namn'].get('en') or next(iter(r['namn'].values()), None)})
    for j, f in enumerate(ne_land):
        if n == 'olika' or j not in tagna:
            p = f['properties']
            ut['barNaturalEarth'].append({'adm1': p['adm1_code'], 'iso': p.get('iso_3166_2'), 'namn': p.get('name'), 'typ': p.get('type_en')})
    return ut


def las_ne(vag):
    if not os.path.exists(vag):
        print(f'hämtar Natural Earth till {vag} …', file=sys.stderr)
        urllib.request.urlretrieve(ADMIN1_URL, vag)
    with open(vag, encoding='utf-8') as f:
        return json.load(f)['features']


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--lander', required=True, help='lander.json från inkommande/lander-2')
    ap.add_argument('--ne', required=True, help='ne_10m_admin_1_states_provinces.geojson (hämtas om den saknas)')
    ap.add_argument('--ut', default='data/utkast/regioner')
    ap.add_argument('--tabell', default=None, help='skriv tabellen som markdown hit')
    a = ap.parse_args()
    with open(a.lander, encoding='utf-8') as f:
        lander = json.load(f)['lander']
    ne = las_ne(a.ne)
    per = {}
    for f in ne:
        per.setdefault(f['properties']['iso_a2'], []).append(f)
    os.makedirs(a.ut, exist_ok=True)
    rader = []
    for land in sorted(lander, key=lambda x: x['iso']):
        ut = bygg(land, per.get(land['iso'], []))
        with open(os.path.join(a.ut, land['iso'] + '.json'), 'w', encoding='utf-8') as f:
            json.dump(ut, f, ensure_ascii=False, indent=1)
            f.write('\n')
        m = Counter(r['metod'] for r in ut['regioner'])
        rader.append((land['iso'], land['namn']['sv'], ut['niva'], ut['antalWikidata'], ut['antalNaturalEarth'],
                      ut['antalParade'], m.get('punkt-osaker', 0), len(ut['barWikidata']), len(ut['barNaturalEarth'])))
    tab = ['| Land | Nivå | Wikidata | Natural Earth | Parade | Osäkra (punkt) | Bara Wikidata | Bara NE |', '|---|---|---|---|---|---|---|---|']
    for iso, namn, n, w, e, p, o, bw, bn in rader:
        tab.append(f'| {namn} ({iso}) | {n} | {w} | {e} | {p} | {o} | {bw} | {bn} |')
    text = '\n'.join(tab)
    if a.tabell:
        with open(a.tabell, 'w', encoding='utf-8') as f:
            f.write(text + '\n')
    print(text)
    print(Counter(r[2] for r in rader), file=sys.stderr)


if __name__ == '__main__':
    main()
