#!/usr/bin/env python3
"""Visar att platsernas delning (#4255, tools/dela_platser.py) slår larm när listan eller gränsfilerna inte stämmer.

Varje fall kopierar data/ till en tillfällig mapp, gör en ändring och kontrollerar att kontrollen underkänner den av rätt skäl:
en händelse som flyttas (listans eventIds beror på data/events.json, så tools/dela_data.py --check ska larma), en gräns som
ändras i källfilen, en gränsfil som blivit över och en lista som ändrats för hand. Sist skrivs filerna om i kopian, och då är
kontrollen nöjd igen och den överblivna gränsfilen borta. Att Python och JavaScript räknar lika visar
tests/platser-delning.test.mjs. Repot ändras inte.
"""
import importlib.util
import json
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'tools' / f'{name}.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


dela_data = load('dela_data')
dela_platser = load('dela_platser')
LIST = dela_platser.LIST
EVENT = 'uppakra'  # en händelse i Skåne (och Sverige): flyttas den till havet hör den inte längre till platserna


def with_copy(fn):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        shutil.copytree(ROOT / 'data', root / 'data')
        if dela_data.check(root) or dela_platser.check(root):
            raise SystemExit('kopian av data/ underkänns redan innan ändringen (kör python3 tools/dela_data.py)')
        return fn(root)


def expect(name, errors, text):
    if not errors:
        raise SystemExit(f'{name}: förväntade att ändringen underkänns')
    if not any(text in e for e in errors):
        raise SystemExit(f'{name}: underkändes av fel skäl:\n' + '\n'.join(errors))
    print(f'ok: {name}')


def move_event(root):
    for f in sorted((root / 'data' / 'handelser').glob('*.json')):
        doc = json.loads(f.read_text(encoding='utf-8'))
        for e in doc['events']:
            if e['id'] == EVENT:
                e['location']['coordinates'] = [0.0, 0.0]  # Guineabukten
                f.write_text(json.dumps(doc, ensure_ascii=False), encoding='utf-8')
                return
    raise SystemExit(f'händelsen {EVENT} finns inte i data/handelser/')


def source_doc(root):
    return json.loads((root / dela_platser.SRC).read_text(encoding='utf-8'))


def save_source(root, doc):
    (root / dela_platser.SRC).write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding='utf-8')


# 1. En händelse flyttas i redigeringsfilen: dela_data.py --check larmar för listan (inte bara för events.json)
def case_event(root):
    move_event(root)
    expect('händelse flyttad utan att dela_data.py kördes', dela_data.check(root), f'{LIST} stämmer inte')
    # Efter dela_data.py står händelsen inte längre i Skånes lista
    files, errors = dela_data.build(root)
    assert not errors, errors
    skane = next(p for p in json.loads(files[LIST])['places'] if p['id'] == 'skane')
    if EVENT in skane['eventIds']:
        raise SystemExit(f'{EVENT} står kvar i Skånes eventIds fast händelsen ligger i havet')
    print('ok: den flyttade händelsen hör inte längre till Skåne')


# 2. En gräns ändras i källfilen: gränsfilen och listans ruta stämmer inte längre
def case_boundary(root):
    doc = source_doc(root)
    p = next(p for p in doc['places'] if p['id'] == 'skane')
    for poly in p['boundary']['geometry']['coordinates']:  # hela Skåne en grad österut: rutan ändras också
        for ring in poly:
            for pt in ring:
                pt[0] += 1
    save_source(root, doc)
    errors = dela_platser.check(root)
    expect('gräns ändrad i data/platser.json', errors, f'{dela_platser.BOUNDARY_DIR}/skane.json stämmer inte')
    expect('gräns ändrad i data/platser.json (listan)', errors, f'{LIST} stämmer inte')


# 3. En plats tas bort ur källfilen: dess gränsfil blir över
def case_extra(root):
    doc = source_doc(root)
    doc['places'] = [p for p in doc['places'] if p['id'] != 'skane']
    save_source(root, doc)
    errors = dela_platser.check(root)
    expect('överbliven gränsfil', errors, f'{dela_platser.BOUNDARY_DIR}/skane.json genereras inte längre')
    expect('överbliven gränsfil (dela_data)', dela_data.check(root), f'{dela_platser.BOUNDARY_DIR}/skane.json genereras inte längre')
    # Skriptet skriver om och tar bort den överblivna filen; sedan är kontrollen nöjd
    dela_platser.write(root, dela_platser.build(root))
    if (root / dela_platser.BOUNDARY_DIR / 'skane.json').exists():
        raise SystemExit('den överblivna gränsfilen togs inte bort')
    if dela_platser.check(root) or dela_data.check(root):
        raise SystemExit('kontrollen underkänner fortfarande efter att filerna skrivits om')
    print('ok: omskrivningen tar bort den överblivna filen och kontrollen blir nöjd')


# 4. Listan ändrad för hand
def case_hand(root):
    f = root / LIST
    f.write_text(f.read_text(encoding='utf-8').replace('"skane"', '"skaane"', 1), encoding='utf-8')
    expect('listan ändrad för hand', dela_platser.check(root), f'{LIST} stämmer inte')


for case in (case_event, case_boundary, case_extra, case_hand):
    with_copy(case)
print('dela-platser-test: alla fall ok')
