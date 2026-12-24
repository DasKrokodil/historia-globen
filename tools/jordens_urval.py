#!/usr/bin/env python3
"""Urval av arter ur Paleobiology Database för version 8, Jordens historia (#3206).

Läser mappen som `python3 tools/hamta_lokalt.py --namn jordens-historia-1 --jordens-historia --push` hämtade
(grenen `inkommande/jordens-historia-1`, filerna `pbdb-*.json`) och skriver `data/utkast/jordens-historia/urval-arter.json`.

Skriptet väljer inga uppgifter: listan ARTER nedan är urvalet (släkten, valda av en människa eller agent), och allt
annat i filen är PBDB:s egna värden (åldrar i miljoner år och fyndplatser av i dag) oförändrade, med
PBDB:s licens (CC0) och hämtdatum. Perioderna (trias, jura, krita …) läses ur tidsskalan i samma hämtning.
Filen läses inte av appen; inget visas på globen förrän tidsmodellen i #397 är bestämd (beslut 2026-12-10).

Användning:
    python3 tools/jordens_urval.py <mapp med pbdb-filerna>            # skriver filen
    python3 tools/jordens_urval.py <mapp> --ut annan/sokvag.json
Bara Pythons standardbibliotek.
"""
import argparse
import json
import sys
from collections import Counter
from pathlib import Path

GRUPPER = ('dinosauria', 'pterosauria', 'ichthyosauria', 'plesiosauria', 'mosasauridae', 'trilobita')

# Urvalet: släkten (inte arter) över trias, jura och krita och över alla världsdelar, plus två trilobiter som tidiga djur.
# Grupp = filen i hämtningen där släktet står. Det här är bara pekare; åldrar och platser läses ur PBDB.
ARTER = (
    # Trias
    ('Herrerasaurus', 'dinosauria'), ('Eoraptor', 'dinosauria'), ('Coelophysis', 'dinosauria'),
    ('Plateosaurus', 'dinosauria'), ('Massospondylus', 'dinosauria'),
    # Jura
    ('Dilophosaurus', 'dinosauria'), ('Cryolophosaurus', 'dinosauria'), ('Allosaurus', 'dinosauria'),
    ('Diplodocus', 'dinosauria'), ('Stegosaurus', 'dinosauria'), ('Giraffatitan', 'dinosauria'),
    ('Kentrosaurus', 'dinosauria'), ('Mamenchisaurus', 'dinosauria'), ('Archaeopteryx', 'dinosauria'),
    ('Compsognathus', 'dinosauria'), ('Rhamphorhynchus', 'pterosauria'), ('Ichthyosaurus', 'ichthyosauria'),
    # Krita
    ('Yutyrannus', 'dinosauria'), ('Psittacosaurus', 'dinosauria'), ('Iguanodon', 'dinosauria'),
    ('Spinosaurus', 'dinosauria'), ('Giganotosaurus', 'dinosauria'), ('Argentinosaurus', 'dinosauria'),
    ('Muttaburrasaurus', 'dinosauria'), ('Leaellynasaura', 'dinosauria'), ('Deinonychus', 'dinosauria'),
    ('Velociraptor', 'dinosauria'), ('Tyrannosaurus', 'dinosauria'), ('Triceratops', 'dinosauria'),
    ('Majungasaurus', 'dinosauria'), ('Therizinosaurus', 'dinosauria'), ('Pteranodon', 'pterosauria'),
    ('Elasmosaurus', 'plesiosauria'), ('Mosasaurus', 'mosasauridae'),
    # Tidiga djur (kambrium)
    ('Paradoxides', 'trilobita'), ('Olenellus', 'trilobita'),
)

# ISO 3166-1 alfa-2 (PBDB:s cc2) till världsdel, för de länder som förekommer i urvalet. Bara till för att kunna
# kontrollera spridningen; PBDB anger inte världsdel. Saknas en kod avbryter skriptet i stället för att gissa.
VARLDSDEL = {
    'US': 'Nordamerika', 'CA': 'Nordamerika', 'MX': 'Nordamerika',
    'AR': 'Sydamerika', 'BR': 'Sydamerika', 'CL': 'Sydamerika', 'UY': 'Sydamerika', 'BO': 'Sydamerika', 'PE': 'Sydamerika',
    'UK': 'Europa', 'GB': 'Europa', 'DE': 'Europa', 'FR': 'Europa', 'ES': 'Europa', 'PT': 'Europa', 'BE': 'Europa',
    'CH': 'Europa', 'PL': 'Europa', 'RO': 'Europa', 'IT': 'Europa', 'NL': 'Europa', 'SE': 'Europa', 'DK': 'Europa',
    'GL': 'Nordamerika', 'RU': 'Asien', 'MD': 'Europa', 'HU': 'Europa', 'AT': 'Europa', 'CZ': 'Europa', 'BG': 'Europa',
    'TZ': 'Afrika', 'ZA': 'Afrika', 'LS': 'Afrika', 'ZW': 'Afrika', 'NE': 'Afrika', 'MA': 'Afrika', 'EG': 'Afrika',
    'MG': 'Afrika', 'TN': 'Afrika', 'DZ': 'Afrika', 'LY': 'Afrika', 'ML': 'Afrika', 'CM': 'Afrika', 'MW': 'Afrika',
    'ZM': 'Afrika', 'NA': 'Afrika', 'BW': 'Afrika', 'SD': 'Afrika', 'KE': 'Afrika', 'ET': 'Afrika', 'TD': 'Afrika',
    'CN': 'Asien', 'MN': 'Asien', 'JP': 'Asien', 'KR': 'Asien', 'KZ': 'Asien', 'TH': 'Asien', 'IN': 'Asien',
    'UZ': 'Asien', 'KG': 'Asien', 'LA': 'Asien', 'KH': 'Asien', 'TJ': 'Asien', 'IR': 'Asien', 'TR': 'Asien',
    'AU': 'Oceanien', 'NZ': 'Oceanien',
    'AQ': 'Antarktis', 'AA': 'Antarktis',
    'AO': 'Afrika', 'CD': 'Afrika', 'CU': 'Nordamerika', 'JO': 'Asien', 'SY': 'Asien', 'NO': 'Europa', 'SJ': 'Europa',
    'UA': 'Europa', 'BY': 'Europa', 'EE': 'Europa', 'LV': 'Europa', 'LT': 'Europa', 'IE': 'Europa',
    'VE': 'Sydamerika', 'CO': 'Sydamerika', 'HK': 'Asien',
    'O2': 'Europa',  # PBDB:s kod för Nordsjön (fyndet ligger i en borrkärna i norska Nordsjön)
}


# Ryssland ligger i två världsdelar. Gränsen följer Uralbergen, här förenklad till 60 grader öst.
URAL_LNG = 60


def varldsdel(land, lng):
    """Världsdelen för ett fynd. Ryska fynd väster om Ural räknas till Europa; utan longitud gäller tabellen."""
    if land == 'RU' and tal(lng) is not None and tal(lng) < URAL_LNG:
        return 'Europa'
    return VARLDSDEL[land]


def las(mapp, namn):
    return json.loads((Path(mapp) / namn).read_text(encoding='utf-8'))


def perioder(tidsskala):
    """[(namn, yngsta, äldsta)] för intervallen av typen period (PBDB:s itp)."""
    return [(r['nam'], r['lag'], r['eag']) for r in tidsskala['records'] if r.get('itp') == 'period']


def period_av(ps, alder, aldsta):
    """Perioden som åldern (Ma) ligger i. En gräns hör till perioden under den (äldsta åldern) respektive över den (yngsta)."""
    for namn, lag, eag in ps:
        if (lag < alder <= eag) if aldsta else (lag <= alder < eag):
            return namn
    return None


def tal(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def fynd_av_slaktet(fynd, slakte):
    """Fynd som PBDB har bestämt till släktet (genus-rang eller art inom släktet)."""
    return [r for r in fynd if (r.get('tna') or '').split(' ')[0] == slakte]


def exempel(fyndlista, max_antal=5):
    """Högst max_antal fynd, ett per land, helst de mest exakt dagerade (minst åldersspann), därefter lägst id."""
    per_land = {}
    for r in sorted(fyndlista, key=lambda r: ((r.get('eag') or 0) - (r.get('lag') or 0), int(r['oid'].split(':')[1]))):
        per_land.setdefault(r.get('cc2'), r)
    antal = Counter(r.get('cc2') for r in fyndlista)
    valda = sorted(per_land.values(), key=lambda r: -antal[r.get('cc2')])[:max_antal]
    return [{'fynd': r['oid'], 'samling': r.get('cid'), 'land': r.get('cc2'), 'delstat': r.get('stp'), 'plats_nu': {'lng': tal(r.get('lng')), 'lat': tal(r.get('lat'))},
             'intervall': r.get('oei'), 'alder_ma': {'aldst': r.get('eag'), 'yngst': r.get('lag')}, 'formation': r.get('sfm')}
            for r in valda]


def post_av(namn, grupp, r, lista, ps):
    """Posten för ett släkte: PBDB:s egna värden oförändrade, plus räknad period och världsdel."""
    lander = Counter(x.get('cc2') for x in lista)
    delar = Counter(varldsdel(x.get('cc2'), x.get('lng')) for x in lista)
    tax_id = r['oid'].split(':')[1]
    return {
        'namn': namn, 'auktor': r.get('att'), 'grupp': grupp,
        'pbdb_id': r['oid'], 'status_i_pbdb': r.get('tdf') or 'giltigt',
        'fynd_i_pbdb': r.get('noc'), 'fynd_i_filen': len(lista),
        # PBDB: fea/fla = äldre/yngre gräns för intervallet i första förekomsten, lea/lla = samma för sista förekomsten
        'alder_ma': {'aldst': r.get('fea'), 'yngst': r.get('lla'), 'forsta_intervallets_yngre_grans': r.get('fla'), 'sista_intervallets_aldre_grans': r.get('lea')},
        'intervall': {'aldst': r.get('tei'), 'yngst': r.get('tli') or r.get('tei')},
        'period': {'aldst': period_av(ps, r['fea'], True) if r.get('fea') is not None else None,
                   'yngst': period_av(ps, r['lla'], False) if r.get('lla') is not None else None},
        'varldsdelar': dict(delar.most_common()), 'lander': dict(lander.most_common()),
        'exempelfynd': exempel(lista),
        'kalla': {'pbdb': f'https://paleobiodb.org/data1.2/taxa/single.json?id={r["oid"]}&show=app,attr',
                  'fynd': f'https://paleobiodb.org/data1.2/occs/list.json?base_name={namn}&show=coords,paleoloc,class,loc,strat',
                  'taxon_nr': tax_id},
    }


def bygg(mapp):
    ts = las(mapp, 'pbdb-tidsskala.json')
    ps = perioder(ts)
    fynd = {g: las(mapp, f'pbdb-fynd-{g}.json') for g in GRUPPER}
    slakten = {g: las(mapp, f'pbdb-slakten-{g}.json') for g in GRUPPER}
    ut, fel = [], []
    for namn, grupp in ARTER:
        rader = [r for r in slakten[grupp]['records'] if r['nam'] == namn]
        if len(rader) != 1:
            fel.append(f'{namn}: {len(rader)} släkten med det namnet i pbdb-slakten-{grupp}.json')
            continue
        r = rader[0]
        lista = fynd_av_slaktet(fynd[grupp]['records'], namn)
        saknas = sorted({x.get('cc2') for x in lista} - set(VARLDSDEL))
        if saknas:
            fel.append(f'{namn}: landskoder utan världsdel i VARLDSDEL: {", ".join(str(s) for s in saknas)}')
            continue
        ut.append(post_av(namn, slakten[grupp]['parameters']['base_name'], r, lista, ps))
    if fel:
        sys.exit('Urvalet stämmer inte med hämtningen:\n  ' + '\n  '.join(fel))
    info = slakten['dinosauria']
    return {
        'schema': 'historia-globen/jordens-historia-urval-arter@1',
        'status': 'utkast: läses inte av appen; inget visas på globen före tidsmodellen i #397 (beslut 2026-12-10)',
        'kalla': {'namn': 'The Paleobiology Database', 'licens': info['data_license'], 'licens_url': info['license_url'],
                  'hamtad': info['access_time'], 'id_i_sources': 'pbdb'},
        'anmarkningar': [
            'Åldrarna är PBDB:s egna, i miljoner år (Ma) och för släktet som helhet: aldst = äldre gränsen för intervallet i släktets första förekomst (PBDB:s fea), yngst = yngre gränsen för intervallet i den sista (lla). Det är spann, inte årtal, och ändras när PBDB uppdateras.',
            'Fynd av dinosaurier ligger skevt (Nordamerika är överrepresenterat i PBDB); urvalet är därför spritt över världsdelar, inte proportionellt.',
            'PBDB:s egna forntida koordinater (pln, pla) tas inte med (#3780, beslut 7 i docs/beslut/2026-12-11-forntida-kartor-och-rotation-1515.md): forntida plats räknas av tools/forntida_rotation.py ur plats_nu per kartsteg, med samma modell som kartskivorna.',
            'Några släkten har fynd långt utanför kärnområdet eller tidsspannet (till exempel Elasmosaurus i Asien och Mosasaurus i danium); det kan vara osäkra bestämningar. Kontrollera mot källan innan en uppgift används.',
            'Perioden är beräknad ur PBDB:s tidsskala (ICS) för den äldsta och yngsta åldern; ett släkte kan sträcka sig över flera perioder.',
        ],
        'tidsskala': {'antal_intervall': len(ts['records']), 'hamtad': ts['access_time']},
        'arter': ut,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('mapp', help='mappen med pbdb-*.json (inkommande/jordens-historia-1)')
    ap.add_argument('--ut', default=str(Path(__file__).resolve().parent.parent / 'data' / 'utkast' / 'jordens-historia' / 'urval-arter.json'))
    a = ap.parse_args(argv)
    d = bygg(a.mapp)
    Path(a.ut).parent.mkdir(parents=True, exist_ok=True)
    Path(a.ut).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(d["arter"])} släkten skrevs till {a.ut}')


if __name__ == '__main__':
    main()
