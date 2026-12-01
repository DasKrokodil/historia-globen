#!/usr/bin/env python3
"""Föreslår händelser ur Wikidata till en täckningslucka eller ett land (faktapipelinen, #2583).

Beslut: docs/beslut/2026-11-30-faktapipeline.md (#2580), som bygger på grindarna i beslutet 2026-11-22 (#2183).

Skriptet tar fram KANDIDATER, inga färdiga händelser:
  1. SPARQL-frågor mot Wikidata väljer poster med koordinat (P625) och tidpunkt (P585) eller start (P580),
     inom en period ur tools/tackning.py och en grov ruta kring världsdelen, eller ett land (P17).
     Med --grundade räknas också P571 (grundad, byggd). Posterna sorteras efter antal språkversioner (sitelinks).
  2. Posternas JSON hämtas med wbgetentities. Årtalen läses därifrån, inte ur SPARQL: Wikidatas JSON har inget år 0,
     så år före vår tideräkning räknas om till astronomiskt år (1 - N), enligt CLAUDE.md.
  3. Världsdelen avgörs till sist med region() ur tools/tackningsrapport.py, samma som js/model.js och tackning.py.
  4. Poster som redan finns sorteras bort: samma Wikidata-id som en händelse i data/events.json eller ett annat
     faktautkast, och troliga dubbletter (år ±1 och inom 25 km, eller namnet i titeln) listas i `kandidat.dubbletter`.
  5. Högst 25 % krig per körning (#61, beslutet 2026-11-30 punkt 1), och högst 40 % av någon annan föreslagen kategori
     (så att till exempel jordbävningar inte tar hela urvalet). Kvot per världsdel när ingen världsdel anges.
     Poster vars klass är en händelse i Wikidata (underklass till occurrence) går före byggnader och områden.

Utdata: data/utkast/fakta/<namn>.json i händelseformatet, alltid `review: "draft"` och aldrig `summary`
(tests/utkast-grans-test.py prövar det). Appen läser inte data/utkast/. Programmet sätter aldrig `two-sources`
och skriver aldrig utanför data/utkast/ (sakra_utkastvag). En agent öppnar källan, skriver texten på svenska och
flyttar posten till data/handelser/<period>.json enligt docs/kallor.md, avsnittet "Utkast från massimport".

`category` är bara ett förslag ur posternas klass (P31): fältet heter därför `kandidat.kategoriForslag`, och
`category` sätts först av agenten.

Kör från projektets rot, till exempel:
    python3 tools/faktakandidater.py --period tidigmodern --region Asien --antal 40
    python3 tools/faktakandidater.py --land Q218 --namn rumanien          (Rumänien, alla perioder)
    python3 tools/faktakandidater.py --period 1800 --region Afrika --grundade
    python3 tools/faktakandidater.py --period antiken --offline           (bara cachen, inget nätverk)

Wikidata svarar ibland HTTP 429. Retry-After respekteras upp till --max-vanta sekunder (standard 120). Längre
väntetider körs i GitHub Actions (.github/workflows/faktakandidater.yml), inte av en agent.

Bara standardbiblioteket.
"""
import argparse
import importlib.util
import json
import math
import os
import re
import sys
import time
import unicodedata
import urllib.request
from collections import Counter
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bildkandidater  # noqa: E402  (Klient med cache och Retry-After, sakra_utkastvag)
from bildkandidater import Klient, sakra_utkastvag  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
UTKAST = ROOT / 'data' / 'utkast' / 'fakta'
EVENTS = ROOT / 'data' / 'events.json'

USER_AGENT = 'HistoriaGlobenFaktakandidater/1.0 (https://github.com/DasKrokodil/historia-globen; tools/faktakandidater.py)'
SPARQL = 'https://query.wikidata.org/sparql'
WIKIDATA_API = 'https://www.wikidata.org/w/api.php'
SCHEMA = 'historia-globen/events@1'
BATCH = 50
DUP_KM = 25
MAX_KRIG = 0.25
SPARQL_LIMIT = 800

REGIONER = ['Europa', 'Asien', 'Afrika', 'Amerika', 'Oceanien']
# Grova rutor (västlig longitud, östlig longitud, sydlig latitud, nordlig latitud) kring varje världsdel. De
# överlappar med flit; region() ur tools/tackningsrapport.py avgör världsdelen för varje kandidat.
RUTOR = {
    'Europa': [(-32, 70, 34, 82)],
    'Asien': [(25, 180, -11, 82), (-180, -168, 50, 72)],
    'Afrika': [(-26, 64, -40, 38)],
    'Amerika': [(-180, -20, -60, 84)],
    'Oceanien': [(110, 180, -50, 22), (-180, -105, -50, 35)],
}
# Klassrötter för förslaget till kategori (P31/P279*). Etiketterna kontrollerade med wbgetentities 2026-11-30.
# Ordningen spelar roll: första träffen vinner. `krig` styr också taket för krig.
KATEGORIROTTER = [
    ('krig', ['Q178561', 'Q198', 'Q188055', 'Q350604', 'Q124734']),  # slag, krig, belägring, väpnad konflikt, uppror
    ('halsa', ['Q3241045', 'Q44512', 'Q12184']),  # sjukdomsutbrott, epidemi, pandemi
    ('katastrofer', ['Q3839081', 'Q8065', 'Q7944']),  # katastrof, naturkatastrof, jordbävning
    ('sport', ['Q16510064', 'Q500834']),  # sportevenemang, turnering
    ('upptackter', ['Q2401485']),  # expedition
    ('civilisationer', ['Q131569']),  # traktat
]
HANDELSE = 'Q1190554'  # occurrence (händelse)
MAX_KATEGORI = 0.4  # ingen föreslagen kategori får mer än så av urvalet (utom okänd)
DATUMEGENSKAPER = ['P585', 'P580', 'P571']  # tidpunkt, start, grundad (bara med --grundade)

ANMARKNING = (
    'FÖRSLAG ur Wikidata, inte källkontrollerat. Varje post är review "draft" och saknar summary. Öppna en källa om '
    'händelsen (till exempel Wikipedia-sidan i kandidat.wikipedia), jämför år och plats med Wikidata, skriv en egen '
    'sammanfattning på svenska och sätt category själv; kandidat.kategoriForslag är bara en gissning ur klassen (P31). '
    'Är källorna oense: "Källorna skiljer sig" i note. Programmet sätter aldrig two-sources. Ta bort fältet kandidat '
    'och flytta posten till data/handelser/<period>.json enligt docs/kallor.md. Appen läser inte den här filen. '
    'start/end är astronomiska år (Wikidatas JSON har inget år 0, så N f.Kr. är omräknat till 1 - N).'
)


def _load_tackning():
    spec = importlib.util.spec_from_file_location('tackningsrapport', Path(__file__).resolve().parent / 'tackningsrapport.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    spec2 = importlib.util.spec_from_file_location('tackning', Path(__file__).resolve().parent / 'tackning.py')
    mod2 = importlib.util.module_from_spec(spec2)
    spec2.loader.exec_module(mod2)
    return mod.region, mod2.PERIODS


region, PERIODS = _load_tackning()


# ---------------------------------------------------------------- hämtning

def oppna(url):
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT, 'Accept': 'application/sparql-results+json, application/json'})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode('utf-8'))


def cache_katalog():
    bas = os.environ.get('XDG_CACHE_HOME') or str(Path.home() / '.cache')
    return Path(bas) / 'historia-globen' / 'faktakandidater'


def sparql(klient, fraga):
    svar = klient.hamta(SPARQL, {'query': fraga})
    return svar.get('results', {}).get('bindings', [])


def qid(uri):
    return uri.rsplit('/', 1)[-1]


# ---------------------------------------------------------------- årtal

def wikidata_ar(tid):
    """Årtalet ur Wikidatas JSON ("+1066-10-14T00:00:00Z", "-0333-00-00T00:00:00Z") som astronomiskt år.

    JSON-formatet har inget år 0: -333 betyder 333 f.Kr., som är astronomiskt år -332 (CLAUDE.md, datamodellen)."""
    m = re.match(r'^([+-])(\d+)-', tid or '')
    if not m:
        return None
    y = int(m.group(2))
    if m.group(1) == '-':
        return 1 - y
    return y


def edtf_ar(y):
    return f'-{-y:04d}' if y < 0 else f'{y:04d}'


def edtf(start, slut, precision):
    """EDTF ur år och Wikidatas precision. Årtionde (8) blir 196X; grövre än årtionde blir ungefärligt (~)."""
    def en(y):
        if precision == 8 and y >= 0:
            return edtf_ar(y)[:-1] + 'X'
        if precision is not None and precision < 8:
            return edtf_ar(y) + '~'
        return edtf_ar(y)
    return en(start) if slut == start else f'{en(start)}/{en(slut)}'


def tid_ur(claims, prop):
    """(år, precision, råvärde) för första värdet med högst rang, eller None."""
    vals = [c for c in claims.get(prop, []) if c.get('mainsnak', {}).get('snaktype') == 'value']
    if not vals:
        return None
    vals.sort(key=lambda c: {'preferred': 0, 'normal': 1}.get(c.get('rank'), 2))
    v = vals[0]['mainsnak']['datavalue']['value']
    y = wikidata_ar(v.get('time'))
    if y is None:
        return None
    return y, v.get('precision'), v.get('time'), v.get('calendarmodel', '').rsplit('/', 1)[-1]


def koordinat(claims):
    vals = [c for c in claims.get('P625', []) if c.get('mainsnak', {}).get('snaktype') == 'value']
    if not vals:
        return None
    vals.sort(key=lambda c: {'preferred': 0, 'normal': 1}.get(c.get('rank'), 2))
    v = vals[0]['mainsnak']['datavalue']['value']
    if v.get('globe', '').rsplit('/', 1)[-1] not in ('Q2', ''):  # bara jorden
        return None
    return [round(v['longitude'], 4), round(v['latitude'], 4)]


def item_ids(claims, prop):
    out = []
    for c in claims.get(prop, []):
        s = c.get('mainsnak', {})
        if s.get('snaktype') == 'value':
            out.append(s['datavalue']['value']['id'])
    return out


# ---------------------------------------------------------------- frågor

def xsd_datum(y):
    """Astronomiskt år som xsd:dateTime för SPARQL. Filtret är grovt (±1 år), årtalet räknas om exakt ur JSON."""
    return f'"{"-" if y < 0 else ""}{abs(y):04d}-01-01T00:00:00Z"^^xsd:dateTime'


def fraga_kandidater(prop, fran, till, rutor=None, land=None, limit=SPARQL_LIMIT):
    """SPARQL som väljer poster med koordinat och ett värde i `prop` mellan fran och till (astronomiska år).

    Ett datumintervall går fort i Wikidatas frågetjänst, men en fråga över landets världsdel (P17/P30) för en hel
    världsdel tar över 60 sekunder (prov 2026-11-30). Därför filtreras världsdelen här med grova rutor kring
    koordinaten, och region() avgör till sist. Historiska händelser har dessutom ofta en historisk stat i P17, inte
    dagens land, så P17 används bara med --land."""
    filt = []
    if fran is not None:
        filt.append(f'?d >= {xsd_datum(fran - 1)}')
    if till is not None:
        filt.append(f'?d < {xsd_datum(till + 2)}')
    f = f'FILTER({" && ".join(filt)})' if filt else ''
    if land:
        plats = f'?item wdt:P17 wd:{land} .'
    else:
        villkor = ' || '.join(f'(?lon >= {a} && ?lon <= {b} && ?lat >= {c} && ?lat <= {d})' for a, b, c, d in rutor)
        plats = f'BIND(geof:longitude(?c) AS ?lon) BIND(geof:latitude(?c) AS ?lat) FILTER({villkor})'
    return (f'SELECT ?item ?n WHERE {{ ?item wdt:{prop} ?d . {f} ?item wdt:P625 ?c ; wikibase:sitelinks ?n . {plats} '
            f'FILTER NOT EXISTS {{ ?item wdt:P31 wd:Q5 . }} }} ORDER BY DESC(?n) LIMIT {limit}')


def fraga_handelse(klasser):
    """Vilka av klasserna som är händelser (underklass till occurrence, Q1190554, kontrollerad 2026-11-30).

    Ledtråden gearing "forward" får frågetjänsten att gå uppåt från varje klass; utan den går den nedåt från
    occurrence och hinner inte (504, prov 2026-11-30)."""
    varden = ' '.join(f'wd:{q}' for q in klasser)
    return f'SELECT ?k WHERE {{ VALUES ?k {{ {varden} }} ?k wdt:P279* wd:{HANDELSE} . hint:Prior hint:gearing "forward" . }}'


def fraga_klasser(klasser):
    rotter = ' '.join(f'wd:{q}' for _, qs in KATEGORIROTTER for q in qs)
    varden = ' '.join(f'wd:{q}' for q in klasser)
    return f'SELECT ?k ?rot WHERE {{ VALUES ?k {{ {varden} }} VALUES ?rot {{ {rotter} }} ?k wdt:P279* ?rot . hint:Prior hint:gearing "forward" . }}'


def hamta_poster(klient, ids, props='labels|claims|sitelinks/urls'):
    ut = {}
    for i in range(0, len(ids), BATCH):
        del_ = ids[i:i + BATCH]
        svar = klient.hamta(WIKIDATA_API, {'action': 'wbgetentities', 'ids': '|'.join(del_), 'props': props,
                                           'languages': 'sv|en', 'sitefilter': 'svwiki|enwiki'})
        ut.update(svar.get('entities', {}))
    return ut


def etikett(post, sprak):
    return ((post.get('labels') or {}).get(sprak) or {}).get('value')


# ---------------------------------------------------------------- dubbletter

def norm(text):
    t = unicodedata.normalize('NFKD', text or '').encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9 ]+', ' ', t)


def km(a, b):
    lon1, lat1, lon2, lat2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def befintliga(events_fil=EVENTS, utkastmapp=UTKAST, utom=None):
    """(Wikidata-id som redan finns, händelser för dubblettkontrollen)."""
    ev = json.loads(Path(events_fil).read_text(encoding='utf-8'))['events']
    finns = {e['wikidata'] for e in ev if e.get('wikidata')}
    for f in sorted(Path(utkastmapp).glob('*.json')) if Path(utkastmapp).exists() else []:
        if utom and f.resolve() == Path(utom).resolve():
            continue
        try:
            d = json.loads(f.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            continue
        finns |= {e['wikidata'] for e in d.get('events', []) if e.get('wikidata')}
    jamfor = []
    for e in ev:
        loc = e.get('location') or {}
        if loc.get('type') != 'Point' or e.get('start') is None:
            continue
        text = ' '.join(norm(v) for f in ('title', 'place') for v in (e.get(f) or {}).values())
        jamfor.append((e, text))
    return finns, jamfor


def dubbletter(start, slut, coord, namn, jamfor):
    """Troliga dubbletter: år inom ±1 och (inom DUP_KM km eller alla långa ord i namnet i titeln eller platsen)."""
    hits = []
    ord_ = [w for w in norm(namn).split() if len(w) >= 5]
    for e, text in jamfor:
        e_slut = e.get('end', e['start'])
        if start > e_slut + 1 or slut < e['start'] - 1:
            continue
        d = km(coord, e['location']['coordinates'])
        namngiven = bool(ord_) and all(re.search(rf'\b{re.escape(w)}', text) for w in ord_)
        if d <= DUP_KM or namngiven:
            skal = ([f'{d:.0f} km'] if d <= DUP_KM else []) + (['namnet'] if namngiven else [])
            hits.append({'id': e['id'], 'skal': ', '.join(skal)})
    return hits


# ---------------------------------------------------------------- kandidater

def kandidat(q, post, klass_kat, landnamn, fran, till, grundade, jamfor, sprakversioner=0, handelseklasser=None):
    """En utkastpost ur Wikidata-posten, eller (None, skäl) om den inte passar."""
    claims = post.get('claims') or {}
    coord = koordinat(claims)
    if not coord:
        return None, 'saknar koordinat på jorden'
    props = ['P585', 'P580'] + (['P571'] if grundade else [])
    tid = next(((p, t) for p in props for t in [tid_ur(claims, p)] if t), None)
    if not tid:
        return None, 'saknar årtal'
    prop, (start, prec, ra, kalender) = tid
    slut = start
    if prop == 'P580':
        t2 = tid_ur(claims, 'P582')
        if t2 and t2[0] >= start:
            slut = t2[0]
    if (fran is not None and start < fran) or (till is not None and start > till):
        return None, 'utanför perioden'
    titel = {k: v for k, v in (('sv', etikett(post, 'sv')), ('en', etikett(post, 'en'))) if v}
    if not titel:
        return None, 'saknar etikett på svenska och engelska'
    klasser = item_ids(claims, 'P31')
    kat = next((klass_kat[k] for k in klasser if k in klass_kat), None)
    kontroll = []
    if handelseklasser is not None and not any(k in handelseklasser for k in klasser):
        kontroll.append('klassen (P31) är ingen händelse enligt Wikidata, till exempel en byggnad eller ett område: '
                        'avgör om det finns en händelse att visa, till exempel att den byggs eller grundas')
    if prec is not None and prec < 9:
        kontroll.append('grov datering (precision ' + str(prec) + '): kontrollera spannet i källan')
    if start < 1583 and kalender == 'Q1985727' and prec and prec >= 10:
        kontroll.append('datum i gregoriansk kalender före 1583: kontrollera kalendern i källan')
    lander = item_ids(claims, 'P17')
    plats = {}
    if lander and lander[0] in landnamn:
        plats = {k: v for k, v in landnamn[lander[0]].items() if v}
    wp = {k[:2]: v['url'] for k, v in (post.get('sitelinks') or {}).items() if k in ('svwiki', 'enwiki') and v.get('url')}
    namn = titel.get('en') or titel.get('sv')
    post_ut = {
        'id': 'wd-' + q.lower(),
        'start': start, 'end': slut, 'precision': prec if prec is not None else 9,
        'edtf': edtf(start, slut, prec),
        'location': {'type': 'Point', 'coordinates': coord},
        'title': titel,
        'sources': ['wikidata'], 'review': 'draft', 'wikidata': q,
        'kandidat': {
            'varldsdel': region(coord[1], coord[0]),
            'kategoriForslag': kat,
            'klasser': klasser[:5],
            'datumEgenskap': prop, 'wikidataTid': ra,
            'land': plats or None,
            'wikipedia': wp or None,
            'sprakversioner': sprakversioner,
            'arHandelse': bool(handelseklasser is None or any(k in handelseklasser for k in klasser)),
            'dubbletter': dubbletter(start, slut, coord, namn, jamfor),
            'kontroll': kontroll,
        },
    }
    if plats:
        post_ut['place'] = {k: f'{v} (i dag)' if k == 'sv' else f'{v} (today)' for k, v in plats.items()}
    return post_ut, None


def valj(kandidater, antal, regioner, max_krig=MAX_KRIG):
    """Högst `antal` kandidater: lika kvot per världsdel, högst `max_krig` krig och högst MAX_KATEGORI av en annan
    föreslagen kategori. Händelser (klass under occurrence) före annat, och sedan flest språkversioner först.

    Kandidater med troliga dubbletter tas inte med i urvalet men räknas i rapporten."""
    rena = [k for k in kandidater if not k['kandidat']['dubbletter']]
    rena.sort(key=lambda k: (not k['kandidat']['arHandelse'], -k['kandidat']['sprakversioner'], k['id']))
    per = {r: [k for k in rena if k['kandidat']['varldsdel'] == r] for r in regioner}
    tak_krig = math.floor(antal * max_krig)
    tak_kat = max(1, math.floor(antal * MAX_KATEGORI))
    valda, krig, per_kat = [], 0, Counter()
    index = {r: 0 for r in regioner}
    while len(valda) < antal:
        tog = False
        for r in regioner:
            lista = per[r]
            while index[r] < len(lista):
                k = lista[index[r]]
                index[r] += 1
                kat = k['kandidat']['kategoriForslag']
                if kat == 'krig':
                    if krig >= tak_krig:
                        continue
                    krig += 1
                elif kat and per_kat[kat] >= tak_kat:
                    continue
                per_kat[kat] += 1
                valda.append(k)
                tog = True
                break
            if len(valda) >= antal:
                break
        if not tog:
            break
    valda.sort(key=lambda k: (k['start'], k['id']))
    return valda


def period_ar(pid):
    for p, _, forsta, sista in PERIODS:
        if p == pid:
            return (None if p == 'forhistoria' else forsta), sista
    raise SystemExit(f'Okänd period {pid!r}; välj bland {", ".join(p[0] for p in PERIODS)}')


def kor(klient, period=None, regioner=None, land=None, antal=40, grundade=False, utfil=None, log=None):
    log = log or (lambda m: print(m, file=sys.stderr))
    fran, till = period_ar(period) if period else (None, None)
    regioner = regioner or REGIONER
    finns, jamfor = befintliga(utom=utfil)

    traffar = {}
    props = ['P585', 'P580'] + (['P571'] if grundade else [])
    if land:
        fragor = [(f'land {land}, {p}', fraga_kandidater(p, fran, till, land=land)) for p in props]
    else:
        fragor = [(f'{r}, {p}', fraga_kandidater(p, fran, till, rutor=RUTOR[r])) for r in regioner for p in props]
    for namn, f in fragor:
        rader = sparql(klient, f)
        log(f'  {namn}: {len(rader)} träffar i Wikidata')
        for b in rader:
            q = qid(b['item']['value'])
            traffar[q] = max(traffar.get(q, 0), int(b.get('n', {}).get('value', 0)))

    redan = sorted(q for q in traffar if q in finns)
    ids = [q for q in traffar if q not in finns]
    poster = hamta_poster(klient, ids)

    klasser = sorted({k for p in poster.values() for k in item_ids(p.get('claims') or {}, 'P31')})
    klass_kat, handelseklasser = {}, set()
    for i in range(0, len(klasser), 150):
        rader = sparql(klient, fraga_handelse(klasser[i:i + 150]))
        handelseklasser |= {qid(b['k']['value']) for b in rader}
        rader = sparql(klient, fraga_klasser(klasser[i:i + 150]))
        rot_kat = {q: kat for kat, qs in KATEGORIROTTER for q in qs}
        ordning = [kat for kat, _ in KATEGORIROTTER]
        for b in rader:
            k, kat = qid(b['k']['value']), rot_kat[qid(b['rot']['value'])]
            if k not in klass_kat or ordning.index(kat) < ordning.index(klass_kat[k]):
                klass_kat[k] = kat

    lander = sorted({l for p in poster.values() for l in item_ids(p.get('claims') or {}, 'P17')[:1]})
    landposter = hamta_poster(klient, lander, props='labels') if lander else {}
    landnamn = {q: {'sv': etikett(p, 'sv'), 'en': etikett(p, 'en')} for q, p in landposter.items()}

    kandidater, bort = [], Counter()
    for q in ids:
        p = poster.get(q)
        if not p or 'missing' in p:
            bort['finns inte i Wikidata'] += 1
            continue
        k, skal = kandidat(q, p, klass_kat, landnamn, fran, till, grundade, jamfor, traffar.get(q, 0), handelseklasser)
        if skal:
            bort[skal] += 1
            continue
        if not land and k['kandidat']['varldsdel'] not in regioner:
            bort['annan världsdel enligt region()'] += 1
            continue
        kandidater.append(k)

    anvanda_regioner = sorted({k['kandidat']['varldsdel'] for k in kandidater}, key=REGIONER.index) if land else regioner
    valda = valj(kandidater, antal, anvanda_regioner)
    dubb = [{'wikidata': k['wikidata'], 'titel': k['title'].get('sv') or k['title'].get('en'), 'start': k['start'],
             'finns': k['kandidat']['dubbletter']} for k in kandidater if k['kandidat']['dubbletter']]
    rapport = {
        'traffar': len(traffar),
        'finnsRedan': len(redan),
        'kandidater': len(kandidater),
        'troligaDubbletter': len(dubb),
        'valda': len(valda),
        'bortsorterade': dict(bort),
        'perVarldsdel': dict(Counter(k['kandidat']['varldsdel'] for k in valda)),
        'perKategoriForslag': dict(Counter(k['kandidat']['kategoriForslag'] or 'okänd' for k in valda)),
        'krig': sum(1 for k in valda if k['kandidat']['kategoriForslag'] == 'krig'),
    }
    return valda, dubb, rapport


def skriv(utfil, valda, dubb, rapport, urval, idag=None):
    utfil = sakra_utkastvag(Path(utfil))
    for k in valda:  # grinden: aldrig text och aldrig högre nivå än draft
        assert k['review'] == 'draft' and 'summary' not in k
    doc = {
        'schema': SCHEMA,
        'status': 'förslag',
        'notes': ANMARKNING,
        'generated': {'date': idag or date.today().isoformat(), 'tool': 'tools/faktakandidater.py', 'urval': urval,
                      **rapport},
        'duplicates': dubb,
        'events': valda,
    }
    utfil.parent.mkdir(parents=True, exist_ok=True)
    head = {k: v for k, v in doc.items() if k != 'events'}
    body = ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in valda)
    text = json.dumps(head, ensure_ascii=False, indent=2)[:-2] + ',\n  "events": [\n' + body + ('\n' if body else '') + '  ]\n}\n'
    utfil.write_text(text, encoding='utf-8')
    return utfil


def main(argv=None, klient=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--period', help='period ur tools/tackning.py: ' + ', '.join(p[0] for p in PERIODS))
    ap.add_argument('--region', action='append', choices=REGIONER, help='världsdel (kan upprepas; standard alla)')
    ap.add_argument('--land', help='Wikidata-id för ett land (P17), till exempel Q218 för Rumänien')
    ap.add_argument('--antal', type=int, default=40, help='högst så många kandidater (standard 40)')
    ap.add_argument('--grundade', action='store_true', help='räkna också P571 (grundad, byggd)')
    ap.add_argument('--namn', help='filnamn under data/utkast/fakta/ utan .json (standard ur urvalet)')
    ap.add_argument('--ut', type=Path, help='utfil (måste ligga under data/utkast/)')
    ap.add_argument('--offline', action='store_true', help='bara cachen, inget nätverk')
    ap.add_argument('--max-vanta', type=int, default=120, help='längsta Retry-After att vänta på, sekunder (standard 120)')
    a = ap.parse_args(argv)
    if not a.period and not a.land:
        ap.error('ange --period, --land eller båda')
    if a.land and not re.fullmatch(r'Q\d+', a.land):
        ap.error('--land ska vara ett Wikidata-id, till exempel Q218')
    if a.land and a.region:
        ap.error('--land och --region går inte ihop; världsdelen följer av landet')

    namn = a.namn or '-'.join(x for x in [a.land and a.land.lower(), a.period,
                                          *(r.lower() for r in (a.region or []))] if x)
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', namn):
        ap.error('--namn får bara innehålla a–z, 0–9 och bindestreck')
    utfil = sakra_utkastvag(a.ut or (UTKAST / f'{namn}.json'))

    bildkandidater.MAX_VANTAN = a.max_vanta
    klient = klient or Klient(cache_dir=cache_katalog(), offline=a.offline, opener=oppna)
    urval = {'period': a.period, 'region': a.region, 'land': a.land, 'antal': a.antal, 'grundade': a.grundade}
    print(f'Hämtar kandidater ({urval}) …', file=sys.stderr)
    valda, dubb, rapport = kor(klient, a.period, a.region, a.land, a.antal, a.grundade, utfil)
    utfil = skriv(utfil, valda, dubb, rapport, urval)
    print(json.dumps(rapport, ensure_ascii=False, indent=2))
    print(f'Skrev {utfil.relative_to(ROOT) if utfil.is_relative_to(ROOT) else utfil} ({len(valda)} kandidater, '
          f'{klient.anrop} anrop)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
