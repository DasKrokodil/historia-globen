#!/usr/bin/env python3
"""Provdata för flödesmotorn på dev, aldrig i produktion (#3868, #399, beslut 2026-12-16).

Provläget ?flodesprov=1 läser data/prov/flodesprov.json. Filen är syntetisk, märkt PROVDATA och kopieras bara in i dist/ för
bygget av dev (main). Produktionsbygget får aldrig innehålla den.

  flodesprov.py kopiera <dist>      kopierar tests/fixtures/flodesprov.json till <dist>/data/prov/ om bygget är för dev
  flodesprov.py kontrollera <dist>  stoppar (exit 1) om filen finns där den inte får finnas eller inte är märkt som provdata

Vem som får ha filen avgörs av två miljövariabler:
  CF_PAGES_BRANCH       sätts av Cloudflare Pages till grenens namn. "production" = produktion, "main" = dev.
  INKLUDERA_FLODESPROV  "1" tar med filen i andra bygge (lokalt och i CI). Gäller aldrig när CF_PAGES_BRANCH är "production".
"""
import json
import os
import shutil
import sys
from pathlib import Path

KALLA = Path(__file__).resolve().parent.parent / 'tests' / 'fixtures' / 'flodesprov.json'
MAL = Path('data/prov/flodesprov.json')
SCHEMA = 'historia-globen/flodesprov@1'


def ar_produktion():
    return os.environ.get('CF_PAGES_BRANCH', '') == 'production'


def far_ha_filen():
    """Dev (main) eller uttrycklig växel, men aldrig produktionsgrenen."""
    if ar_produktion():
        return False
    return os.environ.get('INKLUDERA_FLODESPROV', '') == '1' or os.environ.get('CF_PAGES_BRANCH', '') == 'main'


def kopiera(dist):
    if ar_produktion() and os.environ.get('INKLUDERA_FLODESPROV', '') == '1':
        print('flodesprov: INKLUDERA_FLODESPROV=1 är satt för produktionsbygget (CF_PAGES_BRANCH=production). Ta bort den.', file=sys.stderr)
        return 1
    if not far_ha_filen():
        return 0
    mal = dist / MAL
    mal.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(KALLA, mal)
    print(f'flodesprov: provdatan ingår i det här bygget ({MAL}), bara för dev')
    return 0


def kontrollera(dist):
    mapp = dist / MAL.parent
    fel = []
    if mapp.exists():
        extra = sorted(p.name for p in mapp.iterdir() if p.name != MAL.name)
        if extra:
            fel.append(f'{MAL.parent}/ får bara innehålla {MAL.name}, men har även: {", ".join(extra)}')
    fil = dist / MAL
    if fil.exists():
        if not far_ha_filen():
            fel.append(f'{MAL} finns i dist/ men bygget är inte för dev (CF_PAGES_BRANCH={os.environ.get("CF_PAGES_BRANCH", "")!r}, '
                       f'INKLUDERA_FLODESPROV={os.environ.get("INKLUDERA_FLODESPROV", "")!r}). Provdata får aldrig publiceras i produktion')
        try:
            doc = json.loads(fil.read_text(encoding='utf-8'))
        except ValueError as e:
            doc = None
            fel.append(f'{MAL} är ingen giltig JSON: {e}')
        if doc is not None and (doc.get('provdata') is not True or doc.get('schema') != SCHEMA
                                or 'PROVDATA' not in str(doc.get('note', ''))):
            fel.append(f'{MAL} måste vara märkt som provdata ("provdata": true, schema {SCHEMA}, noten börjar med PROVDATA)')
    for f in fel:
        print(f'flodesprov: {f}', file=sys.stderr)
    return 1 if fel else 0


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('kopiera', 'kontrollera'):
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    d = Path(sys.argv[2]).resolve()
    sys.exit(kopiera(d) if sys.argv[1] == 'kopiera' else kontrollera(d))
