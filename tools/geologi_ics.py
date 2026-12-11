#!/usr/bin/env python3
"""Den geologiska tidsskalan som data: eon, era och period ur ICS-tabellen (#1514, del av #397).

Källan är ICS International Chronostratigraphic Chart (https://stratigraphy.org/chart, CC BY 4.0). Gränserna läses
ur ICS:s egen datafil för tabellen (chart.ttl i https://github.com/i-c-stratigraphy/chart, samma licens), som är
tabellen i maskinläsbar form, och kontrolleras sedan mot två andra läsningar innan något skrivs:

  1. den tryckta tabellen (PDF, samma version), som text från ``pdftotext -raw``: varje gräns med dess "±" och "~"
     ska stå där som den står i filen;
  2. Macrostrats avläsning av ICS-skalan (CC BY 4.0, api/v2/defs/intervals, tidsskalorna 3, 13 och 14): perioder,
     eror och eoner ska ha samma gränser (Hadeikum finns inte där).

Namnen på engelska, tyska, spanska och franska kommer ur samma fil. Svenska namn finns inte i ICS-filen; de står i
SV nedan och kontrolleras mot texten på svenska Wikipedias sida "Geologiska tidsskalan" (--sv-text). ICS egna
färger kopieras inte (färgernas villkor är inte klara, #1510).

  python3 tools/geologi_ics.py --hamta MAPP                      hämtar filerna till MAPP (urllib, utan beroenden)
  python3 tools/geologi_ics.py --mapp MAPP                       kontrollerar och skriver data/geologi.json
  python3 tools/geologi_ics.py --mapp MAPP --check               skriver ingenting; fel om filen inte stämmer

MAPP innehåller chart.ttl, ics-chart.txt (pdftotext -raw av PDF:en), macrostrat-3.json, macrostrat-13.json,
macrostrat-14.json och sv-geologiska-tidsskalan.txt, som --hamta skriver. Utan --mapp läses bara chart.ttl.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'geologi.json'

TABELL = {
    'name': 'ICS International Chronostratigraphic Chart',
    'version': '2026-06',
    'unit': 'Ma',
}
KALLOR = {
    'pdf': 'ics-chart-2026-06',
    'data': 'ics-chart-data',
    'macrostrat': 'macrostrat-intervals',
    'sv': 'wp-sv-geologiska-tidsskalan',
}
ADRESSER = {
    'chart.ttl': 'https://raw.githubusercontent.com/i-c-stratigraphy/chart/main/chart.ttl',
    'ics-chart.pdf': 'https://stratigraphy.org/ICSchart/ChronostratChart2026-06.pdf',
    'macrostrat-3.json': 'https://macrostrat.org/api/v2/defs/intervals?timescale_id=3&format=json',
    'macrostrat-13.json': 'https://macrostrat.org/api/v2/defs/intervals?timescale_id=13&format=json',
    'macrostrat-14.json': 'https://macrostrat.org/api/v2/defs/intervals?timescale_id=14&format=json',
    'sv-geologiska-tidsskalan.html': 'https://sv.wikipedia.org/wiki/Geologiska_tidsskalan',
}
NIVAER = ('Eon', 'Era', 'Period')
FOR_AELDRE = {'Era': 'Eon', 'Period': 'Era'}  # nivån som en enhet hör till (Hadeikum och Arkeikums eror saknar period)
SPRAK = ('en', 'de', 'es', 'fr')

# Svenska namn. ICS-filen har inga; de är kontrollerade mot svenska Wikipedias tabell (sekundärkälla, bara namnen).
SV = {
    'hadean': 'Hadeikum', 'archean': 'Arkeikum', 'eoarchean': 'Eoarkeikum', 'paleoarchean': 'Paleoarkeikum',
    'mesoarchean': 'Mesoarkeikum', 'neoarchean': 'Neoarkeikum', 'proterozoic': 'Proterozoikum',
    'paleoproterozoic': 'Paleoproterozoikum', 'siderian': 'Siderium', 'rhyacian': 'Ryacium', 'orosirian': 'Orosirium',
    'statherian': 'Staterium', 'mesoproterozoic': 'Mesoproterozoikum', 'calymmian': 'Kalymmium', 'ectasian': 'Ectasium',
    'stenian': 'Stenium', 'neoproterozoic': 'Neoproterozoikum', 'tonian': 'Tonium', 'cryogenian': 'Kryogenium',
    'ediacaran': 'Ediacara', 'phanerozoic': 'Fanerozoikum', 'paleozoic': 'Paleozoikum', 'cambrian': 'Kambrium',
    'ordovician': 'Ordovicium', 'silurian': 'Silur', 'devonian': 'Devon', 'carboniferous': 'Karbon', 'permian': 'Perm',
    'mesozoic': 'Mesozoikum', 'triassic': 'Trias', 'jurassic': 'Jura', 'cretaceous': 'Krita', 'cenozoic': 'Kenozoikum',
    'paleogene': 'Paleogen', 'neogene': 'Neogen', 'quaternary': 'Kvartär',
}
# Rättelser av stavfel i ICS-filen (bara där filen strider mot sig själv; redovisas när verktyget körs).
RATTAT = {('proterozoic', 'fr'): ('Protéozoïque', 'Protérozoïque')}  # filen har "Néoprotérozoïque" men "Protéozoïque"
# Där den tryckta tabellen och ICS:s datafil är oense om felmarginalen följs tabellen (den är källan som beslutet
# pekar ut), och avvikelsen skrivs öppet i enhetens note. {(enhet, sida): (värde i datafilen, värde i tabellen)}.
# Gränsen mellan ordovicium och silur: åldern 443,1 är densamma, tabellen har ±0,9 och datafilen ±1,0.
AVVIKELSER = {('ordovician', 'youngest'): ('1.0', '0.9'), ('silurian', 'oldest'): ('1.0', '0.9')}
AVVIKELSE_NOT = {
    'sv': 'Källorna skiljer sig: ICS:s tryckta tabell anger felmarginalen ±0,9 för den här gränsen, ICS:s datafil ±1,0. Tabellen följs. Åldern, 443,1 miljoner år, är densamma i båda.',
    'en': 'The sources differ: the printed ICS chart gives the margin ±0.9 for this boundary, ICS\'s data file ±1.0. The chart is followed. The age, 443.1 million years, is the same in both.',
    'de': 'Die Quellen weichen ab: Die gedruckte ICS-Tabelle gibt für diese Grenze ±0,9 an, die ICS-Datendatei ±1,0. Die Tabelle wird übernommen. Das Alter, 443,1 Millionen Jahre, ist in beiden gleich.',
    'es': 'Las fuentes difieren: la tabla impresa de la ICS indica ±0,9 para este límite y el archivo de datos de la ICS ±1,0. Se sigue la tabla. La edad, 443,1 millones de años, es la misma en ambas.',
    'fr': 'Les sources diffèrent\u00a0: la charte imprimée de l\'ICS indique ±0,9 pour cette limite, le fichier de données de l\'ICS ±1,0. La charte est suivie. L\'âge, 443,1 millions d\'années, est le même dans les deux.',
}


class Fel(Exception):
    pass


# ---------------------------------------------------------------- läsning av ICS-filen
def tal(s):
    """Siffran som tal, heltal när den är det ("66.00" blir 66, "538.8" förblir 538.8)."""
    v = float(s)
    return int(v) if v == int(v) else v


def las_ttl(text):
    """{id: enhet} för alla eoner, eror och perioder i chart.ttl. Gränserna behåller källans skrivsätt i 'ra'."""
    enheter = {}
    for block in re.split(r'\n\.\n', text):
        m = re.search(r'^gtsd:(\S+)\n', block, re.M)
        rang = re.search(r'gts:rank rank:(\w+)', block)
        if not m or not rang or rang.group(1) not in NIVAER:
            continue
        namn = m.group(1)
        bred = re.search(r'skos:broader gtsd:(\S+)', block)

        def gräns(kind):
            mm = re.search(r'time:has%s\s*\[(.*?)\]' % kind, block, re.S)
            if not mm:
                raise Fel(f'{namn}: saknar time:has{kind}')
            s = mm.group(1)
            v = re.search(r'inMYA ([\d.]+)', s)
            if not v:
                raise Fel(f'{namn}: {kind} saknar inMYA')
            e = re.search(r'marginOfError ([\d.]+)', s)
            n = re.search(r'skos:note "(\w+)"', s)
            return {'ra': v.group(1), 'margin_ra': e.group(1) if e else None, 'osaker': bool(n and n.group(1) == 'uncertain')}

        etik = block[block.index('skos:prefLabel'):] if 'skos:prefLabel' in block else ''
        namn_per_sprak = {}
        for text_, sprak in re.findall(r'^\s+"([^"]*)"@([\w-]+)', etik, re.M):
            namn_per_sprak.setdefault(sprak, text_)
        ordning = re.search(r'sh:order (\d+)', block)
        enheter[namn.lower()] = {
            'id': namn.lower(), 'iri': namn, 'level': rang.group(1).lower(),
            'parent': bred.group(1).lower() if bred and bred.group(1) != 'Precambrian' else None,
            'oldest': gräns('Beginning'), 'youngest': gräns('End'), 'namn': namn_per_sprak,
            'ordning': int(ordning.group(1)) if ordning else 0,
        }
    return enheter


def rattade_namn(enheter):
    """Skriver in rättelserna och returnerar en lista med vad som ändrades (för utskrift)."""
    andringar = []
    for (uid, sprak), (fel, ratt) in RATTAT.items():
        n = enheter[uid]['namn']
        if n.get(sprak) == fel:
            n[sprak] = ratt
            andringar.append(f'{uid} ({sprak}): ICS-filen har "{fel}", rättat till "{ratt}"')
        elif n.get(sprak) != ratt:
            raise Fel(f'{uid} ({sprak}): väntade "{fel}" i ICS-filen men fann "{n.get(sprak)}"; RATTAT behöver ses över')
    return andringar


def avvikelser(enheter):
    """Skriver in tabellens felmarginal där den skiljer sig från datafilen (AVVIKELSER) och märker enheten.
    Kastar Fel om datafilen inte längre har det värde som avvikelsen väntar sig (då ska listan ses över)."""
    gjorda = []
    for (uid, sida), (fil, tabell) in AVVIKELSER.items():
        g = enheter[uid][sida]
        if g['margin_ra'] != fil:
            raise Fel(f'{uid} ({sida}): väntade felmarginalen {fil} i ICS-filen men fann {g["margin_ra"]}; AVVIKELSER behöver ses över')
        g['margin_ra'] = tabell
        enheter[uid]['avviker'] = True
        gjorda.append(f'{uid} ({sida}): felmarginal {tabell} (tabellen) i stället för {fil} (ICS-filen)')
    return gjorda


# ---------------------------------------------------------------- kontroller mot andra läsningar
def pdf_poster(text):
    """Mängden av (siffra, felmarginal eller None, osäker) som står i tabellens PDF-text (pdftotext -raw)."""
    poster = set()
    for rad in text.splitlines():
        rad = rad.strip()
        m = re.fullmatch(r'(~)?\s*([\d.]+)(?:\s*±\s*([\d.]+))?', rad)
        if m:
            poster.add((m.group(2), m.group(3), bool(m.group(1))))
    return poster


def kontrollera_mot_pdf(enheter, pdf_text):
    """Varje gräns (utom nutid, som står som "present") ska stå i PDF-tabellen med samma "±" och "~"."""
    poster = pdf_poster(pdf_text)
    fel = []
    for e in enheter.values():
        for sida in ('oldest', 'youngest'):
            g = e[sida]
            if g['ra'] in ('0', '0.0', '0.00'):
                continue
            if (g['ra'], g['margin_ra'], g['osaker']) not in poster:
                fel.append(f"{e['id']} ({sida}): {g['ra']}"
                           f"{' ±' + g['margin_ra'] if g['margin_ra'] else ''}{' (~)' if g['osaker'] else ''} saknas i PDF-tabellen")
    return fel


def kontrollera_mot_macrostrat(enheter, macrostrat):
    """macrostrat: lista med intervall ({name, t_age, b_age}) ur tidsskalorna 3, 13 och 14.
    Returnerar (fel, antal jämförda, enheter som Macrostrat saknar)."""
    per_namn = {}
    for x in macrostrat:
        per_namn[x['name'].lower()] = x
    fel, jamforda, saknas = [], 0, []
    for e in enheter.values():
        x = per_namn.get(e['id'])
        if x is None:
            saknas.append(e['id'])
            continue
        for sida, nyckel in (('oldest', 'b_age'), ('youngest', 't_age')):
            jamforda += 1
            if abs(float(e[sida]['ra']) - float(x[nyckel])) > 1e-9:
                fel.append(f"{e['id']} ({sida}): ICS {e[sida]['ra']}, Macrostrat {x[nyckel]}")
    return fel, jamforda, saknas


def kontrollera_svenska(text):
    """De svenska namnen ska stå i texten från svenska Wikipedias sida (avstavningen i tabellen tas bort)."""
    plan = re.sub(r'-\s*', '', text).lower()
    return [f'{uid}: "{namn}" står inte i den svenska sidan' for uid, namn in SV.items() if namn.lower() not in plan]


# ---------------------------------------------------------------- bygge
def bygg(enheter, kallor_per_enhet):
    """Listan med enheter i dokumentet: äldst eon först, och varje eon följs av sina eror och deras perioder."""
    barn = {}
    for e in enheter.values():
        barn.setdefault(e['parent'], []).append(e)

    def aldst_forst(lista):
        return sorted(lista, key=lambda x: (-float(x['oldest']['ra']), -float(x['youngest']['ra'])))

    def grans(g):
        d = {'ma': tal(g['ra'])}
        if g['margin_ra']:
            d['margin'] = tal(g['margin_ra'])
        if g['osaker']:
            d['approx'] = True
        return d

    ut = []

    def lagg(e):
        namn = {'sv': SV[e['id']]}
        for s in SPRAK:
            namn[s] = e['namn'][s]
        post = {
            'id': e['id'], 'level': e['level'], 'parent': e['parent'], 'name': namn,
            'oldest': grans(e['oldest']), 'youngest': grans(e['youngest']),
            'sources': kallor_per_enhet[e['id']], 'review': 'source-checked',
        }
        if e.get('avviker'):
            post['note'] = dict(AVVIKELSE_NOT)
        ut.append(post)
        for b in aldst_forst(barn.get(e['id'], [])):
            lagg(b)

    for e in aldst_forst(barn.get(None, [])):
        lagg(e)
    return ut


def kontrollera_skala(doc):
    """Strukturen i data/geologi.json (används också av scripts/validate-site.py). Returnerar en lista med fel:
    unika id, rätt förälder och nivå, äldst före yngst, och enheter under samma förälder följer på varandra utan
    glapp eller överlapp och täcker tillsammans förälderns hela spann."""
    fel = []
    enheter = doc.get('units', [])
    per_id = {}
    for u in enheter:
        if u['id'] in per_id:
            fel.append(f"{u['id']}: id finns två gånger")
        per_id[u['id']] = u
    barn = {}
    for u in enheter:
        p = u.get('parent')
        if p is None:
            if u['level'] != 'eon':
                fel.append(f"{u['id']}: bara en eon får sakna förälder")
        elif p not in per_id:
            fel.append(f"{u['id']}: föräldern {p} finns inte")
        elif FOR_AELDRE.get(u['level'].capitalize()) != per_id[p]['level'].capitalize():
            fel.append(f"{u['id']}: nivån {u['level']} hör inte under {per_id[p]['level']}")
        barn.setdefault(p, []).append(u)
        if not u['oldest']['ma'] > u['youngest']['ma']:
            fel.append(f"{u['id']}: oldest ({u['oldest']['ma']}) ska vara äldre än youngest ({u['youngest']['ma']})")
    for p, lista in barn.items():
        lista = sorted(lista, key=lambda x: x['youngest']['ma'])
        for a, b in zip(lista, lista[1:]):
            if a['oldest']['ma'] != b['youngest']['ma']:
                fel.append(f"{a['id']} och {b['id']}: gränsen mellan dem ska vara samma ({a['oldest']['ma']} och {b['youngest']['ma']})")
        if p is not None and p in per_id:
            if lista[0]['youngest']['ma'] != per_id[p]['youngest']['ma'] or lista[-1]['oldest']['ma'] != per_id[p]['oldest']['ma']:
                # En era behöver inte ha perioder (Arkeikums eror), men har den några ska de täcka hela spannet.
                fel.append(f"{p}: barnen täcker inte hela spannet")
    return fel


def skapa_dokument(ttl_text, pdf_text=None, macrostrat=None, sv_text=None, logg=print):
    enheter = las_ttl(ttl_text)
    if len(enheter) != 36:
        raise Fel(f'väntade 36 enheter (4 eoner, 10 eror, 22 perioder), fann {len(enheter)}')
    for uid in enheter:
        if uid not in SV:
            raise Fel(f'{uid}: saknar svenskt namn i SV')
    for uid, e in enheter.items():
        for s in SPRAK:
            if s not in e['namn']:
                raise Fel(f'{uid}: saknar namn på {s} i ICS-filen')
    for rad in rattade_namn(enheter):
        logg('rättat: ' + rad)
    for rad in avvikelser(enheter):
        logg('avvikelse: ' + rad)
    kallor = {uid: [KALLOR['pdf'], KALLOR['data'], KALLOR['sv']] for uid in enheter}
    if pdf_text is not None:
        fel = kontrollera_mot_pdf(enheter, pdf_text)
        if fel:
            raise Fel('PDF-tabellen stämmer inte med datafilen:\n  ' + '\n  '.join(fel))
        logg('PDF-tabellen (2026-06): alla gränser, "±" och "~" stämmer')
    if macrostrat is not None:
        fel, antal, saknas = kontrollera_mot_macrostrat(enheter, macrostrat)
        if fel:
            raise Fel('Macrostrat skiljer sig:\n  ' + '\n  '.join(fel))
        logg(f'Macrostrat: {antal} gränser stämmer; saknas där: {", ".join(saknas) or "inga"}')
        for uid in enheter:
            if uid not in saknas:
                kallor[uid].insert(2, KALLOR['macrostrat'])
    if sv_text is not None:
        fel = kontrollera_svenska(sv_text)
        if fel:
            raise Fel('svenska namn:\n  ' + '\n  '.join(fel))
        logg('svenska namn: alla finns i den svenska sidan')
    units = bygg(enheter, kallor)
    doc = {
        'schema': 'historia-globen/geologi@1',
        'note': ('Den geologiska tidsskalan: eon, era och period ur ICS International Chronostratigraphic Chart '
                 '(tabellversion 2026-06, CC BY 4.0), byggd av tools/geologi_ics.py (#1514). Åldrarna är miljoner år före nutid (Ma) som '
                 'spann: oldest är gränsen mot den äldre tiden, youngest mot den yngre. "margin" är tabellens "±" och '
                 '"approx" dess "~" (ungefärlig gräns); ICS reviderar åldrarna löpande. Perioderna och erorna är kontrollerade mot den '
                 'tryckta tabellen och mot Macrostrat; på nivåerna eon, era och period är gränserna oförändrade mellan tabellversionerna '
                 '2024-12 och 2026-06. Nivån under (epok och ålder) och ICS egna färger ingår inte. Prekambrium är inget eget steg, '
                 'ICS kallar det informellt. Svenska namn är kontrollerade mot svenska Wikipedia (sekundärkälla); '
                 'engelska, tyska, spanska och franska namn är ICS egna. Se docs/datamodell.md.'),
        'table': {**TABELL, 'sources': [KALLOR['pdf'], KALLOR['data']]},
        'units': units,
    }
    fel = kontrollera_skala(doc)
    if fel:
        raise Fel('skalan är inte sammanhängande:\n  ' + '\n  '.join(fel))
    return doc


# ---------------------------------------------------------------- hämtning och körning
def hamta(mapp, logg=print):
    """Hämtar filerna till mapp. PDF:en görs om till text med pdftotext -raw (poppler), svenska sidan till ren text."""
    import html
    import subprocess
    import urllib.request
    mapp = Path(mapp)
    mapp.mkdir(parents=True, exist_ok=True)
    for namn, url in ADRESSER.items():
        req = urllib.request.Request(url, headers={'User-Agent': 'historia-globen-tools/1.0'})
        with urllib.request.urlopen(req, timeout=60) as r:
            (mapp / namn).write_bytes(r.read())
        logg(f'hämtade {namn}')
    subprocess.run(['pdftotext', '-raw', str(mapp / 'ics-chart.pdf'), str(mapp / 'ics-chart.txt')], check=True)
    sida = (mapp / 'sv-geologiska-tidsskalan.html').read_text(encoding='utf-8')
    sida = sida[sida.find('id="mw-content-text"'):]
    sida = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', sida, flags=re.S)
    sida = html.unescape(re.sub(r'<[^>]+>', ' ', sida))
    (mapp / 'sv-geologiska-tidsskalan.txt').write_text(re.sub(r'[ \t]+', ' ', sida), encoding='utf-8')


def las_mapp(mapp):
    mapp = Path(mapp)
    ttl = (mapp / 'chart.ttl').read_text(encoding='utf-8')
    pdf = (mapp / 'ics-chart.txt').read_text(encoding='utf-8')
    makro = []
    for i in (3, 13, 14):
        makro += json.loads((mapp / f'macrostrat-{i}.json').read_text(encoding='utf-8'))['success']['data']
    sv = (mapp / 'sv-geologiska-tidsskalan.txt').read_text(encoding='utf-8')
    return ttl, pdf, makro, sv


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    p.add_argument('--hamta', metavar='MAPP', help='hämta källfilerna till MAPP och avsluta')
    p.add_argument('--mapp', metavar='MAPP', help='mappen med källfilerna (se överst i filen)')
    p.add_argument('--ttl', metavar='FIL', help='bara chart.ttl (inga jämförelser)')
    p.add_argument('--check', action='store_true', help='skriv ingenting; fel om data/geologi.json inte är vad verktyget bygger')
    a = p.parse_args(argv)
    try:
        if a.hamta:
            hamta(a.hamta)
            return 0
        if a.mapp:
            ttl, pdf, makro, sv = las_mapp(a.mapp)
            doc = skapa_dokument(ttl, pdf, makro, sv)
        elif a.ttl:
            doc = skapa_dokument(Path(a.ttl).read_text(encoding='utf-8'))
        else:
            p.error('ge --hamta MAPP, --mapp MAPP eller --ttl FIL')
    except Fel as e:
        print(f'fel: {e}', file=sys.stderr)
        return 1
    ny = json.dumps(doc, ensure_ascii=False, indent=1) + '\n'
    if a.check:
        if not OUT.exists() or OUT.read_text(encoding='utf-8') != ny:
            print('data/geologi.json är inte vad verktyget bygger; kör utan --check', file=sys.stderr)
            return 1
        return 0
    OUT.write_text(ny, encoding='utf-8')
    print(f'skrev {OUT.relative_to(ROOT)}: {len(doc["units"])} enheter')
    return 0


if __name__ == '__main__':
    sys.exit(main())
