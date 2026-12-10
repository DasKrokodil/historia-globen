#!/usr/bin/env python3
"""Poäng för personkandidaterna (#3108, del av #161 och #2643; beslutet 2026-12-09 punkt 8).

Läser data/utkast/teman/personer.json (3 000 kandidater ur #2584), hämtar per Q-id den öppna Wikidata-posten med
`wbgetentities` (högst 50 per anrop) och skriver data/utkast/teman/personer-poang.json: poäng, fält och kulturkrets per
avliden person. Ingen text skrivs, bara Q-id, siffror och kortnamn. Appen läser inte data/utkast/.

  python3 tools/personpoang.py                       hela körningen (väntar ut 429, högst 4 timmar)
  python3 tools/personpoang.py --max-timmar 1        kortare väntan
  python3 tools/personpoang.py --offline             bara cachen, inget nätverk
  python3 tools/personpoang.py --tak 100              bara de 100 första kandidaterna (prov)

Poäng = antal språkversioner (sitelinks, alla Wikimedia-projekt) + antal uppslagsverksfamiljer vars identifierare finns i
posten (bilaga 2 i docs/utkast/issue-2643/personurval.md; ett uppslagsverks olika identifierare räknas som en familj).
Uppslagsverken är inte öppnade: identifieraren i Wikidata är ett screeningmått (beslutet 2026-12-01 punkt 7).

Levande personer (saknad P570) sorteras bort (beslutet 2026-12-01 punkt 1 och 9). Fält (politik, vetenskap, konst, religion,
idéer, upptäckt och resor) sätts ur yrkenas engelska etiketter (P106), hämtade vid varje körning; populärmusik och film
räknas som konst (DasKrokodil 2026-12-10). Kulturkretsen är en GROV ruta ur koordinaterna (verksamhetsort, annars
födelseort) och är en bedömning, inte Wikidata: den ska granskas i urvalet (steg B) innan någon räknar på den.

År: Wikidatas JSON saknar år 0; år före vår tideräkning får 1 tillagt, så resultatet är astronomiskt (0 = 1 f.Kr.).

Hämtning: beskrivande User-Agent utan personuppgifter, Retry-After respekteras, cache utanför repot så att en avbruten
körning fortsätter där den slutade. Bara standardbiblioteket.
"""
import argparse
import json
import re
import sys
import time
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bildkandidater  # noqa: E402
from bildkandidater import Hamtningsfel, Klient, i_batchar, sakra_utkastvag  # noqa: E402

bildkandidater.USER_AGENT = 'Historia-globen (https://github.com/DasKrokodil/historia-globen)'
ROOT = Path(__file__).resolve().parent.parent
UT = ROOT / 'data' / 'utkast' / 'teman'
KANDIDATER = UT / 'personer.json'
UTFIL = UT / 'personer-poang.json'
API = 'https://www.wikidata.org/w/api.php'
SCHEMA = 'historia-globen/personpoang@1'
VANTA_VID_429 = 60  # sekunder mellan försöken när Klient har gett upp (den väntar själv upp till 120 s per försök)
MAN, KVINNA = 'Q6581097', 'Q6581072'  # kontrolleras mot etiketterna vid varje körning (tests och --kontrollera)

# Bilaga 2 i docs/utkast/issue-2643/personurval.md: uppslagsverksfamiljer och Wikidata-egenskaper.
FAMILJER = {
    'britannica': ['P1417'], 'treccani': ['P3365', 'P4223', 'P1986', 'P7620'], 'larousse': ['P6058'],
    'universalis': ['P3219'], 'brockhaus': ['P5019'], 'snl-nbl': ['P4342', 'P5080', 'P12721'],
    'gran-enciclopedia-catalana': ['P12385', 'P1296'], 'bre': ['P2924', 'P11514'], 'pwn': ['P7305'],
    'cihai': ['P13078'], 'encyclopedia-of-china': ['P14541', 'P9545', 'P10565'], 'naver': ['P7506'], 'daum': ['P5184'],
    'korean-culture': ['P9475'], 'tdv-islam': ['P7314'], 'encyclopaedia-of-islam': ['P9862', 'P9878', 'P9879', 'P12916'],
    'encyclopaedia-islamica': ['P11926'], 'oxford-islamic-world': ['P12631', 'P12628', 'P12637'], 'odnb': ['P1415'],
    'anb': ['P4823'], 'adb': ['P1907'], 'dnzb': ['P2745'], 'dcb': ['P2753'], 'sbl': ['P3217'], 'dbl': ['P8341'],
    'dib': ['P6829'], 'kansallisbiografia': ['P2180'], 'hbl-kroatien': ['P8581'], 'psb': ['P8130'],
    'catholic-encyclopedia': ['P3241'], 'jewish-encyclopedia': ['P8590', 'P3710', 'P1438'], 'sep': ['P3123'],
    'iep': ['P5088'], 'mactutor': ['P1563'], 'whe': ['P9000'], 'eom': ['P7554'], 'dacb': ['P15061'],
    'georgian-encyclopedia': ['P13691'], 'encyclopedia-of-ukraine': ['P4613', 'P8935', 'P9070', 'P9765'],
    'dbe': ['P4459'], 'obl': ['P6194'], 'bnb': ['P6234'], 'biografisch-portaal': ['P651', 'P7941'],
    'beliana': ['P8669'], 'lithuanian': ['P7666'], 'latvian': ['P6870'], 'orthodox': ['P5002'],
    'berbere': ['P8472', 'P9198'], 'african-american-history': ['P13956'], 'biography-com': ['P13947'],
    'dictionary-of-sydney': ['P3794'], 'jefferson': ['P8630'], 'marxism': ['P13834'],
    'middle-ages': ['P12685', 'P12775'], 'late-antiquity': ['P13279'], 'arab-encyclopedia': ['P13750'],
    'renaissance-philosophy': ['P9563'], 'medieval-philosophy': ['P10782'], 'astronomers': ['P9626'],
    'jewish-women': ['P9430'], 'skbl': ['P4963'], 'enciclopedia-delle-donne': ['P6488'],
}
EGENSKAP_TILL_FAMILJ = {p: f for f, ps in FAMILJER.items() for p in ps}

# Fält ur yrkenas engelska etiketter (Wikidata, P106). Ordningen avgör vilket fält som är det primära vid lika antal.
FALT = {
    'politik': {'politician', 'statesperson', 'monarch', 'ruler', 'emperor', 'sovereign', 'military leader', 'revolutionary',
                'diplomat', 'head of state', 'king', 'queen', 'pharaoh', 'military personnel', 'soldier', 'pope',
                'dictator', 'regent', 'tsar', 'caliph', 'sultan', 'activist', 'civil rights advocate', 'lawyer'},
    'vetenskap': {'physicist', 'mathematician', 'astronomer', 'chemist', 'biologist', 'physician', 'scientist', 'inventor',
                  'engineer', 'geologist', 'naturalist', 'psychologist', 'psychoanalyst', 'neurologist', 'botanist',
                  'theoretical physicist', 'cosmologist', 'zoologist', 'anatomist', 'surgeon', 'geographer',
                  'university teacher', 'astrophysicist', 'physiologist', 'meteorologist', 'cartographer'},
    'konst': {'painter', 'poet', 'writer', 'novelist', 'composer', 'sculptor', 'playwright', 'architect', 'draftsperson',
              'printmaker', 'essayist', 'short story writer', 'dramatist', 'visual artist', 'organist', 'pianist',
              'illustrator', 'engraver', 'photographer', 'prose writer', 'children\'s writer', 'librettist'},
    'religion': {'prophet', 'theologian', 'priest', 'religious leader', 'founder of religion', 'preacher', 'monk',
                 'Buddhist monk', 'bishop', 'saint', 'missionary', 'Christian', 'imam', 'rabbi', 'pastor',
                 'Anglican priest', 'cardinal', 'mystic', 'reformer', 'religious figure'},
    'idéer': {'philosopher', 'economist', 'sociologist', 'historian', 'jurist', 'political scientist', 'theorist',
              'political theorist', 'anthropologist', 'social scientist', 'logician', 'linguist', 'educator',
              'political philosopher', 'ethicist', 'social reformer'},
    'upptäckt och resor': {'explorer', 'navigator', 'conquistador', 'traveler', 'seafarer', 'sailor', 'adventurer',
                           'travel writer', 'cartographer', 'colonizer', 'mountaineer', 'discoverer', 'voyager'},
}
FALT_ORDNING = list(FALT)
# Populärmusik och film räknas som konst (DasKrokodil 2026-12-10, ändrat mot beslutet 2026-12-09 punkt 2).
FALT['konst'] |= {'singer', 'actor', 'film actor', 'film director', 'television actor', 'singer-songwriter', 'songwriter',
                  'rock musician', 'stage actor', 'film producer', 'screenwriter', 'voice actor', 'musician', 'dancer'}
# Yrken utan fält på egen hand (ingen av de sex fälten).
UTAN_FALT = {'model', 'entertainer', 'television presenter', 'comedian', 'businessperson', 'entrepreneur', 'athlete'}

# Grova rutor (lon_min, lon_max, lat_min, lat_max) i den ordning de prövas. En bedömning, inte ett historiskt facit.
# Ett fjärde värde (efter_ar) betyder: gäller bara födda efter det året, annars prövas nästa ruta.
KRETSAR = [
    ('Japan', 128, 146, 30, 46, None),
    ('Korea', 124, 131, 33, 43, None),
    ('Kina', 98, 124, 22, 42, None),
    ('Sydöstasien', 92, 141, -11, 24, None),
    ('Oceanien', 110, 180, -50, -11, None),
    ('Stäpp och Centralasien', 55, 125, 38, 56, None),
    ('Sydasien', 60, 93, 5, 38, None),
    ('Mesopotamien', 38, 46, 29, 38, None),
    ('Iransk kulturkrets', 44, 64, 24, 40, None),
    ('Egypten (faraonisk/ptolemaisk)', 24, 37, 21, 32, None),
    ('Osmansk-turkisk', 26, 44, 36, 42, 1300),
    ('Arabisk-islamisk värld', 34, 60, 12, 34, 640),
    ('Arabisk-islamisk värld', -17, 12, 20, 38, 640),  # Maghreb
    ('Afrika söder om Sahara', -20, 52, -36, 16, None),
    ('Latinamerika', -118, -34, -56, 24, None),
]
STANDARDKRETS = {'Europa': 'Europa', 'Amerika': 'Nordamerika', 'Asien': 'Asien (övrigt)', 'Afrika': 'Afrika (övrigt)',
                 'Oceanien': 'Oceanien'}


def kulturkrets(lon, lat, ar, region=None):
    """Grov kulturkrets ur koordinater och födelseår (efter_ar-rutor gäller bara senare födda). None utan koordinater."""
    if lon is None or lat is None:
        return None
    for namn, x0, x1, y0, y1, efter in KRETSAR:
        if x0 <= lon <= x1 and y0 <= lat <= y1 and (efter is None or (ar is not None and ar > efter)):
            return namn
    return STANDARDKRETS.get(region, region)


def falt_av(yrken_en):
    """(fält i ordning efter antal träffar, primärt fält) ur yrkenas engelska etiketter."""
    antal = {f: 0 for f in FALT_ORDNING}
    for y in yrken_en:
        if y in UTAN_FALT:
            continue
        for f in FALT_ORDNING:
            if y in FALT[f]:
                antal[f] += 1
    traffar = sorted((f for f in FALT_ORDNING if antal[f]), key=lambda f: (-antal[f], FALT_ORDNING.index(f)))
    return traffar, (traffar[0] if traffar else None)


# ---------------------------------------------------------------- Wikidata-poster

def ar_ur_tid(tid):
    """(astronomiskt år, precision) ur ett Wikidata-tidsvärde; None om det saknas. Före vår tideräkning läggs 1 till."""
    if not tid or not tid.get('time'):
        return None
    m = re.match(r'^([+-])(\d+)-', tid['time'])
    if not m:
        return None
    ar = int(m.group(2)) * (-1 if m.group(1) == '-' else 1)
    if ar < 0:
        ar += 1  # Wikidatas JSON saknar år 0 (CLAUDE.md, fällan)
    return ar, tid.get('precision')


def varden(ent, prop):
    """Påståenden för en egenskap utan 'deprecated', föredragen rang först. Varje: (snaktype, datavalue-värde)."""
    ut = []
    for c in (ent.get('claims') or {}).get(prop, []):
        if c.get('rank') == 'deprecated':
            continue
        s = c.get('mainsnak') or {}
        ut.append((c.get('rank') == 'preferred', s.get('snaktype'), (s.get('datavalue') or {}).get('value')))
    ut.sort(key=lambda x: not x[0])
    return [(snak, v) for _, snak, v in ut]


def entitets_id(v):
    return v.get('id') if isinstance(v, dict) else None


def tidsuppgift(ent, prop):
    """{'ar', 'precision', 'flera'} för P569/P570: värdet med högst precision (föredragen rang först); None om saknas."""
    tider = [ar_ur_tid(v) for snak, v in varden(ent, prop) if snak == 'value']
    tider = [t for t in tider if t]
    if not tider:
        return None
    bast = max(tider, key=lambda t: t[1] or 0)
    ut = {'ar': bast[0], 'precision': bast[1]}
    flera = sorted({t[0] for t in tider if t[0] != bast[0]})
    if flera:
        ut['flera'] = flera
    return ut


def ar_dod(ent):
    """True om P570 finns (även 'okänt värde'/somevalue). Saknas den räknas personen som levande."""
    return bool(varden(ent, 'P570'))


def familjer_i(ent):
    return sorted({EGENSKAP_TILL_FAMILJ[p] for p in (ent.get('claims') or {}) if p in EGENSKAP_TILL_FAMILJ
                   and any(c.get('rank') != 'deprecated' and (c.get('mainsnak') or {}).get('snaktype') == 'value'
                           for c in ent['claims'][p])})


def koordinat(ent):
    for snak, v in varden(ent, 'P625'):
        if snak == 'value' and isinstance(v, dict) and 'longitude' in v:
            return round(v['longitude'], 3), round(v['latitude'], 3)
    return None


def person_ur_post(ent, kand, platser, yrkesetiketter, region_fn=None):
    """Poängposten för en avliden person, eller None för en levande (saknad P570) eller saknad post."""
    if not ent or 'missing' in ent or not ar_dod(ent):
        return None
    sitelinks = len(ent.get('sitelinks') or {})
    fam = familjer_i(ent)
    kon = {MAN: 'man', KVINNA: 'kvinna'}.get(next((entitets_id(v) for s, v in varden(ent, 'P21') if s == 'value'), None),
                                            'annat')
    yrken = [yrkesetiketter.get(entitets_id(v)) for s, v in varden(ent, 'P106') if s == 'value']
    falt, primart = falt_av([y for y in yrken if y])
    fod = tidsuppgift(ent, 'P569')
    dod = tidsuppgift(ent, 'P570')
    orter = {}
    for nyckel, prop in (('fodelseort', 'P19'), ('verksamhetsort', 'P937')):
        ids = [entitets_id(v) for s, v in varden(ent, prop) if s == 'value']
        orter[nyckel] = [{'qid': i, **({'lon': platser[i][0], 'lat': platser[i][1]} if platser.get(i) else {})}
                         for i in ids if i]
    punkt = None
    for lista in (orter['verksamhetsort'], orter['fodelseort']):
        punkt = next(((o['lon'], o['lat']) for o in lista if 'lon' in o), None)
        if punkt:
            break
    kalla = 'ort' if punkt else None
    if not punkt and kand.get('lon') is not None:
        punkt, kalla = (kand['lon'], kand['lat']), 'kandidatlistan'
    region = (region_fn(punkt[1], punkt[0]) if (region_fn and punkt) else kand.get('region'))
    ut = {'qid': kand['qid'], 'poang': sitelinks + len(fam), 'sprakversioner': sitelinks, 'uppslagsverk': len(fam),
          'familjer': fam, 'kon': kon, 'falt': falt, 'primartFalt': primart,
          'fodelse': fod, 'dod': dod, **orter, 'region': region,
          'kulturkrets': kulturkrets(punkt[0], punkt[1], fod['ar'] if fod else None, region) if punkt else None,
          'platsKalla': kalla}
    return ut


# ---------------------------------------------------------------- hämtning

class Vantan:
    """Väntar ut 429 och tillfälliga fel upp till en tidsgräns (arbetsflödet har 4 timmar)."""

    def __init__(self, klient, max_sekunder, klocka=time.monotonic, sleep=time.sleep, log=None):
        self.klient, self.max, self.klocka, self.sleep = klient, max_sekunder, klocka, sleep
        self.start = klocka()
        self.log = log or (lambda m: print(m, file=sys.stderr, flush=True))

    def hamta(self, params):
        while True:
            try:
                return self.klient.hamta(API, params)
            except Hamtningsfel as e:
                tillfalligt = e.kod in ('429', '502', '503', '504', 'maxlag') or e.kod.endswith('Error') or 'Timeout' in e.kod
                if not tillfalligt or self.klocka() - self.start + VANTA_VID_429 > self.max:
                    raise
                self.log(f'  {e}; väntar {VANTA_VID_429} s (högst {int(self.max)} s totalt)')
                self.sleep(VANTA_VID_429)


def hamta_poster(vantan, ids, props, **extra):
    """{qid: post} för alla ids, 50 per anrop."""
    ut = {}
    for grupp in i_batchar(sorted(set(ids)), 50):
        params = {'action': 'wbgetentities', 'ids': '|'.join(grupp), 'props': props, **extra}
        svar = vantan.hamta(params)
        ut.update(svar.get('entities') or {})
    return ut


def kontrollera_kon(vantan):
    """Q6581097/Q6581072 ska ha etiketterna male/female (annars har Wikidata ändrat och poängen vore fel)."""
    e = hamta_poster(vantan, [MAN, KVINNA], 'labels', languages='en')
    return all(((e.get(q) or {}).get('labels') or {}).get('en', {}).get('value') == v
               for q, v in ((MAN, 'male'), (KVINNA, 'female')))


def kor(kandidater, vantan, tak=None, log=print, region_fn=None):
    kand = [k for k in kandidater if k.get('qid')]
    if tak:
        kand = kand[:tak]
    if not kontrollera_kon(vantan):
        raise SystemExit('Q6581097 och Q6581072 har inte längre etiketterna male och female; avbryter')
    poster = hamta_poster(vantan, [k['qid'] for k in kand], 'claims|sitelinks')
    log(f'hämtade {len(poster)} poster')
    # Andra varvet: yrken (etiketter) och platser (koordinater) för de som lever kvar efter filtret.
    avlidna = {q: e for q, e in poster.items() if e and 'missing' not in e and ar_dod(e)}
    yrkes_ids, plats_ids = set(), set()
    for e in avlidna.values():
        yrkes_ids |= {entitets_id(v) for s, v in varden(e, 'P106') if s == 'value'}
        for prop in ('P19', 'P937'):
            plats_ids |= {entitets_id(v) for s, v in varden(e, prop) if s == 'value'}
    yrkes_ids.discard(None)
    plats_ids.discard(None)
    etiketter = {q: ((e.get('labels') or {}).get('en') or {}).get('value')
                 for q, e in hamta_poster(vantan, yrkes_ids, 'labels', languages='en').items()}
    platser = {q: koordinat(e) for q, e in hamta_poster(vantan, plats_ids, 'claims').items() if e and 'missing' not in e}
    personer, levande, saknas = [], 0, 0
    for k in kand:
        e = poster.get(k['qid'])
        if not e or 'missing' in e:
            saknas += 1
            continue
        p = person_ur_post(e, k, platser, etiketter, region_fn)
        if p is None:
            levande += 1
        else:
            personer.append(p)
    personer.sort(key=lambda p: (-p['poang'], p['qid']))
    return personer, {'kandidater': len(kand), 'levandeBortsorterade': levande, 'saknadePoster': saknas,
                      'avlidna': len(personer)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--kandidater', default=str(KANDIDATER))
    ap.add_argument('--ut', default=str(UTFIL))
    ap.add_argument('--cache', default=None, help='cachemapp (standard: ~/.cache/historia-globen/personpoang)')
    ap.add_argument('--offline', action='store_true')
    ap.add_argument('--tak', type=int, default=None)
    ap.add_argument('--max-timmar', type=float, default=4.0)
    a = ap.parse_args(argv)
    cache = Path(a.cache) if a.cache else bildkandidater.cache_katalog().parent / 'personpoang'
    kandidater = json.loads(Path(a.kandidater).read_text(encoding='utf-8'))['kandidater']
    klient = Klient(cache_dir=cache, offline=a.offline)
    try:
        region_fn = bildkandidater.region_funktion()
    except Exception:  # noqa: BLE001  (regionen är en bonus; kandidatlistans egen region används annars)
        region_fn = None
    vantan = Vantan(klient, a.max_timmar * 3600)
    try:
        personer, rapport = kor(kandidater, vantan, a.tak, region_fn=region_fn)
    except Hamtningsfel as e:
        raise SystemExit(f'Hämtningen gav upp: {e}. Kör igen; cachen i {cache} behåller det som redan hämtats.')
    fil = sakra_utkastvag(a.ut)
    fil.parent.mkdir(parents=True, exist_ok=True)
    utdata = {
        'schema': SCHEMA, 'issue': 3108, 'hamtad': date.today().isoformat(),
        'not': ('Bara Q-id, siffror och kortnamn, ingen text. Poäng = språkversioner (sitelinks) + antal uppslagsverksfamiljer '
                'med identifierare i Wikidata-posten (screeningmått, uppslagsverken är inte öppnade). Fält ur yrkenas '
                'etiketter och kulturkrets ur en grov koordinatruta är bedömningar att granska. Levande personer är '
                'bortsorterade. Draft: en agent öppnar källan före allt som visas (tools/personpoang.py).'),
        'rapport': rapport, 'personer': personer,
    }
    fil.write_text(json.dumps(utdata, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'skrev {fil} ({len(personer)} avlidna av {rapport["kandidater"]}; {klient.anrop} nätverksanrop)')
    print(f'skrev {len(personer)} personer')
    return 0


if __name__ == '__main__':
    sys.exit(main())
