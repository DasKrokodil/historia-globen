#!/usr/bin/env python3
"""Visar att tools/bilder_in.py fyller i "image" i alla former en händelse kan stå i (#1288).

Testet gör en tillfällig kopia av det som skriptet läser (data/styles.json och en redigeringsfil
med fem händelser), kör fill_events och kontrollerar att bilden hamnar rätt, att inget annat
formateras om och att en händelse som inte går att fylla i lämnas orörd. Repot ändras inte.
Pillow behövs inte: skriptet importerar det bara för bildkonverteringen, så testet ersätter det
med en tom modul när det saknas.
"""
import contextlib
import importlib.util
import io
import json
import sys
import tempfile
import types
from pathlib import Path

try:
    import PIL  # noqa: F401
except ImportError:
    pil = types.ModuleType('PIL')
    pil.Image = types.ModuleType('PIL.Image')
    pil.ImageFilter = types.ModuleType('PIL.ImageFilter')
    sys.modules.update({'PIL': pil, 'PIL.Image': pil.Image, 'PIL.ImageFilter': pil.ImageFilter})

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('bilder_in', ROOT / 'tools' / 'bilder_in.py')
bilder_in = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bilder_in)

CAPTION = {'sv': 'Prov med { klammer }, "citat" och radbrytning \\n.', 'en': 'Test'}


def entry(eid, credit='Prov'):
    return {'id': eid, 'style': 'kina-tusch', 'caption': dict(CAPTION), 'credit': credit}


def expected_image(eid, credit='Prov'):
    return bilder_in.image_field(entry(eid, credit), {'kina-tusch'})


OLD_IMAGE = '{"file": "images/events/ett-rad-med-bild.webp", "kind": "illustration", "style": "kina-tusch", "caption": {"sv": "Gammal", "en": "Old"}, "credit": "Gammal", "license": "CC BY 4.0"}'

# Fem former: flera rader, en rad, en rad med befintlig image, en rad utan sources, image mitt på en rad.
EVENTS = f'''{{
  "schema": "historia-globen/events@1",
  "events": [
    {{ "id": "flera-rader", "category": "kultur", "start": 1, "end": 1,
      "place": {{"sv": "A"}},
      "sources": ["a"],
      "review": "source-checked" }},
    {{ "id": "en-rad", "category": "kultur", "start": 2, "end": 2, "place": {{"sv": "B"}}, "sources": ["b"], "review": "source-checked" }},
    {{ "id": "en-rad-med-bild", "category": "kultur", "start": 3, "end": 3, "image": {OLD_IMAGE}, "sources": ["c"], "review": "source-checked" }},
    {{ "id": "utan-sources", "category": "kultur", "start": 4, "end": 4, "place": {{"sv": "D"}}, "review": "draft" }},
    {{ "id": "bild-mitt-pa-rad", "category": "kultur", "start": 5, "end": 5, "place": {{"sv": "E"}}, "image": {OLD_IMAGE}, "sources": ["e"],
      "review": "source-checked" }}
  ]
}}
'''
IDS = ['flera-rader', 'en-rad', 'en-rad-med-bild', 'utan-sources', 'bild-mitt-pa-rad']


def run(root, ids, log):
    bilder_in.ROOT = root
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        bilder_in.fill_events(ids, log)
    return out.getvalue()


def events_by_id(path):
    return {e['id']: e for e in json.loads(path.read_text(encoding='utf-8'))['events']}


def strip_image(raw):
    """Texten utan bilderna, för att visa att allt annat är byte för byte oförändrat."""
    for img in [OLD_IMAGE] + [json.dumps(expected_image(i, 'Ny'), ensure_ascii=False, separators=(', ', ': ')) for i in IDS]:
        raw = raw.replace('"image": ' + img + ', ', '').replace('      "image": ' + img + ',\n', '')
    return raw


def check(cond, msg):
    if not cond:
        raise SystemExit(msg)


def main():
    source = entry('bild', 'Okänd fotograf / Arkiv')
    source['license'] = 'Public domain'
    image = bilder_in.image_field(source, {'kina-tusch'})
    check(image['credit']['en'] == 'Unknown photographer / Arkiv', 'bevara arkivnamnet')
    check(image['license']['de'] == 'gemeinfrei', 'tysk licensfras')
    check(bilder_in.translate('credit', image['credit']) == image['credit'], 'bevara språkobjekt')
    check(bilder_in.translate('credit', 'Arkiv / Okänd fotograf') == 'Arkiv / Okänd fotograf', 'byt bara prefix')

    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / 'data' / 'handelser').mkdir(parents=True)
        (root / 'data' / 'styles.json').write_text(json.dumps({'styles': [{'id': 'kina-tusch'}]}), encoding='utf-8')
        path = root / 'data' / 'handelser' / 'prov.json'
        path.write_text(EVENTS, encoding='utf-8')
        log = [entry(i, credit='Ny') for i in IDS]

        out = run(root, IDS, log)
        raw = path.read_text(encoding='utf-8')
        found = events_by_id(path)  # json.loads: filen är fortfarande giltig JSON

        for eid in ('flera-rader', 'en-rad', 'en-rad-med-bild', 'bild-mitt-pa-rad'):
            check(found[eid].get('image') == expected_image(eid, 'Ny'), f'{eid}: fel eller ingen image i filen')
            check(f'{eid}: image ifylld' in out, f'{eid}: skriptet rapporterade inte att image fyllts i')
        check('image' not in found['utan-sources'], 'utan-sources: ska lämnas orörd')
        check('utan-sources: hittar inte var image ska stå' in out, 'utan-sources: förväntade felmeddelandet')

        # En rad: bilden står före sources på samma rad, och raden har inte brutits.
        line = next(l for l in raw.splitlines() if '"id": "en-rad"' in l)
        check(line.index('"image": ') < line.index('"sources": '), 'en-rad: image ska stå före sources på samma rad')
        # Flera rader: bilden är en egen rad med sex mellanslag före sources.
        check('\n      "image": {' in raw.split('"id": "flera-rader"')[1].split('"id": "en-rad"')[0], 'flera-rader: image ska vara en egen rad')

        # Allt utom bilderna är oförändrat (det gamla bildobjektet räknas bort ur utgångsläget).
        orig = EVENTS.replace('"image": ' + OLD_IMAGE + ', ', '')
        check(strip_image(raw) == orig, 'något annat än image har ändrats eller formaterats om')
        # Övriga fält i varje händelse är desamma som före körningen.
        before = json.loads(EVENTS)['events']
        for e in before:
            now = dict(found[e['id']])
            now.pop('image', None)
            e = dict(e)
            e.pop('image', None)
            check(now == e, f'{e["id"]}: ett annat fält än image har ändrats')

        # Idempotent: en andra körning med samma logg ger samma fil.
        run(root, IDS, log)
        check(path.read_text(encoding='utf-8') == raw, 'en andra körning ändrade filen')

        # Utan sources och utan image på egen rad är filen orörd för den händelsen.
        check(raw.count('"id": "utan-sources"') == 1 and '"review": "draft" }' in raw, 'utan-sources: raden är ändrad')

        # Ett "sources" inne i ett annat fält förväxlas inte med händelsens eget (fälten läses som JSON).
        path.write_text(EVENTS.replace('"sources": ["b"],', '"note": {"sources": ["x"]}, "sources": ["b"],'), encoding='utf-8')
        out = run(root, ['en-rad'], [entry('en-rad')])
        check('en-rad: image ifylld' in out, 'inre sources: image skulle ha fyllts i')
        line = next(l for l in path.read_text(encoding='utf-8').splitlines() if '"id": "en-rad"' in l)
        check(line.index('"note": ') < line.index('"image": ') < line.rindex('"sources": '), 'inre sources: image ska stå före händelsens eget sources')

        # Fullt indenterad fil (som data/handelser/1500-1799.json, ett mellanslag per nivå): bilden blir
        # radbruten i samma stil och allt annat är bitidentiskt (#2038). Även CRLF och en fil utan slutrad.
        credit = 'Ny åäö'
        base = json.dumps(json.loads(EVENTS.replace('"image": ' + OLD_IMAGE + ', ', '')), ensure_ascii=False, indent=1) + '\n'
        variants = (('LF', base), ('CRLF', base.replace('\n', '\r\n')), ('utan slutrad', base.rstrip('\n')))
        for name, full in variants:
            nl = '\r\n' if name == 'CRLF' else '\n'
            for eid in ('flera-rader', 'en-rad'):
                path.write_bytes(full.encode('utf-8'))
                run(root, [eid], [entry(eid, credit)])
                after = path.read_bytes().decode('utf-8')
                check(events_by_id(path)[eid].get('image') == expected_image(eid, credit), f'full indrag ({name}) {eid}: fel image')
                want = json.dumps(expected_image(eid, credit), ensure_ascii=False, indent=1).replace('\n', nl + '   ')
                block = nl + '   "image": ' + want + ','
                check(block + nl + '   "sources"' in after, f'full indrag ({name}) {eid}: image ska vara radbruten före sources')
                check(after.replace(block, '', 1) == full, f'full indrag ({name}) {eid}: något annat än image har ändrats')
        # Byte av en befintlig image i en fullt indenterad fil ändrar bara bilden.
        path.write_text(base, encoding='utf-8')
        run(root, ['flera-rader'], [entry('flera-rader', 'Ett')])
        once = path.read_text(encoding='utf-8')
        run(root, ['flera-rader'], [entry('flera-rader', 'Två')])
        twice = path.read_text(encoding='utf-8')
        check(events_by_id(path)['flera-rader']['image']['credit'] == 'Två' and twice.count('"image"') == 1, 'full indrag: byte av image misslyckades')
        check(once.replace('Ett', 'Två') == twice, 'full indrag: byte ändrade mer än image')

    prova_topp()
    print('bilder-in-test: ok')


def prova_topp():
    """topp (#5607): ur en stående bild tas utsnittet nära överkanten, så att ansiktet inte klipps; utan topp från mitten."""
    try:
        from PIL import Image
        Image.new
    except (ImportError, AttributeError):
        print('bilder-in-test: Pillow saknas, beskärningsprovet hoppas över')
        return
    with tempfile.TemporaryDirectory() as tmp:
        kalla, ut = Path(tmp) / 'k.png', Path(tmp) / 'u.webp'
        staende = Image.new('RGB', (800, 1200), (0, 0, 255))
        staende.paste((255, 0, 0), (0, 0, 800, 150))  # "ansiktet" överst
        staende.save(kalla)
        for topp, rott in ((None, False), (0, True), (0.05, True), (0.9, False)):
            bilder_in.convert(kalla, ut, topp)
            with Image.open(ut) as im:
                check(im.size == (800, 600), f'topp={topp}: fel storlek {im.size}')
                check((im.convert('RGB').getpixel((400, 20))[0] > 200) == rott, f'topp={topp}: fel utsnitt')


if __name__ == '__main__':
    main()
