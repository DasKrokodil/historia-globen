#!/usr/bin/env python3
"""Prov för tools/personpoang.py (#3108): poäng, filter av levande, år utan år 0, fält, väntan vid 429 och utdata.

Falsk transport: wbgetentities-svaren är påhittade provsvar, inget nätverk, inga riktiga personer.
Kör: python3 -I tests/personpoang-test.py
"""
import email.message
import json
import os
import sys
import tempfile
import urllib.error
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import personpoang as p  # noqa: E402
import bildkandidater  # noqa: E402

fel = []


def kolla(villkor, text):
    if not villkor:
        fel.append(text)


def snak(v, typ='value'):
    return {'mainsnak': {'snaktype': typ, 'datavalue': {'value': v}} if typ == 'value' else {'snaktype': typ}, 'rank': 'normal'}


def tid(ar, prec=9):
    return {'time': f'{"-" if ar < 0 else "+"}{abs(ar):04d}-00-00T00:00:00Z', 'precision': prec}


def post(sl, kon, yrken, fod, dod=None, fam=(), fodort=None, dodtyp='value'):
    c = {'P21': [snak({'id': kon})], 'P106': [snak({'id': y}) for y in yrken], 'P569': [snak(tid(fod))]}
    if dod is not None:
        c['P570'] = [snak(tid(dod))]
    if dodtyp == 'somevalue':
        c['P570'] = [snak(None, 'somevalue')]
    for i, egenskap in enumerate(fam):
        c[egenskap] = [snak('x')]
    if fodort:
        c['P19'] = [snak({'id': fodort})]
    return {'claims': c, 'sitelinks': {f'w{i}wiki': {} for i in range(sl)}}


PARTER = {
    'Q10': post(100, p.MAN, ['Q901', 'Q902'], -383, -321, fam=['P1417', 'P3365', 'P4223'], fodort='Q50'),  # två familjer
    'Q11': post(80, p.KVINNA, ['Q903'], 1867, 1934, fam=['P1415'], fodort='Q51'),
    'Q12': post(300, p.MAN, ['Q901'], 1950),  # levande: ingen P570
    'Q13': post(40, p.MAN, ['Q904'], 1500, dodtyp='somevalue', dod=None),  # dödsår okänt men död
    'Q14': post(60, p.MAN, ['Q905'], 1940, 1980),  # populärmusik: konst
    'Q15': post(70, p.MAN, ['Q906'], 1451, 1506),
    'Q99': {'id': 'Q99', 'missing': ''},
}
ETIKETTER = {'Q901': 'philosopher', 'Q902': 'mathematician', 'Q903': 'physicist', 'Q904': 'prophet',
             'Q905': 'singer', 'Q906': 'explorer', 'Q6581097': 'male', 'Q6581072': 'female'}
PLATSER = {'Q50': (23.7, 37.9), 'Q51': (21.0, 52.2)}

anrop = []
tillstand = {'forsta': True, 'fel429': 0}


def falsk(url):
    q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
    anrop.append(q)
    if tillstand['fel429'] > 0:
        tillstand['fel429'] -= 1
        h = email.message.Message()
        h['Retry-After'] = '2'
        raise urllib.error.HTTPError(url, 429, 'Too Many Requests', h, None)
    ids = q['ids'][0].split('|')
    kolla(len(ids) <= 50, 'högst 50 id:n per anrop')
    props = q['props'][0]
    ent = {}
    for i in ids:
        if 'labels' in props:
            ent[i] = {'id': i, 'labels': {'en': {'language': 'en', 'value': ETIKETTER[i]}}}
        elif i in PLATSER:
            ent[i] = {'id': i, 'claims': {'P625': [snak({'longitude': PLATSER[i][0], 'latitude': PLATSER[i][1]})]}}
        else:
            ent[i] = PARTER.get(i, {'id': i, 'missing': ''})
    return {'entities': ent}


def klient(tmp, cache=True):
    return bildkandidater.Klient(cache_dir=Path(tmp) / 'cache' if cache else None, sleep=lambda s: None, opener=falsk,
                                 log=lambda m: None)


# 1. År utan år 0
kolla(p.ar_ur_tid(tid(-383)) == (-382, 9), '384 f.Kr. i Wikidata (-0383) ska bli astronomiskt -382')
kolla(p.ar_ur_tid({'time': '-0001-00-00T00:00:00Z', 'precision': 9}) == (0, 9), 'Wikidatas år -1 (1 f.Kr.) ska bli 0')
kolla(p.ar_ur_tid(tid(1564, 11)) == (1564, 11), 'år 1564 ska bli 1564')
kolla(p.ar_ur_tid(None) is None, 'saknat tidsvärde ger None')

# 2. Fält och populärmusik
kolla(p.falt_av(['philosopher', 'mathematician', 'physicist'])[0][:2] == ['idéer', 'vetenskap'] or
      p.falt_av(['philosopher', 'mathematician', 'physicist'])[0][0] == 'vetenskap', 'två vetenskapsyrken slår ett idéyrke')
kolla(p.falt_av(['singer', 'film actor']) == (['konst'], 'konst'), 'populärmusik och film räknas som konst (2026-12-10)')
kolla(p.falt_av(['businessperson', 'athlete']) == ([], None), 'affärsman och idrottare ger inget fält')
kolla(p.falt_av(['explorer'])[1] == 'upptäckt och resor', 'upptäcktsresande är ett eget fält')

# 3. Kulturkrets: ruta och födelseårsvillkor
kolla(p.kulturkrets(139.7, 35.7, 1700) == 'Japan', 'Tokyo-ruta ska ge Japan')
kolla(p.kulturkrets(30.0, 31.0, -60) == 'Egypten (faraonisk/ptolemaisk)', 'Nildeltat före islam ska ge Egypten')
kolla(p.kulturkrets(0, 51.5, 1800, 'Europa') == 'Europa', 'London ska ge Europa via regionen')
kolla(p.kulturkrets(None, None, 1800) is None, 'utan koordinater ingen krets')

# 4. Hela körningen med falsk transport
kand = [{'qid': q, 'lon': 10.0, 'lat': 50.0, 'region': 'Europa'} for q in
        ['Q10', 'Q11', 'Q12', 'Q13', 'Q14', 'Q15', 'Q99']]
with tempfile.TemporaryDirectory() as tmp:
    v = p.Vantan(klient(tmp), 3600, sleep=lambda s: None)
    personer, rap = p.kor(kand, v, log=lambda m: None)
    per = {x['qid']: x for x in personer}
    kolla(rap['levandeBortsorterade'] == 1 and 'Q12' not in per, 'Q12 saknar P570 och ska sorteras bort')
    kolla(rap['saknadePoster'] == 1, 'Q99 saknas i Wikidata och räknas som saknad post')
    kolla('Q13' in per, 'somevalue i P570 betyder död med okänt datum och ska tas med')
    kolla(per['Q10']['poang'] == 100 + 2 and per['Q10']['familjer'] == ['britannica', 'treccani'],
          'Q10: 100 språkversioner + 2 familjer (Treccanis två identifierare räknas som en)')
    kolla(per['Q10']['fodelse']['ar'] == -382, 'Q10 född -383 i Wikidata ska bli -382')
    kolla(per['Q10']['kon'] == 'man' and per['Q11']['kon'] == 'kvinna', 'kön ur P21')
    kolla(per['Q10']['falt'] and per['Q10']['platsKalla'] == 'ort' and per['Q10']['fodelseort'][0]['lon'] == 23.7,
          'födelseortens koordinater ska läsas ur platsposten')
    kolla(per['Q14']['falt'] == ['konst'] and per['Q14']['primartFalt'] == 'konst', 'Q14 (sångare) ska nu få konst')
    kolla(per['Q15']['primartFalt'] == 'upptäckt och resor', 'Q15 ska få upptäckt och resor')
    kolla(per['Q13']['platsKalla'] == 'kandidatlistan', 'utan ort används kandidatlistans koordinat')
    kolla([x['poang'] for x in personer] == sorted((x['poang'] for x in personer), reverse=True), 'sorterat efter poäng')
    kolla(all(len(a['ids'][0].split('|')) <= 50 for a in anrop), 'aldrig fler än 50 id:n')
    # Cachen: en andra körning gör inga nya nätverksanrop
    antal = len(anrop)
    p.kor(kand, p.Vantan(klient(tmp), 3600, sleep=lambda s: None), log=lambda m: None)
    kolla(len(anrop) == antal, 'andra körningen ska komma ur cachen')

# 5. 50 per anrop
anrop.clear()
with tempfile.TemporaryDirectory() as tmp:
    ids = [f'Q{1000 + i}' for i in range(120)]
    p.hamta_poster(p.Vantan(klient(tmp), 3600), ids, 'claims|sitelinks')
    kolla(len(anrop) == 3, '120 id:n ska ge tre anrop (50, 50, 20)')

# 6. Väntan: Retry-After respekteras, 429 väntas ut, och till slut ges upp vid tidsgränsen
with tempfile.TemporaryDirectory() as tmp:
    sov = []
    tillstand['fel429'] = 5  # fler än Klients tre försök: Vantan måste vänta vidare
    klocka = [0]

    def sleep(s):
        sov.append(s)
        klocka[0] += s

    k = bildkandidater.Klient(cache_dir=Path(tmp) / 'c', sleep=sleep, opener=falsk, log=lambda m: None)
    v = p.Vantan(k, 3600, klocka=lambda: klocka[0], sleep=sleep, log=lambda m: None)
    svar = v.hamta({'action': 'wbgetentities', 'ids': 'Q10', 'props': 'claims|sitelinks'})
    kolla('Q10' in svar['entities'], 'svaret ska komma efter 429')
    kolla(2 in sov and p.VANTA_VID_429 in sov, f'Retry-After (2 s) och väntan efter uppgivet försök ska märkas: {sov}')
    tillstand['fel429'] = 10 ** 6
    v2 = p.Vantan(bildkandidater.Klient(cache_dir=None, sleep=sleep, opener=falsk, log=lambda m: None), 300,
                  klocka=lambda: klocka[0], sleep=sleep, log=lambda m: None)
    try:
        v2.hamta({'action': 'wbgetentities', 'ids': 'Q11', 'props': 'claims'})
        kolla(False, 'ska ge upp när tidsgränsen är nådd')
    except bildkandidater.Hamtningsfel as e:
        kolla(e.kod == '429', 'felet ska vara 429')
    tillstand['fel429'] = 0

# 7. User-Agent utan personuppgifter, och utdata bara under data/utkast/
kolla(bildkandidater.USER_AGENT == 'Historia-globen (https://github.com/DasKrokodil/historia-globen)', 'User-Agent')
try:
    p.sakra_utkastvag(ROOT / 'data' / 'sources.json')
    kolla(False, 'skrivning utanför data/utkast/ ska stoppas')
except SystemExit:
    pass

# 8. main skriver filen med rätt form, utan text
with tempfile.TemporaryDirectory() as tmp:
    os.environ['HISTORIA_GLOBEN_PROV_UT'] = tmp
    kfil = Path(tmp) / 'kand.json'
    kfil.write_text(json.dumps({'kandidater': kand}), encoding='utf-8')
    ut = Path(tmp) / 'poang.json'
    orig = bildkandidater.Klient._open
    bildkandidater.Klient._open = staticmethod(falsk)
    try:
        p.main(['--kandidater', str(kfil), '--ut', str(ut), '--cache', str(Path(tmp) / 'c'), '--tak', '6'])
    finally:
        bildkandidater.Klient._open = orig
    d = json.loads(ut.read_text(encoding='utf-8'))
    kolla(d['schema'] == p.SCHEMA and len(d['personer']) == 5, f'fem avlidna av sex första: {len(d["personer"])}')
    kolla(not any(k in ('summary', 'text', 'label', 'namn') for pe in d['personer'] for k in pe), 'ingen text i personposterna')

if fel:
    print('FEL:\n- ' + '\n- '.join(fel))
    sys.exit(1)
print('personpoang-test: ok')
