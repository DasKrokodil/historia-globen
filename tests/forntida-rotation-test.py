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

print('ok')
sys.exit(0)
