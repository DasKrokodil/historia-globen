#!/usr/bin/env python3
"""Översätt fasta bildfraser i perioder och turer. Kör utan argument för att skriva, --check för att kontrollera."""
import argparse
import json
import re
from pathlib import Path

from bild_hamta import LOC_LICENS, OKAND, PD_FRAS, SPRAK

ROOT = Path(__file__).resolve().parent.parent


def texts(sv, en, de, es, fr):
    return dict(zip(SPRAK, (sv, en, de, es, fr)))


LICENSES = {
    'Public domain': PD_FRAS,
    LOC_LICENS: texts(LOC_LICENS, 'No known restrictions (Library of Congress)',
                      'Keine bekannten Einschränkungen (Library of Congress)',
                      'Sin restricciones conocidas (Library of Congress)',
                      'Aucune restriction connue (Library of Congress)'),
}

# Inledande standardfraser. Arkiv, signum och datum bevaras.
CREDITS = [
    *OKAND.values(),
    texts('Okänd tryckare', 'Unknown printer', 'Unbekannter Drucker', 'Impresor desconocido', 'Imprimeur inconnu'),
    texts('Okänd gravör', 'Unknown engraver', 'Unbekannter Graveur', 'Grabador desconocido', 'Graveur inconnu'),
    texts('Okänd tecknare', 'Unknown draughtsperson', 'Unbekannter Zeichner', 'Dibujante desconocido', 'Dessinateur inconnu'),
    texts('Okänd skrivare', 'Unknown scribe', 'Unbekannter Schreiber', 'Escriba desconocido', 'Scribe inconnu'),
    texts('Okänd illustratör', 'Unknown illustrator', 'Unbekannter Illustrator', 'Ilustrador desconocido', 'Illustrateur inconnu'),
    texts('Okänd illuminatör', 'Unknown illuminator', 'Unbekannter Buchmaler', 'Iluminador desconocido', 'Enlumineur inconnu'),
    texts('Okänd miniatyrist', 'Unknown miniaturist', 'Unbekannter Miniaturmaler', 'Miniaturista desconocido', 'Miniaturiste inconnu'),
    texts('Okänd upphovsperson', 'Unknown creator', 'Unbekannter Urheber', 'Autor desconocido', 'Auteur inconnu'),
    texts('Okänd skapare', 'Unknown creator', 'Unbekannter Urheber', 'Autor desconocido', 'Auteur inconnu'),
    texts('Okänd uppladdare', 'Unknown uploader', 'Hochgeladen von unbekannter Person',
          'Se desconoce quién subió el archivo', 'Personne ayant mis le fichier en ligne inconnue'),
    texts('Fotograf okänd', 'Unknown photographer', 'Fotograf unbekannt', 'Fotógrafo desconocido', 'Photographe inconnu'),
    texts('Fotografen namnges inte på filsidan', 'Photographer not named on the file page',
          'Fotograf auf der Dateiseite nicht genannt', 'La página del archivo no identifica al fotógrafo',
          'La page du fichier ne nomme pas le photographe'),
    texts('Upphovsperson anges inte på filsidan', 'Creator not named on the file page',
          'Urheber auf der Dateiseite nicht genannt', 'La página del archivo no identifica al autor',
          'La page du fichier ne nomme pas l’auteur'),
    texts('AI-genererad med ChatGPT', 'AI-generated with ChatGPT', 'Mit ChatGPT KI-generiert',
          'Generada por IA con ChatGPT', 'Générée par IA avec ChatGPT'),
    texts('Okänd tysk fotograf', 'Unknown German photographer', 'Unbekannter deutscher Fotograf', 'Fotógrafo alemán desconocido', 'Photographe allemand inconnu'),
    texts('Okänd japansk konstnär', 'Unknown Japanese artist', 'Unbekannter japanischer Künstler', 'Artista japonés desconocido', 'Artiste japonais inconnu'),
    texts('Okänd etiopisk konstnär', 'Unknown Ethiopian artist', 'Unbekannter äthiopischer Künstler', 'Artista etíope desconocido', 'Artiste éthiopien inconnu'),
    texts('Okända tlaxcalanska konstnärer', 'Unknown Tlaxcalan artists', 'Unbekannte Künstler aus Tlaxcala', 'Artistas tlaxcaltecas desconocidos', 'Artistes de Tlaxcala inconnus'),
    texts('Okänd mayaskrivare', 'Unknown Maya scribe', 'Unbekannter Maya-Schreiber', 'Escriba maya desconocido', 'Scribe maya inconnu'),
    texts('Okänd mixtekisk skrivare', 'Unknown Mixtec scribe', 'Unbekannter mixtekischer Schreiber', 'Escriba mixteco desconocido', 'Scribe mixtèque inconnu'),
    texts('Okänd nahuaskrivare för vicekungen', 'Unknown Nahua scribe for Viceroy', 'Unbekannter Nahua-Schreiber für Vizekönig', 'Escriba nahua desconocido al servicio del virrey', 'Scribe nahua inconnu au service du vice-roi'),
    texts('Okänd U-2-pilot', 'Unknown U-2 pilot', 'Unbekannter U-2-Pilot', 'Piloto de U-2 desconocido', 'Pilote de U-2 inconnu'),
    texts('Okänd', 'Unknown', 'Unbekannt', 'Autor desconocido', 'Auteur inconnu'),
]

# Kända tillägg i bildkrediterna. Bevara namn och arkivbeteckningar.
QUALIFIERS = [
    texts('skolan efter ', 'school of ', 'Schule von ', 'escuela de ', 'école de '),
    texts('inskrift från ', 'inscription from ', 'Inschrift aus ', 'inscripción de ', 'inscription de '),
    texts('palmbladshandskrift från ', 'palm-leaf manuscript from ', 'Palmblattmanuskript aus ', 'manuscrito en hoja de palma de ', 'manuscrit sur feuille de palmier du '),
    texts('mosaik från Faunens hus', 'mosaic from the House of the Faun', 'Mosaik aus dem Haus des Fauns', 'mosaico de la Casa del Fauno', 'mosaïque de la maison du Faune'),
    texts('plansch i Samuel Pufendorfs verk', 'plate in a work by Samuel Pufendorf', 'Tafel in einem Werk von Samuel Pufendorf', 'lámina de una obra de Samuel Pufendorf', 'planche d’un ouvrage de Samuel Pufendorf'),
    texts('i Charles Balls ', 'in Charles Ball’s ', 'in Charles Balls ', 'en la obra de Charles Ball ', 'dans l’ouvrage de Charles Ball '),
    texts('ur Jules Janins ', 'from Jules Janin’s ', 'aus Jules Janins ', 'de la obra de Jules Janin ', 'tiré de l’ouvrage de Jules Janin '),
    texts('ur ', 'from ', 'aus ', 'de ', 'tiré de '),
    texts('foto ', 'photo by ', 'Foto von ', 'foto de ', 'photo de '),
    texts('s. ', 'p. ', 'S. ', 'p. ', 'p. '),
    texts('Faizabad-stil', 'Faizabad style', 'Faizabad-Stil', 'estilo de Faizabad', 'style de Faizabad'),
    texts('vykort från ', 'postcard from ', 'Postkarte von ', 'postal de ', 'carte postale de '),
    texts('uppladdad av ', 'uploaded by ', 'hochgeladen von ', 'subido por ', 'mis en ligne par '),
    texts('enligt filsidan', 'according to the file page', 'laut Dateiseite', 'según la página del archivo', 'selon la page du fichier'),
    texts('filsidan: ', 'file page: ', 'Dateiseite: ', 'página del archivo: ', 'page du fichier : '),
    texts('efter samtida bild', 'after a contemporary image', 'nach einer zeitgenössischen Abbildung', 'a partir de una imagen de la época', 'd’après une image de l’époque'),
    texts('efter ', 'after ', 'nach ', 'según ', 'd’après '),
    texts('fotograf ej angiven', 'photographer not specified', 'Fotograf nicht angegeben', 'fotógrafo no indicado', 'photographe non précisé'),
    texts('mexikansk skola', 'Mexican school', 'mexikanische Schule', 'escuela mexicana', 'école mexicaine'),
    texts('cirka ', 'circa ', 'um ', 'hacia ', 'vers '),
    texts('rysk handskrift', 'Russian manuscript', 'russische Handschrift', 'manuscrito ruso', 'manuscrit russe'),
    texts('armenisk handskrift', 'Armenian manuscript', 'armenische Handschrift', 'manuscrito armenio', 'manuscrit arménien'),
    texts('tysk litografi', 'German lithograph', 'deutsche Lithografie', 'litografía alemana', 'lithographie allemande'),
    texts('tryck från ', 'print from ', 'Druck von ', 'estampa de ', 'estampe de '),
    texts('titelsida ur första upplagan', 'title page of the first edition', 'Titelblatt der Erstausgabe', 'portada de la primera edición', 'page de titre de la première édition'),
    texts('papyrusen', 'papyrus', 'Papyrus', 'papiro', 'papyrus'),
    texts('bearbetning', 'adaptation', 'Bearbeitung', 'adaptación', 'adaptation'),
    texts('USA:s federala myndighet', 'US federal agency', 'US-Bundesbehörde', 'organismo federal de EE. UU.', 'agence fédérale américaine'),
    texts('USA:s armé', 'US Army', 'US-Armee', 'Ejército de EE. UU.', 'armée américaine'),
]


def qualifier(tail, lang):
    if lang == 'sv':
        return tail
    # Sök bara i inledningen av ett tillägg. Arkivnamn efter snedstreck lämnas orörda.
    head, sep, archive = tail.partition(' / ')
    parts = re.split(r'([(;]|, )', head)
    for i, part in enumerate(parts):
        for words in QUALIFIERS:
            if part.lstrip().startswith(words['sv']):
                parts[i] = part.replace(words['sv'], words[lang], 1)
                break
    head = ''.join(parts)
    if lang == 'fr':
        head = head.replace(';', ' ;')
    return head + sep + archive


def translate(key, value):
    if not isinstance(value, str):
        return value
    if key == 'license':
        return LICENSES.get(value, value)
    for phrase in CREDITS:
        if value.startswith(phrase['sv']):
            tail = value[len(phrase['sv']):]
            if phrase['sv'] == 'Okänd' and tail.startswith(' ') and not tail.startswith(' ('):
                continue
            if not tail or tail[0] in ' /,;(':
                return {lang: word + qualifier(tail, lang)
                        for lang, word in phrase.items()}
    return value


# Ändra bara strängvärden i image. Kontrollera resultatet mot den tolkade filen före skrivning.
FIELD = re.compile(r'("(credit|license)"\s*:\s*)("(?:[^"\\]|\\.)*")')


def convert(path, check):
    raw = path.read_text(encoding='utf-8')
    data = json.loads(raw)
    changes = {}
    for item in data.get('events', data.get('steps', [])):
        image = item.get('image') or {}
        for key in ('credit', 'license'):
            old = image.get(key)
            new = translate(key, old)
            if new != old:
                changes[key, old] = new
                image[key] = new
    if not changes:
        return 0
    count = 0

    def replace(match):
        nonlocal count
        new = changes.get((match[2], json.loads(match[3])))
        if not new:
            return match[0]
        count += 1
        return match[1] + json.dumps(new, ensure_ascii=False)

    result = FIELD.sub(replace, raw)
    if json.loads(result) != data:
        raise ValueError(f'{path}: kunde inte isolera bildfälten')
    if not check:
        path.write_text(result, encoding='utf-8')
    return count


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    count = sum(convert(path, args.check) for folder in ('handelser', 'turer')
                for path in sorted((ROOT / 'data' / folder).glob('*.json')))
    print(f'Bildfält att översätta: {count}' if args.check else f'Översatta bildfält: {count}')
    raise SystemExit(1 if args.check and count else 0)
