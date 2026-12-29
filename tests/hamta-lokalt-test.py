#!/usr/bin/env python3
"""Prov för tools/hamta_lokalt.py och --lokal-mapp i tools/bild_hamta.py. Inget nätverk används: transporten är falsk
och sömnen är falsk, så 429, Retry-After, omförsök och stopp går att prova utan väntetid. git-delen provas i en tillfällig kopia."""
import contextlib
import importlib.util
import io
import json
import re
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def ladda(namn, fil):
    spec = importlib.util.spec_from_file_location(namn, ROOT / 'tools' / fil)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


hl = ladda('hamta_lokalt', 'hamta_lokalt.py')

JPEG = b'\xff\xd8\xff\xe0' + b'0' * 200
PNG = b'\x89PNG\r\n\x1a\n' + b'0' * 100
SVG = b'<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>\n'
HTML = b'<!DOCTYPE html><html><body>Too many requests</body></html>'


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


class Falsk:
    """Transport: svar per adress (lista som förbrukas, den sista upprepas) eller en funktion."""

    def __init__(self, svar):
        self.svar, self.anrop = svar, []

    def __call__(self, url, headers, timeout, max_bytes):
        self.anrop.append((url, headers))
        s = self.svar.get(url)
        if s is None:
            return 404, {}, b''
        if isinstance(s, list):
            x = s.pop(0) if len(s) > 1 else s[0]
        else:
            x = s
        if isinstance(x, Exception):
            raise x
        return x


def hamtare(svar, **kw):
    sov = []
    t = Falsk(svar)
    return hl.Hamtare(transport=t, sleep=sov.append, logg=lambda *_: None, **kw), t, sov


def post(ref, id=None, passa=False, filnamn=None):
    return {'ref': ref, 'id': id, 'passa': passa, 'filnamn': filnamn}


def main():
    # --- referenser och filnamn
    check(hl.commons_titel('File:Skåne_vapen.svg') == 'File:Skåne vapen.svg', 'understreck blir mellanslag')
    check(hl.commons_titel('https://commons.wikimedia.org/wiki/File:Sk%C3%A5ne_vapen.svg#x') == 'File:Skåne vapen.svg', 'filsidans adress')
    check(hl.commons_titel('https://example.org/x.jpg') is None, 'annan adress är inte Commons')
    check(hl.filepath_url('File:Skåne vapen.svg') == 'https://commons.wikimedia.org/wiki/Special:FilePath/Sk%C3%A5ne_vapen.svg', 'FilePath-adress')
    check(hl.filepath_url('File:A b.jpg', 960).endswith('/A_b.jpg?width=960'), 'bredd i adressen')
    check('/' not in hl.sakert_filnamn('a/b\\c:d*e?') and hl.sakert_filnamn('Bohuslän vapen') == 'Bohuslän_vapen', 'säkert filnamn')
    # --- filtyp efter innehållet, inte efter vad servern säger
    check([hl.filtyp(x) for x in (JPEG, PNG, SVG, HTML, b'', b'GIF89a..', b'%PDF-1.4')] == ['jpg', 'png', 'svg', None, None, 'gif', 'pdf'], 'filtyp')
    check(hl.filtyp(b'\xef\xbb\xbf<svg xmlns="x"></svg>') == 'svg', 'SVG med BOM')
    check([hl.filtyp(x) for x in (b'OggS\x00\x02' + b'0' * 20, b'RIFF\x00\x00\x00\x00WAVEfmt ', b'fLaC\x00\x00', b'ID3\x04\x00', b'\xff\xfb\x90\x00', b'<html>')] == ['ogg', 'wav', 'flac', 'mp3', 'mp3', None], 'ljudfiler (#2628)')
    check(hl.filtyp(b'PK\x03\x04' + b'0' * 50) == 'zip' and hl.filtyp(b'PK') is None, 'zip (#3735), men inte en avskuren rad')

    with tempfile.TemporaryDirectory() as tmp:
        mapp = Path(tmp) / 'inkommande' / 'prov'
        u960 = hl.filepath_url('File:Exempel a.jpg', 960)
        uorig = hl.filepath_url('File:Exempel a.jpg')
        h, t, sov = hamtare({u960: [(200, {}, PNG)], hl.filepath_url('File:Vapen b.svg'): (200, {}, SVG),
                             'https://example.org/data/x.png': (200, {}, PNG)})
        poster = [post('File:Exempel a.jpg', 'handelse-a', passa=True), post('File:Vapen b.svg', None),
                  post('https://example.org/data/x.png', None, filnamn='eget namn.png')]
        # Vapen b kräver original: kör två omgångar med olika inställningar
        idx = hl.kor(poster[:1] + poster[2:], mapp, h, original=False, bredd=960, paus=0, sleep=sov.append, logg=lambda *_: None)
        f = {x['ref']: x for x in idx['filer']}
        check(all(x['status'] == 'ok' for x in idx['filer']), f'allt ska bli klart: {idx}')
        check(f['File:Exempel a.jpg']['fil'] == 'handelse-a__Exempel_a.png' and f['File:Exempel a.jpg']['hamtad_som'] == '960 px',
              'filnamnet följer id och riktig filtyp (PNG även om namnet säger jpg)')
        check(f['File:Exempel a.jpg'].get('passa') is True, 'passa-in följer med i registret')
        check((mapp / 'eget_namn.png').exists(), 'URL-lista: eget filnamn')
        check(json.loads((mapp / 'index.json').read_text(encoding='utf-8'))['schema'] == hl.SCHEMA, 'index.json skrivs')
        check(f['File:Exempel a.jpg']['sha256'] and f['File:Exempel a.jpg']['bytes'] == len(PNG), 'sha256 och storlek')
        check('github.com/DasKrokodil/historia-globen' in hl.USER_AGENT and '@' not in hl.USER_AGENT, 'User-Agent utan personuppgifter')
        check(all(hh['User-Agent'] == hl.USER_AGENT for _, hh in t.anrop), 'User-Agent skickas')
        # ny körning: redan hämtade hoppas över, inga nya anrop
        antal = len(t.anrop)
        hl.kor(poster[:1] + poster[2:], mapp, h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(len(t.anrop) == antal, 'redan hämtade filer ska hoppas över')
        # SVG: originalet hämtas och behåller SVG
        idx = hl.kor([poster[1]], mapp, h, original=True, bredd=0, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(any(x['fil'] == 'Vapen_b.svg' for x in idx['filer'] if x.get('status') == 'ok'), 'SVG sparas som .svg')

    # --- 429 med Retry-After: väntar och lyckas; Retry-After över taket ger "ej hämtad"
    with tempfile.TemporaryDirectory() as tmp:
        u = hl.filepath_url('File:A.jpg', 960)
        h, t, sov = hamtare({u: [(429, {'retry-after': '7'}, b''), (200, {}, JPEG)]})
        idx = hl.kor([post('File:A.jpg', 'a')], Path(tmp) / 'm', h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(idx['filer'][0]['status'] == 'ok' and sov == [7], f'Retry-After ska respekteras: {idx} {sov}')
        h, t, sov = hamtare({hl.filepath_url('File:B.jpg', 960): (429, {'retry-after': '9999'}, b''),
                             hl.filepath_url('File:B.jpg'): (429, {'retry-after': '9999'}, b'')})
        idx = hl.kor([post('File:B.jpg', 'b')], Path(tmp) / 'm2', h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(idx['filer'][0]['status'] == 'ej hämtad' and not sov, 'för lång Retry-After väntas inte ut')

    # --- 960 px nekas, originalet hämtas som reserv
    with tempfile.TemporaryDirectory() as tmp:
        h, t, sov = hamtare({hl.filepath_url('File:C.jpg', 960): (404, {}, b''), hl.filepath_url('File:C.jpg'): (200, {}, JPEG)})
        idx = hl.kor([post('File:C.jpg', 'c')], Path(tmp) / 'm', h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(idx['filer'][0]['status'] == 'ok' and idx['filer'][0]['hamtad_som'] == 'original', 'originalet som reserv')

    # --- ett HTML-svar (felsida) sparas aldrig som bild
    with tempfile.TemporaryDirectory() as tmp:
        h, t, sov = hamtare({hl.filepath_url('File:D.jpg', 960): (200, {}, HTML), hl.filepath_url('File:D.jpg'): (200, {}, HTML)})
        idx = hl.kor([post('File:D.jpg', 'd')], Path(tmp) / 'm', h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(idx['filer'][0]['status'] == 'ej hämtad' and not list((Path(tmp) / 'm').glob('*.jpg')) and not list((Path(tmp) / 'm').glob('d__*')),
              'felsida ska inte sparas som bild')

    # --- stopp: tre nekade anrop i rad avbryter, resten markeras, och en ny körning fortsätter
    with tempfile.TemporaryDirectory() as tmp:
        svar = {}
        for n in 'EFGH':
            svar[hl.filepath_url(f'File:{n}.jpg', 960)] = (429, {'retry-after': '1'}, b'')
            svar[hl.filepath_url(f'File:{n}.jpg')] = (429, {'retry-after': '1'}, b'')
        h, t, sov = hamtare(svar)
        poster = [post(f'File:{n}.jpg', n.lower()) for n in 'EFGH']
        mapp = Path(tmp) / 'm'
        idx = hl.kor(poster, mapp, h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check(idx['stoppad'] and all(x['status'] == 'ej hämtad' for x in idx['filer']), 'stopp efter flera 429 i rad')
        check(len(t.anrop) < 4 * 2 * 3, f'ska sluta fråga efter stoppet, gjorde {len(t.anrop)} anrop')
        ej = hl.skriv_ej_hamtade(mapp, poster, idx)
        check(ej and ej.read_text(encoding='utf-8').count('\n') == 5, 'ej-hamtade.txt har kommentar + 4 rader')
        # ej-hamtade.txt går att läsa som --lista
        check([p['ref'] for p in hl.las_lista(ej)] == [f'File:{n}.jpg' for n in 'EFGH'], 'ej-hamtade.txt är en giltig --lista')
        # nu fungerar nätet: samma kommando fortsätter
        h2, t2, sov2 = hamtare({hl.filepath_url(f'File:{n}.jpg', 960): (200, {}, JPEG) for n in 'EFGH'})
        idx = hl.kor(poster, mapp, h2, paus=0, sleep=sov2.append, logg=lambda *_: None)
        check(all(x['status'] == 'ok' for x in idx['filer']) and not idx['stoppad'], 'en ny körning tar de som saknas')
        check(hl.skriv_ej_hamtade(mapp, poster, idx) is None and not (mapp / 'ej-hamtade.txt').exists(), 'gammal ej-hamtade.txt tas bort')

    # --- okända referenser och LoC
    with tempfile.TemporaryDirectory() as tmp:
        h, t, sov = hamtare({})
        idx = hl.kor([post('skräp'), post('https://www.loc.gov/item/2004668148/')], Path(tmp) / 'm', h, paus=0, sleep=sov.append, logg=lambda *_: None)
        check([x['status'] for x in idx['filer']] == ['ej hämtad', 'ej hämtad'] and not t.anrop, 'okänd referens och LoC ger "ej hämtad" utan anrop')

    # --- listor
    with tempfile.TemporaryDirectory() as tmp:
        lf = Path(tmp) / 'l.txt'
        lf.write_text('# kommentar\nFile:X.jpg\tid-x\nFile:Y.jpg\tid-y\tpassa-in\n\nFile:Z.jpg\n', encoding='utf-8')
        ps = hl.las_lista(lf)
        check([(p['ref'], p['id'], p['passa']) for p in ps] == [('File:X.jpg', 'id-x', False), ('File:Y.jpg', 'id-y', True), ('File:Z.jpg', None, False)], 'las_lista')

    # --- bildbacklogg: ej-hamtade och godkända lista-rader, men inte händelser som redan har en bild
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'utkast' / 'bildbatch').mkdir(parents=True)
        (rot / 'images' / 'events').mkdir(parents=True)
        (rot / 'images' / 'events' / 'klar.webp').write_bytes(b'x')
        (rot / 'data' / 'utkast' / 'bildbatch' / 'a-ej-hamtade.txt').write_text('File:A.jpg\tsaknas\nFile:K.jpg\tklar\n', encoding='utf-8')
        (rot / 'data' / 'utkast' / 'bildbatch' / 'b-lista.txt').write_text('# bortkommenterad\n# File:N.jpg\tnej\nFile:A.jpg\tsaknas\nFile:B.jpg\tsaknas-ocksa\tpassa-in\n', encoding='utf-8')
        bb = hl.bildbacklogg(rot)
        check([(p['ref'], p['id'], p['passa']) for p in bb] == [('File:A.jpg', 'saknas', False), ('File:B.jpg', 'saknas-ocksa', True)],
              f'bildbacklogg: {bb}')

    # --- bildkandidater: bara händelser utan bild, trolig före flagga, aldrig avvisad, bred före smal, en fil en gång, region och hopp över
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'utkast' / 'bildkandidater').mkdir(parents=True)
        (rot / 'images' / 'events').mkdir(parents=True)
        (rot / 'images' / 'events' / 'har-bild.webp').write_bytes(b'x')

        def kand(fil, status, smal=False):
            return {'fil': fil, 'licensstatus': status, 'smal': smal}
        (rot / 'data' / 'utkast' / 'bildkandidater' / 'a.json').write_text(json.dumps({'handelser': [
            {'id': 'har-bild', 'varldsdel': 'Afrika', 'kandidater': [kand('File:X.jpg', 'trolig')]},
            {'id': 'h1', 'varldsdel': 'Afrika', 'kandidater': [kand('File:Avvisad.jpg', 'avvisad'), kand('File:Flagga.jpg', 'flagga'),
                                                               kand('File:Smal.jpg', 'trolig', True), kand('File:Bred.jpg', 'trolig'), kand('File:Tredje.jpg', 'trolig')]},
            {'id': 'h2', 'varldsdel': 'Asien', 'kandidater': [kand('File:Bred.jpg', 'trolig'), kand('File:Asien.jpg', 'trolig')]},
            {'id': 'h3', 'varldsdel': 'Asien', 'kandidater': [kand('File:Bara avvisad.jpg', 'avvisad')]}]}), encoding='utf-8')
        alla = hl.bildkandidater(rot)
        check([(p['ref'], p['id']) for p in alla] == [('File:Bred.jpg', 'h1'), ('File:Tredje.jpg', 'h1'), ('File:Asien.jpg', 'h2')],
              f'bildkandidater: {[(p["ref"], p["id"]) for p in alla]}')
        check([p['ref'] for p in hl.bildkandidater(rot, region='asien')] == ['File:Bred.jpg', 'File:Asien.jpg'], 'region utan hänsyn till versaler')
        check([p['ref'] for p in hl.bildkandidater(rot, per_handelse=1)] == ['File:Bred.jpg', 'File:Asien.jpg'], '--per-handelse 1')
        check([p['ref'] for p in hl.bildkandidater(rot, hoppa_over={'File:Bred.jpg'})] == ['File:Tredje.jpg', 'File:Smal.jpg', 'File:Asien.jpg'],
              'redan hämtade filer hoppas över och nästa kandidat tar platsen')
        # redan_hamtade läser index.json i syskonmappar
        (rot / 'inkommande' / 'a').mkdir(parents=True)
        (rot / 'inkommande' / 'a' / 'f.jpg').write_bytes(JPEG)
        (rot / 'inkommande' / 'a' / 'index.json').write_text(json.dumps({'filer': [
            {'ref': 'File:Bred.jpg', 'status': 'ok', 'fil': 'f.jpg'}, {'ref': 'File:Borta.jpg', 'status': 'ok', 'fil': 'saknas.jpg'},
            {'ref': 'File:Ej.jpg', 'status': 'ej hämtad'}]}), encoding='utf-8')
        check(hl.redan_hamtade(rot / 'inkommande') == {'File:Bred.jpg'}, 'redan_hamtade tar bara ok-filer som finns på disk')

    # --- git: egen gren, bara mappen, tillbaka till ursprunglig gren, aldrig main
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        def g(*a, cwd):
            return subprocess.run(['git'] + list(a), cwd=str(cwd), check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True).stdout.strip()
        bare, klon = tmp / 'origin.git', tmp / 'klon'
        subprocess.run(['git', 'init', '-q', '--bare', str(bare)], check=True)
        subprocess.run(['git', 'init', '-q', '-b', 'main', str(klon)], check=True)
        g('config', 'user.email', 'prov@example.org', cwd=klon)
        g('config', 'user.name', 'Prov', cwd=klon)
        g('remote', 'add', 'origin', str(bare), cwd=klon)
        (klon / 'README').write_text('x', encoding='utf-8')
        g('add', 'README', cwd=klon)
        g('commit', '-qm', 'start', cwd=klon)
        (klon / 'annat.txt').write_text('stage:ad men inte vår', encoding='utf-8')
        g('add', 'annat.txt', cwd=klon)
        m = klon / 'inkommande' / 'vapen'
        m.mkdir(parents=True)
        (m / 'a.svg').write_bytes(SVG)
        (m / 'index.json').write_text('{}', encoding='utf-8')
        gren = hl.push(m, 'vapen', logg=lambda *_: None)
        check(gren == 'inkommande/vapen', f'grennamn {gren}')
        check(g('rev-parse', '--abbrev-ref', 'HEAD', cwd=klon) == 'main', 'ska hamna på ursprunglig gren igen')
        check('inkommande/vapen/a.svg' in g('ls-tree', '-r', '--name-only', gren, cwd=klon), 'filen ligger på grenen')
        check('annat.txt' not in g('ls-tree', '-r', '--name-only', gren, cwd=klon), 'bara mappen committas, inget annat som råkar vara stage:at')
        check(g('rev-parse', '--verify', 'inkommande/vapen', cwd=bare) == g('rev-parse', gren, cwd=klon), 'grenen är pushad')
        check(subprocess.run(['git', 'rev-parse', '--verify', 'main'], cwd=str(bare), stdout=subprocess.PIPE, stderr=subprocess.PIPE).returncode != 0,
              'main ska aldrig pushas')
        # saknad git-identitet: begripligt fel, ingen kvarlämnad gren, indexet rent, du är kvar på din gren
        import os
        klon2 = tmp / 'klon2'
        subprocess.run(['git', 'init', '-q', '-b', 'main', str(klon2)], check=True)
        g('remote', 'add', 'origin', str(bare), cwd=klon2)
        env = dict(os.environ)
        try:
            for k, v in (('GIT_CONFIG_GLOBAL', os.devnull), ('GIT_CONFIG_SYSTEM', os.devnull), ('GIT_CONFIG_NOSYSTEM', '1')):
                os.environ[k] = v
            for k in ('GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL', 'EMAIL'):
                os.environ.pop(k, None)
            m2 = klon2 / 'inkommande' / 'x'
            m2.mkdir(parents=True)
            (m2 / 'a.svg').write_bytes(SVG)
            try:
                hl.push(m2, 'x', logg=lambda *_: None)
                check(False, 'push utan git-identitet ska ge fel')
            except RuntimeError as e:
                check('user.email' in str(e) and 'user.name' in str(e), f'felet ska säga vilka kommandon som behövs: {e}')
            check(g('branch', '--list', 'inkommande/*', cwd=klon2) == '', 'ingen gren ska lämnas kvar')
            check(g('status', '--porcelain', '--untracked-files=no', cwd=klon2) == '', 'indexet ska vara rent')
        finally:
            os.environ.clear()
            os.environ.update(env)
        # utan git-kopia: begriplig felkod
        try:
            hl.push(tmp / 'inte-git', 'x', logg=lambda *_: None)
            check(False, 'push utanför en git-kopia ska ge fel')
        except RuntimeError as e:
            check('git-kopia' in str(e) or 'repot' in str(e), 'felmeddelande')

    # --- bild_hamta.py --lokal-mapp läser index.json
    bh = ladda('bild_hamta', 'bild_hamta.py')
    with tempfile.TemporaryDirectory() as tmp:
        mapp = Path(tmp)
        (mapp / 'a.jpg').write_bytes(JPEG)
        (mapp / 'index.json').write_text(json.dumps({'schema': hl.SCHEMA, 'filer': [
            {'ref': 'File:A.jpg', 'status': 'ok', 'fil': 'a.jpg'}, {'ref': 'File:B.jpg', 'status': 'ej hämtad'},
            {'ref': 'File:C.jpg', 'status': 'ok', 'fil': 'saknas.jpg'}]}), encoding='utf-8')
        lok = bh.las_lokal_mapp(mapp)
        check(list(lok) == ['File:A.jpg'] and lok['File:A.jpg'].read_bytes() == JPEG, 'las_lokal_mapp tar bara filer som finns och är ok')
    huvudstader()
    huvudstader_sedan()
    huvudstader_stader()
    teman()
    lander()
    regionkort()
    jordens_historia()
    jordens_arter()
    bildsok()
    figurbilder()
    artikelbilder()
    licenskontroll()
    artbilder()
    print('hamta-lokalt-test: ok')


def figurbilder():
    """--figurbilder (#5334): händelser med figur utan riktig bild, och filer som redan ligger på grenarna inkommande/*."""
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'handelser').mkdir(parents=True)
        h = lambda i, s, **x: {'id': i, 'start': s, 'end': s, 'review': 'source-checked', **x}
        (rot / 'data' / 'handelser' / 'x.json').write_text(json.dumps({'events': [
            h('a', 10, figure='piano'), h('b', 20, figure='telescope', image={'file': 'images/events/b.webp', 'kind': 'historisk'}),
            h('c', 30, figure='ship', image={'placeholder': True}), h('d', 40), h('e', 50, figure='x', review='draft'),
            h('f', 5, figure='dome')]}), encoding='utf-8')
        check(hl.figurhandelser(rot) == ['f', 'a', 'c'], f'figurbilder: bara figur utan riktig bild, ej draft, i tidsordning: {hl.figurhandelser(rot)}')

    # personbilder (#5361): synliga personer utan riktig bild, i tidsordning
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'handelser').mkdir(parents=True)
        h = lambda i, s, **x: {'id': i, 'start': s, 'end': s, 'review': 'source-checked', **x}
        (rot / 'data' / 'handelser' / 'x.json').write_text(json.dumps({'events': [
            h('p1', 10, kind='person'), h('p2', 20, kind='person', image={'file': 'images/events/p2.webp', 'kind': 'historisk'}),
            h('p3', 30, kind='person', image={'placeholder': True}), h('p4', 40, kind='person', review='draft'),
            h('e1', 5, figure='dome'), h('p0', 1, kind='person')]}), encoding='utf-8')
        check(hl.personhandelser(rot) == ['p0', 'p1', 'p3'], f'personbilder: bara personer utan riktig bild, ej draft: {hl.personhandelser(rot)}')

    # grenarna: en "origin" med inkommande/prov-1 som har en hämtad och en stoppad fil
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        env = ['-c', 'user.name=t', '-c', 'user.email=t@example.com']
        sh = lambda *a, cwd: subprocess.run(['git', *env, *a], cwd=str(cwd), check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        ursprung, kopia = tmp / 'origin.git', tmp / 'kopia'
        sh('init', '--bare', '-q', str(ursprung), cwd=tmp)
        sh('clone', '-q', str(ursprung), str(kopia), cwd=tmp)
        sh('checkout', '-q', '-b', 'inkommande/prov-1', cwd=kopia)
        (kopia / 'inkommande' / 'prov-1').mkdir(parents=True)
        (kopia / 'inkommande' / 'prov-1' / 'index.json').write_text(json.dumps({'filer': [
            {'ref': 'File:Hamtad.jpg', 'status': 'ok', 'fil': 'h.jpg'}, {'ref': 'File:Stoppad.jpg', 'status': 'stoppad'}]}), encoding='utf-8')
        sh('add', '.', cwd=kopia)
        sh('commit', '-q', '-m', 'prov', cwd=kopia)
        sh('push', '-q', 'origin', 'inkommande/prov-1', cwd=kopia)
        check(hl.refs_pa_grenar(kopia, logg=lambda *_: None) == {'File:Hamtad.jpg'}, 'figurbilder: bara ok-filer på grenarna hoppas över')
        varningar = []
        check(hl.refs_pa_grenar(tmp, logg=varningar.append) == set() and varningar, 'figurbilder: utan git-kopia ger tom mängd och en varning')


def artbilder():
    """--artbilder: sökningen per art (inspelade Commons-svar), kandidaterna att hämta och manifestet med licens och upphovsperson."""
    import urllib.parse
    fix = ROOT / 'tests' / 'fixtures' / 'bildkandidater'
    anrop = []

    def opener(url):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
        anrop.append(q['gsrsearch'][0])
        return json.loads((fix / 'commons-search.json').read_text(encoding='utf-8'))

    bk = hl.bildkandidater_modul()
    klient = bk.Klient(opener=opener, sleep=lambda s: None, log=lambda m: None)
    sok = (('art-a', ('text ett', 'text två')), ('art-b', ('text tre',)))
    ut = hl.artbilder_sok(klient, logg=lambda *_: None, sok=sok)
    check(list(ut) == ['art-a', 'art-b'] and len(anrop) == 3 and all(q.endswith('filetype:bitmap') for q in anrop),
          f'artbilder: en sökning per söktext på Commons: {anrop}')
    a = ut['art-a']['kandidater']
    check(a and len({k['fil'] for k in a}) == len(a), 'artbilder: dubbletter mellan söktexterna tas bort')
    check(all('licensklass' in k and 'upphovsperson' in k and k['kalla'] == 'artbilder' for k in a), 'artbilder: licens och upphovsperson följer med')
    with tempfile.TemporaryDirectory() as tmp:
        (Path(tmp) / 'a').mkdir()
        (Path(tmp) / 'a' / 'x.jpg').write_bytes(b'x')
        (Path(tmp) / 'a' / 'index.json').write_text(json.dumps({'filer': [{'ref': 'File:A.jpg', 'status': 'ok', 'fil': 'x.jpg'}]}), encoding='utf-8')
        hop = hl.artbilder_hoppa_over(tmp, 'ny', grenrefs={'File:B.jpg'})
        check(hop == {'File:A.jpg', 'File:B.jpg'}, f'artbilder: hoppa över mappar och grenar som en mängd (dict | set kraschade): {hop}')
    poster = hl.artbilder_poster(ut, per_art=1)
    check(len(poster) == len({p['id'] for p in poster}) and all(p['id'] in ('art-a', 'art-b') for p in poster), f'artbilder: högst en per art: {poster}')
    check(all(p['ref'] in {k['fil'] for d in ut.values() for k in d['kandidater'] if k['licensstatus'] != 'avvisad'} for p in poster),
          'artbilder: aldrig en avvisad licens')
    kvar = hl.artbilder_poster(ut, per_art=1, hoppa_over={p['ref'] for p in poster})
    check(not ({p['ref'] for p in poster} & {p['ref'] for p in kvar}), 'artbilder: hoppa_over tar bort det som redan hämtats')
    with tempfile.TemporaryDirectory() as tmp:
        index = {'filer': [{'ref': poster[0]['ref'], 'status': 'ok', 'fil': 'x.jpg'}]} if poster else {}
        m = hl.skriv_artbilder_manifest(tmp, ut, index, idag='2026-12-18')
        lagrad = json.loads((Path(tmp) / hl.ARTBILDER_MANIFEST).read_text(encoding='utf-8'))
        check(lagrad == m and m['schema'] == 'historia-globen/artbilder-inkommande@1' and [x['id'] for x in m['arter']] == ['art-a', 'art-b'],
              'artbilder: manifestet skrivs')
        check(any(c.get('hamtad_fil') == 'x.jpg' for x in m['arter'] for c in x['kandidater']) or not poster, 'artbilder: hämtad fil i manifestet')
        check('skulpt' in m['anmarkning'], 'artbilder: manifestet påminner om skulptörens rätt')


def teman():
    """--teman: de godkända urvalen läses ur markdown, Wikidata frågas i bitar och andra varvet tar artiklar och bilder."""
    # de riktiga urvalsfilerna finns och ger poster
    alla = hl.las_teman()
    check(len(alla) == len(hl.TEMAN) and all(t['qids'] or t['titlar'] for t in alla), 'teman: alla godkända urval ger poster')
    check(next(t for t in alla if t['issue'] == 2643)['qids'][:2] == ['Q302', 'Q692'], 'teman: personurvalet i tabellens ordning')
    omg2 = hl.las_teman(['2'])
    check([t['issue'] for t in omg2] == [2641, 2658, 2659, 2660], f'teman: omgång 2 är de fyra nya urvalen: {[t["issue"] for t in omg2]}')
    check(len(hl.las_teman(['1'])) == len(hl.TEMAN) - 4, 'teman: omgång 1 är de sju första')
    try:
        hl.las_teman(['9'])
        check(False, 'teman: okänd omgång ger fel')
    except ValueError:
        pass
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'docs').mkdir()
        (rot / 'docs' / 'issue-9001.md').write_text(
            'Reserv: Fort (Q999) står i löptext och tas inte med.\n'
            '| # | Namn | Wikidata |\n|---|---|---|\n'
            '| 1 | Pyramid | Q1 | x |\n'
            '| 2 | Två id | Q2 / staden Q3 | se [A b](https://en.wikipedia.org/wiki/A_b) |\n'
            '| Struken | Levande | Q4 | |\n'
            '| K1 | Tal | [C%27d](https://en.wikipedia.org/wiki/C%27d), [A b](https://en.wikipedia.org/wiki/A_b#x) |\n', encoding='utf-8')
        teman = hl.las_teman([rot / 'docs' / 'issue-9001.md'], rot)
        check(teman == [{'issue': 9001, 'fil': 'docs/issue-9001.md', 'qids': ['Q1', 'Q2', 'Q3'], 'titlar': ['A b', "C'd"]}],
              f'teman: numrerade rader, alla id i tredje kolumnen, titlar utan dubbletter: {teman}')
        bitar = hl.tema_bitar(teman)
        check(bitar == [('wikidata-teman-1', ['Q1', 'Q2', 'Q3', 'A b', "C'd"])], 'teman: en bit')
        fraga = hl.tema_sparql_fraga(bitar[0][1])
        check('wd:Q1 wd:Q2 wd:Q3' in fraga and '<https://en.wikipedia.org/wiki/C%27d>' in fraga and 'wd:P18' in fraga, 'teman: frågan')
        stor = [{'issue': 1, 'fil': 'x', 'qids': [f'Q{i}' for i in range(hl.SPARQL_BIT + 1)], 'titlar': []}]
        check([len(b) for _, b in hl.tema_bitar(stor)] == [hl.SPARQL_BIT, 1], 'teman: bitar om SPARQL_BIT')
        poster = hl.tema_poster(teman)
        check([p['filnamn'] for p in poster] == ['wikidata-teman-1', hl.wikipedia_filnamn('A b'), hl.wikipedia_filnamn("C'd")], 'teman: första varvet')

        def b(q, eg, v, post=None, rang='NormalRank'):
            d = {'q': {'value': 'http://www.wikidata.org/entity/' + q}, 'post': {'value': post or 'http://www.wikidata.org/entity/' + q},
                 'egenskap': {'value': eg}, 'varde': {'value': v}}
            if eg == 'P18':
                d['rang'] = {'value': 'http://wikiba.se/ontology#' + rang}
            return d
        fp = 'http://commons.wikimedia.org/wiki/Special:FilePath/'
        wp = 'https://en.wikipedia.org/wiki/A_b'
        mapp = rot / 'ut'
        mapp.mkdir()
        (mapp / 'wikidata-teman-1.json').write_text(json.dumps({'results': {'bindings': [
            b('Q1', 'enwiki', 'https://en.wikipedia.org/wiki/Great_Pyramid'), b('Q1', 'P18', fp + 'Py%20a.jpg'),
            b('Q1', 'P18', fp + 'Py%20b.jpg', rang='PreferredRank'), b('Q1', 'P18', fp + 'Py%20c.jpg'),
            b('Q1', 'P18', fp + 'Gammal.jpg', rang='DeprecatedRank'), b('Q2', 'P571', '1000-01-01T00:00:00Z'),
            b('Q9', 'enwiki', wp, post=wp), b('Q9', 'P18', fp + 'Ab.png', post=wp),
        ]}}), encoding='utf-8')
        nya = hl.tema_andra_varvet(mapp, teman)
        check([(p['ref'], p['id']) for p in nya] == [(hl.wikipedia_url('Great Pyramid'), 'Q1'), ('File:Py b.jpg', 'Q1'), ('File:Py a.jpg', 'Q1'),
                                                    ('File:Ab.png', 'Q9')],
              f'teman: artikeln och högst {hl.TEMA_BILDER} bilder, föredragen rang först, aldrig avrådd, ingen artikel två gånger: {nya}')
        hl.skriv_tema_manifest(mapp, teman, {'filer': [{'ref': 'File:Py b.jpg', 'status': 'ok', 'fil': 'Q1__Py_b.jpg'}]}, idag='2026-12-10')
        m = json.loads((mapp / hl.TEMA_MANIFEST).read_text(encoding='utf-8'))
        p = {x['post']: x for x in m['teman'][0]['poster']}
        check(p['Q1']['wikipediaFil'] == hl.wikipedia_filnamn('Great Pyramid') + '.json'
              and p['Q1']['bilder'][0] == {'commons': 'File:Py b.jpg', 'fil': 'Q1__Py_b.jpg'} and p['Q1']['bilder'][1]['fil'] is None,
              'manifest: artikel och bildfiler per post')
        check(p['A b']['qid'] == 'Q9' and p["C'd"]['qid'] is None and p["C'd"]['wikipediaFil'] == hl.wikipedia_filnamn("C'd") + '.json'
              and p['Q3']['qid'] is None, 'manifest: titeln slås upp, saknade står med tomt id')


def huvudstader():
    """--huvudstader (#3181) och tools/huvudstader_lokalt.py, utan nätverk: en liten kopia av riken och källor."""
    hs = ladda('huvudstader_lokalt', 'huvudstader_lokalt.py')
    check(hl.jsontyp(b'{"parse": {}}') == 'json' and hl.jsontyp(b'{"error": {"code": "missingtitle"}}') is None
          and hl.jsontyp(HTML) is None and hl.jsontyp(b'[1]') is None, 'jsontyp: objekt utan fel från tjänsten')
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'empires').mkdir(parents=True)
        (rot / 'data' / 'empires' / 'index.json').write_text(json.dumps({'groups': [
            {'id': 'pontus', 'name': {'sv': 'Pontus'}, 'from': -280, 'to': 62, 'facts': {'sources': ['wp-pontus', 'wd-pontus', 'wd-stad']}},
            {'id': 'qataban', 'name': {'sv': 'Qataban'}, 'from': -349, 'to': 183, 'facts': {'sources': ['wd-qataban']}}]}), encoding='utf-8')
        (rot / 'data' / 'sources.json').write_text(json.dumps({'sources': [
            {'id': 'wp-pontus', 'url': 'https://en.wikipedia.org/wiki/Kingdom_of_Pontus'},
            {'id': 'wd-pontus', 'url': 'https://www.wikidata.org/wiki/Q7380487'},
            {'id': 'wd-stad', 'url': 'https://www.wikidata.org/wiki/Q170532'},
            {'id': 'wd-qataban', 'url': 'https://www.wikidata.org/wiki/Q748595'}]}), encoding='utf-8')
        idfil = rot / 'omgang.txt'
        idfil.write_text('# kommentar\npontus\nqataban  # reserv\npontus\n', encoding='utf-8')
        check(hl.las_rikesid([str(idfil)]) == ['pontus', 'qataban'] and hl.las_rikesid(['qataban,pontus']) == ['qataban', 'pontus'],
              'las_rikesid: fil eller kommaseparerat, kommentarer och dubbletter bort')
        riken = hl.rike_kallor(['pontus', 'qataban'], rot)
        check(riken[0]['qid'] == 'Q7380487' and riken[0]['wikipedia'] == ['Kingdom of Pontus'], 'rike_kallor: första wd-källan och Wikipedia-titeln')
        check(riken[1]['qid'] == 'Q748595' and riken[1]['wikipedia'] == [], 'rike_kallor: rike utan Wikipedia-källa')
        try:
            hl.rike_kallor(['finns-inte'], rot)
            check(False, 'okänt rike ska ge fel')
        except ValueError:
            pass
        poster = hl.huvudstad_poster(riken)
        check(len(poster) == 2 and poster[0]['filnamn'] == hl.SPARQL_FIL and 'wd%3AQ7380487' in poster[0]['ref']
              and all(p['typ'] == 'json' for p in poster), 'en SPARQL-fråga och en artikel')
        sparql = {'results': {'bindings': [
            {'rike': {'value': 'http://www.wikidata.org/entity/Q7380487'}, 'artikel': {'value': 'https://en.wikipedia.org/wiki/Kingdom_of_Pontus'},
             'stad': {'value': 'http://www.wikidata.org/entity/Q170532'}, 'rang': {'value': 'http://wikiba.se/ontology#NormalRank'},
             'start': {'value': '-0290-01-01T00:00:00Z'}, 'slut': {'value': '-0182-01-01T00:00:00Z'},
             'koord': {'value': 'Point(35.8333 40.65)'}, 'sv': {'value': 'Amasya'}, 'en': {'value': 'Amasya'}},
            {'rike': {'value': 'http://www.wikidata.org/entity/Q748595'}, 'artikel': {'value': 'https://en.wikipedia.org/wiki/Qataban'},
             'stad': {'value': 'http://www.wikidata.org/entity/Q1533048'}, 'rang': {'value': 'http://wikiba.se/ontology#NormalRank'},
             'koord': {'value': 'Point(45.816 15.002)'}, 'en': {'value': 'Timna'}}]}}
        wikitext = '{{Infobox country\n| capital = [[Amasya|Amaseia]]<ref>x</ref>, [[Sinope]]\n| year_start = 281 BC\n| year_end = 62 AD\n}}\nText.'
        svar = {poster[0]['ref']: (200, {}, json.dumps(sparql).encode()),
                poster[1]['ref']: [(429, {'retry-after': '1'}, b''), (200, {}, json.dumps({'parse': {'title': 'Kingdom of Pontus', 'wikitext': {'*': wikitext}}}).encode())],
                hl.wikipedia_url('Qataban'): (200, {}, b'{"error": {"code": "missingtitle"}}')}
        h, t, sov = hamtare(svar)
        mapp = rot / 'inkommande' / 'prov'
        index = hl.kor(poster, mapp, h, paus=0, sleep=lambda _: None, logg=lambda *_: None)
        check([f['status'] for f in index['filer']] == ['ok', 'ok'] and sov == [1], 'kor: JSON sparas, 429 väntas ut')
        nya = hl.artiklar_fran_sparql(mapp, riken)
        check([p['filnamn'] for p in nya] == ['wikipedia__Qataban'] and riken[1]['wikipedia'] == ['Qataban'], 'Wikidatas artikel läggs till')
        index = hl.kor(poster + nya, mapp, h, paus=0, sleep=lambda _: None, logg=lambda *_: None)
        check(index['filer'][-1]['status'] == 'ej hämtad' and 'JSON' in index['filer'][-1]['skal'], 'fel från Wikipedias API sparas inte')
        hl.skriv_manifest(mapp, riken, idag='2026-12-10')
        ut = hs.sammanstall(mapp)
        p0 = ut[0]['wikidata']['huvudstader'][0]
        check(p0['stad'] == 'Q170532' and p0['from'] == -289 and p0['to'] == -181 and p0['at'] == [[35.833, 40.65]] and p0['rang'] == 'normal',
              f'sammanstall: år +1 före vår tideräkning, [lon, lat], rang ({p0})')
        fr = ut[0]['wikipedia'][0]['faktaruta']
        check(fr == {'capital': '[[Amasya|Amaseia]], [[Sinope]]', 'year_start': '281 BC', 'year_end': '62 AD'}, f'faktarutan utan ref ({fr})')
        check(ut[1]['wikipedia'] == [{'titel': 'Qataban', 'saknas': True}] and 'inte hämtad' in hs.text(ut), 'ej hämtad artikel syns')
    # --huvudstader kvar: alla riken utan huvudstad (inte capitalPoint eller areaKind), och SPARQL delad i bitar om SPARQL_BIT
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'empires').mkdir(parents=True)
        grupper = [{'id': f'r{i}', 'facts': {'sources': [f'wd-r{i}']}} for i in range(hl.SPARQL_BIT + 5)]
        grupper += [{'id': 'har', 'capitals': [{}]}, {'id': 'punkt', 'capitalPoint': {'capital': {}}}, {'id': 'kultur', 'areaKind': 'culture'}]
        (rot / 'data' / 'empires' / 'index.json').write_text(json.dumps({'groups': grupper}), encoding='utf-8')
        (rot / 'data' / 'sources.json').write_text(json.dumps({'sources': [
            {'id': f'wd-r{i}', 'url': f'https://www.wikidata.org/wiki/Q{100 + i}'} for i in range(hl.SPARQL_BIT + 5)]}), encoding='utf-8')
        ids = hl.las_rikesid(['kvar'], rot)
        check(ids == [f'r{i}' for i in range(hl.SPARQL_BIT + 5)], 'kvar: riken med huvudstad, capitalPoint och areaKind hoppas över')
        riken = hl.rike_kallor(ids, rot)
        poster = hl.huvudstad_poster(riken)
        check([p['filnamn'] for p in poster] == [hl.SPARQL_FIL + '-1', hl.SPARQL_FIL + '-2'] and 'wd%3AQ100' in poster[0]['ref']
              and 'wd%3AQ100 ' not in poster[1]['ref'] and f'wd%3AQ{100 + hl.SPARQL_BIT}' in poster[1]['ref'], 'kvar: två SPARQL-frågor')
        mapp = rot / 'ink'
        mapp.mkdir()
        bind = lambda q, stad: {'rike': {'value': f'http://www.wikidata.org/entity/{q}'}, 'stad': {'value': f'http://www.wikidata.org/entity/{stad}'},
                                'rang': {'value': 'http://wikiba.se/ontology#NormalRank'}, 'koord': {'value': 'Point(10 20)'}, 'en': {'value': stad},
                                'artikel': {'value': f'https://en.wikipedia.org/wiki/{q}'}}
        (mapp / (hl.SPARQL_FIL + '-1.json')).write_text(json.dumps({'results': {'bindings': [bind('Q100', 'Q1')]}}), encoding='utf-8')
        (mapp / (hl.SPARQL_FIL + '-2.json')).write_text(json.dumps({'results': {'bindings': [bind(f'Q{100 + hl.SPARQL_BIT}', 'Q2')]}}), encoding='utf-8')
        nya = hl.artiklar_fran_sparql(mapp, riken)
        check(sorted(p['filnamn'] for p in nya) == sorted([hl.wikipedia_filnamn('Q100'), hl.wikipedia_filnamn(f'Q{100 + hl.SPARQL_BIT}')]),
              'kvar: artiklar ur båda SPARQL-svaren')
        hl.skriv_manifest(mapp, riken, idag='2026-12-10')
        ut = {r['id']: r for r in hs.sammanstall(mapp)}
        check(ut['r0']['wikidata']['huvudstader'][0]['stad'] == 'Q1' and ut[f'r{hl.SPARQL_BIT}']['wikidata']['huvudstader'][0]['stad'] == 'Q2',
              'sammanstall: läser alla SPARQL-svaren (sparqlFiler)')
    # #3303: riken utan wd-källa får kandidater via Wikipedias API (titlar och engelska namn), sedan P36 för kandidaterna
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'empires').mkdir(parents=True)
        (rot / 'data' / 'empires' / 'index.json').write_text(json.dumps({'groups': [
            {'id': 'persien', 'name': {'sv': 'Persiska riket', 'en': 'Achaemenid Empire'}, 'from': -549, 'to': -326,
             'facts': {'sources': ['wp-ach', 'wp-flagga']}, 'polities': [{'id': 'p1', 'name': {'en': 'Persian Empire'}}]},
            {'id': 'danmark', 'modernState': True, 'name': {'sv': 'Danmark', 'en': 'Denmark'}, 'from': 1945, 'to': 2024,
             'polities': [{'id': 'danmark', 'name': {'en': 'Denmark'}}]},
            {'id': 'pontus', 'name': {'sv': 'Pontus'}, 'facts': {'sources': ['wd-pontus']}}]}), encoding='utf-8')
        (rot / 'data' / 'sources.json').write_text(json.dumps({'sources': [
            {'id': 'wp-ach', 'url': 'https://en.wikipedia.org/wiki/Achaemenid_Empire'},
            {'id': 'wp-flagga', 'url': 'https://en.wikipedia.org/wiki/Flag_of_Iran'},
            {'id': 'wd-pontus', 'url': 'https://www.wikidata.org/wiki/Q7380487'}]}), encoding='utf-8')
        riken = hl.rike_kallor(hl.las_rikesid(['kvar'], rot), rot)
        check([r['id'] for r in riken] == ['persien', 'danmark', 'pontus'], 'kvar: moderna stater räknas med')
        check(riken[0]['namnEn'] == ['Achaemenid Empire', 'Persian Empire'] and riken[1]['namnEn'] == ['Denmark'], 'rike_kallor: engelska namn')
        check(hl.id_titlar(riken) == ['Achaemenid Empire', 'Flag of Iran', 'Persian Empire', 'Denmark'],
              f'id_titlar: källor först, sedan namn, utan dubbletter och bara riken utan id ({hl.id_titlar(riken)})')
        poster = hl.id_poster(riken)
        check(len(poster) == 1 and poster[0]['filnamn'] == hl.ID_FIL + '-1' and 'Flag%20of%20Iran%7C' in poster[0]['ref']
              and 'wikibase_item' in poster[0]['ref'], 'id_poster: en fråga för alla titlar')
        mapp = rot / 'ink'
        mapp.mkdir()
        (mapp / (hl.ID_FIL + '-1.json')).write_text(json.dumps({'query': {
            'redirects': [{'from': 'Persian Empire', 'to': 'Achaemenid Empire'}],
            'pages': {'1': {'title': 'Achaemenid Empire', 'pageprops': {'wikibase_item': 'Q389688'}},
                      '2': {'title': 'Flag of Iran', 'pageprops': {'wikibase_item': 'Q49202'}},
                      '3': {'title': 'Denmark', 'pageprops': {'wikibase_item': 'Q35'}}}}}), encoding='utf-8')
        nya = hl.kandidater_fran_id(mapp, riken)
        check([(k['qid'], k['kalla']) for k in riken[0]['kandidater']] == [('Q389688', 'källa'), ('Q49202', 'källa')],
              f'kandidater: en per qid, omdirigeringen ger ingen dubblett ({riken[0]["kandidater"]})')
        check(riken[1]['kandidater'] == [{'titel': 'Denmark', 'artikel': 'Denmark', 'qid': 'Q35', 'kalla': 'namn'}]
              and riken[1]['wikipedia'] == ['Denmark'] and riken[2]['kandidater'] == [], 'kandidater: namnets artikel läggs till')
        check([p['filnamn'] for p in nya] == [hl.wikipedia_filnamn('Denmark'), hl.KANDIDAT_FIL + '-1'] and 'wd%3AQ35' in nya[1]['ref'],
              f'kandidater_fran_id: nya artiklar och en kandidatfråga ({[p["filnamn"] for p in nya]})')
        sp = hl.huvudstad_poster(riken)[0]
        check(all(f'wd%3A{q}' in sp['ref'] for q in ('Q389688', 'Q49202', 'Q35', 'Q7380487')), 'SPARQL: kandidaternas id och rikets eget')
        (mapp / (hl.SPARQL_FIL + '.json')).write_text(json.dumps({'results': {'bindings': [
            {'rike': {'value': 'http://www.wikidata.org/entity/Q35'}, 'stad': {'value': 'http://www.wikidata.org/entity/Q1748'},
             'rang': {'value': 'http://wikiba.se/ontology#NormalRank'}, 'koord': {'value': 'Point(12.57 55.68)'}, 'en': {'value': 'Copenhagen'}}]}}),
            encoding='utf-8')
        (mapp / (hl.KANDIDAT_FIL + '-1.json')).write_text(json.dumps({'results': {'bindings': [
            {'item': {'value': 'http://www.wikidata.org/entity/Q35'}, 'etikett': {'value': 'Denmark'}, 'beskrivning': {'value': 'country'},
             'typnamn': {'value': 'sovereign state'}},
            {'item': {'value': 'http://www.wikidata.org/entity/Q35'}, 'typnamn': {'value': 'country'}},
            {'item': {'value': 'http://www.wikidata.org/entity/Q389688'}, 'etikett': {'value': 'Achaemenid Empire'},
             'start': {'value': '-0549-01-01T00:00:00Z'}}]}}), encoding='utf-8')
        hl.skriv_manifest(mapp, riken, idag='2026-12-11')
        ut = {r['id']: r for r in hs.sammanstall(mapp)}
        k = ut['danmark']['kandidater'][0]
        check(k['typer'] == ['sovereign state', 'country'] and k['huvudstader'][0]['stad'] == 'Q1748' and k['beskrivning'] == 'country',
              f'sammanstall: kandidatens typ, beskrivning och huvudstad ({k})')
        check(ut['persien']['kandidater'][0]['start'] == -548 and 'kandidater' not in ut['pontus'], 'sammanstall: kandidatens år, inga kandidater med id')
        t = hs.text(list(ut.values()))
        check('Kandidat Q35 (namn "Denmark" → Denmark)' in t and 'Kandidat Q49202' in t, 'text: kandidaterna syns')
    check(hs.wikidata_ar('+0427-01-01T00:00:00Z') == 427 and hs.wikidata_ar('-0001-01-01T00:00:00Z') == 0 and hs.wikidata_ar(None) is None,
          'wikidata_ar')


def lander():
    """--lander: listan, urvalet (kvar, alla, ISO-koder), andra varvets svar och manifestet."""
    befintliga = hl.befintliga_landnummer()
    check(752 in befintliga and 999 not in befintliga, 'lander: Sverige (752) finns redan i data/platser.json')
    wd = 'http://www.wikidata.org/entity/'
    with tempfile.TemporaryDirectory() as tmp:
        mapp = Path(tmp)
        rad = lambda q, num, iso, sv, art=None, hist=None: {k: {'value': v} for k, v in {
            'q': wd + q, 'num': num, 'iso': iso, 'sv': sv, 'artikel': art and hl.ENWIKI + art, 'historia': hist and hl.ENWIKI + hist}.items() if v}
        (mapp / (hl.LANDER_LISTA + '.json')).write_text(json.dumps({'results': {'bindings': [
            rad('Q34', '752', 'SE', 'Sverige', 'Sweden', 'History_of_Sweden'),
            rad('Q114', '999', 'KE', 'Kenya', 'Kenya', 'History_of_Kenya'), rad('Q114', '999', 'KE', 'Kenya')]}}), encoding='utf-8')
        lander = hl.lander_ur_listan(mapp)
        check([d['iso'] for d in lander] == ['KE', 'SE'] and lander[1]['historia'] == 'History of Sweden', f'lander: listan utan dubbletter: {lander}')
        check([d['iso'] for d in hl.valj_lander(lander, hl.KVAR, befintliga)] == ['KE'], 'lander: kvar hoppar över länder som finns')
        check(len(hl.valj_lander(lander, hl.ALLA, befintliga)) == 2 and [d['iso'] for d in hl.valj_lander(lander, 'se', befintliga)] == ['SE'],
              'lander: alla och ISO-koder')
        try:
            hl.valj_lander(lander, 'SE,XX', befintliga)
            check(False, 'lander: okänd ISO-kod ska stoppa')
        except ValueError as e:
            check('XX' in str(e), 'lander: okänd ISO-kod nämns')
        valda = hl.valj_lander(lander, 'KE', befintliga)
        poster = hl.lander_andra_varvet(valda)
        check(sum(1 for p in poster if 'query.wikidata.org' in p['ref']) == 2 and
              {p['filnamn'] for p in poster if p['id']} == {hl.wikipedia_filnamn('Kenya'), hl.wikipedia_filnamn('History of Kenya')},
              'lander: andra varvet ger detaljer, regioner och två artiklar')
        b = lambda eg, v, **x: dict({'q': {'value': wd + 'Q114'}, 'egenskap': {'value': eg}, 'varde': {'value': v}},
                                    **{k: {'value': w} for k, w in x.items()})
        rang = 'http://wikiba.se/ontology#'
        fil = 'http://commons.wikimedia.org/wiki/Special:FilePath/'
        (mapp / (hl.LANDER_DETALJER + '-1.json')).write_text(json.dumps({'results': {'bindings': [
            b('P36', wd + 'Q3870', rang=rang + 'NormalRank', extra='Point(36.8 -1.3)'),
            b('huvudstad:sv', 'Nairobi', extra=wd + 'Q3870'),
            b('P41', fil + 'Old%20flag.svg', rang=rang + 'NormalRank', slut='1963-01-01T00:00:00Z'),
            b('P41', fil + 'Flag%20of%20Kenya.svg', rang=rang + 'NormalRank'),
            b('P41', fil + 'Fel.svg', rang=rang + 'DeprecatedRank'),
            b('P41', fil + 'Tredje.svg', rang=rang + 'PreferredRank', slut='1920-01-01T00:00:00Z'),
            b('P571', '1963-12-12T00:00:00Z', rang=rang + 'NormalRank', extra='11'),
            b('P150', wd + 'Q1')]}}), encoding='utf-8')
        (mapp / (hl.LANDER_REGIONER + '-1.json')).write_text(json.dumps({'results': {'bindings': [
            {'land': {'value': wd + 'Q114'}, 'q': {'value': wd + 'Q1'}, 'egenskap': {'value': e}, 'varde': {'value': v}}
            for e, v in (('namn:sv', 'Kustprovinsen'), ('P300', 'KE-300'), ('P31', wd + 'Q5'), ('P31', wd + 'Q5'),
                         ('enwiki', hl.ENWIKI + 'Coast_Province'))]}}), encoding='utf-8')
        s = hl.lander_svar(mapp, valda)['Q114']
        check(s['huvudstader'][0]['namn'] == {'sv': 'Nairobi'} and s['huvudstader'][0]['koord'] == 'Point(36.8 -1.3)', f'lander: huvudstad {s}')
        check([f['commons'] for f in s['flaggor']] == ['File:Flag of Kenya.svg', 'File:Tredje.svg'],
              f'lander: gällande flagga först, sedan bästa rang, utfasad bort, högst två: {s["flaggor"]}')
        check(s['grundat'] == [{'tid': '1963-12-12T00:00:00Z', 'precision': '11', 'rang': 'NormalRank'}], 'lander: grundat med precision')
        check(s['regioner'] == [{'qid': 'Q1', 'namn': {'sv': 'Kustprovinsen'}, 'P300': 'KE-300', 'P31': ['Q5'], 'enwiki': 'Coast Province'}],
              f'lander: regionen {s["regioner"]}')
        tredje = hl.lander_tredje_varvet(mapp, valda, regioner=True)
        check([p['ref'] for p in tredje] == ['File:Flag of Kenya.svg', 'File:Tredje.svg', hl.wikipedia_url('Coast Province')],
              'lander: tredje varvet tar flaggor och regionartiklar')
        check(len(hl.lander_tredje_varvet(mapp, valda)) == 2, 'lander: utan --regioner inga regionartiklar')
        index = {'filer': [{'ref': 'File:Flag of Kenya.svg', 'status': 'ok', 'fil': 'Q114__Flag_of_Kenya.png'},
                           {'ref': hl.wikipedia_url('Kenya'), 'status': 'ok', 'fil': 'x.json'}]}
        hl.skriv_lander_manifest(mapp, valda, befintliga, index, idag='2026-12-10')
        m = json.loads((mapp / hl.LANDER_MANIFEST).read_text(encoding='utf-8'))
        ke = m['lander'][0]
        check(m['schema'] == 'historia-globen/lander-inkommande@1' and ke['finnsRedan'] is False and ke['wikipediaFil'] and
              ke['historiaFil'] is None and ke['flaggor'][0]['fil'] == 'Q114__Flag_of_Kenya.png' and ke['flaggor'][1]['fil'] is None,
              f'lander: manifestet {ke}')


def licenskontroll():
    """--licenskontroll (#5334): metadata och licens för en lista, utan att någon bild hämtas."""
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / 'hamta-kvar').mkdir()
        lista = tmp / 'hamta-kvar' / 'prov.licens'
        lista.write_text('# kommentar\nFile:A.jpg\ta\nFile:B.jpg\tb\nFile:C.jpg\tc\n', encoding='utf-8')
        anrop = []

        def falsk(argv):
            anrop.append(argv)
            return json.dumps([{'ref': 'File:A.jpg', 'handelse': 'a', 'status': 'klar'}, {'ref': 'File:B.jpg', 'handelse': 'b', 'status': 'ej hämtad'},
                               {'ref': 'File:C.jpg', 'handelse': 'c', 'status': 'flaggad'}])

        rader = []
        klara, ej = hl.licenskontroll(lista, tmp / 'ut', kor_hamta=falsk, logg=rader.append, idag='2026-12-29')
        d = json.loads((tmp / 'ut' / 'licens.json').read_text(encoding='utf-8'))
        check((klara, ej) == (1, 1) and [r['status'] for r in d['resultat']] == ['klar', 'ej hämtad', 'flaggad'] and d['lista'] == 'prov.licens',
              f'licenskontroll: resultatet skrivs: {(klara, ej)}')
        check('--dry-run' in anrop[0] and '--json' in anrop[0] and '--lokal-mapp' not in anrop[0], f'licenskontroll: bara metadata, ingen bild hämtas: {anrop[0]}')
        check('1 klar' in rader[0] and '1 ej hämtad' in rader[0] and '1 flaggad' in rader[0], f'licenskontroll: rapporten räknar per status: {rader}')
        for dalig in ('../x', 'Stor', 'finns-inte'):
            try:
                hl.licenskontroll_lista(dalig, rot=tmp / 'ingen-rot')
                check(False, f'licenskontroll: listnamnet {dalig} ska avvisas')
            except ValueError:
                pass
        (tmp / 'data' / 'utkast' / 'hamta-kvar').mkdir(parents=True)
        (tmp / 'data' / 'utkast' / 'hamta-kvar' / 'ok.licens').write_text('File:A.jpg\ta\n', encoding='utf-8')
        check(hl.licenskontroll_lista('ok', rot=tmp).name == 'ok.licens', 'licenskontroll: en lista i repot hittas')
    lk = hl.tolka_indata({'LAGE': 'licenskontroll', 'NAMN': 'licens-1', 'URVAL': 'artikelbilder-licens', 'TORR': 'false'})
    check(hl.indata_argv(lk) == ['--namn', 'licens-1', '--licenskontroll', 'artikelbilder-licens'], 'indata: läget licenskontroll')
    for dalig in ({'LAGE': 'licenskontroll'}, {'LAGE': 'licenskontroll', 'URVAL': '../x'}, {'LAGE': 'licenskontroll', 'URVAL': 'a,b'}):
        try:
            hl.tolka_indata(dalig)
            check(False, f'indata: licenskontroll med {dalig} ska avvisas')
        except ValueError:
            pass
    try:
        hl.indata_visa(hl.tolka_indata({'LAGE': 'licenskontroll', 'URVAL': 'finns-inte-alls'}), logg=lambda *_: None)
        check(False, 'indata: torrkörning av licenskontroll med en lista som saknas ska ge ValueError')
    except ValueError as e:
        check('finns inte i repot' in str(e), f'indata: torrkörning av licenskontroll nämner den saknade listan: {e}')


def artikelbilder():
    """--artikelbilder (#5334): bilder ur händelsens Wikipedia-artikel läggs till kandidaterna (inspelade svar, inget nätverk)."""
    import os
    import urllib.parse
    bk = hl.bildkandidater_modul()
    anrop = []

    def sida(titel):
        return {'title': titel, 'imageinfo': [{'width': 1200, 'height': 800, 'mime': 'image/jpeg', 'thumburl': 'u',
                                                'descriptionurl': 'https://commons.wikimedia.org/wiki/' + titel.replace(' ', '_'),
                                                'extmetadata': {'LicenseShortName': {'value': 'CC BY-SA 4.0'}, 'Artist': {'value': 'Någon'}}}]}

    def opener(url):
        u = urllib.parse.urlparse(url)
        q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}
        anrop.append((u.netloc, q.get('action'), q.get('titles') or q.get('srsearch') or q.get('ids')))
        if q['action'] == 'wbgetentities':
            return {'entities': {'Q1': {'sitelinks': {'enwiki': {'title': 'Alpha'}}}, 'Q9': {}}}
        if q.get('list') == 'search':
            return {'query': {'search': [{'title': 'Beta'}] if q['srsearch'] == 'Titel e2' else []}}
        if u.netloc.startswith('en.wikipedia'):
            if q['titles'] == 'Alpha':
                return {'query': {'pages': [{'title': 'Alpha', 'pageimage': 'Alpha_lead.jpg', 'images': [
                    {'title': 'File:Alpha lead.jpg'}, {'title': 'File:Flag of X.svg'}, {'title': 'File:Alpha 2.jpg'},
                    {'title': 'File:Question book-new.png'}, {'title': 'File:Bara pa Wikipedia.jpg'}, {'title': 'File:Karta.gif'}]}]}}
            return {'query': {'pages': [{'title': q['titles'], 'images': [{'title': 'File:Beta 1.png'}]}]}}
        titlar = q['titles'].split('|')
        return {'query': {'pages': [{'title': t, 'missing': True} if 'Wikipedia' in t else sida(t) for t in titlar]}}

    h = lambda i, **x: {'id': i, 'start': 100, 'end': 100, 'review': 'source-checked', 'location': {'type': 'Point', 'coordinates': [20.0, 0.0]},
                        'title': {'sv': 'Titel ' + i, 'en': 'Titel ' + i}, 'place': {'sv': 'Plats'}, **x}
    handelser = [h('e1', wikidata='Q1'), h('e2'), h('e3'), h('e4'), h('e5', wikidata='Q9')]
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        mapp = rot / 'data' / 'utkast' / 'bildkandidater'
        os.environ['HISTORIA_GLOBEN_PROV_UT'] = tmp
        try:
            # e4 är redan sökt i artikeln, e1 har en tidigare kandidat som ska finnas kvar
            bk.skriv(mapp, {'e4': {'id': 'e4', 'titel': 't', 'plats': 'p', 'start': 100, 'varldsdel': 'Afrika', 'period': 'x', 'hamtad': 'd',
                                   'kandidater': [], 'artikel_sokt': {'datum': 'd'}},
                            'e1': {'id': 'e1', 'titel': 't', 'plats': 'p', 'start': 100, 'varldsdel': 'Afrika', 'period': 'x', 'hamtad': 'd',
                                   'kandidater': [{'fil': 'File:Alpha 2.jpg', 'licensstatus': 'trolig', 'smal': False}]}}, 'prov')
            klient = bk.Klient(opener=opener, sleep=lambda s: None, log=lambda m: None)
            nya = hl.artikelbilder_sok(handelser, rot, klient=klient, logg=lambda *_: None, idag='2026-12-29')
            check(nya == {'e1': 1, 'e2': 1, 'e3': 0, 'e5': 0}, f'artikelbilder: nya kandidater per händelse (e4 hoppas över): {nya}')
            poster = bk.las_mapp(mapp)
            fil = lambda i: [(k['fil'], k.get('kalla')) for k in poster[i]['kandidater']]
            check(fil('e1') == [('File:Alpha 2.jpg', None), ('File:Alpha lead.jpg', 'wikipedia-artikel')],
                  f'artikelbilder: huvudbilden med, flaggor, ikoner, GIF och filer utanför Commons bort, tidigare kandidat kvar: {fil("e1")}')
            check(fil('e2') == [('File:Beta 1.png', 'wikipedia-sokt-artikel')], f'artikelbilder: artikel funnen med sökning märks som sökt: {fil("e2")}')
            check(poster['e2']['artikel_sokt']['artikel'] == 'Beta' and 'fel artikel' in poster['e2']['artikel_sokt']['hur'], 'artikelbilder: artikeln noteras i posten')
            check(poster['e3']['artikel_sokt']['artikel'] is None and poster['e3']['kandidater'] == [], 'artikelbilder: ingen artikel ger en post utan kandidater, markerad som sökt')
            check('Alpha 2.jpg' in str(anrop) and not any('Flag of' in str(a) or 'Question' in str(a) or 'Karta' in str(a) for a in anrop),
                  'artikelbilder: filtrerade filer frågas inte efter på Commons')
            före = len(anrop)
            check(hl.artikelbilder_sok(handelser, rot, klient=klient, logg=lambda *_: None) == {} and len(anrop) == före, 'artikelbilder: redan sökta händelser söks inte om')
            # kandidaterna kommer med i det som hämtas, och filer som redan ligger på grenarna hoppas över
            valda = [p['ref'] for p in hl.bildkandidater(rot, per_handelse=2, hoppa_over={'File:Alpha 2.jpg'}, ids={'e1', 'e2'})]
            check(sorted(valda) == ['File:Alpha lead.jpg', 'File:Beta 1.png'], f'artikelbilder: artikelns bilder hämtas, redan hämtade hoppas över: {valda}')
            # ett stoppat anrop märker inte händelsen som sökt
            def stopp(url):
                raise bk.urllib.error.HTTPError(url, 429, 'Too Many Requests', {}, None)
            hl.artikelbilder_sok([h('e6')], rot, klient=bk.Klient(opener=stopp, sleep=lambda s: None, log=lambda m: None), logg=lambda *_: None)
            check('e6' not in bk.las_mapp(mapp), 'artikelbilder: en stoppad sökning (429) lämnar händelsen osökt')
        finally:
            os.environ.pop('HISTORIA_GLOBEN_PROV_UT', None)


def bildsok():
    """--bildsok: urvalet ur ett tema, vad som behöver sökas, sökningen (inspelade Commons-svar), kandidaterna att hämta och manifestet."""
    import os
    import urllib.parse
    fix = ROOT / 'tests' / 'fixtures' / 'bildkandidater'

    def opener(url):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
        namn = 'wikidata.json' if q['action'][0] == 'wbgetentities' else ('commons-search.json' if q.get('generator', [''])[0] == 'search' else 'commons-info.json')
        return json.loads((fix / namn).read_text(encoding='utf-8'))

    def handelse(eid, start, **extra):
        return {'id': eid, 'start': start, 'end': start, 'review': 'source-checked',
                'location': {'type': 'Point', 'coordinates': [20.0, 0.0]},
                'title': {'sv': 'Titel ' + eid}, 'place': {'sv': 'Plats'}, **extra}

    bk = hl.bildkandidater_modul()
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'handelser').mkdir(parents=True)
        (rot / 'data' / 'utkast' / 'bildkandidater').mkdir(parents=True)
        (rot / 'images' / 'events').mkdir(parents=True)
        (rot / 'data' / 'handelser' / 'x.json').write_text(json.dumps({'events': [
            handelse('a', 100), handelse('b', 200), handelse('c', 300, image={'file': 'images/events/c.webp'}),
            handelse('d', 400, review='draft'), handelse('e', 500)]}), encoding='utf-8')
        (rot / 'data' / 'teman.json').write_text(json.dumps({'themes': [
            {'id': 'tema', 'events': ['a', 'b', 'c', 'd', 'saknas-i-datan']}, {'id': 'tomt', 'events': []}]}), encoding='utf-8')
        ids = lambda v, **kw: [h['id'] for h in hl.bildsok_handelser(v, rot, **kw)]
        check(ids('tema') == ['a', 'b'], f'bildsok: temat ger bara händelser utan bild och utan draft: {ids("tema")}')
        check(ids('tema', limit=1) == ['a'], 'bildsok: --limit')
        check(ids('a, e') == ['a', 'e'] and ids('alla') == ['a', 'b', 'e'], 'bildsok: id-lista och alla')
        check(ids('tomt') == [], 'bildsok: ett tema utan händelser ger inget (och inte alla)')
        av = lambda v: hl.indata_argv({'lage': 'bildsok', 'namn': 'n', 'urval': v, 'adresser': [], 'torr': False})  # noqa: E731
        check('--artikelbilder' in av('a,c') and '--artikelbilder' not in av('alla'), 'bildsok: artikelsökningen följer med för id:n, inte för alla (#5401)')
        check(hl.bildsok_uttryckliga_id('a,c', rot) and not hl.bildsok_uttryckliga_id('tema', rot) and not hl.bildsok_uttryckliga_id('alla', rot),
              'bildsok: uttryckliga id:n känns igen utan att tema eller alla räknas')
        check(ids('a, c') == ['a', 'c'], f'bildsok: uttryckliga id:n tas med även med bild, för en bättre bild (#5401): {ids("a, c")}')
        check('c' not in ids('tema') and 'c' not in ids('alla') and 'd' not in ids('a, d'), 'bildsok: tema och alla ändras inte, och draft hoppas över')
        try:
            hl.bildsok_handelser('finns-inte', rot)
            check(False, 'bildsok: okänt tema ska ge ValueError')
        except ValueError as e:
            check('finns-inte' in str(e) and 'tema' in str(e), f'bildsok: felet nämner namnet och temana: {e}')

        # Vad som behöver sökas: allt först; sedan inte det som redan har post, utom när sökningen stoppades eller med om=True
        h = hl.bildsok_handelser('tema', rot)
        check([x['id'] for x in hl.bildsok_att_soka(h, rot)] == ['a', 'b'], 'bildsok: först behöver allt sökas')
        os.environ['HISTORIA_GLOBEN_PROV_UT'] = tmp
        try:
            klient = bk.Klient(opener=opener, sleep=lambda s: None, log=lambda m: None)
            poster = hl.bildsok_sok([h[0]], 'tema', rot, klient=klient, logg=lambda *_: None)
            skrivna = list((rot / 'data' / 'utkast' / 'bildkandidater').glob('*.json'))
            check(set(poster) == {'a'} and len(skrivna) == 1 and klient.anrop > 0, f'bildsok: sökningen skriver kandidatfilen i rotens utkast: {skrivna}')
            check([x['id'] for x in hl.bildsok_att_soka(h, rot)] == ['b'], 'bildsok: redan sökt händelse söks inte om')
            check([x['id'] for x in hl.bildsok_att_soka(h, rot, om=True)] == ['a', 'b'], 'bildsok: --sok-om söker allt')
            # en stoppad sökning (ej_hamtad) tas om nästa gång
            fil = skrivna[0]
            d = json.loads(fil.read_text(encoding='utf-8'))
            d['handelser'][0].update({'kandidater': [], 'ej_hamtad': {'felkod': '429', 'datum': '2026-12-11'}})
            fil.write_text(json.dumps(d), encoding='utf-8')
            check([x['id'] for x in hl.bildsok_att_soka(h, rot)] == ['a', 'b'], 'bildsok: ej_hamtad söks om')
            hl.bildsok_sok(h, 'tema', rot, klient=klient, logg=lambda *_: None)
        finally:
            os.environ.pop('HISTORIA_GLOBEN_PROV_UT', None)

        # Upptagen sökmotor (#4981): bara de stoppade söks om, med väntan mellan varven, och det som ändå stoppas rapporteras
        os.environ['HISTORIA_GLOBEN_PROV_UT'] = tmp
        ladda_modul, hl.bildkandidater_modul = hl.bildkandidater_modul, lambda: bk  # samma modul som klienten, som i skarp drift
        try:
            upptagen = {'pa': True}

            def trog(url):
                if upptagen['pa'] and 'generator=search' in url:
                    return {'error': {'code': 'cirrussearch-too-busy-error', 'info': 'too busy'}}
                return opener(url)

            def vila(s):
                sov.append(s)
                if len(sov) == 2:
                    upptagen['pa'] = False
            sov = []
            kl = bk.Klient(opener=trog, sleep=lambda s: None, log=lambda m: None)
            check(hl.bildsok_sok_alla(h, 'tema', om=True, rot=rot, klient=kl, logg=lambda *_: None, sleep=vila) == [] and sov == list(hl.BILDSOK_OMTAG[:2]),
                  f'bildsok: en upptagen sökmotor väntas ut: {sov}')
            upptagen['pa'], sov = True, [0, 0, 0]
            check(hl.bildsok_sok_alla(h, 'tema', om=True, rot=rot, klient=kl, logg=lambda *_: None, sleep=vila) == ['a', 'b'], 'bildsok: det som ändå stoppas returneras')
            hl.bildsok_sok(h, 'tema', rot, klient=klient, logg=lambda *_: None)
        finally:
            hl.bildkandidater_modul = ladda_modul
            os.environ.pop('HISTORIA_GLOBEN_PROV_UT', None)

        # Kandidaterna som hämtas: bara de sökta händelsernas, aldrig avvisade
        ref = hl.bildkandidater(rot, ids={'a', 'b'}, per_handelse=1)  # en fil hämtas en gång: båda händelserna får samma två kandidater i provet
        check(ref and {p['id'] for p in ref} == {'a', 'b'} and all(p['ref'] not in ('File:Slag NC.jpg', 'File:Slag GFDL.jpg') for p in ref),
              f'bildsok: kandidater för de sökta, inga avvisade: {[(p["ref"], p["id"]) for p in ref]}')
        check({p['id'] for p in hl.bildkandidater(rot, ids={'b'}, per_handelse=1)} == {'b'} and hl.bildkandidater(rot, ids=set()) == [],
              'bildsok: ids begränsar urvalet')
        check({p['id'] for p in hl.bildkandidater(rot, per_handelse=1)} == {'a', 'b'}, 'bildsok: utan ids som förut')

        # Manifestet: kandidaternas licens följer med, och vilken fil som hämtades
        mapp = rot / 'inkommande' / 'prov'
        mapp.mkdir(parents=True)
        index = {'filer': [{'ref': ref[0]['ref'], 'id': ref[0]['id'], 'status': 'ok', 'fil': 'a__Slag.jpg'}]}
        m = hl.skriv_bildsok_manifest(mapp, 'tema', h, index, rot=rot, idag='2026-12-11')
        lagrad = json.loads((mapp / hl.BILDSOK_MANIFEST).read_text(encoding='utf-8'))
        check(lagrad == m and m['schema'] == 'historia-globen/bildsok-inkommande@1' and m['urval'] == 'tema', 'bildsok: manifestet skrivs')
        kand = {c['fil']: c for p in m['handelser'] for c in p['kandidater']}
        check(kand[ref[0]['ref']]['hamtad_fil'] == 'a__Slag.jpg' and kand[ref[0]['ref']]['licensstatus'] and 'filsida' in kand[ref[0]['ref']],
              f'bildsok: hämtad fil, licensklass och filsida i manifestet: {kand[ref[0]["ref"]]}')
        check(any(c['hamtad_fil'] is None for c in kand.values()), 'bildsok: kandidater som inte hämtades har hamtad_fil null')


def huvudstader_sedan():
    """--huvudstader-sedan (#3359): urvalet kvar, SPARQL-frågan, städernas hela artiklar, manifestet och sammanställningen."""
    hs = ladda('huvudstader_lokalt', 'huvudstader_lokalt.py')
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'empires').mkdir(parents=True)
        (rot / 'data' / 'empires' / 'index.json').write_text(json.dumps({'groups': [
            {'id': 'honduras', 'name': {'sv': 'Honduras', 'en': 'Honduras'}, 'modernState': True, 'from': 1840, 'to': 2024,
             'facts': {'sources': ['wp-honduras']}},
            {'id': 'nepal', 'name': {'sv': 'Nepal', 'en': 'Nepal'}, 'modernState': True, 'from': 1775, 'to': 2024,
             'facts': {'sources': ['wd-nepal']}},
            {'id': 'klar', 'modernState': True, 'capitals': [{}]},
            {'id': 'rike', 'name': {'sv': 'Rike'}, 'facts': {'sources': []}}]}), encoding='utf-8')
        (rot / 'data' / 'sources.json').write_text(json.dumps({'sources': [
            {'id': 'wp-honduras', 'url': 'https://en.wikipedia.org/wiki/Honduras'},
            {'id': 'wd-nepal', 'url': 'https://www.wikidata.org/wiki/Q837'}]}), encoding='utf-8')
        check(hl.las_sedan_id(['kvar'], rot) == ['honduras', 'nepal'], 'sedan kvar: bara moderna stater utan huvudstad')
        check(hl.las_sedan_id(['rike,nepal'], rot) == ['rike', 'nepal'], 'sedan: id kan anges direkt')
        riken = hl.rike_kallor(['honduras', 'nepal'], rot)
        ip = hl.id_poster(riken)
        check(len(ip) == 1 and 'Honduras' in urllib.parse.unquote(ip[0]['ref']), 'sedan: staten utan wd-källa slås upp först')
        with tempfile.TemporaryDirectory() as m:
            mapp = Path(m)
            (mapp / (hl.ID_FIL + '-1.json')).write_text(json.dumps({'query': {'pages': {
                '1': {'title': 'Honduras', 'pageprops': {'wikibase_item': 'Q783'}}}}}), encoding='utf-8')
            hl.kandidater_fran_id(mapp, riken)
            check(hl.sedan_qids(riken) == ['Q783', 'Q837'], f'sedan: kandidatens och statens id: {hl.sedan_qids(riken)}')
            poster = hl.sedan_poster(riken)
            q = urllib.parse.unquote(poster[0]['ref'])
            check(poster[0]['filnamn'] == hl.SEDAN_FIL + '-1' and 'wd:Q783 wd:Q837' in q and 'P1376' in q and 'P1365' in q
                  and 'pq:P580' in q and 'p:P36' in q, 'sedan: en fråga med P36, P1376, föregångare och år')
            grenar = q.split(' UNION ')
            check(len(grenar) == 4 and all('wikibase:rank' in g and 'pq:P580' in g for g in grenar)
                  and 'wikibase:rank' not in grenar[-1].split('BIND', 1)[1], 'sedan: rang och år inne i varje gren (annars tidsgräns hos Wikidata)')
            check([p['filnamn'] for p in poster[1:]] == [hl.wikipedia_filnamn('Honduras')], 'sedan: statens artikel (inledningen)')
            e = 'http://www.wikidata.org/entity/'
            b = lambda stad, via, artikel, start=None, slut=None, fore=None: {k: {'value': v} for k, v in {
                'land': e + 'Q783', 'via': via, 'stad': e + stad, 'rang': 'http://wikiba.se/ontology#NormalRank', 'start': start,
                'slut': slut, 'fore': fore and e + fore, 'koord': 'Point(-87.2 14.1)', 'artikel': artikel, 'en': stad}.items() if v}
            (mapp / (hl.SEDAN_FIL + '-1.json')).write_text(json.dumps({'results': {'bindings': [
                b('Q3238', 'P36', 'https://en.wikipedia.org/wiki/Tegucigalpa'),
                b('Q3238', 'P1376', 'https://en.wikipedia.org/wiki/Tegucigalpa', start='+1880-01-01T00:00:00Z'),
                b('Q12', 'P1376', 'https://en.wikipedia.org/wiki/Comayagua', slut='+1880-01-01T00:00:00Z'),
                b('Q13', 'fore-P36', None, fore='Q9')]}}), encoding='utf-8')
            nya = hl.sedan_stadsartiklar(mapp, riken)
            check([p['filnamn'] for p in nya] == [hl.hel_artikel_filnamn('Tegucigalpa'), hl.hel_artikel_filnamn('Comayagua')]
                  and 'section' not in nya[0]['ref'], f'sedan: hela artikeln en gång per stad: {[p["filnamn"] for p in nya]}')
            (mapp / (hl.hel_artikel_filnamn('Tegucigalpa') + '.json')).write_text(json.dumps({'parse': {'wikitext': {'*':
                'Intro.\n== History ==\nIn 1880 the capital was moved from [[Comayagua]] to Tegucigalpa.<ref>x</ref> It grew.'}}}), encoding='utf-8')
            hl.skriv_sedan_manifest(mapp, riken, idag='2026-12-11')
            man = json.loads((mapp / hl.SEDAN_MANIFEST).read_text(encoding='utf-8'))
            check(man['sparqlFiler'] == [hl.SEDAN_FIL + '-1.json'] and len(man['stader']) == 2, 'sedan: manifestet')
            ut = hs.sammanstall_sedan(mapp)
            st = ut[0]['lander'][0]['stader']
            check([(x['stad'], x['via'], x['from'], x['to']) for x in st] == [('Q3238', 'P36', None, None), ('Q3238', 'P1376', 1880, None),
                                                                         ('Q12', 'P1376', None, 1880), ('Q13', 'fore-P36', None, None)]
                  and st[3]['fore'] == 'Q9' and st[0]['at'] == [[-87.2, 14.1]], f'sedan: städerna med väg och år: {st}')
            check(st[1]['stadsartikel']['meningar'] == ['In 1880 the capital was moved from Comayagua to Tegucigalpa.']
                  and st[2]['stadsartikel']['fil'] is None, 'sedan: meningen om huvudstaden ur artikeln, saknad artikel syns')
            txt = hs.text_sedan(ut)
            check('» In 1880 the capital' in txt and 'ingen huvudstad i Wikidata' in txt and 'inte hämtad' in txt, 'sedan: texten')


def huvudstader_stader():
    """--huvudstader --stader (#3384): extra titlar, riken utan huvudstad, länkarna i faktarutan, städernas id och läge,
    manifestet och sammanställningen."""
    hs = ladda('huvudstader_lokalt', 'huvudstader_lokalt.py')
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        (rot / 'data' / 'empires').mkdir(parents=True)
        (rot / 'data' / 'utkast' / 'huvudstader').mkdir(parents=True)
        (rot / 'data' / 'empires' / 'index.json').write_text(json.dumps({'groups': [
            {'id': 'rike', 'name': {'sv': 'Rike', 'en': 'Realm'}, 'facts': {'sources': ['wp-rike', 'wd-rike']}},
            {'id': 'irland', 'name': {'sv': 'Irland', 'en': 'Ireland'}, 'facts': {'sources': []}},
            {'id': 'israel', 'name': {'sv': 'Israel'}, 'facts': {'sources': []}}]}), encoding='utf-8')
        (rot / 'data' / 'sources.json').write_text(json.dumps({'sources': [
            {'id': 'wp-rike', 'url': 'https://en.wikipedia.org/wiki/Realm'},
            {'id': 'wd-rike', 'url': 'https://www.wikidata.org/wiki/Q1'}]}), encoding='utf-8')
        (rot / hl.EXTRA_TITLAR).write_text('# kommentar\nirland\tRepublic of Ireland\nirland\tRepublic of Ireland\n', encoding='utf-8')
        (rot / hl.UTAN_HUVUDSTAD).write_text('israel\tomstridd # kommentar\n', encoding='utf-8')
        check(hl.kvar_rikesid(rot) == ['rike', 'irland'], f'stader: riken utan huvudstad räknas inte till kvar: {hl.kvar_rikesid(rot)}')
        riken = hl.rike_kallor(['rike', 'irland'], rot)
        check(riken[1]['wikipedia'] == ['Republic of Ireland'] and riken[0]['wikipedia'] == ['Realm'],
              f'stader: extra titel en gång, bara för sitt rike: {riken}')
        text = ('{{Infobox country\n| capital = [[Ribe]] (800–900)<ref>[[Fel]]</ref><br>[[winchester|Winchester]]\n'
                '| capital_exile = [[File:X.png]] [[#Exil|exil]]\n| seat = [[Ribe]], [[Jelling_town]]\n| year_start = 800\n}}')
        check(hl.stadstitlar_ur_faktaruta(text) == ['Ribe', 'Winchester', 'Jelling town'],
              f'stader: länkarna i capital och seat, utan fil, avsnitt, ref och dubbletter: {hl.stadstitlar_ur_faktaruta(text)}')
        with tempfile.TemporaryDirectory() as m:
            mapp = Path(m)
            (mapp / (hl.wikipedia_filnamn('Realm') + '.json')).write_text(json.dumps({'parse': {'title': 'Realm', 'wikitext': {'*': text}}}),
                                                                         encoding='utf-8')
            ip = hl.stader_id_poster(mapp, riken)
            check(len(ip) == 1 and ip[0]['filnamn'] == hl.STADER_ID_FIL + '-1' and 'pageprops' in ip[0]['ref']
                  and 'Ribe|Winchester|Jelling town' in urllib.parse.unquote(ip[0]['ref']), 'stader: id-frågan till Wikipedia')
            check(hl.stader_poster(mapp, riken) == [], 'stader: ingen SPARQL-fråga innan id:na finns')
            (mapp / (hl.STADER_ID_FIL + '-1.json')).write_text(json.dumps({'query': {
                'normalized': [{'from': 'Jelling town', 'to': 'Jelling Town'}], 'redirects': [{'from': 'Jelling Town', 'to': 'Jelling'}],
                'pages': {'1': {'title': 'Ribe', 'pageprops': {'wikibase_item': 'Q322361'}},
                          '2': {'title': 'Winchester', 'pageprops': {'wikibase_item': 'Q172157'}},
                          '3': {'title': 'Jelling', 'pageprops': {'wikibase_item': 'Q1012510'}},
                          '-1': {'title': 'Saknas', 'missing': ''}}}}), encoding='utf-8')
            check(hl.stader_qids(mapp, riken) == ['Q322361', 'Q172157', 'Q1012510'], 'stader: städernas Wikidata-id')
            sp = hl.stader_poster(mapp, riken)
            q = urllib.parse.unquote(sp[0]['ref'])
            check(len(sp) == 1 and sp[0]['filnamn'] == hl.STADER_FIL + '-1' and 'wd:Q322361 wd:Q172157 wd:Q1012510' in q
                  and 'P625' in q and '?fr' in q, 'stader: en SPARQL-fråga med läge och namn')
            e = 'http://www.wikidata.org/entity/'
            (mapp / (hl.STADER_FIL + '-1.json')).write_text(json.dumps({'results': {'bindings': [
                {'stad': {'value': e + 'Q322361'}, 'koord': {'value': 'Point(8.76 55.33)'}, 'sv': {'value': 'Ribe'},
                 'en': {'value': 'Ribe'}, 'artikel': {'value': 'https://en.wikipedia.org/wiki/Ribe'}},
                {'stad': {'value': e + 'Q1012510'}, 'en': {'value': 'Jelling'}}]}}), encoding='utf-8')
            hl.skriv_manifest(mapp, riken, idag='2026-12-11', stader=True)
            man = json.loads((mapp / hl.MANIFEST).read_text(encoding='utf-8'))
            check(man['staderIdFiler'] == [hl.STADER_ID_FIL + '-1.json'] and man['staderFiler'] == [hl.STADER_FIL + '-1.json'],
                  f'stader: manifestet listar filerna: {man}')
            hl.skriv_manifest(mapp, riken, idag='2026-12-11')
            check('staderFiler' not in json.loads((mapp / hl.MANIFEST).read_text(encoding='utf-8')), 'stader: utan --stader som förut')
            hl.skriv_manifest(mapp, riken, idag='2026-12-11', stader=True)
            ut = hs.sammanstall(mapp)
            st = ut[0]['wikipedia'][0]['stader']
            check([(s['falt'], s['lank'], s['qid']) for s in st] == [('capital', 'Ribe', 'Q322361'), ('capital', 'Winchester', 'Q172157'),
                                                                     ('seat', 'Ribe', 'Q322361'), ('seat', 'Jelling town', 'Q1012510')]
                  and st[0]['at'] == [[8.76, 55.33]] and st[1]['at'] == [] and st[3]['name'] == {'en': 'Jelling'},
                  f'stader: varje länk med fält, id och läge: {st}')
            txt = hs.text(ut)
            check('Länk capital [[Ribe]] → Q322361 at [[8.76, 55.33]] | sv: Ribe, en: Ribe' in txt and 'Länk seat [[Jelling town]] → Q1012510' in txt
                  and 'inte hämtad' in txt, f'stader: texten: {txt}')
        # #3433: städer utan länk i extra-stader.txt och hela artiklar med --hela
        (rot / hl.EXTRA_STADER).write_text('rike\tGuzang\nrike\tGuzang\n', encoding='utf-8')
        riken = hl.rike_kallor(['rike', 'irland'], rot)
        check(riken[0]['extraStader'] == ['Guzang'] and riken[1]['extraStader'] == [], f'hela: extra stad en gång: {riken}')
        with tempfile.TemporaryDirectory() as m:
            mapp = Path(m)
            check(hl.stadstitlar(mapp, riken) == ['Guzang'], 'hela: extra staden slås upp som faktarutornas städer')
            hp = hl.hela_poster(riken)
            check([p['filnamn'] for p in hp] == [hl.hel_artikel_filnamn(t) for t in ('Realm', 'Guzang', 'Republic of Ireland')]
                  and all('section=' not in p['ref'] for p in hp), f'hela: hela artikeln för källorna och staden: {hp}')
            hl.skriv_manifest(mapp, riken, idag='2026-12-11', stader=True, hela=True)
            man = json.loads((mapp / hl.MANIFEST).read_text(encoding='utf-8'))
            check(man['riken'][0]['helaFiler'] == [hl.hel_artikel_filnamn('Realm') + '.json', hl.hel_artikel_filnamn('Guzang') + '.json'],
                  f'hela: manifestet listar hela artiklarna: {man["riken"][0]}')


def regionkort():
    """--regionkort: urvalet ur Natural Earth och händelserna, parning via wikidataid, grupper via P131, namnreserv, artikelval, manifest."""
    wd = 'http://www.wikidata.org/entity/'
    rang = 'http://wikiba.se/ontology#'

    def ruta(adm1, adm0, namn, x0, y0, x1, y1, **extra):
        p = {'adm1_code': adm1, 'adm0_a3': adm0, 'iso_a2': adm0[:2], 'admin': adm0, 'name': namn, 'name_en': namn, 'type_en': 'Department',
             'iso_3166_2': adm1, 'latitude': (y0 + y1) / 2, 'longitude': (x0 + x1) / 2}
        p.update(extra)
        return {'type': 'Feature', 'properties': p, 'geometry': {'type': 'Polygon', 'coordinates': [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]}}
    ne = {'type': 'FeatureCollection', 'features': [
        ruta('FRA-1', 'FRA', 'Ain', 0, 0, 1, 1, wikidataid='Q3', region='Auvergne', name_sv='Ain', name_de='Ain', name_fr='Ain'),
        ruta('FRA-2', 'FRA', 'Allier', 1, 0, 2, 1, wikidataid='Q4', region='Auvergne'),
        ruta('FRA-3', 'FRA', 'Nord', 2, 0, 3, 1, wikidataid='Q5'),
        ruta('SWE-1', 'SWE', 'Skåne', 5, 0, 6, 1, wikidataid='Q6'),
        ruta('SWE-2', 'SWE', 'Halland', 6, 0, 7, 1, wikidataid='Q7'),
        ruta('KEN-1', 'KEN', 'Kisumu', 10, 0, 11, 1, wikidataid=None, wikipedia='http://en.wikipedia.org/wiki/Kisumu_County', name_local='Kisumu kaunti'),
        ruta('KEN-2', 'KEN', 'Nairobi', 11, 0, 12, 1, wikidataid='Q9'),
        ruta('SOL-1', 'SOL', 'Ensam', 20, 0, 21, 1, wikidataid='Q10')]}

    def handelse(i, x, y):
        return {'id': i, 'category': 'krig', 'start': 1500, 'location': {'type': 'Point', 'coordinates': [x, y]}, 'review': 'source-checked'}
    handelser = [handelse(f'h{i}', x, 0.5) for i, x in enumerate([0.5, 1.5, 1.6, 2.5, 5.5, 5.6, 6.5, 10.5, 10.6, 20.5, 20.6])]
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / 'ne.geojson').write_text(json.dumps(ne), encoding='utf-8')
        (tmp / 'e.json').write_text(json.dumps({'events': handelser}), encoding='utf-8')
        rk = hl.regionkort_urval(tmp / 'ne.geojson', tmp / 'e.json', minst=2)
        e = {x['adm1']: x for x in rk['enheter']}
        check(set(e) == {'FRA-2', 'KEN-1'}, f'regionkort: minst 2 händelser, inte Sverige, inte landet självt: {sorted(e)}')
        check(e['KEN-1']['qid'] is None and e['KEN-1']['ne_wikipedia'].endswith('Kisumu_County') and e['KEN-1']['ne']['lokalt'] == 'Kisumu kaunti',
              f'regionkort: utan wikidataid används Natural Earths artikellänk: {e["KEN-1"]}')
        g = rk['grupper']
        check(len(g) == 1 and g[0]['nyckel'] == 'FRA:Auvergne' and g[0]['handelser'] == 3 and g[0]['medlemmar'] == ['Q3', 'Q4'],
              f'regionkort: grupp av två enheter med summan av händelserna: {g}')
        check(not rk['grupper'][0]['qid'], 'regionkort: gruppens qid sätts först efter svaret')
        poster = hl.regionkort_forsta_poster(rk)
        check(len(poster) == 2 and 'query.wikidata.org' in poster[0]['ref'], f'regionkort: första varvet är en fråga för enheterna och en för föräldrarna: {len(poster)}')
        check('wdt:P131/wdt:P131?' in hl.regionkort_foralder_fraga(['Q3']) and 'wd:Q3' in hl.regionkort_foralder_fraga(['Q3']), 'regionkort: föräldrafrågan')
        fraga = hl.regionkort_fraga(['Q4'])
        check(all(x in fraga for x in ('P1448', 'P1705', 'P300', 'P41', 'P94', 'wiki:sv', 'wiki:fr', 'LANG(?varde) IN ("sv", "en", "de", "es", "fr")')), 'regionkort: frågan')
        # föräldrasvar: Auvergne (Q100) ligger över båda, Rhône-Alpes (Q101) bara över en
        (tmp / (hl.REGIONKORT_FORALDRAR + '-1.json')).write_text(json.dumps({'results': {'bindings': [
            {'q': {'value': wd + 'Q3'}, 'omr': {'value': wd + 'Q100'}, 'etikett': {'value': 'Auvergne'}},
            {'q': {'value': wd + 'Q4'}, 'omr': {'value': wd + 'Q100'}, 'etikett': {'value': 'Auvergne'}},
            {'q': {'value': wd + 'Q3'}, 'omr': {'value': wd + 'Q101'}, 'etikett': {'value': 'Rhône-Alpes'}},
            {'q': {'value': wd + 'Q3'}, 'omr': {'value': wd + 'Q102'}, 'etikett': {'value': 'AUVERGNE'}}]}}), encoding='utf-8')
        hl.regionkort_los_grupper(tmp, rk)
        check(rk['grupper'][0]['qid'] == 'Q100', f'regionkort: gruppen paras med området som flest enheter hör till: {rk["grupper"]}')
        check(hl.regionkort_alla_qids(rk) == (['Q4'], ['Q100']), f'regionkort: qids {hl.regionkort_alla_qids(rk)}')
        # huvudsvaret
        b = lambda q, eg, v, **x: dict({'q': {'value': wd + q}, 'egenskap': {'value': eg}, 'varde': {'value': v}}, **{k: {'value': w} for k, w in x.items()})
        fil = 'http://commons.wikimedia.org/wiki/Special:FilePath/'
        (tmp / (hl.REGIONKORT_SVAR + '-1.json')).write_text(json.dumps({'results': {'bindings': [
            b('Q4', 'namn:en', 'Allier'), b('Q4', 'namn:fr', 'Allier'), b('Q4', 'officiellt:fr', 'Département de l\'Allier'), b('Q4', 'P300', 'FR-03'),
            b('Q4', 'P625', 'Point(3.1 46.4)'), b('Q4', 'P31', wd + 'Q6465'),
            b('Q4', 'P41', fil + 'Drapeau%20Allier.svg', rang=rang + 'NormalRank'), b('Q4', 'P41', fil + 'Gammal.svg', rang=rang + 'NormalRank', slut='1900-01-01T00:00:00Z'),
            b('Q4', 'P41', fil + 'Fel.svg', rang=rang + 'DeprecatedRank'), b('Q4', 'P94', fil + 'Blason%20Allier.svg', rang=rang + 'PreferredRank'),
            b('Q4', 'wiki:sv', 'https://sv.wikipedia.org/wiki/Allier'), b('Q4', 'wiki:fr', 'https://fr.wikipedia.org/wiki/Allier_(d%C3%A9partement)'),
            b('Q3', 'namn:sv', 'Ain'), b('Q3', 'wiki:en', 'https://en.wikipedia.org/wiki/Ain')]}}), encoding='utf-8')
        (tmp / (hl.REGIONKORT_GRUPPER + '-1.json')).write_text(json.dumps({'results': {'bindings': [
            b('Q100', 'namn:en', 'Auvergne'), b('Q100', 'namn:sv', 'Auvergne'), b('Q100', 'wiki:en', 'https://en.wikipedia.org/wiki/Auvergne_(region)')]}}), encoding='utf-8')
        svar = hl.regionkort_alla_svar(tmp, rk)
        s = svar['Q4']
        check([f['commons'] for f in s['flaggor']] == ['File:Drapeau Allier.svg', 'File:Gammal.svg'] and [v['commons'] for v in s['vapen']] == ['File:Blason Allier.svg'],
              f'regionkort: gällande flagga först, utfasad bort: {s["flaggor"]}')
        check(s['P300'] == ['FR-03'] and s['koord'] == 'Point(3.1 46.4)' and s['wiki'] == {'sv': 'Allier', 'fr': 'Allier (département)'}, f'regionkort: egenskaperna {s}')
        check(hl.regionkort_artikel(s) == ('sv', 'Allier') and hl.regionkort_artikel(svar['Q100']) == ('en', 'Auvergne (region)'), 'regionkort: engelska först, annars sv, de, es, fr')
        check(hl.regionkort_artikel(None, 'http://en.wikipedia.org/wiki/Kisumu_County') == ('en', 'Kisumu County') and hl.regionkort_artikel({'wiki': {}}) is None
              and hl.regionkort_artikel(None) is None, 'regionkort: Natural Earths länk bara när Wikidata-posten saknas')
        check(hl.wikipedia_url_sprak('sv', 'Allier').startswith('https://sv.wikipedia.org/w/api.php?') and hl.wikipedia_url_sprak('en', 'Allier') == hl.wikipedia_url('Allier')
              and hl.wikipedia_filnamn_sprak('en', 'Allier') == hl.wikipedia_filnamn('Allier') and hl.wikipedia_filnamn_sprak('sv', 'Allier').startswith('wikipedia-sv__'),
              'regionkort: artikeladress och filnamn per språk')
        mal = hl.regionkort_mal(rk)
        media = hl.regionkort_media_poster(mal, svar, annan={hl.wikipedia_url('Auvergne (region)'): 'lander-2/x.json'})
        refs = [p['ref'] for p in media]
        check('File:Blason Allier.svg' in refs and hl.wikipedia_url_sprak('sv', 'Allier') in refs and hl.wikipedia_url('Kisumu County') in refs
              and hl.wikipedia_url('Auvergne (region)') not in refs, f'regionkort: artiklar och emblem, men inte det som redan finns i en annan mapp: {refs}')
        # namn: Wikidata, Natural Earth, engelska, lokalt
        namn, kalla, lokalt = hl.regionnamn({'sv': 'Ne-sv', 'lokalt': 'Lokal'}, {'namn': {'en': 'En', 'fr': 'Fr'}, 'officiellt': {'ar': 'Arabiskt'}, 'inhemskt': {}})
        check(namn == {'sv': 'Ne-sv', 'en': 'En', 'de': 'En', 'es': 'En', 'fr': 'Fr'} and kalla == {'sv': 'natural-earth', 'en': 'wikidata', 'de': 'engelska', 'es': 'engelska', 'fr': 'wikidata'}
              and lokalt == 'Arabiskt', f'regionkort: namnordning {namn} {kalla}')
        namn, kalla, _ = hl.regionnamn({'lokalt': 'Lokal'}, None)
        check(namn == {l: 'Lokal' for l in hl.SPRAK} and set(kalla.values()) == {'lokalt'}, 'regionkort: bara lokalt namn finns')
        check(hl.regionnamn({}, None)[0] == {}, 'regionkort: inget namn alls')
        # manifest
        index = {'filer': [{'ref': 'File:Blason Allier.svg', 'status': 'ok', 'fil': 'Q4__Blason_Allier.svg'},
                           {'ref': hl.wikipedia_url_sprak('sv', 'Allier'), 'status': 'ok', 'fil': 'wikipedia-sv__Allier.json'}]}
        m = hl.skriv_regionkort_manifest(tmp, rk, index, {hl.wikipedia_url('Auvergne (region)'): 'lander-2/wikipedia__Auvergne_(region).json'}, idag='2026-12-15', minst=2)
        r = {x['adm1']: x for x in m['regioner']}
        check(m['schema'] == 'historia-globen/regionkort-inkommande@1' and set(r) == {'FRA-2', 'KEN-1', 'FRA:Auvergne'}, f'regionkort: manifestets regioner {sorted(r)}')
        check(r['FRA-2']['artikel'] == {'sprak': 'sv', 'titel': 'Allier', 'fil': 'wikipedia-sv__Allier.json'} and r['FRA-2']['vapen'][0]['fil'] == 'Q4__Blason_Allier.svg'
              and r['FRA-2']['flaggor'][0]['fil'] is None, f'regionkort: artikel och emblem med filen: {r["FRA-2"]["artikel"]}')
        check(r['FRA:Auvergne']['grupp'] is True and r['FRA:Auvergne']['artikel']['var'] == 'annan mapp' and r['FRA:Auvergne']['artikel']['fil'].startswith('lander-2/'),
              f'regionkort: gruppens artikel finns i en annan mapp: {r["FRA:Auvergne"]["artikel"]}')
        k = m['kontroll']
        check(k['utanWikidata'] == ['KEN-1'] and 'KEN-1' in k['utanArtikel'] and k['gruppUtanWikidata'] == [] and 'FRA-2' in k['namnReserv']['de'], f'regionkort: kontrollrutan {k}')
        check(r['KEN-1']['namn']['en'] == 'Kisumu' and r['KEN-1']['namnKalla']['en'] == 'natural-earth' and r['KEN-1']['lokaltNamn'] == 'Kisumu kaunti',
              f'regionkort: namn utan Wikidata-post {r["KEN-1"]["namn"]}')
        check(len(m['sparqlFiler']) == 3, f'regionkort: tre SPARQL-filer {m["sparqlFiler"]}')
        # redan hämtade i en annan mapp
        (tmp / 'lander-2').mkdir()
        (tmp / 'lander-2' / 'a.json').write_text('{}', encoding='utf-8')
        (tmp / 'lander-2' / 'index.json').write_text(json.dumps({'schema': hl.SCHEMA, 'filer': [{'ref': 'r1', 'status': 'ok', 'fil': 'a.json'}, {'ref': 'r2', 'status': 'ok', 'fil': 'saknas.json'}]}), encoding='utf-8')
        check(hl.redan_hamtade_filer(tmp) == {'r1': 'lander-2/a.json'} and hl.redan_hamtade_filer(tmp, utom='lander-2') == {}, 'regionkort: redan hämtat i en annan mapp')


def jordens_historia():
    """--jordens-historia: PBDB-adresserna, temat med artiklarna och manifestet med licensen ur varje svar."""
    poster = hl.pbdb_poster()
    check(len(poster) == 1 + 2 * len(hl.PBDB_GRUPPER) and all(p['ref'].startswith(hl.PBDB) and 'datainfo' in p['ref'] for p in poster),
          'jord: tidsskalan och två filer per grupp, alla med licensen (datainfo)')
    check(len({p['filnamn'] for p in poster}) == len(poster), 'jord: unika filnamn')
    t = hl.jord_teman()
    check(t[0]['issue'] == 3206 and t[0]['titlar'] == list(hl.JORD_TITLAR) and not t[0]['qids'], 'jord: händelserna som tema')
    with tempfile.TemporaryDirectory() as tmp:
        mapp = Path(tmp)
        (mapp / 'pbdb-tidsskala.json').write_text(json.dumps({'data_license': 'Creative Commons CC0', 'license_url': 'u',
                                                              'records': [{}, {}]}), encoding='utf-8')
        hl.skriv_jord_manifest(mapp, {'filer': [{'ref': poster[0]['ref'], 'status': 'ok', 'fil': 'pbdb-tidsskala.json'}]}, idag='2026-12-10')
        m = json.loads((mapp / hl.JORD_MANIFEST).read_text(encoding='utf-8'))
        check(m['pbdb'][0]['licens'] == 'Creative Commons CC0' and m['pbdb'][0]['poster'] == 2 and m['pbdb'][1]['fil'] is None,
              f'jord: manifestet anger licens och antal: {m["pbdb"][:2]}')


def jordens_arter():
    """--jordens-arter: släktena i urvalet blir ett tema med bara Wikipedia- och Wikidata-frågor (ingen PBDB)."""
    t = hl.jord_arter_teman()
    namn = t[0]['titlar']
    ur_filen = [a['namn'] for a in json.loads((ROOT / hl.JORD_ARTER_FIL).read_text(encoding='utf-8'))['arter']]
    check(len(t) == 1 and t[0]['issue'] == 52 and t[0]['fil'] == hl.JORD_ARTER_FIL and not t[0]['qids'], 'arter: ett tema för #52')
    check(namn == ur_filen and len(namn) == len(set(namn)) >= 30, f'arter: släktena ur urvalsfilen, unika: {len(namn)}')
    poster = hl.tema_poster(t)
    check(len(poster) == len(hl.tema_bitar(t)) + len(namn), f'arter: SPARQL-bitarna och en artikel per släkte: {len(poster)}')
    check(not any(hl.PBDB in p['ref'] for p in poster), 'arter: PBDB hämtas inte om')
    check(all(p['typ'] == 'json' for p in poster), 'arter: bara JSON-svar (frågor och artiklar) i första varvet')
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        try:
            hl.jord_arter_teman(rot)
            check(False, 'arter: saknad urvalsfil ska ge fel')
        except ValueError as e:
            check('git pull' in str(e), f'arter: felet säger vad användaren gör: {e}')
        (rot / 'data' / 'utkast' / 'jordens-historia').mkdir(parents=True)
        fil = rot / hl.JORD_ARTER_FIL
        fil.write_text(json.dumps({'arter': [{'namn': 'Tyrannosaurus'}, {'namn': 'Iguanodon'}, {'namn': 'Tyrannosaurus'}, {}]}), encoding='utf-8')
        check(hl.jord_arter_teman(rot)[0]['titlar'] == ['Tyrannosaurus', 'Iguanodon'], 'arter: dubbletter och poster utan namn tas bort')
        fil.write_text(json.dumps({'arter': []}), encoding='utf-8')
        try:
            hl.jord_arter_teman(rot)
            check(False, 'arter: tom lista ska ge fel')
        except ValueError as e:
            check('inga släkten' in str(e), f'arter: tom lista ger fel: {e}')
    check('--jordens-arter' in hl.__doc__, 'arter: lägesraden finns i hjälptexten')
    prov_allt_kvar()
    prov_ljud_i_urls()


def prov_ljud_i_urls():
    """#4666: en --urls-lista (hamta-kvar) med ljudfiler och en API-fråga, utan --original."""
    api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=File%3AA.ogg'
    check(hl.ar_api_fraga(api), 'ljud: en API-fråga känns igen')
    for url in ('https://example.com/w/api.php?format=json', 'https://commons.wikimedia.org/wiki/A?format=json',
                'https://commons.wikimedia.org/w/api.php?action=query'):
        check(not hl.ar_api_fraga(url), f'ljud: {url} är ingen JSON-fråga')
    ogg = b'OggS' + b'0' * 100
    original = hl.filepath_url('File:A.ogg')
    with tempfile.TemporaryDirectory() as tmp:
        lista = Path(tmp) / 'l.txt'
        lista.write_text(f'{api}\tlicenser.json\nFile:A.ogg\ta-sv.ogg\nFile:B.ogg\tb-sv.ogg\n', encoding='utf-8')
        h, t, _ = hamtare({api: (200, {}, b'{"query": {}}'), original: (200, {}, ogg), hl.filepath_url('File:B.ogg'): (200, {}, PNG)})
        index = hl.kor(hl.las_urls(lista), Path(tmp) / 'ut', h, paus=0, logg=lambda *a: None)
        filer = {f['ref']: f for f in index['filer']}
        check(filer[api].get('fil') == 'licenser.json', f'ljud: API-svaret sparas som JSON: {filer[api]}')
        check(filer['File:A.ogg'].get('fil') == 'a-sv.ogg', f'ljud: ljudfilen sparas: {filer["File:A.ogg"]}')
        check(filer['File:B.ogg']['status'] == 'ej hämtad', 'ljud: en bild i stället för ljud räknas inte som hämtad')
        check(not any('width=' in u for u, _ in t.anrop), 'ljud: ljud hämtas aldrig som miniatyr')


def prov_allt_kvar():
    """--allt-kvar: ett kommando för allt som väntar; omgångar vars gren finns hoppas över; listor i hamta-kvar/ blir --urls-omgångar."""
    fasta = [n for n, _, _ in hl.ALLT_KVAR]
    check(len(set(fasta)) == len(fasta), 'allt-kvar: omgångarnas namn är unika')
    ljud = [(n, arg) for n, arg, _ in hl.ALLT_KVAR if n == 'ljud-2']
    check(len(ljud) == 1 and '--original' in ljud[0][1] and ljud[0][1][ljud[0][1].index('--lista') + 1] == 'data/utkast/ljud/hamta-2.txt',
          'allt-kvar: ljudomgången hämtar originalfilerna ur data/utkast/ljud/hamta-2.txt (#4199)')
    check((ROOT / 'data/utkast/ljud/hamta-2.txt').is_file(), 'allt-kvar: listan för ljudomgången finns')
    check(all(re.fullmatch(r'[\w\-]+', n) for n in fasta), 'allt-kvar: namnen går att använda som gren')
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp)
        check([n for n, _, _ in hl.allt_kvar_steg(rot)] == fasta, 'allt-kvar: utan listor körs bara den fasta listan')
        (rot / hl.ALLT_KVAR_MAPP).mkdir(parents=True)
        (rot / hl.ALLT_KVAR_MAPP / 'kartor-loc.txt').write_text('https://example.org/a.jpg\ta.jpg\n', encoding='utf-8')
        (rot / hl.ALLT_KVAR_MAPP / 'README.md').write_text('inte en lista', encoding='utf-8')
        steg = hl.allt_kvar_steg(rot)
        check(len(steg) == len(fasta) + 1, 'allt-kvar: bara *.txt räknas')
        (rot / hl.ALLT_KVAR_MAPP / 'tom.bildsok').write_text('# inget än\n', encoding='utf-8')
        (rot / hl.ALLT_KVAR_MAPP / 'fest-1.bildsok').write_text('# rubrik\nhandelse-a  # notis\n\nhandelse-b\nhandelse-a\n', encoding='utf-8')
        bild = hl.allt_kvar_steg(rot)[len(steg):]
        check([n for n, _, _ in bild] == ['fest-1'] and bild[0][1][:2] == ['--bildsok', 'handelse-a,handelse-b'],
              f'allt-kvar: varje .bildsok blir en --bildsok-omgång, en tom lista hoppas över: {bild}')
        check(steg[-1][0] == 'kartor-loc' and steg[-1][1][0] == '--urls', f'allt-kvar: varje .txt blir en --urls-omgång: {steg[-1]}')
    listor = sorted((ROOT / hl.ALLT_KVAR_MAPP).glob('*.bildsok'))
    for f in listor:
        ids = hl.las_bildsok_lista(f)
        check(bool(hl.INDATA_NAMN.fullmatch(f.stem)) and bool(ids), f'allt-kvar: {f.name} har ett namn som går att använda och minst ett id')
        try:
            hl.bildsok_handelser(','.join(ids))
            fel = None
        except ValueError as e:
            fel = e
        check(fel is None, f'allt-kvar: alla händelser i {f.name} finns: {fel}')
    namn = [n for n, _, _ in hl.allt_kvar_steg()]
    check(len(set(namn)) == len(namn), 'allt-kvar: ingen lista har samma namn som en annan omgång')
    korda = []

    def falsk_kor(argv2):
        korda.append(argv2)
        return 1 if argv2[1] == fasta[1] else 0

    def tyst(**kw):
        gamla, ut = sys.stdout, io.StringIO()
        sys.stdout = ut
        try:
            kod = hl.allt_kvar_main(kor_steg=falsk_kor, **kw)
        finally:
            sys.stdout = gamla
        return kod, ut.getvalue()

    kod, text = tyst(argv=['--allt-kvar', '--torr'], frag_gren=lambda n: n == fasta[0])
    check(kod == 0 and not korda, f'allt-kvar: --torr kör ingenting: {kod} {korda}')
    check('hoppas över' in text and 'skulle köras' in text, 'allt-kvar: --torr visar både hoppade och väntande omgångar')
    kod, _ = tyst(argv=['--allt-kvar'], frag_gren=lambda n: n == fasta[0])
    # listorna i data/utkast/hamta-kvar/ får finnas utan att provet faller: bara de fasta omgångarna jämförs
    check([k[1] for k in korda if k[1] in fasta] == fasta[1:], f'allt-kvar: en gren som finns körs inte, resten körs: {korda}')
    check(kod == 1, 'allt-kvar: en omgång som inte blev helt klar ger kod 1')
    check(all('--push' not in k for k in korda), 'allt-kvar: utan --push pushas inget')
    korda.clear()
    kod, text = tyst(argv=['--allt-kvar'], frag_gren=lambda n: None)
    check([k[1] for k in korda if k[1] in fasta] == fasta and 'Kunde inte fråga GitHub' in text, 'allt-kvar: går grenen inte att fråga körs alla omgångar, med varning')
    check('--allt-kvar' in hl.__doc__, 'allt-kvar: läget finns i hjälptexten')

    prov_indata()

    # ljud_in.py (#2628) provas här, så att det körs i samma CI-steg
    r = subprocess.run([sys.executable, '-I', str(ROOT / 'tests' / 'ljud-in-test.py')], capture_output=True, text=True)
    check(r.returncode == 0, f'ljud-in-test: {r.stdout.strip()} {r.stderr.strip()}')


def prov_indata():
    """Indatakontrollen för arbetsflödet "Hämta allt kvar" (#4498)."""
    for url in ('https://commons.wikimedia.org/wiki/File:A.jpg', 'https://upload.wikimedia.org/wikipedia/commons/a/ab/A.jpg',
                'https://www.wikidata.org/wiki/Q1', 'https://query.wikidata.org/sparql?query=x', 'https://sv.wikipedia.org/wiki/A',
                'https://en.m.wikipedia.org/wiki/A', 'https://zh-yue.wikipedia.org/wiki/A', 'https://wikipedia.org/wiki/A'):
        check(hl.tillaten_adress(url), f'indata: {url} ska tillåtas')
    for url in ('http://commons.wikimedia.org/a.jpg', 'https://example.com/a.jpg', 'https://commons.wikimedia.org.example.com/a',
                'https://evilwikipedia.org/a', 'https://user@commons.wikimedia.org/a', 'https://commons.wikimedia.org:8443/a',
                'https://example.com\\@commons.wikimedia.org/a', 'https://example.com#@commons.wikimedia.org',
                'https://commons.wikimedia.org\n.example.com/a', 'file:///etc/passwd', 'https://169.254.169.254/x', 'https://[::1/a'):
        check(not hl.tillaten_adress(url), f'indata: {url!r} ska avvisas')

    u = 'https://upload.wikimedia.org/x/A.jpg'
    check(hl.tolka_adresser(f'{u} a File:B.jpg\n{u}?2\tc.jpg') == [(u, 'a'), ('File:B.jpg', None), (f'{u}?2', 'c.jpg')],
          'indata: adresser delas vid blanksteg, med valfritt filnamn')
    for text in ('namn-utan-adress', f'{u} a b', f'{u} ../a', f'{u} $(id)', f'{u} --push', 'https://example.com/a',
                 'http://upload.wikimedia.org/a', 'ftp://upload.wikimedia.org/a', ' '.join([u] * 201)):
        try:
            hl.tolka_adresser(text)
        except ValueError:
            pass
        else:
            check(text.startswith(f'{u} --push'), f'indata: adresser {text[:60]!r} ska avvisas')

    def fel(env):
        try:
            hl.tolka_indata(env)
        except ValueError:
            return True
        return False

    for env in ({'LAGE': 'x'}, {'LAGE': 'artbilder', 'NAMN': 'a b'}, {'LAGE': 'artbilder', 'NAMN': '../a'},
                {'LAGE': 'artbilder', 'NAMN': '-a'}, {'LAGE': 'artbilder', 'NAMN': '_cache'}, {'LAGE': 'artbilder', 'NAMN': 'main'},
                {'LAGE': 'artbilder', 'NAMN': 'a$(id)'}, {'LAGE': 'artbilder', 'URVAL': 'alla'}, {'LAGE': 'allt-kvar', 'NAMN': 'a'},
                {'LAGE': 'artbilder', 'ADRESSER': u}, {'LAGE': 'urls'}, {'LAGE': 'bildsok'}, {'LAGE': 'bildsok', 'URVAL': '--push'},
                {'LAGE': 'huvudstader', 'URVAL': 'data/sources.json'}, {'LAGE': 'bildkandidater', 'URVAL': 'Mars'},
                {'LAGE': 'figurbilder', 'URVAL': 'alla'}, {'LAGE': 'figurbilder', 'NAMN': '../a'}, {'LAGE': 'figurbilder', 'ADRESSER': u}):
        check(fel(env), f'indata: {env} ska avvisas')
    fb = hl.tolka_indata({'LAGE': 'figurbilder', 'NAMN': 'figurbilder-1', 'TORR': 'false'})
    check(fb['lage'] == 'figurbilder' and hl.indata_argv(fb) == ['--namn', 'figurbilder-1', '--figurbilder'] and not fb['torr'], 'indata: läget figurbilder')
    pb = hl.tolka_indata({'LAGE': 'personbilder', 'NAMN': 'personbilder-1', 'TORR': 'false'})
    check(pb['lage'] == 'personbilder' and hl.indata_argv(pb) == ['--namn', 'personbilder-1', '--personbilder'], 'indata: läget personbilder')
    try:
        hl.tolka_indata({'LAGE': 'personbilder', 'URVAL': 'alla'})
        check(False, 'indata: personbilder tar inget urval')
    except ValueError:
        pass
    check(hl.tolka_indata({'LAGE': 'figurbilder'})['namn'].startswith('figurbilder-'), 'indata: figurbilder får ett namn med tid')
    utdata = []
    hl.indata_visa(fb, logg=utdata.append)
    check(utdata and 'har en 3D-figur' in utdata[0], f'indata: torrkörning av figurbilder: {utdata[:1]}')
    ab = hl.tolka_indata({'LAGE': 'artikelbilder', 'NAMN': 'artikelbilder-1', 'TORR': 'false'})
    check(hl.indata_argv(ab) == ['--namn', 'artikelbilder-1', '--figurbilder', '--artikelbilder'], 'indata: läget artikelbilder')
    try:
        hl.tolka_indata({'LAGE': 'artikelbilder', 'URVAL': 'alla'})
        check(False, 'indata: artikelbilder tar inget urval')
    except ValueError:
        pass
    check(hl.tolka_indata({})['torr'] and hl.tolka_indata({'TORR': 'true'})['torr'] and not hl.tolka_indata({'TORR': 'false'})['torr'],
          'indata: bara TORR=false hämtar')

    def kor_indata(env, finns=()):
        korda, rader, grenar = [], [], set(finns)

        def kor(argv):
            korda.append(argv)
            if '--urls' in argv:
                korda.append(Path(argv[argv.index('--urls') + 1]).read_text(encoding='utf-8'))
            if '--push' in argv and '--namn' in argv:
                grenar.add(argv[argv.index('--namn') + 1])
            return 0
        kod = hl.indata_main(env, kor=kor, frag_gren=lambda n: n in grenar, logg=rader.append)
        return kod, korda, '\n'.join(rader)

    kod, korda, text = kor_indata({'LAGE': 'urls', 'NAMN': 'prov', 'ADRESSER': f'{u} a', 'TORR': 'false'})
    check(kod == 1 and '--bara-wikimedia' in korda[0] and '--push' in korda[0] and korda[1] == f'{u}\ta\n',
          f'indata: urls kör --urls med värdkontroll: {korda}')
    check('Pushade grenar: inkommande/prov' in text and 'git fetch origin inkommande/prov' in text, f'indata: sammanfattningen: {text}')
    for env in ({'LAGE': 'urls', 'ADRESSER': u}, {'LAGE': 'artbilder'}, {'LAGE': 'huvudstader'},
                {'LAGE': 'bildsok', 'URVAL': 'alla'}, {'LAGE': 'bildkandidater', 'URVAL': 'Asien'}):
        kod, korda, text = kor_indata(dict(env, TORR='true'))
        check(kod == 0 and not korda and 'Torr körning' in text, f'indata: torr körning av {env} hämtar inget: {kod} {text[:200]}')
    kod, korda, text = kor_indata({'LAGE': 'artbilder', 'NAMN': 'prov', 'TORR': 'false'}, finns=['prov'])
    check(kod == 0 and not korda and 'hoppas över' in text, 'indata: en gren som finns hoppas över')
    kod, korda, text = kor_indata({'TORR': 'true'})
    check(korda == [['--allt-kvar', '--torr']], f'indata: allt-kvar torr: {korda}')
    kod, korda, text = kor_indata({'LAGE': 'urls', 'ADRESSER': 'https://example.com/a', 'TORR': 'false'})
    check(kod == 2 and not korda and 'Sammanfattning:' in text, 'indata: fel indata kör ingenting')

    # --bara-wikimedia: en omdirigering utanför listan följs inte, och en lista med andra värdar avvisas
    omdir = hl._BaraTillatnaOmdirigeringar()
    req = urllib.request.Request(u)
    check(omdir.redirect_request(req, None, 302, '', {}, 'https://example.com/a') is None, 'indata: omdirigering utåt följs inte')
    check(omdir.redirect_request(req, None, 302, '', {}, u + '?x') is not None, 'indata: omdirigering inom listan följs')
    with tempfile.TemporaryDirectory() as tmp:
        fil = Path(tmp) / 'u.txt'
        fil.write_text('https://example.com/a.jpg\n', encoding='utf-8')
        try:
            with contextlib.redirect_stderr(io.StringIO()):
                hl.main(['--namn', 'prov', '--urls', str(fil), '--bara-wikimedia', '--ut', tmp])
        except SystemExit as e:
            check(e.code == 2, 'indata: --bara-wikimedia avvisar andra värdar')
        else:
            check(False, 'indata: --bara-wikimedia avvisar andra värdar')

    prov_webbsida_och_mp3()
    prov_sammanfattning()

    # arbetsflödet: fälten får bara nå skalet som miljövariabler, och bara workflow_dispatch
    flode = (ROOT / '.github' / 'workflows' / 'hamta-kvar.yml').read_text(encoding='utf-8')
    kod_ = flode.split('        run: |\n', 1)[1].split('\n  sprakljud:\n', 1)[0]
    check('${{' not in kod_, 'indata: ingen ${{ }} i run-blocket')
    check('pull_request_target:' not in flode and 'schedule:' not in flode and 'secrets.' not in flode,
          'indata: bara workflow_dispatch, inga hemligheter')
    check("github.ref == 'refs/heads/main' || inputs.torr" in flode, 'flöde: från en annan gren än main går bara en torr körning')
    ljudjobb = flode.split('\n  sprakljud:\n', 1)[1]
    check('needs: hamta' in ljudjobb and "github.ref == 'refs/heads/main'" in ljudjobb and '!inputs.torr' in ljudjobb
          and 'uses: ./.github/workflows/hamta-sprakljud.yml' in ljudjobb, 'flöde: språkljuden tas efter omgångarna, i samma knapptryck')
    ljudflode = (ROOT / '.github' / 'workflows' / 'hamta-sprakljud.yml').read_text(encoding='utf-8')
    check('  workflow_call:\n' in ljudflode, 'flöde: språkljuden går att köra från Hämta allt kvar')


def prov_webbsida_och_mp3():
    """#3204: webbsidor sparas när listan säger .html, en webbläsarkontroll gör det aldrig. #4723: en för stor ljudfil tas som mp3."""
    sida = b'<!DOCTYPE html>\n<html lang="en"><head><title>Pomare</title></head></html>'
    kontroll = b'<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title>'
    check(hl.htmltyp(sida) == 'html' and hl.htmltyp(kontroll) is None and hl.htmltyp(PNG) is None, 'webbsida: känns igen, kontrollsidan avvisas')
    ok, nekad, utan = 'https://example.org/a', 'https://teara.govt.nz/b', 'https://example.org/c'
    flac = 'File:Chopin - Nocturne (Frank Levy).flac'
    mp3 = hl.mp3_url(flac)
    check(mp3.startswith('https://upload.wikimedia.org/wikipedia/commons/transcoded/') and mp3.endswith('.flac.mp3'), f'mp3: {mp3}')
    check(hl.tillaten_adress(mp3), 'mp3: adressen är tillåten')
    with tempfile.TemporaryDirectory() as tmp:
        lista = Path(tmp) / 'l.txt'
        lista.write_text(f'{ok}\ta.html\n{nekad}\tb.html\n{utan}\tc\n{flac}\tchopin.flac\n', encoding='utf-8')
        h, t, _ = hamtare({ok: (200, {}, sida), nekad: (403, {'cf-mitigated': 'challenge'}, b''), utan: (200, {}, sida),
                           hl.filepath_url(flac): (200, {'content-length': '61000000'}, b'fLaC' + b'0' * 2_000_000),
                           mp3: (200, {}, b'ID3' + b'0' * 100)})
        h.max_mb = 1
        filer = {f['ref']: f for f in hl.kor(hl.las_urls(lista), Path(tmp) / 'ut', h, paus=0, logg=lambda *a: None)['filer']}
        huvuden = {u: hu for u, hu in t.anrop}
    check(filer[ok].get('fil') == 'a.html', f'webbsida: sparas: {filer[ok]}')
    check('webbläsarkontroll' in filer[nekad]['skal'] and hl.saknas_orsak(filer[nekad]['skal']) == 'hemifran', f'webbsida: 403: {filer[nekad]}')
    check(filer[utan]['status'] == 'ej hämtad', 'webbsida: utan .html i listan sparas ingen webbsida')
    check(filer[flac].get('fil') == 'chopin.mp3' and 'mp3-version' in filer[flac]['hamtad_som'], f'mp3: för stort original ger mp3: {filer[flac]}')
    check('text/html' in huvuden[ok].get('Accept', '') and huvuden[ok]['User-Agent'] == hl.USER_AGENT, 'webbsida: ärlig User-Agent och Accept')
    check('Accept' not in huvuden[mp3], 'webbsida: Accept skickas bara för webbsidor')


def prov_sammanfattning():
    """Körningens sida: grenar, orsaker och kommandon, och kod 0 när inget nytt finns att läsa in."""
    for skal, vantat in (('adress: HTTP 403', 'hemifran'), ('original: HTTP 429 efter 3 försök', 'igen'), ('avbröts: HTTP 429', 'igen'),
                         ('nätfel (URLError) efter 3 försök', 'igen'), ('adress: HTTP 404', 'agent'), ('filen är större än 50 MB', 'agent')):
        check(hl.saknas_orsak(skal) == vantat, f'sammanfattning: {skal} är {vantat}')

    def kor_allt(utfall, finns=()):
        """utfall: {omgång: (pushas, [(ref, skäl eller None)])}; alla andra omgångar finns redan."""
        namn = [n for n, _, _ in hl.allt_kvar_steg()]
        grenar = set(namn) - set(utfall) | set(finns)

        def kor(argv):
            grenar.update(n for n, (pushas, _) in utfall.items() if pushas)
            return int(any(s for _, filer in utfall.values() for _, s in filer))

        def las(n):
            return {'filer': [{'ref': a, 'status': 'ej hämtad' if s else 'ok', 'skal': s} for a, s in utfall[n][1]]}
        with tempfile.TemporaryDirectory() as tmp:
            sida = Path(tmp) / 's.md'
            kod = hl.indata_main({'TORR': 'false', 'GITHUB_STEP_SUMMARY': str(sida)}, kor=kor, frag_gren=lambda n: n in grenar,
                                 logg=lambda *a: None, las=las)
            return kod, sida.read_text(encoding='utf-8')

    kod, text = kor_allt({})
    check(kod == 0 and 'Inga nya grenar' in text and 'Inget saknas' in text, f'sammanfattning: inget nytt är grönt: {kod} {text}')
    te = 'https://teara.govt.nz/en/x'
    kod, text = kor_allt({'ljud': (False, [(te, 'adress: HTTP 403')])})
    check(kod == 0 and 'python3 tools/hamta_lokalt.py --allt-kvar --push' in text and f'\n{te}\n' in text and 'teara.govt.nz (stoppar alltid' in text,
          f'sammanfattning: bara 403 är grönt, med kommando och adress: {kod} {text}')
    kod, text = kor_allt({'ljud': (True, [('File:A.ogg', None), ('File:B.ogg', 'original: HTTP 429 efter 3 försök')])})
    check(kod == 1 and '```\ninkommande/ljud\n```' in text and '--namn ljud-rest --original --lista data/utkast/ljud/hamta.txt --push' in text
          and 'rött med avsikt' in text, f'sammanfattning: ny gren är röd, och resten har ett kommando: {kod} {text}')
    kod, text = kor_allt({'ljud': (False, [('File:B.ogg', 'original: HTTP 429 efter 3 försök')])})
    check(kod == 1 and 'Run workflow' in text, 'sammanfattning: 429 utan gren: kör igen')
    for gren, rubrik in ((False, 'Run workflow'), (True, 'Listan behöver rättas')):
        rader = hl.stoppade_sokningar({'sokning_stoppad': ['nauryz']}, gren)
        text = hl.skriv_sammanfattning([{'namn': 'fest', 'arg': [], 'fanns': False, 'gren': gren, 'ej': rader, 'trasig': False}])
        check('nauryz' in text and rubrik in text and 'Inget saknas' not in text, f'sammanfattning: en stoppad bildsökning syns (gren {gren}): {text}')
    kod, text = kor_allt({'ljud': (False, [('File:A.ogg', None)])})
    check(kod == 1 and 'Gick fel' in text, 'sammanfattning: hämtat men inte pushat är ett fel')
    kod, text = kor_allt({'ljud': (False, [('File:<b>`x`.ogg', 'HTTP 404\n# rubrik')])})
    check(kod == 1 and '<b>' not in text and '\n# rubrik' not in text and 'Listan behöver rättas' in text, 'sammanfattning: text från nätet blir ofarlig')


if __name__ == '__main__':
    main()
