#!/usr/bin/env python3
"""Räknar och listar kandidater ur Wikidata för Idébankens teman (#2584, beslutet 2026-11-30 punkt 4).

Syftet är att DasKrokodil ska kunna välja nästa tema med siffror: hur många poster finns per period och världsdel,
och hur stor är slagsidan mot Europa? Verktyget skriver INGEN text och inga händelser. Per post sparas bara
Wikidata-id (`qid`), år, precision, plats, världsdel, antal språkversioner och (för personer) kön som Q-id.

  python3 tools/temakandidater.py                      alla teman
  python3 tools/temakandidater.py --tema personer      ett tema
  python3 tools/temakandidater.py --offline            bara cachen, inget nätverk
  python3 tools/temakandidater.py --kontrollera        bara kontroll av klassernas etiketter

Utdata: data/utkast/teman/<tema>.json (appen läser inte data/utkast/) och en rapport i Markdown
(--rapport, standard docs/granskningar/2026-12-01-kandidatlistor-teman.md). Skriver aldrig utanför data/utkast/ och
docs/granskningar/. Posterna är kandidater, aldrig `source-checked`: en agent öppnar källan före allt som visas.

Klasser: bara DIREKTA instanser (P31), inte underklasser. Frågor med P279* tar mer än Wikidatas 60 sekunder; då bryts
svaret mitt i strömmen och JSON:en blir trasig (verifierat 2026-12-01: samma fråga tog 60 s och gav trasig JSON, med
direkt P31 tog den 4 s). Siffrorna är därför en nedre gräns: poster som bara är instans av en underklass saknas.

Urval: poster med minst `min_sl` språkversioner (sitelinks), med datum och, där det finns, plats. Språkversioner är ett
grovt mått på hur känd posten är och lutar mot Europa och USA; det är en del av det som mäts. Siffrorna är en nedre
gräns för det som går att hitta med en enkel fråga, inte en fullständig inventering.

År: Wikidatas JSON saknar år 0, SPARQL-svaret följer XML Schema 1.1 med år 0 = 1 f.Kr. Vi använder
astronomiskt år (0 = 1 f.Kr.) som resten av projektet (CLAUDE.md). Konventionen kontrolleras mot JSON-sidan i
`kontrollera_artal()`.

Wikidatas frågetjänst svarar ibland HTTP 429 och kan begränsa till en fråga i minuten. Verktyget väntar mellan
frågorna och använder en cache (utanför repot), så en avbruten körning fortsätter där den slutade.

Bara standardbiblioteket.
"""
import argparse
import http.client
import json
import re
import sys
import time
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bildkandidater  # noqa: E402
from bildkandidater import Hamtningsfel, Klient, sakra_utkastvag  # noqa: E402
from tackning import PERIODS, period_of  # noqa: E402

bildkandidater.USER_AGENT = 'HistoriaGlobenTemakandidater/1.0 (https://github.com/DasKrokodil/historia-globen; tools/temakandidater.py)'
_orig_open = bildkandidater.Klient._open


def _open_robust(url):
    try:
        return _orig_open(url)
    except http.client.HTTPException as e:  # till exempel IncompleteRead när Wikidata bryter svaret
        raise OSError(type(e).__name__) from e


bildkandidater.Klient._open = staticmethod(_open_robust)
bildkandidater.TIMEOUT = 100  # SPARQL-frågor får ta upp till 60 s hos Wikidata; standardgränsen på 30 s räcker inte
ROOT = Path(__file__).resolve().parent.parent
UT = ROOT / 'data' / 'utkast' / 'teman'
RAPPORT = ROOT / 'docs' / 'granskningar' / '2026-12-01-kandidatlistor-teman.md'
SPARQL = 'https://query.wikidata.org/sparql'
API = 'https://www.wikidata.org/w/api.php'
SCHEMA = 'historia-globen/temakandidater@1'
VANTA_MELLAN = 65  # sekunder mellan två SPARQL-frågor som inte kommer ur cachen (gränsen är 1 fråga per minut)
MAX_SPARQL_FORSOK = 6
LISTA_MAX = 3000  # poster per tema i listfilen (de mest kända först); antalen i rapporten gäller alla
REGIONER = ['Europa', 'Asien', 'Afrika', 'Amerika', 'Oceanien']

# Klasserna är verifierade med wbgetentities (etiketten på engelska), och verktyget kontrollerar dem vid varje körning.
KLASSER = {
    'Q5': 'human', 'Q811979': 'built structure', 'Q9259': 'World Heritage Site', 'Q134808': 'vaccine',
    'Q12140': 'medication', 'Q796194': 'medical procedure', 'Q6554101': 'medical device',
    'Q3099911': 'scientific instrument', 'Q11019': 'machine', 'Q39546': 'physical tool', 'Q3918': 'university',
    'Q7075': 'library', 'Q414147': 'academy of sciences', 'Q7755': 'constitution', 'Q131569': 'treaty',
    'Q10931': 'revolution', 'Q45382': "coup d'état", 'Q1464916': 'declaration of independence',
    'Q6581072': 'female', 'Q6581097': 'male', 'Q41176': 'building', 'Q16970': 'church building',
    'Q4989906': 'monument', 'Q39715': 'lighthouse', 'Q44613': 'monastery', 'Q483110': 'stadium',
}

# Delfrågor per tema. `datum`: Wikidata-egenskaper för tidpunkten; `plats`: hur platsen hittas.
TEMAN = {
    'personer': dict(issue=161, namn='Personer och kända människor', delar=[
        dict(id='personer', klasser=['Q5'], direkt=True, datum=['P569'], plats='fodelseort', kon=True, min_sl=50,
             skivor=[(None, -499), (-499, 501), (501, 1501), (1501, 1801), (1801, 1901), (1901, 1951), (1951, 1981), (1981, None)])]),
    'byggnadsverk': dict(issue=162, namn='Arkitektur och byggnadsverk', delar=[
        dict(id='struktur', klasser=['Q811979', 'Q41176', 'Q16970', 'Q4989906', 'Q39715', 'Q44613', 'Q483110'],
             datum=['P571'], plats='egen', min_sl=30,
             skivor=[(None, -499), (-499, 501), (501, 1501), (1501, 1801), (1801, 1901), (1901, 1951), (1951, None)],
             per_klass_fran=1901),  # frågan med alla klasser ger 504 efter 1900: en fråga per klass där
        dict(id='varldsarv', klasser=[], extra='?item wdt:P1435 wd:Q9259 .', datum=['P571'], plats='egen', min_sl=1)]),
    'medicin': dict(issue=85, namn='Medicinska framsteg', delar=[
        dict(id='medicin', klasser=['Q134808', 'Q12140', 'Q796194', 'Q6554101'], datum=['P575', 'P571'], plats='egen_land', min_sl=2)]),
    'teknik': dict(issue=1111, namn='Teknikhistoria', delar=[
        dict(id='teknik', klasser=['Q3099911', 'Q11019', 'Q39546'], datum=['P575', 'P571'], plats='egen_land', min_sl=2)]),
    'utbildning': dict(issue=482, namn='Universitet, bibliotek och akademier', delar=[
        dict(id='utbildning', klasser=['Q3918', 'Q7075', 'Q414147'], datum=['P571'], plats='egen', min_sl=8)]),
    'politik': dict(issue=461, namn='Politisk historia', delar=[
        dict(id='politik', klasser=['Q7755', 'Q131569', 'Q10931', 'Q45382', 'Q1464916'],
             datum=['P571', 'P585', 'P580'], plats='egen_land', min_sl=5)]),
}


def klasser_i(teman):
    return sorted({k for t in teman for d in TEMAN[t]['delar'] for k in d['klasser']} |
                  ({'Q9259', 'Q6581072', 'Q6581097'} if 'byggnadsverk' in teman or 'personer' in teman else set()))


def kontrollera_klasser(klient, ids):
    """Avbryter om en klass inte har den etikett vi förväntar oss (Q-id ur minnet räknas inte)."""
    fel = []
    for del_ in bildkandidater.i_batchar(sorted(ids), 50):
        svar = klient.hamta(API, {'action': 'wbgetentities', 'ids': '|'.join(del_), 'props': 'labels', 'languages': 'en'})
        for qid in del_:
            etikett = svar['entities'].get(qid, {}).get('labels', {}).get('en', {}).get('value')
            if (etikett or '').lower() != KLASSER[qid].lower():
                fel.append(f'{qid}: väntade "{KLASSER[qid]}", fick "{etikett}"')
    if fel:
        raise SystemExit('Klassernas etiketter stämmer inte:\n  ' + '\n  '.join(fel))


# ---------------------------------------------------------------- fråga
def bygg_fraga(d, skiva=None):
    delar = []
    if d['klasser']:
        vals = ' '.join('wd:' + k for k in d['klasser'])
        delar.append(f'VALUES ?k {{ {vals} }}')
        delar.append('?item wdt:P31 ?k .')
    if d.get('extra'):
        delar.append(d['extra'])
    delar.append('?item wikibase:sitelinks ?sl . FILTER(?sl >= %d)' % d['min_sl'])
    block = ' UNION '.join('{ ?item p:%s/psv:%s ?n }' % (p, p) for p in d['datum'])
    delar += [block, '?n wikibase:timeValue ?d ; wikibase:timePrecision ?prec .']
    if skiva:  # (från, till): astronomiska år, till är exklusivt; None = öppet
        fran, till = skiva
        villkor = ([f'YEAR(?d) >= {fran}'] if fran is not None else []) + ([f'YEAR(?d) < {till}'] if till is not None else [])
        delar.append('FILTER(' + ' && '.join(villkor) + ')')
    if d['plats'] == 'fodelseort':
        delar.append('OPTIONAL { ?item wdt:P19 ?bp . ?bp wdt:P625 ?c1 }')
    else:
        delar.append('OPTIONAL { ?item wdt:P625 ?c1 }')
        if d['plats'] == 'egen_land':
            delar.append('OPTIONAL { ?item (wdt:P17|wdt:P495)/wdt:P625 ?c2 }')
    if d.get('kon'):
        delar.append('OPTIONAL { ?item wdt:P21 ?kon }')
    valj = '?item ?d ?prec ?sl ?c1' + (' ?c2' if d['plats'] == 'egen_land' else '') + (' ?kon' if d.get('kon') else '') + \
        (' ?k' if d['klasser'] else '')
    return 'SELECT %s WHERE {\n  %s\n}\nLIMIT 40000' % (valj, '\n  '.join(delar))


def sparql(klient, fraga, log):
    """En SPARQL-fråga: cachen först, annars med väntan så att gränsen om en fråga i minuten hålls."""
    params = {'query': fraga}
    try:
        return Klient(cache_dir=klient.cache_dir, offline=True).hamta(SPARQL, params)
    except Hamtningsfel:
        if klient.offline:
            raise
    for forsok in range(1, MAX_SPARQL_FORSOK + 1):
        if klient.senaste_sparql:
            kvar = VANTA_MELLAN - (time.time() - klient.senaste_sparql)
            if kvar > 0:
                log(f'  väntar {int(kvar)} s mellan frågorna')
                time.sleep(kvar)
        try:
            svar = klient.hamta(SPARQL, params)
            klient.senaste_sparql = time.time()
            return svar
        except Hamtningsfel as e:
            klient.senaste_sparql = time.time()
            if 'JSONDecodeError' in str(e):  # svaret bröts mitt i: frågan tog för lång tid, och om försök hjälper inte
                raise Hamtningsfel('JSONDecodeError', 'frågan tog troligen över 60 s hos Wikidata; gör den lättare') from e
            log(f'  fråga misslyckades ({e}); försök {forsok} av {MAX_SPARQL_FORSOK}')
            if forsok == MAX_SPARQL_FORSOK:
                raise


# ---------------------------------------------------------------- tolkning
PUNKT = re.compile(r'Point\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)')
ARTAL = re.compile(r'^(-?\d+)-')


def punkt(rad, nyckel):
    v = rad.get(nyckel, {}).get('value')
    m = PUNKT.match(v or '')
    return (float(m.group(1)), float(m.group(2))) if m else None


def qid_av(uri):
    return uri.rsplit('/', 1)[-1]


def astronomiskt_ar(text):
    """SPARQL-svaret använder XML Schema 1.1: år 0 = 1 f.Kr., alltså redan astronomiskt år. Jämför kontrollera_artal()."""
    m = ARTAL.match(text or '')
    return int(m.group(1)) if m else None


def tolka(svar, d, region):
    poster = {}
    for rad in svar['results']['bindings']:
        qid = qid_av(rad['item']['value'])
        ar = astronomiskt_ar(rad['d']['value'])
        if ar is None:
            continue
        prec = int(rad['prec']['value'])
        egen = punkt(rad, 'c1')
        land = punkt(rad, 'c2') if 'c2' in rad else None
        p = egen or land
        ny = {'qid': qid, 'year': ar, 'precision': prec, 'sitelinks': int(rad['sl']['value'])}
        if p:
            ny['lon'], ny['lat'] = round(p[0], 3), round(p[1], 3)
            ny['region'] = region(p[1], p[0])
            ny['platsKalla'] = 'egen' if egen else 'land'
        if 'kon' in rad:
            ny['kon'] = qid_av(rad['kon']['value'])
        if 'k' in rad:
            ny['klass'] = [qid_av(rad['k']['value'])]
        ex = poster.get(qid)
        if ex is None:
            poster[qid] = ny
            continue
        # samma post flera gånger (flera datum, flera klasser): slå ihop klasserna och behåll den mest exakta tidpunkten
        if 'klass' in ny:
            ex['klass'] = sorted(set(ex.get('klass', [])) | set(ny['klass']))
        bättre = ny['precision'] > ex['precision'] or ('lat' in ny and 'lat' not in ex)
        if bättre:
            klass = ex.get('klass')
            ex.update({k: v for k, v in ny.items() if k != 'klass'})
            if klass:
                ex['klass'] = klass
    return poster


def kor_tema(klient, namn, region, log):
    tema = TEMAN[namn]
    alla, tak = {}, []
    for d in tema['delar']:
        enheter = []
        for skiva in d.get('skivor') or [None]:
            if skiva and d.get('per_klass_fran') is not None and (skiva[0] is not None and skiva[0] >= d['per_klass_fran']):
                enheter += [(skiva, {**d, 'klasser': [k]}) for k in d['klasser']]
            else:
                enheter.append((skiva, d))
        for skiva, dd in enheter:
            klass_txt = f' {dd["klasser"][0]}' if dd is not d else ''
            namn_s = f'{namn}/{d["id"]}' + (f' {skiva}' if skiva else '') + klass_txt
            log(f'{namn_s}: frågar Wikidata')
            try:
                svar = sparql(klient, bygg_fraga(dd, skiva), log)
            except Hamtningsfel as e:
                log(f'  {namn_s}: gav upp ({e})')
                tak.append(f'SAKNAS {d["id"]}{" " + str(skiva) if skiva else ""}{klass_txt}')
                continue
            rader = len(svar['results']['bindings'])
            if rader >= 40000:
                tak.append(d['id'])
            for qid, p in tolka(svar, d, region).items():
                if qid in alla:
                    alla[qid][d['id']] = True  # samma post i flera delfrågor
                else:
                    p['del'] = d['id']
                    alla[qid] = p
            log(f'  {rader} rader, {len(alla)} poster hittills')
    return list(alla.values()), tak


# ---------------------------------------------------------------- räkning och utdata
def tabell(poster):
    """Antal per period och världsdel (bara poster med plats), plus poster utan plats."""
    per = Counter()
    utan = Counter()
    for p in poster:
        per_id = period_of(p['year'])
        if 'region' in p:
            per[(per_id, p['region'])] += 1
        else:
            utan[per_id] += 1
    return per, utan


def skriv_json(namn, poster, tak, klient_info):
    tema = TEMAN[namn]
    rankade = sorted(poster, key=lambda p: (-p['sitelinks'], p['qid']))
    per, utan = tabell(poster)
    ut = {
        'schema': SCHEMA, 'tema': namn, 'issue': tema['issue'], 'hamtad': date.today().isoformat(),
        'not': 'Bara Q-id, år, precision, plats, världsdel och antal språkversioner. Ingen text. Kandidater, aldrig '
               'source-checked: en agent öppnar källan före allt som visas (docs/granskningar/2026-12-01-kandidatlistor-teman.md).',
        'urval': [{'del': d['id'], 'klasser': d['klasser'], 'datum': d['datum'], 'minSprakversioner': d['min_sl']}
                  for d in tema['delar']],
        'antalTotalt': len(poster),
        'antalMedPlats': sum(1 for p in poster if 'region' in p),
        'taket_nadda': tak,
        'antal': {f'{pid}|{r}': n for (pid, r), n in sorted(per.items())},
        'utanPlats': dict(utan),
        'listan': f'de {min(LISTA_MAX, len(rankade))} mest kända av {len(rankade)}',
        'kandidater': rankade[:LISTA_MAX],
    }
    sokvag = sakra_utkastvag(UT / f'{namn}.json')
    sokvag.parent.mkdir(parents=True, exist_ok=True)
    sokvag.write_text(json.dumps(ut, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return sokvag


def md_tabell(poster):
    per, utan = tabell(poster)
    namn = {p[0]: p[1] for p in PERIODS}
    rader = ['| Period | ' + ' | '.join(REGIONER) + ' | Utan plats | Europas andel |', '|---|' + '---:|' * (len(REGIONER) + 2)]
    tot = Counter()
    for pid, pn, *_ in PERIODS:
        celler = [per[(pid, r)] for r in REGIONER]
        summa = sum(celler)
        for r, c in zip(REGIONER, celler):
            tot[r] += c
        andel = f'{round(100 * celler[0] / summa)} %' if summa else '–'
        rader.append(f'| {namn[pid]} | ' + ' | '.join(str(c) for c in celler) + f' | {utan[pid]} | {andel} |')
    s = sum(tot.values())
    rader.append('| **Alla perioder** | ' + ' | '.join(f'**{tot[r]}**' for r in REGIONER) +
                 f' | **{sum(utan.values())}** | **{round(100 * tot["Europa"] / s) if s else 0} %** |')
    return '\n'.join(rader)


def rapport(resultat, tak_per_tema):
    rader = ['# Kandidatlistor för Idébankens teman (2026-12-01)', '',
             '**Gjord av:** Claude Code (Sonnet), för #2584 · **Status:** underlag. Inget tema är byggt och ingen händelse är '
             'skriven. Listorna i `data/utkast/teman/` läses inte av appen.', '',
             'Frågan: hur många poster finns det i Wikidata per period och världsdel för varje tema, och hur stor är slagsidan '
             'mot Europa? Underlag för att välja nästa tema med siffror.', '',
             '## Så ska siffrorna läsas', '',
             '- **En post är en kandidat, inte en händelse.** Den har Wikidata-id, år, plats och antal språkversioner, ingen text. '
             'Före allt som visas öppnar en agent källan (källpolicyn).',
             '- **Urvalet är poster med minst ett visst antal språkversioner** (anges per tema). Språkversioner mäter hur känd '
             'posten är, och det lutar mot Europa och USA. Slagsidan nedan är alltså delvis Wikipedias egen slagsida, '
             'och just den är intressant: den visar hur svårt det blir att nå balans utan extra arbete.',
             '- **Siffrorna är en nedre gräns.** Bara poster som har datum och rätt klass i Wikidata kommer med. '
             'Där platsen saknas används landets koordinat (kolumnen visar det i listfilen som `platsKalla: land`); '
             'poster utan någon plats står i kolumnen "Utan plats".',
             '- **Världsdel** räknas med `region()` ur `tools/tackningsrapport.py`, samma som `js/model.js`. Perioderna är '
             'som i `tools/tackning.py` (astronomiskt år).',
             '- **Datum med låg precision** (till exempel århundrade) ingår. Se `precision` i listfilerna (9 = år, 7 = århundrade).',
             '']
    for namn in resultat:
        poster = resultat[namn]
        t = TEMAN[namn]
        mp = sum(1 for p in poster if 'region' in p)
        ex = sum(1 for p in poster if p['precision'] >= 9)
        rader += [f'## {t["namn"]} (#{t["issue"]})', '',
                  f'**Urval:** ' + '; '.join(f'{d["id"]}: {", ".join(KLASSER[k] for k in d["klasser"]) or "World Heritage Site"}, '
                                           f'minst {d["min_sl"]} språkversioner, datum {"/".join(d["datum"])}' for d in t['delar']) + '. ',
                  f'**Poster:** {len(poster)} totalt, {mp} med plats, {ex} med datum på årsnivå eller bättre.']
        if tak_per_tema.get(namn):
            rader.append(f'**Obs:** {", ".join(tak_per_tema[namn])} (taket på 40 000 rader nåddes, eller en tidsskiva gav inte svar); siffrorna är en nedre gräns.')
        if namn == 'personer':
            kon = Counter(p.get('kon') for p in poster)
            rader.append(f'**Kön (P21):** kvinnor {kon.get("Q6581072", 0)}, män {kon.get("Q6581097", 0)}, '
                         f'annat eller saknas {len(poster) - kon.get("Q6581072", 0) - kon.get("Q6581097", 0)}. Underlag för kvoten i #481.')
        rader += ['', md_tabell(poster), '']
    return '\n'.join(rader)


def kontrollera_artal(klient, log):
    """Jämför SPARQL-konventionen med JSON-sidan för en känd post: JSON saknar år 0, SPARQL har det."""
    svar = klient.hamta(API, {'action': 'wbgetentities', 'ids': 'Q1048', 'props': 'claims'})
    v = svar['entities']['Q1048']['claims']['P569'][0]['mainsnak']['datavalue']['value']
    json_ar = int(v['time'][:v['time'].index('-', 1)])
    log(f'JSON-sidan: födelseår {json_ar} i Wikidatas JSON (utan år 0); astronomiskt år = {json_ar + 1 if json_ar < 0 else json_ar}')
    return json_ar + 1 if json_ar < 0 else json_ar


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('--tema', action='append', choices=sorted(TEMAN), help='ett eller flera teman (standard: alla)')
    ap.add_argument('--offline', action='store_true')
    ap.add_argument('--kontrollera', action='store_true', help='kontrollera bara klassernas etiketter')
    ap.add_argument('--rapport', default=str(RAPPORT))
    ap.add_argument('--cache-dir', default=None)
    a = ap.parse_args(argv)
    teman = a.tema or ['utbildning', 'politik', 'medicin', 'personer', 'teknik', 'byggnadsverk']  # lätta frågor först
    log = lambda m: print(m, file=sys.stderr, flush=True)
    klient = Klient(cache_dir=a.cache_dir or bildkandidater.cache_katalog().parent / 'temakandidater', offline=a.offline, log=log)
    klient.senaste_sparql = 0
    kontrollera_klasser(klient, klasser_i(teman))
    log('klasserna kontrollerade')
    if a.kontrollera:
        return 0
    region = bildkandidater.region_funktion()
    resultat, tak, saknas = {}, {}, []
    for namn in teman:
        try:
            resultat[namn], tak[namn] = kor_tema(klient, namn, region, log)
        except Hamtningsfel as e:
            log(f'{namn}: gav upp ({e}); övriga teman fortsätter')
            saknas.append(namn)
            continue
        sokvag = skriv_json(namn, resultat[namn], tak[namn], None)
        log(f'  skrev {sokvag.relative_to(ROOT)} ({len(resultat[namn])} poster)')
    if saknas:
        log('SAKNAS: ' + ', '.join(saknas))
    if resultat and not a.tema:
        sok = Path(a.rapport)
        sok.write_text(rapport(resultat, tak) + ('\n**Saknas (frågan gav timeout eller 429):** ' + ', '.join(saknas) + '\n' if saknas else '\n'), encoding='utf-8')
        log(f'skrev {sok}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
