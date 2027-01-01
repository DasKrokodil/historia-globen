#!/usr/bin/env python3
"""Skapar eller kontrollerar maskinläsbara licensmanifest ur projektets data."""
import json
import sys
from pathlib import Path


DATA_LICENSE = {
    'name': 'CC BY 4.0',
    'url': 'https://creativecommons.org/licenses/by/4.0/',
    'file': 'data/LICENSE',
}
OUTPUTS = ('data/licenses.json', 'images/licenses.json')


def read_json(root, relative_path):
    return json.loads((root / relative_path).read_text(encoding='utf-8'))


def required_text(record, key, context):
    value = record.get(key)
    if not isinstance(value, str) or not value:
        raise ValueError(f'{context}: {key} saknas eller är inte text')
    return value


def image_text(image, key, context):
    # Manifestets svenska uppgifter och struktur ändras inte vid översättning (#2054).
    value = image.get(key)
    if isinstance(value, dict):
        for lang in ('sv', 'en', 'de', 'es', 'fr'):
            required_text(value, lang, f'{context}.{key}')
        return value['sv']
    return required_text(image, key, context)


def build_manifests(root):
    source_data = read_json(root, 'data/sources.json')
    event_data = read_json(root, 'data/events.json')
    sources_by_id = {}
    sources_by_license = {}

    for source in source_data['sources']:
        if not isinstance(source, dict):
            raise ValueError('data/sources.json: en källpost är inte ett objekt')
        source_id = required_text(source, 'id', 'data/sources.json')
        if source_id in sources_by_id:
            raise ValueError(f'data/sources.json: käll-id {source_id} förekommer flera gånger')
        record = {
            'id': source_id,
            'title': required_text(source, 'title', f'data/sources.json ({source_id})'),
            'url': required_text(source, 'url', f'data/sources.json ({source_id})'),
            'license': required_text(source, 'license', f'data/sources.json ({source_id})'),
            'checked': required_text(source, 'checked', f'data/sources.json ({source_id})'),
        }
        sources_by_id[source_id] = record
        sources_by_license.setdefault(record['license'], []).append(source_id)

    images = []
    for event in event_data['events']:
        if not isinstance(event, dict):
            raise ValueError('data/events.json: en händelse är inte ett objekt')
        image = event.get('image')
        if image is None:
            continue
        event_id = required_text(event, 'id', 'data/events.json')
        if not isinstance(image, dict):
            raise ValueError(f'data/events.json ({event_id}): image är inte ett objekt')
        source_id = image.get('source')
        if source_id is not None and source_id not in sources_by_id:
            raise ValueError(f'data/events.json ({event_id}): bildkällan {source_id} saknas i sources.json')
        images.append({
            'eventId': event_id,
            'eventTitle': event['title']['sv'],
            'file': required_text(image, 'file', f'data/events.json ({event_id}, image)'),
            'kind': required_text(image, 'kind', f'data/events.json ({event_id}, image)'),
            'credit': image_text(image, 'credit', f'data/events.json ({event_id}, image)'),
            'license': image_text(image, 'license', f'data/events.json ({event_id}, image)'),
            'source': sources_by_id[source_id] if source_id is not None else None,
        })

    # Bilderna i turernas steg (steps[].image, #1794): samma uppgifter, per tur och steg
    tour_images = []
    tour_index = read_json(root, 'data/turer/index.json')
    for tour_id in tour_index.get('tours', []):
        tour = read_json(root, f'data/turer/{tour_id}.json')
        for step in tour.get('steps', []):
            image = step.get('image')
            if image is None:
                continue
            where = f'data/turer/{tour_id}.json ({step.get("id")}, image)'
            source_id = required_text(image, 'source', where)
            if source_id not in sources_by_id:
                raise ValueError(f'{where}: bildkällan {source_id} saknas i sources.json')
            tour_images.append({
                'tourId': tour_id,
                'stepId': required_text(step, 'id', f'data/turer/{tour_id}.json'),
                'file': required_text(image, 'file', where),
                'kind': required_text(image, 'kind', where),
                'credit': image_text(image, 'credit', where),
                'license': image_text(image, 'license', where),
                'source': sources_by_id[source_id],
            })

    # Bilderna i jordens turer (steps[].images, #4709): flera bilder per steg
    for path in sorted((root / 'data/turer/jordens').glob('*.json')):
        relative_path = path.relative_to(root).as_posix()
        for step in read_json(root, relative_path).get('steps', []):
            for image in step.get('images', []):
                where = f'{relative_path} ({step.get("id")}, images)'
                source_id = required_text(image, 'source', where)
                if source_id not in sources_by_id:
                    raise ValueError(f'{where}: bildkällan {source_id} saknas i sources.json')
                tour_images.append({
                    'tourId': path.stem,
                    'stepId': required_text(step, 'id', relative_path),
                    'file': required_text(image, 'file', where),
                    'kind': required_text(image, 'kind', where),
                    'credit': image_text(image, 'credit', where),
                    'license': image_text(image, 'license', where),
                    'source': sources_by_id[source_id],
                })

    # Bilderna i Myten och källorna (compare, #4977)
    myth_images = []
    for post in read_json(root, 'data/missuppfattningar.json')['misconceptions']:
        for side in ('myth', 'sources'):
            image = (post.get('compare') or {}).get(side, {}).get('image')
            if image is None:
                continue
            where = f'data/missuppfattningar.json ({post["id"]}, {side})'
            source_id = required_text(image, 'source', where)
            if source_id not in sources_by_id:
                raise ValueError(f'{where}: bildkällan {source_id} saknas i sources.json')
            myth_images.append({
                'mythId': post['id'],
                'side': side,
                'file': required_text(image, 'file', where),
                'kind': required_text(image, 'kind', where),
                'credit': image_text(image, 'credit', where),
                'license': image_text(image, 'license', where),
                'source': sources_by_id[source_id],
            })

    # Bilderna i religionernas faktarutor (facts.image, #5615)
    religion_images = []
    for religion in read_json(root, 'data/religions.json')['religions']:
        image = (religion.get('facts') or {}).get('image')
        if image is None:
            continue
        where = f'data/religions.json ({religion["id"]}, facts.image)'
        source_id = required_text(image, 'source', where)
        if source_id not in sources_by_id:
            raise ValueError(f'{where}: bildkällan {source_id} saknas i sources.json')
        religion_images.append({
            'religionId': religion['id'],
            'file': required_text(image, 'file', where),
            'kind': required_text(image, 'kind', where),
            'credit': image_text(image, 'credit', where),
            'license': image_text(image, 'license', where),
            'source': sources_by_id[source_id],
        })

    # Bilderna i allmänbildningsquizet (#1126): questions[].image
    quiz_images = []
    for path in sorted((root / 'data/allmanbildning').glob('*.json')):
        relative_path = path.relative_to(root).as_posix()
        for question in read_json(root, relative_path).get('questions', []):
            image = question.get('image')
            where = f'{relative_path} ({question.get("id")}, image)'
            source_id = required_text(image, 'source', where)
            if source_id not in sources_by_id:
                raise ValueError(f'{where}: bildkällan {source_id} saknas i sources.json')
            quiz_images.append({
                'questionId': required_text(question, 'id', relative_path),
                'file': required_text(image, 'file', where),
                'credit': required_text(image, 'credit', where),
                'license': required_text(image, 'license', where),
                'source': sources_by_id[source_id],
            })

    data_manifest = {
        'schema': 'historia-globen/data-licenses@1',
        'projectDataLicense': DATA_LICENSE,
        'sourcesByLicense': [
            {'license': license, 'sourceIds': sorted(source_ids)}
            for license, source_ids in sorted(sources_by_license.items())
        ],
    }
    image_manifest = {
        'schema': 'historia-globen/event-image-licenses@1',
        'scope': 'data/events.json events[].image; data/turer/*.json steps[].image; data/turer/jordens/*.json steps[].images; data/missuppfattningar.json misconceptions[].compare; data/religions.json religions[].facts.image; data/allmanbildning/*.json questions[].image',
        'images': sorted(images, key=lambda image: image['eventId']),
        'tourImages': sorted(tour_images, key=lambda image: (image['tourId'], image['stepId'])),
        'mythImages': sorted(myth_images, key=lambda image: (image['mythId'], image['side'])),
        'religionImages': sorted(religion_images, key=lambda image: image['religionId']),
        'quizImages': sorted(quiz_images, key=lambda image: image['questionId']),
    }
    return {
        OUTPUTS[0]: data_manifest,
        OUTPUTS[1]: image_manifest,
    }


def check(root):
    try:
        expected = build_manifests(root)
    except (OSError, ValueError, KeyError, TypeError) as error:
        return [f'license_manifests: kan inte skapa manifest: {error}']

    errors = []
    for relative_path, manifest in expected.items():
        path = root / relative_path
        try:
            actual = json.loads(path.read_text(encoding='utf-8'))
        except (OSError, ValueError) as error:
            errors.append(f'{relative_path}: går inte att läsa ({error})')
            continue
        if actual != manifest:
            errors.append(f'{relative_path}: stämmer inte med källorna; kör python3 tools/license_manifests.py')
    return errors


def write(root):
    for relative_path, manifest in build_manifests(root).items():
        path = root / relative_path
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'{relative_path}: uppdaterad')


def main():
    root = Path(__file__).resolve().parent.parent
    if sys.argv[1:] == ['--check']:
        errors = check(root)
        if errors:
            for error in errors:
                print(error, file=sys.stderr)
            sys.exit(1)
        print('license_manifests: ok')
        return
    if sys.argv[1:]:
        print('Användning: python3 tools/license_manifests.py [--check]', file=sys.stderr)
        sys.exit(2)
    try:
        write(root)
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f'license_manifests: kan inte skapa manifest: {error}', file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
