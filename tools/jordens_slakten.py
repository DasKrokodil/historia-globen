#!/usr/bin/env python3
"""Bygger data/jordens/slakten.json ur urvalet av släkten (#52, del av #397, format: beslut 2026-12-17, #3773).

Indata är utkasten i data/utkast/jordens-historia/ (urval-arter.json: PBDB:s ålder och några fyndplatser av i dag per
släkte, arter-underlag.json: Wikidatas namn och tider, och urval-tidiga-djur.json: samma sak för de tidiga djuren, anmarkningar-slakten.json: granskade anmärkningar som läggs i `note`). Skriptet öppnar källorna på nytt för varje släkte, så att inget
skrivs ur ett gammalt svar:

  * PBDB (CC0, taxa/single.json): äldsta och yngsta ålder (fea, lla) ska vara samma som i urvalet. Stämmer de blir
    posten `source-checked`, annars `draft` och skillnaden skrivs ut.
  * Wikidata (CC0, wbgetentities): start (P580) och slut (P582). Skiljer de sig från PBDB med mer än 10 miljoner år
    står det öppet i `note` (källpolicyn punkt 4); PBDB:s spann används.

Texterna är mallar på fem språk ur samma siffror; ingen text kopieras. Fältet `image` (bilder, #3776) behålls från den befintliga filen. Forntida plats skrivs aldrig här: den byggs av
tools/forntida_rotation.py (--slakten).

  python3 tools/jordens_slakten.py                 öppnar källorna och skriver data/jordens/slakten.json
  python3 tools/jordens_slakten.py --utan-nat      bygger ur utkasten utan att öppna källorna (allt `draft`)
"""
import argparse
import json
import re
import sys
import time
import unicodedata
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UTKAST = ROOT / 'data' / 'utkast' / 'jordens-historia'
UT = ROOT / 'data' / 'jordens' / 'slakten.json'
UA = 'Historia-globen (https://github.com/DasKrokodil/historia-globen)'
LANGS = ('sv', 'en', 'de', 'es', 'fr')
TABELL = '2026-06'
SKILJER_MA = 10
MAX_PLATSER = 12

VARLDSDELAR = {
    'Sydamerika': ('Sydamerika', 'South America', 'Südamerika', 'Sudamérica', 'Amérique du Sud'),
    'Nordamerika': ('Nordamerika', 'North America', 'Nordamerika', 'Norteamérica', 'Amérique du Nord'),
    'Europa': ('Europa', 'Europe', 'Europa', 'Europa', 'Europe'),
    'Afrika': ('Afrika', 'Africa', 'Afrika', 'África', 'Afrique'),
    'Asien': ('Asien', 'Asia', 'Asien', 'Asia', 'Asie'),
    'Oceanien': ('Oceanien', 'Oceania', 'Ozeanien', 'Oceanía', 'Océanie'),
    'Antarktis': ('Antarktis', 'Antarctica', 'Antarktis', 'Antártida', 'Antarctique'),
}
OCH = {'sv': 'och', 'en': 'and', 'de': 'und', 'es': 'y', 'fr': 'et'}


def siffra(x, sprak):
    """Tal med högst tre decimaler utan avslutande nollor; decimalkomma utom på engelska."""
    s = f'{x:.3f}'.rstrip('0').rstrip('.')
    return s if sprak == 'en' else s.replace('.', ',')


def lista(delar, sprak):
    idx = LANGS.index(sprak)
    namn = [VARLDSDELAR[d][idx] for d in delar]
    if len(namn) == 1:
        return namn[0]
    return ', '.join(namn[:-1]) + f' {OCH[sprak]} ' + namn[-1]


def sammanfattning(namn, grupp, delar, aldst, yngst):
    t = {}
    for s in LANGS:
        a, y, d = siffra(aldst, s), siffra(yngst, s), lista(delar, s)
        t[s] = {
            'sv': f'{namn} är ett släkte inom gruppen {grupp}. Fossil har hittats i {d}. Släktet är känt från cirka {a}–{y} miljoner år sedan (PBDB:s spann för släktet som helhet). Fynden visar var fossil har hittats, inte var djuret levde.',
            'en': f'{namn} is a genus in the group {grupp}. Fossils have been found in {d}. The genus is known from about {a}–{y} million years ago (the PBDB span for the genus as a whole). The finds show where fossils have been found, not where the animal lived.',
            'de': f'{namn} ist eine Gattung innerhalb der Gruppe {grupp}. Fossilien wurden in {d} gefunden. Die Gattung ist von vor etwa {a} bis {y} Millionen Jahren bekannt (die PBDB-Zeitspanne für die Gattung insgesamt). Die Funde zeigen, wo Fossilien gefunden wurden, nicht, wo das Tier lebte.',
            'es': f'{namn} es un género del grupo {grupp}. Se han encontrado fósiles en {d}. El género se conoce de hace unos {a}–{y} millones de años (el intervalo de la PBDB para el género en conjunto). Los hallazgos muestran dónde se han encontrado fósiles, no dónde vivió el animal.',
            'fr': f'{namn} est un genre du groupe {grupp}. Des fossiles ont été trouvés en {d}. Le genre est connu d’il y a environ {a} à {y} millions d’années (l’intervalle de la PBDB pour le genre dans son ensemble). Les découvertes montrent où des fossiles ont été trouvés, pas où l’animal vivait.',
        }[s]
    return t


def anmarkning(aldst, yngst, wd_start, wd_slut):
    t = {}
    for s in LANGS:
        a, y, ws, wl = siffra(aldst, s), siffra(yngst, s), siffra(wd_start, s), siffra(wd_slut, s)
        t[s] = {
            'sv': f'Källorna skiljer sig: PBDB anger cirka {a}–{y} miljoner år sedan, Wikidata {ws}–{wl}. PBDB:s spann används.',
            'en': f'The sources differ: PBDB gives about {a}–{y} million years ago, Wikidata {ws}–{wl}. The PBDB span is used.',
            'de': f'Die Quellen weichen voneinander ab: Die PBDB nennt etwa {a}–{y} Millionen Jahre, Wikidata {ws}–{wl}. Verwendet wird die PBDB-Zeitspanne.',
            'es': f'Las fuentes discrepan: la PBDB indica unos {a}–{y} millones de años, Wikidata {ws}–{wl}. Se usa el intervalo de la PBDB.',
            'fr': f'Les sources divergent : la PBDB indique environ {a} à {y} millions d’années, Wikidata {ws} à {wl}. L’intervalle de la PBDB est utilisé.',
        }[s]
    return t


def hamta(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    for forsok in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception as e:
            if forsok == 3:
                raise
            vanta = (getattr(e, 'headers', None) or {}).get('Retry-After', '')
            time.sleep(min(int(vanta), 60) if vanta.isdigit() else 3 * (forsok + 1))


def pbdb_alder(pbdb_id):
    svar = hamta(f'https://paleobiodb.org/data1.2/taxa/single.json?id={pbdb_id}&show=app')
    post = svar['records'][0]
    return post['nam'], post['fea'], post['lla']


def wikidata_entiteter(qids):
    """{qid: post} med högst 50 poster per anrop; ett anrop per släkte ger 429 från Wikidata."""
    ut = {}
    for i in range(0, len(qids), 50):
        ut.update(hamta('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims%7Clabels&ids='
                        + '%7C'.join(qids[i:i + 50]))['entities'])
    return ut


def wikidata_tid(post):
    claims = post['claims']

    def varde(prop):
        for c in claims.get(prop, []):
            v = (c.get('mainsnak', {}).get('datavalue') or {}).get('value')
            if isinstance(v, dict) and 'time' in v:
                m = re.match(r'([+-]\d+)-', v['time'])
                if m and v.get('precision', 11) <= 6:
                    return round(-int(m.group(1)) / 1e6, 3)
        return None
    return varde('P580'), varde('P582')


def visningsnamn(namn, etiketter):
    """Namn per språk: Wikidatas etikett om den liknar släktnamnet, annars släktnamnet (Mesosaurus hette Zhonglong på svenska 2026-12-23)."""
    def bas(t):
        return ''.join(c for c in unicodedata.normalize('NFD', t.lower().replace('œ', 'oe')) if c.isalpha())[:4]
    return {s: etiketter[s] if s in etiketter and bas(etiketter[s]) == bas(namn) else namn for s in LANGS}


def tidigare_bilder():
    """{id: image} ur den befintliga filen: bilderna väljs av en människa eller agent och ska inte tappas vid ombyggnad."""
    try:
        gammal = json.loads(UT.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return {}
    return {p['id']: p['image'] for p in gammal.get('items', []) if 'image' in p}


def bygg(nat=True):
    bilder = tidigare_bilder()
    urval = json.loads((UTKAST / 'urval-arter.json').read_text(encoding='utf-8'))
    tidiga = json.loads((UTKAST / 'urval-tidiga-djur.json').read_text(encoding='utf-8'))
    extra = json.loads((UTKAST / 'anmarkningar-slakten.json').read_text(encoding='utf-8'))['slakten']
    underlag = {a['namn']: a for a in json.loads((UTKAST / 'arter-underlag.json').read_text(encoding='utf-8'))['arter']}
    underlag.update({a['namn']: a for a in tidiga['arter']})
    arter = urval['arter'] + tidiga['arter']
    wd = wikidata_entiteter([underlag[a['namn']]['qid'] for a in arter]) if nat else {}
    poster, avvikelser = [], []
    for a in arter:
        namn = a['namn']
        aldst, yngst = a['alder_ma']['aldst'], a['alder_ma']['yngst']
        granskad = False
        wd_start = wd_slut = None
        if nat:
            pnamn, fea, lla = pbdb_alder(a['pbdb_id'])
            if pnamn != namn or fea != aldst or lla != yngst:
                avvikelser.append(f'{namn}: PBDB nu {pnamn} {fea}–{lla}, urvalet {aldst}–{yngst}')
            else:
                granskad = True
            wd_start, wd_slut = wikidata_tid(wd[underlag[namn]['qid']])
        delar = [d for d in VARLDSDELAR if d in a['varldsdelar']]
        platser = []
        for f in a['exempelfynd']:
            p = [round(f['plats_nu']['lng'], 4), round(f['plats_nu']['lat'], 4)]
            if p not in platser:
                platser.append(p)
        post = {
            'id': re.sub(r'[^a-z0-9]+', '-', namn.lower()).strip('-'),
            'name': visningsnamn(namn, underlag[namn]['namn_wikidata']),
            'scientificName': namn,
            'group': a['grupp'],
            'span': {'oldest': aldst, 'youngest': yngst, 'table': TABELL},
            'marking': 'find',
            'summary': sammanfattning(namn, a['grupp'], delar, aldst, yngst),
            'findSites': platser[:MAX_PLATSER],
            'sources': ['pbdb'] + (['wikidata'] if wd_start is not None and wd_slut is not None else []),
            'review': 'source-checked' if granskad else 'draft',
        }
        if wd_start is not None and wd_slut is not None and (abs(wd_start - aldst) > SKILJER_MA or abs(wd_slut - yngst) > SKILJER_MA):
            post['note'] = anmarkning(aldst, yngst, wd_start, wd_slut)
        if namn in extra:
            tidigare = post.get('note')
            post['note'] = {s: ' '.join(filter(None, [tidigare and tidigare[s], extra[namn]['text'][s]])) for s in LANGS}
            post['sources'] += extra[namn]['sources']
        if post['id'] in bilder:
            post['image'] = bilder[post['id']]
        poster.append(post)
    doc = {
        'schema': 'historia-globen/jordens-historia@1',
        'kind': 'genera',
        'note': (f'{len(poster)} släkten ur The Paleobiology Database (CC0, hämtad 2026-12-11 och 2026-12-23 och öppnad på nytt vid bygget). Åldrarna är PBDB:s '
                 'spann för släktet som helhet i miljoner år före nutid. Fynden i PBDB är skevt fördelade (Nordamerika är '
                 'överrepresenterat) och släktena är ett urval, inte en fullständig bild. `findSites` är några fyndplatser av i dag; '
                 'forntida plats byggs av tools/forntida_rotation.py (--slakten) och skrivs aldrig för hand. Byggs av '
                 'tools/jordens_slakten.py. Filen läses inte av appen än (#397).'),
        'items': poster,
    }
    return doc, avvikelser


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--utan-nat', action='store_true', help='bygg ur utkasten utan att öppna källorna (allt draft)')
    args = ap.parse_args(argv)
    doc, avvikelser = bygg(nat=not args.utan_nat)
    for rad in avvikelser:
        print('AVVIKELSE', rad, file=sys.stderr)
    UT.parent.mkdir(parents=True, exist_ok=True)
    UT.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    antal = {}
    for p in doc['items']:
        antal[p['review']] = antal.get(p['review'], 0) + 1
    print(f'{UT.relative_to(ROOT)}: {len(doc["items"])} släkten, {antal}, {sum(1 for p in doc["items"] if "note" in p)} med öppen anmärkning')
    return 0


if __name__ == '__main__':
    sys.exit(main())
