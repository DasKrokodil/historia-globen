#!/usr/bin/env python3
"""Prov för tools/filmlankar.py (#2620): lägena ok, borta, omdirigerad och ej nådd, YouTube via oEmbed, gamla
kontrolldatum och slutkoden. Inget nätverk: svaren kommer från en låtsad transport. Testdata: tests/fixtures/filmtips.json."""
import datetime
import importlib.util
import json
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('filmlankar', ROOT / 'tools' / 'filmlankar.py')
fl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fl)
FIXTUR = ROOT / 'tests' / 'fixtures' / 'filmtips.json'
IDAG = datetime.date(2026, 12, 11)


def transport(svar):
    anrop = []

    def t(url):
        anrop.append(url)
        v = svar[url]
        if isinstance(v, Exception):
            raise v
        return v
    t.anrop = anrop
    return t


# Fixturen: en svensk film som svarar, en engelsk som leder till startsidan och en borttagen
t = transport({
    'https://www.example.org/film/svensk-testfilm': (200, 'https://www.example.org/film/svensk-testfilm/'),
    'https://www.example.org/film/english-test-film': (200, 'https://example.org/'),
    'https://www.example.org/film/borttagen': (404, 'https://www.example.org/film/borttagen'),
})
rader = fl.kor([FIXTUR], transport=t, idag=IDAG, max_alder=365)
lagen = {(r['id'], r['index']): r['lage'] for r in rader}
assert lagen == {('apollo-11', 0): 'ok', ('apollo-11', 1): 'omdirigerad', ('testhandelse-borttagen-film', 0): 'borta'}, lagen
assert [r['id'] for r in rader if r['gammal']] == ['testhandelse-borttagen-film']  # checked 2025-01-15
assert fl.slutkod(rader) == 1
utskrift = fl.text(rader, 365)
assert 'Borta' in utskrift and 'testhandelse-borttagen-film watch[0]' in utskrift and '3 filmtips kontrollerade: 1 svarar.' in utskrift

# Bara länkar som inte nåddes: slutkod 2, inte 1 (en film är inte borta för att servern inte svarade)
with tempfile.TemporaryDirectory() as d:
    fil = Path(d) / 'en.json'
    fil.write_text(json.dumps({'events': [{'id': 'x', 'watch': [
        {'url': 'https://www.example.org/a', 'title': 'A', 'channel': 'ur', 'lang': 'sv', 'checked': '2026-12-01'},
        {'url': 'https://www.example.org/b', 'title': 'B', 'channel': 'ur', 'lang': 'en', 'checked': '2026-12-01'}]}]}), encoding='utf-8')
    t = transport({'https://www.example.org/a': OSError('tidsgräns'), 'https://www.example.org/b': (503, 'https://www.example.org/b')})
    rader = fl.kor([fil], transport=t, idag=IDAG)
    assert [r['lage'] for r in rader] == ['ej-nådd', 'ej-nådd'], rader
    assert fl.slutkod(rader) == 2
    # Allt svarar: slutkod 0
    t = transport({'https://www.example.org/a': (200, 'https://www.example.org/a'), 'https://www.example.org/b': (200, 'https://www.example.org/b')})
    assert fl.slutkod(fl.kor([fil], transport=t, idag=IDAG)) == 0

# YouTube: frågan går till oEmbed (ingen inbäddning), och 404 där betyder att filmen är borta
yt = 'https://www.youtube.com/watch?v=testtesttes'
oembed = fl.OEMBED + 'https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Dtesttesttes'
for status, lage in [(200, 'ok'), (404, 'borta'), (401, 'omdirigerad'), (500, 'ej-nådd')]:
    t = transport({oembed: (status, oembed)})
    assert fl.kontrollera(yt, t)[0] == lage, (status, fl.kontrollera(yt, t))
    assert t.anrop == [oembed]

# Samma adress i två händelser hämtas bara en gång
with tempfile.TemporaryDirectory() as d:
    fil = Path(d) / 'dubbel.json'
    post = {'url': 'https://www.example.org/a', 'title': 'A', 'channel': 'ur', 'lang': 'sv', 'checked': '2026-12-01'}
    fil.write_text(json.dumps({'events': [{'id': 'x', 'watch': [post]}, {'id': 'y', 'watch': [post]}]}), encoding='utf-8')
    t = transport({'https://www.example.org/a': (200, 'https://www.example.org/a')})
    assert len(fl.kor([fil], transport=t, idag=IDAG)) == 2 and len(t.anrop) == 1
assert fl.samma_sida('https://www.example.org/x/', 'https://example.org/x')
assert not fl.samma_sida('https://www.example.org/x', 'https://www.example.org/')
assert fl.gammal('inte-ett-datum', IDAG, 365) and not fl.gammal('2026-12-01', IDAG, 365)

# De riktiga redigeringsfilerna går att läsa (tomt eller inte, inget nätverk här)
assert all(isinstance(v, dict) for *_, v in fl.filmtips(sorted((ROOT / 'data' / 'handelser').glob('*.json'))))
print('filmlankar-test: ok (ok, borta, omdirigerad, ej nådd, YouTube via oEmbed, gamla kontrolldatum och slutkoder)')
