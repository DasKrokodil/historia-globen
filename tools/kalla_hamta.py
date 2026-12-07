#!/usr/bin/env python3
"""Gemensam hämtning av källfakta med cache, och jämförelse mellan utkast och källa (#2631, #2630).

Bara standardbiblioteket. Skriver aldrig i data/; cachen ligger utanför repot.

  python3 tools/kalla_hamta.py hamta <https-adress> [--ny]
      Hämtar en adress (cachad i 30 dagar) och skriver svaret på stdout.
  python3 tools/kalla_hamta.py wikidata Q123 Q456 ... [--ny]
      Hämtar flera Wikidata-poster i samma anrop (högst 50 per anrop) och skriver JSON:
      etikett, start/slut/tidpunkt som astronomiskt år (Wikidata saknar år 0: år före vår tideräkning får +1)
      och koordinat [longitud, latitud].
  python3 tools/kalla_hamta.py jamfor <utkast.json> [--ny] [--tolerans-grader 0.5]
      Utkast = lista av {"id", "qid", "start", "end", "lon", "lat"} (alla utom id och qid valfria). Hämtar posterna i ett
      anrop och listar varje avvikelse mellan utkastet och källan. Avslutar med 1 vid avvikelse, 2 om en post saknas.
      Verktyget skriver aldrig om utkastet: man rättar efter källans värde och öppnar källsidan innan source-checked.

Gemensamma flaggor: --cache-dir (standard ~/.cache/historia-globen/kalla_hamta), --ingen-cache, --ny (hämta om).
"""
import argparse
import hashlib
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

USER_AGENT = 'historia-globen-kalla-hamta/1.0 (https://github.com/DasKrokodil/historia-globen)'
TTL = 30 * 24 * 3600
ANROP_MAX = 50
TIMEOUT = 30
API = 'https://www.wikidata.org/w/api.php'
EGENSKAPER = {'start': 'P580', 'tidpunkt': 'P585', 'grundad': 'P571', 'slut': 'P582', 'upplost': 'P576', 'plats': 'P625'}


def urllib_transport(url, headers, timeout):
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


class Hamtare:
    """Hämtar adresser med cache. Transport och klocka kan bytas i prov."""

    def __init__(self, cache_dir=None, ny=False, transport=urllib_transport, klocka=time.time):
        self.cache_dir = Path(cache_dir) if cache_dir else None
        self.ny, self.transport, self.klocka = ny, transport, klocka
        self.nat_anrop = 0

    def _fil(self, url):
        return self.cache_dir / (hashlib.sha256(url.encode('utf-8')).hexdigest() + '.bin') if self.cache_dir else None

    def hamta(self, url):
        if not url.startswith('https://'):
            raise ValueError('bara https-adresser')
        f = self._fil(url)
        if f is not None and not self.ny and f.exists() and self.klocka() - f.stat().st_mtime < TTL:
            return f.read_bytes()
        self.nat_anrop += 1
        body = self.transport(url, {'User-Agent': USER_AGENT, 'Accept-Encoding': 'identity'}, TIMEOUT)
        if f is not None:
            f.parent.mkdir(parents=True, exist_ok=True)
            tmp = f.with_suffix('.tmp')
            tmp.write_bytes(body)
            os.replace(tmp, f)
        return body


def wd_ar(tid):
    """Wikidatas tidssträng ('+1066-00-00T00:00:00Z', '-0490-...') till astronomiskt år. Före vår tideräkning läggs 1 till."""
    s = tid.lstrip('+')
    neg = s.startswith('-')
    ar = int(s[1:5] if neg else s[:4])
    if neg:
        ar = -ar
        return ar + 1
    return ar


def _forsta(claims, prop):
    for c in claims.get(prop, []):
        v = c.get('mainsnak', {}).get('datavalue', {}).get('value')
        if v is not None and c.get('rank') != 'deprecated':
            return v
    return None


def tolka_post(ent):
    """En Wikidata-post till {etikett, start, slut, lon, lat} (None där källan saknar värde)."""
    cl = ent.get('claims', {})
    lab = ent.get('labels', {})
    ut = {'etikett': (lab.get('sv') or lab.get('en') or {}).get('value')}
    t = {k: _forsta(cl, p) for k, p in EGENSKAPER.items()}
    for ut_nyckel, ordning in (('start', ('start', 'tidpunkt', 'grundad')), ('slut', ('slut', 'upplost', 'tidpunkt'))):
        v = next((t[k] for k in ordning if t[k]), None)
        ut[ut_nyckel] = wd_ar(v['time']) if v else None
    p = t['plats']
    ut['lon'], ut['lat'] = (p['longitude'], p['latitude']) if p else (None, None)
    return ut


def hamta_wikidata(hamtare, qids):
    """Många poster, högst ANROP_MAX per nätanrop. Saknade poster får värdet None."""
    ut = {}
    qids = list(dict.fromkeys(qids))
    for i in range(0, len(qids), ANROP_MAX):
        grupp = qids[i:i + ANROP_MAX]
        url = API + '?' + urllib.parse.urlencode({
            'action': 'wbgetentities', 'ids': '|'.join(grupp), 'props': 'labels|claims',
            'languages': 'sv|en', 'format': 'json'})
        d = json.loads(hamtare.hamta(url))
        for q in grupp:
            e = d.get('entities', {}).get(q)
            ut[q] = tolka_post(e) if e and 'missing' not in e else None
    return ut


def jamfor(utkast, kalla, tolerans=0.5):
    """Lista av avvikelser (id, fält, utkast, källa). Källan saknar post eller värde: avvikelse med källa None."""
    av = []
    for u in utkast:
        k = kalla.get(u['qid'])
        if k is None:
            av.append((u['id'], 'post', u['qid'], None))
            continue
        for f in ('start', 'end', 'lon', 'lat'):
            if u.get(f) is None:
                continue
            kf = k['slut' if f == 'end' else f]
            if kf is None:
                av.append((u['id'], f, u[f], None))
            elif f in ('lon', 'lat'):
                if abs(u[f] - kf) > tolerans:
                    av.append((u['id'], f, u[f], kf))
            elif u[f] != kf:
                av.append((u['id'], f, u[f], kf))
    return av


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('kommando', choices=['hamta', 'wikidata', 'jamfor'])
    ap.add_argument('argument', nargs='+')
    ap.add_argument('--ny', action='store_true')
    ap.add_argument('--ingen-cache', action='store_true')
    ap.add_argument('--cache-dir')
    ap.add_argument('--tolerans-grader', type=float, default=0.5)
    a = ap.parse_args(argv)
    cache = None
    if not a.ingen_cache:
        cache = Path(a.cache_dir) if a.cache_dir else Path(os.environ.get('XDG_CACHE_HOME') or Path.home() / '.cache') / 'historia-globen' / 'kalla_hamta'
    h = Hamtare(cache, ny=a.ny)
    if a.kommando == 'hamta':
        sys.stdout.write(h.hamta(a.argument[0]).decode('utf-8', 'replace'))
        return 0
    if a.kommando == 'wikidata':
        print(json.dumps(hamta_wikidata(h, a.argument), ensure_ascii=False, indent=1))
        return 0
    utkast = json.loads(Path(a.argument[0]).read_text(encoding='utf-8'))
    kalla = hamta_wikidata(h, [u['qid'] for u in utkast])
    av = jamfor(utkast, kalla, a.tolerans_grader)
    for id_, f, u, k in av:
        print(f'{id_}: {f}: utkast {u!r}, källa {k!r}')
    print(f'{len(utkast)} poster, {len(av)} avvikelser, {h.nat_anrop} nätanrop', file=sys.stderr)
    if any(f == 'post' for _, f, _, _ in av):
        return 2
    return 1 if av else 0


if __name__ == '__main__':
    sys.exit(main())
