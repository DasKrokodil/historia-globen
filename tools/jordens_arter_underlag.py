#!/usr/bin/env python3
"""Underlag per släkte för version 8, Jordens historia (#52, #3206 steg 2): lägger ihop det som hämtades med
`python3 tools/hamta_lokalt.py --namn jordens-historia-2 --jordens-arter --push` (grenen `inkommande/jordens-historia-2`)
med PBDB-urvalet och skriver `data/utkast/jordens-historia/arter-underlag.json`.

Verktyget väljer och påstår ingenting. Det samlar, per släkte, uppgifter som redan finns i källornas svar, med källan angiven,
och räknar skillnaden mellan källornas åldrar så att en agent ser var de är oense:

  - Wikidata (CC0): Wikidata-id, namn på fem språk, "start" (P580) och "slut" (P582) som år före nutid i miljoner år
    (Ma), med Wikidatas egen precision;
  - engelska Wikipedia (CC BY-SA): två tal ur mallen `fossil range` när de står som siffror. Ingen text kopieras; infoboxens
    övriga former (etagenamn, namngivna fält) tolkas inte och markeras `ej tolkad`;
  - PBDB (CC0): släktets äldsta och yngsta ålder, som de står i `urval-arter.json`;
  - filerna: artikelfilen och bilderna (Commons-namn, filnamn i grenen, storlek). **Licensen per bild ingår inte**:
    Commons API svarade 429 från molnet 2026-12-15, och den strikta kontrollen görs av `tools/bild_hamta.py` när en bild används.

Filen läses inte av appen. Alla poster är `draft`; ingenting här är en uppgift som får visas.

Användning:
    git checkout origin/inkommande/jordens-historia-2 -- inkommande/jordens-historia-2
    python3 tools/jordens_arter_underlag.py inkommande/jordens-historia-2
    python3 tools/jordens_arter_underlag.py <mapp> --urval annan/urval-arter.json --ut annan/sokvag.json
Bara Pythons standardbibliotek.
"""
import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
URVAL = ROT / 'data' / 'utkast' / 'jordens-historia' / 'urval-arter.json'
UT = ROT / 'data' / 'utkast' / 'jordens-historia' / 'arter-underlag.json'
SPRAK = ('sv', 'en', 'de', 'es', 'fr')
GRANS_MA = 10  # skillnad mellan två källors ålder (Ma) som flaggas; en tumregel för att hitta avvikelser, inget avgörande
RANG = {'PreferredRank': 0, 'NormalRank': 1, 'DeprecatedRank': 2}
FOSSIL_MALL = re.compile(r'\{\{\s*(?:fossil\s*range|fossilrange|geological\s*range)\s*\|\s*([0-9]+(?:\.[0-9]+)?)\s*(?:\|\s*([0-9]+(?:\.[0-9]+)?)\s*)?[|}]', re.I)


def wikidata_ma(varde):
    """'-68000000-01-01T00:00:00Z' → 68.0 (miljoner år före nutid). Skillnaden mellan år 0 och 1950 är försumbar vid miljoner år."""
    m = re.match(r'^([+-]?)(\d+)-', varde or '')
    if not m or m.group(1) != '-':
        return None
    return round(int(m.group(2)) / 1_000_000, 3)


def wikidata_poster(svar):
    """{qid: {'enwiki', 'namn': {språk: text}, 'start': [..], 'slut': [..]}} ur SPARQL-svaret (utan avvisade värden)."""
    ut = {}
    for b in svar.get('results', {}).get('bindings', []):
        qid = b['q']['value'].rsplit('/', 1)[-1]
        d = ut.setdefault(qid, {'enwiki': None, 'namn': {}, 'start': [], 'slut': []})
        eg, v = b['egenskap']['value'], b['varde']['value']
        rang = b.get('rang', {}).get('value', '').rsplit('#', 1)[-1] or 'NormalRank'
        if eg == 'enwiki':
            d['enwiki'] = v.rsplit('/wiki/', 1)[-1].replace('_', ' ')
        elif eg.startswith('namn:'):
            d['namn'][eg[5:]] = v
        elif eg in ('P580', 'P582') and rang != 'DeprecatedRank':
            ma = wikidata_ma(v)
            if ma is not None:
                p = b.get('precision', {}).get('value')
                d['start' if eg == 'P580' else 'slut'].append({'ma': ma, 'precision': int(p) if p else None, 'rang': rang})
    return ut


def wikipedia_tal(wikitext):
    """(äldst, yngst) i Ma ur mallen fossil range i infoboxens fossil_range, eller None när den inte står som siffror.
    Bara de två första positionella talen läses; etagenamn, `earliest=` och andra former lämnas otolkade."""
    rad = re.search(r'\|\s*fossil_range\s*=([^\n]*)', wikitext or '')
    if not rad:
        return None
    m = FOSSIL_MALL.search(rad.group(1))
    if not m:
        return None
    aldst = float(m.group(1))
    yngst = float(m.group(2)) if m.group(2) else None
    return {'aldst_ma': aldst, 'yngst_ma': yngst}


def skillnad(a, b):
    return None if a is None or b is None else round(a - b, 3)


def bygg(mapp, urval, idag=None):
    mapp = Path(mapp)
    teman = json.loads((mapp / 'teman.json').read_text(encoding='utf-8'))
    wd = wikidata_poster(json.loads((mapp / 'wikidata-teman-1.json').read_text(encoding='utf-8')))
    pbdb = {a['namn']: a for a in urval.get('arter', [])}
    arter, flaggade = [], []
    for p in teman['teman'][0]['poster']:
        namn = p['post']
        w = wd.get(p['qid'], {'namn': {}, 'start': [], 'slut': []})
        wiki = None
        if p.get('wikipediaFil') and (mapp / p['wikipediaFil']).exists():
            try:
                wiki = wikipedia_tal(json.loads((mapp / p['wikipediaFil']).read_text(encoding='utf-8'))['parse']['wikitext']['*'])
            except (ValueError, KeyError):
                wiki = None
        pb = (pbdb.get(namn) or {}).get('alder_ma') or {}
        wd_aldst = max((x['ma'] for x in w['start']), default=None)
        wd_yngst = min((x['ma'] for x in w['slut']), default=None)
        jam = {'wikidata_minus_pbdb_aldst': skillnad(wd_aldst, pb.get('aldst')),
               'wikidata_minus_pbdb_yngst': skillnad(wd_yngst, pb.get('yngst')),
               'wikipedia_minus_pbdb_aldst': skillnad((wiki or {}).get('aldst_ma'), pb.get('aldst')),
               'wikipedia_minus_pbdb_yngst': skillnad((wiki or {}).get('yngst_ma'), pb.get('yngst'))}
        jam['skiljer'] = any(v is not None and abs(v) > GRANS_MA for v in jam.values())
        if jam['skiljer']:
            flaggade.append(namn)
        arter.append({
            'namn': namn, 'qid': p['qid'], 'enwiki': p['enwiki'],
            'namn_wikidata': {l: w['namn'][l] for l in SPRAK if l in w['namn']},
            'pbdb': {'aldst_ma': pb.get('aldst'), 'yngst_ma': pb.get('yngst'),
                     'period': (pbdb.get(namn) or {}).get('period')} if pb else None,
            'wikidata': {'start': w['start'], 'slut': w['slut']} if w['start'] or w['slut'] else None,
            'wikipedia_fossil_range': wiki if wiki else 'ej tolkad',
            'jamforelse_ma': jam,
            'filer': {'artikel': p.get('wikipediaFil'),
                      'bilder': [{'commons': b['commons'], 'fil': b['fil'],
                                  'bytes': (mapp / b['fil']).stat().st_size if b['fil'] and (mapp / b['fil']).exists() else None,
                                  'licens': None} for b in p['bilder']]},
        })
    return {
        'schema': 'historia-globen/jordens-historia-arter-underlag@1',
        'status': 'utkast: läses inte av appen; inget visas på globen före tidsmodellen i #397 (beslut 2026-12-10). Allt är draft.',
        'review': 'draft',
        'hamtat': f'{teman["datum"]} (grenen inkommande/jordens-historia-2, tools/hamta_lokalt.py --jordens-arter)',
        'sammanstallt': idag or date.today().isoformat(),
        'regler': [
            'Tider är år före nutid i miljoner år (Ma). Varje tal står under sin källa; inget är avgjort eller sammanfogat.',
            'Wikidata (CC0): namn och start/slut (P580/P582) med Wikidatas precision (3 = miljoner år, 4 = hundratusen år). '
            'Wikipedia (CC BY-SA): bara de två siffrorna i mallen fossil range, ingen text. PBDB (CC0): släktets äldsta och yngsta ålder ur urval-arter.json.',
            f'jamforelse_ma är skillnaden mellan två källor i Ma; skiljer = true när någon skillnad är större än {GRANS_MA} Ma. '
            'Det är en tumregel för att hitta avvikelser; när källorna skiljer sig ska det stå öppet i den färdiga uppgiften.',
            'Licensen per bild ingår inte (licens: null). Den kontrolleras per fil med tools/bild_hamta.py när en bild används; '
            'Commons API svarade 429 från molnet 2026-12-15.',
        ],
        'antal': {'arter': len(arter), 'med_wikidata_tid': sum(1 for a in arter if a['wikidata']),
                  'med_wikipedia_tal': sum(1 for a in arter if a['wikipedia_fossil_range'] != 'ej tolkad'),
                  'bilder': sum(len(a['filer']['bilder']) for a in arter), 'skiljer': len(flaggade)},
        'skiljer': flaggade,
        'arter': arter,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description='Samlar underlaget per släkte ur inkommande/jordens-historia-2.')
    ap.add_argument('mapp', help='mappen med teman.json, wikidata-teman-1.json, artiklarna och bilderna (inkommande/jordens-historia-2)')
    ap.add_argument('--urval', default=str(URVAL), help='urval-arter.json (PBDB-åldrarna)')
    ap.add_argument('--ut', default=str(UT), help='filen som skrivs')
    a = ap.parse_args(argv)
    try:
        urval = json.loads(Path(a.urval).read_text(encoding='utf-8'))
        d = bygg(a.mapp, urval)
    except (OSError, ValueError, KeyError) as e:
        print(f'Kunde inte läsa underlaget: {e}', file=sys.stderr)
        return 2
    Path(a.ut).parent.mkdir(parents=True, exist_ok=True)
    Path(a.ut).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    n = d['antal']
    print(f'{a.ut}: {n["arter"]} släkten, {n["med_wikidata_tid"]} med Wikidata-tid, {n["med_wikipedia_tal"]} med Wikipedia-tal, '
          f'{n["bilder"]} bilder, {n["skiljer"]} där källorna skiljer sig mer än {GRANS_MA} Ma')
    return 0


if __name__ == '__main__':
    sys.exit(main())
