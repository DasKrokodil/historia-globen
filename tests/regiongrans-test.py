"""Sammanslagna regioner (#3760). Syntetiska ytor, ingen nätåtkomst."""
from pathlib import Path
import sys
import unittest

from shapely.geometry import box, mapping, shape

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from platser_gransar import region_geometry


def member(i, geometry, country='ESP', region='Cataluña'):
    return {'properties': {'adm0_a3': country, 'region': region, 'adm1_code': f'{country}-{i}'},
            'geometry': mapping(geometry)}


class RegionTest(unittest.TestCase):
    def setUp(self):
        self.features = [member(1, box(0, 0, 1, 2).difference(box(.2, .2, .8, .8))),
                         member(2, box(1, 0, 2, 1)), member(3, box(1, 1, 2, 2)), member(4, box(4, 4, 5, 5))]

    def test_merge(self):
        others = [member(5, box(6, 6, 7, 7), country='FRA'), member(6, box(6, 6, 7, 7), region='Annan')]
        result = region_geometry({'features': self.features + others}, 'ESP:Cataluña')
        self.assertEqual(result['type'], 'MultiPolygon')
        expected = box(0, 0, 2, 2).difference(box(.2, .2, .8, .8)).union(box(4, 4, 5, 5))
        self.assertTrue(shape(result).equals(expected))
        self.assertEqual(result, region_geometry({'features': self.features[::-1]}, 'ESP:Cataluña'))

    def test_missing_duplicate_unknown(self):
        for rows in [self.features[:-1], self.features[:-1] + self.features[:1]]:
            with self.assertRaisesRegex(ValueError, 'unika enheter'):
                region_geometry({'features': rows}, 'ESP:Cataluña')
        with self.assertRaisesRegex(ValueError, 'Okontrollerad'):
            region_geometry({'features': self.features}, 'ESP:Annan')


if __name__ == '__main__':
    unittest.main()
