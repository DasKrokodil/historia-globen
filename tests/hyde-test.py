#!/usr/bin/env python3
"""Prov för urvalet av tidssteg i tools/hyde_forstudie.py (#8): vad --kvar och --bara väljer och hur nya resultatrader slås ihop med
gamla. Inget nätverk och ingen HYDE-data: själva hämtningen och räkningen provas mot DANS för hand (se docstringen)."""
import importlib.util
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('hyde_forstudie', ROOT / 'tools' / 'hyde_forstudie.py')
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


def main():
    namn = [n for n, _ in h.STEG]
    check({'1900AD', '1950AD'} <= set(namn), 'stegen 1900 och 1950 ska finnas (beslutet 2026-12-02, punkt 5)')
    check(namn == [n for n, _ in sorted(h.STEG, key=lambda x: x[1])], 'STEG ligger i tidsordning')
    check(h.steg_val() == h.STEG, 'utan val: alla steg')
    check([n for n, _ in h.steg_val(bara=['1950AD', '4000BC'])] == ['4000BC', '1950AD'], '--bara: i STEG:s ordning, inte i den angivna')
    try:
        h.steg_val(bara=['1234AD'])
        check(False, '--bara med okänt steg ska ge ValueError')
    except ValueError as e:
        check('1234AD' in str(e), f'felet nämner steget: {e}')

    with tempfile.TemporaryDirectory() as tmp:
        ut = Path(tmp)
        check(h.steg_val(kvar=True, ut=ut) == h.STEG, '--kvar utan resultat.json: alla steg')
        rader = [{'steg': n, 'hyde_ar': ar, 'cropland_Mha': 1.0} for n, ar in h.STEG if n not in ('1900AD', '1950AD')]
        (ut / 'resultat.json').write_text(json.dumps({'steg': rader}), encoding='utf-8')
        check([n for n, _ in h.steg_val(kvar=True, ut=ut)] == ['1900AD', '1950AD'], '--kvar: bara de som saknas')
        rader.append({'steg': '1900AD', 'hyde_ar': 1900, 'cropland_Mha': None})
        (ut / 'resultat.json').write_text(json.dumps({'steg': rader}), encoding='utf-8')
        check([n for n, _ in h.steg_val(kvar=True, ut=ut)] == ['1900AD', '1950AD'], '--kvar: ett steg utan odlingsvärde räknas som saknat')
        rader[-1]['cropland_Mha'] = 2.0
        (ut / 'resultat.json').write_text(json.dumps({'steg': rader}), encoding='utf-8')
        check([n for n, _ in h.steg_val(kvar=True, ut=ut)] == ['1950AD'], '--kvar: ett räknat steg är klart')
        check([n for n, _ in h.steg_val(bara=['0AD'], kvar=True, ut=ut)] == ['0AD'], '--bara går före --kvar')
        rader += [{'steg': n, 'hyde_ar': ar, 'cropland_Mha': 3.0} for n, ar in h.STEG if n == '1950AD']
        (ut / 'resultat.json').write_text(json.dumps({'steg': rader}), encoding='utf-8')
        check(h.steg_val(kvar=True, ut=ut) == [], '--kvar: tomt när allt är räknat')

    gamla = [{'steg': '0AD', 'v': 'gammal'}, {'steg': '2000AD', 'v': 'gammal'}, {'steg': '1234AD', 'v': 'okänt'}]
    nya = [{'steg': '1950AD', 'v': 'ny'}, {'steg': '0AD', 'v': 'ny'}]
    check(h.sla_ihop(gamla, nya) == [{'steg': '0AD', 'v': 'ny'}, {'steg': '1950AD', 'v': 'ny'}, {'steg': '2000AD', 'v': 'gammal'}],
          f'sla_ihop: nya ersätter gamla, ordning efter STEG, okända släpps: {h.sla_ihop(gamla, nya)}')
    check(h.sla_ihop([], []) == [], 'sla_ihop: tomt')

    # Den incheckade resultatfilen: alla steg i STEG är räknade, så att --kvar inte har något att göra
    ut = ROOT / 'data' / 'utkast' / 'hyde'
    if (ut / 'resultat.json').exists():
        check(h.steg_val(kvar=True, ut=ut) == [], f'data/utkast/hyde/resultat.json saknar steg: {h.steg_val(kvar=True, ut=ut)}')
    print('hyde-test: ok')


if __name__ == '__main__':
    main()
