#!/usr/bin/env python3
"""Lägger in kustskivorna ur PaleoMAP PaleoCoastlines v7.3 som en osynlig grundkarta (#51, steg 1, del av #397).

    NODE_PATH=<mapp med d3-geo> node tools/forntida_kust.mjs <mapp med CS> <skivmapp> 1 CS
    python3 tools/forntida_kust_in.py <skivmapp>

Kopierar NNNMa.json (utan index.json) till data/forntida-kust/ och skriver raden `forntida-kust` i data/bildlager.json:
kind "grund", domains ["geologic"] och en vektorskiva per kartsteg. Raden gäller aldrig i människans historia (appliesIn), och
jordens läge är avstängt (GEOLOGIC_ENABLED), så ingenting syns förrän lägesväxlaren (#1517) och märkningen (#1518) byggs.
Kartstegen läses ur skivornas filnamn och måste vara samma som i data/forntida-kartsteg.json (#3778). Skriptet kan köras om:
raden byts ut, aldrig läggs en ny till. Skivornas från och till är det geologiska stegets ålder i miljoner år före nutid (Ma),
samma för båda: skivan gäller vid exakt sitt kartsteg, och att reglaget hittar dit hör till #3778 och #1517.
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = 'paleocoastlines-v7-3'
LANGS = ('sv', 'en', 'de', 'es', 'fr')
TITLE = {
    'sv': 'Kustlinjer för {n} miljoner år sedan',
    'en': 'Coastlines {n} million years ago',
    'de': 'Küstenlinien vor {n} Millionen Jahren',
    'es': 'Líneas de costa hace {n} millones de años',
    'fr': 'Lignes de côte il y a {n} millions d’années',
}
TITLE_NOW = {
    'sv': 'Kustlinjer i dag (källans nollsteg)',
    'en': 'Coastlines today (the source’s zero step)',
    'de': 'Küstenlinien heute (Nullschritt der Quelle)',
    'es': 'Líneas de costa hoy (el paso cero de la fuente)',
    'fr': 'Lignes de côte aujourd’hui (pas zéro de la source)',
}
ROW = {
    'id': 'forntida-kust',
    'kind': 'grund',
    'group': 'perspective',
    'domains': ['geologic'],
    'name': {
        'sv': 'Forntida kustlinjer (PaleoMAP)',
        'en': 'Ancient coastlines (PaleoMAP)',
        'de': 'Urzeitliche Küstenlinien (PaleoMAP)',
        'es': 'Líneas de costa antiguas (PaleoMAP)',
        'fr': 'Lignes de côte anciennes (PaleoMAP)',
    },
    'note': {
        'sv': 'kuster och kontinenter för 0–535 miljoner år sedan i källans 81 tidssteg, bara i jordens läge (inte byggt än)',
        'en': 'coastlines and continents from 0–535 million years ago in the source’s 81 time steps, only in the Earth mode (not built yet)',
        'de': 'Küsten und Kontinente vor 0–535 Millionen Jahren in den 81 Zeitschritten der Quelle, nur im Erdmodus (noch nicht gebaut)',
        'es': 'costas y continentes de hace 0–535 millones de años en los 81 pasos de tiempo de la fuente, solo en el modo de la Tierra (aún no construido)',
        'fr': 'côtes et continents d’il y a 0 à 535 millions d’années, dans les 81 pas de temps de la source, seulement dans le mode Terre (pas encore construit)',
    },
    'label': {
        'sv': 'Forntida kustlinjer: en rekonstruktion i modellens egna tidssteg (PaleoMAP v7.3), inte ett fotografi av jorden',
        'en': 'Ancient coastlines: a reconstruction at the model’s own time steps (PaleoMAP v7.3), not a photograph of the Earth',
        'de': 'Urzeitliche Küstenlinien: eine Rekonstruktion in den eigenen Zeitschritten des Modells (PaleoMAP v7.3), kein Foto der Erde',
        'es': 'Líneas de costa antiguas: una reconstrucción en los pasos de tiempo propios del modelo (PaleoMAP v7.3), no una fotografía de la Tierra',
        'fr': 'Lignes de côte anciennes : une reconstruction aux pas de temps propres au modèle (PaleoMAP v7.3), et non une photographie de la Terre',
    },
}


def main(argv):
    if len(argv) != 2:
        sys.exit(__doc__)
    src = Path(argv[1])
    skivor = sorted(((int(m.group(1)), f) for f in src.glob('*Ma.json') if (m := re.fullmatch(r'(\d+)Ma\.json', f.name))))
    if not skivor:
        sys.exit(f'Inga NNNMa.json i {src}')
    steg = json.loads((ROOT / 'data/forntida-kartsteg.json').read_text(encoding='utf-8'))['steps']
    if [ma for ma, _ in skivor] != steg:
        sys.exit('Skivornas kartsteg är inte samma som i data/forntida-kartsteg.json')
    ut = ROOT / 'data/forntida-kust'
    ut.mkdir(exist_ok=True)
    for old in ut.glob('*.json'):
        old.unlink()
    slices = []
    for ma, f in skivor:
        doc = json.loads(f.read_text(encoding='utf-8'))
        if doc.get('source') != 'paleocoastlines-v7.3' or doc.get('ma') != ma or (doc.get('width'), doc.get('height')) != (4096, 2048) or not doc.get('path'):
            sys.exit(f'{f.name}: oväntat innehåll')
        shutil.copyfile(f, ut / f.name)
        slices.append({
            'id': f'forntida-kust-{ma}ma',
            'title': {l: (TITLE_NOW if ma == 0 else TITLE)[l].format(n=ma) for l in LANGS},
            'format': 'vektor', 'file': f'data/forntida-kust/{f.name}', 'width': 4096, 'height': 2048,
            'from': ma, 'to': ma, 'sources': [SOURCE], 'review': 'source-checked', 'license': 'CC BY 4.0 (Kocsis & Scotese)',
        })
    path = ROOT / 'data/bildlager.json'
    doc = json.loads(path.read_text(encoding='utf-8'))
    row = {**ROW, 'slices': slices}
    rows = [r for r in doc['layers'] if r.get('id') != ROW['id']]
    doc['layers'] = rows + [row]
    # Raden skrivs i filens egen stil: radens fält på egna rader, varje skiva på en rad
    def fmt(v, ind):
        pad = ' ' * ind
        if isinstance(v, dict) and 'slices' in v:
            parts = []
            for k, x in v.items():
                if k == 'slices':
                    inner = ',\n'.join(f'{pad}    ' + json.dumps(s, ensure_ascii=False) for s in x)
                    parts.append(f'{pad}  "slices": [\n{inner}\n{pad}  ]')
                else:
                    parts.append(f'{pad}  {json.dumps(k)}: {json.dumps(x, ensure_ascii=False)}')
            return pad + '{\n' + ',\n'.join(parts) + '\n' + pad + '}'
        return None
    text = path.read_text(encoding='utf-8')
    new_row = fmt(row, 4)
    if f'"id": "{ROW["id"]}"' in text:
        # byt ut den gamla raden: den sista raden i filen
        start = text.rindex('    {\n      "id": "forntida-kust"')
        end = text.rindex('\n  ]\n}')
        text = text[:start] + new_row.lstrip('\n') + text[end:]
    else:
        end = text.rindex('\n  ]\n}')
        text = text[:end].rstrip() + ',\n' + new_row + text[end:]
    path.write_text(text, encoding='utf-8')
    json.loads(text)
    print(f'{len(slices)} skivor in, {sum(f.stat().st_size for _, f in skivor) / 1048576:.1f} MB')


main(sys.argv)
