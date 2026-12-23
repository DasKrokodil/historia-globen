#!/usr/bin/env python3
"""Provläget ?prova=<namn> finns bara i bygget för dev, aldrig i produktion (#4458, beslut 2026-12-23).

js/prova-bygge.js säger PROVLAGE = false i källträdet. Bygget för dev skriver om filen i dist/ till true.

  provlage.py skriv <dist>         skriver PROVLAGE = true i <dist>/js/prova-bygge.js om bygget är för dev
  provlage.py kontrollera <dist>   stoppar (exit 1) om provlägen är påslagna där de inte får vara det, eller om filen är ändrad

Vem som får ha provlägen avgörs av två miljövariabler (samma mönster som scripts/flodesprov.py):
  CF_PAGES_BRANCH    sätts av Cloudflare Pages till grenens namn. "production" = produktion, "main" = dev.
  INKLUDERA_PROVLAGE "1" slår på i andra bygge (lokalt och i CI). Gäller aldrig när CF_PAGES_BRANCH är "production".
"""
import os
import re
import sys
from pathlib import Path

FIL = Path('js/prova-bygge.js')
RAD = re.compile(r'^export const PROVLAGE = (true|false);$', re.M)


def ar_produktion():
    return os.environ.get('CF_PAGES_BRANCH', '') == 'production'


def far_ha_provlage():
    """Dev (main) eller uttrycklig växel, men aldrig produktionsgrenen."""
    if ar_produktion():
        return False
    return os.environ.get('INKLUDERA_PROVLAGE', '') == '1' or os.environ.get('CF_PAGES_BRANCH', '') == 'main'


def skriv(dist):
    if ar_produktion() and os.environ.get('INKLUDERA_PROVLAGE', '') == '1':
        print('provlage: INKLUDERA_PROVLAGE=1 är satt för produktionsbygget (CF_PAGES_BRANCH=production). Ta bort den.', file=sys.stderr)
        return 1
    if not far_ha_provlage():
        return 0
    fil = dist / FIL
    text, antal = RAD.subn('export const PROVLAGE = true;', fil.read_text(encoding='utf-8'))
    if antal != 1:
        print(f'provlage: hittar inte raden "export const PROVLAGE = …" i {FIL}', file=sys.stderr)
        return 1
    fil.write_text(text, encoding='utf-8')
    print('provlage: provlägen (?prova=) är påslagna i det här bygget, bara för dev')
    return 0


def kontrollera(dist):
    fil = dist / FIL
    if not fil.is_file():
        print(f'provlage: {FIL} saknas i dist/', file=sys.stderr)
        return 1
    text = fil.read_text(encoding='utf-8')
    rader = RAD.findall(text)
    kod = [r for r in text.splitlines() if r.strip() and not r.lstrip().startswith('//')]
    if len(rader) != 1 or len(kod) != 1:
        print(f'provlage: {FIL} får bara innehålla en rad kod, "export const PROVLAGE = true|false;"', file=sys.stderr)
        return 1
    if rader[0] == 'true' and not far_ha_provlage():
        print(f'provlage: provlägen är påslagna men bygget är inte för dev (CF_PAGES_BRANCH={os.environ.get("CF_PAGES_BRANCH", "")!r}, '
              f'INKLUDERA_PROVLAGE={os.environ.get("INKLUDERA_PROVLAGE", "")!r}). Provlägen får aldrig vara aktiva i produktion', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('skriv', 'kontrollera'):
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    d = Path(sys.argv[2]).resolve()
    sys.exit(skriv(d) if sys.argv[1] == 'skriv' else kontrollera(d))
