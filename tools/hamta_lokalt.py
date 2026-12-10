#!/usr/bin/env python3
"""Hämtar filer från Wikimedia Commons (och andra adresser) till DIN dator och kan lägga upp dem på en gren i repot.

Varför: molnsessionerna delar en utgående adress som Wikimedia ofta stoppar (HTTP 429 från upload.wikimedia.org).
Hemifrån går samma hämtning snabbt. Verktyget gör bara det mekaniska: hämtar, kontrollerar att varje fil är en riktig
fil (inte ett felmeddelande), sparar den under ett eget filnamn i en mapp och skriver ett register (index.json).
Det kontrollerar INTE licensen och det väljer ingenting: licens, bildtext och källpost görs efteråt av en agent med
tools/bild_hamta.py --lokal-mapp (bilder) eller för hand (vapen, flaggor).

Bara standardbiblioteket (Python 3.7 eller nyare) och git för --push. Ingen installation.

Tre sätt att ange vad som ska hämtas (kan kombineras):
  --lista FIL    samma format som tools/bild_hamta.py --lista: en rad per bild, "referens<TAB>händelse-id", där referensen är
                 File:Namn.jpg eller filsidans adress. En rad som börjar med # hoppas över. De "ej hämtade"-filer som
                 bildverktygen skriver (data/utkast/bildbatch/*-ej-hamtade.txt) går direkt att använda.
  --fil NAMN     en Commons-fil (File:Namn.svg), kan upprepas
  --urls FIL     en rad per fil, "adress<TAB>filnamn" (filnamn är valfritt): för andra källor än Commons
  --bildbacklogg alla bilder i data/utkast/bildbatch/ (både *-ej-hamtade.txt och godkända rader i *-lista.txt) vars händelse
                 ännu saknar images/events/<id>.webp: allt som väntar på en nedladdning, utan att du letar upp listorna
  --huvudstader ID,ID eller FIL
                 källorna för rikenas huvudstäder (#3181, del av #3074): rikenas id i data/empires/index.json, kommaseparerade
                 eller en fil med ett id per rad (# är kommentar). Hämtar Wikidatas huvudstad (P36) med årtal och städernas
                 koordinater och namn på fem språk (en fråga till Wikidatas SPARQL-tjänst) och Wikipedia-artikelns inledning
                 med faktarutan för varje rike. Sparas oförändrat som JSON; agenten sammanställer med tools/huvudstader_lokalt.py
                 och skriver datan själv. Verktyget väljer ingen huvudstad. Ordet kvar i stället för id tar alla riken som ännu
                 saknar huvudstad (inte stater utan känd gräns eller områden som inte är stater); Wikidata frågas då i bitar
                 om 40 riken
  --bildkandidater  kandidaterna i data/utkast/bildkandidater/ för händelser som saknar bild: de två främsta per händelse
                 (licens "trolig" före "flagga", aldrig "avvisad"). Begränsa med --region Afrika|Amerika|Asien|Europa|Oceanien och
                 --per-handelse N. Filer som redan hämtats till en annan mapp under inkommande/ hoppas över. Underlag för
                 agenten, som får se bilderna och bedöma licens och motiv; ingenting godkänns av nedladdningen

Vad som hämtas för en Commons-fil:
  standard       en bild i 960 px bredd (samma storlek som bildverktyget ber om, vanligen 100–300 kB); misslyckas den hämtas
                 originalfilen i stället om den är högst --max-mb stor
  --original     originalfilen, alltid (SVG-vapen och flaggor, där en rasterbild vore fel)

Exempel (från projektets rot):
    python3 tools/hamta_lokalt.py --namn afrika-1 --lista data/utkast/bildbatch/2104-2105-ej-hamtade.txt
    python3 tools/hamta_lokalt.py --namn bilder --bildbacklogg --push
    python3 tools/hamta_lokalt.py --namn kandidater-afrika --bildkandidater --region Afrika --push
    python3 tools/hamta_lokalt.py --namn vapen --original --lista vapen.txt --push
    python3 tools/hamta_lokalt.py --namn huvudstader-3 --huvudstader data/utkast/huvudstader/omgang-3.txt --push
    python3 tools/hamta_lokalt.py --namn huvudstader-kvar --huvudstader kvar --push

Mappen blir inkommande/<namn>/ med filerna och index.json. Kör du samma kommando igen hoppar verktyget över det som redan
är hämtat och fortsätter där det slutade (bra när Wikimedia säger åt oss att vänta). --push lägger mappen på en egen gren
(inkommande/<namn>), committar bara den mappen och pushar grenen; den rör aldrig main och går tillbaka till din gren efteråt.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime
from pathlib import Path

USER_AGENT = 'HistoriaGlobenLokalHamtning/1.0 (https://github.com/DasKrokodil/historia-globen; tools/hamta_lokalt.py)'
SCHEMA = 'historia-globen/inkommande@1'
MINIATYR_BREDD = 960
MAX_FORSOK = 3
MAX_VANTA = 120          # längsta väntan på Retry-After (sekunder) innan filen läggs åt sidan
TIMEOUT = 60             # sekunder per anrop
PAUS = 3.0               # sekunder mellan två filer (vänligt mot Wikimedia)
MAX_MB = 50              # större filer hämtas inte
STOPPA_EFTER = 3         # så många filer i rad som nekas med 429/503: stanna och be om en paus
COMMONS_FILEPATH = 'https://commons.wikimedia.org/wiki/Special:FilePath/'
SAKRA_TECKEN = re.compile(r'[^\w.\-()+,À-ɏ]+', re.UNICODE)


class EjHamtad(Exception):
    pass


class Stopp(Exception):
    """Wikimedia säger åt oss att sluta för stunden: avbryt hela körningen, spara det som redan är klart."""


# ---------------------------------------------------------------- referenser och filnamn
def commons_titel(ref):
    """'File:Namn med mellanslag.jpg' ur File:Namn_med_mellanslag.jpg eller en commons-adress. None om det inte är Commons."""
    ref = ref.strip()
    m = re.match(r'^(?:https?://commons\.wikimedia\.org/wiki/)?(?:File|Fil|Bild):(.+?)(?:[#?].*)?$', ref, re.I)
    if not m:
        return None
    return 'File:' + urllib.parse.unquote(m.group(1)).replace('_', ' ').strip()


def filepath_url(titel, bredd=None):
    namn = titel.split(':', 1)[1].replace(' ', '_')
    url = COMMONS_FILEPATH + urllib.parse.quote(namn, safe='')
    return url + (f'?width={int(bredd)}' if bredd else '')


def sakert_filnamn(text):
    text = SAKRA_TECKEN.sub('_', text.strip()).strip('._') or 'fil'
    return text[:120]


def filtyp(data):
    """Filändelse efter filens första byte (inte efter vad servern påstår), eller None om det inte liknar en riktig fil."""
    if data[:3] == b'\xff\xd8\xff':
        return 'jpg'
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png'
    if data[:6] in (b'GIF87a', b'GIF89a'):
        return 'gif'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'webp'
    if data[:4] in (b'II*\x00', b'MM\x00*'):
        return 'tif'
    if data[:5] == b'%PDF-':
        return 'pdf'
    huvud = data[:2000].lstrip(b'\xef\xbb\xbf \t\r\n').lower()
    if (huvud.startswith(b'<?xml') or huvud.startswith(b'<svg') or huvud.startswith(b'<!--')) and b'<svg' in data[:20000].lower():
        return 'svg'
    return None


def jsontyp(data):
    """'json' om svaret är ett JSON-objekt utan fel från tjänsten (Wikipedias API svarar 200 med {"error": …}), annars None."""
    try:
        d = json.loads(data.decode('utf-8'))
    except (UnicodeDecodeError, ValueError):
        return None
    return 'json' if isinstance(d, dict) and 'error' not in d else None


# ---------------------------------------------------------------- nätet
def urllib_transport(url, headers, timeout, max_bytes):
    """(status, huvud med små bokstäver, kropp). Omdirigeringar följs. Nätfel kastas som OSError."""
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(max_bytes + 1)
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in (e.headers or {}).items()}, b''


def retry_after(varde):
    if varde is None:
        return None
    varde = str(varde).strip()
    return int(varde) if re.fullmatch(r'\d+', varde) else None


class Hamtare:
    def __init__(self, transport=urllib_transport, sleep=time.sleep, max_vanta=MAX_VANTA, max_mb=MAX_MB, forsok=MAX_FORSOK,
                 timeout=TIMEOUT, logg=print):
        self.transport, self.sleep, self.max_vanta, self.max_mb, self.forsok = transport, sleep, max_vanta, max_mb, forsok
        self.timeout, self.logg = timeout, logg
        self.nekade_i_rad = 0

    def hamta(self, url):
        """Kroppen (bytes). Kastar EjHamtad vid slutgiltigt fel och Stopp när Wikimedia nekar flera filer i rad."""
        headers = {'User-Agent': USER_AGENT, 'Accept-Encoding': 'identity'}
        tak = self.max_mb * 1_000_000
        fel = 'inget svar'
        for n in range(1, self.forsok + 1):
            vanta = None
            try:
                status, huvud, kropp = self.transport(url, headers, self.timeout, tak)
            except (OSError, TimeoutError) as e:
                status, huvud, kropp = None, {}, b''
                fel = f'nätfel ({type(e).__name__})'
            else:
                if status == 200:
                    if len(kropp) > tak:
                        raise EjHamtad(f'filen är större än {self.max_mb} MB')
                    self.nekade_i_rad = 0
                    return kropp
                fel = f'HTTP {status}'
                if status not in (429, 503) and status < 500:
                    self.nekade_i_rad = 0
                    raise EjHamtad(fel)  # 404 och liknande: ingen mening att försöka igen
                vanta = retry_after(huvud.get('retry-after'))
            if n == self.forsok:
                break
            if vanta is None:
                vanta = 2 ** n * 2
            if vanta > self.max_vanta:
                break
            self.logg(f'    {fel}: väntar {vanta} s och försöker igen ({n}/{self.forsok - 1})')
            self.sleep(vanta)
        if fel in ('HTTP 429', 'HTTP 503'):
            self.nekade_i_rad += 1
            if self.nekade_i_rad >= STOPPA_EFTER:
                raise Stopp(f'{fel}: {self.nekade_i_rad} nekade anrop i rad')
        raise EjHamtad(f'{fel} efter {n} försök')


# ---------------------------------------------------------------- indata
def las_lista(fil):
    """[(referens, id eller None, passa-in)] ur en --lista-fil."""
    poster = []
    for rad in Path(fil).read_text(encoding='utf-8').splitlines():
        rad = rad.strip()
        if not rad or rad.startswith('#'):
            continue
        d = [x.strip() for x in rad.split('\t')]
        poster.append({'ref': d[0], 'id': d[1] if len(d) > 1 and d[1] else None, 'passa': len(d) > 2 and d[2] == 'passa-in',
                       'filnamn': None})
    return poster


def las_urls(fil):
    poster = []
    for rad in Path(fil).read_text(encoding='utf-8').splitlines():
        rad = rad.strip()
        if not rad or rad.startswith('#'):
            continue
        d = [x.strip() for x in rad.split('\t')]
        poster.append({'ref': d[0], 'id': None, 'passa': False, 'filnamn': d[1] if len(d) > 1 and d[1] else None})
    return poster


def bildbacklogg(rot=None):
    """Poster ur data/utkast/bildbatch/*-ej-hamtade.txt och godkända rader i *-lista.txt vars händelse saknar images/events/<id>.webp."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    mapp = rot / 'data' / 'utkast' / 'bildbatch'
    poster, sedda = [], set()
    for fil in sorted(mapp.glob('*-ej-hamtade.txt')) + sorted(mapp.glob('*-lista.txt')):
        for p in las_lista(fil):
            if p['id'] is None or p['ref'] in sedda or (rot / 'images' / 'events' / f'{p["id"]}.webp').exists():
                continue
            sedda.add(p['ref'])
            poster.append(p)
    return poster


def redan_hamtade(foralder):
    """Referenser som redan finns som 'ok' i något index.json direkt under foralder (inkommande/<namn>/)."""
    ref = set()
    for f in Path(foralder).glob('*/index.json'):
        try:
            d = json.loads(f.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            continue
        ref.update(x['ref'] for x in d.get('filer', []) if x.get('status') == 'ok' and (f.parent / x.get('fil', '')).is_file())
    return ref


def bildkandidater(rot=None, region=None, per_handelse=2, hoppa_over=()):
    """Poster ur data/utkast/bildkandidater/*.json för händelser som saknar images/events/<id>.webp.
    Högst per_handelse kandidater per händelse: licens 'trolig' före 'flagga' (aldrig 'avvisad'), bredare bilder före smala,
    i filens ordning i övrigt. Samma fil till flera händelser hämtas en gång."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    poster, sedda = [], set(hoppa_over)
    klara_id = set()
    for fil in sorted((rot / 'data' / 'utkast' / 'bildkandidater').glob('*.json')):
        d = json.loads(fil.read_text(encoding='utf-8'))
        for h in d.get('handelser', []):
            if h['id'] in klara_id or (rot / 'images' / 'events' / f'{h["id"]}.webp').exists():
                continue
            if region and h.get('varldsdel', '').lower() != region.lower():
                continue
            ok = [c for c in h.get('kandidater', []) if c.get('licensstatus') in ('trolig', 'flagga')]
            ok.sort(key=lambda c: (c['licensstatus'] != 'trolig', bool(c.get('smal'))))
            valda = [c for c in ok if c['fil'] not in sedda][:per_handelse]
            for c in valda:
                sedda.add(c['fil'])
                poster.append({'ref': c['fil'], 'id': h['id'], 'passa': False, 'filnamn': None})
            if valda:
                klara_id.add(h['id'])
    return poster


# ---------------------------------------------------------------- huvudstäder (#3181)
WIKIDATA_SPARQL = 'https://query.wikidata.org/sparql'
WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php'
SPRAK = ('sv', 'en', 'de', 'es', 'fr')
SPARQL_FIL = 'wikidata-huvudstader'
MANIFEST = 'huvudstader.json'
SPARQL_BIT = 40          # så många riken per SPARQL-fråga; fler delas i flera frågor (wikidata-huvudstader-1, -2 …), så att ingen fråga blir för lång
KVAR = 'kvar'            # --huvudstader kvar: alla riken som ännu saknar huvudstad


def kvar_rikesid(rot=None):
    """Alla riken i data/empires/index.json som ännu saknar huvudstad, i filens ordning: grupper utan capitals, utan capitalPoint
    (stat utan känd gräns, har sin huvudstad där) och utan areaKind (områden som inte är stater får ingen huvudstad)."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    grupper = json.loads((rot / 'data' / 'empires' / 'index.json').read_text(encoding='utf-8'))['groups']
    return [g['id'] for g in grupper if not g.get('capitals') and not g.get('capitalPoint') and not g.get('areaKind')]


def las_rikesid(varden, rot=None):
    """Rikenas id ur --huvudstader: kommaseparerade id eller filer med ett id per rad (# är kommentar), eller ordet kvar för alla
    riken som ännu saknar huvudstad (kvar_rikesid). Ordningen behålls."""
    ids = []
    for v in varden:
        rader = (kvar_rikesid(rot) if v.strip() == KVAR else
                 Path(v).read_text(encoding='utf-8').splitlines() if Path(v).is_file() else v.split(','))
        for r in rader:
            r = r.split('#', 1)[0].strip()
            if r and r not in ids:
                ids.append(r)
    return ids


def rike_kallor(ids, rot=None):
    """[{id, namn, from, to, qid, wikipedia: [titlar]}] ur data/empires/index.json och data/sources.json.
    qid är den första wd-källan i rikets faktaruta (facts.sources), titlarna de engelska Wikipedia-källorna. Kastar ValueError
    för ett id som inte finns."""
    rot = Path(rot) if rot else Path(__file__).resolve().parent.parent
    grupper = {g['id']: g for g in json.loads((rot / 'data' / 'empires' / 'index.json').read_text(encoding='utf-8'))['groups']}
    kallor = {k['id']: k for k in json.loads((rot / 'data' / 'sources.json').read_text(encoding='utf-8'))['sources']}
    ut = []
    for i in ids:
        g = grupper.get(i)
        if g is None:
            raise ValueError(f'riket {i} finns inte i data/empires/index.json')
        qid, titlar = None, []
        for k in (g.get('facts') or {}).get('sources', []):
            url = kallor.get(k, {}).get('url', '')
            m = re.match(r'https://www\.wikidata\.org/wiki/(Q\d+)$', url)
            if m and k.startswith('wd-') and qid is None:
                qid = m.group(1)
            m = re.match(r'https://en\.wikipedia\.org/wiki/([^#?]+)$', url)
            if m:
                t = urllib.parse.unquote(m.group(1)).replace('_', ' ')
                if t not in titlar:
                    titlar.append(t)
        ut.append({'id': i, 'namn': (g.get('name') or {}).get('sv'), 'from': g.get('from'), 'to': g.get('to'), 'qid': qid,
                   'wikipedia': titlar})
    return ut


def sparql_fraga(qids):
    """En fråga: rikets huvudstäder (P36) med rang, start- och slutår, städernas koordinater och namn, rikets engelska artikel."""
    varden = ' '.join(f'wd:{q}' for q in qids)
    namn = ' '.join(f'OPTIONAL {{ ?stad rdfs:label ?{l} FILTER(LANG(?{l}) = "{l}") }}' for l in SPRAK)
    return (f'SELECT ?rike ?stad ?rang ?start ?slut ?koord ?artikel {" ".join("?" + l for l in SPRAK)} WHERE {{ '
            f'VALUES ?rike {{ {varden} }} '
            f'OPTIONAL {{ ?artikel schema:about ?rike; schema:isPartOf <https://en.wikipedia.org/> }} '
            f'OPTIONAL {{ ?rike p:P36 ?st. ?st ps:P36 ?stad; wikibase:rank ?rang. '
            f'OPTIONAL {{ ?st pq:P580 ?start }} OPTIONAL {{ ?st pq:P582 ?slut }} '
            f'OPTIONAL {{ ?stad wdt:P625 ?koord }} {namn} }} }}')


def sparql_url(qids):
    return WIKIDATA_SPARQL + '?format=json&query=' + urllib.parse.quote(sparql_fraga(qids))


def wikipedia_url(titel):
    """Artikelns inledning (avsnitt 0, där faktarutan står) som wikitext, med omdirigeringar."""
    return (WIKIPEDIA_API + '?action=parse&format=json&prop=wikitext&redirects=1&section=0&page='
            + urllib.parse.quote(titel.replace(' ', '_'), safe=''))


def wikipedia_filnamn(titel):
    return 'wikipedia__' + sakert_filnamn(titel.replace('.', '_'))


def sparql_bitar(riken):
    """[(filnamn, qids)]: rikenas Wikidata-id i bitar om SPARQL_BIT. En enda bit heter wikidata-huvudstader som förut, flera
    wikidata-huvudstader-1, -2 …."""
    qids = [r['qid'] for r in riken if r['qid']]
    bitar = [qids[i:i + SPARQL_BIT] for i in range(0, len(qids), SPARQL_BIT)]
    return [(SPARQL_FIL if len(bitar) == 1 else f'{SPARQL_FIL}-{n}', b) for n, b in enumerate(bitar, 1)]


def huvudstad_poster(riken):
    """Poster för kor(): SPARQL-frågor för rikena (en per SPARQL_BIT riken) och en Wikipedia-inledning per artikel i rikenas källor."""
    poster = [{'ref': sparql_url(b), 'id': None, 'passa': False, 'filnamn': f, 'typ': 'json'} for f, b in sparql_bitar(riken)]
    sedda = set()
    for r in riken:
        for t in r['wikipedia']:
            if t not in sedda:
                sedda.add(t)
                poster.append({'ref': wikipedia_url(t), 'id': r['id'], 'passa': False, 'filnamn': wikipedia_filnamn(t), 'typ': 'json'})
    return poster


def artiklar_fran_sparql(mapp, riken):
    """Wikidatas engelska artikel för varje rike (ur det hämtade SPARQL-svaret), om den inte redan finns bland rikets källor.
    Lägger titeln i rikets lista och returnerar nya poster."""
    rader = []
    for namn, _ in sparql_bitar(riken):
        f = Path(mapp) / (namn + '.json')
        if f.exists():
            rader += json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', [])
    per_qid = {}
    for b in rader:
        url = b.get('artikel', {}).get('value', '')
        if url.startswith('https://en.wikipedia.org/wiki/'):
            per_qid[b['rike']['value'].rsplit('/', 1)[-1]] = urllib.parse.unquote(url.rsplit('/wiki/', 1)[1]).replace('_', ' ')
    alla = {t for r in riken for t in r['wikipedia']}
    nya = []
    for r in riken:
        t = per_qid.get(r['qid'])
        if t and t not in r['wikipedia']:
            r['wikipedia'].append(t)
            if t not in alla:
                alla.add(t)
                nya.append({'ref': wikipedia_url(t), 'id': r['id'], 'passa': False, 'filnamn': wikipedia_filnamn(t), 'typ': 'json'})
    return nya


def skriv_manifest(mapp, riken, idag=None):
    """huvudstader.json: vilka riken omgången gäller, med Wikidata-id och artiklar, för tools/huvudstader_lokalt.py."""
    d = {'schema': 'historia-globen/huvudstader-inkommande@1', 'datum': idag or date.today().isoformat(),
         'sparql': SPARQL_FIL + '.json', 'sparqlFiler': [f + '.json' for f, _ in sparql_bitar(riken)],
         'riken': [dict(r, wikipediaFiler=[wikipedia_filnamn(t) + '.json' for t in r['wikipedia']]) for r in riken]}
    (Path(mapp) / MANIFEST).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def adresser(post, original, bredd):
    """[(etikett, url)] att prova i ordning, eller kastar EjHamtad om referensen inte går att tolka."""
    titel = commons_titel(post['ref'])
    if titel:
        if original or not bredd:
            return titel, [('original', filepath_url(titel))]
        return titel, [(f'{bredd} px', filepath_url(titel, bredd)), ('original', filepath_url(titel))]
    if post['ref'].startswith('https://'):
        host = urllib.parse.urlsplit(post['ref']).hostname or ''
        if host.endswith('loc.gov') and '/item/' in post['ref']:
            raise EjHamtad('Library of Congress-poster stöds inte här: ge bildens direktadress (tile.loc.gov/…) i en --urls-fil')
        return None, [('adress', post['ref'])]
    raise EjHamtad('okänd referens: ge File:Namn.ext, en commons.wikimedia.org/wiki/File:-adress eller (i --urls) en https-adress')


def malnamn(post, titel, typ):
    """Filnamn i mappen: <id>__<Commons-namn>.<riktig ändelse>, eller bara namnet när det inte finns något id."""
    if post['filnamn']:
        bas = Path(post['filnamn']).stem if Path(post['filnamn']).suffix else post['filnamn']
        return sakert_filnamn(bas) + '.' + typ
    if titel:
        bas = Path(titel.split(':', 1)[1]).stem
    else:
        bas = Path(urllib.parse.unquote(urllib.parse.urlsplit(post['ref']).path)).stem or 'fil'
    namn = sakert_filnamn(bas)
    if post['id']:
        namn = sakert_filnamn(post['id']) + '__' + namn
    return namn + '.' + typ


# ---------------------------------------------------------------- körning
def las_index(mapp):
    f = Path(mapp) / 'index.json'
    if f.exists():
        try:
            d = json.loads(f.read_text(encoding='utf-8'))
            if d.get('schema') == SCHEMA:
                return d
        except ValueError:
            pass
    return {'schema': SCHEMA, 'filer': []}


def skriv_index(mapp, index):
    f = Path(mapp) / 'index.json'
    tmp = f.with_suffix('.tmp')
    tmp.write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    os.replace(tmp, f)


def kor(poster, mapp, hamtare, original=False, bredd=MINIATYR_BREDD, paus=PAUS, sleep=time.sleep, logg=print, idag=None):
    """Hämtar varje post till mapp. Returnerar index (dict). Skriver index.json efter varje fil, så att ett avbrott inte förlorar något."""
    mapp = Path(mapp)
    mapp.mkdir(parents=True, exist_ok=True)
    index = las_index(mapp)
    idag = idag or date.today().isoformat()
    klara = {f['ref']: f for f in index['filer'] if f.get('status') == 'ok' and (mapp / f['fil']).exists()}
    index['filer'] = [f for f in index['filer'] if f['ref'] in klara]  # ej hämtade tas om i den här körningen
    stoppad = None
    forsta = True
    for i, p in enumerate(poster, 1):
        ref = p['ref']
        if ref in klara:
            logg(f'[{i}/{len(poster)}] hoppar över (redan hämtad): {ref}')
            continue
        if stoppad:
            index['filer'].append({'ref': ref, 'id': p['id'], 'status': 'ej hämtad', 'skal': f'avbröts: {stoppad}'})
            continue
        if not forsta:
            sleep(paus)
        forsta = False
        logg(f'[{i}/{len(poster)}] {p["filnamn"] if p.get("typ") == "json" else ref}')  # en SPARQL-adress är lång
        post = {'ref': ref, 'id': p['id'], 'status': None}
        try:
            titel, kandidater = adresser(p, original, bredd)
            fel = []
            for etikett, url in kandidater:
                try:
                    data = hamtare.hamta(url)
                except EjHamtad as e:
                    fel.append(f'{etikett}: {e}')
                    logg(f'    {etikett}: {e}')
                    continue
                typ = jsontyp(data) if p.get('typ') == 'json' else filtyp(data)
                if typ is None:
                    vad = 'inget giltigt JSON-svar' if p.get('typ') == 'json' else 'ingen bild- eller SVG-fil'
                    fel.append(f'{etikett}: svaret är {vad} (börjar med {data[:40]!r})')
                    logg(f'    {etikett}: {fel[-1].split(": ", 1)[1]}')
                    continue
                fil = malnamn(p, titel, typ)
                (mapp / fil).write_bytes(data)
                post.update({'status': 'ok', 'fil': fil, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                             'hamtad_som': etikett, 'url': url, 'datum': idag})
                if p['passa']:
                    post['passa'] = True
                logg(f'    ok: {fil} ({len(data) // 1000} kB, {etikett})')
                break
            if post['status'] != 'ok':
                post.update({'status': 'ej hämtad', 'skal': '; '.join(fel)})
        except EjHamtad as e:
            post.update({'status': 'ej hämtad', 'skal': str(e)})
            logg(f'    {e}')
        except Stopp as e:
            stoppad = str(e)
            post.update({'status': 'ej hämtad', 'skal': stoppad})
            logg(f'    STOPP: {e}')
        index['filer'].append(post)
        skriv_index(mapp, index)
    index['stoppad'] = stoppad
    skriv_index(mapp, index)
    return index


def skriv_ej_hamtade(mapp, poster, index):
    """Rader som går att köra igen: samma format som --lista."""
    ej = {f['ref'] for f in index['filer'] if f.get('status') != 'ok'}
    rader = [f'# Ej hämtade av tools/hamta_lokalt.py {date.today().isoformat()}; kör igen med --lista']
    for p in poster:
        if p['ref'] in ej:
            rader.append('\t'.join([p['ref']] + ([p['id'] or ''] if p['id'] or p['passa'] else []) + (['passa-in'] if p['passa'] else [])))
    f = Path(mapp) / 'ej-hamtade.txt'
    if len(rader) == 1:
        if f.exists():
            f.unlink()  # allt är hämtat nu: en gammal lista ska inte ligga kvar
        return None
    f.write_text('\n'.join(rader) + '\n', encoding='utf-8')
    return f


def rapport(index, mapp, logg=print):
    ok = [f for f in index['filer'] if f.get('status') == 'ok']
    ej = [f for f in index['filer'] if f.get('status') != 'ok']
    mb = sum(f['bytes'] for f in ok) / 1_000_000
    logg('')
    logg(f'Klart: {len(ok)} hämtade ({mb:.1f} MB), {len(ej)} ej hämtade. Mapp: {Path(mapp).resolve()}')
    for f in ej:
        logg(f'  EJ HÄMTAD: {f["ref"]}: {f.get("skal")}')
    if index.get('stoppad'):
        logg('')
        logg('Wikimedia bad oss vänta. Vänta cirka tio minuter och kör exakt samma kommando igen: det som redan är hämtat hoppas över.')


# ---------------------------------------------------------------- upp till repot
def git(args, cwd, check=True):
    r = subprocess.run(['git'] + args, cwd=str(cwd), stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
    if check and r.returncode != 0:
        raise RuntimeError(f'git {" ".join(args)} misslyckades: {r.stderr.strip() or r.stdout.strip()}')
    return r.stdout.strip()


def kontrollera_git_identitet(mapp):
    """Kastar RuntimeError med exakta kommandon om git inte vet vem du är (annars faller commit först efter nedladdningen)."""
    try:
        rot = Path(git(['rev-parse', '--show-toplevel'], Path(mapp).resolve() if Path(mapp).exists() else Path.cwd()))
    except (RuntimeError, OSError) as e:
        raise RuntimeError('du står inte i en git-kopia av repot: kör verktyget från historia-globen-mappen') from e
    if not git(['config', 'user.email'], rot, check=False) or not git(['config', 'user.name'], rot, check=False):
        raise RuntimeError('git vet inte vem du är (namn och e-post saknas). Kör detta en gång i projektmappen, med ditt eget namn och din e-post, '
                           'och kör sedan samma kommando igen:\n'
                           '  git config user.name "Ditt Namn"\n'
                           '  git config user.email "din.epost@example.com"')


def push(mapp, namn, logg=print):
    """Egen gren inkommande/<namn>, bara den här mappen committas, grenen pushas, och du hamnar på din gren igen.
    Misslyckas commit eller push städas grenen och indexet bort, så att ett nytt försök börjar rent."""
    mapp = Path(mapp).resolve()
    try:
        rot = Path(git(['rev-parse', '--show-toplevel'], mapp))
    except (RuntimeError, OSError) as e:
        raise RuntimeError('mappen ligger inte i en git-kopia av repot: kör verktyget från historia-globen-mappen') from e
    if rot not in mapp.parents and rot != mapp:
        raise RuntimeError('mappen ligger utanför repot')
    kontrollera_git_identitet(mapp)
    ursprung = git(['rev-parse', '--abbrev-ref', 'HEAD'], rot)
    gren = f'inkommande/{sakert_filnamn(namn)}'
    finns = git(['branch', '--list', gren], rot) or git(['ls-remote', '--heads', 'origin', gren], rot, check=False)
    if finns:
        gren += '-' + datetime.now().strftime('%H%M')
    if gren.split('/')[-1] in ('main', 'production') or gren in ('main', 'production'):
        raise RuntimeError('vägrar använda main eller production')
    rel = str(mapp.relative_to(rot))
    git(['switch', '-c', gren], rot)
    klart = False
    try:
        git(['add', '--', rel], rot)
        git(['commit', '-m', f'Inkommande filer: {namn} (hämtade lokalt med tools/hamta_lokalt.py)', '--', rel], rot)
        git(['push', '-u', 'origin', gren], rot)
        klart = True
    finally:
        if ursprung and ursprung != 'HEAD':
            git(['switch', ursprung], rot, check=False)
            if not klart:
                git(['reset', '-q', '--', rel], rot, check=False)
                if git(['rev-list', '--count', f'{ursprung}..{gren}'], rot, check=False) in ('', '0'):
                    git(['branch', '-D', gren], rot, check=False)  # inget committades: ta bort den tomma grenen
    logg(f'Uppladdat på grenen {gren}. Skriv till Claude Code att grenen {gren} finns, så läggs filerna in.')
    return gren


def main(argv=None):
    ap = argparse.ArgumentParser(description='Hämtar filer lokalt (Commons och andra adresser) och kan lägga upp dem på en gren.')
    ap.add_argument('--namn', required=True, help='namn på omgången: filerna hamnar i inkommande/<namn>/ (bokstäver, siffror, bindestreck)')
    ap.add_argument('--lista', action='append', default=[], metavar='FIL', help='referens<TAB>händelse-id per rad (som tools/bild_hamta.py)')
    ap.add_argument('--fil', action='append', default=[], metavar='File:Namn.ext', help='en Commons-fil (upprepas)')
    ap.add_argument('--urls', action='append', default=[], metavar='FIL', help='adress<TAB>filnamn per rad, för andra källor än Commons')
    ap.add_argument('--bildbacklogg', action='store_true', help='alla bilder i data/utkast/bildbatch/ som ännu saknar images/events/<id>.webp')
    ap.add_argument('--bildkandidater', action='store_true', help='kandidaterna i data/utkast/bildkandidater/ för händelser som saknar bild')
    ap.add_argument('--region', help='med --bildkandidater: bara en världsdel (Afrika, Amerika, Asien, Europa, Oceanien)')
    ap.add_argument('--per-handelse', type=int, default=2, help='med --bildkandidater: högst så många kandidater per händelse (standard 2)')
    ap.add_argument('--huvudstader', action='append', default=[], metavar='ID,ID|FIL|kvar',
                    help='källorna för rikenas huvudstäder: rikenas id (kommaseparerade) eller en fil med ett id per rad, eller kvar för alla riken som saknar huvudstad (#3181)')
    ap.add_argument('--original', action='store_true', help='originalfilen i stället för en 960 px bred bild (SVG, vapen, flaggor)')
    ap.add_argument('--bredd', type=int, default=MINIATYR_BREDD, help=f'bredd i bildpunkter på bilden som hämtas (standard {MINIATYR_BREDD})')
    ap.add_argument('--ut', default='inkommande', help='föräldermapp (standard inkommande)')
    ap.add_argument('--max-mb', type=int, default=MAX_MB)
    ap.add_argument('--max-vanta', type=int, default=MAX_VANTA, help='längsta väntan på Retry-After i sekunder')
    ap.add_argument('--paus', type=float, default=PAUS, help='sekunder mellan filerna')
    ap.add_argument('--push', action='store_true', help='lägg mappen på grenen inkommande/<namn> och pusha den')
    a = ap.parse_args(argv)
    if not re.fullmatch(r'[\w\-]+', a.namn):
        ap.error('--namn får bara ha bokstäver, siffror, understreck och bindestreck')
    poster = []
    for f in a.lista:
        poster += las_lista(f)
    for f in a.urls:
        poster += las_urls(f)
    for r in a.fil:
        poster.append({'ref': r, 'id': None, 'passa': False, 'filnamn': None})
    if a.bildbacklogg:
        poster += bildbacklogg()
    if a.bildkandidater:
        poster += bildkandidater(region=a.region, per_handelse=a.per_handelse, hoppa_over=redan_hamtade(a.ut))
    riken = []
    if a.huvudstader:
        try:
            riken = rike_kallor(las_rikesid(a.huvudstader))
        except ValueError as e:
            ap.error(str(e))
        for r in riken:
            if not r['qid']:
                print(f'Obs: {r["id"]} har ingen Wikidata-källa (wd-…) i faktarutan; bara Wikipedia hämtas för det riket.')
        poster += huvudstad_poster(riken)
    if not poster:
        ap.error('ange vad som ska hämtas: --lista, --fil, --urls, --huvudstader, --bildbacklogg eller --bildkandidater (eller så finns inget kvar att hämta)')
    sedda, unika = set(), []
    for p in poster:
        if p['ref'] not in sedda:
            sedda.add(p['ref'])
            unika.append(p)
    mapp = Path(a.ut) / a.namn
    print(f'Hämtar {len(unika)} filer till {mapp} (Ctrl+C avbryter; kör om samma kommando för att fortsätta).')
    if a.push:
        try:
            kontrollera_git_identitet(Path.cwd())  # före nedladdningen, så att ingen väntar i onödan
        except RuntimeError as e:
            print(f'\nKan inte använda --push än: {e}')
            return 2
    hamtare = Hamtare(max_vanta=a.max_vanta, max_mb=a.max_mb)
    try:
        index = kor(unika, mapp, hamtare, original=a.original, bredd=0 if a.original else a.bredd, paus=a.paus)
        if riken:
            # Andra varvet: Wikidatas engelska artikel för riken vars källor saknar den (kräver SPARQL-svaret från första varvet)
            nya = [p for p in artiklar_fran_sparql(mapp, riken) if p['ref'] not in sedda]
            if nya and not index.get('stoppad'):
                print(f'Hämtar {len(nya)} artiklar till som Wikidata länkar till.')
                unika += nya
                index = kor(unika, mapp, hamtare, paus=a.paus)
            skriv_manifest(mapp, riken)
    except KeyboardInterrupt:
        print('\nAvbrutet. Det som redan är hämtat finns kvar; kör samma kommando igen för att fortsätta.')
        return 130
    ej = skriv_ej_hamtade(mapp, unika, index)
    rapport(index, mapp)
    if ej:
        print(f'  De som saknas står i {ej} (samma format som --lista).')
    antal_ok = sum(1 for f in index['filer'] if f.get('status') == 'ok')
    if a.push and antal_ok:
        try:
            push(mapp, a.namn)
        except RuntimeError as e:
            print(f'\nKunde inte pusha automatiskt: {e}')
            print(f'Filerna ligger kvar i {mapp.resolve()}. Ladda upp mappen på GitHub (Add file, Upload files, ny gren) enligt docs/hamta-lokalt.md.')
            return 2
    elif a.push:
        print('Inget hämtades, så inget pushades.')
    return 0 if not index['filer'] or all(f.get('status') == 'ok' for f in index['filer']) else 1


if __name__ == '__main__':
    sys.exit(main())
