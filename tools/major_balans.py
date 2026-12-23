#!/usr/bin/env python3
"""Räkna `major` och `top` per världsdel (#4310).

`major`/`top` ger mässingspunkt, etiketten "viktig händelse" och företräde vid trängsel (docs/datamodell.md).
Skriptet visar hur stor andel av varje världsdels händelser som är markerade och hur stor andel av de markerade
som är krig (kategorin `krig`), så att det går att se om betydelsen bedöms lika i alla världsdelar
(faktabalansrapporten 2026-12-21, K2 och H9).

Bara händelser som visas räknas (review är inte `draft`). Världsdelen följer region() i js/model.js via
tools/tackningsrapport.py; händelser utan plats räknas inte.

  python3 tools/major_balans.py               tabell i Markdown
  python3 tools/major_balans.py --json        samma siffror som JSON
  python3 tools/major_balans.py --fore 1492   bara händelser som börjar före år 1492 (astronomiskt år)
"""
import argparse
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location('tackningsrapport', ROOT / 'tools' / 'tackningsrapport.py')
_tr = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_tr)
region = _tr.region
REGIONS = _tr.REGIONS


def load_events(root=ROOT):
    events = []
    for path in sorted((root / 'data' / 'handelser').glob('*.json')):
        data = json.loads(path.read_text(encoding='utf-8'))
        events.extend(data['events'] if isinstance(data, dict) else data)
    return events


def count(events, before=None):
    """Siffror per världsdel: händelser, major, top, major eller top, krig bland major eller top."""
    rows = {r: {'events': 0, 'major': 0, 'top': 0, 'marked': 0, 'marked_war': 0} for r in REGIONS}
    for e in events:
        if e.get('review') == 'draft':
            continue
        coords = (e.get('location') or {}).get('coordinates')
        if not coords:
            continue
        if before is not None and e['start'] >= before:
            continue
        r = rows[region(coords[1], coords[0])]
        r['events'] += 1
        r['major'] += bool(e.get('major'))
        r['top'] += bool(e.get('top'))
        if e.get('major') or e.get('top'):
            r['marked'] += 1
            r['marked_war'] += e.get('category') == 'krig'
    return rows


def pct(a, b):
    return f'{100 * a / b:.0f} %' if b else '–'


def table(rows):
    out = ['| Världsdel | Händelser | `major` | Andel `major` | `top` | Andel `top` | Krig bland `major`/`top` |',
           '|---|---:|---:|---:|---:|---:|---:|']
    for name, r in rows.items():
        out.append(f"| {name} | {r['events']} | {r['major']} | {pct(r['major'], r['events'])} | {r['top']} | "
                   f"{pct(r['top'], r['events'])} | {pct(r['marked_war'], r['marked'])} ({r['marked_war']} av {r['marked']}) |")
    return '\n'.join(out)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--fore', type=int, help='bara händelser som börjar före detta år')
    args = ap.parse_args(argv)
    rows = count(load_events(), args.fore)
    print(json.dumps(rows, ensure_ascii=False, indent=1) if args.json else table(rows))


if __name__ == '__main__':
    main()
