#!/usr/bin/env python3
"""Kontrollerar den byggda webbplatsen i dist/ innan den publiceras (docs/DEPLOYMENT.md).

Körs av scripts/build-site.sh och av GitHub Actions. Avslutas med kod 1 om något fel hittas.

Kontroller:
  1. dist/index.html finns.
  2. Inga interna filer eller mappar finns i dist/ (.claude/, docs/, tools/, data/utkast/, functions/, tests/ m.fl.).
  3. All JSON i dist/ går att läsa.
  4. Alla lokala filer som index.html pekar på (src och href) finns.
  5. Alla relativa importer i JS-modulerna finns, och varje JS-fil nås från js/main.js.
  6. Alla datafiler som js/model.js laddar med getJSON('…') finns.
  7. Filer som data pekar på finns: rikesfilerna i data/empires/index.json (file), filerna med vägar
     och resor i data/routes/index.json (files), händelsernas bilder (image.file), upptäcktsvyns bilder
     (decorations[].file i data/upptackt.json) och ikonerna (icon i
     events.json, CAT_ICON i js/model.js, symbol i religions.json och
     symbol i data/empires/index.json).
  8. Varje källa som en händelse, ett krigs berättelse, en väg, en etapp eller en dekoration i
     upptäcktsvyn anger finns i sources.json,
     och varje händelse som en fun fact eller en väg (event) pekar på finns i events.json (CLAUDE.md,
     Testa innan du är klar).
  9. Varje rike som ett krig anger i empires (#76) finns som grupp i data/empires/index.json,
     och bara krig (kind: "war") har fältet.
 10. data/events.json och de uppdelade filerna i data/genererat/ (#337) stämmer med redigeringsfilerna
     data/handelser/<period>.json (#394) och data/empires/index.json i repot, alltså att någon har kört
     python3 tools/dela_data.py efter sin ändring. Kontrollen räknar fram filerna med samma kod som
     skriptet (tools/dela_data.py i repot) och jämför med dem i dist/. Den hittar också händelser som
     ligger i fel periodfil och id som finns två gånger.
 11. Licensmanifesten (#393) stämmer med data/sources.json och bilduppgifterna i data/events.json.
 12. Mjuka varningar (stoppar inte bygget): nya landskapshändelser utan reach som inte står i listan för lokal nivå (#4315),
     teman med få världsdelar och länder som är för tunna enligt
     hållbarhetsriktlinjen (#1269, COUNTRY_* nedan). Ett land märkt thin i data/platser.json (#3424) varnas som
     "känd tunn", ett tunt land utan märkning som "omärkt" och ett märkt land som håller riktlinjen som "föråldrad märkning".

Användning: python3 scripts/validate-site.py [dist]
"""
import json
import math
import re
import subprocess
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

DIST = Path(sys.argv[1] if len(sys.argv) > 1 else 'dist').resolve()
# Bara för tests/validate-schema-test.py (#4581): --hoppa=platser,genererat hoppar över de två långsamma stegen (8f och 10),
# som de medvetna felen inte rör. Bygget (scripts/build-site.sh) och CI:s kontroll av dist/ anger aldrig flaggan.
SKIP = {name for a in sys.argv[2:] if a.startswith('--hoppa=') for name in a.split('=', 1)[1].split(',')}
ROOT = Path(__file__).resolve().parent.parent

# Får aldrig publiceras. Mappar anges med / på slutet.
FORBIDDEN = ['.git/', '.github/', '.claude/', '.orchestra/', 'docs/', 'tools/', 'scripts/',
             'data/utkast/', 'images/incoming/', 'node_modules/', 'dist/',
             'functions/', 'tests/']  # functions/ publiceras av Cloudflare Pages från repots rot, inte via dist/
FORBIDDEN_NAMES = {'CLAUDE.md', 'README.md', '.DS_Store', '__pycache__', '.gitignore'}
FORBIDDEN_SUFFIXES = {'.py', '.pyc', '.sh', '.md'}

# Hållbarhetsriktlinjen för länder (#1269): en mjuk VARNING (stderr, stoppar inte bygget) när ett land av typen `country`
# har för lite att visa. Tre av fyra trösklar är historikerns och arkitektens förslag i #1259, inget beslut: de kan
# justeras efter pilotens utvärdering (#1274). Golvet på 5 händelser (err nedan) är ett krav och ändras inte här.
COUNTRY_MIN_EVENTS = 12      # synliga händelser inom gräns
COUNTRY_MIN_CENTURIES = 4    # olika sekler (start // 100) bland dem
COUNTRY_MIN_CATEGORIES = 3   # kategorier utöver krig
COUNTRY_MAX_WAR_SHARE = 0.5  # andel krigshändelser (kind == "war" eller kategorin krig); mer än så varnar

errors = []


def err(msg):
    errors.append(msg)


def rel(p):
    return p.relative_to(DIST).as_posix()


def exists(path, what):
    """path är relativ till dist/. Kontrollerar att filen finns och ligger inne i dist/."""
    p = (DIST / path).resolve()
    if DIST not in p.parents or not p.is_file():
        err(f'{what}: {path} saknas i dist/')
        return False
    return True


def load(path):
    try:
        return json.loads((DIST / path).read_text(encoding='utf-8'))
    except (OSError, ValueError) as e:
        err(f'{path}: går inte att läsa ({e})')
        return None


def type_matches(value, expected):
    """Kontrollerna som schemana använder; bool är inte ett heltal i JSON Schema. En lista av typer ("string", "null") räcker med en."""
    if isinstance(expected, list):
        return any(type_matches(value, one) for one in expected)
    return {
        'object': isinstance(value, dict),
        'array': isinstance(value, list),
        'string': isinstance(value, str),
        'integer': isinstance(value, int) and not isinstance(value, bool),
        'number': isinstance(value, (int, float)) and not isinstance(value, bool),
        'boolean': isinstance(value, bool),
        'null': value is None,
    }.get(expected, False)


def schema_errors(value, schema, path='$', root=None):
    """Validerar den lilla JSON Schema-del som används i schemas/ (#391)."""
    root = root or schema
    if '$ref' in schema:
        target = root
        for part in schema['$ref'].removeprefix('#/').split('/'):
            target = target.get(part) if isinstance(target, dict) else None
        if target is None:
            return [f"{path}: okänd schemareferens {schema['$ref']!r}"]
        return schema_errors(value, target, path, root)
    found = []
    expected = schema.get('type')
    if expected and not type_matches(value, expected):
        return [f'{path}: ska vara {expected}, är {type(value).__name__}']

    if 'enum' in schema and value not in schema['enum']:
        found.append(f"{path}: {value!r} finns inte i enum")
    if 'const' in schema and value != schema['const']:
        found.append(f"{path}: {value!r} ska vara {schema['const']!r}")
    # Villkor (#3386): if/then/else, not och anyOf, så att en global händelse (scope "global") får sakna plats men ingen annan
    if 'anyOf' in schema and all(schema_errors(value, s, path, root) for s in schema['anyOf']):
        found.append(f'{path}: matchar inget av alternativen i anyOf')
    if 'not' in schema and not schema_errors(value, schema['not'], path, root):
        found.append(f"{path}: får inte matcha {json.dumps(schema['not'], ensure_ascii=False)}")
    if 'if' in schema:
        branch = schema.get('else') if schema_errors(value, schema['if'], path, root) else schema.get('then')
        if branch:
            found += schema_errors(value, branch, path, root)
    if 'pattern' in schema and isinstance(value, str) and not re.search(schema['pattern'], value):
        found.append(f"{path}: {value!r} matchar inte pattern {schema['pattern']!r}")
    if 'minimum' in schema and isinstance(value, (int, float)) and not isinstance(value, bool) \
            and value < schema['minimum']:
        found.append(f"{path}: {value} är mindre än minimum {schema['minimum']}")
    if 'maximum' in schema and isinstance(value, (int, float)) and not isinstance(value, bool) \
            and value > schema['maximum']:
        found.append(f"{path}: {value} är större än maximum {schema['maximum']}")

    if isinstance(value, dict):
        for name in schema.get('required', []):
            if name not in value:
                found.append(f'{path}: obligatoriska fältet {name!r} saknas')
        for name, child in schema.get('properties', {}).items():
            if name in value:
                found += schema_errors(value[name], child, f'{path}.{name}', root)
    if isinstance(value, list):
        if len(value) < schema.get('minItems', 0):
            found.append(f"{path}: ska ha minst {schema['minItems']} post{'er' if schema['minItems'] > 1 else ''}")
        if 'maxItems' in schema and len(value) > schema['maxItems']:
            found.append(f"{path}: ska ha högst {schema['maxItems']} {'post' if schema['maxItems'] == 1 else 'poster'}")
    if isinstance(value, list) and 'items' in schema:
        for i, item in enumerate(value):
            found += schema_errors(item, schema['items'], f'{path}[{i}]', root)
    return found


def global_event_problems(e):
    """Hela jorden (#3386): plats får saknas bara med scope "global", och en global händelse har ingen plats alls.
    Samma regel som read_events i tools/dela_data.py, som stoppar felet redan i redigeringsfilerna."""
    if e.get('scope') == 'global':
        return [f'scope "global" får inte ha {k} (händelsen gäller hela jorden och visas i rutan Hela jorden, inte som markör)'
                for k in ('location', 'place', 'locationPrecision') if k in e]
    return [f'{k} saknas (bara en global händelse, scope "global", får sakna plats)' for k in ('location', 'place') if k not in e]


def footprint_problems(e):
    """Händelsens yta (#3461, beslut 2026-12-12): det valfria fältet footprint är en GeoJSON-Polygon med en enda sluten ring
    ([longitud, latitud], minst 4 positioner och tre olika punkter, inga hål), inom −180–180 och −90–90, som inte korsar sig själv
    och inte datumgränsen (en sträcka som hoppar mer än 180 grader avvisas; ytan delas inte). En global händelse har ingen yta.
    Samma regler som footprintProblems i js/footprint.js och footprint_problems i tools/dela_data.py, som stoppar felet redan i redigeringsfilerna."""
    if 'footprint' not in e:
        return []
    if e.get('scope') == 'global':
        return ['footprint får inte stå på en global händelse (scope "global" har ingen plats)']
    fp = e['footprint']
    if not isinstance(fp, dict):
        return ['footprint ska vara ett objekt']
    if fp.get('type') != 'Polygon':
        return [f'footprint: bara type "Polygon" stöds, inte {json.dumps(fp.get("type"), ensure_ascii=False)}']
    c = fp.get('coordinates')
    if not isinstance(c, list) or len(c) != 1:
        return ['footprint: coordinates ska vara en lista med exakt en ring (hål stöds inte)']
    ring = c[0]
    if not isinstance(ring, list):
        return ['footprint: ringen ska vara en lista med positioner']
    if len(ring) < 4:
        return [f'footprint: ringen har {len(ring)} positioner, minst 4 krävs']
    num = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)
    for i, p in enumerate(ring):
        if not isinstance(p, list) or len(p) != 2 or not num(p[0]) or not num(p[1]):
            return [f'footprint: position {i} ska vara [longitud, latitud] med två tal']
    out = []
    for i, (lon, lat) in enumerate(ring):
        if not -180 <= lon <= 180:
            out.append(f'footprint: position {i} har longitud {lon} utanför −180–180')
        if not -90 <= lat <= 90:
            out.append(f'footprint: position {i} har latitud {lat} utanför −90–90')
    if out:
        return out
    if ring[0] != ring[-1]:
        return ['footprint: ringen är inte sluten (första och sista positionen ska vara lika)']
    if len({(p[0], p[1]) for p in ring[:-1]}) < 3:
        return ['footprint: ringen behöver minst tre olika punkter']
    for i in range(1, len(ring)):
        if abs(ring[i][0] - ring[i - 1][0]) > 180:
            return [f'footprint: sträckan före position {i} korsar datumgränsen (stöds inte)']

    def d(a, b, p):
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    n = len(ring) - 1
    for i in range(n):
        for j in range(i + 2, n):
            if i == 0 and j == n - 1:
                continue  # första och sista sträckan möts i startpunkten
            p1, p2, p3, p4 = ring[i], ring[i + 1], ring[j], ring[j + 1]
            if d(p3, p4, p1) * d(p3, p4, p2) < 0 and d(p1, p2, p3) * d(p1, p2, p4) < 0:
                return [f'footprint: ringen korsar sig själv (sträckorna {i} och {j})']
    return []


def watch_problems(event_id, watch, channel_ids):
    if not isinstance(watch, list):
        return []
    found = []
    swedish = [
        index for index, video in enumerate(watch)
        if isinstance(video, dict) and isinstance(video.get('lang'), str)
        and video['lang'].split('-')[0].lower() == 'sv'
    ]
    if swedish and swedish[0] != 0:
        found.append(f"data/events.json ({event_id}): svenska watch-videon ska ligga först")
    for index, video in enumerate(watch):
        if not isinstance(video, dict):
            continue
        where = f"data/events.json ({event_id}, watch[{index}])"
        channel = video.get('channel')
        if isinstance(channel, str) and channel not in channel_ids:
            found.append(f"{where}: kanal-id {channel!r} finns inte i data/watch-kanaler.json")
        url = video.get('url')
        if isinstance(url, str):
            try:
                parts = urlsplit(url)
            except ValueError:
                found.append(f'{where}: url ska vara en HTTPS-länk med värdnamn och utan inloggningsuppgifter')
            else:
                if parts.scheme != 'https' or not parts.hostname or parts.username is not None \
                        or parts.password is not None:
                    found.append(f'{where}: url ska vara en HTTPS-länk med värdnamn och utan inloggningsuppgifter')
        checked = video.get('checked')
        if isinstance(checked, str):
            try:
                date.fromisoformat(checked)
            except ValueError:
                found.append(f'{where}: checked ska vara ett giltigt datum')
    return found


def perspective_problems(event, src_ids):
    """Perspektiv (#558, #2609): bara på krig, varje källa finns, och start ligger inte efter end."""
    perspectives = event.get('perspectives')
    if not isinstance(perspectives, list):
        return []
    found = []
    eid = event.get('id', '?')
    if event.get('kind') != 'war':
        found.append(f"data/events.json ({eid}): perspectives finns bara på krig (kind war)")
    for index, p in enumerate(perspectives):
        if not isinstance(p, dict):
            continue  # JSON Schema ger ett tydligare formfel.
        where = f"data/events.json ({eid}, perspectives[{index}])"
        for s in p.get('sources') or []:
            if isinstance(s, str) and s not in src_ids:
                found.append(f"{where}: källan {s} finns inte i sources.json")
        start, end = p.get('start'), p.get('end')
        if isinstance(start, int) and isinstance(end, int) and start > end:
            found.append(f"{where}: start ({start}) ligger efter end ({end})")
    return found


def turning_point_problems(event, src_ids):
    """Vändpunkt (#465, #2612): varje källa finns i sources.json och står i händelsens sources, så att den räknas under Om uppgifterna."""
    tp = event.get('turningPoint')
    if not isinstance(tp, dict):
        return []
    found = []
    where = f"data/events.json ({event.get('id', '?')}, turningPoint)"
    for s in tp.get('sources') or []:
        if not isinstance(s, str):
            continue  # JSON Schema ger ett tydligare formfel.
        if s not in src_ids:
            found.append(f"{where}: källan {s} finns inte i sources.json")
        elif s not in (event.get('sources') or []):
            found.append(f"{where}: källan {s} saknas i händelsens sources")
    return found


FIGURE_NOTE_MAX = 200  # tecken per språk (#5654): en kort rad i faktarutan


def figure_note_problems(event):
    """Raden om figuren (#5654): bara på en händelse med figur, och kort på alla språk."""
    note = event.get('figureNote')
    if not isinstance(note, dict):
        return []  # JSON Schema ger ett tydligare formfel.
    where = f"data/events.json ({event.get('id', '?')})"
    found = [] if event.get('figure') else [f'{where}: figureNote kräver fältet figure']
    for lang, text in note.items():
        if isinstance(text, str) and len(text) > FIGURE_NOTE_MAX:
            found.append(f'{where}: figureNote.{lang} är {len(text)} tecken, högst {FIGURE_NOTE_MAX}')
    return found


def led_to_problems(event, src_ids, starts):
    """Följder (#927): den senare händelsen finns och börjar inte före den här, och varje källa står också i händelsens sources."""
    found = []
    where = f"data/events.json ({event.get('id', '?')}, ledTo)"
    for item in event.get('ledTo') or []:
        if not isinstance(item, dict):
            continue
        target = item.get('event')
        if target not in starts:
            found.append(f"{where}: händelsen {target} finns inte")
        elif starts[target] < event.get('start', 0):
            found.append(f"{where}: händelsen {target} börjar före den här")
        for s in item.get('sources') or []:
            if s not in src_ids or s not in (event.get('sources') or []):
                found.append(f"{where}: källan {s} saknas i sources.json eller i händelsens sources")
    return found


AUDIO_MAX_BYTES = 110 * 1024  # "under cirka 100 kB per klipp" (beslut 2026-12-19, #2627)
AUDIO_LICENSE_OK = re.compile(r'^(CC0|CC BY(?:-SA)? \d(?:\.\d)?(?: [A-Za-z]{2,3})?|Public domain|PD)\b', re.I)


def audio_problems(event, sources_by_id, audio_root=None):
    """Ljudklipp (#2407, #2627): källan (filsidan) finns och har en tillåten licens (PD, CC0, CC BY, CC BY-SA, aldrig NC), filen
    finns under audio/ med rätt namn och inte över storleksgränsen, ett rekonstruerat klipp har en rekonstruktion med öppnad källa,
    och `reconstruction` står aldrig på en inspelning. about (#4199): varje källa finns och står i händelsens sources."""
    found = []
    clips = event.get('audio')
    if not isinstance(clips, list):
        return found
    eid = event.get('id', '?')
    for index, clip in enumerate(clips):
        if not isinstance(clip, dict):
            continue  # JSON Schema ger ett tydligare formfel.
        where = f"data/events.json ({eid}, audio[{index}])"
        src = clip.get('source')
        if isinstance(src, str):
            record = sources_by_id.get(src)
            if record is None:
                found.append(f"{where}: källan {src} finns inte i sources.json")
            elif not AUDIO_LICENSE_OK.match(str(record.get('license', '')).strip()) \
                    or re.search(r'\bNC\b|\bND\b|-NC|-ND|rights reserved', str(record.get('license', '')), re.I):
                found.append(f"{where}: licensen {record.get('license')!r} på källan {src} är inte tillåten för ljud (PD, CC0, CC BY, CC BY-SA)")
        rec = clip.get('reconstruction')
        if clip.get('reconstructed') is True and not isinstance(rec, dict):
            found.append(f"{where}: reconstructed är true men reconstruction (text och källa) saknas")
        if clip.get('reconstructed') is False and rec is not None:
            found.append(f"{where}: reconstruction hör bara till ett rekonstruerat klipp (reconstructed true)")
        if isinstance(rec, dict) and isinstance(rec.get('source'), str) and rec['source'] not in sources_by_id:
            found.append(f"{where}: reconstruction.source {rec['source']} finns inte i sources.json")
        about = clip.get('about')
        if isinstance(about, dict):
            for s in about.get('sources') or []:
                if not isinstance(s, str):
                    continue  # JSON Schema ger ett tydligare formfel.
                if s not in sources_by_id:
                    found.append(f"{where}: about.sources: källan {s} finns inte i sources.json")
                elif s not in (event.get('sources') or []):
                    found.append(f"{where}: about.sources: källan {s} saknas i händelsens sources")
        f = clip.get('file')
        if isinstance(f, str) and f.startswith('audio/') and audio_root is not None:
            path = (audio_root / f).resolve()
            if audio_root.resolve() not in path.parents or not path.is_file():
                found.append(f"{where}: {f} saknas i dist/")
            elif path.stat().st_size > AUDIO_MAX_BYTES:
                found.append(f"{where}: {f} är {path.stat().st_size // 1024} kB, gränsen är cirka 100 kB")
            if not f.startswith(f'audio/{eid}-'):
                found.append(f"{where}: filnamnet ska börja med audio/{eid}-")
    return found


def sprakljud_problems(doc, languages_doc, sources_by_id, audio_root=None):
    """Språkvyns ljudklipp (#5558, fältet sprakvyn i data/resa-ljud.json): språket finns i data/sprak.json och talas i dag
    (utdöda språk får bara rekonstruktioner, och sådana finns inte här), filsidans källa har en tillåten licens och filen finns."""
    found = []
    languages = {s.get('id'): s for s in (languages_doc or {}).get('languages') or []}
    for index, c in enumerate((doc or {}).get('sprakvyn') or []):
        where = f"data/resa-ljud.json (sprakvyn[{index}], {c.get('sprak')})"
        language = languages.get(c.get('sprak'))
        if language is None:
            found.append(f'{where}: språket finns inte i data/sprak.json')
        elif language.get('spokenTo') is not None:
            found.append(f'{where}: språket talas inte längre, en inspelning får inte visas')
        record = sources_by_id.get(c.get('source'))
        licence = str((record or {}).get('license', '')).strip()
        if record is None:
            found.append(f"{where}: källan {c.get('source')} finns inte i sources.json")
        elif not AUDIO_LICENSE_OK.match(licence) or re.search(r'\bNC\b|\bND\b|-NC|-ND|rights reserved', licence, re.I):
            found.append(f'{where}: licensen {licence!r} är inte tillåten för ljud')
        for field in ('speaker', 'lang'):
            if not c.get(field):
                found.append(f'{where}: {field} saknas')
        f = str(c.get('file'))
        if not f.startswith('audio/resa/'):
            found.append(f'{where}: filen ska ligga i audio/resa/')
        elif audio_root is not None:
            path = audio_root / f
            if not path.is_file():
                found.append(f'{where}: {f} saknas i dist/')
            elif path.stat().st_size > AUDIO_MAX_BYTES:
                found.append(f'{where}: {f} är över gränsen på cirka 100 kB')
    return found


MUSIC_MAX_BYTES = 500 * 1024  # ett utdrag på högst 60 sekunder i 64 kbit/s


def vasen_intro_problems(doc):
    """Mytologierna i korthet (#5485): intros i data/prova-vasen.json är frivilligt. Varje intro har texter på fem språk, öppna
    källor och en rubrik i data/ui (prova.vasen.brief.<id>), och pekar bara på väsen i gruppen myt, vart och ett högst en gång."""
    found, seen, used = [], set(), set()
    myths = {b.get('id') for b in (doc or {}).get('beings') or [] if b.get('group') == 'myt'}
    for index, i in enumerate((doc or {}).get('intros') or []):
        where = f"data/prova-vasen.json (intros {i.get('id', f'[{index}]')})"
        if not i.get('id') or i['id'] in seen:
            found.append(f'{where}: id saknas eller finns flera gånger')
        seen.add(i.get('id'))
        for field in ('text', 'known'):
            for lang in ('sv', 'en', 'de', 'es', 'fr'):
                if not str((i.get(field) or {}).get(lang) or '').strip():
                    found.append(f'{where}: {field} saknar {lang}')
        if i.get('review') not in ('source-checked', 'two-sources'):
            found.append(f'{where}: review måste vara source-checked eller two-sources')
        sources = i.get('sources') or []
        if not sources or not all(s.get('title') and str(s.get('url', '')).startswith('https://') for s in sources):
            found.append(f'{where}: minst en källa med title och https-adress behövs')
        picture = i.get('picture')  # valfri bild (#5556), samma form som väsendenas picture
        if picture is not None:
            for lang in ('sv', 'en', 'de', 'es', 'fr'):
                if not str((picture.get('caption') or {}).get(lang) or '').strip():
                    found.append(f'{where}: picture.caption saknar {lang}')
            if not str(picture.get('file', '')).startswith('images/vasen/') or not (DIST / picture['file']).is_file():
                found.append(f"{where}: bildfilen {picture.get('file')} finns inte")
            if not all(picture.get(k) for k in ('credit', 'license', 'width', 'height')) or not str(picture.get('url', '')).startswith('https://commons.wikimedia.org/wiki/File:'):
                found.append(f'{where}: picture behöver credit, license, width, height och filsidan på Commons')
        if not isinstance(i.get('beings'), list):  # tom lista: levande religion utan figurer (#5515)
            found.append(f'{where}: beings saknas')
        for b in i.get('beings') or []:
            if b not in myths:
                found.append(f'{where}: {b} finns inte i gruppen myt')
            if b in used:
                found.append(f'{where}: {b} står i flera intros')
            used.add(b)
    return found


GESTALTER_PER_MYT = (4, 8)  # så många gudar och gestalter en mytologi har när listan finns (#5598)


def gestalt_problems(doc, files):
    """Gudar och gestalter (#5598): intros[].characters i data/prova-vasen.json är frivilligt och har id, name och who på fem språk.
    files är { mytologi: innehållet i data/gestalter/<mytologi>.json }: samma gestalter i samma ordning, och inga filer utan rad i listan.
    Gestalterna har aldrig koordinater, så att de inte kan hamna på en påhittad plats på klotet."""
    found, langs = [], ('sv', 'en', 'de', 'es', 'fr')
    intros = {i.get('id'): i for i in (doc or {}).get('intros') or []}
    for myth, intro in intros.items():
        rows = intro.get('characters')
        if rows is None:
            continue
        where = f'data/prova-vasen.json (intros {myth}, characters)'
        count = len(rows) + len(intro.get('beings') or [])
        if not GESTALTER_PER_MYT[0] <= count <= GESTALTER_PER_MYT[1]:
            found.append(f'{where}: {count} gudar och gestalter, ska vara {GESTALTER_PER_MYT[0]}–{GESTALTER_PER_MYT[1]}')
        ids = [r.get('id') for r in rows] + list(intro.get('beings') or [])
        if len(set(ids)) != len(ids):
            found.append(f'{where}: samma id finns flera gånger')
        for r in rows:
            if set(r) - {'hidden'} != {'id', 'name', 'who'} or r.get('hidden', True) is not True:
                found.append(f"{where}: {r.get('id')} ska ha bara id, name, who och ev. hidden: true")
            for field in ('name', 'who'):
                for lang in langs:
                    if not str((r.get(field) or {}).get(lang) or '').strip():
                        found.append(f"{where}: {r.get('id')} saknar {field}.{lang}")
        cards = files.get(myth)
        if cards is None:
            found.append(f'{where}: data/gestalter/{myth}.json saknas')
        elif cards.get('id') != myth or [c.get('id') for c in cards.get('characters') or []] != [r.get('id') for r in rows]:
            found.append(f'data/gestalter/{myth}.json: gestalterna är inte desamma, i samma ordning, som i data/prova-vasen.json')
    for myth in files:
        if (intros.get(myth) or {}).get('characters') is None:
            found.append(f'data/gestalter/{myth}.json: mytologin har inga characters i data/prova-vasen.json')
    return found


def musik_problems(doc, sources_by_id, event_ids, audio_root=None):
    """Provläget Musik (#4723): händelserna finns, inspelningens källa (filsidan) finns och har en tillåten
    licens (PD, CC0, CC BY, CC BY-SA, aldrig NC eller ND), och ljudfilen finns och är inte för stor."""
    found, seen = [], set()
    for index, p in enumerate((doc or {}).get('pieces') or []):
        if not isinstance(p, dict):
            continue  # JSON Schema ger ett tydligare formfel.
        where = f"data/musik.json ({p.get('id', f'[{index}]')})"
        for key in [('id', p.get('id'))]:
            if key in seen:
                found.append(f'{where}: {key[0]} {key[1]} finns flera gånger')
            seen.add(key)
        for e in p.get('events') or []:
            if e not in event_ids:
                found.append(f'{where}: händelsen {e} finns inte i events.json')
        for sid in p.get('sources') or []:
            if sid not in sources_by_id:
                found.append(f'{where}: källan {sid} finns inte i sources.json')
        if not p.get('file'):
            if not p.get('about') or not p.get('sources'):
                found.append(f'{where}: ett stycke utan inspelning behöver about och sources')
            continue
        record = sources_by_id.get(p.get('source'))
        lic = str((record or {}).get('license', '')).strip()
        if record is None:
            found.append(f"{where}: källan {p.get('source')} finns inte i sources.json")
        elif not AUDIO_LICENSE_OK.match(lic) or re.search(r'\bNC\b|\bND\b|-NC|-ND|rights reserved', lic, re.I):
            found.append(f'{where}: licensen {lic!r} är inte tillåten för musik (PD, CC0, CC BY, CC BY-SA)')
        path = audio_root / str(p.get('file')) if audio_root is not None else None
        if path is not None and not path.is_file():
            found.append(f"{where}: {p.get('file')} saknas i dist/")
        elif path is not None and path.stat().st_size > MUSIC_MAX_BYTES:
            found.append(f"{where}: {p.get('file')} är över gränsen på cirka 500 kB")
    return found


HUMOR_FORBIDDEN_CATEGORIES = {'krig', 'halsa', 'katastrofer'}  # krig, sjukdom, död och katastrofer får aldrig en humorvariant (#924)


def humor_problems(doc, events_by_id):
    """Humorläget (#924, #2623): att händelsen finns och att humorn inte hamnar på förbjudet ämne."""
    found = []
    for eid, variant in ((doc or {}).get('humor') or {}).items():
        e = events_by_id.get(eid)
        where = f'data/humor/humor.json ({eid})'
        if e is None:
            found.append(f'{where}: händelsen finns inte i data/events.json')
        elif e.get('category') in HUMOR_FORBIDDEN_CATEGORIES or e.get('kind') == 'war':
            found.append(f'{where}: humor är förbjudet för kategorin {e.get("category")} (krig, sjukdom, död och katastrofer)')
    return found


QUOTE_SHORT_MAX = 300  # tecken i original.text för rights short-quote (citaträtten, #566); samma gränser i js/citat-rules.js
QUOTE_SONG_MAX = 100  # låttexter (song) med short-quote, beslut 2026-12-24
QUOTE_SONG_LINES = 2


def perspektiv_problems(doc, src_ids, event_ids):
    """I perspektiv (#128): det som den lilla schemakontrollen inte kan uttrycka. Händelser och källor finns, id är unika,
    värdena är positiva tal (kvoten räknas fram ur dem och lagras aldrig), alla fem språken finns på allt som visas."""
    found = []
    seen = set()
    langs = ('sv', 'en', 'de', 'es', 'fr')
    for index, p in enumerate((doc or {}).get('perspektiv') or []):
        if not isinstance(p, dict):
            continue  # JSON Schema ger ett tydligare formfel.
        pid = p.get('id', f'[{index}]')
        where = f'data/perspektiv.json ({pid})'
        if pid in seen:
            found.append(f'{where}: id finns flera gånger')
        seen.add(pid)
        for ev in p.get('events') or []:
            if ev not in event_ids:
                found.append(f'{where}: händelsen {ev} finns inte i events.json')
        show = p.get('show')
        if isinstance(show, list) and len(show) == 2 and all(isinstance(y, int) for y in show) and show[0] > show[1]:
            found.append(f'{where}: show börjar efter att det slutar')
        for key in ('title', 'measure'):
            for lang in langs:
                if not (isinstance(p.get(key), dict) and p[key].get(lang)):
                    found.append(f'{where}: {key} saknar {lang}')
        for side in ('a', 'b'):
            s = p.get(side)
            if not isinstance(s, dict):
                continue
            value = s.get('value')
            if isinstance(value, bool) or not isinstance(value, (int, float)) or value <= 0:
                found.append(f'{where}: {side}.value måste vara ett positivt tal')
            for key in ('label', 'unit', 'note'):
                if key == 'note' and key not in s:
                    continue
                for lang in langs:
                    if not (isinstance(s.get(key), dict) and s[key].get(lang)):
                        found.append(f'{where}: {side}.{key} saknar {lang}')
            for sid in s.get('sources') or []:
                if sid not in src_ids:
                    found.append(f'{where}: källan {sid} finns inte i sources.json')
    return found


def citat_problems(doc, src_ids, event_ids):
    """Dagens citat (#566, #2616): det som den lilla schemakontrollen inte kan uttrycka."""
    found = []
    seen = set()
    for index, q in enumerate((doc or {}).get('citat') or []):
        if not isinstance(q, dict):
            continue  # JSON Schema ger ett tydligare formfel.
        qid = q.get('id', f'[{index}]')
        where = f'data/citat.json ({qid})'
        if qid in seen:
            found.append(f'{where}: id finns flera gånger')
        seen.add(qid)
        if 'person' not in q and 'work' not in q:
            found.append(f'{where}: person eller work (verk) krävs')
        for s in q.get('sources') or []:
            sid = s.get('id') if isinstance(s, dict) else None
            if isinstance(sid, str) and sid not in src_ids:
                found.append(f'{where}: källan {sid} finns inte i sources.json')
        event = q.get('event')
        if isinstance(event, str) and event not in event_ids:
            found.append(f'{where}: händelsen {event} finns inte i events.json')
        original = q.get('original') if isinstance(q.get('original'), dict) else {}
        text = original.get('text')
        if q.get('rights') == 'short-quote' and isinstance(text, str) and len(text) > QUOTE_SHORT_MAX:
            found.append(f'{where}: ett kort citat (short-quote) får vara högst {QUOTE_SHORT_MAX} tecken, är {len(text)}')
        if q.get('rights') == 'short-quote':
            work = q.get('work').get('sv') if isinstance(q.get('work'), dict) else None
            if q.get('song') is True and isinstance(text, str) and (len(text) > QUOTE_SONG_MAX or len(text.strip().splitlines()) > QUOTE_SONG_LINES):
                found.append(f'{where}: ett kort citat ur en låttext får vara högst {QUOTE_SONG_LINES} rader och {QUOTE_SONG_MAX} tecken')
            if q.get('song') is not True and isinstance(work, str) and re.search(r'\b(sång|låt)\b', work, re.I):
                found.append(f'{where}: work säger sång eller låt, då krävs song: true')
        lang = original.get('lang')
        translation = q.get('translation')
        if isinstance(lang, str) and isinstance(translation, dict) and lang.split('-')[0] in translation:
            found.append(f'{where}: translation har originalets språk ({lang}); originalet visas i stället')
        if isinstance(translation, dict) and not any(isinstance(v, str) and v for v in translation.values()):
            found.append(f'{where}: translation är tom; ta bort fältet i stället')
        # Svenskt original (#4780): då står svenskan i originalet och translation saknar sv; alla andra originalspråk kräver sv
        if isinstance(lang, str) and lang.split('-')[0] != 'sv' and not (isinstance(translation, dict) and translation.get('sv')):
            found.append(f'{where}: translation.sv krävs när originalet inte är svenska ({lang})')
        attributed = q.get('attributed')
        if isinstance(attributed, dict) and q.get('review') == 'two-sources':
            found.append(f'{where}: ett tillskrivet citat kan inte ha two-sources')
    return found


def sprak_problems(doc, sources_by_id):
    """Språkens historia (#4725): det som schemakontrollen inte kan uttrycka i data/sprak.json. Id är unika, språk och källor finns,
    platserna ligger på jorden, åren går framåt, och ett år visas alltid med sin etikett (som bär "cirka")."""
    found = []
    doc = doc if isinstance(doc, dict) else {}
    rows = {k: [x for x in doc.get(k) or [] if isinstance(x, dict)] for k in ('languages', 'links', 'meetings', 'isolates', 'dark')}
    known = [x.get('id') for x in rows['languages']]
    for kind, entries in rows.items():
        keys = [x.get('id', x.get('language')) for x in entries]
        for key in sorted({str(k) for k in keys if keys.count(k) > 1}):
            found.append(f'data/sprak.json ({kind}): {key} finns flera gånger')
        for x in entries:
            where = f"data/sprak.json ({kind}: {x.get('id', x.get('language'))})"
            for ref in ('language', 'from', 'to'):
                if ref in x and x[ref] not in known:
                    found.append(f'{where}: språket {x[ref]} finns inte')
            parts = [p for p in x.get('parts') or [] if isinstance(p, dict)]
            for s in [s for y in [x, *parts] for s in y.get('sources') or []]:
                if s not in sources_by_id:
                    found.append(f'{where}: källan {s} finns inte i sources.json')
            for place in [y['place'] for y in [x, *parts] if 'place' in y]:
                if not (isinstance(place, list) and len(place) == 2 and all(isinstance(n, (int, float)) for n in place) and abs(place[1]) <= 90):
                    found.append(f'{where}: place ska vara [longitud, latitud]')
            for a, b in (('textsFrom', 'textsTo'), ('yearFrom', 'yearTo')):
                if x.get(a) is not None and x.get(b) is not None and x[a] > x[b]:
                    found.append(f'{where}: {a} är senare än {b}')
            if kind == 'languages':
                silent = [k in x for k in ('silentFrom', 'silentTo', 'silentLabel')]
                if any(silent) and not all(silent) or all(silent) and (x['silentFrom'] >= x['silentTo'] or x.get('spokenTo') is not None):
                    found.append(f'{where}: silentFrom, silentTo och silentLabel hör ihop, går framåt och kräver att språket talas i dag')
                for year in ('textsFrom', 'textsTo', 'spokenTo'):
                    if (x.get(year) is None) != (f'{year}Label' not in x):
                        found.append(f'{where}: {year} och {year}Label ska finnas tillsammans')
    for ref in (doc.get('swedish') or {}).get('sources') or []:
        if ref not in sources_by_id:
            found.append(f'data/sprak.json (swedish): källan {ref} finns inte i sources.json')
    return found


ORD_AUDIO_LICENSE_OK = re.compile(r'^(CC0|CC BY \d(?:\.\d)?(?: [A-Za-z]{2,3})?|Public domain|PD)\b', re.I)  # snävare än händelsernas ljud: inte CC BY-SA


def ord_problems(doc, sources_by_id, audio_root=None):
    """Språklabbet (#4200): det som den lilla schemakontrollen inte kan uttrycka i data/ord.json. Grupperna finns och används,
    ett lån pekar på en annan grupp, källorna finns, inget ord är ett utkast, och ljudet har tillåten licens och en fil."""
    found = []
    seen = set()
    # Släktträdet (#4698): varje språk står på en enda gren, med källa, och varje ordform hör till ett språk i trädet
    in_tree = []
    for family in (doc or {}).get('tree') or []:
        for branch in (family.get('branches') or []) if isinstance(family, dict) else []:
            for language in (branch.get('languages') or []) if isinstance(branch, dict) else []:
                in_tree.append(language.get('lang'))
                if language.get('source') not in sources_by_id:
                    found.append(f"data/ord.json (tree): källan {language.get('source')} finns inte i sources.json")
    for lang in sorted({x for x in in_tree if in_tree.count(x) > 1}):
        found.append(f'data/ord.json (tree): språket {lang} står på flera grenar')
    for index, w in enumerate((doc or {}).get('words') or []):
        if not isinstance(w, dict):
            continue  # JSON Schema ger ett tydligare formfel.
        where = f"data/ord.json ({w.get('id', f'[{index}]')})"
        if w.get('id') in seen:
            found.append(f'{where}: id finns flera gånger')
        seen.add(w.get('id'))
        if w.get('review') == 'draft':
            found.append(f'{where}: draft får inte visas; lägg utkast i data/utkast/')
        groups = [g for g in w.get('groups') or [] if isinstance(g, dict)]
        forms = [f for f in w.get('forms') or [] if isinstance(f, dict)]
        ids = [g.get('id') for g in groups]
        if len(ids) != len(set(ids)):
            found.append(f'{where}: samma grupp-id finns flera gånger')
        langs = [f.get('lang') for f in forms]
        if len(langs) != len(set(langs)):
            found.append(f'{where}: samma språk finns flera gånger')
        for lang in langs:
            if lang not in in_tree:
                found.append(f'{where}: språket {lang} saknas i tree')
        for g in groups:
            if g.get('id') not in {f.get('group') for f in forms}:
                found.append(f"{where}: gruppen {g.get('id')} används inte av någon ordform")
            if 'loanFrom' in g and (g['loanFrom'] not in ids or g['loanFrom'] == g.get('id')):
                found.append(f"{where}: loanFrom {g['loanFrom']} ska vara en annan grupp i samma ord")
            for s in g.get('sources') or []:
                if s not in sources_by_id:
                    found.append(f'{where}: källan {s} finns inte i sources.json')
        for f in forms:
            if f.get('group') not in ids:
                found.append(f"{where}: gruppen {f.get('group')} finns inte")
            audio = f.get('audio')
            if not isinstance(audio, dict):
                continue
            record = sources_by_id.get(audio.get('source'))
            if record is None:
                found.append(f"{where}: ljudkällan {audio.get('source')} finns inte i sources.json")
            elif not ORD_AUDIO_LICENSE_OK.match(str(record.get('license', '')).strip()):
                found.append(f"{where}: licensen {record.get('license')!r} är inte tillåten för ordens uttal (public domain, CC0, CC BY)")
            path = audio_root / str(audio.get('file')) if audio_root is not None else None
            if path is not None and not path.is_file():
                found.append(f"{where}: {audio.get('file')} saknas i dist/")
            elif path is not None and path.stat().st_size > AUDIO_MAX_BYTES:
                found.append(f"{where}: {audio.get('file')} är över gränsen på cirka 100 kB")
    return found


# Stat utan känd gräns (#2930, capitalPoint): fält som hör till en stat med gräns, ett försvunnet land eller ett område
CAPITAL_POINT_FORBIDDEN = ('file', 'vanished', 'areaKind', 'symbol', 'flags', 'capitals', 'modernState', 'polityFacts',
                           'lineage', 'labelAt', 'uncertainBorder', 'homeland', 'influence')


def capital_point_problems(g):
    """Det som schemat inte kan uttrycka för en grupp med capitalPoint (#2930), som text. Tom lista när gruppen är rätt."""
    cp = g.get('capitalPoint')
    if cp is None:
        return []
    where = f"data/empires/index.json ({g.get('id')})"
    if not isinstance(cp, dict):
        return [f'{where}: capitalPoint ska vara ett objekt']
    found = [f'{where}: en stat utan känd gräns (capitalPoint) får inte ha {f} (#2930)' for f in CAPITAL_POINT_FORBIDDEN if f in g]
    if g.get('polities'):
        found.append(f'{where}: en stat utan känd gräns (capitalPoint) har ingen gräns, så polities ska vara tom (#2930)')
    if not g.get('facts'):
        found.append(f'{where}: en stat utan känd gräns (capitalPoint) måste ha en faktaruta (facts), förslaget 4a (#2930)')
    founded, dissolved = cp.get('founded'), cp.get('dissolved')
    if isinstance(founded, int) and isinstance(dissolved, int):
        if founded > dissolved:
            found.append(f'{where}: capitalPoint.founded ({founded}) är efter dissolved ({dissolved})')
        if g.get('from') != founded or g.get('to') != dissolved:
            found.append(f"{where}: from/to ({g.get('from')}–{g.get('to')}) ska vara capitalPoint.founded/dissolved ({founded}–{dissolved})")
    # Precisionen och edtf hör ihop (förslaget 4d): grövre än år (århundrade 7, årtionde 8) skrivs med X i edtf ("12XX/13XX"),
    # år eller finare utan X; precision utan edtf går inte att visa öppet
    precision, edtf = cp.get('precision'), cp.get('edtf')
    if isinstance(precision, int):
        if not isinstance(edtf, str):
            found.append(f'{where}: capitalPoint.precision kräver edtf (osäkerheten ska synas)')
        elif precision <= 8 and 'X' not in edtf:
            found.append(f'{where}: capitalPoint.precision {precision} (grövre än år) kräver X i edtf, till exempel "12XX/13XX"')
        elif precision >= 9 and 'X' in edtf:
            found.append(f'{where}: capitalPoint.edtf {edtf!r} har X men precision {precision} är år eller finare')
    # Huvudstaden visas på alla språk: engelskan är reserven efter valt språk (CLAUDE.md, Datamodell)
    if isinstance(cp.get('capital'), dict) and isinstance(cp['capital'].get('name'), dict) and not cp['capital']['name'].get('en'):
        found.append(f'{where}: capitalPoint.capital.name saknar en')
    coords = (cp.get('point') or {}).get('coordinates')
    if isinstance(coords, list) and len(coords) == 2 and all(isinstance(c, (int, float)) for c in coords):
        if not (-180 <= coords[0] <= 180 and -90 <= coords[1] <= 90):
            found.append(f'{where}: capitalPoint.point ska vara [longitud, latitud], är {coords}')
    return found


def knowledge_geometry_ok(geometry):
    if not isinstance(geometry, dict) or geometry.get('type') not in ('Polygon', 'MultiPolygon'):
        return False
    coords = geometry.get('coordinates')
    polygons = [coords] if geometry['type'] == 'Polygon' else coords
    if not isinstance(polygons, list) or not polygons:
        return False
    for polygon in polygons:
        if not isinstance(polygon, list) or not polygon:
            return False
        for ring in polygon:
            if not isinstance(ring, list) or len(ring) < 4 or ring[0] != ring[-1]:
                return False
            for point in ring:
                if not isinstance(point, list) or len(point) != 2 or any(type(v) not in (int, float) for v in point):
                    return False
                if not (-180 <= point[0] <= 180 and -90 <= point[1] <= 90):
                    return False
            if len(set(map(tuple, ring))) < 3:
                return False
    return True


def validate_knowledge(entries, source_ids):
    if not isinstance(entries, list):
        err('data/upptackt.json: knowledge ska vara en lista')
        return
    seen = set()
    for i, entry in enumerate(entries):
        where = f'data/upptackt.json (knowledge[{i}])'
        if not isinstance(entry, dict):
            err(f'{where}: posten ska vara ett objekt')
            continue
        key = entry.get('id')
        if not isinstance(key, str) or not key.strip():
            err(f'{where}: id saknas')
        else:
            where = f'data/upptackt.json (knowledge[{i}], {key})'
            if key in seen:
                err(f'{where}: dubblerat id')
            seen.add(key)
        start = entry.get('from')
        end = entry.get('to', start)
        if type(start) is not int or type(end) is not int or start > end:
            err(f'{where}: from och eventuellt to ska vara heltalsår med from ≤ to')
        level = entry.get('level', 1)
        if type(level) not in (int, float) or not 0 < level <= 1:
            err(f'{where}: level ska vara ett tal större än 0 och högst 1')
        if not knowledge_geometry_ok(entry.get('geometry')):
            err(f'{where}: geometry kräver Polygon eller MultiPolygon med slutna ringar och giltiga koordinater')
        sources = entry.get('sources')
        if not isinstance(sources, list) or not sources:
            err(f'{where}: sources ska vara en lista med minst en källa')
        else:
            for source in sources:
                if not isinstance(source, str) or source not in source_ids:
                    err(f'{where}: källan {source} finns inte i sources.json')
        note = entry.get('note')
        for lang in ('sv', 'en'):
            if not isinstance(note, dict) or not isinstance(note.get(lang), str) or not note[lang].strip():
                err(f'{where}: note.{lang} saknas')


def religion_card_problems(doc, source_ids):
    """Tro utan stat (#2615): ett kort utan snapshots ska ha status, sensitivity och facts med timeframe; alla källor i
    faktarutorna (även tidsramens) ska finnas i sources.json. Ger en lista med fel som text, tom när allt stämmer."""
    found = []
    for r in doc.get('religions', []):
        where = f"data/religions.json ({r.get('id')})"
        f = r.get('facts') or {}
        if not r.get('snapshots'):
            for name in ('status', 'sensitivity'):
                if name not in r:
                    found.append(f'{where}: ett kort utan snapshots ska ha {name}')
            if not f:
                found.append(f'{where}: ett kort utan snapshots ska ha facts')
            elif 'timeframe' not in f:
                found.append(f'{where}: ett kort utan snapshots ska ha facts.timeframe (raden Tidsram med källa)')
        ids = [*f.get('sources', []), *(f.get('timeframe') or {}).get('sources', []),
               *[i for m in f.get('milestones', []) for i in m.get('sources', [])]]
        if f.get('image'):  # bilden överst i faktarutan (#5615)
            ids.append(f['image'].get('source'))
        for i in ids:
            if i not in source_ids:
                found.append(f'{where}: källan {i} finns inte i sources.json')
    # Besläktat (#5603): varje samband gäller kända religioner, har unikt id och källor som finns
    known, seen = {r.get('id') for r in doc.get('religions', [])}, set()
    for x in doc.get('related', []):
        where = f"data/religions.json (related, {x.get('id')})"
        if x.get('id') in seen:
            found.append(f'{where}: id finns två gånger')
        seen.add(x.get('id'))
        found += [f'{where}: religionen {i} finns inte' for i in x.get('between', []) if i not in known]
        found += [f'{where}: källan {i} finns inte i sources.json' for i in x.get('sources', []) if i not in source_ids]
        if len(x.get('between', [])) + len(x.get('myths', [])) < 2:
            found.append(f'{where}: ett samband ska gälla minst två kort')
    return found


def load_schema(name):
    path = ROOT / 'schemas' / name
    try:
        return json.loads(path.read_text(encoding='utf-8'))
    except (OSError, ValueError) as e:
        err(f'schemas/{name}: går inte att läsa ({e})')
        return None


def validate_schema_file(data_path, value, schema_name):
    schema = load_schema(schema_name)
    if schema is None:
        return
    for problem in schema_errors(value, schema):
        err(f'{data_path}: schemafel: {problem}')


if not DIST.is_dir():
    print(f'validate-site: {DIST} finns inte; kör scripts/build-site.sh först', file=sys.stderr)
    sys.exit(1)

# 1. index.html
exists('index.html', 'Startsidan')

# 2. Förbjudna filer och mappar
for p in sorted(DIST.rglob('*')):
    r = rel(p) + ('/' if p.is_dir() else '')
    if any(r.startswith(f) for f in FORBIDDEN) or p.name in FORBIDDEN_NAMES \
            or (p.is_file() and p.suffix in FORBIDDEN_SUFFIXES):
        err(f'Intern fil får inte publiceras: {r}')

# 2b. Provdata för flödet (#3868): får bara finnas i bygget för dev och måste vara märkt som provdata
_prov = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'flodesprov.py'), 'kontrollera', str(DIST)],
                       capture_output=True, text=True)
if _prov.returncode != 0:
    for _rad in _prov.stderr.strip().splitlines():
        err(_rad)

# 2c. Provläget ?prova= (#4458): får bara vara påslaget i bygget för dev
_prova = subprocess.run([sys.executable, '-I', str(ROOT / 'scripts' / 'provlage.py'), 'kontrollera', str(DIST)],
                        capture_output=True, text=True)
if _prova.returncode != 0:
    for _rad in _prova.stderr.strip().splitlines():
        err(_rad)

# 2d. Uppflyttade områden (js/prova-uppflyttat.js): datafilerna de hämtar vid start måste finnas i dist/ (fynd 16, #5164: prova-vasen.json 404)
_UPP_DATA = {'vasen': 'data/prova-vasen.json', 'musik': 'data/musik.json'}
_upp_src = (ROOT / 'js' / 'prova-uppflyttat.js').read_text(encoding='utf-8')
if re.search(r'^export const UPPFLYTTADE_I_PRODUKTION = true;$', _upp_src, re.M):
    for _namn, _fil in _UPP_DATA.items():
        if re.search(rf'^\s*{_namn}: true,', _upp_src, re.M) and not (DIST / _fil).is_file():
            err(f'{_fil} saknas i dist/ men området "{_namn}" är uppflyttat i produktion (js/prova-uppflyttat.js); kopiera filen i scripts/build-site.sh')

# 3. JSON-syntax
for p in sorted(DIST.rglob('*.json')):
    load(rel(p))


# 4. index.html: lokala src och href
class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        for k, v in attrs:
            if k in ('src', 'href') and v:
                self.refs.append(v)


# Sidor utöver startsidan med egna ingångar: prototypen av affisch A (#2582), som har js/affisch-a.js som ingång
PAGES = ['index.html', 'affisch-a.html', 'spel.html']  # spel.html bara i dev-bygget (#472)
for page in PAGES:
    if (DIST / page).is_file():
        parser = Refs()
        parser.feed((DIST / page).read_text(encoding='utf-8'))
        for ref in parser.refs:
            if re.match(r'^([a-z]+:|//|#)', ref):
                continue  # extern adress, e-post eller ankare
            exists(ref.split('#')[0].split('?')[0], page)

# 4b. Manifestet (#4359): giltig JSON, och varje ikon finns med den storlek som manifestet anger
if (DIST / 'manifest.webmanifest').is_file():
    _man = load('manifest.webmanifest')
    for _ik in (_man or {}).get('icons', []):
        _fil = DIST / _ik['src']
        if not _fil.is_file():
            err(f"manifest.webmanifest: ikonen {_ik['src']} saknas")
        else:
            _b = _fil.read_bytes()
            _w, _h = int.from_bytes(_b[16:20], 'big'), int.from_bytes(_b[20:24], 'big')
            if f'{_w}x{_h}' != _ik['sizes']:
                err(f"manifest.webmanifest: ikonen {_ik['src']} är {_w}x{_h}, manifestet säger {_ik['sizes']}")
else:
    err('manifest.webmanifest saknas')

# 5. JS-importer, och att varje modul nås från js/main.js
IMPORT = re.compile(r'''(?:^|\s)(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}/[^'"]+)['"]|import\(\s*['"](\.{1,2}/[^'"]+)['"]\s*\)''', re.M)
graph = {}
for p in sorted(DIST.rglob('*.js')):
    src = p.read_text(encoding='utf-8')
    graph[rel(p)] = []
    for m in IMPORT.finditer(src):
        target = (p.parent / (m.group(1) or m.group(2))).resolve()
        if DIST not in target.parents or not target.is_file():
            err(f'{rel(p)}: importen {m.group(1) or m.group(2)} saknas')
        else:
            graph[rel(p)].append(rel(target))
seen, todo = set(), ['js/main.js', 'js/affisch-a.js', 'js/spel.js', 'js/start-vakt.js']  # start-vakt.js är ett vanligt skript i index.html (#5050)
while todo:
    f = todo.pop()
    if f in seen or f not in graph:
        continue
    seen.add(f)
    todo += graph[f]
for f in sorted(set(graph) - seen):
    err(f'{f} importeras inte från js/main.js, js/affisch-a.js, js/spel.js eller index.html (onödig fil i dist/, eller saknas importen?)')

# 6. Datafiler som laddas med getJSON('…'). Valfria filer (sidan klarar sig utan dem) får saknas: data/rymd.json (#1527)
OPTIONAL_DATA = {'data/rymd.json', 'data/moments.json'}
for p in sorted(DIST.rglob('*.js')):
    for path in re.findall(r'''getJSON\(\s*['"]([^'"]+)['"]''', p.read_text(encoding='utf-8')):
        if path in OPTIONAL_DATA and not (DIST / path).exists():
            continue
        exists(path, f'{rel(p)} (getJSON)')

# 7. Filer som data pekar på
empires = load('data/empires/index.json') if (DIST / 'data/empires/index.json').is_file() else None
places_doc = load('data/platser.json') if (DIST / 'data/platser.json').is_file() else None
country_ids = {p['id'] for p in (places_doc or {}).get('places', [])
               if p.get('id') and p.get('type') == 'country' and p.get('review') != 'draft'}
group_ids = {g.get('id') for g in (empires or {}).get('groups', [])}
for g in (empires or {}).get('groups', []):
    v = g.get('vanished') or {}
    # Ett försvunnet land utan gräns i Cliopatria har ingen fil, bara en punkt (#72), och en stat utan känd gräns bara en
    # romb på huvudstaden (#2930, capitalPoint)
    if 'file' in g or not (v.get('point') or 'capitalPoint' in g):
        exists(g.get('file', ''), f"data/empires/index.json ({g.get('id')})")
    for problem in capital_point_problems(g):
        err(problem)
    # Föregångare och efterträdare som är riken pekar på en grupp som finns (#72)
    ln = g.get('lineage') or {}  # släktband för ett rike som finns kvar (#1116)
    for x in v.get('predecessors', []) + v.get('successors', []) + ln.get('predecessors', []) + ln.get('successors', []):
        if 'place' in x:
            where = f"data/empires/index.json ({g.get('id')}, släktband)"
            if 'group' in x:
                err(f'{where}: place och group får inte kombineras')
            if not isinstance(x['place'], str) or x['place'] not in country_ids:
                err(f"{where}: place {x['place']} saknar publicerat landskort")
            if not x.get('wikidata'):
                err(f'{where}: place kräver ett kontrollerat Wikidata-id')
        if x.get('group') and x['group'] not in group_ids:
            err(f"data/empires/index.json ({g.get('id')}): gruppen {x['group']} finns inte")
    # Område som inte är en stat (#1300, areaKind): faktarutan är obligatorisk, och inget som hör till en stat
    if g.get('areaKind'):
        where = f"data/empires/index.json ({g.get('id')})"
        if not g.get('facts'):
            err(f'{where}: ett område med areaKind måste ha en faktaruta (facts), beslutet 2026-11-13 punkt 6')
        for field in ('symbol', 'flags', 'capitals', 'modernState'):
            if g.get(field):
                err(f'{where}: ett område med areaKind får inte ha {field} (ingen medalj, flagga eller huvudstad, punkt 5)')
        if any((pf or {}).get('symbol') for pf in (g.get('polityFacts') or {}).values()):
            err(f'{where}: ett område med areaKind får inte ha symbol i polityFacts (punkt 5)')
area_groups = {g.get('id') for g in (empires or {}).get('groups', []) if g.get('areaKind')}
capital_point_groups = {g.get('id') for g in (empires or {}).get('groups', []) if 'capitalPoint' in g}  # #2930

# Vägar och resor (#38): filerna i index.json finns och går att läsa (JSON-syntaxen kontrolleras i steg 3)
routes = []
routes_index = load('data/routes/index.json') if exists('data/routes/index.json', 'Vägar och resor') else None
for f in (routes_index or {}).get('files', []):
    f = f if isinstance(f, str) else (f or {}).get('file', '')
    path = f if '/' in f else f'data/routes/{f}'
    if exists(path, 'data/routes/index.json'):
        doc = load(path)
        if doc is None:
            continue
        if not isinstance(doc, dict) or not isinstance(doc.get('routes'), list):
            err(f'{path}: saknar listan routes')
        else:
            routes += [(path, r) for r in doc['routes']]

events = load('data/events.json') or {'events': []}
watch_channels = load('data/watch-kanaler.json')
watch_channel_list = watch_channels.get('channels') if isinstance(watch_channels, dict) else None
watch_channel_ids = {channel for channel in watch_channel_list if isinstance(channel, str)} \
    if isinstance(watch_channel_list, list) else set()
icons = {}
for e in events['events']:
    if e.get('image', {}).get('file'):
        exists(e['image']['file'], f"data/events.json ({e['id']}, image.file)")
    if e.get('icon'):
        icons.setdefault(e['icon'], e['id'])
funfact_js = DIST / 'js/model.js'  # CAT_ICON flyttades från js/ui/funfact.js till js/model.js (#3654)
if funfact_js.is_file():
    m = re.search(r'CAT_ICON\s*=\s*\{([^}]*)\}', funfact_js.read_text(encoding='utf-8'))
    if not m:
        err('js/model.js: hittar inte CAT_ICON (ändrad kod? uppdatera validate-site.py)')
    else:
        for name in re.findall(r''':\s*['"]([\w-]+)['"]''', m.group(1)):
            icons.setdefault(name, 'CAT_ICON i js/model.js')
    icons.setdefault('star', 'standardikonen i js/ui/funfact.js')
# Religionernas symboler (#271): fältet symbol i religions.json är en ikonfil i img/icons/
religions = load('data/religions.json') if (DIST / 'data/religions.json').is_file() else None
for r in (religions or {}).get('religions', []):
    if r.get('symbol'):
        icons.setdefault(r['symbol'], f"data/religions.json ({r['id']}, symbol)")
    if (r.get('facts') or {}).get('image'):  # bilden överst i faktarutan (#5615)
        exists(r['facts']['image'].get('file', ''), f"data/religions.json ({r['id']}, facts.image.file)")
# Rikenas symboler (#301) och tidsstyrda flaggor (#462).
empires_idx = load('data/empires/index.json') if (DIST / 'data/empires/index.json').is_file() else None
for g in (empires_idx or {}).get('groups', []):
    if g.get('symbol'):
        icons.setdefault(g['symbol'], f"data/empires/index.json ({g['id']}, symbol)")
    for pid, pf in (g.get('polityFacts') or {}).items():
        if pf.get('symbol'):
            icons.setdefault(pf['symbol'], f"data/empires/index.json ({g['id']}, polityFacts.{pid}.symbol)")
    for fl in g.get('flags', []):
        exists(f"img/flags/{fl.get('file', '')}.svg", f"flaggan {fl.get('file', '')} (data/empires/index.json, {g['id']})")
for name, by in sorted(icons.items()):
    exists(f'img/icons/{name}.svg', f'ikonen {name} ({by})')
# Upptäcktsvyns bilder (#101)
discovery = load('data/upptackt.json') if (DIST / 'data/upptackt.json').is_file() else None
for d in (discovery or {}).get('decorations', []):
    exists(d.get('file', ''), f"data/upptackt.json ({d.get('id')}, file)")
# Tidsstyrda rasterbilder (#54)
image_layers = load('data/bildlager.json') if (DIST / 'data/bildlager.json').is_file() else None
image_slices = [(row, part) for row in (image_layers or {}).get('layers', []) if isinstance(row, dict)
                for part in row.get('slices', []) if isinstance(part, dict)]
for row, part in image_slices:
    exists(str(part.get('file', '')), f"data/bildlager.json ({part.get('id')}, file)")
    if part.get('mask'):  # masken för spridningslagret (#1565)
        exists(str(part['mask']), f"data/bildlager.json ({part.get('id')}, mask)")
    if isinstance(part.get('small'), dict):  # mindre bild för smal skärm (#2694)
        exists(str(part['small'].get('file', '')), f"data/bildlager.json ({part.get('id')}, small.file)")

# 8. Källor och fun facts
sources = load('data/sources.json') or {'sources': []}
src_ids = {s['id'] for s in sources['sources']}

sources_by_id = {s['id']: s for s in sources['sources']}
ev_ids = {e['id'] for e in events['events']}
event_starts = {e['id']: e.get('start', 0) for e in events['events']}
evidence_fields = {'summary', 'date', 'location', 'image', 'uncertainty'}
for e in events['events']:
    # Hela platsen (#1674): scope "place" betyder att händelsen gäller hela den minsta platsen i data/platser.json som den ligger i,
    # och punkten står bara för platsen. Då är platsen ungefärlig; att punkten ligger i en plats kontrolleras under 8f
    if e.get('scope') == 'place' and e.get('locationPrecision') not in ('region', 'country'):
        err(f"data/events.json ({e['id']}): scope \"place\" kräver locationPrecision region eller country (punkten står för hela platsen)")
    # Större område (#1806): scope "wide" betyder att händelsen gäller ett område som är större än den minsta platsen markören
    # ligger i, och markören visar bara var området finns. Då är platsen ungefärlig; att punkten ligger i en plats kontrolleras under 8f
    if e.get('scope') == 'wide' and e.get('locationPrecision') not in ('region', 'country'):
        err(f"data/events.json ({e['id']}): scope \"wide\" kräver locationPrecision region eller country (markören visar bara var området finns)")
    # Hela jorden (#3386, beslut 2026-12-11): scope "global" är det enda sättet att sakna plats. En global händelse har ingen
    # punkt, ingen platstext och ingen platsprecision; en vanlig händelse utan location eller place är fortfarande ett fel
    for problem in global_event_problems(e):
        err(f"data/events.json ({e['id']}): {problem}")
    # Händelsens yta (#3461, beslut 2026-12-12): footprint är en sluten Polygon utan självkorsning och utan datumgränsen
    for problem in footprint_problems(e):
        err(f"data/events.json ({e['id']}): {problem}")
    for problem in watch_problems(e['id'], e.get('watch'), watch_channel_ids):
        err(problem)
    for problem in perspective_problems(e, src_ids):
        err(problem)
    for problem in led_to_problems(e, src_ids, event_starts):
        err(problem)
    for problem in turning_point_problems(e, src_ids):
        err(problem)
    for problem in figure_note_problems(e):
        err(problem)
    for problem in audio_problems(e, sources_by_id, DIST):
        err(problem)
    for s in e.get('sources', []) + (e.get('story') or {}).get('sources', []):
        if s not in src_ids:
            err(f"data/events.json ({e['id']}): källan {s} finns inte i sources.json")
    for field, refs in (e.get('evidence') or {}).items():
        if field not in evidence_fields:
            err(f"data/events.json ({e['id']}): evidence.{field} är inte ett känt påstående")
            continue
        if not isinstance(refs, list):
            continue  # JSON Schema ger ett tydligare formfel nedan.
        for ref in refs:
            if not isinstance(ref, dict):
                continue  # JSON Schema ger ett tydligare formfel nedan.
            source = ref.get('source')
            if source not in src_ids:
                err(f"data/events.json ({e['id']}): evidence.{field} använder källan {source}, som inte finns i sources.json")
            elif source not in e.get('sources', []):
                err(f"data/events.json ({e['id']}): evidence.{field} använder källan {source}, som saknas i händelsens sources")
for path, r in routes:
    rid = r.get('id', '?')
    for s in r.get('sources', []):
        if s not in src_ids:
            err(f'{path} ({rid}): källan {s} finns inte i sources.json')
    for i, leg in enumerate(r.get('legs', [])):
        for s in leg.get('sources', []):
            if s not in src_ids:
                err(f'{path} ({rid}, etapp {i + 1}): källan {s} finns inte i sources.json')
    if r.get('event') and r['event'] not in ev_ids:
        err(f"{path} ({rid}): händelsen {r['event']} finns inte i events.json")
for d in (discovery or {}).get('decorations', []):
    if d.get('source') and d['source'] not in src_ids:
        err(f"data/upptackt.json ({d.get('id')}): källan {d['source']} finns inte i sources.json")
if discovery is not None:
    validate_knowledge(discovery.get('knowledge'), src_ids)
for row, part in image_slices:
    for s in part.get('sources', []) if isinstance(part.get('sources'), list) else []:
        if s not in src_ids:
            err(f"data/bildlager.json ({part.get('id')}): källan {s} finns inte i sources.json")
# Människans spridning (#1094): källorna och händelserna som platserna pekar på
spread = load('data/spridning.json') if (DIST / 'data/spridning.json').is_file() else None
for item in (spread or {}).get('items', []):
    for s in item.get('sources', []):
        if s not in src_ids:
            err(f"data/spridning.json ({item.get('id')}): källan {s} finns inte i sources.json")
    # En del är en lista med platser eller { radiusKm, places } med egen radie (#1593)
    part_places = [part if isinstance(part, list) else part.get('places', []) for part in item.get('parts', [])]
    for part in item.get('parts', []):
        if isinstance(part, dict) and not (isinstance(part.get('radiusKm'), (int, float)) and part['radiusKm'] > 0 and part.get('places')):
            err(f"data/spridning.json ({item.get('id')}): en del med egen radie saknar radiusKm > 0 eller places")
    for place in item.get('places', []) + [p for part in part_places for p in part] + [p for path in item.get('paths', []) for p in path]:
        if 'event' in place and place['event'] not in ev_ids:
            err(f"data/spridning.json ({item.get('id')}): händelsen {place['event']} finns inte i events.json")
        elif place.get('coordSource') and place['coordSource'] not in src_ids:
            err(f"data/spridning.json ({item.get('id')}): koordinatens källa {place['coordSource']} finns inte i sources.json")
        elif 'event' not in place and not (isinstance(place.get('coord'), list) and len(place['coord']) == 2):
            err(f"data/spridning.json ({item.get('id')}): en plats saknar event och coord")
# Rymden (#1527): platser på andra himlakroppar. Händelsen och källorna finns, id är unika, en händelse har högst en post per
# himlakropp, kartfilen finns och punkten ligger inom kartan (längd −180 till 180, bredd −90 till 90). Schemat prövas i 8b.
space = load('data/rymd.json') if (DIST / 'data/rymd.json').is_file() else None  # valfri: utan filen finns ingen månvy
if space:
    seen_space, seen_pairs = set(), set()
    for name, m in (space.get('maps') or {}).items():
        if isinstance(m, dict):
            if m.get('file'):
                exists(m['file'], f'data/rymd.json (kartan {name})')
            if m.get('source') and m['source'] not in src_ids:
                err(f"data/rymd.json (kartan {name}): källan {m['source']} finns inte i sources.json")
    for item in space.get('items', []):
        iid = item.get('id')
        if iid in seen_space:
            err(f'data/rymd.json: id {iid} förekommer flera gånger')
        seen_space.add(iid)
        pair = (item.get('eventId'), item.get('body'))
        if pair in seen_pairs:
            err(f'data/rymd.json ({iid}): händelsen {pair[0]} har redan en post för {pair[1]}')
        seen_pairs.add(pair)
        if item.get('eventId') not in ev_ids:
            err(f"data/rymd.json ({iid}): händelsen {item.get('eventId')} finns inte i events.json")
        if item.get('body') not in (space.get('maps') or {}):
            err(f"data/rymd.json ({iid}): himlakroppen {item.get('body')} saknar karta i maps")
        for s in item.get('sources', []) + item.get('coordSources', []):
            if s not in src_ids:
                err(f'data/rymd.json ({iid}): källan {s} finns inte i sources.json')
        for s in item.get('coordSources', []):
            if s not in item.get('sources', []):
                err(f'data/rymd.json ({iid}): koordinatens källa {s} saknas i postens sources')
        c = item.get('coord')
        if not (isinstance(c, list) and len(c) == 2 and -180 <= c[0] <= 180 and -90 <= c[1] <= 90):
            err(f'data/rymd.json ({iid}): coord ska vara [längd, bredd] inom −180–180 och −90–90, är {c!r}')
        if item.get('review') == 'two-sources' and len(set(item.get('coordSources', []))) < 2:
            err(f'data/rymd.json ({iid}): two-sources kräver minst två källor i coordSources')
# Ögonblick (#2605): varje händelse finns i events.json och har en punkt, och en händelse har högst ett ögonblick. Schemat prövas i 8b.
moments = load('data/moments.json') if (DIST / 'data/moments.json').is_file() else None  # valfri: utan filen finns ingen knapp Spela ögonblick
if moments:
    seen_moments = set()
    tracks_used = set()
    events_by_id = {e.get('id'): e for e in events['events']}
    for m in moments.get('moments', []):
        mid = m.get('event')
        if (mid, m.get('type')) in seen_moments:
            err(f'data/moments.json: händelsen {mid} har flera ögonblick av samma typ')
        seen_moments.add((mid, m.get('type')))
        if mid not in ev_ids:
            err(f'data/moments.json: händelsen {mid} finns inte i events.json')
        elif not isinstance((events_by_id.get(mid) or {}).get('location', {}).get('coordinates'), list):
            err(f'data/moments.json: händelsen {mid} saknar punkt (location) att rita ögonblicket på')
        if 'from' in m and not isinstance((events_by_id.get(m['from']) or {}).get('location', {}).get('coordinates'), list):
            err(f'data/moments.json: händelsen {mid} hämtar platsen från {m["from"]}, som saknas i events.json eller saknar punkt')
        # Animationer (#4739): fakta med källor, till skillnad från ringen och raketen
        extra = ('scene', 'review', 'sources', 'caption', 'steps')
        if m.get('type') != 'animation':
            if any(k in m for k in (*extra, 'track', 'tragedy', 'events')) or m.get('duration', 0) > 4000:
                err(f'data/moments.json: {mid} ({m.get("type")}) har fält eller en längd som bara typen animation får ha')
            continue
        if missing := [k for k in extra if k not in m]:
            err(f'data/moments.json: animationen {mid} saknar {", ".join(missing)}')
        # Mätvärdena ligger i en egen fil (data/animationer/) som hämtas när animationen spelas
        track = {}
        if tfil := m.get('track'):
            tracks_used.add(tfil)
            if exists(tfil, f'data/moments.json ({mid}, track)') and (track := load(tfil) or {}):
                validate_schema_file(tfil, track, 'animation-track.schema.json')
        for sid in [*m.get('sources', []), *([track['source']] if 'source' in track else [])]:
            if sid not in src_ids:
                err(f'data/moments.json: animationen {mid} har källan {sid}, som inte finns i sources.json')
        if 'source' in track and track['source'] not in m.get('sources', []):
            err(f'data/moments.json: animationen {mid} visar inte källan till track ({track["source"]}) i sources')
        ats = [s.get('at', 0) for s in m.get('steps', [])]
        if ats and (ats[0] != 0 or ats != sorted(set(ats)) or ats[-1] > m.get('duration', 0)):
            err(f'data/moments.json: animationen {mid}: stegens at ska börja på 0, stiga och rymmas i duration')
        # Scenerna serie och samtidighet: händelserna finns, står i årsordning, har varsin skylt och tänds medan klockan går
        serie = m.get('events', [])
        if (m.get('scene') in ('serie', 'samtidighet')) != bool(serie):
            err(f'data/moments.json: animationen {mid}: events hör till scenerna serie och samtidighet')
        if m.get('duration', 0) > (45000 if m.get('scene') in ('slagfalt', 'sjoslag') else 30000) and m.get('scene') != 'rutt':
            err(f'data/moments.json: animationen {mid}: bara en rutt får vara längre än 30 000 millisekunder (#4901), och ett slag i scenerna slagfalt och sjoslag högst 45 000 (#4925)')
        if m.get('duration', 0) > 20000 and not (serie or m.get('scene') == 'rutt' or m.get('scene') == 'minne' or m.get('tragedy')):
            err(f'data/moments.json: animationen {mid}: bara en rutt, en serie eller samtidighet, en stilla scen eller en katastrof får vara längre än 20 000 millisekunder')
        if serie:
            starts = [(events_by_id.get(i) or {}).get('start') for i in serie]
            if None in starts or any(not isinstance((events_by_id.get(i) or {}).get('location', {}).get('coordinates'), list) for i in serie):
                err(f'data/moments.json: serien {mid} har en händelse som saknas i events.json eller saknar punkt')
            elif starts != sorted(starts) or len(set(serie)) != len(serie) or mid not in serie:
                err(f'data/moments.json: serien {mid}: events ska stå i årsordning, utan dubbletter, och innehålla händelsen själv')
            if any((events_by_id.get(i) or {}).get('review') not in ('source-checked', 'two-sources') for i in serie):
                err(f'data/moments.json: serien {mid} har en händelse som inte är källkontrollerad')
            if [l.get('event') for l in track.get('labels', [])] != serie:
                err(f'data/moments.json: serien {mid}: labels i track ska ha samma händelser i samma ordning som events')
            years = track.get('years', [])
            if years != sorted(years) or any(b[1] < a[1] for a, b in zip(years, years[1:])) or (years and years[-1][0] > m.get('duration', 0)):
                err(f'data/moments.json: serien {mid}: years i track ska stiga och rymmas i duration')
            # Samtidighet: tiden går lika fort hela vägen, och varje händelse pågår någon gång i fönstret
            if m.get('scene') == 'samtidighet' and (len(years) != 2 or any(not (events_by_id.get(i) or {}).get('start', years[1][1] + 1) <= years[1][1] or (events_by_id[i].get('end', events_by_id[i]['start']) < years[0][1]) for i in serie)):
                err(f'data/moments.json: samtidigheten {mid}: years ska ha två hållpunkter, och varje händelse ska pågå någon gång i fönstret')
        for s in m.get('steps', []):
            if 'event' in s and not isinstance((events_by_id.get(s['event']) or {}).get('location', {}).get('coordinates'), list):
                err(f'data/moments.json: animationen {mid} märker ut {s["event"]}, som saknas i events.json eller saknar punkt')
        if any(len(r) != len(track.get('columns', [])) for r in track.get('rows', [])):
            err(f'data/moments.json: animationen {mid}: en rad i track har inte lika många tal som columns')
    for p in sorted((ROOT / 'data/animationer').glob('*.json')):
        if f'data/animationer/{p.name}' not in tracks_used:
            err(f'data/animationer/{p.name}: används inte av någon animation i data/moments.json')
    # Schematiska färder (#2607): händelsen finns, varje källa finns, ett steg har en unik id och en tid i stigande ordning
    seen_journeys = set()
    for jn in moments.get('journeys', []):
        jid = jn.get('event')
        if jid in seen_journeys:
            err(f'data/moments.json: händelsen {jid} har flera färder')
        seen_journeys.add(jid)
        if jid not in ev_ids:
            err(f'data/moments.json (färd): händelsen {jid} finns inte i events.json')
        for sid in jn.get('sources', []):
            if sid not in src_ids:
                err(f'data/moments.json (färd {jid}): källan {sid} finns inte i sources.json')
        stage_ids = [x.get('id') for x in jn.get('stages', [])]
        if len(set(stage_ids)) != len(stage_ids):
            err(f'data/moments.json (färd {jid}): stegens id är inte unika')
        times = [x.get('utc', '') for x in jn.get('stages', [])]
        if times != sorted(times):
            err(f'data/moments.json (färd {jid}): stegen står inte i tidsordning')
funfacts = load('data/funfacts.json') or {'funfacts': []}
for f in funfacts['funfacts']:
    for i in f.get('events', []):
        if i not in ev_ids:
            err(f"data/funfacts.json ({f.get('id')}): händelsen {i} finns inte i events.json")
# Introduktionen (#363) får bara hänvisa till befintliga, redan visbara händelser och fun facts.
intro = load('data/intro.json') or {}
funfact_ids = {f.get('id') for f in funfacts['funfacts']}
if intro.get('funfact') not in funfact_ids:
    err(f"data/intro.json: fun facten {intro.get('funfact')} finns inte i data/funfacts.json")
for step in intro.get('steps', []):
    if step.get('event') and step['event'] not in ev_ids:
        err(f"data/intro.json: händelsen {step['event']} finns inte i data/events.json")
# Det viktigaste att ta med sig (#500): varje punkt har egna källor som finns i sources.json
for e in events['events']:
    for i, x in enumerate((e.get('story') or {}).get('takeaways', [])):
        if not x.get('sources'):
            err(f"data/events.json ({e['id']}, takeaways[{i}]): punkten saknar källor")
        for src in x.get('sources', []):
            if src not in src_ids:
                err(f"data/events.json ({e['id']}, takeaways[{i}]): källan {src} finns inte i sources.json")
# Guidade turer (#47): registret och turerna finns, och stegen pekar på befintliga händelser och källor.
# Lagrens id kontrolleras av tests/tour.test.mjs, som läser lagerlistan i js/layers/index.js.
visible_ev_ids = {e['id'] for e in events['events'] if e.get('review') != 'draft'}
tours = []
tours_index = load('data/turer/index.json') if exists('data/turer/index.json', 'Guidade turer') else None
for tid in (tours_index or {}).get('tours', []):
    path = f'data/turer/{tid}.json'
    if not exists(path, 'data/turer/index.json'):
        continue
    tour = load(path)
    if not isinstance(tour, dict):
        continue
    tours.append((path, tour))
    if tour.get('id') != tid:
        err(f"{path}: id {tour.get('id')!r} ska vara samma som filnamnet ({tid})")
    if tour.get('war') and tour['war'] not in ev_ids:
        err(f"{path}: kriget {tour['war']} finns inte i events.json")
    if tour.get('empire') and tour['empire'] not in {g.get('id') for g in (empires or {}).get('groups', [])}:
        err(f"{path}: riket {tour['empire']} finns inte i data/empires/index.json")
    for c in (tour.get('lesson') or {}).get('curriculum', []):  # lärarfälten (#737)
        for src in c.get('sources', []):
            if src not in src_ids:
                err(f'{path} (lesson): källan {src} finns inte i sources.json')
    for i, tk in enumerate(tour.get('takeaways', [])):  # turens egna punkter att ta med sig (#1920): källorna finns
        for src in tk.get('sources', []):
            if src not in src_ids:
                err(f"{path} (takeaways[{i + 1}]): källan {src} finns inte i sources.json")
    for i, step in enumerate(tour.get('steps', [])):
        where = f"{path} (steg {i + 1}, {step.get('id', '?')})"
        if step.get('open') and step['open'] not in ev_ids:
            err(f"{where}: händelsen {step['open']} finns inte i events.json")
        for key in ('image', 'line'):  # bilden och linjen i steget (#1794, #1785) ska finnas i den byggda sidan
            if step.get(key):
                exists(step[key].get('file', ''), f'{where} ({key})')
        if not step.get('sources'):
            err(f'{where}: källor saknas (sources)')
        for src in step.get('sources', []):
            if src not in src_ids:
                err(f'{where}: källan {src} finns inte i sources.json')
        task = step.get('task')  # uppgiften i en resa (#2625): händelsen är synlig och förklaringens källor finns
        if isinstance(task, dict):
            if step.get('open') and step['open'] not in visible_ev_ids:
                err(f"{where}: uppgiften pekar på {step['open']}, som är ett utkast (draft) och inte visas")
            for src in (task.get('explain') or {}).get('sources', []):
                if src not in src_ids:
                    err(f'{where} (task.explain): källan {src} finns inte i sources.json')
# Rikenas faktarutor och försvunna länders årtal och efterträdare (#170, #72): källor och händelser finns
for g in (empires or {}).get('groups', []):
    fa, v = g.get('facts') or {}, g.get('vanished') or {}
    v = {**v, 'sources': v.get('sources', []) + (g.get('lineage') or {}).get('sources', [])}  # släktband (#1116)
    caps = [s for c in g.get('capitals', []) for s in c.get('sources', [])]  # huvudstäder (#474)
    if isinstance(g.get('capitalPoint'), dict):
        caps += g['capitalPoint'].get('sources', [])  # stat utan känd gräns (#2930)
    for s in fa.get('sources', []) + [s for m in fa.get('milestones', []) for s in m.get('sources', [])] + v.get('sources', []) + caps:
        if s not in src_ids:
            err(f"data/empires/index.json ({g.get('id')}): källan {s} finns inte i sources.json")
    for i in [i for m in fa.get('milestones', []) for i in m.get('events', [])]:
        if i not in ev_ids:
            err(f"data/empires/index.json ({g.get('id')}): händelsen {i} finns inte i events.json")

# 8b. JSON Schema (#391): schemana ligger utanför dist/ och används bara vid bygg och kontroll.
validate_schema_file('data/events.json', events, 'event.schema.json')
validate_schema_file('data/watch-kanaler.json', watch_channels, 'watch-channels.schema.json')
validate_schema_file('data/sources.json', sources, 'source.schema.json')
validate_schema_file('data/empires/index.json', empires or {}, 'empire-index.schema.json')
validate_schema_file('data/routes/index.json', routes_index or {}, 'routes-index.schema.json')
for path, route in routes:
    validate_schema_file(path, {'routes': [route]}, 'route.schema.json')
validate_schema_file('data/funfacts.json', funfacts, 'funfact.schema.json')
validate_schema_file('data/nytt.json', load('data/nytt.json'), 'nytt.schema.json')
if space:
    validate_schema_file('data/rymd.json', space, 'rymd.schema.json')  # rymden (#1527)
if moments:
    validate_schema_file('data/moments.json', moments, 'moments.schema.json')  # ögonblick (#2605)
# Banor runt jorden (#3742): schemat, att varje källa finns och att varje banvärde har sin källa bland objektets egna, att id är unika
# och att slutet inte ligger före uppsändningen. Lagret ritar bara kurvor för earth-orbit; card-only (Webb) har ingen bana (schemat).
orbits = load('data/rymd-banor.json')
if orbits:
    validate_schema_file('data/rymd-banor.json', orbits, 'rymd-banor.schema.json')
    seen_orbits = set()
    for o in orbits.get('objects', []):
        oid = o.get('id')
        if oid in seen_orbits:
            err(f'data/rymd-banor.json: id {oid} förekommer flera gånger')
        seen_orbits.add(oid)
        if o.get('event') is not None and o['event'] not in ev_ids:
            err(f"data/rymd-banor.json ({oid}): händelsen {o['event']} finns inte i events.json")
        own = set(o.get('sources', []))
        for s in own:
            if s not in src_ids:
                err(f'data/rymd-banor.json ({oid}): källan {s} finns inte i sources.json')
        for field, v in (o.get('orbit') or {}).items():
            if isinstance(v, dict) and v.get('source') not in own:
                err(f"data/rymd-banor.json ({oid}): källan {v.get('source')} för {field} saknas i objektets sources")
        launch, end = (o.get('launch') or {}).get('edtf', ''), (o.get('end') or {}).get('edtf', '')
        if end and end < launch:
            err(f'data/rymd-banor.json ({oid}): end {end} ligger före launch {launch}')
# I perspektiv (#128): jämförelserna läses av Visste du?-kortet (js/perspektiv.js); värdena är tal ur öppnade källor
perspektiv = load('data/perspektiv.json')
if perspektiv is not None:
    validate_schema_file('data/perspektiv.json', perspektiv, 'perspektiv.schema.json')
    for problem in perspektiv_problems(perspektiv, src_ids, ev_ids):
        err(problem)
# Dagens citat (#566, #2616, #2617): data/citat.json publiceras och läses av kortet under Mer (js/ui/citat.js), så den måste finnas i dist/.
quotes = load('data/citat.json')
if quotes is not None:
    validate_schema_file('data/citat.json', quotes, 'citat.schema.json')
    for problem in citat_problems(quotes, src_ids, ev_ids):
        err(problem)
# Språklabbet (#4200): data/ord.json läses av js/sprakbord.js i provläget ?prova=sprakbord
words_doc = load('data/ord.json')
if words_doc is not None:
    validate_schema_file('data/ord.json', words_doc, 'ord.schema.json')
    for problem in ord_problems(words_doc, sources_by_id, DIST):
        err(problem)
# Väsen (#5019): sammanfattningarna av mytologierna (#5485) i data/prova-vasen.json; bygget kopierar alltid filen
beings_doc = load('data/prova-vasen.json') if (DIST / 'data/prova-vasen.json').is_file() else None
if beings_doc is not None:
    for problem in vasen_intro_problems(beings_doc):
        err(problem)
    # Gudar och gestalter (#5598): korten i data/gestalter/<mytologi>.json
    character_files = {f.stem: load(f'data/gestalter/{f.name}') or {} for f in sorted((DIST / 'data/gestalter').glob('*.json'))}
    for _myth, _doc in character_files.items():
        validate_schema_file(f'data/gestalter/{_myth}.json', _doc, 'gestalter.schema.json')
    for problem in gestalt_problems(beings_doc, character_files):
        err(problem)
    for _lang in ('sv', 'en', 'de', 'es', 'fr'):
        _ui = load(f'data/ui/{_lang}.json') or {}
        for _intro in beings_doc.get('intros') or []:
            if not _ui.get(f"prova.vasen.brief.{_intro.get('id')}"):
                err(f"data/ui/{_lang}.json: rubriken prova.vasen.brief.{_intro.get('id')} saknas")
# Provläget Musik (#4723): data/musik.json läses av js/musik.js bara med ?prova=musik
music_doc = load('data/musik.json')
if music_doc is not None:
    validate_schema_file('data/musik.json', music_doc, 'musik.schema.json')
    for problem in musik_problems(music_doc, sources_by_id, ev_ids, DIST):
        err(problem)
# Språkens historia (#4725): data/sprak.json läses av js/sprakhistoria.js i provläget ?prova=sprakhistoria
languages_doc = load('data/sprak.json')
for problem in sprakljud_problems(load('data/resa-ljud.json'), languages_doc, sources_by_id, DIST):  # språkvyns ljud (#5558)
    err(problem)
if languages_doc is not None:
    validate_schema_file('data/sprak.json', languages_doc, 'sprak.schema.json')
    for problem in sprak_problems(languages_doc, sources_by_id):
        err(problem)
# Humorläget (#924, #2623): data/humor/humor.json läses av js/ui/humor.js bara när besökaren har slagit på humor
humor_doc = load('data/humor/humor.json')
if humor_doc is not None:
    validate_schema_file('data/humor/humor.json', humor_doc, 'humor.schema.json')
    for problem in humor_problems(humor_doc, {e.get('id'): e for e in events['events']}):
        err(problem)
validate_schema_file('data/turer/index.json', tours_index or {}, 'tours-index.schema.json')
# Religionerna (#391) och tro utan stat som kort (#2615, beslut 2026-12-03): schemat, och det som schemat inte kan uttrycka
if religions:
    validate_schema_file('data/religions.json', religions, 'religions.schema.json')
    for problem in religion_card_problems(religions, src_ids):
        err(problem)
for path, tour in tours:
    validate_schema_file(path, tour, 'tour.schema.json')

# 8b2. Bildlager (#54, formatet @2 i #1325): schemat och det som den lilla schemakontrollen inte kan uttrycka.
IMAGE_ROW_KEYS = {'id', 'kind', 'aliases', 'group', 'name', 'note', 'label', 'badge', 'keys', 'opacityControl', 'slices', 'domains'}
TIME_DOMAINS = ('human', 'geologic')  # samma värden som TIME_DOMAINS i js/state.js (#1513)
IMAGE_SLICE_KEYS = {'id', 'title', 'format', 'file', 'mask', 'width', 'height', 'small', 'from', 'to', 'fixed', 'bounds',
                    'opacity', 'approx', 'caveat', 'credit', 'sources', 'review', 'license'}
IMAGE_MAX_PIXELS = 4096 * 2048  # en avkodad bild på 4096 × 2048 tar cirka 32 MB i minnet


def image_layer_problems(doc, reserved, groups):
    """Fel i data/bildlager.json utöver schemat. reserved = andra lagers id, groups = grupperna i vyer.json."""
    found, names, slice_ids = [], {}, set()
    for row in doc.get('layers', []):
        if not isinstance(row, dict):
            continue
        rid = row.get('id', '?')
        for key in sorted(set(row) - IMAGE_ROW_KEYS):
            found.append(f'({rid}): okänt fält {key!r}')
        for name in [rid] + [a for a in row.get('aliases', []) if isinstance(a, str)]:
            if name in reserved:
                found.append(f'({rid}): id eller alias {name!r} används redan av ett annat lager')
            if name in names:
                found.append(f'({rid}): id eller alias {name!r} används också av raden {names[name]}')
            names[name] = rid
        if groups and row.get('group') is not None and row['group'] not in groups:
            found.append(f"({rid}): gruppen {row['group']!r} finns inte i data/vyer.json")
        ground = row.get('kind') == 'grund'
        if ground and 'label' not in row:
            found.append(f'({rid}): kind "grund" kräver label (en växlande grundkarta är alltid märkt)')
        # Märket på kartytan (badge, #3022): en kort etikett per språk, bara för kartbottnar (js/controllers/ground.js)
        if 'badge' in row and (not ground or not isinstance(row['badge'], dict) or not row['badge'].get('sv')):
            found.append(f'({rid}): badge gäller bara kind "grund" och ska vara en text per språk med minst sv')
        domains = row.get('domains')
        if domains is not None and (not isinstance(domains, list) or not domains or any(d not in TIME_DOMAINS for d in domains)):
            found.append(f'({rid}): domains ska vara en lista med {" och/eller ".join(TIME_DOMAINS)}')
        # En grundkarta som byter hela kartan (vektorskivor utan bounds, #1420) byter den bara i de domäner den listar
        if ground and domains is None and any(isinstance(x, dict) and x.get('format') == 'vektor' and 'bounds' not in x for x in row.get('slices', []) if isinstance(row.get('slices'), list)):
            found.append(f'({rid}): en grundkarta med vektorskivor ska ange domains (den byter inte kartan i människans historia, #1420)')
        if ground and row.get('opacityControl'):
            found.append(f'({rid}): opacityControl gäller bara kind "lager" (reglaget står i Lager, #2694)')
        parts = [x for x in row['slices'] if isinstance(x, dict)] if isinstance(row.get('slices'), list) else []
        # Fast tidsskiva (#2694): bilden visas vid alla år, så den ska vara radens enda skiva och sakna slutår
        for part in parts:
            if part.get('fixed') is True:
                fid = part.get('id', '?')
                if len(parts) > 1:
                    found.append(f'({fid}): en fast skiva (fixed) ska vara radens enda skiva')
                if 'to' in part:
                    found.append(f'({fid}): en fast skiva (fixed) har bara kartans år i from, inte to')
                if ground:
                    found.append(f'({fid}): fixed gäller bara kind "lager"')
        spans = []
        for part in row.get('slices', []) if isinstance(row.get('slices'), list) else []:
            if not isinstance(part, dict):
                continue
            sid = part.get('id', '?')
            for key in sorted(set(part) - IMAGE_SLICE_KEYS):
                found.append(f'({sid}): okänt fält {key!r}')
            if sid in slice_ids:
                found.append(f'({sid}): id finns flera gånger')
            slice_ids.add(sid)
            fmt, file = part.get('format'), str(part.get('file', ''))
            if fmt == 'raster':
                if file.endswith('.json'):
                    found.append(f'({sid}): format "raster" ska peka på en bildfil, inte {file}')
                w, h = part.get('width'), part.get('height')
                if not isinstance(w, int) or not isinstance(h, int):
                    found.append(f'({sid}): format "raster" kräver width och height')
                elif w * h > IMAGE_MAX_PIXELS:
                    found.append(f'({sid}): bilden är {w} × {h}, mer än {IMAGE_MAX_PIXELS} bildpunkter')
                small = part.get('small')
                if isinstance(small, dict) and isinstance(w, int) and isinstance(h, int):
                    sw, sh = small.get('width'), small.get('height')
                    if isinstance(sw, int) and isinstance(sh, int) and (sw >= w or sh >= h):
                        found.append(f'({sid}): small ({sw} × {sh}) ska vara mindre än bilden ({w} × {h})')
                # Kartbotten för platsens karta (#2702): bara regionala skivor läses; en världsbild räcker inte i landskapsskala
                if ground and 'bounds' not in part:
                    found.append(f'({sid}): en rasterskiva med kind "grund" kräver bounds (platsens karta läser bara regionala skivor, #2702)')
            elif fmt == 'vektor':
                if not file.endswith('.json'):
                    found.append(f'({sid}): format "vektor" ska peka på en JSON-fil, inte {file}')
                if 'bounds' in part:
                    found.append(f'({sid}): bounds gäller bara format "raster"')
            b = part.get('bounds')
            if isinstance(b, list):
                if len(b) != 4 or not all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in b):
                    found.append(f'({sid}): bounds ska vara fyra tal, [väst, syd, öst, nord]')
                elif not (b[0] < b[2] and b[1] < b[3] and -90 <= b[1] and b[3] <= 90):
                    found.append(f'({sid}): bounds ska ha väst < öst och syd < nord, med syd och nord inom ±90')
            start, end = part.get('from'), part.get('to')
            if isinstance(start, int):
                if isinstance(end, int) and end < start:
                    found.append(f'({sid}): to ({end}) är före from ({start})')
                box = b if isinstance(b, list) and len(b) == 4 and all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in b) else None
                spans.append((start, end if isinstance(end, int) else float('inf'), sid, box))
        spans.sort(key=lambda s: (s[0], s[1], s[2]))
        if ground:
            # Kartbottnar (#2702, #2703, #3018): skivor för olika platser får gälla samma tid. Rutor som delvis överlappar (grannländer som
            # Danmark och Polen) och rutor som ligger helt inom en annan (Öland inom Polen) är tillåtna: groundSliceFor väljer skivan som
            # täcker mest av platsens ruta och vid lika täckning den vars mitt ligger närmast platsens mitt (#3342). Fel är bara identiska rutor och skivor utan ruta (hela
            # jorden), eftersom där finns inget som skiljer skivorna åt (DasKrokodil 2026-12-08, beslut 2026-12-11)
            for i, (s1, e1, a, box_a) in enumerate(spans):
                for s2, e2, b, box_b in spans[i + 1:]:
                    if s2 <= e1 and s1 <= e2 and (box_a is None or box_b is None or box_a == box_b):
                        found.append(f'({rid}): skivorna {a} och {b} överlappar i tid och på kartan')
        else:
            for (_, end, a, _), (start, _, b, _) in zip(spans, spans[1:]):
                if start <= end:
                    found.append(f'({rid}): skivorna {a} och {b} överlappar i tid')
    return found


if image_layers is not None:
    validate_schema_file('data/bildlager.json', image_layers, 'bildlager.schema.json')
    # Lagrens id står i js/layers/index.js (LAYERS); "images" där är bildlagrens egna rader, inte ett lager-id.
    try:
        listed = re.search(r'export const LAYERS = \[([^\]]*)\]', (ROOT / 'js/layers/index.js').read_text(encoding='utf-8'))
    except OSError:
        listed = None
    if not listed:
        err('js/layers/index.js: hittar inte LAYERS, så bildlagrens id kan inte kontrolleras')
    reserved_layers = {x.strip() for x in listed.group(1).split(',')} - {'images', ''} if listed else set()
    try:
        view_groups = {g.get('id') for g in json.loads((ROOT / 'data/vyer.json').read_text(encoding='utf-8')).get('groups', [])}
    except (OSError, ValueError):
        view_groups = set()
    for problem in image_layer_problems(image_layers, reserved_layers, view_groups):
        err(f'data/bildlager.json {problem}')

# 8c. Missuppfattningar (#838): filen publiceras (scripts/build-site.sh, sedan #858) och appen läser den; här kontrolleras den ur repot.
misc_path = ROOT / 'data' / 'missuppfattningar.json'
if misc_path.is_file():
    try:
        misc = json.loads(misc_path.read_text(encoding='utf-8'))
    except ValueError as e:
        misc = None
        err(f'data/missuppfattningar.json: går inte att läsa ({e})')
    if misc is not None:
        validate_schema_file('data/missuppfattningar.json', misc, 'missuppfattning.schema.json')
        for m in misc.get('misconceptions', []):
            mid = m.get('id', '?')
            if not m.get('events') and not isinstance(m.get('year'), int):
                err(f'data/missuppfattningar.json ({mid}): saknar både events och year')
            for i in m.get('events', []):
                if i not in ev_ids:
                    err(f'data/missuppfattningar.json ({mid}): händelsen {i} finns inte i events.json')
            for s in m.get('sources', []):
                if s not in src_ids:
                    err(f'data/missuppfattningar.json ({mid}): källan {s} finns inte i sources.json')
            # Bilderna i Myten och källorna (#4977) ska följa med i bygget
            for sida in ('myth', 'sources'):
                bild = ((m.get('compare') or {}).get(sida) or {}).get('image', {}).get('file')
                if bild and not (DIST / bild).is_file():
                    err(f'data/missuppfattningar.json ({mid}): bilden {bild} saknas i bygget')

# 8c2. Quizets tidsfrågor (#846): varje fråga pekar på händelser som finns, med rätt antal för sin sort.
quiz_path = ROOT / 'data' / 'quiz.json'
if quiz_path.is_file():
    try:
        quiz = json.loads(quiz_path.read_text(encoding='utf-8'))
    except ValueError as e:
        quiz = None
        err(f'data/quiz.json: går inte att läsa ({e})')
    if quiz is not None:
        validate_schema_file('data/quiz.json', quiz, 'quiz.schema.json')
        ute = set(quiz.get('exclude', []))
        for i in sorted(ute - set(ev_ids)):
            err(f'data/quiz.json (exclude): händelsen {i} finns inte i events.json')
        seen = set()
        for q in quiz.get('questions', []):
            qid = q.get('id', '?')
            if qid in seen:
                err(f'data/quiz.json ({qid}): id finns två gånger')
            seen.add(qid)
            want = {'first': (2,), 'closer': (3,), 'order': (3, 4)}.get(q.get('kind'))
            if want is None:
                err(f'data/quiz.json ({qid}): okänd sort {q.get("kind")}')
            elif len(q.get('events', [])) not in want:
                err(f'data/quiz.json ({qid}): sorten {q.get("kind")} ska ha {" eller ".join(map(str, want))} händelser')
            elif len(set(q.get('events', []))) != len(q.get('events', [])):
                err(f'data/quiz.json ({qid}): samma händelse två gånger')
            for i in q.get('events', []):
                if i not in ev_ids:
                    err(f'data/quiz.json ({qid}): händelsen {i} finns inte i events.json')
                if i in ute:
                    err(f'data/quiz.json ({qid}): händelsen {i} står i exclude och får inte användas i quizet')
            if 'minGap' in q:
                mg = q['minGap']
                if q.get('kind') not in ('first', 'order') or not isinstance(mg, int) or isinstance(mg, bool) or not 2 <= mg <= 49:
                    err(f'data/quiz.json ({qid}): minGap ska vara ett heltal 2–49 och bara finnas på sorterna first och order')

# 8d. Perioder och epoker (#845, #476): filen läses inte av appen än; här kontrolleras den ur repot.
per_path = ROOT / 'data' / 'perioder.json'
if per_path.is_file():
    try:
        per = json.loads(per_path.read_text(encoding='utf-8'))
    except ValueError as e:
        per = None
        err(f'data/perioder.json: går inte att läsa ({e})')
    if per is not None:
        validate_schema_file('data/perioder.json', per, 'perioder.schema.json')
        seen_div, seen_per = set(), set()
        for d in per.get('divisions', []):
            did = d.get('id', '?')
            if did in seen_div:
                err(f'data/perioder.json: indelningen {did} finns två gånger')
            seen_div.add(did)
            for p in d.get('periods', []):
                pid = p.get('id', '?')
                if (did, pid) in seen_per:
                    err(f'data/perioder.json ({did}/{pid}): id finns två gånger')
                seen_per.add((did, pid))
                if p.get('open') and 'end' in p:
                    err(f'data/perioder.json ({did}/{pid}): en öppen period (open) ska inte ha end')
                if not p.get('open') and 'end' not in p:
                    err(f'data/perioder.json ({did}/{pid}): saknar end (eller open: true)')
                if 'end' in p and isinstance(p.get('start'), int) and p['end'] < p['start']:
                    err(f'data/perioder.json ({did}/{pid}): end ligger före start')
                for src in p.get('sources', []):
                    if src not in src_ids:
                        err(f'data/perioder.json ({did}/{pid}): källan {src} finns inte i sources.json')

# 8d2. Den geologiska tidsskalan (#1514): filen läses bara av den dolda förhandsvisningen ?geologi=1 (#3778; den kopieras till dist/, #4100); den kontrolleras ur repot.
# Strukturen (unika id, rätt förälder och nivå, äldst före yngst, enheter som följer på varandra utan glapp) kontrolleras av
# tools/geologi_ics.py, samma kod som bygger filen.
geo_path = ROOT / 'data' / 'geologi.json'
if geo_path.is_file():
    try:
        geo = json.loads(geo_path.read_text(encoding='utf-8'))
    except ValueError as e:
        geo = None
        err(f'data/geologi.json: går inte att läsa ({e})')
    if geo is not None:
        validate_schema_file('data/geologi.json', geo, 'geologi.schema.json')
        for src in geo.get('table', {}).get('sources', []):
            if src not in src_ids:
                err(f'data/geologi.json: källan {src} finns inte i sources.json')
        for u in geo.get('units', []):
            for src in u.get('sources', []):
                if src not in src_ids:
                    err(f'data/geologi.json ({u.get("id", "?")}): källan {src} finns inte i sources.json')
        if not any(m.startswith('data/geologi.json') and 'schemafel' in m for m in errors):
            import importlib.util
            spec = importlib.util.spec_from_file_location('geologi_ics', ROOT / 'tools' / 'geologi_ics.py')
            geologi_ics = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(geologi_ics)
            for problem in geologi_ics.kontrollera_skala(geo):
                err(f'data/geologi.json: {problem}')

# 8d2b. Förklaringarna av tidsåldrarna (#4677): en per enhet i tidsskalan, på alla fem språk, källkontrollerad och med källor som finns
words_path = ROOT / 'data' / 'geologi-forklaringar.json'
if words_path.is_file() and geo_path.is_file():
    try:
        words, unit_ids = json.loads(words_path.read_text(encoding='utf-8'))['units'], {u['id'] for u in json.loads(geo_path.read_text(encoding='utf-8'))['units']}
    except (ValueError, KeyError, TypeError) as e:
        err(f'data/geologi-forklaringar.json: går inte att läsa ({e!r})')
    else:
        for uid in sorted(unit_ids ^ set(words)):
            err(f'data/geologi-forklaringar.json: {uid} finns inte i både förklaringarna och data/geologi.json')
        for uid, w in words.items():
            if any(not str(w.get('text', {}).get(lang, '')).strip() for lang in ('sv', 'en', 'de', 'es', 'fr')):
                err(f'data/geologi-forklaringar.json ({uid}): text saknas på något språk')
            if w.get('review') not in ('source-checked', 'two-sources') or not w.get('sources'):
                err(f'data/geologi-forklaringar.json ({uid}): inte källkontrollerad eller utan källa')
            for src in w.get('sources', []):
                if src not in src_ids:
                    err(f'data/geologi-forklaringar.json ({uid}): källan {src} finns inte i sources.json')

# 8d3. Händelser och släkten i jordens historia (#3773, #53): data/jordens/*.json läses inte av appen än och publiceras inte;
# de kontrolleras ur repot mot schemas/jordens-historia.schema.json. Spannet är Ma (äldst före yngst) och gäller samma tabellversion
# som data/geologi.json; varje källa finns i sources.json och ett id förekommer bara en gång per fil.
for jp in sorted((ROOT / 'data' / 'jordens').glob('*.json')):
    jrel = jp.relative_to(ROOT).as_posix()
    try:
        jd = json.loads(jp.read_text(encoding='utf-8'))
    except ValueError as e:
        err(f'{jrel}: går inte att läsa ({e})')
        continue
    validate_schema_file(jrel, jd, 'jordens-historia.schema.json')
    table_version = (geo or {}).get('table', {}).get('version') if geo_path.is_file() else None
    seen_ids = set()
    for it in jd.get('items', []):
        iid = it.get('id', '?')
        if iid in seen_ids:
            err(f'{jrel}: id {iid} förekommer flera gånger')
        seen_ids.add(iid)
        sp = it.get('span') or {}
        if isinstance(sp.get('oldest'), (int, float)) and isinstance(sp.get('youngest'), (int, float)) and sp['oldest'] < sp['youngest']:
            err(f'{jrel} ({iid}): span.oldest ({sp["oldest"]}) är yngre än span.youngest ({sp["youngest"]})')
        if table_version and sp.get('table') and sp['table'] != table_version:
            err(f'{jrel} ({iid}): span.table {sp["table"]} är inte tabellversionen i data/geologi.json ({table_version})')
        for src in it.get('sources', []):
            if src not in src_ids:
                err(f'{jrel} ({iid}): källan {src} finns inte i sources.json')
        img = it.get('image')
        if img is not None:
            if not (ROOT / str(img.get('file', ''))).is_file():
                err(f'{jrel} ({iid}): bildfilen {img.get("file")} finns inte')
            if img.get('source') not in src_ids:
                err(f'{jrel} ({iid}): bildkällan {img.get("source")} finns inte i sources.json')
            for fält in ('kind', 'caption', 'credit', 'license'):
                if not img.get(fält):
                    err(f'{jrel} ({iid}): image.{fält} saknas')

# 8e. Teman (#398): filen publiceras (scripts/build-site.sh) och Fokus läser den. Ett tema är ett urval av befintliga
# händelser; regler och format står i docs/datamodell.md (teman.json). Varningar stoppar inte bygget.
VISIBLE = {'source-checked', 'two-sources'}
EARLIEST_YEAR = -99999  # MIN_YEAR i js/state.js (#1088)


def region_of(lat, lon):
    """Samma indelning som region() i js/model.js."""
    # Västra Anatoliens kust, samma som AEGEAN_COAST i js/model.js (#1334); här i funktionen så att testet kan köra den ensam
    coast = [(40.45, 26.75), (40.0, 26.2), (39.5, 26.05), (39.4, 26.62), (39.0, 26.75), (38.7, 26.7),
             (38.45, 26.4), (38.3, 26.25), (38.0, 26.9), (37.75, 27.1), (37.6, 27.05), (37.4, 27.15), (37.0, 27.2),
             (36.95, 27.38), (36.6, 27.6)]

    def coast_lon(lat):
        for i in range(1, len(coast)):
            a, x = coast[i - 1]
            b, y = coast[i]
            if lat >= b:
                return y + (lat - b) / (a - b) * (x - y)
        return coast[-1][1]
    # Stora Kaukasus huvudkam, samma som CAUCASUS_CREST i js/model.js (#2010)
    crest = [(44.89, 37.32), (43.94, 39.9), (43.24, 41.73), (43.36, 42.44), (43.01, 43.17),
             (42.7, 44.52), (42.57, 45.32), (41.22, 47.86), (41.02, 48.3), (40.46, 49.96)]

    def north_of_caucasus(lat, lon):
        if crest[0][1] <= lon <= crest[-1][1]:
            for i in range(1, len(crest)):
                a, x = crest[i - 1]
                b, y = crest[i]
                if lon <= y:
                    return lat >= a + (lon - x) / (y - x) * (b - a)
        return not (lon > 40 and lat < 44.5)
    # Bosporen, samma som BOSPORUS i js/model.js (#2017)
    bosporus = [(41.0, 29.0), (41.03, 29.0), (41.05, 29.035), (41.08, 29.057), (41.13, 29.079), (41.15, 29.06), (41.17, 29.072), (41.19, 29.095), (41.21, 29.115), (41.24, 29.14)]

    def north_anatolia(lat, lon):
        if not (41 <= lat < 43.2 and lon < crest[0][1]):
            return False
        edge = bosporus[-1][1] if lat > bosporus[0][0] else bosporus[0][1]
        for i in range(1, len(bosporus)):
            a, x = bosporus[i - 1]
            b, y = bosporus[i]
            if a <= lat <= b:
                edge = x + (lat - a) / (b - a) * (y - x)
                break
        return lon >= edge
    if (lat > 50 and lon > 160) or (lat >= 64 and lon < -168): return 'Asien'  # som js/model.js (#2898)
    if lon < -125 and lat < 35: return 'Oceanien'
    if lon < -105 and lat < -10: return 'Oceanien'
    if -32 <= lon < -20:  # Azorerna och Kap Verde (#1334)
        if 36 < lat < 40.5: return 'Europa'
        if 13 < lat < 18: return 'Afrika'
    if lon < -25: return 'Amerika'
    if lon < -10 and lat >= 68: return 'Amerika'  # Grönlands östkust (#1135)
    if (lat < -10 and lon > 110) or (lat < 22 and lon > 130) or lon > 160: return 'Oceanien'
    if -20 <= lon < 52 and lat > -36:
        if lon < -1.5: africa = lat < 36
        elif lon <= 11.5: africa = lat < 37.5
        elif lon <= 32.5: africa = lat < 33.5
        else: africa = (lat < 31.5 and lon < 32.5 + (30 - lat) * 0.62) or lat < 12  # Somalia (#1334)
        if africa: return 'Afrika'
    if 52 <= lon < 64 and -22 < lat < -3: return 'Afrika'  # Maskarenerna och Seychellerna (#1334)
    if 36.6 <= lat <= 40.45 and lon < 28.9 and lon > coast_lon(lat): return 'Asien'  # västra Anatolien (#1334)
    if north_anatolia(lat, lon): return 'Asien'  # Svartahavskusten (#2017)
    if 34.5 <= lat <= 35.75 and 32.2 <= lon <= 34.7: return 'Europa'  # Cypern, hela ön (beslut 2026-12-07, #1832)
    if lat >= 35 and (lon < 28.9 or (lat >= 41 and lon < 60 and north_of_caucasus(lat, lon))): return 'Europa'
    return 'Asien'


themes_doc = load('data/teman.json') if (DIST / 'data/teman.json').is_file() else None
if themes_doc is not None:
    validate_schema_file('data/teman.json', themes_doc, 'teman.schema.json')
    views_doc = load('data/vyer.json') if (DIST / 'data/vyer.json').is_file() else None
    view_by_id = {v.get('id'): v for v in (views_doc or {}).get('views', [])}
    ev_by_id = {e['id']: e for e in events['events']}
    seen_themes = set()
    for th in themes_doc.get('themes', []):
        tid = th.get('id', '?')
        where = f'data/teman.json ({tid})'
        if tid in seen_themes:
            err(f'{where}: id finns två gånger')
        seen_themes.add(tid)
        if th.get('placeholder'):
            if th.get('review') != 'draft':
                err(f'{where}: ett tema med placeholder måste vara draft')
            err(f'{where}: platshållare (placeholder) får inte finnas i den publicerade filen')
        for s in th.get('sources', []):
            if s not in src_ids:
                err(f'{where}: källan {s} finns inte i sources.json')
        if th.get('view') is not None:
            v = view_by_id.get(th['view'])
            if v is None:
                err(f"{where}: vyn {th['view']} finns inte i data/vyer.json")
            elif v.get('tag'):
                err(f"{where}: vyn {th['view']} har en tagg (tag), vilket inte är tillåtet i ett tema")
        if th.get('species') is not None:
            # Ett artstema (#3722, beslut 2026-12-15 punkt 12): artposter ur data/arter.json i stället för händelser
            arter_doc = load('data/arter.json') if (DIST / 'data/arter.json').is_file() else {'species': []}
            known = {a['id']: a for a in arter_doc.get('species', [])}
            for i in th['species']:
                if i not in known:
                    err(f'{where}: arten {i} finns inte i arter.json')
            if not [i for i in th['species'] if known.get(i, {}).get('review') in VISIBLE]:
                err(f'{where}: minst en art ska synas (källkontrollerad)')
            before = [i for i in th['species'] if known.get(i, {}).get('start', 0) < EARLIEST_YEAR]
            if before:
                print(f"validate-site: VARNING: {where}: arter med fynd före tidslinjens början: {', '.join(before)}", file=sys.stderr)
            continue
        ids = th.get('events', [])
        if len(set(ids)) != len(ids):
            err(f'{where}: events har dubbletter')
        shown = []
        for i in ids:
            e = ev_by_id.get(i)
            if e is None:
                err(f'{where}: händelsen {i} finns inte i events.json')
            elif e.get('review') in VISIBLE:
                shown.append(e)
        if len(shown) < 5:
            err(f'{where}: minst 5 av händelserna ska synas (källkontrollerade), men det är {len(shown)}')
        # En global händelse (#3386) har ingen världsdel och räknas inte här
        regions = {region_of(e['location']['coordinates'][1], e['location']['coordinates'][0]) for e in shown if 'location' in e}
        if len(regions) < 3:
            print(f"validate-site: VARNING: {where}: bara {len(regions)} världsdel(ar) bland de synliga händelserna (minst 3 önskas)", file=sys.stderr)
        before = [e['id'] for e in shown if e.get('start', 0) < EARLIEST_YEAR]
        if before:
            print(f"validate-site: VARNING: {where}: börjar före tidslinjens början: {', '.join(before)}", file=sys.stderr)

# --- hållbarhetsvarning start (#1269; tests/hallbarhet-test.py kör exakt det här blocket)
def country_warnings(inside):
    """Orden för de villkor i hållbarhetsriktlinjen som ett land bryter mot. `inside` är de synliga händelserna inom
    gränsen (samma urval som kravet på fem händelser). Tom lista när landet håller riktlinjen."""
    def is_war(e):
        return e.get('kind') == 'war' or e.get('category') == 'krig'
    found = []
    if len(inside) < COUNTRY_MIN_EVENTS:
        found.append(f'bara {len(inside)} synliga händelser inom gränsen (minst {COUNTRY_MIN_EVENTS} önskas)')
    centuries = {e.get('start', 0) // 100 for e in inside}
    if len(centuries) < COUNTRY_MIN_CENTURIES:
        found.append(f'händelserna sprids över bara {len(centuries)} sekel (minst {COUNTRY_MIN_CENTURIES} önskas)')
    categories = {e.get('category') for e in inside if not is_war(e)}
    if len(categories) < COUNTRY_MIN_CATEGORIES:
        found.append(f'bara {len(categories)} kategorier utöver krig (minst {COUNTRY_MIN_CATEGORIES} önskas)')
    wars = sum(1 for e in inside if is_war(e))
    if inside and wars / len(inside) > COUNTRY_MAX_WAR_SHARE:
        found.append(f'{wars} av {len(inside)} händelser är krig ({round(100 * wars / len(inside))} %, högst {round(100 * COUNTRY_MAX_WAR_SHARE)} % önskas)')
    return found
# --- hållbarhetsvarning slut


# 8f. Platser (#579): kurerade kort om platsers historia med dagens gräns som kontur. Händelserna ligger inom gränsen
# (räknas vid körning i js/place-geo.js), så här kontrolleras källor, gräns och att det finns något att visa.
if places_doc is not None and 'platser' not in SKIP:
    validate_schema_file('data/platser.json', places_doc, 'platser.schema.json')
    # partOf är landets id (#1947, beslut 2026-11-18): landet finns, är ett land, har nameIn (frasen på kortet) och pekar inte vidare
    places_by_id = {p.get('id'): p for p in places_doc.get('places', [])}
    for pl in places_doc.get('places', []):
        if 'partOf' not in pl:
            continue
        parent = places_by_id.get(pl['partOf'])
        where = f"data/platser.json ({pl.get('id')})"
        if parent is None:
            err(f"{where}: partOf pekar på {pl['partOf']}, som inte finns i data/platser.json")
        elif parent.get('type') != 'country':
            err(f"{where}: partOf pekar på {pl['partOf']}, som inte är ett land (type country)")
        elif not parent.get('nameIn'):
            err(f"{where}: landet {pl['partOf']} saknar nameIn (landets namn med preposition, #1479)")
        elif parent.get('partOf'):
            err(f"{where}: landet {pl['partOf']} har själv partOf; listan har bara nivåerna land och landskap")
        elif pl.get('review') in VISIBLE and parent.get('review') not in VISIBLE:
            err(f"{where}: landet {pl['partOf']} är ett utkast men platsen visas")
    # Dagens huvudstad (#3182): bara på länder och självstyrande områden, källorna finns, läget är [longitud, latitud] och namnet finns på svenska
    for pl in places_doc.get('places', []):
        where = f"data/platser.json ({pl.get('id')})"
        caps = pl.get('capitals') or []
        if caps and pl.get('type') == 'landskap':
            err(f'{where}: ett landskap har ingen huvudstad (capitals, #3182)')
        for c in caps:
            at = c.get('at')
            if not (isinstance(at, list) and len(at) == 2 and -180 <= at[0] <= 180 and -90 <= at[1] <= 90):
                err(f"{where}: huvudstaden {c.get('name', {}).get('sv')} har inget giltigt läge [longitud, latitud] i at")
            for src in c.get('sources', []):
                if src not in src_ids:
                    err(f"{where}: huvudstadens källa {src} finns inte i sources.json")
            if c.get('review') == 'two-sources' and len(set(c.get('sources', []))) < 2:
                err(f"{where}: huvudstaden {c.get('name', {}).get('sv')} är two-sources men har färre än två källor")
    ev_all = [e for e in events['events'] if e.get('review') in VISIBLE and (e.get('location') or {}).get('type') == 'Point']  # inte globala (#3386)
    seen_places = set()
    scoped_in = set()  # händelser med scope "place" som ligger i någon plats (#1674)
    place_types_of = {}  # händelse-id -> typerna för de synliga platser den hör till (som placeEvents), för reach (#4315)

    def unwrapped(ring):
        """Som unwrapped i js/place-geo.js (#1268): ringen med varje punkt på den längdgrad som är närmast den förra, och dess spann.
        Resultatet sparas per ring: samma ring slås upp för varje synlig händelse och varje plats, och att gå igenom den varje gång
        gjorde valideringen till minuter (#3524)."""
        cached = unwrapped_cache.get(id(ring))
        if cached is not None and cached[0] is ring:  # ringen hålls kvar i cachen, så id() kan inte återanvändas av en annan ring
            return cached[1]
        pts, prev = [], None
        for x, y in ring:
            if prev is not None:
                x = x - 360 * round((x - prev) / 360)
            prev = x
            pts.append((x, y))
        result = (pts, min(p[0] for p in pts), max(p[0] for p in pts))
        unwrapped_cache[id(ring)] = (ring, result)
        return result

    unwrapped_cache = {}  # id(ring) -> (ring, resultat); ringarna ligger kvar i places_doc under hela körningen (#3524)

    def in_ring(ring, lon, lat):
        """Som inRing i js/place-geo.js: jämn-udda-regeln med punkten som lon och lon ± 360."""
        pts, lo, hi = unwrapped(ring)
        for shift in (0, 360, -360):
            x = lon + shift
            if x < lo or x > hi:
                continue
            inside = False
            j = len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if (yi > lat) != (yj > lat) and x < (xj - xi) * (lat - yi) / (yj - yi) + xi:
                    inside = not inside
                j = i
            if inside:
                return True
        return False

    def edge_km(polys, lon, lat, limit=float('inf')):
        """Som edgeKm i js/place-geo.js: kortaste avståndet till gränsen i km, med uppvikta ringar, punkten som lon och
        lon ± 360, och utan segment där båda ändpunkterna ligger på ±180 (sömmen vid datumlinjen, #1268).
        Med limit räknas bara det som kan vara högst limit: avståndet är exakt när det är högst limit, annars inf. Det räcker för
        in_place (kustmarginalen) och hoppar över ringar som ligger längre bort, vilket gör valideringen snabb (#3524)."""
        k = math.cos(math.radians(lat))
        best = math.nextafter(limit, math.inf)
        for poly in polys:
            for ring in poly:
                pts, lo, hi = unwrapped(ring)
                for shift in (0, 360, -360):
                    px = lon + shift
                    if max(lo - px, px - hi, 0) * k * 111.2 >= best:
                        continue
                    for i in range(1, len(pts)):
                        if abs(ring[i - 1][0]) == 180 and abs(ring[i][0]) == 180:
                            continue
                        ax, ay = (pts[i - 1][0] - px) * k, pts[i - 1][1] - lat
                        bx, by = (pts[i][0] - px) * k, pts[i][1] - lat
                        dx, dy = bx - ax, by - ay
                        ln = dx * dx + dy * dy
                        u = max(0, min(1, -(ax * dx + ay * dy) / ln)) if ln else 0
                        best = min(best, math.hypot(ax + u * dx, ay + u * dy) * 111.2)
        return best if best <= limit else float('inf')

    COAST_MARGIN_KM = 20  # som COAST_MARGIN_KM i js/place-geo.js (tests/platser-granser-test.py jämför de två)
    INCLUDE_MAX_KM = 5  # som INCLUDE_MAX_KM i js/place-geo.js (#2333; tests/platser-granser-test.py jämför de två)

    def inside_polys(plys, lon, lat):
        """Som inGeometry i js/place-geo.js: punkten ligger i en polygon och inte i något av dess hål."""
        return any(in_ring(poly[0], lon, lat) and not any(in_ring(h, lon, lat) for h in poly[1:]) for poly in plys)

    lat_span_cache = {}  # id(polys) -> (polys, lägsta, högsta breddgrad)

    def near_lat(polys, lat):
        """Falskt när punkten ligger mer än kustmarginalen norr eller söder om hela platsen. Då är edge_km större än marginalen, eftersom
        avståndet till en punkt på gränsen är minst breddgradsskillnaden gånger 111,2 km, så den dyra segmentloopen kan hoppas över (#3524)."""
        cached = lat_span_cache.get(id(polys))
        if cached is None or cached[0] is not polys:
            ys = [y for poly in polys for ring in poly for _, y in ring]
            cached = lat_span_cache[id(polys)] = (polys, min(ys, default=0), max(ys, default=0))
        margin = COAST_MARGIN_KM / 111.2 + 1e-9
        return cached[1] - margin <= lat <= cached[2] + margin

    def in_place(polys, nb_polys, lon, lat, sib_polys=()):
        """Som inPlace i js/place-geo.js (#1449): inom gränsen, eller inom kustmarginalen och inte inne i ett annat lands polygon
        (grannländerna, nb_polys). En punkt på land räknas till landet den ligger i; marginalen är för det som hamnat i havet."""
        return inside_polys(polys, lon, lat) or (near_lat(polys, lat) and edge_km(polys, lon, lat, COAST_MARGIN_KM) <= COAST_MARGIN_KM
                                                 and not inside_polys(nb_polys, lon, lat) and not inside_polys(sib_polys, lon, lat))

    for pl in places_doc.get('places', []):
        pid = pl.get('id', '?')
        where = f'data/platser.json ({pid})'
        if pid in seen_places:
            err(f'{where}: id finns två gånger')
        seen_places.add(pid)
        if pl.get('placeholder'):
            err(f'{where}: platshållare (placeholder) får inte finnas i den publicerade filen')
        for s_ in pl.get('sources', []) + [pl.get('boundary', {}).get('source')]:
            if s_ not in src_ids:
                err(f'{where}: källan {s_} finns inte i sources.json')
        # Flagga och vapen på kortet (#1160, #1619): filen finns, filsidan står bland källorna och bildtexten har alla fem språk
        for em in pl.get('emblems', []):
            exists(f"img/flags/{em.get('file', '')}.svg", f"emblemet {em.get('file', '')} ({where})")
            if em.get('source') not in src_ids:
                err(f"{where}: emblemets källa {em.get('source')} finns inte i sources.json")
            missing = [lang for lang in ('sv', 'en', 'de', 'es', 'fr') if not (em.get('caption') or {}).get(lang)]
            if missing:
                err(f"{where}: bildtexten till emblemet {em.get('file', '')} saknar {', '.join(missing)}")
        # Landets historia i korthet (#2557, beslut 2026-12-07): bara på länder, alla fem språk (sv högst 300 tecken, övriga högst 380),
        # minst en källa som finns i sources.json, och högst source-checked (ingen människa har granskat texten, two-sources kräver andra källan)
        if 'history' in pl:
            h_ = pl['history']
            if pl.get('type') != 'country':
                err(f'{where}: history (landets historia i korthet) får bara finnas på ett land')
            for lang, cap in (('sv', 300), ('en', 380), ('de', 380), ('es', 380), ('fr', 380)):
                txt = h_.get(lang)
                if not txt:
                    err(f'{where}: history saknar {lang}')
                elif len(txt) > cap:
                    err(f'{where}: history.{lang} är {len(txt)} tecken (högst {cap})')
            if not h_.get('sources'):
                err(f'{where}: history saknar källa')
            for s_ in h_.get('sources', []):
                if s_ not in src_ids:
                    err(f'{where}: historikens källa {s_} finns inte i sources.json')
            if h_.get('review') not in ('draft', 'source-checked'):
                err(f"{where}: history.review är {h_.get('review')!r}; högst source-checked (beslut 2026-12-07)")
        geom = pl.get('boundary', {}).get('geometry', {})
        polys = [geom['coordinates']] if geom.get('type') == 'Polygon' else geom.get('coordinates', [])
        # Grannländerna (#1449): andra länders polygoner nära gränsen, skrivna av tools/platser_gransar.py. Kustmarginalen gäller inte för
        # en punkt som ligger inne i en av dem. Listan är obligatorisk (ett kort utan den går tillbaka till den gamla marginalen) och måste
        # täcka minst marginalen (boundary.neighbourKm).
        nb_list = pl.get('boundary', {}).get('neighbours')
        if nb_list is None:
            err(f'{where}: boundary.neighbours saknas; kör python3 tools/platser_gransar.py (#1449)')
            nb_list = []
        elif pl['boundary'].get('neighbourKm', 0) < COAST_MARGIN_KM:
            err(f"{where}: boundary.neighbourKm ({pl['boundary'].get('neighbourKm')}) är mindre än kustmarginalen ({COAST_MARGIN_KM} km); kör python3 tools/platser_gransar.py (#1449)")
        nb_polys = []
        for nb in nb_list:
            ng = nb.get('geometry', {})
            nb_polys.extend([ng['coordinates']] if ng.get('type') == 'Polygon' else ng.get('coordinates', []))
        for label, plys in (('gränsen', polys), ('en grannes gräns', nb_polys)):
            for poly in plys:
                for ring in poly:
                    if len(ring) < 4 or ring[0] != ring[-1]:
                        err(f'{where}: en ring i {label} är inte sluten eller har färre än fyra punkter')
                        break
                    if any(not (-180 <= x <= 180 and -90 <= y <= 90) for x, y in ring):
                        err(f'{where}: en koordinat i {label} ligger utanför jordklotet')
                        break
                    if any(abs(a[0] - b[0]) > 180 for a, b in zip(ring, ring[1:])):
                        err(f'{where}: en ring i {label} hoppar mer än 180 grader i längdgrad (korsar datumlinjen); dela den vid 180° med tools/platser_gransar.py (#1268)')
                        break
        # Händelser vid gränsen (#2333, beslut 2026-11-27): includeEvents hör till platsen trots den grova gränsen, som placeEvents i
        # js/place-geo.js. Listan är bara till för gränsorter som 1:50m lägger på fel sida (Echternach, Kelmis, Dybbøl): händelsen ska
        # finnas, inte ligga inne i platsens egen polygon och ligga högst INCLUDE_MAX_KM från gränsen, så att listan inte kan lägga till
        # godtyckliga händelser. En händelse som ett land listar räknas inte till andra länder (linkIncludeEvents); landskap som förut.
        listed = pl.get('includeEvents', [])
        ev_by_id = {e['id']: e for e in ev_all}
        for eid in listed:
            e = ev_by_id.get(eid)
            if e is None:
                err(f'{where}: includeEvents: händelsen {eid} finns inte bland de synliga händelserna med en punkt i data/events.json')
                continue
            lon, lat = e['location']['coordinates'][:2]
            if inside_polys(polys, lon, lat):
                err(f'{where}: includeEvents: {eid} ligger redan inne i platsens gräns och ska inte stå i listan')
            elif edge_km(polys, lon, lat) > INCLUDE_MAX_KM:
                err(f'{where}: includeEvents: {eid} ligger {edge_km(polys, lon, lat):.1f} km utanför gränsen, mer än {INCLUDE_MAX_KM} km (#2333)')
            owners = [q.get('id') for q in places_doc.get('places', []) if q.get('type') == 'country' and eid in q.get('includeEvents', [])]
            if len(owners) > 1:
                err(f"{where}: includeEvents: {eid} står i flera länders lista ({', '.join(owners)}); en händelse hör till ett land (#2333)")
        listed = set(listed)
        # Som linkIncludeEvents i js/place-geo.js: händelser som ett annat land (som får visas) listar räknas inte till det här landet
        # En region räknas som sitt land (#4768)
        # och det gör varje del av ett land med partOf (delstat, prefektur, provins …, #4786), utom landskap
        part = bool(pl.get('partOf')) and pl.get('type') not in ('country', 'landskap')
        own_id = pl.get('partOf') if part else pl.get('id')
        claimed = {eid for q in places_doc.get('places', []) if q.get('id') != own_id and q.get('type') == 'country' and q.get('review') in VISIBLE
                   for eid in q.get('includeEvents', [])} if own_id and (pl.get('type') == 'country' or part) else set()
        # Som _siblings i js/place-geo.js (#1847): ett landskaps syskon är de andra landskapen med samma partOf; land i ett syskon tas inte via marginalen
        sib_polys = []
        for q in (places_doc.get('places', []) if pl.get('type') == 'landskap' else []):
            if q is not pl and q.get('type') == 'landskap' and q.get('partOf') == pl.get('partOf') and q.get('review') in VISIBLE:
                g2 = q.get('boundary', {}).get('geometry', {})
                sib_polys += [g2['coordinates']] if g2.get('type') == 'Polygon' else g2.get('coordinates', [])
        inside_all = [e for e in ev_all if e['id'] in listed
                      or (e['id'] not in claimed and in_place(polys, nb_polys, *e['location']['coordinates'][:2], sib_polys))]
        # Som placeEvents i js/place-geo.js: scope "wide" (#1806) gäller ett större område och är inte platsens händelse
        inside = [e for e in inside_all if e.get('scope') != 'wide']
        if 'localStops' in pl:
            local = pl['localStops']
            if not pl.get('partOf') or not pl.get('boundary', {}).get('admin1'):
                err(f'{where}: localStops kräver en region med partOf och admin1')
            if isinstance(local, list):
                selected = [e for e in inside if e['id'] in local]
                if len(selected) != len(local):
                    err(f'{where}: localStops måste vara unika synliga händelser på kortet')
                if sum(e.get('category') == 'krig' for e in selected) > 3:
                    err(f'{where}: högst tre krig bland lokala pauser')
        # Kravet: inget för länder (beslut 2026-12-11, alla-lander-far-kort: alla länder har kort, också utan händelser; tidigare fem, sedan tre),
        # tre för landskap (beslut 2026-11-16, punkt 5), fem för övriga platser (regioner)
        need = 0 if pl.get('type') == 'country' else 3 if pl.get('type') == 'landskap' else 5
        if len(inside) < need:
            err(f'{where}: minst {need} synliga händelser ska ligga inom gränsen, men det är {len(inside)}')
        # Rikena i landskortet (#1448): bara id och år, och åren hämtas ur rikets egna data. from är början och to slutet på
        # någon av delens perioder i rikets fil, och perioderna emellan följer på varandra utan lucka. Listan står i tidsordning.
        prev_from = None
        if pl.get('periods') and 'cliopatria' not in pl.get('sources', []):
            err(f'{where}: en plats med periods ska ha källan cliopatria (rikenas gränser och år) i sources')
        for i, per in enumerate(pl.get('periods', [])):
            at = f"{where}, periods[{i}] ({per.get('empire')}/{per.get('polity')} {per.get('from')}–{per.get('to')})"
            grp = next((g for g in (empires or {}).get('groups', []) if g.get('id') == per.get('empire')), None)
            if grp is None:
                err(f'{at}: riket finns inte i data/empires/index.json')
                continue
            if per.get('polity') not in {p.get('id') for p in grp.get('polities', [])}:
                err(f"{at}: delen {per.get('polity')} finns inte i gruppen {grp['id']}")
                continue
            if not grp.get('file') or not (DIST / grp['file']).is_file():
                err(f'{at}: riket har ingen fil med perioder')
                continue
            pol = next((p for p in load(grp['file']).get('polities', []) if p.get('id') == per['polity']), None)
            spans = sorted((q['start'], q['end']) for q in (pol or {}).get('periods', []))
            starts = [a for a, _ in spans]
            if per.get('from') not in starts or per.get('to') not in [b for _, b in spans] or per['from'] > per['to']:
                err(f"{at}: åren är inte början och slut på perioder i {grp['file']} ({per['polity']}); hämta dem ur rikets data")
                continue
            run = spans[starts.index(per['from']):]
            end = run[0][1]
            for a, b in run[1:]:
                if end >= per['to'] or a != end + 1:
                    break
                end = b
            if end != per['to']:
                err(f"{at}: {per['polity']} har en lucka mellan {per['from']} och {per['to']} i {grp['file']}; dela perioden vid luckan")
            if prev_from is not None and per['from'] < prev_from:
                err(f'{at}: perioderna ska stå i tidsordning (efter from)')
            prev_from = per['from']
        for e in inside_all if pl.get('review') in VISIBLE else []:  # som loadPlaces i js/model.js: bara platser som får visas
            if e.get('scope') in ('place', 'wide'):
                scoped_in.add(e['id'])
        for e in inside if pl.get('review') in VISIBLE else []:
            place_types_of.setdefault(e['id'], set()).add(pl.get('type'))
        if pl.get('thin') is not None and pl.get('type') != 'country':
            err(f'{where}: thin (känt tunt land, #3424) får bara stå på en plats av typen country')
        if pl.get('type') == 'country':
            # Märkningen thin (#3424, beslut 2026-12-11) gör inte varningen tystare, bara etiketten: "känd tunn" för ett märkt land,
            # "omärkt" för ett land som ingen har märkt, och en egen varning när ett märkt land håller riktlinjen (ta bort thin).
            # tests/hallbarhet-test.py gör de två senare röda.
            whys = country_warnings(inside)
            label = 'känd tunn' if pl.get('thin') is not None else 'omärkt'
            for why in whys:
                print(f'validate-site: VARNING ({label}): {where}: hållbarhetsriktlinjen (#1269): {why}', file=sys.stderr)
            if whys and pl.get('thin') is None:
                print(f'validate-site: VARNING (omärkt): {where}: hållbarhetsriktlinjen (#1269): landet är tunt men saknar thin '
                      f'i data/platser.json; märk det (#3424) eller fyll på med händelser', file=sys.stderr)
            if not whys and pl.get('thin') is not None:
                print(f'validate-site: VARNING (föråldrad märkning): {where}: hållbarhetsriktlinjen (#1269): landet håller riktlinjen '
                      f'men är märkt thin; ta bort thin ur data/platser.json (#3424)', file=sys.stderr)

    # Ett scope ("place", #1674, eller "wide", #1806) som inte ligger i någon plats säger ingenting och är troligen ett fel
    for e in ev_all:
        if e.get('scope') in ('place', 'wide') and e['id'] not in scoped_in:
            err(f"data/events.json ({e['id']}): scope \"{e['scope']}\" men händelsen ligger inte i någon plats i data/platser.json som får visas")

    # Lokal nivå (#4315, beslut 2026-12-22): reach "local" bara på en händelse i ett landskap och inte tillsammans med top eller
    # significance. Reglerna står i tools/lokal_niva.py (reach_problems), som också skriver fältet ur den godkända listan.
    import importlib.util
    _spec = importlib.util.spec_from_file_location('lokal_niva', ROOT / 'tools' / 'lokal_niva.py')
    lokal_niva = importlib.util.module_from_spec(_spec)
    _spec.loader.exec_module(lokal_niva)
    for e in events['events']:
        if 'reach' not in e:
            continue
        # Ett utkast räknas inte till någon plats här (bara synliga händelser med punkt gör det); för det kontrolleras bara top och significance
        types = place_types_of.get(e['id'], set()) if e.get('review') in VISIBLE else set(lokal_niva.REACH_PLACE_TYPES)
        for problem in lokal_niva.reach_problems(e, types):
            err(f"data/events.json ({e['id']}): {problem}")
    # Mjuk varning: en ny landskapshändelse som varken har reach eller står i listan (bedömd med ja eller nej)
    _listed = {r.get('id') for r in lokal_niva.read_csv(ROOT / lokal_niva.CSV_PATH)}
    if _listed:
        for e in ev_all:
            if ('landskap' in place_types_of.get(e['id'], ()) and 'reach' not in e and e['id'] not in _listed
                    and not lokal_niva.excluded(e)):
                print(f"validate-site: VARNING: data/events.json ({e['id']}): ny landskapshändelse utan reach som inte står i "
                      f"{lokal_niva.CSV_PATH}; kör python3 tools/lokal_niva.py forslag och bedöm raden (#4315)", file=sys.stderr)

# 8g. Ortnamn för regionvyn (#1643): en fil per plats i data/ortnamn/, skriven av tools/ortnamn.py ur Natural Earth. Schemat (fem språk,
# id och koordinater), att filen hör till en plats i data/platser.json, att källan finns och att grannländerna är platsens egna.
if places_doc is not None:
    by_place = {pl.get('id'): pl for pl in places_doc.get('places', [])}
    for pid in sorted(by_place):
        if not (DIST / f'data/ortnamn/{pid}.json').is_file():
            err(f'data/ortnamn/{pid}.json saknas; kör python3 tools/ortnamn.py (#1643)')
    for f in sorted((DIST / 'data/ortnamn').glob('*.json')) if (DIST / 'data/ortnamn').is_dir() else []:
        path = rel(f)
        doc = load(path)
        if doc is None:
            continue
        validate_schema_file(path, doc, 'ortnamn.schema.json')
        if doc.get('place') != f.stem or f.stem not in by_place:
            err(f"{path}: platsen {doc.get('place')} ska heta som filen och finnas i data/platser.json")
            continue
        if doc.get('source') not in src_ids:
            err(f"{path}: källan {doc.get('source')} finns inte i sources.json")
        for pl in doc.get('places', []):
            if str(pl.get('id', '')).startswith('wd-') and (pl.get('source') not in src_ids or pl.get('id') != f"wd-{pl.get('wikidata')}"):
                err(f"{path}: orten {pl.get('id')} ur kompletteringen ska ha source i sources.json och wikidata som id (#1676)")
        own = {str(n.get('ne')) for n in by_place[f.stem]['boundary'].get('neighbours', [])}
        if isinstance(doc.get('landPadKm'), int) and isinstance(doc.get('padKm'), int) and doc['landPadKm'] < doc['padKm']:
            err(f"{path}: landPadKm ({doc['landPadKm']}) är mindre än padKm ({doc['padKm']}); kör python3 tools/ortnamn.py (#1690)")
        for nb in doc.get('neighbours', []):
            if nb.get('sea') is True:
                # Land över havet inom marginalen (#1690): inte en granne med landgräns och inte platsens eget land
                if str(nb.get('ne')) in own or str(nb.get('ne')) == str(by_place[f.stem]['boundary'].get('ne')):
                    err(f"{path}: landet {nb.get('ne')} har sea: true men är platsens eget land eller granne med landgräns; kör python3 tools/ortnamn.py (#1690)")
                # Landsmarginalen (#1690): avståndet står med och ligger inom landPadKm
                if not isinstance(nb.get('km'), int) or nb['km'] > doc.get('landPadKm', -1):
                    err(f"{path}: landet {nb.get('ne')} över havet ska ha km högst landPadKm ({doc.get('landPadKm')}); kör python3 tools/ortnamn.py (#1690)")
            elif 'km' in nb or 'far' in nb:
                err(f"{path}: grannlandet {nb.get('ne')} har km eller far utan sea: true; kör python3 tools/ortnamn.py (#1690)")
            elif str(nb.get('ne')) not in own:
                err(f"{path}: grannlandet {nb.get('ne')} finns inte i platsens boundary.neighbours; kör python3 tools/ortnamn.py")

# Turens stegfält place (#1163): platsen finns i data/platser.json och är inte ett utkast (ett kort utan synlig plats öppnas inte)
place_ids = {pl.get('id') for pl in (places_doc or {}).get('places', []) if pl.get('review') != 'draft'}
for path, tour in tours:
    for i, step in enumerate(tour.get('steps', [])):
        if step.get('place') and step['place'] not in place_ids:
            err(f"{path} (steg {i + 1}, {step.get('id', '?')}): platsen {step['place']} finns inte i data/platser.json eller är ett utkast")

# 9. Krigets riken (#76): empires är grupp-id i data/empires/index.json
group_ids = {g.get('id') for g in (empires or {}).get('groups', [])}
for e in events['events']:
    if 'empires' not in e:
        continue
    if e.get('kind') != 'war':
        err(f"data/events.json ({e['id']}): empires får bara finnas på krig (kind: war)")
    if not isinstance(e['empires'], list):
        err(f"data/events.json ({e['id']}): empires ska vara en lista")
        continue
    for g in e['empires']:
        if g not in group_ids:
            err(f"data/events.json ({e['id']}): riket {g} finns inte i data/empires/index.json")
        elif g in area_groups:
            err(f"data/events.json ({e['id']}): {g} är ett område som inte är en stat (areaKind, #1300), och ett krig får inte peka på det")
        elif g in capital_point_groups:
            err(f"data/events.json ({e['id']}): {g} är en stat utan känd gräns (capitalPoint, #2930), och krig kopplas inte till dem i piloten")

# 10. Byggda händelsefiler och uppdelade filer (#337, #394): samma innehåll som tools/dela_data.py skriver
# ur redigeringsfilerna i repot (data/handelser/ publiceras inte, så de läses från ROOT, inte från dist/)
TOOL = ROOT / 'tools' / 'dela_data.py'
if not TOOL.is_file():
    err(f'{TOOL} saknas: data/events.json och de uppdelade filerna i data/genererat/ kan inte kontrolleras')
elif 'genererat' not in SKIP and (ROOT / 'data/empires/index.json').is_file():
    import importlib.util
    spec = importlib.util.spec_from_file_location('dela_data', TOOL)
    dela_data = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(dela_data)
    for e in dela_data.check(ROOT, DIST):
        err(e)

# 11. Licensmanifest (#393): genererade filer i dist/ måste stämma med källorna.
LICENSE_TOOL = Path(__file__).resolve().parent.parent / 'tools' / 'license_manifests.py'
if not LICENSE_TOOL.is_file():
    err(f'{LICENSE_TOOL} saknas: licensmanifesten kan inte kontrolleras')
else:
    import importlib.util
    spec = importlib.util.spec_from_file_location('license_manifests', LICENSE_TOOL)
    license_manifests = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(license_manifests)
    for e in license_manifests.check(DIST):
        err(e)

# 12. Versionsrad (#552): filen måste finnas och ha giltiga releaseuppgifter.
if exists('data/version.json', 'Versionsuppgifter'):
    version_data = load('data/version.json')
    if isinstance(version_data, dict):
        version = version_data.get('version')
        released = version_data.get('released')
        releases = version_data.get('releases')
        is_development = isinstance(version, str) and version.endswith('-dev')
        if not isinstance(version, str) or not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+(?:-dev)?', version):
            err('data/version.json: version ska följa X.Y.Z eller X.Y.Z-dev')
        if not isinstance(released, str):
            err('data/version.json: released ska vara en textsträng')
        elif released:
            if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}', released):
                err('data/version.json: released ska vara ett datum på formen ÅÅÅÅ-MM-DD eller tomt')
            else:
                try:
                    date.fromisoformat(released)
                except ValueError:
                    err('data/version.json: released ska vara ett giltigt datum')
        if is_development and released:
            err('data/version.json: released ska vara tomt för en utvecklingsversion')
        if not isinstance(releases, str) or not re.fullmatch(r'https://\S+', releases):
            err('data/version.json: releases ska vara en HTTPS-länk')
    elif version_data is not None:
        err('data/version.json: roten ska vara ett objekt')

# 13. Ämnen (#5054): data/amnen.json följer schemat, varje kategori i js/model.js ligger i exakt ett ämne,
# alla synliga händelser täcks, texterna finns på alla fem språk och lagren finns i data/vyer.json.
amnen_doc = load('data/amnen.json') if (DIST / 'data/amnen.json').is_file() else None
if amnen_doc is not None:
    validate_schema_file('data/amnen.json', amnen_doc, 'amnen.schema.json')
    model_src = (DIST / 'js/model.js').read_text(encoding='utf-8') if (DIST / 'js/model.js').is_file() else ''
    all_cats = re.findall(r"\{ id: '(\w+)',\s+name: \{", model_src)
    if not all_cats:
        err('js/model.js: hittar inte CATEGORIES (ändrad kod? uppdatera validate-site.py)')
    views_for_amnen = load('data/vyer.json') if (DIST / 'data/vyer.json').is_file() else {}
    known_layers = {l for v in (views_for_amnen or {}).get('views', []) for l in v.get('layers', [])}
    cat_owner = {}
    seen_amnen = set()
    for a in amnen_doc.get('amnen', []) if isinstance(amnen_doc, dict) else []:
        aid = a.get('id', '?')
        where = f'data/amnen.json ({aid})'
        if aid in seen_amnen:
            err(f'{where}: id finns två gånger')
        seen_amnen.add(aid)
        for c in a.get('kategorier', []):
            if all_cats and c not in all_cats:
                err(f'{where}: kategorin {c} finns inte i js/model.js')
            elif c in cat_owner:
                err(f'{where}: kategorin {c} ligger redan i ämnet {cat_owner[c]}')
            cat_owner.setdefault(c, aid)
        for l in a.get('lager', []):
            if known_layers and l not in known_layers:
                err(f'{where}: lagret {l} finns inte i data/vyer.json')
        for m in a.get('mytologier', []):
            if tours_index is not None and m.get('tur') not in tours_index.get('tours', []):
                err(f"{where}: mytologins tur {m.get('tur')} finns inte i data/turer/index.json")
    for c in all_cats:
        if c not in cat_owner:
            err(f'data/amnen.json: kategorin {c} ligger inte i något ämne')
    for e in events['events']:
        if e.get('review') != 'draft' and e.get('category') not in cat_owner:
            err(f"data/amnen.json: händelsen {e.get('id')} (kategori {e.get('category')}) täcks inte av något ämne")

if errors:
    print(f'validate-site: {len(errors)} fel', file=sys.stderr)
    for e in errors:
        print(f'  - {e}', file=sys.stderr)
    sys.exit(1)
print(f'validate-site: ok ({sum(1 for p in DIST.rglob("*") if p.is_file())} filer, '
      f'{len(graph)} JS-moduler, {len(icons)} ikoner kontrollerade)')
