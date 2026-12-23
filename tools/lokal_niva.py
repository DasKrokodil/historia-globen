#!/usr/bin/env python3
"""Lokal nivå för landskapshändelser: fältet reach (#4315, beslut 2026-12-22).

En landskapshändelse med "reach": "local" visas i landskapskortet som förut men väger lägre i världsvyerna (till exempel
Samtidigt). Urvalet görs i två steg, samma mönster som significance (#1021): skriptet föreslår en lista, DasKrokodil stryker
i den, och fältet följer sedan listan exakt.

  python3 tools/lokal_niva.py forslag   skriver förslagslistan docs/granskningar/2026-12-22-lokal-niva.csv
  python3 tools/lokal_niva.py skriv     lägger "reach": "local" på exakt de händelser som har lokal = ja i listan
                                        (och tar bort fältet från alla andra) i data/handelser/<period>.json

Regeln för förslaget: en synlig händelse (source-checked eller two-sources) med punkt som hör till en synlig plats av typen
landskap, exakt som placeEvents i js/place-geo.js räknar det (listan eventIds i data/genererat/platser.json, som
tools/dela_platser.py skriver). Undantag: händelser med top, significance 1 eller partOf. En händelse med major behåller
major (beslut 2026-12-22, svar 3).

CSV:n har kolumnerna id, titel, landskap, år och lokal. lokal är ja eller nej. Att stryka en rad betyder att ändra ja till
nej: raden står kvar, så att händelsen räknas som bedömd och scripts/validate-site.py inte varnar för den som ny. Körs forslag
igen behålls ja och nej för de händelser som redan står i listan, och nya förslag läggs till med ja.

Efter skriv: kör python3 tools/dela_data.py, som bygger data/events.json och data/genererat/.

Kör från projektets rot. Inga beroenden utöver Python.
"""
import csv
import io
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = 'docs/granskningar/2026-12-22-lokal-niva.csv'
EVENTS = 'data/events.json'
PLACES = 'data/genererat/platser.json'
HANDELSER = 'data/handelser'
VISIBLE = ('source-checked', 'two-sources')  # som isVisibleReview i js/model.js utan "visa utkast"
REACH_VALUES = ('local',)  # enum i schemas/event.schema.json
# Platstyperna där reach får stå i dag (beslut 2026-12-22, svar 5: fältet tillåter delstater och provinser senare)
REACH_PLACE_TYPES = ('landskap',)
COLUMNS = ['id', 'titel', 'landskap', 'år', 'lokal']
DECODER = json.JSONDecoder()


# ---- regeln -------------------------------------------------------------------------------------------------------------

def excluded(e):
    """Händelser som aldrig föreslås och aldrig får reach: top, significance 1 och partOf (slag och händelser i ett krig)."""
    return bool(e.get('top')) or e.get('significance') == 1 or bool(e.get('partOf'))


def landskap_of(events, places):
    """{händelse-id: [landskapens svenska namn]} för synliga händelser i synliga landskap (eventIds i den genererade listan)."""
    shown = {e['id']: e for e in events if e.get('review') in VISIBLE}
    out = {}
    for p in places:
        if p.get('type') not in REACH_PLACE_TYPES or p.get('review') not in VISIBLE:
            continue
        name = (p.get('name') or {}).get('sv') or p.get('id')
        for eid in p.get('eventIds') or []:
            if eid in shown:
                out.setdefault(eid, []).append(name)
    return out


def candidates(events, places):
    """Förslagen som rader (dict med COLUMNS utom lokal), sorterade efter landskap, år och id."""
    by_id = {e['id']: e for e in events}
    rows = []
    for eid, names in landskap_of(events, places).items():
        e = by_id[eid]
        if excluded(e):
            continue
        rows.append({'id': eid, 'titel': (e.get('title') or {}).get('sv', ''), 'landskap': '; '.join(sorted(names)),
                     'år': str(e.get('start', ''))})
    return sorted(rows, key=lambda r: (r['landskap'], int(r['år'] or 0), r['id']))


def reach_problems(e, in_place_types):
    """Fel för en händelses reach (scripts/validate-site.py). in_place_types = typerna för de synliga platser händelsen hör till."""
    if 'reach' not in e:
        return []
    out = []
    if e['reach'] not in REACH_VALUES:
        out.append(f"reach är {e['reach']!r}; tillåtet är {', '.join(REACH_VALUES)}")
    if not any(t in REACH_PLACE_TYPES for t in in_place_types):
        out.append('reach "local" får bara stå på en händelse i ett landskap (beslut 2026-12-22)')
    if e.get('top') or 'significance' in e:
        out.append('reach "local" får inte stå tillsammans med top eller significance (beslut 2026-12-22)')
    return out


# ---- CSV ----------------------------------------------------------------------------------------------------------------

def read_csv(path):
    """Raderna i listan, eller [] om den inte finns."""
    path = Path(path)
    if not path.is_file():
        return []
    return list(csv.DictReader(io.StringIO(path.read_text(encoding='utf-8'))))


def merge(rows, old):
    """Förslagen med lokal ifyllt: samma värde som i den gamla listan för ett id som redan står där, annars ja."""
    kept = {r['id']: (r.get('lokal') or '').strip().lower() for r in old}
    return [{**r, 'lokal': kept.get(r['id']) if kept.get(r['id']) in ('ja', 'nej') else 'ja'} for r in rows]


def csv_text(rows):
    buf = io.StringIO()
    w = csv.DictWriter(buf, fieldnames=COLUMNS, lineterminator='\n')
    w.writeheader()
    w.writerows(rows)
    return buf.getvalue()


def listed_ids(rows):
    """(id med lokal = ja, alla id i listan). Ett annat värde än ja eller nej är ett fel."""
    bad = [r.get('id') for r in rows if (r.get('lokal') or '').strip().lower() not in ('ja', 'nej')]
    if bad:
        raise ValueError(f"lokal ska vara ja eller nej, men är något annat för {', '.join(map(str, bad))}")
    return ({r['id'] for r in rows if r['lokal'].strip().lower() == 'ja'}, {r['id'] for r in rows})


# ---- redigeringsfilerna ------------------------------------------------------------------------------------------------

def _skip_ws(text, i):
    while i < len(text) and text[i] in ' \t\r\n':
        i += 1
    return i


def event_spans(raw):
    """(händelse, start, slut) för varje objekt i listan events, läst som JSON (raw_decode) som find_event i tools/bilder_in.py."""
    i = raw.index('"events"')
    i = _skip_ws(raw, raw.index(':', i) + 1)
    if raw[i] != '[':
        return
    i = _skip_ws(raw, i + 1)
    while i < len(raw) and raw[i] != ']':
        obj, j = DECODER.raw_decode(raw, i)
        yield obj, i, j
        i = _skip_ws(raw, j)
        if raw[i] == ',':
            i = _skip_ws(raw, i + 1)


def members(block):
    """Objektets egna fält som (nyckel, nyckelns start, värdets start, värdets slut) i texten (som i tools/bilder_in.py)."""
    out = []
    i = _skip_ws(block, 1)
    while block[i] != '}':
        key, j = DECODER.raw_decode(block, i)
        v = _skip_ws(block, block.index(':', j) + 1)
        _, e = DECODER.raw_decode(block, v)
        out.append((key, i, v, e))
        i = _skip_ws(block, e)
        if block[i] == ',':
            i = _skip_ws(block, i + 1)
    return out


def set_reach(block, on):
    """Händelsens text med eller utan "reach": "local", utan att formatera om något annat.

    Fältet läggs före "sources" (som egen rad med samma indrag om sources står på egen rad, annars på samma rad), eller sist om
    händelsen saknar sources. Tas det bort försvinner fältet med sitt kommatecken och sin radbrytning."""
    mem = members(block)
    have = [m for m in mem if m[0] == 'reach']
    if on and have:
        k, ks, vs, ve = have[0]
        return block[:vs] + '"local"' + block[ve:]
    if not on and not have:
        return block
    if not on:
        idx = mem.index(have[0])
        if idx + 1 < len(mem):
            return block[:have[0][1]] + block[mem[idx + 1][1]:]
        prev_end = mem[idx - 1][3] if idx else 1
        return block[:prev_end] + block[have[0][3]:]
    anchor = next((m for m in mem if m[0] == 'sources'), None)
    if anchor is not None:
        ks = anchor[1]
        k = block.rfind('\n', 0, ks) + 1
        ind = block[k:ks]
        if k > 0 and ind.strip() == '':
            return block[:ks] + '"reach": "local",' + ('\r\n' if '\r\n' in block else '\n') + ind + block[ks:]
        return block[:ks] + '"reach": "local", ' + block[ks:]
    last = mem[-1][3]
    return block[:last] + ', "reach": "local"' + block[last:]


def write_reach(root, marked):
    """Lägger reach på händelserna i marked och tar bort det från alla andra. Ger {fil: (tillagda, borttagna)} för ändrade filer."""
    changed = {}
    for f in sorted((Path(root) / HANDELSER).glob('*.json')):
        raw = f.read_bytes().decode('utf-8')
        before = json.loads(raw)
        parts, pos, added, removed = [], 0, [], []
        for e, start, end in list(event_spans(raw)):
            want = e.get('id') in marked
            if want == ('reach' in e) and (not want or e['reach'] == 'local'):
                continue
            parts.append(raw[pos:start])
            parts.append(set_reach(raw[start:end], want))
            pos = end
            (added if want else removed).append(e['id'])
        if not added and not removed:
            continue
        new = ''.join(parts) + raw[pos:]
        after = json.loads(new)  # filen ska vara giltig JSON, och bara reach får ha ändrats
        strip = lambda d: [{k: v for k, v in e.items() if k != 'reach'} for e in d['events']]
        if strip(after) != strip(before) or {k: v for k, v in after.items() if k != 'events'} != {k: v for k, v in before.items() if k != 'events'}:
            raise RuntimeError(f'{f}: något annat än reach ändrades; inget skrivet')
        f.write_bytes(new.encode('utf-8'))
        changed[str(f.relative_to(root))] = (added, removed)
    return changed


# ---- kommandona ---------------------------------------------------------------------------------------------------------

def load_inputs(root):
    root = Path(root)
    events = json.loads((root / EVENTS).read_text(encoding='utf-8')).get('events', [])
    places = json.loads((root / PLACES).read_text(encoding='utf-8')).get('places', [])
    return events, places


def forslag(root=ROOT, out=None):
    root = Path(root)
    events, places = load_inputs(root)
    path = Path(out) if out else root / CSV_PATH
    rows = merge(candidates(events, places), read_csv(path))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(csv_text(rows), encoding='utf-8')
    per = {}
    for r in rows:
        for name in r['landskap'].split('; '):
            per[name] = per.get(name, 0) + 1
    print(f'{len(rows)} händelser föreslås i {path.relative_to(root) if path.is_relative_to(root) else path}:')
    for name, n in sorted(per.items(), key=lambda x: (-x[1], x[0])):
        print(f'  {name}: {n}')
    return rows


def skriv(root=ROOT, csv_path=None):
    root = Path(root)
    rows = read_csv(Path(csv_path) if csv_path else root / CSV_PATH)
    if not rows:
        sys.exit(f'Listan {CSV_PATH} finns inte eller är tom; kör först python3 tools/lokal_niva.py forslag')
    marked, _ = listed_ids(rows)
    events, places = load_inputs(root)
    by_id = {e['id']: e for e in events}
    inside = landskap_of(events, places)
    stop = [f'{eid}: finns inte i data/events.json' for eid in sorted(marked) if eid not in by_id]
    stop += [f'{eid}: ligger inte i något synligt landskap' for eid in sorted(marked) if eid in by_id and eid not in inside]
    stop += [f'{eid}: har top, significance eller partOf' for eid in sorted(marked) if eid in by_id and excluded(by_id[eid])]
    if stop:
        sys.exit('Inget skrivet:\n  ' + '\n  '.join(stop))
    changed = write_reach(root, marked)
    for f, (added, removed) in changed.items():
        print(f'  {f}: reach lagt på {len(added)}, borttaget från {len(removed)}')
    print(f'{len(marked)} händelser har nu reach "local". Kör python3 tools/dela_data.py så att data/events.json och data/genererat/ byggs om.')
    return changed


def main(argv):
    if len(argv) != 2 or argv[1] not in ('forslag', 'skriv'):
        sys.exit(__doc__)
    (forslag if argv[1] == 'forslag' else skriv)()


if __name__ == '__main__':
    main(sys.argv)
