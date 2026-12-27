#!/usr/bin/env python3
"""Urval av tidiga djur (ediacara till perm) ur Paleobiology Database för version 8, Jordens historia (#52).

Kompletterar `tools/jordens_urval.py`, som täcker trias, jura och krita. Skriptet hämtar själv (små svar, några få MB) och
skriver `data/utkast/jordens-historia/urval-tidiga-djur.json`, som `tools/jordens_slakten.py` läser tillsammans med
`urval-arter.json`. Listan DJUR är urvalet; allt annat är källornas egna värden:

  * PBDB (CC0): åldrar i miljoner år och fyndplatser av i dag, i samma form som `urval-arter.json`. Gruppen i DJUR måste
    finnas i släktets egen släktkedja i PBDB, annars avbryter skriptet.
  * Wikidata (CC0): posten hittas på vetenskapligt namn (P225) och måste ha samma PBDB-nummer (P842), så att ett
    namne i en annan djurgrupp aldrig kommer med. Härifrån tas bara namnen på fem språk.

Användning:
    python3 tools/jordens_tidiga_djur.py                      # hämtar och skriver filen
    python3 tools/jordens_tidiga_djur.py --ut annan/sokvag.json
Bara Pythons standardbibliotek.
"""
import argparse
import json
import sys
import time
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from jordens_slakten import LANGS, UTKAST, hamta, wikidata_entiteter  # noqa: E402
from jordens_urval import VARLDSDEL, exempel, fynd_av_slaktet, perioder, post_av  # noqa: E402

PBDB = 'https://paleobiodb.org/data1.2/'

# (släkte, grupp). Gruppen väljs så att den säger något om djuret och finns i PBDB:s egen släktkedja.
DJUR = (
    # Ediacara och kambrium
    ('Dickinsonia', 'Dickinsoniomorpha'), ('Anomalocaris', 'Radiodonta'), ('Hallucigenia', 'Onychophora'),
    ('Marrella', 'Marrellomorpha'), ('Pikaia', 'Chordata'),
    # Ordovicium, silur och devon
    ('Cameroceras', 'Endocerida'), ('Eurypterus', 'Eurypterida'), ('Bothriolepis', 'Placodermi'),
    ('Dunkleosteus', 'Placodermi'), ('Tiktaalik', 'Sarcopterygii'), ('Ichthyostega', 'Tetrapodomorpha'),
    # Karbon och perm
    ('Arthropleura', 'Arthropleuridea'), ('Meganeura', 'Meganisoptera'), ('Dimetrodon', 'Synapsida'),
    ('Mesosaurus', 'Mesosauridae'), ('Helicoprion', 'Holocephali'), ('Inostrancevia', 'Gorgonopsia'),
    ('Lystrosaurus', 'Dicynodontia'),
)


def wikidata_poster(namn):
    """{namn: [(qid, pbdb-nummer)]} för poster med det vetenskapliga namnet."""
    varden = ' '.join(f'"{n}"' for n in namn)
    fraga = f'SELECT ?i ?n ?p WHERE {{ VALUES ?n {{ {varden} }} ?i wdt:P225 ?n . ?i wdt:P842 ?p }}'
    svar = hamta('https://query.wikidata.org/sparql?format=json&query=' + urllib.parse.quote(fraga))
    ut = {}
    for b in svar['results']['bindings']:
        ut.setdefault(b['n']['value'], []).append((b['i']['value'].rsplit('/', 1)[1], b['p']['value']))
    return ut


def sakert(fynd):
    """Fynd där släktet inte är osäkert bestämt ("cf. Aaa sp.", "? Aaa sp."). Bara säkra fynd blir kartpunkter."""
    return [x for x in fynd if not (x.get('idn') or '').startswith(('cf.', 'aff.', '?'))]


def granska(namn, grupp, r, kedja, lista, qids):
    """Felen som gör att släktet inte får tas med (tom lista = klart)."""
    fel = []
    if r.get('nam') != namn:
        fel.append(f'{namn}: PBDB svarar med {r.get("nam")}')
    if grupp not in kedja:
        fel.append(f'{namn}: gruppen {grupp} finns inte i PBDB:s släktkedja')
    if len(qids) != 1:
        fel.append(f'{namn}: {len(qids)} Wikidata-poster med samma namn och PBDB-nummer')
    if not lista:
        fel.append(f'{namn}: inga fynd')
    saknas = sorted({str(x.get('cc2')) for x in lista} - set(VARLDSDEL))
    if saknas:
        fel.append(f'{namn}: landskoder utan världsdel i VARLDSDEL: {", ".join(saknas)}')
    return fel


def bygg():
    ps = perioder(hamta(PBDB + 'intervals/list.json?scale=1'))
    wd = wikidata_poster([n for n, _ in DJUR])
    ut, fel = [], []
    for namn, grupp in DJUR:
        r = hamta(f'{PBDB}taxa/single.json?name={namn}&show=app,attr')['records'][0]
        nummer = r['oid'].split(':')[1]
        kedja = {x['nam'] for x in hamta(f'{PBDB}taxa/list.json?id={r["oid"]}&rel=all_parents')['records']}
        fynd = hamta(f'{PBDB}occs/list.json?base_name={namn}&show=coords,class,loc,strat,ident')['records']
        lista = fynd_av_slaktet(fynd, namn)
        qids = [q for q, p in wd.get(namn, []) if p == nummer]
        nya = granska(namn, grupp, r, kedja, lista, qids)
        if nya:
            fel += nya
            continue
        ut.append({**post_av(namn, grupp, r, lista, ps), 'exempelfynd': exempel(sakert(lista)), 'qid': qids[0]})
        time.sleep(0.2)
    if fel:
        sys.exit('Urvalet stämmer inte med källorna:\n  ' + '\n  '.join(fel))
    poster = wikidata_entiteter([a['qid'] for a in ut])
    for a in ut:
        etiketter = poster[a['qid']]['labels']
        a['namn_wikidata'] = {s: etiketter[s]['value'] for s in LANGS if s in etiketter}
    return {
        'schema': 'historia-globen/jordens-historia-urval-arter@1',
        'status': 'utkast: läses inte av appen; underlag till data/jordens/slakten.json (#52)',
        'kalla': {'namn': 'The Paleobiology Database', 'licens': 'Creative Commons CC0',
                  'licens_url': 'https://creativecommons.org/publicdomain/zero/1.0/',
                  'hamtad': datetime.now(timezone.utc).strftime('%Y-%m-%d'), 'id_i_sources': 'pbdb'},
        'anmarkningar': [
            'Åldrarna är PBDB:s egna spann i miljoner år (Ma) för släktet som helhet, som i urval-arter.json.',
            'Gruppen står i PBDB:s egen släktkedja för släktet. Wikidata-posten har samma PBDB-nummer (P842).',
            'Acanthostega är inte med: PBDB:s namnsökning ger ett mossdjur med samma namn.',
        ],
        'arter': ut,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--ut', default=str(UTKAST / 'urval-tidiga-djur.json'))
    a = ap.parse_args(argv)
    d = bygg()
    Path(a.ut).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(d["arter"])} släkten skrevs till {a.ut}')


if __name__ == '__main__':
    main()
