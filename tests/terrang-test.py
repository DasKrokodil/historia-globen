#!/usr/bin/env python3
"""Prov för --kvar och --visa-kvar i tools/terrang.py (#3018). Inget nätverk och ingen reliefbild: bara urvalet av platser,
varningen för delvis överlapp och att --visa-kvar och felanropen avslutas innan något hämtas."""
import contextlib
import importlib.util
import io
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('terrang', ROOT / 'tools' / 'terrang.py')
t = importlib.util.module_from_spec(spec)
spec.loader.exec_module(t)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


def plats(pid, w, s, e, n, typ='country'):
    """En plats med en kvadratisk gräns [väst, syd, öst, nord] i grader (nära ekvatorn: marginalen räknas i grader)."""
    return {'id': pid, 'type': typ, 'boundary': {'geometry': {'type': 'MultiPolygon',
                                                               'coordinates': [[[[w, s], [e, s], [e, n], [w, n], [w, s]]]]}}}


def main():
    # Marginalen (0,5 av längsta sidan åt varje håll, #3018) gör ramen 2 L för en gräns på L grader (vid ekvatorn, där cos är 1)
    places = {p['id']: p for p in [
        plats('liten', 0, 0, 2, 2),             # ram cirka 3,2°: under 5
        plats('fem', 10, 0, 13.2, 3.2),         # cirka 5,1°
        plats('sex', 20, 0, 24, 4, 'landskap'), # cirka 6,4°
        plats('tio', 30, 0, 36, 6),             # cirka 9,6°
        plats('stor', 50, 0, 60, 10),           # ram cirka 20°: över 15 men under 45, landet är 10° (får platsens karta)
        plats('enorm', 70, 0, 90, 20),          # landet är 20°: över 15 grader på marken, får globflyget och ingen skiva
    ]}
    kvar = t.kvar_platser(places, set(), antal=None)
    check([i for i, _ in kvar] == ['fem', 'sex', 'tio', 'stor'], f'kvar: bara ramar på 5–45 grader och platser under 15 grader på marken, minst först: {kvar}')
    check([i for i, _ in t.kvar_platser(places, set(), antal=2)] == ['fem', 'sex'], 'kvar: antal begränsar omgången')
    check([i for i, _ in t.kvar_platser(places, {'fem'}, antal=None)] == ['sex', 'tio', 'stor'], 'kvar: de som har terräng räknas bort')
    check([i for i, _ in t.kvar_platser(places, set(), antal=None, typ='country')] == ['fem', 'tio', 'stor'], 'kvar: --typ')
    check(t.kvar_platser(places, {'fem', 'sex', 'tio', 'stor'}, antal=None) == [], 'kvar: tomt när allt är gjort')
    check([i for i, _ in t.kvar_platser({**places, 'utan': {'id': 'utan', 'type': 'country'}}, set(), antal=None)] == ['fem', 'sex', 'tio', 'stor'],
          'kvar: en plats utan gräns hoppas över')
    check(all(5 <= s <= 45 for _, s in kvar), 'kvar: spannet anges i grader')
    check(t.markstorlek(places['stor']) < 15 < t.markstorlek(places['enorm']), 'markstorlek: landets ruta på marken avgör om platsen får platsens karta')

    # Terrängfilerna som redan finns: -small räknas inte som en egen plats
    with tempfile.TemporaryDirectory() as tmp:
        for namn in ('terrang-a.webp', 'terrang-a-small.webp', 'terrang-b-c.webp', 'annan-d.webp'):
            (Path(tmp) / namn).write_bytes(b'x')
        check(t.har_terrang(tmp) == {'a', 'b-c'}, f'har_terrang: {t.har_terrang(tmp)}')

    # Bara identiska rutor är fel (beslut 2026-12-11): nästlade, delvis överlappande och isärliggande rutor är tillåtna
    yttre, inre = [0, 0, 10, 10], [2, 2, 5, 5]
    check(not t.delvis(inre, yttre) and not t.delvis(yttre, inre), 'delvis: nästlade rutor är tillåtna')
    check(not t.delvis([0, 0, 3, 3], [2, 2, 5, 5]) and t.delvis(yttre, yttre), 'delvis: delvis överlapp är tillåtet, identiska rutor är fel')
    par = t.overlappar({'a': [0, 0, 3, 3], 'b': [2, 2, 5, 5], 'f': [0, 0, 3, 3]}, {'c': [2.5, 2.5, 4, 4], 'd': [10, 10, 11, 11], 'e': [0, 0, 3, 3]})
    check(par == [('a', 'f'), ('a', 'e'), ('f', 'e')], f'overlappar: bara identiska rutor, nya mot varandra och mot befintliga: {par}')
    check(t.overlappar({'a': [0, 0, 3, 3]}, {'a': [0, 0, 3, 3]}) == [], 'overlappar: en skiva som görs om jämförs inte med sig själv')

    # Rutorna ur data/bildlager.json
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / 'bildlager.json'
        f.write_text(json.dumps({'layers': [{'id': 'annat', 'slices': []}, {'id': 'terrang', 'slices': [
            {'id': 'terrang-oland', 'bounds': [1, 2, 3, 4]}, {'id': 'terrang-utan'}]}]}), encoding='utf-8')
        check(t.befintliga_rutor(f) == {'oland': [1, 2, 3, 4]}, 'befintliga_rutor: id utan terrang- och skivor utan bounds')
    check(set(t.befintliga_rutor()) >= {'oland', 'polen'}, 'befintliga_rutor: läser den riktiga filen')

    # Kommandoraden: --visa-kvar och felanropen avslutas utan nedladdning (open_relief anropas inte)
    def kor(*argv):
        gammal = sys.argv
        sys.argv = ['terrang.py', *argv]
        ut = io.StringIO()
        try:
            with contextlib.redirect_stdout(ut), contextlib.redirect_stderr(io.StringIO()):
                t.main()
            return 0, ut.getvalue()
        except SystemExit as e:
            return e.code, ut.getvalue()
        finally:
            sys.argv = gammal
    t.open_relief = lambda *_: (_ for _ in ()).throw(AssertionError('reliefbilden ska inte hämtas'))
    kod, ut = kor('--visa-kvar')
    check(kod == 0 and 'saknar terräng' in ut and 'Nästa omgång' in ut, f'visa-kvar: {kod} {ut[:200]}')
    check('oland' not in ut.split('\n', 1)[1] and 'polen' not in ut.split('\n', 1)[1], 'visa-kvar: de som har terräng står inte med')
    kod, _ = kor('--kvar', '2', '--plats', 'oland')
    check(kod == 2, f'--kvar och --plats ska ge användarfel, fick {kod}')
    kod, _ = kor('--kvar', '1', '--push', 'felaktigt namn')
    check(kod == 2, f'--push med ogiltigt namn ska ge användarfel före nedladdningen, fick {kod}')

    # Manifestet för --push: skivornas bounds och filer, så att agenten kan skriva raderna i data/bildlager.json
    with tempfile.TemporaryDirectory() as tmp:
        a, b = Path(tmp) / 'terrang-x.webp', Path(tmp) / 'terrang-x-small.webp'
        a.write_bytes(b'1' * 10)
        b.write_bytes(b'2' * 4)
        post = {'id': 'x', 'bounds': [1, 2, 3, 4], 'synlig': 0.5, **t.skivfil(a, 100, 50), 'small': t.skivfil(b, 80, 40)}
        d = t.skriv_manifest(Path(tmp) / 'ut', [post], idag='2026-12-11')
        lagrad = json.loads((Path(tmp) / 'ut' / 'terrang.json').read_text(encoding='utf-8'))
        check(lagrad == d and d['schema'] == 'historia-globen/terrang-inkommande@1' and d['skivor'][0]['small'] ==
              {'file': 'terrang-x-small.webp', 'width': 80, 'height': 40, 'bytes': 4} and d['skivor'][0]['bytes'] == 10,
              f'manifest: {d}')
    print('terrang-test: ok')


if __name__ == '__main__':
    main()
