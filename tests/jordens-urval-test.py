#!/usr/bin/env python3
"""Prov för tools/jordens_urval.py (#3206): urvalet läses ur PBDB-filer, åldrarna och perioderna följer källan och ett
släkte som saknas eller en landskod utan världsdel avbryter i stället för att gissas. Inget nätverk; egna små filer."""
import importlib.util
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('jordens_urval', ROOT / 'tools' / 'jordens_urval.py')
ju = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ju)
sys.path.insert(0, str(ROOT / 'tools'))
import jordens_slakten as js  # noqa: E402
import jordens_tidiga_djur as jt  # noqa: E402

fel = []


def check(cond, msg):
    if not cond:
        fel.append(msg)
        print('FEL:', msg)


LIC = {'data_license': 'Creative Commons CC0', 'license_url': 'https://creativecommons.org/publicdomain/zero/1.0/', 'access_time': 'Fri 2026-12-11 06:00:00 GMT'}
TIDSSKALA = [{'oid': 'int:1', 'nam': 'Cretaceous', 'itp': 'period', 'lag': 66, 'eag': 143.1},
             {'oid': 'int:2', 'nam': 'Paleogene', 'itp': 'period', 'lag': 23.04, 'eag': 66},
             {'oid': 'int:3', 'nam': 'Jurassic', 'itp': 'period', 'lag': 143.1, 'eag': 201.4}]


def skriv(mapp, namn, records, **extra):
    (mapp / namn).write_text(json.dumps({**LIC, **extra, 'records': records}), encoding='utf-8')


def fyll(mapp, arter, fynd):
    skriv(mapp, 'pbdb-tidsskala.json', TIDSSKALA)
    for g in ju.GRUPPER:
        skriv(mapp, f'pbdb-fynd-{g}.json', fynd if g == 'dinosauria' else [], parameters={'base_name': g.capitalize()})
        skriv(mapp, f'pbdb-slakten-{g}.json', arter if g == 'dinosauria' else [], parameters={'base_name': g.capitalize()})


def tidiga_djur():
    """De tidiga djuren (#52): gruppen måste finnas i PBDB:s släktkedja, en namne kommer inte med, ryska fynd delas vid
    Ural och en felaktig etikett i Wikidata visas inte."""
    fynd = [{'cc2': 'RU', 'lng': '39.5', 'tna': 'Aaa'}]
    r = {'nam': 'Aaa'}
    assert jt.granska('Aaa', 'G', r, {'G'}, fynd, ['Q1']) == []
    assert 'släktkedja' in jt.granska('Aaa', 'H', r, {'G'}, fynd, ['Q1'])[0]
    assert 'PBDB-nummer' in jt.granska('Aaa', 'G', r, {'G'}, fynd, [])[0], 'en namne med annat PBDB-nummer stoppas'
    assert 'inga fynd' in jt.granska('Aaa', 'G', r, {'G'}, [], ['Q1'])[0]
    assert 'ZZ' in jt.granska('Aaa', 'G', r, {'G'}, [{'cc2': 'ZZ', 'lng': '1'}], ['Q1'])[0]

    assert jt.sakert([{'idn': 'cf. Aaa sp.'}, {'idn': 'Aaa cf. bbb'}, {}]) == [{'idn': 'Aaa cf. bbb'}, {}]
    assert ju.varldsdel('RU', '39.5') == 'Europa' and ju.varldsdel('RU', '91.4') == 'Asien' and ju.varldsdel('ZA', '25') == 'Afrika'
    assert js.visningsnamn('Mesosaurus', {'sv': 'Zhonglong', 'en': 'Mesosaurus'})['sv'] == 'Mesosaurus'
    assert js.visningsnamn('Meganeura', {'fr': 'Méganeura'})['fr'] == 'Méganeura'
    assert js.visningsnamn('Coelophysis', {'fr': 'Cœlophysis'})['fr'] == 'Cœlophysis'

    namn = [n for n, _ in jt.DJUR]
    assert len(namn) == len(set(namn)) and not set(namn) & {n for n, _ in ju.ARTER}, 'inga dubbletter mellan urvalen'
    doc = json.loads((ROOT / 'data' / 'jordens' / 'slakten.json').read_text(encoding='utf-8'))
    assert [p['scientificName'] for p in doc['items']] == [n for n, _ in ju.ARTER] + namn, 'slakten.json har båda urvalen'
    assert doc['note'].startswith(f'{len(doc["items"])} släkten')


def main():
    tidiga_djur()
    check(len(ju.ARTER) == len({n for n, _ in ju.ARTER}) and 20 <= len(ju.ARTER) <= 40, 'urvalet har 20–40 unika släkten')
    check(all(g in ju.GRUPPER for _, g in ju.ARTER), 'alla grupper finns bland de hämtade')
    check(ju.period_av(ju.perioder({'records': TIDSSKALA}), 66, True) == 'Paleogene' and
          ju.period_av(ju.perioder({'records': TIDSSKALA}), 66, False) == 'Cretaceous' and
          ju.period_av(ju.perioder({'records': TIDSSKALA}), 143.1, True) == 'Cretaceous', 'gränsen hör till perioden under (äldsta) och över (yngsta)')
    check(ju.period_av(ju.perioder({'records': TIDSSKALA}), 61.66, False) == 'Paleogene', 'yngsta åldern i paleogen')
    ju.ARTER, gamla = (('Aaa', 'dinosauria'),), ju.ARTER
    try:
        with tempfile.TemporaryDirectory() as tmp:
            mapp = Path(tmp)
            art = {'oid': 'txn:1', 'nam': 'Aaa', 'att': 'X 1900', 'noc': 2, 'fea': 100.5, 'fla': 93.9, 'lea': 72.2, 'lla': 66, 'tei': 'Albian', 'tli': 'Maastrichtian'}
            f = lambda oid, land, eag, lag: {'oid': oid, 'cid': 'col:1', 'tna': 'Aaa bbb', 'cc2': land, 'lng': '10.5', 'lat': '-20.25', 'pln': 1.0, 'pla': 2.0,
                                             'pm1': 'gplates', 'gpl': '101', 'eag': eag, 'lag': lag, 'oei': 'Campanian', 'stp': 'S', 'sfm': 'F'}
            fyll(mapp, [art, {**art, 'oid': 'txn:2', 'nam': 'Bbb'}], [f('occ:5', 'US', 83.6, 72.2), f('occ:6', 'US', 72.2, 66), f('occ:7', 'AR', 83.6, 66)])
            d = ju.bygg(mapp)
            a = d['arter'][0]
            check(a['namn'] == 'Aaa' and a['fynd_i_pbdb'] == 2 and a['fynd_i_filen'] == 3, 'släkte och antal fynd')
            check(a['alder_ma']['aldst'] == 100.5 and a['alder_ma']['yngst'] == 66, 'åldrar: fea och lla, PBDB:s egna värden')
            check(a['period'] == {'aldst': 'Cretaceous', 'yngst': 'Cretaceous'}, f'perioder: {a["period"]}')
            check(a['varldsdelar'] == {'Nordamerika': 2, 'Sydamerika': 1}, f'världsdelar: {a["varldsdelar"]}')
            ex = {e['land']: e for e in a['exempelfynd']}
            check(set(ex) == {'US', 'AR'} and ex['US']['fynd'] == 'occ:6', f'ett exempel per land, minst spann först: {ex}')
            check(d['kalla']['licens'] == 'Creative Commons CC0' and d['kalla']['id_i_sources'] == 'pbdb', 'licensen följer källan')
            # saknat släkte och okänd landskod avbryter
            for arter, fynd, delmening in [([], [], 'släkten med det namnet'), ([art], [f('occ:9', 'ZZ', 83.6, 72.2)], 'landskoder utan världsdel')]:
                fyll(mapp, arter, fynd)
                try:
                    ju.bygg(mapp)
                    check(False, f'avbryter inte: {delmening}')
                except SystemExit as e:
                    check(delmening in str(e), f'meddelandet nämner "{delmening}": {e}')
    finally:
        ju.ARTER = gamla
    if fel:
        sys.exit(f'{len(fel)} fel')
    print('jordens-urval-test: ok')


if __name__ == '__main__':
    main()
