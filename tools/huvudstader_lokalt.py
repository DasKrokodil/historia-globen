#!/usr/bin/env python3
"""Sammanställer källorna för rikenas huvudstäder som hämtats hemifrån med tools/hamta_lokalt.py --huvudstader (#3181, del av #3074).

Bara standardbiblioteket. Läser mappen inkommande/<namn>/ (huvudstader.json, wikidata-huvudstader.json och wikipedia__*.json)
och skriver per rike vad källorna säger:
  - Wikidata: huvudstäderna (P36) med rang, start- och slutår som astronomiska år (Wikidata saknar år 0: år före vår
    tideräkning får +1), stadens Wikidata-id, koordinater [longitud, latitud] och namn på sv, en, de, es och fr;
  - Wikipedia: faktarutans rad Capital och raderna för start- och slutår, som de står i artikeln (wikitext).

Riken utan Wikidata-källa (#3303) får i stället kandidater: Wikidata-id som Wikipedias API gav för rikets Wikipedia-källor
och engelska namn, med kandidatens etikett, beskrivning, typ, år och huvudstäder. Agenten avgör vilken kandidat som är riket
(inte en flagga, ett slag eller en stad) innan huvudstaden används.

Mappar från --huvudstader-sedan (#3359, huvudstader-sedan.json) sammanställs per stat med alla städer som har varit statens
eller föregångarens huvudstad (via: P36 eller P1376, fore-P36 eller fore-P1376 för föregångaren), med år, läge och namn, och för
varje stad de meningar i hela artikeln som nämner capital tillsammans med ett årtal. Hela artikeln finns i wikipedia-hel__*.json.

Mappar från --huvudstader --stader (#3384) har också städerna som faktarutornas fält capital, capital_exile och seat länkar
till: under varje artikel står varje länk med stadens Wikidata-id, läge och namn på fem språk (wikipedia-stader-*.json och
wikidata-stader-*.json). Länken säger vad Wikipedia pekar på; årtalen står i fältets text.

Verktyget skriver aldrig i data/ och väljer ingen huvudstad. Agenten läser sammanställningen, öppnar vid behov artikeln,
jämför källorna och skriver capitals själv enligt källpolicyn (oense källor öppet i note, högst source-checked utan andra källa).

  python3 tools/huvudstader_lokalt.py inkommande/huvudstader-3           text per rike
  python3 tools/huvudstader_lokalt.py inkommande/huvudstader-3 --json    samma uppgifter som JSON

Grenen läses in så här (från projektets rot):
  git fetch origin inkommande/huvudstader-3
  git checkout FETCH_HEAD -- inkommande/huvudstader-3
Mappen tas bort i samma pull request som datan (som för bilder, docs/hamta-lokalt.md).
"""
import argparse
import json
import re
import sys
from pathlib import Path

SPRAK = ('sv', 'en', 'de', 'es', 'fr')
FALT = ('capital', 'capital_exile', 'seat', 'year_start', 'year_end', 'date_start', 'date_end')
STADSFALT = ('capital', 'capital_exile', 'seat')


def wikidata_ar(varde):
    """'-0700-01-01T00:00:00Z' → -699 (astronomiskt år); None om värdet saknas eller inte är ett datum."""
    if not varde:
        return None
    m = re.match(r'^([+-]?)(\d+)-', varde)
    if not m:
        return None
    ar = int(m.group(2)) * (-1 if m.group(1) == '-' else 1)
    return ar + 1 if ar < 0 else ar


def punkt(wkt):
    """'Point(44.42 32.54)' → [44.42, 32.54] avrundat till tre decimaler (longitud, latitud)."""
    m = re.match(r'^Point\(([-\d.eE]+) ([-\d.eE]+)\)$', wkt or '')
    return [round(float(m.group(1)), 3), round(float(m.group(2)), 3)] if m else None


def wikidata_per_rike(sparql):
    """{qid: {artikel, huvudstader: [{stad, rang, from, to, at: [[lon, lat], …], name: {språk: namn}}]}} ur SPARQL-svaret.
    En stad med flera koordinater får alla (Wikidata har ibland två punkter)."""
    ut = {}
    for b in sparql.get('results', {}).get('bindings', []):
        v = lambda k: b.get(k, {}).get('value')
        qid = v('rike').rsplit('/', 1)[-1]
        r = ut.setdefault(qid, {'artikel': None, 'huvudstader': []})
        if v('artikel'):
            r['artikel'] = v('artikel')
        if not v('stad'):
            continue
        stad = v('stad').rsplit('/', 1)[-1]
        rang = (v('rang') or '').rsplit('#', 1)[-1].replace('Rank', '').lower() or None
        nyckel = (stad, rang, wikidata_ar(v('start')), wikidata_ar(v('slut')))
        h = next((x for x in r['huvudstader'] if (x['stad'], x['rang'], x['from'], x['to']) == nyckel), None)
        if h is None:
            h = {'stad': stad, 'rang': rang, 'from': nyckel[2], 'to': nyckel[3], 'at': [], 'name': {}}
            r['huvudstader'].append(h)
        p = punkt(v('koord'))
        if p and p not in h['at']:
            h['at'].append(p)
        for l in SPRAK:
            if v(l) and l not in h['name']:
                h['name'][l] = v(l)
    return ut


def faktaruta(wikitext):
    """{fält: värde} för faktarutans huvudstads- och årsrader, som de står (ett värde kan gå över flera rader)."""
    ut = {}
    for f in FALT:
        m = re.search(r'\n\s*\|\s*' + f + r'\s*=(.*?)(?=\n\s*\|\s*[\w ]+?\s*=|\n\s*\}\})', wikitext, re.S | re.I)
        if m and m.group(1).strip():
            ut[f] = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', m.group(1), flags=re.S).strip()
    return ut


def faktaruta_lankar(fr):
    """[(fält, titel)] för länkarna i faktarutans huvudstadsfält (#3384), skrivna som Wikipedia skriver titlar."""
    ut = []
    for f in STADSFALT:
        for lank in re.findall(r'\[\[([^\]|#]+)', fr.get(f, '')):
            t = ' '.join(lank.replace('_', ' ').split())
            if t and not re.match(r'(?i)(file|image|category|wikt|wiktionary)\s*:', t):
                t = t[0].upper() + t[1:]
                if (f, t) not in ut:
                    ut.append((f, t))
    return ut


def titel_till_qid(svar):
    """{titel: qid} ur Wikipedias API-svar (pageprops), där titeln också kan vara den normaliserade formen eller en omdirigering."""
    ut = {}
    for d in svar:
        q = d.get('query', {})
        sidor = q.get('pages', {})
        per_titel = {s.get('title'): (s.get('pageprops') or {}).get('wikibase_item')
                     for s in (sidor.values() if isinstance(sidor, dict) else sidor)}
        steg = {x['from']: x['to'] for x in q.get('normalized', []) + q.get('redirects', [])}
        for t in set(per_titel) | set(steg):
            m, sedda = t, set()
            while m in steg and m not in sedda:
                sedda.add(m)
                m = steg[m]
            if per_titel.get(m):
                ut[t] = per_titel[m]
    return ut


def stader_info(sparql):
    """{qid: {at: [[lon, lat], …], name: {språk: namn}, artikel}} ur wikidata-stader-*.json."""
    ut = {}
    for b in sparql.get('results', {}).get('bindings', []):
        v = lambda k: b.get(k, {}).get('value')
        d = ut.setdefault(v('stad').rsplit('/', 1)[-1], {'at': [], 'name': {}, 'artikel': None})
        pt = punkt(v('koord'))
        if pt and pt not in d['at']:
            d['at'].append(pt)
        for l in SPRAK:
            if v(l) and l not in d['name']:
                d['name'][l] = v(l)
        if v('artikel') and not d['artikel']:
            d['artikel'] = v('artikel')
    return ut


def kandidat_info(sparql):
    """{qid: {etikett, beskrivning, typer: [namn], start, slut}} ur kandidatfrågan (hamta_lokalt.kandidat_fraga)."""
    ut = {}
    for b in sparql.get('results', {}).get('bindings', []):
        v = lambda k: b.get(k, {}).get('value')
        q = v('item').rsplit('/', 1)[-1]
        d = ut.setdefault(q, {'etikett': None, 'beskrivning': None, 'typer': [], 'start': None, 'slut': None})
        for k, f in (('etikett', 'etikett'), ('beskrivning', 'beskrivning')):
            if v(f) and not d[k]:
                d[k] = v(f)
        typ = v('typnamn') or (v('typ') or '').rsplit('/', 1)[-1] or None
        if typ and typ not in d['typer']:
            d['typer'].append(typ)
        for k in ('start', 'slut'):
            ar = wikidata_ar(v(k))
            if ar is not None and d[k] is None:
                d[k] = ar
    return ut


def sammanstall(mapp):
    """Lista med ett objekt per rike i huvudstader.json: wikidata (som wikidata_per_rike) och wikipedia [{titel, faktaruta}]."""
    mapp = Path(mapp)
    man = json.loads((mapp / 'huvudstader.json').read_text(encoding='utf-8'))
    # Flera SPARQL-svar när omgången har fler riken än en fråga rymmer (sparqlFiler, --huvudstader kvar); äldre mappar har bara sparql
    rader = []
    for fil in man.get('sparqlFiler') or [man.get('sparql', 'wikidata-huvudstader.json')]:
        sp = mapp / fil
        if sp.exists():
            rader += json.loads(sp.read_text(encoding='utf-8')).get('results', {}).get('bindings', [])
    wd = wikidata_per_rike({'results': {'bindings': rader}})
    krader = []
    for fil in man.get('kandidatFiler', []):
        f = mapp / fil
        if f.exists():
            krader += json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', [])
    info = kandidat_info({'results': {'bindings': krader}})
    # #3384: städerna som faktarutorna länkar till (bara i mappar från --stader)
    las = lambda fil: json.loads((mapp / fil).read_text(encoding='utf-8')) if (mapp / fil).exists() else {}
    stadsid = titel_till_qid([las(f) for f in man.get('staderIdFiler', [])])
    stadsrader = [b for f in man.get('staderFiler', []) for b in las(f).get('results', {}).get('bindings', [])]
    stadsdata = stader_info({'results': {'bindings': stadsrader}})
    ut = []
    for r in man['riken']:
        wp = []
        for t, fil in zip(r['wikipedia'], r.get('wikipediaFiler', [])):
            f = mapp / fil
            if not f.exists():
                wp.append({'titel': t, 'saknas': True})
                continue
            d = json.loads(f.read_text(encoding='utf-8')).get('parse', {})
            post = {'titel': d.get('title', t), 'faktaruta': faktaruta('\n' + d.get('wikitext', {}).get('*', ''))}
            if 'staderIdFiler' in man:
                post['stader'] = []
                for f, lank in faktaruta_lankar(post['faktaruta']):
                    q = stadsid.get(lank)
                    post['stader'].append(dict({'falt': f, 'lank': lank, 'qid': q},
                                               **stadsdata.get(q, {'at': [], 'name': {}, 'artikel': None})))
            wp.append(post)
        post = {'id': r['id'], 'namn': r.get('namn'), 'from': r.get('from'), 'to': r.get('to'), 'qid': r.get('qid'),
                'wikidata': wd.get(r.get('qid'), {'artikel': None, 'huvudstader': []}), 'wikipedia': wp}
        if not r.get('qid'):
            post['kandidater'] = [dict(k, **info.get(k['qid'], {}), huvudstader=wd.get(k['qid'], {}).get('huvudstader', []))
                                  for k in r.get('kandidater', [])]
        ut.append(post)
    return ut


def sedan_per_land(sparql):
    """{land-qid: [{stad, via, fore, rang, from, to, at, name, artikel}]} ur SPARQL-svaren från --huvudstader-sedan."""
    ut = {}
    for b in sparql.get('results', {}).get('bindings', []):
        v = lambda k: b.get(k, {}).get('value')
        land, stad = v('land').rsplit('/', 1)[-1], (v('stad') or '').rsplit('/', 1)[-1]
        if not stad:
            continue
        rang = (v('rang') or '').rsplit('#', 1)[-1].replace('Rank', '').lower() or None
        fore = (v('fore') or '').rsplit('/', 1)[-1] or None
        nyckel = (stad, v('via'), fore, rang, wikidata_ar(v('start')), wikidata_ar(v('slut')))
        lista = ut.setdefault(land, [])
        h = next((x for x in lista if (x['stad'], x['via'], x['fore'], x['rang'], x['from'], x['to']) == nyckel), None)
        if h is None:
            h = {'stad': stad, 'via': nyckel[1], 'fore': fore, 'rang': rang, 'from': nyckel[4], 'to': nyckel[5], 'at': [], 'name': {},
                 'artikel': None}
            lista.append(h)
        p = punkt(v('koord'))
        if p and p not in h['at']:
            h['at'].append(p)
        if v('artikel'):
            h['artikel'] = v('artikel')
        for l in SPRAK:
            if v(l) and l not in h['name']:
                h['name'][l] = v(l)
    return ut


def ren_text(wikitext):
    """Wikitext utan referenser, mallar och länkmarkering, ungefär som läsbar text."""
    t = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>|<!--.*?-->', '', wikitext, flags=re.S)
    for _ in range(3):
        t = re.sub(r'\{\{[^{}]*\}\}', '', t)
    t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t)
    return re.sub(r"'{2,}", '', t)


def huvudstadsmeningar(wikitext, max_antal=12):
    """De meningar i artikeln som nämner capital (huvudstad) och ett årtal, i artikelns ordning, högst max_antal."""
    ut = []
    for m in re.split(r'(?<=[.!?])\s+|\n+', ren_text(wikitext)):
        m = ' '.join(m.split())
        if re.search(r'\bcapital', m, re.I) and re.search(r'\b1\d{3}\b|\b20\d{2}\b', m) and m not in ut:
            ut.append(m[:400])
            if len(ut) >= max_antal:
                break
    return ut


def sammanstall_sedan(mapp):
    """Lista med ett objekt per stat i huvudstader-sedan.json: städerna per Wikidata-id (statens eller kandidaternas), statens
    faktarutor och för varje stad meningarna om huvudstaden ur hela artikeln."""
    mapp = Path(mapp)
    man = json.loads((mapp / 'huvudstader-sedan.json').read_text(encoding='utf-8'))
    rader, krader = [], []
    for fil, lista in [(f, rader) for f in man.get('sparqlFiler', [])] + [(f, krader) for f in man.get('kandidatFiler', [])]:
        f = mapp / fil
        if f.exists():
            lista += json.loads(f.read_text(encoding='utf-8')).get('results', {}).get('bindings', [])
    per_land = sedan_per_land({'results': {'bindings': rader}})
    info = kandidat_info({'results': {'bindings': krader}})
    stader = {}
    for s in man.get('stader', []):
        f = mapp / s['fil']
        if f.exists():
            wt = json.loads(f.read_text(encoding='utf-8')).get('parse', {}).get('wikitext', {}).get('*', '')
            stader[s['stad']] = {'titel': s['titel'], 'fil': s['fil'], 'meningar': huvudstadsmeningar(wt)}
        else:
            stader[s['stad']] = {'titel': s['titel'], 'fil': None, 'meningar': []}
    ut = []
    for r in man['riken']:
        wp = []
        for t, fil in zip(r['wikipedia'], r.get('wikipediaFiler', [])):
            f = mapp / fil
            if f.exists():
                d = json.loads(f.read_text(encoding='utf-8')).get('parse', {})
                wp.append({'titel': d.get('title', t), 'faktaruta': faktaruta('\n' + d.get('wikitext', {}).get('*', ''))})
            else:
                wp.append({'titel': t, 'saknas': True})
        qids = [r['qid']] if r.get('qid') else [k['qid'] for k in r.get('kandidater', [])]
        kand = {k['qid']: k for k in r.get('kandidater', [])}
        lander = [dict({'qid': q}, **{k: v for k, v in kand.get(q, {}).items() if k != 'qid'}, **info.get(q, {}),
                       stader=[dict(h, stadsartikel=stader.get(h['stad'])) for h in per_land.get(q, [])]) for q in qids]
        ut.append({'id': r['id'], 'namn': r.get('namn'), 'from': r.get('from'), 'to': r.get('to'), 'qid': r.get('qid'),
                   'lander': lander, 'wikipedia': wp})
    return ut


def text_sedan(riken):
    rader = []
    for r in riken:
        rader.append(f'== {r["id"]} ({r["namn"]}), {r["from"]}–{r["to"]}, Wikidata {r["qid"] or "saknas (kandidater nedan)"}')
        for l in r['lander']:
            rader.append(f'  {l["qid"]}: {l.get("etikett")}; typ {", ".join(l.get("typer") or []) or "?"}; '
                         f'{l.get("start") if l.get("start") is not None else "…"}–{l.get("slut") if l.get("slut") is not None else "…"}')
            if not l['stader']:
                rader.append('    ingen huvudstad i Wikidata')
            for h in l['stader']:
                ar = f'{h["from"] if h["from"] is not None else "…"}–{h["to"] if h["to"] is not None else "…"}'
                rader.append(f'    {h["via"]}{" via " + h["fore"] if h["fore"] else ""}: {h["stad"]} {h["name"].get("en") or h["name"].get("sv")} '
                             f'{ar} (rang {h["rang"]}) at {h["at"] or "saknas"}')
                sa = h.get('stadsartikel') or {}
                for m in sa.get('meningar', []):
                    rader.append(f'      » {m}')
                if sa and not sa.get('fil'):
                    rader.append(f'      artikeln {sa["titel"]} är inte hämtad')
        for w in r['wikipedia']:
            if w.get('saknas'):
                rader.append(f'  Wikipedia {w["titel"]}: inte hämtad')
            elif w['faktaruta']:
                rader.append(f'  Wikipedia {w["titel"]}: ' + '; '.join(f'{k} = {" ".join(v.split())[:200]}' for k, v in w['faktaruta'].items()))
    return '\n'.join(rader)


def huvudstad_rader(hs, prefix):
    if not hs:
        return [f'{prefix}: ingen huvudstad (P36)']
    rader = []
    for h in hs:
        ar = f'{h["from"] if h["from"] is not None else "…"}–{h["to"] if h["to"] is not None else "…"}'
        namn = ', '.join(f'{l}: {h["name"][l]}' for l in SPRAK if l in h['name'])
        rader.append(f'{prefix}: {h["stad"]} {ar} (rang {h["rang"]}) at {h["at"] or "saknas"} | {namn}')
    return rader


def text(riken):
    rader = []
    for r in riken:
        rader.append(f'== {r["id"]} ({r["namn"]}), {r["from"]}–{r["to"]}, Wikidata {r["qid"] or "saknas"}')
        if r['qid'] or not r.get('kandidater'):
            rader += huvudstad_rader(r['wikidata']['huvudstader'], '  Wikidata')
        for k in r.get('kandidater', []):
            ar = f'{k.get("start") if k.get("start") is not None else "…"}–{k.get("slut") if k.get("slut") is not None else "…"}'
            rader.append(f'  Kandidat {k["qid"]} ({k["kalla"]} "{k["titel"]}" → {k["artikel"]}): {k.get("etikett")}, '
                         f'{k.get("beskrivning")}; typ {", ".join(k.get("typer") or []) or "saknas"}; {ar}')
            rader += huvudstad_rader(k['huvudstader'], '    Wikidata')
        for w in r['wikipedia']:
            if w.get('saknas'):
                rader.append(f'  Wikipedia {w["titel"]}: inte hämtad')
                continue
            fr = w['faktaruta']
            rader.append(f'  Wikipedia {w["titel"]}: ' + ('; '.join(f'{k} = {" ".join(v.split())[:300]}' for k, v in fr.items()) or 'ingen huvudstad i faktarutan'))
            for st in w.get('stader', []):
                namn = ', '.join(f'{l}: {st["name"][l]}' for l in SPRAK if l in st['name'])
                rader.append(f'    Länk {st["falt"]} [[{st["lank"]}]] → {st["qid"] or "inget Wikidata-id"} '
                             f'at {st["at"] or "saknas"} | {namn}')
    return '\n'.join(rader)


def main(argv=None):
    ap = argparse.ArgumentParser(description='Sammanställer källorna för huvudstäder som hämtats med hamta_lokalt.py --huvudstader.')
    ap.add_argument('mapp', help='inkommande/<namn>')
    ap.add_argument('--json', action='store_true', help='skriv JSON i stället för text')
    a = ap.parse_args(argv)
    if (Path(a.mapp) / 'huvudstader-sedan.json').exists():
        riken = sammanstall_sedan(a.mapp)
        print(json.dumps(riken, ensure_ascii=False, indent=1) if a.json else text_sedan(riken))
        return 0
    if not (Path(a.mapp) / 'huvudstader.json').exists():
        ap.error(f'{a.mapp}/huvudstader.json saknas: är det en mapp från hamta_lokalt.py --huvudstader eller --huvudstader-sedan?')
    riken = sammanstall(a.mapp)
    print(json.dumps(riken, ensure_ascii=False, indent=1) if a.json else text(riken))
    return 0


if __name__ == '__main__':
    sys.exit(main())
