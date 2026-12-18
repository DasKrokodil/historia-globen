#!/usr/bin/env python3
"""Prov för tools/forntida_rotation.py (#1515). Syntetiska rotationer och plattpolygoner, ingen nätverksåtkomst.

Kör: python3 -I tests/forntida-rotation-test.py
"""
import importlib.util
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('fr', ROOT / 'tools' / 'forntida_rotation.py')
fr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fr)


def nara(a, b, tol=1e-6):
    return abs(a - b) < tol


def avstand(a, b):
    va, vb = fr.till_vektor(*a), fr.till_vektor(*b)
    return math.degrees(math.acos(max(-1.0, min(1.0, sum(x * y for x, y in zip(va, vb))))))


# En liten modell: platta 101 roterar 20° kring nordpolen mellan 0 och 100 Ma mot 201, som själv roterar 10° kring
# en pol på ekvatorn (lat 0, lon 0) mellan 0 och 100 Ma mot 000. Platta 301 byter fast platta vid 50 Ma.
ROT = """\
001 0.0 90.0 0.0 0.0 000 !! rad som ska ignoreras
101   0.0 90.0 0.0  0.0 201 !! 101 mot 201
101 100.0 90.0 0.0 20.0 201 !!
201   0.0 0.0 0.0  0.0 000
201 100.0 0.0 0.0 10.0 000
301   0.0 90.0 0.0  0.0 101
301  50.0 90.0 0.0 10.0 101
301  50.0 90.0 0.0 10.0 201
301 100.0 90.0 0.0 30.0 201
"""
foljder = fr.las_rot(ROT)
assert sorted(foljder) == [1, 101, 201, 301], sorted(foljder)
assert len(foljder[301]) == 2, 'platta 301 har två följder (fast platta 101, sedan 201)'
modell = {'foljder': foljder, 'polygoner': []}

# ---- grunderna
assert avstand(fr.rotera(modell, 10.0, 20.0, 0, platta=101), (10.0, 20.0)) < 1e-9, 'ingen rotation i dag'
assert avstand(fr.rotera(modell, 10.0, 20.0, 50, platta=0), (10.0, 20.0)) < 1e-9, 'platta 000 är fast'
# 20° kring nordpolen vid 100 Ma flyttar en punkt på ekvatorn 20° österut (moturs sett från nordpolen), utan att ändra latitud.
# (platta 201 flyttas dessutom 10° kring ekvatorpolen i lng 0, så provet följer hela kedjan nedan)
q = fr.euler_till_kvaternion(90, 0, 20)
lng, lat = fr.fran_vektor(fr.rotera_vektor(q, fr.till_vektor(30.0, 0.0)))
assert nara(lng, 50.0, 1e-9) and nara(lat, 0.0, 1e-9), (lng, lat)
# vinkeln är rätt: en punkt 90° från polen flyttas lika många grader som rotationen
q = fr.euler_till_kvaternion(0, 0, 12.5)  # pol i (0, 0)
assert nara(avstand(fr.fran_vektor(fr.rotera_vektor(q, fr.till_vektor(90.0, 0.0))), (90.0, 0.0)), 12.5, 1e-9)

# ---- interpolering och kedja
# vid 50 Ma är platta 101 rotad 10° mot 201 (halvvägs), och 201 är rotad 5° kring (0, 0) mot 000
q101 = fr.relativ_rotation(foljder, 101, 50)
assert q101[0] == 201 and nara(2 * math.degrees(math.acos(q101[1][0])), 10.0, 1e-9), q101


def flytt(avst_fran_pol, vinkel):
    """Hur långt (grader, storcirkel) en punkt flyttas av en rotation, när den ligger avst_fran_pol grader från polen."""
    return math.degrees(2 * math.asin(math.sin(math.radians(avst_fran_pol)) * math.sin(math.radians(vinkel) / 2)))


# Först 101:s 10° kring nordpolen (lng 0 -> 10), sedan 201:s 5° kring (0, 0); punkten (10, 0) ligger 10° från den polen.
p = fr.rotera(modell, 0.0, 0.0, 50, platta=101)
assert nara(avstand(p, (10.0, 0.0)), flytt(10, 5), 1e-9), p
p = fr.rotera(modell, 90.0, 0.0, 50, platta=101)  # (90, 0) -> (100, 0), 100° från den polen
assert nara(avstand(p, (100.0, 0.0)), flytt(100, 5), 1e-9), p
# ålder utanför följden ger ett fel i stället för en gissning
for platta, alder in ((101, 150), (101, -5), (999, 10)):
    try:
        fr.rotera(modell, 0.0, 0.0, alder, platta=platta)
        raise AssertionError(f'platta {platta} vid {alder} Ma ska ge Fel')
    except fr.Fel:
        pass

# ---- en platta som byter fast platta: följden som gäller väljs efter åldern
f, _ = fr.relativ_rotation(foljder, 301, 25)
assert f == 101
f, _ = fr.relativ_rotation(foljder, 301, 75)
assert f == 201

# ---- kortaste vägen vid interpolering (en kvaternion och dess motsats är samma rotation)
a = fr.euler_till_kvaternion(90, 0, 10)
b = tuple(-x for x in fr.euler_till_kvaternion(90, 0, 30))
mitt = fr.slerp(a, b, 0.5)
assert nara(2 * math.degrees(math.acos(abs(mitt[0]))), 20.0, 1e-9)

# ---- plattpolygoner: GPML skriver "lat lon"; en polygon gäller bara om den gäller i dag
GPML = """<?xml version="1.0"?>
<gpml:FeatureCollection xmlns:gpml="http://www.gplates.org/gplates" xmlns:gml="http://www.opengis.net/gml">
 <gml:featureMember><gpml:UnclassifiedFeature>
  <gpml:reconstructionPlateId><gpml:ConstantValue><gpml:value>101</gpml:value></gpml:ConstantValue></gpml:reconstructionPlateId>
  <gml:validTime><gml:TimePeriod><gml:begin><gml:TimeInstant><gml:timePosition>600</gml:timePosition></gml:TimeInstant></gml:begin>
   <gml:end><gml:TimeInstant><gml:timePosition>-999</gml:timePosition></gml:TimeInstant></gml:end></gml:TimePeriod></gml:validTime>
  <gml:Polygon><gml:exterior><gml:LinearRing><gml:posList gml:dimension="2">10 100 10 120 30 120 30 100 10 100</gml:posList></gml:LinearRing></gml:exterior></gml:Polygon>
 </gpml:UnclassifiedFeature></gml:featureMember>
 <gml:featureMember><gpml:UnclassifiedFeature>
  <gpml:reconstructionPlateId><gpml:ConstantValue><gpml:value>201</gpml:value></gpml:ConstantValue></gpml:reconstructionPlateId>
  <gml:validTime><gml:TimePeriod><gml:begin><gml:TimeInstant><gml:timePosition>600</gml:timePosition></gml:TimeInstant></gml:begin>
   <gml:end><gml:TimeInstant><gml:timePosition>40</gml:timePosition></gml:TimeInstant></gml:end></gml:TimePeriod></gml:validTime>
  <gml:Polygon><gml:exterior><gml:LinearRing><gml:posList gml:dimension="2">10 100 10 120 30 120 30 100 10 100</gml:posList></gml:LinearRing></gml:exterior></gml:Polygon>
 </gpml:UnclassifiedFeature></gml:featureMember>
</gpml:FeatureCollection>
"""
poly = fr.las_polygoner(GPML)
assert [pl for pl, _, _ in poly] == [101, 201]
assert poly[0][1][0] == (100.0, 10.0), 'GPML:s "lat lon" blir (lng, lat)'
assert fr.hitta_platta(poly, 110.0, 20.0) == 101, 'polygonen som upphörde för 40 Ma sedan (201) gäller inte i dag'
assert fr.hitta_platta(poly, 50.0, 20.0) is None
modell['polygoner'] = poly
assert avstand(fr.rotera(modell, 110.0, 20.0, 0), (110.0, 20.0)) < 1e-9
try:
    fr.rotera(modell, 50.0, 20.0, 10)  # öppet hav: ingen polygon, ingen gissning
    raise AssertionError('en punkt utanför polygonerna ska ge Fel')
except fr.Fel:
    pass

# ---- batchläge (#3780): en roterad plats per kartsteg inom släktets spann
import json
import tempfile

STEG = [0, 5, 10, 30, 50, 60, 100]
assert fr.steg_i_spann(STEG, 55, 8) == [10, 30, 50], 'stegen inom spannet, inklusive gränserna'
assert fr.steg_i_spann(STEG, 50, 50) == [50]
assert fr.steg_i_spann(STEG, 40, 35) == [], 'ett spann mellan två steg ger inget steg (inget närmaste väljs)'
try:
    fr.steg_i_spann(STEG, 10, 20)
    raise AssertionError('ett omvänt spann ska ge Fel')
except fr.Fel:
    pass

with tempfile.TemporaryDirectory() as d:
    for namn in ('0Ma_CS_v7.shp', '65Ma_CS_v7.shp', '65Ma_CS_v7.shp.gplates.xml', '5Ma.json', 'index.json', '12.5Ma.json', 'readme.txt'):
        (Path(d) / namn).write_text('x')
    assert fr.steg_ur_mapp(d) == [0, 5, 12.5, 65], fr.steg_ur_mapp(d)
with tempfile.TemporaryDirectory() as d:
    try:
        fr.steg_ur_mapp(d)
        raise AssertionError('en mapp utan kartsteg ska ge Fel')
    except fr.Fel:
        pass
try:
    fr.steg_ur_mapp('/finns/inte')
    raise AssertionError('en saknad mapp ska ge Fel')
except fr.Fel:
    pass

# Samma plats som rotera() ger för en enskild punkt: batchen gör ingen egen beräkning. (110, 20) ligger i polygonen för platta 101
SLAKTE = {'id': 'exempel', 'aldst': 55, 'yngst': 8, 'platser': [(110.0, 20.0)]}
res, luckor = fr.rotera_slakten(modell, [SLAKTE], STEG)
assert luckor == [] and list(res['exempel']['steg']) == ['10', '30', '50'], res
for ma in (10, 30, 50):
    lng, lat = fr.rotera(modell, 110.0, 20.0, ma)
    assert res['exempel']['steg'][str(ma)] == [[round(lng, 2), round(lat, 2)]], ma
assert 'inget_kartsteg' not in res['exempel']

# En plats utanför plattpolygonerna ger en lucka med skäl, aldrig ett värde, och de andra platserna räknas ändå
res, luckor = fr.rotera_slakten(modell, [{**SLAKTE, 'platser': [(110.0, 20.0), (50.0, 20.0)]}], STEG)
assert res['exempel']['steg']['30'][1] is None and res['exempel']['steg']['30'][0] is not None
assert [(l['plats'], l['ma']) for l in luckor] == [(1, 10), (1, 30), (1, 50)] and 'plattpolygon' in luckor[0]['skal'], luckor
# Ett spann utan kartsteg märks, och ger inga platser
res, luckor = fr.rotera_slakten(modell, [{**SLAKTE, 'aldst': 40, 'yngst': 35}], STEG)
assert res['exempel']['steg'] == {} and res['exempel']['inget_kartsteg'] is True and luckor == []

# Båda indataformaten, och PBDB:s egna forntida platser läses aldrig
DATAFORMAT = {'schema': 'historia-globen/jordens-historia@1', 'kind': 'genera', 'items': [
    {'id': 'a-slakte', 'span': {'oldest': 55, 'youngest': 8, 'table': '2026-12'}, 'findSites': [[110.0, 20.0]]}]}
UTKAST = {'arter': [{'namn': 'Aa slakte', 'alder_ma': {'aldst': 55, 'yngst': 8},
                      'exempelfynd': [{'plats_nu': {'lng': 110.0, 'lat': 20.0}, 'plats_forntida': {'lng': 999.0, 'lat': 999.0}},
                                      {'plats_nu': {'lng': None, 'lat': None}}]}]}
assert fr.las_slakten(DATAFORMAT) == [{'id': 'a-slakte', 'aldst': 55, 'yngst': 8, 'platser': [(110.0, 20.0)]}]
assert fr.las_slakten(UTKAST) == [{'id': 'aa-slakte', 'aldst': 55, 'yngst': 8, 'platser': [(110.0, 20.0)]}]
for fel_doc in ({}, {'items': 'x'}, {'arter': 5}):
    try:
        fr.las_slakten(fel_doc)
        raise AssertionError('okänt format ska ge Fel')
    except fr.Fel:
        pass
try:
    fr.las_slakten({'items': [{'id': 'x', 'span': {'oldest': 1, 'youngest': 0}}, {'id': 'x', 'span': {'oldest': 1, 'youngest': 0}}]})
    raise AssertionError('samma id två gånger ska ge Fel')
except fr.Fel:
    pass

# Hela dokumentet: strikt som standard (en lucka stoppar), och med --tillat-luckor listas luckorna
LUCKA = {'items': [{'id': 'x', 'span': {'oldest': 55, 'youngest': 8, 'table': '2026-12'}, 'findSites': [[110.0, 20.0], [50.0, 20.0]]}]}
try:
    fr.skriv_batch(modell, LUCKA, STEG)
    raise AssertionError('en lucka ska stoppa batchen')
except fr.Fel as e:
    assert 'luckor' in str(e) and 'x plats 1' in str(e), e
doc = fr.skriv_batch(modell, LUCKA, STEG, tillat_luckor=True)
assert doc['schema'] == fr.UTSKRIFT_SCHEMA and len(doc['luckor']) == 3 and doc['antal_platser'] == 3 and doc['kartsteg'] == STEG
assert fr.skriv_batch(modell, DATAFORMAT, STEG)['luckor'] == []

# Kommandoraden: exitkod 1 och ingen fil vid en lucka, exitkod 0 och en fil annars
with tempfile.TemporaryDirectory() as d:
    rot = Path(d) / 'm.rot'; gpml = Path(d) / 'm.gpml'
    rot.write_text(ROT); gpml.write_text(GPML)
    ind = Path(d) / 'in.json'; ut = Path(d) / 'ut.json'
    ind.write_text(json.dumps(LUCKA))
    argv = [str(rot), '--slakten', str(ind), '--steg', '10,30,50', '--ut', str(ut)]
    import contextlib, io
    with contextlib.redirect_stderr(io.StringIO()):
        assert fr.main(argv) == 1, 'rot-fil utan plattpolygoner: platserna saknar plattor, alltså luckor'
    assert not ut.exists(), 'ingen fil skrivs vid en lucka'
    mapp = Path(d) / 'mapp'; mapp.mkdir()
    (mapp / fr.ROT_FIL).write_text(ROT); (mapp / fr.GPML_FIL).write_text(GPML)
    ind.write_text(json.dumps(DATAFORMAT))
    with contextlib.redirect_stdout(io.StringIO()):
        assert fr.main([str(mapp), '--slakten', str(ind), '--steg', '10,30,50', '--ut', str(ut)]) == 0
    skriven = json.loads(ut.read_text(encoding='utf-8'))
    assert skriven['items']['a-slakte']['steg']['30'] == [[round(v, 2) for v in fr.rotera(modell, 110.0, 20.0, 30)]]
    ind.write_text(json.dumps(LUCKA))
    with contextlib.redirect_stderr(io.StringIO()), contextlib.redirect_stdout(io.StringIO()):
        assert fr.main([str(mapp), '--slakten', str(ind), '--steg', '10,30,50', '--ut', str(Path(d) / 'ut2.json')]) == 1
        assert not (Path(d) / 'ut2.json').exists()
        assert fr.main([str(mapp), '--slakten', str(ind), '--steg', '10,30,50', '--ut', str(Path(d) / 'ut3.json'), '--tillat-luckor']) == 0
        assert fr.main([str(mapp), '--slakten', str(ind)]) == 1, 'varken --steg eller --steg-fran'
        assert fr.main([str(mapp), '--slakten', str(ind), '--steg', '1', '--steg-fran', d]) == 1, 'båda'

print('ok')
sys.exit(0)
