#!/usr/bin/env python3
"""Kontroll av filmtipsens länkar (#2620): hittar filmer som har tagits bort eller flyttats.

Filmtipsen ligger i fältet watch på händelserna i data/handelser/ (#2619, docs/datamodell.md). Verktyget körs för hand
(eller i en schemalagd körning) och ändrar ingenting: det öppnar varje länk och skriver vad som behöver göras.
Bara standardbiblioteket.

  python3 tools/filmlankar.py                       alla filmtips i data/handelser/
  python3 tools/filmlankar.py --fil <fil.json>      bara filmtipsen i en fil med {"events": [...]} (flera --fil går)
  python3 tools/filmlankar.py --max-alder 365       kontrolldatum (checked) äldre än så många dagar listas (standard 365)
  python3 tools/filmlankar.py --json                svaret som JSON i stället för text

Varje länk får ett av lägena:
  ok            sidan svarar
  borta         sidan finns inte (404 eller 410; för YouTube svarar oEmbed att filmen saknas): ta bort filmtipset
                eller byt film (nytt filmtips kräver DasKrokodils godkännande, #2621)
  omdirigerad   adressen leder till en annan sida, till exempel startsidan: öppna den för hand och se om filmen finns kvar
  ej-nådd       sidan svarade inte, eller med ett fel som inte säger att filmen är borta (403, 429, 5xx, tidsgräns):
                försök igen senare, eller hemifrån om molnmiljön inte når adressen
Kontrolldatum som är äldre än --max-alder listas för sig: öppna filmen och sätt checked till dagens datum när den stämmer.

Avslutas med 0 när allt svarar, 1 när någon film är borta eller omdirigerad, och 2 när det enda felet är länkar som inte nåddes.
YouTube kontrolleras genom oEmbed (en liten JSON-fråga, ingen inbäddning); andra sidor med en vanlig GET, där bara början läses.
"""
import argparse
import datetime
import http.client
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
USER_AGENT = 'historia-globen-filmlankar/1.0 (https://github.com/DasKrokodil/historia-globen)'
TIMEOUT = 30
LAS_HOGST = 65536  # byte: bara statusen och slutadressen behövs
YOUTUBE = {'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'}
OEMBED = 'https://www.youtube.com/oembed?format=json&url='


def urllib_transport(url):
    """(statuskod, slutadress efter omdirigeringar). Kastar OSError (urllib.error.URLError) om sidan inte nås alls."""
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            r.read(LAS_HOGST)
            return r.status, r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, e.geturl() or url


def filmtips(paths):
    """Alla filmtips i filerna: (fil, händelse-id, plats i listan, posten)."""
    for path in paths:
        doc = json.loads(Path(path).read_text(encoding='utf-8'))
        for e in doc.get('events', []):
            for i, v in enumerate(e.get('watch') or []):
                if isinstance(v, dict):
                    yield str(path), e.get('id'), i, v


def samma_sida(url, slut):
    """Leder slutadressen till samma sida? Värd utan www och sökväg utan avslutande snedstreck jämförs."""
    a, b = urllib.parse.urlsplit(url), urllib.parse.urlsplit(slut)
    vard = lambda u: (u.hostname or '').removeprefix('www.')
    return vard(a) == vard(b) and a.path.rstrip('/') == b.path.rstrip('/')


def kontrollera(url, transport=urllib_transport):
    """(läge, förklaring) för en filmlänk."""
    host = (urllib.parse.urlsplit(url).hostname or '').lower()
    youtube = host in YOUTUBE
    fraga = OEMBED + urllib.parse.quote(url, safe='') if youtube else url
    try:
        status, slut = transport(fraga)
    except (OSError, ValueError, http.client.HTTPException) as e:
        return 'ej-nådd', f'svarade inte ({e.__class__.__name__}: {e})'
    if youtube:
        if 200 <= status < 300:
            return 'ok', 'YouTube oEmbed svarar'
        if status in (400, 404):
            return 'borta', f'YouTube oEmbed svarar {status}: filmen finns inte'
        if status in (401, 403):
            return 'omdirigerad', f'YouTube oEmbed svarar {status}: filmen kan vara privat, öppna den för hand'
        return 'ej-nådd', f'YouTube oEmbed svarar {status}'
    if status in (404, 410):
        return 'borta', f'sidan svarar {status}'
    if not 200 <= status < 300:
        return 'ej-nådd', f'sidan svarar {status}'
    if not samma_sida(url, slut):
        return 'omdirigerad', f'leder till {slut}'
    return 'ok', f'sidan svarar {status}'


def gammal(checked, idag, max_alder):
    try:
        d = datetime.date.fromisoformat(checked)
    except (TypeError, ValueError):
        return True
    return (idag - d).days > max_alder


def kor(paths, transport=urllib_transport, idag=None, max_alder=365):
    """En rad per filmtips: fil, id, index, url, kanal, checked, läge, förklaring, gammal (kontrolldatumet)."""
    idag = idag or datetime.date.today()
    rader, cache = [], {}
    for fil, eid, i, v in filmtips(paths):
        url = v.get('url', '')
        if url not in cache:
            cache[url] = kontrollera(url, transport)
        lage, varfor = cache[url]
        rader.append({'fil': fil, 'id': eid, 'index': i, 'url': url, 'kanal': v.get('channel'), 'checked': v.get('checked'),
                      'lage': lage, 'varfor': varfor, 'gammal': gammal(v.get('checked'), idag, max_alder)})
    return rader


def slutkod(rader):
    lagen = {r['lage'] for r in rader}
    if lagen & {'borta', 'omdirigerad'}:
        return 1
    return 2 if 'ej-nådd' in lagen else 0


def text(rader, max_alder):
    if not rader:
        return 'Inga filmtips hittades (fältet watch).'
    ut = []
    for lage, rubrik in [('borta', 'Borta: ta bort filmtipset eller föreslå en annan film (#2621)'),
                         ('omdirigerad', 'Omdirigerad: öppna länken för hand och se om filmen finns kvar'),
                         ('ej-nådd', 'Ej nådd: försök igen senare (eller hemifrån)')]:
        valda = [r for r in rader if r['lage'] == lage]
        if valda:
            ut.append(f'{rubrik} ({len(valda)}):')
            ut += [f"  {r['id']} watch[{r['index']}] {r['url']}  ({r['varfor']}; {r['fil']})" for r in valda]
    gamla = [r for r in rader if r['gammal']]
    if gamla:
        ut.append(f'Kontrolldatum äldre än {max_alder} dagar ({len(gamla)}): öppna filmen och sätt checked till dagens datum:')
        ut += [f"  {r['id']} watch[{r['index']}] checked {r['checked']}  {r['url']}" for r in gamla]
    ok = sum(r['lage'] == 'ok' for r in rader)
    ut.append(f'{len(rader)} filmtips kontrollerade: {ok} svarar.')
    return '\n'.join(ut)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--fil', action='append', help='fil med {"events": [...]} (standard: alla filer i data/handelser/)')
    ap.add_argument('--max-alder', type=int, default=365, help='dagar innan ett kontrolldatum räknas som gammalt')
    ap.add_argument('--json', action='store_true', help='skriv svaret som JSON')
    a = ap.parse_args(argv)
    paths = a.fil or sorted((ROOT / 'data' / 'handelser').glob('*.json'))
    rader = kor(paths, max_alder=a.max_alder)
    print(json.dumps(rader, ensure_ascii=False, indent=2) if a.json else text(rader, a.max_alder))
    return slutkod(rader)


if __name__ == '__main__':
    sys.exit(main())
