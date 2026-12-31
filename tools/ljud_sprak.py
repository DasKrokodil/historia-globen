#!/usr/bin/env python3
"""Hämtar ljudklipp till språkspelet i Tidsresenären (#472): data/utkast/ljud/sprak-resa.json → audio/resa/ och data/resa-ljud.json.

Körs av arbetsflödet "Hämta språkljud" (.github/workflows/hamta-sprakljud.yml), eller för hand:
    python3 tools/ljud_sprak.py [--per-sprak 3] [--torr]

För varje språk i listan söks Lingua Libre-filer på Wikimedia Commons (LL-Q<id> (<iso639-3>)-<talare>-<ord>.wav). Bara filer
med licensen PD, CC0, CC BY eller CC BY-SA enligt filsidans uppgifter tas. Varje fil kodas om som övriga ljudklipp
(tools/ljud_in.py) och får en källpost för filsidan i data/sources.json. Språk som redan har nog med klipp hoppas över, så
att kommandot kan köras om tills allt är hämtat. Licens och talare ska ändå stickprovas på filsidorna före sammanslagning.
Efter spelets språk fylls listan `sprakvyn` i samma fil (#5558): högst två klipp för varje språk i språkvyn enligt
data/utkast/ljud/sprak-vyn.json. Har spelet redan klipp på språket återanvänds de. Annars söks Lingua Libre (hela fraser före
ensamma ord), och finns inget där ett utdrag ur en Wikitongues-inspelning (video på Commons, bara ljudet, högst 15 sekunder).

Kräver ffmpeg med libmp3lame.
"""
import datetime
import hashlib
import json
import re
import sys
import tempfile
import time
import urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import hamta_lokalt  # noqa: E402
import ljud_in  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
API = 'https://commons.wikimedia.org/w/api.php?'
PAUS = 3  # sekunder mellan anropen, så att Wikimedia inte stoppar oss
VYN_ANTAL = 2  # klipp per språk i språkvyn (#5558)


def api(klient, **parametrar):
    url = API + urllib.parse.urlencode({'format': 'json', 'formatversion': '2', 'action': 'query', **parametrar})
    klient.sleep(PAUS)
    return json.loads(klient.hamta(url).decode('utf-8'))


def rensa(html):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', html or '')).strip()


def tolka_namn(titel, qid, iso3):
    """(talare, ord) ur 'File:LL-Q9027 (swe)-Talare-ord.wav', eller None."""
    m = re.match(rf'^File:LL-{qid} \({iso3}\)-(.+?)-(.+)\.(?:wav|ogg|mp3|flac)$', titel)
    return (m.group(1), m.group(2)) if m else None


def sok(klient, sprak, ordet):
    """Filtitlar för ett ord i ett språk. Bara exakt det ordet, inte ord som råkar innehålla det."""
    q = f'intitle:"LL-{sprak["qid"]} ({sprak["iso3"]})" intitle:"{ordet}"'
    svar = api(klient, list='search', srnamespace='6', srlimit='20', srsearch=q)
    titlar = [t['title'] for t in svar.get('query', {}).get('search', [])]
    return [t for t in titlar if (n := tolka_namn(t, sprak['qid'], sprak['iso3'])) and n[1].casefold() == ordet.casefold()]


def kanda(sprak):
    """{ord: filtitel} för de filer listan redan namnger (fältet filer, i samma ordning som ord)."""
    return {o: f if f.startswith('File:') else f'File:{f}' for o, f in zip(sprak.get('ord', []), sprak.get('filer', [])) if f}


def filuppgifter(klient, titel):
    """Licens, talare, filsidans adress och filens adress ur Commons, eller None om licensen inte är tillåten."""
    svar = api(klient, titles=titel, prop='imageinfo', iiprop='url|extmetadata')
    sidor = svar.get('query', {}).get('pages', [])
    info = (sidor[0].get('imageinfo') or [None])[0] if sidor else None
    if not info:
        return None
    meta = info.get('extmetadata', {})
    licens = rensa(meta.get('LicenseShortName', {}).get('value'))
    if not ljud_in.TILLATEN.match(licens) or re.search(r'\bNC\b|\bND\b|-NC|-ND|rights reserved', licens, re.I):
        return None
    return {'licens': licens, 'upphov': rensa(meta.get('Artist', {}).get('value')), 'sida': info['descriptionurl'], 'fil': info['url']}


def hamta_sprak(klient, sprak, antal, befintliga, rot, idag, torr=False, logg=print):
    """Nya klipp för ett språk, högst upp till antal, helst olika talare och ord."""
    nya = []
    talare = {c['speaker'] for c in befintliga}
    tagna_ord = {c['text'].casefold() for c in befintliga}
    for ordet in sprak.get('ord', []):
        if len(befintliga) + len(nya) >= antal:
            break
        if ordet.casefold() in tagna_ord:
            continue
        kand = kanda(sprak).get(ordet)
        titlar = [kand] if kand else sorted(sok(klient, sprak, ordet), key=lambda t: tolka_namn(t, sprak['qid'], sprak['iso3'])[0] in talare)
        for titel in titlar[:3]:
            u = filuppgifter(klient, titel)
            tolkat = tolka_namn(titel, sprak['qid'], sprak['iso3'])
            vem, text = tolkat or ((u or {}).get('upphov') or 'okänd', ordet)
            if not u:
                logg(f'  {titel}: ingen tillåten licens, hoppar över')
                continue
            nyckel = hashlib.sha1(titel.encode('utf-8')).hexdigest()[:10]
            namn = f'audio/resa/{sprak["iso3"]}-{nyckel}.mp3'
            kalla = {'id': f'commons-ll-{sprak["iso3"]}-{nyckel}', 'title': f'{titel[5:]} (Lingua Libre på Wikimedia Commons, filsida)',
                     'url': u['sida'], 'license': u['licens'], 'checked': idag}
            if not torr:
                with tempfile.TemporaryDirectory() as tmp:
                    ra = Path(tmp) / 'in'
                    ra.write_bytes(klient.hamta(u['fil']))
                    fel = ljud_in.kod_om(ra, rot / namn)
                if fel:
                    logg(f'  {titel}: {fel}')
                    continue
                ljud_in.lagg_kalla(rot, kalla)
            nya.append({'file': namn, 'source': kalla['id'], 'speaker': vem, 'lang': sprak['lang'], 'text': text})
            talare.add(vem)
            tagna_ord.add(ordet.casefold())
            logg(f'  {sprak["namn"]}: {text} ({vem}, {u["licens"]})')
            break
    return nya


def bra_ord(ordet):
    """Ord eller fraser ur Lingua Libres filnamn som går att visa: ingen siffra, parentes eller annan märkning."""
    return 2 <= len(ordet) <= 60 and not re.search(r'[\d()\[\]{}_=+*/\\<>|#@%&:;"]', ordet)


def sok_ll(klient, koder):
    """[(filtitel, talare, ord)] ur Lingua Libre för språkets koder, bäst först: fraser, sedan ord med liten begynnelsebokstav."""
    ut = []
    for k in koder:
        svar = api(klient, list='search', srnamespace='6', srlimit='50', srsearch=f'intitle:"LL-{k["qid"]} ({k["iso3"]})"')
        for t in svar.get('query', {}).get('search', []):
            n = tolka_namn(t['title'], k['qid'], k['iso3'])
            if n and bra_ord(n[1]):
                ut.append((t['title'], n[0], n[1]))
        if ut:
            break
    return sorted(ut, key=lambda x: (' ' not in x[2], x[2][:1].isupper(), not 4 <= len(x[2]) <= 40))


def apostrof(s):
    return s.replace('’', "'").casefold()


def sok_wikitongues(klient, namn):
    """[(filtitel, talare)] för videor vars namn är 'WIKITONGUES- <talare> speaking <språket>' och inget mer."""
    for n in namn:
        svar = api(klient, list='search', srnamespace='6', srlimit='20', srsearch=f'intitle:"WIKITONGUES" intitle:"speaking {n}"')
        ut = []
        for t in svar.get('query', {}).get('search', []):
            m = re.match(r'^File:WIKITONGUES[ -]+(.+?) speaking (.+?)\.(?:webm|ogv|ogg|mp4)$', t['title'], re.I)
            if m and apostrof(m.group(2)) == apostrof(n):
                ut.append((t['title'], m.group(1)))
        if ut:
            return ut
    return []


def spara_klipp(klient, titel, u, iso3, slag, rot, idag, torr, logg):
    """Kodar om en Commons-fil till audio/resa/ och lägger filsidans källpost. (filväg, källans id) eller None."""
    nyckel = hashlib.sha1(titel.encode('utf-8')).hexdigest()[:10]
    namn = f'audio/resa/{iso3}-{nyckel}.mp3'
    tjanst = 'Lingua Libre' if slag == 'll' else 'Wikitongues'
    kalla = {'id': f'commons-{slag}-{iso3}-{nyckel}', 'title': f'{titel[5:]} ({tjanst} på Wikimedia Commons, filsida)',
             'url': u['sida'], 'license': u['licens'], 'checked': idag}
    if not torr:
        if slag == 'll':
            with tempfile.TemporaryDirectory() as tmp:
                ra = Path(tmp) / 'in'
                ra.write_bytes(klient.hamta(u['fil']))
                fel = ljud_in.kod_om(ra, rot / namn)
        else:  # videorna är stora: ffmpeg läser bara början direkt från adressen
            klient.sleep(PAUS)
            fel = ljud_in.kod_om(u['fil'], rot / namn, fore=('-user_agent', hamta_lokalt.USER_AGENT))
        if fel:
            logg(f'  {titel}: {fel}')
            return None
        ljud_in.lagg_kalla(rot, kalla)
    return namn, kalla['id']


def hamta_vy(klient, post, antal, spelets, rot, idag, torr=False, logg=print):
    """Klipp till språkvyn för ett språk som saknar klipp: spelets klipp om de finns, annars Lingua Libre, annars Wikitongues."""
    sid = {'sprak': post['sprak']}
    lanade = [c for c in spelets if c['lang'] == post['lang']][:antal]
    if lanade:
        return [{**sid, **c} for c in lanade]
    nya, talare, ordlista = [], set(), set()

    def lagg(titel, vem, text, slag, iso3):
        u = filuppgifter(klient, titel)
        if not u:
            logg(f'  {titel}: ingen tillåten licens, hoppar över')
            return
        sparat = spara_klipp(klient, titel, u, iso3, slag, rot, idag, torr, logg)
        if not sparat:
            return
        klipp = {**sid, 'file': sparat[0], 'source': sparat[1], 'speaker': vem, 'lang': post['lang']}
        if text:
            klipp['text'] = text
        nya.append(klipp)
        talare.add(vem)
        ordlista.add((text or '').casefold())
        logg(f'  {post["namn"]}: {text or "utdrag"} ({vem}, {u["licens"]}, {slag})')

    undvik = set(post.get('undvik', []))  # filer som valts bort vid granskningen
    traffar = [t for t in sok_ll(klient, post['koder']) if t[0] not in undvik]
    for ny_talare in (True, False):  # helst olika talare
        for titel, vem, text in traffar:
            if len(nya) >= antal:
                break
            if text.casefold() not in ordlista and (vem not in talare) == ny_talare:
                lagg(titel, vem, text, 'll', re.search(r'\((\w+)\)-', titel).group(1))
    if not nya:
        for titel, vem in [t for t in sok_wikitongues(klient, post['engelska']) if t[0] not in undvik][:3]:
            iso3 = post['koder'][0]['iso3'] if post['koder'] else post['lang']
            lagg(titel, f'{vem} (Wikitongues)', None, 'wt', iso3)
            if nya:
                break
    return nya


def kor_vyn(klient, doc, ut, antal, rot, idag, torr=False, logg=print, pauser=3):
    """Fyller doc['sprakvyn'] för språken i sprak-vyn.json. Språk som redan har klipp hoppas över."""
    fil = rot / 'data/utkast/ljud/sprak-vyn.json'
    if not fil.is_file():
        return
    vyn = doc.setdefault('sprakvyn', [])
    saknas = []
    for post in json.loads(fil.read_text(encoding='utf-8'))['sprak']:
        if any(c['sprak'] == post['sprak'] for c in vyn):
            continue
        try:
            vyn += hamta_vy(klient, post, antal, doc['klipp'], rot, idag, torr, logg)
        except hamta_lokalt.Stopp as e:
            if not pauser:
                logg(f'Stoppad av Wikimedia ({e}). Kör om senare; det hämtade är sparat.')
                break
            pauser -= 1
            logg(f'Wikimedia säger stopp ({e}): väntar fem minuter.')
            klient.sleep(300)
            klient.nekade_i_rad = 0
        except hamta_lokalt.EjHamtad as e:
            logg(f'  {post["namn"]}: {e}')
        if not any(c['sprak'] == post['sprak'] for c in vyn):
            saknas.append(post['namn'])
        if not torr:
            ut.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    logg(f'Språkvyn: {len(vyn)} klipp i {len({c["sprak"] for c in vyn})} språk.')
    if saknas:
        logg('Språkvyn, inget klipp: ' + ', '.join(saknas))


def kor(rot=ROOT, antal=3, torr=False, klient=None, logg=print, idag=None):
    idag = idag or datetime.date.today().isoformat()
    klient = klient or hamta_lokalt.Hamtare(logg=logg)
    lista = json.loads((rot / 'data/utkast/ljud/sprak-resa.json').read_text(encoding='utf-8'))['sprak']
    ut = rot / 'data/resa-ljud.json'
    doc = json.loads(ut.read_text(encoding='utf-8'))
    saknas = []
    pauser = 3  # så många gånger väntar vi ut ett stopp innan körningen ger upp
    for sprak in lista:
        befintliga = [c for c in doc['klipp'] if c['lang'] == sprak['lang']]
        if len(befintliga) >= antal:
            continue
        try:
            doc['klipp'] += hamta_sprak(klient, sprak, antal, befintliga, rot, idag, torr, logg)
        except hamta_lokalt.Stopp as e:
            if not pauser:
                logg(f'Stoppad av Wikimedia ({e}). Kör om senare; det hämtade är sparat.')
                break
            pauser -= 1
            logg(f'Wikimedia säger stopp ({e}): väntar fem minuter.')
            klient.sleep(300)
            klient.nekade_i_rad = 0
        except hamta_lokalt.EjHamtad as e:
            logg(f'  {sprak["namn"]}: {e}')
        har = sum(c['lang'] == sprak['lang'] for c in doc['klipp'])
        if har < antal:
            saknas.append(f'{sprak["namn"]} ({har} av {antal})')
        if not torr:  # spara efter varje språk, så att ett avbrott inte tappar något
            ut.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    logg(f'Sammanfattning: {len(doc["klipp"])} klipp i {len({c["lang"] for c in doc["klipp"]})} språk.')
    if saknas:
        logg('Färre klipp än önskat: ' + ', '.join(saknas))
    kor_vyn(klient, doc, ut, min(antal, VYN_ANTAL), rot, idag, torr, logg)
    return doc


if __name__ == '__main__':
    a = sys.argv[1:]
    kor(antal=int(a[a.index('--per-sprak') + 1]) if '--per-sprak' in a else 3, torr='--torr' in a)
